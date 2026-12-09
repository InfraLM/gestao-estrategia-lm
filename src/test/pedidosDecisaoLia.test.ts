import { describe, it, expect } from "vitest";
import { LIA_URL, corpoDaResposta, corpoDeEncerrar, resultadoDaLia, mesmaResposta } from "../../supabase/functions/pedidos-decisao-responder/lia";

const pedido = {
  id: "5f0c1c8e-1111-4222-8333-444455556666", tela: "/estrategia?aba=painel-resultados", versao: 2,
  pergunta: "Quem vê o painel?", opcoes: [{ id: "gov", rotulo: "Só a Governança" }],
  resposta_opcao_id: "gov", resposta_texto: "por enquanto",
};

describe("Pedidos de decisão: chamada à Lia", () => {
  it("endereço fixo da Lia", () => {
    expect(LIA_URL).toBe("https://www.prog-imports.com/api/integracoes/ge-decisao");
  });

  it("corpo exato da resposta (opção + texto)", () => {
    expect(corpoDaResposta(pedido, "Naira", "Estratégia → Painel de resultados")).toEqual({
      evento: "resposta", pedido_id: pedido.id, versao: 2, tela_nome: "Estratégia → Painel de resultados",
      link: `https://gestao-estrategia-lm.lovable.app/estrategia?aba=painel-resultados&pedido=${pedido.id}`,
      pergunta: "Quem vê o painel?", resposta: "Só a Governança — por enquanto", quem: "Naira",
    });
  });

  it("corpo de encerrar", () => {
    expect(corpoDeEncerrar(pedido.id)).toEqual({ evento: "encerrar", pedido_id: pedido.id });
  });

  it("resultado da Lia: 403, tempo esgotado, 200 ok e 200 sem ok", () => {
    const r403 = resultadoDaLia(403);
    expect(r403.ok).toBe(false);
    expect("erro" in r403 ? r403.erro : "").toContain("403");
    const rt = resultadoDaLia("timeout");
    expect("erro" in rt ? rt.erro : "").toContain("tempo");
    expect(resultadoDaLia(200, { ok: true })).toEqual({ ok: true });
    expect(resultadoDaLia(200, { ok: false }).ok).toBe(false);
  });

  it("mesma resposta de novo (nova tentativa, outra aba, 'Mudar' sem mudar) não vira versão nova", () => {
    const atual = { status: "respondido", canal_resposta: "app", respondido_por: "u1", resposta_opcao_id: "gov", resposta_texto: "por enquanto" };
    expect(mesmaResposta(atual, "u1", "gov", "  por enquanto ")).toBe(true);
    expect(mesmaResposta({ ...atual, resposta_texto: null }, "u1", "gov", "   ")).toBe(true);
    expect(mesmaResposta({ ...atual, resposta_texto: null }, "u1", "gov", undefined)).toBe(true);
    expect(mesmaResposta(atual, "u1", "gov", "outra coisa")).toBe(false);
    expect(mesmaResposta(atual, "u1", "todos", "por enquanto")).toBe(false);
    expect(mesmaResposta({ ...atual, status: "aberto" }, "u1", "gov", "por enquanto")).toBe(false);
    expect(mesmaResposta({ ...atual, canal_resposta: "whatsapp" }, "u1", "gov", "por enquanto")).toBe(false);
    expect(mesmaResposta({ ...atual, respondido_por: "u2" }, "u1", "gov", "por enquanto")).toBe(false);
    expect(mesmaResposta(null, "u1", "gov", "por enquanto")).toBe(false);
  });
});
