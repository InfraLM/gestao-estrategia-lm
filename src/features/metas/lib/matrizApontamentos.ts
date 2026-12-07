import { analiseNaData, apurar, type SerieApuracao } from "@/lib/analiseMetas";
import { avaliarPorTipo, apontamentoMaisRecente, situacaoNumerica, FIM_PERIODO, type Avaliacao, type ArvoreSit, type CheckoutReg, type Fonte, type TipoApontamento, type StatusEntrega } from "@/lib/avaliacaoBsc";
import { previstoNoMes, type CalendarioKpi } from '@/lib/frequenciaApontamento';
import { farol, type CorFarol } from "@/lib/farol";

export type Grupo = "estrategico" | "tatico" | "kr" | "cesta";
export const GRUPO_LBL: Record<Grupo, string> = { estrategico: "KPI estratégico", tatico: "KPI tático", kr: "OKR / KR", cesta: "Cesta de metas" };
export const LIMITE_CRITICO = 0.7;

export function grupoDo(ind: { origem: string; nivel?: string | null }): Grupo | null {
  if (ind.origem === "okr") return "kr";
  if (ind.origem === "cesta") return "cesta";
  if (ind.origem === "bsc") return (ind.nivel ?? "Tático") === "Estratégico" ? "estrategico" : (ind.nivel ?? "Tático") === "Operacional" ? null : "tatico";
  return null;
}

/** Atingimento: maior é melhor → valor/meta; menor é melhor → meta/valor. */
export function atingimento(valor: number | null, meta: number | null, sentido: "maior" | "menor"): number | null {
  if (valor == null || meta == null) return null;
  if (sentido === "maior") return meta === 0 ? null : valor / meta;
  return valor === 0 ? (meta >= 0 ? 1 : null) : meta / valor;
}

export type Celula = { valor: number | null; meta: number | null; aval: Avaliacao; origem: string | null; ating: number | null; critico?: boolean;
  fonte?: Fonte; status_entrega?: StatusEntrega | null; alertaDeclarado?: boolean; prazoVencido?: boolean; foraCalendario?: boolean;
  /** Farol de 3 cores (src/lib/farol.ts), por cima do On/Off. */
  farol?: CorFarol | null;
  /** Valor e meta são o acumulado do semestre (somatório) ou a média dos meses, não só o mês. */
  apuracao?: "soma" | "media" };
type IndM = CalendarioKpi & { id: string; sentido: "maior" | "menor"; meta_semestre: number | null; meta_texto: string | null; tipo_apontamento?: TipoApontamento | null; prazo_entrega?: string | null;origem?:string;analise_configurada_em?:string|null;analise_historico?:any[];tolerancia?:number|null;apuracao?:"soma"|"media"|null;
  /** Faixa do amarelo deste indicador (regras do farol: exceção ou faixa geral). Sem valor, vale o padrão de 5%. */
  farol_pct?: number | null };
type LancM = { declaracao?: string | null; justificativa?: string | null; status_entrega?: string | null; avanco_pct?: number | null; updated_at?: string | null;analise_snapshot?:any } | null;

