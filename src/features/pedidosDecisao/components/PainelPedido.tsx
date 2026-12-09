import { useEffect, useState } from "react";
import { CheckCircle2, Crosshair, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ancoraDisponivel, opcoesDoPedido, respostaLegivel, type PedidoDecisao } from "../lib/pedidos";
import type { ResultadoResposta } from "../hooks/usePedidosDecisao";

// Painel lateral em que a pessoa do pedido responde (escolhe uma opção e/ou escreve).
// Enquanto o pedido estiver "respondido" ela pode mudar a resposta; depois de "aplicado" não aparece mais aqui.
export function destacarNaTela(ancora: string) {
  const el = document.getElementById(ancora);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  const classes = ["ring-2", "ring-primary", "ring-offset-2", "rounded-md"];
  el.classList.add(...classes);
  window.setTimeout(() => el.classList.remove(...classes), 3000);
}

interface Props {
  pedido: PedidoDecisao | null;
  aberto: boolean;
  onOpenChange(aberto: boolean): void;
  responder(id: string, opcao: string | null, texto: string | null): Promise<ResultadoResposta>;
}

export default function PainelPedido({ pedido, aberto, onOpenChange, responder }: Props) {
  const [opcao, setOpcao] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [editando, setEditando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [temAncora, setTemAncora] = useState(false);

  useEffect(() => {
    if (!aberto || !pedido) return;
    setOpcao(pedido.resposta_opcao_id);
    setTexto(pedido.resposta_texto ?? "");
    setEditando(pedido.status === "aberto");
    setErro(null);
    setEnviado(false);
    setTemAncora(ancoraDisponivel(pedido.ancora, document));
    // Reabre só quando muda o pedido ou o painel abre; a resposta gravada não deve apagar o que ela digita.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, pedido?.id]);

  if (!pedido) return null;
  const opcoes = opcoesDoPedido(pedido);
  const podeEnviar = !enviando && (opcao !== null || (pedido.aceita_texto && texto.trim().length > 0));

  async function enviar() {
    if (!pedido || !podeEnviar) return;
    setEnviando(true);
    setErro(null);
    const r = await responder(pedido.id, opcao, pedido.aceita_texto ? texto.trim() || null : null);
    setEnviando(false);
    if (!r.ok) { setErro(r.erro ?? "Não foi possível registrar a resposta."); return; }
    setEnviado(true);
    setEditando(false);
  }

  function mostrarNaTela() {
    if (!pedido?.ancora) return;
    const ancora = pedido.ancora;
    onOpenChange(false);
    window.setTimeout(() => destacarNaTela(ancora), 300);
  }

  return (
    <Sheet open={aberto} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="text-left space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{pedido.tipo === "aprovacao" ? "Aprovação" : "Decisão"}</Badge>
            <span className="text-xs text-muted-foreground">{pedido.tela_nome}</span>
          </div>
          <SheetTitle className="text-lg leading-snug break-words">{pedido.pergunta}</SheetTitle>
          {pedido.contexto ? <SheetDescription className="whitespace-pre-line">{pedido.contexto}</SheetDescription> : <SheetDescription className="sr-only">Pedido de decisão desta tela</SheetDescription>}
        </SheetHeader>

        {temAncora && (
          <Button variant="outline" size="sm" className="mt-4" onClick={mostrarNaTela}>
            <Crosshair className="h-4 w-4 mr-2" />Mostrar na tela
          </Button>
        )}

        {!editando ? (
          <div className="mt-6 space-y-4">
            <div role="status" className="rounded-md border border-primary/40 bg-primary/5 p-4 text-sm space-y-1">
              {enviado && <p className="font-medium flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />Resposta registrada. O Arthur foi avisado.</p>}
              <p><span className="text-muted-foreground">Sua resposta:</span> <span className="font-medium break-words">{respostaLegivel({ opcoes: pedido.opcoes, resposta_opcao_id: opcao, resposta_texto: texto })}</span></p>
            </div>
            <Button variant="ghost" onClick={() => { setEditando(true); setEnviado(false); }}>Mudar minha resposta</Button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {opcoes.length > 0 && (
              <div role="radiogroup" aria-label="Opções" className="grid gap-2">
                {opcoes.map((o) => (
                  <Button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={opcao === o.id}
                    variant={opcao === o.id ? "default" : "outline"}
                    className={cn("h-auto min-h-12 justify-start whitespace-normal text-left py-3 text-base")}
                    onClick={() => setOpcao(opcao === o.id ? null : o.id)}
                  >
                    {o.rotulo}
                  </Button>
                ))}
              </div>
            )}
            {pedido.aceita_texto && (
              <div className="space-y-1.5">
                <label htmlFor="pedido-texto" className="text-sm font-medium">{opcoes.length ? "Comentário (opcional)" : "Sua resposta"}</label>
                <Textarea id="pedido-texto" value={texto} maxLength={2000} rows={4} onChange={(e) => setTexto(e.target.value)} />
              </div>
            )}
            {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
            <Button className="w-full" size="lg" disabled={!podeEnviar} onClick={enviar}>
              {enviando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Enviar resposta
            </Button>
            <p className="text-xs text-muted-foreground">A resposta só fica registrada; nada muda sozinho no app. O Arthur aplica depois.</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
