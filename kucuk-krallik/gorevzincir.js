/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Görev zincirleri (Binalar sekmesi › Görevler'in altında)
   Her konu tek kart: hedefe ulaşıp ödülü alınca bir sonraki kademe açılır (Sv 10 → 20 → 30 …).
   Konular: Kahraman · Komutan kartları · Araştırma ve teçhizat · Savaş · Krallık.
   Ödül türe göre: kahraman → eğitim altını, komutan → bedava kart çekimi, araştırma → hızlandırma,
   savaş → altın kesesi + hızlandırma (+ savaş borusu), krallık → erzak sandığı + altın kesesi; her 5. kademede +1 taç.
   Durum: S.gz = { zincirId: alınan kademe sayısı }. Yalnızca tanımlar içerir; gzInit icerikInit içinden çağrılır. */

const GZ_KAT = {
  kah: { i: '🦸', ad: ['Kahraman', 'Hero'], renk: '#c98a3a' },
  kom: { i: '🎴', ad: ['Komutan', 'Commander'], renk: '#8a6ac0' },
  ars: { i: '📜', ad: ['Araştırma', 'Research'], renk: '#4f8fc0' },
  sav: { i: '⚔️', ad: ['Savaş', 'Battle'], renk: '#c0504a' },
  kra: { i: '🏰', ad: ['Krallık', 'Kingdom'], renk: '#4f9a5a' }
};
function gzKatIk(k) { const e = GZ_KAT[k].i; return k === 'kah' && typeof IK_VAR !== 'undefined' && IK_VAR['gz-kah'] && typeof ikRes === 'function' ? ikRes('gz-kah', e) : e; }
function gzKahL() { return typeof kahListe === 'function' ? kahListe() : []; }
function gzKomk() { return typeof komk === 'function' && S.komutan ? komk() : null; }
function gzKartlar() { const K = gzKomk(); return K ? Object.keys(K.k || {}).map(function (id) { return { id: id, c: K.k[id], d: (typeof KOMK !== 'undefined' ? KOMK : []).find(function (x) { return x.id === id; }) }; }) : []; }
/* bir araştırma ya da teçhizatın şu an çıkılabilecek en yüksek seviyesi (bina sınırı, kademe kilidi, etkisi dolmuş olanlar) */
function gzKeyTavan(k) {
  const lv = (S.lv && S.lv[k]) || 0;
  try { if (typeof kkDoygun === 'function' && kkDoygun(k)) return lv; } catch (e) { }
  if (typeof ARS !== 'undefined' && ARS[k] && typeof ARS_KADEME !== 'undefined') { const kd = ARS_KADEME[ARS[k][1] - 1]; if (kd && (S.lv.univ || 0) < kd.uni) return lv; }
  if (typeof TCZ !== 'undefined' && TCZ[k] && typeof TCZ_KADEME !== 'undefined') { const kd = TCZ_KADEME[TCZ[k][1] - 1]; if (kd && (S.lv[TCZ[k][0]] || 0) < kd.kisla) return lv; }
  let sn = Infinity; try { sn = kkSinir(k); } catch (e) { }
  return isFinite(sn) ? Math.max(lv, sn) : lv;
}
function gzTavanTop(keys) { let n = 0; keys.forEach(function (k) { n += gzKeyTavan(k); }); return n; }
function gzSum(keys) { let n = 0; keys.forEach(function (k) { n += (S.lv && S.lv[k]) || 0; }); return n; }
// id: [kat, hedefler, devam ('x2' ya da artış), sınır, değer(), açık(), metin(n)]
const GZ = [
  { id: 'kSv', k: 'kah', t: [10, 20, 30, 40, 50], m: 50, v: function () { return gzKahL().reduce(function (a, h) { return Math.max(a, h.sv || 1); }, 0); }, a: function () { return typeof kahAcik === 'function' && kahAcik(); }, y: function (n) { return kkL('Bir kahramanı Sv ' + n + ' yap', 'Get a hero to Lv ' + n); } },
  { id: 'kSay', k: 'kah', t: [1, 2, 3, 4, 5, 6], m: 6, gizli: 1, v: function () { return gzKahL().length; }, a: function () { return typeof kahAcik === 'function' && kahAcik(); }, y: function (n) { return kkL(n + ' kahramanın olsun', 'Have ' + n + ' heroes'); } },
  { id: 'kTop', k: 'kah', t: [20, 50, 100, 150, 200, 250, 300], m: 300, v: function () { return gzKahL().reduce(function (a, h) { return a + (h.sv || 1); }, 0); }, a: function () { return typeof kahAcik === 'function' && kahAcik() && gzKahL().length > 0; }, y: function (n) { return kkL('Kahramanlarının toplam seviyesi ' + n, 'Heroes’ total level ' + n); } },
  { id: 'cSay', k: 'kom', t: [3, 6, 10, 15, 20, 25, 30], m: function () { return typeof KOMK !== 'undefined' ? KOMK.length : 99; }, v: function () { return gzKartlar().length; }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL(n + ' farklı komutan kartı topla', 'Collect ' + n + ' different commander cards'); } },
  { id: 'cYil', k: 'kom', t: [2, 3, 4, 5], m: 5, v: function () { return gzKartlar().reduce(function (a, x) { return Math.max(a, x.c.y || 1); }, 0); }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL('Bir komutan kartını ' + n + ' yıldıza çıkar', 'Raise a commander card to ' + n + ' stars'); }, yil: 1 },
  { id: 'cY3', k: 'kom', t: [1, 3, 5, 8, 12, 16, 20], m: function () { return typeof KOMK !== 'undefined' ? KOMK.length : 99; }, v: function () { return gzKartlar().filter(function (x) { return (x.c.y || 1) >= 3; }).length; }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL(n + ' kart 3 yıldız ya da üstü', n + ' cards at 3 stars or more'); } },
  { id: 'cEfs', k: 'kom', t: [1, 2, 3, 5, 8], m: function () { return typeof KOMK !== 'undefined' ? KOMK.filter(function (x) { return x.r === 3 && !x.m; }).length : 99; }, v: function () { return gzKartlar().filter(function (x) { return x.d && x.d.r === 3; }).length; }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL(n + ' efsanevi komutan kartı edin', 'Get ' + n + ' legendary commander cards'); } },
  { id: 'cRut', k: 'kom', t: [10, 25, 50, 100, 200], d: 'x2', v: function () { const K = gzKomk(); return K && Array.isArray(K.rt) ? K.rt.reduce(function (a, b) { return a + (b || 0); }, 0) : 0; }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL(n + ' rütbe kartı topla (Er, Onbaşı…)', 'Collect ' + n + ' rank cards'); } },
  { id: 'cCek', k: 'kom', t: [10, 30, 60, 100, 200, 350, 500], d: 'x2', v: function () { const K = gzKomk(); return K ? K.n || 0 : 0; }, a: function () { return !!gzKomk(); }, y: function (n) { return kkL(n + ' kez kart çek', 'Draw cards ' + n + ' times'); } },
  { id: 'aTop', k: 'ars', t: [10, 25, 50, 80, 120, 160, 200], d: 50, dyn: 1, m: function () { return typeof ARS !== 'undefined' ? gzTavanTop(Object.keys(ARS)) : 0; }, v: function () { return typeof ARS !== 'undefined' ? gzSum(Object.keys(ARS)) : 0; }, a: function () { return (S.lv.univ || 0) > 0; }, y: function (n) { return kkL('Toplam araştırma seviyesi ' + n, 'Total research level ' + n); } },
  { id: 'aKad', k: 'ars', t: [2, 3, 4, 5], m: 5, v: function () { if (typeof ARS === 'undefined') return 0; let e = 0; for (let t = 1; t <= 5; t++) { const ks = Object.keys(ARS).filter(function (k) { return ARS[k][1] === t; }); if (ks.length && ks.every(function (k) { return (S.lv[k] || 0) > 0; })) e = t; else break; } return e; }, a: function () { return (S.lv.univ || 0) > 0; }, y: function (n) { return kkL('Araştırma Kademe ' + ['I', 'II', 'III', 'IV', 'V'][n - 1] + '’e kadar her şeyi başlat', 'Start every research up to Tier ' + ['I', 'II', 'III', 'IV', 'V'][n - 1]); } },
  { id: 'tTop', k: 'ars', t: [10, 25, 50, 80, 120, 160, 200], d: 50, dyn: 1, m: function () { return typeof TCZ !== 'undefined' ? gzTavanTop(Object.keys(TCZ)) : 0; }, v: function () { return typeof TCZ !== 'undefined' ? gzSum(Object.keys(TCZ)) : 0; }, a: function () { return (S.lv.inf || 0) > 0; }, y: function (n) { return kkL('Toplam teçhizat seviyesi ' + n, 'Total equipment level ' + n); } },
  { id: 't2', k: 'ars', t: [1, 2, 3, 4, 5], m: 5, v: function () { return typeof TCZ !== 'undefined' ? Object.keys(TCZ).filter(function (k) { return TCZ[k][1] === 2 && (S.lv[k] || 0) > 0; }).length : 0; }, a: function () { return (S.lv.inf || 0) >= 10 || (S.lv.spear || 0) >= 10 || (S.lv.arch || 0) >= 10 || (S.lv.cav || 0) >= 10 || (S.lv.cat || 0) >= 10; }, y: function (n) { return kkL(n + ' birlikte Kademe II uzmanlığı aç', 'Unlock Tier II speciality for ' + n + ' units'); } },
  { id: 't3', k: 'ars', t: [1, 2, 3, 4, 5], m: 5, v: function () { return typeof TCZ !== 'undefined' ? Object.keys(TCZ).filter(function (k) { return TCZ[k][1] === 3 && (S.lv[k] || 0) > 0; }).length : 0; }, a: function () { return (S.lv.inf || 0) >= 20 || (S.lv.spear || 0) >= 20 || (S.lv.arch || 0) >= 20 || (S.lv.cav || 0) >= 20 || (S.lv.cat || 0) >= 20; }, y: function (n) { return kkL(n + ' birlikte Kademe III seçkinleri aç', 'Unlock Tier III elites for ' + n + ' units'); } },
  { id: 'sDal', k: 'sav', t: [10, 20, 30, 40, 50], d: 10, v: function () { return Math.max(0, (S.wave || 1) - 1); }, a: function () { return true; }, y: function (n) { return kkL(n + '. dalgayı yen', 'Beat wave ' + n); } },
  { id: 'sBos', k: 'sav', t: [1, 3, 5, 10, 15, 20], d: 5, v: function () { return S.st.bs || 0; }, a: function () { return true; }, y: function (n) { return kkL(n + ' boss dalgası kes', 'Defeat ' + n + ' boss waves'); } },
  { id: 'sLor', k: 'sav', t: [1, 3, 5, 8, 12], d: 4, v: function () { return S.st.lw || 0; }, a: function () { return Array.isArray(S.lords) && S.lords.length > 0; }, y: function (n) { return kkL(n + ' lordu yen', 'Defeat ' + n + ' lords'); } },
  { id: 'sOld', k: 'sav', t: [100, 500, 1000, 2500, 5000, 10000], d: 'x2', v: function () { return S.st.kill || 0; }, a: function () { return true; }, y: function (n) { return kkL(fmt(n) + ' düşman askeri yok et', 'Defeat ' + fmt(n) + ' enemy soldiers'); } },
  { id: 'sEj', k: 'sav', t: [1, 3, 5, 10], d: 5, v: function () { return S.st.ejd || 0; }, a: function () { return (S.st.ejd || 0) > 0 || stg(S.lv) >= 4; }, y: function (n) { return kkL(n + ' ejderha yen', 'Slay ' + n + ' dragons'); } },
  { id: 'kAlt', k: 'kra', t: [10000, 50000, 100000, 250000, 500000, 1000000], d: 'x2', v: function () { return S.st.g || 0; }, a: function () { return true; }, y: function (n) { return kkL('Toplam ' + fmt(n) + ' altın kazan', 'Earn ' + fmt(n) + ' gold in total'); } },
  { id: 'kTop2', k: 'kra', t: [1, 3, 5, 8, 12, 16, 20], d: 5, m: function () { return typeof TR !== 'undefined' ? TR.length : 40; }, v: function () { return Object.keys(S.ter || {}).filter(function (k) { return S.ter[k]; }).length; }, a: function () { return true; }, y: function (n) { return kkL(n + ' toprak fethet', 'Conquer ' + n + ' lands'); } },
  { id: 'kTac', k: 'kra', t: [3, 6, 10, 15, 20, 25, 30], d: 5, v: function () { const T = S.tyo || S.ty; return T && T.a ? Object.keys(T.a).length : 0; }, a: function () { return !!(S.tyo || S.ty); }, y: function (n) { return kkL('Taç yolunda ' + n + ' ödül al', 'Claim ' + n + ' Crown road rewards'); } }
];
function gzDurum() { if (!S.gz || typeof S.gz !== 'object') S.gz = {}; return S.gz; }
function gzSinir(z) { return typeof z.m === 'function' ? z.m() : z.m; }
function gzHam(z, i) {
  if (i < 0) return 0;
  if (i < z.t.length) return z.t[i];
  if (z.d == null) return null;
  const son = z.t[z.t.length - 1], ek = i - z.t.length + 1; return z.d === 'x2' ? son * Math.pow(2, ek) : son + z.d * ek;
}
// hedef tavanı aşarsa son kademe tam tavan olur; tavana zaten varıldıysa null (şimdilik ya da tamamen bitti)
function gzHedef(z, i) {
  const n = gzHam(z, i); if (n == null) return null;
  const m = gzSinir(z); if (m == null || n <= m) return n;
  const once = Math.min(gzHam(z, i - 1) || 0, m); return once < m && m > 0 ? m : null;
}
function gzDeger(z) { try { return z.v() || 0; } catch (e) { return 0; } }
function gzAcik(z) { try { return !!z.a(); } catch (e) { return false; } }
/* ödül: [{t:'g'|'esya'|'cek'|'tac', id, n}] */
function gzOdul(z, i) {
  const o = [], t = i + 1, az = function (x) { return Math.min(5, x); };
  if (z.k === 'kah') {
    // 15.16: eskiden "bir sonraki altınla eğitimin dörtte biri"ydi; kahramanlar artık komutan kartı (bilgi kitabıyla seviye atlar) olduğundan
    // Sv 20'de 4 milyon altın veriyordu. Ödül artık kademeye ve çağa bağlı, sınırlı.
    o.push({ t: 'g', n: Math.round((typeof kkOdul === 'function' ? kkOdul('g', 250 * t, 15 * t) : 250 * t) / 50) * 50 });
  } else if (z.k === 'kom') o.push({ t: 'cek', n: az(1 + Math.floor(i / 3)) });
  else if (z.k === 'ars') o.push({ t: 'esya', id: 'ar60', n: az(1 + Math.floor(i / 2)) }); // 17.186: araştırma zinciri araştırma hızlandırması verir
  else if (z.k === 'sav') { o.push({ t: 'esya', id: 'kese', n: az(1 + Math.floor(i / 3)) }, { t: 'esya', id: 'eg60', n: 1 }); if (i >= 2) o.push({ t: 'esya', id: 'boru', n: 1 }); }
  else o.push({ t: 'esya', id: 'snd120', n: az(1 + Math.floor(i / 3)) }, { t: 'esya', id: 'kese', n: 1 });
  if (t % 5 === 0) o.push({ t: 'tac', n: 1 });
  return o;
}
function gzOdulMetin(L) {
  return L.map(function (x) {
    if (x.t === 'g') return '🪙 ' + fmt(x.n);
    if (x.t === 'tac') return '👑 ' + x.n + kkL(' taç', ' crown');
    if (x.t === 'cek') return '🎴 ' + x.n + kkL(' kart çağrısı', ' card call' + (x.n > 1 ? 's' : ''));
    const E = typeof ESYA !== 'undefined' ? ESYA[x.id] : null; return E ? E.i + ' ' + kkL(E.n[0], E.n[1]) + (x.n > 1 ? ' ×' + x.n : '') : x.id;
  }).join(' · ');
}
function gzAl(id) {
  const z = GZ.find(function (x) { return x.id === id; }); if (!z || !gzAcik(z)) return;
  const D0 = gzDurum(), i = D0[id] || 0, n = gzHedef(z, i); if (n == null || gzDeger(z) < n) return;
  const od = gzOdul(z, i); D0[id] = i + 1; const cek = [];
  od.forEach(function (x) {
    if (x.t === 'g') { S.g = (S.g || 0) + x.n; S.st.g = (S.st.g || 0) + x.n; }
    else if (x.t === 'tac') S.cr = (S.cr || 0) + x.n;
    else if (x.t === 'cek' && typeof cantaEkle === 'function') cantaEkle('kartc', x.n, false);
    else if (x.t === 'esya' && typeof cantaEkle === 'function') cantaEkle(x.id, x.n, false);
  });
  toast(GZ_KAT[z.k].i + ' ' + kkL('Görev ödülü: ', 'Quest reward: ') + gzOdulMetin(od));
  try { sfx('win'); } catch (e) { }
  save(); render(); if (cek.length && typeof komkGoster === 'function') komkGoster(cek);
  _gzH = '';
}
let _gzH = '';
function gzCiz() {
  const el = $('gzq'); if (!el) return;
  const D0 = gzDurum(), L = [];
  GZ.forEach(function (z) {
    if (z.gizli || !gzAcik(z)) return; const i = D0[z.id] || 0, n = gzHedef(z, i), v = gzDeger(z);
    L.push({ z: z, i: i, n: n, v: v, ok: n != null && v >= n, p: n == null ? 2 : Math.min(1, v / n) });
  });
  L.sort(function (a, b) { return (b.ok - a.ok) || (a.n == null) - (b.n == null) || b.p - a.p; });
  const hazir = L.filter(function (x) { return x.ok; }).length, tum = el.dataset.tum === '1', gos = tum ? L : L.slice(0, Math.max(4, hazir));
  let h = gos.map(function (x) {
    const z = x.z, kt = GZ_KAT[z.k], kad = x.i + 1, ad = kkEsc(kkL(kt.ad[0], kt.ad[1]));
    if (x.n == null) return '<article class="card q gsr gzc bitti" style="--gz:' + kt.renk + '" title="' + ad + '"><span class="gsi">' + gzKatIk(z.k) + '</span><p>' + kkEsc(z.y(Math.min(gzHam(z, x.i - 1) || z.t[z.t.length - 1], gzSinir(z) || Infinity))) + '<small>' + (z.dyn ? kkL('Şimdilik tamam · sınır yükselince devam eder', 'Done for now · continues when the cap rises') : kkL('Zincir tamamlandı', 'Chain complete')) + '</small></p><em class="gsn">✓</em></article>';
    const vs = z.yil ? x.v + '★' : fmt(Math.min(x.v, x.n)), ns = z.yil ? x.n + '★' : fmt(x.n);
    return '<article class="card q gsr gzc' + (x.ok ? ' hazir' : '') + '" style="--gz:' + kt.renk + '" title="' + ad + ' · ' + kkL('Kademe ', 'Tier ') + kad + '"><span class="gsi">' + gzKatIk(z.k) + '<em class="gsk">' + kkL('K', 'T') + kad + '</em></span>' +
      '<p>' + kkEsc(z.y(x.n)) + '<i class="gsb"><b style="width:' + Math.round(x.p * 100) + '%"></b></i><small>' + gzOdulMetin(gzOdul(z, x.i)) + '</small></p>' +
      (x.ok ? '<button type="button" data-gz="' + z.id + '">' + kkL('Al', 'Claim') + '</button>' : '<em class="gsn">' + vs + '/' + ns + '</em>') + '</article>';
  }).join('');
  if (L.length > gos.length || tum) h += '<button type="button" class="gzt" data-gztum="1">' + (tum ? kkL('Daha az göster ▴', 'Show less ▴') : kkL('Tüm zincirler (' + L.length + ') ▾', 'All chains (' + L.length + ') ▾')) + '</button>';
  if (h !== _gzH) { el.innerHTML = h; _gzH = h; }
  gsHazirCiz();
  const bs = $('gzSay'); if (bs) { const t = hazir ? '· ' + hazir + kkL(' ödül hazır', ' ready') : ''; if (bs.textContent !== t) bs.textContent = t; }
}
/* 17.113: Görevler bölümünün üstünde "N ödül hazır · Hepsini al" şeridi (görevler + zincirler) */
function gsHazirB() { return Array.prototype.slice.call(document.querySelectorAll('#quests button[data-q]:not([disabled]),#gzq button[data-gz]:not([disabled])')); }
let _gsH = '';
function gsHazirCiz() {
  const el = $('gsHazir'); if (!el) return;
  const B = gsHazirB(), ad = B.map(function (b) { const p = b.closest('.gsr') && b.closest('.gsr').querySelector('p'); return p && p.firstChild ? (p.firstChild.textContent || '').trim() : ''; }).filter(Boolean);
  const h = B.length ? '<span>🎁</span><div>' + B.length + kkL(' ödül hazır', B.length > 1 ? ' rewards ready' : ' reward ready') + '<small>' + kkEsc(ad.join(' · ')) + '</small></div><button type="button">' + kkL('Hepsini al', 'Claim all') + '</button>' : '';
  if (h !== _gsH) { el.innerHTML = h; _gsH = h; } el.classList.toggle('hide', !B.length);
}
function gsHepsiniAl() {
  let n = 0; const t0 = window.toast;
  window.toast = function () { };
  try { for (let k = 0; k < 40; k++) { const b = gsHazirB()[0]; if (!b) break; b.click(); n++; } } catch (e) { console.error('gs', e); }
  window.toast = t0;
  if (n) toast('🎁 ' + n + kkL(' ödül alındı', n > 1 ? ' rewards claimed' : ' reward claimed'));
  _gsH = ''; gsHazirCiz();
}
function gzInit() {
  const q = $('quests'); if (!q || $('gzq')) return;
  try {
    if (typeof BILGI !== 'undefined' && !BILGI.zincir) BILGI.zincir = function () {
      return [['Görev zincirleri', 'Quest chains'], [
        [['Nasıl işler?', 'How does it work?'], ['Her konu tek kart: hedefe ulaşıp ödülü alınca kart bir sonraki kademeye geçer (ör. kahraman Sv 10 → 20 → 30). Zincirlerin bir kısmı sınırsız sürer; kahraman seviyesi, kahraman sayısı, yıldız gibi tavanı olanlar tamamlanınca biter.', 'Each topic is one card: reach the goal, claim it and the card moves to the next tier (e.g. hero Lv 10 → 20 → 30). Some chains never end; capped ones such as hero level or stars finish at the cap.']],
        [['Ödüller', 'Rewards'], ['Kahraman: altın (kademe başına 250; Şehir çağından sonra üretimine göre artar). Komutan: bedava kart çekimi (3 kademede bir +1). Araştırma ve teçhizat: 1 saatlik hızlandırma. Savaş: altın kesesi, hızlandırma, 3. kademeden sonra savaş borusu. Krallık: büyük erzak sandığı ve altın kesesi. Her 5. kademede ayrıca 1 taç.', 'Hero: gold (250 per tier; scales with your production from the City age). Commander: free card draws (+1 every 3 tiers). Research and equipment: 1-hour speed-ups. Battle: gold pouch, speed-up, war horn from tier 3. Kingdom: large supply crate and gold pouch. Every 5th tier also gives 1 crown.']]]];
    };
  } catch (e) { }
  const hz = document.createElement('div'); hz.id = 'gsHazir'; hz.className = 'hide'; q.parentNode.insertBefore(hz, q);
  hz.addEventListener('click', function (e) { if (e.target.closest('button')) gsHepsiniAl(); });
  const h2 = document.createElement('h2'); h2.dataset.bk = 'zincir'; h2.innerHTML = kkEsc(kkL('Görev zincirleri', 'Quest chains')) + ' <small id="gzSay" style="font-weight:500;color:var(--mute);font-size:12px"></small>';
  const s = document.createElement('section'); s.id = 'gzq';
  q.parentNode.insertBefore(h2, q.nextSibling); h2.parentNode.insertBefore(s, h2.nextSibling);
  try { if (typeof bilgiTak === 'function') bilgiTak(); } catch (e) { }
  s.addEventListener('click', function (e) {
    const t = e.target.closest('[data-gztum]'); if (t) { s.dataset.tum = s.dataset.tum === '1' ? '0' : '1'; _gzH = ''; gzCiz(); return; }
    const b = e.target.closest('[data-gz]'); if (b && !b.disabled) gzAl(b.dataset.gz);
  });
  const st = document.createElement('style');
  st.textContent =
    /* 17.113: görev, günlük görev ve zincirler tek satırlık sade liste (taslak A) */
    'html body #quests,html body #dq,html body #gzq{display:block;padding:2px 10px;border-radius:14px;background:var(--card);border:1px solid var(--line)}' +
    'html body #dq:not(:has(.gsr:not(.hide))){display:none}' +
    'html body .gsr.card{display:flex;align-items:center;gap:10px;margin:0!important;padding:8px 2px!important;background:none!important;border:0!important;border-top:1px solid var(--line)!important;border-radius:0!important;box-shadow:none!important;min-height:0;backdrop-filter:none!important}' +
    'html body #quests>.gsr:first-child,html body #gzq>.gsr:first-child,html body #dq>.gsr:first-child{border-top:0!important}' +
    'html body .gsr.card.hazir{background:linear-gradient(90deg,color-mix(in srgb,#6f9446 26%,transparent),transparent 85%)!important;border-radius:10px!important;border-top-color:transparent!important;padding-left:6px!important}' +
    'html body .gsr.bitti{opacity:.6}' +
    '.gsr .gsi{position:relative;flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:18px;line-height:1;background:color-mix(in srgb,var(--gz,var(--mute)) 16%,transparent);border:1px solid color-mix(in srgb,var(--gz,var(--mute)) 40%,transparent)}' +
    '.gsr .gsi .gsimg{width:32px;height:32px;object-fit:contain}' +
    '.gsr .gsk{position:absolute;right:-7px;bottom:-6px;font:800 9px/1.25 system-ui,sans-serif;font-style:normal;padding:0 3px;border-radius:6px;background:var(--card);color:var(--gz);border:1px solid var(--gz)}' +
    '.gsr p{flex:1;min-width:0;margin:0;font-size:13.5px;font-weight:800;line-height:1.25}' +
    '.gsr .gsb{display:block;height:4px;border-radius:2px;margin:4px 0 3px;overflow:hidden;background:color-mix(in srgb,var(--mute) 22%,transparent)}.gsr .gsb b{display:block;height:100%;width:0;border-radius:2px;background:var(--gz,#C9A145)}' +
    '.gsr.hazir .gsb b{background:#7fae4e}' +
    '.gsr p small{display:block;font-size:11px;font-weight:700;color:var(--mute);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gsr p small .ic{width:13px;height:13px}' +
    '.gsr .gsn{flex:none;min-width:44px;text-align:right;font-style:normal;font-size:12.5px;font-weight:800;color:var(--mute);white-space:nowrap}' +
    '.gsr button{flex:none;min-width:0;min-height:32px;padding:5px 14px;font-size:13px}' +
    'html body #gzq .gzt{display:block;width:100%;margin:0;padding:8px 0 6px;min-height:0;background:none!important;border:0!important;border-top:1px solid var(--line)!important;box-shadow:none!important;border-radius:0;color:var(--mute)!important;font-size:12.5px;font-weight:800}' +
    '#gsHazir{display:flex;align-items:center;gap:10px;margin:0 0 8px;padding:8px 10px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,#6f9446 34%,var(--card)),var(--card));border:1px solid #6f9446}' +
    '#gsHazir>span{font-size:20px}#gsHazir div{flex:1;min-width:0;font-weight:800;font-size:13.5px}#gsHazir small{display:block;font-size:11px;color:var(--mute);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gsHazir button{flex:none;min-width:0;min-height:34px;padding:6px 14px}';
  document.head.appendChild(st);
  if (typeof renderQ === 'function' && !renderQ._gz) { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { gzCiz(); } catch (e) { console.error('gz', e); } return r; }; renderQ._gz = 1; }
  gzCiz();
}
