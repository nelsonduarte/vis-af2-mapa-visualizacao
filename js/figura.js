// Mapa da visualização na literatura sobre a segurança da cadeia de abastecimento de software,
// AF2 do módulo VIS (FADVW, UAb), feito com D3 v7.9.2. Os dados estão em obras.js e dados.js.
// À esquerda, um ponto por trabalho, empilhado por ano. Os trabalhos sem termo de visualização sobem
// a partir da linha de base, e os que têm um termo de visualização descem abaixo dela, com a mesma
// unidade e a cor do papel da visualização. À direita, um gráfico à parte
// com a parte dos trabalhos que mencionam visualização nesta e noutras literaturas.
// Os títulos vêm do OpenAlex e entram sempre como texto (textContent), nunca como HTML.

const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const local = d3.formatLocale({ decimal: ",", thousands: "\u00a0", grouping: [3], currency: ["", "\u00a0€"] });
const fmtInt = local.format(",d");
const fmtPct = v => local.format(".1f")(v) + "\u00a0%";

// ---- Dados ----------------------------------------------------------------------------------------
const ORDEM = PAPEIS.map(p => p.id);
const papelInfo = id => PAPEIS.find(p => p.id === id) || null;
const classe = id => CLASSIFICACAO[id] || {};
const razaoDe = id => classe(id).razao;
const baseDe = id => BASES[classe(id).base || "resumo"];
const detalheDe = id => classe(id).detalhe ? DETALHES[classe(id).detalhe] : null;

const obras = OBRAS.map(([id, ano, tipo, titulo]) => ({ id, ano, tipo, titulo, papel: classe(id).papel || null }));
const comparacao = COMPARACAO.map(c => ({ ...c, pct: 100 * c.com / c.total }));

const anos = d3.range(2010, 2027);
const nCorpus = obras.length;
const nVis = obras.filter(o => o.papel).length;
const nPapel = id => obras.filter(o => o.papel === id).length;

// Título e notas com os números dos dados
d3.select("#titulo").text(`Dos ${fmtInt(nCorpus)} trabalhos sobre a segurança da cadeia de abastecimento de software, ${nVis} mencionam visualização e ${nPapel("contributo")} propõem-na como contributo`);
d3.select("#nota-limites").text(`Limites: mencionar visualização não é o mesmo que estudá-la. ${PEDIDO.semResumo} dos ${fmtInt(nCorpus)} trabalhos não têm resumo no OpenAlex e só entram pelo título. Há registos repetidos, e ${PEDIDO.paresTitulosIguais} pares de trabalhos têm o mesmo título (por exemplo, a comunicação e o artigo); não se fundiram. A informática, no painel, é o campo do tópico principal, que o OpenAlex atribui por classificação automática. ${PEDIDO.anoIncompleto} está incompleto, e a indexação tem atraso.`);

// Pontos por ano: primeiro os que têm termo de visualização, pela ordem dos papéis, depois os outros
const porAno = new Map(anos.map(a => [a, []]));
obras.forEach(o => porAno.get(o.ano).push(o));
porAno.forEach(lista => lista.sort((a, b) => {
  const pa = a.papel ? ORDEM.indexOf(a.papel) : 99, pb = b.papel ? ORDEM.indexOf(b.papel) : 99;
  return pa - pb || d3.ascending(+a.id.slice(1), +b.id.slice(1));
}));

// ---- Gráfico principal --------------------------------------------------------------------------
const W = 720, mL = 6, mR = 6;
const porLinha = 5, passo = 7, raio = 2.6, raioCor = 3.2;
const nCinza = a => porAno.get(a).filter(o => !o.papel).length;
const nCor = a => porAno.get(a).filter(o => o.papel).length;
const maxLinhas = d3.max(anos, a => Math.ceil(nCinza(a) / porLinha));
const maxLinhasCor = Math.max(1, d3.max(anos, a => Math.ceil(nCor(a) / porLinha)));
const yTopo = 34;                                   // topo da faixa do ano incompleto
const yBase = yTopo + 30 + maxLinhas * passo;       // linha de base: para cima sem termo, para baixo com termo
const yFundoCor = yBase + 2 + maxLinhasCor * passo; // fundo da faixa dos trabalhos com termo
const yAnos = yFundoCor + 16;
const H = yAnos + 22;
const x = d3.scaleBand().domain(anos).range([mL, W - mR]).paddingInner(0.12);
const larguraColuna = porLinha * passo;
const x0 = a => x(a) + (x.bandwidth() - larguraColuna) / 2;

