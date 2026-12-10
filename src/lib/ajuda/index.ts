import type { PaginaAjuda, TermoGlossario, TextoAjuda } from "./tipos";
import { AJUDA_ESTRATEGIA, PAGINAS_ESTRATEGIA } from "./textos/estrategia";
import { AJUDA_PMO, PAGINAS_PMO } from "./textos/pmo";
import { AJUDA_PROCESSOS, PAGINAS_PROCESSOS } from "./textos/processos";
import { AJUDA_METAS, PAGINAS_METAS } from "./textos/metas";
import { AJUDA_OUTROS, PAGINAS_OUTROS } from "./textos/outros";
import { GLOSSARIO } from "./glossario";

export type { PaginaAjuda, TermoGlossario, TextoAjuda } from "./tipos";
export { GLOSSARIO } from "./glossario";

/** Todos os textos de "?" (gráficos, cartões, indicadores), pela chave. */
export const AJUDA: Record<string, TextoAjuda> = {
  ...AJUDA_ESTRATEGIA, ...AJUDA_PMO, ...AJUDA_PROCESSOS, ...AJUDA_METAS, ...AJUDA_OUTROS,
};

/** "Sobre esta página", pela rota (ou rota + aba). */
export const PAGINAS: Record<string, PaginaAjuda> = {
  ...PAGINAS_ESTRATEGIA, ...PAGINAS_PMO, ...PAGINAS_PROCESSOS, ...PAGINAS_METAS, ...PAGINAS_OUTROS,
};

export const TERMOS: Record<string, TermoGlossario> = Object.fromEntries(GLOSSARIO.map((t) => [t.id, t]));

/** Chaves em `conteudo_editavel` (prefixo único "ajuda.", fora do fluxo de revisões do Diagnóstico/Estratégia). */
export const chaveItem = (id: string) => `ajuda.item.${id}`;
export const chavePagina = (id: string) => `ajuda.pagina.${id}`;
export const chaveTermo = (id: string) => `ajuda.termo.${id}`;

/**
 * Acha o "Sobre esta página" da rota atual. Com `?aba=`, usa o texto da aba se existir;
 * senão (ou sem `?aba=`), o da página inteira.
 */
export function chavePaginaDaRota(pathname: string, search: string): string | null {
  const aba = new URLSearchParams(search).get("aba");
  const rota = PAGINAS[pathname] ? pathname : rotaComParametro(pathname);
  if (!rota) return null;
  if (aba && PAGINAS[`${rota}?aba=${aba}`]) return `${rota}?aba=${aba}`;
  return PAGINAS[rota] ? rota : null;
}

/** Rotas cadastradas com parâmetro (ex.: "/gestao/:id") casam com o caminho real ("/gestao/123"). */
function rotaComParametro(pathname: string): string | null {
  const partes = pathname.split("/");
  return Object.keys(PAGINAS).find((k) => {
    if (k.includes("?") || !k.includes("/:")) return false;
    const p = k.split("/");
    return p.length === partes.length && p.every((s, i) => s.startsWith(":") || s === partes[i]);
  }) ?? null;
}

/** Normaliza para busca: minúsculas e sem acento. */
export function normalizarBusca(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Filtra o glossário pela busca (termo, sinônimos e definição), em ordem alfabética. */
export function buscarTermos(lista: TermoGlossario[], busca: string): TermoGlossario[] {
  const q = normalizarBusca(busca);
  const ordenada = [...lista].sort((a, b) => a.termo.localeCompare(b.termo, "pt-BR"));
  if (!q) return ordenada;
  return ordenada.filter((t) => normalizarBusca([t.termo, ...(t.sinonimos ?? []), t.definicao].join(" ")).includes(q));
}
