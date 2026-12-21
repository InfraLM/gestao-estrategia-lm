type Item = { codigo: string; titulo: string };

// Somente rótulos. Vínculos, metas e avaliações continuam vindo dos registros de rotina.
export function titulosSemestre(okrs: (Item & { krs: Item[] })[]) {
  function indexar(itens: Item[]) {
    const mapa = new Map<string, string | undefined>();
    for (const item of itens) {
      if (!item.codigo) continue;
      const titulo = typeof item.titulo === "string" ? item.titulo.trim() : "";
      mapa.set(item.codigo, mapa.has(item.codigo) ? undefined : titulo || undefined);
    }
    return mapa;
  }
  return { objetivos: indexar(okrs), resultados: indexar(okrs.flatMap(o => o.krs)) };
}
