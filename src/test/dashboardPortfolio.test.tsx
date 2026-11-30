import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const projeto = (id: string) => ({ id, nome: id, classificacao: "Institucional", budget: 0, realizado: 0, ice: 5, objetivos: [], krs: [] });
let lista = [projeto("P1")];
const buscas: string[] = [];
const consulta: any = {};
["select", "in", "eq", "order", "range"].forEach((m) => { consulta[m] = () => consulta; });
consulta.or = (f: string) => { buscas.push(f); return consulta; };
consulta.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], count: 0, error: null }).then(ok);
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => consulta } }));
vi.mock("@/hooks/useProjetosDB", () => ({ useProjetosDB: () => ({ data: lista }) }));
vi.mock("@/features/pmo/components/AderenciaOkrs", () => ({ default: () => null }));
vi.mock("@/features/pmo/components/DashboardPortfolioExtras", () => ({ default: () => null }));

import Dashboard from "@/features/pmo/pages/Dashboard";
const tela = () => <MemoryRouter><Dashboard /></MemoryRouter>;

describe("Dashboard do portfólio", () => {
  beforeEach(() => { buscas.length = 0; lista = [projeto("P1")]; globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as any; });

  it("acompanha os projetos que chegam do banco depois de abrir", () => {
    const r = render(tela());
    expect(screen.getByText(/Ver lista \(1\)/)).toBeTruthy();
    lista = [projeto("P1"), projeto("P2"), projeto("P3")];
    r.rerender(tela());
    expect(screen.getByText(/Ver lista \(3\)/)).toBeTruthy();
  });

  it("busca no banco uma vez só, quando a pessoa para de digitar", async () => {
    vi.useFakeTimers();
    try {
      render(tela());
      fireEvent.click(screen.getByText(/Ver lista/));
      const campo = screen.getByPlaceholderText(/Buscar por nome, código ou diretor/);
      for (const t of ["m", "me", "met", "meta"]) { fireEvent.change(campo, { target: { value: t } }); await act(async () => { await vi.advanceTimersByTimeAsync(50); }); }
      expect(buscas).toHaveLength(0);
      await act(async () => { await vi.advanceTimersByTimeAsync(500); });
      expect(buscas).toHaveLength(1);
      expect(buscas[0]).toContain("%meta%");
    } finally { vi.useRealTimers(); }
  });
});
