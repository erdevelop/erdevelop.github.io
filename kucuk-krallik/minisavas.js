/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ortak küçük savaş (17.12)
   Liman, haydut, kule, kervan gibi kartların kullandığı tek savaş yardımcısı (destan / taht savaşlarının aynısı).
   kkMiniSavas(A, B, m, o): A oyuncu askerleri (evden düşülür), B düşman, m düşman çarpanı.
   o = { ad, yer, geri (kayıp oranında geri çekil, ör. .3), yara (en az yaralı payı), kayipsiz (alıştırma: kimse ölmez),
         guc (oyuncuya ek güç çarpanı), evden (false: askerler zaten evden çıkmış, sonuç kalan sayıları döndürür) }
   Döner: { win, olen, kay, kalan: {birlik: n}, oran } */

function kkMiniSavas(A, B, m, o) {
  o = o || {};
  const r0 = typeof kkRap0 === 'function' ? kkRap0() : null;
  const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {};
  let a, b, c;
  try {
    const cm = (typeof savCarpan === 'function' ? savCarpan() : komMul()) * (o.guc || 1);
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = m || 1;
    const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1];
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; }
  const at = kkTot(A), lf = at > 0 ? Math.max(0, at - kkTot(a)) / at : 0;
  let win = kkTot(b) < .5 && kkTot(a) >= .5;
  if (o.geri && lf > o.geri && !win) {
    const olc = o.geri / lf;
    for (const k in A) a[k] = A[k] - (A[k] - (a[k] || 0)) * olc;
    for (const k in B) b[k] = B[k] - (B[k] - (b[k] || 0)) * olc;
    if (c && c.A1) { c.A1 = Object.assign({}, a); c.B1 = Object.assign({}, b); }
  }
  const olen = Math.max(0, kkTot(B) - kkTot(b)), kalan = {};
  let kay = 0, dd = 0;
  for (const k in A) {
    const n = A[k], mm = a[k] >= .5 ? Math.round(a[k]) : 0; kalan[k] = mm;
    if (o.kayipsiz) continue;
    if (n > mm) {
      const ls = n - mm, wd = revirAl(k, Math.floor(ls * Math.max(o.yara || 0, woundFrac()))); kay += ls; dd += ls - wd;
      if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; }
    }
    if (o.evden !== false) S.ar[k] = (S.ar[k] || 0) - n + mm;
  }
  if (!o.kayipsiz) { if (win) S.st.bw = (S.st.bw || 0) + 1; else S.st.bl = (S.st.bl || 0) + 1; S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.round(olen); }
  if (c && c.A0 && o.ad) try { kkSavasBitti(null, c, o.ad, { r0: r0, yer: o.yer || 'mini', ali: !!o.kayipsiz }); } catch (e) { console.error('miniSavas', e); }
  return { win: win, olen: olen, kay: kay, kalan: kalan, oran: kay / Math.max(1, at) };
}
// evdeki ordunun bir payı (oran 0–1); sinir verilirse toplam o sayıyı geçmez
function kkEvPay(oran, sinir) {
  const A = {}; for (const k in U) { const n = Math.floor((S.ar[k] || 0) * oran); if (n > 0) A[k] = n; }
  const t = kkTot(A); if (sinir > 0 && t > sinir) { const f = sinir / t; for (const k in A) { A[k] = Math.floor(A[k] * f); if (A[k] < 1) delete A[k]; } }
  return A;
}
// dizilişe göre düşman: L seviyesi (dalga ölçeği), kat çarpanı, oyuncu gücüne göre taban
function kkMiniDusman(L, mix, kat, taban) {
  const top = Object.keys(mix).reduce(function (s, k) { return s + mix[k]; }, 0), n = Math.max(3, Math.round(enemyN(L) * (kat || 1))), E = {};
  for (const k in mix) if (U[k]) E[k] = Math.max(1, Math.round(n * mix[k] / top));
  const m = 1 + .04 * (L - 1);
  return [typeof kkTaban === 'function' && taban ? kkTaban(E, m, taban) : E, m];
}
function kkMiniOdulYaz(o) {
  const L = [];
  if (o.g) L.push('<i class="ic g"></i> ' + fmt(o.g));
  if (o.mc) L.push('💎 ' + o.mc);
  if (o.kt) L.push('📜 ' + o.kt);
  if (o.rel) L.push('🏺 ' + o.rel);
  if (o.r) for (const r in o.r) L.push('<i class="ic ' + r + '"></i> ' + fmt(o.r[r]));
  if (o.e) for (const id in o.e) L.push(typeof esyaAd === 'function' ? esyaAd(id) + (o.e[id] > 1 ? ' ×' + o.e[id] : '') : id);
  return L.join(' · ');
}
// 17.122: düz metin (posta, bildirim): her miktarın yanında kaynağın adı da yazar
function kkMiniOdulMetin(o) {
  const L = [], ad = { w: ['odun', 'wood'], s: ['taş', 'stone'], f: ['yemek', 'food'], a: ['su', 'water'], i: ['demir', 'iron'], g: ['altın', 'gold'] };
  if (o.g) L.push('💰 ' + fmt(o.g) + ' ' + kkL('altın', 'gold'));
  if (o.mc) L.push('💎 ' + o.mc + ' ' + kkL('mücevher', 'gems'));
  if (o.kt) L.push('📜 ' + o.kt + ' ' + kkL('icazet', 'scrolls'));
  if (o.rel) L.push('🏺 ' + o.rel + ' ' + kkL('kalıntı', 'relics'));
  if (o.r) for (const r in o.r) L.push(fmt(o.r[r]) + ' ' + (ad[r] ? kkL(ad[r][0], ad[r][1]) : r));
  if (o.e) for (const id in o.e) L.push(typeof esyaAd === 'function' ? esyaAd(id) + (o.e[id] > 1 ? ' ×' + o.e[id] : '') : id);
  return L.join(' · ');
}
function kkMiniOdulVer(o, neden) {
  if (o.g) { S.g = (S.g || 0) + o.g; S.st.g = (S.st.g || 0) + o.g; }
  if (o.mc && typeof mcVer === 'function') mcVer(o.mc, neden, true);
  if (o.kt && typeof kitapVer === 'function') kitapVer(o.kt, neden, true);
  if (o.rel) S.rel = (S.rel || 0) + o.rel;
  if (o.r) for (const r in o.r) S[r] = (S[r] || 0) + o.r[r];
  if (o.e && typeof cantaEkle === 'function') for (const id in o.e) cantaEkle(id, o.e[id], neden);
}
// kart kurucu: yer bulunana kadar dener, karta tıklama dinleyicisi bağlar
function kkKartKur(id, bul, yerles, tik, ciz, deneme) {
  const yer = bul(); if (!yer) { if ((deneme || 0) < 30) setTimeout(function () { kkKartKur(id, bul, yerles, tik, ciz, (deneme || 0) + 1); }, 500); return; }
  if ($(id)) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = id; yerles(yer, a);
  a.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation(); tik(b, e); });
  ciz(true);
}
function kkKartYaz(id, html, zorla) {
  const el = $(id); if (!el) return false;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return false;
  if (el._h !== html) { el._h = html; el.innerHTML = html; }
  return true;
}
// loncadaki kendi satırına alan yaz (guilds/{kod}.uyeler.{uid}.<alan>) ve lonca belgesini oku
async function kkLoncaYaz(ek) {
  if (!kAyar.lonca || typeof bulut !== 'function') return false;
  try { const h = await bulut(); if (!h) return false; await h.db.collection('guilds').doc(kAyar.lonca).set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), ek) } }, { merge: true }); return true; } catch (e) { return false; }
}
/* 17.352: üye satırı en çok 20 alan taşır (Firestore kuralı). Lonca araştırmasına bağış, bayrak, takviye, kule, unvan ve lonca savaşını
   aynı satırda kullanan üye sınırı aşınca bütün lonca yazmaları (sohbet, kervan, canavar) reddediliyordu. Süresi geçmiş alanlar silinir. */
