import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMetasBase } from "@/hooks/useMetasBase";
import { carregarSituacoesKpi } from "@/hooks/useAvaliacoesBsc";
import { mapaArvore } from "@/lib/avaliacaoBsc";
import { useRegrasFarol } from "@/features/metas/hooks/useRegrasFarol";
import { linhasReuniao, type CheckoutEnviado, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";
import rev02 from "@/data/bscRev02.json";

const db = supabase as any;

/** Lê os insumos da Matriz e os checkouts enviados. Se qualquer leitura falhar, devolve erro (nada de conta pela metade). */
export function useReuniaoMensal(mes: string): { linhas: LinhaReuniao[]; carregando: boolean; erro: boolean } {
  const b = useMetasBase();
  const { regras, carregando: carregandoRegras } = useRegrasFarol();
  const q = useQuery({
    queryKey: ["reuniao-mensal", b.user?.id ?? null, mes],
    staleTime: 0,
    queryFn: async () => {
      const [l, m, s, a, e]: any[] = await Promise.all([
        db.from("mt_lancamentos").select("indicador_id,competencia,valor,revisao,sem_medicao,declaracao,justificativa,status_entrega,avanco_pct,updated_at,analise_snapshot"),
        db.from("mt_metas_mensais").select("indicador_id,competencia,meta_mes"),
        carregarSituacoesKpi(),
        db.from("conteudo_editavel").select("valor,updated_at").eq("chave", "bsc.rev02").maybeSingle(),
        db.from("mt_checkins").select("cadeira_id,semana,status,enviado_em,conteudo").eq("tipo", "checkout").eq("status", "enviado").gte("semana", `${mes}-01`),
      ]);
      const falha = l.error ?? m.error ?? s.erro ?? a.error ?? e.error;
      if (falha) throw falha;
      return {
        lancs: l.data ?? [], metas: m.data ?? [], situacoes: (s.data ?? []) as any[], enviados: (e.data ?? []) as CheckoutEnviado[],
        arvore: { m: mapaArvore((a.data?.valor ?? rev02) as any[]), d: a.data?.updated_at ?? null },
      };
    },
  });
  const linhas = useMemo(() => q.data ? linhasReuniao({ mes, indicadores: b.indicadores, cadeiras: b.cadeiras, objetivos: b.objetivos, regras, ...q.data }) : [],
    // b.cadeiras nasce nova a cada render; a comparação pelo conteúdo evita recalcular à toa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q.data, mes, b.indicadores, JSON.stringify(b.cadeiras.map((c) => [c.id, c.nome, c.diretor_nome])), b.objetivos, regras]);
  const carregando = b.loading || carregandoRegras || q.isPending;
  // A base de metas devolve listas vazias quando falha: sem nenhum indicador ou cadeira, é falha de leitura.
  const erro = q.isLoadingError || (!b.loading && (!b.indicadores.length || !b.cadeiras.length));
  return { linhas, carregando: carregando && !erro, erro };
}
