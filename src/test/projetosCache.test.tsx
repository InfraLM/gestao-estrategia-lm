import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

// Conta quantas vezes cada tabela é pedida ao banco e deixa trocar o que ele responde.
const pedidos: string[] = [];
let projetos: { id: string; codigo: string; nome: string }[] = [];
let falhar = false;
let usuario = "u1";
function consulta(tabela: string) {
  const resposta = () => (tabela === "projetos" ? (falhar ? { data: null, error: new Error("fora do ar") } : { data: projetos, error: null }) : { data: [], error: null });
  const fim: any = { eq: () => fim, neq: () => fim, then: (ok: (v: unknown) => unknown, nao: (e: unknown) => unknown) => Promise.resolve(resposta()).then(ok, nao) };
  return { select: () => { pedidos.push(tabela); return fim; } };
}
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (t: string) => consulta(t) } }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: usuario } }) }));
vi.mock("@/hooks/useBaseOrganizacional", () => ({ useBaseOrganizacional: () => ({ diretorio: { pessoas: [], cadeiras: [] } }) }));

import { useProjetosDB } from "@/hooks/useProjetosDB";
import { projetos as exemplos } from "@/data/mockData";

const novo = () => new QueryClient();
const embrulho = (client: QueryClient) => ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
const vezes = (t: string) => pedidos.filter(x => x === t).length;
const abrir = (client: QueryClient) => renderHook(() => useProjetosDB(), { wrapper: embrulho(client) });

describe("projetos compartilhados entre telas", () => {
  beforeEach(() => { pedidos.length = 0; falhar = false; usuario = "u1"; projetos = [{ id: "a", codigo: "P1", nome: "Um" }]; });

  it("duas telas abertas ao mesmo tempo baixam os projetos uma vez só", async () => {
    const client = novo(); const a = abrir(client); const b = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    await waitFor(() => expect(b.result.current.usingDB).toBe(true));
    expect(vezes("projetos")).toBe(1);
  });

  it("abrir outra tela mostra na hora o que já veio e atualiza em segundo plano", async () => {
    const client = novo(); const a = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    a.unmount();
    projetos = [...projetos, { id: "b", codigo: "P2", nome: "Dois" }];
    const b = abrir(client);
    expect(b.result.current.loading).toBe(false);
    expect(b.result.current.data.map(p => p.id)).toEqual(["P1"]);
    await waitFor(() => expect(b.result.current.data.map(p => p.id)).toEqual(["P1", "P2"]));
  });

  it("refetch depois de salvar atualiza todas as telas abertas", async () => {
    const client = novo(); const a = abrir(client); const b = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    projetos = [{ id: "a", codigo: "P1", nome: "Mudou" }];
    await act(async () => { await a.result.current.refetch(); });
    await waitFor(() => expect(b.result.current.data[0].nome).toBe("Mudou"));
  });

  it("mudança de vínculos atualiza os projetos", async () => {
    const client = novo(); const a = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    projetos = [{ id: "a", codigo: "P1", nome: "Vinculado" }];
    act(() => { window.dispatchEvent(new Event("portfolio-vinculos")); });
    await waitFor(() => expect(a.result.current.data[0].nome).toBe("Vinculado"));
  });

  it("falha ou resposta vazia depois de carregado mantém os projetos que já vieram", async () => {
    const client = novo(); const a = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    falhar = true; await act(async () => { await a.result.current.refetch(); });
    expect(a.result.current.data.map(p => p.id)).toEqual(["P1"]);
    falhar = false; projetos = []; await act(async () => { await a.result.current.refetch(); });
    expect(a.result.current.data.map(p => p.id)).toEqual(["P1"]);
    expect(a.result.current.usingDB).toBe(true);
  });

  it("sem resposta do banco na primeira vez continua valendo o exemplo, sem ficar em 'Carregando'", async () => {
    falhar = true; const a = abrir(novo());
    await waitFor(() => expect(a.result.current.loading).toBe(false));
    expect(a.result.current.usingDB).toBe(false);
    expect(a.result.current.data.map(p => p.id)).toEqual(exemplos.map(p => p.id));
  });

  it("outra conta não aproveita os projetos da anterior", async () => {
    const client = novo(); const a = abrir(client);
    await waitFor(() => expect(a.result.current.usingDB).toBe(true));
    a.unmount(); usuario = "u2";
    const b = abrir(client);
    expect(b.result.current.usingDB).toBe(false);
    await waitFor(() => expect(vezes("projetos")).toBe(2));
  });
});
