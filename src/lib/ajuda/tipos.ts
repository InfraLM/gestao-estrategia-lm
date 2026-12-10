/**
 * Textos de ajuda do app (ícone "?" ao lado de gráficos, cartões e indicadores,
 * bloco "Sobre esta página" e Glossário).
 *
 * A primeira versão de cada texto fica no código (pastas `textos/`). A Governança
 * pode reescrever qualquer texto pelo próprio app: a versão editada fica em
 * `conteudo_editavel` com a chave `ajuda.<id>` e passa a valer no lugar da do código.
 * Regra de escrita: só descrever o que o código faz de verdade (nada de regra inventada).
 */

/** Explicação curta de um gráfico, cartão, indicador ou coluna. */
export type TextoAjuda = {
  /** Nome do item, como aparece na tela. */
  titulo: string;
  /** O que é (uma ou duas frases). */
  oQueE: string;
  /** Como ler: o que significa subir, cair, cada cor, cada faixa. */
  comoLer?: string;
  /** De onde vem o número: tabela, formulário, cálculo, quem preenche e quando atualiza. */
  deOndeVem?: string;
  /** Ids de termos do Glossário ligados a este item (viram links "ver no glossário"). */
  termos?: string[];
};

/** Bloco "Sobre esta página", no topo de cada tela (ou de cada aba `?aba=`). */
export type PaginaAjuda = {
  /** Para que serve a página, numa frase. */
  resumo: string;
  /** Passos curtos de uso ("como usar esta página"). */
  comoUsar?: string[];
  /** Quem vê ou quem preenche (quando ajuda a entender a tela). */
  quemVe?: string;
  /** Ids de termos do Glossário usados na página. */
  termos?: string[];
};

/** Um termo do Glossário (linguagem da LM). */
export type TermoGlossario = {
  /** Id estável, usado na âncora `/glossario#<id>` e nos campos `termos`. */
  id: string;
  termo: string;
  definicao: string;
  /** Outros nomes ou siglas pelos quais o termo aparece. */
  sinonimos?: string[];
  /** Telas onde o termo aparece (texto livre, ex.: "Rotina Semanal · Check-in e Checkout"). */
  ondeAparece?: string[];
};
