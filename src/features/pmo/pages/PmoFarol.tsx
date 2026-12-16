import { Navigate, useLocation } from "react-router-dom";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { FarolPorProjeto } from "@/features/pmo/components/FarolPorProjeto";
import { usaFarolUnico } from "@/features/pmo/lib/farolUnico";

/**
 * Farol de escopo, custo e cronograma de todos os projetos + registro de decisão em desvios.
 * Com o farol único (d36, hoje só super_admin), esta rota abre o Status Report, onde o farol foi consolidado;
 * "?visual=atual" continua mostrando esta página para comparar.
 */
export default function PmoFarol() {
  const access = useModuleAccess();
  const loc = useLocation();
  if (access.loading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (usaFarolUnico(access.roles, loc.search)) return <Navigate to="/status-report#farol" replace />;
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Farol de Status Report</h1>
        <p className="text-sm text-muted-foreground">Último apontamento mensal de cada projeto. Projetos com amarelo ou vermelho pedem registro de decisão da Governança ou do CEO.</p></div>
      <FarolPorProjeto />
    </div>
  );
}
