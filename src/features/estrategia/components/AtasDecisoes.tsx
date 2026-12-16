import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { erroFuncao } from "@/hooks/usePortfolioVinculos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Explicacao } from "@/components/ajuda/Explicacao";
import {
  arquivoAceito, hojeSaoPaulo, montarDecisoesDaAta, situacaoAta, textoConfirmada, textoDescartada,
  type SugestaoDecisaoAta,
} from "@/features/estrategia/lib/atasDecisoes";

const LIMITE_TEXTO = 200_000;

/** Quem edita Contexto e decisões (mesma regra da RLS: fase1_acesso('decisoes', true)). */
export function usePodeEditarDecisoes() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["decisoes-pode-editar", user?.id], enabled: !!user, staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("fase1_acesso", { _modulo: "decisoes", _editar: true });
      if (error) throw error;
      return data === true;
    },
  });
  return q.data === true;
}

function useMeuNome() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["meu-nome", user?.id], enabled: !!user, staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name,email").eq("user_id", user!.id).maybeSingle();
      return data?.display_name || data?.email || user?.email || "—";
    },
  });
  return q.data ?? user?.email ?? "—";
}

export function AdicionarAta({ codigosExistentes }: { codigosExistentes: string[] }) {
  const qc = useQueryClient();
  const autor = useMeuNome();
  const [aberto, setAberto] = useState(false);
  const [reuniao, setReuniao] = useState("");
  const [data, setData] = useState(hojeSaoPaulo());
  const [texto, setTexto] = useState("");
  const [lendo, setLendo] = useState(false);
  const [gravando, setGravando] = useState(false);
  const [sugestoes, setSugestoes] = useState<SugestaoDecisaoAta[] | null>(null);
  const [marcadas, setMarcadas] = useState<Set<number>>(new Set());

  function limpar() { setReuniao(""); setData(hojeSaoPaulo()); setTexto(""); setSugestoes(null); setMarcadas(new Set()); }
  function fechar(v: boolean) { if (lendo || gravando) return; setAberto(v); if (!v) limpar(); }

  async function lerArquivo(arquivo: File | undefined) {
    if (!arquivo) return;
    if (!arquivoAceito(arquivo.name)) { toast.error("Envie um arquivo .txt ou .md (ou cole o texto)."); return; }
    setTexto((await arquivo.text()).slice(0, LIMITE_TEXTO + 1));
  }

  async function lerComIa() {
    setLendo(true);
    const { data: r, error } = await supabase.functions.invoke("decisoes-extrair-ata", { body: { texto, reuniao, data } });
    setLendo(false);
    if (error || r?.error) { toast.error(r?.error ?? await erroFuncao(error)); return; }
    const lista: SugestaoDecisaoAta[] = r?.sugestoes ?? [];
    setSugestoes(lista);
    setMarcadas(new Set(lista.map((_, i) => i)));
    // A ata já foi lida: tira o texto da memória da tela.
    setTexto("");
  }

  async function adicionar() {
    if (!sugestoes) return;
    const escolhidas = sugestoes.filter((_, i) => marcadas.has(i));
    if (!escolhidas.length) return;
    setGravando(true);
    const linhas = montarDecisoesDaAta(escolhidas, { reuniao, data, autor, hoje: hojeSaoPaulo(), existentes: codigosExistentes });
    const { error } = await supabase.from("decisoes_estrategicas").insert(linhas);
    setGravando(false);
    if (error) { toast.error(error.code === "23505" ? "Outra pessoa adicionou decisões deste dia agora. Feche e tente de novo." : "Não foi possível adicionar as decisões."); return; }
    toast.success(`${linhas.length} ${linhas.length === 1 ? "decisão adicionada" : "decisões adicionadas"} como "a confirmar".`);
    await qc.invalidateQueries({ queryKey: ["contexto-decisoes"] });
    setAberto(false); limpar();
  }

  const podeLer = reuniao.trim() && /^\d{4}-\d{2}-\d{2}$/.test(data) && texto.trim().length >= 200 && texto.length <= LIMITE_TEXTO;
  return <>
    <Button variant="outline" className="gap-2" onClick={() => setAberto(true)}><FileText className="h-4 w-4" />Adicionar ata ou transcrição</Button>
    <Dialog open={aberto} onOpenChange={fechar}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="inline-flex items-center gap-1.5">Adicionar ata ou transcrição <Explicacao id="estrategia.contexto.atas" /></DialogTitle>
          <DialogDescription>A IA lê o texto e sugere só as decisões tomadas. O texto da ata não é guardado: ficam só as decisões que você escolher, como "a confirmar".</DialogDescription>
        </DialogHeader>
        {!sugestoes ? <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <div className="space-y-1.5"><Label htmlFor="ata-reuniao">Reunião</Label><Input id="ata-reuniao" placeholder="Ex.: Dia Único de dezembro, ExCom" value={reuniao} onChange={e => setReuniao(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="ata-data">Data</Label><Input id="ata-data" type="date" value={data} onChange={e => setData(e.target.value)} /></div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ata-texto">Texto da ata ou transcrição</Label>
            <Textarea id="ata-texto" rows={10} placeholder="Cole aqui o texto" value={texto} onChange={e => setTexto(e.target.value)} />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <label className="cursor-pointer underline">ou escolha um arquivo .txt / .md<input type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange={e => { void lerArquivo(e.target.files?.[0]); e.target.value = ""; }} /></label>
              <span className={texto.length > LIMITE_TEXTO ? "text-destructive" : ""}>{texto.length.toLocaleString("pt-BR")} / {LIMITE_TEXTO.toLocaleString("pt-BR")} caracteres</span>
            </div>
          </div>
        </div> : sugestoes.length === 0 ? <p role="status" className="py-6 text-center text-sm text-muted-foreground">A IA não achou decisões tomadas nesse texto. Nada foi gravado.</p>
          : <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{reuniao} · {data.split("-").reverse().join("/")} · marque as que entram:</p>
            {sugestoes.map((s, i) => <label key={i} className="flex cursor-pointer gap-3 rounded-md border p-3 text-sm">
              <Checkbox checked={marcadas.has(i)} onCheckedChange={v => setMarcadas(m => { const n = new Set(m); if (v === true) n.add(i); else n.delete(i); return n; })} aria-label={`Incluir ${s.titulo}`} />
              <div className="min-w-0 space-y-1">
                <p className="font-medium">{s.titulo}</p>
                <p>{s.decisao}</p>
                {s.racional && <p className="text-muted-foreground"><span className="font-medium">Por quê: </span>{s.racional}</p>}
                <div className="flex flex-wrap gap-1.5">{s.responsavel && <Badge variant="outline">{s.responsavel}</Badge>}<Badge variant="outline">{s.impacto_bsc}</Badge>{s.foruns_citados.map(f => <Badge key={f} variant="secondary">{f}</Badge>)}</div>
                {s.citacao && <blockquote className="border-l-2 pl-2 text-xs italic text-muted-foreground">“{s.citacao}”</blockquote>}
              </div>
            </label>)}
            <p className="text-xs text-muted-foreground">A citação aparece só aqui, para você conferir; ela não é gravada.</p>
          </div>}
        <DialogFooter className="gap-2">
          {!sugestoes ? <Button onClick={lerComIa} disabled={!podeLer || lendo} className="gap-2">{lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{lendo ? "Lendo a ata…" : "Ler com a IA"}</Button>
            : <><Button variant="outline" onClick={() => fechar(false)} disabled={gravando}>Fechar sem adicionar</Button>
              {sugestoes.length > 0 && <Button onClick={adicionar} disabled={!marcadas.size || gravando}>{gravando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Adicionar {marcadas.size} como "a confirmar"</Button>}</>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}

const SELO: Record<string, { rotulo: string; classe: string }> = {
  a_confirmar: { rotulo: "Ata · a confirmar", classe: "bg-warning-soft text-warning-foreground border-warning/40" },
  confirmada: { rotulo: "Ata · confirmada", classe: "bg-success-soft text-success border-success/30" },
  descartada: { rotulo: "Ata · descartada", classe: "bg-neutral-soft text-neutral border-border" },
};
export function SeloAta({ codigo, observacoes }: { codigo: string; observacoes: string | null }) {
  const s = situacaoAta({ codigo, observacoes });
  if (!s) return null;
  return <Badge variant="outline" className={SELO[s].classe}>{SELO[s].rotulo}</Badge>;
}

/** Confirmar ou descartar (com motivo) uma decisão sugerida a partir de ata. Nunca apaga. */
export function AcoesAta({ id, codigo, observacoes, podeEditar }: { id: string; codigo: string; observacoes: string | null; podeEditar: boolean }) {
  const qc = useQueryClient();
  const nome = useMeuNome();
  const [descartando, setDescartando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [salvando, setSalvando] = useState(false);
  if (situacaoAta({ codigo, observacoes }) !== "a_confirmar" || !podeEditar) return null;
  async function gravar(texto: string) {
    setSalvando(true);
    const { error } = await supabase.from("decisoes_estrategicas").update({ observacoes: texto }).eq("id", id);
    setSalvando(false);
    if (error) { toast.error("Não foi possível salvar."); return; }
    setDescartando(false); setMotivo("");
    await qc.invalidateQueries({ queryKey: ["contexto-decisoes"] });
  }
  return <section className="space-y-3 rounded-md border border-warning/40 bg-warning-soft/40 p-4" aria-label="Conferir decisão da ata">
    <p className="text-sm">Sugerida pela IA a partir de uma ata. Confira se a decisão foi mesmo tomada assim.</p>
    {!descartando ? <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={salvando} onClick={() => gravar(textoConfirmada(nome, hojeSaoPaulo()))}>Confirmar decisão</Button>
      <Button size="sm" variant="outline" disabled={salvando} onClick={() => setDescartando(true)}>Descartar</Button>
    </div> : <div className="space-y-2">
      <Label htmlFor="ata-motivo">Motivo do descarte</Label>
      <Input id="ata-motivo" autoFocus value={motivo} placeholder="Ex.: foi só discutido, não decidido" onChange={e => setMotivo(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && motivo.trim()) void gravar(textoDescartada(nome, hojeSaoPaulo(), motivo)); }} />
      <div className="flex gap-2"><Button size="sm" variant="destructive" disabled={!motivo.trim() || salvando} onClick={() => gravar(textoDescartada(nome, hojeSaoPaulo(), motivo))}>Descartar</Button><Button size="sm" variant="ghost" onClick={() => { setDescartando(false); setMotivo(""); }}>Voltar</Button></div>
    </div>}
  </section>;
}
