import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { AJUDA, GLOSSARIO, PAGINAS, TERMOS, buscarTermos, chavePaginaDaRota } from "@/lib/ajuda";

/** Arquivos .tsx de src (fora dos testes), para achar os ids usados nos "?". */
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "test" ? [] : arquivos(p);
    return p.endsWith(".tsx") ? [p] : [];
  });
}
const fontes = arquivos(join(process.cwd(), "src")).map((p) => readFileSync(p, "utf8")).join("\n");
const usados = new Set([...fontes.matchAll(/(?:<Explicacao|<TituloComAjuda)[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]));

describe("textos de ajuda", () => {
  it("todo '?' das telas tem texto cadastrado", () => {
    const faltando = [...usados].filter((id) => !AJUDA[id]);
    expect(faltando).toEqual([]);
  });

  it("todo texto tem título e 'o que é'", () => {
    const vazios = Object.entries(AJUDA).filter(([, t]) => !t.titulo?.trim() || !t.oQueE?.trim()).map(([k]) => k);
    expect(vazios).toEqual([]);
  });

  it("todo termo citado existe no glossário", () => {
    const citados = [...Object.values(AJUDA), ...Object.values(PAGINAS)].flatMap((t) => t.termos ?? []);
    expect([...new Set(citados.filter((t) => !TERMOS[t]))]).toEqual([]);
  });

  it("ids do glossário são únicos e têm definição", () => {
    const ids = GLOSSARIO.map((t) => t.id);
    expect(ids.length).toBe(new Set(ids).size);
    expect(GLOSSARIO.filter((t) => !t.definicao.trim()).map((t) => t.id)).toEqual([]);
  });

  it("toda tela do menu tem 'Sobre esta página'", () => {
    const layout = readFileSync(join(process.cwd(), "src/components/AppLayout.tsx"), "utf8");
    const rotas = [...layout.matchAll(/\{ to: "([^"]+)"/g)].map((m) => m[1]);
    expect(rotas.length).toBeGreaterThan(30);
    expect(rotas.filter((r) => !chavePaginaDaRota(r, ""))).toEqual([]);
  });

  it("acha a página pela aba e pela rota com parâmetro", () => {
    expect(chavePaginaDaRota("/gestao/123", "")).toBe("/gestao/:id");
    expect(chavePaginaDaRota("/lancamentos", "?aba=aba-que-nao-existe")).toBe("/lancamentos");
    expect(chavePaginaDaRota("/rota-inexistente", "")).toBeNull();
  });

  it("busca do glossário ignora acento e maiúscula", () => {
    expect(buscarTermos(GLOSSARIO, "DIA UNICO").some((t) => t.id === "dia-unico")).toBe(true);
  });
});
