/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dönüş özeti (17.393)
   Erdal: "sen yokken" bilgisi tek ekranda olsun. En az 10 dakika ayrı kalınca açılır: üretim, savaşlar, biten işler, sıradaki baskın ve
   bekleyen bütün ödüller; ödüller tek "Hepsini al" düğmesiyle toplanır. Hem sayfa yeniden açılınca hem de telefon kilidinden ya da başka
   sekmeden dönünce çalışır. Veri window.offSummary'dedir (ana betik, ek.js kkOffSum, savunma.js). 10 dakikadan kısa ayrılıkta eski küçük
   satır kalır. Pencere açıkken başka pencere açmaz; açılış ekranı, eğitim ya da başka bir pencere varsa kapanmasını bekler.
   Yalnızca tanımlar içerir; dnsInit icerikInit içinden çağrılır. */

const DNS_EN_AZ = 6e5;
var dnsBekler = false, _dnsGizli = null, _dnsBit = [];
const DNS_R = [['w', 'odun', 'wood'], ['s', 'taş', 'stone'], ['f', 'yemek', 'food'], ['a', 'su', 'water'], ['i', 'demir', 'iron'], ['g', 'altın', 'gold']];

function dnsVar(o) { return !!(o && (o.gap || 0) >= DNS_EN_AZ); }
/* bekleyen ödüller: { i, ad, n, al } */
function dnsOduller() {
  const L = [], ek = function (f) { try { f(); } catch (e) { console.error('dnsOdul', e); } };
  ek(function () { if (rtGirisAlabilir()) L.push({ i: '🔥', ad: kkL('Günlük giriş ödülü', 'Daily login reward'), n: 1, al: rtGirisAl }); });
  ek(function () { const g = Math.floor(hznGuncel()); if ((S.lv.vergi || 0) > 0 && g >= 1) L.push({ i: '🏛️', ad: kkL('Vergi kasası: ', 'Tax vault: ') + fmt(g) + kkL(' altın', ' gold'), n: 1, al: hznTopla }); });
  ek(function () { const P = postaListe().filter(postaBekliyor); if (P.length) L.push({ i: '✉️', ad: kkL('Postadaki ödüller', 'Mail rewards'), n: P.length, al: function () { postaAl(P); } }); });
  ek(function () { const n = gsHazirB().length; if (n) L.push({ i: '📜', ad: kkL('Görev ödülleri', 'Quest rewards'), n: n, al: gsHepsiniAl }); });
  ek(function () { const B = dnsDq(); if (B.length) L.push({ i: '📋', ad: kkL('Günlük görevler', 'Daily quests'), n: B.length, al: function () { dnsDq().forEach(function (b) { b.click(); }); } }); });
  ek(function () { const n = tkHazir(); if (n) L.push({ i: '📅', ad: kkL('Etkinlik ödülleri', 'Event rewards'), n: n, al: function () { 'ghaymov'.split('').forEach(function (t) { for (let i = 0; i < 8; i++) try { tkAl(t, i); } catch (e) { } }); } }); });
  return L;
}
function dnsDq() { return Array.prototype.slice.call(document.querySelectorAll('#dq button[data-d]:not([disabled]):not(.hide)')); }
function dnsAnlik() { const o = { mc: S.mc || 0, ep: S.komk && S.komk.ep || 0, rel: S.rel || 0, cr: S.cr || 0, n: 0 }; DNS_R.forEach(function (r) { o[r[0]] = S[r[0]] || 0; }); try { const C = canta(); for (const k in C) if (typeof C[k] === 'number' && ESYA[k]) o.n += C[k]; } catch (e) { } return o; }
function dnsFark(a, b) {
  const p = [], d = function (k) { return Math.floor((b[k] || 0) - (a[k] || 0)); };
  DNS_R.slice().reverse().forEach(function (r) { if (d(r[0]) >= 1) p.push('<span><i class="ic ' + r[0] + '"></i> +' + fmt(d(r[0])) + '</span>'); });
  [['mc', '💎'], ['ep', '📜'], ['rel', '🏺'], ['cr', '👑']].forEach(function (x) { if (d(x[0]) >= 1) p.push('<span>' + x[1] + ' +' + fmt(d(x[0])) + '</span>'); });
  if (d('n') >= 1) p.push('<span>🎒 +' + d('n') + kkL(' eşya', ' items') + '</span>');
  return p.join('');
}
/* hepsini topla: tek tek bildirimler ve sesler susturulur, sonuç pencerede yazılır */
function dnsHepsiniAl() {
  const a = dnsAnlik(), t0 = window.toast, s0 = window.sfx; let n = 0;
  window.toast = function () { }; window.sfx = function () { };
  try { dnsOduller().forEach(function (x) { try { x.al(); n += x.n; } catch (e) { console.error('dnsAl', e); } }); } finally { window.toast = t0; window.sfx = s0; }
  try { sfx('win'); } catch (e) { } save(); render();
  return { n: n, h: dnsFark(a, dnsAnlik()) };
}
function dnsHtml(o, alindi) {
  const bol = function (i, ad, ic) { return ic ? '<section class="dnsB"><h4>' + i + ' ' + ad + '</h4>' + ic + '</section>' : ''; }, d = o.d || { w: o.dw, s: o.ds }, tic = o.tic || {};
  const ur = DNS_R.map(function (r) { const x = Math.floor((d[r[0]] || 0) + (o.dt ? 0 : tic[r[0]] || 0)); return x >= 1 ? '<span><i class="ic ' + r[0] + '"></i> +' + fmt(x) + '</span>' : ''; }).join('');
  const sv = [], bt = (o.done || []).slice();
  if (o.raidN) sv.push((o.raidWon === o.raidN ? '🛡️ ' : '💀 ') + kkL(o.raidN + ' baskın: ' + o.raidWon + ' püskürtüldü' + (o.raidN - o.raidWon ? ', ' + (o.raidN - o.raidWon) + ' yağma' : ''), o.raidN + (o.raidN > 1 ? ' raids: ' : ' raid: ') + o.raidWon + ' repelled' + (o.raidN - o.raidWon ? ', ' + (o.raidN - o.raidWon) + ' plundered' : '')) + (o.raidOl ? kkL(' · ölen ', ' · fallen ') + fmt(o.raidOl) : '') + (o.raidYr ? kkL(' · yaralı ', ' · wounded ') + fmt(o.raidYr) : ''));
  (o.ev || []).forEach(function (x) { x = String(x); (/^(🏆|💀|👹|⚔|🏚)/.test(x) ? sv : bt).push(x); });
  const li = function (L, mx) { return L.length ? '<ul>' + L.slice(0, mx).map(function (x) { return '<li>' + kkEsc(kkT(x)) + '</li>'; }).join('') + (L.length > mx ? '<li class="dnsF">' + kkL('ve ' + (L.length - mx) + ' tane daha', 'and ' + (L.length - mx) + ' more') + '</li>' : '') + '</ul>' : ''; };
  let h = '<div class="dns">' + bol('⚒️', kkL('Üretim', 'Production'), ur && '<div class="dnsU">' + ur + '</div>') + bol('⚔️', kkL('Savaşlar', 'Battles'), li(sv, 6)) + bol('🔨', kkL('Biten işler', 'Finished jobs'), li(bt, 6));
  if (!ur && !sv.length && !bt.length) h += '<p class="eff">' + kkL('Krallığın sakindi.', 'Your kingdom was quiet.') + '</p>';
  try { if (raidActive() && S.raidT) h += '<p class="eff dnsN">⚔️ ' + kkL('Sıradaki baskın: ', 'Next raid: ') + '<b>' + raidSaatYaz(S.draid ? S.draid.dl : S.raidT + raidUyari()) + '</b></p>'; } catch (e) { }
  if (alindi) h += bol('🎁', kkL(alindi.n + ' ödül alındı', alindi.n + ' rewards claimed'), '<div class="dnsU">' + (alindi.h || '✓') + '</div>') + '<div class="btns dnsA"><button data-dns="tamam">' + kkL('Tamam', 'OK') + '</button></div>';
  else {
    const O = dnsOduller();
    h += O.length ? bol('🎁', kkL('Bekleyen ödüller', 'Waiting rewards'), '<ul>' + O.map(function (x) { return '<li>' + x.i + ' ' + kkEsc(x.ad) + (x.n > 1 ? ' <b>×' + x.n + '</b>' : '') + '</li>'; }).join('') + '</ul>') + '<div class="btns dnsA"><button data-dns="al">🎁 ' + kkL('Hepsini al', 'Claim all') + '</button></div>'
      : '<div class="btns dnsA"><button data-dns="tamam">' + kkL('Tamam', 'OK') + '</button></div>';
  }
  return h + '</div>';
}
function dnsAc(alindi) {
  const o = window.offSummary; if (!o) return; dnsBekler = false;
  kkMAc('👋 ' + kkL('Sen yokken', 'While you were away') + (o.gap ? ' · ' + dur(o.gap) : ''), dnsHtml(o, alindi), function (e, b) {
    if (!b || !b.dataset.dns) return;
    if (b.dataset.dns === 'al') return dnsAc(dnsHepsiniAl());
    window.offSummary = null; kkMKapat();
  });
  const m = $('kkM'); if (m) m.classList.add('dnsM');
}
function dnsMesgul() {
  const h = document.documentElement;
  if (document.hidden || kkYeniOyun || !S || S.basla !== 1 || Date.now() < kkBoot + 500) return true;
  if (h.classList.contains('kkAcilis') || h.classList.contains('kkBaslaBek') || h.classList.contains('hudBol') || window.mapOpen || window.kkSahneAkt) return true;
  if (typeof turAcik === 'function' && turAcik()) return true; if (typeof turAkt !== 'undefined' && turAkt) return true;
  return !!document.querySelector('#kkM:not(.hide),#cagM:not(.hide),#frkM:not(.hide),.amodal:not(.hide),#postaKutu:not(.hide)');
}
function dnsTik() {
  if (!dnsBekler && dnsVar(window.offSummary) && !document.querySelector('#kkM.dnsM:not(.hide)')) dnsBekler = true;
  if (dnsBekler && !dnsMesgul()) { if (window.offSummary) dnsAc(); else dnsBekler = false; }
}
function dnsInit() {
  if (window._dnsInit) return; window._dnsInit = 1;
  const st = document.createElement('style');
  st.textContent = '.dns{display:flex;flex-direction:column;gap:8px}.dnsB{padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:rgba(120,90,50,.06)}.dnsB h4{margin:0 0 4px;font-size:14px}.dnsB ul{margin:0;padding:0;list-style:none;font-size:13px;line-height:1.5}.dnsF{color:var(--mute)}' +
    '.dnsU{display:flex;flex-wrap:wrap;gap:4px 14px;font-weight:700;font-size:13.5px}.dnsU span{white-space:nowrap}.dnsU .kkAltin{color:#8a6210!important;text-shadow:none!important}.dnsN{margin:0!important}.dnsA{position:sticky;bottom:-16px;margin:2px -16px -16px;padding:10px 16px 14px;background:var(--paper,var(--card));border-top:1px solid var(--line)}.dnsA button{flex:1;min-height:46px;font-size:15px}';
  document.head.appendChild(st);
  // ✕ ya da dışarı dokunuş da özeti bitirir; ödüller yerinde durur
  document.addEventListener('click', function () { setTimeout(function () { const m = $('kkM'); if (m && m.classList.contains('dnsM') && (m.classList.contains('hide') || !m.querySelector('.dns'))) { m.classList.remove('dnsM'); window.offSummary = null; } }, 0); }, true);
  // sekme arkadayken ya da telefon kilitliyken geçen süre
  const gizle = function () { _dnsGizli = dnsAnlik(); _dnsGizli.t = Date.now(); _dnsBit = []; };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return gizle();
    const g = _dnsGizli; _dnsGizli = null; if (!g || Date.now() - g.t < DNS_EN_AZ) return;
    setTimeout(function () { // önce arada kalan süre işlenir (advance, raidTick)
      const o = kkOffSum(), b = dnsAnlik(); o.gap = Date.now() - g.t; o.d = {}; o.dt = 1; DNS_R.forEach(function (r) { const x = b[r[0]] - g[r[0]]; if (x > 0) o.d[r[0]] = x; });
      o.done = (o.done || []).concat(_dnsBit); _dnsBit = [];
    }, 700);
  });
  setInterval(function () { try { dnsTik(); } catch (e) { console.error('dnsTik', e); } }, 700);
}
