import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { canAccessModule, canAccessQuickWins, canAccessSocios, ModuleGrant, SocioParticipante } from "@/lib/moduleAccess";
import { useQwPerfil } from "./useQuickWins";
import { canAccessPhase1Path } from "@/lib/phase1Access";

export function useModuleAccess() {
  const { user, loading: authLoading } = useAuth();
  const query = useQuery({
    queryKey: ["module-access", user?.id],
    enabled: !!user,
    queryFn: async () => {
      await (supabase as any).rpc("socios_vincular");
      const [grants, roles, socio] = await Promise.all([
        supabase.from("usuario_acessos").select("modulo,nivel").eq("user_id", user?.id ?? ""),
        supabase.from("user_roles").select("role").eq("user_id", user?.id ?? ""),
        (supabase as any).from("socios_participantes").select("respondente,pode_ver_consolidado,ativo").eq("user_id", user?.id ?? "").maybeSingle(),
      ]);
      if (grants.error) throw grants.error;
      if (roles.error) throw roles.error;
      return { grants: grants.data as ModuleGrant[], superAdmin: roles.data.some(r => r.role === "super_admin"), roles: roles.data.map(r => r.role), socio: (socio.data ?? null) as SocioParticipante };
    },
    // Permissão muda raramente: vale por 5 min e atualiza quando a pessoa volta à aba.
    // Antes: a cada 30 s para todo usuário, com o UPDATE de socios_vincular junto.
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
  });
  const ownership = useQuery({
    queryKey: ["phase1-ownership", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("fase1_acessos_cadeira");
      if (error) throw error;
      const own = data as { ocupante?: boolean; diretor?: boolean } | null;
      return { ocupante: own?.ocupante === true, diretor: own?.diretor === true };
    }, staleTime: 5 * 60_000, refetchOnWindowFocus: true,
  });
  const offsite = useQuery({queryKey: ['offsite-access', user?.id], enabled: !!user, queryFn: async () => { const {data,error} = await (supabase as any).rpc('offsite_acesso'); if(error) throw error; return data as {admin:boolean;permitido:boolean}; }, refetchOnWindowFocus:true});
  const qw = useQwPerfil();
  const liderRestrito = qw.data?.lider_restrito === true;
  // Contas sem cadastro: fechado por padrão (o servidor aplica a mesma regra via is_lider_restrito).
  const acessoPendente = qw.data?.liberado === false;
  const semAcessoGeral = qw.data?.acesso_geral === false;
  const allowed = (module: string, edit = false) => !!user && !!query.data && (module === "quick_wins" ? canAccessQuickWins(qw.data, query.data.grants, query.data.superAdmin) : liderRestrito || acessoPendente ? false : module === "pre_offsite" ? offsite.data?.permitido === true : module === "socios" ? canAccessSocios(query.data.socio) : semAcessoGeral ? false : canAccessModule(query.data.grants, module, edit, query.data.superAdmin, query.data.roles.includes("admin")));
  return {
    loading: authLoading || (!!user && (query.isPending || offsite.isPending || qw.isPending)),
    // Só conta como erro quando não há permissão nenhuma em mãos. Se uma nova verificação falha
    // por um instante (rede, volta à aba), as permissões já carregadas continuam valendo e a tela
    // não é trocada por "Acesso não autorizado" (achado ad04: a tela caía e perdia o que foi digitado).
    liderRestrito, acessoPendente, semAcessoGeral, qwPerfil: qw.data ?? null, error: query.isError && !query.data,
    tentarDeNovo: () => { void query.refetch(); },
    grants: query.data?.grants ?? [], roles: query.data?.roles ?? [],
    isSuperAdmin: query.data?.superAdmin ?? false,
    socio: query.data?.socio ?? null,
    canAccessPath: (module: string, path: string) => {
      if (liderRestrito && module !== "quick_wins") return false;
      if (acessoPendente) return false;
      if (semAcessoGeral && !["quick_wins", "socios", "pre_offsite"].includes(module)) return false;
      if (module === "pre_offsite") return !!user && !!offsite.data?.permitido && (path === "/pre-offsite" || offsite.data.admin);
      if (module === "socios") return !!user && !!query.data && canAccessSocios(query.data.socio, path);
      if (["decisoes", "estrutura", "incentivos"].includes(module)) return !!user && !!query.data && canAccessPhase1Path(path, query.data.grants, query.data.superAdmin, query.data.roles.includes("admin"), ownership.data ?? { ocupante: false, diretor: false });
      return allowed(module);
    },
    phase1OwnershipLoading: !!user && ownership.isPending,
    canRead: (module: string) => allowed(module),
    canWrite: (module: string) => allowed(module, true),
    explicitEditor: (module: string) => allowed(module, true) && (query.data?.superAdmin || query.data?.grants.some(g => g.modulo === module && g.nivel === "edicao")) === true,
  };
}