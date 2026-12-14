import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const st = vi.hoisted(() => ({ falha: "" as string, roles: ["super_admin"] as string[], gov: true, vazio: false, salvar: vi.fn() }));
const mes = "2026-10";
const ind = (id: string, nome: string, o: Record<string, unknown> = {}) => ({ id, codigo: `COD.${id}`, nome, cadeira_id: "c1", objetivo_id: "o1", status: "ativo", parent_id: null, origem: "bsc", nivel: "Estratégico",
  sentido: "maior", meta_semestre: null, meta_texto: null, tipo_apontamento: "valor_mensal", unidade: null, ...o });

vi.mock("@/hooks/useMetasBase", async (orig) => ({ ...(await orig<any>()), useMetasBase: () => ({
  loading: false, isGovernanca: st.gov, minhaCadeira: "c1", user: { id: "u1" },
  cadeiras: [{ id: "c1", nome: "Comercial", diretor_nome: "Diretor A", ativo: true }], objetivos: [{ id: "o1", codigo: "OE1", perspectiva: "F", descricao: "Crescer" }], okrs: [],
  indicadores: st.vazio ? [] : [ind("v", "Matrículas"), ind("w", "Conversão"), ind("a", "Ticket"), ind("g", "Recompra"), ind("p", "Retenção")],
}) }));
vi.mock("@/hooks/useModuleAccess", () => ({ useModuleAccess: () => ({ roles: st.roles, loading: false, canWrite: () => true }) }));
vi.mock("@/features/metas/lib/reuniaoMensalPdf", () => ({ gerarPdfReuniao: () => ({ save: st.salvar }), nomePdfReuniao: (m: string) => `reuniao-mensal-${m}.pdf` }));
for (const m of ["MatrizApontamentos", "MetasLancamento", "MetasPainel", "Okrs", "CestaMetas", "MetasCadastros"]) vi.doMock(`@/features/metas/pages/${m}`, () => ({ default: () => null }));
for (const m of ["CalendarioApontamento", "FrequenciasPropostas", "RegrasFarol", "VinculadosPorIndicador"]) vi.doMock(`@/features/metas/components/${m}`, () => ({ default: () => null }));

const lanc = (id: string, valor: number) => ({ indicador_id: id, competencia: mes, valor, revisao: 1, sem_medicao: false, updated_at: "2026-11-05T12:00:00Z" });
const tabelas: Record<string, any> = {
  mt_lancamentos: [lanc("v", 310), lanc("w", 10), lanc("a", 96), lanc("g", 100)],
  mt_metas_mensais: [["v", 400], ["w", 100], ["a", 100], ["g", 100], ["p", 100]].map(([indicador_id, meta_mes]) => ({ indicador_id, competencia: mes, meta_mes })),
  mt_checkins: [{ cadeira_id: "c1", semana: "2026-11-02", status: "enviado", enviado_em: "2026-11-09T12:00:00Z", conteudo: { farol_justificativas: [{ indicador_id: "v", competencia: mes, causa: "Campanha atrasou", impacto: "90 a menos", acao: "Nova campanha" }] } }],
};
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: (t: string) => {
    const res = (d: any) => st.falha === t ? { data: null, error: { message: "falha" } } : { data: d, error: null };
    const q: any = { maybeSingle: () => Promise.resolve(res(null)), then: (a: any, b: any) => Promise.resolve(res(tabelas[t] ?? [])).then(a, b) };
    for (const f of ["select", "eq", "gte"]) q[f] = () => q;
    return q;
  },
  rpc: () => Promise.resolve(st.falha === "rpc" ? { data: null, error: { message: "falha" } } : { data: [], error: null }),
} }));

const tela = async (caminho = "/lancamentos?aba=reuniao") => {
  const { LancamentosHub } = await import("@/features/metas/pages/Hubs");
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[caminho]}><LancamentosHub /></MemoryRouter></QueryClientProvider>);
};

