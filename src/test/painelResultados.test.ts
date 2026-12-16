import { describe, it, expect } from "vitest";
import { arvoreBsc, blocoDe, montarPainel, resumir, situacaoAtual, VINCULO_BSC, type IndPainel, type FontesPainel } from "@/features/estrategia/lib/painelResultados";
import { celulaMes, serieDe } from "@/features/metas/lib/matrizApontamentos";

const ind = (o: Partial<IndPainel> = {}): IndPainel => ({
  id: "k1", codigo: "cesta.x.01", nome: "Item", origem: "cesta", status: "ativo", parent_id: null, okr_id: null, cadeira_id: "c1",
  peso: 0.5, sentido: "maior", meta_semestre: 600, meta_texto: null, tipo_apontamento: "valor_mensal", apuracao: null,
  analise_configurada_em: null, frequencia: null, ...o,
} as IndPainel);
const hoje = new Date(2026, 11, 15); // 15/12: novembro já fechado, dezembro aberto
const fontes = (o: Partial<FontesPainel> = {}): FontesPainel => ({ lancs: [], metas: [], checkouts: [], arvore: { m: {}, d: null }, farolPct: () => 0.05, hoje, ...o });
const metas = (id: string, v: number) => ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].map((competencia) => ({ indicador_id: id, competencia, meta_mes: v }));

