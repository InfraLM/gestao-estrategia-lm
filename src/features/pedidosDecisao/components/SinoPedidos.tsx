import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { Explicacao } from "@/components/ajuda/Explicacao";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { contadorDoSino, linkDoPedido, respostaLegivel } from "../lib/pedidos";
import type { UsePedidosDecisao } from "../hooks/usePedidosDecisao";

// Sino do topo com contador real: decisões abertas para quem está logado e, para a Governança,
// respostas recebidas que ainda não foram aplicadas. Sem nada, sem ponto vermelho.
export default function SinoPedidos({ pedidos, uid, ehGov }: Pick<UsePedidosDecisao, "pedidos" | "uid" | "ehGov">) {
  const total = contadorDoSino(pedidos, uid, ehGov);
  const meus = pedidos.filter((p) => p.status === "aberto" && p.para_usuario_id === uid);
  const respondidos = ehGov ? pedidos.filter((p) => p.status === "respondido") : [];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative h-9 w-9 grid place-items-center rounded-md hover:bg-surface-muted"
          aria-label={total ? `Avisos: ${total} pendente${total > 1 ? "s" : ""}` : "Avisos: nada pendente"}
        >
          <Bell className="h-4 w-4" />
          {total > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-destructive text-[10px] font-semibold leading-[1.125rem] text-destructive-foreground text-center">
              {total > 9 ? "9+" : total}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-1.5rem)] p-0">
        <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border text-sm font-semibold">Avisos<Explicacao id="outros.pedidos.sino" /></div>
        {total === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">Nada pendente por aqui.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto divide-y divide-border">
            {meus.map((p) => (
              <li key={p.id}>
                <Link to={linkDoPedido(p, "")} className="block px-4 py-3 hover:bg-surface-muted">
                  <div className="text-xs font-medium text-primary">Decisão sua · {p.tela_nome}</div>
                  <div className="text-sm line-clamp-2 break-words">{p.pergunta}</div>
                </Link>
              </li>
            ))}
            {respondidos.map((p) => (
              <li key={p.id}>
                <Link to="/governanca/pedidos" className="block px-4 py-3 hover:bg-surface-muted">
                  <div className="text-xs font-medium text-muted-foreground">Resposta para aplicar · {p.tela_nome}</div>
                  <div className="text-sm line-clamp-1 break-words">{p.pergunta}</div>
                  <div className="text-sm font-medium line-clamp-1 break-words">{respostaLegivel(p)}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
