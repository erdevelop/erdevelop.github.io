/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Köy süsleri (17.14; 17.23 resimli: kucuk-krallik/sus/<id>.webp)
   Binalar sekmesinin sonunda "Köy süsleri" kartı. 8 süs (çiçek tarhı, fener, sancak direği, çeşme, heykel, bahçe,
   taş kemer, anıt taşı) altın ve taşla bir kez alınır, köy sahnesinde kendi yerinde görünür ve mutluluğa eklenir
   (her biri +1…+3, toplam en çok +14; happy() sarmalanarak). Süs sahnede gizlenebilir, etkisi sürer.
   Durum: S.sus = { v: {id: 1}, g: {id: 1 gizli} }. Yalnızca tanımlar; susInit icerikInit içinden çağrılır. */

const SUS = [
  { id: 'cicek', w: 30, i: '🌷', n: ['Çiçek tarhı', 'Flower bed'], h: 1, c: { g: 1000, s: 300 }, dk: 60, xy: [232, 238] },
  { id: 'fener', w: 36, i: '🏮', n: ['Sokak feneri', 'Street lantern'], h: 1, c: { g: 2000, s: 400, i: 150 }, dk: 120, xy: [300, 212] },
  { id: 'sancak', w: 42, i: '🚩', n: ['Sancak direği', 'Banner pole'], h: 2, c: { g: 3500, w: 1000 }, dk: 180, xy: [300, 150] },
  { id: 'cesme', w: 38, i: '⛲', n: ['Çeşme', 'Fountain'], h: 2, c: { g: 6000, s: 2000 }, dk: 300, xy: [258, 262] },
  { id: 'heykel', w: 38, i: '🗿', n: ['Kahraman heykeli', 'Hero statue'], h: 2, c: { g: 10000, s: 3000 }, dk: 540, xy: [382, 246] },
  { id: 'bahce', w: 46, i: '🌳', n: ['Kraliyet bahçesi', 'Royal garden'], h: 2, c: { g: 8000, w: 2500, f: 1500 }, dk: 420, xy: [198, 302] },
  { id: 'kemer', w: 40, i: '🏛️', n: ['Taş kemer', 'Stone arch'], h: 2, c: { g: 18000, s: 4500 }, dk: 720, xy: [282, 300] },
  { id: 'anit', w: 36, i: '🪨', n: ['Anıt taşı', 'Memorial stone'], h: 2, c: { g: 25000, s: 6000, i: 1000 }, dk: 960, xy: [380, 292] }
];
function sus() { if (!S.sus || typeof S.sus !== 'object') S.sus = { v: {}, g: {} }; if (!S.sus.v) S.sus.v = {}; if (!S.sus.g) S.sus.g = {}; return S.sus; }
function susMutlu() { if (typeof S === 'undefined' || !S || !S.sus) return 0; let h = 0; let sn = 0; SUS.forEach(function (x) { if (S.sus.v[x.id]) { if (x.sn) sn += x.h; else h += x.h; } }); return Math.min(14, h) + sn; } // 17.370: şenlik süsleri 14 sınırının üstüne +1
/* 17.381 (Erdal: "çok ucuz, 10 dakikada yarısı açıldı"): altın sabit (1.000 … 25.000, çağla değişmez), öbür kaynaklar dk dakikalık
   üretim (1 … 16 saat), en az c. Depo sınırının %90'ını aşmaz ki alınamaz hâle gelmesin. */
