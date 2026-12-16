// Regras puras dos pedidos de decisão/aprovação presos a uma tela (desenho de 09/12/2026).
// A tabela é `pedidos_decisao`; quem decide vê o botão só na tela do pedido; a Governança cria e acompanha.

export const APP_URL = "https://gestao-estrategia-lm.lovable.app";

export type Opcao = { id: string; rotulo: string };
export type StatusPedido = "aberto" | "respondido" | "aplicado" | "cancelado";
export type RespostaAnterior = { versao: number; opcao: string | null; texto: string | null; canal: string | null; por: string | null; em: string | null };

export interface PedidoDecisao {
  id: string;
  tela: string;
  tela_nome: string;
  ancora: string | null;
  tipo: "decisao" | "aprovacao" | string;
  para_usuario_id: string;
  pergunta: string;
  contexto: string | null;
  opcoes: Opcao[] | unknown;
  aceita_texto: boolean;
  status: StatusPedido | string;
  versao: number;
  resposta_opcao_id: string | null;
  resposta_texto: string | null;
  respondido_por: string | null;
  respondido_em: string | null;
  canal_resposta: string | null;
  respostas_anteriores: RespostaAnterior[] | unknown;
  aplicado_em: string | null;
  nota_aplicacao: string | null;
  decisao_estrategica_id: string | null;
  lia_avisada_em: string | null;
  lia_erro: string | null;
  criado_por: string | null;
  created_at: string;
  updated_at: string;
}

// Telas onde um pedido pode ficar (lista fixa; telas de endereço variável ficam de fora na v1).
export const TELAS: { rota: string; nome: string }[] = [
  { rota: "/estrategia?aba=painel-resultados", nome: "Estratégia → Painel de resultados" },
  { rota: "/estrategia?aba=formulacao", nome: "Estratégia → Formulação" },
  { rota: "/estrategia?aba=cadastro-bsc", nome: "Estratégia → Cadastro do BSC" },
  { rota: "/diagnostico", nome: "Diagnóstico Estratégico LM" },
  { rota: "/diretrizes-anuais", nome: "Prioridade estratégica → Diretrizes anuais" },
  { rota: "/okrs", nome: "OKRs" },
  { rota: "/cesta-metas", nome: "Cesta de Metas" },
  { rota: "/cesta-metas/insights", nome: "Prioridade estratégica → Insights" },
  { rota: "/metas/painel", nome: "Sistema de Metas → Painel da Governança" },
  { rota: "/metas/cadastros", nome: "Sistema de Metas → Cadastros" },
  { rota: "/metas/lancamento", nome: "Sistema de Metas → Lançamento mensal" },
  { rota: "/metas/semanal", nome: "Rotina Semanal → Check-in e Checkout" },
  { rota: "/semanal/visao", nome: "Rotina Semanal → Visão da semana" },
  { rota: "/semanal/dashboard", nome: "Rotina Semanal → Dashboard consolidado" },
  { rota: "/lancamentos", nome: "Rotina Semanal → Lançamentos" },
  { rota: "/contexto-decisoes", nome: "Contexto e decisões" },
  { rota: "/backlog-estrategico", nome: "Backlog Estratégico" },
  { rota: "/impacto-estrategico", nome: "Impacto Estratégico" },
  { rota: "/portfolio", nome: "Portfólio Estratégico" },
  { rota: "/pmo/dashboard", nome: "PMO → Dashboard do Portfólio" },
  { rota: "/status-report", nome: "Status Report de Projetos" },
  { rota: "/status-report-processos", nome: "Status Report de Processos" },
  { rota: "/gestao", nome: "Gestão de Projetos Institucionais" },
  { rota: "/melhorias", nome: "Gestão de Melhorias Estratégicas" },
  { rota: "/melhoria-continua", nome: "Gestão de Melhoria Contínua" },
  { rota: "/dashboard-processos", nome: "Dashboard de Processos" },
  { rota: "/matriz-processos", nome: "Matriz de Processos" },
  { rota: "/gestao-processos", nome: "Gestão de Processos" },
  { rota: "/matriz-riscos", nome: "Matriz de Riscos Institucionais" },
  { rota: "/estrutura-organizacional", nome: "Estrutura organizacional" },
  { rota: "/incentivos", nome: "Sistemas de incentivo" },
  { rota: "/socios/consolidado", nome: "Desejos dos Sócios → Visão consolidada" },
  { rota: "/socios/insights", nome: "Desejos dos Sócios → Insights" },
  { rota: "/quick-wins", nome: "Quick Wins" },
  { rota: "/pre-offsite/consolidado", nome: "Pré-Offsite 2027 → Consolidado" },
  { rota: "/gestao-usuarios", nome: "Gestão de Usuários e Permissões" },
];

const semBarraFinal = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const abaDe = (search: string) => new URLSearchParams(search).get("aba") || null;

