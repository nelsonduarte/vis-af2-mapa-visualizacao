/* Figura da AF2 (VIS, FADVW): a visualização na literatura sobre a segurança da cadeia de
   abastecimento de software. Um ponto por trabalho, em colunas por ano, com três passos
   (966, 19 e 4). D3 7.9.2. Os dados estão em dados.js (OBRAS e CLASSIFICACAO). */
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
  // e as descrições resumem a razão da classificação.
  const CHAMADAS = [
    { id: "W4300487691", nome: "OGMA", desc: "Ferramenta de visualização para comparar analisadores de segurança de contentores" },
    { id: "W4308562662", nome: "Risk Explorer", desc: "Ferramenta de visualização para explorar a taxonomia dos vetores de ataque" },
    { id: "W7225650075", nome: "Unravel", desc: "Ferramenta com três visualizações das dependências das GitHub Actions" },
    { id: "W7196952943", nome: "Software Supply Chain Vulnerability Analysis and Visualization", desc: "Método para visualizar padrões de ataque (classificado pelo resumo da editora, Springer)" }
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

  const ANOS = d3.range(2010, 2027);
  const porAno = d3.group(obras, d => d.ano);
  const listas = new Map(ANOS.map(a => [a, (porAno.get(a) || []).slice()
    .sort((p, q) => chave(p) - chave(q) || p.ordemOriginal - q.ordemOriginal)]));

  // ---------------------------------------------------------------- geometria (unidades do viewBox)
  const K = 7;          // pontos por linha em cada coluna
  const P = 9.4;        // passo entre pontos
  const R = 3.7;        // raio dos pontos do corpus
  const W = 1240, ML = 8, MR = 8;
  const CW = K * P;
  const GAP = (W - ML - MR - ANOS.length * CW) / (ANOS.length - 1);
  const TOPO = 72;
  const maxN = d3.max(ANOS, a => listas.get(a).length);
  const Y0 = TOPO + Math.ceil(maxN / K) * P;
  const PROF = [70, 114, 158, 202];     // profundidade das chamadas abaixo da base
  const H = Y0 + PROF[3] + 26;
  const xCol = a => ML + (a - 2010) * (CW + GAP);
  const xMeio = a => xCol(a) + CW / 2;

  const ordemTodas = [];
  ANOS.forEach(a => listas.get(a).forEach((d, i) => {
    d.i = i;
    d.linha = Math.floor(i / K);
    d.x = xCol(a) + (i % K + 0.5) * P;
    d.y = Y0 - (d.linha + 0.5) * P;
    ordemTodas.push(d);
  }));
  const vis = ordemTodas.filter(d => d.papel);
  const porId = new Map(obras.map(d => [d.id, d]));
  const delaunayTodas = d3.Delaunay.from(ordemTodas, d => d.x, d => d.y);
  const delaunayVis = d3.Delaunay.from(vis, d => d.x, d => d.y);

  // ---------------------------------------------------------------- formas
  const diamante = h => `M0,${-h}L${h},0L0,${h}L${-h},0Z`;
  function desenharForma(sel, papel) {
    if (papel === "contributo") sel.append("path").attr("class", "sb-contributo").attr("d", diamante(5.7));
    else if (papel === "componente") sel.append("circle").attr("class", "sb-componente").attr("r", 4.6);
    else sel.append("circle").attr("class", "sb-mencao").attr("r", 3.7);
  }

  // ---------------------------------------------------------------- estrutura
  const contentor = d3.select("#grafico");
  const svg = contentor.insert("svg", ":first-child")
    .attr("viewBox", [0, 0, W, H])
    .attr("role", "img")
    .attr("aria-labelledby", "svg-titulo svg-desc");
  svg.append("title").attr("id", "svg-titulo")
    .text("Os 966 trabalhos por ano, de 2010 a 2026, um ponto por trabalho");
  svg.append("desc").attr("id", "svg-desc")
    .text("Até 2019 há no máximo 4 trabalhos por ano; em 2025 há 230 e em 2026, ano incompleto, 408. " +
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

  const gFundo = svg.append("g").attr("class", "fundo");
  const gEixo = svg.append("g").attr("class", "eixo");
  const gHalos = svg.append("g").attr("class", "halos");
  const gCorpus = svg.append("g").attr("class", "corpus");
  const gDest = svg.append("g").attr("class", "destaques");
  const gContagens = svg.append("g").attr("class", "contagens").style("opacity", 0);
  const gChamadas = svg.append("g").attr("class", "chamadas");
  const gLegenda = svg.append("g").attr("class", "legenda").attr("transform", `translate(${ML},${Y0 - 196})`);
  const cursor = svg.append("circle").attr("class", "cursor").attr("r", 8.5).style("opacity", 0);

  // A frase de cada passo, no espaço vazio por cima dos primeiros anos (escala com a figura).
  const fo = svg.append("foreignObject")
    .attr("x", ML).attr("y", 84).attr("width", 700).attr("height", 240);
  const lede = fo.append("xhtml:div").attr("class", "lede").attr("aria-hidden", "true");
  const ledePasso = lede.append("xhtml:p").attr("class", "lede-passo");
  const ledeTexto = lede.append("xhtml:p").attr("class", "lede-texto");

  // Base e anos
  gEixo.append("line").attr("class", "base")
    .attr("x1", ML - 6).attr("x2", W - MR + 6).attr("y1", Y0 + 3.5).attr("y2", Y0 + 3.5);
  gEixo.selectAll("text.ano").data(ANOS).join("text")
    .attr("class", "ano").attr("x", xMeio).attr("y", Y0 + 21).attr("text-anchor", "middle")
    .text(a => a);

  // Totais por cima das colunas
  const topoCol = a => Y0 - Math.ceil(listas.get(a).length / K) * P;
  gEixo.selectAll("text.total").data(ANOS).join("text")
    .attr("class", a => a >= 2025 ? "total forte" : "total")
    .attr("x", a => { const n = listas.get(a).length; return n > 0 && n < K ? xCol(a) + n * P / 2 : xMeio(a); }).attr("y", a => topoCol(a) - 8).attr("text-anchor", "middle")
    .text(a => listas.get(a).length);
  gEixo.append("text").attr("class", "nota-ano")
    .attr("x", xMeio(2026)).attr("y", topoCol(2026) - 27).attr("text-anchor", "middle")
    .text("ano incompleto");

  // Anotação do passo 1: a década de 2010
  const gDecada = gFundo.append("g").attr("class", "anot-decada");
  {
    const x0 = xCol(2010), x1 = xCol(2019) + CW, y = Y0 - 42;
    gDecada.append("path").attr("class", "anot-linha").attr("d", `M${x0},${y + 6}V${y}H${x1}V${y + 6}`);
    const t = gDecada.append("text").attr("class", "anot-texto").attr("x", x0).attr("y", y - 10);
    t.append("tspan").attr("class", "anot-forte").text("25 trabalhos em dez anos");
    t.append("tspan").text(", de 2010 a 2019");
  }

  // Pontos do corpus
  const pontos = gCorpus.selectAll("circle").data(ordemTodas).join("circle")
    .attr("class", "pt")
    .attr("cx", d => d.x).attr("cy", d => d.y)
    .attr("r", animar ? 0 : R);

  // Brilho por baixo dos 19
  const halos = gHalos.selectAll("circle").data(vis).join("circle")
    .attr("cx", d => d.x).attr("cy", d => d.y)
    .attr("r", d => d.papel === "contributo" ? 30 : 12)
    .attr("fill", d => d.papel === "contributo" ? "url(#brilho-destaque)" : "url(#brilho-frio)")
    .style("opacity", 0);

  // Os 19, por cima do seu ponto
  const marcas = gDest.selectAll("g").data(vis).join("g")
    .attr("class", d => "marca marca-" + d.papel)
    .attr("transform", d => `translate(${d.x},${d.y}) scale(0.4)`)
    .style("opacity", 0);
  marcas.each(function (d) { desenharForma(d3.select(this), d.papel); });

  // Contagem dos 19 por ano, por baixo dos anos (passo 2)
  {
    const y = Y0 + 44;
    const x0 = xCol(2010), x1 = xCol(2021) + CW - 6;
    const t = gContagens.append("text").attr("class", "anot-texto-2")
      .attr("x", (x0 + x1) / 2).attr("y", y).attr("text-anchor", "middle")
      .text("Nenhum trabalho menciona visualização antes de 2022");
    const larg = t.node().getComputedTextLength();
    const meio = (x0 + x1) / 2;
    gContagens.append("path").attr("class", "anot-linha")
      .attr("d", `M${x0},${y - 10}V${y - 4}H${meio - larg / 2 - 10}M${meio + larg / 2 + 10},${y - 4}H${x1}V${y - 10}`);
    const anosVis = d3.range(2022, 2027);
    const g = gContagens.selectAll("g.cont").data(anosVis).join("g").attr("class", "cont")
      .attr("transform", a => `translate(${xMeio(a)},${y})`);
    g.append("circle").attr("class", "sb-componente").attr("r", 3.6).attr("cx", -9).attr("cy", -4.5);
    g.append("text").attr("class", "contagem").attr("x", -2).text(a => listas.get(a).filter(d => d.papel).length);
  }

  // Chamadas dos 4 contributos (passo 3)
  const chamadas = gChamadas.selectAll("g").data(CHAMADAS.map((c, j) => ({ ...c, obra: porId.get(c.id), prof: Y0 + PROF[j] })))
    .join("g").attr("class", "chamada").style("opacity", 0);
  // A linha desce a direito do ponto até ao nome, à esquerda do rótulo do ano. O primeiro ponto
  // da coluna desce menos, para as duas linhas do mesmo ano não se cruzarem.
  const xGuia = c => c.obra.x;
  chamadas.append("path").attr("class", "chamada-linha")
    .attr("d", c => `M${c.obra.x},${c.obra.y + 9}V${c.prof - 5}H${c.obra.x - 12}`);
  chamadas.each(function (c) {
    const g = d3.select(this);
    const xt = xGuia(c) - 17;
    const t1 = g.append("text").attr("class", "chamada-nome").attr("x", xt).attr("y", c.prof).attr("text-anchor", "end");
    t1.append("tspan").text(c.nome);
    t1.append("tspan").attr("class", "chamada-desc").attr("font-weight", 400).text(", " + c.obra.ano);
    g.append("text").attr("class", "chamada-desc").attr("x", xt).attr("y", c.prof + 17).attr("text-anchor", "end").text(c.desc);
  });
  chamadas.select("path").each(function () {
    const L = this.getTotalLength();
    d3.select(this).attr("stroke-dasharray", `${L} ${L}`).attr("stroke-dashoffset", L);
  });

  // Legenda
  const leg1 = gLegenda.append("g").attr("class", "leg1");
  leg1.append("circle").attr("class", "pt").attr("r", R + 0.5).attr("cx", 6).attr("cy", 22);
  leg1.append("text").attr("class", "leg-nome").attr("x", 20).attr("y", 27).text("Um trabalho");
  leg1.append("text").attr("class", "leg-desc").attr("x", 108).attr("y", 27)
    .text("cada ponto, na coluna do ano de publicação");

  const leg2 = gLegenda.append("g").attr("class", "leg2").style("opacity", 0);
  leg2.append("text").attr("class", "leg-titulo").attr("x", 0).attr("y", 0)
    .text("O papel da visualização nos 19 que a mencionam");
  const contaPapel = d3.rollup(vis, v => v.length, d => d.papel);
  const linhasLeg = [
    { papel: "contributo", n: contaPapel.get("contributo") },
    { papel: "componente", n: contaPapel.get("componente") },
    { papel: "mencao", n: contaPapel.get("mencao") },
    { papel: null, n: obras.length - vis.length }
  ];
  const linhaLeg = leg2.selectAll("g").data(linhasLeg).join("g")
    .attr("transform", (d, i) => `translate(0,${22 + i * 24})`);
  linhaLeg.each(function (d) {
    const g = d3.select(this);
    const s = g.append("g").attr("transform", "translate(6,0)");
    if (d.papel) desenharForma(s, d.papel);
    else s.append("circle").attr("class", "pt").attr("r", R + 0.5).style("opacity", 0.55);
    g.append("text").attr("class", "leg-nome").attr("x", 20).attr("y", 5)
      .text(d.papel ? PAPEL_NOME[d.papel] : "Sem termo de visualização");
    g.append("text").attr("class", "leg-n").attr("x", 236).attr("y", 5).attr("text-anchor", "end").text(d.n);
    g.append("text").attr("class", "leg-desc").attr("x", 252).attr("y", 5)
      .text(d.papel ? PAPEL_DESC[d.papel] : "no título nem no resumo do OpenAlex");
  });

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
    cursor.attr("cx", d.x).attr("cy", d.y).attr("r", d.papel === "contributo" && estado === 3 ? 10 : 7.5).style("opacity", 1);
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
    if (estado >= 2) {
      const j = delaunayVis.find(mx, my);
      const v = vis[j];
      if (Math.hypot(v.x - mx, v.y - my) <= 12) return v;
    }
    const i = delaunayTodas.find(mx, my);
    const d = ordemTodas[i];
    return Math.hypot(d.x - mx, d.y - my) <= 12 ? d : null;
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
  window.addEventListener("resize", () => { if (atual) posicionar(atual); });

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

    // Brilho: os 19 no passo 2, só os 4 contributos no passo 3
    halos.interrupt("brilho").transition("brilho")
      .delay(d => (e >= 2 && anterior < 2 && comAnimacao) ? 250 + (d.ano - 2022) * 110 + d.i * 35 : 0)
      .duration(450 * m)
      .style("opacity", d => e === 1 ? 0 : (e === 3 && d.papel !== "contributo") ? 0 : 1);
    if (atual && estado >= 2 && !atual.papel) esconder();

    const opCinza = e === 1 ? 1 : opacidade(e === 2 ? "--op-cinza-2" : "--op-cinza-3");
    const opFrio = e === 3 ? opacidade("--op-frio-3") : 1;

    // Corpus: esmorece da esquerda para a direita
    pontos.interrupt("op").transition("op")
      .duration(500 * m).delay(d => m * (d.ano - 2010) * 14)
      .style("opacity", d => (d.papel && e >= 2) ? 0 : opCinza);

    // Os 19
    const sobe = e >= 2 && anterior < 2 && comAnimacao;
    marcas.interrupt("forma");
    if (e === 1) {
      marcas.transition("forma").duration(300 * m)
        .style("opacity", 0)
        .attr("transform", d => `translate(${d.x},${d.y}) scale(0.4)`);
    } else {
      const escala = d => 1;
      const op = d => (e === 3 && d.papel !== "contributo") ? opFrio : 1;
      if (sobe) {
        marcas.transition("forma")
          .delay(d => 250 + (d.ano - 2022) * 110 + d.i * 35).duration(260)
          .style("opacity", 1)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(1.9)`)
          .transition().duration(320).ease(d3.easeBackOut)
          .style("opacity", op)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(${escala(d)})`);
      } else {
        marcas.transition("forma").duration(500 * m)
          .style("opacity", op)
          .attr("transform", d => `translate(${d.x},${d.y}) scale(${escala(d)})`);
      }
    }

    // Contagens e legenda
    gContagens.interrupt().transition().duration(400 * m).delay(e >= 2 ? 300 * m : 0).style("opacity", e >= 2 ? 1 : 0);
    leg1.interrupt().transition().duration(300 * m).style("opacity", e === 1 ? 1 : 0);
    leg2.interrupt().transition().duration(400 * m).delay(e >= 2 ? 200 * m : 0).style("opacity", e >= 2 ? 1 : 0);
    gDecada.interrupt().transition().duration(400 * m).style("opacity", e === 1 ? 1 : 0.55);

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
  const rotuloTema = () => { botaoTema.textContent = raiz.dataset.tema === "claro" ? "Tema escuro" : "Tema claro"; };
  rotuloTema();
  botaoTema.addEventListener("click", () => {
    raiz.dataset.tema = raiz.dataset.tema === "claro" ? "escuro" : "claro";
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
  const conta = (a, p) => listas.get(a).filter(d => p ? d.papel === p : d.papel).length;
  const linhasAno = ANOS.map(a => [String(a) + (a === 2026 ? " (incompleto)" : ""), listas.get(a).length, conta(a), conta(a, "contributo"), conta(a, "componente"), conta(a, "mencao")]);
  linhasAno.push(["Total", obras.length, vis.length, contaPapel.get("contributo"), contaPapel.get("componente"), contaPapel.get("mencao")]);
  tabela("Trabalhos por ano", "Os 966 trabalhos do corpus por ano, e os que mencionam visualização no título ou no resumo, por papel da visualização.",
    [{ nome: "Ano" }, { nome: "Trabalhos", n: 1 }, { nome: "Mencionam visualização", n: 1 }, { nome: "Contributo", n: 1 }, { nome: "Componente", n: 1 }, { nome: "Menção ou ruído", n: 1 }],
    linhasAno);
  tabela("Os 19 trabalhos que mencionam visualização", "Por ano, com o papel da visualização, a razão e a base da classificação.",
    [{ nome: "Título" }, { nome: "Ano" }, { nome: "Tipo" }, { nome: "Papel" }, { nome: "Razão" }, { nome: "Base da classificação" }, { nome: "OpenAlex" }],
    vis.map(d => [d.titulo, String(d.ano), TIPOS[d.tipo] || d.tipo, papelTexto(d), d.razao, BASES[d.base], d.id]));

  // ---------------------------------------------------------------- arranque
  const inicial = modoFinal ? 3 : ({ "1": 1, "2": 2, "3": 3 }[pedido] || 1);
  if (animar) {
    // Os pontos sobem ano a ano; os números contam até ao valor.
    pontos.transition("entrada").delay(d => (d.ano - 2010) * 40 + d.linha * 7).duration(220).attr("r", R);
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
