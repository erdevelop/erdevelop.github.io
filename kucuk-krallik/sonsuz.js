/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sonsuz araştırma (17.215)
   Hanedanlık çağında Araştırma sekmesinin sonunda "Sonsuz araştırma" kartı. Dört sınırsız satır:
   Bereket (üretim), Savaş sanatı (güç), Mimari ustalık (yapım hızı), Yağma bilgisi (ganimet). Her seviye +%1.
   · Bedel: altın = 5 dk'lık üretimin altın değeri × 1,15^seviye (sınırsız büyür; altın deposu yok).
     Odun/taş/demir = 1 saatlik üretim × 1,15^seviye, en çok deponun %60'ı.
   · Süre: 4 saat × 1,08^seviye, en çok 48 saat; araştırma hızı etkileri geçerli. Aynı anda bir sonsuz araştırma;
     normal araştırma sırasını kullanmaz.
   · Etkiler kkBufSar ile kalıcı çarpan (yapım için süre çarpanı 1/(1+%1·sv)).
   · Durum: S.snz = { lv: {u,g,y,l}, k: süren satır | null, e: bitiş }.
   Yalnızca tanımlar; snzInit icerikInit içinden çağrılır. */

const SNZ_CAG = 6, SNZ_ART = .01, SNZ_KAT = 1.15;
const SNZ = [
  { k: 'u', i: '🌾', n: ['Bereket', 'Abundance'], b: 'uretim', d: ['üretim', 'output'] },
  { k: 'g', i: '⚔️', n: ['Savaş sanatı', 'Art of war'], b: 'guc', d: ['savaş gücü', 'battle power'] },
  { k: 'y', i: '🔨', n: ['Mimari ustalık', 'Master architecture'], b: 'insa', d: ['yapım hızı', 'building speed'] },
  { k: 'l', i: '💰', n: ['Yağma bilgisi', 'Plunder lore'], b: 'loot', d: ['ganimet', 'loot'] }
];
function snz() {
  if (!S.snz || typeof S.snz !== 'object') S.snz = {};
  const Z = S.snz; if (!Z.lv || typeof Z.lv !== 'object') Z.lv = {}; SNZ.forEach(function (x) { if (!(Z.lv[x.k] >= 0)) Z.lv[x.k] = 0; });
  return Z;
}
function snzAcik() { try { return stg(S.lv) >= SNZ_CAG; } catch (e) { return false; } }
function snzLv(k) { return (S.snz && S.snz.lv && S.snz.lv[k]) || 0; }
function snzBuf(k) {
  if (typeof S === 'undefined' || !S || !S.snz || !S.snz.lv) return 1; let x = 1;
  SNZ.forEach(function (R) {
    const l = S.snz.lv[R.k] || 0; if (!l) return;
    if (R.b === 'insa') { if (k === 'insa') x *= 1 / (1 + SNZ_ART * l); return; }
    if (R.b === k || (R.b === 'uretim' && k && k.length === 1 && 'wsfai'.indexOf(k) >= 0)) x *= 1 + SNZ_ART * l;
  });
  return x;
}
let _snzUrt = null;
function snzUrt() {
  const now = Date.now();
  if (!_snzUrt || now - _snzUrt.t > 3000) { let P = {}, C = 0, G = 0; try { P = prod(S.lv); C = cap(S.lv); G = kkOdulHiz('g'); } catch (e) { } _snzUrt = { t: now, P: P, C: C, G: G }; }
  return _snzUrt;
}
function snzBedel(k) {
  const l = snzLv(k), m = Math.pow(SNZ_KAT, l), U = snzUrt(), o = {};
  o.g = Math.max(1000, Math.round(U.G * 300 * m / 100) * 100);
  ['w', 's', 'i'].forEach(function (r) { const p = U.P[r] || 0; if (p > 0) o[r] = Math.max(100, Math.round(Math.min(U.C * .6, p * 3600 * m) / 100) * 100); });
  return o;
}
function snzSure(k) { return Math.round(Math.min(48 * 3600, 4 * 3600 * Math.pow(1.08, snzLv(k))) * (typeof kkSureCarp === 'function' ? kkSureCarp('aras') : 1) / (typeof iseCarp==='function'?iseCarp('sonsuz'):1)); }
function snzYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function snzBedelYaz(c) { return Object.keys(c).map(function (r) { return '<span class="' + ((S[r] || 0) < c[r] ? 'snzyok' : '') + '"><i class="ic ' + r + '"></i> ' + fmt(c[r]) + '</span>'; }).join(' '); }
function snzBasla(k) {
  const Z = snz(); if (!snzAcik() || Z.k) return;
  if (!SNZ.some(function (x) { return x.k === k; })) return;
  const c = snzBedel(k); if (!snzYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r];
  Z.k = k; Z.e = Date.now() + snzSure(k) * 1000;
  try { sfx('tap'); } catch (e) { }
  save(); render(); snzCiz(true);
}
function snzTick() {
  const Z = S.snz; if (!Z || !Z.k || Date.now() < (Z.e || 0)) return;
  const R = SNZ.find(function (x) { return x.k === Z.k; }); Z.lv[Z.k] = (Z.lv[Z.k] || 0) + 1; Z.k = null; Z.e = 0;
  try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; } catch (e) { }
  if (R) try { kkOlay(R.i + ' ' + kkL('Sonsuz araştırma: ' + R.n[0] + ' Sv ' + Z.lv[R.k], 'Endless research: ' + R.n[1] + ' Lv ' + Z.lv[R.k])); } catch (e) { }
  try { save(); render(); } catch (e) { } snzCiz(true);
}
function snzHtml() {
  let h = '<div class="top"><h3>' + kartIk('sonsuz', '♾️') + ' ' + kkL('Sonsuz araştırma', 'Endless research') + '</h3>';
  if (!snzAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Hanedanlık çağında açılır: dört sınırsız araştırma, her seviye +%1.', 'Opens in the Dynasty age: four endless researches, +1% per level.') + '</p>';
  const Z = snz();
  h += '<span class="lv">' + (Z.k ? '⏳ ' + tm(Math.max(0, ((Z.e || 0) - Date.now()) / 1000)) : kkL('boşta', 'idle')) + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Seviye sınırı yok; her seviye +%1, bedeli her seviyede ×1,15 artar. Aynı anda bir sonsuz araştırma, normal araştırma sırasından ayrı.', 'No level cap; each level is +1% and its cost rises ×1.15 per level. One endless research at a time, separate from the normal research queue.') + '</small></p>';
  h += '<div class="snzl">' + SNZ.map(function (R) {
    const l = Z.lv[R.k] || 0, sur = Z.k === R.k, c = snzBedel(R.k);
    return '<div class="snzr' + (sur ? ' on' : '') + '"><span class="snzi">' + ikEmo(R.i) + '</span><span class="snzm"><b>' + kkL(R.n[0], R.n[1]) + ' <em>' + kkL('Sv ', 'Lv ') + l + '</em></b><small>' + kkL(R.d[0], R.d[1]) + ' +%' + l + ' → +%' + (l + 1) + '</small>' +
      (sur ? '' : '<small class="snzc">' + snzBedelYaz(c) + ' <span>⏱ ' + tm(snzSure(R.k)) + '</span></small>') + '</span>' +
      (sur ? '<span class="snzok">⏳</span>' : '<button class="sm" data-snz="' + R.k + '"' + (Z.k || !snzYeter(c) ? ' disabled' : '') + '>' + kkL('Araştır', 'Research') + '</button>') + '</div>';
  }).join('') + '</div>';
  return h;
}
function snzCiz(zorla) { const el = $('snzv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkKartYaz('snzv', snzHtml(), true); }
function snzInit() {
  snz();
  if (typeof kkBufSar === 'function') kkBufSar('snz', snzBuf);
  const st = document.createElement('style');
  st.textContent = '#snzv .snzl{display:grid;gap:5px}#snzv .snzr{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--line);border-radius:10px}#snzv .snzr.on{border-color:var(--acc)}' +
    '#snzv .snzi{font-size:20px}#snzv .snzm{flex:1;min-width:0;display:flex;flex-direction:column}#snzv .snzm em{font-style:normal;color:var(--mute);font-size:12px}#snzv .snzm small{font-size:12px}' +
    '#snzv .snzc{color:var(--mute);display:flex;flex-wrap:wrap;gap:2px 8px}#snzv .snzc .snzyok{color:#B5543C}#snzv .snzok{font-size:18px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('snzv', function () { return $('list4'); }, function (y, a) { y.after(a); a.style.marginTop = '12px'; }, function (b) { if (b.dataset.snz) snzBasla(b.dataset.snz); }, snzCiz, 0);
  }, 600);
  setInterval(function () { try { snzTick(); snzCiz(false); } catch (e) { } }, 2000);
}
