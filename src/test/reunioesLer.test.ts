import { describe, it, expect } from "vitest";
import {
  agruparPorRitual, acoesDaCadeira, idAcaoReuniao, idsUltimasAtas, lerPedido, paraGovAcao, podeLer, SEM_RITUAL,
  type LinhaAcao, type LinhaReuniao,
} from "../../supabase/functions/reunioes-ler/regras";
import { puxarAcao } from "@/lib/governancaPendencias";

const HOJE = "2026-12-01";
const reuniao = (o: Partial<LinhaReuniao>): LinhaReuniao => ({
  id: "r1", titulo: "Comitê fictício", inicio: "2026-11-24T17:00:00+00:00", ritual_codigo: "CDE", ritual_nome: "Comitê de Desempenho Executivo",
  ata_status: "validada", ata_validada_por_nome: "Maria Exemplo", ata_validada_em: "2026-11-24T19:10:00+00:00", presentes: 7, participantes: 9, ...o,
});
const acao = (o: Partial<LinhaAcao>): LinhaAcao => ({
  reuniao_id: "r1", origem_id: "a1", titulo: "Ação fictícia", descricao: null, responsavel_nome: "Pedro Exemplo", responsavel_email: "Pedro.Exemplo@exemplo.com",
  prazo: "2026-12-05", status: "aberta", prioridade: "alta", precisa_escalar: false, reuniao_titulo: "Comitê fictício",
  reuniao_data: "2026-11-24T17:00:00+00:00", ritual_codigo: "CDE", ritual_nome: "Comitê de Desempenho Executivo", ...o,
});

