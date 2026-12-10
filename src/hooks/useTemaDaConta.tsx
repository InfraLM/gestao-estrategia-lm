import { useCallback, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { deNextThemes, paraNextThemes, proximoTema, temaDoBanco, TEMA_PADRAO } from "@/lib/tema";

// Se a pessoa clicar no botão antes de a leitura da conta voltar,
// a escolha dela vale e a leitura não desfaz o clique.
let escolheuNestaAba = false;

/**
 * Ao entrar, aplica o tema salvo na conta. Ao sair, volta ao padrão (claro),
 * para a próxima pessoa no mesmo aparelho não herdar a escolha.
 * Fica uma vez só, dentro do AuthProvider.
 */
export function SincronizarTemaDaConta() {
  const { user } = useAuth();
  const { setTheme } = useTheme();
  const ultimoUsuario = useRef<string | null>(null);

  useEffect(() => {
    const uid = user?.id ?? null;
    const anterior = ultimoUsuario.current;
    ultimoUsuario.current = uid;

    if (!uid) {
      if (anterior) {
        escolheuNestaAba = false;
        setTheme(paraNextThemes(TEMA_PADRAO));
      }
      return;
    }

    let vivo = true;
    supabase
      .from("profiles")
      .select("tema")
      .eq("user_id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        // Sem resposta (rede, coluna ainda não criada): fica o que o aparelho já tinha.
        if (!vivo || error || !data || escolheuNestaAba) return;
        setTheme(paraNextThemes(temaDoBanco(data.tema)));
      });
    return () => {
      vivo = false;
    };
  }, [user?.id, setTheme]);

  return null;
}

/** Tema atual e a troca (salva na conta da pessoa). */
export function useTemaDaConta() {
  const { resolvedTheme, setTheme } = useTheme();
  const { user } = useAuth();
  const tema = deNextThemes(resolvedTheme);

  const alternar = useCallback(async () => {
    const novo = proximoTema(tema);
    escolheuNestaAba = true;
    setTheme(paraNextThemes(novo));
    if (!user) return;
    const { error } = await supabase.rpc("definir_meu_tema", { p_tema: novo });
    if (error) {
      toast.error("Não deu para salvar o tema na sua conta", {
        description: "Ele vale neste aparelho. Tente de novo mais tarde.",
      });
    }
  }, [tema, setTheme, user]);

  return { tema, alternar };
}
