// Painel de resultados no filtro 2027 (d32, áudio da Naira de 14/12/2026): "em 2027 vai ser a NSM, os objetivos
// estratégicos, a árvore de KPIs e por fim as diretrizes de 2027". Ainda sem números: os lançamentos de 2027 começam
// em janeiro. As diretrizes vêm do mesmo cadastro da tela Prioridade estratégica › Diretrizes anuais (PR #47).
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { useConteudo } from "@/hooks/useConteudo";
import { CHAVE_DIRETRIZES, DIRETRIZES_PADRAO, diretrizesDoAno, type ConteudoDiretrizes } from "@/features/metas/lib/diretrizesAnuais";
import type { LinhaPainel, PerspectivaArvore } from "@/features/estrategia/lib/painelResultados";

const ANO = "2027";

function Faixa({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs text-primary tabular-nums">{n}</span>{titulo}
      </h3>
      {children}
    </section>
  );
}

export function Painel2027({ nsm, bsc }: { nsm: LinhaPainel | undefined; bsc: PerspectivaArvore[] }) {
  const { data: conteudo } = useConteudo<ConteudoDiretrizes>(CHAVE_DIRETRIZES, DIRETRIZES_PADRAO);
  const { lista } = diretrizesDoAno(conteudo, ANO);

  return (
    <div className="space-y-5">
      <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
        Estrutura de 2027. Os números entram a partir dos lançamentos de janeiro de 2027; até lá a tela mostra só o desenho.
      </p>

      <Faixa n={1} titulo="North Star Metric">
        <Card className="p-4">
          <div className="text-xs font-semibold text-primary inline-flex items-center gap-1">NSM<Explicacao id="estrategia.painel.nsm" /></div>
          <div className="text-base font-semibold">{nsm?.i.nome ?? "NSM ainda não cadastrada"}</div>
        </Card>
      </Faixa>

      <Faixa n={2} titulo="Objetivos estratégicos">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {bsc.map((p) => (
            <Card key={p.chave} className="p-3 space-y-2">
              <div className="text-sm font-semibold">{p.nome}</div>
              <ul className="space-y-1.5 text-xs">
                {p.objetivos.map((o) => <li key={o.id}><span className="font-semibold text-primary">{o.codigo}</span> {o.descricao}</li>)}
              </ul>
            </Card>
          ))}
        </div>
      </Faixa>

      <Faixa n={3} titulo="Árvore de KPIs · BSC">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {bsc.map((p) => (
            <Card key={p.chave} className="p-3 space-y-2">
              <div className="text-sm font-semibold">{p.nome}</div>
              {p.objetivos.map((o) => (
                <div key={o.id} className="space-y-0.5 text-xs">
                  <div className="font-semibold text-primary">{o.codigo}</div>
                  <ul className="space-y-0.5">{o.estrategicos.map((l) => <li key={l.i.id} className="truncate" title={l.i.nome}>{l.i.nome}</li>)}</ul>
                  {o.taticos.length > 0 && <div className="text-muted-foreground">+ {o.taticos.length} {o.taticos.length === 1 ? "KPI tático" : "KPIs táticos"}</div>}
                </div>
              ))}
            </Card>
          ))}
        </div>
      </Faixa>

      <Faixa n={4} titulo="Diretrizes de 2027">
        {lista.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {lista.map((d, k) => (
              <Card key={k} className="p-3 space-y-1">
                <div className="text-sm font-semibold">{d.titulo}</div>
                {d.descricao && <p className="text-xs text-muted-foreground whitespace-pre-line">{d.descricao}</p>}
                {d.objetivos_bsc && <p className="text-[11px] text-primary">Objetivos do BSC: {d.objetivos_bsc}</p>}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-3 text-xs text-muted-foreground">
            As diretrizes de 2027 ainda não foram cadastradas (a Naira vai enviar). Elas entram em{" "}
            <Link to={`/diretrizes-anuais?ano=${ANO}`} className="text-primary underline-offset-2 hover:underline">Prioridade estratégica › Diretrizes anuais</Link>{" "}
            e aparecem aqui sozinhas.
          </Card>
        )}
      </Faixa>
    </div>
  );
}
