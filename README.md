# Dos 966 trabalhos sobre a segurança da cadeia de abastecimento de software, só 19 mencionam visualização e 4 propõem-na como contributo (OpenAlex, 2010 a 2026)

Figura em D3 para a Atividade Formativa 2, "Mapear a literatura com o OpenAlex", do módulo de Visualização de Informação, da unidade curricular Formação Avançada em Dados e Visualização Web (Doutoramento em Ciência e Tecnologia Web, Universidade Aberta e UTAD, 2026/2027). Percurso A, a visualização na área do estudante.

![Parede de pontos com os 966 trabalhos por ano, de 2010 a 2026, com os 19 que mencionam visualização na base das colunas e os 4 contributos assinalados](figura.png)

- Imagem estática, [figura.png](figura.png), com o passo 3 e tudo à vista.
- Página com a figura interativa: https://nelsonduarte.github.io/vis-af2-mapa-visualizacao/
- Figura interativa, `index.html`, aberta num navegador com ligação à Internet (o D3 7.9.2 vem do jsDelivr).

## Pergunta

Na literatura sobre a segurança da cadeia de abastecimento de software, quantos trabalhos fazem da visualização um contributo, e quantos só a usam ou a mencionam?

## O que a figura mostra

Cada ponto é um trabalho do corpus, na coluna do seu ano de publicação. O número de pontos por linha e o tamanho dos pontos dependem da altura da janela (ver "Medida", mais abaixo). Os dez anos de 2010 a 2019 (25 trabalhos, nunca mais de 4 por ano) estão juntos na primeira coluna, assinalada como "dez anos juntos"; de 2020 a 2026 há uma coluna por ano. A escala é uma só (um ponto, um trabalho), e o total de cada coluna está por cima dela. Os três números do topo são também os passos da figura.

1. **966 trabalhos.** O corpus inteiro, em cinzento. Vê-se a literatura a crescer, com 25 trabalhos de 2010 a 2019 e 638 em 2025 e 2026, dois terços do corpus. O ano de 2026 está assinalado como incompleto.
2. **19 mencionam visualização** (2,0 %). O corpus esbate-se e os 19 acendem-se na base da coluna do seu ano, todos de 2022 em diante (2, 3, 2, 2 e 10 por ano). A forma diz o papel da visualização, com um losango laranja para o contributo, um círculo azul cheio para o componente e um anel azul para a menção ou ruído.
3. **4 propõem-na como contributo** (0,4 %). Os outros 15 esbatem-se, os 4 contributos ficam com o brilho laranja e aparecem os nomes, OGMA e Risk Explorer (2022), Unravel e "Software Supply Chain Vulnerability Analysis and Visualization" (2026).

A imagem estática mostra o passo 3, com as anotações dos três passos.

## Interação e acessibilidade

- **Passos.** Clicar nos números, usar as teclas 1, 2 e 3 ou as setas sobre os botões. As transições mantêm cada ponto no seu lugar. Ao descer a página, os números ficam fixos no topo, e num ecrã estreito reduzem-se a uma fila compacta.
- **Medida.** O tamanho dos pontos e a altura das colunas calculam-se a partir da altura da janela, para que o título, os números, o gráfico e as chamadas dos 4 contributos caibam no ecrã sem descer a página; as notas finais ficam por baixo. A largura do desenho é fixa (1240 unidades) e os textos mantêm a proporção. O passo entre pontos vai de 7,6 a 11,5 unidades e cada coluna tem de 10 a 18 pontos por linha, com o mesmo tamanho de ponto em todas as colunas. Numa janela muito baixa fica o mínimo e desce-se a página, e numa janela alta o máximo impede que os pontos fiquem enormes. Ao mudar o tamanho da janela, o desenho refaz-se ao fim de 200 ms e mantém o passo em que está. Com o Edge sem interface, nas janelas de 1366 por 768, 1536 por 864 e 1920 por 1080, tudo coube sem descer a página nos passos 2 e 3, com 16, 13 e 12 pontos por linha e passos de 8,9, 10,4 e 11,5.
- **Rato.** A dica mostra o título, o ano, o tipo e o identificador do OpenAlex do ponto mais próximo e, nos 19, o papel da visualização, a razão e a base da classificação. Um clique fixa a dica.
- **Teclado.** A tecla Tab chega ao gráfico. As setas para a esquerda e para a direita percorrem os trabalhos (os 966 no passo 1 e os 19 nos passos 2 e 3), as setas para cima e para baixo mudam de ano, e as teclas Home e End vão ao primeiro e ao último. A tecla Esc fecha a dica. Cada trabalho é anunciado aos leitores de ecrã.
- **Tabelas.** Duas tabelas, uma com os trabalhos por ano e outra com os 19 trabalhos, estão sempre disponíveis para os leitores de ecrã, e o botão "Mostrar os dados em tabela" mostra-as a todos.
- **Cor e forma.** O papel não depende só da cor, porque cada um tem a sua forma (losango, círculo cheio e anel).
- **Movimento.** Com `prefers-reduced-motion`, a figura muda de passo sem animações.
- **Tema.** O tema claro é o de origem; o botão "Tema escuro" ou `?tema=escuro` mudam-no.
- **Parâmetros.** `?estado=1`, `?estado=2` e `?estado=3` abrem a figura num passo; `?estado=final` abre o passo 3 sem animações nem instruções, para a imagem estática.
- **Imagem estática.** Gerou-se com o Edge sem interface (`--headless=new`), numa janela de 1352 píxeis de largura e com escala 2 (`--force-device-scale-factor=2`), a partir de `index.html?estado=final`, no tema claro e com medida fixa (12 pontos por linha e passo de 11 unidades, que não depende da altura da janela), e cortou-se no fim do cartão.

