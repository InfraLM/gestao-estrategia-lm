import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingUp, DollarSign, Activity, Shield, Workflow, FolderKanban, Sparkles, AlertTriangle, Target, ArrowUpRight } from "lucide-react";
import { useProjetosDB } from "@/hooks/useProjetosDB";
import { useProcessosDB } from "@/hooks/useProcessosDB";
import { useRiscosInstitucionaisDB } from "@/hooks/useRiscosInstitucionaisDB";
import { objetivosBSC } from "@/data/mockData";
import DesdobramentoObjetivo from "@/features/estrategia/components/DesdobramentoObjetivo";
import { useSearchParams } from "react-router-dom";
import PmoVinculos from "@/features/pmo/pages/PmoVinculos";
import { CadastroIniciativas } from "@/features/metas/pages/Hubs";
import IntegracaoProcessos from "@/features/estrategia/components/IntegracaoProcessos";
import SugestoesVinculo from "@/features/estrategia/components/SugestoesVinculo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import IntegracaoOrcamento from '@/features/estrategia/components/IntegracaoOrcamento';
import OrcadoRealizado from '@/features/estrategia/components/OrcadoRealizado';
import { useImpactoFinanceiro } from '@/hooks/useImpactoFinanceiro';
import { ResumoFinanceiroObjetivo } from '@/components/FinanceiroObjetivo';
import { useKpisObjetivo } from '@/features/estrategia/hooks/useKpisObjetivo';
import { Explicacao } from "@/components/ajuda/Explicacao";
import { execucaoProjetos } from "@/features/estrategia/lib/execucaoObjetivo";

/** Impacto Estratégico: objetivos com drill-down, visão por vínculo e cadastro de iniciativas. */
export default function ImpactoEstrategico() {
  const [sp, setSp] = useSearchParams();
  const { user } = useAuth();
  // Abas de orçamento e sugestões: só Governança/CEO. Antes, se a consulta falhasse (banco lento),
  // as abas sumiam em silêncio (visto em 14/12). Agora tenta de novo sozinha e, se ainda falhar, avisa.
  const govOuCeo = useQuery({
    queryKey: ["proj-gov-ou-ceo", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("proj_gov_ou_ceo", { _uid: user!.id });
      if (error) throw error;
      return data === true;
    },
  });
  const podeSugerir = govOuCeo.data === true;
  const pedida = sp.get("aba") ?? "objetivos";
  const aba = ["vinculos", "cadastro", "processos"].includes(pedida) || (["sugestoes","orcamento","orcado-realizado"].includes(pedida) && podeSugerir) ? pedida : "objetivos";
  return (
    <>
    {govOuCeo.isError && govOuCeo.data === undefined && (
      <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-warning/40 bg-warning/5 p-3 text-sm">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <span>Não foi possível conferir seu acesso às abas de orçamento. Pode ser uma falha passageira de conexão.</span>
        <Button size="sm" variant="outline" onClick={() => { void govOuCeo.refetch(); }}>Tentar de novo</Button>
      </div>
    )}
    <Tabs value={aba} onValueChange={(v) => { const n = new URLSearchParams(sp); if (v === "objetivos") n.delete("aba"); else n.set("aba", v); setSp(n, { replace: true }); }} className="space-y-4">
      <TabsList className="flex h-auto flex-wrap justify-start">
        <TabsTrigger value="objetivos">Objetivos</TabsTrigger>
        <TabsTrigger value="vinculos">Por vínculo</TabsTrigger>
        <TabsTrigger value="cadastro">Cadastro de iniciativas</TabsTrigger>
        <TabsTrigger value="processos">Integração processos</TabsTrigger>
        {podeSugerir && <TabsTrigger value="orcado-realizado">Orçado x realizado</TabsTrigger>}
        {podeSugerir && <TabsTrigger value="orcamento">Integração orçamento</TabsTrigger>}
        {podeSugerir && <TabsTrigger value="sugestoes">Sugestões de vínculo</TabsTrigger>}
      </TabsList>
      <TabsContent value="objetivos"><ImpactoObjetivos /></TabsContent>
      <TabsContent value="vinculos"><PmoVinculos /></TabsContent>
      <TabsContent value="cadastro"><CadastroIniciativas /></TabsContent>
      <TabsContent value="processos"><IntegracaoProcessos /></TabsContent>
      {podeSugerir && <TabsContent value="orcado-realizado"><OrcadoRealizado /></TabsContent>}
      {podeSugerir && <TabsContent value="orcamento"><IntegracaoOrcamento /></TabsContent>}
      {podeSugerir && <TabsContent value="sugestoes"><SugestoesVinculo /></TabsContent>}
    </Tabs>
    </>
  );
}

