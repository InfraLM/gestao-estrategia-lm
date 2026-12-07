import { normalizarVinculos, vinculosDoProjeto, vinculosVazios, type Vinculos } from "@/lib/rotinaSemanal";
/**
 * Apoio ao visual mais didático do formulário semanal (check-in e checkout).
 * Só apresentação: usa as mesmas pendências de pendenciasCheckin/pendenciasCheckout, sem mudar regra de envio.
 */
export type PendenciaLike = { campo: string; texto: string };

/** Em qual seção da tela fica cada pendência (pelo prefixo do campo). */
export function secaoDaPendencia(campo: string): string {
  if (campo.startsWith("farol-")) return "bloco-farol";
  if (campo.startsWith("kpi-")) return "bloco-kpis";
  if (campo.startsWith("ent-")) return "bloco-entregas";
  if (campo.startsWith("impedimento-") || campo === "bloco-impedimentos") return "bloco-impedimentos";
  if (campo.startsWith("pri-")) return "bloco-prioridades";
  return "outros";
}

export function pendenciasPorSecao(pend: PendenciaLike[]): Record<string, number> {
  const r: Record<string, number> = {};
  for (const p of pend) { const s = secaoDaPendencia(p.campo); r[s] = (r[s] ?? 0) + 1; }
  return r;
}

/** Texto do contador de cada seção: o que falta responder, ou ✓ quando não falta nada. */
export function rotuloContador(pendentes: number, total: number | null): string {
  if (pendentes > 0) return `${pendentes} para responder`;
  if (total == null) return "";
  return total > 0 ? "✓" : "";
}

export const faltaTexto = (n: number) => (n === 0 ? "tudo certo" : n === 1 ? "falta 1 item" : `faltam ${n} itens`);

/**
 * Formulário em passos (decisão da Naira, 26/11/2026, d23): sem a lista de KPIs; o primeiro passo só aparece quando há
 * indicador fora da meta (vermelho obrigatório, amarelo opcional) ou desvio crítico formal a responder.
 */
export type PassoCiclo = "farol" | "semana" | "riscos" | "reunioes" | "plano" | "revisao";
export const PASSO_LBL: Record<PassoCiclo, string> = {
  farol: "Indicadores fora da meta", semana: "Como foi a semana", riscos: "Riscos e impedimentos",
  reunioes: "Reuniões", plano: "Plano desta semana", revisao: "Revisar e enviar",
};
export function passosDoCiclo(temFarol: boolean): PassoCiclo[] {
  return [...(temFarol ? (["farol"] as PassoCiclo[]) : []), "semana", "riscos", "reunioes", "plano", "revisao"];
}
/** Em qual passo fica cada seção do formulário (as seções continuam montadas; só a visível muda). */
export function passoDaSecao(secao: string): PassoCiclo {
  if (secao === "bloco-farol" || secao === "bloco-kpis") return "farol";
  // Status Report dos projetos fica em "Como foi a semana" (pedido da Naira, 02/12/2026, P1).
  if (secao === "bloco-entregas" || secao === "bloco-extras" || secao === "bloco-status-report") return "semana";
  if (secao === "bloco-riscos" || secao === "bloco-impedimentos") return "riscos";
  if (secao === "bloco-atas") return "reunioes";
  if (secao === "bloco-prioridades" || secao === "bloco-apoio") return "plano";
  return "revisao";
}
export function pendenciasPorPasso(pend: PendenciaLike[]): Partial<Record<PassoCiclo, number>> {
  const r: Partial<Record<PassoCiclo, number>> = {};
  for (const p of pend) { const k = passoDaSecao(secaoDaPendencia(p.campo)); r[k] = (r[k] ?? 0) + 1; }
  return r;
}

