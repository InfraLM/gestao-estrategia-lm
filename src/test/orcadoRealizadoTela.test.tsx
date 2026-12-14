import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

// Tela do cr09 com linhas no formato real de orc_fpa_linhas (valores fictícios, em centavos).
const sinc = new Date(new Date().getFullYear(), 10, 26).toISOString();
const l = (mes: number, chave: string, tipo: "receita" | "despesa", o: number, r: number, p: number) => ({
  mes, item_tipo: "categoria", item_chave: chave, item_nome: chave === "01" ? "Receita Bruta" : "Despesas Administrativas",
  categoria_tipo: tipo, formato: null, orcado: String(o), realizado: String(r), projetado: String(p), sincronizado_em: sinc,
});
const linhas = [
  l(1, "01", "receita", 100_000_00, 100_000_00, 100_000_00),
  l(1, "06", "despesa", 10_000_00, 10_600_00, 10_600_00),
];
function consulta() {
  const fim: any = { eq: () => fim, range: () => fim, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: linhas.map((x) => ({ ...x, centro_custo_id: 0, centro_custo_nome: "Empresa (consolidado)" })), error: null }).then(ok) };
  return { select: () => fim };
}
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => consulta() } }));
vi.mock("@/components/ajuda/Explicacao", () => ({ Explicacao: () => null }));

import OrcadoRealizado from "@/features/estrategia/components/OrcadoRealizado";

describe("tela Orçado x realizado (cr09)", () => {
  it("mostra os valores em reais e acende o estouro só acima do limite escolhido", async () => {
    localStorage.removeItem("ge.orcadoRealizado.limiar");
    render(<OrcadoRealizado />);
    const linhaDespesa = (await screen.findByText("Despesas Administrativas")).closest("tr")!;
    expect(within(linhaDespesa).getAllByText(/R\$\s?10\.600/)).toHaveLength(2); // realizado e previsão
    expect(within(linhaDespesa).getAllByText("+6%")).toHaveLength(2); // desvio acumulado e previsto
    expect(within(linhaDespesa).getByText("Estouro")).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Alerta a partir de/), { target: { value: "10" } });
    expect(within(linhaDespesa).getByText("Dentro")).toBeTruthy();
    expect(localStorage.getItem("ge.orcadoRealizado.limiar")).toBe("10");

    fireEvent.click(screen.getByText("Voltar a 5%"));
    expect(within(linhaDespesa).getByText("Estouro")).toBeTruthy();
  });
});
