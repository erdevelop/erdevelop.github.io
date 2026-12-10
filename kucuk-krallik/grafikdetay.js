/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Grafik detay penceresi
   Profil sekmesindeki İlerleme grafiğine (lord gücü) ya da Kaynak grafiğine (odun/taş/altın) dokununca
   tam ekran bir pencere açılır: büyük grafik, değer ve saat eksenleri, parmakla gezilebilen imleç
   (dokunulan noktadaki değer, saat ve bir önceki örneğe göre değişim), özet kutuları (başlangıç, şimdi,
   değişim, en düşük, en yüksek, süre). Kaynak grafiğinde seri seçilir: tek kaynak gerçek ölçeğinde,
   "Hepsi" her çizgi kendi ölçeğinde (eğilim için). Oyunda olunmayan uzun aralar atlanır, yerinde ⏸ ayracı ve süresi yazar.
   Veri S.hist'ten gelir (histSample, ~2 dakikada bir, son 90 örnek).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. gdInit icerikInit içinden çağrılır. */

const GD_SER = { s: ['Lord gücü', 'Lord power', 'var(--acc)'], w: ['Odun', 'Wood', 'var(--wood)'], st: ['Taş', 'Stone', 'var(--stoned)'], g: ['Altın', 'Gold', '#D9A93A'] };
let _gd = { tip: 'p', ser: 'hepsi', i: -1 };

function gdVeri() { return _gd.tip === 'p' ? (S.hist || []).slice() : (S.hist || []).filter(function (p) { return p.w != null; }); }
function gdSeriler() { return _gd.tip === 'p' ? ['s'] : (_gd.ser === 'hepsi' ? ['w', 'st', 'g'] : [_gd.ser]); }
function gdAd(k) { return kkL(GD_SER[k][0], GD_SER[k][1]); }
function gdSaat(t, gun) {
  const d = new Date(t), yer = kkL('tr-TR', 'en-GB');
  const s = d.toLocaleTimeString(yer, { hour: '2-digit', minute: '2-digit' });
  return gun ? d.toLocaleDateString(yer, { day: 'numeric', month: 'short' }) + ' ' + s : s;
}
function gdSure(ms) {
  const dk = Math.round(ms / 60000), sa = Math.floor(dk / 60), g = Math.floor(sa / 24);
  if (g >= 1) return g + kkL('g ', 'd ') + (sa % 24) + kkL('sa', 'h');
  if (sa >= 1) return sa + kkL('sa ', 'h ') + (dk % 60) + kkL('dk', 'm');
  return dk + kkL('dk', 'm');
}
function gdIsaret(v) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + fmt(Math.abs(v)); }
function gdYuzde(a, b) { if (!a) return ''; const p = (b - a) / Math.abs(a) * 100; return ' (' + (p >= 0 ? '+' : '−') + '%' + (Math.abs(p) < 10 ? Math.abs(p).toFixed(1).replace('.', kkL(',', '.')) : Math.round(Math.abs(p))) + ')'; }
// eksen için "yuvarlak" adımlar
function gdAdim(lo, hi, n) {
  const r = Math.max(1, hi - lo), ham = r / n, us = Math.pow(10, Math.floor(Math.log10(ham))), b = ham / us;
  const adim = (b <= 1 ? 1 : b <= 2 ? 2 : b <= 5 ? 5 : 10) * us, a0 = Math.floor(lo / adim) * adim, a1 = Math.ceil(hi / adim) * adim, out = [];
  for (let v = a0; v <= a1 + adim / 2; v += adim) out.push(v);
  return out;
}

