/**
 * PDF da Reunião Mensal de Resultados, na mesma ordem da tela. É o registro da edição: os números não são congelados no banco.
 *
 * Visual (pedido do Arthur, 01/12/2026): a cara da Liberdade Médica, no modelo do POP que o Flow gera no módulo de
 * Processos. Assinatura oficial em grafite no alto, quadro com mês e data à direita, régua vermelha, título em caixa
 * alta, resumo em blocos, seções numeradas com selo vermelho, cada vermelho num cartão e rodapé em todas as páginas.
 * Cores do Design System da LM: vermelho #E22D36, grafite #212123, cinzas #53555A, #9498A1, #D2D4D8 e #F4F4F5.
 * A fonte é a Helvetica do jsPDF: a Clash Grotesk da marca não pode ir para este repositório, que é público (licença ITF).
 */
import jsPDF from "jspdf";
import autoTable, { type CellHookData } from "jspdf-autotable";
import { agrupar, detalhesAcao, faltaPreencher, mesPorExtenso, metaTexto, resultadoTexto, resumoReuniao, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";
import { MARCA_LM_PNG, MARCA_LM_PROPORCAO } from "@/features/metas/lib/marcaLm";

export const nomePdfReuniao = (mes: string) => `reuniao-mensal-${mes}.pdf`;

type Cor = [number, number, number];
const VERMELHO: Cor = [226, 45, 54], GRAFITE: Cor = [33, 33, 35], CINZA2: Cor = [83, 85, 90], CINZA1: Cor = [148, 152, 161];
const LINHA: Cor = [210, 212, 216], FUNDO: Cor = [244, 244, 245], AMARELO: Cor = [190, 128, 0], VERDE: Cor = [46, 125, 50];

/**
 * A fonte padrão do jsPDF só tem os caracteres do WinAnsi (Latin-1 e alguns símbolos). Fora dele, o caractere sai
 * trocado e com as letras espaçadas ("P03 Ocupação ≥ 70%" virava 'P03 O c u p a ç ã o "e 70%' e vazava da célula).
 * Por isso os símbolos comuns viram equivalentes e o resto que a fonte não tem é retirado.
 */
const TROCAS: Record<string, string> = { "≥": ">=", "≤": "<=", "→": "->", "←": "<-", "⇒": "=>", "≠": "!=", "≈": "~", "−": "-", "✓": "", "✔": "", " ": " ", " ": " " };
const WINANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
export const paraPdf = (s: string) =>
  [...s.normalize("NFC")].map((c) => TROCAS[c] ?? c)
    .filter((c) => c.length > 1 || /[\n\t\x20-\x7E\xA0-\xFF]/.test(c) || WINANSI_EXTRA.includes(c)).join("");

export function gerarPdfReuniao({ mes, linhas, por, geradoEm, comprimir = true }: { mes: string; linhas: LinhaReuniao[]; por: "cadeira" | "objetivo"; geradoEm: Date; comprimir?: boolean }): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: comprimir });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14, L = W - M * 2;
  const TOPO = 23, BASE = 17; // área livre nas páginas seguintes, abaixo do cabeçalho curto e acima do rodapé
  const mesTexto = mesPorExtenso(mes);
  let y = M;
  const depois = (folga = 4) => { y = (doc as any).lastAutoTable.finalY + folga; };
  const espaco = (mm: number) => { if (y + mm > H - BASE) { doc.addPage(); y = TOPO + 1; } };
  const fonte = (estilo: "normal" | "bold" | "italic", tam: number, cor: Cor) => doc.setFont("helvetica", estilo).setFontSize(tam).setTextColor(...cor);
  const texto = (t: string, x: number, yy: number, o?: { align?: "left" | "right" | "center"; maxWidth?: number }) => doc.text(paraPdf(t), x, yy, o);
  const limpar = (d: CellHookData) => { d.cell.text = d.cell.text.map(paraPdf); };
  const base = {
    margin: { left: M, right: M, top: TOPO, bottom: BASE },
    styles: { font: "helvetica", fontSize: 8.5, textColor: GRAFITE, cellPadding: 2, overflow: "linebreak" as const, valign: "top" as const, lineColor: LINHA, lineWidth: 0.2 },
    headStyles: { fillColor: FUNDO, textColor: CINZA2, fontStyle: "bold" as const, fontSize: 7 },
    didParseCell: limpar,
  };

  // ------------------------------------------------------------------ cabeçalho da primeira página
  const altLogo = 10;
  doc.addImage(MARCA_LM_PNG, "PNG", M, y, altLogo * MARCA_LM_PROPORCAO, altLogo);
  fonte("bold", 7, VERMELHO);
  texto("GESTÃO ESTRATÉGICA  ·  ROTINA SEMANAL", M, y + altLogo + 5);
  const quadro: [string, string][] = [
    ["MÊS", mesTexto],
    ["AGRUPADO POR", por === "cadeira" ? "Cadeira" : "Objetivo"],
    ["GERADO EM", geradoEm.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })],
  ];
  const qR = 25, qV = 36, qH = 5.6, qX = W - M - qR - qV;
  doc.setDrawColor(...LINHA).setLineWidth(0.2);
  quadro.forEach(([rot, val], i) => {
    const qy = y + i * qH;
    doc.setFillColor(...FUNDO).rect(qX, qy, qR, qH, "FD");
    doc.rect(qX + qR, qy, qV, qH, "S");
    fonte("bold", 6.3, CINZA2); texto(rot, qX + 2, qy + 3.8);
    fonte("normal", 8, GRAFITE); texto(val, qX + qR + 2, qy + 3.9);
  });
  y += 20;
  doc.setFillColor(...VERMELHO).rect(M, y, L, 0.9, "F");
  y += 10;
  fonte("bold", 19, GRAFITE); texto("REUNIÃO MENSAL DE RESULTADOS", M, y);
  y += 6.5;
  fonte("normal", 9.5, CINZA2); texto(`${mesTexto}  ·  indicadores fora da meta e a análise de cada diretor`, M, y);
  y += 7;

  // ------------------------------------------------------------------ resumo em blocos
  const r = resumoReuniao(linhas);
  const blocos: [string, number, Cor, Cor][] = [
    ["VERMELHOS", r.vermelho, VERMELHO, VERMELHO],
    ["AMARELOS", r.amarelo, AMARELO, AMARELO],
    ["NA META", r.verde, VERDE, VERDE],
    ["COM ANÁLISE", r.comAnalise, GRAFITE, CINZA1],
    ["INCOMPLETA", r.incompleta, GRAFITE, CINZA1],
    ["SEM ANÁLISE", r.semAnalise, r.semAnalise ? VERMELHO : GRAFITE, CINZA1],
  ];
  const gap = 3, bw = (L - gap * (blocos.length - 1)) / blocos.length, bh = 17;
  blocos.forEach(([rot, n, corN, corBarra], i) => {
    const bx = M + i * (bw + gap);
    doc.setDrawColor(...LINHA).setLineWidth(0.2).rect(bx, y, bw, bh, "S");
    doc.setFillColor(...corBarra).rect(bx, y, bw, 1, "F");
    fonte("bold", 17, corN); texto(String(n), bx + 3, y + 10);
    fonte("bold", 6.3, CINZA2); texto(rot, bx + 3, y + 14.5);
  });
  y += bh + 9;

  // ------------------------------------------------------------------ seções
  let secao = 0;
  const tituloSecao = (t: string) => {
    espaco(24);
    secao += 1;
    doc.setFillColor(...VERMELHO).roundedRect(M, y - 4.3, 5.6, 5.6, 0.8, 0.8, "F");
    fonte("bold", 8.5, [255, 255, 255]); texto(String(secao), M + 2.8, y - 0.3, { align: "center" });
    fonte("bold", 11, GRAFITE); texto(t.toUpperCase(), M + 8, y);
    doc.setDrawColor(...LINHA).setLineWidth(0.2).line(M, y + 2.6, W - M, y + 2.6);
    y += 8.5;
  };
  const tituloGrupo = (t: string) => {
    espaco(22);
    doc.setFillColor(...VERMELHO).rect(M, y - 3.4, 1.1, 4.3, "F");
    fonte("bold", 10, GRAFITE); texto(t, M + 3.2, y, { maxWidth: L - 4 });
    y += 4;
  };

  const vermelhos = agrupar(linhas.filter((l) => l.cor === "vermelho"), por);
  tituloSecao("Vermelhos");
  if (!vermelhos.length) { fonte("italic", 9.5, CINZA2); texto("Nenhum indicador vermelho neste mês.", M, y); y += 9; }
  let item = 0;
  for (const g of vermelhos) {
    tituloGrupo(g.titulo);
    for (const l of g.linhas) {
      item += 1;
      const numero = String(item).padStart(2, "0");
      const outro = por === "cadeira" ? l.objetivo : l.cadeira;
      const marcas = [l.critico && "DESVIO CRÍTICO", l.estado === "incompleta" && "ANÁLISE INCOMPLETA"].filter(Boolean).join("  ·  ");
      const corpo = l.estado === "sem"
        ? [[{ content: "ANÁLISE" }, { content: "Sem análise", styles: { fontStyle: "italic" as const, textColor: CINZA1 } }]]
        : [["CAUSA", l.analise?.causa || "não informado"], ["IMPACTO", l.analise?.impacto || "não informado"], ["AÇÃO", [l.analise?.acao || "não informado", ...detalhesAcao(l.analise)].join("\n")]];
      espaco(28);
      autoTable(doc, {
        ...base, startY: y, theme: "plain", rowPageBreak: "auto", tableLineColor: LINHA, tableLineWidth: 0.25,
        head: [
          [{ content: l.nome, colSpan: 2, styles: { fontSize: 9.5, textColor: GRAFITE, cellPadding: { left: 11.5, top: 2.6, right: marcas ? 44 : 3, bottom: 0.6 } } }],
          [{ content: `Meta ${metaTexto(l)}  ·  ${resultadoTexto(l)}  ·  ${outro}`, colSpan: 2, styles: { fontStyle: "normal", fontSize: 8, textColor: CINZA2, cellPadding: { left: 11.5, top: 0.4, right: 3, bottom: 2.4 } } }],
        ],
        body: corpo,
        headStyles: { ...base.headStyles, lineWidth: 0 },
        columnStyles: { 0: { cellWidth: 24, fontStyle: "bold", fontSize: 6.6, textColor: CINZA2, cellPadding: { left: 3, top: 2.4, right: 1, bottom: 2 } }, 1: { cellPadding: { left: 1, top: 2, right: 3, bottom: 2 } } },
        willDrawCell: (d) => { if (d.section === "body") d.cell.styles.lineWidth = 0; },
        didDrawCell: (d) => {
          if (d.section === "head" && d.row.index === 0 && d.column.index === 0) {
            doc.setFillColor(...VERMELHO).roundedRect(d.cell.x + 2.6, d.cell.y + 2.1, 7, 4.6, 0.7, 0.7, "F");
            fonte("bold", 7.5, [255, 255, 255]); doc.text(numero, d.cell.x + 6.1, d.cell.y + 5.3, { align: "center" });
            if (marcas) { fonte("bold", 6.8, VERMELHO); texto(marcas, d.cell.x + d.cell.width - 3, d.cell.y + 5.3, { align: "right" }); }
          }
          if (d.section === "body" && d.column.index === 0) doc.setDrawColor(...LINHA).setLineWidth(0.2).line(M, d.cell.y, W - M, d.cell.y);
        },
      });
      depois(4.5);
    }
    y += 1.5;
  }

  const tabela = (nome: string, cab: string[], corpo: string[][], larguras: Record<number, number>) => {
    if (!corpo.length) return;
    tituloSecao(nome);
    autoTable(doc, { ...base, startY: y, theme: "grid", head: [cab.map((c) => c.toUpperCase())], body: corpo,
      columnStyles: Object.fromEntries(Object.entries(larguras).map(([k, v]) => [k, { cellWidth: v }])) });
    depois(9);
  };
  const amarelos = agrupar(linhas.filter((l) => l.cor === "amarelo"), por);
  tabela("Amarelos", ["Indicador", por === "cadeira" ? "Cadeira" : "Objetivo", "Meta", "Realizado"],
    amarelos.flatMap((g) => g.linhas.map((l) => [l.nome, g.titulo, metaTexto(l), resultadoTexto(l).replace(/^realizado /, "")])), { 1: 38, 2: 28, 3: 32 });

  tabela("Falta preencher", ["Cadeira", "Sem número no mês", "Vermelho sem análise completa"],
    faltaPreencher(linhas).map((f) => [f.cadeira, f.semNumero.join("\n") || "—", f.semAnalise.join("\n") || "—"]), { 0: 32 });

  // ------------------------------------------------------------------ cabeçalho curto e rodapé em todas as páginas
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    if (p > 1) {
      doc.addImage(MARCA_LM_PNG, "PNG", M, 9, 5.2 * MARCA_LM_PROPORCAO, 5.2);
      fonte("bold", 7.5, CINZA2); texto(`REUNIÃO MENSAL DE RESULTADOS  ·  ${mesTexto.toUpperCase()}`, W - M, 13, { align: "right" });
      doc.setFillColor(...VERMELHO).rect(M, 17, L, 0.5, "F");
    }
    doc.setDrawColor(...LINHA).setLineWidth(0.2).line(M, H - 11.5, W - M, H - 11.5);
    fonte("normal", 7, CINZA1);
    texto(`Liberdade Médica  ·  Gestão Estratégica  ·  Reunião Mensal  ·  ${mesTexto}  ·  números do app no momento em que o PDF foi gerado`, M, H - 7.5);
    fonte("bold", 7, CINZA2); texto(`Página ${p} de ${n}`, W - M, H - 7.5, { align: "right" });
  }
  return doc;
}
