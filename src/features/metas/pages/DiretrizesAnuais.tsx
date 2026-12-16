import { Link, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Compass, ArrowRight } from "lucide-react";
import data from "@/features/metas/data/okrs20262.json";
import { useConteudo } from "@/hooks/useConteudo";
import { EditarConteudo } from "@/components/EditarConteudo";
import { CHAVE_DIRETRIZES, DIRETRIZES_PADRAO, anoInicial, anosDisponiveis, diretrizesDoAno, type ConteudoDiretrizes } from "@/features/metas/lib/diretrizesAnuais";

type Okr = { codigo: string; titulo: string; leitura?: string; objetivos?: string[] };

/** Diretrizes anuais: as prioridades estratégicas de cada ano, com filtro por ano (d38). */
export default function DiretrizesAnuais() {
  const [sp, setSp] = useSearchParams();
  const { data: conteudo } = useConteudo<ConteudoDiretrizes>(CHAVE_DIRETRIZES, DIRETRIZES_PADRAO);
  const { data: okrs } = useConteudo<Okr[]>("okrs.2026-2", data.okrs as Okr[]);
  const anos = anosDisponiveis(conteudo);
  const ano = anoInicial(anos, sp.get("ano"));
  const { ano: reg, lista } = ano ? diretrizesDoAno(conteudo, ano) : { ano: null, lista: [] };
  const usaOkrs = reg?.__fonte === "okrs" && lista.length === 0;
  const escolher = (a: string) => { const n = new URLSearchParams(sp); n.set("ano", a); setSp(n, { replace: true }); };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Diretrizes anuais</h2>
          <p className="text-sm text-muted-foreground">As prioridades estratégicas de cada ano. Elas se ligam à árvore de KPIs (BSC) e se desdobram nos OKRs do semestre e na Cesta de metas.</p>
        </div>
        <EditarConteudo chave={CHAVE_DIRETRIZES} padrao={DIRETRIZES_PADRAO} titulo="Diretrizes anuais (um bloco por ano)" />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground">Ano:</span>
        {anos.map((a) => (
          <Button key={a} size="sm" variant={a === ano ? "default" : "outline"} onClick={() => escolher(a)}>{a}</Button>
        ))}
      </div>

      {reg?.observacao && <p className="text-sm text-muted-foreground">{reg.observacao}</p>}

      {lista.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {lista.map((d, i) => (
            <Card key={`${d.titulo}-${i}`}>
              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-start gap-2"><Compass className="h-4 w-4 text-primary shrink-0 mt-0.5" /><span>{d.titulo}</span></CardTitle></CardHeader>
              {(d.descricao || d.objetivos_bsc) && (
                <CardContent className="space-y-2 text-sm">
                  {d.descricao && <p className="text-muted-foreground">{d.descricao}</p>}
                  {d.objetivos_bsc && <div className="flex flex-wrap gap-1">{d.objetivos_bsc.split(/[,;\s]+/).filter(Boolean).map((c) => <Badge key={c} variant="outline" className="font-mono text-[10px]">{c}</Badge>)}</div>}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {usaOkrs && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">OKRs do semestre (prioridades de {ano})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {okrs.map((o) => (
              <div key={o.codigo} className="rounded border border-border p-2 text-sm">
                <div className="font-medium">{o.titulo}</div>
                {o.leitura && <p className="text-xs text-muted-foreground">{o.leitura}</p>}
              </div>
            ))}
            <Button asChild size="sm" variant="outline"><Link to="/okrs">Ver OKRs do semestre <ArrowRight className="h-3 w-3 ml-1" /></Link></Button>
          </CardContent>
        </Card>
      )}

      {ano && lista.length === 0 && !usaOkrs && (
        <Card><CardContent className="py-6 text-sm text-muted-foreground">As diretrizes de {ano} ainda não foram cadastradas. A Governança cadastra pelo botão "Editar".</CardContent></Card>
      )}
    </div>
  );
}
