import { describe, expect, it } from "vitest";
import { organizarOkrs } from "@/features/estrategia/lib/okrPainel";
import type { LinhaPainel } from "@/features/estrategia/lib/painelResultados";
import base from "@/features/metas/data/okrs20262.json";

const linha = (codigo: string) => ({
  bloco: "okr", i: { id: codigo, codigo, nome: "Anterior", okr_id: "antigo", meta_semestre: 10 },
  atual: { valor: 7 }, situacao: "verde",
} as unknown as LinhaPainel);
const kr = { codigo: "A", titulo: "Novo", peso: 0.25, responsavel: "Dona", meta: "12", tipo: "patamar" };
const objetivo = { codigo: "OKR2", titulo: "Segundo", krs: [kr] };

describe("Painel com o cadastro do semestre", () => {
  it("segue a ordem e os vínculos atuais sem trocar valores, metas de apuração ou histórico", () => {
    const original = linha("A");
    const r = organizarOkrs([objetivo, { codigo: "OKR1", titulo: "Primeiro", krs: [{ ...kr, codigo: "B" }] }], [linha("B"), original]);
    expect(r.grupos.map(g => g.id)).toEqual(["OKR2", "OKR1"]);
    expect(r.grupos[0].linhas[0].i.nome).toBe("Novo");
    expect(r.dados.get("A")).toEqual(kr);
    expect(r.linhas[0].atual).toBe(original.atual);
    expect(r.linhas[0].i.meta_semestre).toBe(10);
    expect(original.i.nome).toBe("Anterior");
  });
  it("sinaliza vínculos faltantes e separa os removidos", () => {
    const r = organizarOkrs([{ ...objetivo, krs: [kr, { ...kr, codigo: "B", status: "REMOVIDO" }] }], [linha("B"), linha("C")]);
    expect(r.pendencias).toHaveLength(1);
    expect(r.avulsas.map(l => l.i.codigo)).toEqual(["C"]);
    expect(r.grupos).toHaveLength(0);
  });
  it("não duplica resultados em códigos ambíguos", () => {
    expect(organizarOkrs([objetivo], [linha("A"), linha("A")]).grupos).toHaveLength(0);
    expect(organizarOkrs([{ ...objetivo, krs: [kr, kr] }], [linha("A")]).linhas).toHaveLength(0);
  });
  it("preserva a árvore e separa a NSM dos três OKRs do cadastro de 2026/2", () => {
    const bsc = { ...linha("A"), bloco: "bsc" as const };
    const r = organizarOkrs(base.okrs, [bsc, ...base.okrs.flatMap(o => o.krs.map(k => linha(k.codigo)))]);
    expect(r.linhas).toContain(bsc);
    expect(r.linhas.filter(l => l.bloco === "nsm")).toHaveLength(1);
    expect(r.grupos).toHaveLength(3);
    expect(r.pendencias).toEqual([]);
  });
});
