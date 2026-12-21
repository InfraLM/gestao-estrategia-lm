import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Paperclip } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProjetosGestao, abrirArquivoStatus, type ProjetoG, type StatusRep } from "@/hooks/useProjetosGestao";
import { DECISOES, decisaoPendente, podeDecidir, temDesvio } from "@/lib/projetosGestao";
import { compLabel } from "@/components/StatusReportProjeto";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { SaudeBadge } from "@/components/badges";
import type { Saude } from "@/data/mockData";
import { dinheiro, espelhoComFpa } from "@/lib/impactoFinanceiro";
import { lerGastosFpa } from "@/lib/orcFpaGastos";
import { custoDoProjeto, type CustoProjeto } from "@/features/pmo/lib/farolUnico";

const db = supabase as any;
const COR: Record<string, string> = { verde: "bg-success", amarelo: "bg-warning", vermelho: "bg-destructive" };
const Luz = ({ f }: { f: string | null | undefined }) => f ? <span className={`inline-block h-3 w-3 rounded-full ${COR[f] ?? "bg-muted"}`} title={f} aria-label={f} /> : <span className="text-xs text-muted-foreground">sem apontamento</span>;

/** Cadeiras (por nome) e "é Governança?": o mesmo que a tela usava do useMetasBase, sem carregar a base inteira de metas. */
function useCadeirasEGovernanca() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["farol-cadeiras-gov", user?.id ?? null],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const [c, g] = await Promise.all([db.from("mt_cadeiras").select("id,nome").order("nome"), db.rpc("mt_is_governanca", { _uid: user!.id })]);
      return { cadeiras: (c.data ?? []) as { id: string; nome: string }[], isGovernanca: !!g.data };
    },
  });
}

/** Budget previsto e realizado do relatório financeiro. Só carrega para quem lê o orçamento (orc_pode_ler). */
export function useCustoProjetos(ativo: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["farol-custo-projetos", user?.id ?? null],
    enabled: ativo && !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const perm = await db.rpc("orc_pode_ler");
      if (perm.error) throw perm.error;
      if (!perm.data) return { pode: false, budgets: [], centros: [], espelho: [] };
      const [b, c, e, fpa] = await Promise.all([
        db.from("orc_projeto_budget").select("projeto_id,budget_liberado"),
        db.from("orc_projeto_centros").select("projeto_id,centro_custo,status").neq("status", "removido"),
        db.from("orc_realizado_espelho").select("centro_custo,competencia,realizado"),
        // Realizado que chega pela API do FP&A; se a leitura falhar, fica só o espelho da planilha.
        lerGastosFpa().catch(() => []),
      ]);
      if (b.error || c.error || e.error) throw b.error || c.error || e.error;
      const centros = c.data ?? [];
      return { pode: true, budgets: b.data ?? [], centros, espelho: espelhoComFpa(e.data ?? [], fpa, centros) };
    },
  });
}

