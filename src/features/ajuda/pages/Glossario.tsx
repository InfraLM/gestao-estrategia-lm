import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GLOSSARIO, buscarTermos, chaveTermo, normalizarBusca, type TermoGlossario } from "@/lib/ajuda";
import { useAjudaEditavel } from "@/hooks/useAjuda";
import { EditarTextoAjuda } from "@/components/ajuda/EditarTextoAjuda";
import { cn } from "@/lib/utils";

function Termo({ termo, destacado }: { termo: TermoGlossario; destacado: boolean }) {
  const { data, salvar, restaurar, editado, podeEditar } = useAjudaEditavel<TermoGlossario>(chaveTermo(termo.id), termo);
  return (
    <article
      id={termo.id}
      className={cn("scroll-mt-28 rounded-lg border bg-card p-4 transition-colors", destacado && "border-primary ring-2 ring-primary/30")}
      data-testid={`termo-${termo.id}`}
    >
      <h2 className="text-base font-semibold">{termo.termo}</h2>
      {!!termo.sinonimos?.length && <p className="text-xs text-muted-foreground">Também aparece como: {termo.sinonimos.join(", ")}</p>}
      <p className="mt-2 text-sm leading-relaxed">{data.definicao}</p>
      {!!termo.ondeAparece?.length && <p className="mt-2 text-xs text-muted-foreground">Onde aparece: {termo.ondeAparece.join(" · ")}</p>}
      {podeEditar && (
        <div className="mt-2">
          <EditarTextoAjuda titulo={termo.termo} valor={data} editado={editado} salvar={salvar} restaurar={restaurar} campos={[{ campo: "definicao", rotulo: "Definição" }]} />
        </div>
      )}
    </article>
  );
}

/** Glossário: os termos da LM usados nas telas, com busca. Os "?" das telas apontam para cá (/glossario#id). */
export default function Glossario() {
  const { hash } = useLocation();
  const [busca, setBusca] = useState("");
  const alvo = decodeURIComponent(hash.replace(/^#/, ""));
  const lista = useMemo(() => buscarTermos(GLOSSARIO, busca), [busca]);

  useEffect(() => {
    if (!alvo) return;
    setBusca("");
    const t = window.setTimeout(() => document.getElementById(alvo)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    return () => window.clearTimeout(t);
  }, [alvo]);

  const letras = useMemo(() => {
    const grupos = new Map<string, TermoGlossario[]>();
    for (const t of lista) {
      const l = normalizarBusca(t.termo).charAt(0).toUpperCase() || "#";
      grupos.set(l, [...(grupos.get(l) ?? []), t]);
    }
    return [...grupos.entries()];
  }, [lista]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Os termos que aparecem nas telas do app, explicados na linguagem da LM. O ícone <span aria-hidden="true">?</span> ao lado de cada gráfico ou cartão traz links para cá.
      </p>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar termo (ex.: farol, cascata, KR)" className="pl-9" aria-label="Buscar termo no glossário" />
      </div>
      {!lista.length && <p className="py-8 text-center text-sm text-muted-foreground">Nenhum termo encontrado para "{busca}".</p>}
      {letras.map(([letra, termos]) => (
        <section key={letra} aria-label={`Termos com ${letra}`} className="space-y-2">
          <h2 className="sticky top-[4.5rem] z-10 bg-background/90 py-1 text-sm font-bold text-primary backdrop-blur">{letra}</h2>
          {termos.map((t) => <Termo key={t.id} termo={t} destacado={t.id === alvo} />)}
        </section>
      ))}
    </div>
  );
}
