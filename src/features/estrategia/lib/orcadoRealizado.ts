/**
 * Orçado x realizado (cr09): compara o orçamento do FP&A com o realizado e a previsão do ano.
 *
 * Fonte: tabela orc_fpa_linhas (0131), sincronizada da API do FP&A.
 * - Valores monetários chegam em CENTAVOS (conferido em 14/12/2026 contra os totais que o
 *   próprio app já mostra; lidos como reais, ficariam 100 vezes maiores). Aqui tudo vira reais.
 * - Nos meses fechados, "projetado" é igual ao realizado; nos meses abertos é a previsão
 *   (forecast). Por isso a previsão do ano é a soma do "projetado" dos 12 meses.
 * - Itens em porcentagem (margens, Adm / ROL...) não somam entre meses e ficam de fora.
 */

export type LinhaFpa = {
  mes: number;
  item_tipo: "categoria" | "calculado";
  item_chave: string;
  item_nome: string;
  categoria_tipo: "receita" | "despesa" | null;
  formato: string | null;
  orcado: number | string | null;
  realizado: number | string | null;
  projetado: number | string | null;
};

/** "receita": quanto mais, melhor (alerta quando fica abaixo). "despesa": alerta quando passa. */
export type Sentido = "receita" | "despesa";

export type Situacao = "estouro" | "risco" | "ok" | "sem-orcado";

export type LinhaComparada = {
  chave: string;
  nome: string;
  tipo: "categoria" | "calculado";
  sentido: Sentido;
  orcadoAcum: number;
  realizadoAcum: number;
  /** (realizado − orçado) ÷ |orçado| no acumulado; null sem orçado. */
  desvioAcum: number | null;
  orcadoAno: number;
  previsaoAno: number;
  desvioPrevisao: number | null;
  situacao: Situacao;
};

/** Limiar padrão do alerta de estouro: 5% (decisão do Arthur, 14/12/2026). */
export const LIMIAR_PADRAO = 5;

/** Itens calculados em que "mais" é ruim. Os demais calculados (receita líquida, EBITDA, lucros, margem de contribuição) seguem "mais é melhor". */
const CALCULADOS_DESPESA = new Set(["Impostos Total"]);

export function centavosParaReais(v: number | string | null | undefined): number {
  const n = typeof v === "string" ? Number(v) : v ?? 0;
  return Number.isFinite(n) ? (n as number) / 100 : 0;
}

export function sentidoDoItem(l: Pick<LinhaFpa, "item_tipo" | "item_chave" | "categoria_tipo">): Sentido {
  if (l.item_tipo === "categoria") return l.categoria_tipo === "despesa" ? "despesa" : "receita";
  return CALCULADOS_DESPESA.has(l.item_chave) ? "despesa" : "receita";
}

export function desvio(realizado: number, orcado: number): number | null {
  if (orcado === 0) return null;
  return (realizado - orcado) / Math.abs(orcado);
}

/** Desvio ruim acima do limiar (em %): despesa acima do orçado ou receita abaixo. */
export function passouDoLimiar(d: number | null, sentido: Sentido, limiarPct: number): boolean {
  if (d === null) return false;
  const l = Math.max(0, limiarPct) / 100;
  return sentido === "despesa" ? d > l : d < -l;
}

/** Último mês fechado na data da sincronização: o mês anterior ao da sincronização (no mesmo ano); 12 para anos já encerrados. */
export function ultimoMesFechado(ano: number, sincronizadoEm: Date | null): number {
  if (!sincronizadoEm) return 12;
  const a = sincronizadoEm.getFullYear();
  if (a > ano) return 12;
  if (a < ano) return 1;
  return Math.max(1, sincronizadoEm.getMonth());
}

/** Compara item a item, acumulando do mês 1 até `ateMes`. */
export function compararOrcado(linhas: LinhaFpa[], ateMes: number, limiarPct: number): LinhaComparada[] {
  const porItem = new Map<string, LinhaFpa[]>();
  for (const l of linhas) {
    if (l.formato === "porcentagem") continue;
    const k = `${l.item_tipo}|${l.item_chave}`;
    const lista = porItem.get(k);
    if (lista) lista.push(l);
    else porItem.set(k, [l]);
  }
  const res: LinhaComparada[] = [];
  for (const itens of porItem.values()) {
    const base = itens[0];
    const sentido = sentidoDoItem(base);
    let orcadoAcum = 0, realizadoAcum = 0, orcadoAno = 0, previsaoAno = 0;
    for (const l of itens) {
      const o = centavosParaReais(l.orcado);
      orcadoAno += o;
      previsaoAno += centavosParaReais(l.projetado);
      if (l.mes <= ateMes) {
        orcadoAcum += o;
        realizadoAcum += centavosParaReais(l.realizado);
      }
    }
    if (orcadoAno === 0 && previsaoAno === 0 && realizadoAcum === 0) continue;
    const desvioAcum = desvio(realizadoAcum, orcadoAcum);
    const desvioPrevisao = desvio(previsaoAno, orcadoAno);
    let situacao: Situacao = "ok";
    if (passouDoLimiar(desvioAcum, sentido, limiarPct)) situacao = "estouro";
    else if (passouDoLimiar(desvioPrevisao, sentido, limiarPct)) situacao = "risco";
    else if (orcadoAcum === 0 && realizadoAcum !== 0) situacao = "sem-orcado";
    res.push({
      chave: base.item_chave, nome: base.item_nome, tipo: base.item_tipo, sentido,
      orcadoAcum, realizadoAcum, desvioAcum, orcadoAno, previsaoAno, desvioPrevisao, situacao,
    });
  }
  // Categorias do DRE na ordem da chave ("01", "02"...), depois os indicadores calculados.
  return res.sort((a, b) => (a.tipo === b.tipo ? a.chave.localeCompare(b.chave, "pt-BR", { numeric: true }) : a.tipo === "categoria" ? -1 : 1));
}

/** Lê o limiar salvo (texto), caindo no padrão quando vazio ou inválido. */
export function lerLimiar(salvo: string | null): number {
  if (salvo === null || salvo.trim() === "") return LIMIAR_PADRAO;
  const n = Number(salvo.replace(",", "."));
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : LIMIAR_PADRAO;
}
