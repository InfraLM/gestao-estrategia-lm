// Painel de resultados da árvore de KPIs (cr06 / c04, 09/12/2026).
// Só leitura: monta, por indicador, as células de jul–dez pela MESMA sequência da Matriz de apontamentos
// (src/features/metas/pages/MatrizApontamentos.tsx, useMemo `linhas`), para os números baterem entre as telas.
// Decisões do Arthur (09/12): 1a sem número = "sem lançamento"; 2a só a árvore da Naira (NSM, OKRs, cesta) com o BSC
// como etiqueta; 3a sem nota ponderada; 4c quem vê é decidido com a Naira (ver podeVerPainel).
// Naira, áudio de 14/12 (d32): entre a NSM e os OKRs entra a árvore de KPIs do BSC (4 perspectivas), com filtro por ano.
import { celulaMes, marcarCriticos, serieDe, type Celula } from "@/features/metas/lib/matrizApontamentos";
import { formaDe, type FormaApuracao } from "@/lib/analiseMetas";
import { doMapaArvore } from "@/lib/bscRev03";
import { previstoNoMes } from "@/lib/frequenciaApontamento";
import type { CheckoutReg } from "@/lib/avaliacaoBsc";
import type { CalendarioKpi } from "@/lib/frequenciaApontamento";

/**
 * Quem vê o Painel de resultados (decisão da Naira, áudio de 14/12/2026, d33 do projeto): só ela, o Ian e a
 * Áurea (PMO estratégica) enquanto a estrutura e a base são conferidas; nem a Governança inteira. Hoje o papel
 * `admin` é exatamente esse grupo (mais o Arthur, que implanta). Abre aos diretores só depois do ok dela.
 * Trava só de tela: os números continuam saindo das mesmas consultas que a Matriz já usa.
 */
export function podeVerPainel(roles: readonly string[]): boolean {
  return roles.includes("admin") || roles.includes("super_admin");
}

export const MESES_PAINEL = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

/** Blocos do painel. "bsc" = árvore de KPIs nas 4 perspectivas (d32, áudio da Naira de 14/12): fica entre a NSM e os OKRs. */
export type Bloco = "nsm" | "bsc" | "okr" | "cesta";
export type Situacao = "verde" | "amarelo" | "vermelho" | "acompanhamento" | "sem_lancamento";
export const SITUACAO_LBL: Record<Situacao, string> = {
  verde: "Verde", amarelo: "Amarelo", vermelho: "Vermelho", acompanhamento: "Em acompanhamento", sem_lancamento: "Sem lançamento",
};
export const SITUACOES: Situacao[] = ["verde", "amarelo", "vermelho", "acompanhamento", "sem_lancamento"];

/**
 * KPI do BSC ligado a cada item da árvore da Naira (campo kpiRef do arquivo de 02/12, conferido nome a nome
 * com o BSC Rev.02 em 03/12). Chave: código do indicador NO APP (a cesta usa "cesta.<pessoa>.NN", não "C-XXX-N").
 */
export const VINCULO_BSC: Record<string, string> = {
  "NSM-1": "F01.02 NSM(%) - adimplentes",
  "OKR2-KR3": "F02.04 Prazo médio de pagamento",
  "OKR3-KR1": "C02-a.02 % TTFV alunos ativos (+ 90d)",
  "OKR3-KR4": "C01-a.01 CSAT da prática / imersão",
  "cesta.ian.02": "C01-a NPS contínuo da marca",
  "cesta.cleto.02": "C01-a.01 CSAT da prática / imersão",
  "cesta.yuri.01": "F02.01 Margem Bruta (%)",
  "cesta.bruno.02": "F02 Geração de Caixa Operacional",
  "cesta.guilhe.01": "F02.03 Despesas de vendas / ROL",
  "cesta.guilhe.02": "F01 Receita Líquida",
  "cesta.guilhe.03": "C02-a.02 % TTFV alunos ativos (+ 90d)",
  "cesta.naira.01": "AC03 Saving financeiro por IA e automação",
  "cesta.naira.02": "AC01 % Execução dos rituais executivos de gestão",
  "cesta.felipe.01": "P02.03 % MQL. -> venda",
};

