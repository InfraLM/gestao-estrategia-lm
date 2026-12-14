/**
 * Farol de desvios (cr19): objetivos, OKRs e Cesta de metas com a análise de cada item fora da meta.
 * Parte das mesmas linhas da Reunião mensal (linhasReuniao), então a cor de cada item é a mesma da Matriz.
 * Cor do grupo = a PIOR cor entre os itens com farol (decisão do Arthur, 14/12; a Naira ainda valida). Só leitura.
 */
import type { CorFarol } from "@/lib/farol";
import { fmtNum, type Objetivo, type Okr } from "@/hooks/useMetasBase";
import { SEM_CADEIRA, type EstadoAnalise, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";

export type Tendencia = "melhorando" | "piorando" | "estavel";
export type ItemDesvio = {
  linha: LinhaReuniao;
  /** Distância até a meta, na unidade do indicador (sempre positiva), e a mesma distância em % da meta. */
  falta: number | null; faltaPct: number | null;
  /** Meses seguidos fora da meta (amarelo ou vermelho) até o mês escolhido, contando ele. */
  mesesSeguidos: number;
  /** Atingimento do mês comparado com o último mês anterior que tem atingimento. */
  tendencia: Tendencia | null;
  fca: EstadoAnalise;
};
export type GrupoDesvio = { id: string; titulo: string; cor: CorFarol | null; total: number; comFarol: number; fora: ItemDesvio[] };
export type Secao = "objetivos" | "okrs" | "cesta";

const PESO: Record<CorFarol, number> = { verde: 0, amarelo: 1, vermelho: 2 };
const foraDaMeta = (c: CorFarol | null) => c === "amarelo" || c === "vermelho";
/** Diferença de atingimento abaixo disso conta como estável (meio ponto percentual). */
const MARGEM_TENDENCIA = 0.005;

export function piorCor(cores: (CorFarol | null)[]): CorFarol | null {
  return cores.reduce<CorFarol | null>((pior, c) => (c && (!pior || PESO[c] > PESO[pior]) ? c : pior), null);
}

export function mesesSeguidosFora(l: LinhaReuniao, mes: string): number {
  const ate = l.historico.findIndex((h) => h.mes === mes);
  let n = 0;
  for (let k = ate; k >= 0 && foraDaMeta(l.historico[k].cor); k--) n++;
  return n;
}

export function tendencia(l: LinhaReuniao, mes: string): Tendencia | null {
  const ate = l.historico.findIndex((h) => h.mes === mes);
  const atual = l.historico[ate]?.ating;
  if (ate < 0 || atual == null) return null;
  const anterior = l.historico.slice(0, ate).reverse().find((h) => h.ating != null)?.ating;
  if (anterior == null) return null;
  const d = atual - anterior;
  return d > MARGEM_TENDENCIA ? "melhorando" : d < -MARGEM_TENDENCIA ? "piorando" : "estavel";
}

export function itemDesvio(l: LinhaReuniao, mes: string): ItemDesvio {
  const tem = l.valor != null && l.meta != null;
  const falta = tem ? Math.abs((l.valor as number) - (l.meta as number)) : null;
  return { linha: l, falta, faltaPct: tem && l.meta ? (falta as number) / Math.abs(l.meta) : null, mesesSeguidos: mesesSeguidosFora(l, mes), tendencia: tendencia(l, mes), fca: l.estado };
}

/** Sem farol fica depois do verde. */
const peso = (c: CorFarol | null) => (c ? PESO[c] : -1);
/** Desvio crítico primeiro, depois vermelho antes de amarelo, depois o mais longe da meta. */
const ordemItens = (a: ItemDesvio, z: ItemDesvio) => Number(z.linha.critico) - Number(a.linha.critico) || peso(z.linha.cor) - peso(a.linha.cor)
  || (a.linha.ating ?? Infinity) - (z.linha.ating ?? Infinity) || a.linha.nome.localeCompare(z.linha.nome, "pt-BR");

function montar(chaves: { id: string; titulo: string; linhas: LinhaReuniao[] }[], mes: string): GrupoDesvio[] {
  return chaves.filter((g) => g.linhas.length).map((g) => ({
    id: g.id, titulo: g.titulo, cor: piorCor(g.linhas.map((l) => l.cor)), total: g.linhas.length,
    comFarol: g.linhas.filter((l) => l.cor).length,
    fora: g.linhas.filter((l) => foraDaMeta(l.cor)).map((l) => itemDesvio(l, mes)).sort(ordemItens),
  })).sort((a, z) => peso(z.cor) - peso(a.cor) || a.titulo.localeCompare(z.titulo, "pt-BR"));
}

const SEM = "sem";
/** Objetivos (indicadores estratégicos e táticos), OKRs (KRs) e Cesta (por cadeira), cada grupo com a pior cor. */
export function farolDesvios(linhas: LinhaReuniao[], mes: string, objetivos: Objetivo[], okrs: Okr[]): Record<Secao, GrupoDesvio[]> {
  const bsc = linhas.filter((l) => l.grupo === "estrategico" || l.grupo === "tatico");
  const krs = linhas.filter((l) => l.grupo === "kr");
  const cesta = linhas.filter((l) => l.grupo === "cesta");
  const ids = (ls: LinhaReuniao[], f: (l: LinhaReuniao) => string | null) => [...new Set(ls.map((l) => f(l) ?? SEM))];
  return {
    objetivos: montar(ids(bsc, (l) => l.objetivoId).map((id) => {
      const o = objetivos.find((x) => x.id === id);
      return { id, titulo: o ? `${o.codigo} · ${o.descricao}` : "Sem objetivo", linhas: bsc.filter((l) => (l.objetivoId ?? SEM) === id) };
    }), mes),
    okrs: montar(ids(krs, (l) => l.okrId).map((id) => {
      const o = okrs.find((x) => x.id === id);
      return { id, titulo: o ? `${o.codigo} · ${o.nome}` : "Sem OKR", linhas: krs.filter((l) => (l.okrId ?? SEM) === id) };
    }), mes),
    cesta: montar(ids(cesta, (l) => l.cadeiraId).map((id) => ({
      id, titulo: cesta.find((l) => (l.cadeiraId ?? SEM) === id)?.cadeira ?? SEM_CADEIRA, linhas: cesta.filter((l) => (l.cadeiraId ?? SEM) === id),
    })), mes),
  };
}

// ---- Textos da tela ----
const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
const comUnidade = (v: number, u: string | null) => (!u ? fmtNum(v) : u.trim() === "R$" ? `R$ ${fmtNum(v)}` : `${fmtNum(v)} ${u}`);

/** "Faltam 90 (22,5%) para a meta" ou, quando menor é melhor, "Passou 3 (10%) do limite". */
export function faltaTexto(i: ItemDesvio): string {
  if (i.falta == null) return i.linha.valor == null ? "Sem número no mês" : "Sem meta em número";
  const quanto = `${comUnidade(i.falta, i.linha.unidade)}${i.faltaPct == null ? "" : ` (${pct(i.faltaPct)})`}`;
  return i.linha.sentido === "menor" ? `Passou ${quanto} do limite` : `Faltam ${quanto} para a meta`;
}
export const seguidosTexto = (n: number) => (n <= 1 ? "Fora da meta só neste mês" : `${n} meses seguidos fora da meta`);
export const TENDENCIA_TXT: Record<Tendencia, string> = { melhorando: "Melhorando", piorando: "Piorando", estavel: "Estável" };
export const FCA_TXT: Record<EstadoAnalise, string> = { completa: "FCA preenchido", incompleta: "FCA incompleto", sem: "Sem FCA" };
