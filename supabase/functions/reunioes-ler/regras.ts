// Regras da leitura das reuniões do app de Reuniões (TI, Vini), guardadas no Postgres da LM (schema governanca).
// Funções puras, usadas pela função reunioes-ler e pelos testes (src/test/reunioesLer*.test.ts).
// Regra principal (cr17, desenho aprovado em 01/12/2026): só entra o que vem de reunião com ata VALIDADA.
// Ata em rascunho não aparece para ninguém; a Governança vê só quantas atas aguardam validação, por ritual.
// Transcrição e resumo da gravação nunca saem daqui (contrato com a TI: quem vê o quê é decidido pela Governança).

/**
 * Chave da Naira (decisão d21: nada vai aos diretores sem a validação dela).
 * false: só super_admin que seja Governança ou CEO lê (nos dois modos).
 * true: o modo "cadeira" passa a valer também para o diretor da cadeira e para admin/super_admin.
 * A tela tem a mesma chave em src/lib/atasReunioes.ts; ligar as duas juntas.
 */
export const LIBERADO_DIRETORES = false;

export type Modo = "cadeira" | "rituais";
export type Pedido = { modo: "cadeira"; cadeira: string } | { modo: "rituais" };

export type LinhaReuniao = {
  id: string; titulo: string; inicio: string; ritual_codigo: string | null; ritual_nome: string | null;
  ata_status: string | null; ata_validada_por_nome: string | null; ata_validada_em: string | null;
  presentes: number; participantes: number;
};
export type LinhaDeliberacao = {
  reuniao_id: string; origem_id: string; titulo: string; racional: string | null;
  responsavel_nome: string | null; responsavel_email: string | null;
};
export type LinhaAcao = {
  reuniao_id: string; origem_id: string; titulo: string; descricao: string | null;
  responsavel_nome: string | null; responsavel_email: string | null; prazo: string | null;
  status: string | null; prioridade: string | null; precisa_escalar: boolean | null;
  reuniao_titulo: string | null; reuniao_data: string | null; ritual_codigo: string | null; ritual_nome: string | null;
};

/** Mesmo formato de GovAcao (src/lib/governancaPendencias.ts), mais a origem e o nome do ritual. */
export type AcaoReuniao = {
  id: string; origem_id: string; titulo: string; descricao: string | null;
  responsavel_origem: string | null; responsavel_email: string | null; prazo: string | null; status: string | null;
  prioridade: string | null; precisa_escalar: boolean | null; comite_codigo: string | null;
  reuniao_titulo: string | null; reuniao_data: string | null; outros_responsaveis: string[];
  fonte: "reunioes"; ritual_nome: string | null;
};
export type Ritual = {
  codigo: string; nome: string;
  ultima_ata: { id: string; titulo: string; inicio: string; validada_por: string | null; validada_em: string | null; presentes: number; participantes: number } | null;
  aguardando_validacao: number;
  deliberacoes: { id: string; titulo: string; racional: string | null; responsavel: string | null }[];
  acoes: AcaoReuniao[];
  vencidas: number; escalar: number;
};

export const SEM_RITUAL = "—";

/** Identificador da ação nova dentro do formulário (gov_acao_id). Só é comparado como texto no banco, nunca vira uuid. */
export const idAcaoReuniao = (reuniaoId: string, origemId: string) => `reun:${reuniaoId}:${origemId}`;

export const normalizarEmail = (e: string | null | undefined) => (e ?? "").trim().toLowerCase();

/** Valida o corpo do pedido. Devolve null quando é inválido. */
export function lerPedido(corpo: unknown): Pedido | null {
  if (!corpo || typeof corpo !== "object") return null;
  const c = corpo as Record<string, unknown>;
  if (c.modo === "rituais") return { modo: "rituais" };
  if (c.modo === "cadeira" && typeof c.cadeira === "string" && /^[0-9a-f-]{36}$/i.test(c.cadeira)) return { modo: "cadeira", cadeira: c.cadeira };
  return null;
}

/** Quem pode ler. Enquanto a chave estiver desligada, só super_admin que seja Governança ou CEO. */
export function podeLer(p: { modo: Modo; superAdmin: boolean; govOuCeo: boolean; govAdmin: boolean; diretorDaCadeira: boolean }, liberado = LIBERADO_DIRETORES) {
  if (p.superAdmin && p.govOuCeo) return true;
  return liberado && p.modo === "cadeira" && (p.diretorDaCadeira || p.govAdmin);
}

