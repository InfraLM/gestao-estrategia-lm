import { Navigate, useLocation } from "react-router-dom";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { moduleForPath, QW_ROTA, rotaPermitidaLiderRestrito } from "@/lib/moduleAccess";
import { Button } from "@/components/ui/button";
import { useBaseOrganizacional } from '@/hooks/useBaseOrganizacional';

export default function ModuleAccessGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const access = useModuleAccess();
  const { pathname, search } = useLocation();
  const org = useBaseOrganizacional();
  if (loading || access.loading || (["/incentivos", "/cesta-metas/insights"].includes(pathname) && access.phase1OwnershipLoading)) return <div className="grid place-items-center p-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (!user) return <Navigate to={(["/pmo/atualizar-status", "/metas/semanal", "/quick-wins/formulario"].includes(pathname) || pathname.startsWith("/pre-offsite")) ? `/auth?retorno=${encodeURIComponent(pathname + search)}` : "/auth"} replace />;
  if (access.acessoPendente) return <AcessoPendente />;
  if (access.liderRestrito && !rotaPermitidaLiderRestrito(pathname)) return <Navigate to={QW_ROTA} replace />;
  const module = moduleForPath(pathname);
  if (!access.error && pathname === '/estrutura-organizacional' && new URLSearchParams(search).get('aba') === 'base' && org.data) return <>{children}</>;
  if (access.error) return <div className="py-16 text-center space-y-3" role="alert"><ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" /><h2 className="text-lg font-semibold">Não foi possível conferir seu acesso</h2><p className="text-muted-foreground">Pode ser uma falha passageira de conexão.</p><Button variant="outline" onClick={() => access.tentarDeNovo()}>Tentar de novo</Button></div>;
  if (module && !access.canAccessPath(module, pathname)) return <div className="py-16 text-center space-y-3"><ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" /><h2 className="text-lg font-semibold">Acesso não autorizado</h2><p className="text-muted-foreground">Solicite a liberação desta área ao Admin Principal.</p></div>;
  return <>{children}</>;
}
function AcessoPendente() {
  const { signOut } = useAuth();
  return <div className="py-16 text-center space-y-3" role="status"><ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" /><h2 className="text-lg font-semibold">Acesso pendente</h2><p className="text-muted-foreground">Sua conta ainda não foi liberada. Peça liberação à Governança.</p><Button variant="outline" onClick={() => signOut()}>Sair</Button></div>;
}
