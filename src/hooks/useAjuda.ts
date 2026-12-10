import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useModuleAccess } from "@/hooks/useModuleAccess";

/**
 * Versões editadas dos textos de ajuda (chaves `ajuda.*` em `conteudo_editavel`).
 * Uma leitura só para o app inteiro: são dezenas de "?" por tela e cada um só consulta este cache.
 * Se a pessoa não puder ler a tabela, fica valendo o texto do código.
 */
let cache: Record<string, unknown> | null = null;
let carregando: Promise<void> | null = null;
const ouvintes = new Set<() => void>();
let permissao: Promise<boolean> | null = null;
let permissaoUid: string | null = null;

async function carregar() {
  const { data } = await (supabase as any).from("conteudo_editavel").select("chave,valor").like("chave", "ajuda.%");
  cache = Object.fromEntries(((data as { chave: string; valor: unknown }[]) ?? []).map((r) => [r.chave, r.valor]));
  ouvintes.forEach((o) => o());
}

/** Quem edita os textos de ajuda: a Governança (e o Admin Principal). */
async function podeEditar(): Promise<boolean> {
  const { data, error } = await (supabase as any).rpc("revisao_permissoes");
  if (error) return false;
  return !!(data as { governanca?: boolean } | null)?.governanca;
}

export function useAjudaEditavel<T extends object>(chave: string, padrao: T) {
  const { user } = useAuth();
  const access = useModuleAccess();
  const [, forcar] = useState(0);
  const [gov, setGov] = useState(false);

  useEffect(() => {
    const o = () => forcar((n) => n + 1);
    ouvintes.add(o);
    if (!cache && !carregando) carregando = carregar().finally(() => { carregando = null; });
    return () => { ouvintes.delete(o); };
  }, []);

  useEffect(() => {
    if (!user) { setGov(false); return; }
    if (!permissao || permissaoUid !== user.id) { permissaoUid = user.id; permissao = podeEditar(); }
    let vivo = true;
    void permissao.then((v) => { if (vivo) setGov(v); });
    return () => { vivo = false; };
  }, [user]);

  const salvo = cache?.[chave] as Partial<T> | undefined;
  const data: T = salvo && typeof salvo === "object" ? { ...padrao, ...salvo } : padrao;

  const salvar = useCallback(async (valor: T) => {
    const { error } = await (supabase as any).from("conteudo_editavel").upsert({
      chave, valor, atualizado_por: user?.id ?? null, atualizado_por_nome: user?.email ?? null,
    });
    if (error) throw error;
    cache = { ...(cache ?? {}), [chave]: valor };
    ouvintes.forEach((o) => o());
  }, [chave, user]);

  /** Volta ao texto do código. Grava um objeto vazio (sem apagar a linha: o histórico de quem mexeu fica). */
  const restaurar = useCallback(() => salvar({} as T), [salvar]);

  return { data, salvar, restaurar, editado: !!salvo && typeof salvo === "object" && Object.keys(salvo).length > 0, podeEditar: gov || access.isSuperAdmin };
}