// Datas saem como texto ISO (to_json) para não depender do conversor do driver; prazo sai como AAAA-MM-DD.
const FILTRO_ATA = `r.ata_status = 'validada' AND NOT r.excluida`;
const FILTRO_ACAO = `NOT a.removido AND (a.status IS NULL OR a.status IN ('aberta','em_andamento'))`;
const CAMPOS_ACAO = `a.reuniao_id, a.origem_id, a.titulo, a.descricao, a.responsavel_nome, a.responsavel_email,
  to_char(a.prazo, 'YYYY-MM-DD') AS prazo, a.status, a.prioridade, a.precisa_escalar,
  r.titulo AS reuniao_titulo, to_json(r.inicio)#>>'{}' AS reuniao_data, r.ritual_codigo, r.ritual_nome`;

export const SQL = {
  /** Ações abertas de atas validadas cujo responsável tem o e-mail informado ($1, já em minúsculas). */
  acoesDoEmail: `SELECT ${CAMPOS_ACAO} FROM governanca.reun_acoes a JOIN governanca.reun_reunioes r ON r.id = a.reuniao_id
    WHERE ${FILTRO_ATA} AND ${FILTRO_ACAO} AND lower(btrim(a.responsavel_email)) = $1`,
  /** Todas as ações abertas de atas validadas. */
  acoesAbertas: `SELECT ${CAMPOS_ACAO} FROM governanca.reun_acoes a JOIN governanca.reun_reunioes r ON r.id = a.reuniao_id
    WHERE ${FILTRO_ATA} AND ${FILTRO_ACAO}`,
  /** Reuniões não excluídas (validadas e em rascunho), com a contagem de presença. Sem transcrição nem resumo. */
  reunioes: `SELECT r.id, r.titulo, to_json(r.inicio)#>>'{}' AS inicio, r.ritual_codigo, r.ritual_nome, r.ata_status,
    r.ata_validada_por_nome, to_json(r.ata_validada_em)#>>'{}' AS ata_validada_em,
    (SELECT count(*) FROM governanca.reun_participantes p WHERE p.reuniao_id = r.id AND NOT p.removido AND p.presente)::int AS presentes,
    (SELECT count(*) FROM governanca.reun_participantes p WHERE p.reuniao_id = r.id AND NOT p.removido)::int AS participantes
    FROM governanca.reun_reunioes r WHERE NOT r.excluida AND r.ata_status IN ('validada','rascunho')`,
  /** Deliberações das reuniões validadas informadas ($1, lista de ids em texto JSON, para não depender do conversor de array do driver). */
  deliberacoes: `SELECT d.reuniao_id, d.origem_id, d.titulo, d.racional, d.responsavel_nome, d.responsavel_email
    FROM governanca.reun_deliberacoes d JOIN governanca.reun_reunioes r ON r.id = d.reuniao_id
    WHERE ${FILTRO_ATA} AND NOT d.removido AND d.reuniao_id IN (SELECT jsonb_array_elements_text($1::jsonb))`,
};

export function hojeSaoPaulo(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
}

export function paraGovAcao(l: LinhaAcao): AcaoReuniao {
  return {
    id: idAcaoReuniao(l.reuniao_id, l.origem_id), origem_id: l.origem_id, titulo: l.titulo, descricao: l.descricao,
    responsavel_origem: l.responsavel_nome?.trim() || l.responsavel_email?.trim() || null,
    responsavel_email: normalizarEmail(l.responsavel_email) || null,
    prazo: l.prazo, status: l.status, prioridade: l.prioridade, precisa_escalar: l.precisa_escalar,
    comite_codigo: l.ritual_codigo, reuniao_titulo: l.reuniao_titulo, reuniao_data: l.reuniao_data,
    outros_responsaveis: [], fonte: "reunioes", ritual_nome: l.ritual_nome,
  };
}

/** Vencidas primeiro (prazo mais antigo antes), depois as que pedem escalar, depois por prazo; sem prazo no fim. */
export function ordenarAcoes(acoes: AcaoReuniao[], hoje = hojeSaoPaulo()) {
  const grupo = (a: AcaoReuniao) => (a.prazo && a.prazo < hoje ? 0 : a.precisa_escalar ? 1 : a.prazo ? 2 : 3);
  return [...acoes].sort((a, b) => grupo(a) - grupo(b) || (a.prazo ?? "").localeCompare(b.prazo ?? "") || a.titulo.localeCompare(b.titulo));
}

