/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Ülke Bulmaca — dünya haritasında 195 ülkeyi tanı. Kipler: Haritada bul (adı verilen ülkeyi haritada göster), Hangi ülke? (parlayan
   ülkenin adını seç), Başkent (başkenti verilen ülkeyi bul), Bayrak (bayrağı gösterilen ülkeyi bul), Keşfet (dokun, bilgisini gör) ve
   herkese aynı 10 sorulu günün turu. Harita iki parmakla yakınlaşır, sürüklenir; + − düğmeleri de var. Küçük ülkeler daireyle gösterilir.
   Veri: oyunlar/veri/dunya.json (world-atlas / Natural Earth, ISC) + oyunlar/veri/ulkeler.json (Bayrak Bil ile ortak). */
(function () {
'use strict';
if (!window.registerGame) return;
const KITA = { Avrupa: ['Avrupa', 'Europe', '#c7d2fe'], Asya: ['Asya', 'Asia', '#fde68a'], Afrika: ['Afrika', 'Africa', '#fed7aa'], Amerika: ['Amerika', 'Americas', '#bbf7d0'], Okyanusya: ['Okyanusya', 'Oceania', '#bae6fd'] };
/* kıtaya göre açılış görünümü (harita birimi; tüm harita 1000 × 444) */
const KVB = { Avrupa: [418, 38, 236, 105], Asya: [520, 30, 420, 186], Afrika: [330, 125, 500, 222], Amerika: [60, 30, 560, 249], Okyanusya: [700, 175, 300, 133] };
const KUCUK = 2.5; /* bu alanın (harita birimi²) altındaki ülkeler ayrıca daireyle işaretlenir */
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bay = (k, s) => `<img class="ub-bay" src="veri/bayrak/${k}.svg" alt="" draggable="false"${s ? ` style="${s}"` : ''}>`;
const CSS = `
.ub-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.ub{width:min(900px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none;position:relative}
.ub-menu{display:flex;flex-direction:column;gap:9px;width:min(460px,100%);margin:0 auto}.ub-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.ub-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.ub-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);text-align:left}.ub-b small{display:block;font-weight:600;font-size:12.5px;color:var(--ink-soft);margin-top:2px}.ub-b.ana{background:var(--accent);color:#fff}.ub-b.ana small{color:rgba(255,255,255,.85)}
.ub-sec{display:flex;gap:5px;flex-wrap:wrap}.ub-sec button{flex:1 0 auto;padding:8px 10px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:12.5px;color:var(--ink)}.ub-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.ub-ust{display:flex;gap:6px;align-items:stretch}.ub-ust>button{flex:none;width:42px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.ub-soru{flex:1;padding:8px 12px;border-radius:12px;background:var(--card);box-shadow:inset 0 0 0 2px var(--accent-soft);font-weight:800;font-size:15px;line-height:1.3;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px}.ub-soru b{font-size:19px;color:var(--accent-ink)}.ub-soru small{color:var(--ink-soft);font-weight:800;font-size:12px;white-space:nowrap}
.ub-soru .ub-bay{height:34px;width:auto;border-radius:4px;box-shadow:0 0 0 1px rgba(0,0,0,.12);vertical-align:middle;margin-left:4px}
.ub-har{position:relative;border-radius:16px;background:#dbeafe;overflow:hidden;touch-action:none;aspect-ratio:1000/444}@media (max-width:640px){.ub-har{aspect-ratio:3/2}}
.ub-har svg{display:block;width:100%;height:100%}.ub-har path,.ub-har circle{stroke:#fff;stroke-width:.7;vector-effect:non-scaling-stroke;transition:fill .2s}.ub-har [data-k]{cursor:pointer}
.ub-har .ub-x{fill:#cbd5e1;stroke:#fff}
.ub-har circle{stroke-width:1.2;fill-opacity:.92}
.ub-har .hedef{fill:#f59e0b!important;animation:ubH 1s ease-in-out infinite}@keyframes ubH{50%{fill:#ea580c}}
.ub-har .dogru{fill:#22c55e!important}.ub-har .yanlis{fill:#f43f5e!important}.ub-har .secili{fill:#6366f1!important}
@media (hover:hover){.ub-har [data-k]:hover{filter:brightness(.9)}}
.ub-zum{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:5px}.ub-zum button{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.92);font-weight:900;font-size:17px;color:#334155;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.ub-etiket{position:absolute;pointer-events:none;transform:translate(-50%,-125%);padding:3px 8px;border-radius:8px;background:#1e293b;color:#fff;font-weight:800;font-size:12.5px;white-space:nowrap}
.ub-sec4{display:grid;grid-template-columns:1fr 1fr;gap:7px}.ub-sec4 button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.ub-sec4 button.dogru{background:#bbf7d0;color:#166534}.ub-sec4 button.yanlis{background:#fecdd3;color:#9f1239}
.ub-bilgi{padding:10px 12px;border-radius:12px;background:var(--bg2);font-weight:700;font-size:13.5px;line-height:1.5;color:var(--ink-soft);min-height:20px}.ub-bilgi b{color:var(--ink)}.ub-bilgi .ub-bay{height:26px;width:auto;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.12);vertical-align:middle;margin-right:6px}
.ub-ilerle{display:flex;gap:4px}.ub-ilerle i{flex:1;height:6px;border-radius:3px;background:var(--bg2)}.ub-ilerle i.d{background:#4ade80}.ub-ilerle i.y{background:#fb7185}.ub-ilerle i.s{background:var(--accent)}
.ub-son{display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:16px;background:var(--card);box-shadow:0 0 0 2px var(--accent-soft);text-align:center;width:min(520px,100%);margin:0 auto}.ub-son h3{margin:0;font-size:22px}.ub-son p{margin:0;font-weight:700;color:var(--ink-soft)}.ub-son .izgara{font-size:20px;letter-spacing:2px}
`;
const KAPAK = '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#dbeafe"/><path d="M10 26l10-6 12 2 6 8-4 8-8 4-4 10-6-2-2-12-6-4z" fill="#bbf7d0" stroke="#fff" stroke-width="1.6"/><path d="M28 52l8 2 4 8-2 12-6 6-2-10-4-8z" fill="#bbf7d0" stroke="#fff" stroke-width="1.6"/><path d="M44 22l8-4 8 2 12-2 10 6-2 10-8 2-6 6-8-2-6 2-6-4z" fill="#fde68a" stroke="#fff" stroke-width="1.6"/><path d="M44 42l10 0 6 6-2 12-6 8-4-6-4-10z" fill="#fbbf24" stroke="#fff" stroke-width="1.6"/><path d="M68 58l10-2 4 6-6 6-8-2z" fill="#bae6fd" stroke="#fff" stroke-width="1.6"/><circle cx="52" cy="52" r="2.400" fill="#1e293b"/></svg>';
registerGame({
  id: 'ulkebulmaca', title: 'Ülke Bulmaca', category: 'Bulmaca', tags: 'ülke bulmaca dünya haritası ülkeler başkent bayrak kıta coğrafya bilgi yarışması günlük öğren world map countries', noRestart: true, gunluk: true,
  aciklama: 'Dünya haritasında 195 ülkeyi tanı: adı verilen ülkeyi bul, parlayan ülkenin adını seç, başkentten ya da bayraktan ülkeyi çıkar. Her gün herkese aynı 10 soru, keşfet kipi ve kıta seçimi.',
  cover: KAPAK,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  shareText() { return this._paylas || 'Ülke Bulmaca: dünya haritasında ülkeleri bul!'; },
  render(root, api) {
    const oyun = this, GN = gun();
    if (!document.getElementById('ub-css')) { const s = document.createElement('style'); s.id = 'ub-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ub-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, kita: 'hepsi', oyn: 0, en: 0, gunB: -1, gunO: null, bilinen: {}, dil: window.Dil && Dil.en ? 'en' : 'tr' }, (api.loadState && api.loadState()) || {});
    const EN = () => D.dil === 'en', t = (tr, en) => EN() ? en : tr, ad = u => EN() ? u.ae || u.a : u.a, bk = u => EN() ? u.be || u.b : u.b, kt = k => KITA[k] ? KITA[k][EN() ? 1 : 0] : k;
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'ub' }); root.append(kok); const q = s => kok.querySelector(s);
    let U = null, UK = {}, DIGER = '', TAB = { x: 0, y: 0, w: 1000, h: 444 }, kip = '', T = null, vb = Object.assign({}, TAB), canli = true;
    kok.innerHTML = `<p style="text-align:center;font-weight:700;color:var(--ink-soft)">${t('Harita yükleniyor…', 'Loading map…')}</p>`;
    Promise.all([fetch('veri/dunya.json').then(r => r.json()), fetch('veri/ulkeler.json').then(r => r.json())]).then(([H, L]) => {
      const G = {}; H.u.forEach(x => G[x.k] = x);
      U = L.filter(u => G[u.k]).map(u => Object.assign({}, u, { d: G[u.k].d, c: G[u.k].c, ar: G[u.k].a, w: G[u.k].w, h: G[u.k].h, n: G[u.k].n }));
      U.forEach(u => UK[u.k] = u); DIGER = H.x; TAB = { x: H.tab[0], y: H.tab[1], w: H.tab[2], h: H.tab[3] }; vb = Object.assign({}, TAB);
      if (canli) menu();
    }).catch(() => { kok.innerHTML = `<p style="text-align:center">${t('Harita yüklenemedi. Bağlantını kontrol edip yeniden dene.', 'Could not load the map. Check your connection and try again.')}</p>`; });
    const havuz = () => U.filter(u => D.kita === 'hepsi' || u.t === D.kita);
    /* harita kutusunun en-boy oranı (telefonda daha uzun); görünüm (vb) hep bu orandadır */
    const AR = () => { const h = q('#ub-har'); return h && h.clientWidth ? h.clientHeight / h.clientWidth : TAB.h / TAB.w; };
    const sigdir = (x, y, w, h) => { const a = AR(), nw = Math.min(TAB.w, Math.max(w, h / a)), nh = nw * a; return { x: x + w / 2 - nw / 2, y: y + h / 2 - nh / 2, w: nw, h: nh }; };
    const tamV = (kesf) => { const v = D.kita !== 'hepsi' && (kesf || kip !== 'gunluk') && KVB[D.kita] ? sigdir(...KVB[D.kita]) : sigdir(TAB.x, TAB.y, TAB.w, TAB.h); return v; };
    function menu() {
      kip = ''; T = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="ub-menu"><h2>🌍 ${t('Ülke Bulmaca', 'Country Quiz')}</h2><p>${t('Dünya haritasında 195 ülkeyi ne kadar iyi tanıyorsun?', 'How well do you know the 195 countries on the world map?')}</p>
        <div class="ub-sec">${[['tr', '🇹🇷 Türkçe'], ['en', '🇬🇧 English']].map(([k, x]) => `<button data-dil="${k}" class="${D.dil === k ? 'ak' : ''}">${x}</button>`).join('')}</div>
        <button class="ub-b ana" data-a="gunluk">📅 ${t('Günün turu', 'Daily round')}${g ? ` · ${D.gunO.d}/10 ✓` : ''}<small>${t('Herkese aynı 10 soru: harita, isim, başkent ve bayrak karışık', 'The same 10 questions for everyone: map, names, capitals and flags')}</small></button>
        <p style="text-align:left;font-size:13px;font-weight:800">${t('Serbest oyunda kıta:', 'Continent for free play:')}</p>
        <div class="ub-sec">${[['hepsi', t('Tümü', 'All')], ...Object.keys(KITA).map(k => [k, kt(k)])].map(([k, x]) => `<button data-kita="${k}" class="${D.kita === k ? 'ak' : ''}">${x}</button>`).join('')}</div>
        <button class="ub-b" data-a="bul">📍 ${t('Haritada bul', 'Find on the map')}<small>${t('Adı verilen ülkeyi haritada göster', 'Tap the named country on the map')}</small></button>
        <button class="ub-b" data-a="hangi">❓ ${t('Hangi ülke?', 'Which country?')}<small>${t('Haritada parlayan ülkenin adını seç', 'Pick the name of the highlighted country')}</small></button>
        <button class="ub-b" data-a="baskent">🏛️ ${t('Başkentten bul', 'Find by capital')}<small>${t('Başkenti verilen ülkeyi haritada bul', 'Find the country of the given capital')}</small></button>
        <button class="ub-b" data-a="bayrak">🏳️ ${t('Bayraktan bul', 'Find by flag')}<small>${t('Bayrağı gösterilen ülkeyi haritada bul', 'Find the country of the flag shown')}</small></button>
        <button class="ub-b" data-a="kesfet">🔎 ${t('Keşfet', 'Explore')}<small>${t('Haritada gezin, bir ülkeye dokun ve bilgisini gör', 'Browse the map and tap a country to learn about it')}</small></button>
        ${D.oyn ? `<p>${t(`${D.oyn} tur oynadın · en iyi: ${D.en}/10`, `${D.oyn} rounds played · best: ${D.en}/10`)}</p>` : ''}</div>`;
    }
    /* ---------- harita ---------- */
    const renk = u => (kip !== 'kesfet' && kip !== 'gunluk' && D.kita !== 'hepsi' && u.t !== D.kita) ? '#e2e8f0' : KITA[u.t][2];
    function harita() {
      const kucuk = U.filter(u => u.ar < KUCUK);
      return `<div class="ub-har" id="ub-har"><svg viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid meet"><path class="ub-x" d="${DIGER}"/>${U.filter(u => u.d).map(u => `<path data-k="${u.k}" d="${u.d}" fill="${renk(u)}"/>`).join('')}<g id="ub-nk">${kucuk.map(u => `<circle data-k="${u.k}" cx="${u.c[0]}" cy="${u.c[1]}" r="3" fill="${renk(u)}"/>`).join('')}</g></svg>
        <div class="ub-zum"><button data-z="+" aria-label="${t('Yakınlaştır', 'Zoom in')}">+</button><button data-z="-" aria-label="${t('Uzaklaştır', 'Zoom out')}">−</button><button data-z="0" aria-label="${t('Tüm harita', 'Whole map')}">⟲</button></div></div>`;
    }
    const svg = () => q('#ub-har svg'), yollar = k => kok.querySelectorAll(`#ub-har [data-k="${k}"]`);
    const sinifEkle = (k, c) => yollar(k).forEach(p => p.classList.add(c));
    /* küçük ülke dairelerinin yarıçapı yakınlaştıkça küçülür, ekranda hep ~6 px kalır */
    function daireler() { const h = q('#ub-har'); if (!h) return; const r = h.getBoundingClientRect(), k = Math.max(vb.w / (r.width || 1), vb.h / (r.height || 1)); const rr = Math.max(.12, 4.5 * k); kok.querySelectorAll('#ub-nk circle').forEach(c => c.setAttribute('r', rr.toFixed(2))); }
    function vbUygula() { const s = svg(); if (s) s.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); daireler(); etiketYenile(); }
    const MINW = () => TAB.w / 40;
    function sinirla() { vb.w = Math.max(MINW(), Math.min(TAB.w, vb.w)); vb.h = vb.w * AR(); vb.x = Math.max(TAB.x - vb.w * .1, Math.min(TAB.x + TAB.w - vb.w * .9, vb.x)); vb.y = vb.h >= TAB.h ? TAB.y + (TAB.h - vb.h) / 2 : Math.max(TAB.y - vb.h * .1, Math.min(TAB.y + TAB.h - vb.h * .9, vb.y)); }
    function zum(k, cx, cy) { const nw = Math.max(MINW(), Math.min(TAB.w, vb.w / k)); if (cx == null) { cx = vb.x + vb.w / 2; cy = vb.y + vb.h / 2; } const fx = (cx - vb.x) / vb.w, fy = (cy - vb.y) / vb.h; vb.x = cx - fx * nw; vb.y = cy - fy * (nw * AR()); vb.w = nw; sinirla(); vbUygula(); }
    /* ülkeyi ortala; genişlik verilmezse ülkenin boyuna göre seç */
    function odakla(u, w) { if (!w) w = Math.max(110, Math.min(TAB.w / 2, Math.max(u.w, u.h / AR()) * 4)); vb.w = w; vb.h = vb.w * AR(); vb.x = u.c[0] - vb.w / 2; vb.y = u.c[1] - vb.h / 2; sinirla(); vbUygula(); }
    function haritaBagla(dokun) {
      const h = q('#ub-har'), P = new Map(); let bas = null, iki = null;
      const svgXY = (cx, cy) => { const r = h.getBoundingClientRect(), k = Math.max(vb.w / r.width, vb.h / r.height), ox = (r.width - vb.w / k) / 2, oy = (r.height - vb.h / k) / 2; return [vb.x + (cx - r.left - ox) * k, vb.y + (cy - r.top - oy) * k, k]; };
      h.addEventListener('pointerdown', e => { if (e.target.closest('.ub-zum')) return; try { h.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) bas = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, oynadi: false }; else if (P.size === 2) { const [a, b] = [...P.values()]; iki = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: vb.w, m: svgXY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; bas && (bas.oynadi = true); } });
      h.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
        if (P.size === 2 && iki) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); const nw = Math.max(MINW(), Math.min(TAB.w, iki.w * iki.d / d)); const [mx, my] = iki.m; const fx = (mx - vb.x) / vb.w, fy = (my - vb.y) / vb.h; vb.x = mx - fx * nw; vb.y = my - fy * nw * AR(); vb.w = nw; sinirla(); vbUygula(); return; }
        if (bas && P.size === 1) { const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (Math.hypot(dx, dy) > 7) bas.oynadi = true; if (bas.oynadi && vb.w < TAB.w - 1) { const [, , k] = svgXY(0, 0); vb.x = bas.vx - dx * k; vb.y = bas.vy - dy * k; sinirla(); vbUygula(); } } });
      const birak = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) iki = null; if (!P.size && bas) { if (!bas.oynadi) { const el = document.elementFromPoint(e.clientX, e.clientY), p = el && el.closest && el.closest('[data-k]'); if (p) dokun(p.dataset.k); } bas = null; } };
      h.addEventListener('pointerup', birak); h.addEventListener('pointercancel', birak);
      h.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = svgXY(e.clientX, e.clientY); zum(e.deltaY < 0 ? 1.25 : 1 / 1.25, x, y); }, { passive: false });
      h.querySelector('.ub-zum').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === '+') zum(1.6); else if (b.dataset.z === '-') zum(1 / 1.6); else { vb = tamV(); vbUygula(); } });
      requestAnimationFrame(daireler);
    }
    let etk = null;
    function etiket(k, metin) { etk = { k, metin }; etiketYenile(); }
    function etiketYenile() { const h = q('#ub-har'); if (!h) return; let x = h.querySelector('.ub-etiket'); if (!etk) { if (x) x.remove(); return; } if (!x) { x = document.createElement('div'); x.className = 'ub-etiket'; h.appendChild(x); } const u = UK[etk.k], r = h.getBoundingClientRect(), k = Math.max(vb.w / r.width, vb.h / r.height), ox = (r.width - vb.w / k) / 2, oy = (r.height - vb.h / k) / 2; x.style.left = ((u.c[0] - vb.x) / k + ox) + 'px'; x.style.top = ((u.c[1] - vb.y) / k + oy) + 'px'; x.textContent = etk.metin; }
    /* ---------- tur ---------- */
    function turKur(k) {
      kip = k; vb = tamV(); etk = null; const g = k === 'gunluk', r = rng(g ? 53000 + GN * 37 : (Math.random() * 2 ** 31) | 0);
      /* günün turunda çok küçük ada ülkeleri sorulmaz; herkes için adil kalsın */
      let H = (g ? U.filter(u => u.ar >= 1.5) : havuz()).filter(u => k !== 'baskent' || u.b); if (!H.length) H = U.slice();
      for (let i = H.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [H[i], H[j]] = [H[j], H[i]]; }
      const n = Math.min(10, H.length), Q = H.slice(0, n).map((u, i) => ({ u, t: g ? ['bul', 'hangi', 'baskent', 'bayrak', 'bul'][i % 5] : k }));
      Q.forEach(s => { if (s.t === 'baskent' && !s.u.b) s.t = 'bul'; if (s.t === 'hangi') { const kom = s.u.n.map(x => UK[x]).filter(Boolean), ayni = U.filter(x => x !== s.u && x.t === s.u.t), sec = [s.u]; let d = 0; while (sec.length < 4 && d++ < 200) { const kaynak = kom.length && r() < .6 ? kom : ayni.length > 3 ? ayni : U; const x = kaynak[Math.floor(r() * kaynak.length)]; if (!sec.includes(x)) sec.push(x); } for (let i = sec.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sec[i], sec[j]] = [sec[j], sec[i]]; } s.sec = sec.map(x => x.k); } });
      T = { Q, i: 0, son: [], t0: Date.now(), g, cevap: false };
      kok.innerHTML = `<div class="ub-ust"><button data-a="menu" aria-label="${t('Menü', 'Menu')}">‹</button><div class="ub-soru" id="ub-soru"></div></div><div class="ub-ilerle" id="ub-il">${Q.map(() => '<i></i>').join('')}</div>${harita()}<div id="ub-alt"></div>`;
      vb = tamV(); sinirla(); vbUygula(); haritaBagla(haritaDokun); soru();
    }
    const ipucu = () => `<div class="ub-bilgi">${t('İpucu: yakınlaştırmak için iki parmağını aç ya da + düğmesine bas. Küçük ülkeler daireyle gösterilir.', 'Tip: pinch or press + to zoom in. Small countries are shown as circles.')}</div>`;
    function soru() {
      const s = T.Q[T.i]; T.cevap = false; q('#ub-il').children[T.i].className = 's'; etk = null; etiketYenile();
      kok.querySelectorAll('#ub-har [data-k]').forEach(p => p.classList.remove('hedef', 'dogru', 'yanlis', 'secili'));
      const no = `<small>${T.i + 1}/${T.Q.length}</small>`;
      if (s.t === 'bul') { q('#ub-soru').innerHTML = `<span>${t('Haritada bul:', 'Find:')} <b>${esc(ad(s.u))}</b></span>${no}`; q('#ub-alt').innerHTML = ipucu(); }
      else if (s.t === 'baskent') { q('#ub-soru').innerHTML = `<span>${t('Başkenti', 'Capital:')} <b>${esc(bk(s.u))}</b>${t(' olan ülke?', '')}</span>${no}`; q('#ub-alt').innerHTML = `<div class="ub-bilgi">${t('Haritada o ülkeye dokun.', 'Tap that country on the map.')}</div>`; }
      else if (s.t === 'bayrak') { q('#ub-soru').innerHTML = `<span>${t('Bu bayrak hangi ülkenin?', 'Whose flag is this?')} ${bay(s.u.k)}</span>${no}`; q('#ub-alt').innerHTML = `<div class="ub-bilgi">${t('Haritada o ülkeye dokun.', 'Tap that country on the map.')}</div>`; }
      else { q('#ub-soru').innerHTML = `<span>${t('Parlayan ülke hangisi?', 'Which country is highlighted?')}</span>${no}`; sinifEkle(s.u.k, 'hedef'); if (s.u.ar < 40 || T.g || D.kita === 'hepsi') odakla(s.u); q('#ub-alt').innerHTML = `<div class="ub-sec4">${s.sec.map(k => `<button data-c="${k}">${esc(ad(UK[k]))}</button>`).join('')}</div>`; }
    }
    const bilgi = u => `${bay(u.k)}<b>${esc(ad(u))}</b> · ${kt(u.t)}${u.b ? ` · ${t('başkent', 'capital')} <b>${esc(bk(u))}</b>` : ''}`;
    function cevapla(dogru, secilen) {
      const s = T.Q[T.i]; T.cevap = true; T.son.push(dogru ? 1 : 0); q('#ub-il').children[T.i].className = dogru ? 'd' : 'y';
      ses(dogru ? 'score' : 'bad'); D.bilinen[s.u.k] = (D.bilinen[s.u.k] || 0) + (dogru ? 1 : 0);
      yollar(s.u.k).forEach(p => { p.classList.remove('hedef'); p.classList.add('dogru'); }); if (!dogru && secilen && secilen !== s.u.k) sinifEkle(secilen, 'yanlis');
      if (!dogru && s.t !== 'hangi') odakla(s.u);
      etiket(s.u.k, ad(s.u));
      q('#ub-alt').innerHTML = `<div class="ub-bilgi">${dogru ? '✅ ' + t('Doğru!', 'Correct!') + ' ' : '❌ '}${bilgi(s.u)}${!dogru && secilen && secilen !== s.u.k && s.t !== 'hangi' ? `<br>${t('Senin dokunduğun:', 'You tapped:')} ${esc(ad(UK[secilen]))}` : ''}</div><button class="ub-b ana" data-a="sonraki" style="text-align:center;margin-top:7px">${T.i + 1 < T.Q.length ? t('Sonraki ›', 'Next ›') : t('Sonucu gör', 'See result')}</button>`;
    }
    function haritaDokun(k) {
      if (!UK[k]) return;
      if (kip === 'kesfet') { kesfetGoster(k); return; }
      if (!T || T.cevap) return; const s = T.Q[T.i]; if (s.t === 'hangi') return;
      cevapla(k === s.u.k, k);
    }
    function bitir() {
      const d = T.son.reduce((a, b) => a + b, 0), sure = Math.round((Date.now() - T.t0) / 1000), izgara = T.son.map(v => v ? '🟩' : '🟥').join('');
      D.oyn++; if (d > D.en) D.en = d;
      if (T.g) { D.gunO = { g: GN, d, s: sure, z: izgara }; if (window.Seri) Seri.kaydet('ulkebulmaca', GN, { ok: d >= 6, b: d >= 10 ? 3 : d >= 8 ? 2 : d >= 6 ? 1 : 0 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(d * 10); ses(d >= 8 ? 'win' : 'click'); try { window.Progress && Progress.olay('ulkebulmaca_bitti'); } catch (e) { }
      oyun._paylas = `${t('Ülke Bulmaca', 'Country Quiz')}${T.g ? ' · ' + t('günün turu', 'daily') + ' #' + (GN + 1) : ''}: ${d}/10\n${izgara}\nerdevelop.com/oyunlar/#o/ulkebulmaca`;
      const yanlis = T.Q.filter((_, i) => !T.son[i]);
      kok.innerHTML = `<div class="ub-son"><h3>${d === 10 ? '🏆 ' + t('Kusursuz!', 'Perfect!') : d >= 8 ? '👏 ' + t('Harika!', 'Great!') : d >= 5 ? t('Fena değil!', 'Not bad!') : t('Biraz daha çalışalım', 'Keep practising')}</h3><p class="izgara">${izgara}</p><p>${t(`${d}/10 doğru · ${sure} saniye`, `${d}/10 correct · ${sure} seconds`)}</p>
        ${yanlis.length ? `<p style="font-size:13px">${t('Tekrar bakmaya değer:', 'Worth another look:')} ${yanlis.map(s => esc(ad(s.u))).join(', ')}</p>` : ''}
        <button class="ub-b ana" data-a="${T.g ? 'bul' : kip}" style="text-align:center">↻ ${T.g ? t('Serbest oyna', 'Free play') : t('Yeni tur', 'New round')}</button><button class="ub-b" data-a="paylas" style="text-align:center">${t('Paylaş', 'Share')}</button><button class="ub-b" data-a="menu" style="text-align:center">${t('Menü', 'Menu')}</button></div>`;
      if (T.g && window.Seri) kok.appendChild(Seri.panel('ulkebulmaca', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: t('Günün turu', 'Daily round'), api }));
    }
    /* ---------- keşfet ---------- */
    function kesfet() {
      kip = 'kesfet'; T = null; etk = null;
      kok.innerHTML = `<div class="ub-ust"><button data-a="menu" aria-label="${t('Menü', 'Menu')}">‹</button><div class="ub-soru"><span>${t('Keşfet: bir ülkeye dokun', 'Explore: tap a country')}</span><small>${t(`${Object.keys(D.bilinen).length}/${U.length} ülke gördün`, `${Object.keys(D.bilinen).length}/${U.length} countries seen`)}</small></div></div>${harita()}<div class="ub-bilgi" id="ub-kb">${t('Haritayı yakınlaştırıp sürükleyebilirsin.', 'You can zoom and drag the map.')}</div>`;
      vb = tamV(true); sinirla(); vbUygula(); haritaBagla(haritaDokun);
    }
    function kesfetGoster(k) {
      const u = UK[k]; kok.querySelectorAll('#ub-har .secili').forEach(x => x.classList.remove('secili')); sinifEkle(k, 'secili'); etiket(k, ad(u)); ses('tap');
      if (D.bilinen[k] == null) { D.bilinen[k] = 0; kaydet(); }
      const kom = u.n.map(x => UK[x]).filter(Boolean).map(x => esc(ad(x)));
      q('#ub-kb').innerHTML = `${bilgi(u)}<br>${t('Komşuları:', 'Neighbours:')} ${kom.join(', ') || t('kara sınırı yok', 'no land border')}`;
    }
    kok.addEventListener('click', e => {
      const dl = e.target.closest('[data-dil]'); if (dl) { D.dil = dl.dataset.dil; kaydet(); ses('click'); return menu(); }
      const kt_ = e.target.closest('[data-kita]'); if (kt_) { D.kita = kt_.dataset.kita; kaydet(); ses('click'); return menu(); }
      const c = e.target.closest('[data-c]'); if (c && T && !T.cevap) { const k = c.dataset.c, s = T.Q[T.i], ok = k === s.u.k; c.classList.add(ok ? 'dogru' : 'yanlis'); if (!ok) { const d = kok.querySelector(`[data-c="${s.u.k}"]`); d && d.classList.add('dogru'); } kok.querySelectorAll('[data-c]').forEach(b => b.disabled = true); cevapla(ok, k); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'menu') menu(); else if (a === 'kesfet') kesfet();
      else if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) { kok.innerHTML = `<div class="ub-son"><h3>${t('Bugünün turu tamam', 'Today’s round is done')}</h3><p class="izgara">${D.gunO.z}</p><p>${t(`${D.gunO.d}/10 doğru · ${D.gunO.s} sn. Yarın yeni sorular!`, `${D.gunO.d}/10 correct · ${D.gunO.s} s. New questions tomorrow!`)}</p><button class="ub-b ana" data-a="bul" style="text-align:center">📍 ${t('Serbest oyna', 'Free play')}</button><button class="ub-b" data-a="menu" style="text-align:center">${t('Menü', 'Menu')}</button></div>`; if (window.Seri) kok.appendChild(Seri.panel('ulkebulmaca', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: t('Günün turu', 'Daily round'), api })); return; } turKur('gunluk'); }
      else if (a === 'bul' || a === 'hangi' || a === 'baskent' || a === 'bayrak') turKur(a);
      else if (a === 'sonraki') { if (T.i + 1 < T.Q.length) { T.i++; vb = tamV(); vbUygula(); soru(); } else bitir(); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast(t('Sonuç kopyalandı', 'Result copied')); } catch (x) { } }
    });
    const boyut = () => { if (!q('#ub-har')) return; sinirla(); vbUygula(); }; window.addEventListener('resize', boyut);
    api.onCleanup(() => { canli = false; window.removeEventListener('resize', boyut); root.classList.remove('ub-mount'); });
    if (/[?&]ubtest/.test(location.search)) window.__ub = { T: () => T, U: () => U, vb: () => vb };
  }
});
})();
