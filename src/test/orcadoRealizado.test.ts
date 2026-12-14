import { describe, it, expect } from "vitest";
import {
  compararOrcado, centavosParaReais, ultimoMesFechado, passouDoLimiar, lerLimiar, LIMIAR_PADRAO, type LinhaFpa,
} from "@/features/estrategia/lib/orcadoRealizado";

// Valores fictícios, em centavos como chegam da API do FP&A.
const linha = (p: Partial<LinhaFpa> & Pick<LinhaFpa, "mes" | "item_chave">): LinhaFpa => ({
  item_tipo: "categoria", item_nome: p.item_chave, categoria_tipo: "despesa", formato: null,
  orcado: 0, realizado: 0, projetado: 0, ...p,
});

describe("Orçado x realizado (cr09)", () => {
  it("converte centavos (número ou texto do numeric) para reais", () => {
    expect(centavosParaReais("2846840446")).toBe(28468404.46);
    expect(centavosParaReais(null)).toBe(0);
    expect(centavosParaReais("abc")).toBe(0);
  });

  it("acumula até o mês escolhido e soma a previsão do ano inteiro", () => {
    const [r] = compararOrcado([
      linha({ mes: 1, item_chave: "06", orcado: 10000, realizado: 10000, projetado: 10000 }),
      linha({ mes: 2, item_chave: "06", orcado: 10000, realizado: 10400, projetado: 10400 }),
      linha({ mes: 3, item_chave: "06", orcado: 10000, realizado: 0, projetado: 10000 }),
    ], 2, 5);
    expect(r.orcadoAcum).toBe(200);
    expect(r.realizadoAcum).toBe(204);
    expect(r.desvioAcum).toBeCloseTo(0.02);
    expect(r.orcadoAno).toBe(300);
    expect(r.previsaoAno).toBe(304);
    expect(r.situacao).toBe("ok");
  });

  it("despesa acima do limiar = estouro; receita abaixo do limiar = estouro", () => {
    const res = compararOrcado([
      linha({ mes: 1, item_chave: "06", orcado: 10000, realizado: 10600, projetado: 10600 }),
      linha({ mes: 1, item_chave: "01", categoria_tipo: "receita", orcado: 10000, realizado: 9400, projetado: 9400 }),
      linha({ mes: 1, item_chave: "07", categoria_tipo: "receita", orcado: 10000, realizado: 12000, projetado: 12000 }),
    ], 1, 5);
    expect(res.map((r) => [r.chave, r.situacao])).toEqual([["01", "estouro"], ["06", "estouro"], ["07", "ok"]]);
  });

  it("limiar ajustável: o mesmo desvio de 6% acende com 5% e não acende com 10%", () => {
    const l = [linha({ mes: 1, item_chave: "06", orcado: 10000, realizado: 10600, projetado: 10600 })];
    expect(compararOrcado(l, 1, 5)[0].situacao).toBe("estouro");
    expect(compararOrcado(l, 1, 10)[0].situacao).toBe("ok");
    expect(compararOrcado(l, 1, 0)[0].situacao).toBe("estouro");
  });

  it("acumulado dentro do limiar, mas previsão do ano fora = risco", () => {
    const [r] = compararOrcado([
      linha({ mes: 1, item_chave: "06", orcado: 10000, realizado: 10000, projetado: 10000 }),
      linha({ mes: 2, item_chave: "06", orcado: 10000, realizado: 0, projetado: 15000 }),
    ], 1, 5);
    expect(r.situacao).toBe("risco");
  });

  it("item sem orçado mas com realizado (despesa ou receita) = sem orçado; itens em % ficam de fora", () => {
    expect(compararOrcado([linha({ mes: 1, item_chave: "19", categoria_tipo: "receita", orcado: 0, realizado: 5000, projetado: 5000 })], 1, 5)[0].situacao).toBe("sem-orcado");
    const res = compararOrcado([
      linha({ mes: 1, item_chave: "10", orcado: 0, realizado: 5000, projetado: 5000 }),
      linha({ mes: 1, item_chave: "Margem EBITDA (%)", item_tipo: "calculado", formato: "porcentagem", orcado: 0.2, realizado: 0.1 }),
    ], 1, 5);
    expect(res).toHaveLength(1);
    expect(res[0].situacao).toBe("sem-orcado");
  });

  it("EBITDA negativo: desvio pelo valor absoluto do orçado; Impostos Total conta como despesa", () => {
    const res = compararOrcado([
      linha({ mes: 1, item_chave: "EBITDA", item_tipo: "calculado", categoria_tipo: null, formato: "monetario", orcado: -10000, realizado: -12000, projetado: -12000 }),
      linha({ mes: 1, item_chave: "Impostos Total", item_tipo: "calculado", categoria_tipo: null, formato: "monetario", orcado: 10000, realizado: 11000, projetado: 11000 }),
    ], 1, 5);
    const ebitda = res.find((r) => r.chave === "EBITDA")!;
    expect(ebitda.desvioAcum).toBeCloseTo(-0.2);
    expect(ebitda.situacao).toBe("estouro");
    expect(res.find((r) => r.chave === "Impostos Total")!.sentido).toBe("despesa");
  });

  it("último mês fechado vem da data da sincronização", () => {
    expect(ultimoMesFechado(2026, new Date(2026, 10, 26))).toBe(10);
    expect(ultimoMesFechado(2026, new Date(2026, 0, 5))).toBe(1);
    expect(ultimoMesFechado(2025, new Date(2026, 10, 26))).toBe(12);
    expect(ultimoMesFechado(2026, null)).toBe(12);
  });

  it("limiar salvo inválido volta para o padrão de 5%", () => {
    expect(LIMIAR_PADRAO).toBe(5);
    expect(lerLimiar(null)).toBe(5);
    expect(lerLimiar("7,5")).toBe(7.5);
    expect(lerLimiar("-1")).toBe(5);
    expect(lerLimiar("abc")).toBe(5);
    expect(passouDoLimiar(null, "despesa", 5)).toBe(false);
  });
});