function kkLoncaEskiAlan(r) {
  const k = typeof etkHafta === 'function' ? etkHafta() : 0, now = Date.now(), L = [];
  ['tkv', 'kul', 'lsv', 'unv', 'byr', 'ral', 'lck'].forEach(function (a) {
    if (!(a in r)) return; const v = r[a];
    if (v == null || (a === 'tkv' && !(v.son > now)) || (a === 'byr' && !(v > now)) || ((a === 'kul' || a === 'lsv' || a === 'unv') && v.k !== k) || (a === 'ral' && !Object.keys(v).length)) L.push(a);
    else if (a === 'lck' && v !== k) L.push('lck', 'lcd');
  });
  return L;
}
async function kkLoncaSupur(ref, uid, r) {
  if (!r || Object.keys(r).length < 16) return; const L = kkLoncaEskiAlan(r); if (!L.length) return;
  const o = {}; L.forEach(function (a) { o['uyeler.' + uid + '.' + a] = firebase.firestore.FieldValue.delete(); });
  try { await ref.update(o); } catch (e) { }
}
async function kkLoncaOku() {
  if (!kAyar.lonca || typeof bulut !== 'function') return null;
  try { const h = await bulut(); if (!h) return null; const s = await h.db.collection('guilds').doc(kAyar.lonca).get(); if (!s.exists) return null; return { uid: h.uid, ad: h.ad, g: s.data() || {} }; } catch (e) { return null; }
}
// kalıcı çarpan kancası: f(k) çarpanı kkBuf'a eklenir (üretim, guc, loot, insa, aras, egit ...)
function kkBufSar(ad, f) {
  const o = window.kkBuf; if (typeof o !== 'function' || o['_' + ad]) return;
  const w = function (k) { let x = 1; try { x = f(k) || 1; } catch (e) { } return o.apply(this, arguments) * x; };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p];
  w['_' + ad] = 1; window.kkBuf = w;
}
