import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { objetivosDoBanco, type ObjetivoBsc } from "@/features/processos/lib/objetivosBsc";

const db = supabase as any;

/**
 * Objetivos do BSC vigente (cadastro do app) com os KPIs de cada um.
 * Se o banco não responder, devolve `reserva` (a lista fixa que a tela já tinha) e `doBanco: false`.
 */
export function useObjetivosBsc(
  chave: Parameters<typeof objetivosDoBanco>[2],
  reserva: ObjetivoBsc[],
): { objetivos: ObjetivoBsc[]; doBanco: boolean; carregando: boolean } {
  const q = useQuery({
    queryKey: ["processos", "objetivos-bsc", chave.name],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const [o, i] = await Promise.all([
        db.from("mt_objetivos").select("id,codigo,descricao,perspectiva,codigo_anterior").order("codigo"),
        db.from("mt_indicadores").select("nome,objetivo_id,origem,status,parent_id,nivel").eq("origem", "bsc").eq("status", "ativo"),
      ]);
      if (o.error) throw o.error;
      return objetivosDoBanco(o.data ?? [], i.error ? [] : i.data ?? [], chave);
    },
  });
  const doBanco = !!q.data && q.data.length > 0;
  return { objetivos: doBanco ? q.data! : reserva, doBanco, carregando: q.isLoading };
}
