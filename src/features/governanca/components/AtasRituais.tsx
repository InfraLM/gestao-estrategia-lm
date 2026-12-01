import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { hojeLocal } from "@/lib/governancaPendencias";
import type { AcaoReuniao, RitualAtas, VisaoRituais } from "@/lib/atasReunioes";

// Aba "Atas e rituais" (cr17): última ata validada de cada ritual, deliberações dela e ações abertas,
// lidas ao vivo do Postgres da LM pela função reunioes-ler. Nada é gravado. Sem transcrição nem resumo.

const dia = (v: string | null) => {
  if (!v) return "—";
  const d = new Date(v.length === 10 ? `${v}T12:00:00` : v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
};
const diaHora = (v: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "");
};
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Acao({ a, hoje, ritual }: { a: AcaoReuniao; hoje: string; ritual?: boolean }) {
  const vencida = !!a.prazo && a.prazo < hoje;
  return (
    <li className="space-y-1 border-b py-2 last:border-b-0">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={vencida ? "destructive" : "secondary"}>{vencida ? `Vencida ${dia(a.prazo)}` : a.prazo ? dia(a.prazo) : "Sem prazo"}</Badge>
        {a.precisa_escalar && <Badge variant="destructive">Escalar</Badge>}
        {a.prioridade && <Badge variant="outline">{a.prioridade}</Badge>}
        {ritual && <Badge variant="outline">{a.comite_codigo ?? "—"}</Badge>}
      </div>
      <p className="break-words text-sm font-medium">{a.titulo}</p>
      <p className="break-words text-xs text-muted-foreground">Resp.: {a.responsavel_origem ?? "não informado"}{a.responsavel_email && a.responsavel_origem !== a.responsavel_email ? ` (${a.responsavel_email})` : ""} · Ata de {dia(a.reuniao_data)}</p>
    </li>
  );
}

function Ritual({ r, hoje }: { r: RitualAtas; hoje: string }) {
  const u = r.ultima_ata;
  return (
    <Card className="min-w-0 space-y-3 p-4">
      <h3 className="break-words font-semibold">{r.codigo === "—" ? r.nome : `${r.codigo} · ${r.nome}`}</h3>
      <div className="space-y-1 text-sm">
        {u ? <>
          <p>Última ata validada: <span className="font-medium">{dia(u.inicio)}</span>{u.validada_por && <> · validada por {u.validada_por}{u.validada_em && ` em ${diaHora(u.validada_em)}`}</>}</p>
          <p className="text-muted-foreground">{u.participantes ? `Presentes ${u.presentes} de ${u.participantes}` : "Presença não informada"}{r.aguardando_validacao > 0 && ` · ${plural(r.aguardando_validacao, "ata aguardando validação", "atas aguardando validação")}`}</p>
        </> : <p className="text-muted-foreground">Nenhuma ata validada ainda{r.aguardando_validacao > 0 && ` · ${plural(r.aguardando_validacao, "ata aguardando validação", "atas aguardando validação")}`}</p>}
      </div>
      {u && <div className="space-y-1">
        <p className="text-sm font-medium">Deliberações ({r.deliberacoes.length})</p>
        {r.deliberacoes.length ? <ul className="list-disc space-y-1 pl-5 text-sm">{r.deliberacoes.map((d) => (
          <li key={d.id} className="break-words">{d.titulo}{d.responsavel && <span className="text-muted-foreground"> · resp. {d.responsavel}</span>}</li>))}</ul>
          : <p className="text-sm text-muted-foreground">Nenhuma deliberação nesta ata.</p>}
      </div>}
      <div className="space-y-1">
        <p className="text-sm font-medium">Ações abertas ({r.acoes.length}){r.vencidas > 0 && ` · ${plural(r.vencidas, "vencida", "vencidas")}`}{r.escalar > 0 && ` · ${r.escalar} para escalar`}</p>
        {r.acoes.length ? <ul>{r.acoes.map((a) => <Acao key={a.id} a={a} hoje={hoje} />)}</ul>
          : <p className="text-sm text-muted-foreground">Nenhuma ação aberta.</p>}
      </div>
    </Card>
  );
}

export default function AtasRituais() {
  const [filtro, setFiltro] = useState("todos");
  const hoje = hojeLocal();
  const q = useQuery({
    queryKey: ["reunioes-ler-rituais"], retry: 1, staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("reunioes-ler", { body: { modo: "rituais" } });
      if (error) throw error;
      return data as VisaoRituais;
    },
  });
  if (q.isPending) return <p className="text-sm text-muted-foreground">Carregando as atas do app de Reuniões…</p>;
  if (q.isError) return <p role="alert" className="text-sm text-destructive">Não foi possível carregar as atas do app de Reuniões agora. Tente de novo em alguns minutos.</p>;
  const { rituais, sem_dono } = q.data;
  const visiveis = filtro === "todos" ? rituais : rituais.filter((r) => r.codigo === filtro);
  const semDono = filtro === "todos" ? sem_dono : sem_dono.filter((a) => (a.comite_codigo?.trim() || "—") === filtro);
  const temAta = rituais.some((r) => r.ultima_ata);

  return (
    <div className="min-w-0 space-y-4">
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Atas e rituais</h2>
            <p className="text-sm text-muted-foreground">Só atas validadas no app de Reuniões. Visível para a Governança e o CEO até a validação da Naira.</p>
          </div>
          {rituais.length > 1 && <div className="w-full space-y-1 sm:w-64"><Label htmlFor="atas-ritual">Ritual</Label>
            <Select value={filtro} onValueChange={setFiltro}><SelectTrigger id="atas-ritual"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="todos">Todos</SelectItem>{rituais.map((r) => <SelectItem key={r.codigo} value={r.codigo}>{r.codigo === "—" ? r.nome : `${r.codigo} · ${r.nome}`}</SelectItem>)}</SelectContent></Select></div>}
        </div>
      </Card>
      {!temAta && <p className="text-sm text-muted-foreground">Nenhuma ata validada recebida do app de Reuniões ainda.</p>}
      {visiveis.map((r) => <Ritual key={r.codigo} r={r} hoje={hoje} />)}
      {semDono.length > 0 && <Card className="min-w-0 space-y-2 p-4">
        <h3 className="font-semibold">Sem dono ({semDono.length})</h3>
        <p className="text-sm text-muted-foreground">Ações sem e-mail ou com e-mail que não é de nenhum diretor. Ajuste o responsável na ata, no app de Reuniões.</p>
        <ul>{semDono.map((a) => <Acao key={a.id} a={a} hoje={hoje} ritual />)}</ul>
      </Card>}
    </div>
  );
}
