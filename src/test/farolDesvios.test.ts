import { describe, it, expect } from "vitest";
import { farolDesvios, faltaTexto, itemDesvio, mesesSeguidosFora, piorCor, seguidosTexto, tendencia } from "@/features/metas/lib/farolDesvios";
import { linhasReuniao, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";
import { REGRAS_PADRAO } from "@/features/metas/lib/regrasFarol";
import { MESES_2S26 } from "@/hooks/useMetasBase";
import type { CorFarol } from "@/lib/farol";

const mes = "2026-10";
/** Histórico de jul a dez: cores e atingimentos por mês (null = sem farol). */
const hist = (cores: (CorFarol | null)[], atings: (number | null)[] = []) => MESES_2S26.map((m, k) => ({ mes: m, cor: cores[k] ?? null, ating: atings[k] ?? null }));
const linha = (id: string, o: Partial<LinhaReuniao> = {}): LinhaReuniao => ({
  id, nome: `Item ${id}`, cadeiraId: "c1", cadeira: "Comercial", objetivo: "Crescer", unidade: null, cor: "vermelho", critico: false, pendente: false,
  valor: 80, meta: 100, ating: 0.8, difPct: -0.2, realizadoTexto: "80", analise: null, estado: "sem",
  objetivoId: "o1", okrId: null, grupo: "estrategico", sentido: "maior", historico: hist([null, null, null, "vermelho"], [null, null, null, 0.8]), ...o,
});

describe("pior cor do grupo", () => {
  it("basta um vermelho; sem farol não conta", () => {
    expect(piorCor(["verde", "amarelo", "vermelho"])).toBe("vermelho");
    expect(piorCor(["verde", null, "amarelo"])).toBe("amarelo");
    expect(piorCor(["verde", null])).toBe("verde");
    expect(piorCor([null, null])).toBeNull();
    expect(piorCor([])).toBeNull();
  });
});

describe("análise de cada item fora da meta", () => {
  it("meses seguidos fora: amarelo e vermelho contam, verde ou sem farol interrompem", () => {
    expect(mesesSeguidosFora(linha("a", { historico: hist(["vermelho", "verde", "amarelo", "vermelho"]) }), mes)).toBe(2);
    expect(mesesSeguidosFora(linha("a", { historico: hist(["vermelho", "amarelo", "vermelho", "vermelho"]) }), mes)).toBe(4);
    expect(mesesSeguidosFora(linha("a", { historico: hist(["vermelho", "vermelho", null, "vermelho"]) }), mes)).toBe(1);
    expect(mesesSeguidosFora(linha("a", { historico: hist(["vermelho", "vermelho", "vermelho", "verde"]) }), mes)).toBe(0);
    expect(seguidosTexto(1)).toBe("Fora da meta só neste mês");
    expect(seguidosTexto(3)).toBe("3 meses seguidos fora da meta");
  });
  it("tendência compara com o último mês anterior que tem atingimento", () => {
    expect(tendencia(linha("a", { historico: hist([], [0.5, null, 0.7, 0.8]) }), mes)).toBe("melhorando");
    expect(tendencia(linha("a", { historico: hist([], [0.9, 0.85, null, 0.8]) }), mes)).toBe("piorando");
    expect(tendencia(linha("a", { historico: hist([], [null, null, 0.802, 0.8]) }), mes)).toBe("estavel");
    expect(tendencia(linha("a", { historico: hist([], [null, null, null, 0.8]) }), mes)).toBeNull();
    expect(tendencia(linha("a", { historico: hist([], [0.5, 0.6, 0.7, null]) }), mes)).toBeNull();
  });
  it("quanto falta, em número e em % da meta, com o sentido do indicador", () => {
    expect(faltaTexto(itemDesvio(linha("a", { valor: 310, meta: 400 }), mes))).toBe("Faltam 90 (22,5%) para a meta");
    expect(faltaTexto(itemDesvio(linha("a", { valor: 33, meta: 30, sentido: "menor", unidade: "dias" }), mes))).toBe("Passou 3 dias (10%) do limite");
    expect(faltaTexto(itemDesvio(linha("a", { valor: null, meta: 100 }), mes))).toBe("Sem número no mês");
    expect(faltaTexto(itemDesvio(linha("a", { valor: 5, meta: null }), mes))).toBe("Sem meta em número");
  });
  it("o FCA é o mesmo estado da Reunião mensal", () => {
    expect(itemDesvio(linha("a", { estado: "completa" }), mes).fca).toBe("completa");
  });
});

describe("grupos por objetivo, OKR e cadeira", () => {
  const objetivos = [{ id: "o1", codigo: "OE1", perspectiva: "F", descricao: "Crescer" }, { id: "o2", codigo: "OE2", perspectiva: "C", descricao: "Encantar" }];
  const okrs = [{ id: "k1", codigo: "OKR1", nome: "Vender mais", semestre: "2026.2" }];
  const linhas = [
    linha("a", { cor: "verde" }),
    linha("b", { cor: "amarelo", ating: 0.97 }),
    linha("c", { objetivoId: "o2", cor: "verde" }),
    linha("d", { objetivoId: "o2", cor: "vermelho", critico: true, ating: 0.9 }),
    linha("e", { objetivoId: "o2", cor: "vermelho", ating: 0.5 }),
    linha("k", { grupo: "kr", objetivoId: null, okrId: "k1", cor: "amarelo" }),
    linha("x", { grupo: "kr", objetivoId: null, okrId: null, cor: null }),
    linha("z", { grupo: "cesta", objetivoId: null, cadeiraId: "c2", cadeira: "Operações", cor: "verde" }),
  ];
  const r = farolDesvios(linhas, mes, objetivos, okrs);
  it("objetivo com a pior cor dos seus indicadores, o mais grave primeiro", () => {
    expect(r.objetivos.map((g) => [g.titulo, g.cor, g.fora.length, g.total])).toEqual([["OE2 · Encantar", "vermelho", 2, 3], ["OE1 · Crescer", "amarelo", 1, 2]]);
  });
  it("dentro do grupo, desvio crítico primeiro e depois o mais longe da meta", () => {
    expect(r.objetivos[0].fora.map((i) => i.linha.id)).toEqual(["d", "e"]);
  });
  it("KRs vão para o OKR; sem OKR e sem farol ficam no fim", () => {
    expect(r.okrs.map((g) => [g.titulo, g.cor, g.comFarol])).toEqual([["OKR1 · Vender mais", "amarelo", 1], ["Sem OKR", null, 0]]);
  });
  it("cesta por cadeira; grupo todo na meta não lista nada", () => {
    expect(r.cesta).toEqual([expect.objectContaining({ titulo: "Operações", cor: "verde", fora: [] })]);
  });
});

describe("linhas da reunião levam o que o farol de desvios precisa", () => {
  it("objetivo, OKR, tipo, sentido e o farol de cada mês do semestre", () => {
    const ind = { id: "a", codigo: "KR.a", nome: "KR a", cadeira_id: "c1", objetivo_id: null, okr_id: "k1", status: "ativo", parent_id: null, origem: "okr",
      sentido: "menor", meta_semestre: null, meta_texto: null, tipo_apontamento: "valor_mensal", unidade: null };
    const lancs = ["2026-09", "2026-10"].map((competencia, k) => ({ indicador_id: "a", competencia, valor: [150, 120][k], revisao: 1, sem_medicao: false, updated_at: "2026-11-05T12:00:00Z" }));
    const metas = ["2026-09", "2026-10"].map((competencia) => ({ indicador_id: "a", competencia, meta_mes: 100 }));
    const [l] = linhasReuniao({ mes, indicadores: [ind], cadeiras: [{ id: "c1", nome: "Comercial", diretor_user_id: null, diretor_nome: null, ativo: true }] as any, objetivos: [],
      lancs, metas, arvore: { m: {}, d: null }, situacoes: [], enviados: [], regras: REGRAS_PADRAO, hoje: new Date(2026, 10, 20) });
    expect(l).toMatchObject({ okrId: "k1", objetivoId: null, grupo: "kr", sentido: "menor" });
    expect(l.historico).toHaveLength(MESES_2S26.length);
    expect(l.historico.find((h) => h.mes === "2026-10")).toMatchObject({ cor: "vermelho" });
    expect(tendencia(l, mes)).toBe("melhorando");
  });
});
