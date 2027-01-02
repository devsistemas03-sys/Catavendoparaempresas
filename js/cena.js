/* Desenha a caixa com o berço de papel, sempre na mesma câmera, ou a sacola de papel com os itens dentro ou na frente.
   Cada produto tem uma imagem já encaixada no papel (img/b), em duas posições: em pé e deitada. */
const FOLGA = .6;                                    // cm de papel em volta de cada item
const arqFoto = (p, c, aberto) => `img/p/${p.id}${aberto && p.aberto ? "-aberto" : p.cores[c][2] ? "-" + p.cores[c][2] : ""}.webp`;
const memoria = new Map();
const pct = v => (v * 100).toFixed(3) + "%", AL = .86;   // altura da cena em relação à largura

/* Medidas reais do item deitado no berço, em cm */
const berco = x => BERCO[prod(x.id).cores[x.cor][2] ? `${x.id}-${prod(x.id).cores[x.cor][2]}` : x.id];
const medida = x => { const [w, h] = berco(x).m; return { w, h }; };

/* Corta o retângulo em dois, várias vezes, até tudo caber na caixa. Devolve as posições, ou null se não couber. */
function arruma(pecas, t) {
  const chave = t + "|" + pecas.map(p => `${p.w}x${p.h}`).join();
  if (memoria.has(chave)) return memoria.get(chave);
  const n = pecas.length, tab = [], [, W, H] = TAMANHOS[t], E = .01;
  const poe = (l, a) => { if (a.w > W + E || a.h > H + E || l.some(b => b.w <= a.w && b.h <= a.h && b.g <= a.g)) return; for (let i = l.length; i--;) if (a.w <= l[i].w && a.h <= l[i].h && a.g <= l[i].g) l.splice(i, 1); l.push(a); };
  for (let m = 1; m < 1 << n; m++) {
    const l = tab[m] = [];
    if (!(m & (m - 1))) { const i = Math.log2(m), p = pecas[i], w = p.w + FOLGA * 2, h = p.h + FOLGA * 2; poe(l, { w, h, g:0, i }); poe(l, { w:h, h:w, g:1, i }); continue; }
    for (let s = (m - 1) & m; s; s = (s - 1) & m) { if (s < (m ^ s)) continue;
      for (const a of tab[s]) for (const b of tab[m ^ s]) { poe(l, { w:a.w + b.w, h:Math.max(a.h, b.h), g:a.g + b.g, a, b, d:"w" }); poe(l, { w:Math.max(a.w, b.w), h:a.h + b.h, g:a.g + b.g, a, b, d:"h" }); } }
  }
  const c = n ? tab[(1 << n) - 1].sort((x, y) => (x.g * .25 + Math.abs(x.w / W - x.h / H)) - (y.g * .25 + Math.abs(y.w / W - y.h / H)))[0] : null;
  let pos = n ? null : [];
  if (c) { pos = [];
    (function poeEm(t, x, y, w, h) {
      if (t.i !== undefined) { pos[t.i] = { x:x + w / 2, y:y + h / 2, g:t.g }; return; }
      if (t.d === "w") { const k = w * t.a.w / (t.a.w + t.b.w); poeEm(t.a, x, y, k, h); poeEm(t.b, x + k, y, w - k, h); }
      else { const k = h * t.a.h / (t.a.h + t.b.h); poeEm(t.a, x, y, w, k); poeEm(t.b, x, y + k, w, h - k); }
    })(c, 0, 0, W, H); }
  memoria.set(chave, pos); return pos;
}
const lugares = (itens, t) => {
  const a = ARRANJOS[itens.map(x => x.id).sort().join() + "|" + t];
  return a ? itens.map(x => ({ x:a[x.id][0], y:a[x.id][1], g:a[x.id][2] })) : arruma(itens.map(medida), t);
};
const menorCaixa = itens => TAMANHOS.findIndex((_, t) => arruma(itens.map(medida), t));
/* Parte do berço já ocupada, de 0 a 1 */
const ocupado = c => { const [, W, H] = TAMANHOS[c.tam]; return Math.min(1, c.itens.map(medida).reduce((s, m) => s + (m.w + FOLGA * 2) * (m.h + FOLGA * 2), 0) / (W * H)); };

