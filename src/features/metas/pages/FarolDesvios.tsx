import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Explicacao, TituloComAjuda } from "@/components/ajuda/Explicacao";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MESES_2S26, useMetasBase } from "@/hooks/useMetasBase";
import { useReuniaoMensal } from "@/features/metas/hooks/useReuniaoMensal";
import { mesPadrao, mesPorExtenso, metaTexto, resultadoTexto } from "@/features/metas/lib/reuniaoMensal";
import { FCA_TXT, TENDENCIA_TXT, farolDesvios, faltaTexto, seguidosTexto, type GrupoDesvio, type ItemDesvio, type Secao } from "@/features/metas/lib/farolDesvios";
import type { CorFarol } from "@/lib/farol";
import { cn } from "@/lib/utils";

const COR: Record<CorFarol, { txt: string; cls: string; ponto: string }> = {
  vermelho: { txt: "Vermelho", cls: "bg-destructive/15 text-destructive", ponto: "bg-destructive" },
  amarelo: { txt: "Amarelo", cls: "bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200", ponto: "bg-yellow-400" },
  verde: { txt: "Na meta", cls: "bg-success/15 text-success", ponto: "bg-success" },
};
const SECOES: { id: Secao; titulo: string; ajuda: string; vazio: string }[] = [
  { id: "objetivos", titulo: "Objetivos estratégicos", ajuda: "metas.desvios.objetivos", vazio: "Nenhum indicador estratégico ou tático ativo." },
  { id: "okrs", titulo: "OKRs", ajuda: "metas.desvios.okrs", vazio: "Nenhum KR ativo." },
  { id: "cesta", titulo: "Cesta de metas", ajuda: "metas.desvios.cesta", vazio: "Nenhum item da cesta ativo." },
];

function Selo({ cor }: { cor: CorFarol | null }) {
  if (!cor) return <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">Sem farol</span>;
  return <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs", COR[cor].cls)}><span className={cn("h-2 w-2 rounded-full", COR[cor].ponto)} aria-hidden />{COR[cor].txt}</span>;
}

function Tendencia({ t }: { t: ItemDesvio["tendencia"] }) {
  if (!t) return null;
  const Icone = t === "melhorando" ? TrendingUp : t === "piorando" ? TrendingDown : Minus;
  return <span className={cn("inline-flex items-center gap-1", t === "melhorando" ? "text-success" : t === "piorando" ? "text-destructive" : "text-muted-foreground")}><Icone className="h-3.5 w-3.5" aria-hidden />{TENDENCIA_TXT[t]}</span>;
}

function Item({ i, mostrarCadeira }: { i: ItemDesvio; mostrarCadeira: boolean }) {
  const l = i.linha;
  return (
    <li data-testid={`desvio-${l.id}`} className="space-y-1 py-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 break-words font-medium">{l.nome}</p>
        <div className="flex flex-wrap gap-1">{l.critico && <span className="rounded bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">Desvio crítico</span>}<Selo cor={l.cor} /></div>
      </div>
      <p className="text-sm text-muted-foreground">{`meta ${metaTexto(l)} · ${resultadoTexto(l)}`}{mostrarCadeira ? ` · ${l.cadeira}` : ""}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="font-medium">{faltaTexto(i)}</span>
        <span>{seguidosTexto(i.mesesSeguidos)}</span>
        <Tendencia t={i.tendencia} />
        {l.cor === "vermelho" && <Link to="/lancamentos?aba=reuniao" className={cn("underline underline-offset-2", i.fca === "completa" ? "text-success" : "text-destructive")}>{FCA_TXT[i.fca]}</Link>}
      </div>
    </li>
  );
}

function Grupo({ g, secao }: { g: GrupoDesvio; secao: Secao }) {
  return (
    <details open={g.cor === "vermelho"} className="group rounded-lg border bg-card">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 p-3 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden />
        <span className="min-w-0 flex-1 break-words font-semibold">{g.titulo}</span>
        <Selo cor={g.cor} />
        <span className="text-xs text-muted-foreground">{`${g.fora.length} de ${g.total} fora da meta`}</span>
      </summary>
      <div className="border-t px-3">
        {g.fora.length ? <ul className="divide-y">{g.fora.map((i) => <Item key={i.linha.id} i={i} mostrarCadeira={secao !== "cesta"} />)}</ul>
          : <p className="py-2 text-sm text-muted-foreground">{g.comFarol ? "Todos os itens com farol estão na meta." : "Nenhum item com farol neste mês."}</p>}
      </div>
    </details>
  );
}

/** Farol de desvios: objetivos, OKRs e cesta com a pior cor de cada grupo e a análise de cada item fora da meta. Só leitura. */
export default function FarolDesvios() {
  const [mes, setMes] = useState(() => mesPadrao());
  const b = useMetasBase();
  const { linhas, carregando, erro } = useReuniaoMensal(mes);
  const secoes = useMemo(() => farolDesvios(linhas, mes, b.objetivos, b.okrs), [linhas, mes, b.objetivos, b.okrs]);

  if (erro) return <p role="alert" className="text-sm text-destructive">Não foi possível carregar o farol de desvios. Atualize a página.</p>;
  if (carregando) return <p className="text-sm text-muted-foreground">Carregando…</p>;

  return (
    <div className="min-w-0 space-y-4">
      <Card className="space-y-3 p-4">
        <h2 className="text-lg font-semibold"><TituloComAjuda id="metas.desvios.resumo">Farol de desvios · {mesPorExtenso(mes)}</TituloComAjuda></h2>
        <div className="flex flex-wrap gap-2 text-sm">{SECOES.map((s) => {
          const gs = secoes[s.id];
          return <span key={s.id} className="rounded bg-muted px-2 py-0.5">{`${s.titulo}: ${gs.filter((g) => g.cor === "vermelho").length} vermelhos, ${gs.filter((g) => g.cor === "amarelo").length} amarelos de ${gs.length}`}</span>;
        })}</div>
        <div className="w-40 space-y-1"><Label htmlFor="desvios-mes">Mês</Label>
          <Select value={mes} onValueChange={setMes}><SelectTrigger id="desvios-mes"><SelectValue /></SelectTrigger>
            <SelectContent>{MESES_2S26.map((m) => <SelectItem key={m} value={m}>{mesPorExtenso(m)}</SelectItem>)}</SelectContent></Select></div>
        <p className="text-xs text-muted-foreground">A cor de cada objetivo, OKR ou cadeira é a pior cor entre os seus itens. O FCA de cada vermelho está na aba <Link to="/lancamentos?aba=reuniao" className="underline underline-offset-2">Reunião mensal</Link>.</p>
      </Card>
      {SECOES.map((s) => (
        <section key={s.id} className="space-y-2" aria-label={s.titulo}>
          <h3 className="flex items-center gap-1 font-semibold">{s.titulo}<Explicacao id={s.ajuda} /></h3>
          {secoes[s.id].length ? secoes[s.id].map((g) => <Grupo key={g.id} g={g} secao={s.id} />) : <p className="text-sm text-muted-foreground">{s.vazio}</p>}
        </section>
      ))}
    </div>
  );
}
