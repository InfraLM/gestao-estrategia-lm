// Atas validadas do app de Reuniões (TI) lidas pela função reunioes-ler (cr17). A tela nunca grava nada nessa fonte.
import type { GovAcao } from "@/lib/governancaPendencias";

/**
 * Chave da Naira (decisão d21). Espelha LIBERADO_DIRETORES em supabase/functions/reunioes-ler/regras.ts:
 * ligar as duas juntas. Desligada: só super_admin que seja Governança ou CEO vê as atas novas.
 */
export const ATAS_NOVAS_LIBERADAS_DIRETORES = false;

export type AcaoReuniao = GovAcao & { fonte: "reunioes"; ritual_nome: string | null; responsavel_email: string | null };
export type AcaoPendencia = GovAcao & { fonte?: "reunioes"; ritual_nome?: string | null };

export type RitualAtas = {
  codigo: string; nome: string;
  ultima_ata: { id: string; titulo: string; inicio: string; validada_por: string | null; validada_em: string | null; presentes: number; participantes: number } | null;
  aguardando_validacao: number;
  deliberacoes: { id: string; titulo: string; racional: string | null; responsavel: string | null }[];
  acoes: AcaoReuniao[];
  vencidas: number; escalar: number;
};
export type VisaoRituais = { rituais: RitualAtas[]; sem_dono: AcaoReuniao[] };

/** Quem vê as atas novas na tela (o servidor confere de novo). */
export function podeVerAtasNovas(p: { superAdmin: boolean; govOuCeo: boolean; diretorDaCadeira?: boolean; admin?: boolean }, liberado = ATAS_NOVAS_LIBERADAS_DIRETORES) {
  return (p.superAdmin && p.govOuCeo) || (liberado && (!!p.diretorDaCadeira || !!p.admin));
}

/** Junta as ações do app de Governança com as do app de Reuniões, sem repetir id. */
export function juntarFontes(antigas: GovAcao[], novas: AcaoReuniao[]): AcaoPendencia[] {
  const vistos = new Set(antigas.map((a) => a.id));
  return [...antigas, ...novas.filter((n) => !vistos.has(n.id))];
}

/** Rótulo da origem no quadro de pendências. */
export const seloOrigem = (a: AcaoPendencia) =>
  a.fonte === "reunioes" ? `App de Reuniões · ${a.ritual_nome?.trim() || a.comite_codigo || "ritual não informado"}` : `Comitê ${a.comite_codigo ?? "—"}`;
