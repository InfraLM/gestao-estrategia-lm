// @vitest-environment node
// As consultas da função reunioes-ler rodadas sobre o mesmo schema do Postgres da LM (docs/integracoes/reunioes-banco-lm.sql),
// num banco em memória. Os dados entram pela própria governanca.reun_receber, como o app de Reuniões manda.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { agruparPorRitual, idsUltimasAtas, SQL, type LinhaAcao, type LinhaDeliberacao, type LinhaReuniao } from "../../supabase/functions/reunioes-ler/regras";

const db = new PGlite();
const DIRETOR = "pedro.exemplo@exemplo.com";
const acao = (id: string, o: Record<string, unknown> = {}) => ({ origem_id: id, titulo: `Ação ${id}`, responsavel_nome: "Pedro Exemplo", responsavel_email: DIRETOR, prazo: "2026-12-05", status: "aberta", ...o });
const reuniao = (id: string, o: Record<string, unknown> = {}) => ({
  id, titulo: `Reunião ${id}`, inicio: "2026-11-24T17:00:00Z", atualizado_em: "2026-11-24T19:00:00Z", ritual_codigo: "CDE", ritual_nome: "Comitê de Desempenho Executivo",
  ata_status: "validada", ata_validada_por_nome: "Maria Exemplo", ata_validada_em: "2026-11-24T19:10:00Z", gravacao_resumo: "Resumo secreto", gravacao_transcricao: "Transcrição secreta",
  participantes: [{ chave: "a", nome: "A", presente: true }, { chave: "b", nome: "B", presente: false }],
  deliberacoes: [{ origem_id: "d1", titulo: `Deliberação de ${id}` }], acoes: [], ...o,
});
const receber = (v: unknown) => db.query("SELECT governanca.reun_receber($1::jsonb)", [JSON.stringify(v)]);

beforeAll(async () => {
  await db.exec("CREATE SCHEMA governanca;");
  await db.exec(readFileSync("docs/integracoes/reunioes-banco-lm.sql", "utf8"));
  await receber(reuniao("valida", {
    acoes: [
      acao("aberta"), acao("andamento", { status: "em_andamento" }), acao("semstatus", { status: null }),
      acao("concluida", { status: "concluida" }), acao("cancelada", { status: "cancelada" }),
      acao("maiuscula", { responsavel_email: "  Pedro.Exemplo@Exemplo.com " }),
      acao("fora", { responsavel_email: "fora@exemplo.com" }), acao("semdono", { responsavel_email: null, prazo: null }),
      acao("sumiu"),
    ],
  }));
  // Novo envio sem a ação "sumiu": ela fica removido = true.
  await receber(reuniao("valida", { atualizado_em: "2026-11-24T20:00:00Z", acoes: [
    acao("aberta"), acao("andamento", { status: "em_andamento" }), acao("semstatus", { status: null }),
    acao("concluida", { status: "concluida" }), acao("cancelada", { status: "cancelada" }),
    acao("maiuscula", { responsavel_email: "  Pedro.Exemplo@Exemplo.com " }),
    acao("fora", { responsavel_email: "fora@exemplo.com" }), acao("semdono", { responsavel_email: null, prazo: null }),
  ] }));
  await receber(reuniao("rascunho", { ata_status: "rascunho", inicio: "2026-11-30T17:00:00Z", acoes: [acao("doRascunho")] }));
  await receber(reuniao("excluida", { acoes: [acao("daExcluida")] }));
  await receber({ id: "excluida", atualizado_em: "2026-11-25T00:00:00Z", excluida: true });
});
afterAll(() => db.close());

describe("reunioes-ler: consultas no schema da LM", () => {
  it("modo cadeira: só ações abertas de atas validadas do e-mail do diretor (sem diferença de maiúsculas)", async () => {
    const r = await db.query<LinhaAcao>(SQL.acoesDoEmail, [DIRETOR]);
    expect(r.rows.map((x) => x.origem_id).sort()).toEqual(["aberta", "andamento", "maiuscula", "semstatus"]);
    expect(r.rows.find((x) => x.origem_id === "aberta")).toMatchObject({ prazo: "2026-12-05", ritual_codigo: "CDE", reuniao_titulo: "Reunião valida" });
    expect(Date.parse(r.rows[0].reuniao_data!)).toBe(Date.parse("2026-11-24T17:00:00Z"));
  });

  it("ata em rascunho, reunião excluída, ação removida, concluída ou cancelada não aparecem", async () => {
    const ids = (await db.query<LinhaAcao>(SQL.acoesAbertas)).rows.map((x) => x.origem_id);
    for (const fora of ["doRascunho", "daExcluida", "sumiu", "concluida", "cancelada"]) expect(ids).not.toContain(fora);
    expect(ids.sort()).toEqual(["aberta", "andamento", "fora", "maiuscula", "semdono", "semstatus"]);
  });

  it("modo rituais: rascunho só contado, presença contada, sem transcrição nem resumo", async () => {
    const reunioes = (await db.query<LinhaReuniao>(SQL.reunioes)).rows;
    expect(reunioes.map((r) => r.id).sort()).toEqual(["rascunho", "valida"]);
    expect(JSON.stringify(reunioes)).not.toMatch(/secret/);
    const delib = (await db.query<LinhaDeliberacao>(SQL.deliberacoes, [JSON.stringify(idsUltimasAtas(reunioes))])).rows;
    expect(delib.map((d) => d.titulo)).toEqual(["Deliberação de valida"]);
    const acoes = (await db.query<LinhaAcao>(SQL.acoesAbertas)).rows;
    const { rituais, sem_dono } = agruparPorRitual(reunioes, delib, acoes, [DIRETOR], "2026-12-01");
    expect(rituais).toHaveLength(1);
    expect(rituais[0]).toMatchObject({ codigo: "CDE", aguardando_validacao: 1, ultima_ata: { id: "valida", presentes: 1, participantes: 2, validada_por: "Maria Exemplo" } });
    expect(sem_dono.map((a) => a.origem_id).sort()).toEqual(["fora", "semdono"]);
  });
});
