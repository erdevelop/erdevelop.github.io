/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca toplu saldırısı (ralli, 17.150)
   Lonca bölümünde "Toplu saldırı" kartı. Bir üye tek başına alamayacağı güçlü bir hedefe 10 / 20 / 30 dakikalık toplanma açar;
   loncadaki öteki oyuncular süre bitmeden asker katar. Süre dolunca orduların hepsi birlikte savaşır.
   · Hedefler: Haydut kalesi, Kara kale, Ejder yuvası. Düşman gücü, başlatanın tüm ordusunun ×1,2 / ×2 / ×3,5 katı.
   · Asker gönderen evden çıkar; savaştan dönen askerler sonuçla eve gelir. Düşenlerin en az %60'ı yaralı olarak revire gider.
   · Zaferde ganimet havuzu (başlatanın 30 dakikalık üretimi × hedef çarpanı, + altın, kalıntı, taç) katılan gerçek oyunculara
     paylaşılır: %25'i eşit, %75'i gönderilen askerin gücüne göre. Herkesin payı ve kayıpları posta ile gelir (miktarlar yazar).
   · Lonca yoldaşları (loncabot.js, yalnız bu cihazda): başlatanın yoldaşları toplanma süresinde askerlerinin bir kısmıyla katılır;
     ganimetten pay almazlar. Loncası olmayan oyuncu da yoldaşlarıyla toplu saldırı açabilir (yalnız yerel).
   · Firestore: yeni koleksiyon ya da kural yok. Her oyuncu yalnız kendi üye satırına yazar: guilds/{kod}.uyeler.{uid}.ral =
     { [kimlik]: kayıt } (son 3 gün). Kayıt, hedefin tanımını (düşman, havuz, bitiş) da taşır; böylece savaşı her katılımcı
     kendi cihazında aynı girdilerle hesaplar ve aynı sonucu bulur (savaş motoru rastlantısızdır, oyuncunun çarpanları kayıtta).
     Oyunu kapalı olan üye, açtığında sonucunu hesaplar, askerini ve payını alır.
   Durum: S.rl = { b: { kimlik: yerel kayıt }, g: { d: gün, n: bugün açılan } }.
   Yalnızca tanımlar; rlInit icerikInit içinden çağrılır. */

const RL_HEDEF = [
  { k: 'hay', i: '🏴', tr: 'Haydut kalesi', en: 'Bandit fort', kat: 1.2, gan: 1, rel: 0, cr: 0 },
  { k: 'kara', i: '🏰', tr: 'Kara kale', en: 'Black keep', kat: 2, gan: 2.2, rel: 1, cr: 0 },
  { k: 'ejd', i: '🐉', tr: 'Ejder yuvası', en: 'Dragon lair', kat: 3.5, gan: 4, rel: 2, cr: 1 }
];
const RL_DK = [10, 20, 30], RL_GUN = 3, RL_EN = 5, RL_PAYLAS = 20000, RL_SAKLA = 3 * 864e5, RL_BOT = .35, RL_YARALI = .6, RL_ESIT = .25;
const RL_OKU = 30000, RL_OKU_UZAK = 120000;
let _rlL = { t: 0, by: {}, hata: 0 }, _rlMesgul = false, _rlSec = { hd: 'hay', dk: 20 };

