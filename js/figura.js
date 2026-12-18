/* Figura da AF2 (VIS, FADVW): a visualização na literatura sobre a segurança da cadeia de
   abastecimento de software. Um ponto por trabalho, em colunas por ano (2010 a 2019 numa só
   coluna), com três passos (966, 19 e 4). O tamanho dos pontos e a altura das colunas ajustam-se à
   altura da janela. D3 7.9.2. Os dados estão em dados.js (OBRAS e CLASSIFICACAO). */
(function () {
  "use strict";

  if (typeof d3 === "undefined" || typeof OBRAS === "undefined") return;

  // ---------------------------------------------------------------- opções da página
  const params = new URLSearchParams(window.location.search);
  const raiz = document.documentElement;
  const tema = params.get("tema");
  if (tema === "claro" || tema === "escuro") raiz.dataset.tema = tema;
  const pedido = params.get("estado");
  const modoFinal = pedido === "final";
  if (modoFinal) raiz.classList.add("modo-final");
  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animar = !modoFinal && !reduzMovimento;

  // ---------------------------------------------------------------- textos
  // A frase de cada passo, em pedaços: o pedaço com "k" é o número-chave (negrito, sublinhado na cor da marca).
  const FRASES = {
    1: [["Cada ponto é um trabalho, na coluna do seu ano. De 2010 a 2019 houve 25 trabalhos; "], ["2025 e 2026 juntam 638", "cinza"], [", dois terços do corpus, e 2026 ainda não terminou."]],
    2: [["Só "], ["19 trabalhos (2,0\u00a0%)", "frio"], [" mencionam visualização no título ou no resumo, todos de 2022 em diante. Ficam na base da coluna do seu ano, e a forma de cada ponto diz o papel que a visualização tem no trabalho."]],
    3: [["Só em "], ["4 trabalhos", "destaque"], [" a visualização é o contributo, dois de 2022 e dois de 2026. Nos outros 15 é uma parte de uma ferramenta, de um método ou dos resultados (9), ou apenas uma menção ou ruído (6)."]]
  };
  const LEGENDAS = {
    1: FRASES[1].map(p => p[0]).join(""),
    2: FRASES[2].map(p => p[0]).join(""),
    3: FRASES[3].map(p => p[0]).join("")
  };
  const PASSO_NOME = { 1: "Passo 1 de 3 · O corpus", 2: "Passo 2 de 3 · A menção", 3: "Passo 3 de 3 · O contributo" };
  const PAPEL_NOME = { contributo: "Contributo", componente: "Componente", mencao: "Menção ou ruído" };
  const PAPEL_DESC = {
    contributo: "a visualização é o que o trabalho propõe",
    componente: "parte de uma ferramenta, de um método ou dos resultados",
    mencao: "a palavra noutro sentido ou de passagem, ou trabalho fora da área"
  };
  // Os quatro contributos, pela ordem em que ficam na base da coluna; os nomes curtos vêm dos títulos
  // e as descrições resumem a razão da classificação. "nivel" é a linha da chamada por baixo dos anos.
  const CHAMADAS = [
    { id: "W4300487691", nivel: 0, nome: "OGMA", desc: "Visualização para comparar analisadores de segurança de contentores" },
    { id: "W4308562662", nivel: 1, nome: "Risk Explorer", desc: "Visualização para explorar a taxonomia dos vetores de ataque" },
    { id: "W7225650075", nivel: 0, nome: "Unravel", desc: "Três visualizações das dependências das GitHub Actions" },
    { id: "W7196952943", nivel: 1, nome: "Software Supply Chain Vulnerability Analysis and Visualization", desc: "Método para visualizar padrões de ataque (classificado pelo resumo da editora)" }
  ];

  // ---------------------------------------------------------------- dados
  const ORDEM_PAPEL = { contributo: 0, componente: 1, mencao: 2 };
  const ordemChamada = new Map(CHAMADAS.map((c, i) => [c.id, i]));
  const obras = OBRAS.map(([id, ano, tipo, titulo], i) => {
    const c = CLASSIFICACAO[id];
    return {
      id, ano, tipo, titulo, ordemOriginal: i,
      papel: c ? c.papel : null,
      detalhe: c && c.detalhe ? c.detalhe : null,
      base: c ? (c.base || "resumo") : null,
      razao: c ? c.razao : null
    };
  });
  const chave = d => {
    if (!d.papel) return 100;
    let k = ORDEM_PAPEL[d.papel] * 10;
    if (d.papel === "contributo") k += ordemChamada.get(d.id) || 0;
    if (d.detalhe === "ruido") k += 1;
    return k;
  };

  // Colunas: 2010 a 2019 juntos (25 trabalhos, nenhum com mais de 4 por ano), depois um ano por coluna.
  const COLUNAS = [{ rotulo: "2010 a 2019", nota: "dez anos juntos", anos: d3.range(2010, 2020) }]
    .concat(d3.range(2020, 2027).map(a => ({ rotulo: String(a), nota: a === 2026 ? "ano incompleto" : null, anos: [a] })));
  const colunaDe = ano => ano <= 2019 ? 0 : ano - 2019;
  COLUNAS.forEach((c, k) => {
    c.k = k;
    c.lista = obras.filter(d => colunaDe(d.ano) === k)
      .sort((p, q) => p.ano - q.ano || chave(p) - chave(q) || p.ordemOriginal - q.ordemOriginal);
    c.n = c.lista.length;
    c.nVis = c.lista.filter(d => d.papel).length;
  });
  const ANOS = d3.range(2010, 2027);
  const porAno = d3.group(obras, d => d.ano);

  // ---------------------------------------------------------------- geometria (unidades do viewBox)
  // A largura do viewBox é fixa (os textos têm sempre a mesma proporção). O passo entre pontos (P) e os
  // pontos por linha (K) calculam-se a partir da altura da janela, para que o cabeçalho, os cartões,
  // o gráfico e as chamadas dos 4 contributos caibam no ecrã sem descer a página.
  const W = 1240, ML = 8, MR = 8;
  const NC = COLUNAS.length;
  const TOPO = 36;                    // por cima da coluna mais alta: o total e a nota
  const CAUDA = 118;                  // por baixo da base: anos, contagens e as duas linhas de chamadas
  const PROF = [60, 96];             // profundidade das duas linhas de chamadas abaixo da base
  const FOLGA_MIN = 12;               // espaço mínimo entre colunas
  const P_MIN = 7.6, P_MAX = 11.5;    // limites do passo: ecrãs muito baixos (aceita-se descer) e ecrãs altos
  const P_REF = 9.2;                  // passo de referência das formas (os tamanhos escalam com P / P_REF)
  const FIXO = { K: 12, P: 11 };      // a imagem estática (estado=final) tem sempre a mesma medida
  const LEDE_ALT = 186;               // a frase do passo e a legenda vão até aqui, com folga para os totais
  const maxN = d3.max(COLUNAS, c => c.n);
  const maxNLede = d3.max(COLUNAS.filter(c => c.k <= 4), c => c.n);   // colunas por baixo da frase
  const linhas = (n, k) => Math.ceil(n / k);
  const baseDe = (k, p) => Math.max(TOPO + linhas(maxN, k) * p, LEDE_ALT + linhas(maxNLede, k) * p);
  const pLargura = k => (W - ML - MR - (NC - 1) * FOLGA_MIN) / (NC * k);

  let K, P, R, F, CW, GAP, Y0, H, yL;
  const xCol = k => ML + k * (CW + GAP);
  const xMeio = k => xCol(k) + CW / 2;
  const topoCol = c => Y0 - linhas(c.n, K) * P;
  const xTotal = c => (c.n > 0 && c.n < K) ? xCol(c.k) + c.n * P / 2 : xMeio(c.k);

  const ordemTodas = [];
  COLUNAS.forEach(c => c.lista.forEach((d, i) => { d.col = c.k; d.i = i; ordemTodas.push(d); }));
  const vis = ordemTodas.filter(d => d.papel);
  const porId = new Map(obras.map(d => [d.id, d]));
  const contaPapel = d3.rollup(vis, v => v.length, d => d.papel);
  let delaunayTodas, delaunayVis;

  const contentor = d3.select("#grafico");

  function escolherGeometria() {
    if (modoFinal) return FIXO;
    const no = contentor.node();
    const s = (no.clientWidth || W) / W;
    const topo = no.getBoundingClientRect().top + window.scrollY;
    const A = (window.innerHeight - topo - 8) / s;      // altura disponível, em unidades do viewBox
    const arred = p => Math.floor(p * 20) / 20;
    let melhor = null;
    for (let k = 18; k >= 10; k--) {                    // em empate fica o K maior (figura mais baixa)
      const pAltura = Math.min((A - CAUDA - TOPO) / linhas(maxN, k), (A - CAUDA - LEDE_ALT) / linhas(maxNLede, k));
      const p = arred(Math.min(pLargura(k), pAltura, P_MAX));
      if (p >= P_MIN && (!melhor || p > melhor.P)) melhor = { K: k, P: p };
    }
    if (melhor) return melhor;
    // Ecrã muito baixo: o passo mínimo, com o K que dá a figura mais baixa (aceita-se descer a página).
    let k0 = null;
    for (let k = 10; k <= 18; k++) {
      if (pLargura(k) < P_MIN) continue;
      if (k0 === null || baseDe(k, P_MIN) < baseDe(k0, P_MIN)) k0 = k;
    }
    return { K: k0 || 16, P: P_MIN };
  }

  // ---------------------------------------------------------------- formas
  const diamante = h => `M0,${-h}L${h},0L0,${h}L${-h},0Z`;
  function desenharForma(sel, papel, f) {
    f = f || 1;
    if (papel === "contributo") sel.append("path").attr("class", "sb-contributo").attr("d", diamante(5.5 * f));
    else if (papel === "componente") sel.append("circle").attr("class", "sb-componente").attr("r", 4.4 * f);
    else sel.append("circle").attr("class", "sb-mencao").attr("r", 3.6 * f);
  }

  // ---------------------------------------------------------------- estrutura fixa
  const svg = contentor.insert("svg", ":first-child")
    .attr("role", "img")
    .attr("aria-labelledby", "svg-titulo svg-desc");
  svg.append("title").attr("id", "svg-titulo")
    .text("Os 966 trabalhos por ano, de 2010 a 2026, um ponto por trabalho");
  svg.append("desc").attr("id", "svg-desc")
    .text("De 2010 a 2019, juntos numa só coluna, há 25 trabalhos, nunca mais de 4 por ano; em 2025 há 230 e em 2026, ano incompleto, 408. " +
      "Os 19 trabalhos que mencionam visualização são todos de 2022 em diante (2, 3, 2, 2 e 10 por ano). " +
      "Em 4 a visualização é o contributo, OGMA e Risk Explorer em 2022, Unravel e Software Supply Chain Vulnerability Analysis and Visualization em 2026. " +
      "Os mesmos dados estão nas tabelas no fim da página.");

  // Brilho dos 19: um gradiente radial na cor de cada papel (só ênfase; não codifica nada novo).
  const defs = svg.append("defs");
  [["brilho-destaque", "--destaque", 0.75], ["brilho-frio", "--frio", 0.45]].forEach(([id, v, op]) => {
    const g = defs.append("radialGradient").attr("id", id);
    g.append("stop").attr("offset", "0%").style("stop-color", `var(${v})`).style("stop-opacity", op);
    g.append("stop").attr("offset", "100%").style("stop-color", `var(${v})`).style("stop-opacity", 0);
  });

  // ---------------------------------------------------------------- desenho (refaz-se quando muda a medida)
  let gDesenho = null, primeira = true;
  let halos, pontos, marcas, gContagens, chamadas, leg1, leg2, cursor, lede, ledePasso, ledeTexto;

  function construir(g) {
    K = g.K; P = g.P; F = P / P_REF; R = 3.6 * F;
    CW = K * P;
    GAP = (W - ML - MR - NC * CW) / (NC - 1);
    Y0 = baseDe(K, P);
    H = Y0 + CAUDA;
    // A frase desce para junto das primeiras colunas quando há espaço livre por cima delas.
    yL = Math.round(Math.max(0, Math.min(120, Y0 - linhas(maxNLede, K) * P - LEDE_ALT - 60)));

    ordemTodas.forEach(d => {
      d.linha = Math.floor(d.i / K);
      d.x = xCol(d.col) + (d.i % K + 0.5) * P;
      d.y = Y0 - (d.linha + 0.5) * P;
    });
    delaunayTodas = d3.Delaunay.from(ordemTodas, d => d.x, d => d.y);
    delaunayVis = d3.Delaunay.from(vis, d => d.x, d => d.y);

    svg.attr("viewBox", [0, 0, W, H]).attr("data-k", K).attr("data-p", P);
    if (gDesenho) gDesenho.remove();
    gDesenho = svg.append("g").attr("class", "desenho");

    const gEixo = gDesenho.append("g").attr("class", "eixo");
    const gHalos = gDesenho.append("g").attr("class", "halos");
    const gCorpus = gDesenho.append("g").attr("class", "corpus");
    const gDest = gDesenho.append("g").attr("class", "destaques");
    gContagens = gDesenho.append("g").attr("class", "contagens").style("opacity", 0);
    const gChamadas = gDesenho.append("g").attr("class", "chamadas");
    const gLegenda = gDesenho.append("g").attr("class", "legenda").attr("transform", `translate(${ML},${yL + 150})`);
    cursor = gDesenho.append("circle").attr("class", "cursor").attr("r", 0.82 * P).style("opacity", 0);

    // A frase de cada passo, no espaço livre por cima das primeiras colunas (escala com a figura).
    const fo = gDesenho.append("foreignObject")
      .attr("x", ML).attr("y", yL).attr("width", 740).attr("height", 150);
    lede = fo.append("xhtml:div").attr("class", "lede").attr("aria-hidden", "true");
    ledePasso = lede.append("xhtml:p").attr("class", "lede-passo");
    ledeTexto = lede.append("xhtml:p").attr("class", "lede-texto");

    // Base e rótulos das colunas
    gEixo.append("line").attr("class", "base")
      .attr("x1", ML - 6).attr("x2", W - MR + 6).attr("y1", Y0 + 3.5).attr("y2", Y0 + 3.5);
    gEixo.selectAll("text.ano").data(COLUNAS).join("text")
      .attr("class", "ano").attr("x", c => xMeio(c.k)).attr("y", Y0 + 21).attr("text-anchor", "middle")
      .text(c => c.rotulo);

    // Totais por cima das colunas, e as notas da primeira e da última
    gEixo.selectAll("text.total").data(COLUNAS).join("text")
      .attr("class", c => c.k >= 6 ? "total forte" : "total")
      .attr("x", xTotal).attr("y", c => topoCol(c) - 8).attr("text-anchor", "middle")
      .text(c => c.n);
    gEixo.selectAll("text.nota-ano").data(COLUNAS.filter(c => c.nota)).join("text")
      .attr("class", "nota-ano")
      .attr("x", xTotal).attr("y", c => topoCol(c) - 25).attr("text-anchor", "middle")
      .text(c => c.nota);

    // Brilho por baixo dos 19
    halos = gHalos.selectAll("circle").data(vis).join("circle")
      .attr("cx", d => d.x).attr("cy", d => d.y)
      .attr("r", d => (d.papel === "contributo" ? 26 : 11) * F)
      .attr("fill", d => d.papel === "contributo" ? "url(#brilho-destaque)" : "url(#brilho-frio)")
      .style("opacity", 0);

    // Pontos do corpus (só sobem do zero na primeira vez, com a animação de entrada)
    pontos = gCorpus.selectAll("circle").data(ordemTodas).join("circle")
      .attr("class", "pt")
      .attr("cx", d => d.x).attr("cy", d => d.y)
      .attr("r", animar && primeira ? 0 : R);

    // Os 19, por cima do seu ponto
    marcas = gDest.selectAll("g").data(vis).join("g")
      .attr("class", d => "marca marca-" + d.papel)
      .attr("transform", d => `translate(${d.x},${d.y}) scale(0.4)`)
      .style("opacity", 0);
    marcas.each(function (d) { desenharForma(d3.select(this), d.papel, F); });

    // Contagem dos 19 por coluna, por baixo dos anos (passo 2)
    {
      const y = Y0 + 38;
      const x0 = xCol(0), x1 = xCol(2) + CW - 6;
      const meio = (x0 + x1) / 2;
      const t = gContagens.append("text").attr("class", "anot-texto-2")
        .attr("x", meio).attr("y", y).attr("text-anchor", "middle")
        .text("Nenhum trabalho menciona visualização antes de 2022");
      const larg = t.node().getComputedTextLength();
      gContagens.append("path").attr("class", "anot-linha")
        .attr("d", `M${x0},${y - 10}V${y - 4}H${meio - larg / 2 - 10}M${meio + larg / 2 + 10},${y - 4}H${x1}V${y - 10}`);
      const gc = gContagens.selectAll("g.cont").data(COLUNAS.filter(c => c.k >= 3)).join("g").attr("class", "cont")
        .attr("transform", c => `translate(${xMeio(c.k)},${y})`);
      gc.append("circle").attr("class", "sb-componente").attr("r", 3.6).attr("cx", -9).attr("cy", -4.5);
      gc.append("text").attr("class", "contagem").attr("x", -2).text(c => c.nVis);
    }

    // Chamadas dos 4 contributos (passo 3), em duas linhas: as de 2022 à esquerda, as de 2026 ao meio.
    // A linha desce a direito do ponto e vira para o nome; o primeiro ponto de cada coluna desce menos,
    // para as duas linhas do mesmo ano não se cruzarem.
    chamadas = gChamadas.selectAll("g").data(CHAMADAS.map(c => ({ ...c, obra: porId.get(c.id), prof: Y0 + PROF[c.nivel] })))
      .join("g").attr("class", "chamada").style("opacity", 0);
    chamadas.append("path").attr("class", "chamada-linha")
      .attr("d", c => `M${c.obra.x},${c.obra.y + 0.92 * P}V${c.prof - 5}H${c.obra.x - 12}`);
    chamadas.each(function (c) {
      const gg = d3.select(this);
      const xt = c.obra.x - 17;
      const t1 = gg.append("text").attr("class", "chamada-nome").attr("x", xt).attr("y", c.prof).attr("text-anchor", "end");
      t1.append("tspan").text(c.nome);
      t1.append("tspan").attr("class", "chamada-desc").attr("font-weight", 400).text(", " + c.obra.ano);
      gg.append("text").attr("class", "chamada-desc").attr("x", xt).attr("y", c.prof + 16).attr("text-anchor", "end").text(c.desc);
    });
    chamadas.select("path").each(function () {
      const L = this.getTotalLength();
      d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L);
    });

    // Legenda numa linha, por baixo da frase do passo
    function linhaLegenda(gl, itens) {
      let x = 0;
      itens.forEach(it => {
        const s = gl.append("g").attr("transform", `translate(${x + 6},0)`);
        if (it.papel) desenharForma(s, it.papel, F);
        else s.append("circle").attr("class", "pt").attr("r", R + 0.5).style("opacity", it.op || 1);
        const t = gl.append("text").attr("x", x + 18).attr("y", 5);
        t.append("tspan").attr("class", "leg-nome").text(it.nome);
        if (it.n != null) t.append("tspan").attr("class", "leg-n").attr("dx", 7).text(it.n);
        if (it.desc) t.append("tspan").attr("class", "leg-desc").attr("dx", 8).text(it.desc);
        x += 18 + t.node().getComputedTextLength() + 26;
      });
    }
    leg1 = gLegenda.append("g").attr("class", "leg1");
    linhaLegenda(leg1, [{ papel: null, nome: "Um trabalho", desc: "cada ponto, na coluna do ano de publicação" }]);
    leg2 = gLegenda.append("g").attr("class", "leg2").style("opacity", 0);
    linhaLegenda(leg2, [
      { papel: "contributo", nome: PAPEL_NOME.contributo, n: contaPapel.get("contributo") },
      { papel: "componente", nome: PAPEL_NOME.componente, n: contaPapel.get("componente") },
      { papel: "mencao", nome: PAPEL_NOME.mencao, n: contaPapel.get("mencao") },
      { papel: null, op: 0.55, nome: "Sem termo de visualização", n: obras.length - vis.length }
    ]);
    primeira = false;
  }

  let geo = escolherGeometria();
  construir(geo);

  // ---------------------------------------------------------------- dica
  const dica = document.getElementById("dica");
  const anuncio = document.getElementById("anuncio");
  const NS = "http://www.w3.org/2000/svg";
  let atual = null, fixada = false;

  function papelTexto(d) {
    if (d.papel === "mencao") return DETALHES[d.detalhe].charAt(0).toUpperCase() + DETALHES[d.detalhe].slice(1);
    return PAPEL_NOME[d.papel] + ", " + PAPEL_DESC[d.papel];
  }
  function baseTexto(d) { return "Classificação pelo " + BASES[d.base] + "."; }
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function mostrar(d) {
    atual = d;
    dica.replaceChildren();
    dica.appendChild(el("span", "d-titulo", d.titulo));
    dica.appendChild(el("span", "d-meta", d.ano + ", " + (TIPOS[d.tipo] || d.tipo) + " · " + d.id));
    if (d.papel) {
      const p = el("span", "d-papel");
      const s = document.createElementNS(NS, "svg");
      s.setAttribute("viewBox", "-8 -8 16 16");
      s.setAttribute("aria-hidden", "true");
      desenharForma(d3.select(s), d.papel);
      p.appendChild(s);
      p.appendChild(document.createTextNode(d.papel === "mencao" ? (d.detalhe === "ruido" ? "Ruído" : "Menção") : PAPEL_NOME[d.papel]));
      dica.appendChild(p);
      dica.appendChild(el("span", "d-razao", d.razao + "."));
      dica.appendChild(el("span", "d-base", baseTexto(d)));
    } else {
      dica.appendChild(el("span", "d-base", "Não menciona visualização no título nem no resumo do OpenAlex."));
    }
    dica.hidden = false;
    posicionar(d);
    cursor.attr("cx", d.x).attr("cy", d.y).attr("r", (d.papel === "contributo" && estado === 3 ? 1.09 : 0.82) * P).style("opacity", 1);
  }
  function posicionar(d) {
    const rc = contentor.node().getBoundingClientRect();
    const rs = svg.node().getBoundingClientRect();
    const s = rs.width / W;
    const px = rs.left - rc.left + d.x * s;
    const py = rs.top - rc.top + d.y * s;
    const lw = dica.offsetWidth, lh = dica.offsetHeight;
    let left = px + 16;
    if (left + lw > rc.width) left = px - 16 - lw;
    if (left < 0) left = Math.max(0, Math.min(rc.width - lw, px - lw / 2));
    let top = py - lh - 14;
    if (top < 0) top = py + 16;
    dica.style.left = left + "px";
    dica.style.top = top + "px";
  }
  function esconder() {
    atual = null;
    fixada = false;
    dica.hidden = true;
    cursor.style("opacity", 0);
  }
  function anunciar(d) {
    const partes = [d.titulo + ".", d.ano + ", " + (TIPOS[d.tipo] || d.tipo) + "."];
    if (d.papel) partes.push(papelTexto(d) + ".", d.razao + ".", baseTexto(d));
    else partes.push("Não menciona visualização no título nem no resumo do OpenAlex.");
    anuncio.textContent = partes.join(" ");
  }

  function maisProximo(mx, my) {
    const lim = Math.max(12, 1.3 * P);
    if (estado >= 2) {
      const j = delaunayVis.find(mx, my);
      const v = vis[j];
      if (Math.hypot(v.x - mx, v.y - my) <= lim) return v;
    }
    const i = delaunayTodas.find(mx, my);
    const d = ordemTodas[i];
    return Math.hypot(d.x - mx, d.y - my) <= lim ? d : null;
  }

  svg.on("pointermove", ev => {
    if (fixada) return;
    const [mx, my] = d3.pointer(ev, svg.node());
    const d = maisProximo(mx, my);
    if (d) { if (d !== atual) mostrar(d); } else esconder();
  });
  svg.on("pointerleave", () => { if (!fixada) esconder(); });
  svg.on("click", ev => {
    const [mx, my] = d3.pointer(ev, svg.node());
    const d = maisProximo(mx, my);
    if (d) { mostrar(d); fixada = true; } else esconder();
  });

  // Teclado no gráfico: no passo 1 percorrem-se os 966; nos passos 2 e 3, os 19.
  contentor.on("keydown", ev => {
    const lista = estado === 1 ? ordemTodas : vis;
    let i = atual ? lista.indexOf(atual) : -1;
    const anoDe = k => lista[k].ano;
    switch (ev.key) {
      case "ArrowRight": i = i < 0 ? 0 : Math.min(lista.length - 1, i + 1); break;
      case "ArrowLeft": i = i < 0 ? 0 : Math.max(0, i - 1); break;
      case "ArrowDown": {   // ano seguinte
        if (i < 0) { i = 0; break; }
        const a = anoDe(i);
        const k = lista.findIndex(d => d.ano > a);
        if (k >= 0) i = k;
        break;
      }
      case "ArrowUp": {     // ano anterior
        if (i < 0) { i = 0; break; }
        const a = anoDe(i);
        const ant = lista.filter(d => d.ano < a);
        if (ant.length) { const aa = ant[ant.length - 1].ano; i = lista.findIndex(d => d.ano === aa); }
        break;
      }
      case "Home": i = 0; break;
      case "End": i = lista.length - 1; break;
      case "Escape": esconder(); return;
      default: return;
    }
    ev.preventDefault();
    if (i < 0) return;
    mostrar(lista[i]);
    fixada = true;
    anunciar(lista[i]);
  });
  contentor.on("blur", esconder);
  // Ao mudar o tamanho da janela, refaz-se o desenho (com uma pausa de 200 ms) e mantém-se o passo.
  let espera = null;
  function reajustar() {
    const g = escolherGeometria();
    if (g.K === geo.K && g.P === geo.P) { if (atual) posicionar(atual); return; }
    geo = g;
    esconder();
    construir(g);
    irPara(estado, false);
  }
  window.addEventListener("resize", () => {
    if (atual) posicionar(atual);
    window.clearTimeout(espera);
    espera = window.setTimeout(reajustar, 200);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (estado) reajustar(); });

  // ---------------------------------------------------------------- passos
  let estado = 0;
  const legendaPasso = document.getElementById("legenda-passo");
  const botoes = Array.from(document.querySelectorAll(".passo"));

  function opacidade(nome) {
    return parseFloat(getComputedStyle(raiz).getPropertyValue(nome)) || 0.3;
  }

  function irPara(e, comAnimacao) {
    const anterior = estado;
    estado = e;
    const m = comAnimacao ? 1 : 0;
    botoes.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.estado === e)));
    legendaPasso.textContent = PASSO_NOME[e] + ". " + LEGENDAS[e];
    ledePasso.text(PASSO_NOME[e]);
    ledeTexto.text(null);
    FRASES[e].forEach(([t, k]) => {
      const s = ledeTexto.append("xhtml:span").text(t);
      if (k) s.attr("class", "chave-texto chave-" + k);
    });
    if (comAnimacao) {
      lede.interrupt().style("opacity", 0).transition().duration(350).style("opacity", 1);
    } else {
      lede.interrupt().style("opacity", 1);
    }
    if (atual && estado >= 2 && !atual.papel) esconder();

    const sobe = e >= 2 && anterior < 2 && comAnimacao;
    const atraso = d => 250 + (d.col - 3) * 110 + d.i * 35;

    // Brilho: os 19 no passo 2, só os 4 contributos no passo 3
    halos.interrupt("brilho").transition("brilho")
      .delay(d => sobe ? atraso(d) : 0)
      .duration(450 * m)
      .style("opacity", d => e === 1 ? 0 : (e === 3 && d.papel !== "contributo") ? 0 : 1);

    const opCinza = e === 1 ? 1 : opacidade(e === 2 ? "--op-cinza-2" : "--op-cinza-3");
    const opFrio = e === 3 ? opacidade("--op-frio-3") : 1;

    // Corpus: esmorece da esquerda para a direita
    pontos.interrupt("op").transition("op")
      .duration(500 * m).delay(d => m * d.col * 30)
      .style("opacity", d => (d.papel && e >= 2) ? 0 : opCinza);

    // Os 19
    marcas.interrupt("forma");
    if (e === 1) {
      marcas.transition("forma").duration(300 * m)
        .style("opacity", 0)
        .attr("transform", d => `translate(${d.x},${d.y}) scale(0.4)`);
    } else {
      const op = d => (e === 3 && d.papel !== "contributo") ? opFrio : 1;
      if (sobe) {
        marcas.transition("forma")
          .delay(atraso).duration(260)
          .style("opacity", 1)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(1.9)`)
          .transition().duration(320).ease(d3.easeBackOut)
          .style("opacity", op)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(1)`);
      } else {
        marcas.transition("forma").duration(500 * m)
          .style("opacity", op)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(1)`);
      }
    }

    // Contagens e legenda
    gContagens.interrupt().transition().duration(400 * m).delay(e >= 2 ? 300 * m : 0).style("opacity", e >= 2 ? 1 : 0);
    leg1.interrupt().transition().duration(300 * m).style("opacity", e === 1 ? 1 : 0);
    leg2.interrupt().transition().duration(400 * m).delay(e >= 2 ? 200 * m : 0).style("opacity", e >= 2 ? 1 : 0);

    // Chamadas
    chamadas.interrupt();
    chamadas.select("path").interrupt();
    if (e === 3) {
      chamadas.transition().delay((c, j) => m * (350 + j * 160)).duration(250 * m).style("opacity", 1);
      chamadas.select("path").transition().delay((c, j) => m * (350 + j * 160)).duration(600 * m).ease(d3.easeCubicOut)
        .attr("stroke-dashoffset", 0);
    } else {
      chamadas.transition().duration(250 * m).style("opacity", 0);
      chamadas.select("path").transition().delay(250 * m).duration(0)
        .attr("stroke-dashoffset", function () { return this.getTotalLength(); });
    }
  }

  botoes.forEach((b, k) => {
    b.addEventListener("click", () => irPara(+b.dataset.estado, animar));
    b.addEventListener("keydown", ev => {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      ev.preventDefault();
      const j = (k + (ev.key === "ArrowRight" ? 1 : -1) + botoes.length) % botoes.length;
      botoes[j].focus();
      irPara(+botoes[j].dataset.estado, animar);
    });
  });
  document.addEventListener("keydown", ev => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === "1" || ev.key === "2" || ev.key === "3") irPara(+ev.key, animar);
  });

  // ---------------------------------------------------------------- tema e tabelas
  const botaoTema = document.getElementById("botao-tema");
  const rotuloTema = () => { botaoTema.textContent = raiz.dataset.tema === "escuro" ? "Tema claro" : "Tema escuro"; };
  rotuloTema();
  botaoTema.addEventListener("click", () => {
    raiz.dataset.tema = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
    rotuloTema();
    irPara(estado, false);
  });

  const botaoTabela = document.getElementById("botao-tabela");
  const tabelas = document.getElementById("tabelas");
  botaoTabela.addEventListener("click", () => {
    const abre = tabelas.classList.contains("sr-only");
    tabelas.classList.toggle("sr-only", !abre);
    botaoTabela.setAttribute("aria-expanded", String(abre));
    botaoTabela.textContent = abre ? "Esconder os dados em tabela" : "Mostrar os dados em tabela";
  });

  function tabela(titulo, legenda, colunas, linhas) {
    tabelas.appendChild(el("h2", null, titulo));
    const t = el("table");
    t.appendChild(el("caption", null, legenda));
    const th = t.appendChild(el("thead")).appendChild(el("tr"));
    colunas.forEach(c => { const x = el("th", c.n ? "n" : null, c.nome); x.scope = "col"; th.appendChild(x); });
    const tb = t.appendChild(el("tbody"));
    linhas.forEach(l => {
      const tr = tb.appendChild(el("tr"));
      l.forEach((v, k) => {
        const td = el(k === 0 ? "th" : "td", colunas[k].n ? "n" : null, v);
        if (k === 0) td.scope = "row";
        tr.appendChild(td);
      });
    });
    tabelas.appendChild(t);
  }
  const doAno = a => porAno.get(a) || [];
  const conta = (a, p) => doAno(a).filter(d => p ? d.papel === p : d.papel).length;
  const linhasAno = ANOS.map(a => [String(a) + (a === 2026 ? " (incompleto)" : ""), doAno(a).length, conta(a), conta(a, "contributo"), conta(a, "componente"), conta(a, "mencao")]);
  linhasAno.push(["Total", obras.length, vis.length, contaPapel.get("contributo"), contaPapel.get("componente"), contaPapel.get("mencao")]);
  tabela("Trabalhos por ano", "Os 966 trabalhos do corpus por ano (na figura, 2010 a 2019 estão numa só coluna), e os que mencionam visualização no título ou no resumo, por papel da visualização.",
    [{ nome: "Ano" }, { nome: "Trabalhos", n: 1 }, { nome: "Mencionam visualização", n: 1 }, { nome: "Contributo", n: 1 }, { nome: "Componente", n: 1 }, { nome: "Menção ou ruído", n: 1 }],
    linhasAno);
  tabela("Os 19 trabalhos que mencionam visualização", "Por ano, com o papel da visualização, a razão e a base da classificação.",
    [{ nome: "Título" }, { nome: "Ano" }, { nome: "Tipo" }, { nome: "Papel" }, { nome: "Razão" }, { nome: "Base da classificação" }, { nome: "OpenAlex" }],
    vis.map(d => [d.titulo, String(d.ano), TIPOS[d.tipo] || d.tipo, papelTexto(d), d.razao, BASES[d.base], d.id]));

  // ---------------------------------------------------------------- arranque
  const inicial = modoFinal ? 3 : ({ "1": 1, "2": 2, "3": 3 }[pedido] || 1);
  if (animar) {
    // Os pontos sobem coluna a coluna; os números contam até ao valor.
    pontos.transition("entrada").delay(d => d.col * 70 + d.linha * 14).duration(220).attr("r", R);
    d3.selectAll(".passo-num").each(function () {
      const alvo = +this.dataset.valor, no = this;
      d3.select(no).transition().duration(1100).ease(d3.easeCubicOut)
        .tween("text", () => { const f = d3.interpolateRound(0, alvo); return t => { no.textContent = f(t); }; });
    });
    irPara(1, false);
    if (inicial > 1) window.setTimeout(() => irPara(inicial, true), 1300);
  } else {
    irPara(inicial, false);
  }
})();