function gdAc(tip) {
  _gd.tip = tip; _gd.i = -1;
  let m = $('gdM');
  if (!m) {
    m = document.createElement('div'); m.id = 'gdM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="gdh"><b id="gdBas"></b><button class="mini" type="button" id="gdKap" aria-label="Kapat">✕</button></div><div class="gdb"><div id="gdSec" class="gdsec"></div><div id="gdOku" class="gdoku"></div><div id="gdCiz" class="gdciz"></div><div id="gdOzet"></div><p class="gdnot" id="gdNot"></p></div>';
    document.body.appendChild(m);
    $('gdKap').addEventListener('click', gdKapat);
    $('gdSec').addEventListener('click', function (e) { const b = e.target.closest('[data-gds]'); if (!b) return; _gd.ser = b.dataset.gds; _gd.i = -1; gdCiz(); try { sfx('tap'); } catch (x) { } });
    const c = $('gdCiz');
    const tut = function (e) { const r = c.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; gdImlec(x); };
    c.addEventListener('pointerdown', function (e) { c.setPointerCapture && c.setPointerCapture(e.pointerId); tut(e); });
    c.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'mouse') tut(e); });
    window.addEventListener('resize', function () { if (!m.classList.contains('hide')) gdCiz(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) gdKapat(); });
  }
  $('gdBas').textContent = tip === 'p' ? kkL('📈 İlerleme grafiği', '📈 Progress chart') : kkL('📊 Kaynak grafiği', '📊 Resource chart');
  $('gdKap').setAttribute('aria-label', kkL('Kapat', 'Close'));
  m.classList.remove('hide'); document.documentElement.classList.add('gdAcik');
  gdCiz();
  try { sfx('tap'); } catch (e) { }
}
function gdKapat() { const m = $('gdM'); if (m) m.classList.add('hide'); document.documentElement.classList.remove('gdAcik'); }

