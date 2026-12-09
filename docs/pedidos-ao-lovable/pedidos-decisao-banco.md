# Pedido ao Lovable: tabela e regras dos pedidos de decisão (09/12/2026)

Cole no chat do Lovable (projeto "Gestão e Estratégia LM"). Branch de origem: `arthur/governanca-pedidos-de-decisao`.

---

**Título:** Governança: tabela `pedidos_decisao` e funções de resposta (pedidos de decisão na própria tela)

**Contexto:** a Governança passa a deixar perguntas de decisão ou de aprovação presas a uma tela do app, para uma pessoa (quase sempre a Naira). Só essa pessoa vê o pedido e responde ali mesmo; a resposta só registra (nada muda sozinho no app). A Governança vê todos, cria, cancela, registra a resposta que chegou pelo WhatsApp e marca como aplicado. O front (botão na tela, sino com contador real, tela `/governanca/pedidos`) e a edge function `pedidos-decisao-responder` vêm no PR desse branch. Falta o banco. O SQL abaixo já foi testado (PGlite, `src/test/pedidosDecisaoBanco.test.ts`, 10 testes passando).

**O que fazer:** criar a migration com o próximo número livre em `drizzle/migrations` (hoje seria `0133_pedidos_decisao.sql`) com **exatamente** o SQL abaixo e aplicá-la no banco. É uma tabela nova: não há `DROP`, `DELETE` nem alteração de dados existentes. Depois, atualizar `src/integrations/supabase/types.ts`.