export function CelulaCusto({ c }: { c: CustoProjeto }) {
  return (
    <div className="text-xs space-y-0.5">
      <p><span className="text-muted-foreground">Previsto</span> {c.previsto == null ? "sem orçamento cadastrado" : dinheiro(c.previsto)}</p>
      <p><span className="text-muted-foreground">Realizado</span> {c.realizado == null ? "sem realizado" : dinheiro(c.realizado)}{c.pct != null && ` · ${c.pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`}</p>
      {c.situacao === "estouro" && c.desvioPct != null && <p className="text-destructive font-medium">Acima do budget em {c.desvioPct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</p>}
      {c.ate && <p className="text-muted-foreground">Até {c.ate}</p>}
      {c.faltantes > 0 && <p className="text-warning">{c.faltantes} centro(s) sem realizado</p>}
    </div>
  );
}

/**
 * Farol de escopo, custo e cronograma de todos os projetos + registro de decisão em desvios.
 * Usado na página antiga /pmo/farol e, na consolidação d36, dentro do Status Report com a saúde
 * (On-Track, Alerta, Off-Track) e o custo previsto x realizado em cada linha.
 */
export function FarolPorProjeto({ saudePorCodigo, comCusto = false }: { saudePorCodigo?: Record<string, string | null | undefined>; comCusto?: boolean }) {
  const base = useCadeirasEGovernanca();
  const g = useProjetosGestao();
  const custo = useCustoProjetos(comCusto);
  const [busca, setBusca] = useState("");
  const [cad, setCad] = useState("todas");
  const [so, setSo] = useState("todos");
  const [dec, setDec] = useState<{ p: ProjetoG; r: StatusRep } | null>(null);
  const cadeiras = base.data?.cadeiras ?? [];
  const decide = podeDecidir({ governanca: !!base.data?.isGovernanca, ceo: g.ceo });
  const nomeCad = (id: string | null) => cadeiras.find((c) => c.id === id)?.nome ?? "Sem responsável";
  const mostraCusto = comCusto && custo.data?.pode === true;
  const mes = new Date().toISOString().slice(0, 7);

  if (base.isPending || g.loading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  const linhas = g.projetos.map((p) => {
    const r = g.ultimo(p.codigo); const ds = g.decisoes.filter((d) => d.projeto_id === p.id);
    return { p, r, ds, pend: !!r && decisaoPendente(r, ds) };
  }).filter((l) => {
    if (busca && !`${l.p.codigo} ${l.p.nome}`.toLowerCase().includes(busca.toLowerCase())) return false;
    if (cad !== "todas" && (cad === "sem" ? !!l.p.cadeira_id : l.p.cadeira_id !== cad)) return false;
    if (so === "desvio") return temDesvio(l.r);
    if (so === "pendente") return l.pend;
    return true;
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {comCusto && custo.isError && <p role="alert" className="w-full text-sm text-destructive">Não foi possível consultar o orçamento.</p>}
        <Input className="max-w-xs" placeholder="Buscar projeto" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <Select value={cad} onValueChange={setCad}><SelectTrigger className="w-56" aria-label="Filtrar por cadeira"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="todas">Todas as cadeiras</SelectItem><SelectItem value="sem">Sem responsável</SelectItem>{cadeiras.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent></Select>
        <Select value={so} onValueChange={setSo}><SelectTrigger className="w-48" aria-label="Filtrar por desvio"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="todos">Todos</SelectItem><SelectItem value="desvio">Com desvio</SelectItem><SelectItem value="pendente">Decisão pendente</SelectItem></SelectContent></Select>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs"><tr>
            <th className="p-2">Projeto</th>
            {saudePorCodigo && <th className="p-2">Saúde</th>}
            <th className="p-2">Cadeira</th><th className="p-2">Escopo</th><th className="p-2">Custo</th>
            <th className="p-2"><span className="inline-flex items-center gap-1.5">Cronograma<Explicacao id="pmo.farol.luzes" /></span></th>
            {mostraCusto && <th className="p-2"><span className="inline-flex items-center gap-1.5">Budget previsto x realizado<Explicacao id="pmo.farol.custo" /></span></th>}
            <th className="p-2">Último apontamento</th><th className="p-2">Anexo</th>
            <th className="p-2"><span className="inline-flex items-center gap-1.5">Decisão<Explicacao id="pmo.farol.decisao" /></span></th>
          </tr></thead>
          <tbody>{linhas.map(({ p, r, ds, pend }) => {
            const saude = saudePorCodigo?.[p.codigo];
            return (
              <tr key={p.id} className="border-t align-top">
                <td className="p-2"><p className="font-medium">{p.codigo}</p><p className="text-xs text-muted-foreground max-w-xs">{p.nome} · {p.status}</p>{p.atualizacao_direta_em && <p className="text-xs text-warning">Status alterado por atualização direta em {new Date(p.atualizacao_direta_em).toLocaleDateString("pt-BR")} por {p.atualizacao_direta_nome ?? "Usuário"}.</p>}</td>
                {saudePorCodigo && <td className="p-2">{saude ? <SaudeBadge saude={saude as Saude} /> : <span className="text-xs text-muted-foreground">—</span>}</td>}
                <td className="p-2 text-xs">{nomeCad(p.cadeira_id)}</td>
                <td className="p-2"><Luz f={r?.farol_escopo} /></td><td className="p-2"><Luz f={r?.farol_custo} /></td><td className="p-2"><Luz f={r?.farol_cronograma} /></td>
                {mostraCusto && <td className="p-2 min-w-44"><CelulaCusto c={custoDoProjeto(p.id, custo.data!.budgets, custo.data!.centros, custo.data!.espelho, mes)} /></td>}
                <td className="p-2 text-xs">{r ? `${compLabel(r.competencia)} · ${r.enviado_por_nome ?? "—"}` : "—"}</td>
                <td className="p-2">{r?.arquivo_path && <Button size="sm" variant="ghost" aria-label={`Abrir anexo de ${p.codigo}`} onClick={async () => { const path = r?.arquivo_path; if (path && !(await abrirArquivoStatus(path))) toast.error("Você não tem acesso a este anexo."); }}><Paperclip className="h-4 w-4" /></Button>}</td>
                <td className="p-2 text-xs space-y-1">
                  {pend && <Badge variant="destructive">Decisão pendente</Badge>}
                  {ds[0] && <p>{ds[0].codigo} · {DECISOES[ds[0].decisao]}</p>}
                  {decide && r && temDesvio(r) && <Button size="sm" variant="outline" onClick={() => setDec({ p, r })}>Registrar decisão</Button>}
                </td>
              </tr>
            );
          })}</tbody>
        </table>
      </Card>
      {dec && <DialogDecisao alvo={dec} onClose={() => setDec(null)} onSalvo={() => { setDec(null); g.reload(); }} />}
    </div>
  );
}

function DialogDecisao({ alvo, onClose, onSalvo }: { alvo: { p: ProjetoG; r: StatusRep }; onClose: () => void; onSalvo: () => void }) {
  const [decisao, setDecisao] = useState("");
  const [desfecho, setDesfecho] = useState("");
  const [just, setJust] = useState("");
  const [proj, setProj] = useState("");
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    if (!decisao || !just.trim()) return toast.error("Escolha a decisão e escreva a justificativa.");
    if (decisao === "encerrar" && !desfecho) return toast.error("Informe se o projeto foi Concluído ou Cancelado.");
    setSalvando(true);
    const { data, error } = await db.rpc("projeto_registrar_decisao", { _projeto: alvo.p.id, _competencia: alvo.r.competencia, _decisao: decisao, _desfecho: desfecho || null, _justificativa: just, _projecoes: proj || null });
    setSalvando(false);
    if (error) return toast.error(error.message);
    toast.success(`Decisão ${data} registrada.`); onSalvo();
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Decisão · {alvo.p.codigo} · {compLabel(alvo.r.competencia)}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          {alvo.r.comentario && <p className="text-sm text-muted-foreground whitespace-pre-wrap">Comentário do diretor: {alvo.r.comentario}</p>}
          <div className="space-y-1"><Label>Decisão</Label><Select value={decisao} onValueChange={setDecisao}><SelectTrigger><SelectValue placeholder="Escolha" /></SelectTrigger>
            <SelectContent>{Object.entries(DECISOES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select></div>
          {decisao === "encerrar" && <div className="space-y-1"><Label>O projeto foi</Label><Select value={desfecho} onValueChange={setDesfecho}><SelectTrigger><SelectValue placeholder="Concluído ou Cancelado" /></SelectTrigger>
            <SelectContent><SelectItem value="Concluído">Concluído</SelectItem><SelectItem value="Cancelado">Cancelado</SelectItem></SelectContent></Select></div>}
          <div className="space-y-1"><Label>Justificativa</Label><Textarea rows={3} value={just} onChange={(e) => setJust(e.target.value)} /></div>
          <div className="space-y-1"><Label>Projeções / ajustes aceitos</Label><Textarea rows={3} value={proj} onChange={(e) => setProj(e.target.value)} /></div>
          <div className="flex justify-end"><Button disabled={salvando} onClick={salvar}>{salvando ? "Registrando…" : "Registrar decisão"}</Button></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
