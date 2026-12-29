/* Fatura do pedido: desenha uma folha A4, mostra na tela e salva em PDF ou PNG. Tudo acontece no aparelho de quem abre. */
const fatura = (() => {
const W = 1240, H = 1754, M = 84, AZ = "#002b43", TX = "#2f4c5d", LI = "#d5dde3", F = '"Host Grotesk",Arial,sans-serif';
let marcaB = null;
/* Logo em branco, tirado do próprio desenho da página */
const logoB = () => marcaB ??= new Promise(ok => {
  const g = id => document.getElementById(id).innerHTML, i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null);
  i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="960" height="237" viewBox="205 812 1600 395"><g fill="#fff">${g("nome")}${g("cv")}</g></svg>`);
});
/* p = { id, itens, d, valor, frete, prazo }. valor e frete só existem depois que a equipe preenche. */
async function folhas(p) {
  const lg = await logoB(); try { await Promise.all([400, 700, 800].map(w => document.fonts.load(`${w} 30px "Host Grotesk"`))); } catch {}
  const pgs = []; let c, y;
  const fonte = (t, w = 400, cor = AZ) => { c.font = `${w} ${t}px ${F}`; c.fillStyle = cor; };
  const quebra = (t, l) => { const r = []; let a = ""; for (let w of String(t).split(/\s+/)) { while (c.measureText(w).width > l) { let n = w.length; while (n > 1 && c.measureText(w.slice(0, n)).width > l) n--; if (a) r.push(a); a = ""; r.push(w.slice(0, n)); w = w.slice(n); } const j = a ? a + " " + w : w; if (c.measureText(j).width > l) { r.push(a); a = w; } else a = j; } return a ? [...r, a] : r; };
  const dir = (t, x, yy) => { c.textAlign = "right"; c.fillText(t, x, yy); c.textAlign = "left"; };
  const linha = (yy, g = 2, cor = LI) => { c.fillStyle = cor; c.fillRect(M, yy, W - M * 2, g); };
  const pagina = () => {
    const k = document.createElement("canvas"); k.width = W; k.height = H; c = k.getContext("2d"); pgs.push(k); c.textBaseline = "alphabetic"; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
    const alto = pgs.length === 1 ? 236 : 120; c.fillStyle = AZ; c.fillRect(0, 0, W, alto);
    if (lg) { const h = pgs.length === 1 ? 104 : 62; c.drawImage(lg, M, (alto - h) / 2, h * 960 / 237, h); }
    fonte(pgs.length === 1 ? 25 : 21, 400, "#c3d1de"); dir("Fatura do pedido", W - M, pgs.length === 1 ? 92 : 48); fonte(pgs.length === 1 ? 54 : 32, 800, "#fff"); dir(codigo(p.id), W - M, pgs.length === 1 ? 150 : 84);
    if (pgs.length === 1) { fonte(23, 400, "#c3d1de"); dir(`Emitida em ${dataBR(p.d.feito) || new Date().toLocaleDateString("pt-BR")}`, W - M, 190); }
    y = alto + 62;
  };
  const cabe = h => { if (y + h > H - 150) { pagina(); return true; } };
  const campo = (r, v, x, l) => { fonte(21, 400, TX); c.fillText(r, x, y); fonte(27, 700); const t = quebra(v || "a confirmar", l); t.slice(0, 3).forEach((s, i) => c.fillText(s, x, y + 36 + i * 33)); return 36 + Math.min(3, t.length) * 33; };
  pagina();
  const meia = (W - M * 2 - 50) / 2, x2 = M + meia + 50, dois = (a, b) => { y += Math.max(campo(a[0], a[1], M, meia), campo(b[0], b[1], x2, meia)) + 22; };
  dois(["Cliente", p.d.nome], ["Empresa", p.d.empresa]); dois(["Entrega em", p.d.cidade], ["Dia da entrega", dataBR(p.d.data)]); dois(["Forma de pagamento", p.d.pag], ["Motivo da carta", p.d.motivo]);
  const cab = () => { fonte(21, 700, TX); c.fillText("Item", M, y); dir("Qtd.", 800, y); dir("Unitário", 970, y); dir("Valor", W - M, y); y += 16; linha(y, 3, AZ); y += 40; };
  y += 14; cab();
  const cc = ehCartao(p.d);
  for (const i of p.itens) {
    const u = unitario(i, cc), sub = i.t === "k" ? [...cfgKit(kit(i.id), i.op).itens.map(x => nomeCor(prod(x.id), x.cor)), nomeBase(cfgKit(kit(i.id), i.op)), "Carta por cima de tudo"] : detalhes(i);
    fonte(27, 700); const t = quebra(nomeItem(i), 610); fonte(21, 400, TX); const s = sub.flatMap(l => quebra(l, 600));
    if (cabe(t.length * 33 + s.length * 28 + 34)) cab();
    fonte(27, 700); t.forEach((l, n) => c.fillText(l, M, y + n * 33)); dir(String(i.q), 800, y); fonte(25, 400); dir(u === null ? "a confirmar" : real(u), 970, y); fonte(27, 700); dir(u === null ? "a confirmar" : real(parcial(i, cc)), W - M, y);
    y += t.length * 33; fonte(21, 400, TX); s.forEach((l, n) => c.fillText(l, M, y + n * 28)); y += s.length * 28 + 6; linha(y); y += 40;
  }
  const obs = p.d.obs?.trim(); let ob = []; if (obs) { fonte(23); ob = quebra(obs, W - M * 2); }
  cabe(250 + ob.length * 30 + (ob.length ? 50 : 0));
  const av = estimativa(p.itens, cc), sem = semPreco(p.itens), v = p.valor || (sem ? 0 : av), f = p.frete || 0, ls = [];
  if (!p.valor && sem && av) ls.push(["Produtos avulsos", real(av)], [soKits(p.itens) ? "Kits" : "Itens sem preço", "a confirmar"]); else ls.push(["Presentes", v ? real(v) : "a confirmar"]);
  ls.push(["Frete", f ? real(f) : "a confirmar"]);
  ls.forEach(([a, b]) => { fonte(25, 400, TX); c.fillText(a, 640, y); fonte(25, 700); dir(b, W - M, y); y += 40; });
  c.fillStyle = "#f3efe6"; c.fillRect(616, y - 14, W - M - 616 + 18, 92); fonte(28, 800); c.fillText(v && f ? "Total" : "Total parcial", 640, y + 43); fonte(v ? 42 : 30, 800); dir(v ? real(Math.round((v + f) * 100) / 100) : av ? real(av) : "a confirmar", W - M, y + 46); y += 128;
  if (p.prazo) { fonte(23, 400, TX); c.fillText(`Prazo de produção: ${p.prazo}`, M, y); y += 40; }
  if (ob.length) { fonte(21, 400, TX); c.fillText("Observação", M, y); y += 34; fonte(23); ob.forEach(l => { c.fillText(l, M, y); y += 30; }); }
  pgs.forEach((k, n) => { c = k.getContext("2d"); linha(H - 112); fonte(20, 400, TX); c.fillText("Documento sem valor fiscal. O pedido vale depois da confirmação de valor, frete e arte pelo WhatsApp.", M, H - 74); fonte(20, 400, TX); dir(`${n + 1} de ${pgs.length}`, W - M, H - 44); });
  return pgs;
}
const emBlob = (k, t) => new Promise(ok => k.toBlob(ok, t, .92));
/* PDF mínimo: uma imagem JPEG por página A4 */
async function pdf(pgs) {
  const enc = new TextEncoder(), ps = [], pos = []; let tam = 0; const poe = x => { const b = typeof x === "string" ? enc.encode(x) : x; ps.push(b); tam += b.length; }, obj = (n, f) => { pos[n] = tam; poe(`${n} 0 obj\n`); f(); poe("\nendobj\n"); };
  poe("%PDF-1.4\n"); obj(1, () => poe("<</Type/Catalog/Pages 2 0 R>>")); obj(2, () => poe(`<</Type/Pages/Count ${pgs.length}/Kids[${pgs.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`));
  for (let i = 0; i < pgs.length; i++) { const n = 3 + i * 3, j = new Uint8Array(await (await emBlob(pgs[i], "image/jpeg")).arrayBuffer()), s = "q 595 0 0 842 0 0 cm /I Do Q";
    obj(n, () => poe(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`));
    obj(n + 1, () => { poe(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); poe(j); poe("\nendstream"); });
    obj(n + 2, () => poe(`<</Length ${s.length}>>stream\n${s}\nendstream`)); }
  const x = tam, t = pos.length; poe(`xref\n0 ${t}\n0000000000 65535 f \n${pos.slice(1).map(p => String(p).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${t}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(ps, { type:"application/pdf" });
}
/* Dentro do Claude o arquivo sai pela função de download da página. Em endereço próprio, pelo link comum. */
const doClaude = window.claude?.use ? window.claude.use("downloads").catch(() => null) : null;
async function baixa(nome, blob, aviso) {
  if (doClaude) { const d = await doClaude; if (!d) return aviso("Aqui não dá para baixar. Segure a imagem da fatura para salvar."); try { await d.save({ filename:nome, data:blob }); aviso("Arquivo salvo."); } catch (e) { aviso(e?.code === "declined" ? "" : "Não deu para salvar agora. Segure a imagem da fatura para guardar."); } return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); aviso("Arquivo salvo.");
}
return async (alvo, p) => {
  if (!alvo) return; const vez = alvo._v = (alvo._v || 0) + 1, pgs = await folhas(p); if (alvo._v !== vez || !alvo.isConnected) return;
  const nome = `fatura-${codigo(p.id)}`; alvo.className = "fatura";
  alvo.innerHTML = `<div class="acao"><button class="bt" type="button" data-f="pdf">Baixar a fatura em PDF</button><button class="bt claro" type="button" data-f="png">Baixar em imagem</button></div><p class="pq" role="status"></p>${pgs.map((k, i) => `<img src="${k.toDataURL("image/png")}" width="${W}" height="${H}" alt="Fatura do pedido ${codigo(p.id)}, página ${i + 1} de ${pgs.length}">`).join("")}`;
  const aviso = t => alvo.querySelector("[role=status]").textContent = t;
  alvo.querySelector("[data-f=pdf]").onclick = async () => baixa(nome + ".pdf", await pdf(pgs), aviso);
  alvo.querySelector("[data-f=png]").onclick = async () => { for (let i = 0; i < pgs.length; i++) await baixa(nome + (pgs.length > 1 ? `-${i + 1}` : "") + ".png", await emBlob(pgs[i], "image/png"), aviso); };
};
})();
