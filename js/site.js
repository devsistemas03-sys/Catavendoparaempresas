{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
const guarda = { le(k, v) { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, poe(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const cvt = '<svg aria-hidden="true"><use href="#cv"/></svg>', zapi = '<svg aria-hidden="true"><use href="#zap"/></svg>';
const X = '<button class="x" type="button" aria-label="Fechar">×</button>';
const unid = (n, u = "presente") => `${n} ${u}${n === 1 ? "" : "s"}`;

/* ---------- estado ---------- */
const est = Object.assign({ id: novoId(), itens: [], pessoas: 30, enviado: false, d: {} }, guarda.le("catavento", {}));
const vale = i => { try { return !!le1(cod1(i)) && !(i.t === "k" && kit(i.id).aviso); } catch { return false; } };
/* Preços digitados na área da equipe: valem só neste aparelho, até entrarem em js/precos.js */
const PRECOS_SITE = { ...PRECOS }; Object.assign(PRECOS, guarda.le("catavento-precos-2027", {}));
est.itens = est.itens.filter(vale);
const CFG0 = () => ({ base:"tampa", cor:0, tam:1, fita:0, itens:[leItem("garrafa-caneca:verde")], lp:1, lt:1, lc:0 });
if (est.cfg?.base === "sacola" && est.cfg.itens?.some(x => GRANDES.includes(x.id))) Object.assign(est.cfg, { base:"livre", tam:2 });   // mochila e mala não vão mais na sacola
est.cfg = est.cfg && vale({ t:"m", q:10, cfg:est.cfg }) && cabeEm(est.cfg.base, est.cfg.itens, est.cfg.tam) ? est.cfg : CFG0();
est.d = Object.assign({ nome:"", empresa:"", cidade:"", data:"", obs:"", pag:"", feito:"", motivo:"Boas-vindas" }, est.d);
if (!PAGAMENTOS.includes(est.d.pag)) est.d.pag = "";
if (!CARTAS[est.d.motivo]) est.d.motivo = "Boas-vindas";
const salva = () => guarda.poe("catavento", est);
const total = () => est.itens.reduce((s, i) => s + i.q, 0);

$("#faixa").hidden = !LOJA.prototipo;
$$("[data-zap]").forEach(a => a.href = linkZap(a.dataset.zap));

/* ---------- vento: o catavento gira sozinho, com a rolagem, o mouse e as trocas ---------- */
let ang = 0, vel = 0, voltas = 0;
const rodas = [["#roda", 1], [".roda2", -.6], [".roda4", .5], [".roda5", .8]].map(([s, f]) => ({ el: $(s), f, vis: false }));
const olho = new IntersectionObserver(es => es.forEach(e => rodas.find(r => r.el === e.target).vis = e.isIntersecting));
rodas.forEach(r => olho.observe(r.el));
const sopra = v => { if (!calmo) vel = Math.max(-26, Math.min(26, vel + v)); };
let antes = 0;
const quadro = t => {
  const dt = Math.min(50, t - antes) / 16.7; antes = t;
  vel *= .965 ** dt; ang += (vel + .1) * dt;
  for (const r of rodas) if (r.vis) r.el.style.transform = `rotate(${(ang * r.f).toFixed(2)}deg)`;
  requestAnimationFrame(quadro);
};
if (!calmo) requestAnimationFrame(quadro);
const giraLogo = () => { voltas++; $(".giro-logo").style.transform = `rotate(${voltas * 360}deg)`; };
let y0 = scrollY;
addEventListener("scroll", () => { sopra((scrollY - y0) * .012); y0 = scrollY; $(".topo").classList.toggle("solto", scrollY > 60); }, { passive: true });

/* ---------- palco ---------- */
let atual = 0, troca = 0; const pronto = {};
const espera = ms => new Promise(r => setTimeout(r, ms));
const opDe = {}, opK = k => opDe[k.id] ?? opPadrao(k);       // marca escolhida em cada kit
const cenaKit = k => cena(cfgKit(k, opK(k))), nomesKit = (k, op = opK(k)) => { const c = cfgKit(k, op); return [...c.itens.map(x => nomeCor(prod(x.id), x.cor)), ...(c.base === "sacola" ? ["Sacola Catavento"] : []), "Carta com o nome de quem recebe"]; };
/* Miniaturas para trocar a marca do café, do vinho, do espumante ou a erva do chá sem sair do cartão */
const pecasTroca = k => [leItem(k.itens[k.troca.n]), leItem(k.troca.com)];
const botoesTroca = (k, op, attr) => !k.troca ? "" : `<div class="troca" role="group" aria-label="${esc(k.troca.nome)}"><span class="pq">${esc(k.troca.nome)} <b>${esc(prod(pecasTroca(k)[trocaOp(op)].id).nome)}</b></span><div>${pecasTroca(k).map((x, i) => `<button type="button" ${attr} data-v="${i * 10 + marcaOp(op)}" aria-pressed="${i === trocaOp(op)}" aria-label="${esc(prod(x.id).nome)}" title="${esc(prod(x.id).nome)}"><img src="${arqFoto(prod(x.id), x.cor)}" alt=""></button>`).join("")}</div></div>`;
const marcasKit = k => `<div data-tk="${k.id}">${marcasDe(k, opK(k), `data-op="${k.id}"`)}</div>`;
const marcasDe = (k, op, attr) => { const n = posOp(k); if (n < 0) return botoesTroca(k, op, attr); const p = prod(leItem(k.itens[n]).id), m = marcaOp(op);
  return `<div class="troca" role="group" aria-label="${esc(p.op)}"><span class="pq">${esc(p.op)} <b>${esc(p.cores[m][0])}</b></span><div>${p.cores.map((x, i) => `<button type="button" ${attr} data-v="${op - m + i}" aria-pressed="${i === m}" aria-label="${esc(x[0])}" title="${esc(x[0])}"><img src="${arqFoto(p, i)}" alt=""></button>`).join("")}</div></div>${botoesTroca(k, op, attr)}`; };
/* A carta aparece por cima, sobe e revela os presentes */
function mostraCarta(el) { const q = el.querySelector(".cxq"); if (calmo || !q) return; q.querySelector(".env")?.remove(); q.insertAdjacentHTML("beforeend", cartaTopo()); q.lastElementChild.onanimationend = e => e.currentTarget.remove(); }
const lid = k => ehCaixa(k.base) ? soTampa(cfgKit(k), true) : "";
const carrega = k => pronto[k.id + opK(k)] ??= Promise.all(arquivos(cenaKit(k) + lid(k)).map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; })));
$("#abas").innerHTML = KITS.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false">${cvt}${esc(p.nome)}</button>`).join("");
const avisar = p => `<a class="bt" href="${esc(linkZap(p.mensagem))}" target="_blank" rel="noopener">${zapi}Avisar quando abrir</a>`;
const preco = i => { const u = unitario(i); return u === null ? `<b class="sv">Valor no WhatsApp</b>` : `<b>${real(u)}</b> <span>no Pix</span><span class="est">${real(unitario(i, true))} em 3x sem juros</span><span class="est">${i.q} unidades: ${real(parcial(i))} no Pix</span>`; };
function ficha() {
  const p = KITS[atual];
  $("#ficha").innerHTML = `<h2>${esc(p.nome)}</h2><p class="frase">${esc(p.frase)}</p>${marcasKit(p)}
    <div class="b">${p.aviso ? avisar(p) : `<button class="bt" type="button" data-add="k:${p.id}">Pôr ${est.pessoas} no carrinho</button>`}<button class="link" type="button" data-ver="k:${p.id}">Ver o que vem no kit</button></div>`;
}
function pinta() {
  const p = KITS[atual];
  $(".palco").style.setProperty("--cor", p.fundo); $(".topo").style.setProperty("--cor", p.fundo);
  $("#caixa").innerHTML = cenaKit(p); $("#caixa").setAttribute("aria-label", `Kit ${p.nome}: ${nomesKit(p).join(", ")}`);
  $$("#abas button").forEach((b, i) => b.setAttribute("aria-pressed", i === atual));
  const b = $("#abas").children[atual], a = $("#abas"); a.scrollTo({ left: b.offsetLeft - (a.clientWidth - b.offsetWidth) / 2, behavior: calmo ? "auto" : "smooth" });
  ficha();
}
async function vai(n, dir = 1) {
  n = (n + KITS.length) % KITS.length; if (n === atual) return;
  const velho = KITS[atual]; atual = n; const eu = ++troca, tampa = $("#tampa"), caixa = $("#caixa"), k = KITS[n], tem = ehCaixa(k.base) && k.base === velho.base;
  if (calmo) return pinta();
  sopra(dir * 15); giraLogo(); caixa.style.setProperty("--dir", dir);
  const jaCaixa = !!caixa.querySelector(".cx") && tem;
  if (jaCaixa) { if (!tampa.classList.contains("fecha")) tampa.innerHTML = lid(velho); void tampa.offsetWidth; tampa.classList.add("fecha"); } else { tampa.classList.remove("fecha"); caixa.className = "sai"; }
  await Promise.all([espera(jaCaixa ? 400 : 260), carrega(k)]); if (eu !== troca) return;
  caixa.className = ""; void caixa.offsetWidth; pinta(); if (jaCaixa) tampa.innerHTML = lid(k); caixa.className = jaCaixa ? "treme" : "chega";
  await espera(230); if (eu !== troca) return;
  if (jaCaixa || ehCaixa(k.base)) mostraCarta(caixa); tampa.classList.remove("fecha");
}
$("#abas").onclick = e => { const b = e.target.closest("button"); if (b) vai(+b.dataset.i, +b.dataset.i > atual ? 1 : -1); };
$("#ant").onclick = () => vai(atual - 1, -1); $("#prox").onclick = () => vai(atual + 1);
let x0 = null; const palco = $("#cena");
palco.addEventListener("pointerdown", e => { if (!e.target.closest("button")) x0 = e.clientX; });
palco.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || x0 !== null) sopra(e.movementX * .02); });
addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) vai(atual + (e.clientX < x0 ? 1 : -1), e.clientX < x0 ? 1 : -1); x0 = null; });
addEventListener("pointercancel", () => x0 = null);
pinta(); setTimeout(() => KITS.forEach(carrega), 1500);
if (!calmo) { const t = $("#tampa"); t.innerHTML = lid(KITS[0]); t.classList.add("fecha"); Promise.all([espera(650), carrega(KITS[0])]).then(() => { if (!troca) { mostraCarta($("#caixa")); t.classList.remove("fecha"); sopra(14); } }); }

