import { useEffect, useMemo, useState, useCallback } from "react";
import { useProcessosDB } from "@/hooks/useProcessosDB";
import { useRefetchOnFocus } from "@/hooks/useRefetchOnFocus";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CircleDot, AlertCircle, ShieldAlert, Download, LineChart, Clock, CheckCircle2, Map as MapIcon, Rocket, Timer, CalendarClock, Loader2, PieChart as PieIcon, BarChart3 } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { toast } from "sonner";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  exportStatusReportPdf,
  exportStatusReportMarkdown,
  exportToXlsx,
  exportToCsv,
  formatDateForFilename,
  type StatusReportPayload,
} from "@/features/processos/lib/exportUtils";
import { RISCO_ALTO_MIN, RISCO_EXTREMO_MIN } from "@/features/processos/lib/bpmoRisco";

type Processo = {
  id: string; nome: string; nivel: string; revisao: number | null;
  diretor: string; dono: string; status: string;
  maturidade?: number; vinculo?: Record<string, number>;
};

const MATRIZ_KEY = "matriz-processos-edits-v1";
const GP_KEY = "gestao-processos-v1";
const MC_ACOES_KEY = "melhoria-acoes-v2";
const MC_RISCOS_KEY = "melhoria-riscos-v2";

function loadLS<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function diasEntre(a?: string, b?: string): number | null {
  if (!a || !b) return null;
  const d1 = new Date(a); const d2 = new Date(b);
  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return null;
  return Math.round((d2.getTime() - d1.getTime()) / 86400000);
}

const STATUS_COLORS: Record<string, string> = {
  "BACKLOG": "bg-muted text-muted-foreground",
  "A INICIAR": "bg-blue-500/15 text-blue-700",
  "MAPEAMENTO AS-IS/TO-BE": "bg-amber-500/15 text-amber-700",
  "MELHORIAS/ ANÁLISE": "bg-purple-500/15 text-purple-700",
  "VALIDAÇÃO INTERNA": "bg-cyan-500/15 text-cyan-700",
  "APROVAÇÃO DIRETORIA": "bg-orange-500/15 text-orange-700",
  "REVISÃO CONCLUÍDA VIGENTE": "bg-emerald-500/15 text-emerald-700",
  "PARALISADO": "bg-red-500/15 text-red-700",
};

const periodos = ["Semanal", "Quinzenal", "Mensal"] as const;
type Periodo = typeof periodos[number];

// ===== Janela de período =====
function startOfWeek(d: Date): Date {
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  const day = x.getDay(); // 0=dom
  const diff = day === 0 ? -6 : 1 - day; // segunda
  x.setDate(x.getDate() + diff);
  return x;
}
function addDays(d: Date, n: number): Date { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function fmtBR(d: Date): string { return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }); }
function fmtBRFull(d: Date): string { return d.toLocaleDateString("pt-BR"); }

type Janela = { start: Date; end: Date; label: string };

function buildOpcoesPeriodo(periodo: Periodo): { value: string; label: string; janela: Janela }[] {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const out: { value: string; label: string; janela: Janela }[] = [];
  if (periodo === "Semanal") {
    const segAtual = startOfWeek(hoje);
    for (let i = 0; i < 12; i++) {
      const start = addDays(segAtual, -7 * i);
      const end = addDays(start, 6);
      out.push({
        value: start.toISOString().slice(0, 10),
        label: `${i === 0 ? "Semana atual · " : ""}${fmtBR(start)} a ${fmtBR(end)}`,
        janela: { start, end, label: `Semana ${fmtBR(start)}–${fmtBR(end)}` },
      });
    }
  } else if (periodo === "Quinzenal") {
    const ref = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    for (let i = 0; i < 6; i++) {
      const mRef = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
      const mes = mRef.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(".", "");
      const q1Start = new Date(mRef.getFullYear(), mRef.getMonth(), 1);
      const q1End = new Date(mRef.getFullYear(), mRef.getMonth(), 15);
      const q2Start = new Date(mRef.getFullYear(), mRef.getMonth(), 16);
      const q2End = new Date(mRef.getFullYear(), mRef.getMonth() + 1, 0);
      out.push({ value: `${q2Start.toISOString().slice(0, 10)}`, label: `Q2 ${mes} (16–${q2End.getDate()})`, janela: { start: q2Start, end: q2End, label: `Q2 ${mes}` } });
      out.push({ value: `${q1Start.toISOString().slice(0, 10)}`, label: `Q1 ${mes} (01–15)`, janela: { start: q1Start, end: q1End, label: `Q1 ${mes}` } });
    }
  } else {
    const ref = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    for (let i = 0; i < 12; i++) {
      const start = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
      const end = new Date(ref.getFullYear(), ref.getMonth() - i + 1, 0);
      const label = start.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
      out.push({ value: start.toISOString().slice(0, 10), label: label.charAt(0).toUpperCase() + label.slice(1), janela: { start, end, label } });
    }
  }
  return out;
}

function inWindow(dateStr: string | undefined | null, j: Janela): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr); if (isNaN(d.getTime())) return false;
  d.setHours(0, 0, 0, 0);
  return d.getTime() >= j.start.getTime() && d.getTime() <= j.end.getTime();
}

function loadGestao(): Record<string, any> {
  try { return JSON.parse(localStorage.getItem(GP_KEY) || "{}"); } catch { return {}; }
}

function farolProcesso(p: Processo, d: any): "verde" | "amarelo" | "vermelho" {
  if (p.status === "PARALISADO") return "vermelho";
  if (d?.riscos?.some((r: any) => (r.impacto || 0) * (r.ocorrencia || 0) >= RISCO_EXTREMO_MIN)) return "vermelho";
  if (d?.riscos?.some((r: any) => (r.impacto || 0) * (r.ocorrencia || 0) >= RISCO_ALTO_MIN)) return "amarelo";
  if ((p.maturidade ?? 0) <= 2 && p.status !== "REVISÃO CONCLUÍDA VIGENTE") return "amarelo";
  return "verde";
}

