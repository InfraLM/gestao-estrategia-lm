import { desvio, passouDoLimiar } from "@/features/estrategia/lib/orcadoRealizado";
import { principalProjeto } from "@/lib/impactoFinanceiro";

/**
 * Execução por objetivo (cr20): quanto das iniciativas de um objetivo já foi feito
 * e se o gasto dos projetos passou do budget liberado.
 * Tudo aqui é cálculo puro, sem banco: a tela passa os dados que já carrega.
 */

/** Peso usado quando o projeto não tem o % de avanço informado no PMO (estimativa pelo status). */
export const STATUS_PESO: Record<string, number> = {
  "Concluído": 1, "Validação": 0.85, "Encerramento": 0.9,
  "Em Andamento": 0.5, "A Iniciar": 0.1, "Backlog": 0,
  "Pausado": 0.3, "Atrasado": 0.4, "Em Avaliação": 0.2, "Cancelado": 0,
};

/** Limite padrão do desvio do budget, o mesmo da aba Orçado x realizado. */
export const LIMITE_DESVIO_PCT = 5;

export type ProjetoExecucao = { status: string; avancoPct?: number | null };

/** % de avanço de um projeto: o informado no PMO (0 a 100) ou, sem ele, a estimativa pelo status. */
export function avancoProjeto(p: ProjetoExecucao): { pct: number; medido: boolean } {
  const n = p.avancoPct == null ? null : Number(p.avancoPct);
  if (n != null && Number.isFinite(n)) return { pct: Math.min(100, Math.max(0, n)), medido: true };
  return { pct: (STATUS_PESO[p.status] ?? 0) * 100, medido: false };
}

/**
 * % de execução de um conjunto de projetos: média do avanço de cada um.
 * Projetos cancelados ficam fora da conta (não puxam a média para baixo).
 */
export function execucaoProjetos(ps: ProjetoExecucao[]) {
  const validos = ps.filter((p) => p.status !== "Cancelado");
  const avancos = validos.map(avancoProjeto);
  const medidos = avancos.filter((a) => a.medido).length;
  const pct = avancos.length ? Math.round(avancos.reduce((s, a) => s + a.pct, 0) / avancos.length) : 0;
  return { pct, considerados: validos.length, medidos, estimados: validos.length - medidos, cancelados: ps.length - validos.length };
}

/** Iniciativas do objetivo: concluídas ÷ não canceladas. Recebe o status efetivo (com "atrasada"). */
export function execucaoIniciativas(statusEfetivos: string[]) {
  const consideradas = statusEfetivos.filter((s) => s !== "cancelada");
  const concluidas = consideradas.filter((s) => s === "concluida").length;
  const atrasadas = consideradas.filter((s) => s === "atrasada").length;
  return { concluidas, consideradas: consideradas.length, atrasadas, pct: consideradas.length ? Math.round((concluidas / consideradas.length) * 100) : null };
}

/**
 * Desvio do realizado contra o budget liberado (em %). Gasto é despesa: só acende quando passa do budget
 * acima do limite. Sem budget ou sem realizado, não há desvio.
 */
export function desvioBudget(budget: number | null, realizado: number | null, limitePct = LIMITE_DESVIO_PCT) {
  if (budget == null || realizado == null || budget <= 0) return { desvioPct: null as number | null, estouro: false };
  const d = desvio(realizado, budget);
  return { desvioPct: d == null ? null : d * 100, estouro: passouDoLimiar(d, "despesa", limitePct) };
}

/**
 * Centros de custo do objetivo: os centros confirmados dos projetos cujo vínculo principal é este objetivo,
 * com o realizado acumulado até o mês. Um centro só fica confirmado em um projeto, então nada soma duas vezes.
 */
export function centrosDoObjetivo(obj: string, projetos: any[], vs: any[], inds: any[], centros: any[], espelho: any[], ate: string) {
  const ps = projetos.filter((p) => principalProjeto(p.id, vs, inds).objetivo === obj);
  const linhas: { centro: string; projeto: string; realizado: number | null; ultima: string | null }[] = [];
  for (const p of ps) {
    for (const c of centros.filter((c) => c.projeto_id === p.id && c.status === "confirmado")) {
      const doCentro = espelho.filter((e) => e.centro_custo === c.centro_custo && e.competencia <= ate);
      linhas.push({
        centro: c.centro_custo,
        projeto: p.codigo ?? p.id,
        realizado: doCentro.length ? doCentro.reduce((s, e) => s + Number(e.realizado), 0) : null,
        ultima: doCentro.map((e) => e.competencia).sort().at(-1) ?? null,
      });
    }
  }
  return linhas.sort((a, b) => (b.realizado ?? -1) - (a.realizado ?? -1));
}
