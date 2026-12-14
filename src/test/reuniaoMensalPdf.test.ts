import { describe, it, expect } from "vitest";
import { gerarPdfReuniao, nomePdfReuniao, paraPdf } from "@/features/metas/lib/reuniaoMensalPdf";
import type { LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";

const linha = (id: string, o: Partial<LinhaReuniao> = {}): LinhaReuniao => ({ id, nome: `Indicador ${id}`, cadeiraId: "c1", cadeira: "Comercial", objetivo: "Crescer", unidade: null, cor: "vermelho", critico: false,
  pendente: false, valor: 310, meta: 400, ating: 0.775, difPct: -0.225, realizadoTexto: "310", analise: null, estado: "sem", ...o }) as LinhaReuniao;
const analise = (t: string) => ({ causa: t, impacto: t, acao: t, responsavel: null, prazo: null, planoExecutado: null, enviadoEm: "2026-12-04T12:00:00Z" });
const pdf = (linhas: LinhaReuniao[], por: "cadeira" | "objetivo" = "cadeira") => gerarPdfReuniao({ mes: "2026-11", linhas, por, geradoEm: new Date("2026-12-04T15:30:00Z"), comprimir: false });
/** Texto do PDF sem compressão; a fonte padrão grava em WinAnsi. */
const texto = (linhas: LinhaReuniao[], por: "cadeira" | "objetivo" = "cadeira") => pdf(linhas, por).output().replace(/\\([()\\])/g, "$1");

describe("PDF da Reunião Mensal", () => {
  it("nome do arquivo", () => expect(nomePdfReuniao("2026-11")).toBe("reuniao-mensal-2026-11.pdf"));
  it("título, data de Brasília, resumo e o vermelho sem análise", () => {
    const t = texto([linha("um"), linha("dois", { cor: "amarelo" }), linha("tres", { cor: "verde" })]);
    expect(t).toContain("Novembro/2026");
    expect(t).toContain("04/12/2026");
    expect(t).toContain("12:30");
    expect(t).toContain("Indicador um");
    expect(t).toContain("Indicador dois");
    expect(t).not.toContain("Indicador tres");
    expect(t).toMatch(/Sem an.lise/);
    expect(t).toContain("Comercial");
  });
  it("agrupa por objetivo e mostra o que falta preencher", () => {
    const t = texto([linha("um"), linha("pend", { cor: null, pendente: true })], "objetivo");
    expect(t).toContain("Crescer");
    expect(t).toMatch(/FALTA PREENCHER/);
    expect(t).toContain("Indicador pend");
  });
  it("análise longa quebra de página sem cortar o texto nem perder o último", () => {
    const longo = `inicio ${"palavra ".repeat(180)}fimdotexto`;
    const doc = pdf(Array.from({ length: 12 }, (_, i) => linha(`n${i}`, { analise: analise(longo), estado: "completa" })));
    const t = doc.output();
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
    for (let i = 0; i < 12; i++) expect(t).toContain(`Indicador n${i}`);
    expect(t.match(/fimdotexto/g)).toHaveLength(36);
  });
  it("análise acima de uma página inteira também não é cortada", () => {
    const t = pdf([linha("g", { analise: analise(`${"palavra ".repeat(490)}fimdotexto`), estado: "completa" })]).output();
    expect(t.match(/fimdotexto/g)).toHaveLength(3);
  });
  it("responsável e prazo aparecem quando existem", () => {
    const t = texto([linha("um", { analise: { ...analise("x"), responsavel: "Pessoa", prazo: "2026-12-20", planoExecutado: "Em parte" }, estado: "completa" })]);
    expect(t).toContain("Pessoa"); expect(t).toContain("20/12/2026"); expect(t).toContain("Em parte");
  });
  it("mês sem vermelhos gera um PDF válido", () => {
    expect(texto([linha("tres", { cor: "verde" })])).toContain("Nenhum indicador vermelho");
  });
  it("símbolos fora da fonte do PDF viram equivalentes, sem letras espaçadas", () => {
    expect(paraPdf("Ocupação ≥ 70% e CSAT ≥ 9,0")).toBe("Ocupação >= 70% e CSAT >= 9,0");
    expect(paraPdf("Conversão MQL→venda · R$ 248 — ok ✓")).toBe("Conversão MQL->venda · R$ 248 — ok ");
    const t = texto([linha("x", { nome: "P03 Ocupação ≥ 70%", objetivo: "MQL→venda" })]);
    expect(t).toContain("P03 Ocupa"); expect(t).toContain(">= 70%"); expect(t).toContain("MQL->venda");
    expect(t).not.toMatch(/"e 70/);
  });
  it("leva a assinatura da LM e numera os vermelhos", () => {
    const t = texto([linha("um", { critico: true }), linha("dois")]);
    expect(t).toContain("/Subtype /Image");
    expect(t).toContain("01"); expect(t).toContain("02");
    expect(t).toContain("DESVIO CR");
  });
});
