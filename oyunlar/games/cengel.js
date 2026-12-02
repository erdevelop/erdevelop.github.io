/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Çengel Bulmaca — her gün yeni, küçük bir kare bulmaca: kelimeler birbirini çaprazlar, ipuçları soldan sağa ve yukarıdan aşağı.
   Bulmacalar oyunlar/veri/bulmaca-tr.txt'teki kelime|ipucu listesinden tohumla kurulur: günün bulmacası herkese aynıdır, serbest oyunda sınırsız.
   Hücreye dokun (yeniden dokunursan yön değişir), Türkçe klavyeyle yaz. Harf aç, kontrol et, kaldığın yerden devam. */
(function () {
'use strict';
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function uret(L, tohum, hedefN, B) {
  hedefN = hedefN || 9; B = B || 11; let en = null;
  for (let deneme = 0; deneme < 12; deneme++) {
    const r = rng(tohum * 31 + deneme), A = L.filter(x => x.w.length >= 3 && x.w.length <= 9).slice();
    for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; }
    const G = new Map(), Y = [], kul = new Set(); let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    const al = (x, y) => G.get(x + ',' + y);
    const koyabilir = (w, x, y, dik) => {
      const dx = dik ? 0 : 1, dy = dik ? 1 : 0; let kes = 0;
      if (al(x - dx, y - dy) || al(x + dx * w.length, y + dy * w.length)) return -1;
      for (let k = 0; k < w.length; k++) { const cx = x + dx * k, cy = y + dy * k, h = al(cx, cy);
        if (h) { if (h.h !== w[k] || h[dik ? 'v' : 'y']) return -1; kes++; }
        else if (al(cx + dy, cy + dx) || al(cx - dy, cy - dx)) return -1; }
      const nx0 = Math.min(x0, x), ny0 = Math.min(y0, y), nx1 = Math.max(x1, x + dx * (w.length - 1)), ny1 = Math.max(y1, y + dy * (w.length - 1));
      if (nx1 - nx0 + 1 > B || ny1 - ny0 + 1 > B) return -1; return kes;
    };
    const koy = (o, x, y, dik) => { const w = o.w, dx = dik ? 0 : 1, dy = dik ? 1 : 0; for (let k = 0; k < w.length; k++) { const key = (x + dx * k) + ',' + (y + dy * k), h = G.get(key) || { h: w[k] }; h[dik ? 'v' : 'y'] = 1; G.set(key, h); } Y.push({ w, c: o.c, x, y, dik }); kul.add(w.join('')); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + dx * (w.length - 1)); y1 = Math.max(y1, y + dy * (w.length - 1)); };
    const ilk = A.slice(0, 25).sort((a, b) => b.w.length - a.w.length)[0]; koy(ilk, 0, 0, false);
    for (const o of A) {
      if (Y.length >= hedefN) break; if (kul.has(o.w.join(''))) continue; let iyi = null;
      for (const P of Y) for (let j = 0; j < P.w.length; j++) for (let i = 0; i < o.w.length; i++) { if (o.w[i] !== P.w[j]) continue; const dik = !P.dik, x = P.dik ? P.x - i : P.x + j, y = P.dik ? P.y + j : P.y - i, k = koyabilir(o.w, x, y, dik); if (k > 0 && (!iyi || k > iyi.k || (k === iyi.k && r() < .3))) iyi = { x, y, dik, k }; }
      if (iyi) koy(o, iyi.x, iyi.y, iyi.dik);
    }
    const puan = Y.length * 10 - (x1 - x0 + y1 - y0);
    if (!en || puan > en.puan) en = { Y: Y.map(o => ({ ...o, x: o.x - x0, y: o.y - y0 })), W: x1 - x0 + 1, H: y1 - y0 + 1, puan };
    if (Y.length >= hedefN) break;
  }
  /* numaralandır */
  const bas = new Map(); en.Y.forEach(o => { const k = o.y * 100 + o.x; if (!bas.has(k)) bas.set(k, 0); });
  [...bas.keys()].sort((a, b) => a - b).forEach((k, i) => bas.set(k, i + 1)); en.Y.forEach(o => { o.n = bas.get(o.y * 100 + o.x); });
  en.Y.sort((a, b) => a.dik - b.dik || a.n - b.n);
  return en;
}
function okuListe(metin, en) { const M = new Map(); metin.split('\n').forEach(s => { const [w, c] = s.split('|'); if (!w || !c) return; const k = en ? w.trim().toUpperCase() : w.trim().toLocaleUpperCase('tr-TR'); if ((en ? /^[A-Z]+$/ : /^[A-ZÇĞİÖŞÜ]+$/).test(k) && !M.has(k)) M.set(k, c.trim()); }); return [...M].map(([w, c]) => ({ w: [...w], c })); }
if (typeof module !== 'undefined' && module.exports) { module.exports = { uret, okuListe }; return; }
if (!window.registerGame) return;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const HARF = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split(''), KLAVYE = ['ERTYUIOPĞÜ', 'ASDFGHJKLŞİ', 'ZCVBNMÖÇ'], HARF_EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), KLAVYE_EN = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
.cg-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.cg{width:min(560px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.cg-ust{display:flex;gap:6px;align-items:center}.cg-ust>button{flex:none;height:38px;padding:0 11px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:14px;color:var(--ink)}.cg-ust span{flex:1;text-align:right;font-weight:800;color:var(--ink-soft);font-size:13px}
.cg-ipucu{padding:9px 12px;border-radius:12px;background:var(--accent-soft);color:var(--accent-ink);font-weight:800;font-size:14.5px;min-height:22px;line-height:1.35}.cg-ipucu b{margin-right:6px}
.cg-iz{display:grid;gap:3px;margin:0 auto;width:100%}
.cg-iz i{aspect-ratio:1;font-style:normal;position:relative;display:grid;place-items:center;border-radius:5px}
.cg-iz i.h{background:var(--card);box-shadow:inset 0 0 0 1.500px #cbd5e1;cursor:pointer;font-weight:900;font-size:clamp(13px,4.600vw,22px);color:var(--ink)}
.cg-iz i.h small{position:absolute;top:1px;left:3px;font-size:clamp(7px,2.200vw,10px);font-weight:800;color:var(--ink-soft)}
.cg-iz i.k{background:color-mix(in srgb,var(--accent) 16%,var(--card))}.cg-iz i.s{background:#fde68a;box-shadow:inset 0 0 0 2px #f59e0b}
.cg-iz i.y{color:#e11d48}.cg-iz i.a{color:#0f766e}.cg-iz i.tamam{background:#dcfce7}
.cg-tus{display:flex;flex-direction:column;gap:5px}.cg-tus div{display:flex;gap:4px;justify-content:center}.cg-tus button{flex:1;max-width:42px;height:44px;border-radius:9px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink);box-shadow:0 2px 0 rgba(0,0,0,.08)}.cg-tus button.gen{max-width:64px;font-size:14px}
.cg-alt{display:flex;gap:6px}.cg-alt button{flex:1;padding:10px 4px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}
.cg-lis{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px}.cg-lis h4{margin:0 0 4px;font-size:13px;color:var(--ink-soft)}.cg-lis p{margin:0 0 3px;padding:4px 6px;border-radius:8px;cursor:pointer;line-height:1.3;font-weight:600}.cg-lis p.ak{background:var(--accent-soft)}.cg-lis p.tamam{text-decoration:line-through;color:var(--ink-soft)}
@media (max-width:420px){.cg-lis{grid-template-columns:1fr}}
.cg-menu{display:flex;flex-direction:column;gap:9px}.cg-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.cg-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.cg-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.cg-b.ana{background:var(--accent);color:#fff}
.cg-son{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:16px;background:var(--card);box-shadow:0 0 0 2px #86efac;text-align:center}.cg-son h3{margin:0;font-size:22px}.cg-son p{margin:0;font-weight:700;color:var(--ink-soft)}
`;
registerGame({
  id: 'cengel', title: 'Çengel Bulmaca', category: 'Kelime', tags: 'çengel bulmaca kare bulmaca crossword kelime ipucu soldan sağa yukarıdan aşağı günlük türkçe', noRestart: true, gunluk: true,
  aciklama: 'Her gün yeni, kısa bir kare bulmaca: ipuçlarını oku, kesişen kelimeleri doldur. Harf açma, kontrol, serbest oyunda sınırsız bulmaca.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#f1f5f9"/>' + [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [3, 1], [3, 3], [3, 4], [3, 5], [1, 5], [2, 5], [4, 5], [5, 3], [5, 4], [5, 5]].map(([x, y]) => `<rect x="${x * 13 + 2}" y="${y * 13 + 2}" width="12" height="12" rx="2" fill="#fff" stroke="#94a3b8"/>`).join('') + '<text x="15" y="39.500" font-size="9" font-weight="900" font-family="system-ui" fill="#334155">K</text><text x="28" y="39.500" font-size="9" font-weight="900" font-family="system-ui" fill="#334155">E</text><text x="41" y="39.500" font-size="9" font-weight="900" font-family="system-ui" fill="#334155">L</text><rect x="41" y="28" width="12" height="12" rx="2" fill="#fde68a" stroke="#f59e0b"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16M9 4v16M4 14h10M14 9v11"/></svg>',
  shareText() { return this._paylas || 'Çengel Bulmaca: günün bulmacasını çöz!'; },
  render(root, api) {
    const oyun = this, GN = gun();
    if (!document.getElementById('cg-css')) { const s = document.createElement('style'); s.id = 'cg-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('cg-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, coz: 0, gunB: -1, gunO: null, k: null, gunOen: null, ken: null, dil: window.Dil && Dil.en ? 'en' : 'tr' }, (api.loadState && api.loadState()) || {});
    const EN = () => D.dil === 'en', t = (tr, en) => EN() ? en : tr, gk = () => EN() ? 'gunOen' : 'gunO', kk = () => EN() ? 'ken' : 'k', sid = () => EN() ? 'cengel-en' : 'cengel';
    const ETK = () => EN() ? ['', '4+ hints', '1–3 hints', 'No hints'] : ['', '4+ ipucu', '1–3 ipucu', 'İpucusuz'];
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'cg' }); root.append(kok); const q = s => kok.querySelector(s);
    let L = null, P = null, canli = true, sureT = 0; const LL = {};
    function yukle() { L = LL[D.dil] || null; if (L) return menu(); kok.innerHTML = `<p style="text-align:center;font-weight:700;color:var(--ink-soft)">${t('Yükleniyor…', 'Loading…')}</p>`;
      fetch(EN() ? 'veri/bulmaca-en.txt' : 'veri/bulmaca-tr.txt').then(r => r.text()).then(m => { L = LL[D.dil] = okuListe(m, EN()); if (canli) menu(); }).catch(() => { kok.innerHTML = `<p style="text-align:center">${t('Bulmaca yüklenemedi.', 'Could not load the puzzle.')}</p>`; }); }
    yukle();
    function menu() {
      clearInterval(sureT); P = null; const G0 = D[gk()], K0 = D[kk()], g = G0 && G0.g === GN, yarim = K0 && K0.g === GN && !g;
      kok.innerHTML = `<div class="cg-menu"><h2>✏️ ${t('Çengel Bulmaca', 'Mini Crossword')}</h2><p>${t('İpuçlarını oku, kesişen kelimeleri doldur.', 'Read the clues and fill in the crossing words.')}</p>
        <div style="display:flex;gap:6px">${[['tr', '🇹🇷 Türkçe'], ['en', '🇬🇧 English']].map(([k, x]) => `<button class="cg-b" data-dil="${k}" style="flex:1;font-size:13.5px;padding:10px;${D.dil === k ? 'box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)' : ''}">${x}</button>`).join('')}</div>
        <button class="cg-b ana" data-a="gunluk">📅 ${t('Günün bulmacası', 'Daily puzzle')}${g ? ` ✓ ${G0.s} ${t('sn', 's')}` : yarim ? ' · ' + t('devam et', 'continue') : ''}</button><button class="cg-b" data-a="serbest">🎲 ${t('Yeni bulmaca', 'New puzzle')}</button>
        ${D.coz ? `<p>${t(`${D.coz} bulmaca çözdün`, `${D.coz} puzzles solved`)}</p>` : ''}</div>`;
    }
    function basla(gunluk) {
      const tohum = gunluk ? (EN() ? 7700 : 4400) + GN * 13 : (Math.random() * 2 ** 31) | 0, B = uret(L, tohum);
      const H = new Map(); B.Y.forEach(o => o.w.forEach((h, k) => { const x = o.x + (o.dik ? 0 : k), y = o.y + (o.dik ? k : 0); H.set(y * 100 + x, h); }));
      P = { gunluk, tohum, B, H, G: {}, s: null, dik: false, t: 0, ip: 0, bit: false, a: {} };
      const K0 = D[kk()]; if (gunluk && K0 && K0.g === GN) { P.G = K0.G || {}; P.t = K0.t || 0; P.ip = K0.ip || 0; P.a = K0.a || {}; }
      const ilk = B.Y[0]; P.s = ilk.y * 100 + ilk.x; P.dik = ilk.dik;
      kok.innerHTML = `<div class="cg-ust"><button data-a="menu">‹ ${t('Menü', 'Menu')}</button><span id="cg-t"></span></div><div class="cg-ipucu" id="cg-ip"></div>
        <div class="cg-iz" id="cg-iz" style="grid-template-columns:repeat(${B.W},minmax(0,1fr));max-width:${Math.min(560, B.W * 46)}px"></div>
        <div class="cg-tus">${(EN() ? KLAVYE_EN : KLAVYE).map((s, i) => `<div>${s.split('').map(h => `<button data-h="${h}">${h}</button>`).join('')}${i === 2 ? `<button class="gen" data-h="⌫" aria-label="${t('Sil', 'Delete')}">⌫</button>` : ''}</div>`).join('')}</div>
        <div class="cg-alt"><button data-a="harf">💡 ${t('Harf aç', 'Reveal')}</button><button data-a="kontrol">✔ ${t('Kontrol et', 'Check')}</button><button data-a="yon">⇄ ${t('Yön', 'Direction')}</button></div>
        <div class="cg-lis" id="cg-lis"></div>`;
      clearInterval(sureT); sureT = setInterval(() => { if (!P || P.bit || document.hidden) return; P.t++; q('#cg-t').textContent = `⏱ ${Math.floor(P.t / 60)}:${String(P.t % 60).padStart(2, '0')}`; if (P.gunluk && P.t % 5 === 0) sakla(); }, 1000);
      ciz();
    }
    const kelimeAt = (k, dik) => P.B.Y.find(o => o.dik === dik && (dik ? o.x === k % 100 && k / 100 >= o.y && Math.floor(k / 100) < o.y + o.w.length : Math.floor(k / 100) === o.y && k % 100 >= o.x && k % 100 < o.x + o.w.length));
    const hucreler = o => o.w.map((_, i) => (o.y + (o.dik ? i : 0)) * 100 + o.x + (o.dik ? 0 : i));
    const tamamMi = o => hucreler(o).every(k => P.G[k] === P.H.get(k));
    function ciz() {
      const B = P.B; let o = kelimeAt(P.s, P.dik); if (!o) { P.dik = !P.dik; o = kelimeAt(P.s, P.dik); }
      const sec = new Set(o ? hucreler(o) : []), num = new Map(B.Y.map(x => [x.y * 100 + x.x, x.n]));
      let h = ''; for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) { const k = y * 100 + x; if (!P.H.has(k)) { h += '<i></i>'; continue; } const g = P.G[k] || '', tm = B.Y.some(w => hucreler(w).includes(k) && tamamMi(w));
        h += `<i class="h${sec.has(k) ? ' k' : ''}${k === P.s ? ' s' : ''}${P.a[k] === 'y' && g ? ' y' : ''}${P.a[k] === 'a' ? ' a' : ''}${tm && !sec.has(k) ? ' tamam' : ''}" data-c="${k}">${num.has(k) ? `<small>${num.get(k)}</small>` : ''}${g}</i>`; }
      q('#cg-iz').innerHTML = h;
      q('#cg-ip').innerHTML = o ? `<b>${o.n} ${o.dik ? '↓' : '→'}</b>${esc(o.c)} <small style="opacity:.7">(${o.w.length} ${t('harf', 'letters')})</small>` : '';
      const lis = dik => B.Y.filter(w => w.dik === dik).map(w => `<p data-w="${B.Y.indexOf(w)}" class="${w === o ? 'ak' : ''}${tamamMi(w) ? ' tamam' : ''}"><b>${w.n}.</b> ${esc(w.c)}</p>`).join('');
      q('#cg-lis').innerHTML = `<div><h4>${t('Soldan sağa →', 'Across →')}</h4>${lis(false)}</div><div><h4>${t('Yukarıdan aşağı ↓', 'Down ↓')}</h4>${lis(true)}</div>`;
    }
    function sakla() { if (!P || !P.gunluk) return; D[kk()] = { g: GN, G: P.G, t: P.t, ip: P.ip, a: P.a }; kaydet(); }
    function ilerle(yon) { const o = kelimeAt(P.s, P.dik); if (!o) return; const L2 = hucreler(o), i = L2.indexOf(P.s); if (yon > 0) { for (let j = i + 1; j < L2.length; j++) if (!P.G[L2[j]]) { P.s = L2[j]; return; } if (i + 1 < L2.length) P.s = L2[i + 1]; } else if (i > 0) P.s = L2[i - 1]; }
    function yaz(h) {
      if (!P || P.bit) return;
      if (h === '⌫') { if (P.G[P.s] && P.a[P.s] !== 'a') { delete P.G[P.s]; delete P.a[P.s]; } else { ilerle(-1); if (P.a[P.s] !== 'a') { delete P.G[P.s]; delete P.a[P.s]; } } ciz(); return; }
      if (P.a[P.s] === 'a') { ilerle(1); ciz(); return; }
      P.G[P.s] = h; delete P.a[P.s]; ses('tap'); const o = kelimeAt(P.s, P.dik), once = o && tamamMi(o);
      ilerle(1); if (o && once) { ses('score'); const sonraki = P.B.Y.find(w => !tamamMi(w)); if (sonraki && hucreler(o).every(k => P.G[k])) { P.s = hucreler(sonraki).find(k => !P.G[k]) || sonraki.y * 100 + sonraki.x; P.dik = sonraki.dik; } }
      if ([...P.H].every(([k, v]) => P.G[k] === v)) return bitir();
      ciz(); sakla();
    }
    function bitir() {
      P.bit = true; clearInterval(sureT); ciz(); D.coz++; ses('win'); try { window.FX && FX.confetti && FX.confetti(); } catch (e) { }
      if (P.gunluk) { D[gk()] = { g: GN, s: P.t, ip: P.ip }; D[kk()] = null; if (window.Seri) Seri.kaydet(sid(), GN, { ok: true, b: P.ip === 0 ? 3 : P.ip <= 3 ? 2 : 1 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(D.coz); try { window.Progress && Progress.olay('cengel_bitti'); } catch (e) { }
      const sure = t(`${Math.floor(P.t / 60)} dk ${P.t % 60} sn`, `${Math.floor(P.t / 60)} min ${P.t % 60} s`);
      oyun._paylas = t(`Çengel Bulmaca${P.gunluk ? ' · günün bulmacası #' + (GN + 1) : ''}: ${sure}${P.ip ? `, ${P.ip} ipucu` : ', ipucusuz'} ✏️`, `Mini Crossword${P.gunluk ? ' · daily puzzle #' + (GN + 1) : ''}: ${sure}${P.ip ? `, ${P.ip} hints` : ', no hints'} ✏️`) + '\nerdevelop.com/oyunlar/#o/cengel';
      const eskiAlt = q('.cg-alt'); if (eskiAlt) eskiAlt.remove();
      q('.cg-tus').outerHTML = `<div class="cg-son"><h3>🎉 ${t('Bulmaca tamam!', 'Puzzle solved!')}</h3><p>${sure}${P.ip ? t(` · ${P.ip} harf açtın`, ` · ${P.ip} letters revealed`) : t(' · hiç ipucu almadan', ' · no hints at all')}</p><div class="cg-alt"><button data-a="serbest">🎲 ${t('Yeni bulmaca', 'New puzzle')}</button><button data-a="paylas">${t('Paylaş', 'Share')}</button></div></div>`;
      if (P.gunluk && window.Seri) kok.appendChild(Seri.panel(sid(), { etiketler: ETK(), baslik: t('Günün bulmacası', 'Daily puzzle'), api }));
    }
    kok.addEventListener('click', e => {
      const c = e.target.closest('[data-c]'); if (c && P && !P.bit) { const k = +c.dataset.c; if (k === P.s) P.dik = !P.dik; else { P.s = k; if (!kelimeAt(k, P.dik)) P.dik = !P.dik; } ciz(); return; }
      const w = e.target.closest('[data-w]'); if (w && P) { const o = P.B.Y[+w.dataset.w]; P.dik = o.dik; P.s = hucreler(o).find(k => !P.G[k]) || o.y * 100 + o.x; ciz(); q('#cg-iz').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const dl = e.target.closest('[data-dil]'); if (dl) { D.dil = dl.dataset.dil; kaydet(); ses('click'); return yukle(); }
      const h = e.target.closest('[data-h]'); if (h) return yaz(h.dataset.h);
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'menu') { sakla(); menu(); } else if (a === 'serbest') basla(false);
      else if (a === 'gunluk') { const G0 = D[gk()]; if (G0 && G0.g === GN) { kok.innerHTML = `<div class="cg-son"><h3>${t('Bugünün bulmacası tamam ✓', 'Today’s puzzle is done ✓')}</h3><p>${t(`${Math.floor(G0.s / 60)} dk ${G0.s % 60} sn · yarın yenisi gelecek.`, `${Math.floor(G0.s / 60)} min ${G0.s % 60} s · a new one tomorrow.`)}</p><button class="cg-b ana" data-a="serbest">🎲 ${t('Yeni bulmaca', 'New puzzle')}</button><button class="cg-b" data-a="menu">${t('Menü', 'Menu')}</button></div>`; if (window.Seri) kok.appendChild(Seri.panel(sid(), { etiketler: ETK(), baslik: t('Günün bulmacası', 'Daily puzzle'), api })); return; } basla(true); }
      else if (a === 'yon') { if (!P) return; const k = kelimeAt(P.s, !P.dik); if (k) { P.dik = !P.dik; ciz(); } }
      else if (a === 'harf') { if (!P || P.bit) return; const o = kelimeAt(P.s, P.dik); const L2 = o ? hucreler(o).filter(k => P.G[k] !== P.H.get(k)) : []; const k = L2.includes(P.s) ? P.s : L2[0]; if (k == null) return; P.G[k] = P.H.get(k); P.a[k] = 'a'; P.ip++; ses('click'); if ([...P.H].every(([x, v]) => P.G[x] === v)) return bitir(); ciz(); sakla(); }
      else if (a === 'kontrol') { if (!P || P.bit) return; let y = 0; for (const [k, v] of P.H) if (P.G[k] && P.G[k] !== v) { P.a[k] = 'y'; y++; } ciz(); ses(y ? 'bad' : 'score'); api.toast && api.toast(y ? t(`${y} harf yanlış (kırmızı)`, `${y} wrong letters (red)`) : t('Şimdiye kadar her şey doğru!', 'Everything is correct so far!')); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast(t('Sonuç kopyalandı', 'Result copied')); } catch (x) { } }
    });
    const tus = e => { if (!P || P.bit || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { e.preventDefault(); return yaz('⌫'); } if (e.key.startsWith('Arrow')) { e.preventDefault(); const dik = e.key === 'ArrowUp' || e.key === 'ArrowDown', s = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1; let k = P.s; for (let i = 0; i < 12; i++) { k += dik ? s * 100 : s; if (P.H.has(k)) { P.s = k; if (kelimeAt(k, dik)) P.dik = dik; break; } } ciz(); return; } if (e.key.length !== 1) return; const h = EN() ? e.key.toUpperCase() : e.key.toLocaleUpperCase('tr-TR'); if ((EN() ? HARF_EN : HARF).includes(h)) { e.preventDefault(); yaz(h); } };
    addEventListener('keydown', tus);
    api.onCleanup(() => { canli = false; clearInterval(sureT); sakla(); removeEventListener('keydown', tus); root.classList.remove('cg-mount'); });
    if (/[?&]cgtest/.test(location.search)) window.__cg = { P: () => P, yaz };
  }
});
})();
