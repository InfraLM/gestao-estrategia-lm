import { describe, it, expect } from "vitest";
import { avancoProjeto, execucaoProjetos, execucaoIniciativas, desvioBudget, centrosDoObjetivo } from "@/features/estrategia/lib/execucaoObjetivo";

const v = (id: string, obj: string, impacto = "principal") => ({ fonte_tipo: "projeto", fonte_id: id, tipo: "objetivo", ref_id: obj, status: "validado", impacto });

describe("Execução por objetivo (cr20)", () => {
  it("usa o % informado no PMO e, sem ele, estima pelo status", () => {
    expect(avancoProjeto({ status: "Em Andamento", avancoPct: 72 })).toEqual({ pct: 72, medido: true });
    expect(avancoProjeto({ status: "Em Andamento", avancoPct: null })).toEqual({ pct: 50, medido: false });
    expect(avancoProjeto({ status: "Concluído" })).toEqual({ pct: 100, medido: false });
    expect(avancoProjeto({ status: "X", avancoPct: 140 })).toEqual({ pct: 100, medido: true });
  });

  it("média dos projetos sem os cancelados, contando medidos e estimados", () => {
    const r = execucaoProjetos([
      { status: "Em Andamento", avancoPct: 80 },
      { status: "A Iniciar" },
      { status: "Cancelado", avancoPct: 0 },
    ]);
    expect(r).toEqual({ pct: 45, considerados: 2, medidos: 1, estimados: 1, cancelados: 1 });
    expect(execucaoProjetos([]).pct).toBe(0);
  });

  it("iniciativas: concluídas ÷ não canceladas", () => {
    expect(execucaoIniciativas(["concluida", "em_andamento", "atrasada", "cancelada"])).toEqual({ concluidas: 1, consideradas: 3, atrasadas: 1, pct: 33 });
    expect(execucaoIniciativas(["cancelada"]).pct).toBeNull();
  });

  it("desvio do budget acende só acima do limite", () => {
    expect(desvioBudget(1000, 1040)).toEqual({ desvioPct: 4, estouro: false });
    expect(desvioBudget(1000, 1060).estouro).toBe(true);
    expect(desvioBudget(1000, 1060, 10).estouro).toBe(false);
    expect(desvioBudget(1000, 500)).toEqual({ desvioPct: -50, estouro: false });
    expect(desvioBudget(null, 500).desvioPct).toBeNull();
    expect(desvioBudget(1000, null).desvioPct).toBeNull();
  });

  it("centros de custo: só confirmados dos projetos principais, realizado até o mês", () => {
    const ps = [{ id: "p1", codigo: "P1" }, { id: "p2", codigo: "P2" }];
    const vs = [v("p1", "F1"), v("p2", "F1", "secundario")];
    const cs = [
      { projeto_id: "p1", centro_custo: "A", status: "confirmado" },
      { projeto_id: "p1", centro_custo: "B", status: "proposto" },
      { projeto_id: "p2", centro_custo: "C", status: "confirmado" },
    ];
    const esp = [
      { centro_custo: "A", competencia: "2026-10", realizado: 10 },
      { centro_custo: "A", competencia: "2026-11", realizado: 5 },
      { centro_custo: "A", competencia: "2026-12", realizado: 99 },
    ];
    expect(centrosDoObjetivo("F1", ps, vs, [], cs, esp, "2026-11")).toEqual([{ centro: "A", projeto: "P1", realizado: 15, ultima: "2026-11" }]);
  });
});