porAno.forEach((lista, ano) => {
  let ic = 0, ig = 0;
  lista.forEach((o, i) => {
    o.i = i;
    const k = o.papel ? ic++ : ig++;
    o.cx = x0(ano) + (k % porLinha) * passo + passo / 2;
    o.cy = o.papel ? yBase + 2 + Math.floor(k / porLinha) * passo + passo / 2
                   : yBase - Math.floor(k / porLinha) * passo - passo / 2 - 1;
  });
});

const svg = d3.select("#grafico").append("svg")
  .attr("viewBox", `0 0 ${W} ${H}`).attr("width", "100%")
  .attr("role", "group")
  .attr("aria-label", `Trabalhos por ano de publicação, de 2010 a 2026, um ponto por trabalho. ${nVis} dos ${fmtInt(nCorpus)} trabalhos têm um termo de visualização, todos de 2022 em diante. A mesma informação está nas tabelas a seguir à figura.`);

// Faixa do ano incompleto
const xInc = x(PEDIDO.anoIncompleto);
svg.append("rect").attr("class", "incompleto").attr("aria-hidden", "true")
  .attr("x", xInc - 3).attr("y", yTopo).attr("width", x.bandwidth() + 6).attr("height", yFundoCor + 2 - yTopo);
svg.append("text").attr("class", "ano-nota").attr("aria-hidden", "true")
  .attr("x", xInc + x.bandwidth() + 3).attr("y", yTopo - 8).attr("text-anchor", "end")
  .text(`${PEDIDO.anoIncompleto} incompleto, pedido de ${PEDIDO.data}`);

// Linha de base e anos
svg.append("line").attr("class", "baseline").attr("aria-hidden", "true")
  .attr("x1", mL).attr("x2", W - mR).attr("y1", yBase + 0.5).attr("y2", yBase + 0.5);
const rotAno = svg.append("g").attr("aria-hidden", "true");
anos.forEach(a => {
  const cx = x(a) + x.bandwidth() / 2;
  rotAno.append("text").attr("class", "ano").attr("x", cx).attr("y", yAnos).attr("text-anchor", "middle").text(a);
  if (a === PEDIDO.anoIncompleto) {
    rotAno.append("text").attr("class", "ano-nota").attr("x", Math.min(cx + 30, W - 1)).attr("y", yAnos + 15).attr("text-anchor", "end").text("(incompleto)");
  }
  // Total do ano (com e sem termo de visualização) no topo da coluna
  const n = porAno.get(a).length;
  const linhas = Math.ceil(nCinza(a) / porLinha);
  rotAno.append("text").attr("class", "total").attr("x", cx).attr("y", yBase - linhas * passo - 6).attr("text-anchor", "middle").text(n);
});