const chaveRitual = (codigo: string | null) => codigo?.trim() || SEM_RITUAL;

/**
 * Monta a visão por ritual (Governança e CEO).
 * Ação sem e-mail, ou com e-mail que não é de nenhum diretor, vai também para sem_dono.
 */
export function agruparPorRitual(reunioes: LinhaReuniao[], deliberacoes: LinhaDeliberacao[], acoes: LinhaAcao[], emailsDiretores: string[], hoje = hojeSaoPaulo()) {
  const diretores = new Set(emailsDiretores.map(normalizarEmail).filter(Boolean));
  const mapa = new Map<string, Ritual>();
  const ritual = (codigo: string | null, nome: string | null) => {
    const k = chaveRitual(codigo);
    let r = mapa.get(k);
    if (!r) { r = { codigo: k, nome: (k === SEM_RITUAL ? "Sem ritual informado" : nome?.trim() || k), ultima_ata: null, aguardando_validacao: 0, deliberacoes: [], acoes: [], vencidas: 0, escalar: 0 }; mapa.set(k, r); }
    else if (k !== SEM_RITUAL && nome?.trim() && r.nome === k) r.nome = nome.trim();
    return r;
  };
  const ultimaPorRitual = new Map<string, LinhaReuniao>();
  for (const re of reunioes) {
    const r = ritual(re.ritual_codigo, re.ritual_nome);
    if (re.ata_status === "rascunho") { r.aguardando_validacao++; continue; }
    if (re.ata_status !== "validada") continue;
    const atual = ultimaPorRitual.get(r.codigo);
    if (!atual || re.inicio > atual.inicio) ultimaPorRitual.set(r.codigo, re);
  }
  for (const [codigo, re] of ultimaPorRitual) {
    const r = mapa.get(codigo)!;
    r.ultima_ata = { id: re.id, titulo: re.titulo, inicio: re.inicio, validada_por: re.ata_validada_por_nome, validada_em: re.ata_validada_em, presentes: re.presentes, participantes: re.participantes };
    r.deliberacoes = deliberacoes.filter((d) => d.reuniao_id === re.id).map((d) => ({ id: idAcaoReuniao(d.reuniao_id, d.origem_id), titulo: d.titulo, racional: d.racional, responsavel: d.responsavel_nome?.trim() || d.responsavel_email?.trim() || null }));
  }
  const semDono: AcaoReuniao[] = [];
  for (const l of acoes) {
    const a = paraGovAcao(l);
    ritual(l.ritual_codigo, l.ritual_nome).acoes.push(a);
    if (!a.responsavel_email || !diretores.has(a.responsavel_email)) semDono.push(a);
  }
  const rituais = [...mapa.values()].map((r) => {
    const acoesOrd = ordenarAcoes(r.acoes, hoje);
    return { ...r, acoes: acoesOrd, vencidas: acoesOrd.filter((a) => a.prazo && a.prazo < hoje).length, escalar: acoesOrd.filter((a) => a.precisa_escalar).length };
  }).sort((a, b) => (a.codigo === SEM_RITUAL ? 1 : 0) - (b.codigo === SEM_RITUAL ? 1 : 0) || (b.ultima_ata?.inicio ?? "").localeCompare(a.ultima_ata?.inicio ?? "") || a.codigo.localeCompare(b.codigo));
  return { rituais, sem_dono: ordenarAcoes(semDono, hoje) };
}

/** Ids de reuniões validadas (para buscar só as deliberações da última ata de cada ritual). */
export function idsUltimasAtas(reunioes: LinhaReuniao[]) {
  const ult = new Map<string, LinhaReuniao>();
  for (const re of reunioes) {
    if (re.ata_status !== "validada") continue;
    const k = chaveRitual(re.ritual_codigo), atual = ult.get(k);
    if (!atual || re.inicio > atual.inicio) ult.set(k, re);
  }
  return [...ult.values()].map((r) => r.id);
}

/** Ações do e-mail do diretor da cadeira, para o check-in, na ordem de sempre. */
export const acoesDaCadeira = (linhas: LinhaAcao[], hoje = hojeSaoPaulo()) => ordenarAcoes(linhas.map(paraGovAcao), hoje);
