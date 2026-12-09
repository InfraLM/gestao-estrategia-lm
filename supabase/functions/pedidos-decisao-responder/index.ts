import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { LIA_URL, corpoDaResposta, corpoDeEncerrar, mesmaResposta, resultadoDaLia } from "./lia.ts";

// Pedidos de decisão (desenho de 09/12/2026). A pessoa do pedido responde pelo app (RPC como ela mesma);
// a Governança reenvia o aviso ou cancela. Depois, a Lia avisa o Arthur no WhatsApp (segredo GE_LIA_SEGREDO).
// A resposta fica gravada mesmo se a Lia falhar: o erro vai para lia_erro e a Governança pode reenviar.
Deno.serve(async (req) => {
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return out({ error: "Método não permitido" }, 405);
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return out({ error: "Não autenticado" }, 401);
  const url = Deno.env.get("SUPABASE_URL"), anonKey = Deno.env.get("SUPABASE_ANON_KEY"), serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return out({ error: "Configuração indisponível" }, 503);
  const comoUsuario = createClient(url, anonKey, { global: { headers: { Authorization: auth } } });
  const { data: c, error: erroAuth } = await comoUsuario.auth.getClaims(auth.slice(7));
  const uid = c?.claims?.sub;
  if (erroAuth || !uid) return out({ error: "Não autenticado" }, 401);
  const admin = createClient(url, serviceKey);

  let corpo: { acao?: string; id?: string; opcao?: string | null; texto?: string | null };
  try { corpo = await req.json(); } catch { return out({ error: "Corpo inválido" }, 400); }
  const { acao, id } = corpo;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return out({ error: "Pedido inválido" }, 400);

  const ehGov = async () => !!(await admin.rpc("pd_eh_gov", { _uid: uid })).data;

  async function chamarLia(body: unknown) {
    const segredo = Deno.env.get("GE_LIA_SEGREDO");
    if (!segredo) return { ok: false as const, erro: "segredo ausente" };
    try {
      const r = await fetch(LIA_URL, {
        method: "POST", headers: { Authorization: `Bearer ${segredo}`, "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
      });
      const j = await r.json().catch(() => null);
      return resultadoDaLia(r.status, j);
    } catch (e) {
      return e instanceof DOMException && e.name === "TimeoutError" ? resultadoDaLia("timeout") : { ok: false as const, erro: "Falha de rede ao chamar a Lia" };
    }
  }

  async function avisar(p: Record<string, any>) {
    const { data: perfil } = await admin.from("profiles").select("display_name,email").eq("user_id", p.respondido_por).maybeSingle();
    const quem = perfil?.display_name || perfil?.email || "Alguém";
    const lia = await chamarLia(corpoDaResposta(p as any, quem, p.tela_nome));
    await admin.from("pedidos_decisao").update(lia.ok ? { lia_avisada_em: new Date().toISOString(), lia_erro: null } : { lia_erro: lia.erro }).eq("id", p.id);
    return lia;
  }

  if (acao === "responder") {
    const { data: atual } = await comoUsuario.from("pedidos_decisao").select("*").eq("id", id).maybeSingle();
    if (atual && mesmaResposta(atual, uid, corpo.opcao, corpo.texto)) {
      return out({ ok: true, pedido: atual, lia: atual.lia_avisada_em ? { ok: true } : await avisar(atual) });
    }
    const { data: p, error } = await comoUsuario.rpc("responder_pedido_decisao", { _id: id, _opcao: corpo.opcao ?? null, _texto: corpo.texto ?? null });
    if (error || !p) return out({ ok: false, error: error?.message ?? "Não foi possível registrar" }, 400);
    return out({ ok: true, pedido: p, lia: await avisar(p) });
  }

  if (acao === "reenviar") {
    if (!(await ehGov())) return out({ error: "Sem permissão" }, 403);
    const { data: p } = await admin.from("pedidos_decisao").select("*").eq("id", id).maybeSingle();
    if (!p || p.status !== "respondido") return out({ ok: false, error: "Só dá para reenviar pedido respondido" }, 400);
    if (p.canal_resposta !== "app") return out({ ok: false, error: "Resposta registrada pelo WhatsApp não gera aviso" }, 400);
    return out({ ok: true, pedido: p, lia: await avisar(p) });
  }

  if (acao === "cancelar") {
    if (!(await ehGov())) return out({ error: "Sem permissão" }, 403);
    const { data: p, error } = await admin.from("pedidos_decisao").update({ status: "cancelado" }).eq("id", id).in("status", ["aberto", "respondido"]).select("*").maybeSingle();
    if (error || !p) return out({ ok: false, error: "Só dá para cancelar pedido aberto ou respondido" }, 400);
    return out({ ok: true, pedido: p, lia: await chamarLia(corpoDeEncerrar(id)) });
  }

  return out({ error: "Ação inválida" }, 400);
});
