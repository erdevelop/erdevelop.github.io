/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Köy süsleri (17.14)
   Binalar sekmesinin sonunda "Köy süsleri" kartı. 8 süs (çiçek tarhı, fener, sancak direği, çeşme, heykel, bahçe,
   taş kemer, anıt taşı) altın ve taşla bir kez alınır, köy sahnesinde kendi yerinde görünür ve mutluluğa eklenir
   (her biri +1…+3, toplam en çok +14; happy() sarmalanarak). Süs sahnede gizlenebilir, etkisi sürer.
   Durum: S.sus = { v: {id: 1}, g: {id: 1 gizli} }. Yalnızca tanımlar; susInit icerikInit içinden çağrılır. */

const SUS = [
  { id: 'cicek', i: '🌷', n: ['Çiçek tarhı', 'Flower bed'], h: 1, c: { g: 40, s: 60 }, xy: [232, 238] },
  { id: 'fener', i: '🏮', n: ['Sokak feneri', 'Street lantern'], h: 1, c: { g: 70, s: 80, i: 30 }, xy: [300, 212] },
  { id: 'sancak', i: '🚩', n: ['Sancak direği', 'Banner pole'], h: 2, c: { g: 120, w: 200 }, xy: [300, 150] },
  { id: 'cesme', i: '⛲', n: ['Çeşme', 'Fountain'], h: 2, c: { g: 200, s: 400 }, xy: [258, 262] },
  { id: 'heykel', i: '🗿', n: ['Kahraman heykeli', 'Hero statue'], h: 2, c: { g: 300, s: 600 }, xy: [382, 246] },
  { id: 'bahce', i: '🌳', n: ['Kraliyet bahçesi', 'Royal garden'], h: 2, c: { g: 260, w: 500, f: 300 }, xy: [198, 302] },
  { id: 'kemer', i: '🏛️', n: ['Taş kemer', 'Stone arch'], h: 2, c: { g: 450, s: 900 }, xy: [268, 292] },
  { id: 'anit', i: '🪨', n: ['Anıt taşı', 'Memorial stone'], h: 2, c: { g: 600, s: 1200, i: 200 }, xy: [380, 292] }
];
function sus() { if (!S.sus || typeof S.sus !== 'object') S.sus = { v: {}, g: {} }; if (!S.sus.v) S.sus.v = {}; if (!S.sus.g) S.sus.g = {}; return S.sus; }
function susMutlu() { if (typeof S === 'undefined' || !S || !S.sus) return 0; let h = 0; SUS.forEach(function (x) { if (S.sus.v[x.id]) h += x.h; }); return Math.min(14, h); }
function susBedel(x) { const m = typeof kkAskBedel === 'function' ? kkAskBedel() : 1, o = {}; for (const r in x.c) o[r] = Math.round(x.c[r] * m); return o; }
function susYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function susAl(id) {
  const x = SUS.find(function (y) { return y.id === id; }), M = sus(); if (!x || M.v[id]) return;
  const c = susBedel(x); if (!susYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r]; M.v[id] = 1;
  toast(x.i + ' ' + kkL(x.n[0] + ' köye yerleşti · mutluluk +' + x.h, x.n[1] + ' placed in the village · happiness +' + x.h));
  if (typeof sfx === 'function') sfx('coin'); save(); render(); susSahne(); susCiz(true);
}
function susGizle(id) { const M = sus(); if (!M.v[id]) return; if (M.g[id]) delete M.g[id]; else M.g[id] = 1; save(); susSahne(); susCiz(true); }
function susSar() {
  if (typeof happy !== 'function' || happy._sus) return;
  const o = happy; const w = function () { return Math.max(0, Math.min(100, Math.round(o.apply(this, arguments) + susMutlu()))); };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p]; w._sus = 1;
  try { happy = w; } catch (e) { window.happy = w; }
}
// sahnede çizim (basit SVG; sahne 460×330)
const SUS_SVG = {
  cicek: '<ellipse rx="11" ry="4" fill="#5b7a34" stroke="#3d5422" stroke-width=".6"/><circle cx="-6" cy="-1.5" r="1.8" fill="#e05a6a"/><circle cx="-2" cy="-2.6" r="1.8" fill="#f2c94c"/><circle cx="2.5" cy="-1.8" r="1.8" fill="#c070d0"/><circle cx="6.5" cy="-1.2" r="1.8" fill="#e05a6a"/><circle cx="0" cy=".6" r="1.6" fill="#fff3c4"/>',
  fener: '<rect x="-.7" y="-20" width="1.4" height="20" fill="#3a2f28"/><path d="M-3,-24 h6 l-1,5 h-4 z" fill="#f6d36b" stroke="#3a2f28" stroke-width=".7"/><circle cy="-21.5" r="5" fill="#ffd56b" opacity=".25"/><ellipse rx="3" ry="1" fill="rgba(30,18,8,.35)"/>',
  sancak: '<ellipse rx="3" ry="1" fill="rgba(30,18,8,.35)"/><rect x="-.8" y="-34" width="1.6" height="34" fill="#5a4028"/><path d="M.8,-33 h11 l-3,4 l3,4 h-11 z" fill="#a8322c" stroke="#5a1c18" stroke-width=".5"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="M.8,-33 h11 l-3,4 l3,4 h-11 z;M.8,-33 h10 l-2,4.5 l3,3.5 h-11 z;M.8,-33 h11 l-3,4 l3,4 h-11 z"/></path><circle cy="-35" r="1.3" fill="#d4af37"/>',
  cesme: '<ellipse rx="12" ry="4.5" fill="#8d8a84" stroke="#5c5954" stroke-width=".7"/><ellipse cy="-.6" rx="9.5" ry="3.2" fill="#5fa3d0"/><rect x="-1.4" y="-9" width="2.8" height="8" fill="#a19d96"/><ellipse cy="-9" rx="4" ry="1.4" fill="#8d8a84"/><path d="M0,-10 q-3,-4 -5,1 M0,-10 q3,-4 5,1" stroke="#9fd0f0" stroke-width=".8" fill="none"><animate attributeName="opacity" dur="1.4s" repeatCount="indefinite" values="1;.5;1"/></path>',
  heykel: '<ellipse rx="7" ry="2.2" fill="rgba(30,18,8,.35)"/><rect x="-5" y="-6" width="10" height="6" fill="#9a958c" stroke="#5c5954" stroke-width=".6"/><path d="M-2.2,-6 L-1.8,-14 Q-2.6,-18 -1.2,-19 L1.2,-19 Q2.6,-18 1.8,-14 L2.2,-6 Z" fill="#b8b2a6" stroke="#6b665e" stroke-width=".5"/><circle cy="-21" r="2" fill="#b8b2a6" stroke="#6b665e" stroke-width=".5"/><path d="M2,-17 L7,-25" stroke="#8c877e" stroke-width="1.1" stroke-linecap="round"/>',
  bahce: '<ellipse rx="14" ry="4" fill="#6c8a3e"/><circle cx="-8" cy="-6" r="4.5" fill="#3f6b2c" stroke="#2c4c1f" stroke-width=".5"/><rect x="-8.5" y="-2" width="1" height="2.5" fill="#5a4028"/><circle cx="8" cy="-6" r="4.5" fill="#3f6b2c" stroke="#2c4c1f" stroke-width=".5"/><rect x="7.5" y="-2" width="1" height="2.5" fill="#5a4028"/><ellipse cy="-2" rx="5" ry="2.4" fill="#4d7a33"/><circle cx="-2" cy="-3" r=".9" fill="#f2c94c"/><circle cx="2" cy="-2.6" r=".9" fill="#e05a6a"/>',
  kemer: '<path d="M-12,0 V-16 Q-12,-24 0,-24 Q12,-24 12,-16 V0 H7 V-15 Q7,-19 0,-19 Q-7,-19 -7,-15 V0 Z" fill="#a39c8e" stroke="#5c5954" stroke-width=".7"/><path d="M-12,-21 H12" stroke="#857e72" stroke-width="1"/><path d="M-3,-24 h6 v-2 h-6 z" fill="#8f887b"/>',
  anit: '<ellipse rx="7" ry="2.2" fill="rgba(30,18,8,.35)"/><path d="M-5,0 L-4,-17 Q0,-21 4,-17 L5,0 Z" fill="#7d7a74" stroke="#4e4b46" stroke-width=".6"/><path d="M-2,-13 h4 M-2,-10 h4 M-1.5,-7 h3" stroke="#c9a227" stroke-width=".7"/>'
};
function susSahne() {
  const sv = document.querySelector('svg.scene'); if (!sv || typeof S === 'undefined' || !S) return;
  let g = $('kksus'); const NS = 'http://www.w3.org/2000/svg';
  if (!g) { g = document.createElementNS(NS, 'g'); g.id = 'kksus'; g.setAttribute('pointer-events', 'none'); const ref = $('kkhalk') || $('workers') || $('fx') || null; sv.insertBefore(g, ref && ref.parentNode === sv ? ref : null); }
  const M = sus(), h = SUS.filter(function (x) { return M.v[x.id] && !M.g[x.id]; }).sort(function (a, b) { return a.xy[1] - b.xy[1]; }).map(function (x) { return '<g transform="translate(' + x.xy[0] + ' ' + x.xy[1] + ') scale(1.35)">' + SUS_SVG[x.id] + '</g>'; }).join('');
  if (g._h !== h) { g._h = h; g.innerHTML = h; }
}
function susHtml() {
  const M = sus(), toplam = susMutlu(), say = Object.keys(M.v).length;
  let h = '<div class="top"><h3>🌷 ' + kkL('Köy süsleri', 'Village decorations') + '</h3><span class="lv">' + say + ' / ' + SUS.length + ' · 🙂 +' + toplam + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Her süs köy sahnesinde görünür ve mutluluğu kalıcı artırır (toplam en çok +14). Mutluluk üretimi ve köylü doğumunu hızlandırır.', 'Each decoration shows in the village scene and permanently raises happiness (up to +14 in total). Happiness speeds up output and villager births.') + '</small></p>';
  h += '<div class="susl">' + SUS.map(function (x) {
    const var_ = M.v[x.id], c = susBedel(x);
    return '<div class="susr' + (var_ ? ' var' : '') + '"><span class="susi">' + x.i + '</span><span class="susm"><b>' + kkL(x.n[0], x.n[1]) + '</b><small>🙂 +' + x.h + (var_ ? '' : ' · ' + Object.keys(c).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(c[r]); }).join(' · ')) + '</small></span>' +
      (var_ ? '<button class="sm g" data-sug="' + x.id + '" title="' + kkEsc(kkL('Sahnede göster / gizle', 'Show / hide in the scene')) + '">' + (M.g[x.id] ? '👁️‍🗨️' : '👁️') + '</button>' : '<button class="sm" data-sua="' + x.id + '"' + (susYeter(c) ? '' : ' disabled') + '>' + kkL('Al', 'Buy') + '</button>') + '</div>';
  }).join('') + '</div>';
  return h;
}
function susCiz(zorla) { const el = $('susv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkKartYaz('susv', susHtml(), true); }
function susInit() {
  const st = document.createElement('style');
  st.textContent = '#susv .susl{display:grid;grid-template-columns:1fr 1fr;gap:5px}#susv .susr{display:flex;align-items:center;gap:7px;padding:6px 7px;border:1px solid var(--line);border-radius:10px}#susv .susr.var{border-color:#3C8A5A}#susv .susi{font-size:19px}#susv .susm{flex:1;display:flex;flex-direction:column;min-width:0}#susv .susm b{font-size:13px}#susv .susm small{font-size:11px;color:var(--mute)}@media (max-width:360px){#susv .susl{grid-template-columns:1fr}}';
  document.head.appendChild(st);
  susSar();
  setTimeout(function () {
    kkKartKur('susv', function () { return $('p-b'); }, function (y, a) { y.appendChild(a); }, function (b) { if (b.dataset.sua) susAl(b.dataset.sua); else if (b.dataset.sug) susGizle(b.dataset.sug); }, susCiz, 0);
  }, 900);
  setTimeout(susSahne, 1500);
  setInterval(function () { try { susCiz(false); susSahne(); } catch (e) { } }, 4000);
}
