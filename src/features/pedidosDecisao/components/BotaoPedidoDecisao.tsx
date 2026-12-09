import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageSquareMore } from "lucide-react";
import { pedidosAbertosDaTela, type PedidoDecisao } from "../lib/pedidos";
import type { UsePedidosDecisao } from "../hooks/usePedidosDecisao";
import PainelPedido from "./PainelPedido";

// Botão flutuante que só aparece para quem tem decisão aberta NESTA tela (quase sempre a Naira).
// Fica à esquerda dos botões de rolagem (ScrollNav, canto inferior direito). `?pedido=<id>` abre o painel direto.
export default function BotaoPedidoDecisao({ pedidos, uid, responder }: Pick<UsePedidosDecisao, "pedidos" | "uid" | "responder">) {
  const loc = useLocation();
  const navigate = useNavigate();
  const daTela = useMemo(() => pedidosAbertosDaTela(pedidos, uid, loc.pathname, loc.search), [pedidos, uid, loc.pathname, loc.search]);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [aberto, setAberto] = useState(false);

  // Link do WhatsApp: ?pedido=<id> abre o pedido (aberto ou já respondido, para corrigir) e some da URL.
  const pedidoDaUrl = new URLSearchParams(loc.search).get("pedido");
  useEffect(() => {
    if (!pedidoDaUrl) return;
    const p = pedidos.find((x) => x.id === pedidoDaUrl && x.para_usuario_id === uid);
    if (!p) return;
    setSelecionado(p.id);
    setAberto(true);
    const q = new URLSearchParams(loc.search);
    q.delete("pedido");
    const resto = q.toString();
    navigate({ pathname: loc.pathname, search: resto ? `?${resto}` : "" }, { replace: true });
  }, [pedidoDaUrl, pedidos, uid, loc.pathname, loc.search, navigate]);

  const pedido: PedidoDecisao | null = pedidos.find((p) => p.id === selecionado) ?? null;
  const n = daTela.length;

  return (
    <>
      {n > 0 && (
        <button
          type="button"
          onClick={() => { setSelecionado(daTela[0].id); setAberto(true); }}
          className="fixed bottom-6 right-[4.5rem] z-40 flex items-center gap-2 rounded-full bg-primary px-4 h-12 text-sm font-semibold text-primary-foreground shadow-elevated ring-4 ring-primary/25 animate-pulse motion-reduce:animate-none hover:animate-none hover:opacity-95 focus-visible:outline-none focus-visible:ring-primary/60"
          aria-label={n === 1 ? "1 decisão sua aqui. Abrir" : `${n} decisões suas aqui. Abrir`}
        >
          <MessageSquareMore className="h-5 w-5 shrink-0" />
          <span className="whitespace-nowrap">{n === 1 ? "1 decisão sua aqui" : `${n} decisões suas aqui`}</span>
        </button>
      )}
      <PainelPedido pedido={pedido} aberto={aberto && !!pedido} onOpenChange={setAberto} responder={responder} />
    </>
  );
}
