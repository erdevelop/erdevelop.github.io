/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Günlük ritim
   · 7 günlük giriş ödülü: her gün bir basamak alınır (gün kaçırmak sıfırlamaz), 7. gün büyük ödül, sonra döngü baştan.
   · Geri dönüş: 2 gün ve daha uzun aradan sonra açınca mücevher, enerji ve erzak sandığı.
   · Günün hedefi: bugün biten yükseltmeler (bina, araştırma, teçhizat) 1 / 3 / 5'e ulaşınca ödül.
   · Haftalık görevler: pazartesi yenilenir; her görev ödül verir, hepsi bitince haftalık sandık.
   Yalnızca tanımlar içerir; rtInit icerikInit içinden çağrılır. */

const RT_GIRIS = [
  { mc: 20, kt: 10, e: ['kartc', 1] }, { mc: 20, e: ['enerji', 1] }, { kt: 30, e: ['hz60', 1] }, { mc: 40, e: ['kartc', 1] },
  { kt: 50, e: ['snd120', 1] }, { mc: 50, e: ['enerji', 1] }, { mc: 100, kt: 100, e: ['secp', 1] }
];
const RT_GUN = [{ n: 1, mc: 5 }, { n: 3, mc: 10, kt: 10 }, { n: 5, mc: 20, kt: 20 }];
const RT_HAFTA = [
  { id: 'up', i: '🏗️', ad: ['Yükseltme bitir', 'Finish upgrades'], n: 15 },
  { id: 'sef', i: '⚔️', ad: ['Sefere çık', 'Send marches'], n: 15 },
  { id: 'dq', i: '📋', ad: ['Günlük görev tamamla', 'Complete daily tasks'], n: 10 },
  { id: 'kart', i: '🎴', ad: ['Kart çağır', 'Call cards'], n: 5 },
  { id: 'en', i: '⚡', ad: ['Enerji harca', 'Spend energy'], n: 300 }
];
const RT_HODUL = { mc: 30, kt: 20 }, RT_SANDIK = { mc: 100, kt: 50, e: [['secp', 1], ['hz480', 1]] };

