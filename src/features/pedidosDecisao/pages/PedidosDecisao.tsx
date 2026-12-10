import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Link2, Loader2, MessageSquareReply, Plus, Send, ShieldAlert, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Explicacao, TituloComAjuda } from "@/components/ajuda/Explicacao";
import FormPedido, { nomeDoUsuario, type Usuario } from "../components/FormPedido";
import { autoriaDaResposta, linkDoPedido, mensagemParaWhatsApp, opcoesDoPedido, respostaLegivel, type PedidoDecisao, type RespostaAnterior, type StatusPedido } from "../lib/pedidos";

// Tela da Governança (desenho de 09/12/2026, seção 5.4): cria pedidos presos a uma tela e acompanha as respostas.
// Nada muda sozinho no app com a resposta: a Governança registra o que aplicou. Sem DELETE (pedido se cancela).
const db = supabase as any;
type Decisao = { id: string; codigo: string; titulo: string };
type Acao = { tipo: "whatsapp" | "aplicar" | "ligar" | "cancelar"; pedido: PedidoDecisao } | null;

const ABAS: { v: StatusPedido; l: string }[] = [
  { v: "aberto", l: "Abertos" }, { v: "respondido", l: "Respondidos" }, { v: "aplicado", l: "Aplicados" }, { v: "cancelado", l: "Cancelados" },
];
const dataHora = (s: string | null) => (s ? new Date(s).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "");

async function copiar(texto: string, aviso: string) {
  try { await navigator.clipboard.writeText(texto); toast.success(aviso); }
  catch { toast.error("Não consegui copiar. Selecione o texto e copie à mão."); }
}

async function chamarFuncao(acao: "cancelar" | "reenviar", id: string): Promise<{ ok: boolean; erro?: string; liaOk?: boolean }> {
  const { data, error } = await supabase.functions.invoke("pedidos-decisao-responder", { body: { acao, id } });
  if (error || !data?.ok) {
    let erro = data?.error as string | undefined;
    const ctx = (error as { context?: Response } | null)?.context;
    if (!erro && ctx && typeof ctx.json === "function") erro = (await ctx.json().catch(() => null))?.error;
    return { ok: false, erro: erro ?? "Não foi possível concluir." };
  }
  return { ok: true, liaOk: data?.lia?.ok !== false };
}

