import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DesviosKpiPauta from "@/features/metas/components/DesviosKpiPauta";

const { limit } = vi.hoisted(() => ({ limit: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select() { return this; }, order() { return this; }, limit }) },
}));
vi.mock("@/components/ajuda/Explicacao", () => ({ TituloComAjuda: ({ children }: { children: string }) => children }));
afterEach(cleanup);

const props = { indicadores: [], cadeiras: [], historicoCadeiras: [], ciclo: "2026-12-21", checks: [] };

it("separa os desvios encerrados sem apagar o histórico", async () => {
  limit.mockResolvedValueOnce({ data: [
    { id: "a", ativo: true, acao: "Rever contratos" },
    { id: "b", ativo: false, acao: "Revisar metas" },
  ] });
  render(<DesviosKpiPauta {...props} estadoChecks="ok" />);
  expect(await screen.findByText("Rever contratos")).toBeVisible();
  expect(screen.getByText("Revisar metas").closest("details")).not.toHaveAttribute("open");
  expect(screen.getByText(/21\/12\/2026/)).toBeVisible();
});

it("falha de consulta não aparece como pauta vazia", async () => {
  limit.mockResolvedValueOnce({ error: { message: "erro" } });
  render(<DesviosKpiPauta {...props} estadoChecks="erro" />);
  expect(await screen.findByRole("alert")).toHaveTextContent("consultar os desvios");
  expect(screen.getByText(/consultar os check-ins/)).toBeVisible();
  expect(screen.queryByText(/Nenhum/)).toBeNull();
});
