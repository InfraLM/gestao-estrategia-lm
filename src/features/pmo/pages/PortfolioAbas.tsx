import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import AbasPagina, { type Aba } from "@/components/AbasPagina";
import { Button } from "@/components/ui/button";
import Portfolio from "@/features/pmo/pages/Portfolio";
import { CadastroIniciativas } from "@/features/metas/pages/Hubs";
import OrcamentoPorProjeto from "../components/OrcamentoPorProjeto";
import OrcadoRealizado from "@/features/estrategia/components/OrcadoRealizado";
import { useGovOuCeo } from "@/hooks/useGovOuCeo";

/**
 * Portfólio Estratégico com abas (?aba=). Decisão d35 da Naira (14/12): o cadastro de iniciativas e
 * melhorias e o orçado x realizado ficam no portfólio do PMO, não mais no Impacto Estratégico.
 * Só a aba aberta é montada, então a lista de projetos não carrega quando se abre outra aba.
 */
export default function PortfolioAbas() {
  const govOuCeo = useGovOuCeo();
  const abas: Aba[] = [
    { id: "projetos", label: "Projetos", conteudo: <Portfolio /> },
    { id: "iniciativas", label: "Iniciativas e melhorias", conteudo: <CadastroIniciativas /> },
  ];
  // Mesma regra de antes no Impacto: orçado x realizado só para a Governança e o CEO.
  if (govOuCeo.data === true) abas.push({ id: "orcado-realizado", label: "Orçado x realizado", conteudo: <OrcamentoPortfolio /> });
  return (
    <>
      {govOuCeo.isError && govOuCeo.data === undefined && (
        <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-warning/40 bg-warning/5 p-3 text-sm">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <span>Não foi possível conferir seu acesso à aba Orçado x realizado. Pode ser uma falha passageira de conexão.</span>
          <Button size="sm" variant="outline" onClick={() => { void govOuCeo.refetch(); }}>Tentar de novo</Button>
        </div>
      )}
      <AbasPagina abas={abas} />
    </>
  );
}

function OrcamentoPortfolio() {
  const [projetos, setProjetos] = useState(true);
  return <div className="space-y-4">
    <div role="group" aria-label="Detalhar orçamento" className="flex flex-wrap gap-2">
      <Button aria-pressed={projetos} variant={projetos ? "default" : "outline"} onClick={() => setProjetos(true)}>Por projeto</Button>
      <Button aria-pressed={!projetos} variant={!projetos ? "default" : "outline"} onClick={() => setProjetos(false)}>Empresa e centros de custo</Button>
    </div>
    {projetos ? <OrcamentoPorProjeto /> : <OrcadoRealizado />}
  </div>;
}
