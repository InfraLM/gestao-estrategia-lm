// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const uid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const como = async (n: number | null, role = "authenticated") => {
  await db.exec(`RESET ROLE; SET app.uid = '${n === null ? "" : uid(n)}'; SET ROLE ${role};`);
};

beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('app.uid',true),'')::uuid $$;
    GRANT USAGE ON SCHEMA auth TO authenticated;
    CREATE TABLE public.profiles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL UNIQUE);
    INSERT INTO public.profiles (user_id) VALUES ('${uid(1)}'), ('${uid(2)}');`);
  await db.exec(readFileSync("drizzle/migrations/0134_profiles_tema.sql", "utf8"));
});
afterAll(() => db.close());

describe("profiles.tema e definir_meu_tema", () => {
  it("nasce com padrão claro para todas as contas existentes", async () => {
    await db.exec("RESET ROLE");
    expect((await db.query("SELECT tema, count(*)::int AS total FROM public.profiles GROUP BY tema")).rows).toEqual([
      { tema: "claro", total: 2 },
    ]);
  });

  it("função é SECURITY DEFINER e executável só por authenticated", async () => {
    await db.exec("RESET ROLE");
    expect((await db.query(`SELECT prosecdef,
      has_function_privilege('anon', oid, 'EXECUTE') AS anon_exec,
      has_function_privilege('authenticated', oid, 'EXECUTE') AS auth_exec,
      has_function_privilege('public', oid, 'EXECUTE') AS public_exec
      FROM pg_proc WHERE proname = 'definir_meu_tema'`)).rows).toEqual([
      { prosecdef: true, anon_exec: false, auth_exec: true, public_exec: false },
    ]);
    await como(1, "anon");
    await expect(db.query("SELECT public.definir_meu_tema('escuro')")).rejects.toThrow(/permission denied/);
  });

  it("recusa tema inválido ou chamada sem usuário autenticado", async () => {
    await como(null);
    await expect(db.query("SELECT public.definir_meu_tema('escuro')")).rejects.toThrow("Entre no app para escolher o tema");
    await como(1);
    await expect(db.query("SELECT public.definir_meu_tema('azul')")).rejects.toThrow("Tema inválido");
    await expect(db.query("SELECT public.definir_meu_tema(NULL)")).rejects.toThrow("Tema inválido");
  });

  it("atualiza apenas o tema da própria conta e aceita claro e escuro", async () => {
    await como(1);
    expect((await db.query("SELECT public.definir_meu_tema('escuro') AS tema")).rows).toEqual([{ tema: "escuro" }]);
    await db.exec("RESET ROLE");
    expect((await db.query("SELECT user_id, tema FROM public.profiles ORDER BY user_id")).rows).toEqual([
      { user_id: uid(1), tema: "escuro" },
      { user_id: uid(2), tema: "claro" },
    ]);
    await como(1);
    expect((await db.query("SELECT public.definir_meu_tema('claro') AS tema")).rows).toEqual([{ tema: "claro" }]);
  });
});