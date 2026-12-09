// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const uid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const como = async (n: number, role = "authenticated") => {
  await db.exec(`RESET ROLE; SET app.uid = '${uid(n)}'; SET ROLE ${role};`);
};
const responder = (id = uid(10), opcao: string | null = "sim", texto: string | null = null) =>
  db.query("SELECT * FROM public.responder_pedido_decisao($1::uuid,$2::text,$3::text)", [id, opcao, texto]);

beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('app.uid',true),'')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO authenticated,service_role;
    CREATE TYPE public.app_role AS ENUM ('super_admin');
    CREATE FUNCTION public.has_role(_uid uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _uid IN ('${uid(1)}','${uid(4)}') $$;
    CREATE FUNCTION public.mt_is_governanca(_uid uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _uid IN ('${uid(1)}','${uid(5)}') $$;
    CREATE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
    CREATE TABLE public.decisoes_estrategicas(id uuid PRIMARY KEY);
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated,anon;`);
  await db.exec(readFileSync("drizzle/migrations/0133_pedidos_decisao.sql", "utf8"));
  await como(1);
  await db.query(`INSERT INTO public.pedidos_decisao(id,tela,tela_nome,para_usuario_id,pergunta,opcoes,aceita_texto)
    VALUES ($1,'/metas','Metas',$2,'Aprovar?', '[{"id":"sim"},{"id":"nao"}]',true),
           ($3,'/okrs','OKRs',$4,'Aprovar?', '[{"id":"sim"}]',false)`, [uid(10),uid(2),uid(11),uid(3)]);
});
afterAll(() => db.close());

describe("pedidos de decisão: acesso e respostas", () => {
  it("tem RLS e exatamente três policies, sem DELETE", async () => {
    await db.exec("RESET ROLE");
    expect((await db.query("SELECT relrowsecurity FROM pg_class WHERE oid='public.pedidos_decisao'::regclass")).rows).toEqual([{relrowsecurity:true}]);
    expect((await db.query("SELECT policyname,cmd FROM pg_policies WHERE tablename='pedidos_decisao' ORDER BY policyname")).rows).toEqual([
      {policyname:"pedidos_decisao_alterar",cmd:"UPDATE"},
      {policyname:"pedidos_decisao_criar",cmd:"INSERT"},
      {policyname:"pedidos_decisao_ver",cmd:"SELECT"},
    ]);
  });
  it("Governança exige super_admin e mt_is_governanca juntos", async () => {
    await como(1);
    expect((await db.query("SELECT public.pd_eh_gov($1) AS gov,public.pd_eh_gov($2) AS so_admin,public.pd_eh_gov($3) AS so_gov",[uid(1),uid(4),uid(5)])).rows).toEqual([{gov:true,so_admin:false,so_gov:false}]);
    expect((await db.query("SELECT id FROM public.pedidos_decisao")).rows).toHaveLength(2);
  });
  it("usuário comum vê somente seu pedido", async () => {
    await como(2);
    expect((await db.query("SELECT id FROM public.pedidos_decisao")).rows).toEqual([{id:uid(10)}]);
    await como(6);
    expect((await db.query("SELECT id FROM public.pedidos_decisao")).rows).toHaveLength(0);
  });
  it("anon não lê pedidos mesmo com privilégios padrão de tabela", async () => {
    await como(0,"anon");
    expect((await db.query("SELECT id FROM public.pedidos_decisao")).rows).toHaveLength(0);
    await expect(responder()).rejects.toThrow(/permission denied/);
  });
  it("usuário comum não insere, altera ou apaga diretamente", async () => {
    await como(2);
    await expect(db.query("INSERT INTO public.pedidos_decisao(tela,tela_nome,para_usuario_id,pergunta) VALUES ('/','Teste',$1,'Teste')",[uid(2)])).rejects.toThrow(/row-level security/);
    expect((await db.query("UPDATE public.pedidos_decisao SET pergunta='Alterada' RETURNING id")).rows).toHaveLength(0);
    expect((await db.query("DELETE FROM public.pedidos_decisao RETURNING id")).rows).toHaveLength(0);
  });
  it("função interna não pode ser chamada por authenticated nem anon", async () => {
    for (const role of ["authenticated","anon"]) {
      await como(1,role);
      await expect(db.query("SELECT public.pd_gravar_resposta($1,'sim',NULL,'app')",[uid(10)])).rejects.toThrow(/permission denied/);
    }
  });
  it("não responde pedido de outra pessoa nem registra WhatsApp sem Governança", async () => {
    await como(2);
    await expect(responder(uid(11))).rejects.toThrow(/Este pedido não é para você/);
    await expect(db.query("SELECT public.registrar_resposta_whatsapp_pedido($1,'sim',NULL)",[uid(10)])).rejects.toThrow(/Somente a Governança/);
  });
  it("recusa opção inválida, resposta vazia e texto não permitido", async () => {
    await como(2);
    await expect(responder(uid(10),"invalida")).rejects.toThrow(/Opção inválida/);
    await expect(responder(uid(10),null,"  ")).rejects.toThrow(/Escolha uma opção/);
    await como(3);
    await expect(responder(uid(11),null,"Texto")).rejects.toThrow(/não aceita texto/);
  });
  it("resposta pelo app registra autor, canal e versão sem aplicar", async () => {
    await como(2);
    await responder();
    expect((await db.query("SELECT status,versao,respondido_por,canal_resposta,aplicado_em,respostas_anteriores FROM public.pedidos_decisao")).rows).toEqual([
      {status:"respondido",versao:1,respondido_por:uid(2),canal_resposta:"app",aplicado_em:null,respostas_anteriores:[]},
    ]);
  });
  it("correção preserva resposta anterior e limita texto a 2000 caracteres", async () => {
    await como(2);
    await responder(uid(10),null,"x".repeat(2100));
    const r = (await db.query<{versao:number;resposta_texto:string;respostas_anteriores:unknown[]}>("SELECT versao,resposta_texto,respostas_anteriores FROM public.pedidos_decisao")).rows[0];
    expect(r?.versao).toBe(2);
    expect(r?.resposta_texto).toHaveLength(2000);
    expect(r?.respostas_anteriores).toEqual([expect.objectContaining({versao:1,opcao:"sim",canal:"app",por:uid(2)})]);
  });
  it("Governança registra WhatsApp e preserva histórico", async () => {
    await como(1);
    await db.query("SELECT public.registrar_resposta_whatsapp_pedido($1,'nao',NULL)",[uid(10)]);
    expect((await db.query("SELECT versao,canal_resposta,respondido_por,jsonb_array_length(respostas_anteriores) AS anteriores FROM public.pedidos_decisao WHERE id=$1",[uid(10)])).rows).toEqual([{versao:3,canal_resposta:"whatsapp",respondido_por:uid(1),anteriores:2}]);
  });
  it.each(["aplicado","cancelado"])("pedido %s não aceita novas respostas", async status => {
    await como(1);
    await db.query("UPDATE public.pedidos_decisao SET status=$1 WHERE id=$2",[status,uid(10)]);
    await como(2);
    await expect(responder()).rejects.toThrow(/Este pedido não aceita resposta/);
  });
});