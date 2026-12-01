import postgres from "npm:postgres@3.4.9";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import * as R from "./regras.ts";

// Lê, SÓ PARA LEITURA, as reuniões que o app de Reuniões (TI, Vini) gravou no Postgres da LM (cr17, desenho aprovado em 01/12/2026).
// Nada é copiado para o banco do Lovable (decisão d22, LGPD). A tela chama com o login da pessoa:
//   {modo:"cadeira", cadeira}: ações abertas de atas validadas cujo responsável tem o e-mail do diretor da cadeira (check-in);
//   {modo:"rituais"}: tudo agrupado por ritual, com a lista "sem dono" (aba "Atas e rituais", Governança e CEO).
// Quem pode: ver R.podeLer e a chave R.LIBERADO_DIRETORES (desligada até a Naira aprovar, decisão d21).
// Conexão: segredo REUNIOES_PG_URL (usuário app_governanca, decisão 4a de 01/12), transação "read only".
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

function conectar(url: string) {
  return postgres(url, { ssl: /sslmode=(require|verify-ca|verify-full)/.test(url) ? "require" : false, max: 1, connect_timeout: 10, idle_timeout: 5, prepare: false });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return out({ erro: "Use POST" }, 405);
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return out({ erro: "Configuração indisponível" }, 500);

  const sb = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: auth, error: ae } = await sb.auth.getUser();
  if (ae || !auth?.user) return out({ erro: "Faça login" }, 401);
  const uid = auth.user.id;

  let pedido: R.Pedido | null = null;
  try { pedido = R.lerPedido(await req.json()); } catch { pedido = null; }
  if (!pedido) return out({ erro: "Pedido inválido" }, 400);

  const admin = createClient(url, service);
  const cadeiraId = pedido.modo === "cadeira" ? pedido.cadeira : null;
  const [papeis, govCeo, govAdm, cad] = await Promise.all([
    admin.from("user_roles").select("role").eq("user_id", uid).eq("role", "super_admin"),
    sb.rpc("proj_gov_ou_ceo", { _uid: uid }),
    R.LIBERADO_DIRETORES ? sb.rpc("gov_is_admin", { _uid: uid }) : Promise.resolve({ data: false, error: null }),
    cadeiraId ? admin.from("mt_cadeiras").select("diretor_user_id").eq("id", cadeiraId).maybeSingle() : Promise.resolve({ data: null, error: null }),
  ]);
  if (papeis.error || govCeo.error || govAdm.error || cad.error) return out({ erro: "Não foi possível conferir o acesso" }, 500);
  const permitido = R.podeLer({
    modo: pedido.modo, superAdmin: (papeis.data ?? []).length > 0, govOuCeo: govCeo.data === true,
    govAdmin: govAdm.data === true, diretorDaCadeira: !!cad.data && cad.data.diretor_user_id === uid,
  });
  if (!permitido) return out({ erro: "Sem acesso às atas do app de Reuniões" }, 403);

  // E-mails dos diretores (profiles.email via mt_cadeiras.diretor_user_id, mesmo padrão da 0019).
  const diretores = cadeiraId ? (cad.data?.diretor_user_id ? [cad.data.diretor_user_id] : [])
    : ((await admin.from("mt_cadeiras").select("diretor_user_id").eq("ativo", true).not("diretor_user_id", "is", null)).data ?? []).map((c) => c.diretor_user_id as string);
  const perfis = diretores.length ? await admin.from("profiles").select("email").in("user_id", diretores) : { data: [], error: null };
  if (perfis.error) return out({ erro: "Não foi possível conferir o acesso" }, 500);
  const emails = (perfis.data ?? []).map((p) => R.normalizarEmail(p.email)).filter(Boolean);
  if (pedido.modo === "cadeira" && !emails.length) return out({ acoes: [], aviso: "Cadeira sem diretor com e-mail cadastrado" });

  const pg = Deno.env.get("REUNIOES_PG_URL");
  if (!pg) return out({ erro: "Banco de reuniões não configurado" }, 503);
  const sql = conectar(pg);
  try {
    const modo = pedido.modo;
    const resposta = await sql.begin("read only", async (tx) => {
      if (modo === "cadeira") {
        const linhas = await tx.unsafe(R.SQL.acoesDoEmail, [emails[0]]);
        return { acoes: R.acoesDaCadeira(linhas as unknown as R.LinhaAcao[]) };
      }
      const reunioes = (await tx.unsafe(R.SQL.reunioes)) as unknown as R.LinhaReuniao[];
      const ids = R.idsUltimasAtas(reunioes);
      const delib = ids.length ? (await tx.unsafe(R.SQL.deliberacoes, [JSON.stringify(ids)])) as unknown as R.LinhaDeliberacao[] : [];
      const acoes = (await tx.unsafe(R.SQL.acoesAbertas)) as unknown as R.LinhaAcao[];
      return R.agruparPorRitual(reunioes, delib, acoes, emails);
    });
    return out(resposta);
  } catch (e) {
    console.error("reunioes-ler", (e as Error)?.message);
    return out({ erro: "Não foi possível carregar as atas do app de Reuniões agora" }, 503);
  } finally {
    await sql.end({ timeout: 2 }).catch(() => {});
  }
});
