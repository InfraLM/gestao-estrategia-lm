import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

// Achado ad04: uma falha momentânea na verificação de acesso trocava a tela inteira por
// "Acesso não autorizado". Aqui o banco responde bem na primeira vez e falha na seguinte.
let falhar = false;
function consulta(tabela: string) {
  const resposta = () => {
    if (falhar && tabela === "usuario_acessos") return { data: null, error: new Error("fora do ar") };
    if (tabela === "usuario_acessos") return { data: [{ modulo: "metas", nivel: "leitura" }], error: null };
    if (tabela === "user_roles") return { data: [], error: null };
    return { data: null, error: null };
  };
  const fim: any = { eq: () => fim, maybeSingle: () => fim, then: (ok: (v: unknown) => unknown, nao: (e: unknown) => unknown) => Promise.resolve(resposta()).then(ok, nao) };
  return { select: () => fim };
}
const rpc = (nome: string) => Promise.resolve(
  nome === "qw_meu_perfil" ? { data: { liberado: true, acesso_geral: true, lider_restrito: false }, error: null }
  : nome === "offsite_acesso" ? { data: { admin: false, permitido: false }, error: null }
  : nome === "fase1_acessos_cadeira" ? { data: { ocupante: false, diretor: false }, error: null }
  : { data: null, error: null });
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (t: string) => consulta(t), rpc: (n: string) => rpc(n) } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "u1" }, loading: false }) }));

import { useModuleAccess } from "@/hooks/useModuleAccess";

const embrulho = (client: QueryClient) => ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;

describe("acesso com falha momentânea (ad04)", () => {
  beforeEach(() => { falhar = false; });

  it("mantém as permissões já carregadas quando uma nova verificação falha", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useModuleAccess(), { wrapper: embrulho(client) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.canRead("metas")).toBe(true);

    falhar = true;
    await act(async () => { await client.refetchQueries({ queryKey: ["module-access"] }); });
    expect(client.getQueryState(["module-access", "u1"])?.status).toBe("error");
    expect(result.current.error).toBe(false);
    expect(result.current.canRead("metas")).toBe(true);
  });

  it("acusa erro quando nunca conseguiu carregar, e tentar de novo recupera", async () => {
    falhar = true;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useModuleAccess(), { wrapper: embrulho(client) });
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.canRead("metas")).toBe(false);

    falhar = false;
    act(() => result.current.tentarDeNovo());
    await waitFor(() => expect(result.current.error).toBe(false));
    expect(result.current.canRead("metas")).toBe(true);
  });
});