function rl() {
  if (!S.rl || typeof S.rl !== 'object') S.rl = {};
  if (!S.rl.b || typeof S.rl.b !== 'object') S.rl.b = {};
  const d = new Date().toDateString(); if (!S.rl.g || S.rl.g.d !== d) S.rl.g = { d: d, n: 0 };
  return S.rl;
}
function rlHedef(k) { return RL_HEDEF.find(function (h) { return h.k === k; }) || RL_HEDEF[0]; }
function rlHedefAd(k) { const h = rlHedef(k); return h.i + ' ' + kkL(h.tr, h.en); }
function rlBirlik() { return Object.keys(AT).filter(function (k) { return HP[k] > 0 && U[k]; }); }
function rlAcik() { try { return !!(kAyar.lonca || (typeof lbAcik === 'function' && lbAcik())); } catch (e) { return false; } }
function rlYuv(x) { return Math.round(x * 1000) / 1000; }
// oyuncunun birlik çarpanları (savaş motoru ve kkOyuncuGuc ile aynı): vuruş m, can hm
function rlCarpan() {
  const m = {}, hm = {}; let ma = 1, ha = 1;
  try { const cm = kkSavasCm(); ma = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; ha = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; } catch (e) { }
  rlBirlik().forEach(function (k) { let w = 1, d = 1; try { w = tW(k) * (k === 'cat' ? 1.5 : 1); d = tA(k); } catch (e) { } m[k] = rlYuv(ma * w); hm[k] = rlYuv(ha * d); });
  return { m: m, hm: hm };
}
function rlGuc(A, m, hm) { let a = 0, h = 0; for (const k in A) { const n = +A[k] || 0; if (n > 0 && AT[k]) { a += n * AT[k] * ((m && m[k]) || 1); h += n * HP[k] * ((hm && hm[k]) || 1); } } return Math.sqrt(a * h); }
function rlEv() { const A = {}; rlBirlik().forEach(function (k) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; }); return A; }
function rlOlcekle(A, hedef, m, hm) { const g = rlGuc(A, m, hm), o = {}; if (!(g > 0)) return o; const f = hedef / g; for (const k in A) { const n = Math.max(1, Math.round(A[k] * f)); o[k] = n; } return o; }
// toplu saldırıdaki (sonucu gelmemiş) askerlerim
function rlYolda(k) { let n = 0; const R = rl().b; for (const id in R) { const r = R[id]; if (!r.ok && r.A) n += r.A[k] || 0; } return n; }
function rlYoldaTop() { let n = 0; rlBirlik().forEach(function (k) { n += rlYolda(k); }); return n; }
function rlBenim(id) { const r = rl().b[id]; return r || null; }
function rlAktifBaslattigim() { const R = rl().b; for (const id in R) if (R[id].bas === 1 && !R[id].ok) return R[id]; return null; }

/* ---------- savaş (rastlantısız, her cihazda aynı) ---------- */
function rlSavas(A, ma, ha, B) {
  A = Object.assign({}, A); B = Object.assign({}, B);
  const tt = function (X) { let t = 0; for (const k in X) t += X[k]; return t; };
  const cap = { A0: Object.assign({}, A), B0: Object.assign({}, B), sn: [], mxs: [] }, mx = {};
  const vur = function (at, df, cik, p) {
    let wt = 0; for (const d in df) wt += df[d]; if (wt <= 0) wt = 1;
    for (const a in at) for (const d in df) { const x = at[a] * AT[a] * (p === 'A:' ? (ma[a] || 1) : 1) * (df[d] / wt) * mul(a, d); cik[d] = (cik[d] || 0) + x; mx[p + a + '>' + d] = (mx[p + a + '>' + d] || 0) + x; }
  };
  for (let r = 0; r < 60 && tt(A) >= .5 && tt(B) >= .5; r++) {
    const dA = {}, dB = {}; vur(A, B, dB, 'A:'); vur(B, A, dA, 'B:');
    for (const k in dA) A[k] = Math.max(0, A[k] - dA[k] / (HP[k] * (ha[k] || 1)));
    for (const k in dB) B[k] = Math.max(0, B[k] - dB[k] / HP[k]);
    cap.sn.push([Object.assign({}, A), Object.assign({}, B)]); cap.mxs.push(Object.assign({}, mx));
  }
  cap.A1 = A; cap.B1 = B; cap.mx = mx;
  return cap;
}
// katılımcılar (gerçek + yoldaş) → birleşik ordu, birlik başına ağırlıklı çarpan, sonuç
function rlCoz(def, parts) {
  // her cihazda aynı sıra (toplama sırası kayan noktayı etkiler): katılma zamanı, sonra asker sayısı
  const ps = parts.slice().sort(function (a, b) { return ((a.j || 0) - (b.j || 0)) || (kkTot(a.A) - kkTot(b.A)); });
  const A = {}, sm = {}, sh = {}, ekle = function (X, m, hm) { for (const k in X) { const n = +X[k] || 0; if (!(n > 0) || !AT[k]) continue; A[k] = (A[k] || 0) + n; sm[k] = (sm[k] || 0) + n * ((m && m[k]) || 1); sh[k] = (sh[k] || 0) + n * ((hm && hm[k]) || 1); } };
  ps.forEach(function (p) { ekle(p.A, p.m, p.hm); (p.y || []).forEach(function (y) { if (y.t <= def.t1) ekle(y.A, p.m, p.hm); }); });
  const ma = {}, ha = {}; for (const k in A) { ma[k] = sm[k] / A[k]; ha[k] = sh[k] / A[k]; }
  const cap = rlSavas(A, ma, ha, def.E), win = kkTot(cap.B1) < .5 && kkTot(cap.A1) >= .5;
  const kal = {}; for (const k in A) kal[k] = A[k] > 0 ? Math.round(Math.max(0, Math.min(1, cap.A1[k] / A[k])) * 1e6) / 1e6 : 0;
  const guc = ps.map(function (p) { return Math.round(rlGuc(p.A, p.m, p.hm) * 1000) / 1000; }), gt = guc.reduce(function (a, b) { return a + b; }, 0) || 1;
  const pay = {}; ps.forEach(function (p, i) { pay[p.u] = RL_ESIT / ps.length + (1 - RL_ESIT) * guc[i] / gt; });
  let yol = 0; ps.forEach(function (p) { yol += (p.y || []).filter(function (y) { return y.t <= def.t1; }).length; });
  return { cap: cap, win: win, kal: kal, pay: pay, n: ps.length, yol: yol, top: Math.round(kkTot(A)) };
}