## Ficheiros

- `index.html`, a página, com o título, os números, as notas e a fonte.
- `css/estilo.css`, as cores dos dois temas e os tipos de letra.
- `js/dados.js`, ficheiro gerado a partir de `corpus_966_obras_2026-12-18.js` (os 966 trabalhos, com o identificador do OpenAlex, o ano, o tipo e o título) e de `classificacao_e_comparacao_2026-12-18.js` (o pedido e a classificação dos 19 trabalhos, com a razão e a base de cada caso), da pasta de dados da AF2. O painel de comparação com outras literaturas não entra nesta figura.
- `js/figura.js`, o código D3 (versão 7.9.2).
- `figura.png`, a imagem estática.

A figura não faz pedidos à API do OpenAlex; os dados estão todos em `js/dados.js`.

## Pedidos à API do OpenAlex

Os pedidos fizeram-se a 17 dez 2026, e a lista dos títulos a 18 dez 2026. Funcionam sem chave, dentro do limite diário gratuito do OpenAlex, e quem tiver uma chave pessoal pode acrescentar `&api_key=<a sua chave>` a cada URL. A contagem está em `meta.count`, ou em `group_by` no primeiro pedido.

### Corpus por ano (966 trabalhos)

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&group_by=publication_year&per_page=200
```

### Lista dos trabalhos, 200 por página

Repete-se com `cursor=` igual ao `meta.next_cursor` da resposta anterior, até a lista vir vazia.

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=200&cursor=*&select=id%2Ctitle%2Cpublication_year%2Ctype
```

### Trabalhos do corpus com termo de visualização no título ou no resumo (19)

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id
```

### Trabalhos do corpus com resumo (863)

```
https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2010-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook%2Chas_abstract%3Atrue&per_page=1&select=id
```

### Termos de comparação citados no texto do fórum (não entram na figura)

No texto que acompanha a figura, a parte do corpus com termo de visualização compara-se com a da cibersegurança e a da informática, de 2020 a 2026, com os mesmos tipos de trabalho e os mesmos termos de visualização (com termo de visualização, de um total). A informática é o campo do tópico principal, que o OpenAlex atribui por classificação automática.

- Este corpus, 19 de 941
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%22software+supply+chain%22+AND+%28security+OR+secure+OR+attack+OR+vulnerability+OR+malicious+OR+compromise+OR+threat%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Informática (referência), 89744 de 3501956
  - total: `https://api.openalex.org/works?filter=primary_topic.field.id%3A17%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=primary_topic.field.id%3A17%2Ctitle_and_abstract.search%3A%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
- Cibersegurança, 2695 de 120153
  - total: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22cybersecurity%22+OR+%22cyber+security%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`
  - com termo de visualização: `https://api.openalex.org/works?filter=title_and_abstract.search%3A%28%22cybersecurity%22+OR+%22cyber+security%22%29+AND+%28visualization+OR+visualisation+OR+visualize+OR+visualise+OR+dashboard+OR+dashboards+OR+%22visual+analytics%22%29%2Cpublication_year%3A2020-2026%2Ctype%3Aarticle%7Cconference-paper%7Creview%7Cbook-chapter%7Cbook&per_page=1&select=id`

## Corpus

- Artigos, comunicações em conferência, revisões, capítulos e livros, de 2010 a 2026, com "software supply chain" e um termo de segurança (security, secure, attack, vulnerability, malicious, compromise ou threat) no título ou no resumo. Ficam de fora as pré-publicações, as teses, os relatórios e os conjuntos de dados.
- A 18 dez 2026, o mesmo filtro devolvia 971 trabalhos. Os 5 a mais são de 2026 e têm `created_date` de 18 dez (W7252674440, W7252676319, W7252694426, W7252696995 e W7252721321); ficaram de fora para o corpus ser o de 17 dez. As contagens por ano e por tipo dos 966 restantes coincidem com as de 17 dez.
- Os termos de visualização, procurados no título ou no resumo, são visualization, visualisation, visualize, visualise, dashboard, dashboards e "visual analytics".