export type IndPainel = CalendarioKpi & {
  id: string; codigo: string; nome: string; origem: string; status?: string; parent_id?: string | null;
  okr_id: string | null; cadeira_id: string | null; peso?: number | null; sentido: "maior" | "menor";
  meta_semestre: number | null; meta_texto: string | null; unidade?: string | null;
  tipo_apontamento?: "valor_mensal" | "valor_periodo" | "entrega" | null; apuracao?: "soma" | "media" | null;
  prazo_entrega?: string | null; analise_configurada_em?: string | null; analise_historico?: any[]; tolerancia?: number | null;
  nome_anterior?: string | null; nivel?: string | null; objetivo_id?: string | null;
};
export type LancPainel = { indicador_id: string; competencia: string; valor?: number | string | null; revisao?: number | null; sem_medicao?: boolean | null;
  declaracao?: string | null; justificativa?: string | null; status_entrega?: string | null; avanco_pct?: number | null; updated_at?: string | null; analise_snapshot?: any };
export type MetaPainel = { indicador_id: string; competencia: string; meta_mes: number | null };
export type FontesPainel = {
  lancs: LancPainel[]; metas: MetaPainel[]; checkouts: (CheckoutReg & { cadeira_id: string })[];
  arvore: { m: Record<string, string>; d: string | null }; farolPct: (id: string) => number | null | undefined; hoje?: Date;
};

export type LinhaPainel = {
  i: IndPainel; bloco: Bloco; forma: FormaApuracao; bsc: string | null;
  porMes: Record<string, Celula>;
  /** Mês mais recente com número ou declaração: é o "apurado até agora" (no mês aberto, soma/média acumulada da Matriz). */
  ultimoMes: string | null; atual: Celula | null;
  /** Situação = farol do último mês que tem farol; mesFarol diz de que mês ele é (pode ser anterior ao apurado). */
  situacao: Situacao; mesFarol: string | null;
};

/** Níveis do BSC que entram na árvore do painel (o operacional e a métrica-mãe ficam de fora). */
const NIVEIS_ARVORE = ["Estratégico", "Tático"];

export function blocoDe(i: Pick<IndPainel, "origem" | "codigo"> & { nivel?: string | null }): Bloco | null {
  if (i.origem === "cesta") return "cesta";
  if (i.origem === "bsc") return NIVEIS_ARVORE.includes(i.nivel ?? "") ? "bsc" : null;
  if (i.origem !== "okr") return null;
  return i.codigo.toUpperCase().startsWith("NSM") ? "nsm" : "okr";
}

/** Células jul–dez de um indicador, na mesma sequência da Matriz de apontamentos. */
export function celulasDoIndicador(i: IndPainel, f: FontesPainel): Record<string, Celula> {
  const hoje = f.hoje ?? new Date();
  const ck = f.checkouts.filter((c) => c.cadeira_id === i.cadeira_id);
  const sit = doMapaArvore(f.arvore.m, i); const arvore = sit ? { valor: sit, data: f.arvore.d } : null;
  const fora = (comp: string) => !!i.frequencia && (!previstoNoMes(i, comp) || ["trimestral", "semestral"].includes(i.frequencia));
  const doIndicador = f.lancs.filter((x) => x.indicador_id === i.id);
  const ordenar = (a: LancPainel, z: LancPainel) => z.competencia.localeCompare(a.competencia) || Number(z.revisao ?? 0) - Number(a.revisao ?? 0);
  const noMes = (comp: string) => doIndicador.filter((x) => (fora(comp) ? x.competencia <= comp : x.competencia === comp));
  const realizado = (comp: string) => noMes(comp).filter((x) => !x.sem_medicao).sort(ordenar)[0]?.valor ?? null;
  const lancDe = (comp: string) => noMes(comp).sort(ordenar)[0] ?? null;
  const metaMes = (comp: string) => f.metas.find((x) => x.indicador_id === i.id && x.competencia === comp)?.meta_mes ?? null;
  const serie = serieDe(i.id, f.lancs, f.metas);
  const ind = { ...i, tipo_apontamento: i.tipo_apontamento ?? undefined, farol_pct: f.farolPct(i.id) };
  const mensais = marcarCriticos(MESES_PAINEL.map((comp) => {
    const r = realizado(comp);
    return celulaMes(ind, comp, metaMes(comp), r == null || r === "" ? null : Number(r), arvore, ck, hoje, lancDe(comp), serie);
  }));
  return Object.fromEntries(MESES_PAINEL.map((m, k) => [m, mensais[k]]));
}

const temApontamento = (c: Celula) => c.valor != null || (c.fonte === "declarado" && (c.aval === "on" || c.aval === "off")) || (c.fonte === "entrega" && !!c.status_entrega);

