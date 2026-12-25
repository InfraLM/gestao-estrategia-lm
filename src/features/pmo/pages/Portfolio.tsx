import PortfolioVinculos from "@/components/PortfolioVinculos";
import { Fragment, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, LayoutList, Columns3, Search, X, Edit, Eye, Archive, ChevronDown, ChevronRight, Layers, ChevronUp, UserCog } from "lucide-react";
import { type Projeto, type CategoriaEstrategica, objetivosBSC, okrs, categoriasEstrategicas } from "@/data/mockData";
import { useProjetosDB } from "@/hooks/useProjetosDB";
import BaseSubmissaoIA from "@/components/BaseSubmissaoIA";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Submissao from "@/features/pmo/pages/Submissao";
import { BCBadge, ClassBadge, StatusBadge, WaveBadge } from "@/components/badges";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const objetivoOpts = objetivosBSC.map(o => ({ value: o.id, label: `${o.id} · ${o.nome}` }));
const krOpts = okrs.flatMap(o => o.krs).map(kr => ({ value: kr.id, label: `${kr.id} · ${kr.nome}` }));

const waveOpts: Projeto["wave"][] = ["W1","W2","W3"];
const classOpts: Projeto["classificacao"][] = ["Institucional","Melhoria Contínua","Melhoria Contínua com EPP","Novo Produto"];
const statusOpts: Projeto["status"][] = ["Backlog","A Iniciar","Em Andamento","Validação","Encerramento","Concluído","Pausado","Atrasado","Cancelado","Em Avaliação"];
const bcOpts: Projeto["statusBC"][] = ["Em Revisão","BC em Construção","Ativo EPP","Projeto Concluído","BC não aplicável","Sem BC","Adiado","Validado"];
const categoriaOpts: CategoriaEstrategica[] = categoriasEstrategicas.map(c => c.id);
const categoriaTooltip: Record<CategoriaEstrategica, string> = Object.fromEntries(
  categoriasEstrategicas.map(c => [c.id, `${c.descricao}\nCritério: ${c.criterio}`])
) as Record<CategoriaEstrategica, string>;
const categoriaCor: Record<CategoriaEstrategica, string> = {
  "Crescimento de Receita": "bg-emerald-100 text-emerald-800 border-emerald-300",
  "Retenção e Experiência do Aluno": "bg-violet-100 text-violet-800 border-violet-300",
  "Eficiência e Escala Operacional": "bg-sky-100 text-sky-800 border-sky-300",
  "Fundação Tecnológica e Dados": "bg-slate-100 text-slate-800 border-slate-300",
  "Marca e Posicionamento": "bg-amber-100 text-amber-800 border-amber-300",
  "Conformidade e Sustentabilidade": "bg-rose-100 text-rose-800 border-rose-300",
};
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from '@/integrations/supabase/client';
import { useBaseOrganizacional } from '@/hooks/useBaseOrganizacional';
import { useModuleAccess } from '@/hooks/useModuleAccess';
import PessoaSelect from '@/components/estrutura/PessoaSelect';
import { Explicacao } from "@/components/ajuda/Explicacao";
import { useCadeirasPortfolio } from "@/features/pmo/hooks/useCadeirasPortfolio";
import { passaFiltroCadeira } from "@/features/pmo/lib/cadeiraPortfolio";

const statusCols: Projeto["status"][] = ["Backlog", "A Iniciar", "Em Andamento", "Validação", "Encerramento", "Concluído"];

