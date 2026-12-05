/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sezon sıralaması (çevrim içi)
   Dört sezon aynı anda sürer: günlük, haftalık (pazartesi), aylık, yıllık. Puan: biten her yükseltme yeni seviyesi kadar,
   sefer zaferi 5, ejder 20, lord 30, Dünya Kuşatması 100 × kademe, günlük görev 10.
   Puanlar hesaba giriş yapılmışsa kingdoms/{uid} belgesine "sz" alanı olarak yazılır; liste oradan okunur.
   Oyuncu az olduğu için listede çağına göre puan toplayan komşu krallıklar (bot) da yer alır.
   Sezon bitince son görülen sıraya göre ödül verilir.
   · "Lord gücü" sekmesi: sezonsuz sıralama (kingdoms/{uid}.skor), ödülsüz; komşu krallıklar seviyelerine ve ordularına göre yer alır. Yalnızca tanımlar içerir; szInit icerikInit içinden çağrılır. */

const SZ_TUR = [
  { id: 'g', ad: ['Gün', 'Day'], gun: 1, k: 1 },
  { id: 'h', ad: ['Hafta', 'Week'], gun: 7, k: 4 },
  { id: 'a', ad: ['Ay', 'Month'], gun: 30, k: 12 },
  { id: 'y', ad: ['Yıl', 'Year'], gun: 365, k: 60 }
];
const SZ_PUAN = { zafer: 5, ejder: 20, lord: 30, boss: 100, dq: 10 };
const SZ_ODUL = { mc: 10, kt: 10 }, SZ_KADEME = [[1, 5, '🥇'], [3, 3, '🥈'], [10, 2, '🥉'], [Infinity, 1, '🎖️']];

