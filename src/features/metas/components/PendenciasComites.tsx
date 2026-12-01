import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronDown, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { GovAcao, contarPendencias, ordenarPendencias, seloPrazo } from "@/lib/governancaPendencias";
import { AtaStatus, empilharAtas } from "@/lib/rotinaSemanal";
import { ATAS_NOVAS_LIBERADAS_DIRETORES, AcaoReuniao, juntarFontes, seloOrigem } from "@/lib/atasReunioes";
import NomeOrganizacional from '@/components/estrutura/NomeOrganizacional';

const ATA_LBL: Record<string, string> = { entregue: "Entregue", em_andamento: "Em andamento", nao_entregue: "Não entregue" };

const data = (valor: string | null) => {
  if (!valor) return "—";
  const d = new Date(valor.length === 10 ? `${valor}T12:00:00` : valor);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("pt-BR");
};

export default function PendenciasComites({ cadeira, usuario, podeEditar, admin, vinculadas, onPuxar, status, onStatus, verAtasNovas = false }: {
  cadeira: string; usuario?: string; podeEditar: boolean; admin: boolean; vinculadas: string[]; onPuxar?: (acao: GovAcao) => void;
  status?: AtaStatus[]; onStatus?: (s: AtaStatus) => void;
  /** Atas validadas do app de Reuniões (cr17). Só para quem a chave da Naira libera (src/lib/atasReunioes.ts). */
  verAtasNovas?: boolean;
}) {
  const q = useQuery({
    queryKey: ["gov-pendencias", usuario, cadeira], enabled: !!cadeira && !!usuario,
    queryFn: async () => {
      const [acoes, log] = await Promise.all([
        supabase.rpc("gov_acoes_da_cadeira", { _cadeira: cadeira }),
        supabase.rpc("gov_ultima_sincronizacao", { _cadeira: cadeira }),
      ]);
      if (acoes.error) throw acoes.error;
      if (log.error) throw log.error;
      return { acoes: acoes.data as GovAcao[], sincronizado: log.data };
    }, refetchOnWindowFocus: true,
  });
  // Fonte nova, lida ao vivo do Postgres da LM pela função reunioes-ler. Se falhar, as ações antigas continuam.
  const qn = useQuery({
    queryKey: ["reunioes-ler-cadeira", usuario, cadeira], enabled: verAtasNovas && !!cadeira && !!usuario, retry: 1, staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("reunioes-ler", { body: { modo: "cadeira", cadeira } });
      if (error) throw error;
      return (data?.acoes ?? []) as AcaoReuniao[];
    },
  });
  const acoes = empilharAtas(ordenarPendencias(juntarFontes(q.data?.acoes ?? [], qn.data ?? [])), status ?? []);
  const cont = contarPendencias(acoes);
  return <Collapsible defaultOpen className="rounded border p-4" aria-label="Pendências de comitês">
    <CollapsibleTrigger asChild><Button variant="ghost" className="h-auto w-full justify-between gap-2 whitespace-normal text-left">
      <span className="flex flex-wrap items-center gap-2"><span className="font-semibold">Pendências das atas de reunião</span>
        <Badge variant="secondary">{cont.total} total</Badge><Badge variant="outline">{cont.vencidas} vencidas</Badge><Badge variant="outline">{cont.semPrazo} sem prazo</Badge>{acoes.some((a) => a.meu.status === "entregue") && <Badge variant="outline">{acoes.filter((a) => a.meu.status === "entregue").length} aguardando baixa</Badge>}
      </span><ChevronDown className="h-4 w-4 shrink-0" />
    </Button></CollapsibleTrigger>
    <CollapsibleContent className="pt-3 space-y-3">
      {q.isPending && <p className="text-sm text-muted-foreground">Carregando pendências…</p>}
      {q.isError && <p role="alert" className="text-sm text-destructive">Não foi possível carregar as pendências.</p>}
      {verAtasNovas && qn.isError && <p role="alert" className="text-sm text-destructive">Não foi possível carregar as atas do app de Reuniões agora. As pendências do app de Governança continuam abaixo.</p>}
      {!q.isPending && !q.isError && !acoes.length &&<p className="text-sm text-muted-foreground">Nenhuma pendência de ata para esta cadeira.</p>}
      {acoes.map(a => <div key={a.id} className="border-b pb-3 space-y-2">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between">
          <h3 className="min-w-0 break-words font-medium sm:flex-1">{a.titulo}</h3>
          {podeEditar && onPuxar && <Button size="sm" variant="outline" disabled={vinculadas.includes(a.id)} onClick={() => onPuxar(a)}><Plus className="mr-1 h-4 w-4" />{vinculadas.includes(a.id) ? "Já na semana" : "Puxar para a semana"}</Button>}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant={a.fonte === "reunioes" ? "secondary" : "outline"}>{seloOrigem(a)}</Badge>
          <Badge variant={seloPrazo(a.prazo) === "Vencida" ? "destructive" : "secondary"}>{seloPrazo(a.prazo) === "Vencida" ? `Vencida · ${data(a.prazo)}` : a.prazo ? data(a.prazo) : "Sem prazo"}</Badge>
          {a.prioridade && <Badge variant="outline">{a.prioridade}</Badge>}
          {a.precisa_escalar && <Badge variant="destructive">Escalar</Badge>}
        </div>
        <p className="text-sm text-muted-foreground break-words">Ata · {a.reuniao_titulo ?? "Reunião não informada"} ({data(a.reuniao_data)}) · Responsável: {a.fonte === "reunioes" ? (a.responsavel_origem ?? "—") : <NomeOrganizacional fonte="gov_acoes" id={a.id} campo="responsavel_origem" texto={a.responsavel_origem} />}</p>
        {onStatus && <div className="grid gap-2 sm:grid-cols-[200px_1fr]">
          <Select value={a.meu.status || "none"} disabled={!podeEditar} onValueChange={(v) => onStatus({ ...a.meu, titulo: a.titulo, status: (v === "none" ? "" : v) as AtaStatus["status"] })}>
            <SelectTrigger aria-label={`Seu status: ${a.titulo}`}><SelectValue placeholder="Seu status" /></SelectTrigger>
            <SelectContent><SelectItem value="none">Sem status</SelectItem>{Object.entries(ATA_LBL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Comentário (opcional)" maxLength={500} value={a.meu.comentario} disabled={!podeEditar} onChange={(e) => onStatus({ ...a.meu, titulo: a.titulo, comentario: e.target.value })} />
          {a.meu.status === "entregue" && <Badge variant="secondary" className="sm:col-span-2 w-fit">Entregue · aguardando baixa na Governança</Badge>}
        </div>}
        {!!a.outros_responsaveis?.length && <p className="text-sm text-muted-foreground">Compartilhada com: {a.outros_responsaveis.join(", ")}</p>}
      </div>)}
      <p className="text-xs text-muted-foreground">Fonte: app de Governança · sincronizado em {q.data?.sincronizado ? new Date(q.data.sincronizado).toLocaleString("pt-BR") : "—"}
        {admin && <> · <Link className="underline" to="/governanca/integracao">Integração Governança</Link></>}
      </p>
      {verAtasNovas && <p className="text-xs text-muted-foreground">Também: app de Reuniões, só atas validadas, lidas ao vivo{qn.isPending ? " (carregando…)" : qn.data ? ` · ${qn.data.length} ${qn.data.length === 1 ? "ação" : "ações"}` : ""}
        {!ATAS_NOVAS_LIBERADAS_DIRETORES && " · visível só para a Governança até a validação da Naira"}</p>}
    </CollapsibleContent>
  </Collapsible>;
}