/**
 * Contagem do portfólio por classificação, a partir dos projetos do banco.
 * Antes o Dashboard usava números fixos no código (total 143 e classificações somando 144).
 * O total é o número de projetos recebidos; projetos com classificação fora da lista contam
 * só no total.
 */
export function contarPorClassificacao<C extends string>(
  projetos: readonly { classificacao?: string | null }[],
  classes: readonly C[],
): { porClasse: Record<C, number>; total: number } {
  const porClasse = Object.fromEntries(classes.map((c) => [c, 0])) as Record<C, number>;
  for (const p of projetos) {
    const c = p.classificacao as C;
    if (c in porClasse) porClasse[c] += 1;
  }
  return { porClasse, total: projetos.length };
}

/** Percentual inteiro de parte sobre total, sem dividir por zero. */
export const pctDoTotal = (parte: number, total: number) => (total > 0 ? Math.round((parte / total) * 100) : 0);
