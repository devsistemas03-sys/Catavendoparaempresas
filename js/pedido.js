/* Regras do pedido: preço, código, mensagem do WhatsApp e Pix. Sem tela aqui.
   Tipos de item: p = produto, k = kit da Catavento, m = montado pelo cliente. */
const real = v => v.toLocaleString("pt-BR", { style:"currency", currency:"BRL", minimumFractionDigits: v % 1 ? 2 : 0 });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const TUDO = [...PRODUTOS, ...EXTRAS];
const prod = id => TUDO.find(p => p.id === id), prodCod = c => TUDO.find(p => p.cod === c);
const kit = id => KITS.find(k => k.id === id), kitCod = c => KITS.find(k => k.cod === c);
const ehCaixa = b => b === "tampa" || b === "ima";
const semCor = p => p.cores.length < 2;
const nomeCor = (p, c) => semCor(p) ? p.nome : p.op ? `${p.nome} ${p.cores[c][0]}` : `${p.nome}, ${p.cores[c][0].toLowerCase()}`;
const fotoMed = (p, c) => p.cores[c][3] || [p.h, p.r];          // altura em cm e proporção da foto
const temAlcool = c => c.itens.some(x => x.id === "vinho-tinto" || (x.id === "espumante" && prod(x.id).cores[x.cor][2] !== "semalcool"));
const limitaQtd = n => Math.min(9999, Math.max(LOJA.minimo, Math.round(+n) || LOJA.minimo));

/* "id:cor:logo" dos kits vira { id, cor, logo } com a posição da cor */
const leItem = s => { const [id, c, l] = s.split(":"), p = prod(id); return { id, cor: Math.max(0, p.cores.findIndex(x => x[2] === c)), logo: +l || 0 }; };
/* Escolha que o cliente faz no próprio kit: o primeiro item com opções (qual café, qual vinho) */
const posOp = k => k.itens.map(leItem).findIndex(x => prod(x.id).op);
const opPadrao = k => { const n = posOp(k); return n < 0 ? 0 : leItem(k.itens[n]).cor; };
/* A escolha do kit cabe em um número: unidade = marca (café, vinho...), dezena = peça trocada (copo ou caneca) */
const marcaOp = op => (op || 0) % 10, trocaOp = op => (op || 0) >= 10 ? 1 : 0;
function cfgKit(k, op) {
  const caixa = ehCaixa(k.base), cor = caixa ? CORES_CAIXA.findIndex(c => c[0] === k.cor) : 0;
  const itens = k.itens.map(leItem), n = posOp(k); if (n >= 0 && op !== undefined) itens[n].cor = marcaOp(op);
  if (k.troca && trocaOp(op)) itens[k.troca.n] = leItem(k.troca.com);
  return { base:k.base, cor, tam:k.tam ?? 1, fita:0, itens, lp:caixa ? 1 : 0, lt:1, lc: caixa && claro(CORES_CAIXA[cor][2]) ? 1 : 0 };
}

/* Lista de compra para a equipe: referência do fornecedor, cor e quantidade */
function compra(itens) {
  const m = new Map(), poe = (p, c, q) => { const k = p.ref ? `${p.ref} · ${nomeCor(p, c)}` : nomeCor(p, c); m.set(k, (m.get(k) || 0) + q); };
  for (const i of itens) {
    if (i.t === "p") { poe(prod(i.id), i.cor, i.q); continue; }
    const c = i.t === "k" ? cfgKit(kit(i.id), i.op) : i.cfg;
    if (c.base !== "livre") m.set(nomeBase(c), (m.get(nomeBase(c)) || 0) + i.q);
    c.itens.forEach(x => poe(prod(x.id), x.cor, i.q));
    poe(prod("carta"), 0, i.q);
  }
  return [...m];
}
/* Preço de uma unidade: no Pix ou, com cartao = true, no cartão. Kits e produtos sem preço devolvem null. */
const cent = v => Math.round(v * 100 + 1e-6) / 100;
const noCartao = (v, id) => Math.abs((PRECOS_CARTAO[id] || 0) - v * CARTAO) < .02 ? PRECOS_CARTAO[id] : cent(v * CARTAO), ehCartao = d => /^cart/i.test(d?.pag || "");
const unitario = (i, cartao) => i.t === "p" && PRECOS[i.id] > 0 ? (cartao ? noCartao(PRECOS[i.id], i.id) : PRECOS[i.id]) : null;
const parcial = (i, cartao) => { const u = unitario(i, cartao); return u === null ? null : cent(u * i.q); };
const estimativa = (itens, cartao) => cent(itens.reduce((s, i) => s + (parcial(i, cartao) || 0), 0));
const emTres = v => `3x de ${real(cent(v / 3))}`;
const semPreco = itens => itens.some(i => unitario(i) === null);

/* Os itens sem preço são todos kits? Muda o texto do carrinho e da fatura. */
const soKits = itens => itens.every(i => unitario(i) !== null || i.t !== "p");

