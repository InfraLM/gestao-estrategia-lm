-- Objetivo: decisões d28 e d29 da Governança (árvore de KPIs combinada com a Naira em 10/12).
--   d28: OKR3-KR2, cesta.cleto.01, cesta.naira.02 e cesta.naira.03 passam de 'entrega' para 'valor_periodo' (Semestral, situação de dezembro).
--   d29: cesta.iurifr.01 fica só com a quantidade de MQLs (soma) e o custo por MQL vira cesta.iurifr.04 (média).
-- Data: 14/12/2026
-- Autor: Arthur Matos (decisões d28 e d29)
-- Origem: pedido do Arthur no chat do Lovable; migration só de dados, sem DROP, DELETE ou TRUNCATE.

-- A trava de configuração da análise só aceita Governança/CEO ou service_role; a migration roda como serviço.
SELECT set_config('request.jwt.claim.role','service_role',true);
SELECT set_config('request.jwt.claims','{"role":"service_role"}',true);
SELECT set_config('app.analise_rpc','true',true);

-- d28
UPDATE public.mt_indicadores i
SET tipo_apontamento='valor_periodo',
    apuracao=NULL,
    analise_configurada_em=now(),
    analise_historico=coalesce(i.analise_historico,'[]'::jsonb)||jsonb_build_array(public.mt_analise_retrato(i.id)||jsonb_build_object('ate',now(),'motivo','d28: seguir a árvore de KPIs (situação de dezembro)'))
WHERE i.id IN ('0272aea2-2c3d-433d-aa37-87eac16852db','932a02e6-1bfb-4350-9b6c-4e5e90fd5cce','ab13b7d6-dd09-47cd-a975-e6d330119add','32b680a8-4f24-4a8f-878f-e382b9eb34ab')
  AND i.tipo_apontamento='entrega';

-- d29 b) novo indicador copiado do existente (antes de alterar o original)
INSERT INTO public.mt_indicadores
SELECT (jsonb_populate_record(NULL::public.mt_indicadores,
  (to_jsonb(o) - 'codigo_anterior' - 'nome_anterior' - 'fundido_em') || jsonb_build_object(
    'id', gen_random_uuid(), 'created_at', now(), 'updated_at', now(),
    'codigo','cesta.iurifr.04','nome','Custo por MQL na PPG (CPMQL)','unidade','R$',
    'sentido','menor','apuracao','media','meta_semestre',248,'meta_texto','< R$ 248','peso',0.17,
    'origem','cesta','status','ativo','frequencia','mensal','tipo_apontamento','valor_mensal',
    'analise_configurada_em',now(),
    'analise_historico',jsonb_build_array(jsonb_build_object('ate',now(),'motivo','d29: separado de cesta.iurifr.01, custo faz média','origem','cesta','tipo_apontamento','valor_mensal','apuracao',NULL))
  ))).*
FROM public.mt_indicadores o
WHERE o.id='e8c91c05-e977-403a-8d48-db3ac18ee4b7'
  AND NOT EXISTS (SELECT 1 FROM public.mt_indicadores WHERE codigo='cesta.iurifr.04');

-- d29 a) original fica só com a quantidade
UPDATE public.mt_indicadores i
SET nome='Geração de MQLs para PPG', meta_texto='≥ 9.370', apuracao='soma', peso=0.17,
    analise_configurada_em=now(),
    analise_historico=coalesce(i.analise_historico,'[]'::jsonb)||jsonb_build_array(public.mt_analise_retrato(i.id)||jsonb_build_object('ate',now(),'motivo','d29: quantidade de MQLs soma'))
WHERE i.id='e8c91c05-e977-403a-8d48-db3ac18ee4b7';

-- d29 c) metas mensais do novo indicador (média, não acumula)
INSERT INTO public.mt_metas_mensais(indicador_id,competencia,meta_mes,meta_acumulada)
SELECT n.id, c, 248, 248
FROM public.mt_indicadores n, unnest(ARRAY['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12']) c
WHERE n.codigo='cesta.iurifr.04'
  AND NOT EXISTS (SELECT 1 FROM public.mt_metas_mensais m WHERE m.indicador_id=n.id AND m.competencia=c);

-- d29 d) lançamento de setembro do novo indicador, copiado do original
INSERT INTO public.mt_lancamentos
SELECT (jsonb_populate_record(NULL::public.mt_lancamentos,
  to_jsonb(l) || jsonb_build_object('id',gen_random_uuid(),'indicador_id',n.id,'valor',200.45,
    'comentario','Separado de cesta.iurifr.01 (d29). Valor do CPMQL lançado por Iuri em 24/09/2026, migrado do app okrs.lmedu.com.br.'))).*
FROM public.mt_lancamentos l, public.mt_indicadores n
WHERE l.indicador_id='e8c91c05-e977-403a-8d48-db3ac18ee4b7' AND l.competencia='2026-09'
  AND n.codigo='cesta.iurifr.04'
  AND NOT EXISTS (SELECT 1 FROM public.mt_lancamentos x WHERE x.indicador_id=n.id AND x.competencia='2026-09');
