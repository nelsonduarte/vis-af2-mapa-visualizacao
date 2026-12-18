// Dados da AF2 do módulo VIS (FADVW, UAb): a visualização na literatura sobre a segurança da
// cadeia de abastecimento de software. A lista dos 966 trabalhos está em obras.js.

const PEDIDO = {
  data: "17 dez 2026",
  filtro: 'title_and_abstract.search:"software supply chain" AND (security OR secure OR attack OR vulnerability OR malicious OR compromise OR threat),publication_year:2010-2026,type:article|conference-paper|review|book-chapter|book',
  termosVisualizacao: 'visualization OR visualisation OR visualize OR visualise OR dashboard OR dashboards OR "visual analytics"',
  semResumo: 103,          // trabalhos do corpus sem resumo no OpenAlex (863 com resumo, pedido de 17 dez)
  paresTitulosIguais: 9,   // pares de trabalhos com o mesmo título na lista de 18 dez (não se fundiram)
  anoIncompleto: 2026
};

// Tipos de trabalho do OpenAlex
const TIPOS = {
  "article": "artigo",
  "conference-paper": "comunicação em conferência",
  "review": "revisão",
  "book-chapter": "capítulo de livro",
  "book": "livro"
};

// Papéis da visualização, do mais central para o menos central. A cor é uma rampa de um só tom,
// porque a ordem tem significado (mais escuro, mais central). A menção e o ruído partilham a cor
// e distinguem-se só no texto (dica e tabela).
const PAPEIS = [
  { id: "contributo", nome: "Contributo", desc: "a visualização é o que o trabalho propõe", cor: "--papel-contributo" },
  { id: "componente", nome: "Componente", desc: "parte de uma ferramenta, de um método ou dos resultados", cor: "--papel-componente" },
  { id: "mencao", nome: "Menção ou ruído", desc: "a palavra noutro sentido, ou trabalho fora da área", cor: "--papel-mencao",
    sub: "Menção, trabalho da área; ruído, trabalho fora da área. Distinguem-se na dica e na tabela." }
];
const DETALHES = {
  mencao: "menção (trabalho da área, com a palavra noutro sentido ou de passagem)",
  ruido: "ruído (trabalho fora da área)"
};

// Base de cada classificação
const BASES = {
  resumo: "título e resumo no OpenAlex",
  texto: "texto integral (IEEE Security & Privacy, acesso aberto)",
  editora: "resumo da página da editora (Springer), consultada a 18 dez 2026, porque não está no OpenAlex nem no Crossref"
};

// Classificação dos 19 trabalhos com um termo de visualização (decisões de 17 e 18 dez 2026).
// A razão resume o que o texto diz do papel da visualização. Sem "base", a base é o resumo no OpenAlex.
const CLASSIFICACAO = {
  "W4300487691": { papel: "contributo", razao: "Ferramenta de visualização para comparar os resultados de vários analisadores de segurança de contentores" },
  "W4308562662": { papel: "contributo", razao: "Ferramenta de visualização para explorar a taxonomia dos vetores de ataque" },
  "W4389274384": { papel: "componente", razao: "A visualização de eventos serve para validar o modelo de ameaças" },
  "W4386918922": { papel: "componente", base: "texto", razao: "Ferramenta para automatizar a certificação incremental; a visualização só aparece no resumo de abertura (p. 24), e as perguntas de investigação (p. 25) e a experiência com utilizadores (p. 31) tratam da automatização" },
  "W4365809882": { papel: "mencao", detalhe: "mencao", razao: "Trata de tornar visíveis os componentes (transparência); o resumo não fala de visualização" },
  "W4404440447": { papel: "mencao", detalhe: "mencao", razao: "\"Visualization data\" no sentido de dados que tornam os componentes visíveis" },
  "W4396758731": { papel: "componente", razao: "Mostra os fluxos de código no IDE para apoiar a análise manual" },
  "W7115012296": { papel: "mencao", detalhe: "ruido", razao: "Estratégia de proteção eleitoral; a palavra surge numa lista de palavras-chave" },
  "W4413868284": { papel: "componente", razao: "Aplicação web com visualizações para apresentar as previsões" },
  "W7164575945": { papel: "mencao", detalhe: "mencao", razao: "Os dashboards de monitorização são o que se quer ultrapassar" },
  "W7213416634": { papel: "componente", razao: "O DefectDojo reúne e mostra as vulnerabilidades encontradas" },
  "W7204002823": { papel: "mencao", detalhe: "ruido", razao: "Guia de engenharia de dados; a visualização é referida de passagem" },
  "W7242338264": { papel: "componente", razao: "Os resultados saem em dashboards web e relatórios" },
  "W4416966474": { papel: "componente", razao: "Plataforma com dashboard para analisar pacotes de vários ecossistemas; tem estudo com utilizadores" },
  "W7160661699": { papel: "mencao", detalhe: "ruido", razao: "O dashboard é o sistema-alvo de um teste de intrusão" },
  "W7196952943": { papel: "contributo", base: "editora", razao: "Método para visualizar padrões de ataque a partir de dados históricos, que melhora a visualização das ferramentas do npm audit" },
  "W7134007348": { papel: "componente", razao: "Visualiza as relações causais entre desafios para apresentar os resultados" },
  "W7225650075": { papel: "contributo", razao: "Ferramenta com três visualizações das dependências das GitHub Actions" },
  "W7164030621": { papel: "componente", razao: "Grafo de conhecimento; a visualização é uma das capacidades demonstradas" }
};

// Painel de comparação (pedidos de 17 dez 2026): a parte dos trabalhos de cada literatura que tem um
// termo de visualização no título ou no resumo, de 2020 a 2026, com os mesmos tipos de trabalho.
// São contagens brutas das pesquisas, sem classificação. A informática desenha-se como linha de referência.
const COMPARACAO = [
  { id: "ssc", nome: "Este corpus, segurança da cadeia de abastecimento de software", expressao: '"software supply chain" AND (security OR secure OR attack OR vulnerability OR malicious OR compromise OR threat)', com: 19, total: 941, destaque: true },
  { id: "informatica", nome: "Informática", expressao: "primary_topic.field.id:17 (Computer Science, classificação automática do OpenAlex)", com: 89744, total: 3501956, referencia: true },
  { id: "cybersecurity", nome: "Cibersegurança", expressao: '"cybersecurity" OR "cyber security"', com: 2695, total: 120153 },
  { id: "intrusoes", nome: "Deteção de intrusões", expressao: '"intrusion detection"', com: 888, total: 42617 },
  { id: "vulnerabilidades", nome: "Vulnerabilidades de software", expressao: '"software vulnerability" OR "software vulnerabilities"', com: 51, total: 2358 },
  { id: "malware", nome: "Malware", expressao: "malware", com: 798, total: 24913 },
  { id: "gestao-vuln", nome: "Gestão de vulnerabilidades", expressao: '"vulnerability management"', com: 45, total: 1104 },
  { id: "threat-intel", nome: "Threat intelligence", expressao: '"threat intelligence"', com: 320, total: 6530 },
  { id: "open-source", nome: "\"Open source\" com dependências", expressao: '("open source" OR "open-source") AND (dependency OR dependencies)', com: 206, total: 3030 },
  { id: "learning-analytics", nome: "Learning analytics (exemplo dos docentes)", expressao: '"learning analytics"', com: 1775, total: 12865 }
];