function nomeItem(i) {
  if (i.t === "p") return nomeCor(prod(i.id), i.cor);
  if (i.t === "k") { const k = kit(i.id); const n = posOp(k); const e = [n < 0 ? "" : nomeCor(prod(leItem(k.itens[n]).id), marcaOp(i.op)), trocaOp(i.op) ? nomeItem({ ...leItem(k.troca.com), t:"p" }) : ""].filter(Boolean); return `Kit ${k.nome}` + (e.length ? ` (${e.join(", ")})` : ""); }
  return "Kit montado por você";
}
const nomeBase = c => ehCaixa(c.base) ? `${CAIXAS[c.base]}, ${TAMANHOS[c.tam][0].toLowerCase()}, ${CORES_CAIXA[c.cor][1].toLowerCase()}${c.fita ? `, fita ${FITAS[c.fita][0].toLowerCase()}` : ""}` : c.base === "livre" ? "Sem caixa nem sacola" : `Sacola Catavento ${SACOLAS[c.tam][0].toLowerCase()}, azul-marinho`;
const lugarProd = (p, n) => LOGO_PROD[tamLogo(n)].toLowerCase() + ((p.zf || p.z).length > 1 ? ` ${POSICOES[p.cat?.includes("termicas") ? "garrafa" : "outros"][posLogo(n)].toLowerCase()}` : "");
function detalhes(i) {
  if (i.t !== "m") return [];
  const c = i.cfg, cx = ehCaixa(c.base);
  return [nomeBase(c), ...c.itens.map(x => { const p = prod(x.id); return nomeCor(p, x.cor) + (x.logo ? `, logo ${lugarProd(p, x.logo)}` : ""); }), cx ? "Carta por cima de tudo" : "Carta com o nome de quem recebe",
    ...(!cx ? [] : [c.lp ? `Logo na tampa: ${LOGO_LUGAR[c.lp].toLowerCase()}, ${LOGO_TAM[c.lt].toLowerCase()}, ${LOGO_COR[c.lc][0].toLowerCase()}` : "Sem logo na tampa"])];
}

/* Código: 5 letras sorteadas. O link leva também os itens, com um dígito que acusa erro de cópia. */
const LETRAS = "23456789abcdefghjkmnpqrstuvwxyz", B36 = n => n.toString(36), D36 = s => parseInt(s, 36);
const novoId = () => [...crypto.getRandomValues(new Uint8Array(5))].map(n => LETRAS[n % 31]).join("");
const codigo = id => "CTV-" + id.toUpperCase();
const digito = s => LETRAS[[...s].reduce((a, c, i) => (a + c.charCodeAt(0) * (i + 3)) % 31, 7)];
function cod1(i) {
  const q = B36(i.q).padStart(3, "0");
  if (i.t === "p") return "p" + q + prod(i.id).cod + B36(i.cor);
  if (i.t === "k") return "k" + q + kit(i.id).cod + marcaOp(i.op) + (trocaOp(i.op) || "");
  const c = i.cfg, b = { tampa:"0", ima:"1", sacola:"s", livre:"n" }[c.base] + "pmgx"[c.tam]; if (!/^([01][pmgx]|s[mg]|ng)$/.test(b)) throw 0;
  return "m" + q + b + B36(c.cor) + c.fita + c.lp + c.lt + c.lc + c.itens.map(x => prod(x.id).cod + B36(x.cor) + x.logo).join("");
}
function le1(s) {
  const t = s[0], q = D36(s.slice(1, 4)), r = s.slice(4), ok = (p, c) => p && c < p.cores.length;
  if (!(q >= 1 && q <= 9999)) return null;
  if (t === "p") { const p = prodCod(r.slice(0, 2)), cor = D36(r[2]); return r.length === 3 && p?.cat && ok(p, cor) ? { t, id:p.id, cor, q } : null; }
  if (t === "k") { const k = kitCod(r[0]), m = +r[1], op = m + (r[2] === "1" ? 10 : 0); return (r.length === 2 || (r.length === 3 && r[2] === "1" && k?.troca)) && k && (posOp(k) < 0 ? m === 0 : m < prod(leItem(k.itens[posOp(k)]).id).cores.length) ? { t, id:k.id, op, q } : null; }
  const b = r.slice(0, 2), base = /^([01][pmgx]|s[mg]|ng)$/.test(b) ? { 0:"tampa", 1:"ima", s:"sacola", n:"livre" }[b[0]] : null, tam = "pmgx".indexOf(b[1]), cor = D36(r[2]), [fita, lp, lt, lc] = [...r.slice(3, 7)].map(Number), xs = r.slice(7).match(/.{4}/g) || [];
  if ((r.length - 7) % 4 || !base || !(cor < (ehCaixa(base) ? CORES_CAIXA.length : 1)) || !(fita < FITAS.length && lp < 4 && lt < 3 && lc < 5) || xs.length > MAX_ITENS) return null;
  const itens = xs.map(x => { const p = prodCod(x.slice(0, 2)), c = D36(x[2]), l = +x[3]; return ok(p, c) && l <= (p.zf || p.z).length * 3 ? { id:p.id, cor:c, logo:l } : null; });
  return itens.includes(null) ? null : { t, q, cfg:{ base, cor, tam, fita, lp, lt, lc, itens } };
}
/* Dados do cliente em letras e números, para o link abrir a fatura já preenchida */
const CAMPOS = ["nome", "empresa", "cidade", "data", "pag", "motivo", "obs", "feito"], B32 = "abcdefghijklmnopqrstuvwxyz234567";
function guardaD(d) { let v = 0, n = 0, s = ""; for (const b of new TextEncoder().encode(JSON.stringify(CAMPOS.map(k => d[k] || "")))) { v = (v << 8 | b) & 0xffff; n += 8; while (n >= 5) s += B32[v >> (n -= 5) & 31]; } return n ? s + B32[v << (5 - n) & 31] : s; }
function abreD(s) { try { let v = 0, n = 0; const b = []; for (const c of s) { v = (v << 5 | B32.indexOf(c)) & 0xffff; n += 5; if (n >= 8) b.push(v >> (n -= 8) & 255); } const l = JSON.parse(new TextDecoder().decode(new Uint8Array(b))); return Object.fromEntries(CAMPOS.map((k, i) => [k, String(l[i] ?? "")])); } catch { return null; } }
function ancora(id, itens, d) { const c = itens.map(cod1).join("-") + (d ? "-x" + guardaD(d) : ""); return `pedido-${id}-${c}-${digito(id + c)}`; }
function leAncora(texto) {
  const m = String(texto).match(/pedido-([a-z0-9]{5})-((?:[pkm][a-z0-9]{5,40}-)+)(x[a-z2-7]+-)?([a-z0-9])(?![a-z0-9-])/i);
  if (!m) return null;
  const id = m[1].toLowerCase(), c = m[2].toLowerCase().slice(0, -1), x = (m[3] || "").toLowerCase().slice(0, -1);
  if (digito(id + c + (x && "-" + x)) !== m[4].toLowerCase()) return null;
  const itens = c.split("-").map(le1);
  return itens.includes(null) ? null : { id, itens, d: x ? abreD(x.slice(1)) : null };
}