function gdCiz() {
  const h = gdVeri(), c = $('gdCiz');
  // seri seçimi (yalnız kaynak grafiği)
  $('gdSec').innerHTML = _gd.tip === 'k' ? [['hepsi', kkL('Hepsi', 'All'), '']].concat(['w', 'st', 'g'].map(function (k) { return [k, gdAd(k), GD_SER[k][2]]; })).map(function (s) {
    return '<button type="button" data-gds="' + s[0] + '" class="' + (_gd.ser === s[0] ? 'on' : '') + '">' + (s[2] ? '<i style="background:' + s[2] + '"></i>' : '') + s[1] + '</button>';
  }).join('') : '';
  if (h.length < 2) {
    c.innerHTML = '<p class="eff" style="padding:20px 4px">' + (_gd.tip === 'p' ? kkL('Grafik için biraz oyna — ilerlemen zaman içinde burada çizilir.', 'Play a little — your progress over time will be charted here.') : kkL('Biraz oyna — odun, taş ve altının zaman içinde burada çizilir.', 'Play a little — your wood, stone and gold over time will be charted here.')) + '</p>';
    $('gdOku').innerHTML = ''; $('gdOzet').innerHTML = ''; $('gdNot').textContent = ''; return;
  }
  const ks = gdSeriler(), tek = ks.length === 1;
  const W = Math.max(280, c.clientWidth || 340), H = Math.round(Math.min(Math.max(W * .72, 220), (window.innerHeight || 700) * .46));
  const pl = tek ? 52 : 12, pr = 14, pt = 14, pb = 42, N = h.length;
  const x0 = h[0].t, x1 = h[N - 1].t, gun = new Date(x0).toDateString() !== new Date(x1).toDateString();
  // x ekseni örnek sırasına göre: oyunda olunmayan uzun aralıklar grafiği ezmesin, yalnız bir ayraçla gösterilsin
  const X = function (i) { return pl + i / Math.max(1, N - 1) * (W - pl - pr); };
  // ölçekler
  const olc = {};
  ks.forEach(function (k) {
    const ys = h.map(function (p) { return p[k] || 0; }); let lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys);
    if (tek) { const ad = gdAdim(lo, hi, 4); lo = ad[0]; hi = ad[ad.length - 1]; olc[k] = { lo: lo, hi: hi, ad: ad }; }
    else olc[k] = { lo: lo, hi: hi };
    olc[k].Y = function (v) { return H - pb - (v - olc[k].lo) / Math.max(1, olc[k].hi - olc[k].lo) * (H - pt - pb); };
  });
  // oyunda olunmayan aralıklar: normal aralığın 3 katından uzun boşluklar
  const ar = []; for (let i = 1; i < N; i++) ar.push(h[i].t - h[i - 1].t);
  const sirali = ar.slice().sort(function (a, b) { return a - b; }), ort = sirali[Math.floor(sirali.length / 2)] || 120000, esik = Math.max(ort * 3, 6 * 60000);
  const bos = []; for (let i = 1; i < N; i++) if (h[i].t - h[i - 1].t > esik) bos.push(i);
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">';
  // ızgara ve y ekseni
  if (tek) {
    const k = ks[0];
    olc[k].ad.forEach(function (v) { const y = olc[k].Y(v).toFixed(1); svg += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gdg"/><text x="' + (pl - 6) + '" y="' + y + '" dy="4" text-anchor="end" class="gdt">' + fmt(v) + '</text>'; });
  } else {
    for (let j = 0; j <= 4; j++) { const y = (pt + (H - pt - pb) * j / 4).toFixed(1); svg += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gdg"/>'; }
  }
  // x ekseni: eşit aralıklı örneklerde saat, gün değişince altında tarih
  const n = W < 360 ? 3 : 4; let onGun = '';
  for (let j = 0; j <= n; j++) {
    const i = Math.round((N - 1) * j / n), x = X(i).toFixed(1), d = new Date(h[i].t), gs = d.toDateString(), anc = j === 0 ? 'start' : j === n ? 'end' : 'middle';
    svg += '<line x1="' + x + '" x2="' + x + '" y1="' + pt + '" y2="' + (H - pb) + '" class="gdg gdgv"/><text x="' + x + '" y="' + (H - pb + 15) + '" text-anchor="' + anc + '" class="gdt">' + gdSaat(h[i].t, false) + '</text>';
    if (gun && gs !== onGun) svg += '<text x="' + x + '" y="' + (H - pb + 29) + '" text-anchor="' + anc + '" class="gdt gdtg">' + d.toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }) + '</text>';
    onGun = gs;
  }
  // ara ayraçları (oyunda değilken geçen süre)
  bos.forEach(function (i) {
    const x = ((X(i - 1) + X(i)) / 2).toFixed(1);
    svg += '<line x1="' + x + '" x2="' + x + '" y1="' + pt + '" y2="' + (H - pb) + '" class="gdara"/><text x="' + x + '" y="' + (pt + 11) + '" text-anchor="middle" class="gdt gdarat">⏸ ' + gdSure(h[i].t - h[i - 1].t) + '</text>';
  });
  // çizgiler
  ks.forEach(function (k) {
    const Y = olc[k].Y, col = GD_SER[k][2];
    const d = h.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[k] || 0).toFixed(1); }).join('');
    if (tek) svg += '<path d="' + d + 'L' + X(N - 1).toFixed(1) + ' ' + (H - pb) + 'L' + X(0).toFixed(1) + ' ' + (H - pb) + 'Z" fill="' + col + '" opacity=".12"/>';
    svg += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
  });
  svg += '<g id="gdIm"></g></svg>';
  c.innerHTML = svg;
  _gd.olc = olc; _gd.X = X; _gd.h = h; _gd.ks = ks; _gd.W = W; _gd.H = H; _gd.pt = pt; _gd.pb = pb; _gd.gun = gun;
  gdOzet(h, ks, x1 - x0);
  $('gdNot').innerHTML = kkL('Parmağını grafikte gezdir: o andaki değer ve saat üstte görünür.', 'Slide your finger over the chart: the value and time at that point appear above.') +
    (tek ? '' : ' ' + kkL('“Hepsi” görünümünde her çizgi kendi ölçeğinde çizilir (eğilimi görmek için); gerçek değerler için bir kaynak seç.', 'In “All” each line uses its own scale (to show the trend); pick a resource to see real values.')) +
    (bos.length ? ' ' + kkL('⏸ ayraçları oyunda olmadığın araları gösterir; grafik bu araları atlar.', '⏸ markers show breaks when you were away; the chart skips those breaks.') : '') +
    ' ' + kkL('Yaklaşık 2 dakikada bir örnek alınır, son 90 örnek saklanır.', 'A sample is taken about every 2 minutes; the last 90 are kept.');
  gdImlec(X(_gd.i >= 0 ? Math.min(_gd.i, N - 1) : N - 1));
}

