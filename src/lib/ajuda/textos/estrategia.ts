import type { PaginaAjuda, TermoGlossario, TextoAjuda } from "../tipos";

/** Ajuda das telas do grupo "estrategia". Chave do item: "estrategia.<tela>.<item>" (minúsculas, hífen). */
export const AJUDA_ESTRATEGIA: Record<string, TextoAjuda> = {
  // ===== Diagnóstico =====
  "estrategia.diagnostico.proposito": {
    titulo: "Propósito, BHAG e Valores",
    oQueE: "O porquê da LM existir (Propósito), a meta grande e de longo prazo que orienta a empresa (BHAG) e os princípios que guiam as decisões (Valores).",
    comoLer: "É o ponto de partida do Diagnóstico: as ferramentas abaixo analisam o ambiente e a empresa tendo esse propósito como referência.",
    deOndeVem: "Texto mantido pela Governança. Mudanças passam por revisão numerada (veja o seletor 'Revisão' no topo da página).",
    termos: ["diagnostico-estrategico", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.saidas": {
    titulo: "Principais Saídas do Diagnóstico",
    oQueE: "Sínteses transversais que conectam PESTEL, Porter, RBV/VRIN, Oceano Azul, SWOT e Ansoff. São a base da Formulação Estratégica.",
    comoLer: "Cada cartão é uma conclusão do diagnóstico. A caixa 'Síntese estratégica', no fim, resume todas elas em um parágrafo.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas. Não é calculado: é conclusão escrita.",
    termos: ["diagnostico-estrategico", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.pestel": {
    titulo: "Análise PESTEL",
    oQueE: "Análise do macroambiente: fatores externos que afetam o negócio, agrupados em Político, Econômico, Social, Tecnológico, Ecológico e Legal.",
    comoLer: "Cada caixa é um tipo de fator e traz uma lista de pontos. Não há nota nem cor de situação: é uma leitura do cenário externo.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-pestel", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.porter": {
    titulo: "5 Forças de Porter",
    oQueE: "Análise da competição do setor: rivalidade, novos entrantes, substitutos e poder de clientes e fornecedores.",
    comoLer: "Cada linha é uma força. O selo vermelho 'Alta' indica força de alta intensidade; os demais selos aparecem em cinza. O texto abaixo do nome é a ação ou o comentário sobre aquela força. A caixa 'LM × Concorrentes' compara a LM com concorrentes.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-cinco-forcas", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.rbv": {
    titulo: "RBV / VRIN",
    oQueE: "Lista os recursos internos da LM e avalia, em quatro critérios (VRIN), se cada um sustenta uma vantagem competitiva.",
    comoLer: "Na coluna VRIN: ✔ atende plenamente, ◐ atende em parte, ✖ não atende. A caixa 'Onde investir' resume onde a LM deve colocar esforço.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-vrin", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.vrin-coluna": {
    titulo: "Coluna VRIN",
    oQueE: "VRIN são quatro perguntas sobre um recurso: é Valioso, Raro, Inimitável e Não-substituível?",
    comoLer: "✔ atende plenamente, ◐ atende em parte, ✖ não atende. Quanto mais ✔, mais o recurso sustenta uma vantagem competitiva duradoura.",
    termos: ["estrategia-vrin"],
  },
  "estrategia.diagnostico.oceano-azul": {
    titulo: "Oceano Azul · Matriz ERRC",
    oQueE: "Quatro listas para repensar a oferta da LM: o que Eliminar, o que Reduzir, o que Elevar e o que Criar.",
    comoLer: "Cada caixa tem uma cor: Eliminar (vermelho), Reduzir (amarelo), Elevar (azul) e Criar (verde). Os itens são ações de posicionamento, não indicadores.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-errc", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.swot": {
    titulo: "Matriz SWOT",
    oQueE: "Síntese de Forças e Fraquezas (internas) e de Oportunidades e Ameaças (externas). É a base para as hipóteses e o BSC.",
    comoLer: "Forças em verde, Fraquezas em vermelho, Oportunidades em azul e Ameaças em amarelo. Cada caixa lista os pontos identificados.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-swot", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.ansoff": {
    titulo: "Matriz Ansoff",
    oQueE: "As estratégias de crescimento da LM, uma por quadrante: penetração, desenvolvimento de mercado, desenvolvimento de produto e diversificação.",
    comoLer: "Cada cartão traz o quadrante, um exemplo e, quando existe, o 'Portão' (condição para avançar). O selo com texto, quando aparece, é o peso dado àquela avenida. Um aviso em amarelo, se houver, vale para a matriz toda.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-ansoff", "revisao-de-conteudo"],
  },
  "estrategia.diagnostico.insights": {
    titulo: "Insights do Diagnóstico",
    oQueE: "Lista de observações, hipóteses e evidências enviadas pelas pessoas sobre qualquer ferramenta do Diagnóstico.",
    comoLer: "O número indica quantos insights aparecem com o filtro escolhido. Cada insight mostra a ferramenta, a categoria, a relevância e a confiança (quando houve análise da IA), as evidências, o autor e a data.",
    deOndeVem: "Cada pessoa registra o seu pelo botão 'Novo Insight'. A lista é lida do banco e mostra os mais recentes primeiro.",
  },
  "estrategia.diagnostico.analise-ia": {
    titulo: "Análise da IA",
    oQueE: "Uma prévia gerada pela IA a partir do título e do conteúdo que você escreveu: resumo, categoria, relevância, confiança, frameworks impactados e sugestões.",
    comoLer: "A relevância 'alta' aparece em destaque. A confiança é um percentual informado pela própria IA, não uma medida do app. A análise é opcional: ela só é gravada junto com o insight se você a gerou antes de clicar em 'Registrar Insight'.",
    deOndeVem: "Gerada na hora, ao clicar em 'Analisar com IA'.",
  },

  // ===== Estratégia · Formulação =====
  "estrategia.formulacao.tese": {
    titulo: "Tese da Estratégia LM",
    oQueE: "O título e o texto que resumem a aposta central da estratégia da LM. É o ponto de partida da formulação.",
    comoLer: "Leia a tese primeiro. Os pilares, a ambição e as ferramentas abaixo detalham como ela se sustenta.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas (seletor 'Revisão' no topo).",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.formulacao.pilares": {
    titulo: "Pilares que sustentam a tese",
    oQueE: "Condições necessárias para a tese funcionar, marcadas como 'não-negociáveis'. Se qualquer uma falhar, a vantagem competitiva fica comprometida.",
    comoLer: "Passe o mouse (ou toque) em cada pílula para ver a descrição e, quando existirem, 'Se falhar', 'Guard-rail' e 'Sinal de alerta'.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.formulacao.ambicao": {
    titulo: "Ambição",
    oQueE: "Cartões com o norte estratégico, a visão de longo prazo (BHAG) e o posicionamento que a LM quer ocupar.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.formulacao.icp": {
    titulo: "ICP · Perfil de Cliente Ideal",
    oQueE: "Descreve quem é o cliente que mais se beneficia da oferta da LM e gera mais valor ao longo do tempo. Serve para focar aquisição, produto e atendimento.",
    comoLer: "'Dor central' é a dor principal do cliente, tratada como não negociável. 'Dores secundárias' e 'Desejos latentes' complementam o perfil. Quando existem, 'Anti-ICP' lista quem não é o cliente-alvo e 'Qualificação leadscore' lista os critérios para qualificar um contato.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-icp", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.play-to-win": {
    titulo: "Play to Win",
    oQueE: "As escolhas de onde a LM joga, onde não joga, como vence e o que não fará.",
    comoLer: "Cada caixa colorida é uma escolha: 'Onde Jogar', 'Onde NÃO Jogar', 'Como Vencer' e 'O que NÃO Faremos'. Servem de limite para novas iniciativas.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-play-to-win", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.ansoff": {
    titulo: "Matriz Ansoff · Avenidas de Crescimento",
    oQueE: "Quatro caminhos de crescimento, do mais próximo ao mais distante do negócio atual: penetração, desenvolvimento de produto, desenvolvimento de mercado e diversificação.",
    comoLer: "O selo com percentual, em cada cartão, é o peso dado àquela avenida. 'Portão', quando existe, é a condição para avançar nela.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-ansoff", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.errc": {
    titulo: "Oceano Azul · Matriz ERRC",
    oQueE: "O que a LM vai Eliminar, Reduzir, Elevar e Criar para se diferenciar em vez de competir no mesmo terreno dos concorrentes.",
    comoLer: "Cada coluna tem uma cor: Eliminar (vermelho), Reduzir (amarelo), Elevar (azul) e Criar (verde).",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-errc", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.vrin": {
    titulo: "VRIN Projetado · Geração de Moat",
    oQueE: "Tabela dos ativos que podem dar à LM uma vantagem difícil de copiar, avaliados por Valioso (V), Raro (R), Inimitável (I) e Não-substituível (N).",
    comoLer: "As colunas V, R, I e N dizem se o ativo atende cada critério. 'Hoje' é a situação atual, 'Risco' é o que pode enfraquecer o ativo e 'Investimento' é o que falta para fortalecê-lo.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-vrin", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.swot": {
    titulo: "Matriz SWOT",
    oQueE: "Diagnóstico interno (Forças e Fraquezas) e externo (Oportunidades e Ameaças), consolidado a partir de PESTEL, 5 Forças e RBV. É a base para gerar as hipóteses estratégicas.",
    comoLer: "O número em cada caixa é a quantidade de itens do quadrante. Forças em verde, Fraquezas em vermelho, Oportunidades em azul e Ameaças em amarelo.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-swot", "revisao-de-conteudo"],
  },
  "estrategia.formulacao.hipoteses-tows": {
    titulo: "Hipóteses Estratégicas · Cruzamentos TOWS",
    oQueE: "Combinação dos quadrantes da SWOT em quatro cenários (FO, FA, WO e WT). Cada cruzamento gera uma hipótese estratégica.",
    comoLer: "Cada cenário traz o número de hipóteses. Em cada cartão, 'Cruzamento' diz quais pontos da SWOT foram combinados e 'Hipótese' é a conclusão. As hipóteses validadas alimentam OKRs, business cases e o Backlog Estratégico. Hipóteses arquivadas ficam numa seção recolhida, com o motivo.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["estrategia-tows", "estrategia-swot", "backlog-estrategico", "okr"],
  },
  "estrategia.formulacao.insights-ferramenta": {
    titulo: "Insights da ferramenta",
    oQueE: "Espaço para qualquer pessoa complementar uma ferramenta de formulação com uma observação ou um anexo.",
    comoLer: "'Sobre a ferramenta' explica o método e cita a referência. 'Insights' abre a lista de contribuições, com o número entre parênteses. 'Adicionar insight' registra a sua (título, texto e anexo opcional). 'Principais saídas', quando aparece, lista os resultados esperados da ferramenta.",
    deOndeVem: "As contribuições ficam guardadas no banco, por ferramenta, com o nome de quem enviou e a data.",
  },

  // ===== Estratégia · Planejamento (BSC) =====
  "estrategia.planejamento.bsc": {
    titulo: "Balanced Scorecard (BSC)",
    oQueE: "Traduz a estratégia em objetivos e indicadores em quatro perspectivas equilibradas, ligadas por causa e efeito. Responde: o que precisa acontecer para a estratégia virar realidade?",
    comoLer: "Abaixo deste cartão está a árvore de KPIs vigente, organizada por perspectiva e objetivo.",
    termos: ["bsc", "perspectiva-bsc", "arvore-de-kpis"],
  },
  "estrategia.planejamento.waves": {
    titulo: "Waves de Priorização",
    oQueE: "Agrupamentos intencionais e sequenciados de iniciativas. Cada wave remove restrições críticas, instala capacidades e prepara o próximo nível de execução, respeitando dependências, risco e capacidade de absorção.",
    comoLer: "A wave ordena capacidades (lógica), não cronograma. W1 é a estrutura mínima, W2 a escala com controle e W3 a aceleração e diferenciação.",
    deOndeVem: "Texto mantido pela Governança, com revisões numeradas.",
    termos: ["wave", "revisao-de-conteudo"],
  },
  "estrategia.bsc.metricas-mae": {
    titulo: "Métricas-mãe (acima do BSC)",
    oQueE: "As métricas mais altas da estratégia, que ficam acima dos objetivos do BSC: a North Star (NSM), o número crítico e o BHAG.",
    comoLer: "Cada cartão traz o nome da métrica, a meta e a definição. O número à direita é a quantidade de objetivos estratégicos do BSC.",
    deOndeVem: "Cadastro das métricas-mãe do BSC. Quando não há métricas-mãe cadastradas, a tela mostra só o BHAG.",
    termos: ["nsm", "bsc"],
  },
  "estrategia.bsc.revisao": {
    titulo: "Revisão do BSC",
    oQueE: "Indica qual versão do BSC está sendo exibida. 'Rev.03 · vigente' é a versão em uso, vinda do cadastro do app; 'Rev.02' aparece quando o cadastro não pôde ser lido.",
    comoLer: "A Rev.03 mostra só KPIs Estratégicos e Táticos. Os detalhes (fórmula, situação, metas) são herdados da árvore Rev.02 quando o KPI foi mantido.",
    deOndeVem: "Cadastro de objetivos e indicadores do BSC (aba 'Cadastro BSC').",
    termos: ["bsc", "arvore-de-kpis"],
  },
  "estrategia.bsc.arvore-kpis": {
    titulo: "Árvore de KPIs",
    oQueE: "Os KPIs de cada objetivo do BSC. Leia de baixo para cima: pessoas, cultura e tecnologia habilitam os processos; processos entregam valor ao cliente; o cliente sustenta o resultado financeiro.",
    comoLer: "KPI com borda azul e negrito é Estratégico; KPI recuado é Tático. Clique em um KPI para ver fórmula, situação atual, meta 2026, diretor e andamento da implantação. O selo de cor é o farol da árvore: verde (On track), amarelo (Atenção/risco) ou vermelho (Off track). 'Sem status (D-091)' marca KPI novo, sem status até entrar no dicionário.",
    deOndeVem: "Os detalhes e o farol vêm da árvore de KPIs Rev.02, texto editado pela Governança em 'Detalhes dos KPIs'. Por isso o farol desta aba é o texto da Rev.02 (histórico); o farol calculado fica no Painel de resultados. Não são o cálculo automático: o cálculo com os lançamentos está em Impacto Estratégico.",
    termos: ["arvore-de-kpis", "farol", "on-track-off-track"],
  },
  "estrategia.bsc.perspectiva": {
    titulo: "Perspectiva do BSC",
    oQueE: "Cada grupo de objetivos do BSC: Financeira (códigos F.), Cliente & Mercado (C.), Processos (P.) e Aprendizagem & Crescimento (AC.).",
    comoLer: "As perspectivas têm relação de causa e efeito: o que está na base sustenta o que está acima. O código do objetivo começa pelo prefixo da perspectiva.",
    termos: ["perspectiva-bsc", "bsc"],
  },
  "estrategia.bsc.objetivo": {
    titulo: "Objetivo estratégico",
    oQueE: "Resultado que a LM quer alcançar, identificado por um código (por exemplo F.01, C.02, P.03, AC.01) e acompanhado por KPIs.",
    comoLer: "Os KPIs listados no cartão são os ativos daquele objetivo. Se não houver nenhum, a tela avisa 'Nenhum KPI ativo'.",
    termos: ["objetivo-estrategico", "arvore-de-kpis"],
  },
  "estrategia.bsc.historico-revisoes": {
    titulo: "Histórico de revisões do BSC",
    oQueE: "Resumo das três revisões do BSC: Rev.03 (a vigente), Rev.02 (árvore de KPIs) e Rev.01 (BSC original, substituída).",
    comoLer: "O botão 'Ver Rev.01' mostra os objetivos e KPIs originais, só para consulta.",
    termos: ["bsc", "arvore-de-kpis"],
  },

  // ===== Estratégia · OKRs semestrais =====
  "estrategia.okrs-semestrais.visao-geral": {
    titulo: "OKRs Semestrais · Vínculo com Portfólio",
    oQueE: "Os OKRs de cada semestre, com seus resultados-chave (KRs), e a ligação de cada KR com projetos do portfólio e iniciativas.",
    comoLer: "Use as abas de semestre para trocar de período. Cada OKR mostra o responsável e, em cada KR, os projetos e iniciativas que o impactam.",
    deOndeVem: "O texto dos OKRs é mantido pela Governança. Os vínculos feitos nesta tela ficam guardados neste navegador, não no banco.",
    termos: ["okr", "kr", "portfolio"],
  },
  "estrategia.okrs-semestrais.vinculos": {
    titulo: "Projetos e iniciativas vinculados ao OKR",
    oQueE: "Contagem de quantos projetos e quantas iniciativas estão ligados aos KRs deste OKR.",
    comoLer: "É a soma dos vínculos de todos os KRs do OKR. Um número baixo indica que poucos projetos ou iniciativas estão ligados a ele.",
    deOndeVem: "Calculado a partir dos vínculos feitos nesta tela, guardados neste navegador.",
    termos: ["okr", "kr"],
  },
  "estrategia.okrs-semestrais.kr": {
    titulo: "KR (resultado-chave)",
    oQueE: "O resultado mensurável que mostra se o objetivo do OKR foi atingido.",
    comoLer: "Use '+ Projeto' para escolher um projeto do portfólio ou digite o nome de uma iniciativa e clique em 'Vincular'. O 'x' no selo remove o vínculo.",
    termos: ["kr", "okr"],
  },

  // ===== Estratégia · Painel de resultados =====
  "estrategia.painel.visao-geral": {
    titulo: "Painel de resultados",
    oQueE: "Visão do semestre da árvore de KPIs: a NSM, os OKRs com seus KRs e a cesta de metas de cada cadeira, em desenho e em tabela mês a mês.",
    comoLer: "Todas as cores seguem a mesma regra de situação (veja 'Situação'). O painel só lê os dados, não grava nada.",
    deOndeVem: "Usa o mesmo cálculo da Matriz de apontamentos: o lançamento do mês e, sem lançamento, o último checkout enviado.",
    termos: ["nsm", "okr", "cesta-de-metas", "cadeira"],
  },
  "estrategia.painel.resumo-situacoes": {
    titulo: "Resumo por grupo",
    oQueE: "Para cada grupo (NSM, OKRs e Cesta de metas), quantos itens estão em cada situação.",
    comoLer: "Só aparecem as situações que têm pelo menos um item. Exemplo: '3 verde, 1 vermelho' quer dizer que três itens estão na meta e um está fora.",
    termos: ["farol"],
  },
  "estrategia.painel.nsm": {
    titulo: "North Star Metric (NSM)",
    oQueE: "A métrica que resume o resultado mais importante da estratégia. É o topo da árvore.",
    comoLer: "O anel mostra o percentual da meta atingido e fica na cor da situação. A frase ao lado traz a meta do semestre e o valor apurado até o último mês com número. 'Ver o mês a mês' leva à linha dela na tabela.",
    deOndeVem: "Lançamentos mensais do indicador e, sem lançamento, o último checkout enviado.",
    termos: ["nsm", "farol"],
  },
  "estrategia.painel.okr-anel": {
    titulo: "OKR no painel",
    oQueE: "Um cartão por OKR, com um anel que resume a situação dos seus KRs.",
    comoLer: "No centro do anel: quantos KRs estão no verde, do total. As bolinhas ao lado contam os KRs por situação. Cada linha abaixo é um KR, com a cor da situação; clique nela para ir à tabela mês a mês.",
    termos: ["okr", "kr", "farol"],
  },
  "estrategia.painel.cesta": {
    titulo: "Cesta de metas por cadeira",
    oQueE: "Um bloco por cadeira. A barra tem um traço por item da cesta, todos do mesmo tamanho, na cor da situação do item.",
    comoLer: "Não há nota ponderada: o peso de cada item aparece apenas como referência na tabela. Clique no bloco da cadeira para ir ao mês a mês dela.",
    termos: ["cesta-de-metas", "cadeira"],
  },
  "estrategia.painel.mes-a-mes": {
    titulo: "Mês a mês",
    oQueE: "Tabela com os números de julho a dezembro de cada indicador, a meta do semestre, o valor apurado e a situação. No celular, cada indicador vira um cartão.",
    comoLer: "Cada célula de mês traz o número, a declaração ('On' ou 'Off') ou o status da entrega, na cor da situação. A chama marca um mês crítico. Passe o mouse na célula para ver origem, meta e atingimento. A etiqueta 'BSC' liga o item a um KPI do BSC.",
    deOndeVem: "Lançamentos e metas mensais dos indicadores, checkouts enviados e a árvore de KPIs.",
    termos: ["lancamento-mensal", "checkout", "farol"],
  },
  "estrategia.painel.apurado": {
    titulo: "Apurado",
    oQueE: "O número ou a declaração mais recente do indicador.",
    comoLer: "Abaixo do valor aparece até qual mês ele vale e de onde veio. Para indicadores de soma ou de média, o valor acumula os meses do semestre que têm número.",
    termos: ["lancamento-mensal"],
  },
  "estrategia.painel.situacao": {
    titulo: "Situação do indicador",
    oQueE: "A cor que resume se o indicador está na meta, usando o farol do último mês que já tem farol.",
    comoLer: "Verde: na meta. Amarelo: abaixo da meta, mas dentro da faixa do amarelo (definida em Regras do farol; padrão 5%, ou a faixa própria do indicador). Vermelho: fora disso. Em acompanhamento: há número ou declaração, mas ainda sem farol (mês aberto, sem meta mensal ou meta do semestre declarada). Sem lançamento: nenhum número no app. Se o farol é de um mês anterior ao do número, a tela diz de qual mês.",
    termos: ["farol", "regras-do-farol", "on-track-off-track"],
  },

  // ===== Backlog Estratégico =====
  "estrategia.backlog.visao-geral": {
    titulo: "Backlog Estratégico",
    oQueE: "Lista das iniciativas derivadas do Diagnóstico e da Estratégia LM, classificadas por tipo de movimento estratégico e rastreadas pela origem da decisão.",
    comoLer: "Os quatro cartões coloridos contam as iniciativas por tipo. Abaixo ficam a legenda das origens, as propostas da IA, os filtros e a lista em cartões ou em tabela.",
    deOndeVem: "As iniciativas do backlog e os vínculos iniciais vêm do código do app. O status e a saúde das iniciativas vinculadas vêm do Portfólio.",
    termos: ["backlog-estrategico", "wave"],
  },
  "estrategia.backlog.tipo-movimento": {
    titulo: "Tipo de movimento estratégico",
    oQueE: "Classifica a iniciativa pelo que ela faz pela estratégia: Potencializar Força, Reforço de Fraqueza, Explorar Oportunidade ou Defesa Identificada.",
    comoLer: "O número no cartão é a quantidade de iniciativas do tipo. Potencializar Força aprofunda vantagens que já existem; Reforço de Fraqueza corrige falhas internas; Explorar Oportunidade captura avenidas do diagnóstico; Defesa Identificada mitiga riscos e ameaças.",
    termos: ["estrategia-swot", "backlog-estrategico"],
  },
  "estrategia.backlog.origem": {
    titulo: "Origem das iniciativas",
    oQueE: "De onde a iniciativa nasceu. Legenda das origens que aparecem nos cartões e na tabela.",
    comoLer: "Planejamento Estratégico (BSC, Ansoff, Play to Win), ExCom, CEA (Comitê de Estratégia & Alocação), CES (Comitê de Educação e Saúde), CPM (Comitê de Pessoas & Marca), COT (Comitê Operacional & Tecnologia), MBR (Monthly Business Review), Matriz de Riscos, Governança e Diagnóstico Estratégico. Uma iniciativa pode ter mais de uma origem.",
    termos: ["excom", "cea"],
  },
  "estrategia.backlog.wave": {
    titulo: "Wave",
    oQueE: "O grupo de priorização da iniciativa: W1 Estrutura mínima (remove risco sistêmico), W2 Escala com controle (previsibilidade e repetição) ou W3 Aceleração e diferenciação (vantagem competitiva).",
    comoLer: "A wave ordena capacidades (lógica), não cronograma. Dentro de cada wave, as iniciativas aparecem da maior para a menor nota ICE.",
    termos: ["wave"],
  },
  "estrategia.backlog.cartao": {
    titulo: "Como ler os cartões e a tabela",
    oQueE: "Cada iniciativa tem um código (BL-001, BL-002...), tipo, prioridade, status, wave, objetivo ou KR ligado, responsável e nota ICE.",
    comoLer: "Prioridade vai de Crítica a Baixa. O status, quando termina em 'auto', foi derivado das iniciativas vinculadas. 'Ação' é o que será feito e 'Resultado Esperado' é o que se espera obter. Os blocos 'Iniciativas vinculadas' e 'Origem' mostram a ligação com projetos e de onde a iniciativa veio. 'Exportar CSV' baixa a lista filtrada.",
    deOndeVem: "Atenção: as edições de ação, resultado esperado e vínculos feitas pelo botão 'Editar' valem só enquanto a página está aberta; não são gravadas no banco.",
    termos: ["backlog-estrategico", "wave"],
  },
  "estrategia.backlog.status": {
    titulo: "Status da iniciativa",
    oQueE: "Em que ponto está a iniciativa: Backlog, Priorizado, Em Execução ou Concluído.",
    comoLer: "Com vínculos, o status é calculado e aparece com 'auto': Concluído se todos os vinculados estão concluídos ou cancelados (e ao menos um concluído); Em Execução se algum está em andamento ou pausado; Priorizado se algum está para iniciar; senão, Backlog. Sem vínculos, vale o status manual.",
    deOndeVem: "Situação dos projetos vinculados, vinda do Portfólio.",
    termos: ["portfolio"],
  },
  "estrategia.backlog.ice": {
    titulo: "ICE",
    oQueE: "Nota de priorização da iniciativa. Dentro de cada wave, as iniciativas aparecem da maior para a menor nota.",
    comoLer: "Quanto maior a nota, mais alta a iniciativa fica na lista. O app mostra só a nota; o critério de cálculo não aparece na tela.",
    termos: ["matriz-de-priorizacao"],
  },
  "estrategia.backlog.vinculos": {
    titulo: "Iniciativas vinculadas",
    oQueE: "Projetos e melhorias que já existem e que executam ou sustentam esta iniciativa do backlog.",
    comoLer: "Cada linha traz o código, o título e, quando há dados, o status, a saúde (On-Track, Alerta ou Off-Track) e o término. As fontes possíveis são Portfólio Estratégico, Melhorias Estratégicas e Melhoria Contínua. Use 'Vincular' para escolher outros.",
    deOndeVem: "Status, saúde e término vêm do cadastro de projetos do Portfólio.",
    termos: ["portfolio", "on-track-off-track"],
  },
  "estrategia.propostas-ia.pendentes": {
    titulo: "Propostas IA pendentes de aprovação",
    oQueE: "Sugestões que a IA gerou a partir de documentos enviados: novas iniciativas, atualizações e vínculos. Nada entra no backlog sem revisão.",
    comoLer: "Cada proposta traz a ação, o tipo, a wave, a prioridade, a confiança, o resultado esperado e a justificativa. 'Rejeitar' e 'Aprovar' ficam ativos só para quem é PMO ou administrador.",
    deOndeVem: "Geradas depois de um envio pelo botão 'Submeter para análise IA'.",
    termos: ["backlog-estrategico"],
  },
  "estrategia.propostas-ia.confianca": {
    titulo: "Confiança da proposta",
    oQueE: "Percentual que a IA atribuiu à própria proposta.",
    comoLer: "Quanto maior, mais segura a IA se considera. É um apoio para a revisão, não substitui a conferência de quem aprova.",
  },
  "estrategia.propostas-ia.submissoes": {
    titulo: "Submissões recentes",
    oQueE: "Os últimos documentos enviados para análise da IA no Backlog Estratégico.",
    comoLer: "O selo mostra a situação do envio (pendente, processando, processado ou erro). Quando há erro, o motivo aparece em vermelho.",
  },

  // ===== Impacto Estratégico =====
  "estrategia.impacto.visao-geral": {
    titulo: "Impacto Estratégico",
    oQueE: "Consolida, por objetivo do BSC, o avanço das iniciativas, o financeiro, a maturidade dos processos e a exposição a riscos.",
    comoLer: "A aba 'Consolidado' mostra o total e as perspectivas. As abas com o código do objetivo (por exemplo F.01) abrem o detalhe dele.",
    deOndeVem: "Projetos, processos e riscos institucionais cadastrados no app, lidos na hora.",
    termos: ["impacto-estrategico", "objetivo-estrategico"],
  },
  "estrategia.impacto.iniciativas": {
    titulo: "Iniciativas",
    oQueE: "Quantidade total de projetos e iniciativas cadastrados no Portfólio.",
    comoLer: "Abaixo do número: quantos estão em andamento (ativas) e quantos concluídos.",
    deOndeVem: "Cadastro de projetos do Portfólio.",
    termos: ["portfolio"],
  },
  "estrategia.impacto.avanco-medio": {
    titulo: "% de execução",
    oQueE: "Média do avanço dos projetos ligados. Quando o projeto tem o % de avanço informado no PMO (Atualizar status), vale esse número; quando não tem, o avanço é estimado pelo status. Projetos cancelados ficam fora da conta.",
    comoLer: "Abaixo do número aparece quantos projetos têm o % informado e quantos foram estimados pelo status. Quanto mais projetos com % informado, mais fiel é o número. Estimativa por status: Concluído 100%, Encerramento 90%, Validação 85%, Em Andamento 50%, Atrasado 40%, Pausado 30%, Em Avaliação 20%, A Iniciar 10%, Backlog 0%.",
    deOndeVem: "% de avanço e status dos projetos do Portfólio (PMO).",
  },
  "estrategia.impacto.kpis-bsc": {
    titulo: "KPIs de BSC",
    oQueE: "Quantidade de KPIs ativos do BSC, de nível estratégico ou tático.",
    comoLer: "Abaixo do número: quantos ainda não têm meta 2030 cadastrada.",
    deOndeVem: "Indicadores do BSC ativos, com lançamentos mensais, checkouts e a árvore de KPIs.",
    termos: ["bsc", "kpi-2030"],
  },
  "estrategia.impacto.maturidade": {
    titulo: "Maturidade dos processos",
    oQueE: "Média da maturidade dos processos mapeados.",
    comoLer: "Quanto maior o número, mais maduros os processos. Abaixo aparece quantos processos entraram na conta.",
    deOndeVem: "Cadastro de processos do app. É o mesmo campo de maturidade da Matriz de Processos (nota de 1 a 5, que vem do app de processos).",
    termos: ["maturidade-de-processo"],
  },
  "estrategia.impacto.riscos-criticos": {
    titulo: "Riscos críticos",
    oQueE: "Quantidade de riscos institucionais cuja pontuação (impacto vezes ocorrência) é 12 ou mais.",
    comoLer: "Quanto maior o número, mais riscos graves estão cadastrados.",
    deOndeVem: "Cadastro de riscos institucionais.",
  },
  "estrategia.impacto.perspectiva": {
    titulo: "Perspectiva no Impacto Estratégico",
    oQueE: "Grupo de objetivos de uma perspectiva do BSC, com o número de objetivos no selo.",
    comoLer: "Cada linha é um objetivo: código, nome, barra de avanço médio, quantidade de iniciativas (Inic.) e avanço. Clique para abrir o detalhe. Abaixo da linha, 'on', 'off', 'pendentes' e 'em acompanhamento' contam os KPIs do objetivo. Quem tem acesso ao financeiro vê também o resumo de budget e realizado, explicado na aba do objetivo.",
    termos: ["perspectiva-bsc", "on-track-off-track"],
  },
  "estrategia.impacto.avaliacao-kpis": {
    titulo: "KPIs do objetivo por situação",
    oQueE: "Contagem dos KPIs do objetivo por avaliação: on, off, pendentes e em acompanhamento.",
    comoLer: "On track e Off track só aparecem depois do fim do mês ou do período da meta. 'Pendente' é KPI sem apontamento depois do fechamento; 'em acompanhamento' é KPI ainda dentro do período.",
    deOndeVem: "Calculada na hora a partir dos lançamentos e checkouts; nunca é gravada.",
    termos: ["on-track-off-track"],
  },
  "estrategia.impacto.iniciativas-vinculadas": {
    titulo: "Iniciativas vinculadas",
    oQueE: "Quantidade de projetos e iniciativas ligados a este objetivo.",
    comoLer: "Abaixo do número: quantos estão em curso e quantos concluídos.",
    deOndeVem: "Projetos do Portfólio que têm este objetivo vinculado.",
    termos: ["portfolio"],
  },
  "estrategia.impacto.kpis-estrategicos-taticos": {
    titulo: "KPIs estratégicos e táticos",
    oQueE: "Quantidade de KPIs do BSC ligados a este objetivo.",
    comoLer: "Abaixo do número: quantos ainda não têm meta 2030.",
    deOndeVem: "Indicadores do BSC ativos deste objetivo.",
    termos: ["kpi-2030"],
  },
  "estrategia.impacto.processos-suportando": {
    titulo: "Processos suportando",
    oQueE: "Quantidade de processos com vínculo maior que zero com este objetivo.",
    comoLer: "Abaixo do número aparece a maturidade média desses processos, ou 'Sem processo vinculado'.",
    deOndeVem: "Cadastro de processos e o peso do vínculo de cada um com o objetivo.",
    termos: ["maturidade-de-processo"],
  },
  "estrategia.impacto.mix-classificacao": {
    titulo: "Mix por classificação",
    oQueE: "Quantos projetos vinculados ao objetivo são Institucionais, de Melhoria Contínua (com ou sem EPP) ou de Novo Produto.",
    comoLer: "Mostra o tipo de esforço que sustenta o objetivo. A classificação é a do cadastro do projeto.",
    deOndeVem: "Campo 'classificação' dos projetos do Portfólio.",
    termos: ["portfolio"],
  },
  "estrategia.impacto.saude-execucao": {
    titulo: "Saúde da execução",
    oQueE: "Quantos projetos vinculados ao objetivo estão On-Track, em Alerta ou Off-Track.",
    comoLer: "On-Track em verde, Alerta em amarelo, Off-Track em vermelho. Muitos projetos fora do verde indicam que a execução do objetivo precisa de atenção.",
    deOndeVem: "Campo 'saúde' de cada projeto do Portfólio.",
    termos: ["on-track-off-track", "portfolio"],
  },
  "estrategia.impacto.distribuicao-wave": {
    titulo: "Distribuição por wave",
    oQueE: "Quantos projetos vinculados ao objetivo estão em cada wave: W1 Estrutura mínima, W2 Escala com controle e W3 Aceleração e diferenciação.",
    comoLer: "Mostra em que etapa da estratégia o objetivo está concentrado.",
    deOndeVem: "Campo 'wave' dos projetos do Portfólio.",
    termos: ["wave"],
  },
  "estrategia.impacto.processos-sustentam": {
    titulo: "Processos que sustentam este objetivo",
    oQueE: "Os processos com maior peso de vínculo com o objetivo (até 12).",
    comoLer: "'M' é a maturidade do processo (nota de 1 a 5, a mesma da Matriz de Processos). 'peso' é a força do vínculo com o objetivo: quanto maior, mais o processo importa para ele.",
    deOndeVem: "Cadastro de processos.",
    termos: ["maturidade-de-processo"],
  },
  "estrategia.impacto.iniciativas-lista": {
    titulo: "Iniciativas, planos de ação, projetos e parcerias vinculados",
    oQueE: "Lista dos itens do Portfólio ligados ao objetivo, agrupados por classificação.",
    comoLer: "Cada linha traz o código, o nome, o diretor, a wave e o status. Clique para abrir o projeto. 'Ver no Portfólio Estratégico' abre o Portfólio já filtrado por este objetivo.",
    deOndeVem: "Projetos do Portfólio com este objetivo vinculado.",
    termos: ["portfolio"],
  },

  // ===== Desdobramento do objetivo =====
  "estrategia.desdobramento.visao-geral": {
    titulo: "Desdobramento do objetivo",
    oQueE: "Tudo o que está ligado ao objetivo, de todas as origens: KPIs, KRs e itens da cesta, com iniciativas, projetos, ações de ata, decisões e melhorias de processo.",
    comoLer: "Os selos no topo resumem o conjunto. Abaixo ficam o financeiro, os KPIs, o que está ligado direto ao objetivo, cada indicador com seus itens e os processos que impactam.",
    deOndeVem: "Metas, rotina semanal, Portfólio, atas e decisões da Governança, e o app de processos.",
    termos: ["impacto-estrategico", "objetivo-estrategico"],
  },
  "estrategia.desdobramento.resumo": {
    titulo: "Resumo do desdobramento",
    oQueE: "Contagens do que está ligado ao objetivo, sem contar o mesmo item duas vezes.",
    comoLer: "'Itens' é o total. 'A validar' são vínculos propostos que ainda não foram validados. Os selos cinza contam os itens por origem (Check-in/checkout, Metas, Portfólio, Ata, Decisão D/GOV, Melhoria de processo). 'Atrasados' é prazo vencido sem conclusão; decisões nunca contam como atrasadas. 'KPIs ...' conta os KPIs por situação.",
    termos: ["on-track-off-track"],
  },
  "estrategia.desdobramento.direto": {
    titulo: "Direto no objetivo",
    oQueE: "Itens ligados diretamente ao objetivo, sem passar por um KPI. Inclui melhorias dos processos que impactam o objetivo e que estão em andamento ou já foram implantadas.",
    comoLer: "Cada linha mostra a origem, o título, o selo do vínculo, o status e o prazo. Linha com fundo vermelho está atrasada. Quem é da Governança ou CEO vê 'Vincular ata/decisão'.",
  },
  "estrategia.desdobramento.grupo-bsc": {
    titulo: "KPIs de BSC do objetivo",
    oQueE: "Os KPIs do BSC deste objetivo, cada um com os itens ligados a ele.",
    comoLer: "Cada bloco mostra o código, o nome, a cadeira, a situação do KPI e a quantidade de itens ligados.",
    termos: ["bsc", "cadeira"],
  },
  "estrategia.desdobramento.grupo-okr": {
    titulo: "OKRs e KRs do objetivo",
    oQueE: "Os KRs ligados a este objetivo, cada um com os itens ligados a ele.",
    comoLer: "Cada bloco mostra o código, o nome, a cadeira, a situação do KR e a quantidade de itens ligados.",
    termos: ["okr", "kr", "cadeira"],
  },
  "estrategia.desdobramento.grupo-cesta": {
    titulo: "Cesta de metas do objetivo",
    oQueE: "Os itens da cesta de metas ligados a este objetivo, cada um com os itens ligados a ele.",
    comoLer: "Cada bloco mostra o código, o nome, a cadeira dona, a situação e a quantidade de itens ligados.",
    termos: ["cesta-de-metas", "cadeira"],
  },
  "estrategia.desdobramento.situacao-kpi": {
    titulo: "Situação do indicador",
    oQueE: "A avaliação do indicador no mês atual: On track, Off track, Em acompanhamento, Sem meta, Pendente de apontamento ou Encerrada.",
    comoLer: "On track e Off track só são dados depois do fim do mês ou do período da meta. Antes disso, o indicador fica 'Em acompanhamento'. 'Pendente de apontamento' é falta de lançamento depois do fechamento.",
    deOndeVem: "Calculada na hora a partir dos lançamentos mensais e dos checkouts; nunca é gravada.",
    termos: ["on-track-off-track", "lancamento-mensal"],
  },
  "estrategia.desdobramento.processos": {
    titulo: "Processos que impactam o objetivo",
    oQueE: "Processos ligados ao objetivo, com a maturidade e o tipo de vínculo.",
    comoLer: "Direto ou Indireto é o tipo de vínculo; 'grau' mostra o grau de impacto hoje e o alvo. Clique em um processo do app de processos para ver o mecanismo, a nota da avaliação de maturidade, a confiança do vínculo (de 0 a 100) e a matriz de impacto. Sem a integração ligada, aparece a lista local, com 'peso' no lugar do grau.",
    deOndeVem: "App de processos, pela integração, ou a lista local de processos enquanto a integração não traz dados.",
    termos: ["maturidade-de-processo"],
  },

  // ===== KPIs do objetivo =====
  "estrategia.kpis-objetivo.tabela": {
    titulo: "KPIs estratégicos e táticos do objetivo",
    oQueE: "Tabela dos KPIs do BSC deste objetivo, com meta vigente, meta 2030, valor atual, atingimento e situação.",
    comoLer: "'Atual / data' é o valor mais recente, com a data e a fonte (lançamento mensal, checkout enviado ou árvore de KPIs). Abaixo da tabela, 'KPIs sem meta 2030' lista os que ainda não têm essa meta.",
    deOndeVem: "Indicadores do BSC, lançamentos mensais, metas mensais, checkouts enviados e a árvore de KPIs.",
    termos: ["arvore-de-kpis", "kpi-2030"],
  },
  "estrategia.kpis-objetivo.atingimento": {
    titulo: "Atingimento vigente / 2030",
    oQueE: "Quanto do valor da meta o KPI já alcançou: a meta vigente e a meta 2030.",
    comoLer: "É o valor atual dividido pela meta. Para metas do tipo 'menor é melhor' (ou que começam com < ou ≤), a conta se inverte. Só é calculado quando a meta é um número simples; senão aparece '—'.",
    termos: ["kpi-2030"],
  },
  "estrategia.kpis-objetivo.situacao": {
    titulo: "Situação do KPI",
    oQueE: "A avaliação do KPI: On track, Off track, Em acompanhamento, Sem meta registrada, Pendente de apontamento ou Encerrada.",
    comoLer: "On track e Off track só são dados depois do fim do mês ou do período da meta. Calculada na hora, nunca gravada.",
    termos: ["on-track-off-track"],
  },

  // ===== Financeiro do objetivo =====
  "estrategia.financeiro.projetos-melhorias": {
    titulo: "Financeiro dos projetos e melhorias",
    oQueE: "O budget liberado e o realizado dos projetos cujo vínculo principal é este objetivo, com os números por projeto na tabela.",
    comoLer: "Na tabela, cada projeto mostra se o vínculo é principal ou secundário. Projeto com vínculo secundário não soma neste objetivo. O texto 'validado' ou 'a validar' diz se o vínculo principal já foi validado.",
    deOndeVem: "Budget liberado cadastrado por projeto e realizado por centro de custo, importado pela integração de orçamento. Só aparece para quem tem acesso ao financeiro.",
    termos: ["vinculo-principal", "vinculo-secundario", "orcamento-liberado"],
  },
  "estrategia.financeiro.budget-liberado": {
    titulo: "Budget liberado",
    oQueE: "Soma do orçamento liberado dos projetos cujo vínculo principal é este objetivo.",
    comoLer: "'Validado' soma os projetos com vínculo já validado; 'a validar' soma os demais. Se nenhum projeto tem budget informado, aparece 'Sem budget informado'. A linha cinza diz quantos projetos estão sem budget.",
    deOndeVem: "Budget cadastrado por projeto.",
    termos: ["orcamento-liberado", "vinculo-principal"],
  },
  "estrategia.financeiro.realizado": {
    titulo: "Realizado acumulado",
    oQueE: "Soma do gasto realizado, até o mês indicado, dos centros de custo confirmados desses projetos.",
    comoLer: "Se nenhum projeto tem realizado, aparece 'Sem realizado informado'. A linha cinza diz quantos projetos estão sem realizado.",
    deOndeVem: "Importação do realizado por centro de custo (planilha ou integração com o app de orçamento).",
  },
  "estrategia.financeiro.execucao": {
    titulo: "Execução do budget",
    oQueE: "Percentual do budget que já foi realizado: realizado dividido por budget liberado. Quando o realizado passa do budget acima de 5%, aparece o aviso em vermelho 'Acima do budget'.",
    comoLer: "O aviso 'Parcial' indica que há projetos sem budget ou sem realizado, então o percentual considera só parte dos dados. Sem budget ou sem realizado, aparece '—'.",
    termos: ["orcamento-liberado"],
  },
  "estrategia.financeiro.por-centro": {
    titulo: "Por centro de custo",
    oQueE: "O gasto realizado de cada centro de custo ligado aos projetos deste objetivo.",
    comoLer: "Só entram centros já confirmados pela Governança, em projetos cujo vínculo principal é este objetivo. Cada centro aparece uma vez.",
    deOndeVem: "Realizado por centro de custo importado pela integração de orçamento.",
    termos: ["vinculo-principal"],
  },
  "estrategia.desdobramento.iniciativas-concluidas": {
    titulo: "Iniciativas concluídas",
    oQueE: "Quantas iniciativas (planos de ação de Metas e da rotina) ligadas ao objetivo, aos seus KPIs, KRs ou itens da cesta já foram concluídas.",
    comoLer: "Concluídas divididas pelas não canceladas. As canceladas não entram na conta.",
    deOndeVem: "Iniciativas cadastradas em Metas e na rotina semanal.",
  },
  "estrategia.financeiro.centros-custo": {
    titulo: "Budget liberado e centros de custo",
    oQueE: "Onde se cadastra o budget liberado do projeto e se liga o projeto aos centros de custo que registram o seu gasto.",
    comoLer: "Um centro 'A confirmar' ainda não conta no realizado. Depois de confirmado, entra na soma. Um centro só pode estar confirmado em um projeto.",
    deOndeVem: "Quem edita propõe o centro; a Governança confirma. O budget é cadastrado por quem tem permissão de gestão.",
    termos: ["orcamento-liberado"],
  },

  // ===== Integração de processos =====
  "estrategia.integracao-processos.integracao": {
    titulo: "Integração com o app Gestão Processos",
    oQueE: "Liga o Impacto Estratégico ao app de processos da LM. Enquanto a integração não traz dados, o app usa a lista local de processos.",
    comoLer: "'Ligada' ou 'Desligada' é a chave da integração, que só a Governança altera. 'Testar conexão' confere o acesso; 'Sincronizar agora' traz os dados. O selo diz quantos processos foram espelhados.",
    deOndeVem: "Sincronização feita pelo app, com histórico das últimas execuções logo abaixo.",
    termos: ["maturidade-de-processo"],
  },
  "estrategia.integracao-processos.correspondencia-kpis": {
    titulo: "Correspondência de KPIs",
    oQueE: "Liga cada KPI que vem do app de processos a um indicador do app de estratégia.",
    comoLer: "Sugerido: proposta ainda não aprovada. Confirmado: vale na conta. Sem correspondência: o KPI não tem par. O número no título é confirmados sobre o total. Só os confirmados são usados.",
    deOndeVem: "Aparece depois da primeira sincronização. A Governança escolhe e confirma.",
  },
  "estrategia.integracao-processos.diretoria-cadeira": {
    titulo: "Diretoria → cadeira",
    oQueE: "Liga cada diretoria do app de processos a uma cadeira do app de estratégia. Diretoria é a área que reúne uma ou mais cadeiras.",
    comoLer: "Sugerido: ainda não aprovada. Confirmado: vale na conta. Só os confirmados são usados.",
    deOndeVem: "Aparece depois da primeira sincronização. A Governança escolhe e confirma.",
    termos: ["cadeira", "diretoria"],
  },
  "estrategia.integracao-processos.divergencias": {
    titulo: "Divergências entre a lista local e o app de processos",
    oQueE: "Diferenças encontradas entre a lista local de processos e os dados vindos do app de processos.",
    comoLer: "Os tipos são: 'Só na lista local', 'Só no app de processos', 'Nome diferente' e 'Maturidade diferente'. Cada linha mostra o código e os dois valores.",
    deOndeVem: "Aparece só para a Governança e quando já há processos espelhados.",
  },

  // ===== Integração de orçamento e importações =====
  "estrategia.orcado-realizado.visao-geral": {
    titulo: "Orçado x realizado",
    oQueE: "Compara o orçamento do ano com o realizado acumulado e com a previsão do ano, item a item do DRE, para a empresa inteira ou por centro de custo.",
    comoLer: "Desvio = (realizado − orçado) ÷ orçado. Em despesa, desvio positivo é gasto acima do orçado; em receita e resultado (receita líquida, EBITDA, lucros), desvio negativo é ficar abaixo. 'Estouro' = o acumulado já passou do limite; 'Risco no ano' = o acumulado está dentro, mas a previsão do ano passa; 'Sem orçado' = item sem orçamento que teve valor realizado (por exemplo, entrada de empréstimo não orçada). Margens em % não somam entre meses e não aparecem aqui.",
    deOndeVem: "API do orçamento do FP&A, guardada pela sincronização da aba Integração orçamento (valores convertidos de centavos para reais). A previsão do ano soma o realizado dos meses fechados com o forecast dos meses abertos. A data dos dados aparece acima da tabela.",
  },
  "estrategia.orcado-realizado.limiar": {
    titulo: "Limite do alerta de estouro",
    oQueE: "A partir de quantos % de desvio a tela marca 'Estouro' ou 'Risco no ano'. O padrão é 5%.",
    comoLer: "Com 5%, uma despesa 6% acima do orçado acende o alerta e uma 4% acima não. Use 0 para acender em qualquer desvio.",
    deOndeVem: "O valor fica salvo neste navegador, para quem mudou; 'Voltar a 5%' restaura o padrão.",
  },
  "estrategia.integracao-orcamento.integracao": {
    titulo: "Integração orçamento financeiro",
    oQueE: "Traz para o app o realizado financeiro por centro de custo, para comparar com o budget liberado dos projetos.",
    comoLer: "'Ligada' ou 'Desligada' é a chave da integração. 'Testar conexão' confere o acesso e 'Sincronizar' busca os dados. O arquivo 'pedido-app-orcamento.md' descreve o que o app de orçamento precisa entregar.",
    deOndeVem: "Disponível só para a Governança e o CEO.",
    termos: ["orcamento-liberado"],
  },
  "estrategia.integracao-orcamento.importar-realizado": {
    titulo: "Importar realizado por centro de custo",
    oQueE: "Alternativa à integração: envie uma planilha (CSV ou Excel) com o realizado por centro de custo.",
    comoLer: "Cada linha precisa de centro de custo, competência (AAAA-MM) e valor realizado; o orçado é opcional. O app confere o arquivo antes de importar (até 10.000 linhas, 10 MB) e recusa duplicados.",
    deOndeVem: "Importação feita pela Governança.",
  },
  "estrategia.integracao-orcamento.historico": {
    titulo: "Histórico de importações e sincronizações",
    oQueE: "Registro das últimas importações e sincronizações do orçamento.",
    comoLer: "Cada linha traz a data, o modo e se deu certo (com o número de registros) ou falhou (com o motivo).",
  },
  "estrategia.integracao-orcamento.correspondencias": {
    titulo: "Correspondências projeto ↔ centro de custo",
    oQueE: "Quais centros de custo registram o gasto de cada projeto.",
    comoLer: "Abra um projeto para ver os centros e a situação de cada um ('Confirmado' ou 'A confirmar'). Só os confirmados entram no realizado.",
  },
  "estrategia.importacoes.preparacao": {
    titulo: "Preparação de budgets e metas 2030",
    oQueE: "Ferramentas para carregar em lote o budget liberado e os centros de custo dos projetos e as metas 2030 dos KPIs.",
    comoLer: "Baixe o modelo, preencha e envie; o app mostra uma prévia com os erros antes de gravar. Campos vazios preservam os valores que já existem. Quando há budget, é preciso informar a fonte da aprovação. Para metas 2030, só as linhas selecionadas são atualizadas. 'KPIs sem meta 2030' lista o que ainda falta.",
    deOndeVem: "O modelo de budget é feito pela Governança; as metas 2030 são importadas da Árvore de KPIs por quem tem esse acesso.",
    termos: ["kpi-2030", "orcamento-liberado"],
  },

  // ===== Sugestões de vínculo =====
  "estrategia.sugestoes.visao-geral": {
    titulo: "Sugestões de vínculo",
    oQueE: "A IA lê ações de ata e decisões e sugere a que objetivo ou KPI cada uma deve ser ligada. Nenhum vínculo é gravado até alguém aprovar.",
    comoLer: "Cada sugestão traz a fonte, o item sugerido, a justificativa e o trecho do texto que a motivou. 'Trocar item' escolhe outro objetivo ou KPI; 'Aprovar' e 'Rejeitar' decidem.",
    deOndeVem: "Disponível para a Governança e o CEO. Gerar sugestões consome créditos de IA do projeto.",
    termos: ["impacto-estrategico", "objetivo-estrategico"],
  },
  "estrategia.sugestoes.fila": {
    titulo: "Fila de sugestões",
    oQueE: "Quantos itens ainda não receberam sugestão e quantas sugestões aguardam decisão.",
    comoLer: "'Próxima geração' diz quantos itens serão analisados no próximo clique, com o limite total e o tamanho de cada lote. 'Gerar de novo' inclui itens com sugestão rejeitada.",
  },
  "estrategia.sugestoes.confianca": {
    titulo: "Confiança da sugestão",
    oQueE: "Nível Alta, Média ou Baixa informado pela IA para a sugestão.",
    comoLer: "É um apoio à revisão: confira o trecho e a justificativa antes de aprovar, principalmente nas de confiança Baixa.",
  },

  // ===== Contexto e decisões =====
  "estrategia.contexto.decisoes": {
    titulo: "Contexto e decisões",
    oQueE: "Registro das decisões estratégicas, com o contexto de cada uma: pergunta, opções descartadas, racional, trade-off aceito, premissas, responsável, papéis (RAPID) e impacto no BSC. RAPID é o modelo de decisão da Bain: quem Recomenda, quem Concorda (Agree), quem Executa (Perform), quem Contribui (Input) e quem Decide.",
    comoLer: "O número é a quantidade de decisões depois dos filtros. Clique em uma linha para abrir a ficha completa. Códigos D-000 dentro dos textos são links para outras decisões; 'Cita' e 'Citada por' mostram as ligações entre elas.",
    deOndeVem: "Decisões registradas no app. A lista mostra apenas as que você tem permissão para ver.",
    termos: ["contexto-e-decisoes"],
  },
  "estrategia.contexto.origem": {
    titulo: "Origem da decisão",
    oQueE: "Filtra pelo tipo de registro: o registro do CEO (códigos D-000) ou as decisões dos comitês (códigos GOV-).",
    comoLer: "'Todas' mostra os dois.",
  },
  "estrategia.contexto.responsavel-a-confirmar": {
    titulo: "Responsável a confirmar",
    oQueE: "Filtra as decisões em que a observação da carga diz que o responsável ainda precisa ser confirmado.",
    comoLer: "Útil para a Governança saber o que falta fechar.",
  },
  "estrategia.contexto.tipo-de-forum": {
    titulo: "Tipo de fórum",
    oQueE: "Em que tipo de reunião a decisão foi tomada: Ritual executivo, Fora de ritual ou A confirmar.",
    comoLer: "'Fora de ritual' indica decisão tomada fora dos rituais executivos. 'A confirmar' indica que o tipo de fórum ainda não foi apurado.",
    termos: ["ritual-de-gestao"],
  },
  "estrategia.contexto.impacto-bsc": {
    titulo: "Impacto BSC",
    oQueE: "A perspectiva do BSC que a decisão afeta: Financeira, Clientes e mercado, Processos, Aprendizado e pessoas ou A confirmar.",
    termos: ["perspectiva-bsc", "bsc"],
  },
  "estrategia.contexto.tradeoff": {
    titulo: "Trade-off aceito",
    oQueE: "O que se aceitou perder ou adiar para tomar a decisão.",
    comoLer: "Na lista aparece só o início do texto. A ficha da decisão mostra o trade-off completo.",
  },
  "estrategia.contexto.status-premissa": {
    titulo: "Marcações de status nos textos",
    oQueE: "Trechos entre colchetes nos textos da decisão viram selos coloridos.",
    comoLer: "Premissa (amarelo), validado (verde), rejeitado (cinza) e inconsistência (vermelho). Mostram em que pé está cada afirmação da decisão.",
  },
  "estrategia.contexto.decisoes-projetos": {
    titulo: "Decisões de projetos (Status Report)",
    oQueE: "Decisões tomadas sobre projetos com desvio, registradas no Status Report. Só leitura.",
    comoLer: "Cada linha traz o código SR, o projeto, a decisão (manter com aceite, manter com ajustes, suspender, replanejar ou encerrar), o resultado quando existe, a justificativa e as projeções ou ajustes.",
    deOndeVem: "Registradas na tela de Status Report dos projetos.",
    termos: ["status-report", "portfolio"],
  },

  // ===== Revisões do planejamento =====
  "estrategia.revisoes.fontes": {
    titulo: "Como a IA monta o rascunho",
    oQueE: "O rascunho é gerado pela IA só com decisões (D, SR e GOV), lançamentos, situações de checkouts enviados e status reports.",
    comoLer: "Cada afirmação cita a fonte entre colchetes. Se o código citado não existir, a frase vira '[sem fonte]' e a revisão não pode ser aprovada até a Governança editar ou remover o trecho. Respostas dos sócios e contatos ficam de fora.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.revisoes.limite-mensal": {
    titulo: "Limite de gerações no mês",
    oQueE: "Quantos rascunhos já foram gerados no mês para este documento, do máximo permitido (3).",
    comoLer: "Ao chegar no limite, o botão 'Gerar rascunho com IA' fica desativado até o mês seguinte. Gere depois do fechamento do mês.",
  },
  "estrategia.revisoes.status": {
    titulo: "Situação da revisão",
    oQueE: "Cada revisão tem um número e uma situação: Rascunho, Vigente ou Substituída.",
    comoLer: "Rascunho é o texto gerado, ainda em edição, visível só para a Governança. Vigente é a revisão aprovada em uso. Substituída é uma revisão que perdeu a vez para outra mais nova. Para ver a diferença, abra um rascunho: 'Comparar com a vigente' mostra o que mudou.",
    termos: ["revisao-de-conteudo"],
  },

  // ===== Revisões e histórico de conteúdo =====
  "estrategia.revisao.seletor": {
    titulo: "Revisão",
    oQueE: "Escolhe qual versão do conteúdo da página você quer ver: a vigente ou outra revisão numerada.",
    comoLer: "'Vigente' é a versão em uso. 'Proposta em análise' ainda não foi aplicada e não muda nada no conteúdo vigente. 'Anterior' foi substituída. Ao abrir uma revisão antiga, a página avisa quando ela foi substituída.",
    deOndeVem: "Revisões numeradas do Diagnóstico e da Estratégia, decididas e publicadas pela Governança.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.historico.revisoes": {
    titulo: "Revisões",
    oQueE: "Histórico das revisões do Diagnóstico ou da Formulação da Estratégia, com a comparação do que mudou item a item.",
    comoLer: "Cada item mostra o valor 'Anterior' e o 'Proposto', a justificativa e as referências. Linhas removidas aparecem em vermelho. Na Governança, é possível aprovar, aprovar com ajuste ou rejeitar cada item; a revisão só pode ser publicada quando nenhum item está pendente. Itens rejeitados mantêm o valor anterior. 'Exportar revisão CSV' baixa a revisão.",
    deOndeVem: "Revisões numeradas do Diagnóstico e da Estratégia. Só a Governança decide e publica.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.historico.status-item": {
    titulo: "Pendentes e itens da revisão",
    oQueE: "Quantos itens da revisão ainda aguardam decisão e quantos itens ela tem ao todo.",
    comoLer: "Status do item: Pendente, Aprovado, Aprovado com ajuste ou Rejeitado. A origem pode ser 'Documento v2' ou 'Alinhamento derivado'.",
    termos: ["revisao-de-conteudo"],
  },
  "estrategia.historico.arquivos-enviados": {
    titulo: "Arquivos enviados",
    oQueE: "Arquivos enviados ao app para atualizar este módulo, com o título, a situação do envio, quem enviou e quando.",
    comoLer: "O resumo da IA, quando existe, diz o que ela encontrou no arquivo. 'Baixar' abre o arquivo original.",
    deOndeVem: "Envios feitos pelos botões de atualização com IA do módulo.",
  },
  "estrategia.historico.edicoes-conteudo": {
    titulo: "Edições de conteúdo",
    oQueE: "Lista dos textos editados diretamente nas telas deste módulo, com quem editou por último e quando.",
    comoLer: "Mostra só a última edição de cada texto, não o histórico completo.",
    deOndeVem: "Registro dos textos editáveis do app.",
  },
};

/** "Sobre esta página": chave = caminho da rota, ou "caminho?aba=<id>" para uma aba. */
export const PAGINAS_ESTRATEGIA: Record<string, PaginaAjuda> = {
  "/diagnostico": {
    resumo: "Reúne as ferramentas do diagnóstico estratégico da LM (PESTEL, 5 Forças de Porter, SWOT, RBV/VRIN, Oceano Azul e Ansoff), o propósito da empresa e um canal para novos insights.",
    comoUsar: [
      "Leia o Propósito, o BHAG e os Valores e as Principais Saídas, no topo.",
      "Use as abas numeradas para abrir cada ferramenta.",
      "Na aba 'Insights', veja o que as pessoas enviaram e filtre por ferramenta.",
      "Clique em 'Novo Insight' para enviar uma observação. 'Analisar com IA' é opcional e mostra uma prévia antes de você registrar.",
      "O seletor 'Revisão', no topo, mostra a versão vigente ou uma proposta em análise.",
    ],
    quemVe: "Quem tem acesso à página lê. Edições do conteúdo viram sugestão: só a Governança decide e publica a revisão.",
    termos: ["diagnostico-estrategico", "revisao-de-conteudo"],
  },
  "/estrategia": {
    resumo: "Formulação e planejamento da estratégia da LM: tese, pilares e ambição no topo, e quatro frentes em abas (Formulação, Planejamento com BSC, OKRs Semestrais e Cadastro BSC).",
    comoUsar: [
      "Comece pela tese e pelos pilares, no topo da página.",
      "A aba 'Formulação Estratégica' reúne ICP, Play to Win, Ansoff, Oceano Azul, VRIN, SWOT e as hipóteses TOWS.",
      "A aba 'Planejamento (BSC)' mostra a árvore de KPIs por perspectiva e as waves de priorização.",
      "A aba 'OKRs Semestrais' liga cada resultado-chave a projetos e iniciativas.",
      "A aba 'Cadastro BSC' é onde se cadastram objetivos e indicadores do BSC.",
      "O seletor 'Revisão' mostra a versão vigente ou uma proposta em análise dos textos.",
    ],
    quemVe: "Quem tem acesso à página lê. Edições do conteúdo viram sugestão: só a Governança decide e publica a revisão.",
    termos: ["bsc", "okr", "wave", "revisao-de-conteudo"],
  },
  "/estrategia?aba=planejamento": {
    resumo: "Mostra o BSC vigente: objetivos e KPIs por perspectiva, o histórico de revisões e as waves de priorização.",
    comoUsar: [
      "Leia as métricas-mãe no topo e depois cada perspectiva, de baixo para cima.",
      "Clique em um KPI para ver fórmula, situação, meta 2026 e diretor.",
      "Em 'Histórico de revisões', use 'Ver Rev.01' para ver o BSC original.",
    ],
    termos: ["bsc", "arvore-de-kpis", "perspectiva-bsc", "wave"],
  },
  "/estrategia?aba=okrs": {
    resumo: "Mostra os OKRs de cada semestre e permite ligar cada resultado-chave (KR) a projetos do portfólio e iniciativas.",
    comoUsar: [
      "Escolha o semestre nas abas.",
      "Em cada KR, clique em '+ Projeto' para escolher um projeto do portfólio ou digite o nome de uma iniciativa e clique em 'Vincular'.",
      "O 'x' no selo remove o vínculo.",
      "Os vínculos ficam guardados neste navegador.",
    ],
    termos: ["okr", "kr", "portfolio"],
  },
  "/estrategia?aba=cadastro-bsc": {
    resumo: "Cadastro dos indicadores e dos objetivos do BSC, dentro da própria tela da Estratégia.",
    comoUsar: [
      "Use as abas internas para alternar entre indicadores e objetivos.",
      "O que for cadastrado aqui aparece na árvore de KPIs, na aba 'Planejamento (BSC)'.",
    ],
    quemVe: "Quem edita depende da permissão de cada pessoa.",
    termos: ["bsc", "objetivo-estrategico"],
  },
  "/estrategia?aba=painel-resultados": {
    resumo: "Prévia do painel de resultados do semestre: a NSM, os OKRs com seus KRs e a cesta de metas de cada cadeira, em desenho e em tabela mês a mês.",
    comoUsar: [
      "Veja o resumo por grupo no topo e a árvore logo abaixo.",
      "Clique em um KR ou no bloco de uma cadeira para ir à linha dele na tabela.",
      "Na tabela, passe o mouse nas células para ver origem, meta e atingimento.",
    ],
    quemVe: "Prévia: só a Governança vê esta aba, por enquanto.",
    termos: ["nsm", "okr", "cesta-de-metas", "farol"],
  },
  "/backlog-estrategico": {
    resumo: "Lista as iniciativas que nasceram do Diagnóstico e da Estratégia, classificadas por tipo de movimento, wave, prioridade e origem, e ligadas a projetos e melhorias que já existem.",
    comoUsar: [
      "Use os filtros para buscar por texto, tipo, origem ou ferramenta de origem.",
      "Escolha 'Visão Cards' ou 'Visão Tabela'.",
      "Em 'Vincular' ou 'Editar', ligue a iniciativa a projetos do Portfólio, melhorias estratégicas ou melhoria contínua. Essas edições valem só enquanto a página está aberta.",
      "'Submeter para análise IA' envia um documento; a IA gera propostas que PMO ou administrador aprovam ou rejeitam.",
      "'Exportar CSV' baixa a lista filtrada.",
    ],
    termos: ["backlog-estrategico", "wave", "portfolio"],
  },
  "/impacto-estrategico": {
    resumo: "Consolida, por objetivo do BSC, o avanço das iniciativas, o financeiro, a maturidade dos processos e a exposição a riscos. Esta é a aba 'Objetivos'.",
    comoUsar: [
      "Em 'Consolidado', veja os totais e a lista de objetivos por perspectiva.",
      "Clique em um objetivo, ou na aba com o código dele, para ver o detalhe.",
      "No detalhe, role até 'Desdobramento do objetivo' para ver tudo o que está ligado a ele.",
      "As outras abas desta página são 'Por vínculo', 'Cadastro de iniciativas', 'Integração processos' e, para a Governança e o CEO, 'Integração orçamento' e 'Sugestões de vínculo'.",
    ],
    termos: ["impacto-estrategico", "objetivo-estrategico", "portfolio"],
  },
  "/impacto-estrategico?aba=vinculos": {
    resumo: "Mostra como projetos e iniciativas se ligam aos objetivos e KPIs do BSC, com o impacto principal ou secundário e a situação de cada vínculo.",
    comoUsar: [
      "Procure um projeto ou iniciativa e veja a quais objetivos ou KPIs ele está ligado.",
      "Vínculos propostos precisam ser validados por quem tem permissão.",
    ],
    termos: ["vinculo-principal", "vinculo-secundario", "portfolio"],
  },
  "/impacto-estrategico?aba=cadastro": {
    resumo: "Cadastro das iniciativas que alimentam o Impacto Estratégico, dentro da própria tela.",
    comoUsar: [
      "Cadastre ou edite iniciativas e depois vincule-as a objetivos e KPIs.",
    ],
    quemVe: "Quem edita depende da permissão de cada pessoa.",
  },
  "/impacto-estrategico?aba=processos": {
    resumo: "Liga o app de estratégia ao app de processos da LM: integração, correspondência de KPIs e de diretorias com cadeiras, e divergências entre os dois.",
    comoUsar: [
      "Veja se a integração está 'Ligada' e quantos processos foram espelhados.",
      "Confira as correspondências de KPIs e de diretorias; só as confirmadas valem.",
      "Divergências aparecem só para a Governança.",
    ],
    quemVe: "Todos que acessam leem. Só a Governança liga a integração, sincroniza e confirma correspondências.",
    termos: ["maturidade-de-processo", "cadeira", "diretoria"],
  },
  "/impacto-estrategico?aba=orcado-realizado": {
    resumo: "Compara o orçamento do FP&A com o realizado acumulado e a previsão do ano, e acende o alerta de estouro acima do limite escolhido.",
    comoUsar: [
      "Escolha a visão (competência ou caixa), o mês até onde acumular e o centro de custo (o padrão é a empresa inteira).",
      "Ajuste o limite do alerta (padrão 5%).",
      "Veja a coluna Situação: Estouro e Risco no ano pedem atenção.",
    ],
    quemVe: "Aba exclusiva da Governança e do CEO.",
  },
  "/impacto-estrategico?aba=orcamento": {
    resumo: "Traz o realizado financeiro por centro de custo e prepara o budget liberado e as metas 2030, para o Impacto Estratégico mostrar o financeiro dos projetos.",
    comoUsar: [
      "Ligue a integração e sincronize, ou importe uma planilha de realizado por centro de custo.",
      "Use a preparação de budgets e metas 2030 para carregar dados em lote.",
      "Confira as correspondências entre projetos e centros de custo.",
    ],
    quemVe: "Aba exclusiva da Governança e do CEO.",
    termos: ["orcamento-liberado", "kpi-2030"],
  },
  "/impacto-estrategico?aba=sugestoes": {
    resumo: "Fila de sugestões da IA para ligar ações de ata e decisões a objetivos e KPIs do BSC. Nada é gravado até a aprovação.",
    comoUsar: [
      "Use 'Gerar sugestões com IA' para analisar os itens que ainda não têm sugestão.",
      "Filtre por confiança, origem, comitê, perspectiva ou situação.",
      "Aprove ou rejeite uma sugestão, ou selecione várias e aprove em lote. 'Trocar item' muda o destino sugerido.",
    ],
    quemVe: "Aba exclusiva da Governança e do CEO.",
    termos: ["impacto-estrategico"],
  },
  "/contexto-decisoes": {
    resumo: "Registro das decisões estratégicas com o contexto de cada uma: opções descartadas, racional, trade-off aceito, premissas, responsável e impacto no BSC.",
    comoUsar: [
      "Busque por texto e filtre por origem, tipo de fórum, fóruns citados, impacto BSC e período.",
      "Clique em uma linha para abrir a ficha completa; use as setas para ir à decisão anterior ou à próxima.",
      "Códigos D-000 nos textos são links para outras decisões.",
      "No fim da página, 'Decisões de projetos (Status Report)' lista as decisões tomadas sobre projetos com desvio.",
    ],
    quemVe: "A lista mostra só as decisões que você tem permissão para ver. As de acesso reservado têm o selo 'Reservada'.",
    termos: ["contexto-e-decisoes", "status-report"],
  },
  "/planejamento/revisoes": {
    resumo: "Relatório mensal de planejamento estratégico e diagnóstico por ferramenta: a IA gera um rascunho com as fontes citadas, a Governança edita e aprova.",
    comoUsar: [
      "Escolha o documento (relatório mensal ou diagnóstico de uma ferramenta) e, no relatório, a competência.",
      "A Governança usa 'Gerar rascunho com IA' (limite de 3 por mês) e edita o texto.",
      "Trechos '[sem fonte]' bloqueiam a aprovação; corrija ou remova.",
      "'Aprovar e tornar vigente' publica a revisão. 'Comparar com a vigente' mostra o que mudou.",
    ],
    quemVe: "Todos leem as revisões aprovadas. Rascunhos, geração e aprovação são da Governança.",
    termos: ["revisao-de-conteudo"],
  },
  "/historico/projetos": {
    resumo: "Página reservada para o histórico dos documentos ligados a projetos. Ainda está em construção.",
    comoUsar: [
      "Por enquanto a página só descreve o que está previsto.",
      "O botão 'Submeter arquivo' está em modo de teste e ainda não registra o envio.",
    ],
  },
  "/historico/estrategia": {
    resumo: "Histórico da Estratégia: revisões, arquivos enviados para atualizar o BSC e a Árvore de KPIs e edições feitas no Diagnóstico e na Estratégia.",
    comoUsar: [
      "Em 'Revisões', escolha o documento, a revisão e filtre por status, origem ou seção.",
      "Em 'Arquivos enviados', baixe o arquivo original de cada envio.",
      "Em 'Edições de conteúdo', veja quem editou cada texto por último.",
    ],
    termos: ["revisao-de-conteudo", "bsc"],
  },
  "/historico/diagnostico": {
    resumo: "Histórico do Diagnóstico: revisões, propostas e decisões da Governança, além dos arquivos enviados e das edições de texto.",
    comoUsar: [
      "Em 'Revisões', veja cada item com o valor anterior e o proposto.",
      "Em 'Arquivos enviados' e 'Edições de conteúdo', consulte quem mexeu e quando.",
    ],
    termos: ["revisao-de-conteudo", "diagnostico-estrategico"],
  },
  "/historico/okrs": {
    resumo: "Lista os arquivos enviados para atualizar os OKRs do semestre, com a situação de cada envio.",
    comoUsar: [
      "Veja o título, quem enviou e quando.",
      "Use 'Baixar' para abrir o arquivo original.",
    ],
    termos: ["okr"],
  },
  "/historico/cesta-metas": {
    resumo: "Lista os arquivos enviados para atualizar a Cesta de Metas por diretoria, com a situação de cada envio.",
    comoUsar: [
      "Veja o título, quem enviou e quando.",
      "Use 'Baixar' para abrir o arquivo original.",
    ],
    termos: ["cesta-de-metas", "diretoria"],
  },
};

/** Termos próprios das telas deste grupo, para o Glossário (o método da LM já está em glossario.ts). */
export const TERMOS_ESTRATEGIA: TermoGlossario[] = [
  {
    id: "bsc",
    termo: "BSC (Balanced Scorecard)",
    definicao: "Conjunto de objetivos estratégicos da LM organizados em quatro perspectivas (Financeira, Cliente & Mercado, Processos e Aprendizagem & Crescimento), cada um com seus KPIs. A revisão vigente aparece na aba 'Planejamento (BSC)' da Estratégia.",
    sinonimos: ["Balanced Scorecard"],
    ondeAparece: ["Estratégia · Planejamento (BSC)", "Impacto Estratégico"],
  },
  {
    id: "objetivo-estrategico",
    termo: "Objetivo estratégico",
    definicao: "Resultado que a LM quer alcançar, com um código (por exemplo F.01, C.02, P.03 ou AC.01) e ligado a uma perspectiva do BSC. Tem KPIs e recebe iniciativas, projetos e processos vinculados.",
    ondeAparece: ["Estratégia · Planejamento (BSC)", "Impacto Estratégico"],
  },
  {
    id: "perspectiva-bsc",
    termo: "Perspectiva do BSC",
    definicao: "Cada um dos quatro grupos de objetivos do BSC: Financeira (F.), Cliente & Mercado (C.), Processos (P.) e Aprendizagem & Crescimento (AC.). Têm relação de causa e efeito: o que está na base sustenta o que está acima.",
    ondeAparece: ["Estratégia · Planejamento (BSC)", "Impacto Estratégico"],
  },
  {
    id: "arvore-de-kpis",
    termo: "Árvore de KPIs",
    definicao: "Os KPIs do BSC organizados por objetivo, em dois níveis: estratégico e tático. Cada KPI tem fórmula, situação atual, meta e diretor. A versão atual parte da Rev.02 da árvore.",
    ondeAparece: ["Estratégia · Planejamento (BSC)"],
  },
  {
    id: "kpi-2030",
    termo: "Meta 2030",
    definicao: "Meta de longo prazo de um KPI do BSC, cadastrada à parte da meta vigente. KPIs que ainda não têm meta 2030 aparecem em listas próprias no Impacto Estratégico.",
    sinonimos: ["KPI 2030"],
    ondeAparece: ["Impacto Estratégico", "Integração orçamento"],
  },
  {
    id: "diagnostico-estrategico",
    termo: "Diagnóstico estratégico",
    definicao: "Análise do ambiente e da empresa feita com PESTEL, 5 Forças de Porter, RBV/VRIN, Oceano Azul, SWOT e Ansoff. Suas conclusões são a base da Formulação Estratégica.",
    ondeAparece: ["Diagnóstico"],
  },
  {
    id: "revisao-de-conteudo",
    termo: "Revisão de conteúdo",
    definicao: "Versão numerada (Rev.01, Rev.02...) do conteúdo do Diagnóstico ou da Formulação da Estratégia. Fica como rascunho (proposta em análise) até a Governança decidir cada item e publicar; a publicada é a vigente e a antiga fica como substituída. Itens rejeitados mantêm o valor anterior.",
    ondeAparece: ["Diagnóstico", "Estratégia", "Histórico de Estratégia", "Histórico de Diagnóstico"],
  },
  {
    id: "backlog-estrategico",
    termo: "Backlog Estratégico",
    definicao: "Lista das iniciativas derivadas do Diagnóstico e da Estratégia, classificadas por tipo de movimento, wave, prioridade e origem, e ligadas a projetos e melhorias já existentes.",
    ondeAparece: ["Backlog Estratégico"],
  },
  {
    id: "impacto-estrategico",
    termo: "Impacto Estratégico",
    definicao: "Visão que consolida, por objetivo do BSC, o avanço das iniciativas, o financeiro, a maturidade dos processos e a exposição a riscos, a partir das bases do app.",
    ondeAparece: ["Impacto Estratégico"],
  },
  {
    id: "contexto-e-decisoes",
    termo: "Contexto e decisões",
    definicao: "Registro das decisões estratégicas com seu contexto: pergunta, opções descartadas, racional, trade-off aceito, premissas, responsável e impacto no BSC.",
    ondeAparece: ["Contexto e decisões"],
  },
  {
    id: "estrategia-pestel",
    termo: "PESTEL",
    definicao: "Análise do macroambiente com seis tipos de fator externo: Político, Econômico, Social, Tecnológico, Ecológico e Legal.",
    ondeAparece: ["Diagnóstico"],
  },
  {
    id: "estrategia-cinco-forcas",
    termo: "5 Forças de Porter",
    definicao: "Análise da competição do setor: rivalidade entre concorrentes, novos entrantes, produtos substitutos, poder dos clientes e poder dos fornecedores.",
    sinonimos: ["Porter"],
    ondeAparece: ["Diagnóstico"],
  },
  {
    id: "estrategia-swot",
    termo: "SWOT",
    definicao: "Matriz de Forças e Fraquezas (internas) e Oportunidades e Ameaças (externas). Na Estratégia, o cruzamento entre os quadrantes gera as hipóteses TOWS.",
    ondeAparece: ["Diagnóstico", "Estratégia · Formulação"],
  },
  {
    id: "estrategia-tows",
    termo: "TOWS (cruzamentos da SWOT)",
    definicao: "Combinação dos quadrantes da SWOT em quatro cenários (FO, FA, WO e WT). Cada cruzamento gera uma hipótese estratégica. As validadas alimentam OKRs, business cases e o Backlog Estratégico.",
    ondeAparece: ["Estratégia · Formulação"],
  },
  {
    id: "estrategia-vrin",
    termo: "RBV / VRIN",
    definicao: "Visão Baseada em Recursos: avalia se um recurso dá vantagem competitiva sustentável pelos critérios VRIN: Valioso, Raro, Inimitável e Não-substituível.",
    sinonimos: ["RBV", "VRIN"],
    ondeAparece: ["Diagnóstico", "Estratégia · Formulação"],
  },
  {
    id: "estrategia-errc",
    termo: "Oceano Azul (matriz ERRC)",
    definicao: "Matriz de quatro ações para se diferenciar da concorrência: Eliminar, Reduzir, Elevar e Criar.",
    sinonimos: ["ERRC", "Oceano Azul"],
    ondeAparece: ["Diagnóstico", "Estratégia · Formulação"],
  },
  {
    id: "estrategia-ansoff",
    termo: "Matriz Ansoff",
    definicao: "Matriz que cruza produtos (existentes ou novos) com mercados (existentes ou novos), gerando quatro avenidas de crescimento: penetração de mercado, desenvolvimento de mercado, desenvolvimento de produto e diversificação.",
    sinonimos: ["Ansoff"],
    ondeAparece: ["Diagnóstico", "Estratégia · Formulação"],
  },
  {
    id: "estrategia-icp",
    termo: "ICP (Perfil de Cliente Ideal)",
    definicao: "Descreve o cliente que mais se beneficia da oferta da LM e gera mais valor ao longo do tempo. Serve para focar aquisição, produto e atendimento.",
    sinonimos: ["Perfil de Cliente Ideal"],
    ondeAparece: ["Estratégia · Formulação"],
  },
  {
    id: "estrategia-play-to-win",
    termo: "Play to Win",
    definicao: "Conjunto de escolhas integradas de estratégia: aspiração vencedora, onde jogar, como vencer, capacidades necessárias e sistemas de gestão. Na tela, aparece como 'Onde Jogar', 'Onde NÃO Jogar', 'Como Vencer' e 'O que NÃO Faremos'.",
    ondeAparece: ["Estratégia · Formulação"],
  },
];