const FAROL_COLOR = { verde: "bg-emerald-500", amarelo: "bg-amber-500", vermelho: "bg-red-500" };
const FAROL_LABEL = { verde: "On-Track", amarelo: "Alerta", vermelho: "Off-Track" };

export default function StatusReportProcessos() {
  const { data: processos } = useProcessosDB();
  const [gestao, setGestao] = useState<Record<string, any>>({});
  const [mcAcoes, setMcAcoes] = useState<any[]>([]);
  const [mcRiscos, setMcRiscos] = useState<any[]>([]);
  const [periodo, setPeriodo] = useState<Periodo>("Quinzenal");
  const [opcaoPeriodo, setOpcaoPeriodo] = useState<string>("");
  const [diretorFilter, setDiretorFilter] = useState<string>("todos");
  const [statusFilter, setStatusFilter] = useState<string>("todos");

  const opcoesPeriodo = useMemo(() => buildOpcoesPeriodo(periodo), [periodo]);
  // garante uma seleção válida ao trocar a periodicidade
  useEffect(() => {
    if (!opcoesPeriodo.find(o => o.value === opcaoPeriodo)) {
      setOpcaoPeriodo(opcoesPeriodo[0]?.value ?? "");
    }
  }, [opcoesPeriodo, opcaoPeriodo]);
  const janela: Janela = useMemo(
    () => opcoesPeriodo.find(o => o.value === opcaoPeriodo)?.janela ?? opcoesPeriodo[0]?.janela ?? { start: new Date(), end: new Date(), label: "—" },
    [opcoesPeriodo, opcaoPeriodo]
  );

  const recarregarListasLocais = useCallback(() => {
    setGestao(loadGestao());
    setMcAcoes(loadLS<any[]>(MC_ACOES_KEY, []));
    setMcRiscos(loadLS<any[]>(MC_RISCOS_KEY, []));
  }, []);

  useEffect(() => {
    recarregarListasLocais();
  }, [recarregarListasLocais]);

  useRefetchOnFocus(recarregarListasLocais);




  const splitDir = (s?: string) => (s || "").split(/[;,]/).map(x => x.trim()).filter(Boolean);

  const diretores = useMemo(
    () => Array.from(new Set(processos.flatMap(p => splitDir(p.diretor)))).sort(),
    [processos]
  );

  const linhas = useMemo(() => {
    return processos
      .filter(p => diretorFilter === "todos" || splitDir(p.diretor).includes(diretorFilter))
      .filter(p => statusFilter === "todos" || p.status === statusFilter)
      .map(p => {
        const d = gestao[p.id] || {};
        const farol = farolProcesso(p, d);
        const completude = (() => {
          let c = 0;
          if (Object.values(d.escopo || {}).some((v: any) => v && String(v).trim())) c++;
          if (d.problemas?.length) c++;
          if (d.atividades?.length) c++;
          if (d.riscos?.length) c++;
          if (d.asIs?.length) c++;
          if (d.toBe?.length) c++;
          if (d.plano?.length) c++;
          return Math.round((c / 7) * 100);
        })();
        const riscosAltos = (d.riscos || []).filter((r: any) => (r.impacto || 0) * (r.ocorrencia || 0) >= RISCO_ALTO_MIN).length;
        const planosAndamento = (d.plano || []).filter((x: any) => x.status === "Em Andamento").length;
        const planosConcluidos = (d.plano || []).filter((x: any) => x.status === "Concluído").length;
        return { p, d, farol, completude, riscosAltos, planosAndamento, planosConcluidos };
      });
  }, [processos, gestao, diretorFilter, statusFilter]);

  const counts = useMemo(() => ({
    verde: linhas.filter(l => l.farol === "verde").length,
    amarelo: linhas.filter(l => l.farol === "amarelo").length,
    vermelho: linhas.filter(l => l.farol === "vermelho").length,
  }), [linhas]);

  // (lista de processos removida — disponível em Matriz de Processos)


  // Aguardando validação (etapas de validação/aprovação)
  const aguardandoValidacao = useMemo(
    () => linhas
      .map(l => l.p)
      .filter(p => p.status === "VALIDAÇÃO INTERNA" || p.status === "APROVAÇÃO DIRETORIA"),
    [linhas]
  );

  // Riscos críticos (score >= 15) extraídos do gestao por processo
  const riscosCriticos = useMemo(() => {
    const out: { processoId: string; processoNome: string; diretor: string; descricao: string; impacto: number; ocorrencia: number; score: number; responsavel: string }[] = [];
    linhas.forEach(({ p, d }) => {
      (d.riscos || []).forEach((r: any) => {
        const score = (r.impacto || 0) * (r.ocorrencia || 0);
        if (score >= 15) out.push({
          processoId: p.id, processoNome: p.nome, diretor: p.diretor || "—",
          descricao: r.descricao || r.nome || "—",
          impacto: r.impacto || 0, ocorrencia: r.ocorrencia || 0, score,
          responsavel: r.responsavel || "—",
        });
      });
    });
    return out.sort((a, b) => b.score - a.score);
  }, [linhas]);

  // Atividades em atraso (atividades + plano de ação com prazo passado e não concluído)
  // Filtra também pelo período selecionado: considera apenas itens cujo prazo cai dentro da janela.
  const atividadesAtraso = useMemo(() => {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const out: { processoId: string; processoNome: string; descricao: string; responsavel: string; prazoLabel: string; diasAtraso: number; origem: "Atividade" | "Plano de Ação" }[] = [];
    const parse = (v?: string) => { if (!v) return null; const d = new Date(v); return isNaN(d.getTime()) ? null : d; };
    linhas.forEach(({ p, d }) => {
      (d.atividades || []).forEach((a: any) => {
        const prazo = parse(a.prazo);
        if (prazo && prazo < hoje && a.status !== "Concluído" && inWindow(a.prazo, janela)) {
          out.push({ processoId: p.id, processoNome: p.nome, descricao: a.descricao || a.titulo || "—", responsavel: a.responsavel || "—", prazoLabel: a.prazo, diasAtraso: Math.floor((hoje.getTime() - prazo.getTime()) / 86400000), origem: "Atividade" });
        }
      });
      (d.plano || []).forEach((a: any) => {
        const prazo = parse(a.prazo);
        if (prazo && prazo < hoje && a.status !== "Concluído" && inWindow(a.prazo, janela)) {
          out.push({ processoId: p.id, processoNome: p.nome, descricao: a.oQueFazer || "—", responsavel: a.responsavel || "—", prazoLabel: a.prazo, diasAtraso: Math.floor((hoje.getTime() - prazo.getTime()) / 86400000), origem: "Plano de Ação" });
        }
      });
    });
    return out.sort((a, b) => b.diasAtraso - a.diasAtraso);
  }, [linhas, janela]);

  // Séries mensais (últimos 6 meses)
  const meses6 = useMemo(() => {
    const arr: { ym: string; mes: string }[] = [];
    const d = new Date(); d.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      arr.push({ ym: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`, mes: x.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") });
    }
    return arr;
  }, []);

  const ymOf = (v?: string) => { if (!v) return null; const d = new Date(v); if (isNaN(d.getTime())) return null; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };

  const mapeamentoMes = useMemo(() => meses6.map(({ ym, mes }) => {
    let concluidas = 0, planejadas = 0;
    linhas.forEach(({ d }) => {
      [...(d.asIs || []), ...(d.toBe || []), ...(d.atividades || [])].forEach((a: any) => {
        const ymPrazo = ymOf(a.prazo); const ymConcl = ymOf(a.dataConclusao || a.concluidoEm);
        if (ymPrazo === ym) planejadas++;
        if (ymConcl === ym && a.status === "Concluído") concluidas++;
      });
    });
    return { mes, concluidas, planejadas };
  }), [linhas, meses6]);

  const melhoriasMes = useMemo(() => meses6.map(({ ym, mes }) => {
    let concluidas = 0, planejadas = 0;
    linhas.forEach(({ d }) => {
      (d.plano || []).forEach((a: any) => {
        const ymPrazo = ymOf(a.prazo); const ymConcl = ymOf(a.dataConclusao || a.concluidoEm);
        if (ymPrazo === ym) planejadas++;
        if (ymConcl === ym && a.status === "Concluído") concluidas++;
      });
    });
    return { mes, concluidas, planejadas };
  }), [linhas, meses6]);

  const [exporting, setExporting] = useState(false);

  const buildPayload = (): StatusReportPayload => ({
    titulo: "Status Report de Processos — BPMO",
    geradoEm: new Date(),
    periodo: `${periodo} · ${janela.label} (${fmtBRFull(janela.start)}–${fmtBRFull(janela.end)})`,
    filtros: {
      diretor: diretorFilter === "todos" ? "Todos" : diretorFilter,
      status: statusFilter === "todos" ? "Todos" : statusFilter,
    },
    resumo: counts,
    processos: linhas.map(({ p, farol, completude }) => ({
      id: p.id, nome: p.nome, nivel: p.nivel, diretor: p.diretor || "—",
      dono: p.dono || "—", status: p.status, maturidade: p.maturidade ?? "—",
      completude, farol: FAROL_LABEL[farol],
    })),
    aguardandoValidacao: aguardandoValidacao.map(p => ({
      id: p.id, nome: p.nome, diretor: p.diretor || "—", dono: p.dono || "—", status: p.status,
    })),
    riscosCriticos: riscosCriticos.map(r => ({
      processoNome: r.processoNome, diretor: r.diretor, descricao: r.descricao,
      impacto: r.impacto, ocorrencia: r.ocorrencia, score: r.score, responsavel: r.responsavel,
    })),
    atividadesAtraso: atividadesAtraso.map(a => ({
      processoNome: a.processoNome, descricao: a.descricao, responsavel: a.responsavel,
      prazoLabel: a.prazoLabel, diasAtraso: a.diasAtraso, origem: a.origem,
    })),
  });

  const runExport = async (fn: () => void, okMsg: string) => {
    setExporting(true);
    try {
      await Promise.resolve(fn());
      toast.success(okMsg);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao gerar arquivo";
      toast.error(msg);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPdf = () => {
    const date = formatDateForFilename();
    runExport(() => exportStatusReportPdf(buildPayload(), `status-report-processos-${date}.pdf`), "PDF gerado com sucesso");
  };
  const handleExportMd = () => {
    const date = formatDateForFilename();
    runExport(() => exportStatusReportMarkdown(buildPayload(), `status-report-processos-${date}.md`), "Markdown gerado com sucesso");
  };
  const handleExportMatrizXlsx = () => {
    const date = formatDateForFilename();
    runExport(() => exportToXlsx(`matriz-processos-${date}.xlsx`, [{
      name: "Matriz",
      rows: linhas.map(({ p, farol, completude }) => ({
        ID: p.id, Nome: p.nome, Nível: p.nivel, Diretor: p.diretor || "",
        Dono: p.dono || "", Status: p.status, Revisão: p.revisao ?? "",
        Maturidade: p.maturidade ?? "", "KPI Valor": (p as any).kpiValor ?? "",
        Completude: completude, Farol: FAROL_LABEL[farol],
      })),
    }]), "Matriz exportada (XLSX)");
  };
  const handleExportRiscosCsv = () => {
    const date = formatDateForFilename();
    runExport(() => exportToCsv(`riscos-processos-${date}.csv`, riscosCriticos.map(r => ({
      Processo: r.processoNome, Diretor: r.diretor, Risco: r.descricao,
      Impacto: r.impacto, Ocorrência: r.ocorrencia, Score: r.score, Responsável: r.responsavel,
    }))), "Riscos exportados (CSV)");
  };
  const handleExportPlanosXlsx = () => {
    const date = formatDateForFilename();
    const planos = linhas.flatMap(({ p, d }) =>
      (d.plano || []).map((a: any) => ({
        Origem: "Plano de Ação", Processo: p.nome, Diretor: p.diretor || "",
        Ação: a.oQueFazer || "", Justificativa: a.porQue || "",
        Responsável: a.responsavel || "", "Data Prevista": a.prazo || "",
        "Data Conclusão": a.dataConclusao || "", Status: a.status || "",
        "Dias Atraso": (() => {
          const r = diasEntre(a.prazo, a.dataConclusao || new Date().toISOString().slice(0,10));
          return r ?? "";
        })(),
      }))
    );
    const mcRows = mcAcoes.map((a: any) => ({
      Origem: "Melhoria Contínua", Processo: a.processoNome || "", Diretor: a.area || "",
      Ação: a.oQueFazer || "", Justificativa: a.justificativa || "",
      Responsável: a.responsavel || "", "Data Prevista": a.dataPrevista || "",
      "Data Conclusão": a.dataConclusao || "", Status: a.status || "",
      "Dias Atraso": (() => {
        const r = diasEntre(a.dataPrevista, a.dataConclusao || new Date().toISOString().slice(0,10));
        return r ?? "";
      })(),
    }));
    runExport(() => exportToXlsx(`planos-acao-processos-${date}.xlsx`, [
      { name: "Planos de Ação", rows: [...planos, ...mcRows] },
    ]), "Planos de ação exportados (XLSX)");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <LineChart className="h-6 w-6 text-primary" /> Status Report de Processos
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Período: <span className="font-medium text-foreground">{periodo} · {janela.label}</span><Explicacao id="processos.status-report-processos.periodo" />
            <span className="text-muted-foreground/80"> ({fmtBRFull(janela.start)} a {fmtBRFull(janela.end)})</span>
            <span className="mx-2">·</span>
            Gerado em <span className="font-medium text-foreground">{new Date().toLocaleDateString("pt-BR")}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-border p-0.5 bg-background">
            {periodos.map(p => (
              <button key={p} onClick={() => setPeriodo(p)} className={`h-8 px-3 text-sm rounded ${periodo === p ? "bg-foreground text-background" : "text-muted-foreground"}`}>{p}</button>
            ))}
          </div>
          <Select value={opcaoPeriodo} onValueChange={setOpcaoPeriodo}>
            <SelectTrigger className="w-[240px] h-9"><SelectValue placeholder="Selecione o período" /></SelectTrigger>
            <SelectContent className="max-h-[320px]">
              {opcoesPeriodo.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2" disabled={exporting}>
                {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuItem onClick={handleExportPdf}>Gerar PDF (Status Report)</DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportMd}>Exportar Markdown (.md)</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportMatrizXlsx}>Matriz filtrada (XLSX)</DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportRiscosCsv}>Riscos críticos (CSV)</DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportPlanosXlsx}>Planos de ação (XLSX)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Semáforo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-5 flex items-center justify-between">
          <div><div className="flex items-center gap-2 text-emerald-700"><CircleDot className="h-4 w-4" /><span className="font-semibold">On-Track</span><Explicacao id="processos.status-report-processos.farol-on-track" /></div><p className="text-xs text-muted-foreground mt-1">Mapeamento sem desvios</p></div>
          <div className="text-3xl font-semibold tabular-nums text-emerald-700">{counts.verde}</div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-5 flex items-center justify-between">
          <div><div className="flex items-center gap-2 text-amber-700"><AlertCircle className="h-4 w-4" /><span className="font-semibold">Alerta</span><Explicacao id="processos.status-report-processos.farol-alerta" /></div><p className="text-xs text-muted-foreground mt-1">Riscos altos ou maturidade baixa</p></div>
          <div className="text-3xl font-semibold tabular-nums text-amber-700">{counts.amarelo}</div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-red-500"><CardContent className="p-5 flex items-center justify-between">
          <div><div className="flex items-center gap-2 text-red-700"><ShieldAlert className="h-4 w-4" /><span className="font-semibold">Off-Track</span><Explicacao id="processos.status-report-processos.farol-off-track" /></div><p className="text-xs text-muted-foreground mt-1">Paralisados ou riscos extremos</p></div>
          <div className="text-3xl font-semibold tabular-nums text-red-700">{counts.vermelho}</div>
        </CardContent></Card>
      </div>

      {/* Filtros */}
      <Card><CardContent className="p-4 flex flex-wrap gap-3">
        <Select value={diretorFilter} onValueChange={setDiretorFilter}>
          <SelectTrigger className="w-[220px]"><SelectValue placeholder="Diretor" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os diretores</SelectItem>
            {diretores.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[260px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os status</SelectItem>
            {Object.keys(STATUS_COLORS).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </CardContent></Card>

      {/* === Indicadores visuais === */}
      <IndicadoresGraficos
        counts={counts}
        linhas={linhas}
        riscosCriticos={riscosCriticos}
        atividadesAtraso={atividadesAtraso}
      />


      {/* === BPMO · Status & Descolamento (Melhoria Contínua + Plano de Ação + Matriz de Riscos) === */}
      <MelhoriaIndicadores
        acoes={useMemo(() => {
          const mc = (mcAcoes || []).map(a => ({ ...a, _origem: "Melhoria Contínua" }));
          const planos: any[] = [];
          linhas.forEach(({ p, d }) => {
            (d.plano || []).forEach((a: any) => planos.push({
              id: `plano-${p.id}-${a.id}`,
              oQueFazer: a.oQueFazer,
              area: p.diretor || "—",
              responsavel: a.responsavel,
              dataPrevista: a.prazo,
              dataConclusao: a.dataConclusao,
              status: a.status,
              statusChangedAt: a.statusChangedAt,
              processoNome: p.nome,
              _origem: "Plano de Ação",
            }));
          });
          return [...mc, ...planos];
        }, [mcAcoes, linhas])}
        riscos={useMemo(() => {
          const mc = (mcRiscos || []).map(r => ({ ...r, _origem: "Melhoria Contínua" }));
          const bpmo: any[] = [];
          linhas.forEach(({ p, d }) => {
            (d.riscos || []).forEach((r: any) => bpmo.push({
              id: `risco-${p.id}-${r.id}`,
              risco: r.nome || r.descricao,
              natureza: r.natureza,
              tipo: r.tipo,
              impacto: r.impacto,
              probabilidade: r.ocorrencia,
              prazo: r.prazo,
              dataConclusao: r.dataConclusao,
              status: r.status,
              statusChangedAt: r.statusChangedAt,
              responsavel: r.responsavel,
              processoNome: p.nome,
              _origem: "Matriz de Riscos",
            }));
          });
          return [...mc, ...bpmo];
        }, [mcRiscos, linhas])}
      />

      {/* === Riscos críticos === */}
      <Card className="border-red-200">
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2 text-red-700">
            <ShieldAlert className="h-4 w-4" /> Riscos Críticos <Explicacao id="processos.status-report-processos.riscos-criticos" />
            <Badge variant="outline" className="ml-2 text-xs">{riscosCriticos.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {riscosCriticos.length === 0 ? (
            <div className="text-sm text-muted-foreground p-6 text-center">Nenhum risco crítico identificado no período.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Processo</TableHead>
                  <TableHead className="min-w-[260px]">Risco</TableHead>
                  <TableHead className="w-[80px]">Imp.</TableHead>
                  <TableHead className="w-[80px]">Ocorr.</TableHead>
                  <TableHead className="w-[80px]"><span className="inline-flex items-center gap-1">Score<Explicacao id="processos.status-report-processos.coluna-score" /></span></TableHead>
                  <TableHead className="w-[160px]">Responsável</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riscosCriticos.map((r, i) => (
                  <TableRow key={`${r.processoId}-${i}`}>
                    <TableCell className="text-sm font-medium">{r.processoNome}<div className="text-[11px] text-muted-foreground">{r.diretor}</div></TableCell>
                    <TableCell className="text-sm">{r.descricao || "—"}</TableCell>
                    <TableCell className="tabular-nums text-sm">{r.impacto}</TableCell>
                    <TableCell className="tabular-nums text-sm">{r.ocorrencia}</TableCell>
                    <TableCell><Badge className="bg-red-500/15 text-red-700 tabular-nums">{r.score}</Badge></TableCell>
                    <TableCell className="text-sm">{r.responsavel || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* === Atividades em Atraso === */}
      <Card className="border-amber-200">
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2 text-amber-700">
            <Clock className="h-4 w-4" /> Atividades em Atraso <span className="text-[11px] font-normal text-muted-foreground">· prazos no período</span><Explicacao id="processos.status-report-processos.atrasos" />
            <Badge variant="outline" className="ml-2 text-xs">{atividadesAtraso.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {atividadesAtraso.length === 0 ? (
            <div className="text-sm text-muted-foreground p-6 text-center">Nenhuma atividade em atraso com prazo dentro do período selecionado.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Processo</TableHead>
                  <TableHead className="min-w-[280px]">Atividade / Ação</TableHead>
                  <TableHead className="w-[140px]">Responsável</TableHead>
                  <TableHead className="w-[120px]">Prazo</TableHead>
                  <TableHead className="w-[100px]"><span className="inline-flex items-center gap-1">Atraso<Explicacao id="processos.status-report-processos.coluna-atraso" /></span></TableHead>
                  <TableHead className="w-[120px]">Origem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {atividadesAtraso.map((a, i) => (
                  <TableRow key={`${a.processoId}-${a.origem}-${i}`}>
                    <TableCell className="text-sm font-medium">{a.processoNome}</TableCell>
                    <TableCell className="text-sm">{a.descricao || "—"}</TableCell>
                    <TableCell className="text-sm">{a.responsavel || "—"}</TableCell>
                    <TableCell className="text-sm tabular-nums">{a.prazoLabel}</TableCell>
                    <TableCell className="text-sm tabular-nums text-red-700 font-medium">{a.diasAtraso}d</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{a.origem}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* === Aguardando Validação === */}
      <Card className="border-cyan-200">
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2 text-cyan-700">
            <CheckCircle2 className="h-4 w-4" /> Processos Aguardando Validação <Explicacao id="processos.status-report-processos.aguardando-validacao" />
            <Badge variant="outline" className="ml-2 text-xs">{aguardandoValidacao.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {aguardandoValidacao.length === 0 ? (
            <div className="text-sm text-muted-foreground p-6 text-center">Nenhum processo na fila de validação.</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[280px]">Processo</TableHead>
                  <TableHead className="w-[180px]">Diretor</TableHead>
                  <TableHead className="w-[180px]">Dono</TableHead>
                  <TableHead className="w-[220px]">Etapa</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {aguardandoValidacao.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm font-medium">{p.nome}<div className="text-[11px] text-muted-foreground">{p.nivel}</div></TableCell>
                    <TableCell className="text-sm">{p.diretor || "—"}</TableCell>
                    <TableCell className="text-sm">{p.dono || "—"}</TableCell>
                    <TableCell><Badge className={STATUS_COLORS[p.status] || "bg-muted"}>{p.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* === Mapeamento mês a mês === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base flex items-center gap-2"><MapIcon className="h-4 w-4 text-primary" /> Mapeamento mês a mês<Explicacao id="processos.status-report-processos.mapeamento-mes" /></CardTitle>
            <p className="text-xs text-muted-foreground">Atividades de mapeamento concluídas por mês (últimos 6 meses).</p>
          </CardHeader>
          <CardContent>
            <MonthlyBars data={mapeamentoMes} accent="bg-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base flex items-center gap-2"><Rocket className="h-4 w-4 text-emerald-600" /> Implantação de Melhorias mês a mês<Explicacao id="processos.status-report-processos.melhorias-mes" /></CardTitle>
            <p className="text-xs text-muted-foreground">Ações do plano de melhoria concluídas por mês (últimos 6 meses).</p>
          </CardHeader>
          <CardContent>
            <MonthlyBars data={melhoriasMes} accent="bg-emerald-500" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ====== Helpers / sub-components ======

function MonthlyBars({ data, accent }: { data: { mes: string; concluidas: number; planejadas: number }[]; accent: string }) {
  const totalConcluidas = data.reduce((s, d) => s + d.concluidas, 0);
  const totalPlanejadas = data.reduce((s, d) => s + d.planejadas, 0);
  const accentColor = accent.includes("emerald") ? "hsl(160 84% 39%)" : "hsl(var(--primary))";
  return (
    <div className="space-y-2">
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
            <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
            <Bar dataKey="planejadas" name="Planejadas" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="concluidas" name="Concluídas" fill={accentColor} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-end text-xs text-muted-foreground border-t pt-2">
        <div className="tabular-nums font-medium text-foreground">
          Total: {totalConcluidas}/{totalPlanejadas} ({totalPlanejadas ? Math.round((totalConcluidas / totalPlanejadas) * 100) : 0}%)
        </div>
      </div>
    </div>
  );
}

function IndicadoresGraficos({ counts, linhas, riscosCriticos, atividadesAtraso }: {
  counts: { verde: number; amarelo: number; vermelho: number };
  linhas: Array<{ p: Processo; farol: "verde" | "amarelo" | "vermelho" }>;
  riscosCriticos: Array<{ score: number; processoNome: string }>;
  atividadesAtraso: Array<{ origem: string; diasAtraso: number }>;
}) {
  const semaforoData = [
    { name: "On-Track", value: counts.verde, color: "hsl(160 84% 39%)" },
    { name: "Alerta", value: counts.amarelo, color: "hsl(38 92% 50%)" },
    { name: "Off-Track", value: counts.vermelho, color: "hsl(0 84% 60%)" },
  ].filter(d => d.value > 0);
  const total = counts.verde + counts.amarelo + counts.vermelho;

  const porStatus = useMemo(() => {
    const m = new Map<string, number>();
    linhas.forEach(({ p }) => m.set(p.status || "—", (m.get(p.status || "—") || 0) + 1));
    return Array.from(m, ([status, qtd]) => ({ status: status.length > 22 ? status.slice(0, 20) + "…" : status, qtd })).sort((a, b) => b.qtd - a.qtd);
  }, [linhas]);

  const porDiretor = useMemo(() => {
    const split = (s?: string) => (s || "").split(/[;,]/).map(x => x.trim()).filter(Boolean);
    const m = new Map<string, number>();
    linhas.forEach(({ p }) => {
      const ds = split(p.diretor);
      if (ds.length === 0) m.set("Sem diretor", (m.get("Sem diretor") || 0) + 1);
      else ds.forEach(d => m.set(d, (m.get(d) || 0) + 1));
    });
    return Array.from(m, ([diretor, qtd]) => ({ diretor, qtd })).sort((a, b) => b.qtd - a.qtd).slice(0, 8);
  }, [linhas]);

  const atrasoPorOrigem = useMemo(() => {
    const m = new Map<string, { qtd: number; soma: number }>();
    atividadesAtraso.forEach(a => {
      const cur = m.get(a.origem) || { qtd: 0, soma: 0 };
      cur.qtd++; cur.soma += a.diasAtraso;
      m.set(a.origem, cur);
    });
    return Array.from(m, ([origem, v]) => ({ origem, qtd: v.qtd, media: Math.round(v.soma / Math.max(1, v.qtd)) }));
  }, [atividadesAtraso]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2"><PieIcon className="h-4 w-4 text-primary" /> Distribuição de Farol<Explicacao id="processos.status-report-processos.grafico-farol" /></CardTitle>
          <p className="text-xs text-muted-foreground">Semáforo dos processos filtrados ({total} total).</p>
        </CardHeader>
        <CardContent className="h-56">
          {total === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Sem dados.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={semaforoData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={70} paddingAngle={2}>
                  {semaforoData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> Processos por Status<Explicacao id="processos.status-report-processos.grafico-status" /></CardTitle>
          <p className="text-xs text-muted-foreground">Distribuição por etapa do ciclo.</p>
        </CardHeader>
        <CardContent className="h-56">
          {porStatus.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Sem dados.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porStatus} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="status" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} width={140} axisLine={false} tickLine={false} />
                <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="qtd" name="Processos" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-indigo-600" /> Processos por Diretor<Explicacao id="processos.status-report-processos.grafico-diretor" /></CardTitle>
          <p className="text-xs text-muted-foreground">Top 8 diretores por volume.</p>
        </CardHeader>
        <CardContent className="h-56">
          {porDiretor.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Sem dados.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porDiretor} margin={{ top: 4, right: 8, left: -16, bottom: 36 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="diretor" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} angle={-30} textAnchor="end" interval={0} height={56} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="qtd" name="Processos" fill="hsl(238 75% 60%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {(riscosCriticos.length > 0 || atrasoPorOrigem.length > 0) && (
        <Card className="lg:col-span-3">
          <CardHeader className="py-3">
            <CardTitle className="text-base flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-rose-600" /> Riscos & Atrasos<Explicacao id="processos.status-report-processos.grafico-riscos-atrasos" /></CardTitle>
            <p className="text-xs text-muted-foreground">Riscos críticos por score e atrasos por origem.</p>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riscosCriticos.slice(0, 8).map(r => ({ nome: r.processoNome.length > 18 ? r.processoNome.slice(0, 16) + "…" : r.processoNome, score: r.score }))} margin={{ top: 4, right: 8, left: -16, bottom: 36 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="nome" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} angle={-30} textAnchor="end" interval={0} height={56} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
                  <Bar dataKey="score" name="Score (I×O)" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={atrasoPorOrigem} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="origem" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip shared={false} contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid hsl(var(--border))" }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                  <Bar dataKey="qtd" name="Qtd. atrasos" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="media" name="Média (dias)" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function classifNivelBPMO(impacto?: number, probabilidade?: number): { score: number; nivel: "Baixo" | "Moderado" | "Alto" | "Extremo" | "—"; color: string } {
  if (!impacto || !probabilidade) return { score: 0, nivel: "—", color: "bg-muted text-muted-foreground" };
  const score = impacto * probabilidade;
  if (score >= 15) return { score, nivel: "Extremo", color: "bg-rose-500/15 text-rose-700 border-rose-200" };
  if (score >= 8)  return { score, nivel: "Alto",    color: "bg-orange-500/15 text-orange-700 border-orange-200" };
  if (score >= 4)  return { score, nivel: "Moderado", color: "bg-amber-500/15 text-amber-700 border-amber-200" };
  return { score, nivel: "Baixo", color: "bg-emerald-500/15 text-emerald-700 border-emerald-200" };
}

function MelhoriaIndicadores({ acoes, riscos }: { acoes: any[]; riscos: any[] }) {
  const hoje = new Date().toISOString().slice(0, 10);
  const isAbertoAcao = (s: string) => s !== "Concluído" && s !== "Cancelado";
  const isAbertoRisco = (s: string) => s !== "Mitigado" && s !== "Aceito";

  const acoesIdx = acoes.map(a => {
    const aberto = isAbertoAcao(a.status);
    const refConc = a.dataConclusao ?? (aberto ? hoje : undefined);
    const descol = diasEntre(a.dataPrevista, refConc);
    const tempoStatus = diasEntre(a.statusChangedAt, hoje);
    return { ...a, descol, tempoStatus, aberto };
  });
  const riscosIdx = riscos.map(r => {
    const aberto = isAbertoRisco(r.status);
    const refConc = r.dataConclusao ?? (aberto ? hoje : undefined);
    const descol = diasEntre(r.prazo, refConc);
    const tempoStatus = diasEntre(r.statusChangedAt, hoje);
    const c = classifNivelBPMO(typeof r.impacto === "number" ? r.impacto : undefined, typeof r.probabilidade === "number" ? r.probabilidade : undefined);
    return { ...r, descol, tempoStatus, aberto, _nivel: c.nivel, _score: c.score, _color: c.color };
  });

  const atrasadasAcoes = acoesIdx.filter(a => a.descol != null && a.descol > 0 && a.aberto).sort((a, b) => b.descol - a.descol);
  const atrasadosRiscos = riscosIdx.filter(r => r.descol != null && r.descol > 0 && r.aberto).sort((a, b) => b.descol - a.descol);
  const paradasAcoes = acoesIdx.filter(a => a.aberto && a.tempoStatus != null && a.tempoStatus >= 30).sort((a, b) => b.tempoStatus - a.tempoStatus);
  const riscosCriticosBPMO = riscosIdx
    .filter(r => r.aberto && (r._nivel === "Alto" || r._nivel === "Extremo"))
    .sort((a, b) => b._score - a._score);
  const totalExtremos = riscosCriticosBPMO.filter(r => r._nivel === "Extremo").length;
  const totalAltos = riscosCriticosBPMO.filter(r => r._nivel === "Alto").length;

  const totalAbertas = acoesIdx.filter(a => a.aberto).length;
  const totalRiscosAbertos = riscosIdx.filter(r => r.aberto).length;
  const mediaDescolAcoes = atrasadasAcoes.length ? Math.round(atrasadasAcoes.reduce((s, a) => s + a.descol, 0) / atrasadasAcoes.length) : 0;


  return (
    <Card className="border-indigo-200">
      <CardHeader className="py-3">
        <CardTitle className="text-base flex items-center gap-2 text-indigo-700">
          <CalendarClock className="h-4 w-4" /> Status & Descolamento de Datas <Explicacao id="processos.status-report-processos.descolamento" />
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Consolidado de Melhoria Contínua, Plano de Ação e Matriz de Riscos: tempo no status atual e descolamento entre data prevista e conclusão (positivo = atraso, negativo = adiantado).
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="rounded-lg border p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">Ações em aberto<Explicacao id="processos.status-report-processos.kpi-acoes-abertas" /></div>
            <div className="text-2xl font-semibold tabular-nums">{totalAbertas}</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">Ações atrasadas<Explicacao id="processos.status-report-processos.kpi-acoes-atrasadas" /></div>
            <div className="text-2xl font-semibold tabular-nums text-red-700">{atrasadasAcoes.length}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Descol. médio: <span className="tabular-nums">+{mediaDescolAcoes}d</span></div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">Riscos em aberto<Explicacao id="processos.status-report-processos.kpi-riscos-abertos" /></div>
            <div className="text-2xl font-semibold tabular-nums">{totalRiscosAbertos}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Atrasados: <span className="tabular-nums text-red-700">{atrasadosRiscos.length}</span></div>
          </div>
          <div className="rounded-lg border p-3 border-rose-200 bg-rose-50/40">
            <div className="text-[11px] uppercase tracking-wider text-rose-700 flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> Riscos Extremos / Altos<Explicacao id="processos.status-report-processos.kpi-riscos-extremos-altos" /></div>
            <div className="text-2xl font-semibold tabular-nums text-rose-700">{totalExtremos + totalAltos}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Extremos: <span className="tabular-nums text-rose-700">{totalExtremos}</span> · Altos: <span className="tabular-nums text-orange-700">{totalAltos}</span></div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Timer className="h-3 w-3" /> Paradas ≥ 30d<Explicacao id="processos.status-report-processos.kpi-paradas" /></div>
            <div className="text-2xl font-semibold tabular-nums text-amber-700">{paradasAcoes.length}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">Sem mudança de status</div>
          </div>
        </div>

        {riscosCriticosBPMO.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
              <ShieldAlert className="h-3 w-3 text-rose-700" /> Riscos Extremos & Altos do BPMO (I × P ≥ 8) <Explicacao id="processos.status-report-processos.tabela-riscos-bpmo" />
            </div>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Processo · Risco</TableHead>
                    <TableHead className="w-[110px]">Natureza</TableHead>
                    <TableHead className="w-[140px]">Tipo</TableHead>
                    <TableHead className="w-[140px]"><span className="inline-flex items-center gap-1">Classificação<Explicacao id="processos.status-report-processos.coluna-classificacao" /></span></TableHead>
                    <TableHead className="w-[120px]">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {riscosCriticosBPMO.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs">
                        <div className="font-medium">{r.risco}</div>
                        <div className="text-[10px] text-muted-foreground">{r.processoNome} · {r.responsavel || "—"}</div>
                      </TableCell>
                      <TableCell className="text-xs">{r.natureza || "—"}</TableCell>
                      <TableCell className="text-xs">{r.tipo || "—"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] ${r._color}`}>
                          {r._nivel} <span className="ml-1 tabular-nums opacity-70">({r.impacto}×{r.probabilidade}={r._score})</span>
                        </Badge>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{r.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Clock className="h-3 w-3" /> Top ações atrasadas<Explicacao id="processos.status-report-processos.tabela-acoes-atrasadas" /></div>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ação</TableHead>
                    <TableHead className="w-[120px]"><span className="inline-flex items-center gap-1">Origem<Explicacao id="processos.status-report-processos.coluna-origem-acao" /></span></TableHead>
                    <TableHead className="w-[110px]">Status</TableHead>
                    <TableHead className="w-[80px]">Δ dias</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atrasadasAcoes.slice(0, 8).map(a => (
                    <TableRow key={a.id}>
                      <TableCell className="text-xs">
                        <div className="font-medium">{a.oQueFazer}</div>
                        <div className="text-[10px] text-muted-foreground">{a.area} · {a.responsavel || "—"} · prev. {a.dataPrevista}</div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{a._origem || "—"}</Badge></TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{a.status}</Badge></TableCell>
                      <TableCell className="tabular-nums text-xs text-red-700 font-medium">+{a.descol}d</TableCell>
                    </TableRow>
                  ))}
                  {atrasadasAcoes.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="text-center text-xs text-muted-foreground py-4">Sem atrasos.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Timer className="h-3 w-3" /> Ações paradas há mais tempo (sem mudar de status)<Explicacao id="processos.status-report-processos.tabela-acoes-paradas" /></div>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ação</TableHead>
                    <TableHead className="w-[110px]">Status</TableHead>
                    <TableHead className="w-[90px]"><span className="inline-flex items-center gap-1">Há<Explicacao id="processos.status-report-processos.coluna-ha" /></span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paradasAcoes.slice(0, 6).map(a => (
                    <TableRow key={a.id}>
                      <TableCell className="text-xs">
                        <div className="font-medium">{a.oQueFazer}</div>
                        <div className="text-[10px] text-muted-foreground">{a.area} · desde {a.statusChangedAt}</div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{a.status}</Badge></TableCell>
                      <TableCell className="tabular-nums text-xs text-amber-700 font-medium">{a.tempoStatus}d</TableCell>
                    </TableRow>
                  ))}
                  {paradasAcoes.length === 0 && (
                    <TableRow><TableCell colSpan={3} className="text-center text-xs text-muted-foreground py-4">Nenhuma ação parada há 30 dias ou mais.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {atrasadosRiscos.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> Riscos com prazo de mitigação estourado<Explicacao id="processos.status-report-processos.tabela-riscos-atrasados" /></div>
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Processo · Risco</TableHead>
                    <TableHead className="w-[140px]">Origem</TableHead>
                    <TableHead className="w-[120px]">Status</TableHead>
                    <TableHead className="w-[80px]">Δ dias</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atrasadosRiscos.slice(0, 8).map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs">
                        <div className="font-medium">{r.risco}</div>
                        <div className="text-[10px] text-muted-foreground">{r.processoNome} · prazo {r.prazo}</div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{r._origem || "—"}</Badge></TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{r.status}</Badge></TableCell>
                      <TableCell className="tabular-nums text-xs text-red-700 font-medium">+{r.descol}d</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