function gdImlec(px) {
  const h = _gd.h; if (!h || h.length < 2) return;
  let bi = 0, bd = 1e9; for (let i = 0; i < h.length; i++) { const dd = Math.abs(_gd.X(i) - px); if (dd < bd) { bd = dd; bi = i; } }
  _gd.i = bi;
  const p = h[bi], x = _gd.X(bi).toFixed(1); let g = '<line x1="' + x + '" x2="' + x + '" y1="' + _gd.pt + '" y2="' + (_gd.H - _gd.pb) + '" class="gdim"/>';
  _gd.ks.forEach(function (k) { g += '<circle cx="' + x + '" cy="' + _gd.olc[k].Y(p[k] || 0).toFixed(1) + '" r="5" fill="' + GD_SER[k][2] + '" stroke="var(--card)" stroke-width="2"/>'; });
  const im = $('gdIm'); if (im) im.innerHTML = g;
  const on = bi > 0 ? h[bi - 1] : null;
  $('gdOku').innerHTML = '<div class="gdzam">🕒 ' + gdSaat(p.t, _gd.gun) + (bi === h.length - 1 ? ' · ' + kkL('son örnek', 'latest sample') : '') + '</div><div class="gddeg">' + _gd.ks.map(function (k) {
    const v = p[k] || 0, f = on ? v - (on[k] || 0) : 0;
    return '<span><i style="background:' + GD_SER[k][2] + '"></i>' + gdAd(k) + ' <b>' + fmt(v) + '</b>' + (on ? ' <small class="' + (f > 0 ? 'up' : f < 0 ? 'dn' : '') + '">' + gdIsaret(f) + '</small>' : '') + '</span>';
  }).join('') + '</div>';
}

function gdOzet(h, ks, sure) {
  const ilk = h[0], son = h[h.length - 1];
  let o = '<div class="gdsure">' + kkL('Süre', 'Span') + ' <b>' + gdSure(sure) + '</b> · ' + h.length + ' ' + kkL('örnek', 'samples') + ' · ' + gdSaat(ilk.t, true) + ' → ' + gdSaat(son.t, true) + '</div>';
  o += ks.map(function (k) {
    const ys = h.map(function (p) { return p[k] || 0; }), a = ilk[k] || 0, b = son[k] || 0, f = b - a;
    let mi = 0, ma = 0; ys.forEach(function (v, i) { if (v < ys[mi]) mi = i; if (v > ys[ma]) ma = i; });
    let art = 0, ai = -1; for (let i = 1; i < h.length; i++) { const d = ys[i] - ys[i - 1]; if (d > art) { art = d; ai = i; } }
    const kut = function (ad, deg, alt, cls) { return '<div class="gdk' + (cls ? ' ' + cls : '') + '"><small>' + ad + '</small><b>' + deg + '</b>' + (alt ? '<em>' + alt + '</em>' : '') + '</div>'; };
    return (ks.length > 1 ? '<h4><i style="background:' + GD_SER[k][2] + '"></i>' + gdAd(k) + '</h4>' : '') + '<div class="gdkut">' +
      kut(kkL('Başlangıç', 'Start'), fmt(a), gdSaat(ilk.t, false)) +
      kut(kkL('Şimdi', 'Now'), fmt(b), gdSaat(son.t, false)) +
      kut(kkL('Değişim', 'Change'), gdIsaret(f), gdYuzde(a, b).trim(), f > 0 ? 'up' : f < 0 ? 'dn' : '') +
      kut(kkL('En düşük', 'Lowest'), fmt(ys[mi]), gdSaat(h[mi].t, false)) +
      kut(kkL('En yüksek', 'Highest'), fmt(ys[ma]), gdSaat(h[ma].t, false)) +
      kut(kkL('En büyük artış', 'Biggest rise'), ai > 0 ? '+' + fmt(art) : '—', ai > 0 ? gdSaat(h[ai].t, false) : '') +
      '</div>';
  }).join('');
  $('gdOzet').innerHTML = o;
}