/* ---------- vitrine ---------- */
let cat = CATEGORIAS[0][0]; const corDe = {};
/* Bolinhas de cor, ou nomes quando a escolha é de marca, café ou erva */
const bolinhas = (p, c, attr) => semCor(p) ? "" : p.op ? `<div class="marcas fotos" role="group" aria-label="${esc(p.op)}">${p.cores.map((x, i) => `<button type="button" ${attr} data-c="${i}" aria-pressed="${i === c}"><img src="${arqFoto(p, i)}" alt=""><span>${esc(x[0])}${x[4] ? `<small>${esc(x[4])}</small>` : ""}</span></button>`).join("")}</div>` : `<div class="cores" role="group" aria-label="Cor de ${esc(p.nome)}">${p.cores.map((x, i) => `<button type="button" ${attr} data-c="${i}" aria-pressed="${i === c}" aria-label="${esc(x[0])}" title="${esc(x[0])}" style="--h:${x[1]}"></button>`).join("")}</div>`;
const usoKit = p => cfgKit(p, opK(p)).itens.map(x => prod(x.id).nome).join(", ") + " e carta";
const cartaoKit = p => { const i = { t:"k", id:p.id, op:opK(p), q:est.pessoas };
  return `<article class="kit" style="--c:${p.fundo}"><button class="foto" type="button" data-ver="k:${p.id}" aria-label="Ver detalhes do kit ${esc(p.nome)}">${cvt}${cenaKit(p)}${p.aviso ? `<span class="selo">${esc(p.aviso)}</span>` : ""}</button>
    <h3>${esc(p.nome)}</h3><p class="uso" data-uso="${p.id}">${esc(usoKit(p))}</p>${marcasKit(p)}<p class="val">${preco(i)}</p>
    <div class="b">${p.aviso ? avisar(p) : `<button class="bt" type="button" data-add="k:${p.id}">Pôr ${est.pessoas} no carrinho</button>`}<button class="link" type="button" data-ver="k:${p.id}" aria-label="Detalhes do kit ${esc(p.nome)}">Detalhes</button></div></article>`; };
const cartaoProd = p => { const c = corDe[p.id] || 0;
  return `<article class="kit prod" data-prod="${p.id}"><button class="foto" type="button" data-ver="p:${p.id}" aria-label="Ver detalhes de ${esc(p.nome)}">${cvt}<img src="${arqFoto(p, c, semCor(p))}" alt="${esc(nomeCor(p, c))}" loading="lazy"></button>
    ${bolinhas(p, c, `data-cor="${p.id}"`)}<h3>${esc(p.nome).replace(/(\d) (L|ml|peças)\b/g, "$1\u00a0$2")}</h3><p class="uso">${esc(p.uso)}</p><p class="val">${preco({ t:"p", id:p.id, cor:c, q:est.pessoas })}</p>
    <div class="b"><button class="bt" type="button" data-add="p:${p.id}">Pôr ${est.pessoas} no carrinho</button><button class="link" type="button" data-ver="p:${p.id}" aria-label="Detalhes de ${esc(p.nome)}">Detalhes</button></div></article>`; };
