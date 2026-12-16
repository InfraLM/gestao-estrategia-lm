import { describe, expect, it } from "vitest";
import { DIRETRIZES_PADRAO, anoInicial, anosDisponiveis, diretrizesDoAno, type ConteudoDiretrizes } from "@/features/metas/lib/diretrizesAnuais";

describe("Diretrizes anuais (d38)", () => {
  it("lista os anos do mais novo para o mais antigo, sem repetir nem vazios", () => {
    const c = { anos: [{ ano: "2026" }, { ano: "2027" }, { ano: " " }, { ano: "2027" }] } as unknown as ConteudoDiretrizes;
    expect(anosDisponiveis(c)).toEqual(["2027", "2026"]);
    expect(anosDisponiveis(DIRETRIZES_PADRAO)).toEqual(["2027", "2026"]);
  });

  it("abre o ano pedido na URL, senão o ano corrente, senão o mais novo", () => {
    const anos = ["2027", "2026"];
    expect(anoInicial(anos, "2027", new Date("2026-12-16T12:00:00Z"))).toBe("2027");
    expect(anoInicial(anos, "1999", new Date("2026-12-16T12:00:00Z"))).toBe("2026");
    expect(anoInicial(anos, null, new Date("2030-01-10T12:00:00Z"))).toBe("2027");
    expect(anoInicial([], null)).toBeNull();
  });

  it("2027 nasce sem diretriz visível (a linha em branco é só modelo do formulário)", () => {
    expect(diretrizesDoAno(DIRETRIZES_PADRAO, "2027").lista).toEqual([]);
    expect(diretrizesDoAno(DIRETRIZES_PADRAO, "2026").ano?.__fonte).toBe("okrs");
  });

  it("mostra só as diretrizes com título e aceita linha salva como texto", () => {
    const c = { anos: [{ ano: "2027", observacao: "", diretrizes: [{ titulo: " Crescer ", descricao: "x", objetivos_bsc: "F.01" }, { titulo: "", descricao: "y", objetivos_bsc: "" }, "Reter alunos"] }] } as unknown as ConteudoDiretrizes;
    expect(diretrizesDoAno(c, "2027").lista).toEqual([
      { titulo: "Crescer", descricao: "x", objetivos_bsc: "F.01" },
      { titulo: "Reter alunos", descricao: "", objetivos_bsc: "" },
    ]);
  });
});
