/**
 * Reunião Mensal de Resultados: farol do mês por cadeira ou objetivo, a análise (FCA) de cada vermelho e o que falta preencher.
 * A cor sai da mesma regra da Matriz de apontamentos (celulaMes + regras do farol), com os mesmos insumos.
 * A análise vem só de checkouts ENVIADOS do formulário semanal; nada é gravado aqui.
 */
import { celulaMes, grupoDo, marcarCriticos, serieDe, type Grupo } from "@/features/metas/lib/matrizApontamentos";
import { pctDoIndicador, type RegrasFarol } from "@/features/metas/lib/regrasFarol";
import { STATUS_ENTREGA_LBL, type CheckoutReg } from "@/lib/avaliacaoBsc";
import { doMapaArvore } from "@/lib/bscRev03";
import type { CorFarol } from "@/lib/farol";
import { periodoApontamento, previstoNoMes } from "@/lib/frequenciaApontamento";
import { addDias } from "@/lib/rotinaSemanal";
import { MESES_2S26, fmtData, fmtNum, type Cadeira, type Objetivo } from "@/hooks/useMetasBase";

export type Analise = { causa: string; impacto: string; acao: string; responsavel: string | null; prazo: string | null; planoExecutado: string | null; enviadoEm: string };
export type EstadoAnalise = "completa" | "incompleta" | "sem";
export type LinhaReuniao = {
  id: string; nome: string; cadeiraId: string | null; cadeira: string; objetivo: string; unidade: string | null;
  cor: CorFarol | null; critico: boolean;
  /** Previsto no mês e ainda sem apontamento. */
  pendente: boolean;
  valor: number | null; meta: number | null; ating: number | null; difPct: number | null; realizadoTexto: string;
  analise: Analise | null; estado: EstadoAnalise;
  /** Usados pelo Farol de desvios: a que objetivo/OKR o item pertence, o tipo e o farol de cada mês do semestre (MESES_2S26). */
  objetivoId: string | null; okrId: string | null; grupo: Grupo | null; sentido: "maior" | "menor";
  historico: { mes: string; cor: CorFarol | null; ating: number | null }[];
};
export type CheckoutEnviado = { cadeira_id: string; semana: string; status: string; enviado_em: string | null; conteudo: any };

export const SEM_CADEIRA = "Sem cadeira";
export const SEM_OBJETIVO = "Sem objetivo";

