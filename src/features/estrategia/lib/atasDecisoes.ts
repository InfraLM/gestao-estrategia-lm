// Atas e transcrições enviadas em Contexto e decisões (decisão 1a do Arthur, 16/12; fala da Naira, d40).
// A IA (edge function decisoes-extrair-ata) só sugere; a tela grava as escolhidas como "a confirmar"
// com código ATA-AAAAMMDD-NN, e quem edita decisões confirma ou descarta. Nada é apagado e o texto da ata não é guardado.

export type SugestaoDecisaoAta = {
  titulo: string; decisao: string; racional: string; responsavel: string;
  foruns_citados: string[]; impacto_bsc: string; citacao: string;
};
export type SituacaoAta = "a_confirmar" | "confirmada" | "descartada";

export const PREFIXO_A_CONFIRMAR = "A confirmar: sugerida pela IA a partir da ata";
const RE_CODIGO_ATA = /^ATA-(\d{8})-(\d{2,})$/;

export const ehAta = (codigo: string) => /^ATA-/.test(codigo);

export function situacaoAta(d: { codigo: string; observacoes: string | null }): SituacaoAta | null {
  if (!ehAta(d.codigo)) return null;
  const obs = (d.observacoes ?? "").trim();
  if (obs.startsWith("Confirmada por")) return "confirmada";
  if (obs.startsWith("Descartada por")) return "descartada";
  return "a_confirmar";
}

/** Códigos livres para o dia da reunião, continuando do maior já usado naquele dia. */
export function proximosCodigosAta(existentes: string[], data: string, quantos: number): string[] {
  const dia = data.replace(/-/g, "");
  let maior = 0;
  for (const c of existentes) {
    const m = RE_CODIGO_ATA.exec(c);
    if (m && m[1] === dia) maior = Math.max(maior, Number(m[2]));
  }
  return Array.from({ length: quantos }, (_, i) => `ATA-${dia}-${String(maior + i + 1).padStart(2, "0")}`);
}

export function dataBr(iso: string) {
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

export function montarDecisoesDaAta(
  sugestoes: SugestaoDecisaoAta[],
  ctx: { reuniao: string; data: string; autor: string; hoje: string; existentes: string[] },
) {
  const codigos = proximosCodigosAta(ctx.existentes, ctx.data, sugestoes.length);
  return sugestoes.map((s, i) => ({
    codigo: codigos[i],
    titulo: s.titulo,
    decisao: s.decisao,
    racional: s.racional || null,
    responsavel: s.responsavel || null,
    foruns_citados: s.foruns_citados.length ? s.foruns_citados : null,
    impacto_bsc: s.impacto_bsc || "A confirmar",
    reuniao_origem: ctx.reuniao,
    data_decisao: ctx.data,
    tipo_forum: "a_confirmar",
    acesso_reservado: false,
    fonte: `Ata/transcrição enviada por ${ctx.autor} em ${dataBr(ctx.hoje)}; sugestão da IA; o texto da ata não foi guardado.`,
    observacoes: `${PREFIXO_A_CONFIRMAR} (${dataBr(ctx.hoje)}).`,
  }));
}

export const textoConfirmada = (nome: string, hoje: string) => `Confirmada por ${nome} em ${dataBr(hoje)}.`;
export function textoDescartada(nome: string, hoje: string, motivo: string) {
  const m = motivo.trim();
  if (!m) throw new Error("Diga o motivo do descarte.");
  return `Descartada por ${nome} em ${dataBr(hoje)}: ${m}`;
}

/** Hoje em São Paulo, AAAA-MM-DD. */
export function hojeSaoPaulo(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

/** Lê um arquivo .txt/.md no navegador; o conteúdo não sai daqui a não ser para a IA. */
export function arquivoAceito(nome: string) {
  return /\.(txt|md)$/i.test(nome);
}