const dataBR = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d.split("-").reverse().join("/") : "";
function mensagem(id, itens, d) {
  const um = s => String(s || "").replace(/\s+/g, " ").trim(), cc = ehCartao(d), t = estimativa(itens, cc);
  return [
    `Oi! Montei este pedido no site da Catavento.`, ``,
    `*Pedido ${codigo(id)}*`,
    ...itens.flatMap(i => { const u = unitario(i, cc); return [`• ${i.q}x ${nomeItem(i)}${u === null ? "" : `: ${real(parcial(i, cc))} (${real(u)} cada)`}`, ...detalhes(i).map(l => `   - ${l}`)]; }),
    t ? `*Total dos avulsos ${cc ? "no cartão em até 3x sem juros" : "no Pix"}: ${real(t)}, sem frete*` : null,
    semPreco(itens) ? `${soKits(itens) ? "Kits" : "Itens sem preço"}: valor a confirmar` : null, ``,
    `Nome: ${um(d.nome)}`, `Empresa: ${um(d.empresa)}`, `Entrega: ${um(d.cidade)}`,
    dataBR(d.data) ? `Dia da entrega: ${dataBR(d.data)}` : null, um(d.pag) ? `Pagamento: ${um(d.pag)}` : null,
    `Carta: ${um(d.motivo)}`,
    um(d.obs) ? `Observação: ${um(d.obs)}` : null,
    `Vou mandar o arquivo do logo aqui na conversa.`, ``,
    `Fatura do pedido em PDF:`, `${LOJA.site}#${ancora(id, itens, d)}`
  ].filter(l => l !== null).join("\n");
}
const linkZap = (texto, numero = LOJA.whatsapp) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

/* Pix copia e cola estático (padrão BR Code do Banco Central) */
function crc16(s) {
  let c = 0xFFFF;
  for (const x of s) { c ^= x.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xFFFF; }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
function pix({ chave, nome, cidade, valor, id }) {
  const t = (k, v) => k + String(v.length).padStart(2, "0") + v;
  const limpo = (s, n) => s.normalize("NFD").replace(/[^\x20-\x7e]/g, "").trim().slice(0, n).trim();
  const p = t("00", "01") + t("26", t("00", "br.gov.bcb.pix") + t("01", chave.trim())) + t("52", "0000") + t("53", "986") + t("54", valor.toFixed(2)) +
    t("58", "BR") + t("59", limpo(nome, 25)) + t("60", limpo(cidade, 15)) + t("62", t("05", ("CTV" + id).toUpperCase())) + "6304";
  return p + crc16(p);
}
