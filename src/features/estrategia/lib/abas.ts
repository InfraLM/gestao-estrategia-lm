// Aba ativa da Estratégia guardada na URL (?aba=), para o link, o "voltar" e os pedidos de
// decisão presos a uma aba enxergarem a aba que está na tela (antes só a chegada lia a URL).
export const ABA_PADRAO_ESTRATEGIA = "formulacao";
const ABAS = ["formulacao", "planejamento", "okrs", "cadastro-bsc"];

export function abaDaEstrategia(aba: string | null, vePainel: boolean): string {
  if (aba === "painel-resultados") return vePainel ? aba : ABA_PADRAO_ESTRATEGIA;
  return aba && ABAS.includes(aba) ? aba : ABA_PADRAO_ESTRATEGIA;
}

/** Busca nova (sem "?") com a aba trocada; a aba padrão sai da URL. */
export function buscaComAba(search: string, aba: string): string {
  const p = new URLSearchParams(search);
  if (aba === ABA_PADRAO_ESTRATEGIA) p.delete("aba");
  else p.set("aba", aba);
  return p.toString();
}
