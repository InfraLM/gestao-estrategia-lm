import { useMetasBase } from "@/hooks/useMetasBase";
import AbasPagina from "@/components/AbasPagina";
import VinculadosPorIndicador from "@/features/metas/components/VinculadosPorIndicador";
import Okrs from "@/features/metas/pages/Okrs";
import CestaMetas from "@/features/metas/pages/CestaMetas";
import MetasCadastros from "@/features/metas/pages/MetasCadastros";
import MetasPainel from "@/features/metas/pages/MetasPainel";
import MetasLancamento from "@/features/metas/pages/MetasLancamento";
import MatrizApontamentos from "@/features/metas/pages/MatrizApontamentos";
import CalendarioApontamento from '@/features/metas/components/CalendarioApontamento';
import FrequenciasPropostas from '@/features/metas/components/FrequenciasPropostas';
import ReuniaoMensal from "@/features/metas/pages/ReuniaoMensal";
import AtasRituais from "@/features/governanca/components/AtasRituais";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import RegrasFarol from '@/features/metas/components/RegrasFarol';

export function OkrsHub() {
  return <AbasPagina abas={[
    { id: "visao", label: "OKRs do Semestre", conteudo: <Okrs /> },
    { id: "vinculados", label: "Iniciativas e projetos vinculados", conteudo: <VinculadosPorIndicador origem="okr" titulo="Iniciativas e projetos vinculados a cada KR" /> },
    { id: "cadastro", label: "Cadastro", conteudo: <MetasCadastros embutido abas={["okrs", "indicadores"]} origemFixa="okr" /> },
  ]} />;
}

export function CestaHub() {
  return <AbasPagina abas={[
    { id: "visao", label: "Cesta de Metas", conteudo: <CestaMetas /> },
    { id: "vinculados", label: "Iniciativas e projetos vinculados", conteudo: <VinculadosPorIndicador origem="cesta" titulo="Iniciativas e projetos vinculados a cada item da cesta" /> },
    { id: "cadastro", label: "Cadastro", conteudo: <MetasCadastros embutido abas={["indicadores"]} origemFixa="cesta" /> },
  ]} />;
}

export function LancamentosHub() {
  const b = useMetasBase();
  const access = useModuleAccess();
  const ceo = !!b.minhaCadeira && b.cadeiras.find((c) => c.id === b.minhaCadeira)?.nome.trim().toUpperCase() === "CEO";
  return <AbasPagina abas={[
    { id: "matriz", label: "Matriz de apontamentos", conteudo: <MatrizApontamentos /> },
    // Só super_admin (Naira e Arthur) até a validação da Naira; Governança e CEO leem os formulários de todas as cadeiras.
    ...(access.roles.includes("super_admin") && (b.isGovernanca || ceo) ? [{ id: "reuniao", label: "Reunião mensal", conteudo: <ReuniaoMensal /> }] : []),
    // Atas validadas do app de Reuniões (cr17): mesma regra da Reunião mensal; o servidor (reunioes-ler) confere de novo.
    ...(access.roles.includes("super_admin") && (b.isGovernanca || ceo) ? [{ id: "atas", label: "Atas e rituais", conteudo: <AtasRituais /> }] : []),
    { id: "lancar", label: "Lançar mês", conteudo: <MetasLancamento /> },
    { id: "calendario", label: "Calendário de apontamento", conteudo: <><CalendarioApontamento indicadores={b.indicadores.filter(i=>i.status==='ativo'&&!i.parent_id&&(i.origem!=='bsc'||['Estratégico','Tático'].includes((i as {nivel?:string}).nivel??'Tático')))} cadeiras={b.cadeiras.filter(c=>c.ativo)} podeEditar={b.isGovernanca||ceo} reload={b.reload}/><FrequenciasPropostas indicadores={b.indicadores} cadeiras={b.cadeiras.filter(c=>c.ativo)} pode={b.isGovernanca||ceo} reload={b.reload}/></> },
    ...(b.isGovernanca ? [{ id: "farol", label: "Regras do farol", conteudo: <RegrasFarol /> }] : []),
    ...(b.isGovernanca || ceo ? [{ id: "painel", label: "Painel e configuração", conteudo: <MetasPainel /> }] : []),
  ]} />;
}

export function CadastroBsc() {
  return <MetasCadastros embutido abas={["indicadores", "objetivos"]} origemFixa="bsc" />;
}
export function CadastroCadeiras() {
  return <MetasCadastros embutido abas={["cadeiras", "usuarios"]} />;
}
export function CadastroIniciativas() {
  return <MetasCadastros embutido abas={["iniciativas"]} />;
}
