import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TELAS, opcoesComId, opcoesDeAprovacao, type PedidoDecisao } from "../lib/pedidos";

// Formulário da Governança para deixar uma pergunta (decisão ou aprovação) presa a uma tela, para uma pessoa.
// Insert direto pelo cliente: a RLS (pd_eh_gov) só deixa a Governança criar.
export type Usuario = { user_id: string; display_name: string | null; email: string | null };
const db = supabase as any;

export const nomeDoUsuario = (u: Pick<Usuario, "display_name" | "email"> | undefined | null) => u?.display_name || u?.email || "—";

interface Props {
  usuarios: Usuario[];
  onCriado(p: PedidoDecisao): void;
}

export default function FormPedido({ usuarios, onCriado }: Props) {
  const [tela, setTela] = useState("");
  const [ancora, setAncora] = useState("");
  const [para, setPara] = useState("");
  const [tipo, setTipo] = useState<"decisao" | "aprovacao">("decisao");
  const [pergunta, setPergunta] = useState("");
  const [contexto, setContexto] = useState("");
  const [rotulos, setRotulos] = useState<string[]>(["", ""]);
  const [aceitaTexto, setAceitaTexto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function mudarTipo(t: "decisao" | "aprovacao") {
    setTipo(t);
    if (t === "aprovacao") { setRotulos(opcoesDeAprovacao().map((o) => o.rotulo)); setAceitaTexto(true); }
    else { setRotulos(["", ""]); setAceitaTexto(false); }
  }

  const opcoes = opcoesComId(rotulos);
  const falta = !tela ? "Escolha a tela." : !para ? "Escolha para quem é o pedido." : !pergunta.trim() ? "Escreva a pergunta."
    : !opcoes.length && !aceitaTexto ? "Coloque ao menos uma opção ou ligue o campo aberto." : null;

  async function salvar() {
    if (falta || salvando) { setErro(falta); return; }
    setSalvando(true);
    setErro(null);
    const { data, error } = await db.from("pedidos_decisao").insert({
      tela, tela_nome: TELAS.find((t) => t.rota === tela)?.nome ?? tela, ancora: ancora.trim() || null, tipo,
      para_usuario_id: para, pergunta: pergunta.trim(), contexto: contexto.trim() || null, opcoes, aceita_texto: aceitaTexto,
    }).select("*").single();
    setSalvando(false);
    if (error || !data) { setErro("Não foi possível salvar o pedido. " + (error?.message ?? "")); return; }
    setAncora(""); setPergunta(""); setContexto(""); mudarTipo(tipo);
    onCriado(data as PedidoDecisao);
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Tela onde o pedido aparece</Label>
          <Select value={tela} onValueChange={setTela}>
            <SelectTrigger><SelectValue placeholder="Escolha a tela" /></SelectTrigger>
            <SelectContent>{TELAS.map((t) => <SelectItem key={t.rota} value={t.rota}>{t.nome}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pd-ancora">Ponto da tela (opcional)</Label>
          <Input id="pd-ancora" value={ancora} onChange={(e) => setAncora(e.target.value)} placeholder="ex.: pr-linha-okr1" />
          <p className="text-xs text-muted-foreground">Id do elemento que o botão "Mostrar na tela" rola e destaca.</p>
        </div>
        <div className="space-y-1.5">
          <Label>Para quem</Label>
          <Select value={para} onValueChange={setPara}>
            <SelectTrigger><SelectValue placeholder="Escolha a pessoa" /></SelectTrigger>
            <SelectContent>
              {usuarios.map((u) => <SelectItem key={u.user_id} value={u.user_id}>{nomeDoUsuario(u)}{u.display_name && u.email ? ` · ${u.email}` : ""}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Tipo</Label>
          <Select value={tipo} onValueChange={(v) => mudarTipo(v as "decisao" | "aprovacao")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="decisao">Decisão</SelectItem>
              <SelectItem value="aprovacao">Aprovação de entrega</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pd-pergunta">Pergunta</Label>
        <Textarea id="pd-pergunta" value={pergunta} onChange={(e) => setPergunta(e.target.value)} rows={2} placeholder="ex.: Quem vê o Painel de resultados além da Governança?" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="pd-contexto">Contexto (opcional)</Label>
        <Textarea id="pd-contexto" value={contexto} onChange={(e) => setContexto(e.target.value)} rows={2} placeholder="Explicação curta; pode ter um link (print, PR)." />
      </div>

      <div className="space-y-2">
        <Label>Opções de resposta</Label>
        {rotulos.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input value={r} onChange={(e) => setRotulos((l) => l.map((x, j) => (j === i ? e.target.value : x)))} placeholder={`Opção ${i + 1}`} aria-label={`Opção ${i + 1}`} />
            <Button type="button" variant="ghost" size="icon" aria-label={`Tirar a opção ${i + 1}`} onClick={() => setRotulos((l) => l.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => setRotulos((l) => [...l, ""])}><Plus className="h-4 w-4" /> Adicionar opção</Button>
      </div>

      <div className="flex items-center gap-3">
        <Switch id="pd-texto" checked={aceitaTexto} onCheckedChange={setAceitaTexto} />
        <Label htmlFor="pd-texto" className="font-normal">Campo aberto ("outra resposta / comentário")</Label>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button onClick={salvar} disabled={salvando} className="rounded-full">
        {salvando && <Loader2 className="h-4 w-4 animate-spin" />} Criar pedido
      </Button>
    </div>
  );
}
