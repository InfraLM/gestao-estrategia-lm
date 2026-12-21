import { describe, it, expect } from 'vitest';
import { espelhoComFpa, nomesCentrosFpa, realizadoProjeto, type LinhaFpaGasto } from '@/lib/impactoFinanceiro';
import { custoDoProjeto } from '@/features/pmo/lib/farolUnico';

const l = (centro_custo_id: number, centro_custo_nome: string, mes: number, item_chave: string, realizado: number): LinhaFpaGasto =>
  ({ ano: 2026, mes, centro_custo_id, centro_custo_nome, item_chave, realizado });
const fpa = [
  l(39, 'Projeto MEC', 10, '04', 1000), l(39, 'Projeto MEC', 10, '06', 500), l(39, 'Projeto MEC', 11, '05', 250),
  l(39, 'Projeto MEC', 11, '08', 9999), // despesa financeira: não é gasto do projeto
  l(0, 'Empresa (consolidado)', 10, '04', 777777), // consolidado nunca entra
  l(30, 'LM DAY', 10, '04', 300),
];
const conf = (projeto_id: string, centro_custo: string, status = 'confirmado') => ({ projeto_id, centro_custo, status });

describe('Realizado por projeto pela API do FP&A', () => {
  it('centro confirmado pelo nome soma só as categorias de gasto, mês a mês', () => {
    const esp = espelhoComFpa([], fpa, [conf('p1', 'Projeto MEC')]);
    expect(esp).toEqual([
      { centro_custo: 'Projeto MEC', competencia: '2026-10', realizado: 1500, origem: 'fpa' },
      { centro_custo: 'Projeto MEC', competencia: '2026-11', realizado: 250, origem: 'fpa' },
    ]);
    expect(realizadoProjeto('p1', [conf('p1', 'Projeto MEC')], esp, '2026-12')).toMatchObject({ valor: 1750, faltantes: 0, ultima: '2026-11' });
  });

  it('acha o centro pelo número ou pelo nome sem acento e sem maiúscula', () => {
    expect(espelhoComFpa([], fpa, [conf('p1', '39')]).map((e) => e.realizado)).toEqual([1500, 250]);
    expect(espelhoComFpa([], [l(5, 'Formação em Paciente Grave - Presencial', 10, '04', 10)], [conf('p1', ' formacao em paciente  grave - presencial ')])).toHaveLength(1);
  });

  it('planilha importada continua valendo e não soma com o FP&A', () => {
    const planilha = [{ centro_custo: 'Projeto MEC', competencia: '2026-10', realizado: 42 }];
    const esp = espelhoComFpa(planilha, fpa, [conf('p1', 'Projeto MEC'), conf('p2', 'LM DAY')]);
    expect(esp.filter((e) => e.centro_custo === 'Projeto MEC')).toEqual(planilha);
    expect(esp.filter((e) => e.centro_custo === 'LM DAY')).toEqual([{ centro_custo: 'LM DAY', competencia: '2026-10', realizado: 300, origem: 'fpa' }]);
  });

  it('centro só proposto, centro inexistente e o consolidado não viram realizado', () => {
    expect(espelhoComFpa([], fpa, [conf('p1', 'Projeto MEC', 'proposto')])).toEqual([]);
    expect(espelhoComFpa([], fpa, [conf('p1', 'Centro que não existe')])).toEqual([]);
    expect(espelhoComFpa([], fpa, [conf('p1', '0')])).toEqual([]);
  });

  it('farol do projeto passa a ter realizado e acusa estouro acima de 5% do budget', () => {
    const centros = [conf('p1', 'Projeto MEC')];
    const esp = espelhoComFpa([], fpa, centros);
    expect(custoDoProjeto('p1', [{ projeto_id: 'p1', budget_liberado: 2000 }], centros, esp, '2026-12')).toMatchObject({ realizado: 1750, situacao: 'dentro' });
    expect(custoDoProjeto('p1', [{ projeto_id: 'p1', budget_liberado: 1500 }], centros, esp, '2026-12')).toMatchObject({ situacao: 'estouro' });
    expect(custoDoProjeto('p1', [], centros, esp, '2026-12').situacao).toBe('sem-budget');
  });

  it('lista de nomes para sugerir sem o consolidado e sem repetir', () => {
    expect(nomesCentrosFpa(fpa)).toEqual(['LM DAY', 'Projeto MEC']);
  });
});
