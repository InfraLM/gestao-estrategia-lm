/**
 * As 8 etapas de status de um processo, na ordem do ciclo (as mesmas da Matriz de processos).
 * Antes a galeria da Cadeia de valor oferecia só 4 etapas, uma delas com nome diferente
 * ("MAPEAMENTO" em vez de "MAPEAMENTO AS-IS/TO-BE"), e não mostrava as outras.
 */
export const STATUS_PROCESSO = [
  "BACKLOG",
  "A INICIAR",
  "MAPEAMENTO AS-IS/TO-BE",
  "MELHORIAS/ ANÁLISE",
  "VALIDAÇÃO INTERNA",
  "APROVAÇÃO DIRETORIA",
  "REVISÃO CONCLUÍDA VIGENTE",
  "PARALISADO",
] as const;