/** Célula mensal pela regra única por tipo. Atingimento numérico só para V (e S depois do fim do período). */
export function celulaMes(ind: IndM, competencia: string, meta_mes: number | null, realizado: number | null, arvore: ArvoreSit, checkouts: CheckoutReg[], hoje = new Date(), lanc: LancM = null, serie?: SerieApuracao): Celula {
  ind=analiseNaData(ind,lanc?.updated_at??`${competencia}-31T23:59:59`,lanc?.analise_snapshot);
  if(lanc?.analise_snapshot?.metas&&competencia in lanc.analise_snapshot.metas)meta_mes=lanc.analise_snapshot.metas[competencia];
  const tipo = ind.tipo_apontamento ?? "valor_mensal";
  // Somatório / média mensal (só KR e cesta configurados): o farol do mês olha o acumulado do semestre até o mês.
  const apuracao = tipo === "valor_mensal" && ind.origem !== "bsc" && ind.analise_configurada_em && (ind.apuracao === "soma" || ind.apuracao === "media") ? ind.apuracao : null;
  if (apuracao && serie) {
    const doMes = realizado ?? situacaoNumerica(ind.id, arvore, checkouts, competencia)?.valor ?? null;
    const a = apurar(apuracao, competencia, doMes, { valores: serie.valores, metas: { ...serie.metas, [competencia]: meta_mes } });
    if (a.valor == null) return celulaBase(ind, competencia, meta_mes, realizado, arvore, checkouts, hoje, lanc, tipo);
    const c = celulaBase(ind, competencia, a.meta, a.valor, arvore, checkouts, hoje, lanc, tipo);
    return { ...c, apuracao, origem: `${apuracao === "soma" ? "soma" : "média"} de ${a.meses === 1 ? "1 mês" : `${a.meses} meses`} do semestre` };
  }
  return celulaBase(ind, competencia, meta_mes, realizado, arvore, checkouts, hoje, lanc, tipo);
}
function celulaBase(ind: IndM, competencia: string, meta_mes: number | null, realizado: number | null, arvore: ArvoreSit, checkouts: CheckoutReg[], hoje: Date, lanc: LancM, tipo: TipoApontamento): Celula {
  const foraCalendario = !!ind.frequencia && !previstoNoMes(ind,competencia);
  const historico = checkouts.filter(c=>competenciaDa(c)<=competencia);
  const longa=['trimestral','semestral'].includes(ind.frequencia??'');
  const ap = apontamentoMaisRecente(ind.id, foraCalendario||longa?null:competencia, lanc, historico);
  const r = avaliarPorTipo({ ...ind, indicador_id: ind.id, sentido: ind.sentido, competencia, meta_mes: tipo === "valor_mensal" ? meta_mes : null, meta_semestre: ind.meta_semestre, meta_texto: ind.meta_texto, realizado,
    tipo, prazo_entrega: ind.prazo_entrega ?? null, apontamento: ap }, arvore, checkouts, hoje);
  const valor = tipo === "entrega" ? null : realizado ?? situacaoNumerica(ind.id, arvore, checkouts, competencia)?.valor ?? null;
  const meta = tipo === "valor_mensal" ? meta_mes ?? ind.meta_semestre : tipo === "valor_periodo" ? ind.meta_semestre : null;
  const numerico = tipo === "valor_mensal" || (tipo === "valor_periodo" && r.fonte === "calculado" && hojeIso(hoje) > FIM_PERIODO);
  const tol = ind.origem !== "bsc" && ind.analise_configurada_em ? ind.tolerancia ?? null : null;
  // Declarado (meta semestral no meio do período) e entrega não medem distância: Off = vermelho, On = verde.
  const cor = farol({ aval: r.aval, valor: r.fonte === "calculado" ? valor : null, meta: tipo === "entrega" ? null : tipo === "valor_periodo" ? ind.meta_semestre ?? ind.meta_texto : meta, sentido: ind.sentido, tolerancia: tol, toleranciaPct: ind.farol_pct ?? undefined });
  return { farol: cor, valor, meta, aval: r.aval, origem: realizado != null && r.fonte === "calculado" ? "lançado" : r.origem, ating: numerico ? atingimento(valor, meta, ind.sentido) : null,
    fonte: r.fonte, foraCalendario, status_entrega: ap?.status_entrega ?? null, prazoVencido: tipo === "entrega" && r.aval === "off" && ap?.status_entrega !== "atrasada" };
}
/** Série do indicador para somatório/média: valor lançado de cada mês (revisão mais recente, sem "sem medição") e meta mensal. */
export function serieDe(indicadorId: string, lancs: { indicador_id: string; competencia: string; revisao?: number | null; valor?: number | string | null; sem_medicao?: boolean | null }[], metas: { indicador_id: string; competencia: string; meta_mes: number | null }[]): SerieApuracao {
  const valores: Record<string, number | null> = {}; const rev: Record<string, number> = {};
  for (const l of lancs) {
    if (l.indicador_id !== indicadorId || l.sem_medicao || l.valor == null || l.valor === "") continue;
    const r = Number(l.revisao ?? 0);
    if (l.competencia in rev && rev[l.competencia] > r) continue;
    rev[l.competencia] = r; valores[l.competencia] = Number(l.valor);
  }
  const m: Record<string, number | null> = {};
  for (const x of metas) if (x.indicador_id === indicadorId) m[x.competencia] = x.meta_mes;
  return { valores, metas: m };
}
const competenciaDa = (c: CheckoutReg) => c.conteudo?.kpis_resposta?.find((k:any)=>k.periodo_apontado)?.periodo_apontado??c.semana.slice(0,7);
const hojeIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Desvio crítico: Off track em 2+ períodos seguidos E atingimento abaixo de 70% (só onde há atingimento numérico).
 *  Declarações: "2+ meses declarados Off" vira alerta próprio, sem chama de crítico. */
export function marcarCriticos(celulas: Celula[]): Celula[] {
  let seguidos = 0, decl = 0;
  return celulas.map((c) => {
    if(c.foraCalendario)return {...c,critico:false,alertaDeclarado:false};
    seguidos = c.aval === "off" ? seguidos + 1 : 0;
    decl = c.aval === "off" && c.fonte === "declarado" ? decl + 1 : 0;
    if (c.aval !== "off") return { ...c, critico: false, alertaDeclarado: false };
    return { ...c, critico: seguidos >= 2 && c.ating != null && c.ating < LIMITE_CRITICO, alertaDeclarado: decl >= 2 };
  });
}
