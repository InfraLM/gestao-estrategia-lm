// Parte visual do Painel de resultados: a árvore (NSM → árvore de KPIs do BSC → OKRs com anéis por KR) e os blocos
// da cesta por cadeira. A faixa do BSC entre a NSM e os OKRs é a d32 (áudio da Naira de 14/12/2026).
// Movimento: só o desenho dos galhos e o enchimento dos anéis ao abrir; a inclinação 3D responde ao mouse.
// Quem pede menos movimento no sistema vê tudo parado (painelResultados.css).
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { fmtNum, NOME_MES } from "@/hooks/useMetasBase";
import { cn } from "@/lib/utils";
import { SITUACAO_LBL, SITUACOES, resumir, type LinhaPainel, type PerspectivaArvore, type Situacao } from "@/features/estrategia/lib/painelResultados";
import { Explicacao } from "@/components/ajuda/Explicacao";
import "./painelResultados.css";

export const COR_HSL: Record<Situacao, string> = {
  verde: "hsl(var(--pr-verde))", amarelo: "hsl(var(--pr-amarelo))", vermelho: "hsl(var(--pr-vermelho))",
  acompanhamento: "hsl(var(--pr-acomp))", sem_lancamento: "hsl(var(--pr-vazio))",
};
const mesCurto = (c: string) => `${NOME_MES[c.slice(5)]}/26`;

/** Rola até a linha do item no detalhe (a versão visível: celular ou tabela) e pisca o fundo. */
export function irPara(idBase: string) {
  const alvo = [document.getElementById(`${idBase}-t`), document.getElementById(`${idBase}-m`), document.getElementById(idBase)]
    .find((el) => el && el.offsetParent !== null);
  if (!alvo) return;
  const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  alvo.scrollIntoView({ behavior: calmo ? "auto" : "smooth", block: "center" });
  alvo.classList.remove("pr-destaque"); void alvo.offsetWidth; alvo.classList.add("pr-destaque");
}

/** Inclinação 3D que segue o mouse (só ponteiro fino; toque e "menos movimento" ficam parados). */
function useInclinacao<T extends HTMLElement>(forca = 1) {
  const ref = useRef<T>(null);
  const mover = (e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.dataset.ativa = "1";
    el.style.setProperty("--rx", `${(-y * 8 * forca).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 10 * forca).toFixed(2)}deg`);
    el.style.setProperty("--sx", `${(-x * 16).toFixed(1)}px`);
    el.style.setProperty("--sy", `${(14 - y * 10).toFixed(1)}px`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const sair = () => {
    const el = ref.current; if (!el) return;
    delete el.dataset.ativa;
    for (const p of ["--rx", "--ry", "--sx", "--sy"]) el.style.removeProperty(p);
  };
  return { ref, onPointerMove: mover, onPointerLeave: sair };
}

/** Liga uma vez depois do primeiro quadro, para as transições partirem do zero. */
function useAberto() {
  const [aberto, setAberto] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => setAberto(true))); return () => cancelAnimationFrame(id); }, []);
  return aberto;
}

