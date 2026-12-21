import { useEffect, useState } from "react";
import { TituloComAjuda } from "@/components/ajuda/Explicacao";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Badge } from "@/components/ui/badge";
import type { Indicador, Cadeira } from "@/hooks/useMetasBase";
import { apoiosDoCiclo } from "../lib/pautaSemanal";

type Desvio = Tables<"mt_kpi_desvios">;
type Props = {
  indicadores: Indicador[];
  cadeiras: Cadeira[];
  historicoCadeiras: Cadeira[];
  ciclo: string;
  checks: Parameters<typeof apoiosDoCiclo>[0];
  estadoChecks: "carregando" | "erro" | "ok";
};

export default function DesviosKpiPauta({ indicadores, cadeiras, historicoCadeiras, ciclo, checks, estadoChecks }: Props) {
  const [rows, setRows] = useState<Desvio[] | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => {
    let atual = true;
    void supabase.from("mt_kpi_desvios").select("*")
      .order("ativo", { ascending: false }).order("criado_em", { ascending: false }).limit(201)
      .then(({ data, error }) => {
        if (!atual) return;
        setErro(!!error);
        setRows(data ?? []);
      });
    return () => { atual = false; };
  }, []);

  const apoios = apoiosDoCiclo(checks, ciclo, cadeiras);
  const lista = rows?.slice(0, 200) ?? [];
  const ativos = lista.filter(d => d.ativo);
  const encerrados = lista.filter(d => !d.ativo);
  function desvio(d: Desvio) {
    const i = indicadores.find(i => i.id === d.indicador_id);
    return <article key={d.id} className="border-b py-3 text-sm space-y-1">
      <div className="flex flex-wrap gap-2 items-center">
        <b>{i ? i.codigo + " · " + i.nome : "Indicador sem identificação"}</b>
        <Badge variant={d.ativo ? "destructive" : "outline"}>{d.ativo ? "Cobrança mensal" : "Frequência original retomada"}</Badge>
      </div>
      <p className="text-xs text-muted-foreground">{historicoCadeiras.find(c => c.id === d.cadeira_id)?.nome} · ciclo {d.ciclo} · {d.normais}/2 leituras normais</p>
      <p><b>Valor:</b> {d.valor}</p><p><b>Causa:</b> {d.causa}</p>
      <p><b>Impacto:</b> {d.impacto}</p><p><b>Ação:</b> {d.acao}</p>
    </article>;
  }
  return <section className="space-y-3 border-t pt-4 text-sm [overflow-wrap:anywhere]">
    <h2 className="font-semibold text-base"><TituloComAjuda id="metas.painel.pauta-desvios">Pauta semanal · Governança / comitê</TituloComAjuda></h2>
    <h3 className="font-medium">Apoio informado nos check-ins de {ciclo.split("-").reverse().join("/")}</h3>
    {estadoChecks !== "ok" ? <p role="status">{estadoChecks === "erro" ? "Não foi possível consultar os check-ins." : "Carregando check-ins…"}</p>
      : apoios.length ? <ul className="space-y-2">{apoios.map(a => <li key={a.id} className="whitespace-pre-wrap"><b>{a.nome}</b> · {a.texto}</li>)}</ul>
      : <p className="text-muted-foreground">Nenhum apoio informado nos check-ins enviados deste ciclo.</p>}
    <h3 className="font-medium">Desvios críticos ativos de todos os ciclos</h3>
    {erro ? <p role="alert">Não foi possível consultar os desvios.</p>
      : !rows ? <p>Carregando desvios…</p>
      : ativos.length ? ativos.map(desvio) : <p className="text-muted-foreground">Nenhum desvio crítico ativo.</p>}
    {!!encerrados.length && <details><summary className="cursor-pointer">Desvios encerrados ({encerrados.length})</summary>{encerrados.map(desvio)}</details>}
    {rows && rows.length > 200 && <p>Exibindo 200 desvios, com prioridade para os ativos.</p>}
  </section>;
}
