import { HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AJUDA, TERMOS, chaveItem, type TextoAjuda } from "@/lib/ajuda";
import { useAjudaEditavel } from "@/hooks/useAjuda";
import { cn } from "@/lib/utils";
import { EditarTextoAjuda } from "./EditarTextoAjuda";

const VAZIO: TextoAjuda = { titulo: "", oQueE: "" };

/** Links "ver no glossário" para os termos de um texto de ajuda. */
export function LinksGlossario({ termos }: { termos?: string[] }) {
  const validos = (termos ?? []).filter((t) => TERMOS[t]);
  if (!validos.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className="text-muted-foreground">Ver no glossário:</span>
      {validos.map((t) => (
        <Link key={t} to={`/glossario#${t}`} className="text-primary underline underline-offset-2 hover:opacity-80">{TERMOS[t].termo}</Link>
      ))}
    </div>
  );
}

/**
 * Ícone "?" ao lado do título de um gráfico, cartão ou indicador.
 * Ao clicar (ou tocar, no celular), abre um balão com: o que é, como ler e de onde vem o número.
 * Uso: `<Explicacao id={...} />` com a chave do texto em src/lib/ajuda/textos (ex.: pmo.dashboard.projetos-ativos).
 */
export function Explicacao({ id, className }: { id: string; className?: string }) {
  const padrao = AJUDA[id] ?? VAZIO;
  const { data, salvar, restaurar, editado, podeEditar } = useAjudaEditavel<TextoAjuda>(chaveItem(id), padrao);
  if (!AJUDA[id]) {
    if (import.meta.env.DEV) console.warn(`[ajuda] texto não cadastrado: ${id}`);
    return null;
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`O que é: ${data.titulo}`}
          title={`O que é: ${data.titulo}`}
          data-ajuda={id}
          onClick={(e) => e.stopPropagation()}
          className={cn("inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full align-middle text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(22rem,calc(100vw-2rem))] space-y-2.5 text-sm" align="start" collisionPadding={12} onClick={(e) => e.stopPropagation()}>
        <div className="font-semibold leading-snug">{data.titulo}</div>
        <p className="leading-relaxed">{data.oQueE}</p>
        {data.comoLer && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Como ler</div>
            <p className="leading-relaxed">{data.comoLer}</p>
          </div>
        )}
        {data.deOndeVem && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">De onde vem o número</div>
            <p className="leading-relaxed">{data.deOndeVem}</p>
          </div>
        )}
        <LinksGlossario termos={padrao.termos} />
        {podeEditar && (
          <div className="border-t pt-2">
            <EditarTextoAjuda
              titulo={data.titulo}
              valor={data}
              editado={editado}
              salvar={salvar}
              restaurar={restaurar}
              campos={[
                { campo: "oQueE", rotulo: "O que é" },
                { campo: "comoLer", rotulo: "Como ler" },
                { campo: "deOndeVem", rotulo: "De onde vem o número" },
              ]}
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Título com o "?" ao lado, para encaixar onde hoje há só texto.
 * Em fluxo de texto (não flex): se o título quebrar linha, o "?" segue a última palavra
 * em vez de ficar solto no meio da lateral do bloco.
 */
export function TituloComAjuda({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={className}>
      {children}
      <Explicacao id={id} className="ml-1.5 -mt-0.5" />
    </span>
  );
}
