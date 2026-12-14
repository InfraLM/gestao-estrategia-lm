import { describe, it, expect } from "vitest";
import { contarPorClassificacao, pctDoTotal } from "@/features/pmo/lib/contagemPortfolio";
import { nivelDoScore, classifRiscoBPMO } from "@/features/processos/lib/bpmoRisco";
import { objetivosDoBanco, chaveMatriz, chaveMelhoria, perspectivaCurta } from "@/features/processos/lib/objetivosBsc";
import { STATUS_PROCESSO } from "@/features/processos/lib/statusProcesso";
import processos from "@/data/processos.json";

describe("Contagem do portfólio a partir do banco", () => {
  it("conta por classificação e usa o total real de projetos", () => {
    const r = contarPorClassificacao(
      [{ classificacao: "A" }, { classificacao: "A" }, { classificacao: "B" }, { classificacao: "fora" }, { classificacao: null }],
      ["A", "B", "C"] as const,
    );
    expect(r.porClasse).toEqual({ A: 2, B: 1, C: 0 });
    expect(r.total).toBe(5);
  });
  it("percentual não divide por zero", () => {
    expect(pctDoTotal(1, 0)).toBe(0);
    expect(pctDoTotal(1, 3)).toBe(33);
  });
});

describe("Régua única de risco", () => {
  it("Alto começa em 8 em todas as telas", () => {
    expect(nivelDoScore(6)).toBe("Moderado");
    expect(nivelDoScore(8)).toBe("Alto");
    expect(nivelDoScore(12)).toBe("Alto");
    expect(nivelDoScore(15)).toBe("Extremo");
    expect(nivelDoScore(3)).toBe("Baixo");
  });
  it("a classificação do BPMO bate com a régua", () => {
    for (const [i, p] of [[2, 4], [3, 3], [5, 3], [1, 2]]) expect(classifRiscoBPMO(i, p).nivel).toBe(nivelDoScore(i * p));
  });
});

describe("Objetivos do BSC nas telas de processos", () => {
  const objs = [
    { id: "f1", codigo: "F.01", descricao: "Crescer gerando caixa", perspectiva: "Financeira", codigo_anterior: "F.02" },
    { id: "c2", codigo: "C.02", descricao: "Marca de referência", perspectiva: "Cliente", codigo_anterior: null },
    { id: "a1", codigo: "AC.01", descricao: "Líderes", perspectiva: "Aprendizado e Crescimento", codigo_anterior: "AC.02" },
    { id: "p1", codigo: "P.01", descricao: "Jornada", perspectiva: "Processos Internos", codigo_anterior: "P.01" },
  ];
  const inds = [
    { nome: "KPI tático", objetivo_id: "f1", origem: "bsc", status: "ativo", parent_id: null, nivel: "Tático" },
    { nome: "KPI operacional", objetivo_id: "f1", origem: "bsc", status: "ativo", parent_id: null, nivel: "Operacional" },
    { nome: "Componente", objetivo_id: "f1", origem: "bsc", status: "ativo", parent_id: "x", nivel: "Tático" },
    { nome: "Da cesta", objetivo_id: "f1", origem: "cesta", status: "ativo", parent_id: null, nivel: "Tático" },
  ];

  it("Matriz guarda o vínculo no código da Rev.02 (renumerado na Rev.03)", () => {
    const l = objetivosDoBanco(objs, inds, chaveMatriz);
    expect(l.find((o) => o.codigo === "F.01")!.chave).toBe("F.02");
    expect(l.find((o) => o.codigo === "C.02")!.chave).toBe("C.02");
  });
  it("Melhorias usam chave própria, sem confundir com a lista antiga", () => {
    const l = objetivosDoBanco(objs, inds, chaveMelhoria);
    expect(l.map((o) => o.chave)).toContain("bsc3:F.01");
  });
  it("ordena por perspectiva (F, C, P, AC) e só traz KPIs do BSC acima do operacional", () => {
    const l = objetivosDoBanco(objs, inds, chaveMatriz);
    expect(l.map((o) => o.codigo)).toEqual(["F.01", "C.02", "P.01", "AC.01"]);
    expect(l[0].krs).toEqual(["KPI tático"]);
    expect(perspectivaCurta("Aprendizado e Crescimento")).toBe("Aprendizagem");
    expect(perspectivaCurta("Processos Internos")).toBe("Processos");
  });
});

describe("Etapas de status dos processos", () => {
  it("a galeria oferece todas as etapas que existem nos dados", () => {
    const nosDados = new Set((processos as { status?: string }[]).map((p) => p.status).filter(Boolean));
    for (const s of nosDados) expect(STATUS_PROCESSO).toContain(s);
    expect(STATUS_PROCESSO).toHaveLength(8);
  });
});
