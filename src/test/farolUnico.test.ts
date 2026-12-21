import { describe, expect, it } from "vitest";
import { custoDoProjeto, usaFarolUnico } from "@/features/pmo/lib/farolUnico";

describe("usaFarolUnico (d36: farol consolidado no Status Report)", () => {
  it("é padrão no PMO, inclusive com outros filtros", () => {
    expect(usaFarolUnico("")).toBe(true);
    expect(usaFarolUnico("?aba=x")).toBe(true);
    expect(usaFarolUnico("?visual=atual")).toBe(false);
  });
});

describe("custoDoProjeto (budget previsto x realizado do relatório financeiro)", () => {
  const budgets = [{ projeto_id: "p1", budget_liberado: 100 }];
  const centros = [
    { projeto_id: "p1", centro_custo: "CC-A", status: "confirmado" },
    { projeto_id: "p1", centro_custo: "CC-B", status: "sugerido" },
  ];

  it("sem budget cadastrado não inventa zero", () => {
    const c = custoDoProjeto("p2", budgets, centros, [], "2026-12");
    expect(c.situacao).toBe("sem-budget");
    expect(c.previsto).toBeNull();
    expect(c.pct).toBeNull();
  });

  it("com budget e sem realizado diz que falta o realizado", () => {
    const c = custoDoProjeto("p1", budgets, centros, [], "2026-12");
    expect(c.situacao).toBe("sem-realizado");
    expect(c.previsto).toBe(100);
    expect(c.realizado).toBeNull();
    expect(c.faltantes).toBe(1);
  });

  it("dentro do budget (até 5% acima não é estouro)", () => {
    const espelho = [
      { centro_custo: "CC-A", competencia: "2026-10", realizado: 60 },
      { centro_custo: "CC-A", competencia: "2026-11", realizado: 44 },
    ];
    const c = custoDoProjeto("p1", budgets, centros, espelho, "2026-12");
    expect(c.situacao).toBe("dentro");
    expect(c.realizado).toBe(104);
    expect(c.pct).toBeCloseTo(104);
    expect(c.ate).toBe("2026-11");
    expect(c.faltantes).toBe(0);
  });

  it("acima de 5% do budget é estouro", () => {
    const espelho = [{ centro_custo: "CC-A", competencia: "2026-11", realizado: 110 }];
    const c = custoDoProjeto("p1", budgets, centros, espelho, "2026-12");
    expect(c.situacao).toBe("estouro");
    expect(c.desvioPct).toBeCloseTo(10);
  });

  it("centro de custo não confirmado não soma", () => {
    const espelho = [{ centro_custo: "CC-B", competencia: "2026-11", realizado: 500 }];
    const c = custoDoProjeto("p1", budgets, centros, espelho, "2026-12");
    expect(c.situacao).toBe("sem-realizado");
    expect(c.realizado).toBeNull();
  });

  it("competência depois do mês de corte não soma", () => {
    const espelho = [
      { centro_custo: "CC-A", competencia: "2026-11", realizado: 50 },
      { centro_custo: "CC-A", competencia: "2027-01", realizado: 900 },
    ];
    const c = custoDoProjeto("p1", budgets, centros, espelho, "2026-12");
    expect(c.realizado).toBe(50);
    expect(c.situacao).toBe("dentro");
    expect(c.ate).toBe("2026-11");
  });
});
