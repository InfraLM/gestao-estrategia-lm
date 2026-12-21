import { useOkrsSemestre } from "@/hooks/useOkrsSemestre";
import { organizarOkrs } from "../lib/okrPainel";
// Painel de resultados da árvore de KPIs (cr06 / c04): NSM → árvore de KPIs do BSC → OKRs → KRs, e a cesta de metas por
// cadeira, com filtro por ano (d32, áudio da Naira de 14/12/2026; 2027 em Painel2027).
// Só leitura, mesmo cálculo da Matriz de apontamentos (lib/painelResultados). Visível só para Naira, Ian e Áurea (podeVerPainel).
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Flame, Link2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useMetasBase, NOME_MES, fmtNum } from "@/hooks/useMetasBase";
import { carregarSituacoesKpi } from "@/hooks/useAvaliacoesBsc";
import { mapaArvore, AVALIACAO_LBL, STATUS_ENTREGA_LBL, type CheckoutReg } from "@/lib/avaliacaoBsc";
import { FORMA_LABEL, type FormaApuracao } from "@/lib/analiseMetas";
import { useRegrasFarol } from "@/features/metas/hooks/useRegrasFarol";
import { fmtPct, pctDoIndicador } from "@/features/metas/lib/regrasFarol";
import type { Celula } from "@/features/metas/lib/matrizApontamentos";
import { cn } from "@/lib/utils";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { ArvoreVisual, CestaBlocos } from "@/features/estrategia/components/PainelArvoreVisual";
import { Painel2027 } from "@/features/estrategia/components/Painel2027";
import { Button } from "@/components/ui/button";
import { anoInicial } from "@/features/metas/lib/diretrizesAnuais";
import rev02 from "@/data/bscRev02.json";
import {
  ANOS_PAINEL, MESES_PAINEL, SITUACOES, SITUACAO_LBL, arvoreBsc, montarPainel, resumir,
  type Bloco, type IndPainel, type LinhaPainel, type Situacao,
} from "@/features/estrategia/lib/painelResultados";

const db = supabase as any;
const COR_SIT: Record<Situacao, string> = {
  verde: "bg-success/15 text-success",
  amarelo: "bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200",
  vermelho: "bg-destructive/15 text-destructive",
  acompanhamento: "bg-muted text-muted-foreground",
  sem_lancamento: "border border-dashed text-muted-foreground",
};
const FORMA_CURTA: Record<FormaApuracao, string> = { mes: "Mês", soma: "Soma", media: "Média", dezembro: "Dezembro", entrega: "Entrega" };
const BLOCO_LBL: Record<Bloco, string> = { nsm: "NSM", bsc: "Árvore de KPIs (BSC)", okr: "OKRs (KRs)", cesta: "Cesta de metas" };
const mesCurto = (c: string) => `${NOME_MES[c.slice(5)]}/26`;
const pct = (v: number | null | undefined) => (v == null ? "" : `${Math.round(v * 100)}%`);
const comUnidade = (v: number | null | undefined, u?: string | null) => (v == null ? "—" : `${fmtNum(v)}${u === "%" ? "%" : ""}`);

/** Texto curto de uma célula: número, declaração ou status da entrega. */
function textoCelula(x: Celula | null | undefined, unidade?: string | null) {
  if (!x) return "—";
  if (x.fonte === "entrega") return x.status_entrega ? STATUS_ENTREGA_LBL[x.status_entrega] : "—";
  if (x.fonte === "declarado" && (x.aval === "on" || x.aval === "off")) return `${AVALIACAO_LBL[x.aval]} (declarado)`;
  return comUnidade(x.valor, unidade);
}
const corCelula = (x: Celula | undefined) =>
  !x ? "" : x.farol ? COR_SIT[x.farol] : x.valor != null || x.status_entrega || (x.fonte === "declarado" && x.aval !== "pendente") ? COR_SIT.acompanhamento : "text-muted-foreground";