/* ---------- kayıtlar ---------- */
function rlKimlik() { return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
function rlTanim(r) { return { hd: r.hd, t0: r.t0, t1: r.t1, E: r.E, pool: r.pool, bas: String(r.basAd || 'Lord').slice(0, 24) }; }
function rlBulutKayit(r) { const o = Object.assign(rlTanim(r), { A: r.A, m: r.m, hm: r.hm, j: r.j }); if (r.bas === 1) { o.b = 1; o.y = r.y || []; } return o; }
function rlHavuz(h) {
  const p = prod(S.lv), s = 1800 * h.gan;
  return { w: Math.round(p.w * s), s: Math.round(p.s * s), f: Math.round(p.f * s), i: Math.round(p.i * s), g: kkOdul('g', 500, 60 * h.gan) /* 17.340: sabit altın */, rel: h.rel, cr: h.cr };
}
function rlDusman(h) {
  const P = Math.max(60, typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : 0), base = enemy(Math.max(1, S.wave || 1)), B = {};
  rlBirlik().forEach(function (k) { if (base[k] > 0) B[k] = base[k]; });
  if (!kkTot(B)) B.inf = 10;
  return rlOlcekle(B, P * h.kat, null, null);
}
function rlYoldaslar(t0, t1, A, c) {
  if (typeof lbUyeler !== 'function' || typeof lbAcik !== 'function' || !lbAcik()) return [];
  let taban = Object.keys(A).length ? A : rlEv(); if (!kkTot(taban)) taban = { inf: 1, spear: 1, arch: 1, cav: 1 };
  return lbUyeler().map(function (u, i) {
    const t = Math.round(t0 + (t1 - t0) * (.1 + .65 * ((i * 37 + (t0 % 97)) % 100) / 100));
    return { ad: String(u.ad), arma: String(u.arma), t: t, A: rlOlcekle(taban, Math.max(5, u.guc * RL_BOT), c.m, c.hm) };
  }).filter(function (y) { return kkTot(y.A) > 0; });
}
function rlGonder(oran) { const ev = rlEv(), A = {}; for (const k in ev) { const n = Math.floor(ev[k] * oran); if (n > 0) A[k] = n; } return A; }
function rlCikar(A) { for (const k in A) S.ar[k] = Math.max(0, (S.ar[k] || 0) - A[k]); }

function rlBaslat(oran) {
  if (!rlAcik()) return toast(kkL('Toplu saldırı için bir loncaya katıl ya da Ana binayı Sv 3 yap', 'Join a guild or reach Town hall Lv 3 to start a rally'));
  const R = rl(); if (rlAktifBaslattigim()) return toast(kkL('Açtığın toplu saldırı henüz bitmedi', 'Your rally is still running'));
  if (R.g.n >= RL_GUN) return toast(kkL('Bugün ' + RL_GUN + ' toplu saldırı açtın; yarın yine', 'You opened ' + RL_GUN + ' rallies today; more tomorrow'));
  const A = rlGonder(oran); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(RL_EN)) return;
  const h = rlHedef(_rlSec.hd), dk = RL_DK.indexOf(_rlSec.dk) >= 0 ? _rlSec.dk : 20, t0 = Date.now(), t1 = t0 + dk * 60000, c = rlCarpan();
  const r = { id: rlKimlik(), hd: h.k, t0: t0, t1: t1, E: rlDusman(h), pool: rlHavuz(h), basAd: benimAd(''), bas: 1, A: A, m: c.m, hm: c.hm, j: t0, ok: 0 };
  r.y = rlYoldaslar(t0, t1, A, c);
  rlCikar(A); R.b[r.id] = r; R.g.n++; R.yz = 1;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  toast('⚔️ ' + kkL('Toplu saldırı açıldı: ' + kkL(h.tr, h.en) + ' · ' + dk + ' dk', 'Rally opened: ' + kkL(h.tr, h.en) + ' · ' + dk + ' min'));
  try { if (typeof lbMesaj === 'function' && r.y.length) lbMesaj(0, '⚔️ Toplu saldırına katılacağız!', '⚔️ We will join your rally!'); } catch (e) { }
  save(); try { render(); } catch (e) { } rlCiz(true); rlYaz();
}
function rlKatil(id, oran) {
  const R = rl(); if (R.b[id]) return toast(kkL('Bu toplu saldırıya zaten katıldın', 'You already joined this rally'));
  const L = _rlL.by[id]; if (!L || !L.def) return;
  if (Date.now() > L.def.t1 - 5000) return toast(kkL('Toplanma süresi doldu', 'The gathering time is over'));
  const A = rlGonder(oran); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  const c = rlCarpan(), d = L.def;
  R.b[id] = { id: id, hd: d.hd, t0: d.t0, t1: d.t1, E: d.E, pool: d.pool, basAd: d.bas, bas: 0, A: A, m: c.m, hm: c.hm, j: Date.now(), ok: 0 };
  rlCikar(A); R.yz = 1;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  toast('⚔️ ' + kkL(fmt(kkTot(A)) + ' asker toplu saldırıya katıldı', fmt(kkTot(A)) + ' soldiers joined the rally'));
  save(); try { render(); } catch (e) { } rlCiz(true); rlYaz();
}

