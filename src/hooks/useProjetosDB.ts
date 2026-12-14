import { useCallback, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { projetos as mockProjetos, type Projeto } from "@/data/mockData";
import { useAuth } from "@/hooks/useAuth";
import { useRefetchOnFocus } from "./useRefetchOnFocus";
import { useBaseOrganizacional } from './useBaseOrganizacional';
import { nomeVinculado } from '@/lib/baseOrganizacional';

type Referencias = Record<string, { uuid: string; diretor: string | null; gerente: string | null }>;
type BaseProjetos = { projetos: Projeto[]; refs: Referencias };
const SEM_REFERENCIAS: Referencias = {};
export const chaveProjetos = (userId: string | null) => ["projetos-db", userId] as const;

/** Busca os projetos e os vínculos. Devolve null quando o banco responde sem nenhum projeto. */
async function buscarProjetos(): Promise<BaseProjetos | null> {
  const { data: rows, error } = await supabase
    .from("projetos")
    .select("id,codigo,nome,wave,classificacao,categoria,objetivos,krs,diretor,gerente,diretor_pessoa_id,gerente_pessoa_id,budget,realizado,status_bc,status,saude,avanco_pct,inicio,termino,ice,descricao,avancos,causa_raiz,plano_acao");
  if (error) throw error;
  if (!rows || rows.length === 0) return null;
  const [links, objs, inds, okrs] = await Promise.all([
    supabase.from("portfolio_vinculos").select("fonte_id,tipo,ref_id,status").eq("fonte_tipo", "projeto").neq("status", "removido"),
    supabase.from("mt_objetivos").select("id,codigo"),
    supabase.from("mt_indicadores").select("id,codigo,origem,objetivo_id,okr_id").eq("status", "ativo"),
    supabase.from("mt_okrs").select("id,semestre"),
  ]);
  const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit"}).formatToParts(new Date());
  const semestre = `${parts.find(p=>p.type==="year")?.value}/${Number(parts.find(p=>p.type==="month")?.value)<=6?1:2}`;
  const vigentes = new Set((okrs.data??[]).filter(o=>o.semestre===semestre).map(o=>o.id));
  const ativos = (inds.data??[]).filter(i=>i.origem!=="okr"||vigentes.has(i.okr_id??""));
  const objCodigo = (oid: string) => objs.data?.find(o => o.id === oid)?.codigo;
  const refs = (pid: string) => (links.data ?? []).filter(v => v.fonte_id === pid);
  const mapped: Projeto[] = rows.map((r: any) => ({
    id: r.codigo,
    nome: r.nome,
    wave: r.wave,
    classificacao: r.classificacao,
    categoria: r.categoria || undefined,
    objetivos: [...new Set(refs(r.id).flatMap(v => {
      const codigo = v.tipo === "objetivo" ? objCodigo(v.ref_id) : objCodigo(ativos.find(i => i.id === v.ref_id)?.objetivo_id ?? "");
      return codigo ? [codigo] : [];
    }))],
    krs: refs(r.id).flatMap(v => { const i = ativos.find(i => i.id === v.ref_id && i.origem === "okr"); return i ? [i.codigo] : []; }),
    diretor: r.diretor || "Não atribuído",
    gerente: r.gerente || undefined,
    budget: Number(r.budget) || 0,
    realizado: Number(r.realizado) || 0,
    statusBC: r.status_bc,
    status: r.status,
    saude: r.saude,
    inicio: r.inicio || "",
    termino: r.termino || "",
    ice: Number(r.ice) || 0,
    avancoPct: r.avanco_pct == null ? null : Number(r.avanco_pct),
    descricao: r.descricao || "",
    avancos: r.avancos || undefined,
    causaRaiz: r.causa_raiz || undefined,
    planoAcao: r.plano_acao || undefined,
  }));
  return { projetos: mapped, refs: Object.fromEntries(rows.map(r => [r.codigo, { uuid: r.id, diretor: r.diretor_pessoa_id, gerente: r.gerente_pessoa_id }])) };
}

/**
 * Carrega projetos do banco no formato Projeto (compatível com o mockData),
 * com fallback para o mock quando o banco não responde ou está vazio.
 * O que já veio é compartilhado entre as telas: a próxima tela abre na hora e se atualiza em segundo plano
 * (sempre busca de novo ao abrir, porque há telas que gravam projetos sem chamar refetch).
 * Refaz o fetch automaticamente quando a aba volta ao foco.
 */
export function useProjetosDB() {
  const org = useBaseOrganizacional();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const uid = user?.id ?? null;
  // A chave leva o usuário: cada conta vê só o que as regras do banco liberam para ela.
  const base = useQuery({
    queryKey: chaveProjetos(uid),
    // Resposta vazia depois de já ter projetos mantém os que vieram.
    queryFn: async () => (await buscarProjetos()) ?? queryClient.getQueryData<BaseProjetos | null>(chaveProjetos(uid)) ?? null,
    staleTime: 0, refetchOnMount: true, refetchOnWindowFocus: false, retry: false,
  });
  const data = base.data?.projetos ?? mockProjetos;
  const refs = base.data?.refs ?? SEM_REFERENCIAS;
  const fetchProjetos = useCallback(async () => { await queryClient.refetchQueries({ queryKey: chaveProjetos(uid), exact: true }); }, [queryClient, uid]);
  // Na volta do foco, várias telas abertas aproveitam a mesma busca.
  const atualizarNoFoco = useCallback(() => { void queryClient.refetchQueries({ queryKey: chaveProjetos(uid), exact: true }, { cancelRefetch: false }); }, [queryClient, uid]);

  useEffect(() => {
    window.addEventListener("portfolio-vinculos", fetchProjetos);
    return () => window.removeEventListener("portfolio-vinculos", fetchProjetos);
  }, [fetchProjetos]);

  useRefetchOnFocus(atualizarNoFoco);

  const projetados = useMemo(() => data.map(p => ({ ...p, diretor: nomeVinculado(refs[p.id]?.diretor, p.diretor, org.diretorio.pessoas), gerente: nomeVinculado(refs[p.id]?.gerente, p.gerente, org.diretorio.pessoas) || undefined })), [data, refs, org.diretorio.pessoas]);
  return { data: projetados, loading: base.isPending, usingDB: !!base.data, referencias: refs, refetch: fetchProjetos };
}
