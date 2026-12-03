import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { estadoDaEntrega, statusDoEstado, type EstadoEntrega } from "@/features/metas/lib/guiaSemanal";
import { projetosDaCadeira } from "@/lib/projetosGestao";
import { BlocoPergunta, EntregueOuAberto } from "@/features/metas/components/GuiaCicloSemanal";

// Pedidos da Naira para o formulário semanal (02/12/2026), parte 1.
describe("Entregue ou Ainda em aberto (P3)", () => {
  it("lê os status gravados sem mudar a regra", () => {
    expect(estadoDaEntrega("entregue", false)).toBe("entregue");
    expect(estadoDaEntrega("cancelado", true)).toBe("cancelado");
    expect(estadoDaEntrega("parcial", false)).toBe("aberto");
    expect(estadoDaEntrega("nao_entregue", false)).toBe("aberto");
    expect(estadoDaEntrega("", false)).toBeNull();
    expect(estadoDaEntrega("", true)).toBe("aberto");
  });

  it("grava os mesmos status de hoje", () => {
    expect(statusDoEstado("entregue", false)).toBe("entregue");
    expect(statusDoEstado("cancelado", true)).toBe("cancelado");
    expect(statusDoEstado("aberto", false)).toBe("nao_entregue");
    expect(statusDoEstado("aberto", true)).toBe("");
    expect(statusDoEstado(null, false)).toBe("");
  });

  it("botões escolhem e cancelar fica no link menor", () => {
    const escolhas: (EstadoEntrega | null)[] = [];
    const { rerender } = render(<EntregueOuAberto estado={null} rotulo="Resultado" onEscolher={(e) => escolhas.push(e)} />);
    fireEvent.click(screen.getByText("Entregue"));
    fireEvent.click(screen.getByText("Ainda em aberto"));
    fireEvent.click(screen.getByText("Cancelar esta prioridade"));
    rerender(<EntregueOuAberto estado="cancelado" rotulo="Resultado" onEscolher={(e) => escolhas.push(e)} />);
    fireEvent.click(screen.getByText("desfazer"));
    expect(escolhas).toEqual(["entregue", "aberto", "cancelado", null]);
  });
});

describe("projetos da cadeira (P4)", () => {
  const projetos = [
    { id: "a", cadeira_id: "c1" }, { id: "b", cadeira_id: "c2" }, { id: "c", cadeira_id: "c3" }, { id: "d", cadeira_id: "c2" },
  ];
  const apoio = [{ projeto_id: "b", cadeira_id: "c1" }, { projeto_id: "c", cadeira_id: "c9" }];

  it("mostra a principal e as de apoio, marcando o apoio", () => {
    expect(projetosDaCadeira(projetos, apoio, "c1").map((p) => [p.id, p.apoio])).toEqual([["a", false], ["b", true]]);
  });

  it("não some com vínculo já salvo", () => {
    expect(projetosDaCadeira(projetos, apoio, "c1", ["d"]).map((p) => p.id)).toEqual(["a", "b", "d"]);
  });
});

describe("bloco de pergunta (P1)", () => {
  it("mostra número, título e pergunta; desligado devolve só o conteúdo", () => {
    const { rerender } = render(<BlocoPergunta numero="2.1" titulo="Prioridades da semana passada" pergunta="O que você entregou?"><p>conteúdo</p></BlocoPergunta>);
    expect(screen.getByRole("group", { name: /2\.1\s*Prioridades da semana passada/ })).toBeTruthy();
    expect(screen.getByText("O que você entregou?")).toBeTruthy();
    rerender(<BlocoPergunta ativo={false} numero="2.1" titulo="Prioridades da semana passada"><p>conteúdo</p></BlocoPergunta>);
    expect(screen.queryByText("Prioridades da semana passada")).toBeNull();
    expect(screen.getByText("conteúdo")).toBeTruthy();
  });
});