function szGun() { try { return dayNo(); } catch (e) { return Math.floor(Date.now() / 864e5); } }
function szKod(t) {
  const d = new Date();
  return t === 'g' ? szGun() : t === 'h' ? Math.floor((szGun() + 3) / 7) : t === 'a' ? d.getFullYear() * 12 + d.getMonth() : d.getFullYear();
}
// sezonun bitmesine kalan sn ve geçen oran
function szZaman(t) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  const gece = new Date(y, m, n.getDate() + 1).getTime(), bugun = new Date(y, m, n.getDate()).getTime();
  let bas, son;
  if (t === 'g') { bas = bugun; son = gece; }
  else if (t === 'h') { const gecen = (szGun() + 3) % 7; bas = bugun - gecen * 864e5; son = bas + 7 * 864e5; }
  else if (t === 'a') { bas = new Date(y, m, 1).getTime(); son = new Date(y, m + 1, 1).getTime(); }
  else { bas = new Date(y, 0, 1).getTime(); son = new Date(y + 1, 0, 1).getTime(); }
  return { kalan: Math.max(0, (son - Date.now()) / 1000), oran: Math.min(1, Math.max(0, (Date.now() - bas) / (son - bas))) };
}
function szDurum() {
  if (!S.sz || typeof S.sz !== 'object') S.sz = { p: {}, sr: {}, gec: {} };
  const Z = S.sz; Z.p = Z.p || {}; Z.sr = Z.sr || {}; Z.gec = Z.gec || {};
  SZ_TUR.forEach(function (T) {
    const k = szKod(T.id), P = Z.p[T.id];
    if (!P) { Z.p[T.id] = { k: k, p: 0 }; return; }
    if (P.k !== k) { szBitir(T, P); Z.p[T.id] = { k: k, p: 0 }; }
  });
  return Z;
}
// sezon bitti: son görülen sıraya göre ödül
function szBitir(T, P) {
  const Z = S.sz, sr = Z.sr[T.id];
  if (!(P.p > 0)) { Z.gec[T.id] = { k: P.k, p: 0 }; return; }
  const sira = sr && sr.k === P.k ? sr.s : 0, n = sr && sr.k === P.k ? sr.n : 0;
  const kd = SZ_KADEME.find(function (x) { return sira > 0 && sira <= x[0]; }) || SZ_KADEME[SZ_KADEME.length - 1];
  const o = { mc: SZ_ODUL.mc * T.k * kd[1], kt: SZ_ODUL.kt * T.k * kd[1] };
  if (T.id !== 'g' && kd[1] >= 3) o.e = ['secp', T.id === 'y' ? 5 : T.id === 'a' ? 2 : 1];
  Z.gec[T.id] = { k: P.k, p: P.p, s: sira, n: n, i: kd[2] };
  try { const m = rtOdulVer(o, kkL(T.ad[0] + ' sezonu', T.ad[1] + ' season')); setTimeout(function () { toast(kd[2] + ' ' + kkL(T.ad[0] + ' sezonu bitti' + (sira ? ': ' + sira + '. sıra' : ''), T.ad[1] + ' season ended' + (sira ? ': rank ' + sira : '')) + ' · ' + m); }, 2500); } catch (e) { }
}
function szEkle(n, neden) {
  n = Math.round(n || 0); if (n <= 0) return; const Z = szDurum();
  SZ_TUR.forEach(function (T) { Z.p[T.id].p += n; });
  szDegisti = 1;
}
let szDegisti = 0, szLvOnce = null, szListe = null, szListeT = 0, szSekme = 'g', szYukleniyor = 0;
function szYukselisIzle() {
  const L = S.lv || {};
  if (!szLvOnce) { szLvOnce = Object.assign({}, L); return; }
  let p = 0; for (const k in L) { const a = szLvOnce[k] || 0, b = +L[k] || 0; if (b > a && b - a <= 5) for (let x = a + 1; x <= b; x++) p += x; }
  szLvOnce = Object.assign({}, L); if (p) szEkle(p);
}
// yayına giden alan (kingdoms/{uid}.sz)
function szVeri() { const Z = szDurum(), o = {}; SZ_TUR.forEach(function (T) { o[T.id] = { k: Z.p[T.id].k, p: Math.round(Z.p[T.id].p) }; }); return o; }
/* ---------- bot rakipler ---------- */
function szHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
function szBotlar(t) {
  let L = []; try { L = (typeof npcSatirlar === 'function' ? npcSatirlar() : []).slice(0, 8); } catch (e) { }
  const T = SZ_TUR.find(function (x) { return x.id === t; }), z = szZaman(t), k = szKod(t);
  let cag = 1; try { cag = stg(S.lv); } catch (e) { }
  const R = 60 * cag + 40;
  return L.map(function (r) { const m = .3 + 1.2 * szHash(r.id + ':' + t + ':' + k); return { id: r.id, ad: r.ad, arma: r.arma, sv: r.sv, npc: 1, p: Math.round(R * T.gun * z.oran * m) }; });
}
/* ---------- çevrim içi ---------- */
async function szYayinla() {
  if (typeof fbH === 'undefined' || !fbH) return; let h = null; try { h = await fbH; } catch (e) { return; } if (!h) return;
  try { await kYaz(h); szDegisti = 0; } catch (e) { }
}
async function szYukle(zorla) {
  if (szYukleniyor || (!zorla && szListe && Date.now() - szListeT < 60000)) return; szYukleniyor = 1;
  let h = null, rows = [];
  try { h = await kkSureli(bulut(), 12000); } catch (e) { h = null; }
  try {
    if (h) { await kYaz(h).catch(function () { }); const snap = await kkSureli(h.db.collection('kingdoms').orderBy('skor', 'desc').limit(200).get(), 12000); snap.forEach(function (d) { const x = d.data(); rows.push({ id: d.id, ad: x.ad, arma: x.arma, sv: x.sv, sz: x.sz, skor: x.skor || 0, ben: d.id === h.uid }); }); }
  } catch (e) { }
  szListe = { h: !!h, uid: h && h.uid, rows: rows }; szListeT = Date.now(); szYukleniyor = 0; szCiz(1);
}
function szSirala(t) {
  const Z = szDurum(), k = szKod(t), L = [];
  let benVar = false;
  (szListe ? szListe.rows : []).forEach(function (r) { const s = r.sz && r.sz[t]; if (r.ben) { benVar = true; L.push({ id: r.id, ad: r.ad, arma: r.arma, sv: r.sv, p: Math.round(Z.p[t].p), ben: 1 }); } else if (s && s.k === k && s.p > 0) L.push({ id: r.id, ad: r.ad, arma: r.arma, sv: r.sv, p: s.p }); });
  if (!benVar) L.push({ id: '_ben', ad: (kAyar && kAyar.ad) || 'Lord', arma: typeof kkArmaBen === 'function' ? kkArmaBen() : '', sv: S.lv.main, p: Math.round(Z.p[t].p), ben: 1 });
  szBotlar(t).forEach(function (b) { L.push(b); });
  L.sort(function (a, b) { return b.p - a.p; });
  const i = L.findIndex(function (r) { return r.ben; });
  Z.sr[t] = { k: k, s: i + 1, n: L.length };
  return { L: L, i: i };
}
/* ---------- lord gücü sıralaması (sezonsuz) ---------- */
// komşu krallığın lord gücü: seviyesi senin Ana binana göre oranlanır (binalar, araştırma, fetih), ordusu gerçekten sayılır
function kkBotLordGuc(r) {
  try {
    const sc = score(), m = Math.max(1, S.lv.main || 1), f = Math.pow(Math.max(1, r.sv || 1) / m, 1.2), hs = .85 + .35 * szHash(String(r.id) + ':lg');
    let a = 0; for (const k in (r.ordu || {})) a += (r.ordu[k] || 0) * ((typeof PW !== 'undefined' && PW[k]) || 5);
    return Math.max(1, Math.round((sc.b + sc.r + sc.w) * f * hs + a));
  } catch (e) { return 0; }
}
function kkLgSirala(gercek, uid) {
  const L = [], ben = Math.round(score().t); let benVar = false;
  (gercek || []).forEach(function (r) { if (r.npc) return; if (r.ben || (uid && r.id === uid)) { benVar = true; L.push({ id: r.id, ad: r.ad, arma: r.arma, sv: S.lv.main, p: ben, ben: 1, cag: SN[stg(S.lv) - 1] }); } else L.push({ id: r.id, ad: r.ad, arma: r.arma, sv: r.sv, p: r.skor || 0 }); });
  if (!benVar) L.push({ id: '_ben', ad: (kAyar && kAyar.ad) || 'Lord', arma: typeof kkArmaBen === 'function' ? kkArmaBen() : '', sv: S.lv.main, p: ben, ben: 1, cag: SN[stg(S.lv) - 1] });
  (typeof npcSatirlar === 'function' ? npcSatirlar() : []).slice(0, 8).forEach(function (r) { L.push({ id: r.id, ad: r.ad, arma: r.arma, sv: r.sv, p: kkBotLordGuc(r), npc: 1 }); });
  L.sort(function (a, b) { return b.p - a.p; });
  return { L: L, i: L.findIndex(function (r) { return r.ben; }) };
}
function kkLgCag(sv) { try { const n = typeof kkStgAna === 'function' ? kkStgAna({ main: sv || 1 }) : 1; return typeof SN !== 'undefined' ? SN[n - 1] : ''; } catch (e) { return ''; } }
function kkLgTablo(r) {
  const goster = r.L.slice(0, 10); if (r.i >= 10) goster.push(r.L[r.i]);
  return '<table class="szl">' + goster.map(function (x) { const j = r.L.indexOf(x) + 1; return '<tr' + (x.ben ? ' class="ben"' : '') + '><td>' + (j <= 3 ? ['🥇', '🥈', '🥉'][j - 1] : j + '.') + '</td><td>' + (typeof kkArma === 'function' ? kkArma(x.arma) : '') + kkEsc(x.ad || 'Lord') + (x.npc ? ' <small class="szb">🏰</small>' : '') + '</td><td>' + kkEsc(x.cag || kkLgCag(x.sv)) + ' · Sv ' + (x.sv || 1) + '</td><td>👑 ' + fmt(x.p) + '</td></tr>'; }).join('') + '</table>';
}
function szLgHtml() {
  const r = kkLgSirala(szListe ? szListe.rows : [], szListe && szListe.uid);
  let h = '<div class="szu"><span>' + kkL('Lord gücün ', 'Your lord power ') + '<b>' + fmt(r.L[r.i].p) + '</b> · ' + kkL('Sıra ', 'Rank ') + '<b>' + (r.i + 1) + '/' + r.L.length + '</b></span><small>' + kkL('sezonsuz', 'all-time') + '</small></div>';
  h += kkLgTablo(r);
  h += '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Lord gücü: binalar, araştırma, ordu, dalga ve fetihlerden gelir. Bu sıralama sıfırlanmaz ve ödül vermez; lord gücü rekorların taç yolundan taç kazandırır. 🏰 komşu krallık (bot).', 'Lord power comes from buildings, research, army, waves and conquests. This ranking never resets and gives no reward; lord power records earn crowns on the crown path. 🏰 neighbouring kingdom (bot).') +
    (szListe && !szListe.h ? '<br>' + kkL('Arkadaşlarınla aynı listede olmak için <a href="/hesap.html">Hesabım</a> sayfasından giriş yap.', 'Sign in on the <a href="/hesap.html">Account</a> page to share a list with your friends.') : '') + '</small></p>';
  h += '<div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="mini" data-szy="1">↻ ' + kkL('Yenile', 'Refresh') + '</button></div>';
  return h;
}
/* ---------- görünüm ---------- */
function szSekmeler() { return '<div class="szs">' + SZ_TUR.map(function (x) { return '<button class="mini' + (x.id === szSekme ? ' on' : '') + '" data-szt="' + x.id + '">' + kkEsc(kkL(x.ad[0], x.ad[1])) + '</button>'; }).join('') + '<button class="mini' + (szSekme === 'lg' ? ' on' : '') + '" data-szt="lg">👑 ' + kkL('Lord gücü', 'Lord power') + '</button></div>'; }
function szHtml() {
  if (szSekme === 'lg') return szSekmeler() + szLgHtml();
  const Z = szDurum(), t = szSekme, T = SZ_TUR.find(function (x) { return x.id === t; }), z = szZaman(t), r = szSirala(t);
  let h = szSekmeler();
  h += '<div class="szu"><span>' + kkL('Puanın ', 'Your points ') + '<b>' + fmt(Math.round(Z.p[t].p)) + '</b> · ' + kkL('Sıra ', 'Rank ') + '<b>' + (r.i + 1) + '/' + r.L.length + '</b></span><small>⏳ ' + tm(Math.round(z.kalan)) + '</small></div>';
  const goster = r.L.slice(0, 10); if (r.i >= 10) goster.push(r.L[r.i]);
  h += '<table class="szl">' + goster.map(function (x) { const j = r.L.indexOf(x) + 1; return '<tr' + (x.ben ? ' class="ben"' : '') + '><td>' + (j <= 3 ? ['🥇', '🥈', '🥉'][j - 1] : j + '.') + '</td><td>' + (typeof kkArma === 'function' ? kkArma(x.arma) : '') + kkEsc(x.ad || 'Lord') + (x.npc ? ' <small class="szb">🏰</small>' : '') + '</td><td>Sv ' + (x.sv || 1) + '</td><td><b>' + fmt(x.p) + '</b></td></tr>'; }).join('') + '</table>';
  const kd = SZ_KADEME.map(function (k, i) { const m = k[1] * T.k; return k[2] + ' ' + (i === 0 ? '1.' : i === 1 ? '2–3.' : i === 2 ? '4–10.' : kkL('katılım', 'others')) + ' 💎' + (SZ_ODUL.mc * m) + ' 📜' + (SZ_ODUL.kt * m) + (t !== 'g' && k[1] >= 3 ? ' ⭐' + (t === 'y' ? 5 : t === 'a' ? 2 : 1) : ''); }).join(' · ');
  h += '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Sezon sonu ödülü: ', 'Season reward: ') + kd + '</small></p>';
  const g = Z.gec[t]; if (g && g.p > 0) h += '<p class="eff" style="margin:4px 0 0"><small>' + kkL('Geçen sezon: ', 'Last season: ') + (g.i || '') + ' ' + fmt(g.p) + kkL(' puan', ' points') + (g.s ? ' · ' + g.s + '/' + g.n : '') + '</small></p>';
  h += '<p class="eff" style="margin:4px 0 0"><small>' + kkL('Puan: biten her yükseltme yeni seviyesi kadar · sefer zaferi 5 · ejder 20 · lord 30 · kuşatma 100 × kademe · günlük görev 10. 🏰 komşu krallık (bot).', 'Points: each finished upgrade gives its new level · march win 5 · dragon 20 · lord 30 · siege 100 × tier · daily task 10. 🏰 neighbouring kingdom (bot).') +
    (szListe && !szListe.h ? '<br>' + kkL('Arkadaşlarınla aynı listede olmak için <a href="/hesap.html">Hesabım</a> sayfasından giriş yap.', 'Sign in on the <a href="/hesap.html">Account</a> page to share a list with your friends.') : '') +
    (szListe && szListe.h && window._szOk === 0 ? '<br>⚠️ ' + kkL('Sezon puanı buluta yazılamadı (veritabanı kuralı).', 'Season points could not be written to the cloud (database rule).') : '') + '</small></p>';
  h += '<div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="mini" data-szy="1">↻ ' + kkL('Yenile', 'Refresh') + '</button></div>';
  return h;
}
function szCiz(zorla) {
  let el = document.getElementById('szK');
  if (!el) {
    const albo = document.getElementById('albo'); if (!albo) return; const art = albo.closest('article'), h2 = art && art.previousElementSibling; const ref = h2 && h2.tagName === 'H2' ? h2 : art; if (!ref) return;
    const t = document.createElement('h2'); t.textContent = kkL('🏅 Sezon sıralaması', '🏅 Season ranking'); t.id = 'szH';
    el = document.createElement('article'); el.className = 'card'; el.id = 'szK';
    ref.parentNode.insertBefore(t, ref); ref.parentNode.insertBefore(el, ref);
    el.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.szt) { szSekme = b.dataset.szt; szCiz(1); } else if (b.dataset.szy) { szYukle(1); }
    });
  }
  const gor = kkGorunur(el); if (!gor && el._h && !zorla) return;
  if (gor && !szListe) szYukle();
  const h = szHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function szInit() {
  const st = document.createElement('style');
  st.textContent = '.szs{display:grid;grid-template-columns:repeat(4,1fr) 1.6fr;gap:4px;margin-bottom:8px}.szs button{white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}#szK .szs button.on{background:var(--acc);color:#fff;border-color:var(--acc)}' +
    '.szu{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px;font-size:14px}.szu small{color:var(--mute)}' +
    '.szl{width:100%;border-collapse:collapse;font-size:13px}.szl td{padding:5px 4px;border-bottom:1px solid var(--line)}.szl td:last-child{text-align:right}.szl td:nth-child(3){color:var(--mute);font-size:11.5px;white-space:nowrap}.szl tr.ben{font-weight:800;color:var(--acc2,var(--acc))}.szb{opacity:.7}';
  document.head.appendChild(st);
  szDurum();
  // kingdoms/{uid} belgesine sezon puanı da yazılsın; kural kabul etmezse eski biçimle devam
  if (typeof kYaz === 'function') {
    const o = kYaz;
    window.kYaz = async function (h) {
      try { const d = kVeri(h.ad); if (!d.arma) delete d.arma; d.sz = szVeri(); await h.kref.set(d); window._szOk = 1; return; } catch (e) { window._szOk = 0; }
      return o.apply(this, arguments);
    };
  }
  if (typeof komkSavasSonu === 'function') { const o = komkSavasSonu; window.komkSavasSonu = function (m, ob, win) { try { if (win) szEkle(SZ_PUAN.zafer); if (ob && ob.lord && ob.lord.beaten) szEkle(SZ_PUAN.lord); else if (ob && ob.kamp && ob.kamp.ej && win) szEkle(SZ_PUAN.ejder); } catch (e) { } return o.apply(this, arguments); }; }
  if (typeof bossReward === 'function') { const o = bossReward; window.bossReward = function (bs) { try { szEkle(SZ_PUAN.boss * ((bs && bs.tier) || 1)); } catch (e) { } return o.apply(this, arguments); }; }
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { szDurum(); szYukselisIzle(); szCiz(); } catch (e) { } return r; }; }
  setInterval(function () { if (szDegisti) szYayinla(); }, 300000);
  document.addEventListener('visibilitychange', function () { if (document.hidden && szDegisti) szYayinla(); });
}
