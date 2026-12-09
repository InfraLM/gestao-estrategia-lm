import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import type { PedidoDecisao } from "../lib/pedidos";

// Pedidos de decisão visíveis para quem está logado (a RLS entrega os dele e, para a Governança, todos).
// Carrega na montagem e a cada troca de tela. Em DEV, `?pedidos-teste=1` simula um pedido na tela atual
// (a prévia local tem gravação bloqueada), sem tocar no banco.
export type ResultadoResposta = { ok: boolean; erro?: string };

export interface UsePedidosDecisao {
  pedidos: PedidoDecisao[];
  ehGov: boolean;
  uid: string | null;
  recarregar(): Promise<void>;
  responder(id: string, opcao: string | null, texto: string | null): Promise<ResultadoResposta>;
}

function pedidoDeTeste(uid: string, pathname: string, search: string): PedidoDecisao {
  const aba = new URLSearchParams(search).get("aba");
  const agora = new Date().toISOString();
  return {
    id: "00000000-0000-4000-8000-000000000001", tela: pathname + (aba ? `?aba=${aba}` : ""), tela_nome: "Tela de teste",
    ancora: "conteudo-principal", tipo: "decisao", para_usuario_id: uid,
    pergunta: "Quem vê o Painel de resultados além da Governança?", contexto: "Pedido simulado só na prévia local (DEV).",
    opcoes: [{ id: "so-governanca", rotulo: "Só a Governança" }, { id: "diretores", rotulo: "Governança e diretores" }],
    aceita_texto: true, status: "aberto", versao: 0, resposta_opcao_id: null, resposta_texto: null, respondido_por: null,
    respondido_em: null, canal_resposta: null, respostas_anteriores: [], aplicado_em: null, nota_aplicacao: null,
    decisao_estrategica_id: null, lia_avisada_em: null, lia_erro: null, criado_por: uid, created_at: agora, updated_at: agora,
  };
}

export function usePedidosDecisao(): UsePedidosDecisao {
  const { user } = useAuth();
  const loc = useLocation();
  const uid = user?.id ?? null;
  const [pedidos, setPedidos] = useState<PedidoDecisao[]>([]);
  const [ehGov, setEhGov] = useState(false);
  const teste = import.meta.env.DEV && new URLSearchParams(loc.search).get("pedidos-teste") === "1";

  const recarregar = useCallback(async () => {
    if (!uid) { setPedidos([]); setEhGov(false); return; }
    if (teste) {
      setPedidos((atual) => (atual.length ? atual : [pedidoDeTeste(uid, loc.pathname, loc.search)]));
      // pd_eh_gov só lê (STABLE): a prévia também mostra o sino como a Governança vê.
      const gov = await supabase.rpc("pd_eh_gov", { _uid: uid });
      setEhGov(!gov.error && gov.data === true);
      return;
    }
    const [lista, gov] = await Promise.all([
      supabase.from("pedidos_decisao").select("*").in("status", ["aberto", "respondido"]).order("created_at", { ascending: true }),
      supabase.rpc("pd_eh_gov", { _uid: uid }),
    ]);
    if (!lista.error) setPedidos((lista.data ?? []) as unknown as PedidoDecisao[]);
    setEhGov(!gov.error && gov.data === true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, teste]);

  useEffect(() => { void recarregar(); }, [recarregar, loc.pathname, loc.search]);

  const responder = useCallback(async (id: string, opcao: string | null, texto: string | null): Promise<ResultadoResposta> => {
    if (teste) {
      setPedidos((l) => l.map((p) => (p.id === id ? { ...p, status: "respondido", resposta_opcao_id: opcao, resposta_texto: texto, versao: p.versao + 1 } : p)));
      return { ok: true };
    }
    const { data, error } = await supabase.functions.invoke("pedidos-decisao-responder", { body: { acao: "responder", id, opcao, texto } });
    if (error || !data?.ok) {
      let erro = data?.error as string | undefined;
      const ctx = (error as { context?: Response } | null)?.context;
      if (!erro && ctx && typeof ctx.json === "function") erro = (await ctx.json().catch(() => null))?.error;
      return { ok: false, erro: erro ?? "Não foi possível registrar a resposta. Tente de novo." };
    }
    await recarregar();
    return { ok: true };
  }, [teste, recarregar]);

  return { pedidos, ehGov, uid, recarregar, responder };
}
