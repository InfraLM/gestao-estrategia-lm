// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeEach, afterEach, describe, it, expect } from "vitest";

// Pedidos de decisão (desenho de 09/12/2026): quem vê, quem cria, quem responde e como a resposta é versionada.
const gov = "00000000-0000-4000-8000-000000000001";
const naira = "00000000-0000-4000-8000-000000000002";
const outro = "00000000-0000-4000-8000-000000000003";

let db: PGlite;
beforeEach(async () => {
  db = new PGlite();
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.uid',true),'')::uuid $$;
    CREATE TYPE public.app_role AS ENUM ('admin','pmo','viewer','super_admin');
    CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _user_id='${gov}'::uuid AND _role='super_admin' $$;
    CREATE FUNCTION public.mt_is_governanca(u uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT u='${gov}'::uuid $$;
    CREATE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
    CREATE TABLE public.decisoes_estrategicas(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), codigo text);
    GRANT USAGE ON SCHEMA public,auth TO authenticated;`);
  await db.exec(readFileSync("drizzle/migrations/0133_pedidos_decisao.sql", "utf8"));
});
afterEach(async () => { await db.close(); });

async function como<T>(uid: string, f: () => Promise<T>): Promise<T> {
  await db.exec(`SET ROLE authenticated; SET request.uid='${uid}';`);
  try { return await f(); } finally { await db.exec("RESET ROLE; RESET request.uid;"); }
}
async function criarPedido(): Promise<string> {
  const r = await db.query<{ id: string }>(
    `INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta,opcoes,aceita_texto,criado_por)
     VALUES('/estrategia?aba=painel-resultados','Estratégia → Painel de resultados','decisao','${naira}','Quem vê o painel?',
     '[{"id":"gov","rotulo":"Só a Governança"},{"id":"todos","rotulo":"Todos"}]',false,'${gov}') RETURNING id`);
  return r.rows[0].id;
}
const ids = (rows: { id: string }[]) => rows.map((r) => r.id).sort();
const responder = (id: string, opcao: string | null, texto: string | null) =>
  db.query<{ versao: number; status: string; canal_resposta: string; respostas_anteriores: unknown[] }>(
    "SELECT versao,status,canal_resposta,respostas_anteriores FROM public.responder_pedido_decisao($1,$2,$3)", [id, opcao, texto]);
const registrarWhats = (id: string, opcao: string | null, texto: string | null) =>
  db.query<{ canal_resposta: string; versao: number }>(
    "SELECT canal_resposta,versao FROM public.registrar_resposta_whatsapp_pedido($1,$2,$3)", [id, opcao, texto]);

describe("Pedidos de decisão: banco", () => {
  it("a Naira vê só os pedidos dela, outro usuário não vê nada e a Governança vê todos", async () => {
    const dela = await criarPedido();
    const deOutro = (await db.query<{ id: string }>(
      `INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta,criado_por) VALUES('/okrs','OKRs','decisao','${outro}','Outra?','${gov}') RETURNING id`)).rows[0].id;
    const ver = () => db.query<{ id: string }>("SELECT id FROM public.pedidos_decisao");
    expect(ids((await como(naira, ver)).rows)).toEqual([dela]);
    expect(ids((await como(outro, ver)).rows)).toEqual([deOutro]);
    expect(ids((await como(gov, ver)).rows)).toEqual([dela, deOutro].sort());
    expect((await como("00000000-0000-4000-8000-000000000009", ver)).rows).toEqual([]);
  });

  it("só a Governança cria; a Naira não insere nem altera direto", async () => {
    const inserir = () => db.query(
      `INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta,criado_por) VALUES('/okrs','OKRs','decisao','${naira}','X?','${naira}')`);
    await expect(como(naira, inserir)).rejects.toThrow(/row-level security/);
    await expect(como(gov, inserir)).resolves.toBeTruthy();
    const id = await criarPedido();
    const r = await como(naira, () => db.query(`UPDATE public.pedidos_decisao SET status='aplicado' WHERE id='${id}' RETURNING id`));
    expect(r.rows).toEqual([]);
  });

  it("tipo e status inválidos e opções que não são lista são recusados", async () => {
    await expect(db.query(`INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta) VALUES('/a','A','outro','${naira}','X?')`)).rejects.toThrow(/check/);
    await expect(db.query(`INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta,status) VALUES('/a','A','decisao','${naira}','X?','x')`)).rejects.toThrow(/check/);
    await expect(db.query(`INSERT INTO public.pedidos_decisao(tela,tela_nome,tipo,para_usuario_id,pergunta,opcoes) VALUES('/a','A','decisao','${naira}','X?','{}')`)).rejects.toThrow(/check/);
  });

  it("a Naira responde, corrige (versão 2, anterior no histórico) e não responde depois de aplicado", async () => {
    const id = await criarPedido();
    const v1 = (await como(naira, () => responder(id, "gov", null))).rows[0];
    expect(v1).toMatchObject({ versao: 1, status: "respondido", canal_resposta: "app" });
    expect(v1.respostas_anteriores).toEqual([]);
    const v2 = (await como(naira, () => responder(id, "todos", null))).rows[0];
    expect(v2.versao).toBe(2);
    expect(v2.respostas_anteriores).toHaveLength(1);
    expect(v2.respostas_anteriores[0]).toMatchObject({ versao: 1, opcao: "gov", canal: "app" });
    const linha = (await db.query<{ respondido_por: string; lia_avisada_em: string | null; resposta_opcao_id: string }>(
      `SELECT respondido_por,lia_avisada_em,resposta_opcao_id FROM public.pedidos_decisao WHERE id='${id}'`)).rows[0];
    expect(linha).toMatchObject({ respondido_por: naira, lia_avisada_em: null, resposta_opcao_id: "todos" });
    await db.exec(`UPDATE public.pedidos_decisao SET status='aplicado' WHERE id='${id}'`);
    await expect(como(naira, () => responder(id, "gov", null))).rejects.toThrow(/não aceita resposta/);
  });

  it("responder zera o aviso anterior da Lia", async () => {
    const id = await criarPedido();
    await como(naira, () => responder(id, "gov", null));
    await db.exec(`UPDATE public.pedidos_decisao SET lia_avisada_em=now(), lia_erro='x' WHERE id='${id}'`);
    await como(naira, () => responder(id, "todos", null));
    expect((await db.query(`SELECT lia_avisada_em,lia_erro FROM public.pedidos_decisao WHERE id='${id}'`)).rows[0]).toEqual({ lia_avisada_em: null, lia_erro: null });
  });

  it("opção inexistente, texto sem campo aberto e resposta vazia falham", async () => {
    const id = await criarPedido();
    await expect(como(naira, () => responder(id, "nao-existe", null))).rejects.toThrow(/Opção inválida/);
    await expect(como(naira, () => responder(id, null, "comentário"))).rejects.toThrow(/não aceita texto/);
    await expect(como(naira, () => responder(id, null, "   "))).rejects.toThrow(/Escolha uma opção/);
    await expect(como(naira, () => responder(id, null, null))).rejects.toThrow(/Escolha uma opção/);
  });

  it("com campo aberto aceita só texto, cortado em 2000 caracteres", async () => {
    const id = await criarPedido();
    await db.exec(`UPDATE public.pedidos_decisao SET aceita_texto=true WHERE id='${id}'`);
    await como(naira, () => responder(id, null, "a".repeat(2500)));
    const t = (await db.query<{ n: number }>(`SELECT length(resposta_texto) n FROM public.pedidos_decisao WHERE id='${id}'`)).rows[0].n;
    expect(t).toBe(2000);
  });

  it("outro usuário e pedido cancelado não aceitam resposta", async () => {
    const id = await criarPedido();
    await expect(como(outro, () => responder(id, "gov", null))).rejects.toThrow(/não é para você/);
    await db.exec(`UPDATE public.pedidos_decisao SET status='cancelado' WHERE id='${id}'`);
    await expect(como(naira, () => responder(id, "gov", null))).rejects.toThrow(/não aceita resposta/);
  });

  it("resposta pelo WhatsApp: a Naira não registra, a Governança registra com canal whatsapp", async () => {
    const id = await criarPedido();
    await expect(como(naira, () => registrarWhats(id, "gov", null))).rejects.toThrow(/Governança/);
    const r = (await como(gov, () => registrarWhats(id, "gov", null))).rows[0];
    expect(r).toEqual({ canal_resposta: "whatsapp", versao: 1 });
  });

  it("anon não chama as funções", async () => {
    const id = await criarPedido();
    await db.exec("SET ROLE anon;");
    try { await expect(responder(id, "gov", null)).rejects.toThrow(/permission denied/); }
    finally { await db.exec("RESET ROLE;"); }
  });
});
