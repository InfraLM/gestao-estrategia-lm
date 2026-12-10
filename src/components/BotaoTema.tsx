import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTemaDaConta } from "@/hooks/useTemaDaConta";

/** Botão sol/lua do topo: troca entre o tema claro e o escuro. */
export default function BotaoTema() {
  const { tema, alternar } = useTemaDaConta();
  const rotulo = tema === "escuro" ? "Usar tema claro" : "Usar tema escuro";
  return (
    <Button
      variant="ghost"
      size="icon"
      className="shrink-0"
      onClick={() => void alternar()}
      aria-label={rotulo}
      title={rotulo}
      data-testid="botao-tema"
    >
      {tema === "escuro" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}
