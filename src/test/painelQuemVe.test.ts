import { describe, it, expect } from "vitest";
import { podeVerPainel } from "@/features/estrategia/lib/painelResultados";

// d33 (Naira, 14/12/2026): o Painel de resultados é só da Naira, do Ian e da Áurea (papel admin), nem da Governança.
describe("quem vê o Painel de resultados", () => {
  it("admin e super_admin veem", () => {
    expect(podeVerPainel(["admin"])).toBe(true);
    expect(podeVerPainel(["admin", "pmo"])).toBe(true);
    expect(podeVerPainel(["super_admin"])).toBe(true);
  });
  it("governança, pmo, diretor ou conta sem papel não veem", () => {
    expect(podeVerPainel([])).toBe(false);
    expect(podeVerPainel(["pmo"])).toBe(false);
    expect(podeVerPainel(["governanca"])).toBe(false);
  });
});