/** Justificativa de um KPI fora da meta, guardada em conteudo.farol_justificativas do checkout (não abre desvio formal). */
export type JustificativaFarol = {
  indicador_id: string; codigo: string; nome: string; cor: "vermelho" | "amarelo"; competencia: string;
  valor: number | null; meta: number | null; causa: string; impacto: string; acao: string;
  /** Somatório ou média mensal: valor e meta são do semestre até o mês. */
  apuracao?: "soma" | "media";
};
type ItemFarol = Omit<JustificativaFarol, "causa" | "impacto" | "acao">;

/** Junta a lista atual do farol com o que já foi escrito: mantém os textos, atualiza cor e números, tira quem saiu da lista. */
export function mesclarJustificativas(itens: ItemFarol[], salvas: JustificativaFarol[] | undefined): JustificativaFarol[] {
  return itens.map((it) => {
    const s = (salvas ?? []).find((x) => x.indicador_id === it.indicador_id);
    return { ...it, causa: s?.causa ?? "", impacto: s?.impacto ?? "", acao: s?.acao ?? "" };
  });
}

/** Vermelho exige causa, impacto e ação; amarelo é opcional. */
export function pendenciasFarol(lista: JustificativaFarol[]): PendenciaLike[] {
  return lista.filter((j) => j.cor === "vermelho" && (!j.causa.trim() || !j.impacto.trim() || !j.acao.trim()))
    .map((j) => ({ campo: `farol-${j.indicador_id}`, texto: `${j.codigo}: está vermelho; explique causa, impacto e ação.` }));
}

/** Sem a lista conferida não dá para saber o que é obrigatório: o envio espera carregar, e se falhar pede para recarregar. */
export function pendenciaListaFarol(carregando: boolean, erro: boolean): PendenciaLike[] {
  if (carregando) return [{ campo: "farol-lista", texto: "Ainda estamos conferindo seus indicadores. Aguarde alguns segundos." }];
  if (erro) return [{ campo: "farol-lista", texto: "Não foi possível conferir seus indicadores. Recarregue a página antes de enviar." }];
  return [];
}

/** Visual novo só para super_admin (Naira e Arthur) até a validação; "?visual=atual" mostra o de hoje para comparar. */
export function usaVisualNovo(roles: string[], busca: string): boolean {
  if (new URLSearchParams(busca).get("visual") === "atual") return false;
  return roles.includes("super_admin");
}

/**
 * Prioridade da semana passada respondida com 2 botões (pedido da Naira, 02/12/2026, P3): Entregue ou Ainda em aberto;
 * Cancelar fica num link menor. Os status gravados não mudam: só entregue e cancelado tiram a prioridade da pilha.
 * - herdada (de semanas anteriores): em aberto = "" (como hoje);
 * - da semana: em aberto = "nao_entregue" (continua pedindo o motivo e o novo prazo).
 * "parcial" e "nao_entregue" antigos aparecem como "Ainda em aberto".
 */
export type EstadoEntrega = "entregue" | "aberto" | "cancelado";
export function estadoDaEntrega(status: string | null | undefined, herdada: boolean): EstadoEntrega | null {
  if (status === "entregue" || status === "cancelado") return status;
  if (status === "parcial" || status === "nao_entregue") return "aberto";
  return herdada ? "aberto" : null;
}
/** Status a gravar para o estado escolhido; null (desfazer) volta para "sem resposta". */
export function statusDoEstado(estado: EstadoEntrega | null, herdada: boolean): "" | "entregue" | "nao_entregue" | "cancelado" {
  if (estado === "entregue" || estado === "cancelado") return estado;
  if (estado === "aberto") return herdada ? "" : "nao_entregue";
  return "";
}

/**
 * Prioridade da semana com 3 campos (proposta A, aprovada pelo Arthur em 03/12/2026): o diretor escolhe UM projeto
 * ou UMA iniciativa e os vínculos (BSC, KR, cesta, projeto) vêm do cadastro, só para conferir. O formato gravado
 * continua o mesmo (iniciativa_id + vinculos); prioridades já salvas mantêm o que tinham até alguém trocar a escolha.
 */
