-- Objetivo: guardar na conta de cada pessoa o tema escolhido (claro ou escuro)
-- Data: 10/12/2026
-- Autor: Arthur/Claude
-- Origem: pedido do Arthur, tema escuro

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tema text NOT NULL DEFAULT 'claro';

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'profiles_tema_valido') THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_tema_valido CHECK (tema IN ('claro','escuro'));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.definir_meu_tema(p_tema text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Entre no app para escolher o tema';
  END IF;
  IF p_tema IS NULL OR p_tema NOT IN ('claro','escuro') THEN
    RAISE EXCEPTION 'Tema inválido';
  END IF;
  UPDATE public.profiles SET tema = p_tema WHERE user_id = auth.uid();
  RETURN p_tema;
END $$;

REVOKE ALL ON FUNCTION public.definir_meu_tema(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.definir_meu_tema(text) TO authenticated;