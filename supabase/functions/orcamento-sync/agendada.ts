// Chamada agendada (pg_cron, todo dia às 09:00 UTC = 6h de São Paulo): vale só com o cabeçalho x-cron-token
// igual ao segredo ORC_SYNC_CRON_TOKEN. Segredo ausente ou vazio nunca autoriza. Comparação em tempo constante.
export const AGENDA_DIARIA = "0 9 * * *";
export function cronAutorizado(recebido: string | null, esperado: string | undefined): boolean {
  if (!recebido || !esperado || recebido.length !== esperado.length) return false;
  let diferenca = 0;
  for (let i = 0; i < esperado.length; i++) diferenca |= recebido.charCodeAt(i) ^ esperado.charCodeAt(i);
  return diferenca === 0;
}