/* ---------- bulut ---------- */
async function rlYaz() {
  const R = rl(); if (!R.yz || !kAyar.lonca || typeof bulut !== 'function') return;
  try {
    const h = await bulut(); if (!h || !kAyar.lonca) return;
    const now = Date.now(), O = {};
    for (const id in R.b) { const r = R.b[id]; if (now - r.t1 < RL_SAKLA) O[id] = rlBulutKayit(r); }
    const ref = h.db.collection('guilds').doc(kAyar.lonca);
    try { await ref.update({ ['uyeler.' + h.uid + '.ral']: O }); }
    catch (e) { await ref.set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { ral: O }) } }, { merge: true }); }
    R.yz = 0; save(); rlOku(true);
  } catch (e) { R.yzH = Date.now(); }
}
// lonca belgesindeki tüm satırlardan toplu saldırıları topla: kimlik → { def, parts }
async function rlOku(zorla) {
  if (_rlMesgul || !kAyar.lonca || typeof bulut !== 'function') return false;
  const now = Date.now(); if (!zorla && now - _rlL.t < RL_OKU) return true;
  _rlMesgul = true;
  try {
    const h = await bulut(); if (!h || !kAyar.lonca) return false;
    const snap = await h.db.collection('guilds').doc(kAyar.lonca).get(); if (!snap.exists) return false;
    const uy = (snap.data() || {}).uyeler || {}, by = {};
    Object.keys(uy).forEach(function (uid) {
      const row = uy[uid] || {}, ral = row.ral || {};
      for (const id in ral) {
        const e = ral[id]; if (!e || !e.E || !(e.t1 > 0)) continue;
        if (now - e.t1 > RL_SAKLA) continue;
        const L = by[id] || (by[id] = { def: null, parts: [] });
        if (!L.def || e.b === 1) L.def = { hd: e.hd, t0: e.t0, t1: e.t1, E: e.E, pool: e.pool, bas: e.bas };
        if (e.j <= e.t1 && e.A) L.parts.push({ u: uid === h.uid ? 'ben' : uid, ad: uid === h.uid ? benimAd(h.ad) : String(row.ad || 'Lord').slice(0, 24), A: e.A, m: e.m, hm: e.hm, j: e.j, y: e.b === 1 ? (e.y || []) : [], b: e.b === 1 ? 1 : 0 });
      }
    });
    _rlL = { t: now, by: by, hata: 0, uid: h.uid };
    return true;
  } catch (e) { _rlL.hata = 1; _rlL.t = now; return false; }
  finally { _rlMesgul = false; try { rlCiz(false); } catch (e) { } }
}
function rlBenParca(r) { return { u: 'ben', ad: benimAd(''), A: r.A, m: r.m, hm: r.hm, j: r.j, y: r.bas === 1 ? (r.y || []) : [], b: r.bas === 1 ? 1 : 0 }; }
// bir toplu saldırının bilinen katılımcıları (bulut + bu cihazdaki kendi kaydım)
function rlParcalar(id) {
  const L = _rlL.by[id], r = rl().b[id], out = [];
  if (L) L.parts.forEach(function (p) { if (p.u !== 'ben') out.push(p); });
  if (r) out.push(rlBenParca(r)); else if (L) { const b = L.parts.find(function (p) { return p.u === 'ben'; }); if (b) out.push(b); }
  return out;
}

