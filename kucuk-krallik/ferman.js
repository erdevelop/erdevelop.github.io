/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kraliyet fermanları (17.12)
   Lord sekmesinde "Fermanlar" kartı (Kasaba çağından). Her gün 10 fermandan 3'ü önerilir (tarihe göre sabit),
   biri seçilir ve 8 saat geçerlidir. Her fermanın bir kazancı ve bir bedeli vardır (süreli çarpan: kkBufEkle;
   mutluluk etkisi happy() sarmalanarak eklenir). Günde bir ferman; yeni gün yeni üç seçenek.
   Durum: S.fer = { d: gün, k: ferman id | null, e: bitiş }. Yalnızca tanımlar; ferInit icerikInit içinden çağrılır. */

const FER = {
  seferberlik: { i: '⚔️', n: ['Seferberlik', 'Mobilisation'], b: [['guc', 1.1]], m: [['uretim', .95]] },
  bayindirlik: { i: '🏗️', n: ['Bayındırlık', 'Public works'], b: [['insa', .85]], m: [['loot', .9]] },
  ilim: { i: '📚', n: ['İlim fermanı', 'Edict of learning'], b: [['aras', .85]], m: [['guc', .95]] },
  talan: { i: '💰', n: ['Talan izni', 'Licence to plunder'], b: [['loot', 1.25]], m: [], h: -6 },
  senlik: { i: '🎉', n: ['Şenlik', 'Festivities'], b: [], m: [['uretim', .95]], h: 10 },
  orman: { i: '🪵', n: ['Orman ve ocak', 'Forest and quarry'], b: [['w', 1.25], ['s', 1.25]], m: [['f', .9]] },
  talim: { i: '🏹', n: ['Talim fermanı', 'Drill edict'], b: [['egit', .8]], m: [['uretim', .95]] },
  maden: { i: '⛓️', n: ['Maden fermanı', 'Mining edict'], b: [['i', 1.3]], m: [['a', .9]] },
  bereket: { i: '🌾', n: ['Bereket fermanı', 'Edict of plenty'], b: [['f', 1.2], ['a', 1.2]], m: [['loot', .9]] },
  baris: { i: '🕊️', n: ['Barış fermanı', 'Edict of peace'], b: [['uretim', 1.1]], m: [['guc', .9]], h: 4 }
};
const FER_DK = 480, FER_CAG = 2;
function fer() { const d = new Date().toDateString(); if (!S.fer || S.fer.d !== d) S.fer = { d: d, k: null, e: (S.fer && S.fer.e) || 0, ak: S.fer && S.fer.ak }; return S.fer; }
function ferAcik() { try { return stg(S.lv) >= FER_CAG; } catch (e) { return false; } }
function ferGunluk() {
  const d = new Date(), t = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), K = Object.keys(FER), L = [];
  let x = t * 2654435761 % 4294967296;
  while (L.length < 3) { x = (x * 1103515245 + 12345) % 2147483648; const k = K[x % K.length]; if (L.indexOf(k) < 0) L.push(k); }
  return L;
}
function ferEtkin() { const F = S.fer; if (!F) return null; const k = F.ak; return k && FER[k] && (F.e || 0) > Date.now() ? k : null; }
function ferMetin(f) {
  const L = [];
  f.b.forEach(function (x) { L.push('<span class="art">' + kkBufMetin(x[0], x[1]) + '</span>'); });
  if (f.h > 0) L.push('<span class="art">🙂 +' + f.h + '</span>');
  f.m.forEach(function (x) { L.push('<span class="eks">' + kkBufMetin(x[0], x[1]) + '</span>'); });
  if (f.h < 0) L.push('<span class="eks">🙂 ' + f.h + '</span>');
  return L.join(' · ');
}
function ferSec(k) {
  const F = fer(), f = FER[k]; if (!f || !ferAcik()) return;
  if (F.k) return toast(kkL('Bugünkü fermanını zaten yayımladın', 'You already issued today’s edict'));
  if (ferGunluk().indexOf(k) < 0) return;
  f.b.concat(f.m).forEach(function (x) { kkBufEkle(x[0], x[1], FER_DK, [f.i, 'Ferman: ' + f.n[0], 'Edict: ' + f.n[1]]); });
  F.k = k; F.ak = k; F.e = Date.now() + FER_DK * 60000;
  try { kkOlay(f.i + ' ' + kkL('Ferman yayımlandı: ' + f.n[0], 'Edict issued: ' + f.n[1])); } catch (e) { }
  if (typeof sfx === 'function') sfx('tap');
  save(); render(); ferCiz(true);
}
function ferHappy(h) { const k = ferEtkin(); return k && FER[k].h ? h + FER[k].h : h; }
function ferSar() {
  if (typeof happy !== 'function' || happy._fer) return;
  const o = happy; const w = function () { return Math.max(0, Math.min(100, Math.round(ferHappy(o.apply(this, arguments))))); }; w._fer = 1;
  try { happy = w; } catch (e) { window.happy = w; }
}
function ferHtml() {
  let h = '<div class="top"><h3>' + kartIk('ferman', '📜') + ' ' + kkL('Kraliyet fermanları', 'Royal edicts') + '</h3>';
  if (!ferAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Kasaba çağında açılır.', 'Opens in the Town age.') + '</p>';
  const F = fer(), et = ferEtkin();
  h += '<span class="lv">' + (et ? tm(Math.max(0, (F.e - Date.now()) / 1000)) : kkL('bugün seçilmedi', 'none today')) + '</span></div>';
  if (et) h += '<p class="eff fera"><b>' + ikEmo(FER[et].i) + ' ' + kkL(FER[et].n[0], FER[et].n[1]) + '</b><br>' + ferMetin(FER[et]) + '</p>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + (F.k ? kkL('Yarın üç yeni ferman önerilecek.', 'Three new edicts tomorrow.') : kkL('Günde bir ferman yayımlarsın; 8 saat geçerli. Her fermanın bir kazancı, bir bedeli var.', 'Issue one edict a day; it lasts 8 hours. Every edict has a gain and a price.')) + '</small></p>';
  h += '<div class="ferl">' + ferGunluk().map(function (k) {
    const f = FER[k], on = F.k === k;
    return '<div class="ferr' + (on ? ' on' : '') + '"><span class="feri">' + ikEmo(f.i) + '</span><span class="ferm"><b>' + kkL(f.n[0], f.n[1]) + '</b><small>' + ferMetin(f) + '</small></span>' + (F.k ? (on ? '<span class="ferok">✓</span>' : '') : '<button class="sm" data-fer="' + k + '">' + kkL('Yayımla', 'Issue') + '</button>') + '</div>';
  }).join('') + '</div>';
  return h;
}
function ferCiz(zorla) { const el = $('ferv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkKartYaz('ferv', ferHtml(), true); }
function ferInit() {
  const st = document.createElement('style');
  st.textContent = '#ferv .ferl{display:grid;gap:5px}#ferv .ferr{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--line);border-radius:10px}#ferv .ferr.on{border-color:var(--acc)}#ferv .feri{font-size:20px}#ferv .ferm{flex:1;display:flex;flex-direction:column}#ferv .ferm small{font-size:12px}#ferv .art{color:#3C8A5A}#ferv .eks{color:#B5543C}#ferv .fera{margin:0 0 6px}#ferv .ferok{color:#3C8A5A;font-weight:700}';
  document.head.appendChild(st);
  ferSar();
  setTimeout(function () {
    kkKartKur('ferv', function () { const p = $('p-l'); return p && ($('hanv') || null); }, function (y, a) { y.before(a); }, function (b) { if (b.dataset.fer) ferSec(b.dataset.fer); }, ferCiz, 0);
  }, 500);
  setInterval(function () { try { ferCiz(false); } catch (e) { } }, 5000);
}