/** Anel com um gomo por item, na cor da situação. Sem número: gomo hachurado. */
function Anel({ linhas, tamanho = 112, children }: { linhas: LinhaPainel[]; tamanho?: number; children?: ReactNode }) {
  const uid = useId().replace(/:/g, "");
  const aberto = useAberto();
  const r = 44, C = 2 * Math.PI * r, n = Math.max(linhas.length, 1), folga = n > 1 ? 5 : 0, gomo = C / n - folga;
  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg viewBox="0 0 112 112" className="pr-anel absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <defs>
          <pattern id={`h${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="hsl(var(--pr-vazio) / .45)" /><rect width="3" height="6" fill="hsl(var(--pr-vazio))" />
          </pattern>
          <linearGradient id={`l${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".55" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="56" cy="56" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="13" />
        {linhas.map((l, k) => (
          <circle key={l.i.id} cx="56" cy="56" r={r} fill="none" className="pr-gomo"
            stroke={l.situacao === "sem_lancamento" ? `url(#h${uid})` : COR_HSL[l.situacao]} strokeWidth="13" strokeLinecap={n > 1 ? "butt" : "round"}
            strokeDasharray={`${aberto ? gomo : 0} ${C}`} strokeDashoffset={-k * (C / n)}
            style={{ transitionDelay: `${150 + k * 110}ms` }} />
        ))}
        {/* Luz de cima sobre o anel inteiro: dá o volume. */}
        <circle cx="56" cy="56" r={r} fill="none" stroke={`url(#l${uid})`} strokeWidth="13" className="pointer-events-none" />
        <circle cx="56" cy="56" r={r - 7.5} fill="none" stroke="hsl(var(--pr-sombra) / .08)" strokeWidth="1.5" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

function ContagemSituacoes({ linhas, compacta }: { linhas: LinhaPainel[]; compacta?: boolean }) {
  const r = resumir(linhas);
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1", compacta ? "text-[11px]" : "text-xs")}>
      {SITUACOES.filter((s) => r[s] > 0).map((s) => (
        <li key={s} className="inline-flex items-center gap-1.5">
          <span className={cn("h-2.5 w-2.5 rounded-full shadow-[inset_0_-1px_1px_rgb(0_0_0/.25)]", s === "sem_lancamento" && "pr-hachura border")} style={s === "sem_lancamento" ? undefined : { background: COR_HSL[s] }} />
          <span className="tabular-nums font-medium">{r[s]}</span><span className="text-muted-foreground">{SITUACAO_LBL[s].toLowerCase()}</span>
        </li>
      ))}
    </ul>
  );
}

/** Uma linha da árvore. `rotulo` vazio esconde o código (os KPIs do BSC já trazem o código no nome). */
function Folha({ l, rotulo }: { l: LinhaPainel; rotulo?: string }) {
  const kr = rotulo ?? l.i.codigo.split("-").pop() ?? l.i.codigo;
  return (
    <button type="button" onClick={() => irPara(`pr-linha-${l.i.id}`)}
      className="pr-relevo-leve group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      title={`${l.i.codigo} ${l.i.nome}: ${SITUACAO_LBL[l.situacao]}`}>
      <span className={cn("h-3 w-3 shrink-0 rounded-full shadow-[inset_0_-1px_2px_rgb(0_0_0/.3),0_1px_2px_rgb(0_0_0/.15)]", l.situacao === "sem_lancamento" && "pr-hachura border")}
        style={l.situacao === "sem_lancamento" ? undefined : { background: COR_HSL[l.situacao] }} />
      {kr && <span className="font-semibold tabular-nums text-muted-foreground">{kr}</span>}
      <span className="min-w-0 flex-1 truncate">{l.i.nome}</span>
    </button>
  );
}

function CartaoOkr({ titulo, linhas }: { titulo: string; linhas: LinhaPainel[] }) {
  const t = useInclinacao<HTMLDivElement>();
  const [codigo, ...resto] = titulo.split("—");
  const verdes = linhas.filter((l) => l.situacao === "verde").length;
  return (
    <div {...t} className="pr-peca flex h-full flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="pr-relevo-leve">
        <div className="flex items-center gap-1 text-xs font-semibold text-primary">{codigo.trim()}<Explicacao id="estrategia.painel.okr-anel" /></div>
        <div className="text-sm font-semibold leading-snug">{(resto.join("—") || titulo).trim().toLocaleLowerCase("pt-BR").replace(/^./, (c) => c.toUpperCase())}</div>
      </div>
      <div className="flex items-center gap-3">
        <div className="pr-relevo">
          <Anel linhas={linhas} tamanho={96}>
            <div><div className="text-2xl font-bold leading-none tabular-nums">{verdes}<span className="text-sm font-medium text-muted-foreground">/{linhas.length}</span></div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">no verde</div></div>
          </Anel>
        </div>
        <div className="min-w-0 flex-1"><ContagemSituacoes linhas={linhas} compacta /></div>
      </div>
      <div className="mt-auto -mx-1 space-y-0.5">{linhas.map((l) => <Folha key={l.i.id} l={l} />)}</div>
    </div>
  );
}

function MedalhaoNsm({ l }: { l: LinhaPainel }) {
  const t = useInclinacao<HTMLDivElement>(0.7);
  const apurado = l.atual?.valor;
  return (
    <div {...t} className="pr-peca mx-auto flex w-full max-w-xl items-center gap-4 rounded-3xl border bg-card p-4 sm:p-5">
      <div className="pr-relevo">
        <Anel linhas={[l]} tamanho={104}>
          <div className="px-2">
            <div className="text-lg font-bold leading-none tabular-nums">{l.atual?.ating != null ? `${Math.round(l.atual.ating * 100)}%` : "—"}</div>
            <div className="mt-0.5 text-[10px] text-muted-foreground">{l.atual?.ating != null ? "da meta" : SITUACAO_LBL[l.situacao].toLowerCase()}</div>
          </div>
        </Anel>
      </div>
      <div className="pr-relevo-leve min-w-0">
        <div className="flex items-center gap-1 text-xs font-semibold text-primary">North Star Metric<Explicacao id="estrategia.painel.nsm" /></div>
        <div className="text-base font-semibold leading-snug sm:text-lg">{l.i.nome}</div>
        <div className="mt-1 text-sm text-muted-foreground">
          Meta do semestre <span className="font-semibold text-foreground tabular-nums">{l.i.meta_texto || fmtNum(l.i.meta_semestre)}</span>
          {apurado != null && <>, apurado <span className="font-semibold text-foreground tabular-nums">{fmtNum(apurado)}</span>{l.ultimoMes ? ` até ${mesCurto(l.ultimoMes)}` : ""}</>}
        </div>
        <button type="button" onClick={() => irPara(`pr-linha-${l.i.id}`)} className="mt-1 text-xs text-primary underline-offset-2 hover:underline">Ver o mês a mês</button>
      </div>
    </div>
  );
}

/** Galhos da NSM até os OKRs (tela larga). */
function Galhos({ n }: { n: number }) {
  if (n < 1) return null;
  const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) / n) * 600);
  return (
    <svg viewBox="0 0 600 64" preserveAspectRatio="none" className="pr-galhos hidden h-16 w-full md:block" aria-hidden>
      <defs>
        <linearGradient id="pr-tronco" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="64">
          <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity=".9" /><stop offset="1" stopColor="hsl(var(--primary))" stopOpacity=".35" />
        </linearGradient>
      </defs>
      {xs.map((x, k) => (
        <path key={k}
          d={`M300 0 C300 34, ${x} 26, ${x} 64`} fill="none" stroke="url(#pr-tronco)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/** Uma perspectiva do BSC: anel dos KPIs estratégicos e, por objetivo, os estratégicos e o resumo dos táticos. */
function CartaoPerspectiva({ p }: { p: PerspectivaArvore }) {
  const t = useInclinacao<HTMLDivElement>(0.6);
  const estrategicos = p.objetivos.flatMap((o) => o.estrategicos);
  const verdes = estrategicos.filter((l) => l.situacao === "verde").length;
  return (
    <div {...t} className="pr-peca flex h-full flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="pr-relevo">
          <Anel linhas={estrategicos} tamanho={76}>
            <div className="text-lg font-bold leading-none tabular-nums">{verdes}<span className="text-xs font-medium text-muted-foreground">/{estrategicos.length}</span></div>
          </Anel>
        </div>
        <div className="pr-relevo-leve min-w-0">
          <div className="text-sm font-semibold leading-snug">{p.nome}</div>
          <div className="text-[11px] text-muted-foreground">KPIs estratégicos no verde</div>
        </div>
      </div>
      <div className="space-y-3">
        {p.objetivos.map((o) => (
          <div key={o.id} className="space-y-0.5">
            <div className="px-1 text-[11px] font-semibold leading-snug text-muted-foreground"><span className="text-primary">{o.codigo}</span> {o.descricao}</div>
            <div className="-mx-1">{o.estrategicos.map((l) => <Folha key={l.i.id} l={l} rotulo="" />)}</div>
            {o.taticos.length > 0 && (
              <button type="button" onClick={() => irPara(`pr-persp-${p.chave}`)}
                className="flex w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md px-1 py-1 text-left hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                <span className="text-[11px] text-muted-foreground">{o.taticos.length} {o.taticos.length === 1 ? "tático" : "táticos"}:</span>
                <ContagemSituacoes linhas={o.taticos} compacta />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Faixa({ titulo, ajuda, children }: { titulo: string; ajuda?: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {titulo}{ajuda && <Explicacao id={ajuda} />}
      </div>
      {children}
    </div>
  );
}

/** Ligação simples entre faixas (tela larga). */
function Tronco() {
  return <div className="mx-auto hidden h-8 w-0.5 rounded-full bg-primary/40 md:block" aria-hidden />;
}

export function ArvoreVisual({ nsm, bsc, okrs, tituloOkrs }: {
  nsm: LinhaPainel | undefined; bsc: PerspectivaArvore[];
  okrs: { id: string; titulo: string; linhas: LinhaPainel[] }[]; tituloOkrs: string;
}) {
  return (
    <section aria-label="Árvore de KPIs" className="pr-cena space-y-4 md:space-y-0">
      {nsm && <MedalhaoNsm l={nsm} />}
      {bsc.length > 0 && (
        <>
          {nsm && <Galhos n={bsc.length} />}
          <Faixa titulo="Árvore de KPIs · BSC" ajuda="estrategia.painel.arvore-bsc">
            <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-2", bsc.length >= 4 && "xl:grid-cols-4", bsc.length === 3 && "xl:grid-cols-3")}>
              {bsc.map((p) => <CartaoPerspectiva key={p.chave} p={p} />)}
            </div>
          </Faixa>
        </>
      )}
      {okrs.length > 0 && (
        <>
          {(nsm || bsc.length > 0) && <Tronco />}
          <Faixa titulo={tituloOkrs}>
            <div className={cn("grid grid-cols-1 gap-4 md:gap-5", okrs.length >= 3 ? "md:grid-cols-3" : okrs.length === 2 ? "md:grid-cols-2" : "")}>
              {okrs.map((o) => <CartaoOkr key={o.id} titulo={o.titulo} linhas={o.linhas} />)}
            </div>
          </Faixa>
        </>
      )}
    </section>
  );
}

export function CestaBlocos({ cadeiras }: { cadeiras: { id: string; nome: string; diretor: string | null; linhas: LinhaPainel[] }[] }) {
  return (
    <div className="pr-cena grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cadeiras.map((c) => {
        const r = resumir(c.linhas);
        return (
          <button key={c.id} type="button" onClick={() => irPara(`pr-cad-${c.id}`)}
            className="pr-peca pr-bloco flex h-full flex-col gap-2.5 rounded-xl border bg-card p-3 text-left">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{c.nome}</div>
              <div className="truncate text-xs text-muted-foreground">{c.diretor ?? "Sem diretor"}</div>
            </div>
            {/* Um segmento por item, todos do mesmo tamanho: sem nota ponderada (decisão 3a). */}
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted shadow-[inset_0_1px_2px_rgb(0_0_0/.18)]" role="img"
              aria-label={SITUACOES.filter((s) => r[s]).map((s) => `${r[s]} ${SITUACAO_LBL[s].toLowerCase()}`).join(", ")}>
              {c.linhas.map((l) => (
                <span key={l.i.id} title={`${l.i.nome}: ${SITUACAO_LBL[l.situacao]}`}
                  className={cn("h-full flex-1 shadow-[inset_0_1px_0_rgb(255_255_255/.35)]", l.situacao === "sem_lancamento" && "pr-hachura")}
                  style={l.situacao === "sem_lancamento" ? undefined : { background: COR_HSL[l.situacao] }} />
              ))}
            </div>
            <div className="mt-auto"><ContagemSituacoes linhas={c.linhas} compacta /></div>
          </button>
        );
      })}
    </div>
  );
}