export default function PainelResultados() {
  const b = useMetasBase();
  const semestre = useOkrsSemestre();
  const { regras } = useRegrasFarol();
  const [sp, setSp] = useSearchParams();
  const ano = anoInicial(ANOS_PAINEL, sp.get("ano")) ?? "2026";
  const escolherAno = (a: string) => { const n = new URLSearchParams(sp); n.set("ano", a); setSp(n, { replace: true }); };
  const [fontes, setFontes] = useState<{ lancs: any[]; metas: any[]; cks: (CheckoutReg & { cadeira_id: string })[]; arv: { m: Record<string, string>; d: string | null } } | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    Promise.all([
      db.from("mt_lancamentos").select("indicador_id,competencia,valor,revisao,sem_medicao,declaracao,justificativa,status_entrega,avanco_pct,updated_at,analise_snapshot"),
      db.from("mt_metas_mensais").select("indicador_id,competencia,meta_mes"),
      carregarSituacoesKpi(),
      db.from("conteudo_editavel").select("valor,updated_at").eq("chave", "bsc.rev02").maybeSingle(),
    ]).then(([l, m, s, a]: any[]) => {
      if (l.error || m.error) setErro(true);
      setFontes({ lancs: l.data ?? [], metas: m.data ?? [], cks: s.data as any, arv: { m: mapaArvore((a.data?.valor ?? rev02) as any[]), d: a.data?.updated_at ?? null } });
    }).catch(() => setErro(true));
  }, []);

  const calculadas = useMemo(() => !fontes ? [] : montarPainel(b.indicadores as unknown as IndPainel[], {
    lancs: fontes.lancs, metas: fontes.metas, checkouts: fontes.cks, arvore: fontes.arv, farolPct: (id) => pctDoIndicador(regras, id),
  }), [b.indicadores, fontes, regras]);

  const { linhas, grupos, dados, pendencias, avulsas } = useMemo(
    () => organizarOkrs(semestre, calculadas), [semestre, calculadas],
  );

  if (b.loading || (!fontes && !erro)) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (erro) return <p className="text-sm text-destructive">Não foi possível carregar os lançamentos. Recarregue a página.</p>;

  const cadeira = (id: string | null) => b.cadeiras.find((c) => c.id === id);
  const dono = (l: LinhaPainel) => {
    const kr = dados.get(l.i.id);
    if (kr) return [
      kr.responsavel || cadeira(l.i.cadeira_id)?.nome, kr.tipo,
      kr.peso != null ? "Peso " + fmtNum(kr.peso * 100) + "%" : null,
      kr.meta && "Meta cadastrada: " + kr.meta, kr.objetivos?.join(", "), kr.obs,
    ].filter(Boolean).join(" · ") || "—";
    const c = cadeira(l.i.cadeira_id); return c ? `${c.nome}${c.diretor_nome ? ` · ${c.diretor_nome}` : ""}` : "—"; };
  const blocos: Bloco[] = ["nsm", "bsc", "okr", "cesta"];
  const bsc = arvoreBsc(linhas, b.objetivos);
  const nsm = linhas.find((l) => l.bloco === "nsm");
  const cadeirasCesta = b.cadeiras.filter((c) => linhas.some((l) => l.bloco === "cesta" && l.i.cadeira_id === c.id));
  const ultimoComDado = linhas.map((l) => l.ultimoMes).filter(Boolean).sort().pop() as string | undefined;

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-start gap-2">
          <div className="min-w-0">
            <h2 className="font-semibold inline-flex items-center gap-1.5">Painel de resultados · {ano === "2026" ? "2º semestre de 2026" : ano} <Explicacao id="estrategia.painel.visao-geral" /></h2>
            <p className="text-xs text-muted-foreground">
              {ano === "2026" ? <>
                NSM, árvore de KPIs do BSC nas 4 perspectivas, OKRs 2026/2 com os KRs e a cesta de metas de cada cadeira. A meta cadastrada vem de OKRs do Semestre. O farol usa a meta de apuração da Matriz de apontamentos
                (lançamento do mês; sem lançamento, o último checkout enviado).{ultimoComDado ? ` Último mês com número: ${mesCurto(ultimoComDado)}.` : ""}
              </> : "NSM, objetivos estratégicos, árvore de KPIs do BSC e as diretrizes do ano."}
            </p>
          </div>
          <Badge variant="outline" className="ml-auto shrink-0">Prévia: só Naira, Ian e Áurea veem</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ano do painel">
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">Ano <Explicacao id="estrategia.painel.ano" /></span>
          {[...ANOS_PAINEL].sort().map((a) => (
            <Button key={a} size="sm" variant={a === ano ? "default" : "outline"} aria-pressed={a === ano} onClick={() => escolherAno(a)}>{a}</Button>
          ))}
        </div>
        {ano === "2026" && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <Explicacao id="estrategia.painel.resumo-situacoes" />
          {blocos.map((bl) => {
            const r = resumir(linhas.filter((l) => l.bloco === bl));
            return (
              <span key={bl}><span className="font-medium">{BLOCO_LBL[bl]}</span>{" "}
                <span className="text-muted-foreground">{SITUACOES.filter((s) => r[s] > 0).map((s) => `${r[s]} ${SITUACAO_LBL[s].toLowerCase()}`).join(", ")}</span>
              </span>
            );
          })}
        </div>}
      </Card>

      {ano !== "2026" ? <Painel2027 nsm={nsm} bsc={bsc} /> : <>
      <ArvoreVisual
        nsm={nsm} bsc={bsc} tituloOkrs="OKRs 2026/2"
        okrs={grupos} />
      {(pendencias.length > 0 || avulsas.length > 0) && (
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer font-medium">Conferir vínculos do semestre ({pendencias.length + avulsas.length})</summary>
          <p className="my-2 text-muted-foreground">Itens sem vínculo único ficam fora dos totais de OKRs. Confira os códigos no cadastro do semestre e na rotina.</p>
          <ul className="list-disc pl-5">{pendencias.map((texto, i) => <li key={i}>{texto}</li>)}</ul>
          <Grupo titulo="Indicadores da rotina sem vínculo único" linhas={avulsas} dono={dono} />
        </details>
      )}

      <section className="space-y-3 pt-4">
        <div>
          <h3 className="font-semibold inline-flex items-center gap-1.5">Cesta de metas por cadeira <Explicacao id="estrategia.painel.cesta" /></h3>
          <p className="text-xs text-muted-foreground">Um traço por item, na cor da situação. Clique na cadeira para ver o mês a mês.</p>
        </div>
        <CestaBlocos cadeiras={cadeirasCesta.map((c) => ({ id: c.id, nome: c.nome, diretor: c.diretor_nome, linhas: linhas.filter((l) => l.bloco === "cesta" && l.i.cadeira_id === c.id) }))} />
      </section>

      <section className="space-y-4 pt-4">
        <h3 className="font-semibold inline-flex items-center gap-1.5">Mês a mês <Explicacao id="estrategia.painel.mes-a-mes" /></h3>
        <Grupo titulo="North Star Metric (NSM)" linhas={linhas.filter((l) => l.bloco === "nsm")} dono={dono} />
        {bsc.map((p) => <Grupo key={p.chave} id={`pr-persp-${p.chave}`} titulo={`Árvore de KPIs: ${p.nome}`} linhas={p.objetivos.flatMap((o) => [...o.estrategicos, ...o.taticos])} dono={dono} />)}
        {grupos.map(o => <Grupo key={o.id} titulo={o.titulo} linhas={o.linhas} dono={dono} />)}
        {cadeirasCesta.map((c) => <Grupo key={c.id} id={`pr-cad-${c.id}`} titulo={`Cesta: ${c.nome}${c.diretor_nome ? ` (${c.diretor_nome})` : ""}`} linhas={linhas.filter((l) => l.bloco === "cesta" && l.i.cadeira_id === c.id)} dono={dono} comPeso />)}
      </section>

      <p className="text-xs text-muted-foreground">
        Situação: farol do último mês que já tem farol (verde na meta; amarelo abaixo da meta mas a até {fmtPct(regras.geralPct)} dela, ou na faixa
        própria do indicador; vermelho fora disso). "Em acompanhamento": há número ou declaração, mas ainda sem farol (mês aberto, sem meta
        mensal ou meta do semestre declarada). "Sem lançamento": nenhum número no app. Apurado: o número ou a declaração mais recente; se ele ainda
        não tem farol, a situação mostra de que mês é o farol. Soma e média acumulam os meses do semestre com número.
        Sem nota ponderada: o peso da cesta aparece só como referência. Etiqueta do BSC: KPI ligado ao item na árvore da Naira.
      </p>
      </>}
    </div>
  );
}

