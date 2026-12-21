import { describe, expect, it } from "vitest";
import { apoiosDoCiclo } from "@/features/metas/lib/pautaSemanal";

const ciclo = "2026-12-21";
const cadeiras = [{ id: "a", nome: "Produto" }, { id: "b", nome: "Comercial" }];
const base = { cadeira_id: "a", semana: ciclo, status: "enviado", tipo: "checkin", conteudo: { apoio: "  Revisar plano " } };

describe("Pauta semanal", () => {
  it("reúne os textos por cadeira em ordem alfabética", () => {
    expect(apoiosDoCiclo([base, { ...base, cadeira_id: "b" }], ciclo, cadeiras)).toEqual([
      { id: "b", nome: "Comercial", texto: "Revisar plano" },
      { id: "a", nome: "Produto", texto: "Revisar plano" },
    ]);
  });
  it("exclui rascunhos, outros ciclos, checkout e cadeiras fora da lista", () => {
    expect(apoiosDoCiclo([
      { ...base, status: "rascunho" }, { ...base, tipo: "checkout" },
      { ...base, semana: "2026-12-14" }, { ...base, cadeira_id: "c" },
    ], ciclo, cadeiras)).toEqual([]);
  });
  it("ignora valores vazios e formatos antigos sem texto", () => {
    expect(apoiosDoCiclo([{ ...base, conteudo: { apoio: " " } }, { ...base, conteudo: [] },
      { ...base, conteudo: { apoio: false } }], ciclo, cadeiras)).toEqual([]);
  });
});
