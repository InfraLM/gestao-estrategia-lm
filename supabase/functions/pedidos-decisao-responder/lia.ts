// Chamada à Lia (WhatsApp do Arthur) quando um pedido de decisão é respondido ou cancelado.
// Puro: sem Deno nem rede, para ser testado no vitest. Cópias de linkDoPedido/respostaLegivel de
// src/features/pedidosDecisao/lib/pedidos.ts, porque a edge function não importa de src/.

export const LIA_URL = "https://www.prog-imports.com/api/integracoes/ge-decisao";
export const APP_URL = "https://gestao-estrategia-lm.lovable.app";

type Opcao = { id: string; rotulo: string };
export type PedidoParaLia = {
  id: string; tela: string; versao: number; pergunta: string;
  opcoes: unknown; resposta_opcao_id: string | null; resposta_texto: string | null;
};

export function linkDoPedido(p: { id: string; tela: string }, base: string = APP_URL): string {
  return `${base}${p.tela}${p.tela.includes("?") ? "&" : "?"}pedido=${p.id}`;
}

export function respostaLegivel(p: Pick<PedidoParaLia, "opcoes" | "resposta_opcao_id" | "resposta_texto">): string {
  const opcoes = Array.isArray(p.opcoes) ? (p.opcoes as Opcao[]) : [];
  const opcao = p.resposta_opcao_id ? opcoes.find((o) => o?.id === p.resposta_opcao_id)?.rotulo ?? p.resposta_opcao_id : "";
  const texto = (p.resposta_texto ?? "").trim();
  return opcao && texto ? `${opcao} — ${texto}` : opcao || texto;
}

export function corpoDaResposta(p: PedidoParaLia, quem: string, telaNome: string) {
  return {
    evento: "resposta" as const, pedido_id: p.id, versao: p.versao, tela_nome: telaNome,
    link: linkDoPedido(p), pergunta: p.pergunta, resposta: respostaLegivel(p), quem,
  };
}

export function corpoDeEncerrar(id: string) {
  return { evento: "encerrar" as const, pedido_id: id };
}

export function resultadoDaLia(status: number | "timeout", corpo?: unknown): { ok: true } | { ok: false; erro: string } {
  if (status === "timeout") return { ok: false, erro: "A Lia não respondeu a tempo (10 s)" };
  if (status < 200 || status >= 300) return { ok: false, erro: `A Lia respondeu HTTP ${status}` };
  const ok = typeof corpo === "object" && corpo !== null && (corpo as { ok?: unknown }).ok === true;
  return ok ? { ok: true } : { ok: false, erro: "A Lia respondeu sem confirmar (ok ausente)" };
}
