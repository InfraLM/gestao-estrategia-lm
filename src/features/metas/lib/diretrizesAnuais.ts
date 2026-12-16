// Diretrizes anuais (decisão d38 da Naira, 14/12/2026): o menu "OKRs" vira "Prioridade estratégica",
// com as diretrizes do ano em cima dos OKRs do semestre e da Cesta de metas. Em 2026 as prioridades
// do ano são os próprios OKRs; a partir de 2027 entram as diretrizes que a Governança cadastrar.

export type Diretriz = { titulo: string; descricao: string; objetivos_bsc: string };
export type AnoDiretrizes = { ano: string; observacao: string; diretrizes: Diretriz[]; __fonte?: "okrs" };
export type ConteudoDiretrizes = { anos: AnoDiretrizes[] };

/** Chave em conteudo_editavel; o prefixo "okrs." faz a edição seguir a permissão do módulo OKRs. */
export const CHAVE_DIRETRIZES = "okrs.diretrizes-anuais";

// Uma linha em branco em 2027 serve de modelo para o formulário "Editar" (linhas sem título não aparecem na tela).
export const DIRETRIZES_PADRAO: ConteudoDiretrizes = {
  anos: [
    { ano: "2027", observacao: "", diretrizes: [{ titulo: "", descricao: "", objetivos_bsc: "" }] },
    { ano: "2026", observacao: "Em 2026 as prioridades estratégicas do ano são os OKRs do semestre.", diretrizes: [], __fonte: "okrs" },
  ],
};

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Anos com cadastro, do mais novo para o mais antigo, sem repetir. */
export function anosDisponiveis(c: ConteudoDiretrizes | null | undefined): string[] {
  const anos = (c?.anos ?? []).map((a) => texto(a?.ano)).filter(Boolean);
  return [...new Set(anos)].sort((a, b) => b.localeCompare(a));
}

/** Ano aberto ao entrar: o pedido na URL, senão o ano corrente, senão o mais novo cadastrado. */
export function anoInicial(anos: string[], pedido: string | null, hoje = new Date()): string | null {
  if (pedido && anos.includes(pedido)) return pedido;
  const corrente = String(hoje.getFullYear());
  if (anos.includes(corrente)) return corrente;
  return anos[0] ?? null;
}

/** Diretrizes preenchidas de um ano (aceita linhas salvas só como texto). */
export function diretrizesDoAno(c: ConteudoDiretrizes | null | undefined, ano: string): { ano: AnoDiretrizes | null; lista: Diretriz[] } {
  const reg = (c?.anos ?? []).find((a) => texto(a?.ano) === ano) ?? null;
  const lista = (reg?.diretrizes ?? [])
    .map((d: unknown) => (typeof d === "string" ? { titulo: d, descricao: "", objetivos_bsc: "" } : (d as Diretriz)))
    .filter((d) => texto(d?.titulo))
    .map((d) => ({ titulo: texto(d.titulo), descricao: texto(d.descricao), objetivos_bsc: texto(d.objetivos_bsc) }));
  return { ano: reg, lista };
}
