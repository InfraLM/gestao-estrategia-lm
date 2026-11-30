import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { pendenciaListaFarol, passoDaSecao, secaoDaPendencia } from "@/features/metas/lib/guiaSemanal";

const estado = vi.hoisted(() => ({ erro: false, pausa: false }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const r = () => estado.pausa ? new Promise(() => {}) : Promise.resolve({ data: estado.erro ? null : [], error: estado.erro ? { message: "falha" } : null });
      const q: any = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: null, error: null }), then: (a: any, b: any) => r().then(a, b) };
      return q;
    },
    rpc: () => Promise.resolve({ data: [], error: null }),
  },
}));
import { useFarolDaCadeira } from "@/features/metas/hooks/useFarolDaCadeira";

const montar = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useFarolDaCadeira([], "c1", true), { wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider> });
};

describe("envio do ciclo espera a lista de indicadores fora da meta", () => {
  beforeEach(() => { estado.erro = false; estado.pausa = false; });
  it("enquanto carrega ou se falhar, o envio fica pendente; com a lista pronta, não", () => {
    expect(pendenciaListaFarol(true, false)).toEqual([{ campo: "farol-lista", texto: "Ainda estamos conferindo seus indicadores. Aguarde alguns segundos." }]);
    expect(pendenciaListaFarol(false, true)).toEqual([{ campo: "farol-lista", texto: "Não foi possível conferir seus indicadores. Recarregue a página antes de enviar." }]);
    expect(pendenciaListaFarol(false, false)).toEqual([]);
    expect(passoDaSecao(secaoDaPendencia("farol-lista"))).toBe("farol");
  });
  it("a lista avisa que está carregando até os dados chegarem", async () => {
    estado.pausa = true;
    const { result } = montar();
    expect(result.current).toMatchObject({ carregando: true, erro: false });
  });
  it("sem internet (leitura pausada), continua carregando em vez de parecer lista vazia", async () => {
    const { onlineManager } = await import("@tanstack/react-query");
    onlineManager.setOnline(false);
    try { expect(montar().result.current).toMatchObject({ carregando: true, erro: false }); } finally { onlineManager.setOnline(true); }
  });
  it("se a leitura falhar, marca erro e deixa de carregar; se der certo, fica pronta", async () => {
    estado.erro = true;
    const a = montar();
    await waitFor(() => expect(a.result.current).toMatchObject({ carregando: false, erro: true }));
    estado.erro = false;
    const b = montar();
    await waitFor(() => expect(b.result.current).toMatchObject({ carregando: false, erro: false }));
  });
});
