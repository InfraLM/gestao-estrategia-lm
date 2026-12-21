import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OrcamentoPorProjeto from "@/features/pmo/components/OrcamentoPorProjeto";

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "teste" } }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
function montar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><OrcamentoPorProjeto /></QueryClientProvider>);
}
it("não consulta valores nem projetos sem permissão financeira", async () => {
  rpc.mockResolvedValue({ data: false });
  montar();
  expect(await screen.findByText(/não tem acesso/)).toBeVisible();
  expect(from).not.toHaveBeenCalled();
});
it("distingue falha de acesso negado", async () => {
  rpc.mockResolvedValue({ error: new Error("offline") });
  montar();
  expect(await screen.findByRole("alert")).toHaveTextContent(/Não foi possível/);
});
it("permite buscar por nome e código e não inventa um orçamento ausente", async () => {
  rpc.mockResolvedValue({ data: true });
  from.mockImplementation((tabela: string) => {
    const data = tabela === "projetos" ? [{ id: "a", codigo: "P01", nome: "Receita" }, { id: "b", codigo: "P02", nome: "Fluxo" }]
      : tabela === "orc_projeto_budget" ? [{ projeto_id: "a", budget_liberado: 500 }] : [];
    return { select: () => ({ data, order: () => ({ data }), neq: () => ({ data }) }) };
  });
  montar();
  expect(await screen.findByText(/P01/)).toBeVisible();
  expect(screen.getByText(/sem orçamento cadastrado/)).toBeVisible();
  const campo = screen.getByRole("textbox");
  fireEvent.change(campo, { target: { value: "receITA" } });
  expect(screen.queryByText(/P02/)).toBeNull();
  fireEvent.change(campo, { target: { value: "p02" } });
  expect(screen.queryByText(/P01/)).toBeNull();
  expect(screen.getByText(/P02/)).toBeVisible();
});