/** Mês anterior ao de hoje (São Paulo), dentro dos meses do semestre. */
export function mesPadrao(hoje = new Date()): string {
  const [a, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(hoje).split("-").map(Number);
  const anterior = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
  const ultimo = MESES_2S26[MESES_2S26.length - 1];
  return anterior < MESES_2S26[0] ? MESES_2S26[0] : anterior > ultimo ? ultimo : anterior;
}

const txt = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const comUnidade = (v: number, u: string | null) => (!u ? fmtNum(v) : u.trim() === "R$" ? `R$ ${fmtNum(v)}` : `${fmtNum(v)} ${u}`);
const ouNulo = (v: unknown) => txt(v) || null;

export function estadoAnalise(a: Analise | null): EstadoAnalise {
  const n = a ? [a.causa, a.impacto, a.acao].filter((x) => x.trim()).length : 0;
  return n === 3 ? "completa" : n === 0 ? "sem" : "incompleta";
}

type Nomes = { cadeira?: (id: string) => string | null; diretor?: (id: string) => string | null };

/** Análise do indicador no mês, do envio mais recente que tenha algum texto. */
export function analiseDoMes(indicadorId: string, cadeiraId: string | null, mes: string, checkouts: CheckoutEnviado[], nomes: Nomes = {}): Analise | null {
  const achadas: Analise[] = [];
  for (const c of checkouts) {
    if (c.status !== "enviado" || !cadeiraId || c.cadeira_id !== cadeiraId) continue;
    const enviadoEm = c.enviado_em ?? "";
    const lista = (v: unknown): any[] => (Array.isArray(v) ? v : []);
    const j = lista(c.conteudo?.farol_justificativas).find((x) => x?.indicador_id === indicadorId && x.competencia === mes);
    if (j) achadas.push({ causa: txt(j.causa), impacto: txt(j.impacto), acao: txt(j.acao), responsavel: ouNulo(j.responsavel), prazo: ouNulo(j.prazo), planoExecutado: ouNulo(j.plano_executado), enviadoEm });
    // Desvio crítico é mensal: vale o mês anterior ao ciclo (mesma regra de rotina_retrato_ciclo).
    if (periodoApontamento({}, addDias(c.semana, 7), true).competencia !== mes) continue;
    const k = lista(c.conteudo?.kpis_resposta).find((x) => x?.indicador_id === indicadorId && x.desvio_critico);
    if (k) {
      const r = k.vira_iniciativa ? k.responsavel : null; // sem iniciativa, responsável e prazo são só o valor automático do formulário
      const responsavel = !r ? null : r.tipo === "eu" ? nomes.diretor?.(cadeiraId) ?? null : r.tipo === "cadeira" ? nomes.cadeira?.(r.cadeira_id) ?? null : ouNulo(r.nome);
      achadas.push({ causa: txt(k.causa), impacto: txt(k.impacto), acao: txt(k.plano), responsavel, prazo: k.vira_iniciativa ? ouNulo(k.prazo) : null, planoExecutado: null, enviadoEm });
    }
  }
  return achadas.filter((a) => estadoAnalise(a) !== "sem").sort((a, z) => z.enviadoEm.localeCompare(a.enviadoEm))[0] ?? null;
}

type Entrada = {
  mes: string; indicadores: any[]; cadeiras: Cadeira[]; objetivos: Objetivo[]; lancs: any[]; metas: any[];
  arvore: { m: Record<string, string>; d: string | null }; situacoes: (CheckoutReg & { cadeira_id: string })[];
  enviados: CheckoutEnviado[]; regras: RegrasFarol | null | undefined; hoje?: Date;
};

export function linhasReuniao({ mes, indicadores, cadeiras, objetivos, lancs, metas, arvore, situacoes, enviados, regras, hoje = new Date() }: Entrada): LinhaReuniao[] {
  const nomeCad = (id: string | null) => cadeiras.find((c) => c.id === id)?.nome ?? null;
  const nomes: Nomes = { cadeira: nomeCad, diretor: (id) => cadeiras.find((c) => c.id === id)?.diretor_nome ?? null };
  return indicadores.filter((i) => i.status === "ativo" && !i.parent_id && grupoDo(i)).map((i) => {
    // Mesmos insumos da Matriz (MatrizApontamentos.tsx).
    const ck = situacoes.filter((c) => c.cadeira_id === i.cadeira_id);
    const sit = doMapaArvore(arvore.m, i); const arv = sit ? { valor: sit, data: arvore.d } : null;
    const fora = (comp: string) => !!i.frequencia && (!previstoNoMes(i, comp) || ["trimestral", "semestral"].includes(i.frequencia));
    const doIndicador = (comp: string) => lancs.filter((x) => x.indicador_id === i.id && (fora(comp) ? x.competencia <= comp : x.competencia === comp))
      .sort((a, z) => z.competencia.localeCompare(a.competencia) || z.revisao - a.revisao);
    const ind = { ...i, farol_pct: pctDoIndicador(regras, i.id) };
    const serie = serieDe(i.id, lancs, metas);
    const celulas = marcarCriticos(MESES_2S26.map((comp) => {
      const l = doIndicador(comp); const real = l.find((x) => !x.sem_medicao)?.valor ?? null;
      return celulaMes(ind, comp, metas.find((x) => x.indicador_id === i.id && x.competencia === comp)?.meta_mes ?? null, real == null ? null : Number(real), arv, ck, hoje, l[0] ?? null, serie);
    }));
    const c = celulas[MESES_2S26.indexOf(mes)];
    const unidade: string | null = i.unidade ?? null;
    const numero = c.valor == null ? null : comUnidade(c.valor, unidade);
    const declarado = c.fonte === "declarado" && c.farol ? (c.farol === "verde" ? "declarado na meta" : "declarado fora da meta") : null;
    const realizadoTexto = c.fonte === "entrega" ? (c.status_entrega ? STATUS_ENTREGA_LBL[c.status_entrega] : "sem status de entrega")
      : [numero, declarado].filter(Boolean).join(" · ") || "sem número";
    const analise = analiseDoMes(i.id, i.cadeira_id, mes, enviados, nomes);
    return {
      id: i.id, nome: i.nome, cadeiraId: i.cadeira_id ?? null, cadeira: nomeCad(i.cadeira_id) ?? SEM_CADEIRA,
      objetivo: objetivos.find((o) => o.id === i.objetivo_id)?.descricao ?? SEM_OBJETIVO, unidade,
      cor: c.farol ?? null, critico: !!c.critico, pendente: c.aval === "pendente" && !c.foraCalendario,
      valor: c.valor, meta: c.meta, ating: c.ating,
      difPct: c.ating != null && c.valor != null && c.meta ? (c.valor - c.meta) / Math.abs(c.meta) : null,
      realizadoTexto, analise, estado: estadoAnalise(analise),
      objetivoId: i.objetivo_id ?? null, okrId: i.okr_id ?? null, grupo: grupoDo(i), sentido: i.sentido === "menor" ? "menor" : "maior",
      historico: celulas.map((x, k) => ({ mes: MESES_2S26[k], cor: x.farol ?? null, ating: x.ating })),
    };
  });
}

export function resumoReuniao(l: LinhaReuniao[]) {
  const n = (cor: CorFarol) => l.filter((x) => x.cor === cor).length;
  const v = l.filter((x) => x.cor === "vermelho");
  const e = (s: EstadoAnalise) => v.filter((x) => x.estado === s).length;
  return { vermelho: v.length, amarelo: n("amarelo"), verde: n("verde"), comAnalise: e("completa"), incompleta: e("incompleta"), semAnalise: e("sem") };
}

const noFim = (t: string) => (t === SEM_CADEIRA || t === SEM_OBJETIVO ? 1 : 0);
const porTitulo = (a: string, z: string) => noFim(a) - noFim(z) || a.localeCompare(z, "pt-BR");

/** Grupos em ordem alfabética ("Sem …" no fim); dentro, desvio crítico primeiro, depois o mais longe da meta, sem número por último. */
export function agrupar(l: LinhaReuniao[], por: "cadeira" | "objetivo"): { titulo: string; linhas: LinhaReuniao[] }[] {
  return [...new Set(l.map((x) => x[por]))].sort(porTitulo).map((titulo) => ({
    titulo,
    linhas: l.filter((x) => x[por] === titulo).sort((a, z) => Number(z.critico) - Number(a.critico) || (a.ating ?? Infinity) - (z.ating ?? Infinity) || a.nome.localeCompare(z.nome, "pt-BR")),
  }));
}

export function faltaPreencher(l: LinhaReuniao[]): { cadeira: string; semNumero: string[]; semAnalise: string[] }[] {
  return agrupar(l, "cadeira").map((g) => ({
    cadeira: g.titulo,
    semNumero: g.linhas.filter((x) => x.pendente).map((x) => x.nome),
    semAnalise: g.linhas.filter((x) => x.cor === "vermelho" && x.estado !== "completa").map((x) => x.nome),
  })).filter((g) => g.semNumero.length || g.semAnalise.length);
}

// ---- Textos usados na tela e no PDF ----
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const mesPorExtenso = (mes: string) => `${MESES[Number(mes.slice(5)) - 1]}/${mes.slice(0, 4)}`;
export const fmtDif = (d: number | null) => (d == null ? "" : `${d > 0 ? "+" : ""}${(d * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);
export const metaTexto = (l: LinhaReuniao) => (l.meta == null ? "sem meta em número" : comUnidade(l.meta, l.unidade));
/** Resultado em palavras: "realizado" só quando há número. */
export const resultadoTexto = (l: LinhaReuniao) => l.valor == null ? l.realizadoTexto : `realizado ${l.realizadoTexto}${l.difPct == null ? "" : ` (${fmtDif(l.difPct)})`}`;
/** Responsável, prazo e "o plano foi executado?", só quando existirem. */
export const detalhesAcao = (a: Analise | null): string[] => !a ? [] : [
  a.responsavel && `Responsável: ${a.responsavel}`,
  a.prazo && `Prazo: ${/^\d{4}-\d\d-\d\d$/.test(a.prazo) ? fmtData(a.prazo) : a.prazo}`,
  a.planoExecutado && `O plano foi executado? ${a.planoExecutado}`,
].filter((x): x is string => !!x);
