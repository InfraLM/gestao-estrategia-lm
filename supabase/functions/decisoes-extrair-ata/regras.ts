// Regras puras da leitura de atas (sem Deno nem rede), testadas em src/test/decisoesExtrairAta.test.ts.
// O texto da ata só passa pela memória da função: nunca é gravado nem vai para o log (recusa LGPD do app de Reuniões, 25/11).

export const LIMITE_TEXTO = 200_000;
export const MINIMO_TEXTO = 200;
export const MAXIMO_SUGESTOES = 25;
export const FORUNS = ["ExCom", "CEA", "CES", "CPM", "MBX", "Comitê de Receita", "Board", "Off-site"];
export const IMPACTOS = ["Financeira", "Clientes e mercado", "Processos", "Aprendizado e pessoas", "A confirmar"];

export class PedidoInvalido extends Error {}

export type PedidoAta = { texto: string; reuniao: string; data: string };
export type SugestaoDecisao = {
  titulo: string; decisao: string; racional: string; responsavel: string;
  foruns_citados: string[]; impacto_bsc: string; citacao: string;
};

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function validarPedido(corpo: unknown): PedidoAta {
  const c = (corpo ?? {}) as Record<string, unknown>;
  const t = texto(c.texto);
  const reuniao = texto(c.reuniao).slice(0, 200);
  const data = texto(c.data);
  if (!reuniao) throw new PedidoInvalido("Informe o nome da reunião.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || Number.isNaN(Date.parse(`${data}T12:00:00Z`))) throw new PedidoInvalido("Informe a data da reunião.");
  if (t.length < MINIMO_TEXTO) throw new PedidoInvalido("O texto está curto demais para ser uma ata ou transcrição.");
  if (t.length > LIMITE_TEXTO) throw new PedidoInvalido(`O texto passa de ${LIMITE_TEXTO.toLocaleString("pt-BR")} caracteres. Envie a ata em partes.`);
  return { texto: t, reuniao, data };
}

export const SYSTEM_PROMPT = `Você lê atas e transcrições de reuniões executivas da Liberdade Médica (Dia Único e comitês) e separa SÓ as DECISÕES tomadas.

Decisão = algo que o grupo (ou quem tem a palavra final) DECIDIU na reunião: aprovou, escolheu entre opções, definiu regra, meta, prioridade, corte, investimento, mudança de rumo.
NÃO é decisão (não inclua):
- tarefa ou encaminhamento ("fulano vai levantar", "mandar e-mail", "marcar reunião");
- discussão, opinião, ideia ou proposta que não foi fechada;
- informe ou número apresentado;
- algo que ficou para decidir depois.
Em dúvida se foi decidido, NÃO inclua.

Para cada decisão:
- titulo: frase curta (até 90 caracteres), começando pelo assunto.
- decisao: o que foi decidido, em 1 a 3 frases, sem inventar nada além do texto.
- racional: o porquê dito na reunião; vazio se ninguém explicou.
- responsavel: quem conduz a execução, se foi dito; vazio se não foi.
- foruns_citados: fóruns da lista ${FORUNS.join(" | ")} citados no trecho; lista vazia se nenhum.
- impacto_bsc: UMA de ${IMPACTOS.join(" | ")}.
- citacao: o trecho literal da ata (até 300 caracteres) que mostra a decisão, com o horário se houver.

Use os nomes como aparecem no texto. No máximo ${MAXIMO_SUGESTOES} decisões; se houver mais, fique com as de maior impacto. Sem decisões, devolva a lista vazia.
Responda SEMPRE via tool call estruturado.`;

export const FERRAMENTA = {
  type: "function",
  function: {
    name: "listar_decisoes",
    description: "Lista as decisões tomadas na reunião",
    parameters: {
      type: "object",
      properties: {
        decisoes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              titulo: { type: "string" }, decisao: { type: "string" }, racional: { type: "string" },
              responsavel: { type: "string" }, foruns_citados: { type: "array", items: { type: "string" } },
              impacto_bsc: { type: "string", enum: IMPACTOS }, citacao: { type: "string" },
            },
            required: ["titulo", "decisao", "racional", "responsavel", "foruns_citados", "impacto_bsc", "citacao"],
            additionalProperties: false,
          },
        },
      },
      required: ["decisoes"],
      additionalProperties: false,
    },
  },
} as const;

export function mensagemUsuario(p: PedidoAta) {
  return `Reunião: ${p.reuniao}\nData: ${p.data}\n\nAta ou transcrição:\n"""\n${p.texto}\n"""`;
}

/** Limpa a resposta da IA: só itens com título e decisão, campos aparados, fóruns e impacto dentro das listas. */
export function normalizarSugestoes(args: unknown): SugestaoDecisao[] {
  const lista = Array.isArray((args as { decisoes?: unknown })?.decisoes) ? (args as { decisoes: unknown[] }).decisoes : [];
  const vistos = new Set<string>();
  const saida: SugestaoDecisao[] = [];
  for (const bruto of lista) {
    const d = (bruto ?? {}) as Record<string, unknown>;
    const titulo = texto(d.titulo).slice(0, 140);
    const decisao = texto(d.decisao).slice(0, 2000);
    if (!titulo || !decisao) continue;
    const chave = titulo.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const foruns = Array.isArray(d.foruns_citados) ? d.foruns_citados.map(texto).filter(f => FORUNS.includes(f)) : [];
    const impacto = texto(d.impacto_bsc);
    saida.push({
      titulo, decisao,
      racional: texto(d.racional).slice(0, 2000),
      responsavel: texto(d.responsavel).slice(0, 200),
      foruns_citados: [...new Set(foruns)],
      impacto_bsc: IMPACTOS.includes(impacto) ? impacto : "A confirmar",
      citacao: texto(d.citacao).slice(0, 400),
    });
    if (saida.length >= MAXIMO_SUGESTOES) break;
  }
  return saida;
}
