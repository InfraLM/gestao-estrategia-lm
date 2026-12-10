import { useId, useState, type ReactNode } from "react";
import { Check, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { faltaTexto, PASSO_LBL, type PassoCiclo, type JustificativaFarol, type EstadoEntrega } from "@/features/metas/lib/guiaSemanal";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Explicacao } from "@/components/ajuda/Explicacao";

const fmtNumero = (v: number | null, unidade: string | null) => v == null ? "—" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}${unidade ? ` ${unidade}` : ""}`;
const fmtMes = (c: string) => `${c.slice(5, 7)}/${c.slice(0, 4)}`;

/** Barra de passos do formulário semanal (um passo por tela). Só apresentação. */
export function PassosCiclo({ passos, atual, faltas, prazo, onIr }: { passos: PassoCiclo[]; atual: PassoCiclo; faltas: Partial<Record<PassoCiclo, number>>; prazo?: string | null; onIr: (p: PassoCiclo) => void }) {
  const idx = passos.indexOf(atual);
  return (
    <nav aria-label="Passos do formulário semanal" className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground"><span>Passo {idx + 1} de {passos.length} · {PASSO_LBL[atual]}</span>{prazo && <span>Enviar até {prazo}</span>}</div>
      <div className="h-1.5 w-full rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${((idx + 1) / passos.length) * 100}%` }} /></div>
      <ol className="flex flex-wrap gap-1">
        {passos.map((p, i) => {
          const falta = faltas[p] ?? 0;
          return (
            <li key={p}>
              <button type="button" onClick={() => onIr(p)} aria-current={p === atual ? "step" : undefined}
                className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors hover:bg-muted/60",
                  p === atual ? "border-primary bg-primary/10 font-medium" : "border-border")}>
                <span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[10px]", falta > 0 ? "bg-destructive text-destructive-foreground" : "bg-muted text-muted-foreground")}>{i + 1}</span>
                {PASSO_LBL[p]}{falta > 0 && <span className="text-destructive">· {faltaTexto(falta)}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Passo "Indicadores fora da meta": vermelho pede causa, impacto e ação (obrigatório); amarelo é opcional. */
export function BlocoFarol({ lista, unidades, onChange, podeEditar, carregando, erro }: {
  lista: JustificativaFarol[]; unidades: Record<string, string | null>; onChange: (l: JustificativaFarol[]) => void;
  podeEditar: boolean; carregando: boolean; erro: boolean;
}) {
  const setCampo = (id: string, campo: "causa" | "impacto" | "acao", v: string) => onChange(lista.map((j) => j.indicador_id === id ? { ...j, [campo]: v } : j));
  if (carregando) return <p className="text-sm text-muted-foreground">Conferindo seus indicadores…</p>;
  if (erro) return <p role="alert" className="text-sm text-destructive">Não foi possível conferir os indicadores agora. Recarregue a página.</p>;
  if (!lista.length) return null;
  const vermelhos = lista.filter((j) => j.cor === "vermelho").length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Este passo só aparece quando algum indicador seu está fora da meta. <b className="text-foreground">Vermelho:</b> explique causa, impacto e ação (obrigatório). <b className="text-foreground">Amarelo:</b> comentar é opcional.
        {vermelhos > 0 ? ` Agora: ${vermelhos === 1 ? "1 indicador vermelho" : `${vermelhos} indicadores vermelhos`}.` : ""}
      </p>
      {lista.map((j) => {
        const obrig = j.cor === "vermelho";
        return (
          <div key={j.indicador_id} id={`farol-${j.indicador_id}`} tabIndex={-1} className={cn("space-y-3 rounded-lg border p-3", obrig ? "border-destructive/50" : "border-yellow-400/60")}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-medium">{j.codigo} · {j.nome}</p>
              <span className={cn("rounded px-2 py-0.5 text-xs", obrig ? "bg-destructive/15 text-destructive" : "bg-yellow-100 text-yellow-900 dark:bg-yellow-500/20 dark:text-yellow-200")}>{obrig ? "Vermelho · obrigatório" : "Amarelo · opcional"}</span>
            </div>
            <p className="text-xs text-muted-foreground">{fmtMes(j.competencia)}{j.apuracao === "soma" ? " (soma do semestre até o mês)" : j.apuracao === "media" ? " (média do semestre até o mês)" : ""}: {j.valor == null ? "sem número lançado" : <>realizado {fmtNumero(j.valor, unidades[j.indicador_id] ?? null)}</>} · meta {fmtNumero(j.meta, unidades[j.indicador_id] ?? null)}</p>
            {(["causa", "impacto", "acao"] as const).map((c) => (
              <div key={c} className="space-y-1">
                <Label htmlFor={`farol-${j.indicador_id}-${c}`}>{c === "causa" ? "Por que ficou fora da meta?" : c === "impacto" ? "Qual o impacto?" : "O que você vai fazer, e até quando?"}{obrig ? <span className="ml-1 text-muted-foreground">· obrigatório</span> : <span className="text-muted-foreground"> (opcional)</span>}</Label>
                <Textarea id={`farol-${j.indicador_id}-${c}`} rows={2} maxLength={4000} disabled={!podeEditar} value={j[c]}
                  placeholder={c === "causa" ? "Ex.: a campanha de captação atrasou duas semanas" : c === "impacto" ? "Ex.: 40 matrículas a menos no mês" : "Ex.: nova campanha no ar até 05/12, com o time de marketing"}
                  onChange={(e) => setCampo(j.indicador_id, c, e.target.value)} />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Título numerado (ex.: "2.1") e a pergunta numa frase, no topo de cada bloco do formulário em passos.
 * Fica numa faixa colorida (fundo suave + barra à esquerda) para separar a pergunta da resposta (pedido da Naira, 03/12/2026).
 */
export function CabecalhoPergunta({ numero, titulo, pergunta, id, ajuda }: { numero: string; titulo: string; pergunta?: string; id?: string; ajuda?: string }) {
  return (
    <div data-faixa-pergunta className="space-y-0.5 rounded-md border-l-4 border-primary bg-primary-soft px-3 py-2">
      <h2 id={id} className="text-base font-semibold"><span className="mr-2 tabular-nums text-primary">{numero}</span>{titulo}{ajuda && <Explicacao id={ajuda} className="ml-1.5" />}</h2>
      {pergunta && <p className="text-sm text-muted-foreground">{pergunta}</p>}
    </div>
  );
}

/**
 * Bloco de pergunta do formulário em passos (pedido da Naira, 02/12/2026, P1): título numerado, pergunta e a área de
 * resposta com fundo próprio. Com ativo = false devolve só o conteúdo, para o formulário antigo ficar igual.
 */
export function BlocoPergunta({ ativo = true, numero, titulo, pergunta, children, className, ajuda }: {
  ativo?: boolean; numero: string; titulo: string; pergunta?: string; children: ReactNode; className?: string; ajuda?: string;
}) {
  const id = useId();
  if (!ativo) return <>{children}</>;
  return (
    <div role="group" aria-labelledby={id} className={cn("space-y-2 py-3", className)}>
      <CabecalhoPergunta id={id} numero={numero} titulo={titulo} pergunta={pergunta} ajuda={ajuda} />
      <div className="min-w-0 space-y-3 rounded-lg border bg-muted/30 p-4">{children}</div>
    </div>
  );
}

/** Resposta da prioridade da semana passada: 2 botões grandes (Entregue / Ainda em aberto) e "Cancelar" num link menor. */
export function EntregueOuAberto({ estado, onEscolher, disabled, rotulo }: {
  estado: EstadoEntrega | null; onEscolher: (e: EstadoEntrega | null) => void; disabled?: boolean; rotulo: string;
}) {
  if (estado === "cancelado") return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">Cancelada · sai das próximas semanas</Badge>
      {!disabled && <Button type="button" size="sm" variant="link" className="h-auto p-0 text-xs" onClick={() => onEscolher(null)}>desfazer</Button>}
    </div>
  );
  return (
    <div className="space-y-1.5">
      <div role="group" aria-label={rotulo} className="grid grid-cols-2 gap-2 sm:max-w-md">
        <Button type="button" variant={estado === "entregue" ? "default" : "outline"} aria-pressed={estado === "entregue"} disabled={disabled}
          className={cn("h-11", estado === "entregue" && "bg-success text-success-foreground hover:bg-success/90")} onClick={() => onEscolher("entregue")}><Check className="mr-1.5 h-4 w-4" />Entregue</Button>
        <Button type="button" variant="outline" aria-pressed={estado === "aberto"} disabled={disabled}
          className={cn("h-11", estado === "aberto" && "border-2 border-warning bg-warning-soft font-semibold hover:bg-warning-soft/80")} onClick={() => onEscolher("aberto")}><Clock className="mr-1.5 h-4 w-4" />Ainda em aberto</Button>
      </div>
      {!disabled && <Button type="button" size="sm" variant="link" className="h-auto p-0 text-xs text-muted-foreground" onClick={() => onEscolher("cancelado")}>Cancelar esta prioridade</Button>}
    </div>
  );
}

type Passo = "checkout" | "checkin" | "revisao";

/** Guia de 3 passos no topo do formulário semanal: onde a pessoa está e o que falta em cada parte. Só apresentação. */
export function GuiaCicloSemanal({ atual, faltaCheckout, faltaCheckin, prazo, enviado, onIr }: {
  atual: Passo; faltaCheckout: number; faltaCheckin: number; prazo: string; enviado: boolean; onIr: (p: Passo) => void;
}) {
  const passos: { id: Passo; n: number; titulo: string; sub: string; ok: boolean }[] = [
    { id: "checkout", n: 1, titulo: "Como foi a semana passada", sub: faltaTexto(faltaCheckout), ok: faltaCheckout === 0 },
    { id: "checkin", n: 2, titulo: "Plano desta semana", sub: faltaTexto(faltaCheckin), ok: faltaCheckin === 0 },
    { id: "revisao", n: 3, titulo: enviado ? "Ciclo enviado" : "Revisar e enviar", sub: enviado ? "pode reenviar se mudar algo" : `até ${prazo}`, ok: enviado },
  ];
  return (
    <nav aria-label="Passos do formulário semanal" className="grid gap-2 sm:grid-cols-3">
      {passos.map((p) => (
        <button key={p.id} type="button" onClick={() => onIr(p.id)} aria-current={atual === p.id ? "step" : undefined}
          className={cn("flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/60",
            atual === p.id ? "border-primary bg-primary/5" : "border-border")}>
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
            p.ok ? "bg-success text-success-foreground" : atual === p.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            {p.ok ? <Check className="h-4 w-4" /> : p.n}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium">{p.titulo}</span>
            <span className={cn("block text-xs", p.ok ? "text-success" : "text-muted-foreground")}>{p.sub}</span>
          </span>
        </button>
      ))}
    </nav>
  );
}

/** Texto longo resumido, com "ver detalhes" para abrir o restante. */
export function TextoResumido({ texto, limite = 160, className }: { texto: string; limite?: number; className?: string }) {
  const [aberto, setAberto] = useState(false);
  if (texto.length <= limite) return <span className={className}>{texto}</span>;
  const corte = texto.slice(0, limite);
  const resumo = corte.slice(0, Math.max(corte.lastIndexOf(" "), limite - 20)).trimEnd();
  return (
    <span className={className}>
      {aberto ? texto : `${resumo}…`}{" "}
      <button type="button" className="text-xs font-normal text-primary underline-offset-2 hover:underline" onClick={() => setAberto(!aberto)}>
        {aberto ? "ver menos" : "ver detalhes"}
      </button>
    </span>
  );
}
