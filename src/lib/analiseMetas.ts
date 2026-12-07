import type { TipoApontamento } from './avaliacaoBsc';
export const ANALISE_LABEL:Record<TipoApontamento,string>={valor_mensal:'Meta numérica MENSAL (V)',valor_periodo:'Meta numérica SEMESTRAL (S)',entrega:'Meta de ENTREGA (E)'};
export const ANALISE_AJUDA:Record<TipoApontamento,string>={valor_mensal:'Valor mensal comparado com a meta após o fechamento do mês. Tolerância na mesma unidade da meta.',valor_periodo:'On/Off declarado no mês; Off exige justificativa. Referência mensal não gera farol automático; comparação ao fim do semestre.',entrega:'Status, prazo obrigatório, avanço e evidência. Atrasada ou prazo vencido sem implantação fica Off.'};
export function fimSemestre(comp:string){return `${comp.slice(0,4)}-${Number(comp.slice(5,7))<=6?'06-30':'12-31'}`;}
export type AnaliseMeta={origem?:string;tipo_apontamento?:TipoApontamento;analise_configurada_em?:string|null;analise_historico?:any[];tolerancia?:number|null;prazo_entrega?:string|null;meta_semestre?:number|null;meta_texto?:string|null;sentido?:'maior'|'menor';unidade?:string|null;apuracao?:'soma'|'media'|null};
/** Resolve past configuration without mutating stored records. New launches carry their own snapshot. */
export function analiseNaData<T extends AnaliseMeta>(i:T,data:string|null,snapshot?:any):T {
 if(i.origem==='bsc'||!i.analise_configurada_em)return i;
 if(snapshot&&typeof snapshot==='object')return {...i,...snapshot};
 if(!data)return i;
 const old=(i.analise_historico??[]).find(h=>h.ate&&data<h.ate);
 return old?{...i,...old}:i;
}
export const tipoMudou=(atual:string|undefined,novo:string)=> (atual??'valor_mensal')!==novo;
export const analiseDefinida=(i:AnaliseMeta)=>i.origem==='bsc'||!!i.analise_configurada_em;

// ---- Forma de apuração (pedido da Naira, 03/12/2026: somatório, média mensal, situação de dezembro e entrega) ----
// Somatório e média mensal valem para a meta numérica mensal (V). "Situação de dezembro" é a meta semestral
// declarada pelo diretor até o fim do semestre (S) e "Entrega" é o tipo E: os dois já existiam.
export type Apuracao = 'soma' | 'media';
export type FormaApuracao = 'mes' | Apuracao | 'dezembro' | 'entrega';
export const FORMA_LABEL: Record<FormaApuracao, string> = {
  mes: 'Valor do mês (padrão)',
  soma: 'Somatório (acumula os meses)',
  media: 'Média mensal',
  dezembro: 'Situação de dezembro (diretor aponta)',
  entrega: 'Entrega com prazo',
};
export const FORMA_AJUDA: Record<FormaApuracao, string> = {
  mes: 'O farol de cada mês compara o valor do mês com a meta do mês.',
  soma: 'O farol de cada mês compara a soma dos valores do semestre até o mês com a soma das metas mensais dos mesmos meses.',
  media: 'O farol de cada mês compara a média dos valores do semestre até o mês com a média das metas mensais dos mesmos meses.',
  dezembro: 'Sem farol automático durante o semestre: o diretor aponta On/Off (Off pede justificativa). Em dezembro, o número final é comparado com a meta do semestre.',
  entrega: 'Status, prazo obrigatório, avanço e evidência. Atrasada ou prazo vencido sem implantação fica Off.',
};
/** Forma de apuração a partir do tipo de análise guardado e da coluna apuracao. */
export function formaDe(i: { tipo_apontamento?: TipoApontamento | null; apuracao?: Apuracao | null }): FormaApuracao {
  const t = i.tipo_apontamento ?? 'valor_mensal';
  if (t === 'entrega') return 'entrega';
  if (t === 'valor_periodo') return 'dezembro';
  return i.apuracao === 'soma' || i.apuracao === 'media' ? i.apuracao : 'mes';
}
/** Tipo de análise e coluna apuracao a gravar para uma forma escolhida no cadastro. */
export function tipoDaForma(f: FormaApuracao): { tipo_apontamento: TipoApontamento; apuracao: Apuracao | null } {
  if (f === 'entrega') return { tipo_apontamento: 'entrega', apuracao: null };
  if (f === 'dezembro') return { tipo_apontamento: 'valor_periodo', apuracao: null };
  return { tipo_apontamento: 'valor_mensal', apuracao: f === 'mes' ? null : f };
}
/** Meses do semestre civil, do primeiro até a competência (inclusive). */
export function mesesDoSemestreAte(comp: string): string[] {
  const y = comp.slice(0, 4), m = Number(comp.slice(5, 7)), ini = m <= 6 ? 1 : 7;
  return Array.from({ length: m - ini + 1 }, (_, k) => `${y}-${String(ini + k).padStart(2, '0')}`);
}
export type SerieApuracao = { valores: Record<string, number | null | undefined>; metas: Record<string, number | null | undefined> };
/**
 * Valor e meta acumulados do semestre até a competência, para o farol do mês.
 * Só entram os meses com valor: mês sem número não conta nem no realizado nem na meta (comparação justa).
 * Se algum desses meses não tem meta mensal, devolve meta null: o farol fica em acompanhamento, como hoje.
 * `valorDoMes` é o número do próprio mês (lançado ou apontado no checkout).
 */
export function apurar(apuracao: Apuracao, comp: string, valorDoMes: number | null, serie: SerieApuracao): { valor: number | null; meta: number | null; meses: number } {
  if (valorDoMes == null) return { valor: null, meta: null, meses: 0 };
  const pares = mesesDoSemestreAte(comp)
    .map((c) => ({ v: c === comp ? valorDoMes : serie.valores[c] ?? null, m: serie.metas[c] ?? null }))
    .filter((p) => p.v != null) as { v: number; m: number | null }[];
  const n = pares.length;
  const somaV = pares.reduce((s, p) => s + p.v, 0);
  const semMeta = pares.some((p) => p.m == null);
  const somaM = semMeta ? null : pares.reduce((s, p) => s + (p.m as number), 0);
  if (apuracao === 'soma') return { valor: somaV, meta: somaM, meses: n };
  return { valor: somaV / n, meta: somaM == null ? null : somaM / n, meses: n };
}