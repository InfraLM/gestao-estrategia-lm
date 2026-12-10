import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { deNextThemes, paraNextThemes, proximoTema, TEMA_PADRAO, temaDoBanco, temaValido } from "@/lib/tema";

describe("tema da interface", () => {
  it("o padrão é o claro", () => {
    expect(TEMA_PADRAO).toBe("claro");
  });

  it("valor do banco fora de claro/escuro vira o padrão", () => {
    expect(temaDoBanco("escuro")).toBe("escuro");
    expect(temaDoBanco("claro")).toBe("claro");
    expect(temaDoBanco(null)).toBe("claro");
    expect(temaDoBanco(undefined)).toBe("claro");
    expect(temaDoBanco("dark")).toBe("claro");
    expect(temaValido("azul")).toBe(false);
  });

  it("converte para o next-themes e de volta", () => {
    expect(paraNextThemes("escuro")).toBe("dark");
    expect(paraNextThemes("claro")).toBe("light");
    expect(deNextThemes("dark")).toBe("escuro");
    expect(deNextThemes("light")).toBe("claro");
    expect(deNextThemes(undefined)).toBe("claro");
    expect(deNextThemes("system")).toBe("claro");
  });

  it("o botão alterna entre os dois", () => {
    expect(proximoTema("claro")).toBe("escuro");
    expect(proximoTema("escuro")).toBe("claro");
  });

  it("as cores fixas só mudam dentro de .dark e sem vencer um dark: da própria tela", () => {
    const css = readFileSync("src/styles/tema-escuro.css", "utf8");
    const regras = css.split("\n").filter((l) => l.includes("{") && !l.startsWith(".dark {") && !l.startsWith("/*") && !l.startsWith(" *"));
    expect(regras.length).toBeGreaterThan(100);
    for (const r of regras) {
      expect(r.startsWith(".dark ")).toBe(true);
      if (!r.includes(":hover")) expect(r).toContain(":where(");
    }
  });
});