function Grupo({ id, titulo, linhas, dono, comPeso }: { id?: string; titulo: string; linhas: LinhaPainel[]; dono: (l: LinhaPainel) => string; comPeso?: boolean }) {
  if (!linhas.length) return null;
  return (
    <Card id={id} className="overflow-hidden scroll-mt-24">
      <h3 className="font-semibold text-sm p-3 pb-2">{titulo}</h3>
      {/* Celular: um cartão por item */}
      <ul className="sm:hidden divide-y border-t">
        {linhas.map((l) => (
          <li key={l.i.id} id={`pr-linha-${l.i.id}-m`} className="p-3 space-y-1.5 scroll-mt-24">
            <Cabecalho l={l} comPeso={comPeso} />
            <div className="text-xs text-muted-foreground">{dono(l)}</div>
            <div className="flex items-center gap-2 text-xs">
              <SeloSituacao l={l} />
              <span className="tabular-nums">{textoCelula(l.atual, l.i.unidade)}{l.ultimoMes ? ` até ${mesCurto(l.ultimoMes)}` : ""}</span>
              {l.atual?.ating != null && <span className="text-muted-foreground">· {pct(l.atual.ating)}</span>}
            </div>
            <div className="text-xs text-muted-foreground">Meta de apuração: {l.i.meta_texto || comUnidade(l.i.meta_semestre, l.i.unidade)}</div>
            <div className="grid grid-cols-6 gap-1">
              {MESES_PAINEL.map((m) => (
                <div key={m} className={cn("rounded px-0.5 py-1 text-center text-[10px] leading-tight", corCelula(l.porMes[m]))} title={dica(l.porMes[m])}>
                  <div className="font-medium">{NOME_MES[m.slice(5)]}</div>
                  <div className="truncate tabular-nums">{curto(l.porMes[m], l.i.unidade)}</div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {/* Tela grande: tabela */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-muted/50 text-muted-foreground"><tr>
            <th className="text-left p-2 min-w-[260px]">Indicador e dono</th>
            {MESES_PAINEL.map((m) => <th key={m} className="p-2 text-center min-w-[72px]">{mesCurto(m)}</th>)}
            <th className="text-left p-2 min-w-[150px]"><span className="inline-flex items-center gap-1">Apurado <Explicacao id="estrategia.painel.apurado" /></span></th>
            <th className="text-left p-2 min-w-[120px]">Meta de apuração</th>
            <th className="text-left p-2 min-w-[120px]"><span className="inline-flex items-center gap-1">Situação <Explicacao id="estrategia.painel.situacao" /></span></th>
          </tr></thead>
          <tbody>{linhas.map((l) => (
            <tr key={l.i.id} id={`pr-linha-${l.i.id}-t`} className="border-t align-top">
              <td className="p-2"><Cabecalho l={l} comPeso={comPeso} /><div className="mt-1 text-muted-foreground">{dono(l)}</div></td>
              {MESES_PAINEL.map((m) => (
                <td key={m} className="p-1" title={dica(l.porMes[m])}>
                  <div className={cn("rounded p-1 text-center tabular-nums", corCelula(l.porMes[m]))}>
                    {l.porMes[m]?.critico && <Flame className="inline h-3 w-3 mr-0.5" />}{curto(l.porMes[m], l.i.unidade)}
                  </div>
                </td>
              ))}
              <td className="p-2">
                <div className="font-semibold tabular-nums">{textoCelula(l.atual, l.i.unidade)}{l.atual?.ating != null ? ` · ${pct(l.atual.ating)}` : ""}</div>
                <div className="text-muted-foreground">{l.ultimoMes ? `até ${mesCurto(l.ultimoMes)}${l.atual?.origem ? ` · ${origemLegivel(l.atual.origem)}` : ""}` : "nenhum número no app"}</div>
              </td>
              <td className="p-2">{l.i.meta_texto || comUnidade(l.i.meta_semestre, l.i.unidade)}</td>
              <td className="p-2"><SeloSituacao l={l} /></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </Card>
  );
}

function Cabecalho({ l, comPeso }: { l: LinhaPainel; comPeso?: boolean }) {
  return (
    <div className="space-y-1">
      {/* KPIs do BSC já trazem o código no nome ("F01 Geração de caixa..."). */}
      <div>{l.bloco !== "bsc" && <span className="font-mono text-muted-foreground">{l.i.codigo} </span>}{l.i.nome}</div>
      <div className="flex flex-wrap gap-1">
        {l.bloco === "bsc" && l.i.nivel && <span className={cn("rounded border px-1.5 text-[10px]", l.i.nivel === "Estratégico" && "border-primary/40 text-primary")}>{l.i.nivel}</span>}
        <span className="rounded border px-1.5 text-[10px]" title={FORMA_LABEL[l.forma]}>{FORMA_CURTA[l.forma]}</span>
        {comPeso && l.i.peso != null && <span className="rounded border px-1.5 text-[10px]" title="Peso na cesta (referência; sem nota ponderada)">peso {fmtNum(Number(l.i.peso))}</span>}
        {l.bsc && <span className="rounded bg-primary/10 text-primary px-1.5 text-[10px] inline-flex items-center gap-0.5" title="KPI do BSC ligado a este item na árvore da Naira"><Link2 className="h-2.5 w-2.5" />BSC {l.bsc}</span>}
      </div>
    </div>
  );
}

function SeloSituacao({ l }: { l: LinhaPainel }) {
  const doFarol = l.mesFarol ? l.porMes[l.mesFarol] : null;
  // Farol de um mês anterior ao apurado: diz de quando é, para não parecer que vale para o número mais novo.
  const antigo = !!l.mesFarol && l.mesFarol !== l.ultimoMes;
  return <span className="inline-flex flex-col items-start gap-0.5">
    <span className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] whitespace-nowrap", COR_SIT[l.situacao])}>
      {doFarol?.critico && <Flame className="h-3 w-3" />}{SITUACAO_LBL[l.situacao]}
    </span>
    {antigo && <span className="text-[10px] text-muted-foreground whitespace-nowrap">farol de {mesCurto(l.mesFarol as string)}</span>}
  </span>;
}

/** "Lançar mês" é o nome da tela de onde veio o número; no painel fica claro que é uma tela. */
function origemLegivel(o: string) {
  return o.replace(/(^|· )Lançar mês$/, "$1tela Lançar mês");
}

/** Texto bem curto para a célula do mês. */
function curto(x: Celula | undefined, unidade?: string | null) {
  if (!x) return "";
  if (x.fonte === "entrega") return x.status_entrega ? STATUS_ENTREGA_LBL[x.status_entrega] : "—";
  if (x.fonte === "declarado" && (x.aval === "on" || x.aval === "off")) return x.aval === "on" ? "On" : "Off";
  if (x.valor == null) return "—";
  const v = Math.abs(x.valor);
  const n = v >= 1e6 ? `${fmtNum(Math.round(x.valor / 1e5) / 10)} mi` : v >= 1e4 ? `${fmtNum(Math.round(x.valor / 100) / 10)} mil` : fmtNum(x.valor);
  return `${n}${unidade === "%" ? "%" : ""}`;
}
function dica(x: Celula | undefined) {
  if (!x) return "";
  return [AVALIACAO_LBL[x.aval], x.origem, x.meta != null ? `meta ${fmtNum(x.meta)}` : null, x.ating != null ? `atingimento ${pct(x.ating)}` : null].filter(Boolean).join(" · ");
}
