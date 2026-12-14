import { describe, it, expect } from "vitest";
import { valorParaTexto, lancamentoDoMes, preencherDoLancamento, semMarcaDoLancamento, respostaVazia, type KpiRetrato, type LancamentoMes } from "@/lib/rotinaSemanal";

const SEM = "2026-12-14";
const k = (id: string, extra: Partial<KpiRetrato> = {}): KpiRetrato => ({
  indicador_id: id, codigo: id, nome: id, origem: "cesta", peso: 1, unidade: null, competencia: "2026-11", meta_mes: 100, realizado: 80,
  atingimento: 0.8, faixa: null, congelado_em: "", tipo_apontamento: "valor_mensal", ...extra,
} as KpiRetrato);
const l = (id: string, extra: Partial<LancamentoMes> = {}): LancamentoMes => ({ indicador_id: id, competencia: "2026-11", revisao: 1, ...extra });

describe("Check-in com os números do Lançar mês (cr15)", () => {
  it("escreve o número com vírgula e sem ponto de milhar, como o gatilho do desvio lê", () => {
    expect(valorParaTexto(1234.5)).toBe("1234,5");
    expect(valorParaTexto(0.5)).toBe("0,5");
    expect(valorParaTexto(1234567)).toBe("1234567");
    expect(valorParaTexto(null)).toBe("");
    expect(valorParaTexto(undefined)).toBe("");
  });

  it("usa a maior revisão do mês do indicador", () => {
    const lancs = [l("a", { revisao: 1, valor: 1 }), l("a", { revisao: 3, valor: 3 }), l("a", { revisao: 2, valor: 2 }), l("a", { competencia: "2026-10", revisao: 9 }), l("b", { revisao: 7 })];
    expect(lancamentoDoMes(lancs, "a", "2026-11")?.valor).toBe(3);
    expect(lancamentoDoMes(lancs, "a", null)).toBeNull();
    expect(lancamentoDoMes(lancs, "c", "2026-11")).toBeNull();
  });

  it("desvio crítico de valor recebe o valor do mês", () => {
    const out = preencherDoLancamento([k("a", { desvio_critico: true, realizado: 1234.5 })], [], [], SEM);
    expect(out[0].situacao_atual).toBe("1234,5");
    expect(out[0].do_lancamento).toEqual(["valor"]);
  });

  it("não sobrescreve o que o diretor já digitou", () => {
    const resp = [{ ...respostaVazia("a", SEM), desvio_critico: true, situacao_atual: "75" }];
    const out = preencherDoLancamento([k("a", { realizado: 80 })], resp, [], SEM);
    expect(out[0].situacao_atual).toBe("75");
    expect(out[0].do_lancamento).toBeUndefined();
  });

  it("KPI de valor sem desvio não ganha resposta (o valor já aparece na tela)", () => {
    expect(preencherDoLancamento([k("a")], [], [l("a", { valor: 80 })], SEM)).toEqual([]);
  });

  it("meta do semestre copia a declaração e a justificativa", () => {
    const out = preencherDoLancamento([k("s", { tipo_apontamento: "valor_periodo" })], [], [l("s", { declaracao: "off", justificativa: "lançamento em janeiro" })], SEM);
    expect(out[0]).toMatchObject({ declaracao: "off", justificativa: "lançamento em janeiro", do_lancamento: ["declaracao"] });
  });

  it("entrega copia o status e o avanço", () => {
    const out = preencherDoLancamento([k("e", { tipo_apontamento: "entrega" })], [], [l("e", { status_entrega: "em_implantacao", avanco_pct: 40 })], SEM);
    expect(out[0]).toMatchObject({ status_entrega: "em_implantacao", avanco_pct: "40", do_lancamento: ["status"] });
  });

  it("ignora lançamento de outro mês e status desconhecido", () => {
    const ret = [k("e", { tipo_apontamento: "entrega" }), k("x", { tipo_apontamento: "entrega" })];
    const out = preencherDoLancamento(ret, [], [l("e", { competencia: "2026-10", status_entrega: "implantada" }), l("x", { status_entrega: "qualquer" })], SEM);
    expect(out).toEqual([]);
  });

  it("apontamento voluntário fica de fora, a não ser que vire desvio", () => {
    const lanc = [l("s", { declaracao: "on" })];
    expect(preencherDoLancamento([k("s", { tipo_apontamento: "valor_periodo", voluntario: true })], [], lanc, SEM)).toEqual([]);
    const out = preencherDoLancamento([k("v", { voluntario: true, desvio_critico: true, realizado: 10 })], [], [], SEM);
    expect(out[0].situacao_atual).toBe("10");
  });

  it("mexer no campo tira o aviso daquele campo", () => {
    const r = { ...respostaVazia("a", SEM), do_lancamento: ["valor", "declaracao"] as const } as any;
    expect(semMarcaDoLancamento(r, { situacao_atual: "1" })).toEqual(["declaracao"]);
    expect(semMarcaDoLancamento(r, { justificativa: "x" })).toEqual(["valor"]);
    expect(semMarcaDoLancamento(r, { ok: true })).toEqual(["valor", "declaracao"]);
  });
});
