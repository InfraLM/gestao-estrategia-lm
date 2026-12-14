import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Explicacao } from "@/components/ajuda/Explicacao";
import {
  compararOrcado, lerLimiar, ultimoMesFechado, LIMIAR_PADRAO, type LinhaFpa, type Situacao,
} from "@/features/estrategia/lib/orcadoRealizado";

const db = supabase as any;
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const CHAVE_LIMIAR = "ge.orcadoRealizado.limiar";
const DIAS_DESATUALIZADO = 7;

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const pct = (d: number | null) => (d === null ? "—" : `${d > 0 ? "+" : ""}${(d * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);

const SITUACAO: Record<Situacao, { rotulo: string; cls: string }> = {
  estouro: { rotulo: "Estouro", cls: "bg-destructive/10 text-destructive border-destructive/30" },
  risco: { rotulo: "Risco no ano", cls: "bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300" },
  "sem-orcado": { rotulo: "Sem orçado", cls: "bg-muted text-muted-foreground" },
  ok: { rotulo: "Dentro", cls: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300" },
};

type Centro = { id: number; nome: string };

/** cr09: orçado x realizado do FP&A, com previsão do ano e alerta de estouro (limiar ajustável). */
export default function OrcadoRealizado() {
  const ano = new Date().getFullYear();
  const [visao, setVisao] = useState<"competencia" | "caixa">("competencia");
  const [centro, setCentro] = useState("0");
  const [centros, setCentros] = useState<Centro[]>([]);
  const [linhas, setLinhas] = useState<(LinhaFpa & { sincronizado_em: string })[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [mes, setMes] = useState<number | null>(null);
  const [limiarTexto, setLimiarTexto] = useState(() => {
    try { return String(lerLimiar(localStorage.getItem(CHAVE_LIMIAR))); } catch { return String(LIMIAR_PADRAO); }
  });
  const limiar = lerLimiar(limiarTexto);

  useEffect(() => {
    let atual = true;
    db.from("orc_fpa_linhas").select("centro_custo_id, centro_custo_nome").eq("ano", ano).eq("visao", visao).eq("mes", 1).range(0, 1999)
      .then(({ data }: any) => {
        if (!atual || !data) return;
        const m = new Map<number, string>();
        for (const r of data) m.set(r.centro_custo_id, r.centro_custo_nome ?? `Centro ${r.centro_custo_id}`);
        setCentros([...m].map(([id, nome]) => ({ id, nome })).sort((a, b) => (a.id === 0 ? -1 : b.id === 0 ? 1 : a.nome.localeCompare(b.nome, "pt-BR"))));
      });
    return () => { atual = false; };
  }, [ano, visao]);

  useEffect(() => {
    let atual = true;
    setCarregando(true); setErro(false);
    db.from("orc_fpa_linhas")
      .select("mes, item_tipo, item_chave, item_nome, categoria_tipo, formato, orcado, realizado, projetado, sincronizado_em")
      .eq("ano", ano).eq("visao", visao).eq("centro_custo_id", Number(centro)).range(0, 1999)
      .then(({ data, error }: any) => {
        if (!atual) return;
        setCarregando(false);
        if (error) { setErro(true); return; }
        setLinhas(data ?? []);
      });
    return () => { atual = false; };
  }, [ano, visao, centro, tentativa]);

  const sincronizadoEm = useMemo(() => {
    const t = linhas.reduce((max, l) => Math.max(max, Date.parse(l.sincronizado_em) || 0), 0);
    return t ? new Date(t) : null;
  }, [linhas]);
  const mesFechado = ultimoMesFechado(ano, sincronizadoEm);
  const ateMes = mes ?? mesFechado;
  const resultado = useMemo(() => compararOrcado(linhas, ateMes, limiar), [linhas, ateMes, limiar]);
  const desatualizado = sincronizadoEm ? (Date.now() - sincronizadoEm.getTime()) / 86400000 > DIAS_DESATUALIZADO : false;
  const contagem = resultado.reduce((c, r) => ({ ...c, [r.situacao]: (c[r.situacao] ?? 0) + 1 }), {} as Record<Situacao, number>);

  const mudarLimiar = (v: string) => {
    setLimiarTexto(v);
    try { localStorage.setItem(CHAVE_LIMIAR, v); } catch { /* navegador sem armazenamento: vale só nesta visita */ }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-semibold inline-flex items-center gap-1.5">Orçado x realizado {ano} <Explicacao id="estrategia.orcado-realizado.visao-geral" /></h2>
        <p className="text-sm text-muted-foreground">
          Orçamento do FP&amp;A comparado com o realizado acumulado e com a previsão do ano. A tela acende o alerta quando a despesa passa do orçado (ou a receita fica abaixo) além do limite escolhido.
        </p>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <div className="space-y-1 min-w-0">
          <Label>Visão</Label>
          <Select value={visao} onValueChange={(v) => { setVisao(v as any); setCentro("0"); }}>
            <SelectTrigger aria-label="Visão"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="competencia">Competência</SelectItem><SelectItem value="caixa">Caixa</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="space-y-1 min-w-0">
          <Label>Acumulado até</Label>
          <Select value={String(ateMes)} onValueChange={(v) => setMes(Number(v))}>
            <SelectTrigger aria-label="Acumulado até o mês"><SelectValue /></SelectTrigger>
            <SelectContent>{MESES.map((m, i) => <SelectItem key={m} value={String(i + 1)}>{m}/{ano}{i + 1 === mesFechado ? " (último fechado)" : ""}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1 min-w-0 col-span-2 md:col-span-1">
          <Label>Centro de custo</Label>
          <Select value={centro} onValueChange={setCentro}>
            <SelectTrigger aria-label="Centro de custo"><SelectValue placeholder="Empresa (consolidado)" /></SelectTrigger>
            <SelectContent>{centros.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.nome}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1 min-w-0 col-span-2 md:col-span-1">
          <Label htmlFor="limiar-estouro" className="inline-flex items-center gap-1.5">Alerta a partir de (%) <Explicacao id="estrategia.orcado-realizado.limiar" /></Label>
          <div className="flex gap-2">
            <Input id="limiar-estouro" type="number" inputMode="decimal" min={0} max={100} step={1} value={limiarTexto} onChange={(e) => mudarLimiar(e.target.value)} className="w-24" />
            {limiar !== LIMIAR_PADRAO && <Button type="button" variant="ghost" size="sm" onClick={() => mudarLimiar(String(LIMIAR_PADRAO))}>Voltar a {LIMIAR_PADRAO}%</Button>}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {sincronizadoEm && <span>Dados do FP&amp;A de {sincronizadoEm.toLocaleDateString("pt-BR")}.</span>}
        {desatualizado && <Badge variant="outline" className="bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300">Mais de {DIAS_DESATUALIZADO} dias sem sincronizar: use "Sincronizar" na aba Integração orçamento</Badge>}
        {resultado.length > 0 && <span>{contagem.estouro ?? 0} em estouro · {contagem.risco ?? 0} com risco no ano · {contagem.ok ?? 0} dentro</span>}
      </div>

      {carregando ? <p className="text-sm text-muted-foreground">Carregando…</p>
        : erro ? <div className="text-sm space-y-2"><p>Não foi possível carregar o orçamento agora.</p><Button size="sm" variant="outline" onClick={() => setTentativa((t) => t + 1)}>Tentar de novo</Button></div>
        : resultado.length === 0 ? <p className="text-sm text-muted-foreground">Sem dados do FP&amp;A para este filtro. Sincronize na aba Integração orçamento.</p>
        : (
          <div className="overflow-x-auto rounded border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Orçado até {MESES[ateMes - 1]}</TableHead>
                  <TableHead className="text-right">Realizado até {MESES[ateMes - 1]}</TableHead>
                  <TableHead className="text-right">Desvio</TableHead>
                  <TableHead className="text-right">Orçado no ano</TableHead>
                  <TableHead className="text-right">Previsão do ano</TableHead>
                  <TableHead className="text-right">Desvio previsto</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resultado.map((r, i) => (
                  <TableRow key={`${r.tipo}-${r.chave}`} className={r.tipo === "calculado" && resultado[i - 1]?.tipo === "categoria" ? "border-t-2" : undefined}>
                    <TableCell className="whitespace-nowrap">
                      <span className={r.tipo === "calculado" ? "font-medium" : undefined}>{r.nome}</span>
                      <span className="ml-1 text-[10px] text-muted-foreground">{r.sentido === "despesa" ? "despesa" : r.tipo === "calculado" ? "resultado" : "receita"}</span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{brl(r.orcadoAcum)}</TableCell>
                    <TableCell className="text-right tabular-nums">{brl(r.realizadoAcum)}</TableCell>
                    <TableCell className="text-right tabular-nums">{pct(r.desvioAcum)}</TableCell>
                    <TableCell className="text-right tabular-nums">{brl(r.orcadoAno)}</TableCell>
                    <TableCell className="text-right tabular-nums">{brl(r.previsaoAno)}</TableCell>
                    <TableCell className="text-right tabular-nums">{pct(r.desvioPrevisao)}</TableCell>
                    <TableCell><Badge variant="outline" className={SITUACAO[r.situacao].cls}>{SITUACAO[r.situacao].rotulo}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
    </div>
  );
}