function separar(tela: string): { caminho: string; aba: string | null } {
  const i = tela.indexOf("?");
  return i < 0 ? { caminho: semBarraFinal(tela), aba: null } : { caminho: semBarraFinal(tela.slice(0, i)), aba: abaDe(tela.slice(i)) };
}

export function chaveDaTela(pathname: string, search: string): string {
  const aba = abaDe(search);
  return semBarraFinal(pathname) + (aba ? `?aba=${aba}` : "");
}

// Aba que a tela mostra quando a URL não tem ?aba= (Estratégia abre na Formulação).
const ABA_PADRAO: Record<string, string> = { "/estrategia": "formulacao" };

export function pedidoEhDaTela(p: Pick<PedidoDecisao, "tela">, pathname: string, search: string): boolean {
  const alvo = separar(p.tela);
  const caminho = semBarraFinal(pathname);
  if (alvo.caminho !== caminho) return false;
  return alvo.aba === null || alvo.aba === (abaDe(search) ?? ABA_PADRAO[caminho] ?? null);
}

export function pedidosAbertosDaTela(lista: PedidoDecisao[], uid: string | null, pathname: string, search: string): PedidoDecisao[] {
  if (!uid) return [];
  return lista.filter((p) => p.status === "aberto" && p.para_usuario_id === uid && pedidoEhDaTela(p, pathname, search));
}

export function contadorDoSino(lista: PedidoDecisao[], uid: string | null, ehGov: boolean): number {
  const meus = lista.filter((p) => p.status === "aberto" && p.para_usuario_id === uid).length;
  return meus + (ehGov ? lista.filter((p) => p.status === "respondido").length : 0);
}

export function linkDoPedido(p: Pick<PedidoDecisao, "id" | "tela">, base: string = APP_URL): string {
  return `${base}${p.tela}${p.tela.includes("?") ? "&" : "?"}pedido=${p.id}`;
}

export function mensagemParaWhatsApp(p: Pick<PedidoDecisao, "id" | "tela" | "pergunta">, nomeDestinatario: string): string {
  return `Oi, ${nomeDestinatario}! Deixei uma pergunta para você no app de Gestão. ${p.pergunta}\nDá para responder direto por aqui ${linkDoPedido(p)}`;
}

export function opcoesDoPedido(p: Pick<PedidoDecisao, "opcoes">): Opcao[] {
  return Array.isArray(p.opcoes) ? (p.opcoes as Opcao[]).filter((o) => o && typeof o.id === "string") : [];
}

export function respostaLegivel(p: Pick<PedidoDecisao, "opcoes" | "resposta_opcao_id" | "resposta_texto">): string {
  const opcao = p.resposta_opcao_id ? opcoesDoPedido(p).find((o) => o.id === p.resposta_opcao_id)?.rotulo ?? p.resposta_opcao_id : "";
  const texto = (p.resposta_texto ?? "").trim();
  return opcao && texto ? `${opcao} — ${texto}` : opcao || texto;
}

export function ancoraDisponivel(ancora: string | null, doc: Pick<Document, "getElementById">): boolean {
  return !!ancora && !!doc.getElementById(ancora);
}

export function opcoesDeAprovacao(): Opcao[] {
  return [{ id: "aprovar", rotulo: "Aprovar" }, { id: "ajuste", rotulo: "Pedir ajuste" }];
}

export function idDoRotulo(rotulo: string): string {
  return rotulo.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// Ids das opções vêm do rótulo (sem acento, minúsculo); rótulos repetidos ganham -2, -3...
export function opcoesComId(rotulos: string[]): Opcao[] {
  const usados = new Set<string>();
  return rotulos.map((r) => r.trim()).filter(Boolean).map((rotulo) => {
    const base = idDoRotulo(rotulo) || "opcao";
    let id = base;
    for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
    usados.add(id);
    return { id, rotulo };
  });
}

/**
 * Quem respondeu. Pelo WhatsApp, quem responde é a pessoa do pedido; quem lança no app (respondido_por)
 * só registrou. Sem isso o cartão dizia "recebida pelo WhatsApp · Arthur", como se o Arthur tivesse decidido.
 */
export function autoriaDaResposta(
  p: Pick<PedidoDecisao, "canal_resposta" | "para_usuario_id" | "respondido_por">,
  nome: (id: string | null) => string,
): string {
  const de = nome(p.para_usuario_id) || "quem recebeu o pedido";
  if (p.canal_resposta !== "whatsapp") return `Resposta de ${de} no app`;
  const registrou = p.respondido_por && p.respondido_por !== p.para_usuario_id ? nome(p.respondido_por) : "";
  return `Resposta de ${de} recebida pelo WhatsApp${registrou ? ` (registrada por ${registrou})` : ""}`;
}
