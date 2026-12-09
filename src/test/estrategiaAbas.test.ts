import { describe, it, expect } from "vitest";
import { abaDaEstrategia, buscaComAba } from "@/features/estrategia/lib/abas";

describe("Estratégia: aba ativa vem da URL (?aba=)", () => {
  it("aba válida da URL é a ativa; sem aba ou inválida, Formulação", () => {
    expect(abaDaEstrategia(null, false)).toBe("formulacao");
    expect(abaDaEstrategia("okrs", false)).toBe("okrs");
    expect(abaDaEstrategia("planejamento", false)).toBe("planejamento");
    expect(abaDaEstrategia("cadastro-bsc", false)).toBe("cadastro-bsc");
    expect(abaDaEstrategia("qualquer", true)).toBe("formulacao");
  });

  it("Painel de resultados só para quem vê o painel", () => {
    expect(abaDaEstrategia("painel-resultados", true)).toBe("painel-resultados");
    expect(abaDaEstrategia("painel-resultados", false)).toBe("formulacao");
  });

  it("trocar de aba grava ?aba= e mantém os outros parâmetros; Formulação limpa a aba", () => {
    expect(buscaComAba("", "okrs")).toBe("aba=okrs");
    expect(buscaComAba("?aba=okrs&pedido=p1", "painel-resultados")).toBe("aba=painel-resultados&pedido=p1");
    expect(buscaComAba("?aba=okrs&x=1", "formulacao")).toBe("x=1");
  });
});
