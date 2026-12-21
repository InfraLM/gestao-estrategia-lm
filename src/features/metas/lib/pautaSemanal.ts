import type { Tables } from "@/integrations/supabase/types";

type Check = Pick<Tables<"mt_checkins">, "cadeira_id" | "semana" | "tipo" | "status" | "conteudo">;

export function apoiosDoCiclo(checks: Check[], ciclo: string, cadeiras: { id: string; nome: string }[]) {
  const nomes = new Map(cadeiras.map(c => [c.id, c.nome]));
  return checks.flatMap(c => {
    const nome = nomes.get(c.cadeira_id);
    if (!nome || c.tipo !== "checkin" || c.status !== "enviado" || c.semana !== ciclo) return [];
    const dados = c.conteudo;
    if (!dados || typeof dados !== "object" || Array.isArray(dados)) return [];
    const texto = typeof dados.apoio === "string" ? dados.apoio.trim() : "";
    return texto ? [{ id: c.cadeira_id, nome, texto }] : [];
  }).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}
