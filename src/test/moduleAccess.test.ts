import { describe, expect, it } from "vitest";
import { canAccessModule, moduleForPath } from "@/lib/moduleAccess";

describe("Acessos por usuário e módulo", () => {
  it("bloqueia consulta e edição quando não há acesso", () => {
    expect(canAccessModule([{ modulo: "pmo", nivel: "nenhum" }], "pmo")).toBe(false);
    expect(canAccessModule([{ modulo: "pmo", nivel: "nenhum" }], "pmo", true)).toBe(false);
  });
  it("consulta não permite edição", () => {
    expect(canAccessModule([{ modulo: "okrs", nivel: "leitura" }], "okrs")).toBe(true);
    expect(canAccessModule([{ modulo: "okrs", nivel: "leitura" }], "okrs", true)).toBe(false);
  });
  it("edição permite ler e editar somente o módulo configurado", () => {
    const grants = [{ modulo: "pmo", nivel: "edicao" as const }, { modulo: "okrs", nivel: "nenhum" as const }];
    expect(canAccessModule(grants, "pmo", true)).toBe(true);
    expect(canAccessModule(grants, "okrs")).toBe(false);
  });
  it("fecha o módulo quando não há linha de acesso", () => {
    expect(canAccessModule([], "metas")).toBe(false);
  });
  it("mantém acesso total para Admin Principal", () => {
    expect(canAccessModule([{ modulo: "pmo", nivel: "nenhum" }], "pmo", true, true)).toBe(true);
  });
  it("protege projeto individual e distingue semanal do mensal", () => {
    expect(moduleForPath("/gestao/P143")).toBe("pmo");
    expect(moduleForPath("/metas/semanal")).toBe("rotina");
    expect(moduleForPath("/metas/lancamento")).toBe("metas");
    expect(moduleForPath("/historico/okrs")).toBe("historico");
    // Diretrizes anuais (d38) fica no módulo OKRs: rota nova no menu não abre nem fecha acesso.
    expect(moduleForPath("/diretrizes-anuais")).toBe("okrs");
  });
});
import { canAccessSocios } from "@/lib/moduleAccess";
describe("Desejos dos Sócios · acesso fechado por padrão", () => {
  it("quem não é participante não entra, mesmo sem exceções", () => {
    expect(canAccessSocios(null)).toBe(false);
    expect(moduleForPath("/socios/formulario")).toBe("socios");
  });
  it("consolidado só com permissão explícita", () => {
    expect(canAccessSocios({ respondente: true, pode_ver_consolidado: false, ativo: true }, "/socios/consolidado")).toBe(false);
    expect(canAccessSocios({ respondente: true, pode_ver_consolidado: true, ativo: true }, "/socios/consolidado")).toBe(true);
  });
  it("Naira (não respondente) vê consolidado mas não tem formulário", () => {
    const naira = { respondente: false, pode_ver_consolidado: true, ativo: true };
    expect(canAccessSocios(naira, "/socios/formulario")).toBe(true); // modo prévia
    expect(canAccessSocios({ respondente: false, pode_ver_consolidado: false, ativo: true }, "/socios/formulario")).toBe(false);
    expect(canAccessSocios(naira, "/socios/consolidado")).toBe(true);
  });
});

import { destinoInicio, moduleForPath as mfp } from "@/lib/moduleAccess";
describe("dashboard do portfólio no PMO", () => {
  it("link antigo preserva filtros e vai ao PMO", () => { expect(destinoInicio("?x=1", true)).toBe("/pmo/dashboard?x=1"); });
  it("sem acesso ao PMO vai à Estratégia", () => { expect(destinoInicio("?x=1", false)).toBe("/estrategia"); });
  it("novo dashboard segue o módulo PMO", () => { expect(mfp("/pmo/dashboard")).toBe("pmo"); });
});

describe("Lançamentos na Rotina Semanal", () => {
  it("rota segue no módulo Metas, sem ganho ou perda de acesso", () => {
    expect(mfp("/lancamentos")).toBe("metas");
    expect(mfp("/metas/lancamento")).toBe("metas");
    expect(mfp("/metas/semanal")).toBe("rotina");
  });
});