/**
 * Apurado: o mês mais recente com número ou declaração (não esconde número novo só porque ainda não tem farol).
 * Situação: farol do último mês que tem farol; sem farol, "acompanhamento" se há número/declaração; senão "sem lançamento".
 */
export function situacaoAtual(porMes: Record<string, Celula>): { ultimoMes: string | null; atual: Celula | null; situacao: Situacao; mesFarol: string | null } {
  const meses = Object.keys(porMes).sort().reverse();
  const comFarol = meses.find((m) => porMes[m]?.farol) ?? null;
  const comDado = meses.find((m) => porMes[m] && temApontamento(porMes[m])) ?? comFarol;
  if (!comDado) return { ultimoMes: null, atual: null, situacao: "sem_lancamento", mesFarol: null };
  const situacao = comFarol ? (porMes[comFarol].farol as Situacao) : "acompanhamento";
  return { ultimoMes: comDado, atual: porMes[comDado], situacao, mesFarol: comFarol };
}

export function montarPainel(indicadores: IndPainel[], f: FontesPainel): LinhaPainel[] {
  return indicadores
    .filter((i) => (i.status ?? "ativo") === "ativo" && !i.parent_id && blocoDe(i))
    .map((i) => {
      const porMes = celulasDoIndicador(i, f);
      return { i, bloco: blocoDe(i) as Bloco, forma: formaDe(i), bsc: VINCULO_BSC[i.codigo] ?? null, porMes, ...situacaoAtual(porMes) };
    });
}

export type Resumo = Record<Situacao, number> & { total: number };
export function resumir(linhas: LinhaPainel[]): Resumo {
  const r = { verde: 0, amarelo: 0, vermelho: 0, acompanhamento: 0, sem_lancamento: 0, total: linhas.length } as Resumo;
  for (const l of linhas) r[l.situacao]++;
  return r;
}

/** Anos do filtro do painel (d32): 2026 = NSM → árvore de KPIs → OKRs; 2027 = NSM → objetivos estratégicos → árvore → diretrizes. */
export const ANOS_PAINEL = ["2027", "2026"];

export type ObjetivoBsc = { id: string; codigo: string; perspectiva: string; descricao: string };
export type ObjetivoArvore = { id: string; codigo: string; descricao: string; estrategicos: LinhaPainel[]; taticos: LinhaPainel[] };
export type PerspectivaArvore = { chave: string; nome: string; objetivos: ObjetivoArvore[] };

/** Ordem do BSC pelo prefixo do código do objetivo (F, C, P, AC), igual à tela do BSC. */
const ORDEM_PERSPECTIVA = ["F", "C", "P", "AC"];
const prefixo = (codigo: string) => codigo.toUpperCase().split(".")[0];

/**
 * Árvore de KPIs do BSC para o painel: perspectiva → objetivo → KPIs estratégicos e táticos.
 * Só entram objetivos com pelo menos um KPI no painel; perspectiva sem objetivo some.
 */
export function arvoreBsc(linhas: LinhaPainel[], objetivos: ObjetivoBsc[]): PerspectivaArvore[] {
  const bsc = linhas.filter((l) => l.bloco === "bsc");
  const porCodigo = (a: LinhaPainel, z: LinhaPainel) => a.i.codigo.localeCompare(z.i.codigo, "pt-BR", { numeric: true });
  const objs = objetivos
    .map((o) => {
      const doObj = bsc.filter((l) => l.i.objetivo_id === o.id).sort(porCodigo);
      return { o, estrategicos: doObj.filter((l) => l.i.nivel === "Estratégico"), taticos: doObj.filter((l) => l.i.nivel !== "Estratégico") };
    })
    .filter((x) => x.estrategicos.length + x.taticos.length > 0)
    .sort((a, z) => a.o.codigo.localeCompare(z.o.codigo, "pt-BR", { numeric: true }));
  const chaves = [...new Set(objs.map((x) => prefixo(x.o.codigo)))]
    .sort((a, z) => (ORDEM_PERSPECTIVA.indexOf(a) + 1 || 99) - (ORDEM_PERSPECTIVA.indexOf(z) + 1 || 99) || a.localeCompare(z));
  return chaves.map((chave) => {
    const dela = objs.filter((x) => prefixo(x.o.codigo) === chave);
    return {
      chave, nome: dela[0].o.perspectiva || chave,
      objetivos: dela.map(({ o, estrategicos, taticos }) => ({ id: o.id, codigo: o.codigo, descricao: o.descricao, estrategicos, taticos })),
    };
  });
}
