import type { PaginaAjuda, TermoGlossario, TextoAjuda } from "../tipos";

/** Ajuda das telas do grupo "processos". Chave do item: "processos.<tela>.<item>" (minúsculas, hífen). */

// Textos que se repetem em várias telas (mesma regra de cálculo do código).
const ESCALA_RISCO =
  "O score é Impacto × Probabilidade (cada um de 1 a 5). Baixo: 1 a 3. Moderado: 4 a 6. Alto: 8 a 12. Extremo: 15 ou mais.";
const SO_NO_NAVEGADOR =
  "Os dados desta tela ficam salvos neste navegador (não são compartilhados com outras pessoas ou computadores).";

export const AJUDA_PROCESSOS: Record<string, TextoAjuda> = {
  // ===================== /melhorias =====================
  "processos.melhorias.kpi-total": {
    titulo: "Total de melhorias",
    oQueE: "Quantidade de melhorias estratégicas cadastradas, somando todas as áreas.",
    comoLer: "Clique no cartão para tirar os filtros de classificação e de status da lista.",
    deOndeVem: "Vem dos projetos de melhoria contínua do portfólio, das iniciativas importadas dos OKRs e das melhorias criadas aqui em \"Nova melhoria estratégica\". " + SO_NO_NAVEGADOR,
    termos: ["melhoria-continua", "melhoria-estrategica"],
  },
  "processos.melhorias.kpi-continua": {
    titulo: "Melhoria Contínua",
    oQueE: "Quantas melhorias estão classificadas como Melhoria Contínua (locais, de responsabilidade da própria área).",
    comoLer: "Clique no cartão para filtrar a lista só por elas.",
    deOndeVem: "Conta as melhorias com classificação \"Melhoria Contínua\", mudada na coluna Classificação.",
    termos: ["melhoria-continua"],
  },
  "processos.melhorias.kpi-epp": {
    titulo: "Com Impacto (EPP)",
    oQueE: "Quantas melhorias afetam processos corporativos e por isso contam com o apoio do Escritório de Processos (EPP).",
    comoLer: "Clique no cartão para filtrar a lista só por elas.",
    deOndeVem: "Conta as melhorias com classificação \"Melhoria Contínua com EPP\", mudada na coluna Classificação.",
    termos: ["processos-epp", "processos-amplitude"],
  },
  "processos.melhorias.kpi-concluidas": {
    titulo: "Concluídas",
    oQueE: "Quantas melhorias estão com o status Concluído.",
    comoLer: "Clique no cartão para ver só as concluídas.",
    deOndeVem: "Conta as melhorias cujo status, na coluna Status, é \"Concluído\".",
  },
  "processos.melhorias.coluna-origem": {
    titulo: "Origem",
    oQueE: "De onde a melhoria veio: OKR, Área ou BPMO.",
    comoLer: "OKR é a iniciativa ligada a um resultado-chave; Área é a ideia nascida na própria área; BPMO é a que veio do trabalho de processos.",
    deOndeVem: "Preenchida na importação dos OKRs e dos projetos; pode ser trocada em cada linha. Filtro \"Todas as origens\" acima da tabela.",
    termos: ["okr", "kr", "processos-bpmo"],
  },
  "processos.melhorias.coluna-classificacao": {
    titulo: "Classificação",
    oQueE: "Diz se a melhoria é local (\"Local\") ou se tem impacto em processos corporativos (\"Com EPP\").",
    comoLer: "\"Com EPP\" pede o apoio do Escritório de Processos. A regra completa está na aba Governança, em Classificação das Iniciativas e Tabela de Amplitude.",
    deOndeVem: "Escolhida por quem cadastra a melhoria; pode ser trocada em cada linha.",
    termos: ["processos-epp", "processos-amplitude"],
  },
  "processos.melhorias.coluna-okr": {
    titulo: "OKR / KR vinculado",
    oQueE: "Texto livre com o OKR e o resultado-chave (KR) que a melhoria ajuda a alcançar.",
    comoLer: "Fica vazio (\"—\") quando a melhoria não nasceu de um OKR.",
    deOndeVem: "Vem da importação dos OKRs; pode ser editado na própria célula.",
    termos: ["okr", "kr"],
  },
  "processos.melhorias.coluna-bsc": {
    titulo: "BSC (Obj/KR)",
    oQueE: "Objetivos estratégicos do BSC (por código, como F.01 ou P.03) a que a melhoria contribui. A lista é a oficial do cadastro de objetivos (BSC vigente, Rev.03), a mesma usada na Matriz de Processos. Melhorias marcadas antes de 14/12/2026 com a lista antiga aparecem com \"(lista antiga)\" e podem ser desmarcadas.",
    comoLer: "A cor da etiqueta indica a perspectiva do objetivo: Financeira, Cliente, Processos ou Aprendizagem. Clique nas etiquetas para ver o nome do objetivo e os KRs escolhidos; \"+ vincular\" abre a escolha.",
    deOndeVem: "Escolhido por quem cadastra ou edita o vínculo da melhoria (botão \"Editar vínculo…\").",
    termos: ["bsc", "objetivo-estrategico", "perspectiva-bsc", "kr"],
  },
  "processos.melhorias.coluna-status": {
    titulo: "Status da melhoria",
    oQueE: "Em que ponto a melhoria está: Backlog, A Iniciar, Em Andamento, Validação, Concluído ou Pausado.",
    comoLer: "A cor do seletor acompanha o status (cinza: Backlog; azul: Em Andamento; amarelo: Validação; verde: Concluído; laranja: Pausado).",
    deOndeVem: "Atualizado à mão em cada linha. A mudança é salva na hora e o Status Report usa esses dados.",
  },
  "processos.melhorias.sem-area": {
    titulo: "Iniciativas sem área definida",
    oQueE: "Iniciativas importadas dos OKRs cujo departamento não foi reconhecido, por isso ainda não aparecem no plano de nenhuma área.",
    comoLer: "Escolha a área na última coluna; a iniciativa sai desta lista e passa para o plano da área escolhida.",
    deOndeVem: "Importação dos OKRs. A coluna \"Depto original\" mostra o departamento que veio na importação.",
    termos: ["okr"],
  },
  "processos.melhorias.classificacao": {
    titulo: "Classificação das Iniciativas",
    oQueE: "Quadro que compara três categorias de iniciativa (Melhoria Contínua, Com Impacto em Processos e Projeto Institucional) por origem, escopo, governança, recursos e risco.",
    comoLer: "Leia por coluna: cada categoria muda o nível de governança necessário. Quanto mais à direita, maior o escopo e mais formal o acompanhamento.",
    deOndeVem: "Texto de referência do método, editável pelo ícone de lápis ao lado do título por quem é editor ou admin do módulo de processos (PMO) e pela Governança.",
    termos: ["melhoria-continua", "processos-epp"],
  },
  "processos.melhorias.amplitude": {
    titulo: "Tabela de Amplitude",
    oQueE: "Quatro perguntas para decidir se uma melhoria é local ou se tem impacto em processos.",
    comoLer: "Se a resposta a qualquer uma for SIM, a iniciativa é classificada como Melhoria com Impacto em Processos (EPP).",
    deOndeVem: "Texto de referência do método, editável (ícone de lápis ao lado do título) por quem é editor ou admin do módulo de processos (PMO) e pela Governança. As mesmas perguntas aparecem como caixas de seleção no Business Case de cada melhoria.",
    termos: ["processos-amplitude", "processos-epp"],
  },
  "processos.melhorias.papeis": {
    titulo: "Papéis e Responsabilidades",
    oQueE: "Quem faz o quê nas melhorias: Gestores de Área, Escritório de Processos (EPP) e PMO.",
    comoLer: "Gestores de Área conduzem as melhorias locais com autonomia; o EPP apoia tecnicamente as que afetam processos; o PMO estrutura a metodologia e conecta as melhorias à estratégia, mas não executa.",
    deOndeVem: "Texto fixo da tela, igual ao descrito no método de melhorias.",
    termos: ["processos-epp"],
  },
  "processos.melhorias.ritual-quinzenal": {
    titulo: "Ritual quinzenal (operacional)",
    oQueE: "Reunião a cada duas semanas entre PMO, Escritório de Processos e gestores para acompanhar as melhorias.",
    comoLer: "A tabela mostra, para cada ação, se vale para melhoria contínua (coluna Contínua) e/ou para melhoria com impacto em processos (coluna EPP). ✔ quer dizer que faz parte do ritual; — quer dizer que não faz.",
    deOndeVem: "Texto fixo da tela.",
    termos: ["ritual-de-gestao", "processos-epp"],
  },
  "processos.melhorias.ritual-mensal": {
    titulo: "Ritual mensal (estratégico)",
    oQueE: "Reunião mensal entre diretores, PMO e Escritório de Processos que consolida os resultados das melhorias.",
    comoLer: "Lista o que é consolidado: impacto em objetivos, KRs e indicadores, marcos entregues e pendências, horas liberadas e ganho financeiro, e novas melhorias.",
    deOndeVem: "Texto fixo da tela.",
    termos: ["ritual-de-gestao"],
  },

  // ===================== /melhoria-continua =====================
  "processos.melhoria-continua.kpi-total": {
    titulo: "Total de ações",
    oQueE: "Quantidade de ações de melhoria cadastradas, de todas as áreas.",
    comoLer: "Clique no cartão para limpar os filtros de origem e de status.",
    deOndeVem: "Ações criadas aqui, importadas por planilha ou vindas dos exemplos iniciais. " + SO_NO_NAVEGADOR,
  },
  "processos.melhoria-continua.kpi-bpmo": {
    titulo: "Origem BPMO",
    oQueE: "Quantas ações nasceram do trabalho de processos (origem \"BPMO (Processos)\").",
    comoLer: "Clique no cartão para filtrar a lista só por elas.",
    deOndeVem: "Conta as ações cuja origem é \"BPMO (Processos)\".",
    termos: ["processos-bpmo"],
  },
  "processos.melhoria-continua.kpi-okrs": {
    titulo: "Origem OKRs",
    oQueE: "Quantas ações nasceram dos OKRs da própria área (origem \"OKRs da Área\").",
    comoLer: "Clique no cartão para filtrar a lista só por elas.",
    deOndeVem: "Conta as ações cuja origem é \"OKRs da Área\".",
    termos: ["okr"],
  },
  "processos.melhoria-continua.kpi-concluidas": {
    titulo: "Concluídas",
    oQueE: "Quantas ações estão com o status Concluído.",
    comoLer: "Clique no cartão para ver só as concluídas.",
    deOndeVem: "Conta as ações cujo status é \"Concluído\".",
  },
  "processos.melhoria-continua.importacao": {
    titulo: "Importação em lote",
    oQueE: "Permite criar várias ações de uma vez a partir de uma planilha Excel.",
    comoLer: "Baixe o template, preencha uma linha por ação (a aba Instruções explica cada campo) e suba a planilha.",
    deOndeVem: "As ações importadas entram no plano da área informada na planilha.",
  },
  "processos.melhoria-continua.coluna-origem": {
    titulo: "Origem da ação",
    oQueE: "Mostra se a ação veio do trabalho de processos (BPMO) ou dos OKRs da própria área.",
    deOndeVem: "Escolhida ao criar a ação (ou na planilha de importação).",
    termos: ["processos-bpmo", "okr"],
  },
  "processos.melhoria-continua.coluna-processo": {
    titulo: "Processo vinculado",
    oQueE: "Processo da Matriz de Processos que a ação busca melhorar.",
    comoLer: "\"—\" significa que a ação não foi ligada a nenhum processo (a ligação é opcional).",
    deOndeVem: "Escolhido ao criar a ação, entre os processos da Matriz de Processos.",
    termos: ["matriz-de-processos"],
  },
  "processos.melhoria-continua.coluna-status-acao": {
    titulo: "Status da ação",
    oQueE: "Em que ponto a ação está: Backlog, Em Andamento, Aguardando Evidência, Concluído, Pausado ou Cancelado.",
    comoLer: "Abaixo do status aparece \"desde <data> · N d\": a data da última mudança de status e há quantos dias a ação está nele.",
    deOndeVem: "Atualizado à mão em cada linha; a data da mudança é registrada na hora.",
  },
  "processos.melhoria-continua.coluna-delta-acao": {
    titulo: "Δ Status (descolamento da ação)",
    oQueE: "Diferença, em dias, entre a data prevista e a data de conclusão da ação. Se a ação ainda não foi concluída, compara a data prevista com hoje.",
    comoLer: "Vermelho com + (ex.: +5d): atraso. Verde com − (ex.: −3d): adiantada. 0d: no prazo. \"—\": falta a data prevista.",
    deOndeVem: "Calculado a partir das colunas Prevista e Conclusão.",
  },
  "processos.melhoria-continua.riscos": {
    titulo: "Riscos e Ações Mitigadoras por Processo",
    oQueE: "Cadastro dos riscos de cada processo da Matriz de Processos e do que será feito para reduzi-los.",
    comoLer: "Cada risco tem uma classificação (Baixo, Moderado, Alto ou Extremo) calculada pelo impacto e pela probabilidade. Em \"Novo risco\", a IA pode sugerir a natureza, o tipo e a causa raiz a partir da descrição.",
    deOndeVem: "Preenchido em \"Novo risco\" ou por planilha (template de riscos). " + SO_NO_NAVEGADOR,
    termos: ["processos-score-de-risco", "matriz-de-processos"],
  },
  "processos.melhoria-continua.impacto": {
    titulo: "Impacto (1 a 5)",
    oQueE: "Tamanho do estrago se o risco acontecer: 1 Insignificante, 2 Baixo, 3 Moderado, 4 Alto, 5 Crítico.",
    comoLer: "Multiplicado pela probabilidade, define o score do risco.",
    termos: ["processos-score-de-risco"],
  },
  "processos.melhoria-continua.probabilidade": {
    titulo: "Probabilidade (1 a 5)",
    oQueE: "Chance de o risco acontecer: 1 Raro (menos de 5%), 2 Improvável (5 a 15%), 3 Possível (15 a 40%), 4 Provável (40 a 70%), 5 Quase certo (mais de 70%).",
    comoLer: "Multiplicada pelo impacto, define o score do risco.",
    termos: ["processos-score-de-risco"],
  },
  "processos.melhoria-continua.score": {
    titulo: "Score do risco",
    oQueE: "Nota do risco: Impacto × Probabilidade, e o nível que ela resulta.",
    comoLer: ESCALA_RISCO,
    termos: ["processos-score-de-risco"],
  },
  "processos.melhoria-continua.coluna-natureza": {
    titulo: "Natureza do risco",
    oQueE: "O tipo de incerteza por trás do risco: Variação, Ambiguidade, Evento, Emergente ou Condição de incerteza.",
    deOndeVem: "Escolhida ao cadastrar o risco; a IA pode sugerir.",
  },
  "processos.melhoria-continua.coluna-tipo": {
    titulo: "Tipo do risco",
    oQueE: "A área do negócio atingida: Financeiro, Legal, Reputacional, Processo operacional, Recursos (Pessoas/Materiais) ou Tecnologia/Sistemas.",
    deOndeVem: "Escolhido ao cadastrar o risco; a IA pode sugerir.",
  },
  "processos.melhoria-continua.coluna-classificacao-risco": {
    titulo: "Classificação do risco",
    oQueE: "Nível do risco (Baixo, Moderado, Alto ou Extremo) com a conta que o gerou, no formato (impacto × probabilidade = score).",
    comoLer: ESCALA_RISCO + " Verde é Baixo, amarelo é Moderado, laranja é Alto e vermelho é Extremo.",
    termos: ["processos-score-de-risco"],
  },
  "processos.melhoria-continua.coluna-status-risco": {
    titulo: "Status do risco",
    oQueE: "Situação do risco: Aberto, Em Mitigação, Mitigado ou Aceito.",
    comoLer: "Aberto e Em Mitigação contam como riscos em andamento; Mitigado e Aceito contam como encerrados. Abaixo do status aparece desde quando e há quantos dias ele está nele.",
    deOndeVem: "Atualizado à mão em cada linha.",
  },
  "processos.melhoria-continua.coluna-delta-risco": {
    titulo: "Δ Status (descolamento do risco)",
    oQueE: "Diferença, em dias, entre o prazo da ação mitigadora e a data de conclusão. Se o risco ainda está em andamento, compara o prazo com hoje.",
    comoLer: "Vermelho com + (ex.: +5d): prazo estourado. Verde com −: adiantado. \"—\": falta o prazo.",
    deOndeVem: "Calculado a partir das colunas Prevista e Conclusão.",
  },

  // ===================== /melhorias/:id (Business Case) =====================
  "processos.melhoria-detalhe.saude": {
    titulo: "Saúde da melhoria",
    oQueE: "Farol da melhoria: On-Track (no rumo), Alerta ou Off-Track (fora do rumo).",
    comoLer: "Verde é On-Track, amarelo é Alerta e vermelho é Off-Track.",
    deOndeVem: "Vem do cadastro da melhoria no portfólio de projetos; não é alterado nesta tela.",
    termos: ["farol", "business-case"],
  },
  "processos.melhoria-detalhe.classificacao-automatica": {
    titulo: "Classificação automática",
    oQueE: "Aviso que aparece quando alguma pergunta da Tabela de Amplitude foi marcada: a melhoria tem impacto em processos corporativos.",
    comoLer: "Quando aparece, a melhoria segue o caminho de Melhoria com Impacto em Processos (EPP), com o apoio do Escritório de Processos.",
    termos: ["processos-amplitude", "processos-epp"],
  },
  "processos.melhoria-detalhe.classificacao": {
    titulo: "Classificação de Melhoria",
    oQueE: "Identifica o processo afetado, as áreas envolvidas e responde à Tabela de Amplitude.",
    comoLer: "Marque cada pergunta que for verdadeira. Basta uma resposta SIM para a melhoria virar Melhoria com Impacto em Processos (EPP).",
    termos: ["processos-amplitude", "processos-epp"],
  },
  "processos.melhoria-detalhe.amplitude": {
    titulo: "Tabela de Amplitude",
    oQueE: "Quatro perguntas: envolve outra área ou altera entregas e SLA entre departamentos; altera processo corporativo mapeado; exige mudança em sistema ou automação relevante; pode gerar impacto financeiro relevante ou mudança operacional significativa.",
    comoLer: "Qualquer caixa marcada faz aparecer o aviso de classificação automática (EPP).",
    termos: ["processos-amplitude"],
  },
  "processos.melhoria-detalhe.hipotese": {
    titulo: "Hipótese de Melhoria",
    oQueE: "A ação proposta e o resultado que se espera dela. É a aposta a ser confirmada depois.",
    termos: ["business-case"],
  },
  "processos.melhoria-detalhe.impacto": {
    titulo: "Impacto Esperado",
    oQueE: "O ganho esperado em quatro frentes: tempo operacional (horas liberadas), qualidade (menos erros e retrabalho), produtividade (mais capacidade) e impacto financeiro estimado.",
    comoLer: "Campos de texto livre: descreva com números sempre que possível.",
  },
  "processos.melhoria-detalhe.kpis": {
    titulo: "Indicadores Impactados (KPI)",
    oQueE: "Lista dos indicadores que a melhoria deve mexer, com o valor atual e a meta de cada um.",
    comoLer: "Use \"Adicionar KPI\" para incluir uma linha: indicador, valor atual e meta.",
    termos: ["indicador", "meta"],
  },
  "processos.melhoria-detalhe.criterio-sucesso": {
    titulo: "Critério de Sucesso",
    oQueE: "As condições para considerar a melhoria bem-sucedida.",
    comoLer: "Escreva o que precisa ser verdade, de forma que dê para conferir depois.",
  },

  // ===================== /matriz-processos =====================
  "processos.matriz-processos.kpi-nivel": {
    titulo: "Processos por nível",
    oQueE: "Quantidade de processos de cada nível (Finalístico, Gerencial, Suporte).",
    deOndeVem: "Conta a coluna Nível da Matriz de Processos, considerando as edições feitas neste navegador.",
    termos: ["matriz-de-processos"],
  },
  "processos.matriz-processos.kpi-vigentes": {
    titulo: "Vigentes",
    oQueE: "Quantos processos estão na etapa \"REVISÃO CONCLUÍDA VIGENTE\", ou seja, com a revisão concluída e em uso.",
    deOndeVem: "Conta os processos com esse status na coluna Status.",
  },
  "processos.matriz-processos.kpi-maturidade": {
    titulo: "Maturidade média",
    oQueE: "Média da nota de maturidade (1 a 5) dos processos que já têm nota.",
    comoLer: "Quanto mais perto de 5, mais maduros os processos. Processos sem nota ficam fora da conta.",
    deOndeVem: "Calculada a partir da coluna Maturidade.",
    termos: ["maturidade-de-processo"],
  },
  "processos.matriz-processos.lista": {
    titulo: "Lista da Matriz de Processos",
    oQueE: "Tabela com todos os processos e seus dados de gestão. Nível, diretor, status, maturidade, KPI e consultoria podem ser editados direto na célula.",
    comoLer: "Clique no nome de um processo para abrir o detalhe (fornecedores, clientes e documentos). \"Resetar edições\" desfaz as edições feitas neste navegador.",
    deOndeVem: "Parte da lista base do app; as edições feitas aqui ficam salvas neste navegador.",
    termos: ["matriz-de-processos"],
  },
  "processos.matriz-processos.coluna-nivel": {
    titulo: "Nível do processo",
    oQueE: "Classificação do processo na cadeia de valor: Finalístico, Gerencial ou Suporte.",
    deOndeVem: "Escolhido em cada linha. A aba Cadeia de Valor (Macro) agrupa os processos por esse nível.",
    termos: ["cadeia-de-valor"],
  },
  "processos.matriz-processos.coluna-dono": {
    titulo: "Dono do processo",
    oQueE: "Pessoa que responde pelo resultado do processo.",
    termos: ["dono-do-processo"],
  },
  "processos.matriz-processos.coluna-status": {
    titulo: "Status do processo (etapa)",
    oQueE: "Em que etapa do ciclo de mapeamento e revisão o processo está. As etapas, em ordem: Backlog, A Iniciar, Mapeamento AS-IS/TO-BE, Melhorias/Análise, Validação Interna, Aprovação Diretoria, Revisão Concluída Vigente. Paralisado fica fora da sequência.",
    comoLer: "\"Revisão Concluída Vigente\" (verde) é o processo pronto e em uso. \"Paralisado\" (vermelho) pede atenção.",
    deOndeVem: "Escolhido em cada linha.",
    termos: ["processos-as-is-to-be"],
  },
  "processos.matriz-processos.coluna-maturidade": {
    titulo: "Maturidade",
    oQueE: "Nota de 1 a 5, numa escala padrão de maturidade, para o quanto o processo é organizado: 1 Inicial, 2 Repetível, 3 Definido, 4 Gerenciado, 5 Otimizado.",
    comoLer: "Vermelho (1) e laranja (2) são notas baixas; verde (5) é a nota máxima. No Dashboard de Processos e no Status Report, nota 2 ou menos conta como processo crítico ou em alerta.",
    deOndeVem: "Escolhida em cada linha; a nota vem do app de processos.",
    termos: ["maturidade-de-processo"],
  },
  "processos.matriz-processos.coluna-kpi": {
    titulo: "KPI valor (%)",
    oQueE: "Valor atual, em %, do indicador que mede a entrega do processo.",
    comoLer: "Verde: 80% ou mais. Amarelo: de 50% a menos de 80%. Vermelho: abaixo de 50%. \"—\": sem valor.",
    deOndeVem: "Digitado em cada linha. Esta faixa de cores é fixa no app.",
    termos: ["indicador"],
  },
  "processos.matriz-processos.coluna-consultoria": {
    titulo: "Consultoria",
    oQueE: "Etiqueta que marca se o mapeamento do processo será feito pela consultoria (\"→ Consultoria\") ou pela equipe interna (\"Interno\").",
    comoLer: "Clique na etiqueta para alternar. O filtro \"Mapeamento\" usa essa marcação.",
  },
  "processos.matriz-processos.coluna-revisao": {
    titulo: "Revisão",
    oQueE: "Número da revisão atual do processo.",
    deOndeVem: "Vem da lista base; não é editado nesta tabela.",
  },
  "processos.matriz-processos.macroprocesso": {
    titulo: "Macroprocesso",
    oQueE: "Grupo de processos que começam com o mesmo número (ex.: 02). Abaixo, cada subgrupo (ex.: 02.01) reúne os processos daquele trecho.",
    deOndeVem: "Definido pelos dois primeiros blocos numéricos do código no nome do processo.",
    termos: ["macroprocesso", "cadeia-de-valor"],
  },
  "processos.matriz-processos.vinculo": {
    titulo: "Vínculo Estratégico",
    oQueE: "Matriz que mede o quanto cada processo contribui para cada objetivo do BSC. A lista de objetivos é a oficial do cadastro (BSC vigente, Rev.03), a mesma usada em Melhorias. As notas já dadas foram mantidas: cada objetivo da Rev.03 herda a nota do objetivo da Rev.02 de que veio (os códigos foram renumerados); o C.02, que é novo, começa sem nota.",
    comoLer: "Dê nota de 0 a 3: 0 sem vínculo, 1 fraco, 2 moderado, 3 forte. Há uma aba por perspectiva (Financeira, Cliente, Processos, Aprendizagem) e a aba Resumo com a soma.",
    deOndeVem: "Notas dadas em cada célula e salvas neste navegador.",
    termos: ["processos-vinculo-estrategico", "bsc", "objetivo-estrategico", "perspectiva-bsc"],
  },
  "processos.matriz-processos.vinculo-subtotal": {
    titulo: "Subtotal",
    oQueE: "Soma das notas do processo nos objetivos da perspectiva da aba aberta.",
    termos: ["processos-vinculo-estrategico"],
  },
  "processos.matriz-processos.vinculo-total": {
    titulo: "Total do vínculo",
    oQueE: "Soma das notas do processo em todos os objetivos, de todas as perspectivas.",
    comoLer: "Quanto maior, mais o processo contribui para a estratégia.",
    termos: ["processos-vinculo-estrategico"],
  },
  "processos.matriz-processos.vinculo-impacto": {
    titulo: "Impacto Estratégico",
    oQueE: "Faixa que resume o total do vínculo do processo.",
    comoLer: "Forte: 12 ou mais. Moderado: de 8 a 11. Fraco: de 5 a 7. Muito fraco: de 1 a 4. Sem vínculo: 0.",
    deOndeVem: "Calculada a partir do Total; as faixas são fixas no app.",
    termos: ["processos-vinculo-estrategico"],
  },
  "processos.matriz-processos.vinculo-distribuicao": {
    titulo: "Distribuição por perspectiva",
    oQueE: "Barras que mostram quanto do vínculo do processo está em cada perspectiva (abreviadas: Fina, Clie, Proc, Apre), com a soma ao lado.",
    comoLer: "A barra mais longa é a perspectiva em que o processo mais contribui; as outras são proporcionais a ela.",
    termos: ["perspectiva-bsc"],
  },
  "processos.matriz-processos.e2e": {
    titulo: "Fluxo E2E e Zonas de Valor",
    oQueE: "Visão ponta a ponta da jornada do aluno em 7 zonas de valor (Z1 a Z7), cada uma com um gate de qualidade (G1 a G7).",
    comoLer: "Cada zona mostra onde o valor nasce, cresce, se concretiza ou pode se perder. Clique numa zona para ver riscos, efeitos esperados, objetivos e processos ligados a ela.",
    deOndeVem: "As zonas e seus textos são fixos no app. Um processo entra numa zona quando o nome dele começa com um dos códigos daquela zona (pode estar em mais de uma).",
    termos: ["processos-e2e", "matriz-de-processos"],
  },
  "processos.matriz-processos.e2e-cobertos": {
    titulo: "Processos cobertos pelo E2E",
    oQueE: "Quantos processos da Matriz aparecem em pelo menos uma zona, sobre o total de processos, e o percentual da cadeia que isso representa.",
    comoLer: "Se o percentual for baixo, muitos processos ainda não estão ligados a nenhuma zona de valor.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-saude": {
    titulo: "Saúde média (maturidade)",
    oQueE: "Média das maturidades médias das 7 zonas, em escala de 1 a 5.",
    comoLer: "Quanto mais perto de 5, mais maduros os processos da jornada. Zona sem processos com nota entra na média com valor 0.",
    termos: ["maturidade-de-processo"],
  },
  "processos.matriz-processos.e2e-criticos": {
    titulo: "Processos críticos (≤2)",
    oQueE: "Quantidade de processos com maturidade 1 ou 2 nas zonas do E2E (somados zona a zona).",
    comoLer: "Um processo que está em duas zonas é contado duas vezes. Processos sem nota de maturidade não entram.",
    termos: ["maturidade-de-processo"],
  },
  "processos.matriz-processos.e2e-zonas": {
    titulo: "Zonas mapeadas",
    oQueE: "Número de zonas de valor cadastradas no fluxo E2E.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-fluxo": {
    titulo: "Fluxo de Valor Z1 → Z7",
    oQueE: "As zonas na ordem da jornada, cada uma com seu gate. Em cada cartão: Proc. (processos da zona), Mat. (maturidade média), Vig. (processos vigentes) e Crít. (processos com maturidade 2 ou menos).",
    comoLer: "Clique no cartão para abrir o detalhe da zona.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-analise": {
    titulo: "Análise por Zona de Valor",
    oQueE: "Tabela com o resumo de cada zona: processos, maturidade média, cobertura e críticos.",
    comoLer: "Clique numa linha para ver o detalhe da zona ao lado.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-maturidade-zona": {
    titulo: "Maturidade da zona",
    oQueE: "Média das notas de maturidade dos processos da zona que já têm nota.",
    comoLer: "Verde: 4 ou mais. Azul: de 3 a menos de 4. Amarelo: de 2 a menos de 3. Vermelho: abaixo de 2. \"—\": nenhum processo com nota.",
    termos: ["maturidade-de-processo"],
  },
  "processos.matriz-processos.e2e-cobertura-zona": {
    titulo: "Cobertura da zona",
    oQueE: "Percentual dos processos da zona que estão vigentes (revisão concluída).",
    comoLer: "A barra mostra o mesmo percentual: cheia significa que todos os processos da zona estão vigentes.",
    deOndeVem: "Processos vigentes divididos pelos processos da zona.",
  },
  "processos.matriz-processos.e2e-criticos-zona": {
    titulo: "Críticos da zona",
    oQueE: "Quantos processos da zona têm maturidade 1 ou 2.",
    comoLer: "Em vermelho quando há ao menos um; 0 em cinza. Processos sem nota não entram.",
  },
  "processos.matriz-processos.e2e-riscos": {
    titulo: "Riscos de Degradação",
    oQueE: "Situações que podem fazer a zona perder valor.",
    deOndeVem: "Texto fixo do documento do Fluxo E2E, cadastrado no app.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-efeitos": {
    titulo: "Efeitos Esperados",
    oQueE: "O que costuma acontecer com o aluno e com o negócio quando os riscos da zona se concretizam.",
    deOndeVem: "Texto fixo do documento do Fluxo E2E, cadastrado no app.",
    termos: ["processos-e2e"],
  },
  "processos.matriz-processos.e2e-objetivos": {
    titulo: "Objetivos Estratégicos Responsáveis",
    oQueE: "Códigos dos objetivos do BSC que respondem por esta zona.",
    deOndeVem: "Texto fixo do documento do Fluxo E2E, cadastrado no app.",
    termos: ["bsc", "objetivo-estrategico"],
  },
  "processos.matriz-processos.detalhe-dono": {
    titulo: "Dono do processo",
    oQueE: "Pessoa que responde pelo resultado do processo.",
    termos: ["dono-do-processo"],
  },
  "processos.matriz-processos.detalhe-fornecedores": {
    titulo: "Processos fornecedores (input)",
    oQueE: "Processos que entregam algo de que este processo precisa para começar (suas entradas).",
    comoLer: "\"Nenhum\" significa que não há fornecedores cadastrados.",
  },
  "processos.matriz-processos.detalhe-clientes": {
    titulo: "Processos clientes (output)",
    oQueE: "Processos que recebem o que este processo entrega (suas saídas).",
    comoLer: "\"Nenhum\" significa que não há clientes cadastrados.",
  },
  "processos.matriz-processos.detalhe-documentos": {
    titulo: "Documentos controlados",
    oQueE: "Documentos oficiais ligados ao processo (por exemplo, o fluxo e os procedimentos), mantidos sob controle de versão.",
    comoLer: "\"Nenhum\" significa que não há documentos cadastrados.",
    termos: ["pop"],
  },

  // ===================== Matriz de Processos: Galeria e Cadeia de Valor =====================
  "processos.cadeia-valor.nivel-gerencial": {
    titulo: "Nível Gerencial",
    oQueE: "Grupo dos processos classificados como Gerencial (códigos 01.x).",
    termos: ["cadeia-de-valor"],
  },
  "processos.cadeia-valor.nivel-finalistico": {
    titulo: "Nível Finalístico",
    oQueE: "Grupo dos processos classificados como Finalístico (códigos 02.x).",
    termos: ["cadeia-de-valor"],
  },
  "processos.cadeia-valor.nivel-suporte": {
    titulo: "Nível Suporte",
    oQueE: "Grupo dos processos classificados como Suporte (códigos 03.x).",
    termos: ["cadeia-de-valor"],
  },
  "processos.cadeia-valor.nivel-outros": {
    titulo: "Nível Outros",
    oQueE: "Processos sem nível: o nível não é Gerencial (01.x), Finalístico (02.x) nem Suporte (03.x), ou ainda não foi definido.",
    termos: ["cadeia-de-valor"],
  },
  "processos.cadeia-valor.campo-nivel": {
    titulo: "Nível",
    oQueE: "Em qual grupo da cadeia de valor o processo fica: Gerencial, Finalístico, Suporte ou Outros.",
    deOndeVem: "Só quem tem perfil Admin, PMO ou Super Admin edita; os demais só leem.",
    termos: ["cadeia-de-valor"],
  },
  "processos.cadeia-valor.campo-status": {
    titulo: "Status do processo",
    oQueE: "Etapa em que o processo está. A Galeria mostra as mesmas 8 etapas da Matriz de Processos: Backlog, A Iniciar, Mapeamento AS-IS/TO-BE, Melhorias/Análise, Validação Interna, Aprovação Diretoria, Revisão Concluída Vigente e Paralisado.",
    deOndeVem: "Só quem tem perfil Admin, PMO ou Super Admin edita.",
  },
  "processos.cadeia-valor.campo-maturidade": {
    titulo: "Maturidade",
    oQueE: "Nota de 1 a 5, numa escala padrão de maturidade, para o quanto o processo é organizado: 1 Inicial, 2 Repetível, 3 Definido, 4 Gerenciado, 5 Otimizado. A nota vem do app de processos.",
    termos: ["maturidade-de-processo"],
  },
  "processos.cadeia-valor.campo-dono": {
    titulo: "Dono do processo",
    oQueE: "Pessoa que responde pelo resultado do processo.",
    termos: ["dono-do-processo"],
  },
  "processos.cadeia-valor.entrega-de-valor": {
    titulo: "Entrega de Valor",
    oQueE: "O indicador que mostra se o processo está entregando o que deveria: nome da métrica, unidade, meta e valor atual.",
    comoLer: "No cartão da galeria aparece \"valor / meta\". Compare o valor atual com a meta.",
    deOndeVem: "Preenchido por quem tem perfil Admin, PMO ou Super Admin.",
    termos: ["indicador", "meta"],
  },
  "processos.cadeia-valor.campo-kpi": {
    titulo: "Métrica / KPI",
    oQueE: "Nome do indicador que mede a entrega do processo (exemplo: SLA de atendimento).",
    termos: ["indicador"],
  },
  "processos.cadeia-valor.campo-meta": {
    titulo: "Meta",
    oQueE: "Valor que o indicador do processo precisa alcançar.",
    termos: ["meta"],
  },
  "processos.cadeia-valor.campo-valor-atual": {
    titulo: "Valor atual",
    oQueE: "Valor mais recente do indicador do processo; compare com a meta.",
  },
  "processos.gerenciar-cadeia.inativos": {
    titulo: "Mostrar inativos",
    oQueE: "Inclui na lista os processos que foram inativados.",
    comoLer: "Processo inativo aparece esmaecido e com a etiqueta Inativo, e não aparece na Galeria de Processos.",
  },
  "processos.gerenciar-cadeia.coluna-nivel": {
    titulo: "Nível",
    oQueE: "Grupo do processo na cadeia de valor (Gerencial, Finalístico, Suporte ou Outros).",
    termos: ["cadeia-de-valor"],
  },
  "processos.gerenciar-cadeia.coluna-status": {
    titulo: "Status",
    oQueE: "Etapa do ciclo do processo (Mapeamento, Validação Interna, Aprovação Diretoria ou Revisão Concluída Vigente).",
  },
  "processos.gerenciar-cadeia.coluna-acoes": {
    titulo: "Ações",
    oQueE: "Editar o processo; ativar ou inativar; ou excluir.",
    comoLer: "Inativar apenas esconde o processo e preserva o histórico. Excluir remove o processo e seus dados de forma definitiva e não pode ser desfeito.",
  },

  // ===================== /gestao-processos =====================
  "processos.gestao-processos.lista-completude": {
    titulo: "Barra de completude do processo",
    oQueE: "Em cada cartão, a barra mostra quanto do trabalho de gestão daquele processo já foi preenchido.",
    comoLer: "São 7 partes: escopo, problemas, análise de atividades, riscos, AS-IS, TO-BE e plano de ação. Cada parte com pelo menos um registro vale 1/7 (cerca de 14%). 100% significa as 7 partes preenchidas.",
    deOndeVem: "Calculada a partir do que foi registrado neste navegador na tela de Gestão de Processos.",
    termos: ["gestao-de-processos"],
  },
  "processos.gestao-processos.status-processo": {
    titulo: "Status do processo",
    oQueE: "Etapa do ciclo de mapeamento e revisão em que o processo está, como na Matriz de Processos.",
    deOndeVem: "Vem da Matriz de Processos; para mudar, edite lá.",
    termos: ["matriz-de-processos"],
  },
  "processos.gestao-processos.escopo": {
    titulo: "Escopo do Mapeamento",
    oQueE: "Ficha que define o que será mapeado: objetivo, entregas esperadas, o que está dentro e fora do escopo, patrocinador, responsável, equipe, datas, premissas e restrições.",
    comoLer: "Preencher o escopo é o primeiro passo; ele conta como 1 das 7 partes da barra de completude.",
    deOndeVem: SO_NO_NAVEGADOR,
  },
  "processos.gestao-processos.campo-objetivo": {
    titulo: "Objetivo do processo",
    oQueE: "Para que o processo existe e o resultado que ele deve gerar.",
    termos: ["processo"],
  },
  "processos.gestao-processos.campo-fora-escopo": {
    titulo: "O que NÃO está incluso",
    oQueE: "O que fica de fora deste mapeamento, para evitar que o trabalho cresça sem ninguém perceber.",
  },
  "processos.gestao-processos.campo-patrocinador": {
    titulo: "Patrocinador / Diretor(es)",
    oQueE: "Diretor(es) que apoiam o mapeamento e respondem por ele no nível da diretoria.",
  },
  "processos.gestao-processos.campo-owner": {
    titulo: "Owner do processo",
    oQueE: "Pessoa que responde pelo resultado do processo (o dono).",
    termos: ["dono-do-processo"],
  },
  "processos.gestao-processos.campo-premissas": {
    titulo: "Premissas",
    oQueE: "O que se assume como verdadeiro para o mapeamento (condições dadas como certas).",
  },
  "processos.gestao-processos.campo-restricoes": {
    titulo: "Restrições",
    oQueE: "Limites que o mapeamento precisa respeitar, como prazo, orçamento, sistemas ou pessoas.",
  },
  "processos.gestao-processos.problemas": {
    titulo: "Problemas e Oportunidades de Melhoria",
    oQueE: "Lista dos problemas do processo, com a causa raiz, o impacto e a oportunidade de melhoria que cada um abre.",
    comoLer: "Registre o problema e depois investigue a causa raiz, para não tratar só o sintoma.",
    termos: ["analise-de-causas", "causa-raiz-potencial"],
  },
  "processos.gestao-processos.coluna-causa-raiz": {
    titulo: "Causa raiz",
    oQueE: "A causa que, se resolvida, faz o problema deixar de voltar.",
    termos: ["analise-de-causas", "causa-raiz-potencial"],
  },
  "processos.gestao-processos.coluna-impacto-problema": {
    titulo: "Impacto do problema",
    oQueE: "Gravidade do problema, em quatro níveis: Baixo, Médio, Alto ou Crítico.",
    comoLer: "Use para decidir o que tratar primeiro: Crítico e Alto vêm antes.",
  },
  "processos.gestao-processos.atividades": {
    titulo: "Análise de Atividades · Potencial de Automação e IA",
    oQueE: "Lista as atividades do processo e classifica cada uma quanto ao valor que agrega e ao potencial de automação e de IA.",
    comoLer: "Os cartões acima somam as atividades por classificação (TAV, TNAVN, TNAV) e as de alto potencial de automação e de IA.",
    deOndeVem: SO_NO_NAVEGADOR,
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.kpi-tav": {
    titulo: "TAV",
    oQueE: "Atividades que agregam valor (TAV).",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.kpi-tnavn": {
    titulo: "TNAVN",
    oQueE: "Atividades que não agregam valor, mas são necessárias (TNAVN), por exemplo por exigência legal ou de controle.",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.kpi-tnav": {
    titulo: "TNAV",
    oQueE: "Atividades que não agregam valor (TNAV).",
    comoLer: "São as primeiras candidatas a eliminar ou reduzir.",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.kpi-alto-auto-ia": {
    titulo: "Alto Automação / IA",
    oQueE: "Quantas atividades têm potencial ALTO de automação e quantas têm potencial ALTO de IA (primeiro número: automação; segundo: IA).",
    comoLer: "São as atividades de maior oportunidade para ganhar tempo com tecnologia.",
  },
  "processos.gestao-processos.coluna-pot-automacao": {
    titulo: "Potencial de automação",
    oQueE: "O quanto a atividade pode ser automatizada: Não se Aplica, Baixo, Médio ou Alto.",
    comoLer: "Verde é Alto, amarelo é Médio, azul é Baixo.",
  },
  "processos.gestao-processos.coluna-pot-ia": {
    titulo: "Potencial de IA",
    oQueE: "O quanto a atividade pode ser feita com apoio de inteligência artificial: Não se Aplica, Baixo, Médio ou Alto.",
    comoLer: "Verde é Alto, amarelo é Médio, azul é Baixo.",
  },
  "processos.gestao-processos.coluna-tipo-atividade": {
    titulo: "Tipo da atividade",
    oQueE: "Natureza do trabalho: Cognitiva Repetitiva, Cognitiva Analítica, Cognitiva Criativa, Manual Repetitiva ou Manual Não Repetitiva.",
  },
  "processos.gestao-processos.coluna-classificacao-atividade": {
    titulo: "Classificação da atividade",
    oQueE: "Se a atividade agrega valor: TAV (agrega), TNAVN (não agrega, mas é necessária) ou TNAV (não agrega).",
    comoLer: "Verde é TAV, amarelo é TNAVN, vermelho é TNAV.",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.legenda-atividades": {
    titulo: "Legenda da classificação",
    oQueE: "Explica as siglas TAV, TNAVN e TNAV usadas nas atividades.",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.riscos": {
    titulo: "Matriz de Riscos do Processo",
    oQueE: "Lista dos riscos do processo, com natureza, tipo, impacto, ocorrência, ação mitigadora, responsável e prazo.",
    comoLer: ESCALA_RISCO,
    deOndeVem: SO_NO_NAVEGADOR + " O botão Exportar baixa a lista.",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.campo-natureza": {
    titulo: "Natureza do risco",
    oQueE: "O tipo de incerteza por trás do risco: Variação, Ambiguidade, Evento, Emergente ou Condição de incerteza.",
    comoLer: "O botão \"Analisar com IA\" pode sugerir natureza, tipo e causa raiz a partir da descrição do risco.",
  },
  "processos.gestao-processos.campo-impacto": {
    titulo: "Impacto (1 a 5)",
    oQueE: "Tamanho do estrago se o risco acontecer: 1 Insignificante, 2 Baixo, 3 Moderado, 4 Alto, 5 Crítico.",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.campo-ocorrencia": {
    titulo: "Ocorrência (1 a 5)",
    oQueE: "Chance de o risco acontecer: 1 Raro (menos de 5%), 2 Improvável (5 a 15%), 3 Possível (15 a 40%), 4 Provável (40 a 70%), 5 Quase certo (mais de 70%).",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.score": {
    titulo: "Score do risco",
    oQueE: "Impacto × Ocorrência e o nível resultante.",
    comoLer: ESCALA_RISCO,
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.coluna-natureza": {
    titulo: "Natureza",
    oQueE: "O tipo de incerteza por trás do risco, com um ícone para cada natureza.",
  },
  "processos.gestao-processos.coluna-tipo-risco": {
    titulo: "Tipo do risco",
    oQueE: "A área atingida: Financeiro, Legal, Reputacional, Processo operacional, Recursos (Pessoas/Materiais) ou Tecnologia/Sistemas.",
  },
  "processos.gestao-processos.coluna-imp": {
    titulo: "Impacto",
    oQueE: "Nota de impacto do risco (1 a 5).",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.coluna-ocorr": {
    titulo: "Ocorrência",
    oQueE: "Nota de chance de o risco acontecer (1 a 5).",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.coluna-classificacao-risco": {
    titulo: "Classificação do risco",
    oQueE: "Nível do risco com o score entre parênteses.",
    comoLer: ESCALA_RISCO + " Verde é Baixo, amarelo é Moderado, laranja é Alto e vermelho é Extremo.",
    termos: ["processos-score-de-risco"],
  },
  "processos.gestao-processos.coluna-status-risco": {
    titulo: "Status do risco",
    oQueE: "Situação do risco: Identificado, Em mitigação, Mitigado ou Aceito.",
    comoLer: "Identificado e Em mitigação contam como em andamento; Mitigado e Aceito contam como encerrados.",
  },
  "processos.gestao-processos.coluna-delta-dias": {
    titulo: "Δ dias",
    oQueE: "Diferença, em dias, entre o prazo e a conclusão do risco. Se ainda está em andamento, compara o prazo com hoje.",
    comoLer: "Vermelho com +: atraso. Verde com −: adiantado. \"—\": falta o prazo.",
  },
  "processos.gestao-processos.asis": {
    titulo: "Mapeamento AS-IS",
    oQueE: "Lista das atividades do processo como ele funciona hoje, com código, responsável, sistema, tempo e se agrega valor.",
    comoLer: "É o retrato da situação atual, base para pensar o TO-BE.",
    termos: ["processos-as-is-to-be"],
  },
  "processos.gestao-processos.tobe": {
    titulo: "Mapeamento TO-BE",
    oQueE: "Lista das atividades do processo como ele deve funcionar depois da melhoria.",
    comoLer: "O botão \"Copiar AS-IS\" traz as atividades do AS-IS para você ajustar.",
    termos: ["processos-as-is-to-be"],
  },
  "processos.gestao-processos.coluna-agrega-valor": {
    titulo: "Agrega valor (atividade)",
    oQueE: "Diz se a atividade Agrega valor, Não agrega mas é necessária, ou Não agrega.",
    termos: ["processos-tav"],
  },
  "processos.gestao-processos.plano": {
    titulo: "Plano de Ação do processo",
    oQueE: "Ações para melhorar o processo, com o motivo, o responsável, o prazo e o status (Backlog, Em Andamento, Concluído ou Pausado).",
    comoLer: "\"Enviar p/ MC\" marca a ação como Vinculada à Melhoria Contínua; ela passa a aparecer como Vinculada.",
    deOndeVem: SO_NO_NAVEGADOR,
    termos: ["plano-de-acao", "melhoria-continua"],
  },
  "processos.gestao-processos.coluna-melhoria-continua": {
    titulo: "Melhoria Contínua (vínculo)",
    oQueE: "Mostra se a ação já foi enviada para a Melhoria Contínua (Vinculada) ou ainda pode ser enviada.",
    comoLer: "O botão \"Enviar p/ MC\" só fica ativo quando o campo \"O que fazer\" está preenchido.",
    termos: ["melhoria-continua"],
  },

  // ===================== /dashboard-processos =====================
  "processos.dashboard-processos.kpi-total": {
    titulo: "Total de processos",
    oQueE: "Quantidade de processos cadastrados na Matriz de Processos.",
    deOndeVem: "Cadastro de processos do app, mais as edições da Matriz feitas neste navegador.",
    termos: ["matriz-de-processos"],
  },
  "processos.dashboard-processos.kpi-vigentes": {
    titulo: "Vigentes",
    oQueE: "Processos com a revisão concluída e em uso (status \"REVISÃO CONCLUÍDA VIGENTE\").",
  },
  "processos.dashboard-processos.kpi-mapeamento": {
    titulo: "Em mapeamento",
    oQueE: "Processos nas etapas de trabalho: Mapeamento AS-IS/TO-BE, Melhorias/Análise, Validação Interna e Aprovação Diretoria.",
    termos: ["processos-as-is-to-be"],
  },
  "processos.dashboard-processos.kpi-backlog": {
    titulo: "Backlog",
    oQueE: "Processos que ainda não começaram: status Backlog ou A Iniciar.",
  },
  "processos.dashboard-processos.kpi-maturidade": {
    titulo: "Maturidade média",
    oQueE: "Média da nota de maturidade (1 a 5) dos processos que já têm nota.",
    comoLer: "Mais perto de 5 é melhor. Processos sem nota ficam fora da conta.",
    termos: ["maturidade-de-processo"],
  },
  "processos.dashboard-processos.kpi-cobertura": {
    titulo: "Cobertura vigente",
    oQueE: "Percentual dos processos que já estão vigentes.",
    comoLer: "A barra mostra o mesmo percentual; 100% significa que todos os processos estão vigentes.",
    deOndeVem: "Processos vigentes divididos pelo total de processos.",
  },
  "processos.dashboard-processos.gestao-consolidado": {
    titulo: "Gestão de Processos · Consolidado",
    oQueE: "Soma de tudo o que foi registrado na tela Gestão de Processos, em todos os processos.",
    deOndeVem: "Vem dos registros de Gestão de Processos salvos neste navegador; outra pessoa ou outro computador pode ver números diferentes.",
    termos: ["gestao-de-processos"],
  },
  "processos.dashboard-processos.gestao-em-gestao": {
    titulo: "Em gestão",
    oQueE: "Quantos processos já têm algum registro na tela Gestão de Processos (escopo, problema, risco, atividade, AS-IS, TO-BE ou plano).",
  },
  "processos.dashboard-processos.gestao-problemas": {
    titulo: "Problemas",
    oQueE: "Total de problemas registrados em todos os processos.",
  },
  "processos.dashboard-processos.gestao-riscos": {
    titulo: "Riscos",
    oQueE: "Total de riscos registrados em todos os processos.",
  },
  "processos.dashboard-processos.gestao-atividades": {
    titulo: "Atividades",
    oQueE: "Total de atividades analisadas (classificadas por valor e potencial de automação e IA) em todos os processos.",
    termos: ["processos-tav"],
  },
  "processos.dashboard-processos.gestao-asis-tobe": {
    titulo: "AS-IS / TO-BE",
    oQueE: "Total de atividades mapeadas no AS-IS (primeiro número) e no TO-BE (segundo número).",
    termos: ["processos-as-is-to-be"],
  },
  "processos.dashboard-processos.gestao-planos": {
    titulo: "Planos de ação",
    oQueE: "Total de ações registradas nos planos de ação dos processos.",
    termos: ["plano-de-acao"],
  },
  "processos.dashboard-processos.gestao-riscos-altos": {
    titulo: "Riscos altos + extremos",
    oQueE: "Riscos com score (impacto × ocorrência) de 8 ou mais.",
    comoLer: "Risco alto começa na nota 8, a mesma régua usada nas outras telas de risco. A soma de altos e extremos é o número grande.",
    termos: ["processos-score-de-risco"],
  },
  "processos.dashboard-processos.agregacao-valor": {
    titulo: "Atividades · Agregação de Valor",
    oQueE: "Como as atividades analisadas se dividem entre TAV (agrega valor), TNAVN (não agrega, mas é necessária) e TNAV (não agrega).",
    comoLer: "Cada barra mostra a quantidade e o percentual sobre o total das atividades classificadas. Quanto maior a parte verde, mais valor o trabalho entrega.",
    termos: ["processos-tav"],
  },
  "processos.dashboard-processos.automacao-ia": {
    titulo: "Potencial de Automação e IA",
    oQueE: "Quantas atividades têm potencial ALTO de automação e quantas têm potencial ALTO de IA, do total de atividades mapeadas.",
    comoLer: "São as atividades de maior oportunidade para ganhar tempo com tecnologia.",
  },
  "processos.dashboard-processos.cobertura-e2e": {
    titulo: "Cobertura por Zona E2E",
    oQueE: "Para cada zona de valor (Z1 a Z7): quantos processos ela tem, quantos estão vigentes e a maturidade média.",
    comoLer: "A barra mostra o percentual de processos vigentes na zona. \"M/5\" é a maturidade média; \"—\" quer dizer que nenhum processo da zona tem nota.",
    termos: ["processos-e2e", "maturidade-de-processo"],
  },
  "processos.dashboard-processos.maturidade-diretor": {
    titulo: "Maturidade por Diretor",
    oQueE: "Os 10 diretores com mais processos, com a quantidade de processos vigentes sobre o total e a maturidade média.",
    comoLer: "A barra e o número à direita da barra (ex.: 3/10) mostram os processos vigentes sobre o total do diretor. A etiqueta mostra a maturidade média (de 5).",
    termos: ["maturidade-de-processo"],
  },
  "processos.dashboard-processos.top-vinculo": {
    titulo: "Top Processos por Vínculo Estratégico",
    oQueE: "Os 8 processos com maior soma de vínculo com os objetivos do BSC.",
    comoLer: "O número depois de ⊕ é a soma das notas (0 a 3) do processo nos objetivos. Quanto maior, mais o processo contribui para a estratégia.",
    deOndeVem: "Notas dadas na aba Vínculo Estratégico da Matriz de Processos.",
    termos: ["processos-vinculo-estrategico"],
  },
  "processos.dashboard-processos.atencao": {
    titulo: "Atenção",
    oQueE: "Aviso que só aparece quando há processo paralisado ou risco extremo.",
    comoLer: "Mostra quantos processos estão paralisados e quantos riscos têm score 15 ou mais (extremo).",
    termos: ["processos-score-de-risco"],
  },

  // ===================== /status-report-processos =====================
  "processos.status-report-processos.periodo": {
    titulo: "Período do relatório",
    oQueE: "Janela de datas do relatório: Semanal (segunda a domingo, últimas 12 semanas), Quinzenal (Q1 do dia 1 ao 15 e Q2 do dia 16 ao fim do mês, últimos 6 meses) ou Mensal (últimos 12 meses).",
    comoLer: "O período filtra a lista de Atividades em Atraso (só entram itens com prazo dentro da janela) e vai no cabeçalho dos arquivos exportados.",
    termos: ["status-report"],
  },
  "processos.status-report-processos.farol-on-track": {
    titulo: "On-Track (verde)",
    oQueE: "Processos sem sinal de problema.",
    comoLer: "É o processo que não se enquadra em Alerta nem em Off-Track.",
    termos: ["farol"],
  },
  "processos.status-report-processos.farol-alerta": {
    titulo: "Alerta (amarelo)",
    oQueE: "Processos com risco alto ou maturidade baixa.",
    comoLer: "É o processo com algum risco de score 8 ou mais (e menos de 15), ou com maturidade 2 ou menos (incluindo sem nota) que ainda não está vigente.",
    termos: ["farol", "maturidade-de-processo"],
  },
  "processos.status-report-processos.farol-off-track": {
    titulo: "Off-Track (vermelho)",
    oQueE: "Processos paralisados ou com risco extremo.",
    comoLer: "É o processo com status Paralisado ou com algum risco de score 15 ou mais.",
    termos: ["farol", "processos-score-de-risco"],
  },
  "processos.status-report-processos.riscos-criticos": {
    titulo: "Riscos Críticos",
    oQueE: "Riscos de processos com score (impacto × ocorrência) de 15 ou mais, do maior para o menor.",
    comoLer: "O número ao lado do título é a quantidade. Esta lista respeita os filtros de diretor e de status, mas não o período.",
    deOndeVem: "Riscos registrados na Matriz de Riscos da tela Gestão de Processos, neste navegador.",
    termos: ["processos-score-de-risco"],
  },
  "processos.status-report-processos.coluna-score": {
    titulo: "Score",
    oQueE: "Impacto × Ocorrência do risco. Aqui só aparecem scores de 15 ou mais (nível Extremo).",
    termos: ["processos-score-de-risco"],
  },
  "processos.status-report-processos.atrasos": {
    titulo: "Atividades em Atraso",
    oQueE: "Itens com prazo vencido, não concluídos, e cujo prazo cai dentro do período escolhido.",
    comoLer: "A coluna Origem diz se o item é Atividade ou Plano de Ação. A coluna Atraso mostra há quantos dias o prazo venceu.",
    deOndeVem: "Vem dos registros da tela Gestão de Processos, neste navegador. Respeita os filtros de diretor e de status.",
  },
  "processos.status-report-processos.coluna-atraso": {
    titulo: "Atraso",
    oQueE: "Dias que se passaram desde o prazo do item.",
    comoLer: "Quanto maior, mais antigo o atraso. A lista começa pelos mais atrasados.",
  },
  "processos.status-report-processos.aguardando-validacao": {
    titulo: "Processos Aguardando Validação",
    oQueE: "Processos que estão na fila para ser validados ou aprovados.",
    comoLer: "Entram os processos nas etapas Validação Interna e Aprovação Diretoria. A coluna Etapa mostra em qual deles cada um está.",
    deOndeVem: "Status dos processos na Matriz de Processos, respeitando os filtros de diretor e de status.",
  },
  "processos.status-report-processos.mapeamento-mes": {
    titulo: "Mapeamento mês a mês",
    oQueE: "Atividades de mapeamento planejadas e concluídas em cada um dos últimos 6 meses.",
    comoLer: "Barra cinza: itens com prazo no mês. Barra colorida: itens concluídos no mês. O total no rodapé é concluídas/planejadas.",
    deOndeVem: "Conta itens de AS-IS, TO-BE e Análise de Atividades da tela Gestão de Processos que tenham prazo e data de conclusão.",
  },
  "processos.status-report-processos.melhorias-mes": {
    titulo: "Implantação de Melhorias mês a mês",
    oQueE: "Ações dos planos de ação dos processos planejadas e concluídas em cada um dos últimos 6 meses.",
    comoLer: "Barra cinza: ações com prazo no mês. Barra verde: ações concluídas no mês. O total no rodapé é concluídas/planejadas.",
    deOndeVem: "Planos de ação da tela Gestão de Processos que tenham prazo e data de conclusão.",
    termos: ["plano-de-acao"],
  },
  "processos.status-report-processos.grafico-farol": {
    titulo: "Distribuição de Farol",
    oQueE: "Quantos processos estão em On-Track, Alerta e Off-Track.",
    comoLer: "Cada fatia é uma cor do farol. A conta considera os filtros de diretor e de status.",
    termos: ["farol"],
  },
  "processos.status-report-processos.grafico-status": {
    titulo: "Processos por Status",
    oQueE: "Quantidade de processos em cada etapa do ciclo (Backlog até Revisão Concluída Vigente, mais Paralisado).",
    comoLer: "A barra mais longa é a etapa com mais processos. Nomes muito longos aparecem cortados.",
  },
  "processos.status-report-processos.grafico-diretor": {
    titulo: "Processos por Diretor",
    oQueE: "Os 8 diretores com mais processos.",
    comoLer: "Se um processo tem mais de um diretor, ele conta para cada um.",
  },
  "processos.status-report-processos.grafico-riscos-atrasos": {
    titulo: "Riscos e Atrasos",
    oQueE: "À esquerda, o score dos 8 maiores riscos críticos. À direita, a quantidade de atrasos e a média de dias de atraso por origem.",
    comoLer: "Barras do score mais altas são riscos mais graves. No gráfico da direita, quanto maior a barra de média, mais antigos os atrasos.",
    termos: ["processos-score-de-risco"],
  },
  "processos.status-report-processos.descolamento": {
    titulo: "Status e Descolamento de Datas",
    oQueE: "Consolida Melhoria Contínua, Planos de Ação dos processos e riscos (Melhoria Contínua e Matriz de Riscos): tempo no status atual e diferença entre data prevista e conclusão.",
    comoLer: "Descolamento positivo (+) é atraso; negativo (−) é adiantado. Itens em aberto são comparados com hoje.",
    deOndeVem: "Dados das telas Melhoria Contínua e Gestão de Processos, neste navegador.",
    termos: ["melhoria-continua", "plano-de-acao"],
  },
  "processos.status-report-processos.kpi-acoes-abertas": {
    titulo: "Ações em aberto",
    oQueE: "Ações que ainda não foram concluídas nem canceladas.",
  },
  "processos.status-report-processos.kpi-acoes-atrasadas": {
    titulo: "Ações atrasadas",
    oQueE: "Ações em aberto cuja data prevista já passou.",
    comoLer: "\"Descol. médio\" é a média de dias de atraso dessas ações.",
  },
  "processos.status-report-processos.kpi-riscos-abertos": {
    titulo: "Riscos em aberto",
    oQueE: "Riscos que ainda não estão Mitigados nem Aceitos.",
    comoLer: "\"Atrasados\" são os riscos em aberto com o prazo da ação mitigadora vencido.",
  },
  "processos.status-report-processos.kpi-riscos-extremos-altos": {
    titulo: "Riscos Extremos / Altos",
    oQueE: "Riscos em aberto com score (impacto × probabilidade) de 8 ou mais.",
    comoLer: "Extremos: score 15 ou mais. Altos: de 8 a 14. A soma dos dois é o número grande.",
    termos: ["processos-score-de-risco"],
  },
  "processos.status-report-processos.kpi-paradas": {
    titulo: "Paradas ≥ 30d",
    oQueE: "Ações em aberto que estão há 30 dias ou mais sem mudar de status.",
    comoLer: "Só entram ações com data da última mudança de status registrada (as da Melhoria Contínua).",
  },
  "processos.status-report-processos.tabela-riscos-bpmo": {
    titulo: "Riscos Extremos e Altos do BPMO",
    oQueE: "Lista dos riscos em aberto com score 8 ou mais, do maior para o menor.",
    comoLer: "A etiqueta mostra o nível e a conta (impacto × probabilidade = score).",
    termos: ["processos-bpmo", "processos-score-de-risco"],
  },
  "processos.status-report-processos.coluna-classificacao": {
    titulo: "Classificação",
    oQueE: "Nível do risco (Baixo, Moderado, Alto ou Extremo) com a conta que o gerou.",
    comoLer: ESCALA_RISCO,
    termos: ["processos-score-de-risco"],
  },
  "processos.status-report-processos.tabela-acoes-atrasadas": {
    titulo: "Top ações atrasadas",
    oQueE: "As 8 ações em aberto com mais dias de atraso em relação à data prevista.",
    comoLer: "A coluna Δ dias mostra o atraso (+N d). A coluna Origem diz se a ação é da Melhoria Contínua ou de um Plano de Ação.",
  },
  "processos.status-report-processos.coluna-origem-acao": {
    titulo: "Origem da ação",
    oQueE: "De qual tela a ação vem: Melhoria Contínua ou Plano de Ação do processo.",
  },
  "processos.status-report-processos.tabela-acoes-paradas": {
    titulo: "Ações paradas há mais tempo",
    oQueE: "As 6 ações em aberto há mais tempo sem mudar de status (mínimo de 30 dias).",
    comoLer: "A coluna Há mostra os dias desde a última mudança de status.",
  },
  "processos.status-report-processos.coluna-ha": {
    titulo: "Há (dias no status)",
    oQueE: "Há quantos dias a ação está no mesmo status.",
  },
  "processos.status-report-processos.tabela-riscos-atrasados": {
    titulo: "Riscos com prazo de mitigação estourado",
    oQueE: "Riscos em aberto cujo prazo da ação mitigadora já passou (até 8, do mais atrasado ao menos).",
    comoLer: "A coluna Δ dias mostra o atraso (+N d). Origem diz se o risco veio da Melhoria Contínua ou da Matriz de Riscos do processo.",
  },
};

/** "Sobre esta página": chave = caminho da rota, ou "caminho?aba=<id>" para uma aba. */
export const PAGINAS_PROCESSOS: Record<string, PaginaAjuda> = {
  "/melhorias": {
    resumo: "Plano de melhorias estratégicas por área: iniciativas de Melhoria Contínua e de Melhoria com Impacto em Processos (EPP), com autonomia para a área e governança transversal.",
    comoUsar: [
      "Aba Plano de Ação por Área: escolha uma área, filtre por classificação, origem ou status e edite as linhas direto na tabela. Use \"Nova melhoria estratégica\" para cadastrar.",
      "Os quatro cartões do topo contam as melhorias e, ao serem clicados, filtram a lista.",
      "Aba Governança: regras de classificação, Tabela de Amplitude e papéis (Gestores de Área, Escritório de Processos e PMO).",
      "Aba Rituais: o que se verifica nas reuniões quinzenal e mensal.",
      "O botão \"BC\" no fim da linha abre o Business Case da melhoria (só existe para melhorias que vieram do portfólio de projetos).",
    ],
    quemVe: "Gestores de área, Escritório de Processos e PMO. As edições são salvas neste navegador.",
    termos: ["melhoria-continua", "melhoria-estrategica", "processos-epp", "processos-amplitude", "business-case"],
  },
  "/melhoria-continua": {
    resumo: "Plano de ação de melhoria contínua por área, com origem nos processos (BPMO) ou nos OKRs da própria área, e controle de riscos por processo.",
    comoUsar: [
      "Aba Ações de Melhoria: escolha uma área, crie ações em \"Nova ação\" ou importe várias por planilha (baixe o template, preencha e suba).",
      "Cada ação pode ser ligada a um processo da Matriz de Processos. A coluna Δ Status mostra o atraso ou a antecipação em relação à data prevista.",
      "Aba Riscos e Mitigação por Processo: cadastre riscos de cada processo, com impacto e probabilidade; a classificação sai sozinha.",
    ],
    quemVe: "Gestores e equipe de processos. Os dados ficam salvos neste navegador.",
    termos: ["melhoria-continua", "plano-de-acao", "processos-bpmo", "processos-score-de-risco", "matriz-de-processos"],
  },
  "/melhorias/:id": {
    resumo: "Business Case de uma melhoria: a ficha que justifica a melhoria, descreve o problema, a hipótese, o impacto esperado, os indicadores, o esforço e o critério de sucesso.",
    comoUsar: [
      "Preencha as 8 seções de cima para baixo e clique em \"Salvar BC\" (no topo ou no fim da página).",
      "Na seção 3, responda a Tabela de Amplitude: uma resposta SIM já classifica a melhoria como EPP.",
      "Na seção 6, use \"Adicionar KPI\" para listar os indicadores que a melhoria deve mexer, com valor atual e meta.",
    ],
    quemVe: "Quem conduz a melhoria e o Escritório de Processos. O Business Case é salvo no banco de dados do app.",
    termos: ["business-case", "processos-amplitude", "processos-epp", "indicador", "meta"],
  },
  "/matriz-processos": {
    resumo: "Visão completa dos processos da LM: lista editável, cadeia de valor por macroprocesso, galeria de fluxos, gestão da cadeia, vínculo com a estratégia e fluxo E2E.",
    comoUsar: [
      "Lista: tabela com nível, diretor, dono, status, maturidade, KPI e consultoria, editável na célula. Clique no nome de um processo para ver fornecedores, clientes e documentos.",
      "Cadeia de Valor (Macro): processos agrupados por nível e por macroprocesso.",
      "Galeria de Processos: cartões com a imagem do fluxo de cada processo; abra um cartão para ver o detalhe.",
      "Gerenciar Cadeia: criar, editar, inativar ou excluir processos (restrito a Escritório de Processos, Admin e PMO).",
      "Vínculo Estratégico: dê notas de 0 a 3 para o quanto cada processo contribui para cada objetivo do BSC.",
      "Matriz E2E: processos organizados em 7 zonas de valor da jornada do aluno.",
      "Os filtros do topo valem para a Lista e para o Vínculo Estratégico.",
    ],
    quemVe: "Escritório de Processos, diretores e donos de processo. As edições da Lista e do Vínculo ficam salvas neste navegador; \"Resetar edições\" desfaz.",
    termos: ["matriz-de-processos", "cadeia-de-valor", "macroprocesso", "maturidade-de-processo", "processos-vinculo-estrategico", "processos-e2e"],
  },
  "/gestao-processos": {
    resumo: "Espaço de trabalho para mapear e melhorar cada processo: escopo, problemas, análise de atividades, riscos, AS-IS, TO-BE e plano de ação.",
    comoUsar: [
      "Escolha um processo na lista. A barra de cada cartão mostra o quanto já foi preenchido (7 partes).",
      "Percorra as 7 abas: Escopo do mapeamento, Análise do processo (problemas), Análise de atividades, Matriz de riscos, Mapeamento AS-IS, Mapeamento TO-BE e Plano de ação.",
      "Use \"Voltar\" para trocar de processo. Tudo é salvo automaticamente.",
    ],
    quemVe: "Escritório de Processos e donos de processo. Os dados ficam salvos neste navegador; o Dashboard de Processos e o Status Report leem esses dados.",
    termos: ["gestao-de-processos", "processos-as-is-to-be", "processos-tav", "processos-score-de-risco", "plano-de-acao"],
  },
  "/dashboard-processos": {
    resumo: "Painel com a situação geral dos processos: quantos estão vigentes, em mapeamento ou no backlog, maturidade, riscos, atividades, cobertura por zona E2E e vínculo com a estratégia.",
    comoUsar: [
      "Leia os seis cartões do topo para a visão geral da Matriz de Processos.",
      "Os blocos seguintes resumem o que foi registrado na Gestão de Processos (riscos, atividades, planos).",
      "O bloco Atenção só aparece quando há processo paralisado ou risco extremo.",
      "Use os botões Matriz e Gestão para ir às telas de origem.",
    ],
    quemVe: "Diretores, Escritório de Processos e PMO. Os números de Gestão dependem do que está salvo neste navegador.",
    termos: ["matriz-de-processos", "gestao-de-processos", "maturidade-de-processo", "processos-e2e"],
  },
  "/status-report-processos": {
    resumo: "Relatório de status dos processos para o período escolhido: farol, riscos críticos, atrasos, processos aguardando validação, gráficos e exportação.",
    comoUsar: [
      "Escolha a periodicidade (Semanal, Quinzenal ou Mensal) e o período; filtre por diretor e por status.",
      "Os três cartões de farol mostram quantos processos estão em On-Track, Alerta e Off-Track.",
      "Leia os gráficos, o bloco Status e Descolamento de Datas e as tabelas de riscos críticos, atrasos e validação.",
      "Use Exportar para gerar PDF, Markdown, planilhas da Matriz e dos planos de ação ou o CSV de riscos.",
    ],
    quemVe: "Diretores, Escritório de Processos e PMO. Os dados vêm da Matriz de Processos e das telas Melhoria Contínua e Gestão de Processos (estas, deste navegador).",
    termos: ["status-report", "farol", "processos-score-de-risco", "melhoria-continua"],
  },
};

/** Termos próprios das telas deste grupo, para o Glossário (o método da LM já está em glossario.ts). */
export const TERMOS_PROCESSOS: TermoGlossario[] = [
  {
    id: "cadeia-de-valor",
    termo: "Cadeia de valor",
    definicao: "Visão dos processos da LM agrupados por nível (Gerencial, Finalístico, Suporte e Outros) e por macroprocesso. No app aparece nas abas Cadeia de Valor (Macro) e Galeria de Processos, na Matriz de Processos.",
    ondeAparece: ["Matriz de Processos"],
  },
  {
    id: "macroprocesso",
    termo: "Macroprocesso",
    definicao: "Grupo de processos que começam com o mesmo número no código do nome (por exemplo, 02). Dentro dele, os subgrupos seguem o formato 02.01.",
    ondeAparece: ["Matriz de Processos"],
  },
  {
    id: "matriz-de-processos",
    termo: "Matriz de Processos",
    definicao: "Lista de todos os processos da LM com nível, diretor, dono, etapa (status), maturidade e indicador, mais o vínculo de cada processo com os objetivos do BSC.",
    ondeAparece: ["Matriz de Processos"],
  },
  {
    id: "maturidade-de-processo",
    termo: "Maturidade de processo",
    definicao: "Nota de 1 a 5 dada a cada processo, numa escala padrão de maturidade: 1 Inicial, 2 Repetível, 3 Definido, 4 Gerenciado, 5 Otimizado. A nota vem do app de processos. No app, nota 2 ou menos é tratada como processo crítico ou em alerta.",
    sinonimos: ["maturidade"],
    ondeAparece: ["Matriz de Processos", "Dashboard de Processos", "Status Report de Processos"],
  },
  {
    id: "gestao-de-processos",
    termo: "Gestão de Processos",
    definicao: "Tela em que cada processo é trabalhado em 7 partes: escopo, problemas, análise de atividades, riscos, AS-IS, TO-BE e plano de ação.",
    ondeAparece: ["Gestão de Processos"],
  },
  {
    id: "processos-epp",
    termo: "EPP (Melhoria com Impacto em Processos)",
    definicao: "No app, EPP é a sigla de \"Melhoria com Impacto em Processos\": a classificação das melhorias que afetam processos corporativos e por isso contam com o apoio técnico do Escritório de Processos (BPMO), que também mantém a matriz de processos atualizada.",
    sinonimos: ["Escritório de Processos", "Com EPP"],
    ondeAparece: ["Gestão de Melhorias Estratégicas", "Business Case da melhoria"],
  },
  {
    id: "processos-bpmo",
    termo: "BPMO",
    definicao: "Escritório de gestão de processos (sigla usada no app para a área de processos). Aparece como área, como origem de melhorias e ações (\"BPMO (Processos)\") e no título do Status Report de Processos.",
    ondeAparece: ["Gestão de Melhorias Estratégicas", "Gestão de Melhoria Contínua", "Status Report de Processos"],
  },
  {
    id: "processos-amplitude",
    termo: "Tabela de Amplitude",
    definicao: "Quatro perguntas que definem se uma melhoria é local ou tem impacto em processos. Uma resposta SIM basta para classificá-la como Melhoria com Impacto em Processos (EPP).",
    ondeAparece: ["Gestão de Melhorias Estratégicas", "Business Case da melhoria"],
  },
  {
    id: "processos-e2e",
    termo: "Fluxo E2E e Zonas de Valor",
    definicao: "Visão ponta a ponta da jornada do aluno em 7 zonas de valor (Z1 a Z7), cada uma com um gate de qualidade (G1 a G7). Um processo pertence a uma zona quando o código do nome dele está na lista da zona.",
    sinonimos: ["E2E", "zona de valor", "gate"],
    ondeAparece: ["Matriz de Processos", "Dashboard de Processos"],
  },
  {
    id: "processos-as-is-to-be",
    termo: "AS-IS e TO-BE",
    definicao: "AS-IS é o mapa do processo como ele funciona hoje. TO-BE é o mapa de como ele deve funcionar depois da melhoria.",
    ondeAparece: ["Gestão de Processos"],
  },
  {
    id: "processos-tav",
    termo: "TAV, TNAVN e TNAV",
    definicao: "Classificação das atividades quanto ao valor: TAV agrega valor; TNAVN não agrega valor, mas é necessária; TNAV não agrega valor.",
    ondeAparece: ["Gestão de Processos", "Dashboard de Processos"],
  },
  {
    id: "processos-vinculo-estrategico",
    termo: "Vínculo estratégico",
    definicao: "Nota de 0 a 3 que mede o quanto um processo contribui para um objetivo do BSC (0 sem vínculo, 1 fraco, 2 moderado, 3 forte). A soma das notas dá o impacto estratégico do processo.",
    ondeAparece: ["Matriz de Processos", "Dashboard de Processos"],
  },
  {
    id: "processos-score-de-risco",
    termo: "Score de risco",
    definicao: "Nota do risco: Impacto (1 a 5) × Probabilidade ou Ocorrência (1 a 5). Baixo: 1 a 3. Moderado: 4 a 6. Alto: 8 a 12. Extremo: 15 ou mais.",
    sinonimos: ["impacto × probabilidade"],
    ondeAparece: ["Gestão de Melhoria Contínua", "Gestão de Processos", "Status Report de Processos"],
  },
];
