import { describe, it, expect } from "vitest";
import { apurar, formaDe, tipoDaForma, mesesDoSemestreAte } from "@/lib/analiseMetas";
import { celulaMes, serieDe } from "@/features/metas/lib/matrizApontamentos";
import { kpisForaDaMeta } from "@/features/metas/lib/farolDaCadeira";

// Forma de apuração (pedido da Naira, áudio de 03/12/2026): somatório, média mensal, situação de dezembro e entrega.
const metas = { "2026-07": 100, "2026-08": 100, "2026-09": 100 };
const depois = new Date("2026-10-05");

describe("forma de apuração: regra pura", () => {
  it("meses do semestre civil até a competência", () => {
    expect(mesesDoSemestreAte("2026-09")).toEqual(["2026-07", "2026-08", "2026-09"]);
    expect(mesesDoSemestreAte("2027-02")).toEqual(["2027-01", "2027-02"]);
  });

  it("somatório soma valores e metas dos meses com número", () => {
    expect(apurar("soma", "2026-09", 90, { valores: { "2026-07": 130, "2026-08": 100 }, metas })).toEqual({ valor: 320, meta: 300, meses: 3 });
  });

  it("média mensal compara a média dos valores com a média das metas", () => {
    expect(apurar("media", "2026-09", 90, { valores: { "2026-07": 130, "2026-08": 100 }, metas })).toEqual({ valor: 320 / 3, meta: 100, meses: 3 });
  });

  it("mês sem número fica fora das duas contas", () => {
    expect(apurar("soma", "2026-09", 90, { valores: { "2026-07": 130 }, metas })).toEqual({ valor: 220, meta: 200, meses: 2 });
  });

  it("sem meta mensal em algum mês, a meta fica em branco (farol em acompanhamento, como hoje)", () => {
    expect(apurar("soma", "2026-09", 90, { valores: { "2026-07": 130 }, metas: { "2026-09": 100 } }).meta).toBeNull();
  });

  it("sem número no mês não calcula nada", () => {
    expect(apurar("soma", "2026-09", null, { valores: { "2026-07": 130 }, metas })).toEqual({ valor: null, meta: null, meses: 0 });
  });

  it("as 4 formas da Naira usam os tipos que já existem, mais a coluna apuracao", () => {
    expect(tipoDaForma("dezembro")).toEqual({ tipo_apontamento: "valor_periodo", apuracao: null });
    expect(tipoDaForma("entrega")).toEqual({ tipo_apontamento: "entrega", apuracao: null });
    expect(tipoDaForma("soma")).toEqual({ tipo_apontamento: "valor_mensal", apuracao: "soma" });
    expect(tipoDaForma("mes")).toEqual({ tipo_apontamento: "valor_mensal", apuracao: null });
    expect(formaDe({ tipo_apontamento: "valor_mensal", apuracao: "media" })).toBe("media");
    expect(formaDe({ tipo_apontamento: "valor_periodo", apuracao: "soma" })).toBe("dezembro");
    expect(formaDe({})).toBe("mes");
  });
});

describe("forma de apuração no farol do mês (Matriz, Passo 1 e reunião mensal)", () => {
  const ind = (apuracao: "soma" | "media" | null, extra: Record<string, unknown> = {}) =>
    ({ id: "k", origem: "cesta", analise_configurada_em: "2026-10-01", sentido: "maior" as const, meta_semestre: 600, meta_texto: null, tipo_apontamento: "valor_mensal" as const, apuracao, ...extra });
  const lancs = [
    { indicador_id: "k", competencia: "2026-07", revisao: 0, valor: 130, sem_medicao: false },
    { indicador_id: "k", competencia: "2026-08", revisao: 0, valor: 100, sem_medicao: false },
    { indicador_id: "k", competencia: "2026-09", revisao: 0, valor: 90, sem_medicao: false },
  ];
  const metasRows = Object.entries(metas).map(([competencia, meta_mes]) => ({ indicador_id: "k", competencia, meta_mes }));
  const serie = serieDe("k", lancs, metasRows);

  it("valor do mês (padrão): setembro 90 contra 100 fica vermelho", () => {
    expect(celulaMes(ind(null), "2026-09", 100, 90, null, [], depois, null, serie).farol).toBe("vermelho");
  });

  it("somatório: setembro fica verde porque o semestre soma 320 contra 300", () => {
    const c = celulaMes(ind("soma"), "2026-09", 100, 90, null, [], depois, null, serie);
    expect(c).toMatchObject({ farol: "verde", valor: 320, meta: 300, apuracao: "soma" });
    expect(c.origem).toBe("soma de 3 meses do semestre");
  });

  it("média mensal: média 106,7 contra 100 fica verde", () => {
    expect(celulaMes(ind("media"), "2026-09", 100, 90, null, [], depois, null, serie)).toMatchObject({ farol: "verde", meta: 100, apuracao: "media" });
  });

  it("BSC e indicador sem configuração continuam como hoje", () => {
    expect(celulaMes(ind("soma", { origem: "bsc" }), "2026-09", 100, 90, null, [], depois, null, serie).farol).toBe("vermelho");
    expect(celulaMes(ind("soma", { analise_configurada_em: null }), "2026-09", 100, 90, null, [], depois, null, serie).farol).toBe("vermelho");
  });

  it("serieDe usa a revisão mais recente e ignora mês sem medição", () => {
    const s = serieDe("k", [
      { indicador_id: "k", competencia: "2026-07", revisao: 0, valor: 50 },
      { indicador_id: "k", competencia: "2026-07", revisao: 1, valor: 60 },
      { indicador_id: "k", competencia: "2026-08", revisao: 0, valor: 70, sem_medicao: true },
    ], []);
    expect(s.valores).toEqual({ "2026-07": 60 });
  });

  it("Passo 1 do formulário: com somatório o indicador sai da lista de fora da meta", () => {
    const entrada = (apuracao: "soma" | null) => ({
      indicadores: [{ ...ind(apuracao), codigo: "C-1", nome: "VGV", unidade: null, cadeira_id: "cad", status: "ativo", parent_id: null }],
      cadeiraId: "cad", meses: ["2026-07", "2026-08", "2026-09"], lancs, metas: metasRows, arvore: { m: {}, d: null }, checkouts: [], regras: null, hoje: depois,
    });
    expect(kpisForaDaMeta(entrada(null))).toMatchObject([{ indicador_id: "k", cor: "vermelho", competencia: "2026-09" }]);
    expect(kpisForaDaMeta(entrada("soma"))).toEqual([]);
  });
});