const contaCat = c => AVULSOS.filter(p => p.cat?.includes(c)).length + (c === "kits" ? KITS.length : 0);
$("#cats").innerHTML = CATEGORIAS.map(([id, n]) => `<button type="button" data-cat="${id}" aria-pressed="false">${cvt}<span>${esc(n)}</span><small>${contaCat(id)}</small></button>`).join("");
function grade() {
  $$("#cats button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
  const ps = AVULSOS.filter(p => p.cat.includes(cat)).map(cartaoProd).join("");
  $("#grade").innerHTML = cat === "kits" ? `<div class="grade">${KITS.map(cartaoKit).join("")}</div><h3 class="sep">Kits de um tema só, com o seu logo</h3><div class="grade quatro">${ps}</div>` : `<div class="grade quatro">${ps}</div>`;
}
$("#cats").onclick = e => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.cat; sopra(8); grade(); };
$("#grade").addEventListener("click", e => { const b = e.target.closest("[data-cor]"); if (!b) return; const id = b.dataset.cor, c = +b.dataset.c, p = prod(id), art = b.closest("article"); corDe[id] = c; art.querySelector(".foto img").src = arqFoto(p, c); art.querySelector(".foto img").alt = nomeCor(p, c); art.querySelectorAll("[data-cor]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
const campoP = $("#pessoas");
const pessoas = (n, escreve = true) => { est.pessoas = limitaQtd(n); if (escreve) campoP.value = est.pessoas; salva(); grade(); ficha(); if (etapa === 3) corpo(); };
campoP.oninput = () => { if (+campoP.value >= LOJA.minimo) pessoas(campoP.value, false); };
campoP.onchange = () => pessoas(campoP.value);
$$("[data-p]").forEach(b => b.onclick = () => pessoas(est.pessoas + +b.dataset.p));
let etapa = 0;
campoP.min = LOJA.minimo; campoP.value = est.pessoas; grade();

document.addEventListener("click", e => {
  const b = e.target.closest("[data-op]"); if (!b) return; const k = kit(b.dataset.op), v = +b.dataset.v; opDe[k.id] = v;
  const n = b.getAttribute("aria-label"), onde = b.closest("[data-tk]"), n0 = $$("[data-tk]").indexOf(onde);
  carrega(k).then(() => { const f = $(`#grade [data-ver="k:${k.id}"].foto`); if (f) f.querySelector(".cena-c").outerHTML = cenaKit(k); if (KITS[atual] === k) $("#caixa").innerHTML = cenaKit(k); });
  $$(`[data-tk="${k.id}"]`).forEach(x => x.innerHTML = marcasDe(k, v, `data-op="${k.id}"`)); $$(`[data-uso="${k.id}"]`).forEach(x => x.textContent = usoKit(k));
  $$("[data-tk]")[n0]?.querySelector(`[aria-label="${CSS.escape(n)}"][data-op]`)?.focus({ preventScroll:true });
});

/* ---------- adicionar ---------- */
const chaveItem = i => cod1({ ...i, q:0 });
function adiciona(novo, de) {
  if (est.enviado) { est.enviado = false; est.itens = []; est.id = novoId(); }
  novo = { ...novo, q:limitaQtd(novo.q) }; if (novo.cfg) novo.cfg = JSON.parse(JSON.stringify(novo.cfg));
  const ja = est.itens.find(i => chaveItem(i) === chaveItem(novo));
  if (ja) ja.q = limitaQtd(ja.q + novo.q); else est.itens.push(novo);
  salva(); conta(); giraLogo(); sopra(10);
  const alvo = $("#abre-pedido"), b = alvo.getBoundingClientRect(), a = de?.getBoundingClientRect();
  if (a && !calmo) {
    const v = new Image(); v.src = "img/cx/tampa_marinho.webp"; v.className = "voa"; v.style.cssText = `left:${a.left + a.width / 2 - 90}px;top:${a.top - 90}px`; document.body.append(v);
    v.animate([{ transform:"none" }, { transform:`translate(${(b.left - a.left) * .5}px,${Math.min(-120, (b.top - a.top) * .8)}px) rotate(160deg) scale(.7)`, offset:.55 }, { transform:`translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top + 30}px) rotate(360deg) scale(.12)`, opacity:.4 }], { duration:850, easing:"cubic-bezier(.4,.1,.3,1)" }).onfinish = () => { v.remove(); pulo(); };
  } else pulo();
}
/* Aviso curto depois de pôr no carrinho. Some sozinho para não cobrir a página. */
let some = 0; function avisa(t) { const f = $("#flutua"); f.innerHTML = `<span>${esc(t)}</span><span>Ver</span>`; f.hidden = false; clearTimeout(some); some = setTimeout(() => f.hidden = true, 3500); }
const pulo = () => { const b = $("#abre-pedido"); b.classList.remove("pulo"); void b.offsetWidth; b.classList.add("pulo"); };
function conta() {
  const n = est.enviado ? 0 : total(); $("#conta").textContent = n;
  
}
const deChave = s => { const [t, id] = s.split(":"); return t === "k" ? { t, id, op:opK(kit(id)), q:est.pessoas } : { t, id, cor:corDe[id] || 0, q:est.pessoas }; };
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"), v = e.target.closest("[data-ver]");
  if (a) { adiciona(deChave(a.dataset.add), a); avisa("Está no carrinho"); } else if (v) detalhe(deChave(v.dataset.ver));
});

/* ---------- detalhe ---------- */
const dk = $("#d-kit"), dp = $("#d-pedido");
[dk, dp].forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest(".x")) d.close(); }));
/* Fotos por dentro e de perto: a primeira é o próprio produto */
const fotosDe = (p, cor) => [[arqFoto(p, cor), "Por fora"], ...(p.aberto && arqFoto(p, cor, 1) !== arqFoto(p, cor) ? [[arqFoto(p, cor, 1), "Aberto"]] : []), ...(DENTRO[p.id]?.fotos || []).map(([n, t]) => [`img/d/${p.id}-${n}.webp`, t])];
/* i = kit ou produto. de = de onde veio: um kit (mostra "voltar ao kit") ou "montador". Nesses casos a peça só é vista, sem comprar. */
function detalhe(i, de) {
  const ek = i.t === "k", p = ek ? kit(i.id) : prod(i.id), D = !ek && DENTRO[p.id], podeCaixa = !ek && !de && !!p.papel, fs = ek ? [] : fotosDe(p, i.cor);
  const pecas = () => cfgKit(p, i.op).itens.map((x, n) => { const q = prod(x.id); return `<li><button type="button" data-peca="${n}"><img src="${arqFoto(q, x.cor)}" alt=""><span>${esc(nomeCor(q, x.cor))}</span><small>Ver de perto</small></button></li>`; }).join("") + `<li class="pq">${cfgKit(p, i.op).base === "sacola" ? "Vai na sacola Catavento, com " : cfgKit(p, i.op).base === "livre" ? "Vai sem caixa nem sacola, com " : "Vai na caixa com berço de papel e "}carta com o nome de quem recebe.</li>`;
  dk.innerHTML = `${X}<div class="det" style="--c:${ek ? p.fundo : "#e6ecf0"}"><div class="foto${ek ? "" : " solo"}">${cvt}<div id="k-foto">${ek ? fotoItem(i) : ""}</div>${fs.length > 1 ? `<p id="k-leg" aria-live="polite"></p><div class="fitaf" role="group" aria-label="Fotos de ${esc(p.nome)}">${fs.map(([a, t], n) => `<button type="button" data-f="${n}" aria-label="${esc(t)}"><img src="${a}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}</div><div class="inf">
    ${de?.id ? `<button class="link" type="button" id="k-volta">Voltar ao kit ${esc(kit(de.id).nome)}</button>` : ""}<h2>${esc(p.nome)}</h2><p>${esc(ek ? p.frase : p.desc || p.uso + ".")}</p>${ek ? `<p class="pq">Para ${esc(p.uso[0].toLowerCase() + p.uso.slice(1))}.</p>` : ""}
    ${ek ? "" : de ? (semCor(p) ? "" : `<p class="pq" id="k-cor"></p>`) : bolinhas(p, i.cor, "data-kc") + (semCor(p) ? "" : `<p class="pq" id="k-cor"></p>`)}
    ${ek ? `<div id="k-trocas">${marcasDe(p, i.op, "data-kop")}</div><ul class="pecas" id="k-itens">${pecas()}</ul>` : `${D?.fatos ? `<dl class="fatos">${D.fatos.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` : p.itens ? `<ul>${p.itens.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${p.medidas ? `<p class="pq">${esc(p.medidas)}</p>` : ""}${D?.nota ? `<p class="pq">${esc(D.nota)}</p>` : ""}`}
    ${ek || de ? "" : `<p class="val grande" id="k-val"></p>`}
    ${de ? "" : p.aviso ? `<p class="linha"><b>${esc(p.aviso)}.</b></p>${avisar(p)}` : `<div class="linha"><label for="k-q">Quantidade</label><span class="qtd" style="justify-self:start"><button type="button" data-d="-1" aria-label="Menos uma">−</button><input id="k-q" type="number" inputmode="numeric" min="${LOJA.minimo}" value="${i.q}"><button type="button" data-d="1" aria-label="Mais uma">+</button></span></div><button class="bt larg" type="button" id="k-add"></button>${ek ? `<p class="pq">O kit é personalizado, então o valor chega na conversa do WhatsApp.</p>` : ""}`}
    ${ek ? `<button class="bt claro larg" type="button" id="k-muda">Mudar este kit</button>` : podeCaixa ? `<button class="bt claro larg" type="button" id="k-muda">Colocar em um kit</button>` : ""}
    ${p.nota ? `<p class="nota">${esc(p.nota)}</p>` : ""}</div></div>`;
  const um = s => dk.querySelector(s), todos = s => dk.querySelectorAll(s);
  const mostra = n => { const f = fotosDe(p, i.cor)[n]; um("#k-foto").innerHTML = `<img class="so${n ? " dentro" : ""}" src="${f[0]}" alt="${esc(p.nome)}: ${esc(f[1])}">`; if (um("#k-leg")) um("#k-leg").textContent = f[1]; todos("[data-f]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.f === n)); };
  const marca = () => { const b = um("#k-add"), v = um("#k-val"), c = um("#k-cor"); if (b) b.textContent = `Pôr ${i.q} no carrinho`; if (v) v.innerHTML = preco(i); if (c) c.textContent = `${p.op ? "Escolhido" : "Cor"}: ${p.op ? p.cores[i.cor][0] + (p.cores[i.cor][4] ? `. ${p.cores[i.cor][4]}` : "") : p.cores[i.cor][0].toLowerCase()}`; };
  if (!ek) { mostra(0); todos("[data-f]").forEach(b => b.onclick = () => mostra(+b.dataset.f)); }
  else {
    const liga = () => {
      todos("[data-kop]").forEach(b => b.onclick = () => { const n = b.getAttribute("aria-label"); i.op = +b.dataset.v; um("#k-foto").innerHTML = fotoItem(i); um("#k-itens").innerHTML = pecas(); um("#k-trocas").innerHTML = marcasDe(p, i.op, "data-kop"); liga(); um(`[data-kop][aria-label="${CSS.escape(n)}"]`)?.focus({ preventScroll:true }); });
      todos("[data-peca]").forEach(b => b.onclick = () => { const x = cfgKit(p, i.op).itens[+b.dataset.peca]; detalhe({ t:"p", id:x.id, cor:x.cor, q:i.q }, i); });
    }; liga();
  }
  if (um("#k-volta")) um("#k-volta").onclick = () => detalhe(de, undefined);
  const c = um("#k-q");
  if (c) {
    c.oninput = () => { if (+c.value >= LOJA.minimo) { i.q = limitaQtd(c.value); marca(); } };
    c.onchange = () => { i.q = limitaQtd(c.value); c.value = i.q; marca(); };
    todos("[data-d]").forEach(b => b.onclick = () => { i.q = limitaQtd(i.q + +b.dataset.d); c.value = i.q; marca(); });
    um("#k-add").onclick = () => { adiciona(i); dk.close(); pedido(); };
  }
  todos("[data-kc]").forEach(b => b.onclick = () => { i.cor = +b.dataset.c; todos("[data-kc]").forEach(x => x.setAttribute("aria-pressed", x === b)); const f = um('[data-f="0"] img'); if (f) f.src = arqFoto(p, i.cor); mostra(0); marca(); });
  const m = um("#k-muda");
  if (m) m.onclick = () => { dk.close();
    if (ek) abreMontador(cfgKit(p, i.op), 1);
    else { const itens = [{ id:p.id, cor:i.cor, logo:0 }], base = p.papel === "caixa" ? "tampa" : baseGrande(p); abreMontador({ ...CFG0(), base, lp:base === "tampa" ? 1 : 0, tam:menorTam(base, itens), itens }, 1); } };
  marca(); if (!dk.open) dk.showModal(); dk.scrollTop = 0; if (de) um("#k-volta")?.focus({ preventScroll:true }); if (ek && !dk.dataset.visto) mostraCarta(um("#k-foto")); dk.dataset.visto = ek || de?.id ? "1" : "";
}
dk.addEventListener("close", () => dk.dataset.visto = "");
const baseGrande = p => GRANDES.includes(p.id) ? "livre" : "sacola";

/* ---------- montador ---------- */
const ETAPAS = ["Embalagem", "Produtos", "Logo", "Resumo"];
let aberta = true, abaP = "termicas", recado = "", oferta = null, foco = null, escolhe = null, cfg = est.cfg;
const raiz = document.documentElement.style;
function poeLogo(l) { raiz.setProperty("--lgm", `url("${l.m}")`); raiz.setProperty("--lgo", `url("${l.o}")`); }
const svgURL = cor => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 74"><g fill="${cor}" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="34" text-anchor="middle"><text x="100" y="32">SUA</text><text x="100" y="68">MARCA</text></g></svg>`);
let logo = guarda.le("catavento-logo", null); poeLogo(logo || { m:svgURL("#000"), o:svgURL("#e4572e") });
/* Lê o arquivo no próprio aparelho, tira o fundo liso e apara as sobras. Nada é enviado. */
async function leLogo(arq) {
  const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(arq); });
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const nw = im.naturalWidth || 600, nh = im.naturalHeight || 300, k = Math.min(1, 700 / Math.max(nw, nh)) * (arq.type.includes("svg") ? Math.max(1, 700 / Math.max(nw, nh)) : 1), w = Math.max(1, Math.round(nw * k)), h = Math.max(1, Math.round(nh * k));
  const cv = Object.assign(document.createElement("canvas"), { width:w, height:h }), g = cv.getContext("2d", { willReadFrequently:true }); g.drawImage(im, 0, 0, w, h);
  const dd = g.getImageData(0, 0, w, h), d = dd.data, cantos = [0, w - 1, (h - 1) * w, h * w - 1].map(i => i * 4);
  if (cantos.every(i => d[i + 3] > 250)) { const f = [d[0], d[1], d[2]]; for (let i = 0; i < d.length; i += 4) { const x = Math.max(Math.abs(d[i] - f[0]), Math.abs(d[i + 1] - f[1]), Math.abs(d[i + 2] - f[2])); d[i + 3] = Math.max(0, Math.min(255, (x - 14) * 4)); } g.putImageData(dd, 0, 0); }
  let a = w, b = h, c = -1, e = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); }
  if (c < 0) throw 0;
  const o = Object.assign(document.createElement("canvas"), { width:c - a + 1, height:e - b + 1 }); o.getContext("2d").drawImage(cv, a, b, o.width, o.height, 0, 0, o.width, o.height);
  const u = o.toDataURL("image/png"); return { m:u, o:u, nome:arq.name };
}
const cx = () => ehCaixa(cfg.base), temGrande = () => cfg.base === "livre" || cfg.itens.some(x => GRANDES.includes(x.id));
const nomeTam = t => cfg.base === "livre" ? "montagem sem embalagem" : cx() ? `caixa ${TAMANHOS[t][0].toLowerCase()}` : `sacola ${SACOLAS[t][0].toLowerCase()}`, cabe = (itens, t) => cabeEm(cfg.base, itens, t);
const teto = c => ehCaixa(c.base) || c.base === "livre" ? MAX_ITENS : SACOLAS[c.tam][4], doTipo = (b, p) => p.papel === "caixa" || (!!p.papel && (b === "livre" || (b === "sacola" && !GRANDES.includes(p.id))));
/* Diz se a lista de itens cabe na embalagem. Devolve o motivo, ou vazio. */
function naoCabe(c) {
  const s = c.base === "sacola", nome = c.base === "livre" ? "montagem" : s ? `sacola ${SACOLAS[c.tam][0].toLowerCase()}` : `caixa ${TAMANHOS[c.tam][0].toLowerCase()}`;
  if (c.itens.length > (s ? SACOLAS[2][4] : MAX_ITENS)) return `Kit cheio: leva até ${MAX_ITENS} itens, mais a carta. Tire um para colocar outro.`;
  return cabeEm(c.base, c.itens, c.tam) ? "" : `Não cabe na ${nome}.`;
}
/* Ainda entra algum produto na embalagem atual? */
const temVaga = () => cfg.itens.length < teto(cfg) && TUDO.some(p => cabeAqui(p) && !cfg.itens.some(x => x.id === p.id) && !naoCabe({ ...cfg, itens:[...cfg.itens, { id:p.id, cor:0, logo:0 }] }));
/* Tenta colocar. Se não couber, explica e oferece o tamanho maior quando ele resolve. */
function tentaPor(novo) {
  const itens = [...cfg.itens, novo], p = prod(novo.id), E = cx() ? "A caixa" : "A sacola";
  if (!naoCabe({ ...cfg, itens })) { cfg = { ...cfg, itens }; ativo = itens.length - 1; return true; }
  const t = tams(cfg.base).find(n => n > cfg.tam && cabe(itens, n)), cheia = !temVaga();
  if (t) { oferta = { tam:t, novo }; recado = `${cheia ? `A ${nomeTam(cfg.tam)} está cheia.` : `${p.nome} não cabe no espaço que sobrou na ${nomeTam(cfg.tam)}.`} Na ${nomeTam(t).split(" ")[1]} entra tudo.`; }
  else recado = cheia ? `${E} está cheia: não cabe mais nenhum item. Tire um antes de colocar outro.` : `${p.nome} não cabe junto com os outros, nem na ${nomeTam(tams(cfg.base).at(-1))}. Tire um item antes ou escolha algo menor.`;
  return false;
}
let vez = 0, mostrada = "", focado = null, antiga = null, carregadas = new Map();
const baixa = h => Promise.race([espera(1500), Promise.all(arquivos(h).map(u => { if (!carregadas.has(u)) carregadas.set(u, new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; })); return carregadas.get(u); }))]);
/* Mostra o kit. Na sacola, o item novo cai dentro. Se a caixa está aberta e algo mudou dentro, a tampa fecha, troca e abre. */
async function vista() {
  const eu = ++vez, n = cfg.itens.length, v = $("#v-cena"), x = etapa === 2 && foco !== null ? cfg.itens[foco] : null, sac = !cx();
  const fecha = !x && !sac && !aberta, livre = cfg.base === "livre", fora = sac && (livre || !aberta), h = fecha ? fechada(cfg) : livre ? cena(cfg) : sac ? cenaSacola(cfg, fora) : cena(cfg), chave = h + (x ? "|" + foco + deFrente(x) : ""), antes = antiga;
  const cheia = n && !temVaga(), ocup = cheia ? 1 : Math.min(.97, livre ? n / MAX_ITENS : sac ? cheioSac(cfg.itens, cfg.tam) : ocupado(cfg));
  $("#v-info").textContent = x ? `${nomeCor(prod(x.id), x.cor)}, de perto` : `${livre ? "Sem embalagem" : nomeTam(cfg.tam).replace(/^./, l => l.toUpperCase())}${cheia ? " cheia" : `: ${n ? `${n} ${n === 1 ? "item" : "itens"}` : "vazia"}`}`;
  const bar = $("#v-bar"); bar.style.setProperty("--p", pct(ocup)); bar.classList.toggle("cheia", !!cheia); bar.setAttribute("aria-valuenow", Math.round(ocup * 100));
  $("#v-abre").hidden = sac && (!n || livre && !x); $("#v-abre").textContent = x ? "Ver o kit" : sac ? (fora ? "Guardar na sacola" : "Ver os itens fora") : fecha ? "Abrir a caixa" : "Fechar a caixa";
  const ids = cfg.itens.map(i => i.id); antiga = { base:cfg.base, tam:cfg.tam, lid:sac ? "" : soTampa(cfg), aberta:!fecha, fora, ids };
  if (chave === mostrada && !v.querySelector(".v-tampa")) return;
  const anima = !calmo && mostrada && visivel; mostrada = chave;
  if (x) {   // o produto sai da embalagem e fica de frente
    const novo = focado !== x.id; focado = x.id; await baixa(h + deFrente(x)); if (eu !== vez) return;
    v.classList.remove("fechando"); v.innerHTML = `<div class="fundo">${h}</div><div class="saiu${novo && anima ? " sobe" : ""}">${deFrente(x)}</div>`; return;
  }
  const vinhaFoco = focado !== null; focado = null;
  if (!anima || fecha && !antes?.aberta || vinhaFoco) { await baixa(h); if (eu === vez) { v.classList.remove("fechando"); v.innerHTML = h; } return; }
  sopra(9);
  const mesma = antes && antes.base === cfg.base && v.querySelector(".cena-c");
  if (sac) {
    const troca = !mesma || antes.tam !== cfg.tam, caem = fora ? [] : ids.filter(i => troca || antes.fora || !antes.ids.includes(i));
    if (troca || fora !== antes.fora) { v.classList.add("some"); await espera(170); }
    await baixa(h); if (eu !== vez) return;
    v.classList.remove("fechando", "some", "chega"); v.innerHTML = fora ? h : cenaSacola(cfg, false, caem); if (caem.length) return;
    if (troca || fora) { void v.offsetWidth; v.classList.add("chega"); } return;
  }
  v.classList.remove("some", "chega");
  let t = v.querySelector(".v-tampa.fecha");
  if (!t && mesma && antes.aberta) { v.querySelector(".v-tampa")?.remove(); t = document.createElement("div"); t.className = "v-tampa"; t.innerHTML = antes.lid; v.append(t); void t.offsetWidth; t.classList.add("fecha"); v.classList.add("fechando"); await espera(400); }
  await baixa(h + antiga.lid); if (eu !== vez) return;
  v.classList.add("fechando"); v.innerHTML = fecha ? h : h + `<div class="v-tampa fecha">${soTampa(cfg)}</div>`;
  if (fecha) { v.classList.remove("fechando"); return; }
  if (comCarta) { mostraCarta(v); comCarta = false; }
  t = v.lastElementChild; await espera(200); if (eu !== vez) return;
  v.classList.remove("fechando"); t.classList.remove("fecha"); await espera(620); if (eu !== vez) return; t.remove();
}
let comCarta = false;
let visivel = false; new IntersectionObserver(e => visivel = e[0].isIntersecting).observe($("#vista"));
$("#v-abre").onclick = () => { if (foco !== null && etapa === 2) { foco = null; aberta = true; return refaz(); } aberta = !aberta; comCarta = aberta && cx(); sopra(6); vista(); };
const opcoes = (nome, lista, val, k) => `<fieldset><legend>${nome}</legend><div class="chips">${lista.map((x, i) => x === null ? "" : `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${i === val}">${esc(x)}</button>`).join("")}</div></fieldset>`;
const amostras = (nome, lista, val, k) => `<fieldset><legend>${nome}</legend><div class="amostras">${lista.map((x, i) => `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${i === val}"><i class="${x[1] ? "" : "nada"}" style="--h:${x[1] || "#fff"}"></i>${esc(x[0])}</button>`).join("")}</div></fieldset>`;
const ABASP = [["termicas", "Garrafas e copos"], ["beber", "Café, vinho e chá"], ["mesa", "Caneca e papelaria"], ["kits", "Estojos"], ["outros", "Bolsas e pastas"]];
const doGrupo = g => g === "mesa" || g === "beber" ? EXTRAS.filter(p => p.grupo === g) : PRODUTOS.filter(p => p.papel && (g === "outros" ? !p.cat?.includes("termicas") && !p.cat?.includes("kits") || p.cat?.includes("pastas") : p.cat?.includes(g) && !p.cat?.includes("pastas")));
/* Busca: aceita produto, uso, conteúdo, cor e marca. "garrafa azul" já traz a garrafa na cor azul. */
let busca = "", ativo = 0;
const limpo = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), raizP = w => w.length > 4 ? w.replace(/(oes|ns|s)$/, "") : w;
const indice = TUDO.filter(p => p.papel && p.id !== "carta").map(p => ({ p, nome:limpo(p.nome), txt:limpo([p.nome, p.uso, p.desc, ...(p.itens || []), ...(p.cat || []).map(c => CATEGORIAS.find(x => x[0] === c)[1])].join(" ")), cores:p.cores.map(c => limpo(c[0])) }));
function acha(q) {
  const ws = limpo(q).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !["de", "da", "do", "para", "com", "em", "um", "uma"].includes(w)).map(raizP);
  if (!ws.length) return [];
  return indice.map(i => {
    const bate = (c, w) => c.split(/[^a-z0-9]+/).some(x => x.startsWith(w.length > 3 ? w.replace(/[ao]$/, "") : w)), nota = i.cores.length > 1 ? i.cores.map(c => ws.filter(w => bate(c, w)).length) : [0];
    const cor = Math.max(...nota) ? nota.indexOf(Math.max(...nota)) : -1; let pt = 0;
    for (const w of ws) { if (i.nome.includes(w)) pt += 3; else if (cor >= 0 && bate(i.cores[cor], w)) pt += 2; else if (i.txt.includes(w)) pt += 1; else return null; }
    return { p:i.p, cor, pt };
  }).filter(Boolean).sort((a, b) => b.pt - a.pt);
}
const cabeAqui = p => p.id !== "carta" && doTipo(cfg.base, p);
/* Cartões com foto para escolher a marca ou a erva antes de colocar */
const escolha = p => `<div class="escolha" id="escolha"><h3 class="achou">${esc(p.op)}</h3><div class="tipos">${p.cores.map((c, i) => `<button type="button" data-marca="${i}"><img src="${arqFoto(p, i)}" alt=""><span>${esc(c[0])}</span>${c[4] ? `<small>${esc(c[4])}</small>` : ""}</button>`).join("")}</div><button type="button" class="link" id="m-deixa">Voltar aos produtos</button></div>`;
const linhaItem = (x, n) => { const p = prod(x.id); return `<div class="esc"><img src="${arqFoto(p, x.cor)}" alt=""><div><b>${esc(p.nome)}</b>${semCor(p) ? "" : `<span class="pq">${esc(p.cores[x.cor][0])}</span>`}${p.op ? `<div class="minis" role="group" aria-label="${esc(p.op)}">${p.cores.map((c, i) => `<button type="button" data-ic="${n}" data-c="${i}" aria-pressed="${i === x.cor}" aria-label="${esc(c[0])}" title="${esc(c[0])}"><img src="${arqFoto(p, i)}" alt=""></button>`).join("")}</div>` : bolinhas(p, x.cor, `data-ic="${n}"`)}<button type="button" class="link olha" data-olha="${n}">Ver de perto</button></div><button type="button" class="tira" data-tira="${n}" aria-label="Tirar ${esc(p.nome)}">×</button></div>`; };
function corpo() {
  $("#etapas").innerHTML = ETAPAS.map((e, i) => `<button type="button" data-e="${i}" aria-pressed="${i === etapa}"><b>${i + 1}</b><span>${e}</span></button>`).join("");
  let h = "";
  $(".busca").hidden = etapa > 1;
  if (etapa === 0) { const mini = (base, itens = []) => ({ ...CFG0(), base, itens, tam:2, cor:cx() ? cfg.cor : 0, lp:0 });
    h = `<fieldset><legend>${temGrande() ? "Como vai o kit?" : "Caixa ou sacola?"}</legend><div class="tipos bases${temGrande() ? " quatro" : ""}">${[["tampa", fechada(mini("tampa"))], ["ima", cena(mini("ima"))], ["sacola", cenaSacola(mini("sacola"))], ...(temGrande() ? [["livre", cena(mini("livre", cfg.itens.filter(x => GRANDES.includes(x.id)).slice(0, 1)))]] : [])].map(([id, f]) => `<button type="button" data-base="${id}" aria-pressed="${cfg.base === id}"><span class="mc">${f}</span>${esc(CAIXAS[id] || (id === "livre" ? "Sem embalagem" : "Sacola Catavento"))}</button>`).join("")}</div></fieldset>
    ${cfg.base === "livre" ? `<p class="pq">A ${esc(prod(cfg.itens.find(x => GRANDES.includes(x.id))?.id || "mochila").nome)} é grande demais para a caixa e para a sacola. O kit vai solto, com a carta. O logo da sua empresa vai nos produtos.</p>` : `<fieldset><legend>Tamanho</legend><div class="tams">${tams(cfg.base).map(t => { const [n, w, d, a] = cx() ? TAMANHOS[t] : SACOLAS[t], ok = cabe(cfg.itens, t), k = cx() ? 1.5 : 1.1; return `<button type="button" data-tam="${t}" aria-pressed="${t === cfg.tam}"${ok ? "" : " disabled"}><i style="width:${w * k}px;height:${(a || d) * k}px"></i><b>${n}</b><small>${ok ? `${w} × ${(a || d).toLocaleString("pt-BR")} cm` : "não cabe o que já está no kit"}</small></button>`; }).join("")}</div></fieldset>`}
    ${cx() ? amostras("Cor da caixa", CORES_CAIXA.map(c => [c[1], c[2]]), cfg.cor, "cor") : cfg.base === "livre" ? "" : `<p class="pq">Azul-marinho, com o logo da Catavento em branco na frente e no fundo e cataventos nas laterais. O logo da sua empresa vai nos produtos.</p>`}${cfg.base === "tampa" ? amostras("Fita", FITAS, cfg.fita, "fita") : ""}`; }
  if (etapa === 1) { ativo = Math.max(0, Math.min(ativo, cfg.itens.length - 1)); const tem = id => cfg.itens.findIndex(x => x.id === id), rs = busca ? acha(busca) : doGrupo(abaP).map(p => ({ p, cor:-1 }));
    const esc1 = `${cfg.itens.length ? `<div class="no">${cfg.itens.length > 1 ? `<div class="lista" role="group" aria-label="No kit">${cfg.itens.map((x, n) => `<button type="button" data-at="${n}" aria-pressed="${n === ativo}" aria-label="${esc(prod(x.id).nome)}"><img src="${arqFoto(prod(x.id), x.cor)}" alt=""></button>`).join("")}</div>` : ""}${linhaItem(cfg.itens[ativo], ativo)}</div>` : `<p>Toque em um produto para colocar no kit.</p>`}`;
    const lst = `${busca ? `<h3 class="achou">${rs.length ? `${rs.length} ${rs.length === 1 ? "produto" : "produtos"} para “${esc(busca)}”` : `Nada para “${esc(busca)}”`}</h3>${rs.length ? "" : `<p>Tente outra palavra ou <button type="button" class="link" id="m-limpa">veja todos os produtos</button>.</p>`}` : `<div class="chips" role="group" aria-label="Tipo de produto">${ABASP.map(([id, n]) => `<button type="button" data-ab="${id}" aria-pressed="${id === abaP}">${n}</button>`).join("")}</div>`}
    <div class="tipos">${rs.map(({ p, cor }) => { const n = tem(p.id), on = n >= 0, x = { id:p.id, cor:Math.max(0, cor), logo:0 }, apert = !on && cabeAqui(p) && !!naoCabe({ ...cfg, itens:[...cfg.itens, x] }), maior = apert && tams(cfg.base).some(t => t > cfg.tam && cabe([...cfg.itens, x], t)); return `<button type="button" data-item="${p.id}" data-ci="${Math.max(0, cor)}" data-cs="${cor}" aria-pressed="${on}"${apert ? ' class="nc"' : ""}><img src="${arqFoto(p, cor >= 0 ? cor : n >= 0 ? cfg.itens[n].cor : 0)}" alt="">${esc(p.nome)}${p.op ? `<small>${cor >= 0 ? esc(p.cores[cor][0]) : `${p.cores.length} opções`}</small>` : ""}${apert ? `<small class="nc-t">${maior ? `só na ${cx() ? "caixa" : "sacola"} maior` : "não cabe mais"}</small>` : cabeAqui(p) || on ? "" : `<small>${GRANDES.includes(p.id) ? "vai sem embalagem" : "só na sacola"}</small>`}</button>`; }).join("")}</div>`;
    h = escolhe ? escolha(prod(escolhe)) : `${busca ? lst + (cfg.itens.length ? esc1 : "") : esc1 + lst}
    <p class="pq">A carta já está incluída e vai por cima de tudo.${temAlcool(cfg) ? " " + ALCOOL : ""}</p>`; }
  if (etapa === 2) { const gr = comLogo(), x = foco === null ? null : cfg.itens[foco], p = x && prod(x.id), duas = p && (p.zf || p.z).length > 1, nl = x?.logo || 0;
    const alvos = [...(cx() ? [[-1, "Caixa", `<span class="mc">${fechada({ ...cfg, lp:0 })}</span>`, cfg.lp]] : []), ...gr.map(n => { const y = cfg.itens[n], q = prod(y.id); return [n, q.nome, `<img src="${q.frente || arqFoto(q, y.cor)}" alt="">`, y.logo]; })];
    h = `<div class="sobe"><label class="bt claro" for="m-logo">${logo ? "Trocar o logo" : "Testar o meu logo"}<input id="m-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label><p class="pq">${logo ? esc(logo.nome || "Seu logo") + ". " : ""}O arquivo não sai do seu aparelho.${logo ? ` <button type="button" class="link" id="m-semlogo">Remover</button>` : ""}</p></div>
    ${alvos.length ? `<fieldset><legend>Onde vai o logo? Toque para ver de perto</legend><div class="tipos alvos">${alvos.map(([n, t, f, on]) => `<button type="button" data-foco="${n}" aria-pressed="${n < 0 ? !x : n === foco}">${f}<span>${esc(t)}</span><small>${on ? "com logo" : "sem logo"}</small></button>`).join("")}</div></fieldset>` : `<p>Os produtos deste kit não levam gravação. O nome da empresa vai na carta.</p>`}
    ${x ? `${opcoes("Tamanho do logo", ["Sem logo", ...LOGO_PROD], nl ? tamLogo(nl) + 1 : 0, "il").replace(/data-k="il" data-v="(\d)"/g, (_, v) => `data-il="1" data-v="${+v ? posLogo(nl) * 3 + +v : 0}"`)}
    ${duas && nl ? opcoes("Posição", POSICOES[p.cat?.includes("termicas") ? "garrafa" : "outros"], posLogo(nl), "ip").replace(/data-k="ip" data-v="(\d)"/g, (_, v) => `data-il="1" data-v="${v * 3 + tamLogo(nl) + 1}"`) : ""}`
    : cx() ? `${opcoes("Lugar na tampa", LOGO_LUGAR, cfg.lp, "lp")}${cfg.lp ? opcoes("Tamanho do logo", ["Pequeno", "Médio", "Grande"], cfg.lt, "lt") + amostras("Cor do logo", LOGO_COR.map(([n, c]) => [n, c]), cfg.lc, "lc") : ""}` : ""}
    <p class="pq">Prévia de posição. A arte final, com a medida exata, vai para você aprovar.</p>`; }
  if (etapa === 3) { h = `<ul class="res">${detalhes({ t:"m", cfg }).map(d => `<li>${esc(d)}</li>`).join("")}</ul><div class="linha"><label for="m-q">Quantos kits?</label><span class="qtd"><button type="button" data-mq="-1" aria-label="Menos um">−</button><input id="m-q" type="number" inputmode="numeric" min="${LOJA.minimo}" value="${est.pessoas}"><button type="button" data-mq="1" aria-label="Mais um">+</button></span></div>
    <p>O kit é personalizado: o valor chega na conversa do WhatsApp, antes de qualquer pagamento.</p><button type="button" class="link" id="m-zera">Começar outro kit</button>`; }
  const er = $("#m-erro"); er.hidden = !recado; er.innerHTML = recado ? `<span>${esc(recado)}</span>${oferta ? `<button type="button" class="bt" id="m-maior">${oferta.base ? (oferta.base === "livre" ? "Montar sem embalagem" : "Trocar para a sacola") : `Mudar para a ${nomeTam(oferta.tam)}`}</button>` : ""}` : ""; if (!recado) oferta = null; recado = "";
  $("#corpo").innerHTML = h;
  $("#passa").innerHTML = `${etapa ? `<button class="bt claro" type="button" data-e="${etapa - 1}">Voltar</button>` : ""}${etapa < 3 ? `<button class="bt" type="button" data-e="${etapa + 1}">${ETAPAS[etapa + 1]}</button>` : `<button class="bt" type="button" id="m-add">Adicionar ao carrinho</button>`}`;
}
/* Redesenha sem perder o foco do teclado nem a rolagem do painel */
function refaz() {
  const f = document.activeElement, sel = f && $("#monte").contains(f) && f.id ? "#" + f.id : f?.dataset && $("#monte").contains(f) && Object.keys(f.dataset).length ? Object.entries(f.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join("") : "", y = $("#corpo").scrollTop;
  if (cfg.base === "livre" && !cfg.itens.some(x => GRANDES.includes(x.id))) cfg = { ...cfg, base:"sacola", tam:menorTam("sacola", cfg.itens) };   // sem a peça grande, volta para a sacola
  est.cfg = cfg; salva(); corpo(); vista(); $("#corpo").scrollTop = y; if (sel) $("#monte").querySelector(sel)?.focus({ preventScroll:true });
}
function vaiEtapa(n) {
  if (n === 3 && !cfg.itens.length) { etapa = 1; recado = "Coloque pelo menos um produto no kit."; return refaz(); }
  etapa = n; escolhe = null; foco = n === 2 && !cx() ? comLogo()[0] ?? null : null; if (foco !== null && !cfg.itens.some(x => x.logo)) cfg.itens[foco].logo = 2; aberta = n !== 2 || !cx(); comCarta = n === 3 && cx(); sopra(8); refaz(); $("#corpo").scrollTop = 0;
  alinha();
}
function abreMontador(c, n = 0) { cfg = JSON.parse(JSON.stringify(c)); etapa = n; foco = escolhe = null; aberta = true; refaz(); $("#monte").scrollIntoView(); }
/* Logo branco em fundo escuro, azul em fundo claro. Não mexe em dourado, tom sobre tom e cores originais. */
const acertaTinta = () => { if (cx() && cfg.lc < 2) cfg.lc = claro(CORES_CAIXA[cfg.cor][2]) ? 1 : 0; };
const comLogo = () => cfg.itens.map((x, n) => (prod(x.id).zf || prod(x.id).z).length ? n : -1).filter(n => n >= 0);
function trocaBase(id, novo) {
  const todos = [...cfg.itens, ...(novo ? [novo] : [])], cxa = ehCaixa(id), it = [];
  todos.filter(x => doTipo(id, prod(x.id))).forEach(x => { if (tams(id).some(t => cabeEm(id, [...it, x], t))) it.push(x); });
  if (it.length < todos.length) recado = `Saiu do kit, porque não cabe: ${todos.filter(x => !it.includes(x)).map(x => prod(x.id).nome).join(", ")}.`;
  cfg = { ...cfg, base:id, itens:it, tam:cabeEm(id, it, cfg.tam) && cxa === cx() ? cfg.tam : menorTam(id, it), cor:cxa && cx() ? cfg.cor : 0, fita:id === "tampa" ? cfg.fita : 0, lp:cxa ? (cx() ? cfg.lp : 1) : 0 };
  ativo = it.length - 1; acertaTinta(); aberta = true; refaz();
}
$("#v-busca").oninput = e => { busca = e.target.value.trim(); escolhe = null; if (etapa !== 1) { etapa = 1; aberta = true; } refaz(); alinha(); };
/* No celular, a prévia fica presa no topo: mantém o painel logo abaixo dela */
function alinha() { if (innerWidth > 900) return; const v = $("#vista").getBoundingClientRect(), p = $(".painel").getBoundingClientRect(); if (v.top > 70) scrollBy({ top:v.top - 68, behavior:"auto" }); else if (p.top < v.bottom - 4) scrollBy({ top:p.top - v.bottom, behavior:"auto" }); }
/* A prévia encolhe durante a busca, para sobrar espaço acima do teclado. Só volta depois que o toque termina, senão o botão sai do lugar. */
let tocando = false; addEventListener("pointerdown", () => tocando = true, true);
const solta = () => { if (document.activeElement !== $("#v-busca")) $("#monte").classList.remove("buscando"); };
["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => { tocando = false; setTimeout(solta, 80); }, true));
$("#v-busca").onfocus = () => { $("#monte").classList.add("buscando"); setTimeout(alinha, 60); };
$("#v-busca").onblur = () => { if (!tocando) solta(); };
$("#v-busca").onkeydown = e => { if (e.key === "Enter") e.target.blur(); };
$(".painel").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.e !== undefined) return vaiEtapa(+D.e);
  if (D.tam) { cfg.tam = +D.tam; aberta = true; return refaz(); }
  if (D.foco) { foco = +D.foco < 0 ? null : +D.foco; aberta = foco !== null || !cx(); if (foco !== null && !cfg.itens[foco].logo) cfg.itens[foco].logo = 2; return refaz(); }
  if (b.id === "m-maior" && oferta) { const o = oferta; oferta = null; aberta = true; if (o.base) { trocaBase(o.base, o.novo); return; } cfg = { ...cfg, tam:o.tam }; tentaPor(o.novo); return refaz(); }
  if (D.base) return D.base === cfg.base ? null : trocaBase(D.base);
  if (D.k) { cfg[D.k] = +D.v; if (D.k === "cor") acertaTinta(); if (D.k !== "cor") aberta = false; foco = null; return refaz(); }
  if (D.ab) { abaP = D.ab; return refaz(); }
  if (D.item) {
    if (innerWidth <= 900) $("#v-busca").blur();
    const p = prod(D.item), n = cfg.itens.findIndex(x => x.id === p.id), cor = +D.ci; aberta = true;
    if (n >= 0) { if (busca && cor && cfg.itens[n].cor !== cor) cfg.itens[n].cor = cor, ativo = n; else cfg.itens.splice(n, 1); return refaz(); }
    if (!cabeAqui(p)) { const bg = baseGrande(p); recado = bg === "livre" ? `${p.nome} é grande demais para ${cx() ? "uma caixa" : "a sacola"}. O kit pode ir sem embalagem, com a carta.` : `${p.nome} é grande demais para uma caixa. Na sacola cabe.`; oferta = { base:bg, novo:{ id:p.id, cor, logo:0 } }; return refaz(); }
    if (p.op && !(busca && +D.cs >= 0)) { escolhe = p.id; refaz(); $("#corpo").scrollTop = 0; if (innerWidth <= 900) alinha(); return; }
    tentaPor({ id:p.id, cor, logo:0 }); return refaz();
  }
  if (D.marca) { const id = escolhe; escolhe = null; aberta = true; tentaPor({ id, cor:+D.marca, logo:0 }); return refaz(); }
  if (b.id === "m-deixa") { escolhe = null; return refaz(); }
  if (b.id === "m-limpa") { busca = $("#v-busca").value = ""; return refaz(); }
  if (D.at) { ativo = +D.at; return refaz(); }
  if (D.olha) { const x = cfg.itens[+D.olha]; return detalhe({ t:"p", id:x.id, cor:x.cor, q:est.pessoas }, "montador"); }
  if (D.tira) { cfg.itens.splice(+D.tira, 1); return refaz(); }
  if (D.ic) { const itens = cfg.itens.map((x, n) => n === +D.ic ? { ...x, cor:+D.c } : x), c = { ...cfg, itens }; aberta = true;
    if (!cabe(itens, cfg.tam)) { const t = tams(cfg.base).find(k => k > cfg.tam && cabe(itens, k)); if (!t) { recado = "Essa opção é maior e não cabe com os outros itens. Tire um antes."; return refaz(); } c.tam = t; recado = `Essa opção é maior: mudamos para a ${nomeTam(t)}.`; }
    cfg = c; return refaz(); }
  if (D.il) { cfg.itens[foco].logo = +D.v; aberta = true; return refaz(); }
  if (D.mq) return pessoas(est.pessoas + +D.mq);
  if (b.id === "m-semlogo") { logo = null; guarda.poe("catavento-logo", null); poeLogo({ m:svgURL("#000"), o:svgURL("#e4572e") }); return refaz(); }
  if (b.id === "m-zera") { cfg = CFG0(); cfg.itens = []; return vaiEtapa(0); }
  if (b.id === "m-add") { adiciona({ t:"m", cfg, q:est.pessoas }, b); setTimeout(pedido, calmo ? 0 : 900); }
});
$("#corpo").addEventListener("change", async e => {
  if (e.target.id === "m-q") return pessoas(e.target.value);
  if (e.target.id !== "m-logo" || !e.target.files[0]) return;
  try { logo = await leLogo(e.target.files[0]); poeLogo(logo); guarda.poe("catavento-logo", logo); if (cx() && !cfg.lp) cfg.lp = 1; if (foco === null && cx()) aberta = false; mostrada = ""; sopra(10); } catch { recado = "Não consegui abrir esse arquivo. Tente PNG, JPG ou SVG."; }
  refaz();
});
corpo(); vista(); ficha();

