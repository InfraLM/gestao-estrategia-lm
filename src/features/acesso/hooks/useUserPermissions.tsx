import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useModuleAccess } from "@/hooks/useModuleAccess";

export type AppRole = "super_admin" | "admin" | "pmo" | "viewer";
export type ModuloAdmin = "pmo" | "bpmo" | "estrategia" | "repositorios";

export interface UserPermissions {
  loading: boolean;
  roles: AppRole[];
  isSuperAdmin: boolean;
  isAdmin: boolean;
  modulos: ModuloAdmin[];
  departamento: { id: string; nome: string } | null;
  projetosLiberados: { projeto_id: string; papel: string; nome?: string }[];
  canEditModulo: (m: ModuloAdmin) => boolean;
  canEditProjeto: (id: string) => boolean;
}

export function useUserPermissions(): UserPermissions {
  const { user } = useAuth();
  const access = useModuleAccess();
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [modulos, setModulos] = useState<ModuloAdmin[]>([]);
  const [departamento, setDepartamento] = useState<{ id: string; nome: string } | null>(null);
  const [projetos, setProjetos] = useState<{ projeto_id: string; papel: string; nome?: string }[]>([]);

  useEffect(() => {
    if (!user) {
      setLoading(false); setRoles([]); setModulos([]); setDepartamento(null); setProjetos([]);
      return;
    }
    setLoading(true);
    (async () => {
      const [rRoles, rMod, rProf, rProj] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        (supabase as any).from("admin_modulos").select("modulo").eq("user_id", user.id),
        (supabase as any).from("profiles").select("departamento_id, departamentos:departamento_id(id, nome)").eq("user_id", user.id).maybeSingle(),
        (supabase as any).from("projeto_membros").select("projeto_id, papel").eq("user_id", user.id),
      ]);
      // projeto_membros não tem ligação (FK) com projetos no banco: o nome vem numa segunda consulta.
      const membros = (rProj.data as any[]) ?? [];
      const rNomes = membros.length
        ? await (supabase as any).from("projetos").select("id, nome").in("id", membros.map((p) => p.projeto_id))
        : { data: [] };
      const nomes = new Map<string, string>(((rNomes.data as any[]) ?? []).map((p) => [p.id, p.nome]));
      setRoles(((rRoles.data as any[]) ?? []).map((r) => r.role));
      setModulos(((rMod.data as any[]) ?? []).map((m) => m.modulo));
      const dep = (rProf.data as any)?.departamentos;
      setDepartamento(dep ? { id: dep.id, nome: dep.nome } : null);
      setProjetos(membros.map((p) => ({ projeto_id: p.projeto_id, papel: p.papel, nome: nomes.get(p.projeto_id) })));
      setLoading(false);
    })();
  }, [user]);

  const isSuperAdmin = roles.includes("super_admin");
  const isAdmin = isSuperAdmin || roles.includes("admin");
  return {
    loading: loading || access.loading, roles, isSuperAdmin, isAdmin, modulos, departamento, projetosLiberados: projetos,
    canEditModulo: (m) => access.canWrite(m) && (isSuperAdmin || modulos.includes(m) || access.explicitEditor(m)),
    canEditProjeto: (id) => access.canWrite("pmo") && (isSuperAdmin || roles.includes("admin") || roles.includes("pmo") || access.explicitEditor("pmo") || projetos.some((p) => p.projeto_id === id)),
  };
}
