# Dos 966 trabalhos sobre a segurança da cadeia de abastecimento de software, 19 mencionam visualização e 4 propõem-na como contributo (OpenAlex, 2010-2026)

Figura em D3 para a Atividade Formativa 2, "Mapear a literatura com o OpenAlex", do módulo de Visualização de Informação, da unidade curricular Formação Avançada em Dados e Visualização Web (Doutoramento em Ciência e Tecnologia Web, Universidade Aberta e UTAD, 2026/2027). Percurso A, a visualização na área do estudante.

![Trabalhos por ano, com e sem termo de visualização, e parte dos trabalhos que mencionam visualização noutras literaturas](figura.png)

- Página com a figura interativa: https://nelsonduarte.github.io/vis-af2-mapa-visualizacao/
- Imagem estática: [figura.png](figura.png)
- Figura interativa: `index.html`, aberta num navegador com ligação à Internet (o D3 vem do jsDelivr).

## Pergunta

Na literatura sobre a segurança da cadeia de abastecimento de software, quantos trabalhos fazem da visualização um contributo, e quantos só a usam ou a mencionam?

## Ficheiros

- `index.html`: a página, com o título, as notas e a fonte.
- `css/estilo.css`: as cores e os tipos de letra.
- `js/obras.js`: os 966 trabalhos do corpus (identificador do OpenAlex, ano, tipo e título), gerado a partir da API.
- `js/dados.js`: a classificação dos 19 trabalhos com termo de visualização, com a razão e a base de cada caso, e o painel de comparação.
- `js/figura.js`: o código D3 (versão 7.9.2) que desenha o gráfico de pontos, o painel e as tabelas para leitores de ecrã.

## Pedidos à API do OpenAlex

Os pedidos fizeram-se a 17 dez 2026, e a lista dos títulos a 18 dez 2026. Para os repetir, basta acrescentar `&api_key=<a sua chave>` a cada URL. A contagem está em `meta.count` (ou em `group_by`, no primeiro pedido).

Corpus por ano (966 trabalhos):

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&group_by=publication_year&per_page=200
```

Lista dos trabalhos, 200 por página. Repete-se com `cursor=` igual ao `meta.next_cursor` da resposta anterior, até a lista vir vazia:

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=200&cursor=*&select=id%2Ctitle%2Cpublication_year%2Ctype
```