/* ---------- carta ---------- */
$("#motivos").innerHTML = Object.keys(CARTAS).map(m => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`).join("");
let vira = false;
function carta(mexe) {
  $$("#motivos button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === est.d.motivo));
  $("#p-nome").textContent = ($("#c-nome").value.trim() || "Marina") + ",";
  $("#p-texto").textContent = CARTAS[est.d.motivo];
  $("#p-emp").textContent = est.d.empresa.trim() || "Clínica Aurora";
  if (mexe) $(".papel").classList.toggle("vira", vira = !vira);
}
$("#motivos").onclick = e => { const b = e.target.closest("button"); if (b) { est.d.motivo = b.dataset.m; salva(); carta(true); } };
$("#c-emp").value = est.d.empresa;
$("#c-nome").oninput = () => carta(); $("#c-emp").oninput = e => { est.d.empresa = e.target.value; salva(); carta(); };
carta();

/* ---------- pedido ---------- */
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function pedido() {
  if (est.enviado) dp.innerHTML = X + `<div class="ped"><h2>Falta só tocar em enviar</h2><p>Abrimos o WhatsApp com a mensagem pronta. A mensagem já leva o link da fatura deste pedido.</p>
    <div class="cod">Código do pedido<b>${codigo(est.id)}</b></div>
    <a class="bt larg" href="${esc(linkZap(mensagem(est.id, est.itens, est.d)))}" target="_blank" rel="noopener">${zapi}Abrir o WhatsApp de novo</a>
    <div id="folha"></div>
    <button class="bt claro larg" type="button" id="copia">Copiar a mensagem</button><pre>${esc(mensagem(est.id, est.itens, est.d))}</pre>
    <div><button class="link" type="button" id="volta">Corrigir o carrinho</button><br><button class="link" type="button" id="novo">Começar outro</button></div></div>`;
  else if (!est.itens.length) dp.innerHTML = X + `<div class="ped"><div class="vazio">${cvt}<h2 style="padding:0">Carrinho vazio</h2><p>Escolha um kit ou um produto e ele aparece aqui.</p><button class="bt" type="button" id="olha">Ver presentes</button></div></div>`;
  else {
    const d = est.d;
    dp.innerHTML = X + `<div class="ped"><h2>Seu carrinho</h2><div id="itens"></div><div class="tot" id="tot"></div>
    <h3>Para quem é a entrega</h3><div class="form">
      <label for="f-nome">Seu nome<input id="f-nome" data-k="nome" maxlength="60" autocomplete="name" value="${esc(d.nome)}"></label>
      <label for="f-empresa">Empresa<input id="f-empresa" data-k="empresa" maxlength="60" autocomplete="organization" value="${esc(d.empresa)}"></label>
      <label for="f-cidade">Cidade e CEP<input id="f-cidade" data-k="cidade" maxlength="80" placeholder="Ex.: Salvador, 40000-000" value="${esc(d.cidade)}"></label>
      <label for="f-data">Dia da entrega<input id="f-data" data-k="data" type="date" min="${hojeISO()}" value="${esc(d.data)}"></label>
      <label class="t" for="f-pag">Forma de pagamento<select id="f-pag" data-k="pag"><option value="">Escolha</option>${PAGAMENTOS.map(m => `<option${m === d.pag ? " selected" : ""}>${esc(m)}</option>`).join("")}</select></label>
      <label class="t" for="f-motivo">Motivo da carta<select id="f-motivo" data-k="motivo">${Object.keys(CARTAS).map(m => `<option${m === d.motivo ? " selected" : ""}>${esc(m)}</option>`).join("")}</select></label>
      <label class="t" for="f-obs">Observação (opcional)<input id="f-obs" data-k="obs" maxlength="200" placeholder="Ex.: entregar em dois endereços" value="${esc(d.obs)}"></label></div>
    <p class="erro" id="erro" role="alert" hidden></p>
    <a class="bt larg" id="fecha" target="_blank" rel="noopener">${zapi}Fechar pedido no WhatsApp</a></div>`;
    linhas(); ligaForm();
  }
  dp.querySelector("#copia")?.addEventListener("click", e => copia(mensagem(est.id, est.itens, est.d), e.currentTarget));
  dp.querySelector("#volta")?.addEventListener("click", () => { est.enviado = false; salva(); conta(); pedido(); });
  dp.querySelector("#novo")?.addEventListener("click", () => { est.enviado = false; est.itens = []; est.id = novoId(); est.d.obs = est.d.data = est.d.pag = ""; salva(); conta(); pedido(); });
  dp.querySelector("#olha")?.addEventListener("click", () => { dp.close(); $("#presentes").scrollIntoView(); });
  if (est.enviado) fatura(dp.querySelector("#folha"), { id:est.id, itens:est.itens, d:est.d });
  if (!dp.open) dp.showModal(); dp.scrollTop = 0;
}
function linhas() {
  dp.querySelector("#itens").innerHTML = est.itens.map((i, n) => { const cc = ehCartao(est.d), u = unitario(i, cc), nm = nomeItem(i), ds = i.t === "k" ? nomesKit(kit(i.id), i.op) : detalhes(i);
    return `<div class="item" style="--c:${i.t === "k" ? kit(i.id).fundo : "#e6ecf0"}"><div class="mini">${fotoItem(i)}</div><div><div class="l"><span>${esc(nm)}</span>${u === null ? "" : `<span>${real(parcial(i, cc))}</span>`}</div><small>${u === null ? "Valor no WhatsApp" : `${real(u)} por unidade, ${cc ? "no cartão" : "no Pix"}`}</small>${ds.length ? `<small>${esc(ds.join("; "))}</small>` : ""}
    <div class="l2"><span class="qtd"><button type="button" data-n="${n}" data-d="-1" aria-label="Menos uma">−</button><input id="q-${n}" data-n="${n}" type="number" inputmode="numeric" min="${LOJA.minimo}" value="${i.q}" aria-label="Quantidade de ${esc(nm)}"><button type="button" data-n="${n}" data-d="1" aria-label="Mais uma">+</button></span><button class="link" type="button" data-tira="${n}">Remover</button></div></div></div>`; }).join("");
  const pix = estimativa(est.itens), card = estimativa(est.itens, true), cc = ehCartao(est.d), sem = semPreco(est.itens), que = sem ? "Avulsos" : "Total";
  const lp = `<span>${que} no Pix</span><span>${real(pix)}</span>`, lc = `<span>${que} no cartão${cc ? `<small>${emTres(card)}, sem juros</small>` : ", em até 3x sem juros"}</span><span>${real(card)}</span>`;
  dp.querySelector("#tot").innerHTML = `<p><span>${unid(total(), "unidade")}, mínimo de ${LOJA.minimo} de cada</span></p>${pix ? `<p class="g">${cc ? lc : lp}</p><p>${cc ? lp : lc}</p>${sem ? `<p><span>${soKits(est.itens) ? "Kits" : "Itens sem preço"}</span><span>valor no WhatsApp</span></p>` : ""}<p><span>Frete</span><span>no WhatsApp</span></p>` : `<p class="g"><span>Valor e frete no WhatsApp</span></p>`}<p><span>Você só paga depois de aprovar o orçamento e a arte.</span></p>`;
  rota();
}
const faltam = () => [["nome", "seu nome"], ["empresa", "a empresa"], ["cidade", "a cidade"], ["data", "o dia da entrega"], ["pag", "a forma de pagamento"]].filter(([k]) => !est.d[k].trim());
function rota() { const a = dp.querySelector("#fecha"); if (a) a.href = linkZap(mensagem(est.id, est.itens, est.d)); }
function ligaForm() {
  const muda = (n, q) => { est.itens[n].q = limitaQtd(q); salva(); conta(); linhas(); };
  dp.querySelector("#itens").onclick = e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tira) { est.itens.splice(+b.dataset.tira, 1); salva(); conta(); est.itens.length ? linhas() : pedido(); }
    else { const { n, d } = b.dataset; muda(+n, est.itens[n].q + +d); dp.querySelector(`button[data-n="${n}"][data-d="${d}"]`).focus(); } };
  dp.querySelector("#itens").onchange = e => { if (e.target.dataset.n) muda(+e.target.dataset.n, e.target.value); };
  dp.querySelectorAll("[data-k]").forEach(c => c.oninput = () => { est.d[c.dataset.k] = c.value; salva(); c.dataset.k === "pag" ? linhas() : rota(); dp.querySelector("#erro").hidden = true; if (c.dataset.k === "empresa") $("#c-emp").value = c.value; carta(); });
  dp.querySelector("#fecha").addEventListener("click", e => {
    const f = faltam(), er = dp.querySelector("#erro");
    if (f.length) { e.preventDefault(); er.textContent = `Falta preencher: ${f.map(x => x[1]).join(", ")}.`; er.hidden = false; dp.querySelector(`[data-k=${f[0][0]}]`).focus(); return; }
    est.d.feito = hojeISO(); rota(); setTimeout(() => { est.enviado = true; salva(); conta(); giraLogo(); pedido(); }, 300);
  });
}
async function copia(t, b) { const antes = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = "Copiado"; } catch { b.textContent = "Não deu para copiar. Selecione o texto."; } setTimeout(() => b.textContent = antes, 2000); }
$("#abre-pedido").onclick = $("#flutua").onclick = pedido; conta();

/* ---------- como funciona ---------- */
let passo = 0, auto = true;
const passos = $$("#passos li"), g3 = $$("#roda3 g");
const mostra = i => { const antes = passo % 4; passo += (i - antes + 4) % 4; passos.forEach((l, n) => l.classList.toggle("on", n === i)); g3.forEach((g, n) => g.classList.toggle("on", n === i)); $("#roda3").style.transform = `rotate(${-90 * passo}deg)`; };
passos.forEach((l, i) => { const f = () => { auto = false; mostra(i); }; l.onclick = f; l.onpointerenter = e => { if (e.pointerType === "mouse") f(); }; l.onfocusin = f; });
mostra(0);
let veComo = false; const olhoComo = new IntersectionObserver(e => veComo = e[0].isIntersecting, { threshold: .4 }); olhoComo.observe($("#passos"));
if (!calmo) setInterval(() => { if (auto && veComo) mostra((passo + 1) % 4); }, 2600);

/* ---------- área da equipe: lê a mensagem do cliente e devolve as respostas prontas ---------- */
const eq = $("#equipe-v");
const lanca = Object.assign({ chave:"", titular:"", praca:"" }, guarda.le("catavento-pix", {}));
let ped = null, tel = "";
function lePedido(t) {
  const a = leAncora(t); if (!a) return null;
  const c = k => (String(t).match(new RegExp(`^${k}: (.*)$`, "m")) || [])[1]?.trim() || "";
  const msg = String(t).match(/(?:Total|Estimativa) dos avulsos[^:\n]*: (?:a partir de )?R\$\s*([\d.]+(?:,\d\d)?)/);
  const d = a.d || { nome:c("Nome"), empresa:c("Empresa"), cidade:c("Entrega"), data:c("Dia da entrega").split("/").reverse().join("-"), pag:c("Pagamento"), motivo:c("Carta"), obs:c("Observação"), feito:"" };
  return { id:a.id, itens:a.itens, d, nome:d.nome, empresa:d.empresa, cidade:d.cidade, dito: msg ? +msg[1].replace(/\./g, "").replace(",", ".") : null };
}
function equipe(texto) {
  $("#loja").hidden = true; eq.hidden = false; scrollTo(0, 0);
  eq.innerHTML = `<div class="eq"><div class="cima"><svg viewBox="205 812 1600 395" role="img" aria-label="Catavento para Empresas"><use href="#nome" x="205" y="812" width="1600" height="395"/><use href="#cv" x="1558.5" y="856.5" width="250" height="250"/></svg><a class="bt claro" href="#inicio">Voltar à loja</a></div>
    <h1>Área da equipe</h1><p>Toque no link da fatura que vem na mensagem do cliente, ou cole a mensagem aqui. Você recebe a fatura em PDF, a lista de compra e as respostas prontas.</p>
    <div class="chips" id="e-abas"><button type="button" data-ea="pedido" aria-pressed="true">Pedido</button><button type="button" data-ea="precos" aria-pressed="false">Preços dos avulsos</button></div>
    <div id="e-precos" hidden></div><div id="e-pedido"><label for="e-msg">Mensagem do cliente<textarea id="e-msg" rows="5" placeholder="Cole a mensagem inteira, com o link do pedido"></textarea></label><div id="e-res"></div></div></div>`;
  $("#e-abas").onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("#e-abas button").forEach(x => x.setAttribute("aria-pressed", x === b)); const p = b.dataset.ea === "precos"; $("#e-precos").hidden = !p; $("#e-pedido").hidden = p; };
  telaPrecos();
  const m = $("#e-msg"); m.value = texto.startsWith("pedido-") ? "#" + texto : ""; if (m.value) m.rows = 2; m.oninput = () => { ped = lePedido(m.value); resultado(); };
  ped = lePedido(texto); resultado();
}
/* Aba de preços: a equipe preenche, vê a conta por quantidade e copia a tabela para o site */
function telaPrecos() {
  const cx = $("#e-precos"), txt = v => v > 0 ? v.toLocaleString("pt-BR", { minimumFractionDigits:v % 1 ? 2 : 0 }) : "", num = v => { v = v.trim().replace(/[^\d.,]/g, ""); return Math.round(((v.includes(",") ? +v.replace(/\./g, "").replace(",", ".") : +v) || 0) * 100) / 100 || null; };
  cx.innerHTML = `<p>Escreva o preço de uma unidade no Pix. O preço no cartão sai sozinho, com 7% a mais. Produto sem preço mostra "Valor no WhatsApp".</p>
    <p class="alerta">O que você digita aqui aparece só neste aparelho, para testar. Para valer no site, copie a tabela e mande para quem cuida dele.</p>
    <label for="e-qt">Simular quantidade<input id="e-qt" type="number" inputmode="numeric" min="1" value="20"></label>
    <table class="tp"><thead><tr><th>Produto</th><th>No Pix (R$)</th><th>No cartão</th><th id="e-qc"></th></tr></thead><tbody>${AVULSOS.map(p => `<tr><td>${esc(p.nome)}<small>${esc(p.ref || "")}</small></td><td><input data-pr="${p.id}" inputmode="decimal" aria-label="Preço de ${esc(p.nome)}" placeholder="0,00" value="${txt(PRECOS[p.id])}"></td><td data-cc="${p.id}"></td><td data-to="${p.id}"></td></tr>`).join("")}</tbody></table>
    <div class="b"><button class="bt" type="button" id="e-cp">Copiar a tabela</button><button class="link" type="button" id="e-zera">Voltar aos preços do site</button></div>`;
  const conta2 = () => { const q = Math.max(1, +$("#e-qt").value || 1); $("#e-qc").textContent = `${q} un. no Pix`; AVULSOS.forEach(p => { const v = PRECOS[p.id]; cx.querySelector(`[data-to="${p.id}"]`).textContent = v > 0 ? real(cent(v * q)) : ""; cx.querySelector(`[data-cc="${p.id}"]`).textContent = v > 0 ? real(noCartao(v, p.id)) : ""; }); };
  const muda = () => { conta2(); grade(); };
  $("#e-qt").oninput = conta2; conta2();
  cx.querySelector("tbody").oninput = e => { const id = e.target.dataset.pr; PRECOS[id] = num(e.target.value); guarda.poe("catavento-precos-2027", Object.fromEntries(AVULSOS.filter(p => PRECOS[p.id] !== PRECOS_SITE[p.id]).map(p => [p.id, PRECOS[p.id]]))); muda(); };
  $("#e-cp").onclick = e => copia("Preços no Pix, por unidade:\n" + AVULSOS.map(p => `${p.ref || "sem código"} ${p.nome}: ${PRECOS[p.id] > 0 ? real(PRECOS[p.id]) : "sem preço"}`).join("\n"), e.currentTarget);
  $("#e-zera").onclick = () => { Object.assign(PRECOS, PRECOS_SITE); guarda.poe("catavento-precos-2027", {}); telaPrecos(); grade(); };
}
function resultado() {
  const r = $("#e-res"), cheio = $("#e-msg").value.trim();
  if (!ped) { r.innerHTML = cheio ? `<p class="alerta" style="margin-top:16px">Não achei um pedido válido. Confira se a mensagem veio inteira, com a linha "Link do pedido".</p>` : ""; return; }
  const cc = ehCartao(ped.d), tab = estimativa(ped.itens, cc), sem = semPreco(ped.itens), dif = ped.dito !== null && Math.abs(ped.dito - tab) > .009;
  const info = [["Nome", ped.nome], ["Empresa", ped.empresa], ["Entrega", ped.cidade], ["Dia da entrega", dataBR(ped.d.data)], ["Pagamento", ped.d.pag], ["Carta", ped.d.motivo], ["Observação", ped.d.obs]].filter(x => x[1]);
  r.innerHTML = `<div class="dois"><div><h2>Pedido ${codigo(ped.id)}</h2>${dif ? `<p class="alerta">O total da mensagem (${real(ped.dito)}) não bate com a tabela do site (${real(tab)}). Confira antes de cobrar.</p>` : ""}
    <div id="e-folha"></div></div>
    <div><h2>Responder</h2><p class="pq" style="margin-bottom:14px">A fatura muda sozinha quando você preenche valor, frete e prazo.</p><div class="form">
      <label class="t" for="e-valor">Valor final dos presentes, sem frete (R$)<input id="e-valor" inputmode="decimal" placeholder="Ex.: 3.450,00" value="${tab && !sem ? tab.toLocaleString("pt-BR", { minimumFractionDigits:2 }) : ""}">${tab && sem ? `<small>Avulsos: ${real(tab)}. Some o que está sem preço.</small>` : ""}</label><label for="e-frete">Frete (R$)<input id="e-frete" inputmode="decimal" placeholder="0,00"></label><label for="e-prazo">Prazo de entrega<input id="e-prazo" placeholder="Ex.: 12 dias úteis"></label>
      <label for="e-chave">Chave Pix<input id="e-chave" value="${esc(lanca.chave)}" placeholder="CNPJ, e-mail ou +55…"></label><label for="e-tit">Titular da conta<input id="e-tit" value="${esc(lanca.titular)}"></label>
      <label for="e-praca">Cidade da conta<input id="e-praca" value="${esc(lanca.praca)}"></label><label for="e-tel">WhatsApp do cliente<input id="e-tel" inputmode="tel" value="${esc(tel)}" placeholder="55 71 9…"></label></div>
      <div class="chips" id="e-tipos" style="margin:20px 0 12px"></div><div class="resp"><pre id="e-txt"></pre><div class="acao"><button class="bt" type="button" id="e-copia">Copiar resposta</button><a class="bt claro" id="e-zap" target="_blank" rel="noopener">${zapi}Abrir no WhatsApp</a></div></div>
    <h2 style="margin-top:40px">Lista de compra</h2><table><tbody>${compra(ped.itens).map(([k, q]) => `<tr><td>${esc(k)}</td><td>${q}</td></tr>`).join("")}</tbody></table>
    ${info.length ? `<table style="margin-top:20px"><tbody>${info.map(([k, v]) => `<tr><td>${k}</td><td style="white-space:normal">${esc(v)}</td></tr>`).join("")}</tbody></table>` : `<p style="margin-top:16px">Cole a mensagem inteira para ver nome, empresa e entrega.</p>`}
    <h2 style="margin-top:40px">O que foi pedido</h2><table><tbody>${ped.itens.map(i => `<tr><td>${i.q}x ${esc(nomeItem(i))}${detalhes(i).length ? `<small>${esc(detalhes(i).join("; "))}</small>` : ""}</td><td>${unitario(i) === null ? "" : real(parcial(i, cc))}</td></tr>`).join("")}${tab ? `<tr><td><b>${sem ? "Só os avulsos com preço" : "Total"} ${cc ? "no cartão" : "no Pix"}, sem frete</b></td><td>${real(tab)}</td></tr>` : ""}</tbody></table></div></div>`;
  let tipo = "Confirmar";
  const num = v => { v = v.trim().replace(/[^\d.,]/g, ""); return (v.includes(",") ? +v.replace(/\./g, "").replace(",", ".") : +v) || 0; };
  const texto = () => {
    const nome = ped.nome.split(" ")[0], oi = nome ? `Oi, ${nome}!` : "Oi!", c = codigo(ped.id), f = num($("#e-frete").value), s = num($("#e-valor").value), t = Math.round((s + f) * 100) / 100, pz = $("#e-prazo").value.trim();
    const conta = `Presentes: ${s ? real(s) : "a confirmar"}\nFrete: ${f ? real(f) : "a confirmar"}\n*Total: ${s ? real(t) : "a confirmar"}*`;
    if (tipo === "Confirmar") return `${oi} Recebemos o pedido *${c}*.\n\n${ped.itens.map(i => `• ${i.q}x ${nomeItem(i)}`).join("\n")}\n\n${conta}${pz ? `\nPrazo: ${pz} depois da arte aprovada` : ""}\n\nEstá tudo certo? Se sim, me manda o logo da empresa (PDF, SVG ou PNG grande) e a lista com o nome de quem vai receber.`;
    if (tipo === "Aprovar arte") return `${oi} Segue a arte do pedido *${c}*: aplicação do logo e texto da carta.\n\nConfira nomes e grafia com calma. Com o seu "aprovado", eu mando o Pix e a produção começa.`;
    if (tipo === "Cobrar no Pix") { if (!s) return "Preencha o valor dos presentes para gerar o código."; if (!lanca.chave || !lanca.titular || !lanca.praca) return "Preencha chave Pix, titular e cidade da conta para gerar o código."; return `${oi} Pagamento do pedido *${c}*:\n\n${conta}\n\nPix copia e cola, já com o valor:\n\n${pix({ chave:lanca.chave, nome:lanca.titular, cidade:lanca.praca, valor:t, id:ped.id })}\n\nQuando pagar, me manda o comprovante por aqui.`; }
    if (tipo === "Pago") return `${oi} Pagamento do pedido *${c}* confirmado. Obrigado!\n\nOs presentes entraram em produção.${pz ? ` Prazo: ${pz}.` : ""} Eu aviso quando saírem para entrega.`;
    return `${oi} O pedido *${c}* saiu para entrega${ped.cidade ? ` em ${ped.cidade}` : ""}.\n\nQuando chegar, manda uma foto da equipe abrindo os presentes?`;
  };
  let folhaT = 0;
  const refaz = () => {
    clearTimeout(folhaT); folhaT = setTimeout(() => fatura($("#e-folha"), { ...ped, valor:num($("#e-valor").value), frete:num($("#e-frete").value), prazo:$("#e-prazo").value.trim() }), 250);
    Object.assign(lanca, { chave:$("#e-chave").value.trim(), titular:$("#e-tit").value.trim(), praca:$("#e-praca").value.trim() }); guarda.poe("catavento-pix", lanca); tel = $("#e-tel").value;
    $("#e-tipos").innerHTML = ["Confirmar", "Aprovar arte", "Cobrar no Pix", "Pago", "Saiu para entrega"].map(t => `<button type="button" aria-pressed="${t === tipo}">${t}</button>`).join("");
    const t = texto(), pronto = !t.startsWith("Preencha"); $("#e-txt").textContent = t; $("#e-copia").disabled = !pronto; $("#e-zap").hidden = !pronto; $("#e-zap").href = linkZap(t, tel.replace(/\D/g, ""));
  };
  r.querySelectorAll("input").forEach(i => i.oninput = refaz);
  $("#e-tipos").onclick = e => { const b = e.target.closest("button"); if (b) { tipo = b.textContent; refaz(); } };
  $("#e-copia").onclick = e => copia($("#e-txt").textContent, e.currentTarget); refaz();
}
function caminho() {
  const h = location.hash.slice(1);
  if (h === "equipe" || h.startsWith("pedido-")) return equipe(h);
  if (!eq.hidden) { eq.hidden = true; eq.innerHTML = ""; $("#loja").hidden = false; if (h) document.getElementById(h)?.scrollIntoView(); }
}
addEventListener("hashchange", caminho); caminho();
}