function susBedel(x) {
  if (!x.c) return {};
  const u = typeof kkUretBedel === 'function' ? kkUretBedel(x.c, x.dk) : x.c, o = {}; let mx = Infinity;
  try { mx = Math.floor(cap(S.lv) * .9 / 10) * 10; } catch (e) { }
  for (const r in x.c) o[r] = r === 'g' ? x.c.g : Math.min(mx, u[r]);
  return o;
}
function susYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
// 17.292: "Al" basılamıyorsa dokununca ne kadar eksik olduğu söylenir (data-kilit)
const SUS_RN = { w: ['odun', 'wood'], s: ['taş', 'stone'], i: ['demir', 'iron'], f: ['yemek', 'food'], a: ['su', 'water'], g: ['altın', 'gold'] };
function susEksik(c) { const L = []; for (const r in c) { const e = Math.ceil(c[r] - (S[r] || 0)); if (e > 0) L.push(fmt(e) + ' ' + kkL((SUS_RN[r] || [r])[0], (SUS_RN[r] || [r, r])[1])); } return kkL('Yetmiyor: ', 'Not enough: ') + L.join(', ') + kkL(' eksik', ' missing'); }
function susAl(id) {
  const x = SUS.find(function (y) { return y.id === id; }), M = sus(); if (!x || x.sn || M.v[id]) return;
  const c = susBedel(x); if (!susYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r]; M.v[id] = 1;
  toast(x.i + ' ' + kkL(x.n[0] + ' köye yerleşti · mutluluk +' + x.h, x.n[1] + ' placed in the village · happiness +' + x.h));
  if (typeof sfx === 'function') sfx('coin'); save(); render(); susSahne(); susCiz(true);
}
function susGizle(id) { const M = sus(); if (!M.v[id]) return; if (id.indexOf('sn') === 0) M.sn = M.sn === id ? '' : id; /* 17.370: şenlik süsleri tek yeri paylaşır */ else if (M.g[id]) delete M.g[id]; else M.g[id] = 1; save(); susSahne(); susCiz(true); }
function susSar() {
  if (typeof happy !== 'function' || happy._sus) return;
  const o = happy; const w = function () { return Math.max(0, Math.min(100, Math.round(o.apply(this, arguments) + susMutlu()))); };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p]; w._sus = 1;
  try { happy = w; } catch (e) { window.happy = w; }
}
// sahnede çizim (17.23: resim; sahne 460×330, w = sahnedeki genişlik, resmin altı xy'ye oturur)
function susRes(x) { return 'kucuk-krallik/sus/' + x.id + '.webp?v=1'; }
function susSahne() {
  const sv = document.querySelector('svg.scene'); if (!sv || typeof S === 'undefined' || !S) return;
  let g = $('kksus'); const NS = 'http://www.w3.org/2000/svg';
  if (!g) { g = document.createElementNS(NS, 'g'); g.id = 'kksus'; g.setAttribute('pointer-events', 'none'); const ref = $('kkhalk') || $('workers') || $('fx') || null; sv.insertBefore(g, ref && ref.parentNode === sv ? ref : null); }
  const M = sus(), h = SUS.filter(function (x) { return M.v[x.id] && !M.g[x.id] && (!x.sn || M.sn === x.id); }).sort(function (a, b) { return a.xy[1] - b.xy[1]; }).map(function (x) {  const q = x.sn ? SNL_YER : typeof KI_SUS !== 'undefined' && KI_SUS[x.id] ? KI_SUS[x.id] : typeof kiOl === 'function' ? kiOl(x.xy) : x.xy; return '<g transform="translate(' + q[0] + ' ' + q[1] + ')"><ellipse cx="0" cy="-1" rx="' + (x.w * .4).toFixed(1) + '" ry="' + (x.w * .1).toFixed(1) + '" fill="rgba(30,18,8,.28)"/>' + (x.id === 'sancak' ? '<svg class="kiKare" data-n="12" x="' + (-x.w / 2) + '" y="' + (-x.w * .98).toFixed(1) + '" width="' + x.w + '" height="' + x.w + '" viewBox="0 0 256 256" overflow="hidden"><image href="kucuk-krallik/sus/sancak-kare.webp?v=1" x="0" y="0" width="3072" height="256"/></svg>' /* 17.84: flama dalgalanır (12 karelik şerit, koy.js kiSuTik değiştirir) */ : x.sn && !kkResVar(susRes(x)) ? '<text text-anchor="middle" y="-4" font-size="' + (x.w * .8) + '">' + x.i + '</text>' : '<image href="' + susRes(x) + '" x="' + (-x.w / 2) + '" y="' + (-x.w * .98).toFixed(1) + '" width="' + x.w + '" height="' + x.w + '"/>') + '</g>'; }).join('');
  if (g._h !== h) { g._h = h; g.innerHTML = h; }
}
// 17.370: şenlik süsü satırı (satın alınmaz, şenlikte 250 ⭐ ile gelir; şenlik alanında aynı anda biri durur)
function susSnHtml(x, M, v) {
  const u = susRes(x), e = snEt(x.sn);
  return '<div class="susr' + (v ? ' var' : '') + '">' + (kkResVar(u) ? '<img class="susi" src="' + u + '" alt="' + x.i + '" width="38" height="38">' : '<span class="susi" style="font-size:28px;line-height:38px;text-align:center">' + x.i + '</span>') + '<span class="susm"><b>' + kkL(x.n[0], x.n[1]) + '</b><small>🙂 +' + x.h + ' · ' + kkEsc(kkL(e.n[0], e.n[1])) + (v ? '' : ' 250⭐') + '</small></span>' +
    (v ? '<button class="sm g" data-sug="' + x.id + '">' + (M.sn === x.id ? '✓ ' + kkL('Köyde', 'Placed') : kkL('Yerleştir', 'Place')) + '</button>' : '🔒') + '</div>';
}
function susHtml() {
  const M = sus(), toplam = susMutlu(), say = Object.keys(M.v).length;
  let h = '<div class="top"><h3>' + kartIk('sus', '🌷') + ' ' + kkL('Köy süsleri', 'Village decorations') + '</h3><span class="lv">' + say + ' / ' + SUS.length + ' · 🙂 +' + toplam + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Her süs köy sahnesinde görünür ve mutluluğu kalıcı artırır (en çok +14; şenlik süsleri ayrıca +1). Şenlik süslerinden aynı anda biri köyde durur. Mutluluk üretimi ve köylü doğumunu hızlandırır.', 'Each decoration shows in the village scene and permanently raises happiness (up to +14; festival decorations add +1 each). One festival decoration stands in the village at a time. Happiness speeds up output and villager births.') + '</small></p>';
  h += '<div class="susl">' + SUS.map(function (x) {
    const var_ = M.v[x.id]; if (x.sn) return susSnHtml(x, M, var_); const c = susBedel(x);
    return '<div class="susr' + (var_ ? ' var' : '') + '"><img class="susi" src="' + susRes(x) + '" alt="' + x.i + '" width="38" height="38" loading="lazy"><span class="susm"><b>' + kkL(x.n[0], x.n[1]) + '</b><small>🙂 +' + x.h + (var_ ? '' : ' · ' + Object.keys(c).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(c[r]); }).join(' · ')) + '</small></span>' +
      (var_ ? '<button class="sm g" data-sug="' + x.id + '" title="' + kkEsc(kkL('Sahnede göster / gizle', 'Show / hide in the scene')) + '">' + (M.g[x.id] ? '👁️‍🗨️' : '👁️') + '</button>' : '<button class="sm" data-sua="' + x.id + '"' + (susYeter(c) ? '' : ' disabled data-kilit="' + kkEsc(susEksik(c)) + '"') + '>' + kkL('Al', 'Buy') + '</button>') + '</div>';
  }).join('') + '</div>';
  return h;
}
function susCiz(zorla) { const el = $('susv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkYaz(el, susHtml()); }
function susInit() {
  const st = document.createElement('style');
  st.textContent = '#susv .susl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:5px}#susv .susr{display:flex;align-items:center;gap:7px;padding:6px 7px;border:1px solid var(--line);border-radius:10px}#susv .susr.var{border-color:#3C8A5A}#susv .susi{width:38px;height:38px;flex:none;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}#susv .susr:not(.var) .susi{opacity:.75}#susv .susm{flex:1;display:flex;flex-direction:column;min-width:0}#susv .susm b{font-size:13px}#susv .susm small{font-size:11px;color:var(--mute)}@media (max-width:360px){#susv .susl{grid-template-columns:1fr}}';
  document.head.appendChild(st);
  susSar();
  setTimeout(function () {
    kkKartKur('susv', function () { return $('p-b'); }, function (y, a) { y.appendChild(a); }, function (b) { if (b.dataset.sua) susAl(b.dataset.sua); else if (b.dataset.sug) susGizle(b.dataset.sug); }, susCiz, 0);
  }, 900);
  setTimeout(susSahne, 1500);
  setInterval(function () { try { susCiz(false); susSahne(); } catch (e) { } }, 4000);
}