// Legenda, no canto superior esquerdo, por cima das colunas baixas dos primeiros anos
const legenda = svg.append("g").attr("class", "legend").attr("aria-hidden", "true").attr("transform", `translate(${mL + 2},${yTopo + 8})`);
const itensLegenda = [
  { tipo: "corpus", nome: "Sem termo de visualização", n: nCorpus - nVis, desc: "por cima da linha de base" },
  { tipo: "titulo", texto: `Com termo de visualização (${nVis}), por baixo da linha de base, pelo papel da visualização` },
  ...PAPEIS.map(p => ({ tipo: p.id, nome: p.nome, n: nPapel(p.id), desc: p.desc, sub: p.sub }))
];
let yl = 0;
itensLegenda.forEach(it => {
  const g = legenda.append("g").attr("transform", `translate(0,${yl})`);
  if (it.tipo === "titulo") {
    g.append("text").attr("class", "titulo-legenda").attr("x", 0).attr("dominant-baseline", "central").text(it.texto);
    yl += 21;
    return;
  }
  desenharMarca(g, it.tipo, 6, 0, 4.5);
  const t = g.append("text").attr("x", 18).attr("dominant-baseline", "central");
  t.append("tspan").attr("class", "nome").text(it.nome);
  t.append("tspan").text(` (${it.n})${it.desc ? ", " + it.desc : ""}`);
  if (it.sub) {
    g.append("text").attr("x", 18).attr("y", 17).attr("dominant-baseline", "central").text(it.sub);
    yl += 17;
  }
  yl += it.tipo === "corpus" ? 26 : 19;
});

function corPapel(id) {
  const p = PAPEIS.find(q => q.id === id);
  return p ? css(p.cor) : null;
}
function desenharMarca(g, tipo, cx, cy, r) {
  if (tipo === "corpus") return g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r).attr("fill", css("--corpus"));
  return g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r).attr("fill", corPapel(tipo));
}

// Pontos. Os que têm termo de visualização entram na ordem de tabulação; os outros alcançam-se com as setas.
const nomePapel = o => o.papel ? papelInfo(o.papel).nome : null;
const papelTexto = o => detalheDe(o.id) || nomePapel(o).toLowerCase();
const rotuloAria = o => `${o.ano}, ${TIPOS[o.tipo] || o.tipo}${o.papel ? ", " + papelTexto(o) : ", sem termo de visualização"}. ${o.titulo}`;
const ordemDom = [...obras].sort((a, b) => (a.papel ? 0 : 1) - (b.papel ? 0 : 1) || a.ano - b.ano || a.i - b.i);
const gPontos = svg.append("g");
const pontos = gPontos.selectAll("circle.ponto").data(ordemDom, o => o.id).join("circle")
  .attr("class", "ponto")
  .attr("cx", o => o.cx).attr("cy", o => o.cy)
  .attr("fill", o => o.papel ? corPapel(o.papel) : css("--corpus"))
  .attr("r", o => o.papel ? raioCor : raio)
  .attr("tabindex", o => o.papel ? 0 : -1)
  .attr("role", "img")
  .attr("aria-label", rotuloAria);
const elDe = new Map();
pontos.each(function (o) { elDe.set(o.id, this); });

// Marcador do ponto ativo (rato, teclado ou clique), maior do que o ponto
const marcador = svg.append("circle").attr("class", "marcador").attr("r", 6).attr("aria-hidden", "true").style("display", "none");

// ---- Dicas --------------------------------------------------------------------------------------
const tooltip = d3.select("#tooltip");
function preencherDica(linhas) {
  const el = tooltip.node();
  el.replaceChildren();
  linhas.forEach((l, k) => {
    const s = document.createElement(k === 0 ? "strong" : "span");
    if (k > 0) s.className = "sec";
    s.textContent = l;
    el.appendChild(s);
  });
}
function mostrar(px, py, linhas) {
  preencherDica(linhas);
  const el = tooltip.node();
  tooltip.style("opacity", 1);
  const w = el.offsetWidth, h = el.offsetHeight;
  const left = px + 14 + w > window.innerWidth - 8 ? px - 14 - w : px + 14;
  const top = py + 14 + h > window.innerHeight - 8 ? py - 14 - h : py + 14;
  tooltip.style("left", Math.max(8, left) + "px").style("top", Math.max(8, top) + "px");
}
const esconderDica = () => tooltip.style("opacity", 0);
const linhasObra = o => {
  const l = [o.titulo, `${o.ano}, ${TIPOS[o.tipo] || o.tipo}${o.ano === PEDIDO.anoIncompleto ? " (ano incompleto)" : ""}`];
  if (o.papel) {
    l.push(`Papel da visualização, ${papelTexto(o)}`);
    const r = razaoDe(o.id);
    if (r) l.push(r);
    l.push(`Classificado pelo ${baseDe(o.id)}`);
  }
  return l;
};

