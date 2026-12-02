/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* İl Bulmaca — Türkiye haritasında illeri tanı. Kipler: Haritada bul (adı verilen ili haritada göster), Hangi il? (vurgulanan ilin adını
   seç), Plaka (plakası verilen ili bul), Keşfet (serbestçe dokun, bilgisini gör) ve herkese aynı 10 sorulu günün turu.
   Harita iki parmakla yakınlaşır, sürüklenir; + − düğmeleri de var. Veri: oyunlar/veri/iller.json (turkey-map-react, MIT). */
(function () {
'use strict';
if (!window.registerGame) return;
const BOLGE = { marmara: ['Marmara', '#c7d2fe'], ege: ['Ege', '#bae6fd'], akdeniz: ['Akdeniz', '#fed7aa'], 'ic-anadolu': ['İç Anadolu', '#fde68a'], karadeniz: ['Karadeniz', '#bbf7d0'], 'dogu-anadolu': ['Doğu Anadolu', '#e9d5ff'], 'guneydogu-anadolu': ['Güneydoğu Anadolu', '#fecdd3'] };
const TAB = { x: 12, y: 132, w: 1026, h: 466 };
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
.ib-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.ib{width:min(760px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none;position:relative}
.ib-menu{display:flex;flex-direction:column;gap:9px;width:min(460px,100%);margin:0 auto}.ib-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.ib-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.ib-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);text-align:left}.ib-b small{display:block;font-weight:600;font-size:12.5px;color:var(--ink-soft);margin-top:2px}.ib-b.ana{background:var(--accent);color:#fff}.ib-b.ana small{color:rgba(255,255,255,.85)}
.ib-sec{display:flex;gap:5px;flex-wrap:wrap}.ib-sec button{flex:1 0 auto;padding:8px 10px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:12.5px;color:var(--ink)}.ib-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.ib-ust{display:flex;gap:6px;align-items:stretch}.ib-ust>button{flex:none;width:42px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.ib-soru{flex:1;padding:8px 12px;border-radius:12px;background:var(--card);box-shadow:inset 0 0 0 2px var(--accent-soft);font-weight:800;font-size:15px;line-height:1.3;display:flex;align-items:center;justify-content:space-between;gap:8px}.ib-soru b{font-size:19px;color:var(--accent-ink)}.ib-soru small{color:var(--ink-soft);font-weight:800;font-size:12px;white-space:nowrap}
.ib-har{position:relative;border-radius:16px;background:#eef6fb;overflow:hidden;touch-action:none;aspect-ratio:1026/466}
.ib-har svg{display:block;width:100%;height:100%}.ib-har path{stroke:#fff;stroke-width:1.2;vector-effect:non-scaling-stroke;cursor:pointer;transition:fill .2s}
.ib-har path.hedef{fill:#fbbf24!important;animation:ibH 1s ease-in-out infinite}@keyframes ibH{50%{fill:#f59e0b}}
.ib-har path.dogru{fill:#4ade80!important}.ib-har path.yanlis{fill:#fb7185!important}.ib-har path.secili{fill:#818cf8!important}
@media (hover:hover){.ib-har path:hover{filter:brightness(.92)}}
.ib-zum{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:5px}.ib-zum button{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.92);font-weight:900;font-size:17px;color:#334155;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.ib-etiket{position:absolute;pointer-events:none;transform:translate(-50%,-120%);padding:3px 8px;border-radius:8px;background:#1e293b;color:#fff;font-weight:800;font-size:12.5px;white-space:nowrap}
.ib-sec4{display:grid;grid-template-columns:1fr 1fr;gap:7px}.ib-sec4 button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.ib-sec4 button.dogru{background:#bbf7d0;color:#166534}.ib-sec4 button.yanlis{background:#fecdd3;color:#9f1239}
.ib-bilgi{padding:10px 12px;border-radius:12px;background:var(--bg2);font-weight:700;font-size:13.5px;line-height:1.5;color:var(--ink-soft);min-height:20px}.ib-bilgi b{color:var(--ink)}
.ib-ilerle{display:flex;gap:4px}.ib-ilerle i{flex:1;height:6px;border-radius:3px;background:var(--bg2)}.ib-ilerle i.d{background:#4ade80}.ib-ilerle i.y{background:#fb7185}.ib-ilerle i.s{background:var(--accent)}
.ib-son{display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:16px;background:var(--card);box-shadow:0 0 0 2px var(--accent-soft);text-align:center}.ib-son h3{margin:0;font-size:22px}.ib-son p{margin:0;font-weight:700;color:var(--ink-soft)}.ib-son .izgara{font-size:20px;letter-spacing:2px}
`;
registerGame({
  id: 'ilbulmaca', title: 'İl Bulmaca', category: 'Bulmaca', tags: 'il bulmaca türkiye haritası iller plaka bölge coğrafya bilgi yarışması günlük öğren', noRestart: true, gunluk: true,
  aciklama: 'Türkiye haritasında 81 ili tanı: adı verilen ili bul, vurgulanan ilin adını seç, plakadan ili çıkar. Her gün herkese aynı 10 soru, keşfet kipi ve bölge seçimi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef6fb"/><path d="M8 44l8-10 14-4 10 3 12-6 14 2 12 6 6 10-4 10-14 4-12-2-10 6-14-2-10 4-12-6z" fill="#c7d2fe" stroke="#fff" stroke-width="2"/><path d="M40 33l12-6 4 14-10 6-8-4z" fill="#fbbf24" stroke="#fff" stroke-width="2"/><circle cx="47" cy="38" r="2.400" fill="#1e293b"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l3-4 5-1 4-2 5 2 1 5-3 4-6 1-5 1-4-3z"/><circle cx="12" cy="11" r="1.300" fill="currentColor"/></svg>',
  shareText() { return this._paylas || 'İl Bulmaca: Türkiye haritasında illeri bul!'; },
  render(root, api) {
    const oyun = this, GN = gun();
    if (!document.getElementById('ib-css')) { const s = document.createElement('style'); s.id = 'ib-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ib-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, bolge: 'hepsi', oyn: 0, en: 0, gunB: -1, gunO: null, bilinen: {} }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'ib' }); root.append(kok); const q = s => kok.querySelector(s);
    let IL = null, kip = '', T = null, vb = Object.assign({}, TAB), bekleT = 0, canli = true;
    kok.innerHTML = '<p style="text-align:center;font-weight:700;color:var(--ink-soft)">Harita yükleniyor…</p>';
    fetch('veri/iller.json').then(r => r.json()).then(v => { IL = v; if (canli) menu(); }).catch(() => { kok.innerHTML = '<p style="text-align:center">Harita yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>'; });
    const havuz = () => IL.filter(c => D.bolge === 'hepsi' || c.b === D.bolge);
    function menu() {
      clearTimeout(bekleT); kip = ''; T = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="ib-menu"><h2>🗺️ İl Bulmaca</h2><p>Türkiye haritasında 81 ili ne kadar iyi tanıyorsun?</p>
        <button class="ib-b ana" data-a="gunluk">📅 Günün turu${g ? ` · ${D.gunO.d}/10 ✓` : ''}<small>Herkese aynı 10 soru: harita, isim ve plaka karışık</small></button>
        <p style="text-align:left;font-size:13px;font-weight:800">Serbest oyunda bölge:</p>
        <div class="ib-sec">${[['hepsi', 'Tümü'], ...Object.entries(BOLGE).map(([k, v]) => [k, v[0]])].map(([k, t]) => `<button data-bolge="${k}" class="${D.bolge === k ? 'ak' : ''}">${t}</button>`).join('')}</div>
        <button class="ib-b" data-a="bul">📍 Haritada bul<small>Adı verilen ili haritada göster</small></button>
        <button class="ib-b" data-a="hangi">❓ Hangi il?<small>Haritada parlayan ilin adını seç</small></button>
        <button class="ib-b" data-a="plaka">🚗 Plaka<small>Plakası verilen ili haritada bul</small></button>
        <button class="ib-b" data-a="kesfet">🔎 Keşfet<small>Haritada gezin, bir ile dokun ve bilgisini gör</small></button>
        ${D.oyn ? `<p>${D.oyn} tur oynadın · en iyi: ${D.en}/10</p>` : ''}</div>`;
    }
    /* ---------- harita ---------- */
    function harita() {
      return `<div class="ib-har" id="ib-har"><svg viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}" preserveAspectRatio="xMidYMid meet">${IL.map(c => `<path data-i="${c.p}" d="${c.d}" fill="${D.bolge !== 'hepsi' && kip !== 'kesfet' && kip !== 'gunluk' && c.b !== D.bolge ? '#e2e8f0' : BOLGE[c.b][1]}"/>`).join('')}</svg>
        <div class="ib-zum"><button data-z="+" aria-label="Yakınlaştır">+</button><button data-z="-" aria-label="Uzaklaştır">−</button><button data-z="0" aria-label="Tüm harita">⟲</button></div></div>`;
    }
    const svg = () => q('#ib-har svg'), yol = p => q(`#ib-har path[data-i="${p}"]`);
    function vbUygula() { const s = svg(); if (s) s.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); }
    function sinirla() { vb.w = Math.max(TAB.w / 8, Math.min(TAB.w, vb.w)); vb.h = vb.w * TAB.h / TAB.w; vb.x = Math.max(TAB.x - vb.w * .1, Math.min(TAB.x + TAB.w - vb.w * .9, vb.x)); vb.y = Math.max(TAB.y - vb.h * .1, Math.min(TAB.y + TAB.h - vb.h * .9, vb.y)); }
    function zum(k, cx, cy) { const nw = Math.max(TAB.w / 8, Math.min(TAB.w, vb.w / k)); if (cx == null) { cx = vb.x + vb.w / 2; cy = vb.y + vb.h / 2; } const fx = (cx - vb.x) / vb.w, fy = (cy - vb.y) / vb.h; vb.x = cx - fx * nw; vb.y = cy - fy * (nw * TAB.h / TAB.w); vb.w = nw; sinirla(); vbUygula(); }
    function odakla(c, w) { vb.w = w || TAB.w / 3; vb.h = vb.w * TAB.h / TAB.w; vb.x = c.c[0] - vb.w / 2; vb.y = c.c[1] - vb.h / 2; sinirla(); vbUygula(); }
    function haritaBagla(dokun) {
      const h = q('#ib-har'), P = new Map(); let bas = null, iki = null;
      const svgXY = (cx, cy) => { const r = h.getBoundingClientRect(), k = Math.max(vb.w / r.width, vb.h / r.height), ox = (r.width - vb.w / k) / 2, oy = (r.height - vb.h / k) / 2; return [vb.x + (cx - r.left - ox) * k, vb.y + (cy - r.top - oy) * k, k]; };
      h.addEventListener('pointerdown', e => { if (e.target.closest('.ib-zum')) return; try { h.setPointerCapture(e.pointerId); } catch (x) { } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) bas = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, oynadi: false, hedef: e.target }; else if (P.size === 2) { const [a, b] = [...P.values()]; iki = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: vb.w, m: svgXY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; bas && (bas.oynadi = true); } });
      h.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
        if (P.size === 2 && iki) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); const nw = Math.max(TAB.w / 8, Math.min(TAB.w, iki.w * iki.d / d)); const [mx, my] = iki.m; const fx = (mx - vb.x) / vb.w, fy = (my - vb.y) / vb.h; vb.x = mx - fx * nw; vb.y = my - fy * nw * TAB.h / TAB.w; vb.w = nw; sinirla(); vbUygula(); return; }
        if (bas && P.size === 1) { const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (Math.hypot(dx, dy) > 7) bas.oynadi = true; if (bas.oynadi && vb.w < TAB.w - 1) { const [, , k] = svgXY(0, 0); vb.x = bas.vx - dx * k; vb.y = bas.vy - dy * k; sinirla(); vbUygula(); } } });
      const birak = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) iki = null; if (!P.size && bas) { if (!bas.oynadi) { const el = document.elementFromPoint(e.clientX, e.clientY), p = el && el.closest && el.closest('path[data-i]'); if (p) dokun(+p.dataset.i, e); } bas = null; } };
      h.addEventListener('pointerup', birak); h.addEventListener('pointercancel', birak);
      h.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = svgXY(e.clientX, e.clientY); zum(e.deltaY < 0 ? 1.25 : 1 / 1.25, x, y); }, { passive: false });
      h.querySelector('.ib-zum').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === '+') zum(1.6); else if (b.dataset.z === '-') zum(1 / 1.6); else { vb = Object.assign({}, TAB); vbUygula(); } });
    }
    function etiket(p, metin, e) { const h = q('#ib-har'); let x = h.querySelector('.ib-etiket'); if (!x) { x = document.createElement('div'); x.className = 'ib-etiket'; h.appendChild(x); } const c = IL.find(c => c.p === p), r = h.getBoundingClientRect(), k = Math.max(vb.w / r.width, vb.h / r.height), ox = (r.width - vb.w / k) / 2, oy = (r.height - vb.h / k) / 2; x.style.left = ((c.c[0] - vb.x) / k + ox) + 'px'; x.style.top = ((c.c[1] - vb.y) / k + oy) + 'px'; x.textContent = metin; }
    /* ---------- tur ---------- */
    function turKur(k) {
      kip = k; vb = Object.assign({}, TAB); const g = k === 'gunluk', r = rng(g ? 77000 + GN * 31 : (Math.random() * 2 ** 31) | 0);
      const H = (g ? IL : havuz()).slice(); for (let i = H.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [H[i], H[j]] = [H[j], H[i]]; }
      const n = Math.min(10, H.length), Q = H.slice(0, n).map((c, i) => ({ c, t: g ? ['bul', 'hangi', 'plaka', 'bul', 'hangi'][i % 5] : k }));
      Q.forEach(s => { if (s.t === 'hangi') { const L = IL.filter(x => x !== s.c), sec = [s.c]; const ks = s.c.k.map(id => IL.find(x => x.i === id)).filter(Boolean); while (sec.length < 4) { const kaynak = ks.length && r() < .6 ? ks : L; const x = kaynak[Math.floor(r() * kaynak.length)]; if (!sec.includes(x)) sec.push(x); } for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sec[i], sec[j]] = [sec[j], sec[i]]; } s.sec = sec.map(x => x.p); } });
      T = { Q, i: 0, son: [], t0: Date.now(), g, cevap: false };
      kok.innerHTML = `<div class="ib-ust"><button data-a="menu" aria-label="Menü">‹</button><div class="ib-soru" id="ib-soru"></div></div><div class="ib-ilerle" id="ib-il">${Q.map(() => '<i></i>').join('')}</div>${harita()}<div id="ib-alt"></div>`;
      haritaBagla(haritaDokun); soru();
    }
    function soru() {
      const s = T.Q[T.i]; T.cevap = false; q('#ib-il').children[T.i].className = 's';
      kok.querySelectorAll('#ib-har path').forEach(p => p.classList.remove('hedef', 'dogru', 'yanlis', 'secili')); const et = q('.ib-etiket'); if (et) et.remove();
      const no = `<small>${T.i + 1}/${T.Q.length}</small>`;
      if (s.t === 'bul') { q('#ib-soru').innerHTML = `<span>Haritada bul: <b>${esc(s.c.a)}</b></span>${no}`; q('#ib-alt').innerHTML = '<div class="ib-bilgi">İpucu: yakınlaştırmak için iki parmağını aç ya da + düğmesine bas.</div>'; }
      else if (s.t === 'plaka') { q('#ib-soru').innerHTML = `<span>Plakası <b>${String(s.c.p).padStart(2, '0')}</b> olan il hangisi?</span>${no}`; q('#ib-alt').innerHTML = '<div class="ib-bilgi">Haritada o ile dokun.</div>'; }
      else { q('#ib-soru').innerHTML = `<span>Parlayan il hangisi?</span>${no}`; yol(s.c.p).classList.add('hedef'); q('#ib-alt').innerHTML = `<div class="ib-sec4">${s.sec.map(p => `<button data-c="${p}">${esc(IL.find(c => c.p === p).a)}</button>`).join('')}</div>`; }
    }
    function cevapla(dogru, secilen) {
      const s = T.Q[T.i]; T.cevap = true; T.son.push(dogru ? 1 : 0); q('#ib-il').children[T.i].className = dogru ? 'd' : 'y';
      ses(dogru ? 'score' : 'bad'); D.bilinen[s.c.p] = (D.bilinen[s.c.p] || 0) + (dogru ? 1 : 0);
      const P = yol(s.c.p); P.classList.remove('hedef'); P.classList.add('dogru'); if (!dogru && secilen && secilen !== s.c.p) yol(secilen).classList.add('yanlis');
      if (!dogru && s.t !== 'hangi' && vb.w > TAB.w / 2.5) odakla(s.c, TAB.w / 2.2);
      etiket(s.c.p, s.c.a);
      q('#ib-alt').innerHTML = `<div class="ib-bilgi">${dogru ? '✅ Doğru! ' : '❌ '}<b>${esc(s.c.a)}</b> · plaka ${String(s.c.p).padStart(2, '0')} · ${BOLGE[s.c.b][0]} Bölgesi</div><button class="ib-b ana" data-a="sonraki" style="text-align:center;margin-top:7px">${T.i + 1 < T.Q.length ? 'Sonraki ›' : 'Sonucu gör'}</button>`;
    }
    function haritaDokun(p) {
      if (kip === 'kesfet') { kesfetGoster(p); return; }
      if (!T || T.cevap) return; const s = T.Q[T.i]; if (s.t === 'hangi') return;
      cevapla(p === s.c.p, p);
    }
    function bitir() {
      const d = T.son.reduce((a, b) => a + b, 0), sure = Math.round((Date.now() - T.t0) / 1000), izgara = T.son.map(v => v ? '🟩' : '🟥').join('');
      D.oyn++; if (d > D.en) D.en = d;
      if (T.g) { D.gunO = { g: GN, d, s: sure, z: izgara }; if (window.Seri) Seri.kaydet('ilbulmaca', GN, { ok: d >= 6, b: d >= 10 ? 3 : d >= 8 ? 2 : d >= 6 ? 1 : 0 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(d * 10); ses(d >= 8 ? 'win' : 'click'); try { window.Progress && Progress.olay('ilbulmaca_bitti'); } catch (e) { }
      oyun._paylas = `İl Bulmaca${T.g ? ' · günün turu #' + (GN + 1) : ''}: ${d}/10\n${izgara}\nerdevelop.com/oyunlar/#o/ilbulmaca`;
      kok.innerHTML = `<div class="ib-son"><h3>${d === 10 ? '🏆 Kusursuz!' : d >= 8 ? '👏 Harika!' : d >= 5 ? 'Fena değil!' : 'Biraz daha çalışalım'}</h3><p class="izgara">${izgara}</p><p>${d}/10 doğru · ${sure} saniye</p>
        ${T.Q.filter((_, i) => !T.son[i]).length ? `<p style="font-size:13px">Tekrar bakmaya değer: ${T.Q.filter((_, i) => !T.son[i]).map(s => esc(s.c.a)).join(', ')}</p>` : ''}
        <button class="ib-b ana" data-a="${T.g ? 'bul' : kip}" style="text-align:center">↻ ${T.g ? 'Serbest oyna' : 'Yeni tur'}</button><button class="ib-b" data-a="paylas" style="text-align:center">Paylaş</button><button class="ib-b" data-a="menu" style="text-align:center">Menü</button></div>`;
      if (T.g && window.Seri) kok.appendChild(Seri.panel('ilbulmaca', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: 'Günün turu', api }));
    }
    /* ---------- keşfet ---------- */
    function kesfet() {
      kip = 'kesfet'; T = null; vb = Object.assign({}, TAB);
      kok.innerHTML = `<div class="ib-ust"><button data-a="menu" aria-label="Menü">‹</button><div class="ib-soru"><span>Keşfet: bir ile dokun</span><small>${Object.keys(D.bilinen).length}/81 il gördün</small></div></div>${harita()}<div class="ib-bilgi" id="ib-kb">Haritayı yakınlaştırıp sürükleyebilirsin.</div>`;
      haritaBagla(haritaDokun);
    }
    function kesfetGoster(p) {
      const c = IL.find(x => x.p === p); kok.querySelectorAll('#ib-har path.secili').forEach(x => x.classList.remove('secili')); yol(p).classList.add('secili'); etiket(p, c.a); ses('tap');
      if (D.bilinen[p] == null) { D.bilinen[p] = 0; kaydet(); }
      q('#ib-kb').innerHTML = `<b>${esc(c.a)}</b> · plaka <b>${String(c.p).padStart(2, '0')}</b> · ${BOLGE[c.b][0]} Bölgesi<br>Nüfus: ${c.n.toLocaleString('tr-TR')}<br>Komşuları: ${c.k.map(id => { const x = IL.find(y => y.i === id); return x ? esc(x.a) : ''; }).filter(Boolean).join(', ') || '—'}`;
    }
    kok.addEventListener('click', e => {
      const bg = e.target.closest('[data-bolge]'); if (bg) { D.bolge = bg.dataset.bolge; kaydet(); ses('click'); return menu(); }
      const c = e.target.closest('[data-c]'); if (c && T && !T.cevap) { const p = +c.dataset.c, s = T.Q[T.i], ok = p === s.c.p; c.classList.add(ok ? 'dogru' : 'yanlis'); if (!ok) { const d = kok.querySelector(`[data-c="${s.c.p}"]`); d && d.classList.add('dogru'); } kok.querySelectorAll('[data-c]').forEach(b => b.disabled = true); cevapla(ok, p); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'menu') menu(); else if (a === 'kesfet') kesfet();
      else if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) { kok.innerHTML = `<div class="ib-son"><h3>Bugünün turu tamam</h3><p class="izgara">${D.gunO.z}</p><p>${D.gunO.d}/10 doğru · ${D.gunO.s} sn. Yarın yeni sorular!</p><button class="ib-b ana" data-a="bul" style="text-align:center">📍 Serbest oyna</button><button class="ib-b" data-a="menu" style="text-align:center">Menü</button></div>`; if (window.Seri) kok.appendChild(Seri.panel('ilbulmaca', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: 'Günün turu', api })); return; } turKur('gunluk'); }
      else if (a === 'bul' || a === 'hangi' || a === 'plaka') turKur(a);
      else if (a === 'sonraki') { if (T.i + 1 < T.Q.length) { T.i++; vb = Object.assign({}, TAB); vbUygula(); soru(); } else bitir(); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    api.onCleanup(() => { canli = false; clearTimeout(bekleT); root.classList.remove('ib-mount'); });
    if (/[?&]ibtest/.test(location.search)) window.__ib = { T: () => T, IL: () => IL };
  }
});
})();