export default function PedidosDecisao() {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const qc = useQueryClient();
  const [aba, setAba] = useState<StatusPedido>("aberto");
  const [criado, setCriado] = useState<PedidoDecisao | null>(null);
  const [acao, setAcao] = useState<Acao>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);

  const gov = useQuery({
    enabled: !!uid,
    queryKey: ["pd-eh-gov", uid],
    queryFn: async () => { const { data, error } = await supabase.rpc("pd_eh_gov", { _uid: uid! }); if (error) throw error; return data === true; },
  });

  const dados = useQuery({
    enabled: gov.data === true,
    queryKey: ["pedidos-decisao-gov"],
    queryFn: async () => {
      const [pedidos, perfis, decisoes] = await Promise.all([
        db.from("pedidos_decisao").select("*").order("created_at", { ascending: false }),
        db.from("profiles").select("user_id,display_name,email").order("display_name"),
        db.from("decisoes_estrategicas").select("id,codigo,titulo").order("codigo"),
      ]);
      const err = [pedidos, perfis].find((r) => r.error);
      if (err) throw err.error;
      return {
        pedidos: (pedidos.data ?? []) as PedidoDecisao[],
        usuarios: (perfis.data ?? []) as Usuario[],
        decisoes: (decisoes.data ?? []) as Decisao[],
      };
    },
  });

  const recarregar = () => qc.invalidateQueries({ queryKey: ["pedidos-decisao-gov"] });
  const usuario = (id: string | null) => dados.data?.usuarios.find((u) => u.user_id === id);
  const contagem = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of dados.data?.pedidos ?? []) c[p.status] = (c[p.status] ?? 0) + 1;
    return c;
  }, [dados.data]);

  if (!uid || gov.isLoading) return <Loader2 className="mx-auto mt-12 h-6 w-6 animate-spin text-muted-foreground" />;
  if (gov.data !== true) {
    return (
      <div className="space-y-3 py-16 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Acesso não autorizado</h2>
        <p className="text-muted-foreground">Esta tela é só da Governança.</p>
      </div>
    );
  }

  const lista = (dados.data?.pedidos ?? []).filter((p) => p.status === aba);
  const mensagem = (p: PedidoDecisao) => mensagemParaWhatsApp(p, (nomeDoUsuario(usuario(p.para_usuario_id)) || "").split(" ")[0]);

  async function reenviar(p: PedidoDecisao) {
    setOcupado(p.id);
    const r = await chamarFuncao("reenviar", p.id);
    setOcupado(null);
    if (!r.ok) toast.error(r.erro);
    else if (r.liaOk) toast.success("A Lia recebeu o aviso.");
    else toast.error("A Lia ainda não respondeu. O erro ficou anotado no pedido.");
    recarregar();
  }

  return (
    <div className="space-y-6 pb-20">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle><TituloComAjuda id="outros.pedidos.novo-pedido">Novo pedido de decisão ou aprovação</TituloComAjuda></CardTitle>
          <Button variant={mostrarForm ? "outline" : "default"} className="rounded-full" onClick={() => setMostrarForm((v) => !v)} aria-expanded={mostrarForm}>
            {mostrarForm ? <><X className="h-4 w-4" /> Fechar</> : <><Plus className="h-4 w-4" /> Novo pedido</>}
          </Button>
        </CardHeader>
        <CardContent className={cn("space-y-4", !mostrarForm && !criado && "hidden")}>
          {mostrarForm && <FormPedido usuarios={dados.data?.usuarios ?? []} onCriado={(p) => { setCriado(p); setMostrarForm(false); setAba("aberto"); recarregar(); }} />}
          {criado && (
            <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-4">
              <p className="text-sm font-medium">Pedido criado para {nomeDoUsuario(usuario(criado.para_usuario_id))}. Mande o link pelo WhatsApp:</p>
              <p className="break-all rounded bg-background p-2 font-mono text-xs">{linkDoPedido(criado)}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" className="rounded-full" onClick={() => copiar(mensagem(criado), "Mensagem copiada. Cole no WhatsApp.")}><Copy className="h-4 w-4" /> Copiar mensagem para o WhatsApp</Button>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => copiar(linkDoPedido(criado), "Link copiado.")}><Link2 className="h-4 w-4" /> Copiar só o link</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-start gap-2">
        <Tabs value={aba} onValueChange={(v) => setAba(v as StatusPedido)}>
          <TabsList className="flex h-auto flex-wrap justify-start">
            {ABAS.map((a) => <TabsTrigger key={a.v} value={a.v}>{a.l} ({contagem[a.v] ?? 0})</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <Explicacao id="outros.pedidos.situacoes" className="mt-2" />
      </div>

      {dados.isLoading ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        : dados.isError ? <p className="text-sm text-destructive">Não foi possível carregar os pedidos.</p>
        : !lista.length ? <p className="py-8 text-center text-sm text-muted-foreground">Nenhum pedido aqui.</p>
        : (
          <div className="space-y-4">
            {lista.map((p) => {
              const anteriores = (Array.isArray(p.respostas_anteriores) ? p.respostas_anteriores : []) as RespostaAnterior[];
              const decisao = dados.data?.decisoes.find((d) => d.id === p.decisao_estrategica_id);
              const resposta = respostaLegivel(p);
              return (
                <Card key={p.id} id={`pd-${p.id}`}>
                  <CardContent className="space-y-3 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline">{p.tipo === "aprovacao" ? "Aprovação" : "Decisão"}</Badge>
                      <span>{p.tela_nome}</span><span>·</span>
                      <span>para {nomeDoUsuario(usuario(p.para_usuario_id))}</span><span>·</span>
                      <span>criado em {dataHora(p.created_at)}</span>
                    </div>
                    <p className="font-medium leading-snug">{p.pergunta}</p>
                    {p.contexto && <p className="whitespace-pre-line text-sm text-muted-foreground">{p.contexto}</p>}
                    {!!opcoesDoPedido(p).length && (
                      <div className="flex flex-wrap gap-1.5">
                        {opcoesDoPedido(p).map((o) => (
                          <Badge key={o.id} variant={o.id === p.resposta_opcao_id ? "default" : "secondary"} className="font-normal">{o.rotulo}</Badge>
                        ))}
                        {p.aceita_texto && <Badge variant="secondary" className="font-normal">+ campo aberto</Badge>}
                      </div>
                    )}

                    {resposta && (
                      <div className="rounded-md border bg-muted/40 p-3 text-sm">
                        <div className="mb-1 text-xs text-muted-foreground">
                          {autoriaDaResposta(p, (id) => nomeDoUsuario(usuario(id)))} · {dataHora(p.respondido_em)}
                        </div>
                        <p className="whitespace-pre-line">{resposta}</p>
                      </div>
                    )}
                    {!!anteriores.length && (
                      <details className="text-sm">
                        <summary className="cursor-pointer text-muted-foreground">Respostas anteriores ({anteriores.length})</summary>
                        <ul className="mt-2 space-y-1">
                          {anteriores.slice().reverse().map((a) => (
                            <li key={a.versao} className="text-muted-foreground">
                              {respostaLegivel({ opcoes: p.opcoes, resposta_opcao_id: a.opcao, resposta_texto: a.texto })} · {a.canal === "whatsapp" ? "WhatsApp" : "app"} · {dataHora(a.em)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    {p.status === "aplicado" && <p className="text-sm"><span className="text-muted-foreground">Aplicado em {dataHora(p.aplicado_em)}:</span> {p.nota_aplicacao || "—"}</p>}
                    {decisao && <p className="text-sm"><span className="text-muted-foreground">Decisão ligada:</span> {decisao.codigo} · {decisao.titulo}</p>}
                    {p.lia_erro && <p className="text-sm text-destructive">A Lia não recebeu o aviso: {p.lia_erro}</p>}
                    {p.status === "respondido" && p.canal_resposta === "app" && !p.lia_erro && p.lia_avisada_em && (
                      <p className="text-xs text-muted-foreground">Lia avisada em {dataHora(p.lia_avisada_em)}.</p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1 [&>button]:h-auto [&>button]:min-h-9 [&>button]:max-w-full [&>button]:whitespace-normal [&>button]:text-left">
                      {p.status === "aberto" && (
                        <Button size="sm" variant="outline" className="rounded-full" onClick={() => copiar(mensagem(p), "Mensagem copiada. Cole no WhatsApp.")}><Copy className="h-4 w-4" /> Copiar mensagem</Button>
                      )}
                      {(p.status === "aberto" || p.status === "respondido") && (
                        <Button size="sm" variant="outline" className="rounded-full" onClick={() => setAcao({ tipo: "whatsapp", pedido: p })}><MessageSquareReply className="h-4 w-4" /> Registrar resposta recebida pelo WhatsApp</Button>
                      )}
                      {p.status === "respondido" && (
                        <Button size="sm" className="rounded-full" onClick={() => setAcao({ tipo: "aplicar", pedido: p })}><Check className="h-4 w-4" /> Marcar como aplicado</Button>
                      )}
                      {p.status !== "cancelado" && (
                        <Button size="sm" variant="outline" className="rounded-full" onClick={() => setAcao({ tipo: "ligar", pedido: p })}><Link2 className="h-4 w-4" /> {decisao ? "Trocar a decisão ligada" : "Ligar a uma decisão existente"}</Button>
                      )}
                      {p.lia_erro && p.status === "respondido" && p.canal_resposta === "app" && (
                        <Button size="sm" variant="outline" className="rounded-full" disabled={ocupado === p.id} onClick={() => reenviar(p)}>
                          {ocupado === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Avisar a Lia de novo
                        </Button>
                      )}
                      {(p.status === "aberto" || p.status === "respondido") && (
                        <Button size="sm" variant="ghost" className="rounded-full text-destructive hover:text-destructive" onClick={() => setAcao({ tipo: "cancelar", pedido: p })}><XCircle className="h-4 w-4" /> Cancelar</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

      <DialogoAcao acao={acao} decisoes={dados.data?.decisoes ?? []} fechar={() => setAcao(null)} concluido={() => { setAcao(null); recarregar(); }} />
    </div>
  );
}

function DialogoAcao({ acao, decisoes, fechar, concluido }: { acao: Acao; decisoes: Decisao[]; fechar(): void; concluido(): void }) {
  const [opcao, setOpcao] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [codigo, setCodigo] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const p = acao?.pedido;
  const achada = decisoes.find((d) => d.codigo.trim().toLowerCase() === codigo.trim().toLowerCase());

  function aoAbrir(aberto: boolean) {
    if (!aberto) { fechar(); setOpcao(null); setTexto(""); setCodigo(""); setErro(null); }
  }

  async function confirmar() {
    if (!acao || !p) return;
    setSalvando(true);
    setErro(null);
    let falha: string | null = null;
    if (acao.tipo === "whatsapp") {
      const { error } = await supabase.rpc("registrar_resposta_whatsapp_pedido", { _id: p.id, _opcao: opcao, _texto: p.aceita_texto ? texto.trim() || null : null });
      falha = error?.message ?? null;
    } else if (acao.tipo === "aplicar") {
      const { data, error } = await db.from("pedidos_decisao").update({ status: "aplicado", aplicado_em: new Date().toISOString(), nota_aplicacao: texto.trim() || null })
        .eq("id", p.id).eq("status", "respondido").select("id");
      falha = error?.message ?? (!data?.length ? "O pedido mudou enquanto a tela estava aberta. Atualize e tente de novo." : null);
    } else if (acao.tipo === "ligar") {
      if (!achada) falha = "Não achei essa decisão. Confira o código em Contexto e decisões.";
      else { const { error } = await db.from("pedidos_decisao").update({ decisao_estrategica_id: achada.id }).eq("id", p.id); falha = error?.message ?? null; }
    } else {
      const r = await chamarFuncao("cancelar", p.id);
      falha = r.ok ? null : r.erro ?? "Não foi possível cancelar.";
    }
    setSalvando(false);
    if (falha) { setErro(falha); return; }
    toast.success(acao.tipo === "whatsapp" ? "Resposta registrada." : acao.tipo === "aplicar" ? "Marcado como aplicado." : acao.tipo === "ligar" ? "Decisão ligada." : "Pedido cancelado.");
    aoAbrir(false);
    concluido();
  }

  const titulos = {
    whatsapp: ["Registrar resposta recebida pelo WhatsApp", "Fica gravada com o canal WhatsApp. A Lia não é avisada (você já sabe da resposta)."],
    aplicar: ["Marcar como aplicado", "Conte em uma linha o que foi feito com a resposta."],
    ligar: ["Ligar a uma decisão existente", "Código da decisão em Contexto e decisões (ex.: D-012 ou GOV-…)."],
    cancelar: ["Cancelar o pedido", "O pedido some da tela da pessoa e a Lia para de lembrar. O histórico fica guardado."],
  } as const;
  const podeConfirmar = !salvando && (acao?.tipo !== "whatsapp" || opcao !== null || texto.trim().length > 0) && (acao?.tipo !== "ligar" || !!achada);

  return (
    <Dialog open={!!acao} onOpenChange={aoAbrir}>
      <DialogContent className="max-w-lg">
        {acao && p && (
          <>
            <DialogHeader>
              <DialogTitle>{titulos[acao.tipo][0]}</DialogTitle>
              <DialogDescription>{titulos[acao.tipo][1]}</DialogDescription>
            </DialogHeader>
            <p className="text-sm font-medium">{p.pergunta}</p>
            {acao.tipo === "whatsapp" && (
              <div className="space-y-3">
                {!!opcoesDoPedido(p).length && (
                  <div className="flex flex-wrap gap-2">
                    {opcoesDoPedido(p).map((o) => (
                      <Button key={o.id} type="button" size="sm" variant={opcao === o.id ? "default" : "outline"} className={cn("rounded-full")} onClick={() => setOpcao(opcao === o.id ? null : o.id)}>{o.rotulo}</Button>
                    ))}
                  </div>
                )}
                {p.aceita_texto && <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} placeholder="O que ela respondeu (texto)" aria-label="Resposta em texto" />}
              </div>
            )}
            {acao.tipo === "aplicar" && <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} placeholder="ex.: liberei o painel para os diretores (PR #40)" aria-label="O que foi feito" />}
            {acao.tipo === "ligar" && (
              <div className="space-y-1.5">
                <Label htmlFor="pd-codigo">Código da decisão</Label>
                <Input id="pd-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="D-012" list="pd-codigos" />
                <datalist id="pd-codigos">{decisoes.map((d) => <option key={d.id} value={d.codigo}>{d.titulo}</option>)}</datalist>
                <p className="text-xs text-muted-foreground">{codigo.trim() ? (achada ? achada.titulo : "Nenhuma decisão com esse código.") : " "}</p>
              </div>
            )}
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => aoAbrir(false)}>Voltar</Button>
              <Button variant={acao.tipo === "cancelar" ? "destructive" : "default"} disabled={!podeConfirmar} onClick={confirmar}>
                {salvando && <Loader2 className="h-4 w-4 animate-spin" />} {acao.tipo === "cancelar" ? "Cancelar o pedido" : "Confirmar"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