```sql
-- Pedidos de decisão e aprovação na própria tela
-- Objetivo: a Governança deixa uma pergunta (decisão ou aprovação) presa a uma tela do app para uma pessoa
--   (quase sempre a Naira). Só essa pessoa vê o pedido e responde ali mesmo; a resposta só REGISTRA
--   (nada muda sozinho no app). A Governança vê todos, cria, cancela, registra resposta recebida pelo
--   WhatsApp e marca como aplicado.
-- Data: 09/12/2026. Autor: Arthur Matos (com Claude). Origem: desenho "Pedidos de decisão" de 09/12/2026
--   (branch arthur/governanca-pedidos-de-decisao). Tabela nova: nenhum comando destrutivo.

CREATE TABLE IF NOT EXISTS public.pedidos_decisao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tela text NOT NULL,
  tela_nome text NOT NULL,
  ancora text,
  tipo text NOT NULL DEFAULT 'decisao' CHECK (tipo IN ('decisao','aprovacao')),
  para_usuario_id uuid NOT NULL,
  pergunta text NOT NULL CHECK (length(btrim(pergunta)) > 0),
  contexto text,
  opcoes jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(opcoes) = 'array'),
  aceita_texto boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto','respondido','aplicado','cancelado')),
  versao int NOT NULL DEFAULT 0,
  resposta_opcao_id text,
  resposta_texto text,
  respondido_por uuid,
  respondido_em timestamptz,
  canal_resposta text CHECK (canal_resposta IN ('app','whatsapp')),
  respostas_anteriores jsonb NOT NULL DEFAULT '[]'::jsonb,
  aplicado_em timestamptz,
  nota_aplicacao text,
  decisao_estrategica_id uuid REFERENCES public.decisoes_estrategicas(id),
  lia_avisada_em timestamptz,
  lia_erro text,
  criado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.pedidos_decisao IS 'Perguntas de decisão/aprovação presas a uma tela, para um usuário. A resposta só registra; quem aplica é a Governança.';
CREATE INDEX IF NOT EXISTS pedidos_decisao_para_status_idx ON public.pedidos_decisao (para_usuario_id, status);

CREATE TRIGGER pedidos_decisao_updated_at BEFORE UPDATE ON public.pedidos_decisao
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Governança = super_admin + Governança (mesma chave da aba do Painel de resultados).
CREATE OR REPLACE FUNCTION public.pd_eh_gov(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(public.has_role(_uid, 'super_admin') AND public.mt_is_governanca(_uid), false)
$$;
REVOKE ALL ON FUNCTION public.pd_eh_gov(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pd_eh_gov(uuid) TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.pedidos_decisao TO authenticated;
GRANT ALL ON public.pedidos_decisao TO service_role;
ALTER TABLE public.pedidos_decisao ENABLE ROW LEVEL SECURITY;

CREATE POLICY pedidos_decisao_ver ON public.pedidos_decisao FOR SELECT TO authenticated
  USING (para_usuario_id = auth.uid() OR public.pd_eh_gov(auth.uid()));
CREATE POLICY pedidos_decisao_criar ON public.pedidos_decisao FOR INSERT TO authenticated
  WITH CHECK (public.pd_eh_gov(auth.uid()));
CREATE POLICY pedidos_decisao_alterar ON public.pedidos_decisao FOR UPDATE TO authenticated
  USING (public.pd_eh_gov(auth.uid())) WITH CHECK (public.pd_eh_gov(auth.uid()));
-- Sem policy de DELETE: pedido não se apaga, se cancela (histórico nunca é apagado).

-- Grava uma resposta (uso interno das duas funções abaixo). A anterior vai para respostas_anteriores.
CREATE OR REPLACE FUNCTION public.pd_gravar_resposta(_id uuid, _opcao text, _texto text, _canal text)
RETURNS public.pedidos_decisao
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.pedidos_decisao; t text := nullif(btrim(coalesce(_texto, '')), '');
BEGIN
  SELECT * INTO p FROM public.pedidos_decisao WHERE id = _id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pedido não encontrado'; END IF;
  IF p.status NOT IN ('aberto','respondido') THEN RAISE EXCEPTION 'Este pedido não aceita resposta (%)', p.status; END IF;
  IF _opcao IS NOT NULL AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(p.opcoes) e WHERE e->>'id' = _opcao) THEN
    RAISE EXCEPTION 'Opção inválida';
  END IF;
  IF t IS NOT NULL AND NOT p.aceita_texto THEN RAISE EXCEPTION 'Este pedido não aceita texto'; END IF;
  IF _opcao IS NULL AND t IS NULL THEN RAISE EXCEPTION 'Escolha uma opção ou escreva a resposta'; END IF;
  UPDATE public.pedidos_decisao SET
    respostas_anteriores = CASE WHEN p.status = 'respondido' THEN p.respostas_anteriores || jsonb_build_array(jsonb_build_object(
      'versao', p.versao, 'opcao', p.resposta_opcao_id, 'texto', p.resposta_texto, 'canal', p.canal_resposta,
      'por', p.respondido_por, 'em', p.respondido_em)) ELSE p.respostas_anteriores END,
    versao = p.versao + 1,
    status = 'respondido',
    resposta_opcao_id = _opcao,
    resposta_texto = left(t, 2000),
    respondido_por = auth.uid(),
    respondido_em = now(),
    canal_resposta = _canal,
    lia_avisada_em = NULL,
    lia_erro = NULL
  WHERE id = _id RETURNING * INTO p;
  RETURN p;
END $$;
REVOKE ALL ON FUNCTION public.pd_gravar_resposta(uuid, text, text, text) FROM PUBLIC, anon, authenticated;

-- A pessoa do pedido responde pelo app (pode corrigir enquanto não for aplicado).
CREATE OR REPLACE FUNCTION public.responder_pedido_decisao(_id uuid, _opcao text, _texto text)
RETURNS public.pedidos_decisao
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM public.pedidos_decisao WHERE id = _id AND para_usuario_id = auth.uid()) THEN
    RAISE EXCEPTION 'Este pedido não é para você';
  END IF;
  RETURN public.pd_gravar_resposta(_id, _opcao, _texto, 'app');
END $$;
REVOKE ALL ON FUNCTION public.responder_pedido_decisao(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.responder_pedido_decisao(uuid, text, text) TO authenticated;

-- A Governança registra a resposta que chegou pelo WhatsApp (não avisa a Lia).
CREATE OR REPLACE FUNCTION public.registrar_resposta_whatsapp_pedido(_id uuid, _opcao text, _texto text)
RETURNS public.pedidos_decisao
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.pd_eh_gov(auth.uid()) THEN RAISE EXCEPTION 'Somente a Governança registra resposta recebida pelo WhatsApp'; END IF;
  RETURN public.pd_gravar_resposta(_id, _opcao, _texto, 'whatsapp');
END $$;
REVOKE ALL ON FUNCTION public.registrar_resposta_whatsapp_pedido(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_resposta_whatsapp_pedido(uuid, text, text) TO authenticated;
```

**Critérios de aceite:**
- A tabela `public.pedidos_decisao` existe com RLS ligada e as 3 policies (`pedidos_decisao_ver`, `pedidos_decisao_criar`, `pedidos_decisao_alterar`); não existe policy de DELETE.
- As funções `pd_eh_gov`, `pd_gravar_resposta`, `responder_pedido_decisao` e `registrar_resposta_whatsapp_pedido` existem; `pd_gravar_resposta` não pode ser chamada por `authenticated` nem `anon`.
- Um usuário comum não vê pedido de outra pessoa; um usuário que não é da Governança não consegue inserir nem alterar a tabela diretamente.
- `src/integrations/supabase/types.ts` traz `pedidos_decisao` e as duas funções de resposta.

**Commit:** com descrição clara (título "Governança: tabela e regras dos pedidos de decisão" e o porquê acima), nunca "Changes".
