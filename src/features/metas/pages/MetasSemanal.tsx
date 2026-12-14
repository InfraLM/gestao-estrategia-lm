import { useEffect, useMemo, useRef, useState } from "react";
import { TituloComAjuda } from "@/components/ajuda/Explicacao";
import { doMapaArvore } from "@/lib/bscRev03";
import { useBaseOrganizacional } from '@/hooks/useBaseOrganizacional';
import { nomeVinculado } from '@/lib/baseOrganizacional';
import { useTransparencia, AvisoTransparencia } from "@/features/metas/hooks/useTransparencia";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ArrowRight, ArrowLeft, Send, ListChecks } from "lucide-react";
import { FormField } from "@/components/FormField";
import { SaveFeedback, SaveState } from "@/components/SaveFeedback";
import { exclusiveAction } from "@/lib/exclusiveAction";
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMetasBase, statusEfetivo, STATUS_INI, fmtNum, MESES_2S26 } from "@/hooks/useMetasBase";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import ImpedimentosRecebidos from "@/features/metas/components/ImpedimentosRecebidos";
import { Impedimento, devidoImpedimento, respostaCompleta } from "@/features/metas/lib/impedimentos";
import PendenciasComites from "@/features/metas/components/PendenciasComites";
import AcoesEntregaCheckout, { FonteSelect } from "@/components/AcoesEntregaCheckout";
import { projetosDaCadeira } from "@/lib/projetosGestao";
import { filtrarHerdadasJanela } from "@/lib/acoesEntrega";
import { puxarAcao } from "@/lib/governancaPendencias";
import {
  CheckinV2, CheckoutV2, Entrega as EntregaV2, KpiResposta, KpiRetrato, Pendencia, Prioridade as PrioridadeV2, Responsavel,
  LIMITE_TEXTO, addDias, alternar, confirmarNoAlvo, entregasDePrioridades, idadeSemanas, mesclarHerdadas, montarRetrato, NO_ALVO, noAlvoKpi,
  normalizarCheckin, normalizarCheckout, novoId, pendenciasCheckin, pendenciasCheckout, periodoSemana, prioridadesHerdadas,
  respostaVazia, riscoAberto, semEmail, cicloPadrao, ciclosDisponiveis, semanaCheckout, competenciaDaSemana, ultimaSituacao,
} from "@/lib/rotinaSemanal";
import { avaliarKpiBsc, AVALIACAO_LBL } from "@/lib/avaliacaoBsc";
import VinculosAcao, { ProjetoLite } from "@/features/metas/components/VinculosAcao";
import { prazoCiclo, seloCiclo, atasAnteriores, AtaStatus, vinculosParaGravar, normalizarVinculos, responsavelOk, preencherDoLancamento, lancamentoDoMes, valorParaTexto, semMarcaDoLancamento, type LancamentoMes, type CampoDoLancamento } from "@/lib/rotinaSemanal";
import { useAvaliacoesBsc } from "@/hooks/useAvaliacoesBsc";
import rev02 from "@/data/bscRev02.json";
import { CartaoConformidade } from "@/features/metas/components/Conformidade";
import { calcularCompletude } from "@/features/metas/lib/conformidade";
import { avaliarPorTipo, apontamentoMaisRecente, TIPO_LBL, STATUS_ENTREGA_LBL } from "@/lib/avaliacaoBsc";
import StatusReportCiclo, { ResumoSR } from "@/features/metas/components/StatusReportCiclo";
import { ultimoCicloDoMes } from "@/lib/projetosGestao";
import EntregasExtras from '@/features/metas/components/EntregasExtras';
import { semanaLink } from '@/lib/avisosCiclo';
import { sugerirDesvio } from '@/features/metas/lib/dashboardRotina';
import { INICIO_FREQUENCIA, periodoApontamento, resumoFrequencia } from '@/lib/frequenciaApontamento';
import { TextoResumido, PassosCiclo, BlocoFarol, BlocoPergunta, CabecalhoPergunta, EntregueOuAberto } from '@/features/metas/components/GuiaCicloSemanal';
import { useFarolDaCadeira } from '@/features/metas/hooks/useFarolDaCadeira';
import { cn } from '@/lib/utils';
import { pendenciasPorSecao, rotuloContador, faltaTexto, usaVisualNovo, passosDoCiclo, passoDaSecao, pendenciasPorPasso, mesclarJustificativas, pendenciasFarol, pendenciaListaFarol, secaoDaPendencia, PASSO_LBL, estadoDaEntrega, statusDoEstado, fonteDaPrioridade, vinculosDaFonte, rotulosDosVinculos, avisoQuemPrecisaAgir, type PassoCiclo } from '@/features/metas/lib/guiaSemanal';

const db = supabase as any;
export type Prioridade = PrioridadeV2;
export type CheckinConteudo = CheckinV2;
export type Entrega = EntregaV2;
export type KpiSituacao = { indicador_id: string; valor: string; situacao: "no_trilho" | "atencao" | "fora" | ""; comentario: string };
export const SITUACAO_LBL: Record<string, string> = { no_trilho: "No trilho", atencao: "Atenção", fora: "Fora do trilho" };
export type CheckoutConteudo = CheckoutV2;
export const ENTREGA_LBL: Record<string, string> = { entregue: "Entregue", parcial: "Parcial", nao_entregue: "Não entregue", cancelado: "Cancelado" };
const TIPO_RISCO: Record<string, string> = { risco: "Risco", impedimento: "Impedimento", decisao: "Decisão pendente" };
const ORIGEM_LBL: Record<string, string> = { bsc: "BSC", okr: "KR", cesta: "Cesta" };