Trabalhos do corpus com termo de visualização no título ou no resumo (19) e trabalhos do corpus com resumo (863):

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook%2Chas_abstract%3Atrue&per_page=1&select=id
```

Painel de comparação, 2020-2026, os mesmos tipos de trabalho e os mesmos termos de visualização (com termo de visualização, de um total):

- Este corpus, 19 de 941
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Informática (referência), 89744 de 3501956
  - total: `https://api.openalex.org/works?filter=primary_topic.field.id%3A17%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=primary_topic.field.id%3A17%2Ctitle_and_abstract.search%3A%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Cibersegurança, 2695 de 120153
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22cybersecurity%22+OR+%22cyber+security%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22cybersecurity%22+OR+%22cyber+security%22%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Deteção de intrusões, 888 de 42617
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22intrusion+detection%22%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22intrusion+detection%22+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Vulnerabilidades de software, 51 de 2358
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22software+vulnerability%22+OR+%22software+vulnerabilities%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22software+vulnerability%22+OR+%22software+vulnerabilities%22%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Malware, 798 de 24913
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3Amalware%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3Amalware+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Gestão de vulnerabilidades, 45 de 1104
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22vulnerability+management%22%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22vulnerability+management%22+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Threat intelligence, 320 de 6530
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22threat+intelligence%22%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22threat+intelligence%22+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- "Open source" com dependências, 206 de 3030
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22open+source%22+OR+%22open-source%22%29+AND+%28dependency+OR+dependencies%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22open+source%22+OR+%22open-source%22%29+AND+%28dependency+OR+dependencies%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Learning analytics, 1775 de 12865
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22learning+analytics%22%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22learning+analytics%22+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`

## Corpus

- Artigos, comunicações em conferência, revisões, capítulos e livros, de 2010 a 2026, com "software supply chain" e um termo de segurança (security, secure, attack, vulnerability, malicious, compromise ou threat) no título ou no resumo. Ficam de fora as pré-publicações, as teses, os relatórios e os conjuntos de dados.
- A 18 dez 2026, o mesmo filtro devolvia 971 trabalhos. Os 5 a mais são de 2026 e têm `created_date` de 18 dez (W7252674440, W7252676319, W7252694426, W7252696995 e W7252721321); ficaram de fora para o corpus ser o de 17 dez. As contagens por ano e por tipo dos 966 restantes coincidem com as de 17 dez.
- Termos de visualização: visualization, visualisation, visualize, visualise, dashboard, dashboards e "visual analytics".

## Classificação

Os 19 trabalhos com termo de visualização classificaram-se pela leitura do título e do resumo, com três critérios:

- **Contributo:** a visualização é o que o trabalho propõe (4).
- **Componente:** a visualização é uma parte de uma ferramenta, de um método ou da apresentação dos resultados, mas o contributo é outro (9).
- **Menção ou ruído:** a palavra aparece noutro sentido (tornar visível, um dashboard como sistema-alvo) ou o trabalho não é da área (6). A cor é a mesma, mas a dica e a tabela distinguem as 3 menções, trabalhos da área (os dois da NTT e o Agentic AIOps), dos 3 casos de ruído, trabalhos fora da área (Bouclier Cognitif 2027, Engineering the Intelligent Enterprise e a avaliação do TIF Dashboard).

Há duas exceções à leitura pelo resumo do OpenAlex:

- "Software Supply Chain Vulnerability Analysis and Visualization" (W7196952943, doi:10.1007/978-3-032-27754-1_31) não tem resumo no OpenAlex nem no Crossref. Classificou-se como contributo pelo resumo da página da editora (Springer), consultada a 18 dez 2026, que descreve um método para visualizar padrões de ataque a partir de dados históricos e para melhorar a visualização das ferramentas do npm audit.
- "Delta Security Certification for Software Supply Chains" (W4386918922, doi:10.1109/MSEC.2023.3311464) classificou-se como componente pelo texto integral. A visualização só aparece no resumo de abertura (p. 24); as perguntas de investigação (p. 25) e a experiência com 69 estudantes de mestrado e seis profissionais (p. 31) tratam da automatização da certificação incremental.

A dica e a tabela para leitores de ecrã indicam a base da classificação de cada trabalho.

## Forma e cores

- Um ponto por trabalho, em colunas de cinco por ano. Os trabalhos sem termo de visualização sobem a partir da linha de base, e os que têm um termo descem abaixo dela, com a mesma unidade, para os 19 se verem sem mudar a escala.
- Os três papéis estão ordenados (do mais central ao menos central) e usam uma rampa de um só tom, `#0e3d7e`, `#2370cd` e `#6aabf1`, validada como rampa ordinal. O cinzento do corpus, `#cfcfcf`, afasta-se do azul mais claro.
- O painel é um gráfico à parte, com um só eixo; a informática é a linha de referência tracejada, e o corpus é a barra escura.
- O rato mostra o título do ponto mais próximo, até 10 px de distância, e um clique fixa a dica. A tecla Tab percorre os 19 trabalhos com termo de visualização e as barras do painel; as setas percorrem todos os trabalhos; a tecla Esc esconde a dica. As mesmas contagens estão em três tabelas para leitores de ecrã.

## Limites

- Mencionar visualização não é o mesmo que estudá-la.
- 103 dos 966 trabalhos não têm resumo no OpenAlex e só entram pelo título.
- Há obras registadas mais de uma vez, e 9 pares de trabalhos têm o mesmo título (por exemplo, a comunicação e o artigo) e não se fundiram.
- A informática, no painel, é o campo do tópico principal, que o OpenAlex atribui por classificação automática; o corpus e as outras literaturas vêm de pesquisas no título e no resumo.
- 2026 está incompleto, e a indexação tem atraso.
- A classificação dos papéis assenta no título e no resumo; só um trabalho se leu no texto integral, e um outro classificou-se pelo resumo da página da editora.

Autor: Nelson Duarte.
