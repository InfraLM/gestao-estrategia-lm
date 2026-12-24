// Quem pode pedir à IA a análise de um envio: quem enviou ou quem revisa o módulo dele.
// As funções de análise usam a chave de serviço, que ignora as regras do banco. Sem esta conferência, qualquer
// conta liberada que soubesse o código de um envio lia o resultado dele ou mandava analisar de novo.

export type EnvioIa = {
  tabela: string;
  /** Coluna com o id de quem enviou. */
  dono: string;
  /** Módulo da tabela inteira; quando muda por linha, use colunaModulo. */
  modulo?: string;
  colunaModulo?: string;
};

export const ENVIO_BACKLOG: EnvioIa = { tabela: "backlog_submissoes", dono: "submitted_by", modulo: "estrategia" };
export const ENVIO_SCORECARD: EnvioIa = { tabela: "bc_scorecard_submissoes", dono: "created_by", modulo: "pmo" };
export const ENVIO_BASE: EnvioIa = { tabela: "base_submissoes", dono: "submitted_by", colunaModulo: "modulo" };

export const MENSAGEM_ENVIO_ALHEIO = "Só quem enviou ou quem revisa este módulo pode pedir a análise.";

type ClienteDaPessoa = {
  from(tabela: string): any;
  rpc(nome: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
};

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * `cliente` precisa ser o da própria pessoa (com o token dela): quem não tem o módulo nem enxerga a linha.
 * Quem revisa vem de can_review_modulo, a mesma regra que o banco usa. Na dúvida ou com erro, nega.
 */
export async function podeAnalisarEnvio(cliente: ClienteDaPessoa, uid: string, id: unknown, envio: EnvioIa): Promise<boolean> {
  if (typeof id !== "string" || !UUID.test(id)) return false;
  const colunas = [envio.dono, envio.colunaModulo].filter(Boolean).join(",");
  const { data, error } = await cliente.from(envio.tabela).select(colunas).eq("id", id).maybeSingle();
  if (error || !data) return false;
  if (data[envio.dono] === uid) return true;
  const modulo = envio.colunaModulo ? data[envio.colunaModulo] : envio.modulo;
  const revisa = await cliente.rpc("can_review_modulo", { _user_id: uid, _modulo: modulo });
  return !revisa.error && revisa.data === true;
}
