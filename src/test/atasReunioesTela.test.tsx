import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import { juntarFontes, podeVerAtasNovas, seloOrigem, type AcaoReuniao } from "@/lib/atasReunioes";
import type { GovAcao } from "@/lib/governancaPendencias";

const estado = vi.hoisted(() => ({ falhaNova: false, invocou: [] as unknown[], rituais: null as unknown }));
const antiga: GovAcao = { id: "11111111-1111-1111-1111-111111111111", origem_id: "o1", titulo: "Ação do app antigo", descricao: null, responsavel_origem: "Pedro", prazo: "2099-01-01",
  status: "aberta", prioridade: null, precisa_escalar: false, comite_codigo: "CEA", reuniao_titulo: "CEA", reuniao_data: "2026-11-04", outros_responsaveis: [] };
const nova: AcaoReuniao = { ...antiga, id: "reun:r1:a1", titulo: "Ação da ata validada", comite_codigo: "CDE", fonte: "reunioes", ritual_nome: "Comitê de Desempenho Executivo", responsavel_email: "pedro@exemplo.com" };

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (nome: string) => Promise.resolve({ data: nome === "gov_acoes_da_cadeira" ? [antiga] : "2026-11-30T12:00:00Z", error: null }),
    functions: { invoke: (nome: string, opts: { body: { modo: string } }) => {
      estado.invocou.push({ nome, ...opts.body });
      if (estado.falhaNova) return Promise.resolve({ data: null, error: new Error("503") });
      return Promise.resolve({ data: opts.body.modo === "rituais" ? estado.rituais : { acoes: [nova] }, error: null });
    } },
  },
}));
vi.mock("@/components/estrutura/NomeOrganizacional", () => ({ default: ({ texto }: { texto: string }) => <span>{texto}</span> }));
import PendenciasComites from "@/features/metas/components/PendenciasComites";
import AtasRituais from "@/features/governanca/components/AtasRituais";

const envolver = (el: ReactNode) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}><MemoryRouter>{el}</MemoryRouter></QueryClientProvider>);
};
const quadro = (ver: boolean) => envolver(<PendenciasComites cadeira="c1" usuario="u1" podeEditar admin={false} vinculadas={[]} verAtasNovas={ver} />);

describe("atas validadas na tela (cr17)", () => {
  beforeEach(() => { estado.falhaNova = false; estado.invocou = []; estado.rituais = { rituais: [], sem_dono: [] }; });

  it("regras: chave desligada, junta sem repetir e rotula a origem", () => {
    expect(podeVerAtasNovas({ superAdmin: true, govOuCeo: true })).toBe(true);
    expect(podeVerAtasNovas({ superAdmin: false, govOuCeo: true, diretorDaCadeira: true, admin: true })).toBe(false);
    expect(podeVerAtasNovas({ superAdmin: false, govOuCeo: false, diretorDaCadeira: true }, true)).toBe(true);
    expect(juntarFontes([antiga], [nova, { ...nova, id: antiga.id }]).map((a) => a.id)).toEqual([antiga.id, nova.id]);
    expect(seloOrigem(nova)).toBe("App de Reuniões · Comitê de Desempenho Executivo");
    expect(seloOrigem(antiga)).toBe("Comitê CEA");
  });

  it("check-in sem a chave: só as ações antigas, sem chamar a função nova", async () => {
    quadro(false);
    expect(await screen.findByText("Ação do app antigo")).toBeInTheDocument();
    expect(screen.queryByText("Ação da ata validada")).not.toBeInTheDocument();
    expect(estado.invocou).toEqual([]);
  });

  it("check-in da Governança: junta as duas fontes com o selo do app de Reuniões", async () => {
    quadro(true);
    expect(await screen.findByText("Ação da ata validada")).toBeInTheDocument();
    expect(screen.getByText("Ação do app antigo")).toBeInTheDocument();
    expect(screen.getByText("App de Reuniões · Comitê de Desempenho Executivo")).toBeInTheDocument();
    expect(estado.invocou).toEqual([{ nome: "reunioes-ler", modo: "cadeira", cadeira: "c1" }]);
  });

  it("se o banco da LM falhar, avisa e mantém as ações antigas", async () => {
    estado.falhaNova = true;
    quadro(true);
    // O quadro tenta de novo uma vez (cerca de 1 s) antes de avisar.
    expect(await screen.findByText(/Não foi possível carregar as atas do app de Reuniões agora/, {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText("Ação do app antigo")).toBeInTheDocument();
  });

  it("aba Atas e rituais sem nada recebido mostra o aviso", async () => {
    envolver(<AtasRituais />);
    expect(await screen.findByText("Nenhuma ata validada recebida do app de Reuniões ainda.")).toBeInTheDocument();
  });

  it("aba Atas e rituais mostra a última ata, deliberações, ações e sem dono", async () => {
    estado.rituais = {
      rituais: [{ codigo: "CDE", nome: "Comitê de Desempenho Executivo", aguardando_validacao: 1, vencidas: 1, escalar: 0,
        ultima_ata: { id: "r1", titulo: "CDE", inicio: "2026-11-24T17:00:00+00:00", validada_por: "Maria", validada_em: "2026-11-24T19:10:00+00:00", presentes: 7, participantes: 9 },
        deliberacoes: [{ id: "reun:r1:d1", titulo: "Rever a meta de captação", racional: null, responsavel: "Pedro" }],
        acoes: [{ ...nova, prazo: "2020-01-01" }] }],
      sem_dono: [{ ...nova, id: "reun:r1:a2", titulo: "Ação sem dono", responsavel_email: null }],
    };
    envolver(<AtasRituais />);
    expect(await screen.findByText("CDE · Comitê de Desempenho Executivo")).toBeInTheDocument();
    expect(screen.getByText(/Presentes 7 de 9 · 1 ata aguardando validação/)).toBeInTheDocument();
    expect(screen.getByText("Rever a meta de captação")).toBeInTheDocument();
    expect(screen.getByText(/Vencida 01\/01\/2020/)).toBeInTheDocument();
    expect(screen.getByText("Sem dono (1)")).toBeInTheDocument();
    expect(screen.getByText("Ação sem dono")).toBeInTheDocument();
  });
});