const claro = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (v[0] * .3 + v[1] * .59 + v[2] * .11) > 140; };
function tinta(lc, fundo) {
  if (lc === 4) return "background:var(--lgo) center/contain no-repeat;-webkit-mask:none;mask:none";
  if (lc === 3) return `background:${claro(fundo) ? "#00000040" : "#ffffff30"}`;
  if (lc === 2) return "background:linear-gradient(115deg,#a87c2e,#ecd08c 45%,#b98a3a)";
  return `background:${LOGO_COR[lc][1]}`;
}
const corGrava = (p, hex) => `background:${p.id === "queijo" || p.id === "vinho" ? "#4a2b14" : claro(hex) ? "#002b43" : "#fff"}`;
/* Logo do item: 1 a 3 na primeira posição, 4 a 6 na segunda, do pequeno ao grande. Devolve a área já no tamanho certo. */
const posLogo = n => n > 3 ? 1 : 0, tamLogo = n => (n - 1) % 3;
function area(p, n) {
  const zs = p.zf || p.z, z = n && zs?.[posLogo(n)]; if (!z) return null;
  const k = (posLogo(n) ? [.65, .9, 1.15] : p.cat?.includes("termicas") || p.grupo ? [.55, .78, 1] : [.6, .9, 1.2])[tamLogo(n)];
  return [z[0], z[1], z[2] * k, z[3] * k];
}
const emPe = (p, n) => posLogo(n) === 1 && !!p.cat?.includes("termicas");
function logoNo(p, c, n) {
  const a = area(p, n); if (!a) return "";
  const [x, y, w, h] = a, giro = (p.zf || p.z)[posLogo(n)][4], hex = p.id === "sacola-lona" && !posLogo(n) ? "#f4f0e4" : p.cores[c][1];
  const pos = emPe(p, n) ? `width:${h / p.r * 100}%;height:${w * p.r * 100}%;transform:translate(-50%,-50%) rotate(-90deg)` : `width:${w * 100}%;height:${h * 100}%;transform:translate(-50%,-50%)${giro ? ` rotate(${giro}deg)` : ""}`;
  return `<i class="lg" style="left:${x * 100}%;top:${y * 100}%;${pos};${corGrava(p, hex)}"></i>`;
}
/* ---------- câmera: leva um ponto da caixa (cm) para a tela ---------- */
const CAM = { rx:.9703, ry:.24192, ux:-.19064, uy:.76461, uz:.61566, x0:-22.5, y0:-19.5, L:50, A:43 };
const CXA = { W:34, D:26, H:10, dentro:33.3, papel:6.6, topo:10.4 };          // caixa como foi modelada
const tela = (x, y, z = 0) => [(x * CAM.rx + y * CAM.ry - CAM.x0) / CAM.L, (CAM.y0 + CAM.A - x * CAM.ux - y * CAM.uy - z * CAM.uz) / CAM.A];
/* Encosta um retângulo de w × h cm no plano z, com centro em (x, y). g = deitado; v = texto na vertical */
function plano(x, y, z, w, h, g, v) {
  const [a, b] = tela(x, y, z), ex = g ? [0, -1] : [1, 0], ey = g ? [-1, 0] : [0, -1], m = ([p, q]) => [p * CAM.rx + q * CAM.ry, -(p * CAM.ux + q * CAM.uy)];
  return `left:${pct(a)};top:${pct(b)};width:${pct(w / CAM.L)};height:${pct(h / CAM.A)};transform:translate(-50%,-50%) matrix(${[...m(ex), ...m(ey)].map(n => n.toFixed(4)).join()},0,0)${v ? " rotate(-90deg)" : ""}`;
}
const boca = (() => { const w = CXA.W / 2 - .35, d = CXA.D / 2 - .35; return [[-w, d], [w, d], [w, -d], [-w, -d]].map(([x, y]) => tela(x, y, CXA.H).map(pct).join(" ")).join(); })();
/* Parte da foto que aparece no berço, para pôr o logo no lugar certo: [x, y, largura, altura] */
const RECORTE = { churrasco:[0, .145, 1, .855], necessaire:[.205, 0, .795, 1], "garrafa-bambu":[0, .262, 1, .738], "pasta-15":[.128, .09, .744, .84], "pasta-13":[0, .245, 1, .755] };
function logoBerco(x, o, s) {
  const p = prod(x.id), z = area(p, x.logo); if (!z) return "";
  const b = berco(x), [rx, ry, rw, rh] = RECORTE[p.id] || [0, 0, 1, 1], [zx, zy, zw, zh] = z, [W, H, Z] = b.m, hex = p.cores[x.cor][1];
  const px = ((zx - rx) / rw - .5) * W, py = (.5 - (zy - ry) / rh) * H, w = zw / rw * W * s, h = zh / rh * H * s, [dx, dy] = o.g ? [py, -px] : [px, py], v = emPe(p, x.logo);
  return `<i class="lg" style="${plano(o.sx + dx * s, o.sy + dy * s, CXA.papel + Z * s, v ? h : w, v ? w : h, o.g, v)};${corGrava(p, hex)}"></i>`;
}
/* Um item encaixado no papel */
function noBerco(x, o, s) {
  const b = berco(x), [w, h, ax, ay] = o.g ? b.b : b.a, tot = b.a[0] + b.b[0] + 4, alt = Math.max(b.a[1], b.b[1]), k = s / BERCO_PPC, [sx, sy] = tela(o.sx, o.sy, CXA.papel);
  return `<i class="be" style="left:${pct(sx - ax * k / CAM.L)};top:${pct(sy - ay * k / CAM.A)};width:${pct(w * k / CAM.L)};height:${pct(h * k / CAM.A)};background-image:url(img/b/${b.n}.webp);background-size:${pct(tot / w)} ${pct(alt / h)};background-position:${o.g ? "100%" : "0"} 0"></i>${logoBerco(x, o, s)}`;
}
const parte = (n, cor) => `<img class="cx ${n}" src="img/cx/${n}_${cor}.webp" alt="" draggable="false">`;
const PORTE = [.8, .87, .94, 1];                          // a caixa pequena aparece menor na tela
const quadroCx = (c, h) => `<div class="cena-c caixa${c.base === "ima" ? " de-ima" : ""}"><div class="cxq" style="scale:${PORTE[c.tam]}">${h}</div></div>`;
function cena(c) {
  if (c.base === "livre") return cenaLivre(c);
  if (!ehCaixa(c.base)) return cenaSacola(c, true);
  const cor = CORES_CAIXA[c.cor][0], [, W, H] = TAMANHOS[c.tam], s = CXA.dentro / W, pos = lugares(c.itens, c.tam) || [];
  const itens = c.itens.map((x, i) => ({ x, o:pos[i] })).filter(e => e.o).map(({ x, o }) => ({ x, o:{ g:o.g, sx:(o.x - W / 2) * s, sy:(H / 2 - o.y) * s + .75 } })).sort((a, b) => b.o.sy - a.o.sy);
  return quadroCx(c, `${c.base === "ima" ? parte("imaa", cor) : ""}${parte("aberta", cor)}<div class="den" style="clip-path:polygon(${boca})">${itens.map(({ x, o }) => noBerco(x, o, s)).join("")}</div>`);
}
/* ---------- sacola: uma foto inteira e, por cima, só a frente dela. Os itens ficam entre as duas. ---------- */
const SAC = { FL:[.2163, .2932], FR:[.6611, .3506], BR:[.7542, .3028], BL:[.3268, .2515], alt:.5407 };   // boca da sacola na foto
/* Altura, largura e fundo do produto, em cm */
function volume(x) {
  const p = prod(x.id); if (VOLUME[p.id]) return VOLUME[p.id];
  const [h, r] = fotoMed(p, x.cor), w = h * r; return [h, w, FUNDO[p.id] ?? w];
}
const litros = x => volume(x).reduce((a, b) => a * b), tetoSac = t => SACOLAS[t][1] * SACOLAS[t][2] * SACOLAS[t][3] * .66;
const cheioSac = (itens, t) => itens.reduce((s, x) => s + litros(x), 0) / tetoSac(t);
const entraSac = (x, t) => { const a = [...volume(x)].sort((m, n) => n - m), b = SACOLAS[t].slice(1, 4).sort((m, n) => n - m); return a.every((v, i) => v <= b[i] + .5); };
const cabeSac = (itens, t) => itens.length <= SACOLAS[t][4] && itens.every(x => entraSac(x, t)) && cheioSac(itens, t) <= 1;
const tams = b => ehCaixa(b) ? [0, 1, 2, 3] : b === "livre" ? [2] : [1, 2];
const cabeEm = (b, itens, t) => ehCaixa(b) ? itens.length <= MAX_ITENS && !!arruma(itens.map(medida), t) : b === "livre" ? itens.length <= MAX_ITENS : !!SACOLAS[t] && cabeSac(itens, t);
/* Menor tamanho em que tudo cabe. A caixa pequena só entra quando é pedida. */
const menorTam = (b, itens) => tams(b).filter(Boolean).find(t => cabeEm(b, itens, t)) ?? tams(b).at(-1);
function peca(x, w, r, cx, cy, extra = "") {
  const p = prod(x.id);
  return `<span class="it pe-it${extra}" style="left:${pct(cx)};top:${pct(cy / AL)};width:${pct(w)};aspect-ratio:${r}"><img src="${arqFoto(p, x.cor)}" alt="" draggable="false">${logoNo(p, x.cor, x.logo)}</span>`;
}
const fotoSac = (n, x, y, s) => `<img class="sac" src="img/${n}.webp" alt="" draggable="false" style="left:${pct(x)};top:${pct(y / AL)};width:${pct(s)}">`;
/* Sem embalagem: a mala grande no fundo e as outras peças na frente, espalhadas, sem tapar o logo. */
function cenaLivre(c) {
  const xs = [...c.itens, { id:"carta", cor:0, logo:0 }], a = SOLTOS[c.itens.map(x => x.id).sort().join()], m = xs.map(x => { const [h, r] = fotoMed(prod(x.id), x.cor); return { x, r, h, w:h * r }; });
  let L = a?.L, ps;
  if (a) ps = m.map(o => { const [cx, pe, k] = a.p[o.x.id]; return { ...o, cx, pe, h:o.h * k, w:o.w * k }; });
  else {   // outras combinações: a maior peça no centro, as outras dos dois lados
    const f = [...m].sort((p, q) => q.w * q.h - p.w * p.h), g = f.shift(), mala = f.filter(o => GRANDES.includes(o.x.id)), fila = [];
    // as altas vão para as pontas e as baixas para o meio, onde fica o logo da mala
    f.filter(o => !mala.includes(o)).sort((p, q) => q.h - p.h).forEach((o, i) => i % 2 ? fila.splice(fila.length - (i >> 1), 0, o) : fila.splice(i >> 1, 0, o));
    const soma = fila.reduce((s, o) => s + o.w, 0), vao = soma > g.w ? .8 : Math.min(3, (g.w * 1.12 - soma) / Math.max(1, fila.length - 1)), tot = soma + vao * (fila.length - 1);
    let x = -tot / 2, alto = 0; const frente = fila.map((o, i) => { const cx = x + o.w / 2; x += o.w + vao; if (Math.abs(cx) - o.w / 2 < g.w * .22) alto = Math.max(alto, o.h); return { ...o, cx, pe:3.2 - (i % 2) * 1.2 }; });
    const pe = Math.max(6, alto + 4 - g.h * .16); const ao = mala.map((o, i) => ({ ...o, cx:(i % 2 ? -1 : 1) * (g.w * .24 + o.w / 2), pe:4.6 })), meia = Math.max(g.w, tot, ...ao.map(o => 2 * Math.abs(o.cx) + o.w)); L = Math.max(meia + 5, (pe + g.h + 2) / AL);
    ps = [{ ...g, cx:L / 2, pe }, ...ao.concat(frente).map(o => ({ ...o, cx:L / 2 + o.cx }))];
  }
  const H = L * AL, sob = Math.max(0, (H - Math.max(...ps.map(o => o.pe + o.h))) / 2);
  return `<div class="cena-c sacola livre">${ps.sort((p, q) => q.pe - p.pe).map(o => `<i class="som" style="left:${pct(o.cx / L)};top:${pct((H - sob - o.pe) / H)};width:${pct(o.w * .92 / L)}"></i>` + peca(o.x, o.w / L, o.r, o.cx / L, (H - sob - o.pe - o.h / 2) / L)).join("")}</div>`;
}
/* Sacola no fundo e os itens em fila na frente. Testa a ordem dos itens e a posição da sacola até o logo dela ficar livre. G = lado da foto da sacola em cm. */
function cenaFrente(c, G) {
  const xs = [...c.itens, { id:"carta", cor:0, logo:0 }].map(x => { const [h, r] = fotoMed(prod(x.id), x.cor); return { x, r, h, w:h * r }; }).sort((a, b) => b.h - a.h), n = xs.length;
  const vao = n > 4 ? .6 : 1.2, tot = xs.reduce((a, o) => a + o.w, 0) + vao * (n - 1), ordens = [];
  const todas = (f, r) => r.length ? r.forEach((o, i) => todas([...f, o], r.filter((_, j) => j !== i))) : ordens.push(f);
  if (n < 6) todas([], xs); else { const f = []; xs.forEach((o, i) => i % 2 ? f.splice(f.length - (i >> 1), 0, o) : f.splice(i >> 1, 0, o)); ordens.push(f, [...f].reverse()); }
  let m = null; const pe0 = o => o.x.id === "carta" ? 1.2 : 2.4;
  ordens.forEach(f => {
    let x = -tot / 2, centro = 0; const ps = f.map(o => { const cx = x + o.w / 2; x += o.w + vao; centro += o.h * (1 - 2 * Math.abs(cx) / tot); return { ...o, cx, pe:pe0(o) }; });
    for (let d = -12; d <= 12; d += 2) {
      const alto = Math.max(0, ...ps.filter(o => o.cx + o.w / 2 > d - G * .205 && o.cx - o.w / 2 < d + G * .105).map(o => o.h + o.pe)), pe = Math.max(5, alto + 1 - G * .28), nota = (pe - 5) * 2 + Math.abs(d) * .5 + centro * .06;
      if (!m || nota < m.nota - 1e-6) m = { nota, ps, d, pe:Math.min(pe, 13) };
    }
  });
  const e = Math.min(-tot / 2, m.d - G * .268), b = Math.max(tot / 2, m.d + G * .269), topo = Math.max(m.pe + G * .84, ...m.ps.map(o => o.pe + o.h)), L = Math.max(b - e + 5, (topo + 3) / AL), H = L * AL, x0 = (L - e - b) / 2, sob = (H - topo - 1) / 2;
  return `<div class="cena-c sacola">${fotoSac("sacola", (x0 + m.d - G * .485) / L, (H - sob - m.pe - G * .925) / L, G / L)}` + m.ps.map(o => `<i class="som" style="left:${pct((x0 + o.cx) / L)};top:${pct((H - sob - o.pe) / H)};width:${pct(o.w * .92 / L)}"></i>` + peca(o.x, o.w / L, o.r, (x0 + o.cx) / L, (H - sob - o.pe - o.h / 2) / L)).join("") + `</div>`;
}
/* fora = itens na frente da sacola. Senão, eles aparecem saindo da boca. caem = ids que entram caindo. */
function cenaSacola(c, fora, caem = []) {
  const H = SACOLAS[c.tam][3];
  if (fora) return cenaFrente(c, H / SAC.alt);
  const S = .94, X = (1 - S) / 2 + .012, Y = -.035, e = S * SAC.alt / H, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const xs = c.itens.map(x => { const [h, r] = fotoMed(prod(x.id), x.cor); return { x, r, h, w:h * r }; }).sort((a, b) => b.h - a.h), n = xs.length;
  const filas = n < 3 ? [xs] : [xs.slice(0, Math.ceil(n / 2)), xs.slice(Math.ceil(n / 2))]; let h = "", ordem = 0;
  filas.forEach((f, k) => {
    const u = filas.length < 2 ? .5 : k ? .22 : .74, A = mix(SAC.FL, SAC.BL, u), B = mix(SAC.FR, SAC.BR, u), larg = (B[0] - A[0]) * S * .96;
    f.forEach(o => o.k = Math.min(1, larg / (o.w * e)));
    const soma = f.reduce((a, o) => a + o.w * o.k * e, 0), folga = (larg - soma) / (f.length + (soma < larg ? 1 : -1) || 1); let p = soma < larg ? folga : 0;
    f.forEach(o => { const w = o.w * o.k * e, alt = o.h * o.k, t = (p + w / 2) / larg, [bx, by] = mix(A, B, t), sai = Math.min(alt * .6, H * (k ? .24 : .34)) * e; p += w + folga;
      h += peca(o.x, w, o.r, X + bx * S, Y + by * S - sai + alt * e / 2, caem.includes(o.x.id) ? ` cai" data-d="${ordem++}` : ""); });
  });
  const q = (x, y) => `${pct(X + x * S)} ${pct((Y + y * S) / AL)}`;
  const boca = `polygon(-20% -90%,120% -90%,120% ${pct((Y + .34 * S) / AL)},${q(.754, .303)},${q(.741, .849)},${q(.652, .925)},${q(.231, .834)},${q(.2163, .293)},-20% ${pct((Y + .293 * S) / AL)})`;
  return `<div class="cena-c sacola">${fotoSac("sacola", X, Y, S)}<div class="den" style="clip-path:${boca}">${h}</div>${fotoSac("sacola-frente", X, Y, S)}</div>`;
}
/* A carta fica por cima de tudo. Ao abrir a caixa ela aparece, sobe e mostra os presentes. */
const envelope = `<svg viewBox="0 0 190 135"><rect width="190" height="135" rx="3" fill="#fbf7ec"/><path d="M0 3 95 76 190 3" fill="#f3ecda" stroke="#d6cbb2" stroke-width="1.6"/><path d="M0 134 74 60M190 134 116 60" stroke="#e2d8c2" stroke-width="1.4"/><circle cx="95" cy="72" r="19" fill="#002b43"/><use href="#cv" x="82" y="59" width="26" height="26" fill="#fff"/></svg>`;
const cartaTopo = () => `<i class="env" style="${plano(0, .4, CXA.topo, 19, 13.5, 0)}"><i>${envelope}</i></i>`;
/* Só a tampa, com logo e fita. marca = true usa o logo da Catavento. */
function tampaSo(c, marca) {
  const [cor, , hex] = CORES_CAIXA[c.cor], W = CXA.W + .5, D = CXA.D + .5, Z = CXA.topo, w = [.2, .34, .52][c.lt] * W, h = w * .5, m = 2;
  const [x, y] = c.lp === 2 ? [W / 2 - m - w / 2, -D / 2 + m + h / 2] : c.lp === 3 ? [0, -D / 2 + m + h / 2] : [0, 0];
  const lg = marca ? `<svg class="lm" viewBox="205 812 1600 395" style="${plano(0, 0, Z, 13, 13 * .247, 0)};fill:${claro(hex) ? "#002b43" : "#fff"}"><use href="#nome" x="205" y="812" width="1600" height="395"/><use href="#cv" x="1558.5" y="856.5" width="250" height="250"/></svg>`
    : c.lp ? `<i class="lg${c.lp === 2 ? " dir" : ""}" style="${plano(x, y, Z, w, h, 0)};${tinta(c.lc, hex)}"></i>` : "";
  const fx = -W * .34, [a, b] = tela(fx, -D / 2, Z / 2), f = c.fita ? `<i class="fita" style="--f:${FITAS[c.fita][1]};${plano(fx, 0, Z, 1.7, D, 0)}"></i><i class="fita" style="--f:${FITAS[c.fita][1]};left:${pct(a)};top:${pct(b)};width:${pct(1.7 / CAM.L)};height:${pct(Z / CAM.A)};transform:translate(-50%,-50%) matrix(${CAM.rx},${-CAM.ux},0,${CAM.uz},0,0);filter:brightness(.82)"></i>` : "";
  return parte(c.base === "ima" ? "imaf" : "tampa", cor) + f + lg;
}
const soTampa = (c, marca) => quadroCx(c, tampaSo(c, marca));
const fechada = (c, marca) => quadroCx(c, parte("aberta", CORES_CAIXA[c.cor][0]) + tampaSo(c, marca));
const fotoItem = i => i.t === "p" ? `<img class="so" src="${arqFoto(prod(i.id), i.cor, semCor(prod(i.id)))}" alt="">` : cena(i.t === "k" ? cfgKit(kit(i.id), i.op) : i.cfg);
/* Produto de frente, fora da caixa, para ver o logo de perto */
function deFrente(x) {
  const p = prod(x.id), r = p.rf || p.cores[x.cor][3]?.[1] || p.r, src = p.frente || arqFoto(p, x.cor);
  return `<span class="fr" style="--r:${r}"><img src="${src}" alt="">${logoNo({ ...p, r, z:p.zf || p.z }, x.cor, x.logo)}</span>`;
}
const arquivos = h => [...new Set(h.match(/img\/[^")]+?\.webp/g) || [])];