export default function Portfolio() {
  
  const [view, setView] = useState<"tabela" | "kanban">("tabela");
  const [submitOpen, setSubmitOpen] = useState(false);
  const { data: initial, referencias, usingDB, refetch } = useProjetosDB();
  const org = useBaseOrganizacional();
  const cad = useCadeirasPortfolio();
  const access = useModuleAccess();
  const podeResponsavel = usingDB && access.canWrite('pmo');
  const [salvandoResponsavel, setSalvandoResponsavel] = useState<string | null>(null);
  const [responsaveisDraft, setResponsaveisDraft] = useState<{ diretor: string | null; gerente: string | null } | null>(null);
  const diretores = [...new Set([...org.diretorio.pessoas.filter(p => p.ativo).map(p => p.nome), ...initial.map(p => p.diretor)])];
  const salvarResponsaveis = async (codigo: string, patch: { diretor_pessoa_id?: string | null; gerente_pessoa_id?: string | null }) => {
    const ref = referencias[codigo];
    if (!ref || !podeResponsavel || salvandoResponsavel) return false;
    setSalvandoResponsavel(codigo);
    try {
      const { data: row, error } = await supabase.from('projetos').update(patch).eq('id', ref.uuid).select('id').single();
      if (error || !row) throw error ?? new Error('Não foi possível salvar o responsável.');
      await refetch(); toast.success('Responsáveis salvos; cadeira principal e textos originais preservados'); return true;
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Não foi possível salvar o responsável.'); return false; }
    finally { setSalvandoResponsavel(null); }
  };

  const [data, setData] = useState<Projeto[]>([]);
  useEffect(() => { setData(initial); }, [initial]);
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const filterObjetivo = searchParams.get("objetivo");
  const [filterWave, setFilterWave] = useState<string[]>([]);
  const [filterClass, setFilterClass] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [filterDir, setFilterDir] = useState<string[]>([]);
  const [filterPeriodo, setFilterPeriodo] = useState<string[]>([]);
  const [filterCategoria, setFilterCategoria] = useState<string[]>([]);
  const [filterCadeira, setFilterCadeira] = useState<string[]>([]);
  const [editing, setEditing] = useState<Projeto | null>(null);
  useEffect(() => { setResponsaveisDraft(editing ? {diretor: referencias[editing.id]?.diretor ?? null, gerente: referencias[editing.id]?.gerente ?? null} : null); }, [editing?.id]);
  const [groupBy, setGroupBy] = useState<"none" | "wave" | "periodo" | "diretor" | "classificacao" | "categoria" | "status" | "statusBC">("none");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggleGroup = (k: string) => setCollapsed(c => ({ ...c, [k]: !c[k] }));

  const columns = ["ID","Projeto","Diretor","Classif.","Categoria","Wave","Objetivos","KRs","Status BC","Período","Budget","Status","ICE",""] as const;
  const defaultWidths = [70, 240, 180, 160, 200, 100, 160, 140, 140, 130, 120, 130, 110, 100];
  const ajudaColuna: Record<string, string> = {
    "Classif.": "pmo.portfolio.classificacao", Categoria: "pmo.portfolio.categoria", Wave: "pmo.portfolio.wave",
    Objetivos: "pmo.portfolio.objetivos", KRs: "pmo.portfolio.krs", "Status BC": "pmo.portfolio.status-bc",
    "Período": "pmo.portfolio.periodo", Budget: "pmo.portfolio.budget", Status: "pmo.portfolio.status", ICE: "pmo.portfolio.ice",
  };
  const [colWidths, setColWidths] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("portfolio.colWidths");
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr) && arr.length === defaultWidths.length) return arr;
      }
    } catch {}
    return defaultWidths;
  });
  const startResize = (i: number, e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = colWidths[i];
    const onMove = (ev: MouseEvent) => {
      const next = Math.max(60, startW + (ev.clientX - startX));
      setColWidths(w => { const c = [...w]; c[i] = next; return c; });
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      setColWidths(w => { try { localStorage.setItem("portfolio.colWidths", JSON.stringify(w)); } catch {} return w; });
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const updateProject = (id: string, patch: Partial<Projeto>) => {
    setData(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));
    toast.success(`${id} atualizado`);
  };


  // Build available year/semester options from project periods
  const periodoOptions = useMemo(() => {
    const set = new Set<string>();
    data.forEach(p => {
      const parse = (s: string) => {
        const [y, sem] = s.split("/");
        return { y: parseInt(y), s: parseInt(sem) };
      };
      const a = parse(p.inicio), b = parse(p.termino);
      for (let y = a.y; y <= b.y; y++) {
        const sStart = y === a.y ? a.s : 1;
        const sEnd = y === b.y ? b.s : 2;
        for (let s = sStart; s <= sEnd; s++) set.add(`${y}/${s}`);
      }
    });
    return Array.from(set).sort();
  }, [data]);

  const isInPeriodo = (p: Projeto, periodo: string) => {
    const [py, ps] = periodo.split("/").map(Number);
    const [iy, is] = p.inicio.split("/").map(Number);
    const [ty, ts] = p.termino.split("/").map(Number);
    const target = py * 2 + ps;
    return iy * 2 + is <= target && target <= ty * 2 + ts;
  };

  const filtered = useMemo(() => {
    const list = data.filter(p =>
      (!search || p.nome.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase())) &&
      (!filterWave.length || filterWave.includes(p.wave)) &&
      (!filterClass.length || filterClass.includes(p.classificacao)) &&
      (!filterStatus.length || filterStatus.includes(p.status)) &&
      (!filterDir.length || filterDir.includes(p.diretor)) &&
      passaFiltroCadeira(cad.porCodigo[p.id], filterCadeira) &&
      (!filterCategoria.length || (p.categoria && filterCategoria.includes(p.categoria))) &&
      (!filterPeriodo.length || filterPeriodo.some(per => isInPeriodo(p, per))) &&
      (!filterObjetivo || (p.objetivos ?? []).includes(filterObjetivo))
    );
    // Rank: when periodo filter is active, sort by ICE desc (priority within period)
    if (filterPeriodo.length) {
      return [...list].sort((a, b) => b.ice - a.ice);
    }
    return list;
  }, [data, search, filterWave, filterClass, filterStatus, filterDir, filterCadeira, cad.porCodigo, filterCategoria, filterPeriodo, filterObjetivo]);

  const grouped = useMemo<{ key: string; items: Projeto[] }[]>(() => {
    if (groupBy === "none") return [{ key: "", items: filtered }];
    const map = new Map<string, Projeto[]>();
    const push = (k: string, p: Projeto) => { if (!map.has(k)) map.set(k, []); map.get(k)!.push(p); };
    filtered.forEach(p => {
      if (groupBy === "periodo") {
        const [iy, is] = p.inicio.split("/").map(Number);
        const [ty, ts] = p.termino.split("/").map(Number);
        const seen = new Set<string>();
        for (let y = iy; y <= ty; y++) {
          const sStart = y === iy ? is : 1;
          const sEnd = y === ty ? ts : 2;
          for (let s = sStart; s <= sEnd; s++) {
            const k = `${y}/${s}`;
            if (!seen.has(k)) { seen.add(k); push(k, p); }
          }
        }
      } else {
        push(String(p[groupBy as keyof Projeto] ?? "—"), p);
      }
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, items]) => ({ key, items: [...items].sort((a, b) => b.ice - a.ice) }));
  }, [filtered, groupBy]);


  const clearAll = () => { setSearch(""); setFilterWave([]); setFilterClass([]); setFilterStatus([]); setFilterDir([]); setFilterCadeira([]); setFilterPeriodo([]); setFilterCategoria([]); };

  const toggle = (arr: string[], v: string, set: (v: string[]) => void) =>
    set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

  return (
    <div className="space-y-5">
      <BaseSubmissaoIA modulo="pmo" titulo="Atualizar portfólio de projetos com IA" contexto={() => initial.map((p) => ({ codigo: p.id, nome: p.nome, status: p.status, saude: p.saude, wave: p.wave, diretor: p.diretor, gerente: p.gerente, budget: p.budget, realizado: p.realizado, termino: p.termino }))} />
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground mt-1">
            {filterObjetivo && (
              <span className="inline-flex items-center gap-1 mr-2 px-2 py-0.5 rounded border border-primary/40 bg-primary/10 text-primary text-xs">
                Objetivo {filterObjetivo} · {objetivosBSC.find(o => o.id === filterObjetivo)?.nome}
                <button type="button" aria-label="Remover filtro de objetivo" onClick={() => { searchParams.delete("objetivo"); setSearchParams(searchParams); }}><X className="h-3 w-3" /></button>
              </span>
            )}
            Exibindo <span className="font-semibold text-foreground">{filtered.length}</span> de <span className="font-semibold text-foreground">{data.length}</span> projetos
            {filterPeriodo.length > 0 && <span className="ml-2">· ranqueado por ICE em {filterPeriodo.join(", ")}</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2 h-9">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Agrupar:</span>
            <Select value={groupBy} onValueChange={(v) => setGroupBy(v as typeof groupBy)}>
              <SelectTrigger className="h-7 border-none bg-transparent px-1 text-xs gap-1 focus:ring-0 w-[130px]"><SelectValue /></SelectTrigger>
              <SelectContent className="z-50 bg-popover">
                <SelectItem value="none">Nenhum</SelectItem>
                <SelectItem value="wave">Wave</SelectItem>
                <SelectItem value="periodo">Ano/Semestre</SelectItem>
                <SelectItem value="diretor">Diretor</SelectItem>
                <SelectItem value="classificacao">Classificação</SelectItem>
                <SelectItem value="categoria">Categoria estratégica</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="statusBC">Status BC</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex rounded-md border border-border p-0.5 bg-background">
            <button onClick={() => setView("tabela")} className={cn("h-8 px-3 rounded text-sm flex items-center gap-1.5", view === "tabela" ? "bg-foreground text-background" : "text-muted-foreground")}><LayoutList className="h-4 w-4" /> Tabela</button>
            <button onClick={() => setView("kanban")} className={cn("h-8 px-3 rounded text-sm flex items-center gap-1.5", view === "kanban" ? "bg-foreground text-background" : "text-muted-foreground")}><Columns3 className="h-4 w-4" /> Kanban</button>
          </div>
          <Button onClick={() => setSubmitOpen(o => !o)} className="gap-2 shadow-primary">
            <Plus className="h-4 w-4" /> Novo Projeto Estratégico
            {submitOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Submissão de Projeto Estratégico (oculto por padrão) */}
      <Collapsible open={submitOpen} onOpenChange={setSubmitOpen}>
        <CollapsibleContent className="data-[state=open]:animate-fade-in">
          <Card className="p-4 md:p-6 shadow-card border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold flex items-center gap-2"><Plus className="h-4 w-4 text-primary" /> Submeter Projeto Estratégico ao Portfólio</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Preencha o formulário abaixo. A IA auxilia no preenchimento e na avaliação.</p>
              </div>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5"><ChevronUp className="h-3.5 w-3.5" /> Recolher</Button>
              </CollapsibleTrigger>
            </div>
            <Submissao />
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Filters */}
      <Card className="p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou ID…" className="pl-9" />
          </div>
          <FilterChip label="Wave" options={["W1","W2","W3"]} selected={filterWave} onToggle={(v) => toggle(filterWave, v, setFilterWave)} />
          <FilterChip label="Classificação" options={["Institucional","Melhoria Contínua","Melhoria Contínua com EPP","Novo Produto"]} selected={filterClass} onToggle={(v) => toggle(filterClass, v, setFilterClass)} />
          <FilterChip label="Status" options={statusOpts as unknown as string[]} selected={filterStatus} onToggle={(v) => toggle(filterStatus, v, setFilterStatus)} />
          <FilterChip label="Diretor" options={diretores} selected={filterDir} onToggle={(v) => toggle(filterDir, v, setFilterDir)} />
          {cad.opcoes.length > 0 && <>
            <FilterChip label="Cadeira" options={cad.opcoes} selected={filterCadeira} onToggle={(v) => toggle(filterCadeira, v, setFilterCadeira)} />
            <Explicacao id="pmo.portfolio.cadeira" />
          </>}
          <FilterChip label="Categoria" options={categoriaOpts as unknown as string[]} selected={filterCategoria} onToggle={(v) => toggle(filterCategoria, v, setFilterCategoria)} />
          <FilterChip label="Ano/Semestre" options={periodoOptions} selected={filterPeriodo} onToggle={(v) => toggle(filterPeriodo, v, setFilterPeriodo)} />
          <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1"><X className="h-3.5 w-3.5" /> Limpar</Button>
          {cad.isGovernanca && <Link to="/pmo/responsaveis" className="ml-auto"><Button variant="outline" size="sm" className="gap-1.5"><UserCog className="h-3.5 w-3.5" /> Confirmar cadeiras{cad.aConfirmar > 0 ? ` (${cad.aConfirmar} a confirmar)` : ""}</Button></Link>}
        </div>
        {(filterWave.length + filterClass.length + filterStatus.length + filterDir.length + filterCadeira.length + filterPeriodo.length + filterCategoria.length) > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-border">
            {[...filterWave, ...filterClass, ...filterStatus, ...filterDir, ...filterCadeira, ...filterCategoria, ...filterPeriodo].map(f => (
              <span key={f} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/30">
                {f}
              </span>
            ))}
          </div>
        )}
      </Card>

      <PortfolioVinculos fonteTipo="projeto" projetoCodigos={filtered.map(p => p.id)} />
      {/* View */}
      {view === "tabela" ? (
        <Card className="shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ tableLayout: "fixed" }}>
              <colgroup>
                {colWidths.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}
              </colgroup>
              <thead className="bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  {columns.map((h, i) => (
                    <th key={h || `c${i}`} className="text-left px-4 py-3 font-semibold whitespace-nowrap relative truncate select-none">
                      {h}
                      {ajudaColuna[h] && <Explicacao id={ajudaColuna[h]} className="ml-1 align-middle" />}
                      {i < columns.length - 1 && (
                        <span
                          onMouseDown={(e) => startResize(i, e)}
                          className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-primary/40 active:bg-primary"
                          aria-label="Redimensionar coluna"
                        />
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grouped.map(g => (
                  <Fragment key={g.key || "all"}>
                    {g.key && (
                      <tr key={`h-${g.key}`} className="bg-surface-muted/70 border-t border-border">
                        <td colSpan={14} className="px-3 py-2">
                          <button onClick={() => toggleGroup(g.key)} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                            {collapsed[g.key] ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            <span>{g.key}</span>
                            <span className="text-muted-foreground font-normal normal-case tracking-normal">· {g.items.length} {g.items.length === 1 ? "projeto" : "projetos"} · R$ {g.items.reduce((s, p) => s + p.budget, 0).toLocaleString("pt-BR")}</span>
                          </button>
                        </td>
                      </tr>
                    )}
                    {!collapsed[g.key] && g.items.map(p => (
                  <tr key={p.id} className="border-t border-border hover:bg-surface-muted/50 transition-colors">
                    <td className="px-4 py-3 overflow-hidden text-xs text-muted-foreground tabular-nums">{p.id}</td>
                    <td className="px-4 py-3 overflow-hidden"><Link to={`/gestao/${p.id}`} className="font-semibold text-foreground hover:text-primary">{p.nome}</Link></td>
                    <td className="px-4 py-3 overflow-hidden">
                      <PessoaSelect label={`Diretor · ${p.id}`} value={referencias[p.id]?.diretor} texto={p.diretor} disabled={!podeResponsavel || salvandoResponsavel !== null} onChange={pessoa => salvarResponsaveis(p.id, {diretor_pessoa_id: pessoa?.id ?? null})} />
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <InlineSelect value={p.classificacao} options={classOpts} onChange={(v) => updateProject(p.id, { classificacao: v as Projeto["classificacao"] })}>
                        <ClassBadge value={p.classificacao} />
                      </InlineSelect>
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <InlineSelect
                        value={p.categoria ?? ""}
                        options={categoriaOpts}
                        onChange={(v) => updateProject(p.id, { categoria: v as CategoriaEstrategica })}
                      >
                        {p.categoria ? (
                          <span
                            title={categoriaTooltip[p.categoria]}
                            className={cn("inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium leading-tight", categoriaCor[p.categoria])}
                          >
                            {p.categoria}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">+ definir</span>
                        )}
                      </InlineSelect>
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <InlineSelect value={p.wave} options={waveOpts} onChange={(v) => updateProject(p.id, { wave: v as Projeto["wave"] })}>
                        <WaveBadge wave={p.wave} />
                      </InlineSelect>
                    </td>
                    <td className="px-2 py-2 overflow-hidden">
                      <span className="text-xs text-muted-foreground">Histórico: {p.objetivos.join(", ") || "—"}</span>
                    </td>
                    <td className="px-2 py-2 overflow-hidden">
                      <span className="text-xs text-muted-foreground">Histórico: {p.krs.join(", ") || "—"}</span>
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <InlineSelect value={p.statusBC} options={bcOpts} onChange={(v) => updateProject(p.id, { statusBC: v as Projeto["statusBC"] })}>
                        <BCBadge status={p.statusBC} />
                      </InlineSelect>
                    </td>
                    <td className="px-4 py-3 overflow-hidden text-xs whitespace-nowrap text-muted-foreground">{p.inicio} → {p.termino}</td>
                    <td className="px-4 py-3 overflow-hidden text-xs font-medium tabular-nums whitespace-nowrap">R$ {p.budget.toLocaleString("pt-BR")}</td>
                    <td className="px-4 py-3 overflow-hidden">
                      <InlineSelect value={p.status} options={statusOpts} onChange={(v) => updateProject(p.id, { status: v as Projeto["status"] })}>
                        <StatusBadge status={p.status} />
                      </InlineSelect>
                    </td>

                    <td className="px-4 py-3 overflow-hidden">
                      <div className="flex items-center gap-2 min-w-[80px]">
                        <span className="text-xs font-semibold tabular-nums w-7">{p.ice.toFixed(1)}</span>
                        <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${p.ice * 10}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 overflow-hidden">
                      <div className="flex gap-1">
                        <button onClick={() => setEditing(p)} className="h-7 w-7 grid place-items-center rounded hover:bg-muted"><Edit className="h-3.5 w-3.5" /></button>
                        <button className="h-7 w-7 grid place-items-center rounded hover:bg-muted"><Eye className="h-3.5 w-3.5" /></button>
                        <button className="h-7 w-7 grid place-items-center rounded hover:bg-muted"><Archive className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        (() => {
          const statusStyles: Record<string, { bar: string; chip: string; text: string }> = {
            "Backlog":      { bar: "bg-slate-400",   chip: "bg-slate-100 text-slate-700",     text: "text-slate-700" },
            "A Iniciar":    { bar: "bg-info",        chip: "bg-info-soft text-info",          text: "text-info" },
            "Em Andamento": { bar: "bg-success",     chip: "bg-success-soft text-success",    text: "text-success" },
            "Validação":    { bar: "bg-violet-500",  chip: "bg-violet-100 text-violet-700",   text: "text-violet-700" },
            "Encerramento": { bar: "bg-amber-500",   chip: "bg-amber-100 text-amber-800",     text: "text-amber-800" },
            "Concluído":    { bar: "bg-emerald-600", chip: "bg-emerald-100 text-emerald-800", text: "text-emerald-800" },
          };

          const renderColumn = (col: Projeto["status"], items: Projeto[]) => {
            const s = statusStyles[col] ?? statusStyles["Backlog"];
            return (
              <Card key={col} className="p-3 shadow-card bg-surface-muted/40 min-h-[300px] w-[300px] shrink-0 flex flex-col">
                <div className={cn("flex items-center justify-between mb-3 px-2 py-1.5 rounded-md border-l-4", s.chip)} style={{ borderLeftColor: "currentColor" }}>
                  <span className={cn("text-xs font-bold uppercase tracking-wider", s.text)}>{col}</span>
                  <span className={cn("text-xs px-2 py-0.5 rounded-full bg-background border border-border tabular-nums font-semibold", s.text)}>{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map(p => (
                    <div key={p.id} draggable onDragEnd={() => toast.info("Drag-and-drop simulado")} className={cn("bg-card rounded-md p-3 shadow-card border border-border border-l-4 cursor-grab hover:shadow-elevated transition-shadow")} style={{ borderLeftColor: `var(--tw-${col})` }}>
                      <div className={cn("h-1 w-full rounded-full mb-2", s.bar)} />
                      <div className="text-[10px] text-muted-foreground tabular-nums mb-1">{p.id}</div>
                      <Link to={`/gestao/${p.id}`} className="block font-semibold text-sm leading-snug mb-2 hover:text-primary">{p.nome}</Link>
                      <div className="flex flex-wrap gap-1 mb-2"><ClassBadge value={p.classificacao} /><WaveBadge wave={p.wave} /></div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground truncate">{p.diretor}</span>
                        <span className="font-semibold text-primary tabular-nums">{p.ice.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          };

          // Cor para o cabeçalho do agrupamento
          const groupHeaderColor = (key: string): string => {
            // hash simples para cor consistente por chave
            let h = 0;
            for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
            return `hsl(${h}, 65%, 45%)`;
          };

          return (
            <div className="space-y-5">
              {grouped.map(g => {
                const board = (
                  <div className="overflow-x-auto pb-2">
                    <div className="flex gap-4 min-w-min">
                      {statusCols.map(col => renderColumn(col, g.items.filter(p => p.status === col)))}
                    </div>
                  </div>
                );
                if (!g.key) return <div key="all">{board}</div>;
                const color = groupHeaderColor(g.key);
                return (
                  <div key={g.key} className="space-y-3">
                    <button
                      onClick={() => toggleGroup(g.key)}
                      className="flex items-center gap-3 w-full px-3 py-2 rounded-md bg-card border border-border shadow-sm hover:bg-surface-muted/60 transition-colors"
                      style={{ borderLeft: `4px solid ${color}` }}
                    >
                      {collapsed[g.key] ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      <span className="text-sm font-bold uppercase tracking-wider" style={{ color }}>{g.key}</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        · {g.items.length} {g.items.length === 1 ? "projeto" : "projetos"} · R$ {g.items.reduce((s, p) => s + p.budget, 0).toLocaleString("pt-BR")}
                      </span>
                    </button>
                    {!collapsed[g.key] && board}
                  </div>
                );
              })}
            </div>
          );
        })()
      )}

      {/* Edit Drawer */}
      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader><SheetTitle>Editar Projeto · {editing?.id}</SheetTitle></SheetHeader>
          {editing && (
            <div className="space-y-4 mt-6">
              <div><Label>Nome</Label><Input defaultValue={editing.nome} className="mt-1" /></div>
              <div><Label>Descrição</Label><Textarea defaultValue={editing.descricao} className="mt-1" rows={3} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Diretor</Label><PessoaSelect label="Diretor do projeto" value={responsaveisDraft?.diretor} texto={editing.diretor} disabled={!podeResponsavel || salvandoResponsavel !== null} onChange={p => setResponsaveisDraft(d => ({diretor:p?.id ?? null,gerente:d?.gerente ?? null}))} /></div>
                <div><Label>Gerente</Label><PessoaSelect label="Gerente do projeto" value={responsaveisDraft?.gerente} texto={editing.gerente} disabled={!podeResponsavel || salvandoResponsavel !== null} onChange={p => setResponsaveisDraft(d => ({diretor:d?.diretor ?? null,gerente:p?.id ?? null}))} /></div>
                <div><Label>Início</Label><Input defaultValue={editing.inicio} className="mt-1" /></div>
                <div><Label>Término</Label><Input defaultValue={editing.termino} className="mt-1" /></div>
                <div><Label>Budget (R$)</Label><Input type="number" defaultValue={editing.budget} className="mt-1" /></div>
                <div><Label>ICE</Label><Input type="number" step="0.1" defaultValue={editing.ice} className="mt-1" /></div>
              </div>
              <div className="flex gap-2 pt-4 border-t border-border sticky bottom-0 bg-background">
                <Button disabled={!podeResponsavel || salvandoResponsavel !== null} onClick={async () => { if (responsaveisDraft && await salvarResponsaveis(editing.id, {diretor_pessoa_id:responsaveisDraft.diretor, gerente_pessoa_id:responsaveisDraft.gerente})) setEditing(null); }} className="flex-1">{salvandoResponsavel ? 'Salvando…' : 'Salvar responsáveis'}</Button>
                <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FilterChip({ label, options, selected, onToggle }: { label: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setOpen(o => !o)} className={cn("gap-1.5", selected.length > 0 && "border-primary text-primary")}>
        {label} {selected.length > 0 && <span className="ml-1 h-4 min-w-[16px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold grid place-items-center">{selected.length}</span>}
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 top-full mt-1 left-0 bg-popover border border-border rounded-md shadow-elevated p-2 min-w-[200px] animate-fade-in">
            {options.map(o => (
              <label key={o} className="flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-muted cursor-pointer">
                <input type="checkbox" checked={selected.includes(o)} onChange={() => onToggle(o)} className="accent-primary" />
                {o}
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function InlineSelect({ value, options, onChange, children }: { value: string; options: readonly string[]; onChange: (v: string) => void; children?: React.ReactNode }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-auto min-h-8 border-transparent hover:border-border bg-transparent px-2 py-1 -mx-2 -my-1 focus:ring-1 focus:ring-ring/40 [&>span]:flex [&>span]:items-center">
        {children ? <span>{children}</span> : <SelectValue />}
      </SelectTrigger>
      <SelectContent className="z-50 bg-popover">
        {options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function MultiSelectPopover({ label, options, selected, onChange }: { label: string; options: { value: string; label: string }[]; selected: string[]; onChange: (vals: string[]) => void }) {
  const toggle = (v: string) => onChange(selected.includes(v) ? selected.filter(x => x !== v) : [...selected, v]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="w-full text-left text-xs px-2 py-1 rounded border border-transparent hover:border-border hover:bg-muted/50 transition-colors min-h-8">
          {selected.length === 0 ? (
            <span className="text-muted-foreground italic">+ {label}</span>
          ) : (
            <div className="flex flex-wrap gap-1">
              {selected.map(v => (
                <span key={v} className="inline-flex items-center px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold border border-primary/30">{v}</span>
              ))}
            </div>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-1 bg-popover z-50 max-h-72 overflow-auto">
        <div className="px-2 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
        {options.map(o => {
          const checked = selected.includes(o.value);
          return (
            <label key={o.value} className="flex items-start gap-2 px-2 py-1.5 rounded text-xs hover:bg-muted cursor-pointer">
              <input type="checkbox" checked={checked} onChange={() => toggle(o.value)} className="mt-0.5 accent-primary" />
              <span className="leading-snug">{o.label}</span>
            </label>
          );
        })}
        {selected.length > 0 && (
          <div className="border-t border-border mt-1 pt-1 px-2">
            <button onClick={() => onChange([])} className="text-[11px] text-muted-foreground hover:text-destructive py-1">Limpar seleção</button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

