/**
 * Filtro por cadeira responsável no Portfólio Estratégico.
 * Pedido da Naira (14/12, decisão d37): "Responsáveis dos projetos" não precisa ser uma aba;
 * é um filtro por responsável em cima do portfólio.
 */

/** Opção do filtro para os projetos que ainda não têm cadeira principal confirmada pela Governança. */
export const SEM_CADEIRA = "Sem cadeira confirmada";
/** Projeto com cadeira confirmada cujo nome a pessoa não pode ler (a regra do banco esconde a tabela de cadeiras). */
export const CADEIRA_SEM_NOME = "Cadeira sem nome visível";

export type CadeirasProjeto = { principal: string | null; apoio: string[] };

type ProjetoCadeira = { id: string; codigo: string; cadeira_id: string | null };
type Apoio = { projeto_id: string; cadeira_id: string };
type Cadeira = { id: string; nome: string };

/** Nomes da cadeira principal e das de apoio de cada projeto, pelo código do projeto (o id que o Portfólio usa). */
export function cadeirasPorProjeto(projetos: ProjetoCadeira[], apoio: Apoio[], cadeiras: Cadeira[]): Record<string, CadeirasProjeto> {
  const nome = (id: string | null) => (id ? cadeiras.find((c) => c.id === id)?.nome ?? CADEIRA_SEM_NOME : null);
  return Object.fromEntries(projetos.map((p) => [p.codigo, {
    principal: nome(p.cadeira_id),
    apoio: [...new Set(apoio.filter((a) => a.projeto_id === p.id).map((a) => nome(a.cadeira_id)).filter((n): n is string => !!n))],
  }]));
}

/** Opções do filtro: as cadeiras que aparecem em algum projeto, em ordem alfabética, e "Sem cadeira confirmada" no fim. */
export function opcoesCadeira(mapa: Record<string, CadeirasProjeto>): string[] {
  const nomes = new Set<string>();
  Object.values(mapa).forEach((c) => { if (c.principal) nomes.add(c.principal); c.apoio.forEach((n) => nomes.add(n)); });
  return [...[...nomes].sort((a, b) => a.localeCompare(b, "pt-BR")), SEM_CADEIRA];
}

/** O projeto entra quando a cadeira escolhida é a principal ou de apoio dele, ou quando ele ainda não tem cadeira e "Sem cadeira confirmada" está marcada. */
export function passaFiltroCadeira(c: CadeirasProjeto | undefined, selecionadas: string[]): boolean {
  if (!selecionadas.length) return true;
  if (!c?.principal && selecionadas.includes(SEM_CADEIRA)) return true;
  return !!c && [c.principal, ...c.apoio].some((n) => !!n && selecionadas.includes(n));
}
