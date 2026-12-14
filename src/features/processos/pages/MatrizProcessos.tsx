import { useEffect, useMemo, useState } from "react";
import processosSeed from "@/data/processos.json";
import { DiretoresMultiSelect, parseDiretores } from "@/features/processos/components/DiretoresMultiSelect";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, FileText, Users, ArrowRight, ArrowLeft, RotateCcw, Target, Workflow, ShieldAlert, AlertTriangle, Network, Settings2 } from "lucide-react";
import { E2E_ZONES, zonesForProcesso, type E2EZone } from "@/features/processos/data/e2eZones";
import CadeiaValor from "@/features/processos/pages/CadeiaValor";
import GerenciarCadeia from "@/features/processos/pages/GerenciarCadeia";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { useObjetivosBsc } from "@/features/processos/hooks/useObjetivosBsc";
import { chaveMatriz, type ObjetivoBsc } from "@/features/processos/lib/objetivosBsc";
import PessoaSelect from '@/components/estrutura/PessoaSelect';

type Processo = {
  id: string;
  nome: string;
  nivel: string;
  revisao: number | null;
  diretor: string;
  diretorPessoaIds?: string[];
  dono: string;
  status: string;
  fornecedores: string[];
  clientes: string[];
  documentos: any[];
  maturidade?: number;
  kpiValor?: number;
  vinculo?: Record<string, number>;
  mapeamentoConsultoria?: boolean;
  responsavelMapeamento?: string;
  responsavelMapeamentoPessoaId?: string | null;
};

const STORAGE_KEY = "matriz-processos-edits-v1";

// Reserva: objetivos da Rev.02, usados só se o cadastro do BSC (mt_objetivos) não responder.
// A lista vigente vem do banco (useObjetivosBsc), com a chave do vínculo no código da Rev.02.
const OBJETIVOS_RESERVA: ObjetivoBsc[] = [
  { chave: "F.01", codigo: "F.01", nome: "Maximizar LTV e NRR via Ecossistema", perspectiva: "Financeira", krs: [] },
  { chave: "F.02", codigo: "F.02", nome: "Blindar Margem Premium e Eficiência (Asset-Light)", perspectiva: "Financeira", krs: [] },
  { chave: "C.01", codigo: "C.01", nome: "Pertencimento, Identidade e Confiança na Marca", perspectiva: "Cliente", krs: [] },
  { chave: "P.01", codigo: "P.01", nome: "Execução Impecável dos Processos Sagrados", perspectiva: "Processos", krs: [] },
  { chave: "P.02", codigo: "P.02", nome: "Aquisição Disciplinada e Gestão de ICP", perspectiva: "Processos", krs: [] },
  { chave: "P.03", codigo: "P.03", nome: "Expansão Estruturada da Prática Hospitalar", perspectiva: "Processos", krs: [] },
  { chave: "AC.01", codigo: "AC.01", nome: "Execução do Método LIVRE (gestão, rituais, decisão)", perspectiva: "Aprendizagem", krs: [] },
  { chave: "AC.02", codigo: "AC.02", nome: "Maturidade e Desenvolvimento de Talentos (Bar Raisers)", perspectiva: "Aprendizagem", krs: [] },
  { chave: "AC.03", codigo: "AC.03", nome: "Tecnologia Human-First, AI-Amplified", perspectiva: "Aprendizagem", krs: [] },
];

const PERSP_COLORS: Record<string, string> = {
  "Financeira": "bg-emerald-500/15 text-emerald-700",
  "Cliente": "bg-primary/15 text-primary",
  "Processos": "bg-blue-500/15 text-blue-700",
  "Aprendizagem": "bg-amber-500/15 text-amber-700",
};

function impactoFromTotal(total: number) {
  if (total >= 12) return { label: "Forte", color: "bg-emerald-500/20 text-emerald-700 border-emerald-500/40" };
  if (total >= 8)  return { label: "Moderado", color: "bg-blue-500/20 text-blue-700 border-blue-500/40" };
  if (total >= 5)  return { label: "Fraco", color: "bg-amber-500/20 text-amber-700 border-amber-500/40" };
  if (total > 0)   return { label: "Muito fraco", color: "bg-red-500/20 text-red-700 border-red-500/40" };
  return { label: "Sem vínculo", color: "bg-muted text-muted-foreground border-border" };
}

