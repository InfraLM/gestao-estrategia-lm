import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * Governança ou CEO? (RPC proj_gov_ou_ceo). Usado para mostrar as abas de orçamento e sugestões.
 * Se a consulta falhar (banco lento), o react-query tenta de novo sozinho; quem usa mostra o aviso
 * com "Tentar de novo" quando `isError` e ainda não há resposta (visto em 14/12).
 */
export function useGovOuCeo() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["proj-gov-ou-ceo", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("proj_gov_ou_ceo", { _uid: user!.id });
      if (error) throw error;
      return data === true;
    },
  });
}
