import { describe, expect, it } from "vitest";
import { CADEIRA_SEM_NOME, SEM_CADEIRA, cadeirasPorProjeto, opcoesCadeira, passaFiltroCadeira } from "@/features/pmo/lib/cadeiraPortfolio";

const cadeiras = [{ id: "c1", nome: "Comercial" }, { id: "c2", nome: "Acadêmico" }, { id: "c3", nome: "Operações" }];
const projetos = [
  { id: "u1", codigo: "P01", cadeira_id: "c1" },
  { id: "u2", codigo: "P02", cadeira_id: null },
  { id: "u3", codigo: "P03", cadeira_id: "c2" },
];
const apoio = [{ projeto_id: "u3", cadeira_id: "c3" }, { projeto_id: "u3", cadeira_id: "c3" }];

describe("filtro por cadeira no Portfólio", () => {
  const mapa = cadeirasPorProjeto(projetos, apoio, cadeiras);

  it("liga principal e apoio ao código do projeto, sem repetir", () => {
    expect(mapa.P01).toEqual({ principal: "Comercial", apoio: [] });
    expect(mapa.P02).toEqual({ principal: null, apoio: [] });
    expect(mapa.P03).toEqual({ principal: "Acadêmico", apoio: ["Operações"] });
  });

  it("opções em ordem alfabética, com Sem cadeira confirmada no fim", () => {
    expect(opcoesCadeira(mapa)).toEqual(["Acadêmico", "Comercial", "Operações", SEM_CADEIRA]);
  });

  it("sem nada marcado, todos passam", () => {
    expect(["P01", "P02", "P03"].every((c) => passaFiltroCadeira(mapa[c], []))).toBe(true);
  });

  it("cadeira marcada pega a principal e a de apoio", () => {
    const passa = (sel: string[]) => ["P01", "P02", "P03"].filter((c) => passaFiltroCadeira(mapa[c], sel));
    expect(passa(["Comercial"])).toEqual(["P01"]);
    expect(passa(["Operações"])).toEqual(["P03"]);
    expect(passa([SEM_CADEIRA])).toEqual(["P02"]);
    expect(passa(["Comercial", SEM_CADEIRA])).toEqual(["P01", "P02"]);
  });

  it("cadeira confirmada que a pessoa não pode ler não vira Sem cadeira confirmada", () => {
    const semNomes = cadeirasPorProjeto(projetos, [], []);
    expect(semNomes.P01).toEqual({ principal: CADEIRA_SEM_NOME, apoio: [] });
    expect(passaFiltroCadeira(semNomes.P01, [SEM_CADEIRA])).toBe(false);
  });

  it("projeto que não veio do banco só passa em Sem cadeira confirmada", () => {
    expect(passaFiltroCadeira(undefined, ["Comercial"])).toBe(false);
    expect(passaFiltroCadeira(undefined, [SEM_CADEIRA])).toBe(true);
  });
});
