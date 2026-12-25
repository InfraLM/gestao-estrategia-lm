import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { cadeirasPorProjeto, opcoesCadeira, type CadeirasProjeto } from "@/features/pmo/lib/cadeiraPortfolio";

type DadosCadeiras = { porCodigo: Record<string, CadeirasProjeto>; opcoes: string[]; isGovernanca: boolean; aConfirmar: number };
const VAZIO: DadosCadeiras = { porCodigo: {}, opcoes: [], isGovernanca: false, aConfirmar: 0 };

/**
 * Cadeira principal e de apoio de cada projeto, para o filtro "Cadeira" do Portfólio.
 * Busca só 3 tabelas pequenas (não carrega a base inteira de metas, que deixava o Portfólio lento).
 * Para a Governança, conta também as sugestões de cadeira que esperam confirmação.
 */
export function useCadeirasPortfolio() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const q = useQuery({
    queryKey: ["portfolio-cadeiras", uid],
    enabled: !!uid,
    staleTime: 60_000,
    queryFn: async (): Promise<DadosCadeiras> => {
      const db = supabase as any;
      const [p, a, c, g] = await Promise.all([
        db.from("projetos").select("id,codigo,cadeira_id"),
        db.from("projeto_cadeiras_apoio").select("projeto_id,cadeira_id"),
        db.from("mt_cadeiras").select("id,nome"),
        db.rpc("mt_is_governanca", { _uid: uid }),
      ]);
      const porCodigo = cadeirasPorProjeto(p.data ?? [], a.data ?? [], c.data ?? []);
      const isGovernanca = !!g.data;
      let aConfirmar = 0;
      if (isGovernanca) {
        const s = await db.from("projeto_cadeira_sugestoes").select("projeto_id", { count: "exact", head: true }).eq("status", "proposto");
        aConfirmar = s.count ?? 0;
      }
      // Sem permissão para ler as cadeiras (só e-mail da LM ou módulos de metas, rotina, cesta e OKRs leem), o filtro some.
      const opcoes = (c.data ?? []).length ? opcoesCadeira(porCodigo) : [];
      return { porCodigo, opcoes, isGovernanca, aConfirmar };
    },
  });
  return q.data ?? VAZIO;
}