function totalVinculo(p: Processo) {
  return Object.values(p.vinculo || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}

const VINC_CELL: Record<number, string> = {
  0: "bg-muted/30 text-muted-foreground",
  1: "bg-amber-500/15 text-amber-700",
  2: "bg-blue-500/20 text-blue-700",
  3: "bg-emerald-500/25 text-emerald-700 font-semibold",
};


const statusColors: Record<string, string> = {
  "BACKLOG": "bg-muted text-muted-foreground",
  "A INICIAR": "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  "MAPEAMENTO AS-IS/TO-BE": "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "MELHORIAS/ ANÁLISE": "bg-purple-500/15 text-purple-700 dark:text-purple-300",
  "VALIDAÇÃO INTERNA": "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
  "APROVAÇÃO DIRETORIA": "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  "REVISÃO CONCLUÍDA VIGENTE": "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "PARALISADO": "bg-red-500/15 text-red-700 dark:text-red-300",
};

const nivelColors: Record<string, string> = {
  "Finalístico": "bg-primary/15 text-primary border-primary/30",
  "Gerencial": "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  "Suporte": "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
};

const NIVEIS = ["Finalístico", "Gerencial", "Suporte"];
const DIRETORES = ["Yuri Garcia", "Iuri Franco", "Naira Yurie", "Ian Camilo", "Guilherme Vieira"];
const STATUSES = [
  "BACKLOG", "A INICIAR", "MAPEAMENTO AS-IS/TO-BE", "MELHORIAS/ ANÁLISE",
  "VALIDAÇÃO INTERNA", "APROVAÇÃO DIRETORIA", "REVISÃO CONCLUÍDA VIGENTE", "PARALISADO",
];
const MATURIDADES = [
  { v: 1, label: "1 · Inicial", color: "bg-red-500/15 text-red-700 dark:text-red-300" },
  { v: 2, label: "2 · Repetível", color: "bg-orange-500/15 text-orange-700 dark:text-orange-300" },
  { v: 3, label: "3 · Definido", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { v: 4, label: "4 · Gerenciado", color: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  { v: 5, label: "5 · Otimizado", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
];

function getMacro(nome: string) {
  const m = nome.match(/^(\d{2})\.(\d{2})/);
  if (!m) return { macro: "—", sub: "—" };
  return { macro: m[1], sub: `${m[1]}.${m[2]}` };
}

function kpiColor(v?: number) {
  if (v == null) return "text-muted-foreground";
  if (v >= 80) return "text-emerald-600";
  if (v >= 50) return "text-amber-600";
  return "text-red-600";
}

export default function MatrizProcessos() {
  const { objetivos: OBJETIVOS } = useObjetivosBsc(chaveMatriz, OBJETIVOS_RESERVA);
  const [search, setSearch] = useState("");
  const [nivel, setNivel] = useState<string>("todos");
  const [diretor, setDiretor] = useState<string>("todos");
  const [status, setStatus] = useState<string>("todos");
  const [zonaE2E, setZonaE2E] = useState<string>("todos");
  const [mapeamentoFiltro, setMapeamentoFiltro] = useState<string>("todos");
  const [selected, setSelected] = useState<Processo | null>(null);
  const [data, setData] = useState<Processo[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const edits: Record<string, Partial<Processo>> = raw ? JSON.parse(raw) : {};
      return (processosSeed as Processo[]).map(p => ({ ...p, ...edits[p.id] }));
    } catch {
      return processosSeed as Processo[];
    }
  });

  useEffect(() => {
    const edits: Record<string, Partial<Processo>> = {};
    data.forEach(p => {
      const seed = (processosSeed as Processo[]).find(s => s.id === p.id);
      if (!seed) return;
      const diff: Partial<Processo> = {};
      (["nivel", "diretor", "diretorPessoaIds", "status", "maturidade", "kpiValor", "vinculo", "mapeamentoConsultoria", "responsavelMapeamento", "responsavelMapeamentoPessoaId"] as const).forEach(k => {
        if ((p as any)[k] !== (seed as any)[k]) (diff as any)[k] = (p as any)[k];
      });
      if (Object.keys(diff).length) edits[p.id] = diff;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(edits));
  }, [data]);

  const updateField = (id: string, field: keyof Processo, value: any) => {
    setData(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const resetAll = () => {
    if (!confirm("Resetar todas as edições da matriz?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setData(processosSeed as Processo[]);
  };

  const diretores = DIRETORES;
  const niveis = NIVEIS;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return data.filter(p => {
      if (nivel !== "todos" && p.nivel !== nivel) return false;
      if (diretor !== "todos" && !parseDiretores(p.diretor).includes(diretor)) return false;
      if (status !== "todos" && p.status !== status) return false;
      if (zonaE2E !== "todos") {
        const zs = zonesForProcesso(p.nome).map(z => z.id);
        if (!zs.includes(zonaE2E)) return false;
      }
      if (mapeamentoFiltro === "consultoria" && !p.mapeamentoConsultoria) return false;
      if (mapeamentoFiltro === "interno" && p.mapeamentoConsultoria) return false;
      if (q && !p.nome.toLowerCase().includes(q) && !p.dono.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [search, nivel, diretor, status, zonaE2E, mapeamentoFiltro, data]);

  const stats = useMemo(() => {
    const total = data.length;
    const byNivel = niveis.map(n => ({ n, c: data.filter(p => p.nivel === n).length }));
    const vigentes = data.filter(p => p.status === "REVISÃO CONCLUÍDA VIGENTE").length;
    const matAvg = (() => {
      const vals = data.map(p => p.maturidade).filter((v): v is number => !!v);
      return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : "—";
    })();
    const kpiAvg = (() => {
      const vals = data.map(p => p.kpiValor).filter((v): v is number => v != null);
      return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) + "%" : "—";
    })();
    return { total, byNivel, vigentes, matAvg, kpiAvg };
  }, [data]);

  const macroGroups = useMemo(() => {
    const groups: Record<string, { nivel: string; subs: Record<string, Processo[]> }> = {};
    data.forEach(p => {
      const { macro, sub } = getMacro(p.nome);
      if (!groups[macro]) groups[macro] = { nivel: p.nivel, subs: {} };
      if (!groups[macro].subs[sub]) groups[macro].subs[sub] = [];
      groups[macro].subs[sub].push(p);
    });
    return groups;
  }, [data]);


  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-2xl font-semibold mt-1">{stats.total}</div>
        </CardContent></Card>
        {stats.byNivel.map(b => (
          <Card key={b.n}><CardContent className="p-4">
            <div className="text-xs text-muted-foreground inline-flex items-center gap-1">{b.n}<Explicacao id="processos.matriz-processos.kpi-nivel" /></div>
            <div className="text-2xl font-semibold mt-1">{b.c}</div>
          </CardContent></Card>
        ))}
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Vigentes<Explicacao id="processos.matriz-processos.kpi-vigentes" /></div>
          <div className="text-2xl font-semibold mt-1 text-emerald-600">{stats.vigentes}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Maturidade média<Explicacao id="processos.matriz-processos.kpi-maturidade" /></div>
          <div className="text-2xl font-semibold mt-1">{stats.matAvg}</div>
        </CardContent></Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-8 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar processo ou dono..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={nivel} onValueChange={setNivel}>
            <SelectTrigger><SelectValue placeholder="Nível" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os níveis</SelectItem>
              {niveis.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={diretor} onValueChange={setDiretor}>
            <SelectTrigger><SelectValue placeholder="Diretor" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os diretores</SelectItem>
              {diretores.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={zonaE2E} onValueChange={setZonaE2E}>
            <SelectTrigger><SelectValue placeholder="Zona E2E" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas as zonas E2E</SelectItem>
              {E2E_ZONES.map(z => <SelectItem key={z.id} value={z.id}>{z.id} · {z.titulo}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={mapeamentoFiltro} onValueChange={setMapeamentoFiltro}>
            <SelectTrigger><SelectValue placeholder="Mapeamento" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos mapeamentos</SelectItem>
              <SelectItem value="consultoria">→ Consultoria</SelectItem>
              <SelectItem value="interno">Interno</SelectItem>
            </SelectContent>
          </Select>
          <button onClick={resetAll} className="flex items-center justify-center gap-2 text-xs px-3 rounded-md border border-border hover:bg-surface-muted transition-colors">
            <RotateCcw className="h-3.5 w-3.5" /> Resetar edições
          </button>
        </CardContent>
      </Card>

      <Tabs defaultValue="lista">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="lista">Lista</TabsTrigger>
          <TabsTrigger value="cadeia">Cadeia de Valor (Macro)</TabsTrigger>
          <TabsTrigger value="galeria"><Network className="h-3.5 w-3.5 mr-1" />Galeria de Processos</TabsTrigger>
          <TabsTrigger value="gerenciar"><Settings2 className="h-3.5 w-3.5 mr-1" />Gerenciar Cadeia</TabsTrigger>
          <TabsTrigger value="vinculo"><Target className="h-3.5 w-3.5 mr-1" />Vínculo Estratégico</TabsTrigger>
          <TabsTrigger value="e2e"><Workflow className="h-3.5 w-3.5 mr-1" />Matriz E2E</TabsTrigger>
        </TabsList>

        <TabsContent value="lista">
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-base">Matriz de Processos · {filtered.length} processo(s) · edição inline <Explicacao id="processos.matriz-processos.lista" /></CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[280px] freeze-col-1">Processo</TableHead>
                    <TableHead className="w-[140px]"><span className="inline-flex items-center gap-1">Nível<Explicacao id="processos.matriz-processos.coluna-nivel" /></span></TableHead>
                    <TableHead className="w-[120px]">Diretor</TableHead>
                    <TableHead className="min-w-[160px]"><span className="inline-flex items-center gap-1">Dono<Explicacao id="processos.matriz-processos.coluna-dono" /></span></TableHead>
                    <TableHead className="w-[200px]"><span className="inline-flex items-center gap-1">Status<Explicacao id="processos.matriz-processos.coluna-status" /></span></TableHead>
                    <TableHead className="w-[160px]"><span className="inline-flex items-center gap-1">Maturidade<Explicacao id="processos.matriz-processos.coluna-maturidade" /></span></TableHead>
                    <TableHead className="w-[140px]"><span className="inline-flex items-center gap-1">KPI valor (%)<Explicacao id="processos.matriz-processos.coluna-kpi" /></span></TableHead>
                    <TableHead className="w-[130px]"><span className="inline-flex items-center gap-1">Consultoria<Explicacao id="processos.matriz-processos.coluna-consultoria" /></span></TableHead>
                    <TableHead className="min-w-[180px]">Resp. Mapeamento</TableHead>
                    <TableHead className="text-center w-[60px]"><span className="inline-flex items-center gap-1">Rev.<Explicacao id="processos.matriz-processos.coluna-revisao" /></span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium freeze-col-1">
                        <button onClick={() => setSelected(p)} className="text-left hover:underline">{p.nome}</button>
                      </TableCell>
                      <TableCell>
                        <Select value={p.nivel || ""} onValueChange={v => updateField(p.id, "nivel", v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="—" /></SelectTrigger>
                          <SelectContent>
                            {NIVEIS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <DiretoresMultiSelect
                          value={p.diretor || ""}
                          onChange={v => updateField(p.id, "diretor", v)}
                          pessoaIds={p.diretorPessoaIds}
                          onIdsChange={ids => updateField(p.id, "diretorPessoaIds", ids)}
                          size="sm"
                          placeholder="—"
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.dono}</TableCell>
                      <TableCell>
                        <Select value={p.status || ""} onValueChange={v => updateField(p.id, "status", v)}>
                          <SelectTrigger className={`h-8 text-xs ${statusColors[p.status] || ""}`}><SelectValue placeholder="—" /></SelectTrigger>
                          <SelectContent>
                            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select value={p.maturidade ? String(p.maturidade) : ""} onValueChange={v => updateField(p.id, "maturidade", Number(v))}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="—" /></SelectTrigger>
                          <SelectContent>
                            {MATURIDADES.map(m => <SelectItem key={m.v} value={String(m.v)}>{m.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={p.kpiValor ?? ""}
                            onChange={e => {
                              const v = e.target.value === "" ? undefined : Math.max(0, Math.min(100, Number(e.target.value)));
                              updateField(p.id, "kpiValor", v);
                            }}
                            className="h-8 text-xs w-16"
                          />
                          <span className={`text-xs font-medium ${kpiColor(p.kpiValor)}`}>
                            {p.kpiValor != null ? `${p.kpiValor}%` : "—"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => updateField(p.id, "mapeamentoConsultoria", !p.mapeamentoConsultoria)}
                          className={`text-[10px] px-2 py-1 rounded-full border font-medium transition-colors ${
                            p.mapeamentoConsultoria
                              ? "bg-fuchsia-500/15 text-fuchsia-700 border-fuchsia-500/40 hover:bg-fuchsia-500/25"
                              : "bg-muted text-muted-foreground border-border hover:bg-muted/70"
                          }`}
                          title="Etiqueta: direcionar mapeamento à consultoria"
                        >
                          {p.mapeamentoConsultoria ? "→ Consultoria" : "Interno"}
                        </button>
                      </TableCell>
                      <TableCell>
                        <PessoaSelect value={p.responsavelMapeamentoPessoaId} texto={p.responsavelMapeamento} onChange={pessoa => updateField(p.id, 'responsavelMapeamentoPessoaId', pessoa?.id ?? null)} />
                      </TableCell>
                      <TableCell className="text-center text-xs">{p.revisao ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cadeia" className="space-y-6">
          {niveis.map(nv => {
            const macros = Object.entries(macroGroups).filter(([, g]) => g.nivel === nv).sort();
            if (!macros.length) return null;
            return (
              <Card key={nv}>
                <CardHeader className="py-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge variant="outline" className={nivelColors[nv]}>{nv}</Badge>
                    <span className="text-muted-foreground text-sm font-normal">{macros.reduce((a, [, g]) => a + Object.values(g.subs).flat().length, 0)} processos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {macros.map(([macro, g]) => (
                    <div key={macro} className="border border-border rounded-lg p-3 bg-surface-muted/40">
                      <div className="font-semibold text-sm mb-2 inline-flex items-center gap-1">Macroprocesso {macro}<Explicacao id="processos.matriz-processos.macroprocesso" /></div>
                      <div className="space-y-1.5">
                        {Object.entries(g.subs).sort().map(([sub, items]) => (
                          <div key={sub}>
                            <div className="text-xs font-medium text-muted-foreground mb-1">{sub}</div>
                            {items.map(p => (
                              <button
                                key={p.id}
                                onClick={() => setSelected(p)}
                                className="block w-full text-left text-xs px-2 py-1.5 rounded hover:bg-background border border-transparent hover:border-border transition-colors"
                              >
                                {p.nome.replace(/^[\d.]+\s*[-–]\s*/, "")}
                              </button>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="galeria">
          <CadeiaValor />
        </TabsContent>

        <TabsContent value="gerenciar">
          <GerenciarCadeia />
        </TabsContent>

        <TabsContent value="vinculo">
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Vínculo Estratégico · Processos × Objetivos BSC <Explicacao id="processos.matriz-processos.vinculo" />
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Pontue 0 (sem vínculo), 1 (fraco), 2 (moderado) ou 3 (forte) o quanto cada processo contribui para cada objetivo. O impacto estratégico é calculado pela soma.
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="Financeira" className="w-full">
                <div className="px-4 pt-2">
                  <TabsList className="flex-wrap h-auto">
                    {Array.from(new Set(OBJETIVOS.map(o => o.perspectiva))).map(p => (
                      <TabsTrigger key={p} value={p} className="text-xs">
                        <Badge variant="outline" className={`${PERSP_COLORS[p]} mr-1.5 px-1.5 py-0 text-[10px] border-0`}>
                          {OBJETIVOS.filter(o => o.perspectiva === p).length}
                        </Badge>
                        {p}
                      </TabsTrigger>
                    ))}
                    <TabsTrigger value="resumo" className="text-xs">Resumo</TabsTrigger>
                  </TabsList>
                </div>

                {Array.from(new Set(OBJETIVOS.map(o => o.perspectiva))).map(persp => {
                  const objs = OBJETIVOS.filter(o => o.perspectiva === persp);
                  return (
                    <TabsContent key={persp} value={persp} className="mt-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="min-w-[280px] sticky left-0 bg-background z-10">Processo</TableHead>
                              {objs.map(o => (
                                <TableHead key={o.codigo} className="text-center w-[110px]">
                                  <div className="font-semibold">{o.codigo}</div>
                                  <div className="text-[10px] font-normal text-muted-foreground leading-tight mt-0.5">{o.nome}</div>
                                </TableHead>
                              ))}
                              <TableHead className="text-center w-[100px]"><span className="inline-flex items-center gap-1">Subtotal<Explicacao id="processos.matriz-processos.vinculo-subtotal" /></span></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filtered.map(p => (
                              <TableRow key={p.id}>
                                <TableCell className="font-medium text-xs sticky left-0 bg-background z-10">
                                  <button onClick={() => setSelected(p)} className="text-left hover:underline">{p.nome}</button>
                                </TableCell>
                                {objs.map(o => {
                                  const v = p.vinculo?.[o.chave] ?? 0;
                                  return (
                                    <TableCell key={o.codigo} className="p-1">
                                      <Select
                                        value={String(v)}
                                        onValueChange={val => updateField(p.id, "vinculo", { ...(p.vinculo || {}), [o.chave]: Number(val) })}
                                      >
                                        <SelectTrigger className={`h-8 text-xs justify-center ${VINC_CELL[v]}`}>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="0">0 · Sem vínculo</SelectItem>
                                          <SelectItem value="1">1 · Fraco</SelectItem>
                                          <SelectItem value="2">2 · Moderado</SelectItem>
                                          <SelectItem value="3">3 · Forte</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </TableCell>
                                  );
                                })}
                                <TableCell className="text-center text-xs font-semibold tabular-nums">
                                  {objs.reduce((a, o) => a + (p.vinculo?.[o.chave] ?? 0), 0)}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </TabsContent>
                  );
                })}

                <TabsContent value="resumo" className="mt-0 p-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="min-w-[280px]">Processo</TableHead>
                          <TableHead className="w-[120px]">Diretor</TableHead>
                          <TableHead className="text-center w-[100px]"><span className="inline-flex items-center gap-1">Total<Explicacao id="processos.matriz-processos.vinculo-total" /></span></TableHead>
                          <TableHead className="w-[160px]"><span className="inline-flex items-center gap-1">Impacto Estratégico<Explicacao id="processos.matriz-processos.vinculo-impacto" /></span></TableHead>
                          <TableHead className="text-left"><span className="inline-flex items-center gap-1">Distribuição por perspectiva<Explicacao id="processos.matriz-processos.vinculo-distribuicao" /></span></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[...filtered].sort((a, b) => totalVinculo(b) - totalVinculo(a)).map(p => {
                          const total = totalVinculo(p);
                          const imp = impactoFromTotal(total);
                          const byPersp = Array.from(new Set(OBJETIVOS.map(o => o.perspectiva))).map(persp => ({
                            persp,
                            v: OBJETIVOS.filter(o => o.perspectiva === persp).reduce((a, o) => a + (p.vinculo?.[o.chave] ?? 0), 0),
                          }));
                          const max = Math.max(1, ...byPersp.map(b => b.v));
                          return (
                            <TableRow key={p.id}>
                              <TableCell className="font-medium text-xs">
                                <button onClick={() => setSelected(p)} className="text-left hover:underline">{p.nome}</button>
                              </TableCell>
                              <TableCell className="text-xs">{p.diretor || "—"}</TableCell>
                              <TableCell className="text-center font-semibold tabular-nums">{total}</TableCell>
                              <TableCell><Badge variant="outline" className={`text-xs ${imp.color}`}>{imp.label}</Badge></TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {byPersp.map(b => (
                                    <div key={b.persp} className="flex-1 min-w-[60px]">
                                      <div className="text-[10px] text-muted-foreground mb-0.5 flex justify-between">
                                        <span>{b.persp.slice(0,4)}</span><span className="tabular-nums">{b.v}</span>
                                      </div>
                                      <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${PERSP_COLORS[b.persp]?.split(" ")[0] || "bg-primary"}`} style={{ width: `${(b.v / (max || 1)) * 100}%` }} />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="e2e">
          <E2EDashboard processos={data} />
        </TabsContent>

      </Tabs>

      <Dialog open={!!selected} onOpenChange={o => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base pr-8">{selected.nome}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selected.nivel && <Badge variant="outline" className={nivelColors[selected.nivel]}>{selected.nivel}</Badge>}
                  <Badge className={statusColors[selected.status] || "bg-muted"}>{selected.status}</Badge>
                  {selected.revisao && <Badge variant="outline">Revisão {selected.revisao}</Badge>}
                  {(() => { const imp = impactoFromTotal(totalVinculo(selected)); return <Badge variant="outline" className={imp.color}><Target className="h-3 w-3 mr-1" />{imp.label} · {totalVinculo(selected)}</Badge>; })()}
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground">Diretor responsável</div>
                    <div className="font-medium">{selected.diretor || "—"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" /> Dono do processo <Explicacao id="processos.matriz-processos.detalhe-dono" /></div>
                    <div className="font-medium">{selected.dono || "—"}</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold flex items-center gap-2 mb-2"><ArrowLeft className="h-4 w-4 text-blue-500" /> Processos fornecedores (input) <Explicacao id="processos.matriz-processos.detalhe-fornecedores" /></div>
                  {selected.fornecedores.length ? (
                    <ul className="space-y-1 text-sm pl-2">
                      {selected.fornecedores.map((f, i) => <li key={i} className="text-muted-foreground">• {f}</li>)}
                    </ul>
                  ) : <div className="text-xs text-muted-foreground italic">Nenhum</div>}
                </div>

                <div>
                  <div className="text-sm font-semibold flex items-center gap-2 mb-2"><ArrowRight className="h-4 w-4 text-emerald-500" /> Processos clientes (output) <Explicacao id="processos.matriz-processos.detalhe-clientes" /></div>
                  {selected.clientes.length ? (
                    <ul className="space-y-1 text-sm pl-2">
                      {selected.clientes.map((f, i) => <li key={i} className="text-muted-foreground">• {f}</li>)}
                    </ul>
                  ) : <div className="text-xs text-muted-foreground italic">Nenhum</div>}
                </div>

                <div>
                  <div className="text-sm font-semibold flex items-center gap-2 mb-2"><FileText className="h-4 w-4 text-amber-500" /> Documentos controlados <Explicacao id="processos.matriz-processos.detalhe-documentos" /></div>
                  {selected.documentos.length ? (
                    <ul className="space-y-1 text-sm pl-2">
                      {selected.documentos.map((f, i) => <li key={i} className="text-muted-foreground">• {f}</li>)}
                    </ul>
                  ) : <div className="text-xs text-muted-foreground italic">Nenhum</div>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ===================== E2E DASHBOARD =====================
function E2EDashboard({ processos }: { processos: Processo[] }) {
  const [zoneSel, setZoneSel] = useState<string | null>(null);

  const stats = useMemo(() => {
    return E2E_ZONES.map(z => {
      const procs = processos.filter(p => zonesForProcesso(p.nome).some(zz => zz.id === z.id));
      const matVals = procs.map(p => p.maturidade).filter((v): v is number => !!v);
      const kpiVals = procs.map(p => p.kpiValor).filter((v): v is number => v != null);
      const vigentes = procs.filter(p => p.status === "REVISÃO CONCLUÍDA VIGENTE").length;
      const criticos = procs.filter(p => (p.maturidade ?? 5) <= 2).length;
      return {
        z,
        procs,
        total: procs.length,
        vigentes,
        criticos,
        matAvg: matVals.length ? matVals.reduce((a, b) => a + b, 0) / matVals.length : 0,
        kpiAvg: kpiVals.length ? Math.round(kpiVals.reduce((a, b) => a + b, 0) / kpiVals.length) : 0,
        cobertura: procs.length ? Math.round((vigentes / procs.length) * 100) : 0,
      };
    });
  }, [processos]);

  const totalProcs = processos.length;
  const procsE2E = new Set<string>();
  stats.forEach(s => s.procs.forEach(p => procsE2E.add(p.id)));
  const coberturaTotal = totalProcs ? Math.round((procsE2E.size / totalProcs) * 100) : 0;
  const matSaude = stats.reduce((a, s) => a + s.matAvg, 0) / stats.length;
  const totalCriticos = stats.reduce((a, s) => a + s.criticos, 0);

  const sel = zoneSel ? stats.find(s => s.z.id === zoneSel) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="py-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Workflow className="h-4 w-4 text-primary" />
            Fluxo E2E · Zonas de Valor (Z1 → Z7) · Gates de Qualidade (G1 → G7) <Explicacao id="processos.matriz-processos.e2e" />
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Cadeia de valor cruzada com Customer Success, Porter e CBME. Cada zona controla onde o valor nasce, cresce, se concretiza ou pode degradar.
          </p>
        </CardHeader>
      </Card>

      {/* KPIs gerais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Processos cobertos pelo E2E<Explicacao id="processos.matriz-processos.e2e-cobertos" /></div>
          <div className="text-2xl font-semibold mt-1">{procsE2E.size}<span className="text-sm text-muted-foreground"> / {totalProcs}</span></div>
          <div className="text-xs text-muted-foreground mt-0.5">{coberturaTotal}% da cadeia</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Saúde média (maturidade)<Explicacao id="processos.matriz-processos.e2e-saude" /></div>
          <div className="text-2xl font-semibold mt-1">{matSaude.toFixed(1)}<span className="text-sm text-muted-foreground"> / 5</span></div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Processos críticos (≤2)<Explicacao id="processos.matriz-processos.e2e-criticos" /></div>
          <div className="text-2xl font-semibold mt-1 text-red-600">{totalCriticos}</div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-1">Zonas mapeadas<Explicacao id="processos.matriz-processos.e2e-zonas" /></div>
          <div className="text-2xl font-semibold mt-1">{E2E_ZONES.length}</div>
        </CardContent></Card>
      </div>

      {/* Fluxo Z1 → Z7 */}
      <Card>
        <CardHeader className="py-3"><CardTitle className="text-sm flex items-center gap-1.5">Fluxo de Valor — clique numa zona para detalhar <Explicacao id="processos.matriz-processos.e2e-fluxo" /></CardTitle></CardHeader>
        <CardContent className="p-4 overflow-x-auto">
          <div className="flex items-stretch gap-2 min-w-[900px]">
            {stats.map((s, i) => (
              <div key={s.z.id} className="flex items-stretch gap-2 flex-1">
                <button
                  onClick={() => setZoneSel(s.z.id === zoneSel ? null : s.z.id)}
                  className={`flex-1 text-left rounded-lg border bg-gradient-to-br ${s.z.cor} p-3 hover:shadow-md transition-all ${zoneSel === s.z.id ? "ring-2 ring-primary" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-mono font-bold opacity-80">{s.z.id}</div>
                    <Badge variant="outline" className="text-[10px] bg-background/60">{s.z.gate}</Badge>
                  </div>
                  <div className="font-semibold text-sm mt-1 leading-tight">{s.z.titulo}</div>
                  <div className="text-[10px] italic opacity-80 mt-0.5">{s.z.subtitulo}</div>
                  <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
                    <div className="bg-background/60 rounded px-1.5 py-0.5">
                      <span className="opacity-70">Proc.</span> <strong>{s.total}</strong>
                    </div>
                    <div className="bg-background/60 rounded px-1.5 py-0.5">
                      <span className="opacity-70">Mat.</span> <strong>{s.matAvg ? s.matAvg.toFixed(1) : "—"}</strong>
                    </div>
                    <div className="bg-background/60 rounded px-1.5 py-0.5">
                      <span className="opacity-70">Vig.</span> <strong>{s.vigentes}</strong>
                    </div>
                    <div className="bg-background/60 rounded px-1.5 py-0.5">
                      <span className="opacity-70">Crít.</span> <strong className={s.criticos > 0 ? "text-red-600" : ""}>{s.criticos}</strong>
                    </div>
                  </div>
                </button>
                {i < stats.length - 1 && (
                  <div className="flex items-center text-muted-foreground"><ArrowRight className="h-4 w-4" /></div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Análise por zona */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tabela analítica */}
        <Card>
          <CardHeader className="py-3"><CardTitle className="text-sm flex items-center gap-1.5">Análise por Zona de Valor <Explicacao id="processos.matriz-processos.e2e-analise" /></CardTitle></CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">Zona</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead className="text-center w-[60px]">Proc.</TableHead>
                  <TableHead className="text-center w-[80px]"><span className="inline-flex items-center gap-1">Maturidade<Explicacao id="processos.matriz-processos.e2e-maturidade-zona" /></span></TableHead>
                  <TableHead className="text-center w-[90px]"><span className="inline-flex items-center gap-1">Cobertura<Explicacao id="processos.matriz-processos.e2e-cobertura-zona" /></span></TableHead>
                  <TableHead className="text-center w-[70px]"><span className="inline-flex items-center gap-1">Críticos<Explicacao id="processos.matriz-processos.e2e-criticos-zona" /></span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.map(s => (
                  <TableRow key={s.z.id} className="cursor-pointer" onClick={() => setZoneSel(s.z.id)}>
                    <TableCell><Badge variant="outline" style={{ borderColor: s.z.corHex, color: s.z.corHex }}>{s.z.id}</Badge></TableCell>
                    <TableCell className="text-xs">
                      <div className="font-medium">{s.z.titulo}</div>
                      <div className="text-muted-foreground">{s.z.gate} · {s.z.gateNome}</div>
                    </TableCell>
                    <TableCell className="text-center text-sm tabular-nums">{s.total}</TableCell>
                    <TableCell className="text-center text-sm tabular-nums">
                      <span className={s.matAvg >= 4 ? "text-emerald-600" : s.matAvg >= 3 ? "text-blue-600" : s.matAvg >= 2 ? "text-amber-600" : "text-red-600"}>
                        {s.matAvg ? s.matAvg.toFixed(1) : "—"}
                      </span>
                    </TableCell>
                    <TableCell className="text-center text-sm tabular-nums">
                      <div className="flex items-center gap-1.5 justify-center">
                        <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${s.cobertura}%` }} />
                        </div>
                        <span className="text-xs">{s.cobertura}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-sm tabular-nums">
                      {s.criticos > 0 ? <span className="text-red-600 font-semibold">{s.criticos}</span> : <span className="text-muted-foreground">0</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Detalhe da zona selecionada */}
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm">{sel ? `${sel.z.id} · ${sel.z.titulo}` : "Selecione uma zona"}</CardTitle>
            {sel && <p className="text-xs text-muted-foreground italic">{sel.z.subtitulo} — {sel.z.descricao}</p>}
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {!sel && <div className="text-xs text-muted-foreground py-8 text-center">Clique em uma zona acima para ver riscos, efeitos e processos vinculados.</div>}
            {sel && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border p-3 bg-red-500/5 border-red-500/20">
                    <div className="text-xs font-semibold text-red-700 flex items-center gap-1.5 mb-1.5"><ShieldAlert className="h-3.5 w-3.5" /> Riscos de Degradação <Explicacao id="processos.matriz-processos.e2e-riscos" /></div>
                    <ul className="text-xs space-y-1 list-disc list-inside text-red-900/80">
                      {sel.z.riscos.map(r => <li key={r}>{r}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-lg border p-3 bg-amber-500/5 border-amber-500/20">
                    <div className="text-xs font-semibold text-amber-700 flex items-center gap-1.5 mb-1.5"><AlertTriangle className="h-3.5 w-3.5" /> Efeitos Esperados <Explicacao id="processos.matriz-processos.e2e-efeitos" /></div>
                    <ul className="text-xs space-y-1 list-disc list-inside text-amber-900/80">
                      {sel.z.efeitos.map(e => <li key={e}>{e}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-xs font-semibold mb-1.5 flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-primary" /> Objetivos Estratégicos Responsáveis <Explicacao id="processos.matriz-processos.e2e-objetivos" /></div>
                  <div className="flex flex-wrap gap-1.5">
                    {sel.z.objetivos.map(o => <Badge key={o} variant="outline" className="bg-primary/10 text-primary border-primary/30">{o}</Badge>)}
                  </div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-xs font-semibold mb-2 flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Processos vinculados ({sel.procs.length})</div>
                  <div className="max-h-64 overflow-y-auto space-y-1">
                    {sel.procs.length === 0 && <div className="text-xs text-muted-foreground italic">Nenhum processo desta zona presente na matriz.</div>}
                    {sel.procs.map(p => (
                      <div key={p.id} className="flex items-center justify-between text-xs border-b last:border-0 py-1">
                        <span className="truncate flex-1 mr-2">{p.nome}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {p.maturidade != null && <Badge variant="outline" className="text-[10px]">M{p.maturidade}</Badge>}
                          <Badge variant="outline" className={`text-[10px] ${statusColors[p.status] ?? ""}`}>{p.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
