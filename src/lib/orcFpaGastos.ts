import { supabase } from '@/integrations/supabase/client';
import { CATEGORIAS_GASTO_PROJETO, type LinhaFpaGasto } from '@/lib/impactoFinanceiro';

const db = supabase as any;
const PAGINA = 1000;

/**
 * Gastos por centro de custo e mês que a sincronização do FP&A gravou em orc_fpa_linhas (visão competência,
 * só as categorias de CATEGORIAS_GASTO_PROJETO). A tabela só é lida por Governança/CEO com acesso ao orçamento;
 * para os demais o banco devolve lista vazia e as telas continuam usando só o espelho da planilha.
 * Lê em páginas para não esbarrar no limite de linhas por consulta.
 */
export async function lerGastosFpa(): Promise<LinhaFpaGasto[]> {
  const linhas: LinhaFpaGasto[] = [];
  for (let de = 0; de < 20 * PAGINA; de += PAGINA) {
    const { data, error } = await db
      .from('orc_fpa_linhas')
      .select('ano,mes,centro_custo_id,centro_custo_nome,item_chave,realizado')
      .eq('visao', 'competencia')
      .eq('item_tipo', 'categoria')
      .in('item_chave', CATEGORIAS_GASTO_PROJETO)
      .gt('centro_custo_id', 0)
      .order('ano').order('mes').order('centro_custo_id').order('item_chave')
      .range(de, de + PAGINA - 1);
    if (error) throw error;
    linhas.push(...(data ?? []));
    if (!data || data.length < PAGINA) break;
  }
  return linhas;
}