export function segunda(d = new Date()) {
  const x = new Date(d); x.setHours(12); const w = (x.getDay() + 6) % 7; x.setDate(x.getDate() - w);
  return x.toISOString().slice(0, 10);
}
/** Prazo único do ciclo (segunda 23h59, São Paulo). `semana` é a semana do registro: check-in = S; checkout = S−7. */
export function prazoDe(semana: string, tipo: string) {
  return prazoCiclo(tipo === "checkin" ? semana : addDias(semana, 7));
}
const fmtSem = (s: string) => new Date(s + "T12:00").toLocaleDateString("pt-BR");
const pct = (v: number | null) => (v == null ? "—" : `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`);
const novaPri = (): PrioridadeV2 => ({ id: novoId(), titulo: "", iniciativa_id: "", resultado: "", prazo: "", responsavel: { tipo: "eu" }, vinculos: { bsc: [], kr: [], cesta: [], projetos: [] } });
const irPara = (id: string) => {
  const el = document.getElementById(id) ?? document.getElementById("bloco-prioridades");
  if (!el) return;
  el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  if (!el.matches("input, textarea, button, select")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
};
type Tipo = "checkin" | "checkout";
type Salvo = SaveState;

export default function MetasSemanal() {
  const org = useBaseOrganizacional();
  const transp = useTransparencia();
  const b = useMetasBase();
  const access = useModuleAccess();
  const [cad, setCad] = useState<string>("");
  const [sem, setSem] = useState(() => semanaLink(new URLSearchParams(window.location.search).get("semana")) ?? cicloPadrao());
  const semOut = semanaCheckout(sem);
  const semDe = (t: Tipo) => (t === "checkin" ? sem : semOut);
  const [cinOut, setCinOut] = useState<CheckinV2>(normalizarCheckin(null));
  const [arvore, setArvore] = useState<{ mapa: Record<string, string>; data: string | null }>({ mapa: {}, data: null });
  const [rows, setRows] = useState<any[]>([]);
  const [hist, setHist] = useState<any[]>([]);
  const [ci, setCiRaw] = useState<CheckinV2>(normalizarCheckin(null));
  const [co, setCoRaw] = useState<CheckoutV2>(normalizarCheckout(null));
  const [riscos, setRiscos] = useState<any[]>([]);
  const [impedimentos, setImpedimentos] = useState<Impedimento[]>([]);
  const [erroImpedimentos, setErroImpedimentos] = useState(false);
  const carregarImpedimentos = async () => {
    if (!cad) return;
    const { data, error } = await db.rpc("rotina_impedimentos_ciclo", { _cadeira: cad, _ciclo: sem });
    setErroImpedimentos(!!error); setImpedimentos(data ?? []);
  };
  useEffect(() => { void carregarImpedimentos(); }, [cad, sem]);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("impedimento");
    if (id && impedimentos.some(r=>r.id===id)) document.getElementById(`impedimento-${id}`)?.scrollIntoView({block:"center"});
  }, [impedimentos]);
  const [contatos, setContatos] = useState<any[]>([]);
  const [projetos, setProjetos] = useState<ProjetoLite[]>([]);
  const [apoioCad, setApoioCad] = useState<{ projeto_id: string; cadeira_id: string }[]>([]);
  const [todosKpis, setTodosKpis] = useState<KpiRetrato[]>([]);
  /** Lançamentos do Lançar mês dos KPIs do retrato: preenchem o check-in e entram na avaliação (cr15). */
  const [lancs, setLancs] = useState<LancamentoMes[]>([]);
  const [desvioEscolha, setDesvioEscolha] = useState(false);
  const [outrosAberto, setOutrosAberto] = useState(false);
  const [outrosBusca, setOutrosBusca] = useState("");
  const [outrosSel, setOutrosSel] = useState<string[]>([]);
  const [lideres, setLideres] = useState<{ id: string; nome: string; ocupante_nome: string | null }[]>([]);
  const [salvo, setSalvo] = useState<Salvo>({ estado: "ocioso" });
  useUnsavedChanges(['alterado','salvando','erro'].includes(salvo.estado));
  const [enviando, setEnviando] = useState(false);
  const sendOnce = useRef(exclusiveAction());
  const riskOnce = useRef(exclusiveAction());
  const [registrandoRisco, setRegistrandoRisco] = useState(false);
  const [riscoBusy, setRiscoBusy] = useState<string | null>(null);
  const riskStatusOnce = useRef(exclusiveAction());
  const [tocados, setTocados] = useState<Set<string>>(() => new Set());
  const [secao, setSecao] = useState("bloco-kpis");
  const [aba, setAba] = useState<Tipo>("checkout");
  // Painel de conformidade fica em aba própria para não tirar o foco da resposta do diretor.
  const [vista, setVista] = useState<"formulario" | "painel">("formulario");
  // Formulário em passos (visual novo): começa no passo dos indicadores fora da meta; sem ele, cai no primeiro passo existente.
  const [passo, setPasso] = useState<PassoCiclo>("farol");
  const ciRef = useRef(ci); const coRef = useRef(co);
  const sujo = useRef<Record<Tipo, boolean>>({ checkin: false, checkout: false });
  const gravando = useRef(false); const repetir = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const chaveLocal = (t: Tipo) => `rotina:${cad}:${semDe(t)}:${t}`;

  useEffect(() => { if (!cad && !b.loading) setCad(b.minhaCadeira ?? b.cadeiras.find((c) => c.ativo)?.id ?? ""); }, [b.loading]);
  const podeEditar = access.canWrite("rotina") && (b.isGovernanca || (!!cad && b.minhaCadeira === cad));
  const comp = competenciaDaSemana(semOut);
  const competencia = MESES_2S26.includes(comp) ? comp : null;
  const avalCad = useAvaliacoesBsc(competencia, cad ? [cad] : []);
  const mesSR = ultimoCicloDoMes(sem);
  const [resumoSR, setResumoSR] = useState<ResumoSR>({ total: 0, completos: 0, pendentes: [] });

  const flushRef = useRef<() => void>(() => {});
  const rowsRef = useRef<any[]>([]); rowsRef.current = rows;
  const agendar = () => { clearTimeout(timer.current); timer.current = setTimeout(() => flushRef.current(), 1000); };
  const setCi = (x: CheckinV2) => { setCiRaw(x); ciRef.current = x; sujo.current.checkin = true; localStorage.setItem(chaveLocal("checkin"), JSON.stringify(x)); setSalvo({ estado: "alterado" }); agendar(); };
  const setCo = (x: CheckoutV2) => { setCoRaw(x); coRef.current = x; sujo.current.checkout = true; localStorage.setItem(chaveLocal("checkout"), JSON.stringify(x)); setSalvo({ estado: "alterado" }); agendar(); };

  const load = async () => {
    if (!cad) return;
    clearTimeout(timer.current); sujo.current = { checkin: false, checkout: false };
    const [{ data }, { data: rs }, { data: cts }, { data: reg }, { data: arv }, { data: prj }, { data: cg }, { data: indsRev }, { data: apoioRows }] = await Promise.all([
      // Todo o histórico da cadeira: prioridades em aberto empilham de todas as semanas.
      db.from("mt_checkins").select("*").eq("cadeira_id", cad).lte("semana", sem),
      db.from("mt_rotina_riscos").select("*").eq("cadeira_id", cad).order("created_at"),
      db.from("mt_rotina_contatos").select("*").eq("cadeira_id", cad),
      db.from("mt_parametros").select("valor").eq("chave", "regua").maybeSingle(),
      db.from("conteudo_editavel").select("valor,updated_at").eq("chave", "bsc.rev02").maybeSingle(),
      db.from("projetos").select("id,codigo,nome,objetivos,krs,cadeira_id").order("codigo"),
      db.from("org_organograma_cargos").select("id").eq("mt_cadeira_id", cad).eq("ativo", true),
      db.from("mt_indicadores").select("nome,nome_anterior").eq("origem", "bsc").not("nome_anterior", "is", null),
      db.from("projeto_cadeiras_apoio").select("projeto_id,cadeira_id").eq("cadeira_id", cad),
    ]);
    setProjetos(prj ?? []); setApoioCad(apoioRows ?? []);
    const ids = (cg ?? []).map((x: any) => x.id);
    if (ids.length) { const { data: f } = await db.from("org_organograma_cargos").select("id,nome,ocupante_nome").in("parent_id", ids).eq("ativo", true).order("ordem"); setLideres(f ?? []); } else setLideres([]);
    const mapa: Record<string, string> = {};
    for (const o of ((arv?.valor ?? rev02) as any[])) for (const k of o.kpis ?? []) if (k.situacaoAtual) mapa[String(k.kpi).trim()] = k.situacaoAtual;
    for (const i of indsRev ?? []) { const v = doMapaArvore(mapa, i); if (v && !mapa[String(i.nome).trim()]) mapa[String(i.nome).trim()] = v; }
    setArvore({ mapa, data: arv?.updated_at ?? null });
    const atual = (data ?? []).filter((r: any) => (r.semana === sem && r.tipo === "checkin") || (r.semana === semOut && r.tipo === "checkout"));
    setRows(atual); setHist(data ?? []); setRiscos(rs ?? []); setContatos(cts ?? []);
    const comEmail = (x: any) => x == null ? x : JSON.parse(JSON.stringify(x), (_k, v) => (v && v.tipo === "externo" && v.contato_id ? { ...v, email: (cts ?? []).find((c: any) => c.id === v.contato_id)?.email ?? "" } : v));
    const local = (t: Tipo) => { try { const s = localStorage.getItem(`rotina:${cad}:${t === "checkin" ? sem : semOut}:${t}`); return s ? JSON.parse(s) : null; } catch { return null; } };
    const rIn = atual.find((r: any) => r.tipo === "checkin"); const rOut = atual.find((r: any) => r.tipo === "checkout");
    const lin = local("checkin"), lout = local("checkout");
    const cin = normalizarCheckin(comEmail(lin ?? rIn?.conteudo));
    let cout = normalizarCheckout(comEmail(lout ?? rOut?.conteudo));
    const rInOut = (data ?? []).find((r: any) => r.semana === semOut && r.tipo === "checkin");
    const cOut = normalizarCheckin(rInOut?.conteudo); setCinOut(cOut);
    if (!cout.entregas.length) cout.entregas = entregasDePrioridades(cOut.prioridades);
    const { data: gest } = await db.from("rotina_pendencias_gestao").select("tipo,item_ref,cadeira_id,reativada_ciclo,baixada_em").eq("tipo", "prioridade");
    // Janela de 3 meses: prioridades mais antigas ficam na lista da Governança (não empilham nem contam na completude).
    cout.entregas = filtrarHerdadasJanela(mesclarHerdadas(cout.entregas, prioridadesHerdadas(data ?? [], semOut)), sem, gest ?? []);
    if (!cout.envio_token) cout.envio_token = novoId();
    if (!cout.atas?.length) cout.atas = atasAnteriores(data ?? [], semOut);
    // Números ao vivo até o primeiro envio; depois ficam os gravados no envio.
    if (!cout.primeiro_envio_em) {
      if (sem >= INICIO_FREQUENCIA) {
        const [devidos, todos] = await Promise.all([db.rpc('rotina_retrato_ciclo', {_cadeira:cad,_ciclo:sem}),db.rpc('rotina_retrato_ciclo', {_cadeira:cad,_ciclo:sem,_incluir_fora:true})]);
        if(devidos.error || todos.error) { toast.error('Não foi possível carregar o calendário dos KPIs'); return; }
        const montar = (base:any[]) => montarRetrato(base.map(k=>({...k,periodo_label:periodoApontamento(k,sem,k.desvio_critico).label})), competencia,reg?.valor?.faixas);
        setTodosKpis(montar(todos.data??[]));
        const extras=(cout.kpis_retrato??[]).filter(k=>cout.kpis_resposta.some(r=>r.indicador_id===k.indicador_id&&(r.desvio_critico||r.voluntario)));
        const atuais=montar(devidos.data??[]);
        cout.kpis_retrato=[...atuais,...extras.filter(k=>!atuais.some(a=>a.indicador_id===k.indicador_id))];
      } else {
        const { data: base } = await db.rpc("rotina_retrato", { _cadeira: cad, _comp: competencia ?? comp });
        cout.kpis_retrato = montarRetrato(base ?? [], competencia, reg?.valor?.faixas);
        setTodosKpis([]);
      }
    }
    // Lançar mês: o diretor não digita de novo o que já foi lançado (valor do desvio, declaração S, status E).
    const idsRetrato = (cout.kpis_retrato ?? []).map((k) => k.indicador_id);
    let lancsMes: LancamentoMes[] = [];
    if (idsRetrato.length) {
      const { data: ls, error: erroLanc } = await db.from("mt_lancamentos")
        .select("indicador_id,competencia,revisao,valor,sem_medicao,declaracao,justificativa,status_entrega,avanco_pct,updated_at,analise_snapshot")
        .in("indicador_id", idsRetrato);
      if (!erroLanc) lancsMes = (ls ?? []) as LancamentoMes[]; // falha aqui só deixa de preencher
    }
    setLancs(lancsMes);
    if (!cout.primeiro_envio_em && lancsMes.length) cout.kpis_resposta = preencherDoLancamento(cout.kpis_retrato ?? [], cout.kpis_resposta, lancsMes, sem);
    setCiRaw(cin); ciRef.current = cin; setCoRaw(cout); coRef.current = cout;
    if (lin) sujo.current.checkin = true;
    if (lout) sujo.current.checkout = true;
    if (sujo.current.checkin || sujo.current.checkout) agendar();
    setSalvo({ estado: "ocioso" }); setTocados(new Set());
  };
  useEffect(() => { load(); }, [cad, sem, podeEditar]);

  /** Grava contatos externos (e-mail fica só na tabela protegida) e devolve conteúdo sem e-mail. */
  const prepararContatos = async (conteudo: any) => {
    const lista = [...contatos]; const visita = async (v: any): Promise<any> => {
      if (Array.isArray(v)) { const o = []; for (const x of v) o.push(await visita(x)); return o; }
      if (v && typeof v === "object") {
        const o: any = {}; for (const k of Object.keys(v)) o[k] = await visita(v[k]);
        if (o.tipo === "externo" && o.nome?.trim() && o.email?.trim()) {
          const email = o.email.trim().toLowerCase();
          let c = lista.find((x) => x.email.toLowerCase() === email && x.nome === o.nome.trim());
          if (!c) { const { data, error } = await db.from("mt_rotina_contatos").insert({ cadeira_id: cad, nome: o.nome.trim(), email, criado_por: b.user?.id }).select().single(); if (error) throw error; c = data; lista.push(c); }
          o.contato_id = c.id;
        }
        return o;
      }
      return v;
    };
    const r = await visita(conteudo); setContatos(lista); return semEmail(r);
  };

  const gravar = async (tipo: Tipo, extra: any = {}, conteudoOverride?: any) => {
    const conteudo = await prepararContatos(conteudoOverride ?? (tipo === "checkin" ? ciRef.current : coRef.current));
    const atual = rowsRef.current.find((r) => r.tipo === tipo);
    const payload: any = { cadeira_id: cad, semana: semDe(tipo), tipo, conteudo, status: atual?.status ?? "rascunho", ...extra };
    const { data, error } = await db.from("mt_checkins").upsert(payload, { onConflict: "cadeira_id,semana,tipo" }).select().single();
    if (error) throw error;
    rowsRef.current = [...rowsRef.current.filter((r) => r.tipo !== tipo), data]; setRows(rowsRef.current);
    localStorage.removeItem(chaveLocal(tipo));
  };

  const flush = async () => {
    if (!podeEditar || !cad) return;
    if (gravando.current) { repetir.current = true; return; }
    const tipos = (["checkin", "checkout"] as Tipo[]).filter((t) => sujo.current[t]);
    if (!tipos.length) return;
    gravando.current = true; setSalvo({ estado: "salvando" });
    try {
      for (const t of tipos) { sujo.current[t] = false; await gravar(t); }
      setSalvo({ estado: "salvo", em: new Date() });
    } catch (e: any) {
      tipos.forEach((t) => (sujo.current[t] = true));
      setSalvo({ estado: "erro", erro: e?.message ?? "Falha de rede" });
    } finally {
      gravando.current = false;
      if (repetir.current) { repetir.current = false; agendar(); }
    }
  };

  flushRef.current = flush;
  const reaproveitaveis = useMemo(() => {
    const m: Record<string, any[]> = {};
    for (const i of b.iniciativas as any[]) {
      if (i.cadeira_id !== cad || !i.indicador_id || !i.checkin_token || i.checkin_token === co.envio_token || ["concluida", "cancelada"].includes(i.status)) continue;
      (m[i.indicador_id] ??= []).push(i);
    }
    return m;
  }, [b.iniciativas, cad, co.envio_token]);
  // Visual mais didático: só super_admin até a Naira validar; "?visual=atual" mostra o de hoje.
  const visualNovo = usaVisualNovo(access.roles, window.location.search);
  // KPIs vermelhos (obrigatório) e amarelos (opcional) pelo farol, só no visual novo (decisão da Naira, 26/11, d23).
  const farolCad = useFarolDaCadeira(b.indicadores, cad, visualNovo);
  const justFarol = useMemo(() => co.primeiro_envio_em ? (co.farol_justificativas ?? [])
    : mesclarJustificativas(farolCad.itens.filter((it) => !(co.kpis_retrato ?? []).some((r) => r.indicador_id === it.indicador_id && r.desvio_critico)), co.farol_justificativas),
    [farolCad.itens, co.primeiro_envio_em, co.kpis_retrato, co.farol_justificativas]);
  const pendIn = pendenciasCheckin(ci);
  const pendOut = [...pendenciasCheckout(co, reaproveitaveis), ...(visualNovo ? pendenciasFarol(justFarol) : []),
    ...(visualNovo && !co.primeiro_envio_em ? pendenciaListaFarol(farolCad.carregando, farolCad.erro) : []),
    ...impedimentos.filter(r => devidoImpedimento(r, cad, sem) && !respostaCompleta(r.resposta_ciclo)).map(r => ({ campo: `impedimento-${r.id}`, texto: `Impedimento: preencha e salve plano, prazo e status — ${r.descricao}` })),
    ...(erroImpedimentos ? [{campo:"bloco-impedimentos",texto:"Não foi possível carregar os impedimentos recebidos."}] : [])];

  const cadRow = b.cadeiras.find((c) => c.id === cad);
  const diretorNome = cadRow?.diretor_nome ?? b.perfis.find((p) => p.user_id === cadRow?.diretor_user_id)?.display_name ?? "";
  const nomeResp = (r: Responsavel) => r.tipo === "cadeira" ? b.cadeiras.find((c) => c.id === r.cadeira_id)?.nome ?? null
    : r.tipo === "externo" ? r.nome ?? null : r.tipo === 'lider' ? nomeVinculado(r.pessoa_id, r.nome, org.diretorio.pessoas) || null : diretorNome || null;

  /** Envio único do ciclo: checkout (S−7) e check-in (S) gravados juntos, mesmo código e horário. */
  const enviarCiclo = () => sendOnce.current(async () => {
    if (enviando || gravando.current) return;
    if (pendIn.length || pendOut.length) return toast.error("Resolva as pendências antes de enviar.");
    setEnviando(true); clearTimeout(timer.current);
    try {
      const nome = b.perfis.find((p) => p.user_id === b.user?.id)?.display_name ?? b.user?.email ?? null;
      const agora = new Date().toISOString();
      const out: any = { ...coRef.current }; const inn: any = { ...ciRef.current };
      if (!out.primeiro_envio_em) {
        out.kpis_retrato = (out.kpis_retrato ?? []).map((k: KpiRetrato) => ({ ...k, congelado_em: agora }));
        out.completude = calcularCompletude(out, inn, mesSR ? resumoSR : null);
      }
      if (visualNovo && !out.primeiro_envio_em) out.farol_justificativas = justFarol;
      out.primeiro_envio_em ??= agora; inn.primeiro_envio_em ??= agora; inn.envio_token = out.envio_token;
      const resp: KpiResposta[] = [];
      for (const k of out.kpis_resposta as KpiResposta[]) {
        if (k.ok === false && k.plano.trim() && k.vira_iniciativa && !k.iniciativa_criada_id) {
          const ret = out.kpis_retrato?.find((r: KpiRetrato) => r.indicador_id === k.indicador_id);
          const alvo = k.reaproveitar === "sim" ? (k.iniciativa_alvo_id || reaproveitaveis[k.indicador_id]?.[0]?.id) : null;
          const { data, error } = await db.rpc("rotina_criar_iniciativa", {
            _cadeira: cad, _semana: semOut, _token: out.envio_token, _indicador: k.indicador_id,
            _titulo: `${ret?.codigo ?? "KPI"} · ${k.plano.trim().slice(0, 80)}`,
            _comentario: [k.impacto.trim() && `Impacto: ${k.impacto.trim()}`, `Plano: ${k.plano.trim()}`].filter(Boolean).join("\n\n"),
            _prazo: k.prazo || null, _resp_nome: nomeResp(k.responsavel), _status: k.status_ini || "em_andamento", _reaproveitar: alvo,
          });
          if (error) throw error;
          if (k.responsavel.pessoa_id) { const { error: erroPessoa } = await db.rpc('org_iniciativa_vincular', { _iniciativa: data, _pessoa: k.responsavel.pessoa_id }); if (erroPessoa) throw erroPessoa; }
          const vs = vinculosParaGravar(k.vinculos, k.indicador_id);
          if (vs.length) { const { error: e2 } = await db.rpc("rotina_vincular_iniciativa", { _iniciativa: data, _vinculos: vs }); if (e2) throw e2; }
          resp.push({ ...k, iniciativa_criada_id: data });
        } else resp.push(k);
      }
      out.kpis_resposta = resp.map(k=>({...k,periodo_apontado:out.kpis_retrato?.find((r:KpiRetrato)=>r.indicador_id===k.indicador_id)?.competencia}));
      if(sem>=INICIO_FREQUENCIA)out.kpis_resposta=out.kpis_resposta.filter(k=>out.kpis_retrato?.some((r:KpiRetrato)=>r.indicador_id===k.indicador_id));
      for (const e of out.entregas as EntregaV2[]) {
        if (e.iniciativa_id && e.novo_status_ini) await db.from("mt_iniciativas").update({ status: e.novo_status_ini }).eq("id", e.iniciativa_id);
      }
      setCoRaw(out); coRef.current = out; setCiRaw(inn); ciRef.current = inn;
      sujo.current = { checkin: false, checkout: false };
      const extra = { status: "enviado", enviado_por: b.user?.id, enviado_por_nome: nome, enviado_em: agora };
      const [cOut, cIn] = [await prepararContatos(out), await prepararContatos(inn)];
      // Um único comando grava os dois registros: ou os dois ficam enviados, ou nenhum.
      const { data, error } = await db.from("mt_checkins").upsert([
        { cadeira_id: cad, semana: semOut, tipo: "checkout", conteudo: cOut, ...extra },
        { cadeira_id: cad, semana: sem, tipo: "checkin", conteudo: cIn, ...extra },
      ], { onConflict: "cadeira_id,semana,tipo" }).select();
      if (error) throw error;
      rowsRef.current = data; setRows(data);
      await carregarImpedimentos();
      const {data: novosRiscos} = await db.from("mt_rotina_riscos").select("*").eq("cadeira_id",cad).order("created_at"); setRiscos(novosRiscos ?? []);
      localStorage.removeItem(chaveLocal("checkin")); localStorage.removeItem(chaveLocal("checkout"));
      b.reload();
      setSalvo({ estado: "salvo", em: new Date() });
      toast.success("Ciclo enviado à Governança.");
    } catch (e: any) { toast.error(e?.message ?? "Falha ao enviar"); }
    finally { setEnviando(false); }
  });

  // ---------- Riscos ----------
  const [novoRisco, setNovoRisco] = useState({ tipo: "risco", descricao: "", impacto: "", atribuido_cadeira_id: "", prazo_desejado: "" });
  // Visual novo: cadastro fica fechado até a pessoa pedir; "Continua" só marca na tela (não grava nada).
  const [novoRiscoAberto, setNovoRiscoAberto] = useState(false);
  const [riscosContinuam, setRiscosContinuam] = useState<Set<string>>(() => new Set());
  const marcarContinua = (id: string) => setRiscosContinuam(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const registrarRisco = () => riskOnce.current(async () => {
    if (!novoRisco.descricao.trim()) return;
    setRegistrandoRisco(true);
    try {
      const { data, error } = await db.from("mt_rotina_riscos").insert({ cadeira_id: cad, tipo: novoRisco.tipo, descricao: novoRisco.descricao.trim(), semana_criada: sem, criado_por: b.user?.id, impacto: novoRisco.impacto.trim(), atribuido_cadeira_id: novoRisco.atribuido_cadeira_id || null, prazo_desejado: novoRisco.prazo_desejado || null }).select().single();
      if (error) throw error;
      setRiscos(prev => [...prev, data]); setNovoRisco({ tipo: novoRisco.tipo, descricao: "", impacto: "", atribuido_cadeira_id: "", prazo_desejado: "" }); setNovoRiscoAberto(false); void carregarImpedimentos();
      toast.success("Item registrado. Atribuições serão notificadas no envio do ciclo.");
    } catch (e: any) { toast.error(e?.message ?? "Não foi possível registrar o item"); }
    finally { setRegistrandoRisco(false); }
  });
  const mudarRisco = (r: any, resolver: boolean) => riskStatusOnce.current(async () => {
    setRiscoBusy(r.id);
    try {
      const upd = resolver ? { resolvido_em: new Date().toISOString(), resolvido_por: b.user?.id } : { reaberto_em: new Date().toISOString() };
      const { data, error } = await db.from("mt_rotina_riscos").update(upd).eq("id", r.id).select().single();
      if (error) throw error;
      setRiscos(prev => prev.map(x => x.id === r.id ? data : x));
      toast.success(resolver ? "Item resolvido" : "Item reaberto");
    } catch (e: any) { toast.error(e?.message ?? "Não foi possível atualizar o item"); }
    finally { setRiscoBusy(null); }
  });
  const riscosVisiveis = riscos.filter((r) => r.semana_criada <= sem && !r.atribuido_cadeira_id);
  const abertos = riscosVisiveis.filter(riscoAberto); const resolvidos = riscosVisiveis.filter((r) => !riscoAberto(r));

  // ---------- Componentes ----------
  const RespSelect = ({ id, v, on }: { id: string; v: Responsavel; on: (r: Responsavel) => void }) => {
    const val = v.tipo === "cadeira" ? `cad:${v.cadeira_id}` : v.tipo || "eu";
    const pessoasLideres = org.diretorio.pessoas.filter(p => p.ativo && p.cargo_id && lideres.some(l => l.id === p.cargo_id));
    return (
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Diretor responsável: <b className="text-foreground">{diretorNome || "—"}</b></p>
        <Select value={v.tipo === "lider" ? v.pessoa_id ? `pes:${v.pessoa_id}` : `lid:${v.cargo_id ?? v.nome}` : val} disabled={!podeEditar} onValueChange={(x) => {
          if (x.startsWith('pes:')) { const p = pessoasLideres.find(p => p.id === x.slice(4)); if (p) on({ tipo: 'lider', pessoa_id: p.id, cargo_id: p.cargo_id ?? undefined, cadeira_id: p.cadeira_id ?? undefined, nome: p.nome }); return; }
          if (x.startsWith("lid:")) { const l = lideres.find((y) => y.id === x.slice(4)); return on({ tipo: "lider", cargo_id: l?.id, nome: l ? `${l.ocupante_nome || l.nome}${l.ocupante_nome ? ` (${l.nome})` : ""}` : "" }); }
          on(x === "eu" ? { tipo: "eu" } : x === "externo" ? { tipo: "externo", nome: "", email: "" } : { tipo: "cadeira", cadeira_id: x.slice(4) });
        }}>
          <SelectTrigger id={id} aria-label="Responsável pela entrega"><SelectValue placeholder="Responsável pela entrega" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="eu">{diretorNome ? `${diretorNome} (diretor)` : "Diretor da cadeira"}</SelectItem>
            {pessoasLideres.map(p => <SelectItem key={p.id} value={`pes:${p.id}`}>{p.nome} · {lideres.find(l => l.id === p.cargo_id)?.nome}</SelectItem>)}
            {lideres.filter(l => !pessoasLideres.some(p => p.cargo_id === l.id)).map((l) => <SelectItem key={l.id} value={`lid:${l.id}`}>{l.ocupante_nome || l.nome}{l.ocupante_nome ? ` · ${l.nome}` : ""} · sem vínculo</SelectItem>)}
            {v.tipo === "lider" && v.pessoa_id && !pessoasLideres.some(p => p.id === v.pessoa_id) && <SelectItem value={`pes:${v.pessoa_id}`}>{nomeVinculado(v.pessoa_id, v.nome, org.diretorio.pessoas)}</SelectItem>}
            {v.tipo === "lider" && !v.pessoa_id && !lideres.some((l) => l.id === v.cargo_id) && <SelectItem value={`lid:${v.cargo_id ?? v.nome}`}>{v.nome}</SelectItem>}
            {b.cadeiras.filter((c) => c.ativo).map((c) => <SelectItem key={c.id} value={`cad:${c.id}`}>{c.nome}</SelectItem>)}
            <SelectItem value="externo">Pessoa de fora (nome e e-mail)</SelectItem>
          </SelectContent>
        </Select>
        {v.tipo === "externo" && (
          <div className="grid gap-2 sm:grid-cols-2">
            <FormField id={`${id}-nome`} label="Nome da pessoa de fora" required><Input value={v.nome ?? ""} disabled={!podeEditar} onChange={(e) => on({ ...v, nome: e.target.value })} /></FormField>
            {(podeEditar || v.email) && <FormField id={`${id}-email`} label="E-mail da pessoa de fora" required><Input type="email" value={v.email ?? ""} disabled={!podeEditar} onChange={(e) => on({ ...v, email: e.target.value })} /></FormField>}
          </div>
        )}
      </div>
    );
  };

  const SeloDoCiclo = () => {
    const sc = seloCiclo(rows.find((x) => x.tipo === "checkin"), rows.find((x) => x.tipo === "checkout"), sem);
    const prazo = prazoCiclo(sem).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    if (sc.estado === "enviado") return <Badge className={sc.atrasado ? "bg-warning text-warning-foreground" : "bg-success text-success-foreground"}>Ciclo enviado {sc.enviado_em ? new Date(sc.enviado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : ""}{sc.atrasado ? " · fora do prazo" : ""}</Badge>;
    return <Badge variant={sc.atrasado ? "destructive" : "outline"}>{sc.estado === "parcial" ? "Parcial" : sc.estado === "rascunho" ? "Rascunho" : "Pendente"} · prazo {prazo}</Badge>;
  };
  const Escala = ({ v, on, lbl }: { v: number; on: (n: number) => void; lbl: string }) => (
    <fieldset className="space-y-1"><legend className="text-sm font-medium">{lbl}</legend>
      <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <Button key={n} type="button" size="sm" variant={v === n ? "default" : "outline"} aria-pressed={v === n} aria-label={`${n} de 5`} disabled={!podeEditar} onClick={() => on(n)}>{n}</Button>)}</div>
    </fieldset>
  );

  const Revisao = ({ blocos, pend }: { blocos: { id: string; txt: string; aba: Tipo }[]; pend: (Pendencia & { aba: Tipo })[] }) => {
    const enviado = seloCiclo(rows.find((r) => r.tipo === "checkin"), rows.find((r) => r.tipo === "checkout"), sem).estado === "enviado";
    const ir = (a: Tipo, id: string) => { if (visualNovo) setPasso(passoDaSecao(secaoDaPendencia(id))); setAba(a); setSecao(id); setTocados(prev => new Set([...prev, id])); setTimeout(() => irPara(id), 50); };
    return (
      <Card className="p-4 space-y-3 border-primary/40" id="revisao-ciclo">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold"><TituloComAjuda id="metas.semanal.revisao">Revisão do ciclo antes de enviar</TituloComAjuda></h3><SeloDoCiclo /></div>
        <ul className="space-y-1 text-sm">{blocos.map((x) => <li key={x.id} className="flex justify-between gap-2"><span><span className="text-muted-foreground">{x.aba === "checkout" ? "Checkout" : "Check-in"} · </span>{x.txt}</span><Button type="button" size="sm" variant="link" onClick={() => ir(x.aba, x.id)} aria-label={`Ver ${x.txt}`}>Ver</Button></li>)}</ul>
        {pend.length > 0 && (
          <div className="space-y-1"><p className="text-sm font-medium text-destructive">Pendências</p>
            <ul className="space-y-1 text-sm">{pend.map((p, i) => <li key={i}><Button type="button" variant="link" className="h-auto whitespace-normal justify-start p-0 text-destructive text-left" onClick={() => ir(p.aba, p.campo)}>{p.aba === "checkout" ? "Checkout" : "Check-in"}: {p.texto}</Button></li>)}</ul>
          </div>
        )}
        {podeEditar && <div className="space-y-1">
          <Button disabled={pend.length > 0 || enviando || salvo.estado === "salvando"} onClick={enviarCiclo}>{enviando ? "Enviando…" : enviado ? "Reenviar ciclo" : "Enviar ciclo (checkout + check-in)"}</Button>
          {pend.length > 0 && <p className="text-xs text-muted-foreground">Resolva as pendências acima para liberar o envio.</p>}
        </div>}
      </Card>
    );
  };

  if (b.loading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  const cadNome = b.cadeiras.find((c) => c.id === cad)?.nome ?? "";
  const retrato = co.kpis_retrato ?? [];
  const resp = (id: string) => co.kpis_resposta.find((k) => k.indicador_id === id) ?? respostaVazia(id, sem);
  const setResp = (id: string, x: Partial<KpiResposta>) => {
    const atual = resp(id); const lista = co.kpis_resposta.filter((k) => k.indicador_id !== id);
    const marca = semMarcaDoLancamento(atual, x);
    setCo({ ...co, kpis_resposta: [...lista, { ...atual, ...x, ...(atual.do_lancamento ? { do_lancamento: marca } : {}) }] });
  };
  /** Valor do mês no campo do desvio, para o diretor não digitar de novo. */
  const valorDoMes = (k: KpiRetrato) => (k.tipo_apontamento ?? "valor_mensal") !== "entrega" ? valorParaTexto(k.realizado) : "";
  const avisoLanc = (r: KpiResposta, c: CampoDoLancamento) => r.do_lancamento?.includes(c) ? <p className="text-xs text-muted-foreground">Veio do Lançar mês. Pode mudar.</p> : null;
  const noAlvo = retrato.filter(noAlvoKpi);
  const inis = b.iniciativas.filter((i) => i.cadeira_id === cad && !["concluida", "cancelada"].includes(i.status));
  const vinc = (id?: string) => {
    const x = b.iniciativas.find((i) => i.id === id); if (!x) return null;
    const okr = b.okrs.find((o) => o.id === x.okr_id); const obj = b.objetivos.find((o) => o.id === x.objetivo_id);
    const ind = b.indicadores.find((o) => o.id === x.indicador_id);
    return { x, txt: [okr?.codigo, ind?.codigo, obj?.codigo].filter(Boolean).join(" · ") };
  };
  const entregasAtuais = co.entregas.filter((e) => !e.herdada_de);
  const erroCampo = (id: string) => tocados.has(id) ? [...pendIn, ...pendOut].find(p => p.campo === id)?.texto : undefined;
  const secoes = aba === "checkout" ? [
    { id: "bloco-kpis", label: "KPIs", total: retrato.length },
    { id: "bloco-entregas", label: "Entregas", total: co.entregas.length },
    { id: "bloco-riscos", label: "Riscos", total: abertos.length },
    { id: "bloco-impedimentos", label: "Impedimentos", total: impedimentos.length },
    { id: "bloco-atas", label: "Reuniões", total: (co.atas ?? []).length },
    { id: "bloco-extras", label: "Outras entregas", total: (co.extras_lista ?? []).length },
    ...(mesSR ? [{ id: "bloco-status-report", label: "Status report", total: resumoSR.total }] : []),
  ] : [{ id: "bloco-prioridades", label: "Prioridades", total: ci.prioridades.length }, { id: "bloco-apoio", label: "Apoio e confiança", total: null }];
  const navegar = (id: string) => { setSecao(id); requestAnimationFrame(() => irPara(id)); };
  const respostas = co.kpis_resposta.filter((k) => k.ok != null && retrato.some((r) => r.indicador_id === k.indicador_id));
  const T = <A, B>(atual: A, novo: B) => (visualNovo ? novo : atual);
  const porSecao = pendenciasPorSecao([...pendOut, ...pendIn]);
  const passos = passosDoCiclo(justFarol.length > 0 || (farolCad.erro && !co.primeiro_envio_em) || retrato.some((k) => k.desvio_critico));
  const passoAtual: PassoCiclo = passos.includes(passo) ? passo : passos[0];
  const idxPasso = passos.indexOf(passoAtual);
  const ve = (p: PassoCiclo) => !visualNovo || passoAtual === p;
  // Número de cada bloco no formulário em passos: "<passo>.<n>" (pedido da Naira, 02/12/2026, P1).
  const nP = (p: PassoCiclo) => passos.indexOf(p) + 1;
  const temListaFarol = justFarol.length > 0 || farolCad.carregando || farolCad.erro;
  const apoioVinc = visualNovo ? apoioCad : undefined;
  const irParaPasso = (p: PassoCiclo) => { setVista("formulario"); setPasso(p); if (p === "plano") setAba("checkin"); else if (p !== "revisao") setAba("checkout"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const cicloEnviado = seloCiclo(rows.find((x) => x.tipo === "checkin"), rows.find((x) => x.tipo === "checkout"), sem).estado === "enviado";
  const prazoTxt = prazoCiclo(sem).toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });


  return (
    <div className="space-y-4 min-w-0" onBlur={e => { const id = e.target.id; if (id && e.target.matches("input, textarea") && !tocados.has(id)) setTocados(prev => new Set([...prev, id])); }}>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Formulário semanal do diretor</p>
          <h1 className="text-2xl font-bold">{periodoSemana(sem)}</h1>
          <p className="text-sm text-muted-foreground">{cadNome}{diretorNome ? ` · Diretor responsável: ${diretorNome}` : ""}{!podeEditar && " · somente leitura"}</p>
          <div className="mt-1"><SeloDoCiclo /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="w-full sm:w-56 min-w-0 space-y-1"><Label htmlFor="semanal-cadeira">Cadeira</Label>
            <Select value={cad} onValueChange={(v) => { flush(); setCad(v); }}><SelectTrigger id="semanal-cadeira"><SelectValue /></SelectTrigger>
              <SelectContent>{b.cadeiras.filter((c) => c.ativo).map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="w-full sm:w-64 min-w-0 space-y-1"><Label htmlFor="semanal-ciclo">Ciclo</Label>
            <Select value={sem} onValueChange={(v) => { flush(); setSem(v); }}><SelectTrigger id="semanal-ciclo"><SelectValue /></SelectTrigger>
              <SelectContent>{[...new Set([sem, ...ciclosDisponiveis()])].sort().reverse().map((s) => <SelectItem key={s} value={s}>{fmtSem(s)} (checkout {fmtSem(semanaCheckout(s))})</SelectItem>)}</SelectContent></Select>
          </div>
        </div>
      </header>
      {visualNovo && vista === "formulario" && <PassosCiclo passos={passos} atual={passoAtual} faltas={pendenciasPorPasso([...pendOut, ...pendIn])} prazo={cicloEnviado ? null : prazoTxt} onIr={irParaPasso} />}
      <AvisoTransparencia ativo={transp.ativo} />
      <Tabs value={vista} onValueChange={(v) => setVista(v as "formulario" | "painel")}>
        <TabsList className="h-auto"><TabsTrigger value="formulario">Responder o ciclo</TabsTrigger><TabsTrigger value="painel">Meu painel · conformidade</TabsTrigger></TabsList>
      </Tabs>
      {vista === "painel" && cad && <CartaoConformidade cadeira={cad} />}

      <div className={vista === "painel" || (visualNovo && passoAtual === "revisao") ? "hidden" : undefined}>
      <Tabs value={visualNovo ? (passoAtual === "plano" ? "checkin" : "checkout") : aba} onValueChange={(v) => { setAba(v as Tipo); setSecao(v === "checkout" ? "bloco-kpis" : "bloco-prioridades"); }}>
        <TabsList className={cn("h-auto flex-wrap", visualNovo && "hidden")}><TabsTrigger value="checkout">{T(`Checkout · semana de ${fmtSem(semOut)}`, `① Como foi a semana · ${fmtSem(semOut)}`)}</TabsTrigger><TabsTrigger value="checkin">{T(`Check-in · semana de ${fmtSem(sem)}`, `② Plano da semana · ${fmtSem(sem)}`)}</TabsTrigger></TabsList>

        <nav aria-label="Seções do formulário semanal" className={cn("sticky top-0 z-20 flex flex-wrap gap-1 border-b bg-background py-2", visualNovo && "hidden")}>
          {secoes.map(x => <Button key={x.id} type="button" size="sm" variant={secao === x.id ? "secondary" : "ghost"} aria-current={secao === x.id ? "location" : undefined} onClick={() => navegar(x.id)} className="h-auto min-h-10 whitespace-normal text-xs">{x.label}{visualNovo ? (() => { const n = porSecao[x.id] ?? 0; const r = rotuloContador(n, x.total); return r ? <span className={`ml-1 ${n > 0 ? "font-medium text-destructive" : "text-success"}`}>· {r}</span> : null; })() : x.total !== null && <span className="ml-1 text-muted-foreground">{x.total}</span>}</Button>)}
          <Button size="sm" variant="ghost" onClick={() => navegar("revisao-ciclo")}><ListChecks className="mr-1 h-4 w-4" />Revisão</Button>
        </nav>

        <TabsContent value="checkout" className="space-y-4">
          {!visualNovo && <p className="text-sm text-muted-foreground">Retrospectiva da semana que passou: KPIs, entregas, riscos e pendências das reuniões.</p>}
          {visualNovo && ve("farol") && <section className="scroll-mt-40" id="bloco-farol" tabIndex={-1}>
            {temListaFarol && <BlocoPergunta numero={`${nP("farol")}.1`} titulo="Indicadores fora da meta" ajuda="metas.semanal.farol" pergunta="O que explica cada indicador fora da meta?">
              <BlocoFarol lista={justFarol} unidades={Object.fromEntries(b.indicadores.map((i) => [i.id, i.unidade ?? null]))} podeEditar={podeEditar && !co.primeiro_envio_em}
                carregando={farolCad.carregando} erro={farolCad.erro} onChange={(l) => setCo({ ...co, farol_justificativas: l })} />
            </BlocoPergunta>}
          </section>}
          <section className={cn("space-y-3 border-b py-5 scroll-mt-40", visualNovo && !(ve("farol") && retrato.some((k) => k.desvio_critico)) && "hidden")} id="bloco-kpis" tabIndex={-1}>
            <div className={cn("flex flex-wrap items-center justify-between gap-2", visualNovo && "hidden")}>
              <h2 className="font-semibold"><TituloComAjuda id="metas.semanal.indicadores">{T("1. Seus KPIs estão performando dentro do esperado?", "1. Como estão seus indicadores?")}</TituloComAjuda></h2>
              {podeEditar && sem>=INICIO_FREQUENCIA && !co.primeiro_envio_em && <Button size="sm" variant="outline" onClick={()=>setDesvioEscolha(!desvioEscolha)}><Plus className="h-4 w-4 mr-1"/>Desvio crítico</Button>}
              {podeEditar && sem>=INICIO_FREQUENCIA && !co.primeiro_envio_em && <Button size="sm" variant="outline" onClick={()=>{setOutrosAberto(!outrosAberto);setOutrosSel([]);}}><Plus className="h-4 w-4 mr-1"/>Apontar outros KPIs</Button>}
              {podeEditar && noAlvo.length > 0 && <Button size="sm" variant="outline" onClick={() => setCo({ ...co, kpis_resposta: confirmarNoAlvo(retrato, co.kpis_resposta, sem) })}>Confirmar Sim nos {noAlvo.length} no alvo</Button>}
            </div>
            {visualNovo && <CabecalhoPergunta numero={`${nP("farol")}.${temListaFarol ? 2 : 1}`} titulo="Desvio crítico" ajuda="metas.semanal.desvio-critico" pergunta="Fora da meta por 2 ou mais períodos e abaixo de 70%: qual a causa, o impacto e o plano de ação?" />}
            {visualNovo ? <p className="hidden">Opcional: diga se cada indicador está dentro do esperado. Isso não muda o lançamento do mês.{co.primeiro_envio_em ? ` Números guardados no envio de ${new Date(co.primeiro_envio_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}.` : ""}</p> : <p className="text-xs text-muted-foreground">Resposta opcional. {co.primeiro_envio_em ? `Números gravados no envio de ${new Date(co.primeiro_envio_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Números ao vivo até o envio"}{sem>=INICIO_FREQUENCIA?' · período fechado indicado em cada KPI':competencia ? ` · competência ${competencia.slice(5)}/${competencia.slice(0, 4)}` : " · semana sem competência mensal"}. Não altera o lançamento mensal.</p>}
            {T(<p className="text-sm rounded bg-muted p-2">Cada KPI pede um apontamento conforme o tipo: <b>valor mensal</b> (On/Off calculado após o fim do mês), <b>meta semestral/anual</b> (você declara On/Off no mês; justificativa se Off) ou <b>entrega</b> (status de implantação × prazo).</p>, <p className="text-sm rounded bg-muted p-2">Cada indicador é respondido de um jeito: <b>valor do mês</b> (o app calcula se ficou na meta quando o mês fecha), <b>meta do semestre ou do ano</b> (você diz se está na meta; se estiver fora, explica o motivo) ou <b>entrega</b> (você conta como está a implantação e o prazo).</p>)}
            {desvioEscolha && <Select onValueChange={id=>{const k=todosKpis.find(k=>k.indicador_id===id);if(!k)return;const v=valorDoMes(k);setCo({...co,kpis_retrato:[...retrato,{...k,desvio_critico:true}],kpis_resposta:[...co.kpis_resposta.filter(r=>r.indicador_id!==id),{...respostaVazia(id,sem),desvio_critico:true,ok:false,...(v?{situacao_atual:v,do_lancamento:["valor" as const]}:{})}]});setDesvioEscolha(false);}}><SelectTrigger aria-label="KPI fora do calendário"><SelectValue placeholder="Adicionar KPI próprio fora do calendário"/></SelectTrigger><SelectContent>{todosKpis.filter(k=>!retrato.some(r=>r.indicador_id===k.indicador_id)).map(k=><SelectItem key={k.indicador_id} value={k.indicador_id}>{k.codigo} · {k.nome}</SelectItem>)}</SelectContent></Select>}
            {outrosAberto && (()=>{ const q=outrosBusca.trim().toLowerCase(); const disp=todosKpis.filter(k=>!retrato.some(r=>r.indicador_id===k.indicador_id)&&(!q||`${k.codigo} ${k.nome}`.toLowerCase().includes(q)));
              const grupos=[['bsc_e','BSC estratégico',disp.filter(k=>k.origem==='bsc'&&(k.nivel??'').toLowerCase().startsWith('estrat'))],['bsc_t','BSC tático',disp.filter(k=>k.origem==='bsc'&&!(k.nivel??'').toLowerCase().startsWith('estrat'))],['okr','KRs de OKR',disp.filter(k=>k.origem==='okr')],['cesta','Cesta de metas',disp.filter(k=>k.origem==='cesta')]] as const;
              return <div className="rounded border p-3 space-y-2 bg-muted/30" role="region" aria-label="Apontar outros KPIs">
                <p className="text-xs text-muted-foreground">KPIs da sua cadeira fora do calendário deste ciclo. Apontamento voluntário: não conta como pendência, não reduz a completude e não muda a frequência.</p>
                <Input aria-label="Buscar KPI" placeholder="Buscar por código ou nome" value={outrosBusca} onChange={e=>setOutrosBusca(e.target.value)}/>
                <div className="max-h-72 overflow-auto space-y-2">{disp.length===0&&<p className="text-sm text-muted-foreground">Nenhum outro KPI disponível.</p>}
                  {grupos.filter(g=>g[2].length).map(([id,lbl,ks])=><div key={id}><p className="text-xs font-semibold">{lbl} ({ks.length})</p>{ks.map(k=><label key={k.indicador_id} className="flex items-center gap-2 py-1 text-sm"><Checkbox checked={outrosSel.includes(k.indicador_id)} onCheckedChange={v=>setOutrosSel(v?[...outrosSel,k.indicador_id]:outrosSel.filter(x=>x!==k.indicador_id))}/>{k.codigo} · {k.nome}</label>)}</div>)}</div>
                <div className="flex gap-2"><Button size="sm" disabled={!outrosSel.length} onClick={()=>{const novos=todosKpis.filter(k=>outrosSel.includes(k.indicador_id)).map(k=>({...k,desvio_critico:false,voluntario:true,periodo_label:periodoApontamento(k,sem,false).label}));setCo({...co,kpis_retrato:[...retrato,...novos],kpis_resposta:[...co.kpis_resposta.filter(r=>!outrosSel.includes(r.indicador_id)),...novos.map(k=>({...respostaVazia(k.indicador_id,sem),voluntario:true}))]});setOutrosAberto(false);setOutrosSel([]);}}>Adicionar {outrosSel.length||''}</Button><Button size="sm" variant="ghost" onClick={()=>setOutrosAberto(false)}>Cancelar</Button></div>
              </div>; })()}
            {retrato.length === 0 && <p className="text-sm text-muted-foreground">{sem>=INICIO_FREQUENCIA?'Nenhum KPI devido neste ciclo.':'Nenhum KPI sob responsabilidade desta cadeira.'}</p>}
            {(() => { const cartaoKpi = (k: KpiRetrato) => {
                const r = resp(k.indicador_id); const cand = reaproveitaveis[k.indicador_id] ?? [];
                const ult = ultimaSituacao(k.indicador_id, arvore.mapa[k.nome.trim()] ? { valor: arvore.mapa[k.nome.trim()], data: arvore.data } : null, hist.filter((h) => h.tipo === "checkout"), semOut);
                const semMeta = k.meta_mes == null && (k.origem !== "bsc" || (k.meta_semestre == null && !k.meta_texto));
                const tipo = k.tipo_apontamento ?? "valor_mensal";
                const cks = hist.filter((h) => h.tipo === "checkout");
                const avR = avaliarPorTipo({ origem:k.origem,analise_configurada_em:k.analise_configurada_em,tolerancia:k.tolerancia,indicador_id: k.indicador_id, sentido: k.sentido ?? "maior", competencia: k.competencia, meta_mes: tipo === "valor_mensal" ? k.meta_mes : null, meta_semestre: k.meta_semestre ?? null, meta_texto: k.meta_texto ?? null, realizado: k.realizado,
                  fora_calendario:false, tipo, prazo_entrega: k.prazo_entrega ?? null, apontamento: apontamentoMaisRecente(k.indicador_id, k.competencia, lancamentoDoMes(lancs, k.indicador_id, k.competencia), cks) }, arvore.mapa[k.nome.trim()] ? { valor: arvore.mapa[k.nome.trim()], data: arvore.data } : null, cks);
                const aval = avR.aval;
                return (
                  <div key={k.indicador_id} className="rounded border p-3 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="font-medium text-sm">{k.codigo} · {k.nome}</p>
                        {k.frequencia&&<p className="text-xs text-muted-foreground">{resumoFrequencia(k)} · Período: {k.periodo_label??k.competencia}{k.tratamento?` · ${k.tratamento}`:''}</p>}
                        {k.desvio_critico&&<Badge variant="destructive" title={visualNovo ? "Fora da meta por 2 ou mais períodos seguidos e abaixo de 70%: precisa de causa, impacto e plano de ação." : undefined}>Desvio crítico · cobrança mensal</Badge>}
                        {k.voluntario&&!r.desvio_critico&&<div className="flex flex-wrap items-center gap-1"><Badge variant="outline">{T("Fora do calendário · voluntário", "Fora do mês de informar (opcional)")}</Badge>{podeEditar&&!co.primeiro_envio_em&&<Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={()=>setCo({...co,kpis_retrato:retrato.filter(x=>x.indicador_id!==k.indicador_id),kpis_resposta:co.kpis_resposta.filter(x=>x.indicador_id!==k.indicador_id)})}>Remover</Button>}</div>}
                        {k.voluntario&&!r.desvio_critico&&podeEditar&&!co.primeiro_envio_em&&sugerirDesvio({...k,...r,voluntario:true} as any)&&<div role="status" className="mt-1 rounded border border-destructive/40 bg-destructive/5 p-2 text-xs">Valor indica Off track com desvio crítico. <Button size="sm" variant="outline" className="ml-1 h-6 px-2 text-xs" onClick={()=>{setCo({...co,kpis_retrato:retrato.map(x=>x.indicador_id===k.indicador_id?{...x,desvio_critico:true,periodo_label:periodoApontamento(x,sem,true).label}:x),kpis_resposta:co.kpis_resposta.map(x=>{if(x.indicador_id!==k.indicador_id)return x;const v=x.situacao_atual?.trim()?"":valorDoMes(k);return {...x,desvio_critico:true,ok:false,...(v?{situacao_atual:v,do_lancamento:[...new Set([...(x.do_lancamento??[]),"valor" as const])]}:{})};})});}}>Transformar em desvio crítico</Button></div>}
                        <p className="text-xs text-muted-foreground">Última situação atual apontada: {ult ? <><b className="text-foreground">{ult.valor}</b> · {ult.fonte}{ult.data && ult.fonte === "Árvore de KPIs" ? ` · ${new Date(ult.data).toLocaleDateString("pt-BR")}` : ult.fonte === "Árvore de KPIs" ? " · Rev.02" : ""}</> : "—"}</p></div>
                      <div className="flex gap-1"><Badge variant="outline">{ORIGEM_LBL[k.origem]}</Badge><Badge variant="secondary">{TIPO_LBL[tipo]}</Badge>{tipo === "valor_periodo" && r.declaracao && <Badge className={r.declaracao === "on" ? "bg-success text-success-foreground" : undefined} variant={r.declaracao === "off" ? "destructive" : "default"}>Status atual: {AVALIACAO_LBL[r.declaracao]}</Badge>}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div><p className="text-muted-foreground">{tipo === "valor_mensal" ? "Meta mensal" : tipo === "entrega" ? "Prazo da entrega" : "Meta semestral/anual"}</p>
                        <p>{tipo === "entrega" ? (k.prazo_entrega ? new Date(k.prazo_entrega + "T12:00:00").toLocaleDateString("pt-BR") : "Sem prazo") : tipo === "valor_periodo" ? (k.meta_texto || fmtNum(k.meta_semestre ?? null) || "Sem meta registrada") : k.meta_mes != null ? fmtNum(k.meta_mes) : "Sem meta registrada"}</p>
                        {tipo === "valor_periodo" && k.meta_mes != null && <p className="text-muted-foreground">meta de referência do mês: {fmtNum(k.meta_mes)}</p>}</div>
                      <div><p className="text-muted-foreground">Valor apontado no mês</p><p>{tipo === "entrega" ? "—" : fmtNum(k.realizado)}</p></div>
                      <div><p className="text-muted-foreground">{avR.fonte === "declarado" ? "Avaliação anterior" : "Avaliação"}</p><p>{AVALIACAO_LBL[aval]}{avR.origem && <span className="block text-muted-foreground">{avR.origem}</span>}{tipo === "valor_mensal" && k.origem !== "bsc" && !semMeta && k.atingimento != null && <span className="block text-muted-foreground">atingimento {pct(k.atingimento)}</span>}</p></div></div>
                    {tipo !== "entrega" && <FormField id={`kpi-${k.indicador_id}-valor`} label="Valor apontado · situação atual" required={!!r.desvio_critico} help={tipo === "valor_periodo" && !r.desvio_critico ? "Opcional" : undefined}><Input placeholder={tipo === "valor_mensal" ? "Valor apontado — situação atual (número)" : "Valor apontado — situação atual (opcional)"} maxLength={200} value={r.situacao_atual ?? ""} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { situacao_atual: e.target.value })} /></FormField>}
                    {tipo !== "entrega" && avisoLanc(r, "valor")}
                    {r.desvio_critico && <div id={`kpi-${k.indicador_id}-desvio`} tabIndex={-1} className="space-y-3 border-l-2 border-destructive pl-3">
                      <p className="text-sm font-medium">Desvio crítico</p>
                      {tipo === "entrega" && <FormField id={`kpi-${k.indicador_id}-desvio-valor`} label="Valor do desvio" required><Input value={r.situacao_atual ?? ""} onChange={e => setResp(k.indicador_id, { situacao_atual: e.target.value })} disabled={!podeEditar} /></FormField>}
                      <FormField id={`kpi-${k.indicador_id}-causa`} label="Causa do desvio" required><Textarea placeholder={T(undefined, "Ex.: a campanha começou uma semana depois do previsto")} value={r.causa ?? ""} onChange={e => setResp(k.indicador_id, { causa: e.target.value })} disabled={!podeEditar} /></FormField>
                      <FormField id={`kpi-${k.indicador_id}-impacto-critico`} label="Impacto do desvio" required><Textarea placeholder={T(undefined, "Ex.: 40 matrículas a menos no mês")} rows={2} maxLength={LIMITE_TEXTO} value={r.impacto} onChange={e => setResp(k.indicador_id, { impacto: e.target.value })} disabled={!podeEditar} /></FormField>
                      <FormField id={`kpi-${k.indicador_id}-acao-critico`} label="Plano de ação do desvio" required><Textarea placeholder={T(undefined, "Ex.: reforço de anúncios até sexta e mutirão de ligações na segunda")} rows={3} maxLength={LIMITE_TEXTO} value={r.plano} onChange={e => setResp(k.indicador_id, { plano: e.target.value })} disabled={!podeEditar} /></FormField>
                      {erroCampo(`kpi-${k.indicador_id}-desvio`) && <p role="alert" className="text-xs text-destructive">{erroCampo(`kpi-${k.indicador_id}-desvio`)}</p>}
                    </div>}
                    {tipo === "valor_periodo" && <div className={`space-y-2 rounded border-2 p-3 ${r.declaracao === "off" ? "border-destructive bg-destructive/5" : r.declaracao === "on" ? "border-success bg-success/5" : "border-primary/40 bg-muted/40"}`}>
                      <p className="text-sm font-semibold">{T("Status atual · sua avaliação neste ciclo", "Como está este indicador agora?")}</p>
                      <p className="text-xs text-muted-foreground">A avaliação anterior aparece acima só como referência. Marque como o indicador está agora.</p>
                      <div className="flex gap-2">
                        <Button size="sm" aria-pressed={r.declaracao === "on"} variant={r.declaracao === "on" ? "default" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { declaracao: r.declaracao === "on" ? null : "on" })}>{T("On track", "Na meta")}</Button>
                        <Button size="sm" aria-pressed={r.declaracao === "off"} variant={r.declaracao === "off" ? "destructive" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { declaracao: r.declaracao === "off" ? null : "off" })}>{T("Off track", "Fora da meta")}</Button>
                      </div>
                      {avisoLanc(r, "declaracao")}
                      {r.declaracao === "off" && <FormField id={`kpi-${k.indicador_id}-just`} label="Justificativa" required error={erroCampo(`kpi-${k.indicador_id}-just`)}><Textarea placeholder={T(undefined, "Ex.: a meta depende do lançamento, que ficou para janeiro")} rows={2} maxLength={LIMITE_TEXTO} value={r.justificativa ?? ""} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { justificativa: e.target.value })} /></FormField>}
                    </div>}
                    {tipo === "entrega" && <div className="grid gap-2 sm:grid-cols-3 rounded bg-muted/40 p-2">
                      <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-status-entrega`}>Status de entrega</Label>
                        <Select value={r.status_entrega || ""} disabled={!podeEditar} onValueChange={(v) => setResp(k.indicador_id, { status_entrega: v as any })}><SelectTrigger id={`kpi-${k.indicador_id}-status-entrega`}><SelectValue placeholder="Escolha" /></SelectTrigger>
                          <SelectContent>{(Object.keys(STATUS_ENTREGA_LBL) as (keyof typeof STATUS_ENTREGA_LBL)[]).map((x) => <SelectItem key={x} value={x}>{STATUS_ENTREGA_LBL[x]}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-avanco`}>% de avanço (opcional)</Label><Input id={`kpi-${k.indicador_id}-avanco`} type="number" min={0} max={100} value={r.avanco_pct ?? ""} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { avanco_pct: e.target.value })} /></div>
                      <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-evidencia`}>Evidência / comentário (opcional)</Label><Input id={`kpi-${k.indicador_id}-evidencia`} maxLength={400} value={r.evidencia ?? ""} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { evidencia: e.target.value })} /></div>
                      {r.do_lancamento?.includes("status") && <div className="sm:col-span-3">{avisoLanc(r, "status")}</div>}
                    </div>}
                    {visualNovo && <p className="text-sm font-medium">Está dentro do esperado?</p>}
                    <div className="flex gap-2">
                      <Button size="sm" aria-label={`${k.codigo}: sim, dentro do esperado`} aria-pressed={r.ok === true} variant={r.ok === true ? "default" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { ok: alternar(r.ok, true) })}>Sim</Button>
                      <Button size="sm" aria-label={`${k.codigo}: não, fora do esperado`} aria-pressed={r.ok === false} variant={r.ok === false ? "destructive" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { ok: alternar(r.ok, false) })}>Não</Button>
                    </div>
                    {r.ok === false && <div className="space-y-2">
                      {!r.desvio_critico && <>
                        <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-impacto`}>Impacto (opcional)</Label><Textarea rows={2} maxLength={LIMITE_TEXTO} id={`kpi-${k.indicador_id}-impacto`} placeholder={T(undefined, "Ex.: atraso de 2 semanas na meta de captação")} value={r.impacto} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { impacto: e.target.value })} /></div>
                        <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-plano`}>Plano de ação (opcional)</Label><Textarea rows={3} maxLength={LIMITE_TEXTO} id={`kpi-${k.indicador_id}-plano`} placeholder={T(undefined, "Ex.: revisar a régua de cobrança com o time financeiro até 05/12")} value={r.plano} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { plano: e.target.value })} /></div>
                      </>}
                      {r.plano.trim() && <div className="space-y-2 rounded bg-muted/50 p-2">
                        <label className="flex items-center gap-2 text-sm"><Checkbox checked={r.vira_iniciativa} disabled={!podeEditar || !!r.iniciativa_criada_id} onCheckedChange={(v) => setResp(k.indicador_id, { vira_iniciativa: !!v })} />Este plano vira uma iniciativa</label>
                        {r.iniciativa_criada_id && <Badge variant="secondary">Iniciativa registrada</Badge>}
                        {r.vira_iniciativa && !r.iniciativa_criada_id && <>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <FormField id={`kpi-${k.indicador_id}-prazo`} label="Prazo" required error={erroCampo(`kpi-${k.indicador_id}-prazo`)}><Input type="date" value={r.prazo} disabled={!podeEditar} onChange={(e) => setResp(k.indicador_id, { prazo: e.target.value })} /></FormField>
                            <div className="space-y-1"><Label htmlFor={`kpi-${k.indicador_id}-status-ini`}>Status</Label>
                              <Select value={r.status_ini} disabled={!podeEditar} onValueChange={(v) => setResp(k.indicador_id, { status_ini: v })}><SelectTrigger id={`kpi-${k.indicador_id}-status-ini`}><SelectValue /></SelectTrigger>
                                <SelectContent>{["a_iniciar", "em_andamento", "concluida", "cancelada"].map((s) => <SelectItem key={s} value={s}>{STATUS_INI[s]}</SelectItem>)}</SelectContent></Select></div>
                          </div>
                          <div className="space-y-1"><Label>Responsável pela entrega</Label>{RespSelect({ id: `kpi-${k.indicador_id}-resp`, v: r.responsavel, on: (x) => setResp(k.indicador_id, { responsavel: x }) })}</div>
                          <VinculosAcao id={`kpi-${k.indicador_id}-vinc`} valor={r.vinculos} onChange={(v) => setResp(k.indicador_id, { vinculos: v })} indicadores={b.indicadores} okrs={b.okrs} objetivos={b.objetivos} projetos={projetos} apoio={apoioVinc} cadeira={cad} disabled={!podeEditar} />
                          {cand.length > 0 && <div id={`kpi-${k.indicador_id}-reap`} tabIndex={-1} className="space-y-1 text-sm">
                            <p>Já existe iniciativa aberta deste indicador criada em check-in anterior: <b>{cand[0].titulo}</b></p>
                            <div className="flex gap-2">
                              <Button size="sm" variant={r.reaproveitar === "sim" ? "default" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { reaproveitar: "sim", iniciativa_alvo_id: cand[0].id })}>Reaproveitar</Button>
                              <Button size="sm" variant={r.reaproveitar === "nova" ? "default" : "outline"} disabled={!podeEditar} onClick={() => setResp(k.indicador_id, { reaproveitar: "nova", iniciativa_alvo_id: undefined })}>Criar outra iniciativa</Button>
                            </div>
                          </div>}
                        </>}
                      </div>}
                    </div>}
                  </div>
                );
              };
              const lista = visualNovo ? retrato.filter((k) => k.desvio_critico) : retrato;
              // Visual atual: quem está na meta fica agrupado (nada some), para o diretor focar no que está fora.
              const recolhidos = visualNovo ? [] : lista.filter((k) => noAlvoKpi(k) && !k.desvio_critico && !resp(k.indicador_id).desvio_critico);
              const principais = lista.filter((k) => !recolhidos.includes(k));
              return <>
                <div className="grid gap-3 lg:grid-cols-2">{principais.map(cartaoKpi)}</div>
                {recolhidos.length > 0 && <details className="rounded border p-3" data-kpis-na-meta>
                  <summary className="cursor-pointer text-sm font-medium">Ver {recolhidos.length === 1 ? "o indicador que está na meta" : `os ${recolhidos.length} indicadores que estão na meta`}</summary>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">{recolhidos.map(cartaoKpi)}</div>
                </details>}
              </>;
            })()}
            {(co.kpis?.length ?? 0) > 0 && <div className="space-y-1 text-sm"><p className="text-xs text-muted-foreground">Apontamentos antigos</p>
              {(co.kpis ?? []).map((k, i) => { const ind = b.indicadores.find((x) => x.id === k.indicador_id); return <p key={i}>{ind?.codigo} · {ind?.nome} {k.valor && `— ${k.valor}`} {k.situacao && `(${SITUACAO_LBL[k.situacao]})`}</p>; })}</div>}
          </section>

          <section className={cn("scroll-mt-40", !visualNovo && "space-y-4 border-b py-5", !ve("semana") && "hidden")} id="bloco-entregas" tabIndex={-1}>
            {!visualNovo && <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold"><TituloComAjuda id="metas.semanal.prioridades-passadas">2. Entregas das prioridades</TituloComAjuda></h2></div>}
            <BlocoPergunta ativo={visualNovo} numero={`${nP("semana")}.1`} titulo="Prioridades da semana passada" ajuda="metas.semanal.prioridades-passadas" pergunta="O que você entregou?">
            {co.entregas.length === 0 && <p className="text-sm text-muted-foreground">Sem prioridades declaradas no check-in de {fmtSem(semOut)}.</p>}
            {podeEditar && entregasAtuais.length === 0 && cinOut.prioridades.some((p) => p.titulo) && (
              <Button variant="outline" size="sm" onClick={() => setCo({ ...co, entregas: mesclarHerdadas(entregasDePrioridades(cinOut.prioridades), co.entregas.filter((e) => e.herdada_de)) })}>Trazer prioridades do check-in de {fmtSem(semOut)}</Button>
            )}
            {co.entregas.map((e, i) => {
              const set = (x: Partial<EntregaV2>) => setCo({ ...co, entregas: co.entregas.map((q, j) => (j === i ? { ...q, ...x } : q)) });
              if (e.herdada_de) return (
                <div key={i} id={`ent-${i}`} tabIndex={-1} className={cn("rounded border border-dashed p-3 space-y-2 text-sm", visualNovo && "bg-background")}>
                  <p className="font-medium">{visualNovo ? <TextoResumido texto={e.titulo} /> : e.titulo} <span className="text-muted-foreground font-normal">· Prioridade estratégica apontada (ciclo {fmtSem(e.herdada_de)})</span></p>
                  <p className="text-muted-foreground">Você declarou isto como prioridade. Entregou nesta semana?</p>
                  {visualNovo ? <EntregueOuAberto estado={estadoDaEntrega(e.status, true)} disabled={!podeEditar} rotulo={`Resultado: ${e.titulo}`}
                    onEscolher={(x) => { if (x !== estadoDaEntrega(e.status, true)) set({ status: statusDoEstado(x, true) }); }} /> :
                  <div className="flex flex-wrap gap-2 items-center">
                    {podeEditar && e.status !== "entregue" && <Button size="sm" variant="outline" onClick={() => set({ status: "entregue" })}>Entreguei</Button>}
                    <Select value={e.status || "none"} disabled={!podeEditar} onValueChange={(v) => set({ status: (v === "none" ? "" : v) as EntregaV2["status"] })}>
                      <SelectTrigger className="w-52 h-8" aria-label={`Status: ${e.titulo}`}><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="none">Ainda em aberto</SelectItem><SelectItem value="entregue">Entregue</SelectItem><SelectItem value="parcial">Em andamento</SelectItem><SelectItem value="nao_entregue">Não entregue</SelectItem><SelectItem value="cancelado">Cancelado</SelectItem></SelectContent>
                    </Select>
                    {e.status === "entregue" && <Badge>Entregue · sai das próximas semanas</Badge>}
                    {e.status === "cancelado" && <Badge variant="secondary">Cancelado · sai das próximas semanas</Badge>}
                  </div>}
                </div>);
              return (
                <div key={i} className={cn("grid gap-2 rounded border p-3", visualNovo ? "bg-background" : "md:grid-cols-[1fr_180px]")}>
                  <div className="self-center space-y-1"><p className="font-medium">{visualNovo ? <TextoResumido texto={e.titulo} /> : e.titulo}</p>{e.gov_acao_id && <Badge variant="secondary">Comitê {e.gov_comite_codigo || "—"}</Badge>}</div>
                  {visualNovo ? <div id={`ent-${i}`} tabIndex={-1}><EntregueOuAberto estado={estadoDaEntrega(e.status, false)} disabled={!podeEditar} rotulo={`Resultado da entrega: ${e.titulo}`}
                    onEscolher={(x) => { if (x !== estadoDaEntrega(e.status, false)) set({ status: statusDoEstado(x, false) as EntregaV2["status"] }); }} /></div> :
                  <Select value={e.status} onValueChange={(v) => set({ status: v as EntregaV2["status"] })} disabled={!podeEditar}>
                    <SelectTrigger id={`ent-${i}`} aria-label={`Resultado da entrega: ${e.titulo}`}><SelectValue placeholder="Resultado" /></SelectTrigger>
                    <SelectContent>{Object.entries(ENTREGA_LBL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                  </Select>}
                  {(() => { const v = vinc(e.iniciativa_id); if (!v) return null; return (
                    <div className="md:col-span-2 flex flex-wrap items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Iniciativa: <b className="text-foreground">{v.x.titulo}</b>{v.txt && ` (${v.txt})`} · atual {STATUS_INI[statusEfetivo(v.x)]}</span>
                      <Select value={e.novo_status_ini || "manter"} onValueChange={(nv) => set({ novo_status_ini: nv === "manter" ? "" : nv })} disabled={!podeEditar}>
                        <SelectTrigger className="w-56 h-8"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="manter">Manter status</SelectItem>{["a_iniciar", "em_andamento", "concluida", "cancelada"].map((k) => <SelectItem key={k} value={k}>Atualizar para: {STATUS_INI[k]}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>); })()}
                  {e.status && e.status !== "entregue" && <FormField id={`ent-${i}-motivo`} className="md:col-span-2" label={T("Por que não foi entregue e qual o novo prazo?", e.status === "cancelado" ? "Por que foi cancelada?" : "Por que ficou em aberto e qual o novo prazo?")} required error={erroCampo(`ent-${i}-motivo`)}><Input placeholder={T(undefined, e.status === "cancelado" ? "Ex.: a diretoria decidiu adiar o projeto" : "Ex.: faltou a aprovação do jurídico; novo prazo 12/12")} value={e.motivo} disabled={!podeEditar} onChange={(ev) => set({ motivo: ev.target.value })} /></FormField>}
                  {visualNovo ? <>
                    {/* Proposta A (03/12/2026): o que veio da prioridade não se escolhe de novo; só corrige responsável incompleto. */}
                    {(() => { const rs = rotulosDosVinculos(e.vinculos, b.indicadores, projetos); return <div className="space-y-0.5 text-xs text-muted-foreground">
                      {responsavelOk(e.responsavel) && <p>Responsável: <span className="text-foreground">{nomeResp(e.responsavel ?? { tipo: "eu" }) || "—"}</span></p>}
                      {rs.length > 0 && <p className="break-words">Vínculo: {rs.join(" · ")}</p>}
                    </div>; })()}
                    {!responsavelOk(e.responsavel) && <div className="space-y-1"><Label>Responsável pela entrega</Label>{RespSelect({ id: `ent-${i}-resp`, v: e.responsavel ?? { tipo: "eu" }, on: (r) => set({ responsavel: r }) })}</div>}
                  </> : <>
                  <div className="md:col-span-2 space-y-1"><Label>Responsável pela entrega</Label>{RespSelect({ id: `ent-${i}-resp`, v: e.responsavel ?? { tipo: "eu" }, on: (r) => set({ responsavel: r }) })}</div>
                  <VinculosAcao id={`ent-${i}-vinc`} valor={e.vinculos} onChange={(v) => set({ vinculos: v })} indicadores={b.indicadores} okrs={b.okrs} objetivos={b.objetivos} projetos={projetos} apoio={apoioVinc} cadeira={cad} disabled={!podeEditar} />
                  </>}
                </div>
              );
            })}
            </BlocoPergunta>
            <BlocoPergunta ativo={visualNovo} numero={`${nP("semana")}.2`} titulo="Ações e entregas dos seus projetos" ajuda="metas.semanal.projetos" pergunta="O que avançou em cada projeto?">
              <AcoesEntregaCheckout cadeira={cad} ciclo={sem} podeEditar={podeEditar} indicadores={b.indicadores} objetivos={b.objetivos} iniciativas={b.iniciativas} visualNovo={visualNovo} governanca={b.isGovernanca} />
            </BlocoPergunta>
          </section>

          <div className={cn(!ve("riscos") && "hidden")}>
          <section className={cn("scroll-mt-40", !visualNovo && "space-y-3 border-b py-5")} id="bloco-riscos" tabIndex={-1}>
            {!visualNovo && <h2 className="font-semibold"><TituloComAjuda id="metas.semanal.riscos">3. Riscos, impedimentos e decisões pendentes</TituloComAjuda></h2>}
            <BlocoPergunta ativo={visualNovo} numero={`${nP("riscos")}.1`} titulo="Riscos, impedimentos e decisões pendentes" ajuda="metas.semanal.riscos" pergunta="Algo pode atrapalhar ou precisa de decisão?">
            <p className="text-xs text-muted-foreground">Ficam com a cadeira e reaparecem toda semana até serem resolvidos.</p>
            {abertos.length === 0 && <p className="text-sm text-muted-foreground">Nenhum item aberto.</p>}
            {visualNovo && abertos.length > 0 && <p className="text-sm font-medium">Revise os que estão abertos: resolveu ou continua?</p>}
            {abertos.map((r) => (
              <div key={r.id} className={cn("flex flex-wrap items-center justify-between gap-2 rounded border p-2 text-sm", visualNovo && riscosContinuam.has(r.id) && "border-amber-400 bg-amber-50 dark:bg-amber-950/30")}>
                <span><Badge variant="outline" className="mr-2">{TIPO_RISCO[r.tipo]}</Badge>{r.descricao} <span className="text-muted-foreground">· {idadeSemanas(r.semana_criada, sem)}{r.reaberto_em ? " · reaberto" : ""}</span></span>
                {podeEditar && !visualNovo && <Button size="sm" variant="outline" disabled={!!riscoBusy} onClick={() => mudarRisco(r, true)}>{riscoBusy === r.id ? "Salvando…" : "Resolver"}</Button>}
                {podeEditar && visualNovo && <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={!!riscoBusy} onClick={() => mudarRisco(r, true)}>{riscoBusy === r.id ? "Salvando…" : "Resolvido"}</Button>
                  <Button size="sm" variant="outline" aria-pressed={riscosContinuam.has(r.id)} className={cn(riscosContinuam.has(r.id) && "border-amber-500 bg-amber-100 text-amber-900 hover:bg-amber-100 dark:bg-amber-900/40 dark:text-amber-100")} onClick={() => marcarContinua(r.id)}>Continua</Button>
                </div>}
              </div>
            ))}
            {resolvidos.length > 0 && <details className="text-sm"><summary className="cursor-pointer text-muted-foreground">Resolvidos ({resolvidos.length})</summary>
              {resolvidos.map((r) => (
                <div key={r.id} className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded border p-2">
                  <span className="text-muted-foreground"><Badge variant="outline" className="mr-2">{TIPO_RISCO[r.tipo]}</Badge>{r.descricao} · resolvido em {new Date(r.resolvido_em).toLocaleDateString("pt-BR")}</span>
                  {podeEditar && <Button size="sm" variant="ghost" disabled={!!riscoBusy} onClick={() => mudarRisco(r, false)}>{riscoBusy === r.id ? "Salvando…" : "Reabrir"}</Button>}
                </div>))}
            </details>}
            {podeEditar && visualNovo && !novoRiscoAberto && <Button variant="outline" onClick={() => setNovoRiscoAberto(true)}>+ Novo risco, impedimento ou decisão</Button>}
            {podeEditar && visualNovo && novoRiscoAberto && <div className="grid gap-3 rounded border p-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="risco-tipo">É risco, impedimento ou decisão?</Label><Select value={novoRisco.tipo} onValueChange={(v) => setNovoRisco({ ...novoRisco, tipo: v })}><SelectTrigger id="risco-tipo"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(TIPO_RISCO).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select></div>
              <FormField id="risco-descricao" label="O que está acontecendo?" required><Textarea placeholder="Ex.: sem acesso ao sistema X, a migração está parada" maxLength={4000} value={novoRisco.descricao} onChange={(e) => setNovoRisco({ ...novoRisco, descricao: e.target.value })} /></FormField>
              <FormField id="risco-impacto" label={<>O que acontece se não resolver? <span className="text-muted-foreground">(opcional)</span></>}><Textarea placeholder="Ex.: a turma de janeiro abre sem o material novo" maxLength={4000} value={novoRisco.impacto} onChange={e=>setNovoRisco({...novoRisco,impacto:e.target.value})} /></FormField>
              <div className="space-y-1.5">
                <Label htmlFor="risco-atribuido">Quem precisa agir? <span className="text-muted-foreground">(opcional)</span></Label>
                <Select value={novoRisco.atribuido_cadeira_id || "nenhum"} onValueChange={v=>setNovoRisco({...novoRisco,atribuido_cadeira_id:v==="nenhum"?"":v})}><SelectTrigger id="risco-atribuido"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="nenhum">Ninguém, fica comigo</SelectItem>{b.cadeiras.filter(c=>c.ativo && c.id !== cad).map(c=><SelectItem key={c.id} value={c.id}>{c.nome} · {c.diretor_nome || "Sem diretor vinculado"}</SelectItem>)}</SelectContent></Select>
                {novoRisco.atribuido_cadeira_id && <p className="text-xs text-muted-foreground">{avisoQuemPrecisaAgir(b.cadeiras.find(x => x.id === novoRisco.atribuido_cadeira_id))}</p>}
              </div>
              <FormField id="risco-prazo" label={<>Prazo desejado <span className="text-muted-foreground">(opcional)</span></>}><Input type="date" value={novoRisco.prazo_desejado} onChange={e=>setNovoRisco({...novoRisco,prazo_desejado:e.target.value})}/></FormField>
              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button variant="outline" disabled={!novoRisco.descricao.trim() || registrandoRisco} onClick={registrarRisco}>{registrandoRisco ? "Registrando…" : "Registrar"}</Button>
                <Button variant="ghost" disabled={registrandoRisco} onClick={() => setNovoRiscoAberto(false)}>Fechar</Button>
              </div>
            </div>}
            {podeEditar && !visualNovo && <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="risco-tipo">Tipo do item</Label><Select value={novoRisco.tipo} onValueChange={(v) => setNovoRisco({ ...novoRisco, tipo: v })}><SelectTrigger id="risco-tipo"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(TIPO_RISCO).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label htmlFor="risco-descricao">Descrição · obrigatória ao registrar</Label><Textarea id="risco-descricao" aria-required="true" aria-label="Descrição do risco ou impedimento" placeholder={T("Descrição", "Ex.: sem acesso ao sistema X, a migração está parada; precisa de decisão do comitê")} maxLength={4000} value={novoRisco.descricao} onChange={(e) => setNovoRisco({ ...novoRisco, descricao: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="risco-impacto">Impacto</Label><Textarea id="risco-impacto" aria-label="Impacto do risco ou impedimento" value={novoRisco.impacto} onChange={e=>setNovoRisco({...novoRisco,impacto:e.target.value})} maxLength={4000}/></div>
              <div className="space-y-1"><Label>Diretor atribuído (opcional)</Label><Select value={novoRisco.atribuido_cadeira_id || "nenhum"} onValueChange={v=>setNovoRisco({...novoRisco,atribuido_cadeira_id:v==="nenhum"?"":v})}><SelectTrigger aria-label="Diretor atribuído"><SelectValue placeholder="Diretor atribuído (opcional)"/></SelectTrigger><SelectContent><SelectItem value="nenhum">Sem atribuição</SelectItem>{b.cadeiras.filter(c=>c.ativo).map(c=><SelectItem key={c.id} value={c.id}>{c.nome} · {c.diretor_nome || "Sem diretor vinculado"}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label htmlFor="risco-prazo">Prazo desejado (opcional)</Label><Input id="risco-prazo" type="date" value={novoRisco.prazo_desejado} onChange={e=>setNovoRisco({...novoRisco,prazo_desejado:e.target.value})}/></div>
              <Button variant="outline" disabled={!novoRisco.descricao.trim() || registrandoRisco} onClick={registrarRisco}>{registrandoRisco ? "Registrando…" : "Registrar item"}</Button>
            </div>}
            {ci.riscos.trim() && <div className="rounded bg-muted p-2 text-sm"><p className="text-xs text-muted-foreground">Registro antigo desta semana</p><p className="whitespace-pre-wrap">{ci.riscos}</p></div>}
            </BlocoPergunta>
          </section>

          <BlocoPergunta ativo={visualNovo} numero={`${nP("riscos")}.2`} titulo="Impedimentos recebidos" ajuda="metas.semanal.impedimentos-recebidos" pergunta="Algum diretor sinalizou um impedimento para você? Responda cada um.">
            <ImpedimentosRecebidos itens={impedimentos} cadeira={cad} ciclo={sem} editar={podeEditar} governanca={b.isGovernanca} onReload={carregarImpedimentos} semTitulo={visualNovo} />
          </BlocoPergunta>
          {erroImpedimentos && <p role="alert" className="text-destructive">Não foi possível carregar os impedimentos.</p>}
          </div>

          <div id="bloco-atas" className={cn("space-y-2", !ve("reunioes") && "hidden")}>{!visualNovo && <h2 className="font-semibold"><TituloComAjuda id="metas.semanal.atas">4. Pendências das reuniões</TituloComAjuda></h2>}
          <BlocoPergunta ativo={visualNovo} numero={`${nP("reunioes")}.1`} titulo="Pendências das reuniões" ajuda="metas.semanal.atas" pergunta="Em que pé está cada pendência?">
          <PendenciasComites status={co.atas ?? []} onStatus={(st: AtaStatus) => setCo({ ...co, atas: [...(co.atas ?? []).filter((x) => x.gov_acao_id !== st.gov_acao_id), st] })} cadeira={cad} usuario={b.user?.id} podeEditar={podeEditar} admin={access.roles.some((r) => r === "admin" || r === "super_admin")}
            vinculadas={ci.prioridades.flatMap((p) => (p.gov_acao_id ? [p.gov_acao_id] : []))}
            onPuxar={(acao) => {
              if (!podeEditar) return;
              const r = puxarAcao(ci.prioridades, acao);
              if (r.erro === "duplicada") return toast.info("Esta pendência já está nas prioridades.");
              if (r.erro === "cheio") return toast.error("Limite de 5 prioridades atingido.");
              setCi({ ...ci, prioridades: r.prioridades.map((p: any) => ({ ...novaPri(), ...p, id: p.id ?? novoId(), responsavel: p.responsavel ?? { tipo: "eu" }, prazo: p.prazo ?? "" })) });
            }} />
          </BlocoPergunta>
          </div>

          <section className={cn("scroll-mt-40", !visualNovo && "space-y-3 border-b py-5", !ve("semana") && "hidden")} id="bloco-extras" tabIndex={-1}>
            <BlocoPergunta ativo={visualNovo} numero={`${nP("semana")}.3`} titulo="Outras entregas" ajuda="metas.semanal.outras-entregas" pergunta="Entregou algo fora das prioridades?">
              <EntregasExtras lista={co.extras_lista ?? []} onChange={extras_lista => setCo({ ...co, extras_lista })} disabled={!podeEditar} legado={co} governanca={b.isGovernanca} semTitulo={visualNovo} />
            </BlocoPergunta>
            <BlocoPergunta ativo={visualNovo} numero={`${nP("semana")}.4`} titulo="Avaliação da semana" ajuda="metas.semanal.avaliacao-semana" pergunta="Como foi a semana, de 1 a 5?">
              <Escala lbl={T("Avaliação da semana (1 = ruim, 5 = excelente)", "1 = ruim, 5 = excelente")} v={co.ritmo} on={(n) => setCo({ ...co, ritmo: n })} />
            </BlocoPergunta>
          </section>
          {/* Status Report dos projetos: no formulário em passos fica em "Como foi a semana" (pedido da Naira, 02/12/2026). */}
          {mesSR && cad && <div className={cn(!ve("semana") && "hidden")}>
            <BlocoPergunta ativo={visualNovo} numero={`${nP("semana")}.5`} titulo={`Status Report dos projetos · ${mesSR.slice(5, 7)}/${mesSR.slice(0, 4)}`} ajuda="metas.semanal.status-report" pergunta="Último ciclo do mês: como está cada projeto em que sua cadeira é a principal?">
              <StatusReportCiclo cadeira={cad} competencia={mesSR} ciclo={sem} podeEditar={podeEditar} userId={b.user?.id}
                userNome={b.perfis.find((p) => p.user_id === b.user?.id)?.display_name ?? b.user?.email ?? null} onResumo={setResumoSR} semTitulo={visualNovo} />
            </BlocoPergunta>
          </div>}
        </TabsContent>

        <TabsContent value="checkin" className="space-y-4">
          {!visualNovo && <p className="text-sm text-muted-foreground">Prioridades estratégicas que serão cobradas no próximo checkout.</p>}
          <section className={cn("scroll-mt-40", !visualNovo && "space-y-4 border-b py-5")} id="bloco-prioridades" tabIndex={-1}>
            {!visualNovo && <h2 className="font-semibold"><TituloComAjuda id="metas.semanal.prioridades">Prioridades estratégicas da semana de {fmtSem(sem)}</TituloComAjuda></h2>}
            <BlocoPergunta ativo={visualNovo} numero={`${nP("plano")}.1`} titulo={`Prioridades da semana de ${fmtSem(sem)}`} ajuda="metas.semanal.prioridades" pergunta="O que você vai entregar nesta semana? Isso será cobrado no próximo checkout.">
            {ci.prioridades.map((p, i) => {
              const set = (x: Partial<PrioridadeV2>) => setCi({ ...ci, prioridades: ci.prioridades.map((q, j) => (j === i ? { ...q, ...x } : q)) });
              const remover = podeEditar && <Button variant="ghost" size="icon" aria-label="Remover prioridade" onClick={() => setCi({ ...ci, prioridades: ci.prioridades.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>;
              // Proposta A (03/12/2026): 3 campos; os vínculos vêm do projeto ou da iniciativa escolhida, só para conferir.
              if (visualNovo) {
                const fonte = fonteDaPrioridade(p);
                const grupos = [
                  { grupo: "Projetos estratégicos (PMO)", itens: projetosDaCadeira(projetos, apoioCad, cad, normalizarVinculos(p.vinculos).projetos).map((x) => ({ value: `p:${x.id}`, label: `${x.codigo ? x.codigo + " · " : ""}${x.nome}${x.apoio ? " · Apoio" : ""}` })) },
                  { grupo: "Iniciativas", itens: [...inis, ...b.iniciativas.filter((x) => x.id === p.iniciativa_id && !inis.some((y) => y.id === x.id))].map((x) => ({ value: `i:${x.id}`, label: x.titulo })) },
                ];
                const rotulo = fonte === "nenhum" ? "Sem projeto/iniciativa" : fonte === "varios" ? "Vínculos escolhidos antes" : grupos.flatMap((g) => g.itens).find((o) => o.value === fonte)?.label ?? (fonte.startsWith("p:") ? "Projeto" : "Iniciativa");
                const escolher = async (valor: string) => {
                  let secundarios: { tipo: string; ref_id: string }[] = [];
                  if (valor.startsWith("i:")) {
                    const { data, error } = await db.from("mt_acao_vinculos").select("tipo,ref_id").eq("iniciativa_id", valor.slice(2));
                    if (error) return toast.error("Não foi possível ler os vínculos da iniciativa. Tente de novo.");
                    secundarios = data ?? [];
                  }
                  const novo = vinculosDaFonte(valor, { projetos, iniciativas: b.iniciativas, indicadores: b.indicadores, objetivos: b.objetivos, secundarios });
                  // Depois da leitura, parte do formulário mais recente (o diretor pode ter digitado enquanto carregava).
                  const c = ciRef.current; setCi({ ...c, prioridades: c.prioridades.map((q) => (q.id === p.id ? { ...q, ...novo } : q)) });
                };
                const rotulos = rotulosDosVinculos(p.vinculos, b.indicadores, projetos);
                return (
                  <div key={p.id} className="space-y-3 rounded border bg-background p-3">
                    {p.gov_acao_id && <Badge variant="secondary">Comitê {p.gov_comite_codigo || "—"}</Badge>}
                    <div className="flex items-start gap-2">
                      <FormField id={`pri-${i}-titulo`} className="flex-1" label={`${i + 1}. O que vai entregar?`} required error={erroCampo(`pri-${i}-titulo`)}><Input placeholder="Ex.: fechar o contrato com o fornecedor X" value={p.titulo} disabled={!podeEditar} onChange={(e) => set({ titulo: e.target.value })} /></FormField>
                      {remover && <div className="pt-7">{remover}</div>}
                    </div>
                    <div className="space-y-1.5 min-w-0"><Label id={`pri-${i}-fonte-l`}>De qual projeto ou iniciativa? <span className="text-muted-foreground">(opcional)</span></Label>
                      <FonteSelect labelId={`pri-${i}-fonte-l`} valor={fonte} rotulo={rotulo} grupos={grupos} disabled={!podeEditar} onChange={(v) => void escolher(v)} />
                      {fonte !== "nenhum" && <p className="break-words text-xs text-muted-foreground">Vínculo (vem do cadastro): {rotulos.length ? rotulos.join(" · ") : "sem vínculo no cadastro"}</p>}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-[1fr_160px]">
                      <FormField id={`pri-${i}-resultado`} label={<>Resultado esperado até sexta <span className="text-muted-foreground">(opcional)</span></>}><Input placeholder="Ex.: contrato assinado e enviado ao financeiro" value={p.resultado} disabled={!podeEditar} onChange={(e) => set({ resultado: e.target.value })} /></FormField>
                      <FormField id={`pri-${i}-prazo`} label="Prazo" required={!!p.titulo.trim()} error={erroCampo(`pri-${i}-prazo`)}><Input type="date" value={p.prazo} disabled={!podeEditar} onChange={(e) => set({ prazo: e.target.value })} /></FormField>
                    </div>
                    {/* Responsável: o diretor. Só aparece para corrigir uma prioridade antiga com responsável incompleto. */}
                    {!responsavelOk(p.responsavel) && <div className="space-y-1"><Label>Responsável pela entrega</Label>{RespSelect({ id: `pri-${i}-resp`, v: p.responsavel, on: (r) => set({ responsavel: r }) })}</div>}
                  </div>
                );
              }
              return (
                <div key={p.id} className={cn("grid gap-2 rounded border p-3 md:grid-cols-[1fr_1fr_auto]", visualNovo && "bg-background")}>
                  {p.gov_acao_id && <div className="md:col-span-3"><Badge variant="secondary">Comitê {p.gov_comite_codigo || "—"}</Badge></div>}
                  <FormField id={`pri-${i}-titulo`} label={`Prioridade ${i + 1}`} error={erroCampo(`pri-${i}-titulo`)}><Input placeholder={T("Título da prioridade", "Ex.: fechar o contrato com o fornecedor X")} value={p.titulo} disabled={!podeEditar} onChange={(e) => set({ titulo: e.target.value })} /></FormField>
                  <div className="space-y-1.5 min-w-0"><Label htmlFor={`pri-${i}-iniciativa`}>Iniciativa vinculada (opcional)</Label><Select value={p.iniciativa_id || "none"} onValueChange={(v) => set({ iniciativa_id: v === "none" ? "" : v })} disabled={!podeEditar}>
                    <SelectTrigger id={`pri-${i}-iniciativa`}><SelectValue placeholder="Iniciativa vinculada" /></SelectTrigger>
                    <SelectContent><SelectItem value="none">Sem iniciativa vinculada</SelectItem>
                      {inis.map((x) => <SelectItem key={x.id} value={x.id}>{x.titulo} · {STATUS_INI[statusEfetivo(x)]}</SelectItem>)}</SelectContent>
                  </Select></div>
                  {podeEditar && <Button variant="ghost" size="icon" aria-label="Remover prioridade" onClick={() => setCi({ ...ci, prioridades: ci.prioridades.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>}
                  <FormField id={`pri-${i}-resultado`} className="md:col-span-2" label="Resultado esperado até sexta (opcional)"><Input placeholder={T(undefined, "Ex.: contrato assinado e enviado ao financeiro")} value={p.resultado} disabled={!podeEditar} onChange={(e) => set({ resultado: e.target.value })} /></FormField>
                  <div className="md:col-span-2 grid gap-2 sm:grid-cols-[160px_1fr]">
                    <FormField id={`pri-${i}-prazo`} label="Prazo" required={!!p.titulo.trim()} error={erroCampo(`pri-${i}-prazo`)}><Input type="date" value={p.prazo} disabled={!podeEditar} onChange={(e) => set({ prazo: e.target.value })} /></FormField>
                    <div className="space-y-1"><Label>Responsável pela entrega</Label>{RespSelect({ id: `pri-${i}-resp`, v: p.responsavel, on: (r) => set({ responsavel: r }) })}</div>
                  </div>
                  <VinculosAcao id={`pri-${i}-vinc`} valor={p.vinculos} onChange={(v) => set({ vinculos: v })} indicadores={b.indicadores} okrs={b.okrs} objetivos={b.objetivos} projetos={projetos} apoio={apoioVinc} cadeira={cad} disabled={!podeEditar} />
                </div>
              );
            })}
            {podeEditar && ci.prioridades.length < 5 && <Button variant="outline" size="sm" onClick={() => setCi({ ...ci, prioridades: [...ci.prioridades, novaPri()] })}><Plus className="h-4 w-4 mr-1" /> Prioridade (até 5)</Button>}
            </BlocoPergunta>
          </section>

          <section className={cn("scroll-mt-40", !visualNovo && "space-y-3 border-b py-5")} id="bloco-apoio" tabIndex={-1}>
            <BlocoPergunta ativo={visualNovo} numero={`${nP("plano")}.2`} titulo="Apoio e confiança" ajuda="metas.semanal.apoio-confianca" pergunta="Precisa de apoio de alguém? E qual a sua confiança em cumprir a semana?">
            <div className="space-y-1"><Label htmlFor="semanal-apoio">{T("Apoio necessário (de quem e para quê) · opcional", <>Apoio necessário (de quem e para quê) <span className="text-muted-foreground">(opcional)</span></>)}</Label><Textarea id="semanal-apoio" placeholder={T(undefined, "Ex.: preciso do Financeiro para liberar a verba do evento até quinta")} rows={3} value={ci.apoio} disabled={!podeEditar} onChange={(e) => setCi({ ...ci, apoio: e.target.value })} /></div>
            <Escala lbl="Confiança em cumprir a semana (1 = baixa, 5 = alta)" v={ci.confianca} on={(n) => setCi({ ...ci, confianca: n })} />
            </BlocoPergunta>
          </section>
        </TabsContent>
      </Tabs>
      </div>

      {ve("revisao") && <Revisao pend={[...pendOut.map((p) => ({ ...p, aba: "checkout" as Tipo })), ...pendIn.map((p) => ({ ...p, aba: "checkin" as Tipo }))]} blocos={[
        ...(visualNovo ? (passos.includes("farol") ? [{ aba: "checkout" as Tipo, id: "bloco-farol", txt: `Indicadores fora da meta: ${justFarol.filter((j) => j.cor === "vermelho").length} vermelho(s), ${justFarol.filter((j) => j.cor === "amarelo").length} amarelo(s)${retrato.some((k) => k.desvio_critico) ? ` · ${retrato.filter((k) => k.desvio_critico).length} desvio(s) crítico(s)` : ""}` }] : []) : [{ aba: "checkout" as Tipo, id: "bloco-kpis", txt: `KPIs: ${respostas.length}/${retrato.length} respondidos · ${respostas.filter((k) => k.ok === false).length} "Não" · ${co.kpis_resposta.filter((k) => k.ok === false && k.vira_iniciativa && k.plano.trim()).length} plano(s) viram iniciativa` }]),
        { aba: "checkout", id: "bloco-entregas", txt: `Entregas: ${entregasAtuais.filter((e) => e.status === "entregue").length} de ${entregasAtuais.length}${co.entregas.length > entregasAtuais.length ? ` · ${co.entregas.length - entregasAtuais.length} de semanas anteriores` : ""}` },
        { aba: "checkout", id: "bloco-riscos", txt: `Riscos/impedimentos abertos: ${abertos.length}` },
        { aba: "checkout", id: "bloco-atas", txt: `Pendências de atas com seu status: ${(co.atas ?? []).filter((a) => a.status).length} · ${(co.atas ?? []).filter((a) => a.status === "entregue").length} aguardando baixa` },
        ...(mesSR ? [{ aba: "checkout" as Tipo, id: "bloco-status-report", txt: `Status report: ${resumoSR.completos} de ${resumoSR.total} projeto(s) completos${resumoSR.pendentes.length ? ` · pendente (não bloqueia o envio): ${resumoSR.pendentes.join(", ")}` : ""}` }] : []),
        { aba: "checkin", id: "bloco-prioridades", txt: `Prioridades: ${ci.prioridades.filter((p) => p.titulo.trim()).length}` },
        { aba: "checkin", id: "bloco-apoio", txt: `Apoio: ${ci.apoio.trim() ? "preenchido" : "—"} · Confiança ${ci.confianca}/5` },
      ]} />}

      {podeEditar && <div className="sticky bottom-0 z-30 border-t bg-background py-3 pr-12 sm:pr-14 flex flex-wrap items-center justify-between gap-3">
        <SaveFeedback state={salvo} onRetry={() => void flush()} />
        {visualNovo ? <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {idxPasso > 0 && <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => irParaPasso(passos[idxPasso - 1])}><ArrowLeft className="mr-1 h-4 w-4" />Voltar</Button>}
          {passoAtual !== "revisao" && <Button className="flex-1 sm:flex-none" onClick={() => irParaPasso(passos[idxPasso + 1])}>Próximo: {PASSO_LBL[passos[idxPasso + 1]]}<ArrowRight className="ml-1 h-4 w-4" /></Button>}
          {passoAtual === "revisao" && <Button className="flex-1 sm:flex-none" disabled={pendIn.length + pendOut.length > 0 || enviando || salvo.estado === "salvando"} onClick={enviarCiclo}><Send className="mr-1 h-4 w-4" />{enviando ? "Enviando…" : cicloEnviado ? "Reenviar ciclo" : "Enviar ciclo"}</Button>}
        </div> : <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => { setAba(aba === "checkout" ? "checkin" : "checkout"); setSecao(aba === "checkout" ? "bloco-prioridades" : "bloco-kpis"); setTimeout(() => irPara(aba === "checkout" ? "bloco-prioridades" : "bloco-kpis"), 50); }}><ArrowRight className="mr-1 h-4 w-4" />{aba === "checkout" ? T("Check-in", "Ir para o plano da semana") : T("Checkout", "Voltar para a semana passada")}</Button>
          <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => navegar("revisao-ciclo")}><ListChecks className="mr-1 h-4 w-4" />{visualNovo ? `Revisar · ${faltaTexto(pendIn.length + pendOut.length)}` : `Revisar${pendIn.length + pendOut.length > 0 ? ` (${pendIn.length + pendOut.length})` : ""}`}</Button>
          <Button className="flex-1 sm:flex-none" disabled={pendIn.length + pendOut.length > 0 || enviando || salvo.estado === "salvando"} onClick={enviarCiclo}><Send className="mr-1 h-4 w-4" />{enviando ? "Enviando…" : seloCiclo(rows.find(r => r.tipo === "checkin"), rows.find(r => r.tipo === "checkout"), sem).estado === "enviado" ? "Reenviar ciclo" : "Enviar ciclo"}</Button>
        </div>}
      </div>}

    </div>
  );
}
