/**
 * Objetivos do BSC para as telas de processos (Matriz de processos e Melhorias).
 * Fonte: cadastro do app (mt_objetivos, BSC vigente Rev.03). Antes as duas telas tinham listas
 * fixas e diferentes entre si (decisão da triagem de 14/12/2026: vale a lista do banco).
 */
export type PerspectivaCurta = "Financeira" | "Cliente" | "Processos" | "Aprendizagem";

export type ObjetivoBsc = {
  /** Chave em que o vínculo fica guardado (ver `chaveMatriz` e `chaveMelhoria`). */
  chave: string;
  /** Código exibido (Rev.03). */
  codigo: string;
  nome: string;
  perspectiva: PerspectivaCurta;
  /** KPIs do objetivo, para marcar a qual deles a melhoria contribui. */
  krs: string[];
};

type LinhaObjetivo = { id: string; codigo: string; descricao: string; perspectiva: string; codigo_anterior?: string | null };
type LinhaIndicador = { nome: string; objetivo_id?: string | null; origem?: string | null; status?: string | null; parent_id?: string | null; nivel?: string | null };

const ORDEM: PerspectivaCurta[] = ["Financeira", "Cliente", "Processos", "Aprendizagem"];

export function perspectivaCurta(p: string): PerspectivaCurta {
  const t = p.toLowerCase();
  if (t.startsWith("finan")) return "Financeira";
  if (t.startsWith("client")) return "Cliente";
  if (t.startsWith("process")) return "Processos";
  return "Aprendizagem";
}

/**
 * Matriz: os vínculos já gravados usam os códigos da Rev.02. Na Rev.03 os códigos foram
 * renumerados (ex.: o F.01 de hoje era o F.02), então a chave é o código anterior; objetivo novo
 * (sem código anterior, como o C.02) usa o próprio código, que não existia na Rev.02.
 */
export const chaveMatriz = (o: LinhaObjetivo) => o.codigo_anterior || o.codigo;

/**
 * Melhorias: as melhorias já gravadas usam códigos de uma lista antiga (sem relação com a Rev.03).
 * Para não trocar o sentido delas, a escolha nova leva o prefixo "bsc3:".
 */
export const PREFIXO_MELHORIA = "bsc3:";
export const chaveMelhoria = (o: LinhaObjetivo) => `${PREFIXO_MELHORIA}${o.codigo}`;

export function objetivosDoBanco(
  objetivos: readonly LinhaObjetivo[],
  indicadores: readonly LinhaIndicador[],
  chave: (o: LinhaObjetivo) => string,
): ObjetivoBsc[] {
  return objetivos
    .map((o) => ({
      chave: chave(o),
      codigo: o.codigo,
      nome: o.descricao,
      perspectiva: perspectivaCurta(o.perspectiva),
      krs: indicadores
        .filter((i) => i.objetivo_id === o.id && i.origem === "bsc" && (i.status ?? "ativo") === "ativo" && !i.parent_id && i.nivel !== "Operacional" && i.nivel !== "Métrica-mãe")
        .map((i) => i.nome)
        .sort((a, b) => a.localeCompare(b, "pt-BR")),
    }))
    .sort((a, b) => ORDEM.indexOf(a.perspectiva) - ORDEM.indexOf(b.perspectiva) || a.codigo.localeCompare(b.codigo));
}
