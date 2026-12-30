/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş hedeflerinde kazanılacak ödül (17.400, Erdal: "burada elde edecekleri de belli olsa")
   Kutularda (savas.js > hedefHtml), listelerde (hedefSatir, rakip.js) ve hedef kartında (harita.js > w2Card) aynı sayılar yazar.
   Miktarlar savaş kazanılınca verilenle aynı formüllerdir: ordu.js attack, lord.js lordSavas / bossReward, harita.js seferCamp,
   dunya.js npcSavas / hayOdul, canta.js cantaSavasSonu, komutan.js komkSavasSonu. Oradaki sayı değişirse burası da değişmeli.
   Cesur seferin +%25'i sayılmaz (kartta ayrıca yazar). Yalnızca tanımlar içerir. */

let _hodC = { t: 0, m: {} };
// sefere gidecek komutanlar: açık kartta seçili olanlar, yoksa hedefe önerilen birliğinkiler
function hodKomutan(e) {
  try {
    if (wSelIs(e)) return kahSeciliList();
    wEst(e); const i = (wEstC.i || {})[wEstKey(e)];
    return i >= 0 ? otkKahs(i).map(kahBul).filter(Boolean) : [];
  } catch (x) { return []; }
}
// { g, r: { w, s, f }, mc, kt, rel, kupa, e: { eşya: adet }, es: rastgele eşya sayısı, ez: her zaferle gelen küçük hızlandırma, sans: [metin] }; ödülü yoksa null
function hodHesap(e) {
  const kom = !!(S.komutan || (S.komk && S.komk.ak)), alt = 1 + .1 * kkLin(S.lv.rgold), R = Math.round, sans = [];
  const o = e.o, l = e.l, w = S.wave || 1;
  const gx = e.k === 'wave' ? kkGX('wave', w) : e.k === 'lord' ? kkGX('lord', l.tier || 1) : e.k === 'obj' && o.k === 'camp' ? kkGX(o.ej ? 'ejder' : 'camp', o.lv) : 1;
  const k0 = window._kahAktif, g0 = window._kkGX, c0 = window.kkCesur; let bm = 1;
  try { window._kahAktif = kahIleBas(hodKomutan(e)); window._kkGX = gx; window.kkCesur = 1; bm = sm('loot') * komLoot(); }
  finally { window._kahAktif = k0; window._kkGX = g0; window.kkCesur = c0; }
  if (e.k === 'wave' || e.k === 'ter') {
    const v = e.k === 'wave' ? w : e.t.lv, boss = e.k === 'wave' && w % 5 === 0, b = bm * (boss ? 3 : 1), rx = e.k === 'ter' ? kkGX('wave', v) : 1;
    return { g: R((8 + 4 * v) * b / gx * alt), r: { w: R(60 * v * b * rx), s: R(40 * v * b * rx), f: R(30 * v * b * rx) }, rel: boss && !(S.bk && S.bk[w]) ? 1 : 0, ez: 'eg15', sans: sans };
  }
  if (e.k === 'lord') {
    const t = l.tier || 1; sans.push(kkL('eşya', 'item')); if (kom) sans.push(kkL('komutan kartı', 'commander card')); if (t >= 3 && (S.sancak || 0) < 30) sans.push(kkL('lord sancağı', 'lord banner')); if (t >= 4) sans.push(kkL('kalıntı', 'relic'));
    return { g: R((20 + 15 * t) * bm / gx * alt), r: { w: R(40 * t * bm), s: R(30 * t * bm), f: R(25 * t * bm) }, mc: kom ? 10 : 0, kt: kom ? 20 : 0, ez: 'eg30', sans: sans };
  }
  if (e.k === 'npc') {
    const v = e.n.lv, O = { g: R(kkOdul('g', 30 + 15 * v, 5) * bm * (1 + .1 * S.lv.rgold)), r: { w: R(kkOdul('w', 90 * v, 6) * bm), s: R(kkOdul('s', 70 * v, 6) * bm), f: R(kkOdul('f', 50 * v, 5) * bm) }, kupa: 8, ez: 'eg15', sans: sans };
    if (typeof rkpMi === 'function' && rkpMi(e.n.id) && (rkp().ik[e.n.id] || 0) > Date.now()) { O.g *= 2; for (const k in O.r) O.r[k] *= 2; O.mc = 5; } // intikam
    return O;
  }
  if (e.k === 'boss') {
    const t = (S.boss && S.boss.tier) || 1, n = kkOdul('res', 200 * t, Math.min(60, 10 + 5 * t)), E = {}; if (t >= 2) E.secp = 1;
    return { g: R(300 * t * (1 + .1 * (S.lv.main || 1))), r: { w: n, s: n, f: n }, mc: 30 * t, kt: 50 * t, rel: t, e: E, ez: 'eg60', es: 1, kart: S.komutan ? 1 : 0, sans: sans };
  }
  if (e.k === 'obj' && o.k === 'hay') {
    const v = o.lv || 1;
    return { g: R(kkOdul('g', 25 + 12 * v, 3 + v * .4) * bm), r: { f: R(kkOdul('res', 60 * v, 4 + v * .3) * bm) }, es: 1 + (v >= 10 ? 1 : 0) + (o.t === 'mamut' ? 1 : 0), ez: 'eg15', sans: sans };
  }
  if (e.k === 'obj' && o.k === 'camp') {
    if (o.ej) { sans.push(kkL('eşya', 'item')); if (kom) sans.push(kkL('komutan kartı', 'commander card')); }
    const O = { g: R((10 + 5 * o.lv) * bm / gx * alt), r: { w: R(70 * o.lv * bm), s: R(45 * o.lv * bm) }, kt: o.ej && kom ? 15 : 0, ez: o.ej ? 'eg60' : 'eg30', sans: sans };
    return O;
  }
  return null;
}
function hodOdul(e) {
  if (!e) return null; const now = Date.now(); if (now - _hodC.t > 2000) _hodC = { t: now, m: {} };
  let key; try { key = wEstKey(e) + (wSelIs(e) ? '|' + kahSeciliList().map(function (h) { return h.id; }).join() : ''); } catch (x) { return null; }
  if (!(key in _hodC.m)) { try { _hodC.m[key] = hodHesap(e); } catch (x) { console.error('hod', x); _hodC.m[key] = null; } }
  return _hodC.m[key];
}
// simgeli kısa liste; tam: zaferle gelen hızlandırma gibi küçük eşyalar da yazılır (hedef kartı)
function hodYaz(o, tam) {
  if (!o) return ''; const L = [], ad = { w: ['odun', 'wood'], s: ['taş', 'stone'], f: ['yemek', 'food'], a: ['su', 'water'], i: ['demir', 'iron'], g: ['altın', 'gold'] };
  const ek = function (ik, n, a) { L.push('<span title="' + kkEsc(a) + '">' + ik + n + '</span>'); };
  const kay = function (k, n) { ek('<i class="ic ' + k + '" role="img" aria-label="' + kkL(ad[k][0], ad[k][1]) + '"></i>', fmt(n), kkL(ad[k][0], ad[k][1])); };
  if (o.g) kay('g', o.g);
  for (const k in (o.r || {})) if (o.r[k] > 0) kay(k, o.r[k]);
  if (o.mc) ek('💎 ', o.mc, kkL('mücevher', 'gems'));
  if (o.kt) ek('📜 ', o.kt, kkL('bilgi kitabı', 'books of knowledge'));
  if (o.rel) ek('🏺 ', o.rel, kkL('kalıntı', 'relics'));
  if (o.tac) ek('👑 ', o.tac, kkL('taç', 'crown'));
  if (o.san) ek('🚩 ', o.san, kkL('lord sancağı', 'lord banner'));
  if (o.kupa) ek('🏆 ', o.kupa, kkL('kupa', 'trophies'));
  if (o.kart) ek('🎴 ', o.kart, kkL('komutan kartı', 'commander card'));
  if (o.es) ek('🎁 ', o.es + kkL(' eşya', o.es > 1 ? ' items' : ' item'), kkL('çantana rastgele eşya', 'random item for your bag'));
  const e = Object.assign({}, o.e); if (tam && o.ez) e[o.ez] = 1;
  for (const id in e) { const E = ESYA[id]; if (E) ek(esyaIk(id) + ' ', tam ? kkL(E.n[0], E.n[1]) + (e[id] > 1 ? ' ×' + e[id] : '') : '×' + e[id], kkL(E.n[0], E.n[1])); }
  return L.length ? '<span class="hod">' + L.join('') + '</span>' : '';
}
// kutunun ve liste satırının altındaki ödül bölümü
function hodKutu(o, ad) { const h = hodYaz(o); return h ? '<span class="hodk"><em>' + (ad || kkL('Ödül', 'Reward')) + '</em>' + h + '</span>' : ''; }
// gruptaki en iyi ödül (altını en çok olan)
function hodEnIyi(L) { let b = null; L.forEach(function (e) { const o = hodOdul(e); if (o && (!b || o.g > b.g)) b = o; }); return hodKutu(b, L.length > 1 ? kkL('En iyi ödül', 'Best reward') : null); }
// hedef kartı: açıklama satırının altında ayrı durur (uzun açıklama kısaltılınca ödül gizlenmesin)
function hodKart(e) {
  const o = hodOdul(e), h = hodYaz(o, true); if (!h) return '';
  return '<span class="hodk hodb"><em>' + (e.k === 'boss' ? kkL('Sur yıkılınca', 'When the walls fall') : kkL('Kazanırsan', 'If you win')) + '</em>' + h + (o.sans.length ? '<small>' + kkL('Şansa bağlı: ', 'By chance: ') + o.sans.join(', ') + '</small>' : '') + '</span>';
}
// haftalık etkinlikte sıradaki (ya da alınmayı bekleyen) ödül
function hodEtkinlik() {
  const e = etk(), i = [0, 1, 2].find(function (j) { return !e.al[j]; }); if (i == null) return '';
  const o = [{ g: etkAltin(), e: { yr25: 2 } }, { rel: 1, e: { yr50: 1 } }, { rel: 2, tac: 1, san: 1, e: { yr50: 2 } }][i];
  if (i === 1) { let p = {}; try { p = prod(S.lv); } catch (x) { } o.r = {}; ['w', 's', 'f', 'a', 'i'].forEach(function (k) { const n = Math.round((p[k] || 0) * 900); if (n >= 1) o.r[k] = n; }); }
  return hodKutu(o, kkL((i + 1) + '. ödül · ', 'Reward ' + (i + 1) + ' · ') + etkEsik(etkTanim())[i] + ' ' + kkL(etkTanim().b, etkTanim().be));
}
(function () {
  const st = document.createElement('style');
  st.textContent = '.hod{display:flex;flex-wrap:wrap;gap:3px 9px;align-items:center}.hod>span{display:inline-flex;align-items:center;white-space:nowrap;font-weight:700}.hod .ic{margin-right:3px}.hod img{width:18px;height:18px;object-fit:contain;margin-right:3px}' +
    '.hodk{display:block;font-size:12px;line-height:1.35;color:var(--ink)}.hodk em{display:block;font-style:normal;font-size:11px;font-weight:600;color:var(--mute);margin-bottom:2px}' +
    '.svkk>.hodk{margin-top:auto;padding-top:6px;border-top:1px solid var(--line)}.hrow .hmid>.hodk{margin-top:3px}.hrow .hmid>.hodk em{display:none}' +
    '.hodb{margin:6px 0 8px;font-size:13px}.hodb small{display:block;margin-top:3px;color:var(--mute)}.rkpr .hodk{margin:5px 0}';
  document.head.appendChild(st);
})();