let ativo = null;   // ponto com a dica
let fixado = null;  // ponto marcado com um clique
function ativar(o, px, py) {
  ativo = o;
  marcador.style("display", null).attr("cx", o.cx).attr("cy", o.cy);
  if (px === undefined) {
    const r = elDe.get(o.id).getBoundingClientRect();
    px = r.left + r.width / 2; py = r.top + r.height / 2;
  }
  mostrar(px, py, linhasObra(o));
}
function desativar() {
  ativo = null;
  marcador.style("display", "none");
  esconderDica();
}

// O rato encontra o ponto mais próximo (alvo maior do que o ponto), até 10 px de distância
const delaunay = d3.Delaunay.from(obras, o => o.cx, o => o.cy);
const alvo = svg.append("rect").attr("class", "alvo").attr("aria-hidden", "true")
  .attr("x", 0).attr("y", yTopo).attr("width", W).attr("height", yFundoCor + 6 - yTopo);
function maisProximo(event) {
  const [mx, my] = d3.pointer(event, svg.node());
  const o = obras[delaunay.find(mx, my)];
  return (o && Math.hypot(o.cx - mx, o.cy - my) <= 10) ? o : null;
}
alvo.on("pointermove", event => {
  if (fixado) return;
  const o = maisProximo(event);
  if (o) ativar(o, event.clientX, event.clientY); else desativar();
}).on("pointerleave", () => { if (!fixado) desativar(); })
  .on("click", event => {
    const o = maisProximo(event);
    if (!o || o === fixado) { fixado = null; desativar(); return; }
    fixado = o;
    ativar(o, event.clientX, event.clientY);
  });

// Teclado: foco num ponto mostra a dica; as setas percorrem todos os pontos
pontos.on("focus", function (event, o) { fixado = null; ativar(o); })
  .on("blur", () => { if (!fixado) desativar(); })
  .on("keydown", function (event, o) {
    const lista = porAno.get(o.ano);
    let destino = null;
    const anoVizinho = passo => {
      let k = anos.indexOf(o.ano) + passo;
      while (k >= 0 && k < anos.length && porAno.get(anos[k]).length === 0) k += passo;
      return (k >= 0 && k < anos.length) ? porAno.get(anos[k]) : null;
    };
    switch (event.key) {
      case "ArrowUp": destino = lista[o.i + 1]; break;
      case "ArrowDown": destino = lista[o.i - 1]; break;
      case "ArrowRight": { const l = anoVizinho(1); if (l) destino = l[Math.min(o.i, l.length - 1)]; break; }
      case "ArrowLeft": { const l = anoVizinho(-1); if (l) destino = l[Math.min(o.i, l.length - 1)]; break; }
      case "Home": destino = lista[0]; break;
      case "End": destino = lista[lista.length - 1]; break;
      default: return;
    }
    event.preventDefault();
    if (destino) elDe.get(destino.id).focus();
  });

d3.select(document).on("keydown.dica", event => {
  if (event.key !== "Escape") return;
  fixado = null;
  desativar();
  barraAtiva(null);
});
d3.select(window).on("scroll resize", () => {
  if (ativo && (fixado || document.activeElement === elDe.get(ativo.id))) ativar(ativo);
});

// ---- Painel de comparação (gráfico à parte, com um só eixo) ---------------------------------------
const PW = 400, labelW = 178, barX = labelW + 8, valorW = 50;
const barW = PW - barX - valorW;
const linhasPainel = comparacao.filter(c => !c.referencia).sort((a, b) => b.pct - a.pct);
const ref = comparacao.find(c => c.referencia);
const xp = d3.scaleLinear().domain([0, Math.max(14, Math.ceil(d3.max(linhasPainel, c => c.pct)))]).range([barX, barX + barW]);

