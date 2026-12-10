/**
 * Tema da interface (claro ou escuro), escolhido por cada pessoa.
 *
 * O padrão é o claro para todos. Quem troca para o escuro tem a escolha salva
 * na própria conta (coluna `profiles.tema`, função `definir_meu_tema`) e ela
 * vale em qualquer aparelho. O navegador guarda uma cópia (chave
 * `CHAVE_TEMA_LOCAL`) só para a tela não piscar ao abrir.
 */
export type Tema = "claro" | "escuro";

export const TEMA_PADRAO: Tema = "claro";

/** Chave do localStorage usada pelo next-themes. */
export const CHAVE_TEMA_LOCAL = "ge-tema";

export function temaValido(valor: unknown): valor is Tema {
  return valor === "claro" || valor === "escuro";
}

/** Valor vindo do banco: qualquer coisa fora de claro/escuro vira o padrão. */
export function temaDoBanco(valor: unknown): Tema {
  return temaValido(valor) ? valor : TEMA_PADRAO;
}

/** O next-themes trabalha com "light" e "dark" (classe `dark` no <html>). */
export function paraNextThemes(tema: Tema): "light" | "dark" {
  return tema === "escuro" ? "dark" : "light";
}

export function deNextThemes(valor: string | undefined | null): Tema {
  return valor === "dark" ? "escuro" : "claro";
}

export function proximoTema(tema: Tema): Tema {
  return tema === "escuro" ? "claro" : "escuro";
}
