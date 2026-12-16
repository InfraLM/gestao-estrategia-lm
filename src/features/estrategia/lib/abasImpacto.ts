/**
 * Abas que saíram do Impacto Estratégico (decisão d35 da Naira, vídeo de 14/12 17:11):
 * - Cadastro de iniciativas → Portfólio Estratégico (PMO), aba "Iniciativas e melhorias";
 * - Integração processos → página nova "Processos", no menu junto da Estrutura organizacional;
 * - Orçado x realizado → Portfólio Estratégico, aba "Orçado x realizado" (só Governança e CEO).
 * Links antigos (`/impacto-estrategico?aba=...`) redirecionam para o lugar novo.
 */
export const ABAS_QUE_SAIRAM: Record<string, string> = {
  cadastro: "/portfolio?aba=iniciativas",
  processos: "/processos",
  "orcado-realizado": "/portfolio?aba=orcado-realizado",
};

/** Destino novo de uma aba antiga do Impacto, ou null se a aba continua no Impacto. */
export function destinoAbaAntigaImpacto(aba: string | null): string | null {
  return aba ? ABAS_QUE_SAIRAM[aba] ?? null : null;
}

/** Abas que continuam no Impacto; as de orçamento e sugestões só para Governança e CEO. */
export function abaImpactoValida(pedida: string | null, govOuCeo: boolean): string {
  const p = pedida ?? "objetivos";
  if (p === "vinculos") return p;
  if (govOuCeo && (p === "orcamento" || p === "sugestoes")) return p;
  return "objetivos";
}