/* ---------- sonuç ---------- */
let _rlCozMesgul = false;
async function rlSonuclar() {
  if (_rlCozMesgul) return;
  const R = rl(), now = Date.now(); let bek = [];
  for (const id in R.b) { const r = R.b[id]; if (!r.ok && now >= r.t1 + (kAyar.lonca ? RL_PAYLAS : 0)) bek.push(r); }
  if (!bek.length) return;
  _rlCozMesgul = true;
  let ok = true;
  try { if (kAyar.lonca) { if (R.yz) await rlYaz(); ok = await rlOku(true); } } finally { _rlCozMesgul = false; }
  bek.forEach(function (r) {
    if (r.ok) return;
    // bulut okunamadıysa 6 saat bekle; sonra bu cihazdaki bilgiyle çöz (asker sonsuza dek yolda kalmasın)
    if (kAyar.lonca && !ok && Date.now() - r.t1 < 6 * 3600e3) return;
    try { rlUygula(r); } catch (e) { console.error('ralli', e); r.ok = 1; for (const k in r.A) S.ar[k] = (S.ar[k] || 0) + r.A[k]; }
  });
  save(); try { render(); } catch (e) { } rlCiz(true);
}
function rlUygula(r) {
  const def = { hd: r.hd, t0: r.t0, t1: r.t1, E: r.E, pool: r.pool, bas: r.basAd };
  const parts = rlParcalar(r.id), s = rlCoz(def, parts), h = rlHedef(r.hd), ad = kkL('Toplu saldırı: ', 'Rally: ') + kkL(h.tr, h.en);
  const r0 = typeof kkRap0 === 'function' ? kkRap0() : null, wf = Math.max(RL_YARALI, typeof woundFrac === 'function' ? woundFrac() : 0);
  let don = 0, yar = 0, ol = 0, gon = 0;
  for (const k in r.A) {
    const n = r.A[k] || 0, m = Math.min(n, Math.round(n * (s.kal[k] || 0))), ls = n - m, wd = revirAl(k, Math.floor(ls * wf));
    gon += n; don += m; yar += wd; ol += ls - wd;
    S.ar[k] = (S.ar[k] || 0) + m;
    if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; }
  }
  S.st.dead = (S.st.dead || 0) + ol; S.val = (S.val || 0) + ol;
  const pay = s.pay.ben || 0, od = {};
  if (s.win) {
    const P = r.pool || {};
    ['w', 's', 'f', 'i', 'g'].forEach(function (k) { const v = Math.round((P[k] || 0) * pay); if (v > 0) od[k] = v; });
    if (P.rel) od.rel = P.rel; if (P.cr) od.cr = P.cr;
    S.st.rlw = (S.st.rlw || 0) + 1;
    try { if (typeof lhEkle === 'function') lhEkle(3); } catch (e) { }
  }
  S.st.rl = (S.st.rl || 0) + 1;
  S.st.kill = (S.st.kill || 0) + Math.round(Math.max(0, kkTot(r.E) - kkTot(s.cap.B1)) * pay);
  r.ok = 1; r.son = { win: s.win ? 1 : 0, n: s.n, yol: s.yol, top: s.top, gon: gon, don: don, yar: yar, ol: ol, pay: Math.round(pay * 100), od: od };
  let rid = null;
  try { kkSavasBitti(null, s.cap, ad, { r0: r0, yer: 'ralli', xy: r.hd === 'sry' ? [WC, WC] : null }); const rp = (S.raporlar || [])[0]; if (rp && rp.yer === 'ralli') rid = rp.id; } catch (e) { console.error('ralli rapor', e); }
  const kim = kkL(s.n + ' lord' + (s.yol ? ' ve ' + s.yol + ' yoldaş' : ''), s.n + ' lord' + (s.n > 1 ? 's' : '') + (s.yol ? ' and ' + s.yol + ' companion' + (s.yol > 1 ? 's' : '') : ''));
  const kay = kkL('Senin ' + fmt(gon) + ' askerinden ' + fmt(don) + ' döndü, ' + fmt(yar) + ' yaralı revirde, ' + fmt(ol) + ' öldü.', 'Of your ' + fmt(gon) + ' soldiers ' + fmt(don) + ' came back, ' + fmt(yar) + ' wounded in the infirmary, ' + fmt(ol) + ' died.');
  const odm = s.win && typeof postaOdMetin === 'function' ? postaOdMetin({ od: od }) : '';
  const ozet = (s.win ? kkL('Zafer! ', 'Victory! ') : kkL('Yenilgi. ', 'Defeat. ')) + kkL(kim + ', toplam ' + fmt(s.top) + ' asker saldırdı. ', kim + ', ' + fmt(s.top) + ' soldiers in total attacked. ') + kay + (s.win ? kkL(' Ganimet payın (%' + r.son.pay + '): ' + odm + '.', ' Your loot share (' + r.son.pay + '%): ' + odm + '.') : '');
  const ek = { ik: s.win ? '🏆' : '💀' }; if (s.win && Object.keys(od).length) ek.od = od; if (rid) ek.rid = rid;
  try { postaEkle('savas', (s.win ? '🏆 ' : '💀 ') + ad, ozet, ek); } catch (e) { }
  try { toast((s.win ? '🏆 ' : '💀 ') + ad + ' · ' + (s.win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat'))); } catch (e) { }
}

/* ---------- görünüm ---------- */
function rlListe() {
  // gösterilecek toplu saldırılar: buluttakiler + bu cihazdaki sonuçlanmamış kayıtlarım
  const now = Date.now(), R = rl().b, ids = {}, out = [];
  for (const id in _rlL.by) { const d = _rlL.by[id].def; if (d && (now < d.t1 || (R[id] && !R[id].ok))) ids[id] = 1; }
  for (const id in R) if (!R[id].ok) ids[id] = 1;
  for (const id in ids) {
    const r = R[id], L = _rlL.by[id], def = r ? { hd: r.hd, t0: r.t0, t1: r.t1, E: r.E, pool: r.pool, bas: r.basAd } : L.def;
    out.push({ id: id, def: def, parts: rlParcalar(id), ben: r || null });
  }
  out.sort(function (a, b) { return a.def.t1 - b.def.t1; });
  return out;
}
function rlKartHtml(x) {
  const now = Date.now(), d = x.def, h = rlHedef(d.hd), kal = d.t1 - now, eg = rlGuc(d.E, null, null);
  let bizG = 0; const ad = [];
  x.parts.forEach(function (p) {
    bizG += rlGuc(p.A, p.m, p.hm);
    ad.push('<span' + (p.u === 'ben' ? ' class="ben"' : '') + '>' + kkEsc(p.ad) + ' <b>' + fmt(kkTot(p.A)) + '</b></span>');
    (p.y || []).forEach(function (y) { if (y.t <= now) { bizG += rlGuc(y.A, p.m, p.hm); ad.push('<span>' + kkEsc(y.arma + ' ' + y.ad) + ' <b>' + fmt(kkTot(y.A)) + '</b></span>'); } });
  });
  const o = eg > 0 ? bizG / eg : 0, ren = o >= 1.25 ? '#3d8b3d' : o >= .9 ? '#c08a1e' : '#a8432f';
  const ttm = o >= 1.25 ? kkL('güçlüyüz', 'we are stronger') : o >= .9 ? kkL('denk', 'even') : kkL('zayıfız, asker gerek', 'too weak, need more troops');
  let s = '<div class="rlk"><div class="foot" style="align-items:center"><b>' + rlHedefAd(d.hd) + '</b><small style="color:var(--mute)">' + (kal > 0 ? '⏳ ' + rlSayac(kal) : kkL('⚔️ savaşıyor…', '⚔️ fighting…')) + '</small></div>';
  s += '<small style="color:var(--mute)">' + kkL('Açan: ', 'Opened by: ') + kkEsc(d.bas || 'Lord') + ' · ' + kkL('düşman ', 'enemy ') + fmt(kkTot(d.E)) + kkL(' asker', ' soldiers') + '</small>';
  s += '<div class="rlbar"><i style="width:' + Math.min(100, o / 1.5 * 100).toFixed(1) + '%;background:' + ren + '"></i><b style="left:' + (100 / 1.5).toFixed(1) + '%"></b></div>';
  s += '<small>' + kkL('Güç ', 'Power ') + fmt(Math.round(bizG)) + ' / ' + fmt(Math.round(eg)) + ' · <span style="color:' + ren + '">' + ttm + '</span></small>';
  if (ad.length) s += '<div class="lhuy">' + ad.join('') + '</div>';
  if (x.ben) s += '<small style="color:var(--mute)">' + kkL('Senin askerin: ', 'Your soldiers: ') + fmt(kkTot(x.ben.A)) + (kal <= 0 ? kkL(' · sonuç birazdan posta ile gelir', ' · the result arrives by mail shortly') : '') + '</small>';
  else if (kal > 5000) { const ev = kkTot(rlEv()); s += '<div class="foot" style="gap:6px;justify-content:flex-end"><button class="sm g" data-rlk="' + x.id + '|0.5"' + (ev < 1 ? ' disabled' : '') + '>' + kkL('Yarısıyla katıl', 'Join with half') + '</button><button class="sm" data-rlk="' + x.id + '|1"' + (ev < 1 ? ' disabled' : '') + '>⚔️ ' + kkL('Tüm orduyla', 'Full army') + '</button></div>'; }
  return s + '</div>';
}
function rlSayac(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
function rlHtml() {
  let s = '<div class="top"><h3>' + kartIk('ralli', '⚔️') + ' ' + kkL('Toplu saldırı', 'Rally') + '</h3>' + (kAyar.lonca ? '<button class="mini" data-rlr="1" aria-label="' + kkL('Yenile', 'Refresh') + '">↻</button>' : '') + '</div>';
  if (!rlAcik()) return s + '<p class="eff" style="margin:0">' + kkL('Tek başına alamayacağın güçlü hedeflere loncanla birlikte saldır: biri toplanma açar, ötekiler süre bitmeden asker katar. Bir loncaya katılınca ya da Ana bina Sv 3 olunca açılır.', 'Attack strong targets together with your guild: one member opens a rally, others add troops before it starts. Unlocks when you join a guild or reach Town hall Lv 3.') + '</p>';
  const L = rlListe(), R = rl();
  s += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Biri toplanma açar, loncadaki herkes süre bitmeden asker katar; süre dolunca ordular birlikte savaşır. Ganimetin %25’i katılanlara eşit, %75’i gönderilen güce göre paylaşılır; kayıplar ve payın posta ile gelir.', 'One member opens a rally and everyone in the guild adds troops before the timer ends; then the armies fight together. 25% of the loot is shared equally and 75% by the power each sent; losses and your share arrive by mail.') + (kAyar.lonca ? '' : kkL(' Loncan yok: yalnız lonca yoldaşların katılır.', ' No guild: only your guild companions join.')) + (_rlL.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small></p>';
  if (L.length) s += L.map(rlKartHtml).join('');
  if (!rlAktifBaslattigim()) {
    const kal = Math.max(0, RL_GUN - R.g.n), P = Math.max(60, typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : 0), ev = kkTot(rlEv());
    s += '<p class="eff" style="margin:8px 0 4px"><b>' + kkL('Yeni toplu saldırı aç', 'Open a new rally') + '</b> <small style="color:var(--mute)">· ' + kkL('bugün ' + kal + '/' + RL_GUN + ' · ⚡ ' + RL_EN + ' enerji', kal + '/' + RL_GUN + ' today · ⚡ ' + RL_EN + ' energy') + '</small></p>';
    s += '<div class="rlsec">' + RL_HEDEF.map(function (h) { return '<button class="sm' + (_rlSec.hd === h.k ? '' : ' g') + '" data-rlh="' + h.k + '">' + h.i + ' ' + kkL(h.tr, h.en) + '<small>' + kkL('güç ', 'power ') + fmt(Math.round(P * h.kat)) + '</small></button>'; }).join('') + '</div>';
    s += '<div class="rlsec">' + RL_DK.map(function (d) { return '<button class="sm' + (_rlSec.dk === d ? '' : ' g') + '" data-rld="' + d + '">⏳ ' + d + kkL(' dk', ' min') + '</button>'; }).join('') + '</div>';
    try { const h = rlHedef(_rlSec.hd), od = rlHavuz(h); s += '<small style="color:var(--mute)">' + kkL('Zaferde ganimet havuzu: ', 'Loot pool on victory: ') + (typeof postaOdMetin === 'function' ? postaOdMetin({ od: od }) : '') + '</small>'; } catch (e) { }
    const dis = kal < 1 || ev < 1;
    s += '<div class="foot" style="gap:6px;justify-content:flex-end;margin-top:6px"><button class="sm g" data-rlb="0.5"' + (dis ? ' disabled' : '') + '>' + kkL('Yarısıyla aç', 'Open with half') + '</button><button class="sm" data-rlb="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Tüm orduyla aç', 'Open with full army') + '</button></div>';
  }
  const son = Object.keys(R.b).map(function (id) { return R.b[id]; }).filter(function (r) { return r.ok && r.son; }).sort(function (a, b) { return b.t1 - a.t1; }).slice(0, 3);
  if (son.length) s += '<p class="eff" style="margin:8px 0 2px"><small><b>' + kkL('Son toplu saldırılar', 'Recent rallies') + '</b></small></p>' + son.map(function (r) { const o = r.son; return '<div class="etkod' + (o.win ? ' al' : '') + '"><span>' + (o.win ? '🏆 ' : '💀 ') + rlHedefAd(r.hd) + ' · ' + o.n + kkL(' lord', o.n > 1 ? ' lords' : ' lord') + (o.yol ? ' + ' + o.yol + kkL(' yoldaş', o.yol > 1 ? ' companions' : ' companion') : '') + ' · ' + kkL('kayıp ', 'lost ') + fmt(o.yar + o.ol) + (o.win ? kkL(' · pay %' + o.pay, ' · share ' + o.pay + '%') : '') + '</span></div>'; }).join('');
  return s;
}
function rlCiz(zorla) {
  const el = $('rlv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = rlHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function rlKur(deneme) {
  const yer = $('lcv') || $('lhv') || $('loncav'); if (!yer) { if ((deneme || 0) < 30) setTimeout(function () { rlKur((deneme || 0) + 1); }, 500); return; }
  if ($('rlv')) return;
  if (yer.id === 'loncav' && (deneme || 0) < 10) { setTimeout(function () { rlKur((deneme || 0) + 1); }, 500); return; } // canavar kartı gelsin
  const a = document.createElement('article'); a.className = 'card'; a.id = 'rlv';
  if (yer.id === 'loncav') yer.before(a); else yer.after(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.rlh) { _rlSec.hd = b.dataset.rlh; rlCiz(true); }
    else if (b.dataset.rld) { _rlSec.dk = +b.dataset.rld; rlCiz(true); }
    else if (b.dataset.rlb) rlBaslat(+b.dataset.rlb);
    else if (b.dataset.rlk) { const p = b.dataset.rlk.split('|'); rlKatil(p[0], +p[1]); }
    else if (b.dataset.rlr) rlOku(true);
  });
  rlCiz(true);
}
function rlSarKademe() {
  if (typeof kdmSahip !== 'function' || kdmSahip._rl) return;
  const o = kdmSahip; kdmSahip = function (k) { return o(k) + rlYolda(k); }; kdmSahip._rl = 1;
}
function rlInit() {
  const st = document.createElement('style');
  st.textContent = '#rlv .rlk{border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0}#rlv .rlbar{position:relative;height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:6px 0 2px}#rlv .rlbar i{position:absolute;left:0;top:0;bottom:0;transition:width .6s}#rlv .rlbar b{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.7)}#rlv .rlsec{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#rlv .rlsec button{display:flex;flex-direction:column;align-items:center;line-height:1.2}#rlv .rlsec small{font-size:.72em;opacity:.8}';
  document.head.appendChild(st);
  rlSarKademe();
  // eski kayıtları temizle
  try { const R = rl(), now = Date.now(); for (const id in R.b) if (R.b[id].ok && now - R.b[id].t1 > RL_SAKLA) delete R.b[id]; } catch (e) { }
  setTimeout(function () { rlKur(0); }, 400);
  setTimeout(function () { try { rlOku(true).then(rlSonuclar); } catch (e) { } }, 6000);
  setInterval(function () {
    try {
      const R = rl(), vis = !!($('rlv') && !$('rlv').closest('.pane.hide'));
      if (R.yz && (!R.yzH || Date.now() - R.yzH > 30000)) rlYaz();
      if (kAyar.lonca && Date.now() - _rlL.t > (vis ? RL_OKU : RL_OKU_UZAK)) rlOku(false);
      rlSonuclar(); rlCiz(false);
    } catch (e) { }
  }, 1000 * 5);
  setInterval(function () { try { rlCiz(false); } catch (e) { } }, 1000);
}
