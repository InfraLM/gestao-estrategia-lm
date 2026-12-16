import type { PaginaAjuda, TermoGlossario, TextoAjuda } from "../tipos";

/** Ajuda das telas do grupo "outros". Chave do item: "outros.<tela>.<item>" (minúsculas, hífen). */
export const AJUDA_OUTROS: Record<string, TextoAjuda> = {
  // ───────────────────────── Desejos dos Sócios · formulário ─────────────────────────
  "outros.socios-formulario.situacao": {
    titulo: "Situação do formulário",
    oQueE: "Mostra em que ponto está a sua resposta: Pendente (nada salvo), Rascunho (salvo, mas não enviado) ou Enviado, com o número da versão.",
    comoLer: "Depois de enviado, você ainda pode editar e enviar de novo até o prazo: cada envio vira uma nova versão. Se aparecer “há alterações salvas depois do último envio”, envie outra vez para registrar. Com o prazo encerrado, o formulário fica só para leitura até alguém reabri-lo.",
    deOndeVem: "Vem da sua própria resposta. O prazo exibido (“Devolução até”) é um texto fixo da tela; a reabertura é feita por quem tem acesso à visão consolidada.",
    termos: ["desejos-dos-socios"],
  },
  "outros.socios-formulario.etapas": {
    titulo: "Etapas e salvamento",
    oQueE: "O formulário tem 6 etapas: Contexto, Estratégia, Caixa e sociedade, Prioridade 2027, Seu trade-off e Diretrizes e projetos. Clique em qualquer etapa para ir direto a ela.",
    comoLer: "O rascunho é salvo sozinho cerca de 1,5 segundo depois da última alteração e também ao trocar de etapa; o botão “Salvar” força o salvamento. Para enviar, escolha uma opção em todas as perguntas (a pergunta 6 é dispensada para quem escolheu só o Motor 1), confirme a ordem da pergunta 7 e inclua pelo menos 1 diretriz.",
    deOndeVem: "As suas respostas ficam gravadas na sua conta de sócio (ou no link pessoal que você recebeu).",
    termos: ["desejos-dos-socios", "outros-motor-1-motor-2"],
  },
  "outros.socios-formulario.ranking-investimento": {
    titulo: "Onde investir R$ 1 mi",
    oQueE: "Você ordena 6 destinos possíveis para R$ 1 milhão, do mais prioritário (1º) ao menos prioritário (6º), usando as setas.",
    comoLer: "A ordem só passa a valer depois que você marca “Esta ordem reflete minha prioridade”; é essa confirmação que libera o envio. Com a ordem confirmada, ela alimenta as réguas da etapa 5 (por exemplo, “Novos produtos ou canais” empurra para Abrir Motor 2 e “Distribuição aos sócios” para Retorno aos sócios) e os objetivos do BSC sugeridos.",
    deOndeVem: "Vem da ordem que você escolhe nesta tela. Cada posição vale de 100 pontos (1º) a 0 (6º) nos cálculos das réguas.",
    termos: ["outros-trade-off"],
  },
  "outros.socios-formulario.linhas-vermelhas": {
    titulo: "Linhas vermelhas e preocupações",
    oQueE: "Linha vermelha é um limite que, se cruzado, faria você votar contra o plano. Aqui você marca os limites que valem para você e informa o valor quando a linha pede um número.",
    comoLer: "Marque só as que realmente seriam inegociáveis. Depois escolha o que faria se uma delas fosse cruzada (votar contra e pedir revisão, aceitar se for temporário e com prazo, ou reavaliar seu papel) e descreva a mais inegociável com o limite exato.",
    deOndeVem: "Vem do que você marca e escreve. As linhas também entram nas “tensões” da etapa 5: o app avisa quando uma linha marcada contradiz outra resposta sua.",
    termos: ["outros-linha-vermelha"],
  },
  "outros.socios-formulario.pontos-de-partida": {
    titulo: "Pontos de partida",
    oQueE: "Sugestões de diretrizes escritas pelo app a partir das suas respostas das etapas anteriores.",
    comoLer: "Clique em “Usar” para trazer a sugestão para a lista de diretrizes, onde você pode ajustar o texto. O botão fica desativado para sugestões que já foram usadas.",
    deOndeVem: "Geradas na hora a partir das respostas de Motor, ritmo, portfólio, caixa mínimo e outras. Mudam quando você muda as respostas.",
    termos: ["outros-trade-off"],
  },
  "outros.socios-formulario.diretrizes": {
    titulo: "Diretrizes",
    oQueE: "Frases curtas com o que você quer que guie 2027. Cada diretriz pode ser ligada a um ou mais objetivos estratégicos do BSC e ter um “por quê”.",
    comoLer: "É obrigatório ter pelo menos 1 diretriz com texto para enviar. Diretrizes sem texto são ignoradas na validação.",
    deOndeVem: "Escritas por você (ou trazidas dos pontos de partida). No consolidado, a Governança vê quantas diretrizes cada objetivo recebeu.",
    termos: ["objetivo-estrategico", "bsc"],
  },
  "outros.socios-formulario.projetos": {
    titulo: "Projetos estratégicos",
    oQueE: "Lista opcional de até 5 projetos que você considera estratégicos, na ordem de prioridade, com os objetivos e os KPIs que cada um deve mover.",
    comoLer: "A posição conta pontos no consolidado: o 1º vale 5 pontos, o 2º vale 4 e assim até o 5º, que vale 1. Os KPIs oferecidos são os dos objetivos que você marcou.",
    deOndeVem: "Escritos por você. No consolidado, projetos com o mesmo nome (sem diferenciar maiúsculas) são somados no ranking de projetos.",
    termos: ["objetivo-estrategico", "bsc"],
  },
  "outros.socios-formulario.posicionamento": {
    titulo: "Seu posicionamento",
    oQueE: "Um título e três réguas de 0 a 100 que resumem a direção das suas respostas: Foco no core ↔ Abrir Motor 2, Preservar caixa ↔ Acelerar e Reinvestir ↔ Retorno aos sócios.",
    comoLer: "Quanto mais perto de 0, mais para o lado esquerdo; perto de 100, mais para o direito. O título combina a escolha de Motor (1 ou 2) com a régua de caixa: Acelerar o core, Arrumar a casa, Aproveitar a janela em duas frentes ou Abrir avenidas com prudência. Se a régua de retorno for 60 ou mais, aparece “ênfase em retorno aos sócios”; se for 30 ou menos, “ênfase em reinvestir”.",
    deOndeVem: "Calculado na hora, sem ser gravado, como a média de pontos das suas respostas de Motor, portfólio, mídia, ritmo, dívida, caixa mínimo e do ranking de investimento confirmado. Sem respostas suficientes, a régua fica sem marcador.",
    termos: ["outros-trade-off", "outros-motor-1-motor-2"],
  },
  "outros.socios-formulario.escolhas": {
    titulo: "Você escolhe / você abre mão de",
    oQueE: "Para cada tema respondido, mostra o que a sua opção garante (coluna verde) e o que você deixa de lado ao escolhê-la (coluna cinza).",
    comoLer: "É uma leitura das suas próprias respostas para você conferir se as consequências são as que quer. Se discordar de uma linha, volte à pergunta e mude a resposta.",
    deOndeVem: "Texto padrão do app ligado a cada alternativa que você marcou; não é gravado à parte.",
    termos: ["outros-trade-off"],
  },
  "outros.socios-formulario.tensoes": {
    titulo: "Tensões",
    oQueE: "Alertas que o app mostra quando duas respostas suas puxam em direções opostas, por exemplo querer crescer no máximo mas não aceitar nenhuma dívida.",
    comoLer: "Uma tensão não impede o envio nem é um erro. É um convite para revisar a resposta ou o limite que gerou o conflito. Sem alertas, aparece “Nenhuma tensão identificada”.",
    deOndeVem: "Regras fixas do app que cruzam respostas, linhas vermelhas e valores informados. Recalculadas a cada alteração.",
    termos: ["outros-trade-off", "outros-linha-vermelha"],
  },
  "outros.socios-formulario.objetivos-sugeridos": {
    titulo: "Objetivos do BSC sugeridos",
    oQueE: "Até 4 objetivos estratégicos do BSC que mais combinam com as suas respostas, com o código e o nome de cada um.",
    comoLer: "Servem de pista para ligar as suas diretrizes e projetos aos objetivos da empresa na etapa 6. A ordem vai do que somou mais pontos ao que somou menos.",
    deOndeVem: "Pontuação calculada a partir das respostas de Motor, ritmo, portfólio, mídia e das 3 primeiras posições do ranking de investimento confirmado.",
    termos: ["objetivo-estrategico", "bsc"],
  },

  // ───────────────────────── Desejos dos Sócios · consolidado ─────────────────────────
  "outros.socios-consolidado.situacao-socio": {
    titulo: "Situação de cada sócio",
    oQueE: "Pendente (nenhuma resposta), Rascunho (respondeu mas não enviou) ou Enviado. Abaixo aparecem o último envio, quantos envios houve e se o formulário foi reaberto.",
    comoLer: "“Ainda não acessou” significa que o sócio ainda não vinculou uma conta ao convite. Para reabrir um formulário depois do prazo, informe a data limite e clique em Reabrir. “Ver trade-off” mostra as réguas e os alertas daquele sócio.",
    deOndeVem: "Vem das respostas e dos envios gravados por cada sócio (formulário logado ou link pessoal).",
    termos: ["desejos-dos-socios", "outros-trade-off"],
  },
  "outros.socios-consolidado.divergencias": {
    titulo: "Divergências",
    oQueE: "Quantas perguntas do mapa de divergências tiveram respostas diferentes entre os sócios.",
    comoLer: "Quanto maior o número, mais perguntas ainda precisam de conversa até haver alinhamento. Perguntas que só um sócio respondeu não contam como divergência.",
    deOndeVem: "Contagem automática sobre as respostas já gravadas, incluindo rascunhos. Não mostra o que é divergente nos textos abertos.",
  },
  "outros.socios-consolidado.mapa-divergencias": {
    titulo: "Mapa de divergências",
    oQueE: "Tabela com cada pergunta fechada do formulário (e alguns campos numéricos) e a resposta de cada sócio lado a lado.",
    comoLer: "Linhas com fundo amarelo são aquelas em que há pelo menos duas respostas diferentes. O traço (—) indica sem resposta. A última linha mostra o ranking de investimento de cada sócio, só quando ele confirmou a ordem.",
    deOndeVem: "Respostas atuais de cada sócio. O botão “Exportar CSV” leva esta tabela e as demais para uma planilha.",
    termos: ["desejos-dos-socios"],
  },
  "outros.socios-consolidado.linhas-vermelhas": {
    titulo: "Linhas vermelhas por sócio",
    oQueE: "Mostra, para cada limite possível, quais sócios o marcaram como inegociável e com qual valor, além do que cada um faria se a linha fosse cruzada.",
    comoLer: "Selo vermelho = o sócio marcou aquela linha (com o valor informado, quando houver). Traço = não marcou. Linhas marcadas por vários sócios mostram onde o plano tem menos margem de negociação.",
    deOndeVem: "Etapa 4 (item 15) do formulário de cada sócio.",
    termos: ["outros-linha-vermelha"],
  },
  "outros.socios-consolidado.diretrizes-por-objetivo": {
    titulo: "Diretrizes e projetos por objetivo",
    oQueE: "Para cada objetivo estratégico do BSC, quantas diretrizes e quantos projetos os sócios ligaram a ele.",
    comoLer: "Números altos indicam objetivos que os sócios consideram centrais; objetivos que não aparecem não receberam nenhuma indicação. A conta soma todos os sócios.",
    deOndeVem: "Etapa 6 do formulário: o campo de objetivos de cada diretriz e de cada projeto.",
    termos: ["objetivo-estrategico", "bsc"],
  },
  "outros.socios-consolidado.ranking-projetos": {
    titulo: "Ranking de projetos",
    oQueE: "Projetos citados pelos sócios, somados por nome e ordenados pelos pontos recebidos.",
    comoLer: "Cada sócio dá 5 pontos ao projeto que listou em 1º, 4 ao 2º, 3 ao 3º, 2 ao 4º e 1 ao 5º. O ranking soma esses pontos; abaixo de cada projeto aparecem os objetivos, os KPIs e quem o priorizou, com a posição dada.",
    deOndeVem: "Etapa 6 do formulário. Nomes iguais, sem diferenciar maiúsculas e minúsculas, são tratados como o mesmo projeto.",
  },
  "outros.socios-consolidado.respostas-abertas": {
    titulo: "Respostas abertas",
    oQueE: "Os textos livres de cada sócio, lado a lado: justificativas, apostas, condições de venda, papel, linha mais inegociável, preocupações, o que parar ou reduzir e comentários.",
    comoLer: "Só aparecem os campos que o sócio preencheu. As diretrizes dele vêm no fim, com os objetivos entre parênteses.",
    deOndeVem: "Campos de texto do formulário de cada sócio. Conteúdo confidencial: não copie para fora do grupo autorizado.",
  },
  "outros.socios-consolidado.links": {
    titulo: "Links de acesso dos sócios",
    oQueE: "Cada sócio tem um link pessoal que abre direto o formulário dele, sem senha, no endereço publicado do app.",
    comoLer: "“Gerar novo link” desativa o anterior. O link só pode ser copiado de novo se ainda estiver guardado; links antigos exigem gerar outro. A situação mostra se o sócio não abriu, abriu, está em rascunho ou enviou, além do último acesso e da validade.",
    deOndeVem: "A validade escolhida no campo “Validade dos novos links” vale no momento em que o link é gerado. Cada abertura, gravação e envio por link é registrada.",
    termos: ["desejos-dos-socios"],
  },
  "outros.socios-consolidado.historico": {
    titulo: "Formulários enviados · histórico",
    oQueE: "Lista de todos os envios feitos pelos sócios, com o número da versão e a data. A versão mais recente de cada sócio recebe o selo “vigente”.",
    comoLer: "“Abrir” mostra o conteúdo completo daquela versão, incluindo respostas, linhas vermelhas, diretrizes e projetos. “Imprimir / PDF” gera uma versão para impressão. Use o filtro para ver só um sócio.",
    deOndeVem: "Cada envio guarda uma cópia da resposta; editar depois do envio não altera versões antigas.",
    termos: ["desejos-dos-socios"],
  },
  "outros.socios-consolidado.eixos": {
    titulo: "Eixos · os sócios na mesma régua",
    oQueE: "Três réguas de 0 a 100 que colocam todos os sócios na mesma escala para comparar a direção das respostas: core × Motor 2, caixa e retorno.",
    comoLer: "Cada círculo é um sócio, identificado pelas iniciais da legenda. Passe o mouse (ou toque) no círculo para ver as respostas que geraram o número. “Sem dados suficientes” significa que ainda faltam respostas para calcular aquele eixo.",
    deOndeVem: "Calculado na hora a partir das respostas de cada sócio; os valores não são gravados.",
    termos: ["outros-trade-off", "outros-motor-1-motor-2"],
  },
  "outros.socios-consolidado.eixo-core": {
    titulo: "Foco no core ↔ Abrir Motor 2",
    oQueE: "Mede o quanto o sócio quer concentrar 2027 no negócio atual (0) ou abrir novas avenidas (100).",
    comoLer: "Perto de 0: foco total no Motor 1. Perto de 100: priorizar o Motor 2. Os pontos de cada resposta são somados em média.",
    deOndeVem: "Média das respostas de Motor 1 × Motor 2, portfólio de produtos, tráfego e mídia e da posição de “Novos produtos ou canais” no ranking de investimento (se confirmado).",
    termos: ["outros-motor-1-motor-2"],
  },
  "outros.socios-consolidado.eixo-caixa": {
    titulo: "Preservar caixa ↔ Acelerar",
    oQueE: "Mede o apetite do sócio por acelerar o crescimento (100) em vez de proteger o caixa (0).",
    comoLer: "Perto de 0: caixa protegido, pouca dívida, reserva alta. Perto de 100: crescer rápido, mesmo usando caixa ou dívida.",
    deOndeVem: "Média das respostas de ritmo e financiamento, dívida, caixa mínimo, da posição de “Expansão em SP” e (invertida) de “Reserva de caixa” no ranking de investimento confirmado.",
  },
  "outros.socios-consolidado.eixo-retorno": {
    titulo: "Reinvestir ↔ Retorno aos sócios",
    oQueE: "Mede se o sócio prefere reinvestir o resultado no negócio (0) ou receber retorno (100).",
    comoLer: "Perto de 0: reinvestir. Perto de 100: priorizar distribuição de lucros.",
    deOndeVem: "Média das respostas de ritmo e financiamento, dívida e da posição de “Distribuição aos sócios” no ranking de investimento confirmado.",
  },
  "outros.socios-consolidado.faixa-consenso": {
    titulo: "Faixa de consenso",
    oQueE: "A faixa azul mostra o espaço entre o menor e o maior valor dos sócios naquele eixo; a frase abaixo resume o tamanho dessa distância.",
    comoLer: "Amplitude é a diferença entre o maior e o menor valor. Até 14 pontos: divergência baixa; de 15 a 30: média; acima de 30: alta. Com um único sócio com dados, a comparação não é possível.",
    deOndeVem: "Calculada na hora sobre os valores dos sócios que já têm dados suficientes no eixo.",
  },

  // ───────────────────────── Desejos dos Sócios · insights ─────────────────────────
  "outros.socios-insights.desejos": {
    titulo: "Insights Sócios",
    oQueE: "Lista dos desejos registrados pelos sócios, cada um com um código (DS-nn), origem, dono proposto, prazo e custo e um status.",
    comoLer: "Busque por texto, filtre por origem e por status (os botões mostram quantos desejos há em cada status) e clique numa linha para abrir a ficha completa, com botões para ir ao desejo anterior ou seguinte. Dentro dos textos, códigos D-nnn e DS-nn viram links para a decisão ou o desejo citado, e trechos entre colchetes como [premissa] ou [validado] aparecem com cor.",
    deOndeVem: "Cadastro mantido pela Governança (somente leitura nesta tela). O mesmo desejo aparece também nas fichas da Estrutura organizacional quando é citado.",
    termos: ["desejos-dos-socios"],
  },
  "outros.socios-insights.status": {
    titulo: "Status do desejo",
    oQueE: "Situação do desejo no processo de tratamento, agrupada em Passa, Piloto, Máquina, Gestão interna, Decidido, Registrado, Arquivado ou Outros.",
    comoLer: "Status que começam com “decidido” ou “em execução” aparecem como Decidido; os que começam com “registrado”, “encaminhado” ou “processo desenhado” aparecem como Registrado; os demais aparecem pelo próprio nome, e o que não casa com nenhum grupo vai para Outros. A cor do selo segue o grupo.",
    deOndeVem: "Texto de status cadastrado em cada desejo; a tela só agrupa e conta.",
  },

  // ───────────────────────── Pré-Offsite · formulário ─────────────────────────
  "outros.pre-offsite.progresso": {
    titulo: "Progresso do formulário",
    oQueE: "Mostra o quanto você já preencheu e quantas etapas estão completas.",
    comoLer: "Só entram na conta as perguntas e campos obrigatórios que aparecem para você. Campos opcionais, campos de observação e comentário e itens marcados “Apenas” de outros diretores não contam. Cada etapa mostra o seu percentual e, na etapa aberta, os itens que faltam (clique para ir até eles). A etapa fica completa quando chega a 100%.",
    deOndeVem: "Calculado na hora sobre as suas respostas. O percentual não muda o que foi salvo nem impede o envio.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite.visualizar-como": {
    titulo: "Visualizar como",
    oQueE: "Seletor exclusivo dos administradores para ver o formulário como cada diretor o vê, em modo somente leitura.",
    comoLer: "Escolha um diretor para ver quais perguntas aparecem para ele (as marcadas “Apenas” aparecem só para quem foi indicado) e quantas ficam ocultas. “Todos” mostra todas as perguntas. Nada é salvo e as respostas de outros diretores não são carregadas nesta prévia.",
    deOndeVem: "Usa a configuração publicada do formulário (ou o rascunho, quando se está pré-visualizando uma alteração).",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite.revisao": {
    titulo: "Revisão das respostas",
    oQueE: "Tela final para conferir tudo o que você respondeu, bloco a bloco, antes de enviar.",
    comoLer: "Os avisos de perguntas obrigatórias pendentes não impedem o envio; cada um é um link que leva até a pergunta. Depois de enviado, o formulário fica em modo somente leitura até um administrador reabrir.",
    deOndeVem: "Mostra as suas respostas gravadas; as opções e os nomes são traduzidos para o texto que você escolheu.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite.indicadores-diretoria": {
    titulo: "Indicadores da sua diretoria nesta perspectiva",
    oQueE: "Lista os indicadores (KPIs) sob responsabilidade da sua cadeira em uma perspectiva do BSC, com a situação atual e a meta de 2026 já cadastradas.",
    comoLer: "Você pode corrigir o número atual (opcional), dizer se o dado é “Medido e confiável”, “Medido com ressalvas” ou “Ainda não medido”, informar a meta de 2027 que defende e explicar o que mais pesa no número hoje. Se a sua diretoria não tem indicador na perspectiva, o formulário pergunta qual indicador da perspectiva sua área mais influencia e como.",
    deOndeVem: "Situação atual, fonte, período e meta 2026 vêm do cadastro de indicadores do app; os demais campos são suas respostas.",
    termos: ["indicador", "perspectiva-bsc", "bsc"],
  },
  "outros.pre-offsite.propostas-backlog": {
    titulo: "Propostas pré-offsite",
    oQueE: "Propostas de iniciativas que os diretores fizeram no Pré-Offsite e que os administradores enviaram ao Backlog Estratégico.",
    comoLer: "Cada linha mostra o nome da proposta, o custo total estimado e o status no backlog. Abrir a linha mostra os detalhes. Estar aqui não significa aprovação nem libera orçamento.",
    deOndeVem: "Criadas quando um administrador clica em “Enviar ao backlog” na visão de propostas e custos do consolidado do Pré-Offsite.",
    termos: ["pre-offsite", "backlog-estrategico"],
  },

  // ───────────────────────── Pré-Offsite · consolidado, anexo, configuração ─────────────────────────
  "outros.pre-offsite-consolidado.consolidado": {
    titulo: "Consolidado · Pré-Offsite 2027",
    oQueE: "Visão dos administradores com uma linha por diretor: situação da resposta, percentual de conclusão e data da última alteração.",
    comoLer: "Situação: “Não iniciado” (sem resposta), “Em andamento”, “Concluído” (100% preenchido, ainda não enviado) ou “Enviado”. Conclusão segue a mesma regra do progresso do formulário. “Ver formulário” abre as respostas do diretor em leitura (com impressão ou PDF) e “Reabrir” devolve ao diretor uma resposta já enviada.",
    deOndeVem: "Respostas gravadas pelos diretores. “Exportar tudo em Excel” leva todas as respostas para uma planilha. Acesso restrito aos administradores do Pré-Offsite.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite-consolidado.visoes": {
    titulo: "Visões do consolidado",
    oQueE: "As abas abaixo da tabela reorganizam as mesmas respostas por assunto.",
    comoLer: "Diretrizes: quantos concordam, ajustariam ou discordam de cada diretriz. Projetos e produtos: votos de “aprovaria” e “adiaria”, a posição de cada produto e os programas em andamento. Propostas e custos: propostas dos diretores e soma dos custos. Lideranças (0.2): avaliações nominativas, só para administradores. Bloco 0: perguntas da cadeia estratégica. Por pergunta e Por diretor: leitura direta das respostas.",
    deOndeVem: "Todas usam as respostas já gravadas. Perguntas arquivadas aparecem num bloco de histórico no topo, para as respostas antigas não se perderem.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite-consolidado.somatorio-propostas": {
    titulo: "Somatório geral das propostas",
    oQueE: "Soma do campo “Custo total” de todas as propostas feitas pelos diretores.",
    comoLer: "É só uma conta de tamanho: são propostas ainda não aprovadas e nenhum valor libera orçamento. O botão “Enviar ao backlog” de cada linha manda a proposta ao Backlog Estratégico.",
    deOndeVem: "Propostas informadas pelos diretores na pergunta 4.3; valores digitados por eles, sem conferência.",
    termos: ["backlog-estrategico"],
  },
  "outros.pre-offsite-consolidado.programas-4b": {
    titulo: "Programas e iniciativas em andamento (4B)",
    oQueE: "Lista dos programas e iniciativas que cada diretor já tem em andamento, com a posição dele para 2027 (Continua em 2027, Ajusta escopo ou Encerra) e o status de hoje.",
    comoLer: "Filtre por posição ou por diretor. Linhas em amarelo com “Possível duplicidade” têm nome parecido com o de outro diretor, o que pode indicar o mesmo programa registrado duas vezes.",
    deOndeVem: "Respostas da pergunta 4B. A comparação de nomes é automática e só sugere; a decisão é dos administradores.",
  },
  "outros.pre-offsite-consolidado.contagem-matriz": {
    titulo: "Contagem por opção",
    oQueE: "Para perguntas em formato de matriz, mostra quantos itens cada diretor marcou em cada opção.",
    comoLer: "Cada número é uma contagem de itens. Quanto mais escura a célula, mais itens naquela opção (sem marcações aparece 0 em cinza). Abaixo ficam as observações escritas.",
    deOndeVem: "Respostas do Bloco 0. Só entram os diretores a quem a pergunta foi direcionada.",
  },
  "outros.pre-offsite-consolidado.indicadores": {
    titulo: "Bloco 0 · Indicadores",
    oQueE: "Compara, indicador por indicador, o número cadastrado com a correção, a confiabilidade e a meta de 2027 que cada diretor informou.",
    comoLer: "Linhas em amarelo pedem atenção: “Ainda não medido” quando o diretor marcou essa confiabilidade, e “Meta divergente” quando diretores de papéis diferentes defendem metas 2027 diferentes para o mesmo indicador.",
    deOndeVem: "Cadastro de indicadores do app (situação atual) mais as respostas dos diretores no Bloco 0.",
    termos: ["indicador"],
  },
  "outros.pre-offsite-anexo.anexo": {
    titulo: "Anexo para a condução",
    oQueE: "Texto de apoio para quem conduz a discussão e, para cada diretor, os pontos em que a resposta dele merece conversa.",
    comoLer: "Cada diretor tem uma seção com até 6 pontos de divergência: diretrizes marcadas como Discordo ou Ajustaria, arquitetura do portfólio e mix de pagamento, programas a encerrar ou ajustar e produtos fora do núcleo, reação ao mandato e decisões fora da alçada, novas frentes e funções, e processos críticos, lacunas e lideranças dependentes.",
    deOndeVem: "Montado na hora a partir das respostas. Contém informações individuais: use só na condução e não repasse.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite-anexo.cruzamentos": {
    titulo: "Cruzamentos para a consolidação",
    oQueE: "Três verificações automáticas entre as respostas de todos os diretores.",
    comoLer: "Possíveis duplicidades: propostas com o mesmo nome (sem diferenciar acentos nem maiúsculas) em mais de um diretor. Objetivos sem iniciativa proposta: objetivos do BSC visíveis que nenhuma proposta citou. Dependências entre áreas: o que cada diretor disse precisar de outras áreas. A comparação de orçamento com a meta aparece como “dados insuficientes”, porque o app não infere isso das respostas.",
    deOndeVem: "Propostas (4.3), objetivos do BSC e dependências entre áreas (2.3) respondidos pelos diretores.",
    termos: ["objetivo-estrategico", "bsc"],
  },
  "outros.pre-offsite-config.materiais": {
    titulo: "Configuração e materiais",
    oQueE: "Área dos administradores para definir o prazo de resposta, editar o formulário e anexar os materiais que os diretores veem.",
    comoLer: "O prazo é salvo no botão “Salvar prazo”. Materiais “para todas as diretorias” são de apoio; materiais marcados “mandato” aparecem só para a diretoria escolhida. O material em destaque precisa ter exatamente o título indicado para aparecer na abertura do formulário.",
    deOndeVem: "Os arquivos anexados ficam guardados no app. O que se altera aqui vale para os diretores logo após salvar (prazo e materiais) ou publicar (formulário).",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite-config.editor": {
    titulo: "Editor do formulário",
    oQueE: "Permite mudar textos, perguntas, opções e itens do formulário sem mexer no código. As mudanças ficam num rascunho até serem publicadas.",
    comoLer: "Salvar rascunho guarda o trabalho, mas os diretores continuam vendo a versão publicada. Use Pré-visualizar para conferir (com “Visualizar como”) e só então Publicar; o botão só libera quando o rascunho está salvo e sem problemas apontados. Perguntas e itens não são apagados: são arquivados, saem do formulário e da conta de completude, e as respostas antigas continuam no consolidado como histórico. Renomear migra as respostas já dadas.",
    deOndeVem: "O formulário publicado fica guardado no banco, com cada publicação registrada em versões. As respostas dos diretores são visíveis apenas aos administradores do Pré-Offsite.",
    termos: ["pre-offsite"],
  },
  "outros.pre-offsite-config.versoes": {
    titulo: "Versões publicadas",
    oQueE: "Histórico das gravações e publicações do formulário, com data e hora.",
    comoLer: "“Restaurar como rascunho” carrega a versão antiga no editor sem publicar nada; você ainda precisa salvar, conferir e publicar. Perguntas e itens criados depois dessa versão ficam arquivados, sem perder respostas.",
    deOndeVem: "Registro automático feito a cada publicação ou gravação pelo editor.",
  },

  // ───────────────────────── Estrutura organizacional ─────────────────────────
  "outros.estrutura.arvore-fichas": {
    titulo: "Organograma das fichas estratégicas",
    oQueE: "Árvore das cadeiras, de cima para baixo, na qual cada caixa mostra o nome da cadeira e o ocupante.",
    comoLer: "Clique numa caixa para abrir a ficha. As setas das caixas recolhem ou expandem as ramificações abaixo; os botões do topo recolhem tudo, expandem tudo, aumentam e diminuem o zoom ou ajustam o desenho à tela. Caixas esmaecidas são cadeiras inativas.",
    deOndeVem: "Cadastro de cadeiras da Estrutura organizacional; a hierarquia segue o campo “Cadeira superior” de cada ficha.",
    termos: ["cadeira", "organograma"],
  },
  "outros.estrutura.nivel": {
    titulo: "Nível",
    oQueE: "Classificação da cadeira na hierarquia: Diretoria, Gerência, Coordenação, PO, Supervisão ou Dono de workflow.",
    comoLer: "Use o filtro para ver só as cadeiras de um nível. “Todos” mostra todas.",
    deOndeVem: "Campo preenchido na ficha de cada cadeira.",
    termos: ["cadeira"],
  },
  "outros.estrutura.ficha": {
    titulo: "Ficha da cadeira",
    oQueE: "Resumo estratégico de uma cadeira: nível, ocupante, cadeira superior, cadeira correspondente no sistema de metas e textos de missão, entregas, processos e notas.",
    comoLer: "A “cadeira do sistema de metas” é a ligação com as metas e a rotina semanal. Trechos entre colchetes como [premissa], [validado], [rejeitado] ou [inconsistência] aparecem coloridos para indicar a situação do que foi escrito. Códigos D-nnn levam à decisão citada em Contexto e decisões; códigos DS-nn levam ao desejo, só para quem pode ver os Insights Sócios. Quem tem permissão de edição vê o botão “Editar ficha”. Em “É o D de” e “Não é o D de”, o D é o Decisor (do modelo de decisão RAPID).",
    deOndeVem: "Cadastro de cadeiras da Estrutura organizacional, editado pela equipe com permissão.",
    termos: ["cadeira", "nivel-de-acesso"],
  },
  "outros.estrutura.organograma-atual": {
    titulo: "Organograma LM",
    oQueE: "Organograma dos cargos reais da LM (função, ocupante e quem reporta a quem), separado das cadeiras que carregam metas e incentivos.",
    comoLer: "O contador mostra quantos cargos existem e quantos estão ativos. O botão ao lado alterna entre a árvore e a lista de cargos. Clique num cargo para ver a ficha; quem tem permissão pode editar, criar cargos ou importar uma planilha, que preserva o texto original das células.",
    deOndeVem: "Cargos cadastrados na Estrutura organizacional. Nomes de ocupantes seguem a Base organizacional quando há vínculo.",
    termos: ["organograma", "cadeira"],
  },
  "outros.estrutura.base": {
    titulo: "Base organizacional",
    oQueE: "Cadastro oficial de pessoas, cadeiras e funções/cargos que os demais módulos usam para saber quem é quem.",
    comoLer: "O selo mostra seu nível: “Governança / CEO” pode editar; “Somente leitura” apenas consulta. Os totais no topo contam cadeiras, cargos e pessoas. Alterações são registradas na auditoria.",
    deOndeVem: "Mantida pela Governança e pelo CEO. Estar na base não dá acesso a nenhum módulo: os acessos continuam sendo concedidos na Gestão de usuários.",
    termos: ["cadeira", "governanca", "nivel-de-acesso"],
  },
  "outros.estrutura.pendencias-base": {
    titulo: "Pendências da base",
    oQueE: "Contadores de cadastros incompletos na base organizacional.",
    comoLer: "“Pessoas a revisar” são cadastros marcados como precisando de revisão. “Sem cadeira”, “sem cargo” e “sem usuário” contam pessoas sem esse vínculo; “cargos sem pessoa” são funções sem ocupante. Zero em tudo significa base completa.",
    deOndeVem: "Contagem automática sobre os cadastros; só aparece para quem pode editar a base.",
  },
  "outros.estrutura.correspondencias": {
    titulo: "Correspondências de nomes",
    oQueE: "Sugestões automáticas ligando um nome escrito como texto em outros cadastros a uma pessoa e uma cadeira da base.",
    comoLer: "A confiança é a semelhança entre os nomes: alta (90 a 100%), média (70 a 89%) ou baixa (menos de 70%). O contador mostra quantas sugestões pendentes há em cada faixa. Aprovar liga o nome à pessoa; rejeitar descarta a sugestão. O texto original e os acessos são preservados.",
    deOndeVem: "Geradas a partir dos nomes encontrados nos outros módulos; a revisão é da Governança e do CEO.",
  },
  "outros.estrutura.raio-x": {
    titulo: "Raio-x dos prestadores",
    oQueE: "Painel por diretoria com números agregados dos prestadores, vindos do Fit Finder.",
    comoLer: "Os números são da diretoria inteira, não de cada cadeira. Grupos com menos de 3 pessoas aparecem como “grupo pequeno” e têm os indicadores ocultos para proteger a privacidade. A etiqueta no topo mostra a última sincronização.",
    deOndeVem: "Cópia dos dados agregados do Fit Finder, sem nenhum dado individual. O app só mostra o que o Fit Finder calcula e envia, sem recalcular; enquanto a integração não estiver ligada e sincronizada, não há números aqui. Aberto à Governança e ao CEO; diretores só veem a própria diretoria se a Governança ligar essa opção e o vínculo estiver confirmado.",
    termos: ["outros-fit-finder", "diretoria"],
  },
  "outros.estrutura.integracao-fitfinder": {
    titulo: "Integração com o Fit Finder",
    oQueE: "Controles da Governança e do CEO sobre a conexão com o Fit Finder.",
    comoLer: "“Ligada” permite testar a conexão e sincronizar. “Diretor vê a própria diretoria” libera a leitura para diretores com vínculo confirmado, sem abrir o acesso à Estrutura organizacional. A lista abaixo mostra as últimas sincronizações, OK ou com falha.",
    deOndeVem: "Chamadas à exportação do Fit Finder feitas pelo app; cada resultado é registrado.",
    termos: ["outros-fit-finder", "governanca"],
  },
  "outros.estrutura.vinculos-fitfinder": {
    titulo: "Diretorias do Fit Finder → cadeiras",
    oQueE: "Ligação entre cada diretoria do Fit Finder e as cadeiras do app que respondem por ela.",
    comoLer: "“Sugerido” ainda aguarda conferência; “Confirmado” já foi validado. O contador mostra quantos vínculos estão confirmados. Só vínculos confirmados liberam a leitura para diretores.",
    deOndeVem: "Definido pela Governança e pelo CEO; os números do Fit Finder continuam sendo da diretoria inteira, não separados por cadeira.",
    termos: ["diretoria", "cadeira"],
  },
  "outros.estrutura.aderencia": {
    titulo: "Aderência média ao cargo",
    oQueE: "Média de aderência ao cargo dos prestadores da diretoria, como calculada pelo Fit Finder.",
    comoLer: "O app não recalcula o valor: mostra o que o Fit Finder enviou. Ao lado do título “Aderência ao cargo” há também a contagem de pessoas abaixo do esperado e a distribuição por faixa.",
    deOndeVem: "Exportação do Fit Finder, atualizada a cada sincronização. Oculta em grupos com menos de 3 pessoas.",
    termos: ["outros-fit-finder"],
  },
  "outros.estrutura.ocupacao": {
    titulo: "Ocupação média",
    oQueE: "Média de ocupação dos prestadores da diretoria, como calculada pelo Fit Finder.",
    comoLer: "O app mostra o número e a distribuição por faixa e por tipo de atividade exatamente como recebidos, sem recalcular.",
    deOndeVem: "Exportação do Fit Finder, atualizada a cada sincronização. Oculta em grupos com menos de 3 pessoas.",
    termos: ["outros-fit-finder"],
  },
  "outros.estrutura.testes-cognitivos": {
    titulo: "Testes cognitivos",
    oQueE: "Quantidade de prestadores da diretoria por situação do teste: Válidos, Inválidos, Incompletos e Sem teste.",
    comoLer: "As barras comparam as quantidades entre si; a maior barra tem o tamanho cheio. Valores pequenos aparecem como “grupo pequeno” para não identificar pessoas.",
    deOndeVem: "Exportação do Fit Finder, atualizada a cada sincronização.",
    termos: ["outros-fit-finder"],
  },

  // ───────────────────────── Governança · integração ─────────────────────────
  "outros.governanca-integracao.sincronizacao": {
    titulo: "Sincronização com a Governança",
    oQueE: "Mostra o resultado da última vez em que o app buscou ações e deliberações no sistema de Governança.",
    comoLer: "“OK” ou “Falhou” indica o resultado. Os contadores mostram ações recebidas, novas e atualizadas, deliberações recebidas, deliberações excluídas na origem e nomes novos de responsáveis que ainda precisam ser ligados a uma cadeira. O botão “Sincronizar agora” roda a busca completa na hora.",
    deOndeVem: "Há também uma sincronização automática de hora em hora, incremental. As ações trazidas aparecem como pendências dos comitês na Rotina Semanal; o app só copia, nunca apaga o que já foi trazido. Tela restrita a administradores.",
    termos: ["governanca", "rotina-semanal"],
  },
  "outros.governanca-integracao.situacao-mapeado": {
    titulo: "Ações · Mapeado",
    oQueE: "Quantas ações da Governança têm como responsável um nome já ligado a pelo menos uma cadeira.",
    comoLer: "Quanto maior este número em relação ao total, mais ações chegam até as cadeiras certas. A cadeira de cada nome é escolhida na tabela abaixo.",
    deOndeVem: "Conta as ações sincronizadas cujo nome de origem está em situação Mapeado no de-para.",
    termos: ["cadeira", "outros-de-para"],
  },
  "outros.governanca-integracao.situacao-sem-cadeira": {
    titulo: "Ações · Sem cadeira",
    oQueE: "Quantas ações têm como responsável um nome que ainda não foi ligado a nenhuma cadeira.",
    comoLer: "Todo nome novo entra assim. Ao escolher uma cadeira para um nome nesta situação, ele passa a Mapeado automaticamente. Números altos indicam trabalho pendente no de-para.",
    deOndeVem: "Conta as ações sincronizadas cujo nome de origem está em situação “Sem cadeira”.",
    termos: ["cadeira", "outros-de-para"],
  },
  "outros.governanca-integracao.situacao-coletivo": {
    titulo: "Ações · Coletivo",
    oQueE: "Quantas ações têm como responsável um nome marcado como “Coletivo” no de-para. Coletivo quer dizer que o responsável é um grupo ou comitê, não uma pessoa.",
    comoLer: "A marcação é escolhida pela Governança na tabela abaixo; o app não liga esses nomes a cadeiras sozinho.",
    deOndeVem: "Conta as ações sincronizadas cujo nome de origem está em situação “Coletivo”.",
    termos: ["outros-de-para"],
  },
  "outros.governanca-integracao.situacao-ignorar": {
    titulo: "Ações · Ignorar",
    oQueE: "Quantas ações têm como responsável um nome marcado como “Ignorar” no de-para. Ignorar quer dizer que o nome não entra nas somas.",
    comoLer: "A marcação é escolhida pela Governança na tabela abaixo. Mudar a situação de um nome atualiza esta contagem.",
    deOndeVem: "Conta as ações sincronizadas cujo nome de origem está em situação “Ignorar”.",
    termos: ["outros-de-para"],
  },
  "outros.governanca-integracao.sem-responsavel": {
    titulo: "Ações sem responsável",
    oQueE: "Quantas ações chegaram da Governança sem nenhum nome de responsável.",
    comoLer: "Essas ações não podem ser ligadas a nenhuma cadeira pelo de-para, porque não há nome para ligar. A correção precisa ser feita na origem (no sistema de Governança).",
    deOndeVem: "Conta as ações sincronizadas com o campo de responsável vazio.",
    termos: ["governanca"],
  },
  "outros.governanca-integracao.de-para": {
    titulo: "De-para de responsáveis",
    oQueE: "Tabela que liga cada nome de responsável escrito no sistema de Governança a uma ou mais cadeiras do app.",
    comoLer: "Para cada nome há: quantas ações ele tem, a situação (Mapeado, Sem cadeira, Coletivo ou Ignorar), as cadeiras escolhidas e uma observação. As alterações são salvas na hora. Use o filtro de situação para focar nos nomes ainda sem cadeira.",
    deOndeVem: "Os nomes chegam sozinhos a cada sincronização, sempre como “Sem cadeira”. As escolhas são da Governança e são mantidas nas próximas sincronizações.",
    termos: ["outros-de-para", "cadeira", "governanca"],
  },

  // ───────────────────────── Pedidos de decisão ─────────────────────────
  "outros.pedidos.novo-pedido": {
    titulo: "Novo pedido de decisão ou aprovação",
    oQueE: "Deixa uma pergunta presa a uma tela do app para uma pessoa responder: uma decisão (com as opções que você escrever) ou uma aprovação de entrega (opções Aprovar e Pedir ajuste, com campo de texto).",
    comoLer: "Escolha a tela, para quem é, o tipo, a pergunta e as opções. O “ponto da tela” é opcional: é o id de um elemento que o botão “Mostrar na tela” destaca. Ao criar, o app gera um link e uma mensagem pronta para colar no WhatsApp.",
    deOndeVem: "Só a Governança cria pedidos. A pessoa escolhida vê o botão de resposta apenas na tela do pedido e no sino de avisos. Nada muda sozinho no app com a resposta: a Governança registra o que aplicou.",
    termos: ["pedido-de-decisao", "governanca"],
  },
  "outros.pedidos.situacoes": {
    titulo: "Situações do pedido",
    oQueE: "Cada pedido está em uma de quatro situações: Aberto, Respondido, Aplicado ou Cancelado, com a quantidade entre parênteses.",
    comoLer: "Aberto: ainda sem resposta. Respondido: a pessoa respondeu (pelo app ou pelo WhatsApp) e a Governança ainda não aplicou. Aplicado: a Governança registrou o que fez com a resposta. Cancelado: sumiu da tela da pessoa e a Lia deixa de lembrar; o histórico fica guardado.",
    deOndeVem: "Pedidos criados nesta tela. Pedidos nunca são apagados; quando necessário, são cancelados.",
    termos: ["pedido-de-decisao"],
  },
  "outros.pedidos.sino": {
    titulo: "Avisos",
    oQueE: "Sino do topo com o que está esperando por você em pedidos de decisão.",
    comoLer: "O número vermelho conta as decisões abertas para você e, para a Governança, também as respostas recebidas que ainda precisam ser aplicadas. “Decisão sua” leva à tela do pedido; “Resposta para aplicar” leva à tela de Pedidos.",
    deOndeVem: "Pedidos de decisão cadastrados pela Governança. Sem nada pendente, o sino aparece sem número.",
    termos: ["pedido-de-decisao"],
  },

  // ───────────────────────── Gestão de usuários ─────────────────────────
  "outros.gestao-usuarios.admins": {
    titulo: "Admins",
    oQueE: "Quantidade de usuários com o papel Admin ou Admin Principal.",
    comoLer: "Admins podem entrar nesta tela. O papel Admin Principal (super_admin) tem acesso total e é o único que altera acessos por módulo e módulos de edição.",
    deOndeVem: "Contagem dos papéis cadastrados no app.",
    termos: ["nivel-de-acesso"],
  },
  "outros.gestao-usuarios.departamentos": {
    titulo: "Departamentos",
    oQueE: "Lista dos departamentos que podem ser atribuídos aos usuários.",
    comoLer: "Etiqueta escura = departamento que veio do Zeev; etiqueta clara = criado à mão aqui. Para criar um, digite o nome e clique em Criar.",
    deOndeVem: "Departamentos importados do Zeev e criados manualmente.",
  },
  "outros.gestao-usuarios.usuarios": {
    titulo: "Usuários e permissões",
    oQueE: "Lista de todas as pessoas com conta no app, com o tipo de usuário e as permissões de cada uma.",
    comoLer: "A etiqueta mostra o tipo: Admin Principal, Admin, PMO ou Usuário. “n módulos” e “n projetos” contam módulos de edição e projetos liberados. Clique em Gerenciar para abrir a ficha de permissões da pessoa.",
    deOndeVem: "Cadastro de usuários do app. Só administradores abrem esta tela; só o Admin Principal convida pessoas e muda o acesso por módulo.",
    termos: ["nivel-de-acesso"],
  },
  "outros.gestao-usuarios.matriz-modulos": {
    titulo: "Acesso por módulo",
    oQueE: "Define, módulo a módulo, o que a pessoa pode fazer: Nenhum, Somente consulta, Edição dos próprios (só para OKRs) ou Consulta e edição.",
    comoLer: "“Nenhum” remove a liberação individual da pessoa naquele módulo. A edição em rotina e metas continua respeitando a cadeira do diretor e as atribuições da Governança. O Admin Principal mantém acesso total e não pode ser limitado aqui.",
    deOndeVem: "As escolhas ficam salvas na hora e valem também no servidor, que bloqueia o que não foi liberado. Módulos fechados por padrão (como Estrutura organizacional) só abrem com liberação explícita. Só o Admin Principal altera esta matriz.",
    termos: ["nivel-de-acesso"],
  },
  "outros.gestao-usuarios.tipo-de-usuario": {
    titulo: "Tipo de usuário",
    oQueE: "Papéis que a pessoa pode ter: Admin Principal (acesso total), Admin (edita os módulos marcados) e PMO (equipe interna de BPMO/PMO).",
    comoLer: "Marque ou desmarque a caixa para dar ou tirar o papel; a mudança é salva na hora. Só o Admin Principal promove outro Admin Principal. Quem não tem nenhum papel aparece como Usuário.",
    deOndeVem: "Papéis cadastrados no app, separados do acesso por módulo acima.",
    termos: ["nivel-de-acesso"],
  },
  "outros.gestao-usuarios.modulos-admin": {
    titulo: "Módulos com edição (Admin)",
    oQueE: "Quais módulos (PMO, BPMO, Estratégia, Repositórios) um Admin pode editar.",
    comoLer: "Só aparece para quem tem o papel Admin ou Admin Principal. Marque os módulos em que essa pessoa pode editar.",
    deOndeVem: "Só o Admin Principal altera esta lista.",
    termos: ["nivel-de-acesso"],
  },
  "outros.gestao-usuarios.projetos-liberados": {
    titulo: "Projetos liberados",
    oQueE: "Projetos em que a pessoa pode lançar entregáveis.",
    comoLer: "Admins, Admin Principal e PMO já têm acesso a todos os projetos pelo papel; para os demais, só os projetos marcados aqui. A pessoa entra como colaboradora do projeto.",
    deOndeVem: "Lista de projetos cadastrados no PMO.",
  },
  "outros.gestao-usuarios.convites": {
    titulo: "Convites pendentes",
    oQueE: "Convites criados para novos usuários que ainda não entraram no app.",
    comoLer: "Copie o link e envie para a pessoa, que deve entrar com a conta Google convidada. O acesso e os módulos definidos no convite só são aplicados depois que ela confirma o e-mail.",
    deOndeVem: "Convites criados em “Novo usuário”. Só o Admin Principal vê este quadro.",
  },

  // ───────────────────────── Minhas permissões ─────────────────────────
  "outros.minhas-permissoes.modulos": {
    titulo: "Acesso por módulo",
    oQueE: "Lista de cada módulo do app com o nível de acesso que você tem nele.",
    comoLer: "“Sem acesso”: você não abre o módulo. “Somente consulta”: pode ver, não editar. “Consulta e edição”: pode ver e editar. “Acesso total”: você é Admin Principal. “Acesso atual mantido”: não há liberação individual cadastrada para você nesse módulo.",
    deOndeVem: "Liberações feitas pelo Admin Principal em Gestão de usuários. Para pedir mais acesso, fale com um administrador.",
    termos: ["nivel-de-acesso"],
  },
  "outros.minhas-permissoes.tipo": {
    titulo: "Seu tipo de usuário",
    oQueE: "O papel principal da sua conta: Admin Principal, Admin, PMO ou Usuário. O departamento atribuído aparece ao lado.",
    comoLer: "O tipo é separado do acesso por módulo: duas pessoas do mesmo tipo podem ter acessos diferentes.",
    deOndeVem: "Cadastro de usuários do app.",
    termos: ["nivel-de-acesso"],
  },
  "outros.minhas-permissoes.edicao": {
    titulo: "Módulos com permissão de edição",
    oQueE: "Módulos de gestão (PMO, BPMO, Estratégia e Repositórios) em que você pode editar como Admin.",
    comoLer: "Se a lista estiver vazia, você não tem edição nesses módulos. Isso não impede a leitura nem a edição liberada em outros módulos, como mostra o quadro de acesso por módulo.",
    deOndeVem: "Definido pelo Admin Principal em Gestão de usuários.",
    termos: ["nivel-de-acesso"],
  },
  "outros.minhas-permissoes.projetos": {
    titulo: "Projetos liberados para entregáveis",
    oQueE: "Projetos em que você pode lançar entregáveis.",
    comoLer: "Admin, Admin Principal e PMO acessam todos os projetos pelo papel. Para os demais, aparecem aqui só os projetos liberados manualmente, com o seu papel em cada um.",
    deOndeVem: "Liberações feitas por um administrador em Gestão de usuários.",
  },

  // ───────────────────────── Quick Wins ─────────────────────────
  "outros.quick-wins.ice": {
    titulo: "Critérios ICE",
    oQueE: "Cada iniciativa recebe três notas de 1 a 5: Impacto (quanto melhora o resultado), Confiança (quão certo você está de que vai funcionar) e Facilidade (quão fácil e rápido é implementar).",
    comoLer: "O ICE é a média das três notas, com uma casa decimal, e só aparece quando as três estão preenchidas. Cor do selo: 4,0 ou mais = alto (verde), de 3,0 a 3,9 = médio (amarelo), abaixo de 3,0 = baixo (cinza). 1 é o mínimo e 5 o máximo, inclusive em Facilidade.",
    deOndeVem: "Notas dadas por você em cada linha; o cálculo é automático.",
    termos: ["outros-ice", "quick-win"],
  },
  "outros.quick-wins.envio": {
    titulo: "Situação da sua resposta",
    oQueE: "Mostra quantas das 10 linhas você já usou e se a resposta está em rascunho ou foi enviada, com a data e a hora do envio.",
    comoLer: "Só linhas com “Iniciativa” preenchida entram no envio; elas precisam de Justificativa e das três notas ICE. “Tem custo?” e o valor são opcionais. Linhas vazias são ignoradas e, se você esvaziar uma linha já salva, ela é cancelada. Depois de enviar, você pode editar e reenviar enquanto o ciclo estiver aberto; ciclo fechado ou arquivado fica só para leitura.",
    deOndeVem: "Cada líder cadastrado responde o próprio formulário. “Salvar rascunho” guarda sem enviar; “Enviar” registra a resposta.",
    termos: ["quick-win", "outros-ciclo-quick-wins"],
  },
  "outros.quick-wins.lideres-responderam": {
    titulo: "Líderes que responderam",
    oQueE: "Percentual dos líderes ativos (dentro dos filtros escolhidos) que enviaram a resposta no ciclo.",
    comoLer: "Só conta resposta enviada; rascunho não conta. Mudar os filtros de ano, cadeira, cargo ou líder muda tanto o número de líderes quanto o de respostas.",
    deOndeVem: "Líderes ativos cadastrados em Administração e respostas enviadas no ciclo do ano escolhido.",
    termos: ["quick-win"],
  },
  "outros.quick-wins.iniciativas": {
    titulo: "Iniciativas",
    oQueE: "Quantidade de iniciativas enviadas que aparecem na tabela, depois dos filtros.",
    comoLer: "Não conta itens cancelados nem rascunhos. O filtro “Tem custo” também reduz este número.",
    deOndeVem: "Iniciativas das respostas enviadas, por ano do ciclo.",
    termos: ["quick-win"],
  },
  "outros.quick-wins.com-custo": {
    titulo: "Com custo",
    oQueE: "Percentual das iniciativas em que o líder marcou “Tem custo? Sim”.",
    comoLer: "Iniciativas em que “Tem custo?” ficou em branco (—) não contam como Sim, mas entram no total usado na divisão.",
    deOndeVem: "Campo “Tem custo?” preenchido pelos líderes.",
  },
  "outros.quick-wins.ice-medio": {
    titulo: "ICE médio",
    oQueE: "Média do ICE das iniciativas que têm as três notas preenchidas.",
    comoLer: "Escala de 1 a 5, com uma casa decimal. Use para comparar ciclos ou áreas, não para julgar uma iniciativa isolada. Traço (—) quando ainda não há nenhuma nota completa.",
    deOndeVem: "Média das notas Impacto, Confiança e Facilidade dos líderes.",
    termos: ["outros-ice"],
  },
  "outros.quick-wins.ranking": {
    titulo: "Ranking por ICE",
    oQueE: "As 15 iniciativas de maior ICE entre as enviadas, com o líder que a propôs.",
    comoLer: "A barra e o selo mostram o ICE (de 1 a 5). Iniciativas sem as três notas ficam fora do ranking. Os filtros da página também valem aqui.",
    deOndeVem: "Iniciativas enviadas e notas dadas pelos próprios líderes.",
    termos: ["outros-ice", "quick-win"],
  },
  "outros.quick-wins.tabela-ice": {
    titulo: "Colunas I, C, F e ICE",
    oQueE: "I = Impacto, C = Confiança e F = Facilidade, as três notas de 1 a 5 dadas pelo líder; ICE é a média delas.",
    comoLer: "Clique em “ICE” para alternar entre ordenar do maior para o menor ICE e ordenar na ordem original. Itens sem as três notas ficam no fim quando ordenados.",
    deOndeVem: "Notas dos líderes nas respostas enviadas. O botão “Exportar CSV” leva a tabela, já com os filtros, para uma planilha.",
    termos: ["outros-ice"],
  },
  "outros.quick-wins.ciclos": {
    titulo: "Ciclos anuais",
    oQueE: "Um ciclo é o período do ano em que as lideranças registram suas iniciativas de quick wins.",
    comoLer: "Situações: rascunho (criado, ainda fechado aos líderes), aberto (líderes podem responder), fechado (respostas somente leitura) e arquivado. Os botões Abrir, Fechar e Arquivar mudam a situação, e Abrir e Fechar pedem confirmação. Os itens nunca são apagados.",
    deOndeVem: "Cadastro de ciclos mantido pela Governança. A data de fechamento é usada como prazo no convite por e-mail. Cada ciclo guarda um limite de investimento em reais, que classifica a iniciativa como quick win ou iniciativa maior; o prazo máximo em dias fica só guardado, como referência.",
    termos: ["outros-ciclo-quick-wins", "governanca"],
  },
  "outros.quick-wins.lideres": {
    titulo: "Líderes cadastrados",
    oQueE: "Lista das pessoas autorizadas a responder o Quick Wins, com cargo e cadeira.",
    comoLer: "Cada líder ativo entra com o e-mail corporativo e responde só o próprio formulário. “1º login: Aguardando” significa que a pessoa ainda não entrou. “Revisar” indica cadastro que precisa de conferência. Desativar tira a pessoa do ciclo sem apagar o histórico.",
    deOndeVem: "Cadastro da Governança. O vínculo com a conta é feito pelo e-mail verificado no primeiro acesso.",
    termos: ["cadeira", "governanca"],
  },
  "outros.quick-wins.convite": {
    titulo: "Convite por e-mail",
    oQueE: "Envio do convite com o link direto para o formulário aos líderes da lista, pela Governança.",
    comoLer: "Faça primeiro um teste para até 5 e-mails. “Enviar convite para a lista” manda uma vez por pessoa em cada ciclo aberto; quem já recebeu não recebe de novo.",
    deOndeVem: "O texto é fixo e o prazo é a data de fechamento do ciclo aberto. O link abre só o formulário, sem menu do app.",
    termos: ["outros-ciclo-quick-wins"],
  },
  "outros.quick-wins.lista-envio": {
    titulo: "Envio Quick Wins",
    oQueE: "Lista curada de quem recebe o convite por e-mail neste ciclo.",
    comoLer: "Situação: “Recebeu” (já convidado neste ciclo), “Pendente” (será convidado) ou “Não é líder ativo” (recebe o e-mail, mas não consegue abrir o formulário até ser cadastrado em Líderes). Desligar “Envia” tira a pessoa do envio sem apagá-la.",
    deOndeVem: "Lista mantida pela Governança; os e-mails vêm de cadastro conferido. Pessoas podem ser convidadas uma a uma pelo botão da linha.",
    termos: ["outros-ciclo-quick-wins"],
  },
};

/** "Sobre esta página": chave = caminho da rota, ou "caminho?aba=<id>" para uma aba. */
export const PAGINAS_OUTROS: Record<string, PaginaAjuda> = {
  "/glossario": {
    resumo: "Os termos usados nas telas do app, explicados na linguagem da LM: os do método de gestão (Dia D, dia único, FCA, farol...) e os próprios de cada área.",
    comoUsar: [
      "Digite na busca parte do termo, sigla ou palavra da definição (não precisa de acento).",
      "Os links \"Ver no glossário\" dos ícones ? das telas trazem direto para o termo, que fica destacado.",
    ],
  },
  // ───────────────────────── Desejos dos Sócios ─────────────────────────
  "/socios/formulario": {
    resumo: "Formulário em que cada sócio registra o que deseja para 2027: rumo estratégico, caixa e sociedade, prioridades, linhas vermelhas, diretrizes e projetos.",
    comoUsar: [
      "Percorra as 6 etapas pelos botões numerados ou por Voltar e Próximo; o rascunho é salvo sozinho.",
      "Escolha uma opção em todas as perguntas, confirme a ordem de “Onde investir R$ 1 mi” e escreva pelo menos 1 diretriz.",
      "Na etapa 5, confira o seu posicionamento, as escolhas, as tensões e os objetivos sugeridos; use isso para ajustar respostas.",
      "Na etapa 6, clique em Enviar. Você pode editar e reenviar até o prazo.",
    ],
    quemVe: "Só os sócios cadastrados como respondentes preenchem; o conteúdo é confidencial. Quem tem permissão de consolidado abre o formulário em modo prévia, sem salvar nem enviar. Outros perfis, inclusive administradores sem essa permissão, não têm acesso. Cada sócio também pode usar um link pessoal, sem senha.",
    termos: ["desejos-dos-socios", "outros-motor-1-motor-2", "outros-trade-off", "outros-linha-vermelha"],
  },
  "/socios/consolidado": {
    resumo: "Visão que reúne as respostas de todos os sócios lado a lado para mostrar onde há alinhamento e onde há divergência.",
    comoUsar: [
      "Veja a situação de cada sócio e use Reabrir (com a data limite) quando um sócio precisar editar depois do prazo.",
      "Use os links de acesso para enviar o formulário a cada sócio.",
      "Compare as réguas de eixos, o mapa de divergências e as linhas vermelhas para achar os pontos a conversar.",
      "Use “Exportar CSV” para levar a comparação a uma planilha.",
    ],
    quemVe: "Somente quem tem permissão de consolidado. O conteúdo é confidencial e inclui dados sobre distribuição de lucros; não é aberto a outros perfis, inclusive administradores sem essa permissão.",
    termos: ["desejos-dos-socios", "outros-trade-off", "outros-linha-vermelha"],
  },
  "/socios/insights": {
    resumo: "Catálogo dos desejos dos sócios já registrados, com origem, dono proposto, prazo e custo e o status de tratamento de cada um.",
    comoUsar: [
      "Busque por texto ou filtre por origem e status.",
      "Clique numa linha para abrir a ficha completa do desejo e navegue pelos botões de anterior e próximo.",
      "Nos textos, clique nos códigos D-nnn ou DS-nn para abrir a decisão ou o desejo citado.",
    ],
    quemVe: "Mesma permissão da visão consolidada dos Desejos dos Sócios; a tela é somente leitura.",
    termos: ["desejos-dos-socios"],
  },

  // ───────────────────────── Pré-Offsite ─────────────────────────
  "/pre-offsite": {
    resumo: "Formulário que cada diretor responde antes do off-site para registrar a visão da sua área: cadeia estratégica, indicadores, diretrizes, projetos, produtos, riscos e decisões.",
    comoUsar: [
      "Leia a Abertura (tese, materiais de apoio e mandato da sua cadeira) e avance pelos blocos nos botões do topo ou em Próxima.",
      "Acompanhe o percentual de cada etapa e clique nos itens “Faltam” para ir até eles.",
      "O rascunho é salvo sozinho; use “Salvar agora” quando quiser.",
      "Em “Revisar tudo”, confira as respostas e clique em Enviar respostas.",
    ],
    quemVe: "Cada diretor vê e edita só a própria resposta, ligada à sua cadeira. Administradores do Pré-Offsite usam “Visualizar como” para ver a estrutura do formulário de cada diretor, em somente leitura, sem carregar respostas de outros. Dados individuais como lideranças nominativas (0.2) ficam restritos aos administradores.",
    termos: ["pre-offsite", "excom", "cea", "indicador", "bsc"],
  },
  "/pre-offsite/consolidado": {
    resumo: "Painel dos administradores com as respostas de todos os diretores: quem respondeu, quanto falta e as respostas organizadas por assunto.",
    comoUsar: [
      "Na tabela, acompanhe situação, conclusão e última alteração de cada diretor; clique no nome para abrir o formulário dele em leitura.",
      "Use Reabrir para devolver uma resposta enviada ao diretor.",
      "Troque as abas para ver diretrizes, projetos e produtos, propostas e custos, lideranças, Bloco 0, por pergunta ou por diretor.",
      "Use “Exportar tudo em Excel” para levar tudo a uma planilha.",
    ],
    quemVe: "Somente administradores do Pré-Offsite. Contém respostas individuais e avaliações nominativas; não compartilhe fora do grupo autorizado.",
    termos: ["pre-offsite", "backlog-estrategico"],
  },
  "/pre-offsite/configuracao": {
    resumo: "Área dos administradores para definir o prazo, editar o formulário e anexar os materiais de apoio e os mandatos que os diretores veem.",
    comoUsar: [
      "Defina o prazo de resposta e clique em Salvar prazo.",
      "No Editor do formulário, mude textos e perguntas, salve o rascunho, pré-visualize e só então publique.",
      "Anexe materiais para todas as diretorias ou o mandato de uma cadeira específica, incluindo o material em destaque da abertura.",
    ],
    quemVe: "Somente administradores do Pré-Offsite. Os diretores só veem o que for publicado.",
    termos: ["pre-offsite"],
  },
  "/pre-offsite/anexo": {
    resumo: "Roteiro para quem conduz a discussão: texto de apoio, pontos de divergência de cada diretor e cruzamentos entre as respostas.",
    comoUsar: [
      "Leia o texto de condução e abra o diretor desejado para ver seus pontos de divergência.",
      "Confira os cruzamentos para achar propostas duplicadas, objetivos sem iniciativa e dependências entre áreas.",
    ],
    quemVe: "Somente administradores do Pré-Offsite. As seções trazem respostas individuais; use só na condução.",
    termos: ["pre-offsite"],
  },

  // ───────────────────────── Estrutura organizacional ─────────────────────────
  "/estrutura-organizacional": {
    resumo: "Reúne quem faz o quê na LM: cadastro de pessoas, organograma dos cargos, fichas estratégicas das cadeiras e, para a Governança, o raio-x dos prestadores.",
    comoUsar: [
      "Base organizacional: cadastro oficial de pessoas, cadeiras e cargos, com revisão de correspondências de nomes.",
      "Organograma atualizado: árvore dos cargos reais, com ficha de cada um.",
      "Fichas estratégicas: árvore e tabela das cadeiras; use a busca e o filtro de nível e clique para abrir a ficha.",
      "Cadeiras (metas e rotina): cadastro das cadeiras usadas em metas e rotina semanal.",
      "Raio-x dos prestadores: números agregados do Fit Finder por diretoria (aparece só para quem pode ver).",
    ],
    quemVe: "Módulo fechado por padrão: abre para quem recebeu a liberação em Gestão de usuários. Quem não tem acesso ao módulo, mas é diretor, pode ler apenas a aba Base organizacional. A edição fica com quem tem permissão e, na base, com a Governança e o CEO.",
    termos: ["cadeira", "organograma", "governanca", "nivel-de-acesso"],
  },
  "/processos": {
    resumo: "Página de processos, junto da Estrutura organizacional (que é a parte de pessoas). Liga o app de estratégia ao app de processos da LM: integração, correspondência de KPIs e de diretorias com cadeiras, e divergências entre os dois.",
    comoUsar: [
      "Veja se a integração está 'Ligada' e quantos processos foram espelhados.",
      "Confira as correspondências de KPIs e de diretorias; só as confirmadas valem.",
      "Divergências aparecem só para a Governança.",
    ],
    quemVe: "Quem tem acesso ao módulo Estratégia lê, como antes no Impacto Estratégico. Só a Governança liga a integração, sincroniza e confirma correspondências.",
    termos: ["maturidade-de-processo", "cadeira", "diretoria"],
  },
  "/estrutura-organizacional?aba=base": {
    resumo: "Cadastro oficial de pessoas, cadeiras e funções/cargos que os demais módulos usam, com a revisão dos nomes escritos à mão em outros cadastros.",
    comoUsar: [
      "Use a busca e as abas Pessoas, Cadeiras e Funções / cargos para consultar.",
      "Quem pode editar cria e altera cadastros e revisa em “Correspondências de nomes” (aprovar ou rejeitar em lote).",
      "A aba “Histórico e auditoria” mostra as vigências e as alterações.",
    ],
    quemVe: "Leitura para quem tem acesso à tela; edição, correspondências e auditoria só para a Governança e o CEO.",
    termos: ["cadeira", "governanca"],
  },
  "/estrutura-organizacional?aba=organograma": {
    resumo: "Organograma dos cargos reais da LM, com ocupante e hierarquia, separado das cadeiras que carregam metas e incentivos.",
    comoUsar: [
      "Use o zoom, o recolher e expandir e o ajuste à tela para navegar.",
      "Busque por cargo ou ocupante e alterne entre árvore e lista.",
      "Clique num cargo para abrir a ficha; quem pode editar também importa a planilha do organograma.",
    ],
    quemVe: "Quem tem acesso ao módulo lê; só quem tem permissão edita.",
    termos: ["organograma", "cadeira"],
  },
  "/estrutura-organizacional?aba=fichas": {
    resumo: "Fichas estratégicas das cadeiras: missão, entregas, indicadores de rotina, processos e notas, com a hierarquia em árvore e em tabela.",
    comoUsar: [
      "Use a busca e o filtro de nível para localizar cadeiras.",
      "Clique numa cadeira (na árvore ou na tabela) para abrir a ficha.",
      "Códigos D-nnn e DS-nn nas fichas levam à decisão ou ao desejo citado, quando você tem acesso.",
    ],
    quemVe: "Quem tem acesso ao módulo lê; edita quem tem permissão de edição.",
    termos: ["cadeira", "organograma"],
  },
  "/estrutura-organizacional?aba=cadeiras": {
    resumo: "Cadastro das cadeiras usadas pelo sistema de metas e pela rotina semanal.",
    comoUsar: [
      "Consulte as cadeiras e quem as ocupa; quem tem permissão edita.",
      "A ligação entre a cadeira estratégica da ficha e a do sistema de metas fica registrada na ficha.",
    ],
    quemVe: "Quem tem acesso ao módulo; a edição segue as permissões de metas.",
    termos: ["cadeira", "diretoria"],
  },
  "/estrutura-organizacional?aba=prestadores": {
    resumo: "Números agregados dos prestadores de cada diretoria, vindos do Fit Finder: aderência ao cargo, ocupação, testes cognitivos e alocação de atividades.",
    comoUsar: [
      "Leia o card de cada diretoria; os números são da diretoria inteira, não de cada cadeira.",
      "A Governança e o CEO ligam a integração, sincronizam e confirmam os vínculos entre diretorias e cadeiras.",
    ],
    quemVe: "Governança e CEO. Diretores só veem a própria diretoria se a Governança ligar essa opção e o vínculo estiver confirmado. Grupos com menos de 3 pessoas ficam ocultos.",
    termos: ["outros-fit-finder", "diretoria", "governanca"],
  },

  // ───────────────────────── Governança e pedidos de decisão ─────────────────────────
  "/governanca/integracao": {
    resumo: "Traz para o app as ações e deliberações do sistema de Governança e liga cada nome de responsável a uma ou mais cadeiras.",
    comoUsar: [
      "Veja o resultado da última sincronização e clique em “Sincronizar agora” quando precisar atualizar na hora.",
      "Use o filtro do de-para para achar nomes “Sem cadeira”.",
      "Para cada nome, escolha a situação e as cadeiras correspondentes; as alterações são salvas na hora.",
    ],
    quemVe: "Somente administradores.",
    termos: ["governanca", "cadeira", "outros-de-para", "rotina-semanal"],
  },
  "/governanca/pedidos": {
    resumo: "Permite à Governança deixar perguntas de decisão ou aprovação presas a uma tela do app para uma pessoa responder, e acompanhar as respostas.",
    comoUsar: [
      "Clique em “Novo pedido”, escolha a tela, a pessoa, o tipo, a pergunta e as opções, e copie a mensagem para o WhatsApp.",
      "Acompanhe nas abas Abertos, Respondidos, Aplicados e Cancelados.",
      "Quando a resposta chegar pelo WhatsApp, registre-a; quando fizer o que foi decidido, marque como aplicado e ligue a uma decisão existente, se houver.",
    ],
    quemVe: "Somente a Governança. A pessoa que recebe o pedido vê o botão de resposta apenas na tela indicada e no sino de avisos.",
    termos: ["pedido-de-decisao", "governanca"],
  },

  // ───────────────────────── Acesso ─────────────────────────
  "/gestao-usuarios": {
    resumo: "Administração de quem usa o app: usuários, papéis, departamentos, acesso por módulo, projetos liberados e convites.",
    comoUsar: [
      "Busque a pessoa e clique em Gerenciar para ajustar acesso por módulo, departamento, tipo de usuário, módulos de edição e projetos.",
      "Para trazer alguém novo, use “Novo usuário” e envie o convite por e-mail ou copie o link.",
      "Crie departamentos novos no quadro de Departamentos.",
    ],
    quemVe: "Só administradores abrem esta tela. Alterar acesso por módulo, módulos de edição e criar convites é exclusivo do Admin Principal.",
    termos: ["nivel-de-acesso"],
  },
  "/minhas-permissoes": {
    resumo: "Mostra o que você pode ver e editar no app: tipo de usuário, acesso por módulo, módulos com edição e projetos liberados.",
    comoUsar: [
      "Confira o quadro de acesso por módulo para saber onde você pode apenas consultar e onde pode editar.",
      "Se faltar algum acesso, peça a um administrador.",
    ],
    quemVe: "Cada pessoa vê apenas as próprias permissões.",
    termos: ["nivel-de-acesso"],
  },

  // ───────────────────────── Quick Wins ─────────────────────────
  "/quick-wins": {
    resumo: "Cada líder registra até 10 ações rápidas e de baixo custo que trariam ganhos concretos, com justificativa e notas ICE; a Governança acompanha o conjunto.",
    comoUsar: [
      "Na aba Formulário, preencha as linhas (iniciativa, justificativa, custo e notas ICE), salve o rascunho e clique em Enviar.",
      "Você pode editar e reenviar enquanto o ciclo estiver aberto.",
      "A Governança usa as abas Painel e Administração para acompanhar e configurar.",
    ],
    quemVe: "Cada líder cadastrado vê e edita só o próprio formulário. Painel e Administração são exclusivos da Governança.",
    termos: ["quick-win", "outros-ice", "outros-ciclo-quick-wins"],
  },
  "/quick-wins?aba=formulario": {
    resumo: "Formulário de 10 linhas para registrar iniciativas rápidas, com justificativa, custo estimado e notas de Impacto, Confiança e Facilidade (ICE).",
    comoUsar: [
      "Preencha a Iniciativa e a Justificativa; informe se tem custo e dê as três notas de 1 a 5.",
      "Salve o rascunho quantas vezes quiser e envie quando estiver pronto.",
      "Reenvie se precisar mudar algo antes do fim do ciclo.",
    ],
    quemVe: "O líder vê só o próprio formulário. Administradores que não são líderes veem uma prévia em leitura.",
    termos: ["quick-win", "outros-ice", "outros-ciclo-quick-wins"],
  },
  "/quick-wins?aba=painel": {
    resumo: "Visão da Governança sobre todas as respostas enviadas: quem respondeu, quantas iniciativas, quantas têm custo, o ICE médio e o ranking.",
    comoUsar: [
      "Escolha o ano e use os filtros de cadeira, cargo, líder e custo.",
      "Clique em “ICE” na tabela para ordenar pelo maior ICE.",
      "Use “Exportar CSV” para levar a tabela filtrada a uma planilha.",
    ],
    quemVe: "Somente a Governança.",
    termos: ["quick-win", "outros-ice"],
  },
  "/quick-wins?aba=admin": {
    resumo: "Administração do Quick Wins pela Governança: ciclos anuais, convite por e-mail, lista de envio e cadastro dos líderes.",
    comoUsar: [
      "Crie o ciclo do ano, ajuste as datas e use Abrir e Fechar.",
      "Teste o convite por e-mail antes de enviar à lista; o envio é feito uma vez por pessoa em cada ciclo aberto.",
      "Cadastre e ative ou inative líderes; só e-mails corporativos são aceitos.",
    ],
    quemVe: "Somente a Governança.",
    termos: ["outros-ciclo-quick-wins", "governanca"],
  },
};

/** Termos próprios das telas deste grupo, para o Glossário (o método da LM já está em glossario.ts). */
export const TERMOS_OUTROS: TermoGlossario[] = [
  {
    id: "desejos-dos-socios",
    termo: "Desejos dos Sócios",
    definicao: "Formulário e consolidado em que os sócios registram o que desejam para 2027: rumo estratégico, caixa e sociedade, prioridades, linhas vermelhas, diretrizes e projetos. O conteúdo é confidencial e restrito aos participantes cadastrados.",
    ondeAparece: ["Desejos dos Sócios · Formulário", "Desejos dos Sócios · Consolidado", "Insights Sócios"],
  },
  {
    id: "pre-offsite",
    termo: "Pré-Offsite",
    definicao: "Formulário que cada diretor responde antes do off-site para registrar a visão da própria área. Cada diretor vê só a sua resposta; as respostas de todos são reunidas no consolidado dos administradores.",
    ondeAparece: ["Pré-Offsite 2027 · Formulário", "Pré-Offsite 2027 · Consolidado", "Backlog Estratégico (propostas pré-offsite)"],
  },
  {
    id: "excom",
    termo: "ExCom",
    sinonimos: ["Comitê Executivo"],
    definicao: "Comitê Executivo: um dos fóruns de decisão da LM, ao lado de CEA, CES, CPM, MBX, Comitê de Receita, Board e Off-site.",
    ondeAparece: ["Pré-Offsite 2027 · Rituais executivos (Bloco 0)", "Contexto e decisões"],
  },
  {
    id: "cea",
    termo: "CEA",
    sinonimos: ["Comitê de Estratégia & Alocação"],
    definicao: "Comitê de Estratégia & Alocação: um dos fóruns de decisão da LM.",
    ondeAparece: ["Pré-Offsite 2027 · Rituais executivos (Bloco 0)", "Contexto e decisões"],
  },
  {
    id: "pedido-de-decisao",
    termo: "Pedido de decisão",
    definicao: "Pergunta que a Governança prende a uma tela do app para uma pessoa responder, de decisão (com opções) ou de aprovação de entrega. Passa por Aberto, Respondido, Aplicado ou Cancelado; nunca é apagado.",
    ondeAparece: ["Governança · Pedidos de decisão", "Sino de avisos"],
  },
  {
    id: "organograma",
    termo: "Organograma",
    definicao: "O app tem dois desenhos da estrutura: a árvore das cadeiras (fichas estratégicas, onde ficam metas e incentivos) e o organograma atualizado dos cargos reais. Os dois são separados e se ligam pela cadeira do sistema de metas.",
    ondeAparece: ["Estrutura organizacional · Fichas estratégicas", "Estrutura organizacional · Organograma atualizado"],
  },
  {
    id: "nivel-de-acesso",
    termo: "Nível de acesso",
    definicao: "O que uma pessoa pode fazer em um módulo do app: Nenhum, Somente consulta, Edição dos próprios (só em OKRs) ou Consulta e edição. O Admin Principal tem acesso total. Alguns módulos são fechados por padrão e só abrem com liberação explícita.",
    ondeAparece: ["Gestão de usuários", "Minhas permissões"],
  },
  {
    id: "outros-motor-1-motor-2",
    termo: "Motor 1 × Motor 2",
    definicao: "Motor 1 é o core atual (PPG, FPG e ACLS) com as melhorias em curso. Motor 2 são as novas avenidas: Clube, centro de simulação, parcerias hospitalares, gestão em saúde e soluções financeiras.",
    ondeAparece: ["Desejos dos Sócios · Formulário (pergunta 1)", "Desejos dos Sócios · Consolidado (régua Foco no core ↔ Abrir Motor 2)"],
  },
  {
    id: "outros-linha-vermelha",
    termo: "Linha vermelha",
    definicao: "Limite que, se cruzado, faria o sócio votar contra o plano. O sócio escolhe quais valem para ele e o que faria se fossem cruzadas.",
    ondeAparece: ["Desejos dos Sócios · Formulário (item 15)", "Desejos dos Sócios · Consolidado"],
  },
  {
    id: "outros-trade-off",
    termo: "Trade-off do sócio",
    definicao: "Leitura que o app faz das respostas de um sócio: o posicionamento em três réguas, o que ele escolhe e o que deixa de lado, as tensões entre respostas e os objetivos do BSC sugeridos. É calculada na hora, não é gravada.",
    ondeAparece: ["Desejos dos Sócios · Formulário (etapa 5)", "Desejos dos Sócios · Consolidado (Ver trade-off)"],
  },
  {
    id: "outros-ice",
    termo: "ICE",
    sinonimos: ["Impacto, Confiança, Facilidade"],
    definicao: "Pontuação de uma iniciativa: média de três notas de 1 a 5, Impacto, Confiança e Facilidade, com uma casa decimal. 4,0 ou mais é alto, de 3,0 a 3,9 é médio e abaixo de 3,0 é baixo.",
    ondeAparece: ["Quick Wins · Formulário", "Quick Wins · Painel"],
  },
  {
    id: "outros-ciclo-quick-wins",
    termo: "Ciclo do Quick Wins",
    definicao: "Período anual em que as lideranças registram suas iniciativas de quick wins. Passa por rascunho, aberto, fechado e arquivado; só no ciclo aberto o líder edita e reenvia.",
    ondeAparece: ["Quick Wins · Administração"],
  },
  {
    id: "outros-fit-finder",
    termo: "Fit Finder",
    definicao: "Sistema externo cujos números agregados por diretoria (prestadores, aderência ao cargo, ocupação, testes cognitivos) são copiados para o Raio-x dos prestadores. O app não guarda dados individuais e oculta grupos com menos de 3 pessoas.",
    ondeAparece: ["Estrutura organizacional · Raio-x dos prestadores"],
  },
  {
    id: "outros-de-para",
    termo: "De-para de responsáveis",
    definicao: "Tabela que liga cada nome de responsável escrito no sistema de Governança a uma ou mais cadeiras do app. Cada nome tem uma situação: Mapeado, Sem cadeira, Coletivo (o responsável é um grupo ou comitê) ou Ignorar (o nome não entra nas somas).",
    ondeAparece: ["Governança · Integração"],
  },
];
