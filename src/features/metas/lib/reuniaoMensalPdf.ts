/** PDF da Reunião Mensal de Resultados, na mesma ordem da tela. É o registro da edição: os números não são congelados no banco. */
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { fmtData, fmtNum } from "@/hooks/useMetasBase";
import { agrupar, faltaPreencher, resumoReuniao, type LinhaReuniao } from "@/features/metas/lib/reuniaoMensal";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const mesPorExtenso = (mes: string) => `${MESES[Number(mes.slice(5)) - 1]}/${mes.slice(0, 4)}`;
export const nomePdfReuniao = (mes: string) => `reuniao-mensal-${mes}.pdf`;
export const fmtDif = (d: number | null) => (d == null ? "" : `${d > 0 ? "+" : ""}${(d * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);
export const metaTexto = (l: LinhaReuniao) => (l.meta == null ? "sem meta em número" : `${fmtNum(l.meta)}${l.unidade ? ` ${l.unidade}` : ""}`);
const realizado = (l: LinhaReuniao) => `${l.realizadoTexto}${l.difPct == null ? "" : ` (${fmtDif(l.difPct)})`}`;

/** Ação com responsável, prazo e "o plano foi executado?" quando existirem. */
function acaoTexto(l: LinhaReuniao) {
  const a = l.analise; if (!a) return "";
  return [a.acao || "não informado", a.responsavel && `Responsável: ${a.responsavel}`, a.prazo && `Prazo: ${/^\d{4}-\d\d-\d\d$/.test(a.prazo) ? fmtData(a.prazo) : a.prazo}`,
    a.planoExecutado && `O plano foi executado? ${a.planoExecutado}`].filter(Boolean).join("\n");
}

export function gerarPdfReuniao({ mes, linhas, por, geradoEm, comprimir = true }: { mes: string; linhas: LinhaReuniao[]; por: "cadeira" | "objetivo"; geradoEm: Date; comprimir?: boolean }): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: comprimir });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14;
  let y = M + 2;
  const depois = () => { y = (doc as any).lastAutoTable.finalY + 5; };
  const espaco = (mm: number) => { if (y + mm > H - M) { doc.addPage(); y = M + 2; } };
  const titulo = (t: string, tam = 11) => { espaco(22); doc.setFont("helvetica", "bold").setFontSize(tam).setTextColor(30); const q = doc.splitTextToSize(t, W - M * 2); doc.text(q, M, y); y += q.length * (tam * 0.45) + 1; };

  titulo(`Reunião Mensal de Resultados · ${mesPorExtenso(mes)}`, 15);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(100);
  doc.text(`Gerado em ${geradoEm.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}`, M, y); y += 5;
  const r = resumoReuniao(linhas);
  const cab = { theme: "grid" as const, margin: { left: M, right: M, bottom: M }, styles: { fontSize: 9, cellPadding: 1.8, overflow: "linebreak" as const, valign: "top" as const }, headStyles: { fillColor: [243, 244, 246] as [number, number, number], textColor: 30 } };
  autoTable(doc, { ...cab, startY: y, head: [["Vermelhos", "Amarelos", "Na meta", "Com análise", "Incompleta", "Sem análise"]],
    body: [[r.vermelho, r.amarelo, r.verde, r.comAnalise, r.incompleta, r.semAnalise].map(String)], styles: { ...cab.styles, halign: "center" } });
  depois();

  const vermelhos = agrupar(linhas.filter((l) => l.cor === "vermelho"), por);
  titulo("Vermelhos", 13);
  if (!vermelhos.length) { doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60); doc.text("Nenhum indicador vermelho neste mês.", M, y); y += 7; }
  for (const g of vermelhos) {
    titulo(g.titulo);
    for (const l of g.linhas) {
      const corpo = l.estado === "sem" ? [["Análise", "Sem análise"]]
        : [["Causa", l.analise?.causa || "não informado"], ["Impacto", l.analise?.impacto || "não informado"], ["Ação", acaoTexto(l)]];
      const outro = por === "cadeira" ? l.objetivo : l.cadeira;
      espaco(26);
      autoTable(doc, { ...cab, startY: y, rowPageBreak: "auto",
        head: [[{ content: `${l.nome}${l.critico ? " · desvio crítico" : ""}${l.estado === "incompleta" ? " · análise incompleta" : ""}\nMeta ${metaTexto(l)} · Realizado ${realizado(l)} · ${outro}`, colSpan: 2 }]],
        body: corpo, headStyles: { fillColor: [253, 236, 236], textColor: 40 }, columnStyles: { 0: { cellWidth: 22, fontStyle: "bold" } } });
      depois();
    }
  }

  const tabela = (nome: string, ls: LinhaReuniao[]) => {
    if (!ls.length) return;
    titulo(nome, 13);
    autoTable(doc, { ...cab, startY: y, head: [["Indicador", por === "cadeira" ? "Cadeira" : "Objetivo", "Meta", "Realizado"]],
      body: agrupar(ls, por).flatMap((g) => g.linhas.map((l) => [l.nome, g.titulo, metaTexto(l), realizado(l)])) });
    depois();
  };
  tabela("Amarelos", linhas.filter((l) => l.cor === "amarelo"));

  const falta = faltaPreencher(linhas);
  if (falta.length) {
    titulo("Falta preencher", 13);
    autoTable(doc, { ...cab, startY: y, head: [["Cadeira", "Sem número", "Vermelho sem análise completa"]], body: falta.map((f) => [f.cadeira, f.semNumero.join("\n"), f.semAnalise.join("\n")]) });
    depois();
  }

  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) { doc.setPage(p); doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(120); doc.text(`Página ${p} de ${n}`, W - M, H - 6, { align: "right" }); }
  return doc;
}
