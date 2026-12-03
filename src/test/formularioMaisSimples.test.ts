import { describe, it, expect } from "vitest";
import { avisoQuemPrecisaAgir, fonteDaPrioridade, rotulosDosVinculos, vinculosDaFonte } from "@/features/metas/lib/guiaSemanal";

// Formulário semanal mais simples (propostas aprovadas pelo Arthur em 03/12/2026).
describe("prioridade herda os vínculos do projeto ou da iniciativa (A)", () => {
  const indicadores = [
    { id: "b1", origem: "bsc", objetivo_id: "o1", codigo: "F1.1" },
    { id: "k1", origem: "okr", objetivo_id: null, codigo: "KR1" },
    { id: "c1", origem: "cesta", objetivo_id: null, codigo: "C1" },
  ];
  const ctx = {
    projetos: [{ id: "p1", objetivos: ["F1"], krs: ["kr1"] }],
    iniciativas: [{ id: "i1", indicador_id: "c1" }],
    indicadores, objetivos: [{ id: "o1", codigo: "F1" }],
  };

  it("projeto: grava o projeto e os KPIs/KRs dele", () => {
    expect(vinculosDaFonte("p:p1", ctx)).toEqual({ iniciativa_id: "", vinculos: { bsc: ["b1"], kr: ["k1"], cesta: [], projetos: ["p1"] } });
  });

  it("iniciativa: principal e secundários vão para a lista certa", () => {
    const r = vinculosDaFonte("i:i1", { ...ctx, secundarios: [{ tipo: "bsc", ref_id: "b1" }, { tipo: "projeto", ref_id: "p1" }, { tipo: "cesta", ref_id: "c1" }] });
    expect(r).toEqual({ iniciativa_id: "i1", vinculos: { bsc: ["b1"], kr: [], cesta: ["c1"], projetos: ["p1"] } });
  });

  it("nenhum limpa a escolha", () => {
    expect(vinculosDaFonte("nenhum", ctx)).toEqual({ iniciativa_id: "", vinculos: { bsc: [], kr: [], cesta: [], projetos: [] } });
  });

  it("lê a escolha das prioridades já salvas", () => {
    expect(fonteDaPrioridade({ iniciativa_id: "i1" })).toBe("i:i1");
    expect(fonteDaPrioridade({ vinculos: { projetos: ["p1"] } })).toBe("p:p1");
    expect(fonteDaPrioridade({ vinculos: { projetos: ["p1", "p2"] } })).toBe("varios");
    expect(fonteDaPrioridade({})).toBe("nenhum");
    expect(fonteDaPrioridade({ vinculos: { bsc: ["b1"] } })).toBe("varios");
  });

  it("monta a linha de vínculos com os códigos", () => {
    const v = { bsc: ["b1"], kr: ["k1"], cesta: ["sumiu"], projetos: ["p1"] };
    expect(rotulosDosVinculos(v, indicadores, [{ id: "p1", codigo: "P011", nome: "IES" }])).toEqual(["P011", "BSC F1.1", "KR KR1"]);
  });
});

describe("quem precisa agir no risco (D 4a)", () => {
  it("avisa com o nome do diretor; sem diretor, usa a cadeira", () => {
    expect(avisoQuemPrecisaAgir({ nome: "Marketing", diretor_nome: "Ana" })).toBe("Vira um impedimento para Ana responder no formulário da próxima semana.");
    expect(avisoQuemPrecisaAgir({ nome: "Marketing", diretor_nome: " " })).toContain("para Marketing responder");
    expect(avisoQuemPrecisaAgir(undefined)).toContain("para essa cadeira responder");
  });
});