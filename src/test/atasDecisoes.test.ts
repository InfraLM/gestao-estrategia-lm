import { describe, expect, it } from "vitest";
import {
  ehAta, hojeSaoPaulo, montarDecisoesDaAta, proximosCodigosAta, situacaoAta, textoConfirmada, textoDescartada,
} from "@/features/estrategia/lib/atasDecisoes";
import { filtrarDecisoes, type Decisao, type FiltrosDecisoes } from "@/features/estrategia/lib/contextoDecisoes";
import { MAXIMO_SUGESTOES, normalizarSugestoes, PedidoInvalido, validarPedido } from "../../supabase/functions/decisoes-extrair-ata/regras";

const sug = (titulo: string) => ({ titulo, decisao: "Decidido", racional: "", responsavel: "", foruns_citados: [], impacto_bsc: "Financeira", citacao: "trecho" });
const decisao = (codigo: string, observacoes: string | null = null): Decisao => ({
  id: codigo, codigo, titulo: "T", data_decisao: null, acesso_reservado: false, atualizado_por: null, comite_codigo: null,
  created_at: "", updated_at: "", decisao: null, decisor: null, fonte: null, foruns_citados: null, impacto_bsc: null, observacoes,
  opcoes_descartadas: null, papeis_rapid: null, pergunta: null, premissas: null, proxima_revisao: null, racional: null,
  responsavel: null, reuniao_origem: null, revisa_codigo: null, revisao: null, tipo_forum: null, tradeoff: null,
});
const filtros: FiltrosDecisoes = { busca: "", tipo: "todos", forum: "todos", impacto: "todos", de: "", ate: "", confirmar: false };

describe("Atas em Contexto e decisões", () => {
  it("numera ATA-AAAAMMDD-NN continuando do maior do mesmo dia", () => {
    expect(proximosCodigosAta(["D-001", "ATA-20261216-01", "ATA-20261216-03", "ATA-20261215-09"], "2026-12-16", 2))
      .toEqual(["ATA-20261216-04", "ATA-20261216-05"]);
    expect(proximosCodigosAta([], "2026-12-17", 1)).toEqual(["ATA-20261217-01"]);
  });

  it("monta a gravação como 'a confirmar', sem citação e sem o texto da ata", () => {
    const [l] = montarDecisoesDaAta([{ ...sug("Rever a meta"), foruns_citados: ["CEA"] }], { reuniao: "Dia Único", data: "2026-12-16", autor: "Arthur", hoje: "2026-12-16", existentes: [] });
    expect(l).toMatchObject({ codigo: "ATA-20261216-01", tipo_forum: "a_confirmar", reuniao_origem: "Dia Único", data_decisao: "2026-12-16", foruns_citados: ["CEA"], acesso_reservado: false });
    expect(l.fonte).toContain("não foi guardado");
    expect(JSON.stringify(l)).not.toContain("trecho");
    expect(situacaoAta(l)).toBe("a_confirmar");
  });

  it("lê a situação pela observação e não mexe nos outros códigos", () => {
    expect(situacaoAta(decisao("ATA-20261216-01", textoConfirmada("Naira", "2026-12-16")))).toBe("confirmada");
    expect(situacaoAta(decisao("ATA-20261216-01", textoDescartada("Naira", "2026-12-16", "só discutido")))).toBe("descartada");
    expect(situacaoAta(decisao("D-001", "Descartada por ninguém"))).toBeNull();
    expect(ehAta("GOV-CES-1")).toBe(false);
    expect(() => textoDescartada("Naira", "2026-12-16", "  ")).toThrow();
    expect(textoConfirmada("Naira", "2026-12-16")).toBe("Confirmada por Naira em 16/12/2026.");
  });

  it("filtro 'Atas enviadas' e descartadas fora da lista geral", () => {
    const d = decisao("D-001"), a = decisao("ATA-20261216-01", "A confirmar: sugerida"), x = decisao("ATA-20261216-02", "Descartada por N em 16/12/2026: não");
    expect(filtrarDecisoes([d, a, x], filtros)).toEqual([d, a]);
    expect(filtrarDecisoes([d, a, x], { ...filtros, origem: "atas" })).toEqual([a, x]);
    expect(filtrarDecisoes([d, a, x], { ...filtros, origem: "ian" })).toEqual([d]);
  });

  it("data de hoje em São Paulo", () => {
    expect(hojeSaoPaulo(new Date("2026-12-17T02:30:00Z"))).toBe("2026-12-16");
  });
});

describe("edge function decisoes-extrair-ata · regras", () => {
  const texto = "x".repeat(300);
  it("valida reunião, data e tamanho do texto", () => {
    expect(validarPedido({ texto, reuniao: " Dia Único ", data: "2026-12-16" })).toEqual({ texto, reuniao: "Dia Único", data: "2026-12-16" });
    expect(() => validarPedido({ texto, reuniao: "", data: "2026-12-16" })).toThrow(PedidoInvalido);
    expect(() => validarPedido({ texto, reuniao: "R", data: "16/12/2026" })).toThrow(PedidoInvalido);
    expect(() => validarPedido({ texto: "curto", reuniao: "R", data: "2026-12-16" })).toThrow(PedidoInvalido);
    expect(() => validarPedido({ texto: "x".repeat(200_001), reuniao: "R", data: "2026-12-16" })).toThrow(PedidoInvalido);
    expect(() => validarPedido(null)).toThrow(PedidoInvalido);
  });

  it("limpa a resposta da IA: sem título/decisão sai, repetidas saem, fórum e impacto só da lista", () => {
    const r = normalizarSugestoes({ decisoes: [
      { ...sug(" Rever meta "), foruns_citados: ["CEA", "Inventado", "CEA"], impacto_bsc: "Outro" },
      sug("rever meta"),
      { ...sug(""), decisao: "x" },
      { titulo: "Sem decisão" },
    ] });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ titulo: "Rever meta", foruns_citados: ["CEA"], impacto_bsc: "A confirmar" });
    expect(normalizarSugestoes(null)).toEqual([]);
    expect(normalizarSugestoes({ decisoes: Array.from({ length: 40 }, (_, i) => sug(`D${i}`)) })).toHaveLength(MAXIMO_SUGESTOES);
  });
});
