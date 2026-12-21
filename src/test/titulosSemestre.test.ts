import { expect, it } from "vitest";
import { titulosSemestre } from "@/features/estrategia/lib/titulosSemestre";

it("liga títulos pelo código exato sem misturar objetivos e resultados", () => {
  const t = titulosSemestre([{ codigo: "OKR1", titulo: "Receita", krs: [{ codigo: "OKR1-KR1", titulo: " Ticket " }] }]);
  expect(t.objetivos.get("OKR1")).toBe("Receita");
  expect(t.resultados.get("OKR1-KR1")).toBe("Ticket");
  expect(t.resultados.get("OKR1")).toBeUndefined();
  expect(t.resultados.get("OKR1-KR10")).toBeUndefined();
});

it("não substitui nomes por valores vazios ou ambíguos", () => {
  const o = { codigo: "OKR1", titulo: "Receita", krs: [{ codigo: "A", titulo: "Teste" }] };
  const t = titulosSemestre([o, o, { codigo: "B", titulo: " ", krs: [] }]);
  expect(t.objetivos.get("OKR1")).toBeUndefined();
  expect(t.resultados.get("A")).toBeUndefined();
  expect(t.objetivos.get("B")).toBeUndefined();
});