describe("aba Reunião mensal", () => {
  beforeEach(() => { st.falha = ""; st.roles = ["super_admin"]; st.gov = true; st.vazio = false; st.salvar.mockClear(); vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-30T15:00:00Z") }); });

  it("mostra a análise do vermelho, o que está sem análise e nenhum código", async () => {
    const { container } = await tela();
    expect(await screen.findByText("Reunião Mensal · Outubro/2026")).toBeTruthy();
    expect(screen.getByText("Campanha atrasou")).toBeTruthy();
    expect(screen.getByText("90 a menos")).toBeTruthy();
    expect(screen.getByText("Nova campanha")).toBeTruthy();
    const semAnalise = screen.getByTestId("linha-w");
    expect(within(semAnalise).getByText("Sem análise")).toBeTruthy();
    expect(screen.getByText(/1 com análise, 1 sem análise/)).toBeTruthy();
    expect(within(screen.getByTestId("linha-v")).getByText(/meta 400 · realizado 310 \(-22,5%\)/)).toBeTruthy();
    expect(container.textContent).not.toContain("COD.");
  });
  it("amarelos, na meta e falta preencher começam recolhidos", async () => {
    await tela(); await screen.findByText("Reunião Mensal · Outubro/2026");
    for (const t of ["Amarelos (1)", "Na meta (1)", "Falta preencher (2)"]) expect((screen.getByText(t).closest("details") as HTMLDetailsElement).open).toBe(false);
    expect((screen.getByText("Comercial", { selector: "summary *" }).closest("details") as HTMLDetailsElement).open).toBe(true);
  });
  it("ver por objetivo reagrupa e o PDF baixa com o nome do mês", async () => {
    await tela(); await screen.findByText("Reunião Mensal · Outubro/2026");
    fireEvent.click(screen.getByRole("button", { name: "Objetivo" }));
    expect(screen.getByText("Crescer", { selector: "summary *" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Baixar PDF/ }));
    await waitFor(() => expect(st.salvar).toHaveBeenCalledWith("reuniao-mensal-2026-10.pdf"));
  });
  it.each(["mt_checkins", "mt_lancamentos", "mt_metas_mensais", "conteudo_editavel", "rpc"])("falha em %s: aviso, sem resumo e sem PDF", async (t) => {
    st.falha = t; await tela();
    expect(await screen.findByText("Não foi possível carregar os dados da reunião. Atualize a página.")).toBeTruthy();
    expect(screen.queryByText(/com análise/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Baixar PDF/ })).toBeNull();
  });
  it("base de indicadores vazia também é falha, não 'nenhum indicador'", async () => {
    st.vazio = true; await tela();
    expect(await screen.findByText("Não foi possível carregar os dados da reunião. Atualize a página.")).toBeTruthy();
  });
  it("a aba só existe para super_admin com leitura de todas as cadeiras", async () => {
    const a = await tela("/lancamentos"); expect(a.queryByRole("tab", { name: "Reunião mensal" })).toBeTruthy(); a.unmount();
    st.roles = []; const b = await tela("/lancamentos"); expect(b.queryByRole("tab", { name: "Reunião mensal" })).toBeNull(); b.unmount();
    st.roles = ["super_admin"]; st.gov = false; const c = await tela("/lancamentos?aba=reuniao"); expect(c.queryByRole("tab", { name: "Reunião mensal" })).toBeNull();
    expect(c.queryByText(/Reunião Mensal ·/)).toBeNull();
  });
});

describe("aba Farol de desvios", () => {
  beforeEach(() => { st.falha = ""; st.roles = ["super_admin"]; st.gov = true; st.vazio = false; vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-30T15:00:00Z") }); });

  it("objetivo com a pior cor e cada item fora da meta com quanto falta e o FCA", async () => {
    await tela("/lancamentos?aba=desvios");
    expect(await screen.findByText("Farol de desvios · Outubro/2026")).toBeTruthy();
    const grupo = screen.getByText("OE1 · Crescer").closest("details") as HTMLDetailsElement;
    expect(grupo.open).toBe(true);
    expect(within(grupo).getByText("3 de 5 fora da meta")).toBeTruthy();
    const v = within(grupo).getByTestId("desvio-v");
    expect(within(v).getByText("Faltam 90 (22,5%) para a meta")).toBeTruthy();
    expect(within(v).getByText("FCA preenchido").getAttribute("href")).toBe("/lancamentos?aba=reuniao");
    expect(within(within(grupo).getByTestId("desvio-w")).getByText("Sem FCA")).toBeTruthy();
    expect(screen.getByText("Nenhum KR ativo.")).toBeTruthy();
  });
  it("a aba só existe para super_admin com leitura de todas as cadeiras", async () => {
    const a = await tela("/lancamentos"); expect(a.queryByRole("tab", { name: "Farol de desvios" })).toBeTruthy(); a.unmount();
    st.roles = []; const b = await tela("/lancamentos?aba=desvios"); expect(b.queryByRole("tab", { name: "Farol de desvios" })).toBeNull();
    expect(b.queryByText(/Farol de desvios ·/)).toBeNull();
  });
});