const PERSPECTIVA_COLOR: Record<string, string> = {
  Financeira: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300",
  Cliente: "bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-300",
  Processos: "bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300",
  Aprendizado: "bg-purple-500/10 text-purple-700 border-purple-500/30 dark:text-purple-300",
};

/** De onde veio o %: quantos projetos têm o avanço informado no PMO e quantos foram estimados pelo status. */
function origemExecucao(e: { medidos: number; estimados: number }) {
  if (!e.medidos && !e.estimados) return "Sem projeto vinculado";
  if (!e.estimados) return `${e.medidos} com % informado no PMO`;
  if (!e.medidos) return `${e.estimados} estimados pelo status`;
  return `${e.medidos} com % informado · ${e.estimados} pelo status`;
}

function brl(n: number) {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function ImpactoObjetivos() {
  const financeiro = useImpactoFinanceiro();
  const kpis = useKpisObjetivo();
  const { data: projetos } = useProjetosDB();
  const { data: processos } = useProcessosDB();
  const { data: riscos } = useRiscosInstitucionaisDB();

  // Agregação por objetivo BSC
  const impactoPorObjetivo = useMemo(() => {
    return objetivosBSC.map((obj) => {
      const projsLigados = projetos.filter(p => p.objetivos?.includes(obj.id));
      const total = projsLigados.length;
      const concluidos = projsLigados.filter(p => p.status === "Concluído").length;
      const emAndamento = projsLigados.filter(p => p.status === "Em Andamento").length;
      const offTrack = projsLigados.filter(p => p.status === "Atrasado" || p.saude === "Off-Track").length;
      const budget = projsLigados.reduce((s, p) => s + (p.budget || 0), 0);
      const realizado = projsLigados.reduce((s, p) => s + (p.realizado || 0), 0);
      const execucao = execucaoProjetos(projsLigados);
      const avancoMedio = execucao.pct;

      const procsLigados = processos.filter(pr => (pr.vinculo?.[obj.id] ?? 0) > 0);
      const pesoProcessos = procsLigados.reduce((s, pr) => s + (pr.vinculo?.[obj.id] ?? 0), 0);
      const maturidadeMedia = procsLigados.length
        ? procsLigados.reduce((s, pr) => s + (pr.maturidade ?? 0), 0) / procsLigados.length
        : 0;

      const melhoriaContinua = projsLigados.filter(p => p.classificacao === "Melhoria Contínua" || p.classificacao === "Melhoria Contínua com EPP").length;
      const institucional = projsLigados.filter(p => p.classificacao === "Institucional").length;
      const novoProduto = projsLigados.filter(p => p.classificacao === "Novo Produto").length;

      // Risco aproximado: se objetivo é Financeiro/Cliente, soma risco financeiro relevante
      const riscoFinanceiro = riscos.reduce((s, r) => s + (r.impactoFinanceiro || 0), 0);

      return {
        ...obj,
        total, concluidos, emAndamento, offTrack,
        budget, realizado,
        avancoMedio, execucao,
        procsLigados, pesoProcessos, maturidadeMedia,
        melhoriaContinua, institucional, novoProduto,
        projsLigados,
        riscoFinanceiro,
      };
    });
  }, [projetos, processos, riscos]);

  const consolidado = useMemo(() => {
    const totalProjs = projetos.length;
    const concluidos = projetos.filter(p => p.status === "Concluído").length;
    const emAndamento = projetos.filter(p => p.status === "Em Andamento").length;
    const offTrack = projetos.filter(p => p.status === "Atrasado" || p.saude === "Off-Track").length;
    const budgetTotal = projetos.reduce((s, p) => s + (p.budget || 0), 0);
    const realizadoTotal = projetos.reduce((s, p) => s + (p.realizado || 0), 0);
    const execucao = execucaoProjetos(projetos);
    const avancoMedio = execucao.pct;
    const maturidadeMedia = processos.length
      ? processos.reduce((s, pr) => s + (pr.maturidade ?? 0), 0) / processos.length
      : 0;
    const riscosCriticos = riscos.filter(r => (r.impacto * r.ocorrencia) >= 12).length;
    const exposicaoFinanceira = riscos.reduce((s, r) => s + (r.impactoFinanceiro || 0), 0);

    return { totalProjs, concluidos, emAndamento, offTrack, budgetTotal, realizadoTotal, avancoMedio, execucao, maturidadeMedia, riscosCriticos, exposicaoFinanceira };
  }, [projetos, processos, riscos]);

  const perspectivas = ["Financeira", "Cliente", "Processos", "Aprendizado"];
  const [aba, setAba] = useState("consolidado");
  const navigate = useNavigate();

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight inline-flex items-center gap-1.5">Impacto Estratégico <Explicacao id="estrategia.impacto.visao-geral" /></h2>
          <p className="text-sm text-muted-foreground">
            Consolidação tangível (avanços, financeiro, maturidade de processos e exposição a riscos) por objetivo do BSC, alimentada em tempo real pelas bases de projetos, processos, melhorias, governança e riscos.
          </p>
        </div>

        <Tabs value={aba} onValueChange={setAba} className="space-y-4">
          <TabsList className="flex flex-wrap h-auto justify-start">
            <TabsTrigger value="consolidado">Consolidado</TabsTrigger>
            {objetivosBSC.map(o => (
              <TabsTrigger key={o.id} value={o.id} className="text-xs">
                {o.id}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* CONSOLIDADO */}
          <TabsContent value="consolidado" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <KpiCard icon={FolderKanban} label="Iniciativas" ajuda="estrategia.impacto.iniciativas" value={consolidado.totalProjs} sub={`${consolidado.emAndamento} ativas · ${consolidado.concluidos} concluídas`} />
              <KpiCard icon={Activity} label="% de execução" ajuda="estrategia.impacto.avanco-medio" value={`${consolidado.avancoMedio}%`} sub={origemExecucao(consolidado.execucao)} progress={consolidado.avancoMedio} />
              <KpiCard icon={Target} label="KPIs de BSC" ajuda="estrategia.impacto.kpis-bsc" value={kpis.itens.length} sub={`${kpis.itens.filter((i:any)=>!i.meta2030).length} sem meta 2030`} />
              <KpiCard icon={Workflow} label="Maturidade processos" ajuda="estrategia.impacto.maturidade" value={consolidado.maturidadeMedia.toFixed(1)} sub={`${processos.length} processos mapeados`} />
              <KpiCard icon={AlertTriangle} label="Riscos críticos" ajuda="estrategia.impacto.riscos-criticos" value={consolidado.riscosCriticos} tone="warning" />
            </div>

            {perspectivas.map(persp => {
              const grupo = impactoPorObjetivo.filter(o => o.perspectiva === persp);
              if (grupo.length === 0) return null;
              return (
                <Card key={persp}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        Perspectiva {persp}
                        <Explicacao id="estrategia.impacto.perspectiva" />
                      </CardTitle>
                      <Badge variant="outline" className={PERSPECTIVA_COLOR[persp]}>
                        {grupo.length} objetivos
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {grupo.map(o => (
                      <div key={o.id} className="border-b pb-3"><ObjetivoRow o={o} onClick={() => { setAba(o.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} /><ResumoFinanceiroObjetivo codigo={o.id} dados={financeiro} /><div className="text-xs mt-2 text-muted-foreground flex items-center gap-1.5"><Explicacao id="estrategia.impacto.avaliacao-kpis" />{(() => { const c=kpis.contar(kpis.porObjetivo(o.id).map((i:any)=>i.aval));return `${c.on} on · ${c.off} off · ${c.pendente} pendentes · ${c.acomp} em acompanhamento`; })()}</div></div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          {/* DEEP DIVE POR OBJETIVO */}
          {impactoPorObjetivo.map(o => (
            <TabsContent key={o.id} value={o.id} className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className="bg-primary text-primary-foreground">{o.id}</Badge>
                        <Badge variant="outline" className={PERSPECTIVA_COLOR[o.perspectiva]}>{o.perspectiva}</Badge>
                      </div>
                      <CardTitle className="text-base">{o.nome}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 max-w-3xl leading-relaxed">{o.descricao}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <KpiCard icon={FolderKanban} label="Iniciativas vinculadas" ajuda="estrategia.impacto.iniciativas-vinculadas" value={o.total} sub={`${o.emAndamento} em curso · ${o.concluidos} concluídas`} />
                  <KpiCard icon={Activity} label="% de execução" ajuda="estrategia.impacto.avanco-medio" value={`${o.avancoMedio}%`} progress={o.avancoMedio} sub={`${origemExecucao(o.execucao)}${o.offTrack ? ` · ${o.offTrack} off-track` : ""}`} tone={o.offTrack ? "warning" : undefined} />
                  <KpiCard icon={Target} label="KPIs estratégicos / táticos" ajuda="estrategia.impacto.kpis-estrategicos-taticos" value={kpis.porObjetivo(o.id).length} sub={`${kpis.porObjetivo(o.id).filter((i:any)=>!i.meta2030).length} sem meta 2030`} />
                  <KpiCard icon={Workflow} label="Processos suportando" ajuda="estrategia.impacto.processos-suportando" value={o.procsLigados.length} sub={o.procsLigados.length ? `Maturidade média ${o.maturidadeMedia.toFixed(1)}` : "Sem processo vinculado"} />
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-3 gap-3">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Mix por classificação <Explicacao id="estrategia.impacto.mix-classificacao" /></CardTitle></CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <Row label="Institucional" value={o.institucional} />
                    <Row label="Melhoria Contínua / EPP" value={o.melhoriaContinua} />
                    <Row label="Novo Produto" value={o.novoProduto} />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs flex items-center gap-1.5"><Shield className="h-3.5 w-3.5" /> Saúde da execução <Explicacao id="estrategia.impacto.saude-execucao" /></CardTitle></CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <Row label="On-Track" value={o.projsLigados.filter(p => p.saude === "On-Track").length} tone="success" />
                    <Row label="Alerta" value={o.projsLigados.filter(p => p.saude === "Alerta").length} tone="warning" />
                    <Row label="Off-Track" value={o.projsLigados.filter(p => p.saude === "Off-Track").length} tone="destructive" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-xs flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Distribuição por wave <Explicacao id="estrategia.impacto.distribuicao-wave" /></CardTitle></CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <Row label="W1 · Estrutura mínima" value={o.projsLigados.filter(p => p.wave === "W1").length} />
                    <Row label="W2 · Escala com controle" value={o.projsLigados.filter(p => p.wave === "W2").length} />
                    <Row label="W3 · Aceleração e diferenciação" value={o.projsLigados.filter(p => p.wave === "W3").length} />
                  </CardContent>
                </Card>
              </div>

              {o.procsLigados.length > 0 && (
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Workflow className="h-4 w-4 text-primary" /> Processos que sustentam este objetivo <Explicacao id="estrategia.impacto.processos-sustentam" /></CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid gap-1.5">
                      {o.procsLigados
                        .sort((a, b) => (b.vinculo?.[o.id] ?? 0) - (a.vinculo?.[o.id] ?? 0))
                        .slice(0, 12)
                        .map(pr => (
                          <div key={pr.id} className="flex items-center justify-between gap-2 text-xs px-2 py-1.5 rounded border border-border/60 hover:bg-muted/50">
                            <div className="flex-1 min-w-0">
                              <span className="font-medium">{pr.id}</span>
                              <span className="text-muted-foreground"> · {pr.nome}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {pr.maturidade != null && <span className="text-muted-foreground">M {pr.maturidade.toFixed(1)}</span>}
                              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">peso {pr.vinculo?.[o.id]}</Badge>
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <DesdobramentoObjetivo objetivoCodigo={o.id} />


              <Card>
                <CardHeader className="pb-2 flex-row items-center justify-between gap-2 space-y-0">
                  <CardTitle className="text-sm flex items-center gap-2"><FolderKanban className="h-4 w-4 text-primary" /> Iniciativas, planos de ação, projetos e parcerias vinculados ({o.total}) <Explicacao id="estrategia.impacto.iniciativas-lista" /></CardTitle>
                  <Button size="sm" variant="outline" onClick={() => navigate(`/portfolio?objetivo=${encodeURIComponent(o.id)}`)}>
                    Ver no Portfólio Estratégico <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {o.total === 0 ? (
                    <p className="text-xs text-muted-foreground">Nenhuma iniciativa vinculada a este objetivo ainda.</p>
                  ) : (
                    ["Institucional", "Novo Produto", "Melhoria Contínua com EPP", "Melhoria Contínua"].map(cls => {
                      const itens = o.projsLigados.filter((p: any) => p.classificacao === cls);
                      if (!itens.length) return null;
                      const rotulo: Record<string, string> = { "Institucional": "Projetos institucionais e parcerias", "Novo Produto": "Novos produtos", "Melhoria Contínua com EPP": "Planos de ação · Melhoria com EPP", "Melhoria Contínua": "Planos de ação · Melhoria contínua" };
                      return (
                        <div key={cls} className="space-y-1.5">
                          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{rotulo[cls]} ({itens.length})</div>
                          {itens.map((p: any) => (
                            <Link key={p.id} to={`/gestao/${p.id}`} className="flex items-center justify-between gap-2 text-xs px-2 py-1.5 rounded border border-border/60 hover:bg-muted/50">
                              <div className="flex-1 min-w-0 truncate">
                                <span className="font-medium">{p.id}</span>
                                <span className="text-muted-foreground"> · {p.nome}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-muted-foreground hidden md:inline">{p.diretor}</span>
                                <Badge variant="outline" className="text-[10px]">{p.wave}</Badge>
                                <Badge variant="outline" className="text-[10px]">{p.status}</Badge>
                              </div>
                            </Link>
                          ))}
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </TooltipProvider>
  );
}

function KpiCard({ icon: Icon, label, value, sub, progress, tone, ajuda }: { icon: any; label: string; value: any; sub?: string; progress?: number; tone?: "warning" | "success"; ajuda?: string }) {
  const toneCls = tone === "warning" ? "text-warning-foreground" : tone === "success" ? "text-success" : "text-foreground";
  return (
    <Card>
      <CardContent className="p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground uppercase tracking-wide">{label}{ajuda && <Explicacao id={ajuda} />}</span>
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        <div className={`text-xl font-semibold ${toneCls}`}>{value}</div>
        {progress != null && <Progress value={progress} className="h-1" />}
        {sub && <div className="text-[11px] text-muted-foreground">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function Row({ label, value, tone }: { label: string; value: number; tone?: "success" | "warning" | "destructive" }) {
  const cls = tone === "success" ? "text-success" : tone === "warning" ? "text-warning-foreground" : tone === "destructive" ? "text-destructive" : "text-foreground";
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${cls}`}>{value}</span>
    </div>
  );
}

function ObjetivoRow({ o, onClick }: { o: any; onClick: () => void }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => e.key === "Enter" && onClick()} className="flex items-center gap-3 p-2 rounded border border-border/60 hover:bg-muted/40 cursor-pointer">
          <Badge className="bg-primary text-primary-foreground shrink-0 text-[10px]">{o.id}</Badge>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate">{o.nome}</div>
            <Progress value={o.avancoMedio} className="h-1 mt-1" />
          </div>
          <div className="text-right text-[11px] shrink-0 grid grid-cols-2 gap-3 items-center">
            <div>
              <div className="text-muted-foreground">Inic.</div>
              <div className="font-semibold">{o.total}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Execução</div>
              <div className="font-semibold">{o.avancoMedio}%</div>
            </div>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-sm">
        <p className="text-xs leading-relaxed">{o.descricao}</p>
      </TooltipContent>
    </Tooltip>
  );
}
