// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Perfis fictícios: app.estr = acesso a Estratégia (none|ler|editar), app.pmo, app.gov
const db = new PGlite();
const como = (estr: string, pmo = false, gov = false) => db.exec(
  `RESET ROLE; SET app.estr='${estr}'; SET app.pmo='${pmo}'; SET app.gov='${gov}'; SET ROLE authenticated;`);

beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE SCHEMA auth;
    CREATE TYPE public.app_role AS ENUM ('super_admin','admin','pmo');
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT '00000000-0000-0000-0000-000000000001'::uuid $$;
    GRANT USAGE ON SCHEMA auth TO authenticated;
    CREATE FUNCTION public.modulo_conteudo(_c text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT 'estrategia' $$;
    CREATE FUNCTION public.acesso_modulo(_u uuid,_m text,_e boolean) RETURNS boolean LANGUAGE sql STABLE AS
      $$ SELECT CASE current_setting('app.estr') WHEN 'editar' THEN true WHEN 'ler' THEN NOT _e ELSE false END $$;
    CREATE FUNCTION public.editor_modulo(_u uuid,_m text) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT current_setting('app.estr')='editar' $$;
    CREATE FUNCTION public.has_role(_u uuid,_r public.app_role) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT _r='pmo' AND current_setting('app.pmo')::boolean $$;
    CREATE FUNCTION public.is_lider_restrito(_u uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
    CREATE FUNCTION public.mt_is_governanca(_u uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT current_setting('app.gov')::boolean $$;
    CREATE TABLE public.conteudo_editavel(chave text PRIMARY KEY, valor jsonb);
    GRANT SELECT,INSERT,UPDATE ON public.conteudo_editavel TO authenticated;
    ALTER TABLE public.conteudo_editavel ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "ler conteudo" ON public.conteudo_editavel FOR SELECT TO authenticated USING (true AND NOT public.is_lider_restrito(auth.uid()));
    CREATE POLICY "inserir conteudo" ON public.conteudo_editavel FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'pmo'));
    CREATE POLICY "editar conteudo" ON public.conteudo_editavel FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'pmo')) WITH CHECK (public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'pmo'));
    CREATE POLICY editor_conteudo ON public.conteudo_editavel FOR ALL TO authenticated USING (public.editor_modulo(auth.uid(),public.modulo_conteudo(chave))) WITH CHECK (public.editor_modulo(auth.uid(),public.modulo_conteudo(chave)));
    CREATE POLICY acesso_consulta ON public.conteudo_editavel AS RESTRICTIVE FOR SELECT TO authenticated USING (public.acesso_modulo(auth.uid(),public.modulo_conteudo(chave),false));
    CREATE POLICY acesso_inserir ON public.conteudo_editavel AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.acesso_modulo(auth.uid(),public.modulo_conteudo(chave),true));
    CREATE POLICY acesso_atualizar ON public.conteudo_editavel AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.acesso_modulo(auth.uid(),public.modulo_conteudo(chave),true)) WITH CHECK (public.acesso_modulo(auth.uid(),public.modulo_conteudo(chave),true));
    INSERT INTO public.conteudo_editavel VALUES ('ajuda.termo.dia-d','"x"'),('estr.missao','"m"');`);
  await db.exec(readFileSync("drizzle/migrations/0135_conteudo_ajuda_acesso.sql", "utf8").split("--> statement-breakpoint").join(""));
});
afterAll(() => db.close());

const inserir = (c: string) => db.query("INSERT INTO public.conteudo_editavel VALUES ($1,'\"n\"')", [c]);
const atualizar = async (c: string) => (await db.query("UPDATE public.conteudo_editavel SET valor='\"u\"' WHERE chave=$1 RETURNING chave", [c])).rows.length;

describe("textos de ajuda", () => {
  it("usuário sem Estratégia lê ajuda.% mas não estr.*", async () => {
    await como("none");
    const r = await db.query<{ chave: string }>("SELECT chave FROM public.conteudo_editavel");
    expect(r.rows.map(x => x.chave)).toEqual(["ajuda.termo.dia-d"]);
  });
  it("pmo sem Governança não grava ajuda.%", async () => {
    await como("none", true);
    await expect(inserir("ajuda.novo.pmo")).rejects.toThrow(/row-level security/);
    expect(await atualizar("ajuda.termo.dia-d")).toBe(0);
  });
  it("editor de Estratégia não grava ajuda.% mas segue editando estr.*", async () => {
    await como("editar");
    await expect(inserir("ajuda.novo.editor")).rejects.toThrow(/row-level security/);
    expect(await atualizar("ajuda.termo.dia-d")).toBe(0);
    expect(await atualizar("estr.missao")).toBe(1);
    await inserir("estr.visao");
  });
  it("Governança por perfil, sem papéis nem Estratégia, insere e atualiza ajuda.%", async () => {
    await como("none", false, true);
    await inserir("ajuda.pagina.pmo-dashboard");
    expect(await atualizar("ajuda.termo.dia-d")).toBe(1);
    await expect(inserir("estr.outro")).rejects.toThrow(/row-level security/);
  });
});
