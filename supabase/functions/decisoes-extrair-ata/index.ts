import { createClient } from "npm:@supabase/supabase-js@2";
import { registrarUsoIa } from "../_shared/limiteIa.ts";
import { exigirContaLiberada } from "../_shared/autorizacaoIa.ts";
import { FERRAMENTA, mensagemUsuario, normalizarSugestoes, PedidoInvalido, SYSTEM_PROMPT, validarPedido } from "./regras.ts";
// Edge function: lê uma ata ou transcrição colada em Contexto e decisões e devolve SUGESTÕES de decisão.
// Não grava nada e não guarda nem registra no log o texto recebido (só tamanho e contagem).
// Quem grava é a própria tela, como "a confirmar", pelas regras de RLS de decisoes_estrategicas.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const negado = await exigirContaLiberada(req, corsHeaders);
  if (negado) return negado;
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: podeEditar, error: permErro } = await sb.rpc("fase1_acesso", { _modulo: "decisoes", _editar: true });
  if (permErro || podeEditar !== true) return json({ error: "Só quem edita Contexto e decisões pode enviar atas." }, 403);
  const limite = await registrarUsoIa(req, "decisoes-extrair-ata", corsHeaders);
  if (limite) return limite;
  try {
    let pedido;
    try { pedido = validarPedido(await req.json()); } catch (e) {
      return json({ error: e instanceof PedidoInvalido ? e.message : "Pedido inválido." }, 400);
    }
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY não configurado");

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: mensagemUsuario(pedido) }],
        tools: [FERRAMENTA],
        tool_choice: { type: "function", function: { name: "listar_decisoes" } },
      }),
    });
    if (resp.status === 429) return json({ error: "Limite de requisições excedido. Tente novamente em instantes." }, 429);
    if (resp.status === 402) return json({ error: "Créditos de IA esgotados. Adicione créditos no workspace." }, 402);
    if (!resp.ok) {
      // Só o status: o corpo do erro pode repetir trechos da ata.
      console.error("decisoes-extrair-ata: AI gateway", resp.status);
      return json({ error: "Erro na IA" }, 500);
    }
    const data = await resp.json();
    const tc = data.choices?.[0]?.message?.tool_calls?.[0];
    let args: unknown = null;
    try { args = tc ? JSON.parse(tc.function.arguments) : null; } catch { args = null; }
    if (!args) return json({ error: "Sem resposta estruturada" }, 500);
    const sugestoes = normalizarSugestoes(args);
    console.log("decisoes-extrair-ata: ok", { caracteres: pedido.texto.length, sugestoes: sugestoes.length });
    return json({ sugestoes });
  } catch (e) {
    console.error("decisoes-extrair-ata: falha", e instanceof Error ? e.message : "erro");
    return json({ error: "Não foi possível ler a ata agora." }, 500);
  }
});
