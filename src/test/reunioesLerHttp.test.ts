// @vitest-environment node
// Respostas HTTP do código original da função reunioes-ler, com o Supabase e o Postgres simulados (nada sai da máquina).
import { readFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { describe, expect, it } from "vitest";
import * as R from "../../supabase/functions/reunioes-ler/regras";

type Cenario = { logado?: boolean; superAdmin?: boolean; govOuCeo?: boolean; pgUrl?: string; diretorEmail?: string | null; falhaBanco?: boolean; consultas?: string[] };
const CADEIRA = "00000000-0000-0000-0000-000000000010";

function cliente(c: Cenario) {
  const tabela = (nome: string) => {
    const dados: Record<string, unknown> = {
      user_roles: c.superAdmin ? [{ role: "super_admin" }] : [],
      mt_cadeiras: [{ diretor_user_id: "dir" }],
      profiles: c.diretorEmail === null ? [] : [{ email: c.diretorEmail ?? "Pedro.Exemplo@exemplo.com" }],
    };
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "not", "in"]) q[m] = () => q;
    q.maybeSingle = () => Promise.resolve({ data: { diretor_user_id: "dir" }, error: null });
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: dados[nome], error: null }).then(ok);
    return q;
  };
  return {
    auth: { getUser: async () => c.logado === false ? { data: { user: null }, error: new Error("sem login") } : { data: { user: { id: "u1" } }, error: null } },
    rpc: async (nome: string) => ({ data: nome === "proj_gov_ou_ceo" ? !!c.govOuCeo : false, error: null }),
    from: tabela,
  };
}

function postgresFalso(c: Cenario) {
  return () => {
    const tx = { unsafe: async (q: string, p?: unknown[]) => {
      if (c.falhaBanco) throw new Error("conexão recusada");
      c.consultas?.push(q.trim().slice(0, 30) + (p ? ` ${JSON.stringify(p)}` : ""));
      return [];
    } };
    return { begin: async (modo: string, fn: (t: typeof tx) => unknown) => { expect(modo).toBe("read only"); return fn(tx); }, end: async () => {} };
  };
}

function handler(c: Cenario) {
  let tratar: ((r: Request) => Promise<Response>) | undefined;
  const env: Record<string, string | undefined> = { SUPABASE_URL: "https://teste.invalid", SUPABASE_ANON_KEY: "anon-ficticia", SUPABASE_SERVICE_ROLE_KEY: "service-ficticia", REUNIOES_PG_URL: c.pgUrl };
  const fonte = transformSync(readFileSync("supabase/functions/reunioes-ler/index.ts", "utf8").replace(/^import .*;\r?\n/gm, ""), { loader: "ts" }).code;
  new Function("Deno", "postgres", "createClient", "corsHeaders", "R", fonte)(
    { env: { get: (n: string) => env[n] }, serve: (fn: (r: Request) => Promise<Response>) => { tratar = fn; } },
    postgresFalso(c), () => cliente(c), { "Access-Control-Allow-Origin": "*" }, R,
  );
  return tratar!;
}
const pedir = (c: Cenario, body: unknown, method = "POST") => handler(c)(new Request("https://teste.invalid", { method, body: method === "POST" ? JSON.stringify(body) : undefined }));

describe("reunioes-ler: respostas HTTP", () => {
  it("OPTIONS responde com CORS e métodos diferentes de POST respondem 405", async () => {
    expect((await pedir({}, null, "OPTIONS")).headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect((await pedir({}, null, "GET")).status).toBe(405);
  });
  it("sem login responde 401", async () => {
    expect((await pedir({ logado: false }, { modo: "rituais" })).status).toBe(401);
  });
  it("pedido inválido responde 400", async () => {
    expect((await pedir({ superAdmin: true, govOuCeo: true }, { modo: "cadeira", cadeira: "abc" })).status).toBe(400);
  });
  it.each([
    ["só super_admin", { superAdmin: true }],
    ["só Governança/CEO", { govOuCeo: true }],
    ["diretor comum", {}],
  ])("%s não lê enquanto a chave da Naira está desligada (403)", async (_n, c) => {
    expect(R.LIBERADO_DIRETORES).toBe(false);
    expect((await pedir({ ...c, pgUrl: "postgres://x" }, { modo: "cadeira", cadeira: CADEIRA })).status).toBe(403);
  });
  it("super_admin da Governança lê o modo cadeira pelo e-mail do diretor, em minúsculas, numa transação só leitura", async () => {
    const consultas: string[] = [];
    const r = await pedir({ superAdmin: true, govOuCeo: true, pgUrl: "postgres://x", consultas }, { modo: "cadeira", cadeira: CADEIRA });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ acoes: [] });
    expect(consultas).toHaveLength(1);
    expect(consultas[0]).toContain('["pedro.exemplo@exemplo.com"]');
  });
  it("cadeira sem diretor com e-mail devolve lista vazia sem consultar o banco da LM", async () => {
    const consultas: string[] = [];
    const r = await pedir({ superAdmin: true, govOuCeo: true, pgUrl: "postgres://x", diretorEmail: null, consultas }, { modo: "cadeira", cadeira: CADEIRA });
    expect((await r.json()).acoes).toEqual([]);
    expect(consultas).toHaveLength(0);
  });
  it("modo rituais devolve a estrutura vazia quando o Vini ainda não mandou nada", async () => {
    const r = await pedir({ superAdmin: true, govOuCeo: true, pgUrl: "postgres://x" }, { modo: "rituais" });
    expect(await r.json()).toEqual({ rituais: [], sem_dono: [] });
  });
  it("sem o banco configurado responde 503; banco fora do ar responde 503 com mensagem amigável", async () => {
    expect((await pedir({ superAdmin: true, govOuCeo: true }, { modo: "rituais" })).status).toBe(503);
    const r = await pedir({ superAdmin: true, govOuCeo: true, pgUrl: "postgres://x", falhaBanco: true }, { modo: "rituais" });
    expect(r.status).toBe(503);
    expect((await r.json()).erro).toMatch(/Não foi possível carregar as atas/);
  });
});
