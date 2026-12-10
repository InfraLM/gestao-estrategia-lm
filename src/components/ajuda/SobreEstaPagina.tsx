import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAGINAS, chavePagina, chavePaginaDaRota, type PaginaAjuda } from "@/lib/ajuda";
import { useAjudaEditavel } from "@/hooks/useAjuda";
import { EditarTextoAjuda } from "./EditarTextoAjuda";
import { LinksGlossario } from "./Explicacao";

const VAZIO: PaginaAjuda = { resumo: "" };
/** Guardado por página: a pessoa recolheu o bloco ali e ele fica recolhido nas próximas visitas. */
export const chaveRecolhido = (pagina: string) => `ajuda-sobre-recolhido:${pagina}`;

function lerRecolhido(pagina: string | null): boolean {
  if (!pagina || typeof window === "undefined") return false;
  try { return localStorage.getItem(chaveRecolhido(pagina)) === "1"; } catch { return false; }
}

/** Bloco "Sobre esta página" no topo de cada tela (aparece só onde há texto cadastrado). */
export default function SobreEstaPagina() {
  const { pathname, search } = useLocation();
  const pagina = chavePaginaDaRota(pathname, search);
  const padrao = (pagina && PAGINAS[pagina]) || VAZIO;
  const { data, salvar, restaurar, editado, podeEditar } = useAjudaEditavel<PaginaAjuda>(chavePagina(pagina ?? "-"), padrao);
  const [recolhido, setRecolhido] = useState(() => lerRecolhido(pagina));
  const [detalhes, setDetalhes] = useState(false);

  useEffect(() => { setRecolhido(lerRecolhido(pagina)); setDetalhes(false); }, [pagina]);

  if (!pagina || !data.resumo) return null;

  const guardar = (v: boolean) => {
    setRecolhido(v);
    try { if (v) localStorage.setItem(chaveRecolhido(pagina), "1"); else localStorage.removeItem(chaveRecolhido(pagina)); } catch { /* navegador sem armazenamento: só não lembra */ }
  };

  if (recolhido) {
    return (
      <div className="mb-3 flex justify-end">
        <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground" onClick={() => guardar(false)} data-testid="sobre-pagina-abrir">
          <BookOpen className="h-3.5 w-3.5 mr-1" /> Sobre esta página
        </Button>
      </div>
    );
  }

  const temMais = !!(data.comoUsar?.length || data.quemVe || padrao.termos?.length);
  return (
    <section aria-label="Sobre esta página" className="mb-4 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm" data-testid="sobre-pagina">
      <div className="flex items-start gap-3">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="leading-relaxed"><span className="font-semibold">Sobre esta página: </span>{data.resumo}</p>
          {detalhes && (
            <div className="space-y-2">
              {!!data.comoUsar?.length && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Como usar</div>
                  <ol className="mt-1 list-decimal space-y-0.5 pl-5">{data.comoUsar.map((p, i) => <li key={i}>{p}</li>)}</ol>
                </div>
              )}
              {data.quemVe && (
                <p><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Quem vê e quem preenche: </span>{data.quemVe}</p>
              )}
              <LinksGlossario termos={padrao.termos} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1">
            {temMais && (
              <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setDetalhes((d) => !d)} aria-expanded={detalhes}>
                {detalhes ? <><ChevronUp className="h-3.5 w-3.5 mr-1" /> Menos</> : <><ChevronDown className="h-3.5 w-3.5 mr-1" /> Como usar esta página</>}
              </Button>
            )}
            {podeEditar && (
              <EditarTextoAjuda
                titulo="Sobre esta página"
                valor={data}
                editado={editado}
                salvar={salvar}
                restaurar={restaurar}
                campos={[
                  { campo: "resumo", rotulo: "Para que serve a página" },
                  { campo: "comoUsar", rotulo: "Como usar", lista: true },
                  { campo: "quemVe", rotulo: "Quem vê e quem preenche" },
                ]}
              />
            )}
          </div>
        </div>
        <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => guardar(true)} aria-label="Recolher 'Sobre esta página'" title="Recolher" data-testid="sobre-pagina-recolher">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
