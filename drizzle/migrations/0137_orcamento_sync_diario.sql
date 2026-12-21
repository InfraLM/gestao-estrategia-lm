-- Objetivo: a sincronização do orçamento do FP&A (edge function orcamento-sync) passa a rodar sozinha todo dia às 6h de
--   São Paulo (09:00 UTC), para orc_fpa_linhas ficar sempre em dia (orçado x realizado e farol dos projetos).
-- Data: 21/12/2026 · Autor: Arthur Matos · Origem: diagnóstico de 21/12 (última sincronização em 14/12) e PR #55
--   (o realizado por projeto vem de orc_fpa_linhas).
-- O que muda: orc_fpa_importar e orc_registrar_falha aceitam também a service role (chamada agendada, sem usuário);
--   para pessoas, a regra segue igual (Governança ou CEO). Nova orc_configurar_cron, só service role, cria ou atualiza
--   uma única agenda 'orcamento-sync-diario'. O token vem do segredo ORC_SYNC_CRON_TOKEN e nunca fica no repositório.
-- Sem DROP nem DELETE.

CREATE OR REPLACE FUNCTION public.orc_fpa_importar(_linhas jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n integer; lid uuid;
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' AND (NOT public.orc_pode_ler() OR NOT public.proj_gov_ou_ceo(auth.uid())) THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orc_integracao_config WHERE id = true AND ativo) THEN RAISE EXCEPTION 'Integração desligada'; END IF;
  IF _linhas IS NULL OR jsonb_typeof(_linhas) <> 'array' OR jsonb_array_length(_linhas) > 20000 THEN
    RAISE EXCEPTION 'Lote inválido (máximo 20000)';
  END IF;
  INSERT INTO public.orc_sync_log(modo, ok, usuario_id) VALUES ('api', false, auth.uid()) RETURNING id INTO lid;
  INSERT INTO public.orc_fpa_linhas(visao, ano, mes, centro_custo_id, item_tipo, item_chave, centro_custo_nome, bu_id,
    item_nome, categoria_tipo, formato, orcado, realizado, projetado, forecast_nome, sincronizado_em)
  SELECT x.visao, x.ano, x.mes, coalesce(x.centro_custo_id, 0), x.item_tipo, x.item_chave, left(x.centro_custo_nome, 200), x.bu_id,
    left(x.item_nome, 200), x.categoria_tipo, left(x.formato, 30), x.orcado, x.realizado, x.projetado, left(x.forecast_nome, 200), now()
  FROM jsonb_to_recordset(_linhas) AS x(visao text, ano integer, mes integer, centro_custo_id integer, item_tipo text, item_chave text,
    centro_custo_nome text, bu_id integer, item_nome text, categoria_tipo text, formato text, orcado numeric, realizado numeric,
    projetado numeric, forecast_nome text)
  ON CONFLICT (visao, ano, mes, centro_custo_id, item_tipo, item_chave) DO UPDATE SET
    centro_custo_nome = EXCLUDED.centro_custo_nome, bu_id = EXCLUDED.bu_id, item_nome = EXCLUDED.item_nome,
    categoria_tipo = EXCLUDED.categoria_tipo, formato = EXCLUDED.formato, orcado = EXCLUDED.orcado,
    realizado = EXCLUDED.realizado, projetado = EXCLUDED.projetado, forecast_nome = EXCLUDED.forecast_nome, sincronizado_em = now();
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.orc_sync_log SET ok = true, registros = n, concluido_em = now(),
    mensagem = CASE WHEN auth.uid() IS NULL THEN 'Resumo FP&A (agendada)' ELSE 'Resumo FP&A' END WHERE id = lid;
  RETURN n;
END $function$;

CREATE OR REPLACE FUNCTION public.orc_registrar_falha(_modo text, _mensagem text, _arquivo text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' AND (NOT public.orc_pode_ler() OR NOT public.proj_gov_ou_ceo(auth.uid())) THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  INSERT INTO orc_sync_log(modo,mensagem,arquivo,usuario_id,concluido_em) VALUES(left(_modo,20),left(_mensagem,200),left(_arquivo,255),auth.uid(),now());
END $function$;

CREATE OR REPLACE FUNCTION public.orc_configurar_cron(_token text, _url text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  IF _token IS NULL OR length(_token) < 32 THEN RAISE EXCEPTION 'Secret ausente'; END IF;
  IF _url IS NULL OR _url !~ '^https://[a-z0-9]+[.]supabase[.]co/functions/v1/orcamento-sync$' THEN RAISE EXCEPTION 'Destino inválido'; END IF;
  -- cron.schedule com nome fixo substitui a agenda de mesmo nome: nunca duplica.
  PERFORM cron.schedule('orcamento-sync-diario', '0 9 * * *',
    format('SELECT net.http_post(url := %L, headers := %L::jsonb, body := ''{"acao":"sync"}''::jsonb, timeout_milliseconds := 120000);',
      _url, jsonb_build_object('Content-Type', 'application/json', 'x-cron-token', _token)::text));
END $function$;

REVOKE ALL ON FUNCTION public.orc_configurar_cron(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.orc_configurar_cron(text, text) TO service_role;