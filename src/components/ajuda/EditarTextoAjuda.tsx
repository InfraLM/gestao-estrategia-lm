import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type CampoTexto = { campo: string; rotulo: string; lista?: boolean };

/**
 * Botão "Editar texto" (só Governança): abre um formulário com os campos de texto da ajuda.
 * Campos de lista (ex.: passos de "como usar") são editados um por linha.
 */
export function EditarTextoAjuda<T extends object>({ titulo, valor, campos, editado, salvar, restaurar }: {
  titulo: string;
  valor: T;
  campos: CampoTexto[];
  editado: boolean;
  salvar: (v: T) => Promise<void>;
  restaurar: () => Promise<void>;
}) {
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);
  const v = valor as Record<string, unknown>;

  const abrir = () => {
    setRascunho(Object.fromEntries(campos.map((c) => [c.campo, c.lista ? ((v[c.campo] as string[] | undefined) ?? []).join("\n") : String(v[c.campo] ?? "")])));
    setAberto(true);
  };

  const executar = async (fn: () => Promise<void>, msg: string) => {
    setSalvando(true);
    try { await fn(); toast.success(msg); setAberto(false); }
    catch (e: any) { toast.error(e?.message ?? "Não foi possível salvar"); }
    finally { setSalvando(false); }
  };

  const montar = (): T => {
    const novo: Record<string, unknown> = { ...v };
    for (const c of campos) {
      const t = (rascunho[c.campo] ?? "").trim();
      novo[c.campo] = c.lista ? t.split("\n").map((l) => l.trim()).filter(Boolean) : t;
    }
    return novo as T;
  };

  return (
    <>
      <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={abrir}>
        <Pencil className="h-3 w-3 mr-1" /> Editar texto{editado ? " · editado" : ""}
      </Button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar explicação · {titulo}</DialogTitle>
            <DialogDescription>O texto novo vale para todos na hora. "Voltar ao texto original" desfaz a edição.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {campos.map((c) => (
              <label key={c.campo} className="block space-y-1">
                <span className="text-xs font-semibold text-muted-foreground">{c.rotulo}{c.lista ? " (um item por linha)" : ""}</span>
                <Textarea rows={c.lista ? 5 : 3} value={rascunho[c.campo] ?? ""} onChange={(e) => setRascunho((r) => ({ ...r, [c.campo]: e.target.value }))} />
              </label>
            ))}
          </div>
          <DialogFooter className="gap-2">
            {editado && <Button variant="outline" disabled={salvando} onClick={() => executar(restaurar, "Texto original restaurado")}>Voltar ao texto original</Button>}
            <Button disabled={salvando} onClick={() => executar(() => salvar(montar()), "Explicação salva")}>
              {salvando && <Loader2 className="h-4 w-4 mr-1 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