describe("reunioes-ler: regras puras", () => {
  it("o id da ação nova não parece uuid e não casa com ids antigos", () => {
    expect(idAcaoReuniao("r1", "a1")).toBe("reun:r1:a1");
    expect(idAcaoReuniao("r1", "a1")).not.toMatch(/^[0-9a-f-]{36}$/);
  });

  it("converte para o formato de GovAcao, com o ritual no lugar do comitê e o e-mail em minúsculas", () => {
    const a = paraGovAcao(acao({}));
    expect(a).toMatchObject({ id: "reun:r1:a1", comite_codigo: "CDE", ritual_nome: "Comitê de Desempenho Executivo", fonte: "reunioes",
      responsavel_origem: "Pedro Exemplo", responsavel_email: "pedro.exemplo@exemplo.com", outros_responsaveis: [] });
    expect(paraGovAcao(acao({ responsavel_nome: null })).responsavel_origem).toBe("Pedro.Exemplo@exemplo.com");
  });

  it("a ação nova pode ser puxada para a semana e não entra duas vezes", () => {
    const a = paraGovAcao(acao({}));
    const r = puxarAcao([], a);
    expect(r.prioridades[0]).toMatchObject({ gov_acao_id: "reun:r1:a1", gov_comite_codigo: "CDE" });
    expect(puxarAcao(r.prioridades, a).erro).toBe("duplicada");
  });

  it("valida o pedido", () => {
    expect(lerPedido({ modo: "rituais" })).toEqual({ modo: "rituais" });
    expect(lerPedido({ modo: "cadeira", cadeira: "00000000-0000-0000-0000-000000000001" })).toEqual({ modo: "cadeira", cadeira: "00000000-0000-0000-0000-000000000001" });
    expect(lerPedido({ modo: "cadeira", cadeira: "x'; drop" })).toBeNull();
    expect(lerPedido({ modo: "tudo" })).toBeNull();
    expect(lerPedido(null)).toBeNull();
  });

  it("com a chave desligada, só super_admin que é Governança ou CEO lê", () => {
    const base = { modo: "cadeira" as const, superAdmin: false, govOuCeo: false, govAdmin: false, diretorDaCadeira: false };
    expect(podeLer({ ...base, superAdmin: true, govOuCeo: true })).toBe(true);
    expect(podeLer({ ...base, superAdmin: true })).toBe(false);
    expect(podeLer({ ...base, govOuCeo: true })).toBe(false);
    expect(podeLer({ ...base, diretorDaCadeira: true })).toBe(false);
    expect(podeLer({ ...base, govAdmin: true })).toBe(false);
  });

  it("com a chave ligada, o diretor e o admin leem o modo cadeira, mas não o modo rituais", () => {
    const base = { superAdmin: false, govOuCeo: false, govAdmin: false, diretorDaCadeira: false };
    expect(podeLer({ ...base, modo: "cadeira", diretorDaCadeira: true }, true)).toBe(true);
    expect(podeLer({ ...base, modo: "cadeira", govAdmin: true }, true)).toBe(true);
    expect(podeLer({ ...base, modo: "rituais", diretorDaCadeira: true }, true)).toBe(false);
    expect(podeLer({ ...base, modo: "cadeira" }, true)).toBe(false);
  });

  it("check-in: vencidas primeiro, depois escalar, depois por prazo, sem prazo no fim", () => {
    const lista = acoesDaCadeira([
      acao({ origem_id: "sem", prazo: null, titulo: "Sem prazo" }),
      acao({ origem_id: "fut", prazo: "2026-12-10", titulo: "Futura" }),
      acao({ origem_id: "esc", prazo: "2026-12-20", titulo: "Escalar", precisa_escalar: true }),
      acao({ origem_id: "venc", prazo: "2026-11-20", titulo: "Vencida" }),
    ], HOJE);
    expect(lista.map((a) => a.origem_id)).toEqual(["venc", "esc", "fut", "sem"]);
  });

  it("por ritual: última ata validada, atas em rascunho só contadas, deliberações da última ata", () => {
    const reunioes = [
      reuniao({ id: "r0", inicio: "2026-11-10T17:00:00+00:00" }),
      reuniao({ id: "r1" }),
      reuniao({ id: "r2", inicio: "2026-11-30T17:00:00+00:00", ata_status: "rascunho" }),
      reuniao({ id: "x1", ritual_codigo: "CES", ritual_nome: "Comitê de Estratégia", inicio: "2026-11-20T17:00:00+00:00" }),
    ];
    expect(idsUltimasAtas(reunioes).sort()).toEqual(["r1", "x1"]);
    const delib = [
      { reuniao_id: "r1", origem_id: "d1", titulo: "Rever a meta", racional: null, responsavel_nome: "Pedro Exemplo", responsavel_email: null },
      { reuniao_id: "r0", origem_id: "d0", titulo: "Antiga", racional: null, responsavel_nome: null, responsavel_email: null },
    ];
    const { rituais } = agruparPorRitual(reunioes, delib, [], [], HOJE);
    const cde = rituais.find((r) => r.codigo === "CDE")!;
    expect(cde.ultima_ata).toMatchObject({ id: "r1", validada_por: "Maria Exemplo", presentes: 7, participantes: 9 });
    expect(cde.aguardando_validacao).toBe(1);
    expect(cde.deliberacoes.map((d) => d.titulo)).toEqual(["Rever a meta"]);
    expect(rituais.map((r) => r.codigo)).toEqual(["CDE", "CES"]);
  });

  it("ação sem e-mail ou com e-mail fora da diretoria vai para sem dono, e conta vencidas e escalar", () => {
    const { rituais, sem_dono } = agruparPorRitual([reuniao({})], [], [
      acao({ origem_id: "dono" }),
      acao({ origem_id: "fora", responsavel_email: "fora@exemplo.com", prazo: "2026-11-01" }),
      acao({ origem_id: "sem", responsavel_email: null, precisa_escalar: true }),
    ], ["pedro.exemplo@exemplo.com"], HOJE);
    expect(sem_dono.map((a) => a.origem_id)).toEqual(["fora", "sem"]);
    expect(rituais[0]).toMatchObject({ vencidas: 1, escalar: 1 });
    expect(rituais[0].acoes).toHaveLength(3);
  });

  it("reunião sem ritual vai para o grupo 'Sem ritual informado', no fim", () => {
    const { rituais } = agruparPorRitual([reuniao({}), reuniao({ id: "s1", ritual_codigo: null, ritual_nome: null, inicio: "2026-11-30T17:00:00+00:00" })], [], [], [], HOJE);
    expect(rituais.map((r) => r.codigo)).toEqual(["CDE", SEM_RITUAL]);
    expect(rituais[1].nome).toBe("Sem ritual informado");
  });
});
