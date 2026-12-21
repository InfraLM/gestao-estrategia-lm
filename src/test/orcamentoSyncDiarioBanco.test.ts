// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Sincronização diária do orçamento (migration 0137): a chamada agendada grava com a service role, sem usuário;
// pessoas seguem precisando ser Governança/CEO; a agenda é uma só, com nome fixo. Dados fictícios.
const db = new PGlite();
const GOV = "00000000-0000-0000-0000-000000000001", COMUM = "00000000-0000-0000-0000-000000000002";
const URL_OK = "https://abc123.supabase.co/functions/v1/orcamento-sync";
const sql = (f: string) => readFileSync(`drizzle/migrations/${f}`, "utf8").split("--> statement-breakpoint").join("");
const como = (role: string, uid = "") => db.exec(`RESET ROLE; SET app.uid = '${uid}'; SET app.role = '${role}'; SET ROLE ${role};`);
const linha = (mes: number, realizado: number) => ({ visao: "caixa", ano: 2026, mes, centro_custo_id: 7, item_tipo: "categoria", item_chave: "3.1",
  centro_custo_nome: "Centro fictício", bu_id: 1, item_nome: "Receita", categoria_tipo: "receita", formato: null, orcado: 10, realizado, projetado: 9, forecast_nome: "F" });
const importar = (l: unknown[]) => db.query<{ n: number }>("SELECT public.orc_fpa_importar($1::jsonb) AS n", [JSON.stringify(l)]);
const logs = async () => { await db.exec("RESET ROLE");
  return (await db.query<{ modo: string; ok: boolean; registros: number; mensagem: string | null; usuario_id: string | null }>(
    "SELECT modo,ok,registros,mensagem,usuario_id FROM public.orc_sync_log ORDER BY seq")).rows; };

beforeAll(async () => {
  await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth; CREATE SCHEMA cron;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('app.uid', true),'')::uuid $$;
    CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('app.role', true) $$;
    CREATE FUNCTION public.proj_gov_ou_ceo(_uid uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT coalesce(_uid = '${GOV}'::uuid, false) $$;
    CREATE FUNCTION public.orc_pode_ler() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT auth.uid() IS NOT NULL $$;
    GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role;
    CREATE TABLE public.orc_integracao_config(id boolean PRIMARY KEY DEFAULT true, ativo boolean NOT NULL DEFAULT false);
    INSERT INTO public.orc_integracao_config VALUES (true, true);
    CREATE TABLE public.orc_sync_log(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), seq serial, modo text NOT NULL, iniciado_em timestamptz NOT NULL DEFAULT now(),
      concluido_em timestamptz, ok boolean NOT NULL DEFAULT false, registros integer NOT NULL DEFAULT 0, mensagem text, usuario_id uuid, arquivo text);
    CREATE TABLE cron.job(jobid serial PRIMARY KEY, jobname text UNIQUE, schedule text, command text);
    CREATE FUNCTION cron.schedule(_n text,_s text,_c text) RETURNS bigint LANGUAGE sql AS $$
      INSERT INTO cron.job(jobname,schedule,command) VALUES(_n,_s,_c)
      ON CONFLICT (jobname) DO UPDATE SET schedule=EXCLUDED.schedule, command=EXCLUDED.command RETURNING jobid::bigint $$;`);
  await db.exec(sql("0131_orcamento_resumo_fpa.sql"));
  await db.exec(sql("0137_orcamento_sync_diario.sql"));
});
afterAll(() => db.close());

describe("orçamento: gravação pela chamada agendada", () => {
  it("service role grava linhas e registra ok, modo api, sem usuário", async () => {
    await como("service_role");
    expect((await importar([linha(1, 5), linha(2, 6)])).rows[0].n).toBe(2);
    expect(await logs()).toEqual([{ modo: "api", ok: true, registros: 2, mensagem: "Resumo FP&A (agendada)", usuario_id: null }]);
  });
  it("falha da agendada vai para o histórico com a mensagem", async () => {
    await como("service_role");
    await db.query("SELECT public.orc_registrar_falha('sync','HTTP 503',NULL)");
    expect((await logs()).at(-1)).toEqual({ modo: "sync", ok: false, registros: 0, mensagem: "HTTP 503", usuario_id: null });
  });
  it("Governança/CEO continua gravando pelo botão; os demais e anon são recusados", async () => {
    await como("authenticated", GOV);
    expect((await importar([linha(1, 8)])).rows[0].n).toBe(1);
    expect((await logs()).at(-1)).toMatchObject({ ok: true, mensagem: "Resumo FP&A", usuario_id: GOV });
    await como("authenticated", COMUM);
    await expect(importar([linha(3, 1)])).rejects.toThrow("Sem permissão");
    await expect(db.query("SELECT public.orc_registrar_falha('sync','x',NULL)")).rejects.toThrow("Sem permissão");
    await como("anon");
    await expect(importar([linha(3, 1)])).rejects.toThrow(/permission denied/);
    await db.exec("RESET ROLE");
    expect((await db.query("SELECT realizado::int AS r FROM public.orc_fpa_linhas ORDER BY mes")).rows).toEqual([{ r: 8 }, { r: 6 }]);
  });
  it("com a integração desligada a agendada não grava", async () => {
    await db.exec("RESET ROLE; UPDATE public.orc_integracao_config SET ativo=false;");
    await como("service_role");
    await expect(importar([linha(4, 1)])).rejects.toThrow("Integração desligada");
    await db.exec("RESET ROLE; UPDATE public.orc_integracao_config SET ativo=true;");
  });
});

describe("orçamento: agenda diária", () => {
  const agendar = (t: string, u: string) => db.query("SELECT public.orc_configurar_cron($1,$2)", [t, u]);
  it("só a service role agenda; token curto e destino estranho são recusados", async () => {
    await como("authenticated", GOV);
    await expect(agendar("t".repeat(64), URL_OK)).rejects.toThrow(/permission denied/);
    await como("anon");
    await expect(agendar("t".repeat(64), URL_OK)).rejects.toThrow(/permission denied/);
    await como("service_role");
    await expect(agendar("curto", URL_OK)).rejects.toThrow("Secret ausente");
    await expect(agendar("t".repeat(64), "https://abc123.supabase.co/functions/v1/outra")).rejects.toThrow("Destino inválido");
    await expect(agendar("t".repeat(64), "https://exemplo.com/functions/v1/orcamento-sync")).rejects.toThrow("Destino inválido");
  });
  it("agendar duas vezes deixa exatamente uma agenda às 09:00 UTC, com o cabeçalho x-cron-token", async () => {
    await como("service_role");
    await agendar("a".repeat(64), URL_OK);
    await agendar("b".repeat(64), URL_OK);
    await db.exec("RESET ROLE");
    const jobs = (await db.query<{ jobname: string; schedule: string; command: string }>("SELECT jobname,schedule,command FROM cron.job")).rows;
    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({ jobname: "orcamento-sync-diario", schedule: "0 9 * * *" });
    expect(jobs[0].command).toContain(URL_OK);
    expect(jobs[0].command).toContain(`"x-cron-token": "${"b".repeat(64)}"`);
    expect(jobs[0].command).not.toContain("a".repeat(64));
  });
});
