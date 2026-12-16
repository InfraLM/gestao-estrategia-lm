import { describe, expect, it } from "vitest";
import { abaImpactoValida, destinoAbaAntigaImpacto } from "@/features/estrategia/lib/abasImpacto";
import { moduleForPath } from "@/lib/moduleAccess";
import { chavePaginaDaRota } from "@/lib/ajuda";

describe("abas que saíram do Impacto Estratégico (d35)", () => {
  it("links antigos vão para o lugar novo", () => {
    expect(destinoAbaAntigaImpacto("cadastro")).toBe("/portfolio?aba=iniciativas");
    expect(destinoAbaAntigaImpacto("processos")).toBe("/processos");
    expect(destinoAbaAntigaImpacto("orcado-realizado")).toBe("/portfolio?aba=orcado-realizado");
  });

  it("abas que ficam no Impacto não redirecionam", () => {
    for (const a of [null, "objetivos", "vinculos", "orcamento", "sugestoes", "qualquer"]) expect(destinoAbaAntigaImpacto(a)).toBeNull();
  });

  it("orçamento e sugestões só para Governança e CEO", () => {
    expect(abaImpactoValida("orcamento", false)).toBe("objetivos");
    expect(abaImpactoValida("sugestoes", false)).toBe("objetivos");
    expect(abaImpactoValida("orcamento", true)).toBe("orcamento");
    expect(abaImpactoValida("vinculos", false)).toBe("vinculos");
    expect(abaImpactoValida(null, true)).toBe("objetivos");
  });

  it("a página Processos mantém o acesso de antes (módulo Estratégia)", () => {
    expect(moduleForPath("/processos")).toBe("estrategia");
    expect(moduleForPath("/impacto-estrategico")).toBe("estrategia");
    expect(moduleForPath("/portfolio")).toBe("pmo");
  });

  it("as telas novas têm 'Sobre esta página'", () => {
    expect(chavePaginaDaRota("/processos", "")).toBe("/processos");
    expect(chavePaginaDaRota("/portfolio", "?aba=iniciativas")).toBe("/portfolio?aba=iniciativas");
    expect(chavePaginaDaRota("/portfolio", "?aba=orcado-realizado")).toBe("/portfolio?aba=orcado-realizado");
  });
});