function rtGun() { try { return dayNo(); } catch (e) { return Math.floor(Date.now() / 864e5); } }
function rtHafta() { return typeof etkHafta === 'function' ? etkHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function rtDurum() {
  if (!S.rt || typeof S.rt !== 'object') S.rt = {};
  const R = S.rt, d = rtGun(), w = rtHafta();
  if (R.gn == null) R.gn = 0; // giriş döngüsünde alınacak sıradaki gün (0-6)
  if (!R.g || R.g.d !== d) R.g = { d: d, n: 0, al: 0 };
  if (!R.h || R.h.w !== w) R.h = { w: w, c: {}, al: {}, s: 0 };
  return R;
}
function rtOdulVer(o, neden) {
  const p = [];
  if (o.mc) { mcVer(o.mc, neden, true); p.push('💎 ' + o.mc); }
  if (o.kt) { kitapVer(o.kt, neden, true); p.push('📜 ' + o.kt); }
  const E = o.e ? (Array.isArray(o.e[0]) ? o.e : [o.e]) : [];
  E.forEach(function (x) { cantaEkle(x[0], x[1], false); p.push(esyaAd(x[0]) + (x[1] > 1 ? ' ×' + x[1] : '')); });
  return p.join(' · ');
}
function rtOdulMetin(o) {
  const p = []; if (o.mc) p.push('💎 ' + o.mc); if (o.kt) p.push('📜 ' + o.kt);
  const E = o.e ? (Array.isArray(o.e[0]) ? o.e : [o.e]) : []; E.forEach(function (x) { p.push(ESYA[x[0]] ? ESYA[x[0]].i : '🎁'); });
  return p.join(' ');
}
function rtSay(id, n) { const R = rtDurum(); R.h.c[id] = (R.h.c[id] || 0) + (n || 1); }
/* ---------- giriş ödülü ---------- */
function rtGirisAlabilir() { const R = rtDurum(); return R.gd !== rtGun(); }
function rtGirisAl() {
  const R = rtDurum(); if (!rtGirisAlabilir()) return;
  const i = R.gn % 7, m = rtOdulVer(RT_GIRIS[i], kkL('giriş ödülü', 'login reward'));
  R.gd = rtGun(); R.gn = (i + 1) % 7;
  toast('🎁 ' + kkL((i + 1) + '. gün: ', 'Day ' + (i + 1) + ': ') + m); try { sfx('win'); } catch (e) { }
  save(); render(); rtCiz();
}
function rtGirisHtml() {
  const R = rtDurum(), al = rtGirisAlabilir(), cur = R.gn % 7, k = al ? cur : (cur === 0 ? 7 : cur); // k: bu döngüde alınan gün sayısı
  return '<div class="rtg">' + RT_GIRIS.map(function (o, i) {
    const ok = i < k, bu = al && i === cur;
    return '<div class="rtgk' + (ok ? ' ok' : bu ? ' bu' : '') + (i === 6 ? ' b7' : '') + '">' + (bu ? '<em>' + kkL('BUGÜN', 'TODAY') + '</em>' : '') + '<b>' + kkL((i + 1) + '. gün', 'Day ' + (i + 1)) + '</b><small>' + rtOdulMetin(o) + '</small>' + (ok ? '<i>✓</i>' : '') + '</div>';
  }).join('') + '</div>';
}
// 7 günlük döngüde bugün kaçıncı gün (alınacaksa bugünkü, alındıysa alınan)
function rtDonguGun() { const R = rtDurum(), cur = R.gn % 7; return rtGirisAlabilir() ? cur + 1 : (cur === 0 ? 7 : cur); }
// üst şeritteki 🔥 açılınca: yeni giriş ödülü satırı ve Al düğmesi
function rtSeritCiz() {
  const el = document.getElementById('strk'); if (!el) return;
  const al = rtGirisAlabilir();
  el.innerHTML = rtGirisHtml() + '<div class="btns" style="justify-content:flex-end;margin-top:-4px">' + (al ? '<button class="sm g" data-rtsc="1">🎁 ' + kkL('Bugünkü ödülü al', 'Claim today’s reward') + '</button>' : '<small style="color:var(--mute);font-weight:600">' + kkL('Yarın yeni ödül', 'New reward tomorrow') + '</small>') + '</div>';
  if (!el._rt) { el._rt = 1; el.addEventListener('click', function (e) { if (e.target.closest('[data-rtsc]')) { rtGirisAl(); rtSeritCiz(); } }); }
}
/* ---------- geri dönüş ---------- */
function rtDonusKontrol() {
  const R = rtDurum(), d = rtGun();
  if (R.son == null) { R.son = d; return; }
  const ara = d - R.son; R.son = d;
  if (ara < 2) return;
  const g = Math.min(ara, 7), o = { mc: 20 * g, e: [['snd120', Math.min(3, g)]] };
  const m = rtOdulVer(o, kkL('tekrar hoş geldin', 'welcome back'));
  try { enEkle(Math.min(200, 50 * g)); } catch (e) { }
  setTimeout(function () {
    try { kkMAc('👋 ' + kkL('Tekrar hoş geldin!', 'Welcome back!'), '<p class="eff" style="margin:0 0 8px">' + kkL(ara + ' gündür yoktun. Krallığın seni bekledi; dönüş hediyen:', 'You were away for ' + ara + ' days. Your kingdom waited; here is a welcome-back gift:') + '</p><div class="mcu" style="flex-wrap:wrap">' + kkEsc(m) + ' · ⚡ +' + Math.min(200, 50 * g) + '</div>', function () { }); } catch (e) { }
  }, 1500);
  save();
}
/* ---------- günün hedefi ---------- */
function rtLvToplam() { let t = 0; const L = S.lv || {}; for (const k in L) t += +L[k] || 0; return t; }
function rtYukselisIzle() {
  const R = rtDurum(), t = rtLvToplam();
  if (R.lvT == null || t < R.lvT) { R.lvT = t; return; }
  if (t > R.lvT) { const f = t - R.lvT; R.lvT = t; R.g.n += f; rtSay('up', f); }
}
function rtGunAl() {
  const R = rtDurum(), G = R.g; let m = [];
  RT_GUN.forEach(function (o, i) { if (G.n >= o.n && !(G.al & (1 << i))) { G.al |= 1 << i; m.push(rtOdulVer(o, kkL('günün hedefi', 'daily goal'))); } });
  if (m.length) { toast('🎯 ' + m.join(' · ')); try { sfx('coin'); } catch (e) { } save(); render(); }
  rtCiz();
}
/* ---------- haftalık ---------- */
function rtHaftaAl(id) {
  const R = rtDurum(), H = R.h, g = RT_HAFTA.find(function (x) { return x.id === id; }); if (!g || H.al[id] || (H.c[id] || 0) < g.n) return;
  H.al[id] = 1; toast('📅 ' + rtOdulVer(RT_HODUL, kkL('haftalık görev', 'weekly task'))); try { sfx('coin'); } catch (e) { }
  save(); render(); rtCiz();
}
function rtSandikAl() {
  const R = rtDurum(), H = R.h; if (H.s || !RT_HAFTA.every(function (g) { return H.al[g.id]; })) return;
  H.s = 1; toast('🎁 ' + kkL('Haftalık sandık: ', 'Weekly chest: ') + rtOdulVer(RT_SANDIK, kkL('haftalık sandık', 'weekly chest'))); try { sfx('win'); } catch (e) { }
  save(); render(); rtCiz();
}
/* ---------- kart ---------- */
function rtHtml() {
  const R = rtDurum(), G = R.g, H = R.h, al = rtGirisAlabilir();
  let h = '<div class="rtb"><b>🎁 ' + kkL('Giriş ödülü', 'Login reward') + '</b>' + (al ? '<button class="sm g kkAl" data-rt="giris">🎁 ' + kkL('1. günü al', 'Claim day 1').replace('1', String(R.gn % 7 + 1)) + '</button>' : '<small>' + kkL('Yarın yeni ödül', 'New reward tomorrow') + '</small>') + '</div>' + rtGirisHtml();
  const son = RT_GUN[RT_GUN.length - 1].n, hazir = RT_GUN.some(function (o, i) { return G.n >= o.n && !(G.al & (1 << i)); });
  h += '<div class="rtb"><b>🎯 ' + kkL('Günün hedefi: ' + Math.min(G.n, son) + '/' + son + ' yükseltme', 'Daily goal: ' + Math.min(G.n, son) + '/' + son + ' upgrades') + '</b>' + (hazir ? '<button class="sm g" data-rt="gun">' + kkL('Al', 'Claim') + '</button>' : '') + '</div>';
  h += '<div class="rtbar"><i style="width:' + Math.min(100, G.n / son * 100) + '%"></i>' + RT_GUN.map(function (o, i) { return '<span class="' + (G.al & (1 << i) ? 'ok' : G.n >= o.n ? 'hz' : '') + '" style="left:' + (o.n / son * 100) + '%" title="' + rtOdulMetin(o) + '">' + o.n + '</span>'; }).join('') + '</div>';
  h += '<small class="rtnot">' + RT_GUN.map(function (o) { return o.n + ': ' + rtOdulMetin(o); }).join(' · ') + '</small>';
  const hepsi = RT_HAFTA.every(function (g) { return H.al[g.id]; });
  h += '<div class="rtb" style="margin-top:10px"><b>📅 ' + kkL('Haftalık görevler', 'Weekly tasks') + '</b><small>' + kkL('pazartesi yenilenir', 'renews on Monday') + '</small></div><div class="rth">' +
    RT_HAFTA.map(function (g) { const n = Math.min(g.n, H.c[g.id] || 0), ok = n >= g.n, a = H.al[g.id]; return '<div class="rthk' + (a ? ' al' : '') + '"><span>' + (typeof ikEmo === 'function' ? ikEmo(g.i) : g.i) + ' ' + kkEsc(kkL(g.ad[0], g.ad[1])) + '</span><em>' + fmt(n) + '/' + fmt(g.n) + '</em>' + (a ? '<i>✓</i>' : ok ? '<button class="mini g" data-rth="' + g.id + '">' + rtOdulMetin(RT_HODUL) + '</button>' : '<small>' + rtOdulMetin(RT_HODUL) + '</small>') + '<div class="rtbar k"><i style="width:' + (n / g.n * 100) + '%"></i></div></div>'; }).join('') +
    '</div><div class="rtb"><span>🎁 ' + kkL('Hepsi bitince sandık: ', 'Chest when all are done: ') + rtOdulMetin(RT_SANDIK) + '</span>' + (H.s ? '<small>✓</small>' : '<button class="sm g" data-rt="sandik"' + (hepsi ? '' : ' disabled') + '>' + kkL('Aç', 'Open') + '</button>') + '</div>';
  return h;
}
function rtCiz() {
  let el = document.getElementById('rtK');
  if (!el) {
    const dq = document.getElementById('dq'); if (!dq) return;
    const h2 = document.createElement('h2'); h2.textContent = kkL('Günlük ritim', 'Daily rhythm'); h2.id = 'rtH';
    el = document.createElement('article'); el.className = 'card'; el.id = 'rtK';
    const ref = dq.previousElementSibling && dq.previousElementSibling.tagName === 'H2' ? dq.previousElementSibling : dq;
    ref.parentNode.insertBefore(h2, ref); ref.parentNode.insertBefore(el, ref);
    el.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.rt === 'giris') rtGirisAl(); else if (b.dataset.rt === 'gun') rtGunAl(); else if (b.dataset.rt === 'sandik') rtSandikAl(); else if (b.dataset.rth) rtHaftaAl(b.dataset.rth);
    });
  }
  if (!kkGorunur(el) && el._h) return;
  const h = rtHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function rtInit() {
  const st = document.createElement('style');
  st.textContent = '.rtb{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 6px;font-size:14px}.rtb small{color:var(--mute)}' +
    '.rtg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:6px 0 12px}.kkAl{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}.rtgk{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px 6px;border-radius:10px;border:1.5px solid var(--line);text-align:center;min-width:0}.rtgk b{font-size:10.5px}.rtgk small{font-size:10px;line-height:1.25;overflow-wrap:anywhere}.rtgk.bu{border:2.5px solid var(--acc);background:color-mix(in srgb,var(--acc) 22%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 25%,transparent)}.rtgk.ok{opacity:.5}.rtgk.b7:not(.bu){border-style:dashed;border-color:color-mix(in srgb,#d6a33a 60%,var(--line))}.rtgk em{position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-style:normal;font-size:8.5px;font-weight:800;letter-spacing:.5px;padding:0 5px;border-radius:6px;background:var(--acc);color:#fff;white-space:nowrap}.rtgk i{position:absolute;top:-6px;right:-3px;font-style:normal;font-size:11px;background:var(--acc);color:#fff;border-radius:8px;padding:0 4px}' +
    '.rtbar{position:relative;height:8px;border-radius:5px;background:var(--line);margin:10px 6px 14px}.rtbar>i{display:block;height:100%;border-radius:5px;background:var(--acc)}.rtbar span{position:absolute;top:50%;transform:translate(-50%,-50%);width:20px;height:20px;border-radius:50%;background:var(--card,#fff);border:2px solid var(--line);font-size:10px;font-weight:800;display:grid;place-items:center}.rtbar span.hz{border-color:var(--acc);color:var(--acc)}.rtbar span.ok{background:var(--acc);border-color:var(--acc);color:#fff}.rtbar.k{height:4px;margin:4px 0 0;grid-column:1/-1}' +
    '.rtnot{display:block;color:var(--mute);font-size:11px;margin:-4px 0 4px}.rth{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}.rthk{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:8px;font-size:13px}.rthk em{font-style:normal;font-weight:700}.rthk small{color:var(--mute);font-size:11px}.rthk i{font-style:normal;color:var(--acc);font-weight:800}.rthk.al{opacity:.55}';
  document.head.appendChild(st);
  rtDurum(); rtDonusKontrol(); rtYukselisIzle();
  window.renderStreak = rtSeritCiz;
  // yeni oyuna başlangıç hediyesi: hızlandırmalar
  if (!S.rtHediye) { S.rtHediye = 1; if ((S.lv.main || 1) <= 1) { cantaEkle('hz5', 5, false, true); cantaEkle('hz60', 1, false, true); cantaEkle('snd30', 1, false, true); setTimeout(function () { try { toast('🎁 ' + kkL('Başlangıç hediyesi çantanda: 5 × 5 dk ve 1 × 1 saat hızlandırma, 1 erzak sandığı', 'A starter gift is in your bag: 5 × 5 min and 1 × 1 hour speed-ups, 1 supply crate')); } catch (e) { } }, 4000); } }
  // sayaçlar: sefer, kart çağrısı, enerji, günlük görev
  if (typeof seferGonder === 'function') { const o = seferGonder; window.seferGonder = function () { const n0 = (S.sefer || []).length; const r = o.apply(this, arguments); if ((S.sefer || []).length > n0) rtSay('sef'); return r; }; }
  if (typeof komkCagir === 'function') { const o = komkCagir; window.komkCagir = function () { const n0 = (S.komk && S.komk.n) || 0; const r = o.apply(this, arguments); const n1 = (S.komk && S.komk.n) || 0; if (n1 > n0) rtSay('kart', n1 - n0); return r; }; }
  if (typeof enHarca === 'function') { const o = enHarca; window.enHarca = function (n) { const r = o.apply(this, arguments); if (r && n) rtSay('en', n); return r; }; }
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { rtDurum(); rtYukselisIzle(); rtCiz(); } catch (e) { } return r; }; }
  rtCiz();
}