type IndFonte = { id: string; origem: string; objetivo_id: string | null; codigo: string; status?: string; parent_id?: string | null };
export function fonteDaPrioridade(p: { iniciativa_id?: string | null; vinculos?: unknown }): string {
  if (p.iniciativa_id) return `i:${p.iniciativa_id}`;
  const n = normalizarVinculos(p.vinculos);
  if (n.projetos.length === 1) return `p:${n.projetos[0]}`;
  // Vários projetos, ou KPIs escolhidos à mão sem projeto (formulário antigo): mostra "escolhidos antes" e não apaga nada.
  return n.projetos.length > 1 || n.bsc.length + n.kr.length + n.cesta.length > 0 ? "varios" : "nenhum";
}
/** Códigos dos vínculos para a linha "Vínculo (do cadastro)": projetos primeiro, depois BSC, KR e cesta. */
export function rotulosDosVinculos(v: unknown, indicadores: { id: string; codigo: string }[], projetos: { id: string; codigo?: string | null; nome: string }[]): string[] {
  const n = normalizarVinculos(v);
  const prj = n.projetos.map((id) => { const p = projetos.find((x) => x.id === id); return p ? p.codigo || p.nome : null; });
  const ind = (pre: string, ids: string[]) => ids.map((id) => { const i = indicadores.find((x) => x.id === id); return i ? `${pre} ${i.codigo}` : null; });
  return [...prj, ...ind("BSC", n.bsc), ...ind("KR", n.kr), ...ind("Cesta", n.cesta)].filter((x): x is string => !!x);
}
export function vinculosDaFonte(valor: string, ctx: {
  projetos: { id: string; objetivos?: string[] | null; krs?: string[] | null }[];
  iniciativas: { id: string; indicador_id: string | null }[];
  indicadores: IndFonte[]; objetivos: { id: string; codigo: string }[];
  /** Vínculos secundários da iniciativa (mt_acao_vinculos). */
  secundarios?: { tipo: string; ref_id: string }[];
}): { iniciativa_id: string; vinculos: Vinculos } {
  const v = vinculosVazios();
  if (valor.startsWith("p:")) {
    const id = valor.slice(2); const p = ctx.projetos.find((x) => x.id === id);
    const s = p ? vinculosDoProjeto(p, ctx.indicadores, ctx.objetivos) : { bsc: [], kr: [] };
    return { iniciativa_id: "", vinculos: { ...v, projetos: [id], bsc: s.bsc, kr: s.kr } };
  }
  if (!valor.startsWith("i:")) return { iniciativa_id: "", vinculos: v };
  const id = valor.slice(2);
  const balde = (ref: string) => {
    const ind = ctx.indicadores.find((x) => x.id === ref);
    const b = ind?.origem === "bsc" ? v.bsc : ind?.origem === "okr" ? v.kr : ind?.origem === "cesta" ? v.cesta : null;
    if (b && !b.includes(ref)) b.push(ref);
  };
  const principal = ctx.iniciativas.find((x) => x.id === id)?.indicador_id;
  if (principal) balde(principal);
  for (const s of ctx.secundarios ?? []) {
    if (s.tipo === "projeto") { if (!v.projetos.includes(s.ref_id)) v.projetos.push(s.ref_id); }
    else balde(s.ref_id);
  }
  return { iniciativa_id: id, vinculos: v };
}

/** Risco com "Quem precisa agir?" preenchido vira impedimento para a outra cadeira (proposta D, 03/12/2026). */
export function avisoQuemPrecisaAgir(cadeira?: { nome?: string | null; diretor_nome?: string | null } | null): string {
  const quem = cadeira?.diretor_nome?.trim() || cadeira?.nome?.trim() || "essa cadeira";
  return `Vira um impedimento para ${quem} responder no formulário da próxima semana.`;
}