## Classificação

Os 19 trabalhos com termo de visualização classificaram-se pela leitura do título e do resumo, com três critérios.

- **Contributo** (4), quando a visualização é o que o trabalho propõe.
- **Componente** (9), quando a visualização é uma parte de uma ferramenta, de um método ou da apresentação dos resultados, mas o contributo é outro.
- **Menção ou ruído** (6), quando a palavra aparece noutro sentido (tornar visível, um dashboard como sistema-alvo) ou o trabalho não é da área. A forma é a mesma, mas a dica e a tabela distinguem as 3 menções, trabalhos da área, dos 3 casos de ruído, trabalhos fora da área.

Há duas exceções à leitura pelo resumo do OpenAlex.

- "Software Supply Chain Vulnerability Analysis and Visualization" (W7196952943, doi:10.1007/978-3-032-27754-1_31) não tem resumo no OpenAlex nem no Crossref. Classificou-se como contributo pelo resumo da página da editora (Springer), consultada a 18 dez 2026, que descreve um método para visualizar padrões de ataque a partir de dados históricos e para melhorar a visualização das ferramentas do npm audit.
- "Delta Security Certification for Software Supply Chains" (W4386918922, doi:10.1109/MSEC.2023.3311464) classificou-se como componente pelo texto integral. A visualização só aparece no resumo de abertura (p. 24); as perguntas de investigação (p. 25) e a experiência com 69 estudantes de mestrado e seis profissionais (p. 31) tratam da automatização da certificação incremental.

A dica e a tabela para leitores de ecrã indicam a base da classificação de cada trabalho.

## Forma e cores

- **Forma.** Uma parede de pontos (gráfico de unidades), com uma coluna por ano de 2020 a 2026 e uma só coluna para 2010 a 2019. Juntar a primeira década deixa as colunas mais largas e a de 2026 mais baixa, para a figura caber no ecrã com os números do topo; a tabela por ano mantém o valor de cada ano. Os 19 ficam na base da coluna do seu ano, ordenados por papel, para se compararem de ano para ano sem mudar a escala. Não há eixo vertical, porque cada ponto é um trabalho e os totais estão escritos por cima das colunas.
- **Ênfase.** O corpus é cinzento (`#8a8a8a` no tema claro, `#9c9c9c` no escuro) e esbate-se nos passos 2 e 3. Os 4 contributos têm a cor quente, e os outros 15 a cor fria. O brilho por baixo dos pontos de cor é só ênfase e não codifica nenhum valor.
- **Paleta.** Tema escuro, laranja `#e76624` e azul `#338ced` sobre `#191919`; tema claro, laranja `#e0591a`, azul `#257de0` e cinzento `#8a8a8a` sobre `#ffffff`. As duas cores validaram-se para a banda de luminosidade, o croma, a separação sob protanopia e deuteranopia e o contraste com o fundo. No tema escuro passam todas as verificações (separação mínima de 27,5 sob protanopia, 33,3 com visão normal, contraste de pelo menos 3:1). No tema claro também passam todas (separação mínima de 27,3 sob protanopia, 34,0 com visão normal), e o contraste com o fundo é de 3,74:1 no laranja, 4,13:1 no azul e 3,44:1 no cinzento, acima do mínimo de 3:1 para elementos gráficos (WCAG 2.2, critério 1.4.11). Nos passos 2 e 3, os pontos cinzentos esbatem-se de propósito, para ficarem em segundo plano.

## Limites

- Mencionar visualização não é o mesmo que estudá-la.
- Há 103 trabalhos sem resumo no OpenAlex, que só entram pelo título.
- Há obras registadas mais de uma vez, e 9 pares de trabalhos têm o mesmo título (por exemplo, a comunicação e o artigo) e não se fundiram.
- O ano de 2026 está incompleto, e a indexação tem atraso.
- A classificação dos papéis assenta no título e no resumo; só um trabalho se leu no texto integral, e um outro classificou-se pelo resumo da página da editora.
- A primeira coluna junta dez anos (2010 a 2019), e a sua altura não se compara com a de um só ano.
- A figura precisa de ligação à Internet para carregar o D3. Num ecrã estreito, encolhe com a largura e o texto do gráfico fica pequeno.

## Licença

Os dados vêm do OpenAlex e estão sob a licença CC0 (domínio público).

Autor: Nelson Duarte.
