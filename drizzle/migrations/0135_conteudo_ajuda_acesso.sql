-- 0135: textos de ajuda (chaves ajuda.%) legíveis por todos e editáveis só pela Governança
-- Objetivo: os "?" e o Glossário valem para todo usuário liberado; só a Governança edita.
-- Data: 10/12/2026 · Autor: Arthur Matos (via Claude) · Origem: PR #37 (explicações e glossário)

-- 1) Leitura: ajuda.% não depende do módulo Estratégia (a policy "ler conteudo" já barra o líder restrito)
ALTER POLICY acesso_consulta ON public.conteudo_editavel
  USING (chave LIKE 'ajuda.%' OR public.acesso_modulo(auth.uid(), public.modulo_conteudo(chave), false));

-- 2) Gravação: ajuda.% só pela Governança (mt_is_governanca já inclui super_admin e admin)
ALTER POLICY acesso_inserir ON public.conteudo_editavel
  WITH CHECK (CASE WHEN chave LIKE 'ajuda.%' THEN public.mt_is_governanca(auth.uid())
                   ELSE public.acesso_modulo(auth.uid(), public.modulo_conteudo(chave), true) END);
ALTER POLICY acesso_atualizar ON public.conteudo_editavel
  USING (CASE WHEN chave LIKE 'ajuda.%' THEN public.mt_is_governanca(auth.uid())
              ELSE public.acesso_modulo(auth.uid(), public.modulo_conteudo(chave), true) END)
  WITH CHECK (CASE WHEN chave LIKE 'ajuda.%' THEN public.mt_is_governanca(auth.uid())
                   ELSE public.acesso_modulo(auth.uid(), public.modulo_conteudo(chave), true) END);

-- 3) Governança por perfil (mt_usuarios) também pode gravar ajuda.%
CREATE POLICY "ajuda: governanca insere" ON public.conteudo_editavel
  FOR INSERT TO authenticated
  WITH CHECK (chave LIKE 'ajuda.%' AND public.mt_is_governanca(auth.uid()));
CREATE POLICY "ajuda: governanca atualiza" ON public.conteudo_editavel
  FOR UPDATE TO authenticated
  USING (chave LIKE 'ajuda.%' AND public.mt_is_governanca(auth.uid()))
  WITH CHECK (chave LIKE 'ajuda.%' AND public.mt_is_governanca(auth.uid()));