import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { ENVIO_BACKLOG, ENVIO_BASE, ENVIO_SCORECARD, podeAnalisarEnvio, type EnvioIa } from "../../supabase/functions/_shared/donoDoEnvio";

const ID = "5f0c1c8e-1111-4222-8333-444455556666";

/** Cliente falso: devolve a linha que a pessoa enxerga pelas regras do banco e a resposta de can_review_modulo. */
function cliente({ linha = null as Record<string, unknown> | null, erroLinha = null as unknown, revisa = false as unknown, erroRevisa = null as unknown }) {
  const maybeSingle = vi.fn(async () => ({ data: linha, error: erroLinha }));
  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));
  const rpc = vi.fn(async () => ({ data: revisa, error: erroRevisa }));
  return { from, select, eq, rpc };
}

describe("Análise por IA: só quem enviou ou quem revisa o módulo pode pedir", () => {
  const casos: [string, EnvioIa, string][] = [["backlog", ENVIO_BACKLOG, "estrategia"], ["scorecard", ENVIO_SCORECARD, "pmo"], ["base", ENVIO_BASE, "metas"]];

  it.each(casos)("%s: quem enviou pode, sem consultar o papel", async (_nome, envio) => {
    const c = cliente({ linha: { [envio.dono]: "ana", modulo: "metas" } });
    expect(await podeAnalisarEnvio(c, "ana", ID, envio)).toBe(true);
    expect(c.from).toHaveBeenCalledWith(envio.tabela);
    expect(c.eq).toHaveBeenCalledWith("id", ID);
    expect(c.rpc).not.toHaveBeenCalled();
  });

  it.each(casos)("%s: outra pessoa só pode se revisar o módulo certo", async (_nome, envio, modulo) => {
    const linha = { [envio.dono]: "ana", modulo: "metas" };
    const comum = cliente({ linha });
    expect(await podeAnalisarEnvio(comum, "bia", ID, envio)).toBe(false);
    expect(comum.rpc).toHaveBeenCalledWith("can_review_modulo", { _user_id: "bia", _modulo: modulo });
    expect(await podeAnalisarEnvio(cliente({ linha, revisa: true }), "bia", ID, envio)).toBe(true);
  });

  it("nega quando a pessoa não enxerga o envio, mesmo que revise o módulo", async () => {
    const c = cliente({ linha: null, revisa: true });
    expect(await podeAnalisarEnvio(c, "bia", ID, ENVIO_BACKLOG)).toBe(false);
    expect(c.rpc).not.toHaveBeenCalled();
  });

  it("na dúvida, nega: erro do banco, resposta que não é true e envio sem dono", async () => {
    const linha = { submitted_by: "ana" };
    expect(await podeAnalisarEnvio(cliente({ linha, erroLinha: { message: "x" } }), "ana", ID, ENVIO_BACKLOG)).toBe(false);
    expect(await podeAnalisarEnvio(cliente({ linha, revisa: true, erroRevisa: { message: "x" } }), "bia", ID, ENVIO_BACKLOG)).toBe(false);
    expect(await podeAnalisarEnvio(cliente({ linha, revisa: "true" }), "bia", ID, ENVIO_BACKLOG)).toBe(false);
    expect(await podeAnalisarEnvio(cliente({ linha: { submitted_by: null } }), "bia", ID, ENVIO_BACKLOG)).toBe(false);
  });

  it("código que não é de um envio nem chega ao banco", async () => {
    for (const id of [undefined, null, 7, "", "abc", `${ID} or 1=1`, { id: ID }]) {
      const c = cliente({ linha: { submitted_by: "ana" } });
      expect(await podeAnalisarEnvio(c, "ana", id, ENVIO_BACKLOG)).toBe(false);
      expect(c.from).not.toHaveBeenCalled();
    }
  });

  it.each(["backlog-analisar", "bc-scorecard-analisar", "base-analisar"])("%s confere antes de contar o uso da IA e guarda o erro do envio", (funcao) => {
    const fonte = readFileSync(`supabase/functions/${funcao}/index.ts`, "utf8");
    const servidor = fonte.slice(fonte.indexOf("Deno.serve("));
    const conferencia = servidor.search(/await (exigirDonoDoEnvio|podeAnalisarEnvio)\(/);
    expect(conferencia).toBeGreaterThan(0);
    expect(conferencia).toBeLessThan(servidor.indexOf("registrarUsoIa(req"));
    // o corpo só pode ser lido uma vez: reler no catch falhava calado e o envio ficava "processando" para sempre
    expect(fonte).not.toContain("req.clone()");
  });
});