const psvg = d3.select("#painel").append("svg").attr("width", "100%").attr("role", "group")
  .attr("aria-label", `Parte dos trabalhos com termo de visualização, de 2020 a 2026, em ${linhasPainel.length} literaturas, com a informática como referência. A mesma informação está nas tabelas a seguir à figura.`);

// Rótulos com quebra de linha, medidos antes de fixar a altura de cada linha
const topoPainel = 28, alturaMin = 30, espessura = 14, entreLinhas = 15;
const gRot = psvg.append("g").attr("aria-hidden", "true");
let yp = topoPainel;
linhasPainel.forEach(c => {
  const t = gRot.append("text").attr("class", "rotulo" + (c.destaque ? " destaque" : "")).attr("x", labelW).attr("text-anchor", "end");
  const palavras = c.nome.split(" ");
  const linhas = [];
  let atual = "";
  const medir = s => { t.text(s); return t.node().getComputedTextLength(); };
  palavras.forEach(p => {
    const prova = atual ? atual + " " + p : p;
    if (atual && medir(prova) > labelW - 4) { linhas.push(atual); atual = p; } else atual = prova;
  });
  if (atual) linhas.push(atual);
  t.text(null);
  const h = Math.max(alturaMin, linhas.length * entreLinhas + 10);
  c.y0 = yp; c.h = h; c.yc = yp + h / 2;
  linhas.forEach((l, k) => t.append("tspan").attr("x", labelW).attr("y", c.yc + (k - (linhas.length - 1) / 2) * entreLinhas)
    .attr("dominant-baseline", "central").text(l));
  yp += h;
});
const fundoPainel = yp;

// Grelha e eixo (um só eixo, em percentagem)
const ticks = xp.ticks(3);
const gEixo = psvg.append("g").attr("aria-hidden", "true");
ticks.forEach(v => {
  gEixo.append("line").attr("class", v === 0 ? "baseline" : "grid").attr("x1", xp(v) + 0.5).attr("x2", xp(v) + 0.5)
    .attr("y1", topoPainel - 4).attr("y2", fundoPainel + 2);
  gEixo.append("text").attr("class", "tick").attr("x", xp(v)).attr("y", fundoPainel + 16).attr("text-anchor", "middle").text(local.format("d")(v) + "\u00a0%");
});

// Barras: extremidade de dados arredondada, base reta
const formaBarra = (x1, y, w, h, r) => {
  r = Math.min(r, w, h / 2);
  return `M${x1},${y}H${x1 + w - r}A${r},${r} 0 0 1 ${x1 + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x1 + w - r},${y + h}H${x1}Z`;
};
const linhasDica = c => [
  `${fmtPct(c.pct)}, ${fmtInt(c.com)} de ${fmtInt(c.total)} trabalhos`,
  c.nome,
  `Pesquisa no título e no resumo, ${c.expressao}`
];
let barraFixada = null;
function barraAtiva(el) {
  psvg.selectAll("g.barra").classed("ativa", function () { return this === el; });
  barraFixada = el;
  if (!el) esconderDica();
}
const barras = psvg.selectAll("g.barra").data(linhasPainel).join("g").attr("class", "barra")
  .attr("tabindex", 0).attr("role", "img")
  .attr("aria-label", c => `${c.nome}, ${fmtPct(c.pct)}, ${fmtInt(c.com)} de ${fmtInt(c.total)} trabalhos`);
barras.append("rect").attr("x", 0).attr("width", PW).attr("y", c => c.y0).attr("height", c => c.h).attr("fill", "transparent");
barras.append("path").attr("class", "forma")
  .attr("d", c => formaBarra(xp(0) + 1, c.yc - espessura / 2, Math.max(1, xp(c.pct) - xp(0) - 1), espessura, 4))
  .attr("fill", c => c.destaque ? css("--barra-destaque") : css("--barra"));
