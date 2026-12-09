import { describe, it, expect } from "vitest";
import {
  TELAS, autoriaDaResposta, chaveDaTela, pedidoEhDaTela, pedidosAbertosDaTela, contadorDoSino, linkDoPedido,
  mensagemParaWhatsApp, respostaLegivel, ancoraDisponivel, opcoesDeAprovacao, idDoRotulo, opcoesComId, type PedidoDecisao,
} from "@/features/pedidosDecisao/lib/pedidos";

const naira = "u-naira";
const outro = "u-outro";
function pedido(p: Partial<PedidoDecisao> = {}): PedidoDecisao {
  return {
    id: "p1", tela: "/estrategia?aba=painel-resultados", tela_nome: "Estratégia → Painel de resultados", ancora: null,
    tipo: "decisao", para_usuario_id: naira, pergunta: "Quem vê o painel?", contexto: null,
    opcoes: [{ id: "gov", rotulo: "Só a Governança" }, { id: "todos", rotulo: "Todos" }], aceita_texto: true,
    status: "aberto", versao: 0, resposta_opcao_id: null, resposta_texto: null, respondido_por: null, respondido_em: null,
    canal_resposta: null, respostas_anteriores: [], aplicado_em: null, nota_aplicacao: null, decisao_estrategica_id: null,
    lia_avisada_em: null, lia_erro: null, criado_por: null, created_at: "2026-12-09T12:00:00Z", updated_at: "2026-12-09T12:00:00Z",
    ...p,
  };
}

