import { describe, it, expect } from "vitest";
import { mesPadrao, analiseDoMes, estadoAnalise, linhasReuniao, resumoReuniao, agrupar, faltaPreencher, metaTexto, resultadoTexto, type CheckoutEnviado, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";
import { kpisForaDaMeta } from "@/features/metas/lib/farolDaCadeira";
import { REGRAS_PADRAO } from "@/features/metas/lib/regrasFarol";
import { MESES_2S26 } from "@/hooks/useMetasBase";

const ind = (id: string, o: Record<string, unknown> = {}) => ({ id, codigo: `COD.${id}`, nome: `Indicador ${id}`, cadeira_id: "c1", objetivo_id: "o1", status: "ativo", parent_id: null,
  origem: "bsc", nivel: "Estratégico", sentido: "maior", meta_semestre: null, meta_texto: null, tipo_apontamento: "valor_mensal", unidade: "%", ...o });
const lanc = (id: string, valor: number | null, o: Record<string, unknown> = {}) => ({ indicador_id: id, competencia: "2026-10", valor, revisao: 1, sem_medicao: false, updated_at: "2026-11-05T12:00:00Z", ...o });
const meta = (id: string, meta_mes: number) => ({ indicador_id: id, competencia: "2026-10", meta_mes });
const cadeiras = [{ id: "c1", nome: "Comercial", diretor_user_id: null, diretor_nome: "Diretor A", ativo: true }, { id: "c2", nome: "Operações", diretor_user_id: null, diretor_nome: null, ativo: true }];
const objetivos = [{ id: "o1", codigo: "OE1", perspectiva: "Financeira", descricao: "Crescer" }];
const base = { mes: "2026-10", cadeiras, objetivos, arvore: { m: {}, d: null }, situacoes: [], enviados: [] as CheckoutEnviado[], regras: REGRAS_PADRAO, hoje: new Date(2026, 10, 20) };
const just = (id: string, o: Record<string, unknown> = {}) => ({ indicador_id: id, competencia: "2026-10", causa: "causa", impacto: "impacto", acao: "ação", ...o });
const ck = (conteudo: any, o: Partial<CheckoutEnviado> = {}): CheckoutEnviado => ({ cadeira_id: "c1", semana: "2026-11-02", status: "enviado", enviado_em: "2026-11-09T12:00:00Z", conteudo, ...o });

describe("mês padrão da reunião (mês anterior, horário de São Paulo)", () => {
  it.each([["2026-11-30T15:00:00Z", "2026-10"], ["2026-12-01T03:30:00Z", "2026-11"], ["2026-12-01T01:00:00Z", "2026-10"], ["2027-01-10T15:00:00Z", "2026-12"], ["2027-02-10T15:00:00Z", "2026-12"], ["2026-06-10T15:00:00Z", "2026-07"]])(
    "%s → %s", (agora, mes) => expect(mesPadrao(new Date(agora))).toBe(mes));
});

describe("análise de um indicador no mês", () => {
  it("vem da justificativa do mês; a de outro mês não conta", () => {
    expect(analiseDoMes("a", "c1", "2026-10", [ck({ farol_justificativas: [just("a")] })])).toMatchObject({ causa: "causa", impacto: "impacto", acao: "ação", responsavel: null, prazo: null, planoExecutado: null });
    expect(analiseDoMes("a", "c1", "2026-10", [ck({ farol_justificativas: [just("a", { competencia: "2026-09" })] })])).toBeNull();
  });
  it("desvio crítico: checkout de 30/11 (ciclo de 07/12) conta como novembro, com responsável e prazo da iniciativa", () => {
    const c = ck({ kpis_resposta: [{ indicador_id: "a", desvio_critico: true, periodo_apontado: "2026-12", causa: "c", impacto: "i", plano: "p", vira_iniciativa: true, prazo: "2026-12-20", responsavel: { tipo: "lider", nome: "Pessoa" } }] }, { semana: "2026-11-30" });
    expect(analiseDoMes("a", "c1", "2026-11", [c])).toMatchObject({ causa: "c", impacto: "i", acao: "p", responsavel: "Pessoa", prazo: "2026-12-20" });
    expect(analiseDoMes("a", "c1", "2026-12", [c])).toBeNull();
    const semIniciativa = ck({ kpis_resposta: [{ indicador_id: "a", desvio_critico: true, causa: "c", impacto: "i", plano: "p", vira_iniciativa: false, prazo: "2026-12-04", responsavel: { tipo: "eu" } }] }, { semana: "2026-11-30" });
    expect(analiseDoMes("a", "c1", "2026-11", [semIniciativa])).toMatchObject({ responsavel: null, prazo: null });
    expect(analiseDoMes("a", "c1", "2026-11", [ck({ kpis_resposta: [{ indicador_id: "a", causa: "c", impacto: "i", plano: "p" }] }, { semana: "2026-11-30" })])).toBeNull();
  });
  it("rascunho e outra cadeira não contam; entre dois envios vale o mais recente", () => {
    expect(analiseDoMes("a", "c1", "2026-10", [ck({ farol_justificativas: [just("a")] }, { status: "rascunho" })])).toBeNull();
    expect(analiseDoMes("a", "c1", "2026-10", [ck({ farol_justificativas: [just("a")] }, { cadeira_id: "c2" })])).toBeNull();
    const antigo = ck({ farol_justificativas: [just("a", { causa: "antiga" })] }, { enviado_em: "2026-11-02T12:00:00Z" });
    const novo = ck({ farol_justificativas: [just("a", { causa: "nova" })] });
    expect(analiseDoMes("a", "c1", "2026-10", [novo, antigo])?.causa).toBe("nova");
    expect(analiseDoMes("a", "c1", "2026-10", [antigo, novo])?.causa).toBe("nova");
  });
  it("envio novo em branco não apaga a análise escrita no anterior", () => {
    const antigo = ck({ farol_justificativas: [just("a")] }, { enviado_em: "2026-11-02T12:00:00Z" });
    const vazio = ck({ farol_justificativas: [just("a", { causa: "", impacto: " ", acao: "" })] });
    expect(analiseDoMes("a", "c1", "2026-10", [antigo, vazio])?.causa).toBe("causa");
  });
  it("conteúdo antigo ou estranho não quebra", () => {
    for (const c of [null, {}, { farol_justificativas: "x", kpis_resposta: null }, { farol_justificativas: [null] }]) expect(analiseDoMes("a", "c1", "2026-10", [ck(c)])).toBeNull();
  });
  it("campos que o formulário ainda não tem aparecem se existirem", () => {
    expect(analiseDoMes("a", "c1", "2026-10", [ck({ farol_justificativas: [just("a", { responsavel: "Pessoa", prazo: "2026-12-10", plano_executado: "Em parte" })] })]))
      .toMatchObject({ responsavel: "Pessoa", prazo: "2026-12-10", planoExecutado: "Em parte" });
  });
  it("estado: completa, incompleta e sem", () => {
    const a = { causa: "c", impacto: "i", acao: "a", responsavel: null, prazo: null, planoExecutado: null, enviadoEm: "" };
    expect(estadoAnalise(a)).toBe("completa");
    expect(estadoAnalise({ ...a, impacto: "" })).toBe("incompleta");
    expect(estadoAnalise({ ...a, causa: " ", impacto: "", acao: "" })).toBe("sem");
    expect(estadoAnalise(null)).toBe("sem");
  });
});

describe("linhas da reunião", () => {
  const indicadores = [ind("v"), ind("a"), ind("g"), ind("x", { cadeira_id: "c2" })];
  const lancs = [lanc("v", 80), lanc("a", 96), lanc("g", 100), lanc("x", 10)];
  const metas = ["v", "a", "g", "x"].map((i) => meta(i, 100));
  it("mesma cor do formulário e da Matriz, para todas as cadeiras", () => {
    const l = linhasReuniao({ ...base, indicadores, lancs, metas });
    const fora = cadeiras.flatMap((c) => kpisForaDaMeta({ indicadores, cadeiraId: c.id, meses: MESES_2S26, lancs, metas, arvore: base.arvore, checkouts: [], regras: base.regras, hoje: base.hoje }));
    expect(l.filter((x) => x.cor && x.cor !== "verde").map((x) => [x.id, x.cor]).sort()).toEqual(fora.map((k) => [k.indicador_id, k.cor]).sort());
    expect(resumoReuniao(l)).toEqual({ vermelho: 2, amarelo: 1, verde: 1, comAnalise: 0, incompleta: 0, semAnalise: 2 });
  });
  it("valor, meta, distância e nomes; sem código", () => {
    const l = linhasReuniao({ ...base, indicadores: [ind("m", { unidade: null })], lancs: [lanc("m", 310)], metas: [meta("m", 400)], enviados: [ck({ farol_justificativas: [just("m")] })] });
    expect(l[0]).toMatchObject({ nome: "Indicador m", cadeira: "Comercial", objetivo: "Crescer", cor: "vermelho", valor: 310, meta: 400, difPct: -0.225, realizadoTexto: "310", estado: "completa" });
    expect(JSON.stringify(l)).not.toContain("COD.");
  });
  it("meta zero não gera porcentagem; sem objetivo e sem cadeira têm nome próprio", () => {
    const l = linhasReuniao({ ...base, indicadores: [ind("z", { sentido: "menor", objetivo_id: null, cadeira_id: null })], lancs: [lanc("z", 5)], metas: [meta("z", 0)] });
    expect(l[0]).toMatchObject({ difPct: null, objetivo: "Sem objetivo", cadeira: "Sem cadeira" });
  });
  it("declarado fora da meta não mostra número nem porcentagem", () => {
    const l = linhasReuniao({ ...base, indicadores: [ind("d", { tipo_apontamento: "valor_periodo", meta_semestre: 100 })], lancs: [lanc("d", null, { declaracao: "off" })], metas: [] });
    expect(l[0]).toMatchObject({ cor: "vermelho", difPct: null, realizadoTexto: "declarado fora da meta" });
  });
  it("entrega mostra o status; sem lançamento diz sem número e fica pendente", () => {
    const l = linhasReuniao({ ...base, indicadores: [ind("e", { tipo_apontamento: "entrega", prazo_entrega: "2026-12-30" }), ind("s")], lancs: [lanc("e", null, { status_entrega: "atrasada" })], metas: [meta("s", 100)] });
    expect(l.find((x) => x.id === "e")).toMatchObject({ realizadoTexto: "Atrasada", difPct: null, cor: "vermelho" });
    expect(l.find((x) => x.id === "s")).toMatchObject({ realizadoTexto: "sem número", pendente: true, cor: null });
  });
  it("ignora arquivado, componente e operacional", () => {
    expect(linhasReuniao({ ...base, indicadores: [ind("1", { status: "arquivado" }), ind("2", { parent_id: "x" }), ind("3", { nivel: "Operacional" })], lancs: [], metas: [] })).toEqual([]);
  });
  it("indicador fora do calendário do mês não é cobrado", () => {
    const l = linhasReuniao({ ...base, indicadores: [ind("t", { frequencia: "trimestral", mes_ciclo: 2, semana_mes: 1, frequencia_inicio: "2026-01-05" })], lancs: [], metas: [] });
    expect(faltaPreencher(l)).toEqual([]);
  });
});

describe("agrupar e falta preencher", () => {
  const linha = (id: string, o: Partial<LinhaReuniao> = {}): LinhaReuniao => ({ id, nome: id, cadeiraId: "c1", cadeira: "Comercial", objetivo: "Crescer", unidade: null, cor: "vermelho", critico: false,
    pendente: false, valor: 1, meta: 2, ating: 0.5, difPct: -0.5, realizadoTexto: "1", analise: null, estado: "sem", ...o }) as LinhaReuniao;
  it("texto do resultado: número com distância; sem 'realizado' quando não há número", () => {
    expect(resultadoTexto(linha("a", { valor: 310, realizadoTexto: "310", difPct: -0.225 }))).toBe("realizado 310 (-22,5%)");
    expect(resultadoTexto(linha("b", { valor: null, realizadoTexto: "declarado fora da meta", difPct: null }))).toBe("declarado fora da meta");
    expect(resultadoTexto(linha("c", { valor: null, realizadoTexto: "sem número", difPct: null }))).toBe("sem número");
    expect(resultadoTexto(linha("d", { valor: null, realizadoTexto: "Atrasada", difPct: null }))).toBe("Atrasada");
  });
  it("reais vêm antes do número; as outras unidades, depois", () => {
    expect(metaTexto(linha("a", { meta: 3940000, unidade: "R$" }))).toBe("R$ 3.940.000");
    expect(metaTexto(linha("b", { meta: 100, unidade: "%" }))).toBe("100 %");
    expect(metaTexto(linha("c", { meta: null }))).toBe("sem meta em número");
    const l = linhasReuniao({ ...base, indicadores: [ind("m", { unidade: "R$" })], lancs: [lanc("m", 310)], metas: [meta("m", 400)] });
    expect(l[0].realizadoTexto).toBe("R$ 310");
  });
  it("por objetivo, 'Sem objetivo' vai para o fim; crítico primeiro, depois o mais distante, sem número por último", () => {
    const l = [linha("n", { ating: null }), linha("b", { ating: 0.8 }), linha("c", { ating: 0.3 }), linha("k", { critico: true, ating: 0.6 }), linha("s", { objetivo: "Sem objetivo" }), linha("z", { objetivo: "Zelar" })];
    const g = agrupar(l, "objetivo");
    expect(g.map((x) => x.titulo)).toEqual(["Crescer", "Zelar", "Sem objetivo"]);
    expect(g[0].linhas.map((x) => x.id)).toEqual(["k", "c", "b", "n"]);
  });
  it("por cadeira, em ordem alfabética, com 'Sem cadeira' no fim", () => {
    expect(agrupar([linha("1", { cadeira: "Sem cadeira" }), linha("2", { cadeira: "Óticas" }), linha("3", { cadeira: "Comercial" }), linha("4", { cadeira: "Tecnologia" })], "cadeira").map((g) => g.titulo))
      .toEqual(["Comercial", "Óticas", "Tecnologia", "Sem cadeira"]);
  });
  it("lista por cadeira o que falta: número pendente e vermelho sem análise completa", () => {
    const l = [linha("a"), linha("b", { estado: "incompleta" }), linha("c", { estado: "completa" }), linha("d", { cor: null, pendente: true }), linha("e", { cor: "amarelo" }), linha("f", { cadeira: "Operações", cor: "verde" })];
    expect(faltaPreencher(l)).toEqual([{ cadeira: "Comercial", semNumero: ["d"], semAnalise: ["a", "b"] }]);
  });
});
