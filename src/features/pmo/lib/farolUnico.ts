import { realizadoProjeto } from "@/lib/impactoFinanceiro";
import { desvioBudget } from "@/features/estrategia/lib/execucaoObjetivo";

/**
 * Decisão d36 da Naira (14/12/2026): o Status Report "já tem o farol", então a página separada
 * "Farol de Status Report" é consolidada nele. Fica o semáforo de origem (On-Track, Alerta, Off-Track)
 * e cada linha de projeto mostra escopo, custo e cronograma; o custo é o budget previsto x realizado
 * do relatório financeiro.
 *
 * Nasce só para super_admin (Naira e Arthur) até o ok dela; "?visual=atual" mostra a tela de hoje para
 * comparar. Para virar padrão de todos, basta esta função devolver true.
 */
export function usaFarolUnico(roles: string[], busca: string): boolean {
  if (new URLSearchParams(busca).get("visual") === "atual") return false;
  return roles.includes("super_admin");
}

export type SituacaoCusto = "sem-budget" | "sem-realizado" | "dentro" | "estouro";
export type CustoProjeto = {
  previsto: number | null;
  realizado: number | null;
  /** Último mês com realizado no relatório financeiro (AAAA-MM). */
  ate: string | null;
  /** Centros de custo confirmados do projeto que ainda não têm realizado. */
  faltantes: number;
  pct: number | null;
  desvioPct: number | null;
  situacao: SituacaoCusto;
};

/**
 * Budget previsto (orc_projeto_budget.budget_liberado) x realizado (orc_realizado_espelho dos centros de custo
 * confirmados do projeto), com a mesma conta da Execução por objetivo: estouro só acima de 5% do budget.
 * Sem budget ou sem realizado, diz isso; nunca inventa zero.
 */
export function custoDoProjeto(projetoId: string, budgets: any[], centros: any[], espelho: any[], ate: string): CustoProjeto {
  const b = budgets.find((x) => x.projeto_id === projetoId)?.budget_liberado;
  const previsto = b == null ? null : Number(b);
  const r = realizadoProjeto(projetoId, centros, espelho, ate);
  const d = desvioBudget(previsto, r.valor);
  const pct = previsto != null && previsto > 0 && r.valor != null ? (r.valor / previsto) * 100 : null;
  const situacao: SituacaoCusto = previsto == null ? "sem-budget" : r.valor == null ? "sem-realizado" : d.estouro ? "estouro" : "dentro";
  return { previsto, realizado: r.valor, ate: r.ultima, faltantes: r.faltantes, pct, desvioPct: d.desvioPct, situacao };
}