describe("painel de resultados da árvore de KPIs", () => {
  it("separa NSM, KR e cesta; BSC sem nível estratégico/tático, arquivados e componentes ficam de fora", () => {
    expect(blocoDe({ origem: "okr", codigo: "NSM-1" })).toBe("nsm");
    expect(blocoDe({ origem: "okr", codigo: "OKR1-KR1" })).toBe("okr");
    expect(blocoDe({ origem: "cesta", codigo: "cesta.ian.01" })).toBe("cesta");
    expect(blocoDe({ origem: "bsc", codigo: "F01" })).toBeNull();
    const ls = montarPainel([ind(), ind({ id: "a", status: "arquivado" }), ind({ id: "p", parent_id: "k1" }), ind({ id: "b", origem: "bsc" })], fontes());
    expect(ls.map((l) => l.i.id)).toEqual(["k1"]);
  });

  it("sem nenhum número no app fica 'sem lançamento' (decisão 1a)", () => {
    const [l] = montarPainel([ind()], fontes({ metas: metas("k1", 100) }));
    expect(l.situacao).toBe("sem_lancamento");
    expect(l.ultimoMes).toBeNull();
  });

  it("situação = farol do último mês fechado com número; a célula é a mesma da Matriz", () => {
    const lancs = [{ indicador_id: "k1", competencia: "2026-09", valor: 100, revisao: 0 }, { indicador_id: "k1", competencia: "2026-10", valor: 80, revisao: 0 }];
    const f = fontes({ lancs, metas: metas("k1", 100) });
    const [l] = montarPainel([ind()], f);
    expect(l.ultimoMes).toBe("2026-10");
    expect(l.situacao).toBe("vermelho");
    expect(l.porMes["2026-09"].farol).toBe("verde");
    const daMatriz = celulaMes({ ...ind(), tipo_apontamento: "valor_mensal", farol_pct: 0.05 }, "2026-10", 100, 80, null, [], hoje, lancs[1] as any, serieDe("k1", lancs, metas("k1", 100)));
    expect(l.porMes["2026-10"].farol).toBe(daMatriz.farol);
    expect(l.porMes["2026-10"].valor).toBe(daMatriz.valor);
  });

  it("revisão mais nova do mês vale (reabertura não soma em dobro)", () => {
    const lancs = [{ indicador_id: "k1", competencia: "2026-10", valor: 50, revisao: 0 }, { indicador_id: "k1", competencia: "2026-10", valor: 100, revisao: 1 }];
    const [l] = montarPainel([ind()], fontes({ lancs, metas: metas("k1", 100) }));
    expect(l.porMes["2026-10"].valor).toBe(100);
    expect(l.situacao).toBe("verde");
  });

  it("somatório configurado acumula os meses com número", () => {
    const i = ind({ apuracao: "soma", analise_configurada_em: "2026-12-03T00:00:00Z" });
    const lancs = [{ indicador_id: "k1", competencia: "2026-07", valor: 100, revisao: 0 }, { indicador_id: "k1", competencia: "2026-08", valor: 90, revisao: 0 }];
    const [l] = montarPainel([i], fontes({ lancs, metas: metas("k1", 100) }));
    expect(l.forma).toBe("soma");
    expect(l.atual?.valor).toBe(190);
    expect(l.atual?.meta).toBe(200);
    expect(l.situacao).toBe("amarelo");
  });

  it("número sem meta mensal fica 'em acompanhamento'", () => {
    const lancs = [{ indicador_id: "k1", competencia: "2026-10", valor: 42, revisao: 0 }];
    const [l] = montarPainel([ind({ meta_semestre: null })], fontes({ lancs }));
    expect(l.situacao).toBe("acompanhamento");
    expect(l.ultimoMes).toBe("2026-10");
  });

  it("número mais novo sem farol aparece no apurado; a situação guarda o mês do último farol", () => {
    const lancs = [{ indicador_id: "k1", competencia: "2026-09", valor: 100, revisao: 0 }, { indicador_id: "k1", competencia: "2026-12", valor: 50, revisao: 0 }];
    const [l] = montarPainel([ind()], fontes({ lancs, metas: metas("k1", 100) }));
    expect(l.porMes["2026-12"].farol).toBeFalsy();
    expect(l.ultimoMes).toBe("2026-12");
    expect(l.atual?.valor).toBe(50);
    expect(l.mesFarol).toBe("2026-09");
    expect(l.situacao).toBe("verde");
  });

  it("resumo conta cada situação", () => {
    const r = resumir([{ situacao: "verde" }, { situacao: "verde" }, { situacao: "sem_lancamento" }] as any);
    expect(r).toMatchObject({ verde: 2, sem_lancamento: 1, vermelho: 0, total: 3 });
    expect(situacaoAtual({}).situacao).toBe("sem_lancamento");
  });

  it("etiqueta do BSC pelos 14 vínculos da árvore da Naira (12 KPIs distintos)", () => {
    expect(Object.keys(VINCULO_BSC)).toHaveLength(14);
    expect(new Set(Object.values(VINCULO_BSC)).size).toBe(12);
    const [l] = montarPainel([ind({ codigo: "cesta.ian.02" })], fontes());
    expect(l.bsc).toMatch(/^C01-a NPS/);
  });

  it("BSC estratégico e tático entra no bloco 'bsc' (d32); operacional e métrica-mãe não", () => {
    expect(blocoDe({ origem: "bsc", codigo: "f01", nivel: "Estratégico" })).toBe("bsc");
    expect(blocoDe({ origem: "bsc", codigo: "f01.01", nivel: "Tático" })).toBe("bsc");
    expect(blocoDe({ origem: "bsc", codigo: "x", nivel: "Operacional" })).toBeNull();
    expect(blocoDe({ origem: "bsc", codigo: "nsm", nivel: "Métrica-mãe" })).toBeNull();
  });

  it("árvore do BSC: perspectivas na ordem F, C, P, AC; objetivo sem KPI some; táticos separados", () => {
    const objetivos = [
      { id: "oac", codigo: "AC.01", perspectiva: "Aprendizado e Crescimento", descricao: "Líderes" },
      { id: "of2", codigo: "F.02", perspectiva: "Financeira", descricao: "Expandir" },
      { id: "of1", codigo: "F.01", perspectiva: "Financeira", descricao: "Crescer gerando caixa" },
      { id: "oc", codigo: "C.01", perspectiva: "Cliente", descricao: "Aluno transformado" },
      { id: "op", codigo: "P.01", perspectiva: "Processos Internos", descricao: "Sem KPI no painel" },
    ];
    const bsc = (id: string, codigo: string, nivel: string, objetivo_id: string) => ind({ id, codigo, nome: codigo.toUpperCase(), origem: "bsc", nivel, objetivo_id, cadeira_id: null });
    const ls = montarPainel([
      bsc("t1", "f01.02", "Tático", "of1"), bsc("e1", "f01", "Estratégico", "of1"), bsc("t2", "f01.01", "Tático", "of1"),
      bsc("e2", "f02", "Estratégico", "of2"), bsc("e3", "c01-a", "Estratégico", "oc"), bsc("e4", "ac01", "Estratégico", "oac"),
      bsc("op", "p01.09", "Operacional", "op"), ind(),
    ], fontes());
    const arv = arvoreBsc(ls, objetivos);
    expect(arv.map((p) => p.chave)).toEqual(["F", "C", "AC"]);
    expect(arv[0].nome).toBe("Financeira");
    expect(arv[0].objetivos.map((o) => o.codigo)).toEqual(["F.01", "F.02"]);
    expect(arv[0].objetivos[0].estrategicos.map((l) => l.i.id)).toEqual(["e1"]);
    expect(arv[0].objetivos[0].taticos.map((l) => l.i.id)).toEqual(["t2", "t1"]);
    expect(arv.flatMap((p) => p.objetivos).some((o) => o.id === "op")).toBe(false);
  });
});