function gdInit() {
  const st = document.createElement('style');
  st.textContent =
    '#gdM{position:fixed;inset:0;z-index:268;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#gdM.hide{display:none}' +
    'html.gdAcik,html.gdAcik body{overflow:hidden}' +
    '#gdM .gdh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}#gdM .gdh b{flex:1;font-size:17px}' +
    '#gdM .gdb{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 14px calc(24px + env(safe-area-inset-bottom,0px));max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}' +
    '#gdM .gdsec{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}#gdM .gdsec:empty{display:none}#gdM .gdsec button{flex:1;min-width:64px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 10px;font:inherit;font-size:13.5px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}#gdM .gdsec button.on{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc);font-weight:700}' +
    '#gdM i{display:inline-block;width:10px;height:10px;border-radius:3px;flex:none;vertical-align:middle;margin-right:5px}#gdM .gdsec i{margin:0}' +
    '#gdM .gdoku{min-height:52px;background:var(--card);border-radius:14px;padding:8px 12px;margin:0 0 8px;box-sizing:border-box}#gdM .gdzam{font-size:12.5px;color:var(--mute)}#gdM .gddeg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14.5px;margin-top:2px}#gdM .gddeg b{font-size:16px}' +
    '#gdM small.up,#gdM .gdk.up b{color:#5FA86A}#gdM small.dn,#gdM .gdk.dn b{color:var(--lack)}' +
    '#gdM .gdciz{background:var(--card);border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;overflow:hidden}#gdM .gdciz svg{display:block}' +
    '#gdM .gdg{stroke:var(--line);stroke-width:1}#gdM .gdgv{stroke-dasharray:2 4}#gdM .gdt{fill:var(--mute);font-size:11px;font-family:inherit}#gdM .gdtg{font-size:10.5px;opacity:.85}#gdM .gdara{stroke:var(--mute);stroke-width:1.5;stroke-dasharray:3 3}#gdM .gdarat{font-size:10.5px;paint-order:stroke;stroke:var(--card);stroke-width:3px}#gdM .gdim{stroke:var(--ink);stroke-width:1;opacity:.45}' +
    '#gdM .gdsure{font-size:12.5px;color:var(--mute);margin:12px 2px 6px}#gdM h4{margin:12px 2px 6px;font-size:14px}' +
    '#gdM .gdkut{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#gdM .gdk{background:var(--card);border-radius:12px;padding:7px 9px;min-width:0}#gdM .gdk small{display:block;color:var(--mute);font-size:11.5px}#gdM .gdk b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gdM .gdk em{display:block;font-style:normal;color:var(--mute);font-size:11px}' +
    '#gdM .gdnot{color:var(--mute);font-size:12.5px;line-height:1.45;margin:14px 2px 0}' +
    '#chart,#chart2{cursor:zoom-in}.gdipucu{display:block;text-align:right;color:var(--mute);font-size:12px;margin-top:4px}';
  document.head.appendChild(st);
  [['chart', 'p'], ['chart2', 'k']].forEach(function (a) {
    const el = $(a[0]); if (!el) return; const kart = el.closest('.card') || el;
    kart.style.cursor = 'zoom-in'; kart.setAttribute('role', 'button'); kart.tabIndex = 0;
    kart.setAttribute('aria-label', a[1] === 'p' ? kkL('İlerleme grafiğini büyüt', 'Open progress chart') : kkL('Kaynak grafiğini büyüt', 'Open resource chart'));
    kart.addEventListener('click', function () { gdAc(a[1]); });
    kart.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gdAc(a[1]); } });
    if (!kart.querySelector('.gdipucu')) { const s = document.createElement('small'); s.className = 'gdipucu'; s.textContent = kkL('🔍 Ayrıntılar için dokun', '🔍 Tap for details'); kart.appendChild(s); }
  });
}
