import type { LinhaPainel } from "./painelResultados";
import { titulosSemestre } from "./titulosSemestre";

type Kr = {
  codigo: string; titulo: string; status?: string; meta?: string | null; tipo?: string | null;
  peso?: number | null; responsavel?: string | null; obs?: string | null; objetivos?: string[];
};
type Objetivo = { codigo: string; titulo: string; krs: Kr[] };

// Não associa por posição ou semelhança de texto. O cadastro orienta a exibição,
// mas não reescreve lançamentos, metas de apuração ou o histórico da rotina.
export function organizarOkrs(semestre: Objetivo[], calculadas: LinhaPainel[]) {
  const titulos = titulosSemestre(semestre);
  const rotina = calculadas.filter(l => l.bloco === "okr" || l.bloco === "nsm");
  const vinculadas = new Set<LinhaPainel>();
  const pendencias: string[] = [];
  const removidos = new Set<string>();
  const linhas = calculadas.filter(l => l.bloco !== "okr" && l.bloco !== "nsm");
  const grupos: { id: string; titulo: string; linhas: LinhaPainel[] }[] = [];
  const dados = new Map<string, Kr>();
  for (const o of semestre) {
    const titulo = titulos.objetivos.get(o.codigo);
    if (!titulo) {
      pendencias.push(o.codigo + " · objetivo sem título ou com código repetido");
      continue;
    }
    const grupo: LinhaPainel[] = [];
    for (const kr of o.krs) {
      const nome = titulos.resultados.get(kr.codigo);
      if (!nome) {
        pendencias.push(kr.codigo + " · resultado sem título ou com código repetido");
        continue;
      }
      if (kr.status === "REMOVIDO") {
        removidos.add(kr.codigo);
        continue;
      }
      const candidatos = rotina.filter(l => l.i.codigo === kr.codigo);
      if (candidatos.length !== 1) {
        pendencias.push(titulo + " · " + kr.codigo + " " + nome + (candidatos.length ? " · código repetido na rotina" : " · sem indicador na rotina"));
        continue;
      }
      const original = candidatos[0];
      vinculadas.add(original);
      const linha: LinhaPainel = { ...original, bloco: o.codigo === "NSM" ? "nsm" : "okr", i: { ...original.i, nome } };
      dados.set(linha.i.id, kr);
      linhas.push(linha);
      grupo.push(linha);
    }
    if (o.codigo !== "NSM" && grupo.length) grupos.push({ id: o.codigo, titulo, linhas: grupo });
    if (!o.krs.length) pendencias.push(titulo + " · sem KRs cadastrados");
  }
  const avulsas = rotina.filter(l => !vinculadas.has(l) && !removidos.has(l.i.codigo));
  return { linhas, grupos, dados, pendencias, avulsas };
}
