/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Meclis ve Kanunname (17.215)
   Hanedanlık çağında açılan bina (ana betikte D.meclis, lock 6, ORDER ve fresh/load kayıtları).
   · Meclis kanun çıkarır: kalıcı devlet politikaları. Kanun yuvaları Meclis Sv 1, 5, 10, 15'te açılır (en çok 4).
   · Her kanunun bir kazancı ve bir bedeli vardır (toplam etki sıfıra yakın: oyun tarzını seçtirir, güç patlatmaz).
   · Boş yuvaya kanun koymak serbest; dolu yuvadaki kanunu değiştirmek ya da kaldırmak o yuvayı bekletir:
     bekleme Sv 1'de 24 saat, her seviye 1 saat kısalır, en az 6 saat (Sv 19 ve üstü).
   · Bir kanun yalnız bir yuvada olabilir. Etkiler kkBufSar ile kalıcı çarpan olarak, mutluluk happy() sarmalıyla eklenir.
   · Durum: S.mcl = { y: [kanun id | null ×4], t: [yuvanın değişebileceği zaman ×4] }.
   Yalnızca tanımlar; mclInit icerikInit içinden çağrılır. */

const MCL_CAG = 6, MCL_YUVA = [1, 5, 10, 15];
// b: kazançlar, m: bedeller ([kkBuf anahtarı, çarpan]); h: mutluluk
const MCL = {
  seferberlik: { i: '⚔️', n: ['Seferberlik kanunu', 'Mobilisation law'], b: [['guc', 1.08]], m: [['uretim', .95]] },
  timar: { i: '🐎', n: ['Tımar kanunu', 'Fief law'], b: [['egit', .88], ['guc', 1.03]], m: [['uretim', .94]] },
  akinci: { i: '💰', n: ['Akıncı kanunu', 'Raider law'], b: [['loot', 1.2]], m: [], h: -5 },
  bayindirlik: { i: '🏗️', n: ['Bayındırlık kanunu', 'Public works law'], b: [['insa', .9]], m: [['loot', .9]] },
  ilim: { i: '📚', n: ['İlim kanunu', 'Law of learning'], b: [['aras', .9]], m: [['guc', .96]] },
  toprak: { i: '🌾', n: ['Toprak kanunu', 'Land law'], b: [['f', 1.15], ['a', 1.15]], m: [['egit', 1.08]] },
  orman: { i: '🪵', n: ['Orman nizamnamesi', 'Forest code'], b: [['w', 1.15]], m: [['f', .93]] },
  maden: { i: '⛓️', n: ['Maden nizamnamesi', 'Mining code'], b: [['i', 1.15], ['s', 1.08]], m: [], h: -4 },
  esnaf: { i: '⚖️', n: ['Esnaf kanunu', 'Guild law'], b: [['uretim', 1.05]], m: [['guc', .96]] },
  sulh: { i: '🕊️', n: ['Sulh kanunu', 'Law of peace'], b: [['uretim', 1.06]], m: [['guc', .94]], h: 4 },
  adalet: { i: '🏛️', k: 'e-adalet', n: ['Adalet kanunu', 'Law of justice'], b: [], m: [['loot', .92]], h: 8 },
  talim: { i: '🛡️', n: ['Talim nizamı', 'Drill code'], b: [['egit', .85]], m: [['aras', 1.06]] }
};
function mcl() {
  if (!S.mcl || typeof S.mcl !== 'object') S.mcl = {};
  const M = S.mcl; if (!Array.isArray(M.y)) M.y = [null, null, null, null]; if (!Array.isArray(M.t)) M.t = [0, 0, 0, 0];
  return M;
}
function mclLv() { try { return S.lv.meclis || 0; } catch (e) { return 0; } }
function mclAcik() { try { return stg(S.lv) >= MCL_CAG; } catch (e) { return false; } }
function mclYuvaSay(l) { l = l == null ? mclLv() : l; return MCL_YUVA.filter(function (x) { return l >= x; }).length; }
function mclBekleSa(l) { l = l == null ? mclLv() : l; return Math.max(6, 25 - Math.max(1, l)); }
// yürürlükteki kanunlar (yuvası açık olanlar)
function mclEtkin() { if (typeof S === 'undefined' || !S || !S.mcl || !Array.isArray(S.mcl.y)) return []; const n = mclYuvaSay(); return S.mcl.y.slice(0, n).filter(function (k) { return k && MCL[k]; }); }
function mclBuf(k) {
  const L = mclEtkin(); if (!L.length) return 1; let x = 1;
  L.forEach(function (id) { const K = MCL[id]; K.b.concat(K.m).forEach(function (e) { const t = e[0]; if (t === k || (t === 'uretim' && k && k.length === 1 && 'wsfai'.indexOf(k) >= 0)) x *= e[1]; }); });
  return x;
}
function mclHappy(h) { let d = 0; mclEtkin().forEach(function (id) { d += MCL[id].h || 0; }); return h + d; }
function mclSar() {
  if (typeof happy !== 'function' || happy._mcl) return;
  const o = happy; const w = function () { const h = o.apply(this, arguments); const L = mclEtkin(); return L.length ? Math.max(0, Math.min(100, Math.round(mclHappy(h)))) : h; };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p];
  w._mcl = 1; try { happy = w; } catch (e) { window.happy = w; }
}
function mclMetin(K) {
  const L = [];
  K.b.forEach(function (x) { L.push('<span class="art">' + kkBufMetin(x[0], x[1]) + '</span>'); });
  if (K.h > 0) L.push('<span class="art">🙂 +' + K.h + '</span>');
  K.m.forEach(function (x) { L.push('<span class="eks">' + kkBufMetin(x[0], x[1]) + '</span>'); });
  if (K.h < 0) L.push('<span class="eks">🙂 ' + K.h + '</span>');
  return L.join(' · ');
}
function mclKalan(i) { const t = mcl().t[i] || 0; return Math.max(0, t - Date.now()); }
function mclSure(ms) { return typeof kkSure === 'function' ? kkSure(ms) : Math.ceil(ms / 60000) + kkL(' dk', ' min'); }
function mclKoy(i, id) {
  const M = mcl(); if (!mclAcik() || i >= mclYuvaSay()) return;
  if (id && !MCL[id]) return;
  const eski = M.y[i]; if (eski === id) return;
  if (eski && mclKalan(i) > 0) return toast(kkL('Bu yuva ', 'This seat can change in ') + mclSure(mclKalan(i)) + kkL(' sonra değişebilir', ''));
  if (id && M.y.indexOf(id) >= 0) return toast(kkL('Bu kanun zaten yürürlükte', 'This law is already in force'));
  M.y[i] = id || null;
  if (eski) M.t[i] = Date.now() + mclBekleSa() * 3600000; // yürürlükteki kanunu değiştirmek/kaldırmak yuvayı bekletir
  try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; } catch (e) { }
  if (id) try { kkOlay(MCL[id].i + ' ' + kkL('Meclis kanun çıkardı: ' + MCL[id].n[0], 'The council passed a law: ' + MCL[id].n[1])); } catch (e) { }
  try { sfx('tap'); } catch (e) { }
  save(); render(); mclCiz();
}
// kart içindeki yuva satırları
function mclKartHtml() {
  const l = mclLv(), n = mclYuvaSay(l), M = mcl();
  let h = '';
  for (let i = 0; i < MCL_YUVA.length; i++) {
    if (i >= n) { h += '<div class="mcly kap">🔒 <small>' + kkL('Meclis Sv ' + kkDe(MCL_YUVA[i]) + ' açılır', 'Opens at Council Lv ' + MCL_YUVA[i]) + '</small></div>'; continue; }
    const id = M.y[i], K = id && MCL[id], kal = mclKalan(i);
    h += '<div class="mcly" role="button" tabindex="0" data-mcy="' + i + '">' + (K ? '<span class="mcli">' + ikEmo(K.i, K.k) + '</span><span class="mclm"><b>' + kkL(K.n[0], K.n[1]) + '</b><small>' + mclMetin(K) + '</small></span>' : '<span class="mcli">➕</span><span class="mclm"><b>' + kkL('Boş yuva', 'Empty seat') + '</b><small>' + kkL('Kanun seç', 'Choose a law') + '</small></span>') + (K && kal > 0 ? '<small class="mclt">⏳ ' + mclSure(kal) + '</small>' : '') + '</div>';
  }
  return h;
}
function mclCiz() {
  const c = $('c-meclis'); if (!c) return;
  let d = $('mclD'); if (!d) { d = document.createElement('div'); d.id = 'mclD'; d.className = 'mcld'; d.addEventListener('click', function (e) { const r = e.target.closest('[data-mcy]'); if (r) { e.stopPropagation(); mclSecAc(+r.dataset.mcy); } }); d.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest('[data-mcy]'); if (r) { e.preventDefault(); e.stopPropagation(); mclSecAc(+r.dataset.mcy); } }); }
  const ef = $('ef-meclis'); if (ef && ef.nextElementSibling !== d) ef.after(d); else if (!ef && d.parentNode !== c) c.appendChild(d);
  const l = mclLv(); d.hidden = l < 1; if (l < 1) return;
  const h = mclKartHtml(); if (d._h !== h) { d._h = h; d.innerHTML = h; }
}
// kanun seçme penceresi
let _mclI = -1;
function mclSecHtml(i) {
  const M = mcl(), su = M.y[i], kal = su ? mclKalan(i) : 0;
  let h = '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Her kanunun bir kazancı, bir bedeli var. Boş yuvaya kanun koymak serbest; yürürlükteki kanunu değiştirince ya da kaldırınca bu yuva ' + mclBekleSa() + ' saat bekler (Meclis yükseldikçe kısalır, en az 6 saat).', 'Every law has a gain and a price. Filling an empty seat is free; changing or repealing a law in force locks this seat for ' + mclBekleSa() + ' hours (shorter as the Council grows, at least 6 hours).') + '</small></p>';
  if (kal > 0) h += '<p class="eff mclbek" style="margin:0 0 8px">⏳ ' + kkL('Bu yuva ', 'This seat can change in ') + mclSure(kal) + kkL(' sonra değişebilir.', '.') + '</p>';
  h += '<div class="mcll">' + Object.keys(MCL).map(function (id) {
    const K = MCL[id], on = su === id, baska = !on && M.y.indexOf(id) >= 0 && M.y.indexOf(id) < mclYuvaSay();
    const dis = on || baska || kal > 0;
    return '<div class="mclr' + (on ? ' on' : '') + '"><span class="mcli">' + ikEmo(K.i, K.k) + '</span><span class="mclm"><b>' + kkL(K.n[0], K.n[1]) + '</b><small>' + mclMetin(K) + '</small></span>' + (on ? '<span class="mclok">✓</span>' : '<button class="sm" data-mck="' + id + '"' + (dis ? ' disabled' : '') + '>' + (baska ? kkL('Yürürlükte', 'In force') : su ? kkL('Değiştir', 'Replace') : kkL('Çıkar', 'Pass')) + '</button>') + '</div>';
  }).join('') + '</div>';
  if (su) h += '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-mck="-"' + (kal > 0 ? ' disabled' : '') + '>' + kkL('Kanunu kaldır', 'Repeal the law') + '</button></div>';
  return h;
}
function mclSecAc(i) {
  if (!mclAcik() || i >= mclYuvaSay() || typeof kkMAc !== 'function') return;
  _mclI = i;
  kkMAc('🏛️ ' + kkL('Kanunname · ' + (i + 1) + '. yuva', 'Statute book · seat ' + (i + 1)), '<div id="mclv">' + mclSecHtml(i) + '</div>', function (e, b) {
    if (!b || !b.dataset.mck || b.disabled) return;
    const id = b.dataset.mck === '-' ? null : b.dataset.mck;
    mclKoy(_mclI, id); try { kkMKapat(); } catch (x) { }
  });
}
function mclInit() {
  if (typeof D === 'undefined' || !D.meclis) return;
  mcl();
  if (typeof EFX !== 'undefined') EFX.meclis = function (l) {
    const a = mclYuvaSay(l), b = mclYuvaSay(l + 1);
    return kkL('Kanun yuvası ' + a + (b > a ? ' → ' + b : '') + ' · değiştirme beklemesi ' + mclBekleSa(l) + ' sa' + (mclBekleSa(l + 1) < mclBekleSa(l) ? ' → ' + mclBekleSa(l + 1) + ' sa' : ''), 'Law seats ' + a + (b > a ? ' → ' + b : '') + ' · change cooldown ' + mclBekleSa(l) + ' h' + (mclBekleSa(l + 1) < mclBekleSa(l) ? ' → ' + mclBekleSa(l + 1) + ' h' : ''));
  };
  try { if (typeof BILGI !== 'undefined' && !BILGI.meclis) BILGI.meclis = function () { return [['Meclis', 'Council'], [[['Nasıl çalışır?', 'How does it work?'], ['Hanedanlık çağında açılır. Meclis kanun çıkarır: her kanun kalıcıdır, bir kazancı ve bir bedeli vardır (ör. Seferberlik: güç +%8, üretim −%5). Kartındaki yuvaya dokunup kanun seçersin.', 'Opens in the Dynasty age. The Council passes laws: each is permanent and has a gain and a price (e.g. Mobilisation: power +8%, output −5%). Tap a seat on its card to choose a law.']], [['Yuvalar', 'Seats'], ['Meclis Sv 1, 5, 10 ve 15’te birer kanun yuvası açılır (en çok 4). Bir kanun yalnız bir yuvada olabilir.', 'A law seat opens at Council Lv 1, 5, 10 and 15 (up to 4). A law can sit in one seat only.']], [['Değiştirme', 'Changing'], ['Boş yuvaya kanun koymak serbest. Yürürlükteki kanunu değiştirince ya da kaldırınca o yuva bekler: Sv 1’de 24 saat, her seviye 1 saat kısalır, en az 6 saat.', 'Filling an empty seat is free. Changing or repealing a law in force locks that seat: 24 hours at Lv 1, 1 hour shorter per level, at least 6 hours.']]]]; }; } catch (e) { }
  try { if (window.erDil && erDil.dict) { const d = { 'Meclis': 'Council' }; erDil.dict(d); } } catch (e) { }
  if (typeof kkBufSar === 'function') kkBufSar('mcl', mclBuf);
  mclSar();
  const st = document.createElement('style');
  st.textContent = ':root #c-meclis>.mcld{order:3;flex:1 0 100%;display:grid;gap:5px;margin:4px 0 2px}' +
    '.mcld .mcly,#mclv .mclr{display:flex;align-items:center;gap:9px;padding:6px 9px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--card,#fff) 85%,#c9a145 15%)}' +
    '.mcld .mcly{cursor:pointer}.mcld .mcly.kap{cursor:default;opacity:.65;background:none;border-style:dashed}.mcld .mcly:focus-visible{outline:2px solid var(--acc)}' +
    '.mcld .mcli,#mclv .mcli{font-size:19px;line-height:1}.mcld .mclm,#mclv .mclm{flex:1;min-width:0;display:flex;flex-direction:column}.mcld .mclm b,#mclv .mclm b{font-size:13.5px}' +
    '.mcld .mclm small,#mclv .mclm small{font-size:11.5px}.mcld .art,#mclv .art{color:#3C8A5A}.mcld .eks,#mclv .eks{color:#B5543C}.mcld .mclt{font-size:11px;color:var(--mute);white-space:nowrap}' +
    '#mclv .mcll{display:grid;gap:5px}#mclv .mclr.on{border-color:var(--acc)}#mclv .mclok{color:#3C8A5A;font-weight:800}#mclv .mclbek{color:#b07a10}';
  document.head.appendChild(st);
  if (typeof renderQ === 'function' && !renderQ._mcl) { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { mclCiz(); } catch (e) { } return r; }; renderQ._mcl = 1; }
  mclCiz();
  setInterval(function () { try { mclCiz(); } catch (e) { } }, 30000);
}
