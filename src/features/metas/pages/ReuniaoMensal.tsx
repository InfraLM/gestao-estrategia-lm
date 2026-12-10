import { useState, type ReactNode } from "react";
import { Explicacao, TituloComAjuda } from "@/components/ajuda/Explicacao";
import { ChevronRight, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MESES_2S26 } from "@/hooks/useMetasBase";
import { useReuniaoMensal } from "@/features/metas/hooks/useReuniaoMensal";
import { agrupar, detalhesAcao, faltaPreencher, mesPadrao, mesPorExtenso, metaTexto, resultadoTexto, resumoReuniao, type EstadoAnalise, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";
import { cn } from "@/lib/utils";

const ESTADO: Record<EstadoAnalise, { txt: string; cls: string }> = {
  completa: { txt: "Com análise", cls: "bg-success/15 text-success" },
  incompleta: { txt: "Análise incompleta", cls: "bg-warning/15 text-warning" },
  sem: { txt: "Sem análise", cls: "bg-muted text-muted-foreground" },
};
const AMARELO = "bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200";
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Bloco({ titulo, aberto, children, ajuda }: { titulo: string; aberto?: boolean; children: ReactNode; ajuda?: string }) {
  return (
    <details open={aberto} className="group rounded-lg border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-3 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden /><span className="min-w-0 break-words font-semibold">{titulo}</span>{ajuda && <Explicacao id={ajuda} />}
      </summary>
      <div className="space-y-3 border-t p-3">{children}</div>
    </details>
  );
}

function Vermelho({ l, outro }: { l: LinhaReuniao; outro: string }) {
  const e = ESTADO[l.estado];
  return (
    <div data-testid={`linha-${l.id}`} className="space-y-3 rounded-lg border border-destructive/40 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words font-medium">{l.nome}</p>
          <p className="text-sm text-muted-foreground">{`meta ${metaTexto(l)} · ${resultadoTexto(l)}`}</p>
          <p className="text-xs text-muted-foreground">{outro}</p>
        </div>
        <div className="flex flex-wrap gap-1 text-xs">
          {l.critico && <span className="rounded bg-destructive px-2 py-0.5 text-destructive-foreground">Desvio crítico</span>}
          <span className={cn("rounded px-2 py-0.5", e.cls)}>{e.txt}</span>
        </div>
      </div>
      {l.estado !== "sem" && l.analise && (
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          {([["Causa", l.analise.causa], ["Impacto", l.analise.impacto], ["Ação", l.analise.acao]] as const).map(([t, v]) => (
            <div key={t} className="min-w-0">
              <dt className="text-xs font-semibold text-muted-foreground">{t}</dt>
              <dd className={cn("whitespace-pre-line break-words", !v && "text-muted-foreground")}>{v || "não informado"}</dd>
              {t === "Ação" && detalhesAcao(l.analise).map((d) => <dd key={d} className="mt-1 break-words text-xs text-muted-foreground">{d}</dd>)}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

const Lista = ({ linhas, por }: { linhas: LinhaReuniao[]; por: "cadeira" | "objetivo" }) => (
  <>{agrupar(linhas, por).map((g) => (
    <div key={g.titulo}>
      <p className="text-xs font-semibold text-muted-foreground">{g.titulo}</p>
      <ul className="divide-y text-sm">{g.linhas.map((l) => (
        <li key={l.id} className="flex flex-col gap-0.5 py-1.5 sm:flex-row sm:justify-between sm:gap-4">
          <span className="min-w-0 break-words">{l.nome}</span>
          <span className="text-muted-foreground sm:text-right">{`meta ${metaTexto(l)} · ${resultadoTexto(l)}`}</span>
        </li>))}</ul>
    </div>))}</>
);

/** Reunião Mensal de Resultados: abre nos vermelhos do mês, com a análise que cada diretor enviou no formulário semanal. Só leitura. */
export default function ReuniaoMensal() {
  const [mes, setMes] = useState(() => mesPadrao());
  const [por, setPor] = useState<"cadeira" | "objetivo">("cadeira");
  const [gerando, setGerando] = useState(false);
  const { linhas, carregando, erro } = useReuniaoMensal(mes);

  const baixar = async () => {
    setGerando(true);
    try {
      const { gerarPdfReuniao, nomePdfReuniao } = await import("@/features/metas/lib/reuniaoMensalPdf");
      gerarPdfReuniao({ mes, linhas, por, geradoEm: new Date() }).save(nomePdfReuniao(mes));
    } catch { toast.error("Não foi possível gerar o PDF. Tente de novo."); } finally { setGerando(false); }
  };

  if (erro) return <p role="alert" className="text-sm text-destructive">Não foi possível carregar os dados da reunião. Atualize a página.</p>;
  if (carregando) return <p className="text-sm text-muted-foreground">Carregando…</p>;

  const r = resumoReuniao(linhas);
  const cor = (c: LinhaReuniao["cor"]) => linhas.filter((l) => l.cor === c);
  const vermelhos = agrupar(cor("vermelho"), por);
  const falta = faltaPreencher(linhas);
  const nFalta = falta.reduce((n, f) => n + f.semNumero.length + f.semAnalise.length, 0);
  const analises = [r.comAnalise && `${r.comAnalise} com análise`, r.incompleta && plural(r.incompleta, "incompleta", "incompletas"), r.semAnalise && `${r.semAnalise} sem análise`].filter(Boolean).join(", ");

  return (
    <div className="min-w-0 space-y-4">
      <Card className="space-y-4 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-lg font-semibold"><TituloComAjuda id="metas.reuniao.resumo">Reunião Mensal · {mesPorExtenso(mes)}</TituloComAjuda></h2>
          <Button onClick={baixar} disabled={gerando}><Download className="mr-1 h-4 w-4" />{gerando ? "Gerando…" : "Baixar PDF"}</Button>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded bg-destructive/15 px-2 py-0.5 text-destructive">{plural(r.vermelho, "vermelho", "vermelhos")}</span>
          <span className={cn("rounded px-2 py-0.5", AMARELO)}>{plural(r.amarelo, "amarelo", "amarelos")}</span>
          <span className="rounded bg-success/15 px-2 py-0.5 text-success">{r.verde} na meta</span>
        </div>
        {analises && <p className="text-sm text-muted-foreground">Vermelhos: {analises}.</p>}
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40 space-y-1"><Label htmlFor="reuniao-mes">Mês</Label>
            <Select value={mes} onValueChange={setMes}><SelectTrigger id="reuniao-mes"><SelectValue /></SelectTrigger>
              <SelectContent>{MESES_2S26.map((m) => <SelectItem key={m} value={m}>{mesPorExtenso(m)}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1" role="group" aria-label="Ver por"><p className="text-sm font-medium">Ver por</p>
            <div className="flex gap-1">{(["cadeira", "objetivo"] as const).map((p) => (
              <Button key={p} type="button" variant={por === p ? "default" : "outline"} aria-pressed={por === p} onClick={() => setPor(p)}>{p === "cadeira" ? "Cadeira" : "Objetivo"}</Button>))}</div></div>
        </div>
      </Card>

      {r.vermelho + r.amarelo + r.verde === 0 ? <p className="text-sm text-muted-foreground">Nenhum indicador com farol neste mês.</p>
        : !r.vermelho && <p className="text-sm text-muted-foreground">Nenhum indicador vermelho neste mês.</p>}
      {vermelhos.map((g) => <Bloco key={`${por}-${g.titulo}`} titulo={g.titulo} aberto>{g.linhas.map((l) => <Vermelho key={l.id} l={l} outro={por === "cadeira" ? l.objetivo : l.cadeira} />)}</Bloco>)}
      {r.amarelo > 0 && <Bloco titulo={`Amarelos (${r.amarelo})`}><Lista linhas={cor("amarelo")} por={por} /></Bloco>}
      {r.verde > 0 && <Bloco titulo={`Na meta (${r.verde})`}><Lista linhas={cor("verde")} por={por} /></Bloco>}
      {nFalta > 0 && <Bloco titulo={`Falta preencher (${nFalta})`} ajuda="metas.reuniao.falta-preencher">{falta.map((f) => (
        <div key={f.cadeira} className="space-y-1 text-sm">
          <p className="font-medium">{f.cadeira}</p>
          {f.semNumero.length > 0 && <p className="break-words text-muted-foreground">Sem número: {f.semNumero.join("; ")}</p>}
          {f.semAnalise.length > 0 && <p className="break-words text-muted-foreground">Vermelho sem análise completa: {f.semAnalise.join("; ")}</p>}
        </div>))}</Bloco>}
    </div>
  );
}