describe("Pedidos de decisão: regras puras", () => {
  it("TELAS tem o Painel de resultados e as rotas do menu, sem repetir", () => {
    expect(TELAS).toContainEqual({ rota: "/estrategia?aba=painel-resultados", nome: "Estratégia → Painel de resultados" });
    expect(TELAS.some((t) => t.rota === "/okrs")).toBe(true);
    expect(new Set(TELAS.map((t) => t.rota)).size).toBe(TELAS.length);
  });

  it("chaveDaTela junta caminho e aba, e ignora outros parâmetros", () => {
    expect(chaveDaTela("/estrategia", "?aba=okrs&pedido=1")).toBe("/estrategia?aba=okrs");
    expect(chaveDaTela("/okrs/", "")).toBe("/okrs");
  });

  it("pedido sem aba vale para todas as abas; com aba, só para aquela", () => {
    expect(pedidoEhDaTela(pedido({ tela: "/estrategia" }), "/estrategia", "?aba=okrs")).toBe(true);
    expect(pedidoEhDaTela(pedido({ tela: "/estrategia?aba=okrs" }), "/estrategia", "?aba=painel-resultados")).toBe(false);
    expect(pedidoEhDaTela(pedido(), "/estrategia", "?aba=painel-resultados&pedido=p1")).toBe(true);
    expect(pedidoEhDaTela(pedido(), "/estrategia", "")).toBe(false);
    expect(pedidoEhDaTela(pedido({ tela: "/okrs" }), "/okrs-x", "")).toBe(false);
  });

  it("sem ?aba= na URL vale a aba padrão da tela (Estratégia abre na Formulação)", () => {
    expect(pedidoEhDaTela(pedido({ tela: "/estrategia?aba=formulacao" }), "/estrategia", "")).toBe(true);
    expect(pedidoEhDaTela(pedido({ tela: "/estrategia?aba=formulacao" }), "/estrategia", "?pedido=p1")).toBe(true);
    expect(pedidoEhDaTela(pedido({ tela: "/estrategia?aba=painel-resultados" }), "/estrategia", "")).toBe(false);
  });

  it("botão só com pedidos abertos da pessoa e da tela", () => {
    const lista = [pedido(), pedido({ id: "p2", para_usuario_id: outro }), pedido({ id: "p3", status: "cancelado" }), pedido({ id: "p4", status: "respondido" })];
    expect(pedidosAbertosDaTela(lista, naira, "/estrategia", "?aba=painel-resultados").map((p) => p.id)).toEqual(["p1"]);
    expect(pedidosAbertosDaTela(lista, null, "/estrategia", "?aba=painel-resultados")).toEqual([]);
  });

  it("sino conta os abertos da pessoa; para a Governança soma os respondidos ainda não aplicados", () => {
    const lista = [pedido(), pedido({ id: "p2", para_usuario_id: outro }), pedido({ id: "p3", status: "respondido", para_usuario_id: outro }), pedido({ id: "p4", status: "aplicado" })];
    expect(contadorDoSino(lista, naira, false)).toBe(1);
    expect(contadorDoSino(lista, outro, false)).toBe(1);
    expect(contadorDoSino(lista, "u-gov", true)).toBe(1);
    expect(contadorDoSino(lista, naira, true)).toBe(2);
  });

  it("link usa & quando a tela já tem ? e ? quando não tem", () => {
    expect(linkDoPedido(pedido())).toBe("https://gestao-estrategia-lm.lovable.app/estrategia?aba=painel-resultados&pedido=p1");
    expect(linkDoPedido(pedido({ tela: "/okrs" }), "http://localhost:8080")).toBe("http://localhost:8080/okrs?pedido=p1");
  });

  it("mensagem para o WhatsApp no jeito do Arthur", () => {
    expect(mensagemParaWhatsApp(pedido(), "Naira")).toBe(
      "Oi, Naira! Deixei uma pergunta para você no app de Gestão. Quem vê o painel?\nDá para responder direto por aqui https://gestao-estrategia-lm.lovable.app/estrategia?aba=painel-resultados&pedido=p1");
  });

  it("resposta legível com opção e texto, só texto, só opção e opção que sumiu", () => {
    expect(respostaLegivel(pedido({ resposta_opcao_id: "gov", resposta_texto: "por enquanto" }))).toBe("Só a Governança — por enquanto");
    expect(respostaLegivel(pedido({ resposta_texto: "outra coisa" }))).toBe("outra coisa");
    expect(respostaLegivel(pedido({ resposta_opcao_id: "todos" }))).toBe("Todos");
    expect(respostaLegivel(pedido({ resposta_opcao_id: "x" }))).toBe("x");
    expect(respostaLegivel(pedido())).toBe("");
  });

  it("âncora só disponível se existir na tela", () => {
    const doc = { getElementById: (id: string) => (id === "existe" ? ({} as HTMLElement) : null) };
    expect(ancoraDisponivel("existe", doc)).toBe(true);
    expect(ancoraDisponivel("sumiu", doc)).toBe(false);
    expect(ancoraDisponivel(null, doc)).toBe(false);
    expect(ancoraDisponivel("", doc)).toBe(false);
  });

  it("aprovação vem com Aprovar e Pedir ajuste", () => {
    expect(opcoesDeAprovacao()).toEqual([{ id: "aprovar", rotulo: "Aprovar" }, { id: "ajuste", rotulo: "Pedir ajuste" }]);
  });

  it("id da opção sai do rótulo, sem acento e minúsculo", () => {
    expect(idDoRotulo("Só a Governança!")).toBe("so-a-governanca");
    expect(idDoRotulo("  + diretores (só a cadeira) ")).toBe("diretores-so-a-cadeira");
  });

  it("opções do formulário: ignora vazias, id do rótulo e repetidos ganham -2", () => {
    expect(opcoesComId(["Sim", "  ", "Não", "sim", "!!!"])).toEqual([
      { id: "sim", rotulo: "Sim" }, { id: "nao", rotulo: "Não" }, { id: "sim-2", rotulo: "sim" }, { id: "opcao", rotulo: "!!!" },
    ]);
  });

  it("autoria: resposta pelo WhatsApp é de quem recebeu o pedido, registrada por quem lançou", () => {
    const nome = (id: string | null) => ({ naira: "Naira", arthur: "Arthur" } as Record<string, string>)[id ?? ""] ?? "";
    expect(autoriaDaResposta({ canal_resposta: "whatsapp", para_usuario_id: "naira", respondido_por: "arthur" }, nome))
      .toBe("Resposta de Naira recebida pelo WhatsApp (registrada por Arthur)");
    expect(autoriaDaResposta({ canal_resposta: "app", para_usuario_id: "naira", respondido_por: "naira" }, nome))
      .toBe("Resposta de Naira no app");
    expect(autoriaDaResposta({ canal_resposta: "whatsapp", para_usuario_id: "naira", respondido_por: "naira" }, nome))
      .toBe("Resposta de Naira recebida pelo WhatsApp");
  });
});