barras.append("text").attr("class", "valor").attr("x", c => xp(c.pct) + 6).attr("y", c => c.yc)
  .attr("dominant-baseline", "central").attr("font-weight", c => c.destaque ? 600 : null).text(c => fmtPct(c.pct));
barras.on("pointermove", (event, c) => { if (!barraFixada) mostrar(event.clientX, event.clientY, linhasDica(c)); })
  .on("pointerleave", () => { if (!barraFixada) esconderDica(); })
  .on("focus", function (event, c) {
    const r = this.getBoundingClientRect();
    mostrar(r.left + labelW, r.top + r.height / 2, linhasDica(c));
  })
  .on("blur", () => { if (!barraFixada) esconderDica(); })
  .on("click", function (event, c) {
    if (barraFixada === this) { barraAtiva(null); return; }
    barraAtiva(this);
    mostrar(event.clientX, event.clientY, linhasDica(c));
  });

// Linha de referência da informática, por cima das barras, com o nome e o valor
const xr = xp(ref.pct);
psvg.append("line").attr("class", "referencia").attr("aria-hidden", "true")
  .attr("x1", xr).attr("x2", xr).attr("y1", topoPainel - 6).attr("y2", fundoPainel);
psvg.append("text").attr("class", "referencia-texto").attr("aria-hidden", "true")
  .attr("x", xr + 5).attr("y", topoPainel - 10)
  .text(`Informática, ${fmtPct(ref.pct)}`);
psvg.attr("viewBox", `0 0 ${PW} ${Math.ceil(fundoPainel + 24)}`);

// Um clique fora das barras e dos pontos esconde a dica fixada
d3.select(document).on("click.dica", event => {
  if (!event.target.closest("g.barra") && barraFixada) barraAtiva(null);
});

// ---- Tabelas para leitores de ecrã ----------------------------------------------------------------
const tab = d3.select("#tabela");
function tabela(legenda, cabecalho, linhas) {
  const t = tab.append("table");
  t.append("caption").text(legenda);
  const tr = t.append("thead").append("tr");
  cabecalho.forEach(h => tr.append("th").attr("scope", "col").text(h));
  const corpo = t.append("tbody");
  linhas.forEach(l => {
    const r = corpo.append("tr");
    l.forEach((v, k) => (k === 0 ? r.append("th").attr("scope", "row") : r.append("td")).text(v));
  });
}
const papeisUsados = PAPEIS;
tabela(`Trabalhos por ano de publicação e papel da visualização (${PEDIDO.anoIncompleto} incompleto)`,
  ["Ano", "Total", "Sem termo de visualização", ...papeisUsados.map(p => p.nome)],
  anos.map(a => {
    const l = porAno.get(a);
    return [a + (a === PEDIDO.anoIncompleto ? " (incompleto)" : ""), l.length, l.filter(o => !o.papel).length,
      ...papeisUsados.map(p => l.filter(o => o.papel === p.id).length)];
  }));
tabela("Trabalhos com termo de visualização no título ou no resumo",
  ["Título", "Ano", "Tipo", "Papel da visualização", "Razão", "Base da classificação"],
  obras.filter(o => o.papel).sort((a, b) => a.ano - b.ano || ORDEM.indexOf(a.papel) - ORDEM.indexOf(b.papel))
    .map(o => [o.titulo, o.ano, TIPOS[o.tipo] || o.tipo, nomePapel(o) + (detalheDe(o.id) ? ", " + detalheDe(o.id) : ""), razaoDe(o.id) || "", baseDe(o.id)]));
tabela("Parte dos trabalhos que mencionam visualização, de 2020 a 2026",
  ["Literatura", "Com termo de visualização", "Total", "Parte", "Pesquisa no título e no resumo"],
  [...linhasPainel, ref].map(c => [c.nome + (c.referencia ? " (referência)" : ""), fmtInt(c.com), fmtInt(c.total), fmtPct(c.pct), c.expressao]));
