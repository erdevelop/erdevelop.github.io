/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Neon Yol — neon şehrin içinden geçen ızgaralı yolda yuvarlanan top. Parmağını sağa sola kaydır (ya da ← → / A D):
   bloklardan kaç, boşluklara düşme, dar köprülerden geç, tünellerde hızlan, rampadan zıpla. Yol hep rastgele üretilir ama
   her zaman geçilebilir bir şerit bırakılır. Three.js sitenin kökündeki three.min.js'den, oyun açılınca yüklenir. */
(function () {
'use strict';
/* ---------- yol üretici (THREE gerektirmez; node ile test edilebilir) ----------
   satır = { l: [5 şerit kodu], t: tünel halkası?, y: yazı } — 0 boşluk, 1 zemin, 2 küp, 3 duvar (atlanamaz), 4 hızlandırıcı, 5 rampa */
const NY = (() => {
  const S = 5;
  function uretici(zorluk, tohum) {
    let t = tohum >>> 0 || 1; const r = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const R = []; let yol = 2, sonKay = 0, desenSay = 0, h = 0, egim = 0, hedefEgim = 0;
    const satir = (kod, ek) => Object.assign({ l: Array(S).fill(kod) }, ek || {});
    const kay = (i) => { if (i - sonKay < 4 || r() > .45) return; const y = yol + (r() < .5 ? -1 : 1); if (y < 0 || y >= S) return; sonKay = i; return y; };
    let dik = false, dikSay = 0;
    function ekle(row) { row.h = +h.toFixed(3); R.push(row); if (dik && ++dikSay > 11) { dik = false; hedefEgim *= .3; }
      if ((h > 13 && hedefEgim > 0) || (h < -13 && hedefEgim < 0)) { dik = false; hedefEgim = -hedefEgim * .4; }
      const v = dik ? .06 : .035; egim += Math.max(-v, Math.min(v, hedefEgim - egim)); h += egim; }
    function arazi(d) {   /* her desenden önce yeni eğim hedefi: düz, yokuş, iniş ya da tepe */
      const x = r(); if (R.length < 20) return (hedefEgim = 0);
      hedefEgim = x < .3 ? 0 : x < .55 ? .12 + r() * (.1 + .12 * d) : -(.14 + r() * (.12 + .14 * d)); dik = false;
      /* ara sıra sert eğim: dik bir yokuş ya da heyecanlı bir iniş (yaklaşık 25–32°) */
      if (R.length > 60 && r() < .08 + .07 * d) { dik = true; dikSay = 0; hedefEgim = (r() < .4 ? 1 : -1) * (.45 + r() * .18); }
      if (h > 11) hedefEgim = -Math.abs(hedefEgim || .18); if (h < -11) hedefEgim = Math.abs(hedefEgim || .18);
    }
    function acik(n) { for (let k = 0; k < n; k++) ekle(satir(1)); }
    function bloklar(n, d) {
      for (let k = 0; k < n; k++) { const i = R.length, eski = yol, y = kay(i); if (y != null) yol = y; const row = satir(1);
        if (k % (d > 1.2 ? 2 : 3) === 0) { let n = 0; for (const s of [0, 1, 2, 3, 4].sort(() => r() - .5)) if (s !== yol && s !== eski && n < (d > .6 ? 2 : 1) + (r() < .2 + .2 * d ? 1 : 0) && r() < .3 + .25 * d) { row.l[s] = 2; n++; } }
        ekle(row); if (y != null) ekle(satir(1)); } }
    function bosluk(n, d) {
      const gen = d > 1.25 ? 1 : 2; if (gen === 1) n = Math.min(n, 8);
      for (let k = 0; k < n; k++) { const i = R.length, eski = yol, y = kay(i); if (y != null) yol = y; const row = satir(0);
        for (let s = 0; s < S; s++) if (Math.abs(s - yol) < gen || s === eski) row.l[s] = 1;
        if (r() < Math.max(.05, .25 - .12 * d)) { const s = (r() * S) | 0; row.l[s] = 1; } ekle(row); } }
    function dar(n, d) {
      let a = Math.max(0, yol - 1), b = Math.min(S - 1, yol + 1);
      for (let k = 0; k < n; k++) { const i = R.length, eski = yol, y = kay(i); if (y != null) { yol = y; a = Math.max(0, Math.min(a, yol - (d > .5 ? 0 : 1))); b = Math.min(S - 1, Math.max(b, yol + (d > .5 ? 0 : 1))); }
        const row = satir(0); for (let s = Math.min(a, eski, yol); s <= Math.max(b, eski, yol); s++) row.l[s] = 1;
        if (k % 4 === 3) { a = Math.max(0, yol - 1); b = Math.min(S - 1, yol + 1); } ekle(row); } }
    function duvar(n, d) {
      const ara = d > 1.3 ? 8 : d > .9 ? 9 : 10;   /* duvarlar arası en az 8 satır: arka arkaya sıkışmasın */
      for (let k = 0; k < n; k++) { if (k % ara !== 3) { ekle(satir(1)); continue; } const row = satir(3), kapi = Math.max(0, Math.min(S - 1, yol + ((r() * 5) | 0) - 2)), gen = d > 1.1 ? 1 : 2;
        for (let s = kapi; s < Math.min(S, kapi + gen); s++) row.l[s] = 1; yol = kapi; sonKay = R.length; ekle(row); } }
    function kayan(n, d) {   /* sağa sola kayan küpler: m = { c: orta şerit, a: genlik, w: hız, p: evre } */
      for (let k = 0; k < n; k++) { const row = satir(1);
        if (k % (d > 1.2 ? 4 : d > .8 ? 5 : 6) === 3) { const a = r() < .5 ? 2 : 1 + r(); row.m = { c: 2 + (r() - .5) * (4 - 2 * a), a, w: (1.3 + r() * 1.1) * (1 + d * .6), p: r() * 6.28 }; }
        ekle(row); } yol = 2; sonKay = R.length; }
    function tunel(n) { ekle(satir(4, { y: 'hiz' })); for (let k = 0; k < n; k++) ekle(satir(1, { t: 1 })); }
    /* kopuk platformlar: 3–5 dar ada, her biri kendi eğiminde ve yana kaymış; her adanın sonundaki rampa topu bir sonrakine atar */
    function adalar(d) {
      const adet = 3 + ((r() * 3) | 0), gen = d > 1 ? 2 : 3; let a = Math.max(0, Math.min(S - gen, yol - 1));
      hedefEgim = 0; dik = false; acik(2);
      for (let p = 0; p < adet; p++) {
        const e = (r() < .5 ? 1 : -1) * (.1 + r() * .22), L = 4 + ((r() * 3) | 0); egim = e; hedefEgim = e;
        for (let k = 0; k < L; k++) { const row = satir(0); for (let s = a; s < a + gen; s++) row.l[s] = k === L - 1 && p < adet - 1 ? 5 : 1; egim = e; hedefEgim = e; ekle(row); }
        if (p === adet - 1) break;
        const ge = (r() - .5) * .5; for (let k = 0; k < 4; k++) { egim = ge; hedefEgim = ge; ekle(satir(0)); }
        a = Math.max(0, Math.min(S - gen, a + ((r() * (2 * gen - 1)) | 0) - (gen - 1)));
      }
      yol = a + (gen >> 1); hedefEgim = 0; acik(3); sonKay = R.length;
    }
    function rampa() { hedefEgim = 0; acik(2); ekle(satir(5)); for (let k = 0; k < 4; k++) ekle(satir(0)); acik(3); yol = 2; sonKay = R.length; }
    return {
      R,
      doldur(n, ilerleme) {
        while (R.length < n) {
          const d = Math.min(1.6, zorluk * .35 + ilerleme / 650), x = r() * (1 - Math.max(0, d - .8) * .12); desenSay++;
          if (R.length < 14) { acik(14); continue; }
          arazi(d); if (R.length % 3 === 0 && r() < .25) { const e = hedefEgim; hedefEgim = -e * .8; }
          if (desenSay % 9 === 0) { hedefEgim = 0; tunel(10 + ((r() * 8) | 0)); continue; }
          if (x < .2) bloklar(10 + ((r() * 8) | 0), d);
          else if (x < .38) kayan(13 + ((r() * 12) | 0), d);
          else if (x < .54) bosluk(8 + ((r() * 8) | 0), d);
          else if (x < .68) dar(10 + ((r() * 8) | 0), d);
          else if (x < .77) duvar(16 + ((r() * 12) | 0), d);
          else if (x < .83) rampa();
          else if (x < .91 && d > .3) adalar(d);
          else acik(4 + ((r() * 5) | 0));
          acik(d > .7 ? 1 : 2);
        }
      }
    };
  }
  /* yolun her zaman geçilebilir olduğunu sınayan basit arama (testler için) */
  function gecilir(R) {
    let ok = new Set([2]);
    for (let i = 0; i < R.length; i++) { const l = R[i].l, yeni = new Set();
      if (l.every(x => x === 0)) { if (i > 0 && R[i - 1].l.some(x => x === 5)) { ok.forEach(s => yeni.add(s)); ok = yeni; continue; } if (i > 1 && R.slice(Math.max(0, i - 4), i).some(z => z.l.some(x => x === 5))) { ok.forEach(s => yeni.add(s)); ok = yeni; continue; } return i; }
      for (const s of ok) for (const d of [-1, 0, 1]) { const y = s + d; if (y >= 0 && y < S && (l[y] === 1 || l[y] === 4 || l[y] === 5) && (d === 0 || l[s] === 1 || l[s] === 4 || l[s] === 5)) yeni.add(y); }
      if (!yeni.size) return i; ok = yeni; }
    return -1;
  }
  return { S, uretici, gecilir };
})();
if (typeof module !== 'undefined' && module.exports) { module.exports = NY; return; }
if (!window.registerGame) return;
const CSS = `
.ny-mount{padding:0!important;align-items:stretch!important;justify-content:flex-start!important;overflow:hidden!important}
.ny{position:relative;width:100%;background:#2a2550;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;border-radius:14px}
.ny canvas{display:block;width:100%;height:100%}
.ny-hud{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:flex-start;gap:10px;pointer-events:none;color:#fff;font-weight:900;text-shadow:0 2px 4px rgba(0,0,0,.6)}
.ny-en{display:flex;justify-content:center;gap:1px;margin-top:2px;font-size:15px}.ny-en i{font-style:normal;opacity:.28;filter:grayscale(1)}.ny-en i.on{opacity:1;filter:drop-shadow(0 0 5px #ffd23f)}.ny-en.titre{animation:nyTitre .35s}@keyframes nyTitre{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.ny-hiz{position:absolute;left:10px;bottom:12px;width:84px;text-align:center;color:#fff;pointer-events:none;text-shadow:0 2px 4px rgba(0,0,0,.6);display:none}.ny-hiz.ac{display:block}.ny-hiz svg{width:84px;height:50px;display:block}.ny-hiz path{fill:none;stroke-width:9;stroke-linecap:round}.ny-hiz .z{stroke:rgba(255,255,255,.22)}.ny-hiz .d{stroke:url(#nyHzG);stroke:#99e6dc;transition:stroke .3s}.ny-hiz b{display:block;margin-top:-30px;font-size:22px;font-weight:900}.ny-hiz small{font-size:10px;font-weight:800;opacity:.85;letter-spacing:.05em}
.ny-hud .k{flex:1;text-align:center;line-height:1.05}.ny-hud small{display:block;font-size:11px;letter-spacing:.08em;opacity:.95}.ny-hud b{font-size:24px}.ny-hud .h small{color:#ffc2d6}.ny-hud .h b{color:#ffc2d6}
.ny-hud .ny-mz.kapali{opacity:.45;text-decoration:line-through}.ny-hud button{pointer-events:auto;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.85);color:#b45a86;font-size:17px;font-weight:900;flex:none}
.ny-yazi{position:absolute;left:0;right:0;bottom:16%;text-align:center;color:#fff;font-weight:900;font-size:clamp(30px,10vw,54px);text-shadow:0 0 16px #99e6dc,0 3px 0 #4a8f8a;pointer-events:none;opacity:0;transition:opacity .25s}.ny-yazi.ac{opacity:1}
.ny-ekran{position:absolute;inset:0;display:grid;place-items:center;background:rgba(36,30,70,.55);backdrop-filter:blur(2px)}
.ny-ekran>div{width:min(330px,86%);display:flex;flex-direction:column;gap:10px;text-align:center;color:#fff}
.ny-ekran h2{margin:0;font-size:34px;font-weight:900;letter-spacing:.02em;background:linear-gradient(90deg,#fbcfe8,#a5f3fc);-webkit-background-clip:text;background-clip:text;color:transparent}
.ny-ekran p{margin:0;font-weight:700;font-size:14px;opacity:.9;line-height:1.45}.ny-ekran .puan{font-size:52px;font-weight:900;line-height:1}
.ny-ekran button{padding:13px;border-radius:14px;font-weight:900;font-size:16px;background:rgba(255,255,255,.12);color:#fff;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
.ny-ekran button.ana{background:linear-gradient(90deg,#d77fb4,#8b7fd6);box-shadow:0 6px 20px rgba(215,127,180,.35)}
.ny-toplar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ny-ekran .ny-tb{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px;font-size:11px;border-radius:12px;position:relative}.ny-tb i{width:44px;height:44px;border-radius:50%;background-size:200% 100%;box-shadow:inset -7px -9px 14px rgba(0,0,0,.5),inset 5px 5px 8px rgba(255,255,255,.3);display:block}.ny-ekran .ny-tb.sec{background:rgba(255,255,255,.3);box-shadow:inset 0 0 0 2px #fff}.ny-tb.kilit i{filter:brightness(.6) saturate(.8)}.ny-tb.kilit::after{content:'🔒';position:absolute;top:18px;font-size:16px}.ny-tb small{opacity:.8;font-size:10px}.ny-yeni{background:rgba(255,255,255,.14);border-radius:14px;padding:10px;display:flex;align-items:center;gap:10px;text-align:left;font-weight:800;font-size:14px}.ny-yeni i{width:40px;height:40px;border-radius:50%;background-size:200% 100%;flex:none;box-shadow:inset -6px -8px 12px rgba(0,0,0,.5)}
.ny-mod{display:flex;gap:6px}.ny-mod button{flex:1;padding:10px 4px;font-size:14px}.ny-mod button.ak{background:#fff;color:#7a6bc8}
`;
const MOD = [{ ad: 'KOLAY', hiz: 8.5 }, { ad: 'NORMAL', hiz: 10.5 }, { ad: 'ZOR', hiz: 12.5 }];
/* Top görünümleri: 512×256 dokuya çizilir; top yuvarlanma ekseni boyunca sarıldığı için dikey çizgiler dönerken akar.
   kilit: herhangi bir zorluktaki en iyi puan bu sayıya ulaşınca açılır. İleride reklam izleyerek açma için
   D.acik dizisine id eklemek yeterli (acikMi bunu da sayar). */
const TOPLAR = (() => {
  const serit = (zemin, renkler, n, gen) => (g, w, h) => { g.fillStyle = zemin; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = renkler[i % renkler.length]; g.fillRect(i * w / n, 0, gen, h); } };
  const tohumlu = t => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  return [
    { id: 'neon', iz: '#ff6fb5', ad: 'Neon', kilit: 0, ciz: serit('#e56fa3', ['rgba(255,255,255,.9)'], 8, 18), m: { roughness: .3, metalness: .15 } },
    { id: 'turkuaz', iz: '#5eead4', ad: 'Turkuaz', kilit: 0, ciz: (g, w, h) => { g.fillStyle = '#25a9a2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9fffb'; for (let i = 0; i < 12; i++) { g.fillRect(i * w / 12, 0, 8, h); } g.fillStyle = '#0f766e'; g.fillRect(0, h * .46, w, h * .08); }, m: { roughness: .35, metalness: .1 } },
    { id: 'nokta', iz: '#c4b5fd', ad: 'Puantiye', kilit: 60, ciz: (g, w, h) => { g.fillStyle = '#7c5cd6'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) { g.beginPath(); g.arc((x + (y % 2) * .5) * w / 10, (y + .5) * h / 5, 13, 0, 7); g.fill(); } }, m: { roughness: .4, metalness: .05 } },
    { id: 'dama', iz: '#ffffff', ad: 'Dama', kilit: 120, ciz: (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f4f4f5' : '#18181b'; g.fillRect(x * w / 8, y * h / 4, w / 8, h / 4); } }, m: { roughness: .35, metalness: .1 } },
    { id: 'gokkusagi', iz: '*', ad: 'Gökkuşağı', kilit: 180, ciz: serit('#fff', ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'], 8, 64), m: { roughness: .35, metalness: .1 } },
    { id: 'basket', iz: '#fb923c', ad: 'Basket', kilit: 270, ciz: (g, w, h) => { g.fillStyle = '#e2702a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 2500; i++) { const r = tohumlu(i + 1)(); g.fillRect((i * 37) % w, (i * 53 + r * 9) % h, 2, 2); }
        g.strokeStyle = '#1c1917'; g.lineWidth = 7; for (const x of [0, w / 4, w / 2, w * 3 / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, m: { roughness: .7, metalness: 0 } },
    { id: 'gezegen', iz: '#fcd9a8', ad: 'Gezegen', kilit: 360, ciz: (g, w, h) => { const b = ['#c99a6b', '#e8cfa6', '#a8744f', '#efe0c2', '#b98458', '#d9b98c', '#8f5f3e']; for (let i = 0; i < 14; i++) { g.fillStyle = b[i % b.length]; g.fillRect(0, i * h / 14, w, h / 14 + 1); }
        g.fillStyle = '#c2462b'; g.beginPath(); g.ellipse(w * .3, h * .62, 34, 16, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y] of [[w * .62, h * .35], [w * .8, h * .7], [w * .1, h * .3]]) { g.beginPath(); g.ellipse(x, y, 16, 6, 0, 0, 7); g.fill(); } }, m: { roughness: .55, metalness: 0 } },
    { id: 'disko', iz: '#f9a8d4', ad: 'Disko', kilit: 480, ciz: (g, w, h) => { const r = tohumlu(7); g.fillStyle = '#1f1d2e'; g.fillRect(0, 0, w, h); const R = ['#f9a8d4', '#a5f3fc', '#fde68a', '#c4b5fd', '#e5e7eb', '#ffffff']; for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) { g.fillStyle = R[(r() * R.length) | 0]; g.fillRect(x * 16 + 1.5, y * 16 + 1.5, 13, 13); } }, m: { roughness: .18, metalness: .65 } },
    { id: 'lav', iz: '#ff7a1a', ad: 'Lav', kilit: 600, ciz: (g, w, h) => { const r = tohumlu(11); g.fillStyle = '#1c0f0b'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
        for (const [c, lw] of [['rgba(255,120,30,.35)', 12], ['#ff8a1f', 5], ['#ffd27a', 1.6]]) { const r2 = tohumlu(11); g.strokeStyle = c; g.lineWidth = lw; for (let k = 0; k < 16; k++) { let x = r2() * w, y = r2() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r2() - .5) * 90; y += (r2() - .5) * 60; g.lineTo(x, y); } g.stroke(); } } void r; }, m: { roughness: .8, metalness: 0, isik: .9 } },
    { id: 'altin', iz: '#ffd54a', ad: 'Altın', kilit: 780, ciz: (g, w, h) => { const y = g.createLinearGradient(0, 0, 0, h); y.addColorStop(0, '#fff1b0'); y.addColorStop(.5, '#e0a91f'); y.addColorStop(1, '#a8740a'); g.fillStyle = y; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(110,70,0,.55)'; for (let i = 0; i < 16; i++) g.fillRect(i * w / 16, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 16; i++) g.fillRect(i * w / 16 + 4, 0, 2, h); }, m: { roughness: .25, metalness: .85 } },
    { id: 'galaksi', iz: '#a78bfa', ad: 'Galaksi', kilit: 990, ciz: (g, w, h) => { const r = tohumlu(3); g.fillStyle = '#0a0f2c'; g.fillRect(0, 0, w, h);
        for (const [x, y, c] of [[w * .25, h * .4, 'rgba(168,85,247,.55)'], [w * .7, h * .6, 'rgba(56,189,248,.45)'], [w * .9, h * .25, 'rgba(236,72,153,.4)']]) { const z = g.createRadialGradient(x, y, 2, x, y, 110); z.addColorStop(0, c); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(0, 0, w, h); }
        g.fillStyle = '#fff'; for (let i = 0; i < 180; i++) { const s = r() * 2.2 + .4; g.fillRect(r() * w, r() * h, s, s); } }, m: { roughness: .4, metalness: .1, isik: .85 } },
  ];
})();

/* Müzik: dosyasız, Web Audio ile üretilen hafif bir synthwave döngüsü (Am–F–C–G, 4 vuruşlu bas davul, ofbit hi-hat,
   sekizlik bas, onaltılık arpej). Tempo topun hızıyla artar, turkuaz şeritte filtre açılıp parlaklaşır.
   Oyun Bahçesi'nin ses düğmesi kapalıysa çalmaz; oyundaki ♪ düğmesiyle ayrıca kapatılabilir. */
function Muzik() {
  let ac = null, ana = null, filt = null, gurultu = null, tmr = 0, zaman = 0, n = 0, bpm = 124, parlak = false, calis = false;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const AKOR = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]];
  const ARP = [[0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 1, 0, 1], [2, 1, 0, 1, 2, 0, 2, 1, 0, 2, 1, 0, 1, 2, 1, 2]];
  function kur() {
    if (ac) return true;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    ana = ac.createGain(); ana.gain.value = 0; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2600; filt.Q.value = .7;
    filt.connect(ana); ana.connect(ac.destination);
    /* iOS: sessiz bir tampon çalarak ses kanalını aç */
    try { const b = ac.createBuffer(1, 1, 22050), k = ac.createBufferSource(); k.buffer = b; k.connect(ac.destination); k.start(0); } catch (e) { }
    gurultu = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  const zarf = (g, t, v, a, k) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + k); };
  function davul(t) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); zarf(g, t, .5, .003, .2); o.connect(g).connect(ana); o.start(t); o.stop(t + .22); }
  function vuruntu(t, frek, tip, v, k) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = gurultu; f.type = tip; f.frequency.value = frek; if (tip === 'bandpass') f.Q.value = .8; zarf(g, t, v, .002, k); s.connect(f).connect(g).connect(filt); s.start(t); s.stop(t + k + .02); }
  function bas(t, m, k) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = mtof(m);
    f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(parlak ? 1500 : 900, t + .02); f.frequency.exponentialRampToValueAtTime(260, t + k);
    zarf(g, t, .085, .005, k); o.connect(f).connect(g).connect(filt); o.start(t); o.stop(t + k + .02); }
  function nota(t, m, v, k, tip) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tip; o.frequency.value = mtof(m); zarf(g, t, v, .004, k); o.connect(g).connect(filt); o.start(t); o.stop(t + k + .02); }
  function cal(i, t) {
    const adim = i % 16, bar = Math.floor(i / 16) % 4, tur = Math.floor(i / 64), [kok, ak] = AKOR[bar], on6 = 60 / bpm / 4;
    if (adim % 4 === 0) davul(t);
    if (adim % 4 === 2) vuruntu(t, 7000, 'highpass', .05, .045); else if (parlak) vuruntu(t, 8000, 'highpass', .02, .025);
    if (adim === 4 || adim === 12) vuruntu(t, 1600, 'bandpass', .11, .11);
    if (bar === 3 && adim >= 13 && tur % 2 === 1) vuruntu(t, 1800, 'bandpass', .07, .06);
    if (adim % 2 === 0) bas(t, kok + (adim % 4 === 2 ? 12 : 0), on6 * 1.8);
    if (tur > 0 || bar > 0) { const m = ak[ARP[tur % 2][adim]] + (adim >= 8 && tur % 4 === 3 ? 12 : 0); nota(t, m + 12, .03, on6 * 1.6, 'triangle'); nota(t, m, .012, on6 * 1.2, 'square'); }
    if (adim === 0 && tur > 1) ak.forEach(m => nota(t, m, .014, on6 * 14, 'sawtooth'));
  }
  function planla() {
    if (window.FX && FX.muted) return dur();
    while (zaman < ac.currentTime + .14) { cal(n, zaman); zaman += 60 / bpm / 4; n++; }
  }
  function dur() { if (!calis) return; calis = false; clearInterval(tmr); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { } if (ac) { const t = ac.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(0, t + .35); } }
  return {
    basla(hiz0) {
      if (calis || (window.FX && FX.muted) || !kur()) return; if (ac.state !== 'running') ac.resume().catch(() => { });
      /* iPhone'da sessiz moddayken de müzik duyulsun (Safari 16.4+) */
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
      calis = true; if (hiz0) this.hiz0 = hiz0; const t = ac.currentTime; ana.gain.cancelScheduledValues(t); ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(.32, t + .5);
      zaman = t + .06; clearInterval(tmr); tmr = setInterval(planla, 25); planla();
    },
    dur, bastan() { n = 0; },
    guncelle(hiz, boost) {
      if (!calis) return; bpm = Math.max(120, Math.min(152, 124 + (hiz - (this.hiz0 || hiz)) * 3));
      const p = boost > 0; if (p !== parlak) { parlak = p; filt.frequency.setTargetAtTime(p ? 6000 : 2600, ac.currentTime, .15); }
    },
    kapat() { dur(); clearInterval(tmr); setTimeout(() => { try { ac && ac.close(); } catch (e) { } ac = null; }, 450); },
    get caliyor() { return calis; }
  };
}

const hafta = () => Math.floor((Date.now() / 864e5 + 3) / 7);
function threeYukle() {
  if (window.THREE) return Promise.resolve(window.THREE);
  if (threeYukle._p) return threeYukle._p;
  return (threeYukle._p = new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../three.min.js'; s.onload = () => window.THREE ? ok(window.THREE) : no(); s.onerror = () => { threeYukle._p = null; no(); }; document.head.appendChild(s); }));
}
registerGame({
  id: 'neonyol', title: 'Neon Yol', category: 'Refleks', tags: 'neon yol top yuvarlanma koşu 3d sonsuz engel kaçma refleks hız', odak: true, noRestart: true,
  aciklama: 'Neon şehrin içinden geçen yolda topunu yuvarla: parmağını kaydırıp bloklardan kaç, boşluklara düşme, tünellerde hızlan. Üç zorluk, haftalık rekor.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="nyb" cx=".35" cy=".3"><stop offset="0" stop-color="#ff8ad8"/><stop offset=".55" stop-color="#c2188f"/><stop offset="1" stop-color="#5b0a45"/></radialGradient></defs><rect width="90" height="90" fill="#05030f"/><g stroke="#6d73d6" stroke-width=".800" fill="#1b1d4d"><path d="M0 0h20v70L0 90z"/><path d="M90 0H70v70l20 20z"/></g><g stroke="#3b3f9e" stroke-width=".600">' + [10, 20, 30, 40, 50, 60].map(y => `<path d="M0 ${y}h20M70 ${y}h20"/>`).join('') + '</g><path d="M38 28h14l26 62H12z" fill="#2d2f6b"/><g stroke="#a5a9ff" stroke-width="1.100" fill="none"><path d="M38 28L12 90M52 28l26 62M45 28v62"/><path d="M36 36h18M33 45h24M29 56h32M24 69h42M18 84h54"/><path d="M41.500 28L32 90M48.500 28L58 90"/></g><rect x="49" y="38" width="9" height="9" fill="#d946ef" stroke="#f5d0fe" stroke-width=".700"/><circle cx="40" cy="67" r="11" fill="url(#nyb)"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3L4 21M15 3l5 18M12 3v4M12 10v4"/><circle cx="12" cy="18" r="3"/></svg>',
  shareText() { return this._paylas || 'Neon Yol: topu yuvarla, engellerden kaç.'; },
  render(root, api) {
    const oyun = this;
    if (!document.getElementById('ny-css')) { const s = document.createElement('style'); s.id = 'ny-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ny-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, mod: 0, en: [0, 0, 0], h: { k: 0, s: [0, 0, 0] }, oyn: 0 }, (api.loadState && api.loadState()) || {});
    if (D.h.k !== hafta()) D.h = { k: hafta(), s: [0, 0, 0] };
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'ny' }); root.append(kok);
    const boyut = () => { const ust = kok.getBoundingClientRect().top; kok.style.height = Math.max(380, Math.min(innerHeight - Math.max(0, ust) - 10, 900)) + 'px'; };
    boyut();
    kok.innerHTML = '<div class="ny-ekran"><div><h2>Neon Yol</h2><p>Yükleniyor…</p></div></div>';
    let canli = true, raf = 0;
    api.onCleanup(() => { canli = false; cancelAnimationFrame(raf); temizle && temizle(); root.classList.remove('ny-mount'); });
    let temizle = null;
    threeYukle().then(T => { if (canli) kur(T); }).catch(() => { kok.innerHTML = '<div class="ny-ekran"><div><h2>Neon Yol</h2><p>3B kitaplığı yüklenemedi. İnternetini kontrol edip oyunu yeniden aç.</p></div></div>'; });
    function kur(THREE) {
      kok.innerHTML = `<canvas></canvas><div class="ny-hud"><button data-a="muzik" class="ny-mz" aria-label="Müzik">♪</button><div class="k"><small id="ny-m">KOLAY</small><b id="ny-p">0</b><span class="ny-en" id="ny-en"></span></div><div class="k h"><small>BU HAFTA</small><b id="ny-h">0</b></div><button data-a="dur">❚❚</button></div><div class="ny-hiz" id="ny-hz"><svg viewBox="0 0 100 60"><path d="M10 55 A40 40 0 0 1 90 55" class="z"/><path d="M10 55 A40 40 0 0 1 90 55" class="d" id="ny-hzd"/></svg><b id="ny-hzs">0</b><small>km/s</small></div><div class="ny-yazi" id="ny-y">Hızlan!</div><div class="ny-ekran" id="ny-e"></div>`;
      const cv = kok.querySelector('canvas'), q = s => kok.querySelector(s);
      const enIyi = () => Math.max(0, ...D.en), acikMi = t => t.kilit <= enIyi() || (D.acik || []).includes(t.id);
      const onIzle = {}; const resim = t => onIzle[t.id] || (onIzle[t.id] = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.scale(.5, .5); t.ciz(g, 512, 256); return c.toDataURL(); })());
      function toplarEkran() { durum = 'toplar'; const n = TOPLAR.filter(acikMi).length;
        ekran(`<h2>Toplar</h2><p>${n}/${TOPLAR.length} açık · en iyi puanın ${enIyi()}. Yeni toplar puanın yükseldikçe açılır.</p><div class="ny-toplar">${TOPLAR.map(t => { const ac = acikMi(t);
          return `<button class="ny-tb${ac ? '' : ' kilit'}${(D.top || 'neon') === t.id ? ' sec' : ''}" data-top="${t.id}"><i style="background-image:url(${resim(t)})"></i>${t.ad}${ac ? '' : `<small>${t.kilit} puan</small>`}</button>`; }).join('')}</div><button class="ana" data-a="basla">▶ Başla</button><button data-a="menu">‹ Geri</button>`); }
      const muz = Muzik(), mzSimge = () => q('.ny-mz').classList.toggle('kapali', D.mz === 0); mzSimge();
      const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      const sahne = new THREE.Scene(); sahne.fog = new THREE.Fog(0x5d5085, 20, 72);
      const kamera = new THREE.PerspectiveCamera(62, 1, .1, 120);
      sahne.add(new THREE.HemisphereLight(0xd8d0f5, 0x3a2f55, .95)); const gunes = new THREE.DirectionalLight(0xfff1f6, .55); gunes.position.set(-3, 8, 4); sahne.add(gunes);
      /* dokular */
      const doku = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
      sahne.background = doku(4, 256, (g, w, h) => { const y = g.createLinearGradient(0, 0, 0, h); y.addColorStop(0, '#1f1c3d'); y.addColorStop(.45, '#3d3566'); y.addColorStop(.72, '#6f5c8f'); y.addColorStop(1, '#5d5085'); g.fillStyle = y; g.fillRect(0, 0, w, h); });
      const zeminD = doku(128, 128, (g, w, h) => { g.fillStyle = '#474c88'; g.fillRect(0, 0, w, h); g.strokeStyle = '#bcc0f0'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); });
      const hizD = doku(128, 128, (g, w, h) => { g.fillStyle = '#3f8a8c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c3efe8'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.fillStyle = '#9de3d7'; for (const y of [30, 72]) { g.beginPath(); g.moveTo(20, y + 26); g.lineTo(64, y); g.lineTo(108, y + 26); g.lineTo(108, y + 40); g.lineTo(64, y + 14); g.lineTo(20, y + 40); g.fill(); } });
      const rampaD = doku(128, 128, (g, w, h) => { g.fillStyle = '#a58a4c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f5e6b8'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.fillStyle = '#f2dc8c'; g.beginPath(); g.moveTo(64, 18); g.lineTo(104, 70); g.lineTo(80, 70); g.lineTo(80, 110); g.lineTo(48, 110); g.lineTo(48, 70); g.lineTo(24, 70); g.fill(); });
      const binaD = doku(128, 256, (g, w, h) => { g.fillStyle = '#2c2d58'; g.fillRect(0, 0, w, h); g.strokeStyle = '#575e9e'; g.lineWidth = 2; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
      binaD.wrapS = binaD.wrapT = THREE.RepeatWrapping;
      /* yol ve engeller (örnekli ağlar) */
      const GOR = 75, S = NY.S;
      const tasG = new THREE.BoxGeometry(1, .3, 1), mZ = new THREE.MeshBasicMaterial({ map: zeminD }), mH = new THREE.MeshBasicMaterial({ map: hizD }), mR = new THREE.MeshBasicMaterial({ map: rampaD });
      const zemin = new THREE.InstancedMesh(tasG, mZ, GOR * S), hizT = new THREE.InstancedMesh(tasG, mH, 60), rampaT = new THREE.InstancedMesh(tasG, mR, 60);
      const kupD = doku(128, 128, (g, w, h) => { g.fillStyle = '#cf7fb1'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f8d3e8'; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8); });
      const kupG = new THREE.BoxGeometry(.94, 1, .94), mK = new THREE.MeshStandardMaterial({ map: kupD, emissive: 0xffffff, emissiveMap: kupD, emissiveIntensity: .12, roughness: .7 });
      const kup = new THREE.InstancedMesh(kupG, mK, 260);
      /* arka arkaya duvarlar görüşü kapatmasın: yalnızca öndeki ilk duvar sırası katı, arkadakiler ve kamerayla top arasında kalanlar yarı saydam */
      const duvarK = [.72, .45, .2].map(o => { const m = new THREE.InstancedMesh(kupG, new THREE.MeshStandardMaterial({ map: kupD, emissive: 0xffffff, emissiveMap: kupD, emissiveIntensity: .12 + (1 - o) * .2, roughness: .7, transparent: true, opacity: o, depthWrite: false }), 80); m.frustumCulled = false; sahne.add(m); return m; });
      const kayD = doku(128, 128, (g, w, h) => { g.fillStyle = '#e9a77f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fde3cf'; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fde3cf'; g.beginPath(); g.moveTo(22, 64); g.lineTo(44, 46); g.lineTo(44, 82); g.fill(); g.beginPath(); g.moveTo(106, 64); g.lineTo(84, 46); g.lineTo(84, 82); g.fill(); });
      const kayK = new THREE.InstancedMesh(kupG, new THREE.MeshStandardMaterial({ map: kayD, emissive: 0xffffff, emissiveMap: kayD, emissiveIntensity: .12, roughness: .7 }), 40);
      const halkaG = new THREE.TorusGeometry(3.3, .14, 8, 28, Math.PI), mT = new THREE.MeshBasicMaterial({ color: 0xe8a9d6 }), halka = new THREE.InstancedMesh(halkaG, mT, 40);
      const tunelYanG = new THREE.PlaneGeometry(1, 2.4), mTy = new THREE.MeshBasicMaterial({ color: 0xb193d9, transparent: true, opacity: .35, side: THREE.DoubleSide }), tunelYan = new THREE.InstancedMesh(tunelYanG, mTy, 80);
      [zemin, hizT, rampaT, kup, kayK, halka, tunelYan].forEach(m => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; sahne.add(m); });
      /* binalar */
      const binalar = [];
      for (let i = 0; i < 36; i++) { const g = new THREE.BoxGeometry(1, 1, 1), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: binaD.clone() })); m.material.map.wrapS = m.material.map.wrapT = THREE.RepeatWrapping; sahne.add(m); binalar.push({ m, z: 0 }); }
      const binaKur = (b, z, sol) => { const w = 3 + Math.random() * 4, h = 8 + Math.random() * 26, d = 3 + Math.random() * 5; b.m.scale.set(w, h, d); b.m.position.set((sol ? -1 : 1) * (4.2 + w / 2 + Math.random() * 3), h / 2 - 6, -z); b.m.material.map.repeat.set(w / 2, h / 4); b.z = z; b.sol = sol; };
      /* top */
      const topGeo = new THREE.SphereGeometry(.4, 40, 24); topGeo.rotateZ(Math.PI / 2);   /* kutuplar yuvarlanma ekseninde: dikey çizgiler dönerken akar */
      const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: 0xffffff }));
      const qT = new THREE.Quaternion(), EX = new THREE.Vector3(1, 0, 0), EY = new THREE.Vector3(0, 1, 0), EZ = new THREE.Vector3(0, 0, 1);
      let sonO = null, sonRot = 0, sonX = 0, sonT = performance.now();
      /* ışıklı iz: topun arkasında iki sarmal ışık şeridi. Spin arttıkça sarmal açılır ve parlar; turkuaz şeritte de parlar. */
      const IZN = 40, izPos = new Float32Array(IZN * 2 * 3), izRenk = new Float32Array(IZN * 2 * 3), izGeo = new THREE.BufferGeometry();
      izGeo.setAttribute('position', new THREE.BufferAttribute(izPos, 3)); izGeo.setAttribute('color', new THREE.BufferAttribute(izRenk, 3));
      const izDoku = doku(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
      const iz = new THREE.Points(izGeo, new THREE.PointsMaterial({ size: .42, map: izDoku, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
      iz.frustumCulled = false; sahne.add(iz);
      const izKayit = []; let izO = null, izFaz = 0, izGuc = 0, izRenkC = new THREE.Color('#ff6fb5'), izGokkusagi = false;
      const izRenkAyarla = id => { const t = TOPLAR.find(x => x.id === id) || TOPLAR[0]; izGokkusagi = t.iz === '*'; if (!izGokkusagi) izRenkC = new THREE.Color(t.iz); };
      const renkTmp = new THREE.Color();
      function izGuncelle(fdt) {
        if (izO !== O) { izO = O; izKayit.length = 0; }
        const oyna = durum === 'oyna' && !O.dus, sp = Math.abs(O.spin || 0);
        const hedef = oyna ? Math.min(1, .16 + sp / 14 + (O.boost > 0 ? .45 : 0)) : 0; izGuc += (hedef - izGuc) * Math.min(1, fdt * 6);
        izFaz += (O.spin || 0) * fdt * 1.4;
        if (oyna) { const yeni = [top.position.x, top.position.y, top.position.z, izFaz, Math.min(.32, sp / 40) + (O.boost > 0 ? .08 : 0)], o = izKayit[0];
          /* kare hızı düşükse aradaki noktaları doldur: iz kesik kesik değil, sürekli görünsün */
          const n = o ? Math.min(4, Math.ceil(Math.hypot(yeni[0] - o[0], yeni[1] - o[1], yeni[2] - o[2]) / .2)) : 1;
          for (let j = 1; j <= n; j++) { const t = j / n; izKayit.unshift(o ? yeni.map((v, q) => o[q] + (v - o[q]) * t) : yeni); }
          if (izKayit.length > IZN) izKayit.length = IZN; }
        else if (izKayit.length) izKayit.pop();
        for (let h = 0; h < 2; h++) for (let i = 0; i < IZN; i++) { const k = (h * IZN + i) * 3, e = izKayit[i];
          if (!e) { izRenk[k] = izRenk[k + 1] = izRenk[k + 2] = 0; continue; }
          const f = e[3] + h * Math.PI, r = e[4]; izPos[k] = e[0] + Math.cos(f) * r; izPos[k + 1] = e[1] + Math.sin(f) * r; izPos[k + 2] = e[2] + .15;
          const a = izGuc * Math.pow(1 - i / IZN, 1.6);
          if (izGokkusagi) renkTmp.setHSL(((i / IZN) + h * .5) % 1, .9, .6); else renkTmp.copy(izRenkC);
          izRenk[k] = renkTmp.r * a; izRenk[k + 1] = renkTmp.g * a; izRenk[k + 2] = renkTmp.b * a; }
        izGeo.attributes.position.needsUpdate = true; izGeo.attributes.color.needsUpdate = true;
        iz.material.size = .34 + izGuc * .22;
      }
      /* enerji: zıplamak 1 enerji harcar, en fazla 3 taşınır. Yolda aynı anda en çok (3 − enerji) kadar sarı enerji topu bulunur:
         enerji doluyken yeni top çıkmaz, harcadıkça önüne yenileri konur. Kaçırılan top arkada kalınca silinir ve sonra yeniden çıkabilir. */
      const ENMAX = 3, orbGeo = new THREE.IcosahedronGeometry(.2, 0), orbMat = new THREE.MeshBasicMaterial({ color: 0xffe66d });
      const orbHavuz = [0, 1, 2].map(() => { const m = new THREE.Mesh(orbGeo, orbMat), p = new THREE.Sprite(new THREE.SpriteMaterial({ map: izDoku, color: 0xffd23f, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        p.scale.setScalar(1.1); m.visible = p.visible = false; sahne.add(m); sahne.add(p); return { m, p }; });
      /* hız göstergesi: satır/sn × 7,2 = km/s (oyun ölçeği; 1 satır ≈ 2 m). Kadran 0–220; turkuaz → sarı → pembe */
      const HZMAX = 220, hzL = 125.7; let hzGos = 0;
      function hizCiz() { const g = q('#ny-hz'); if (!g) return; const ac = durum === 'oyna' || durum === 'durdu'; g.classList.toggle('ac', ac); if (!ac || !O) return;
        hzGos += ((O.anlik || 0) * 7.2 - hzGos) * .15; const f = Math.min(1, hzGos / HZMAX), d = q('#ny-hzd');
        d.style.strokeDasharray = `${f * hzL} ${hzL}`; d.style.stroke = f > .72 ? '#f472b6' : f > .5 ? '#fde047' : '#99e6dc'; q('#ny-hzs').textContent = Math.round(hzGos); }
      function enerjiCiz() { const e = q('#ny-en'); if (e && O) e.innerHTML = Array.from({ length: ENMAX }, (_, i) => `<i class="${i < O.enerji ? 'on' : ''}">⚡</i>`).join(''); }
      function orbKoy() {
        const i0 = Math.floor(O.z) + 26;
        for (let i = i0; i < i0 + 14; i++) { const R = O.u.R[i], A = O.u.R[i - 1], B = O.u.R[i + 1]; if (!R || !A || !B || R.m || R.t) continue;
          const yer = [0, 1, 2, 3, 4].filter(s => (R.l[s] === 1 || R.l[s] === 4) && [A, B].every(z => z.l[s] === 1 || z.l[s] === 4));
          if (!yer.length) continue; const s = yer[(Math.random() * yer.length) | 0]; O.orbs.push({ z: i + .5, x: s - 2 }); O.sonOrb = O.z; return; }
      }
      function enerjiAdim() {
        if (O.enerji + O.orbs.length < ENMAX && O.z - O.sonOrb > 16) orbKoy();
        const by = O.y + .4;
        for (const ob of O.orbs) if (!ob.al && Math.abs(O.z - ob.z) < .6 && Math.abs(O.x - ob.x) < .7 && Math.abs(by - .75) < 1) {
          ob.al = true; O.enerji = Math.min(ENMAX, O.enerji + 1); enerjiCiz(); ses('good'); }
        O.orbs = O.orbs.filter(ob => !ob.al && ob.z > O.z - 2);
      }
      function orbCiz() { orbHavuz.forEach((h, k) => { const ob = O && O.orbs[k];
        if (!ob) { h.m.visible = h.p.visible = false; return; }
        const y = yolY(ob.z) + .75 + Math.sin(O.t * 3 + k) * .08; h.m.position.set(ob.x, y, -ob.z); h.p.position.copy(h.m.position);
        h.m.rotation.y = O.t * 2.4 + k; h.m.rotation.x = O.t * 1.3; h.m.visible = h.p.visible = true; h.p.material.opacity = .75 + Math.sin(O.t * 6 + k) * .2; }); }
      function topDondur() {   /* ileri yuvarlanma (X), sağa sola kayarken yana yuvarlanma (Z) ve ani hareketlerden gelen spin (Y) */
        const now = performance.now(), fdt = Math.min(.05, (now - sonT) / 1000); sonT = now;
        if (sonO !== O) { sonO = O; sonRot = O.rot; sonX = O.x; }
        const dr = O.rot - sonRot, dx = O.x - sonX; sonRot = O.rot; sonX = O.x;
        qT.setFromAxisAngle(EX, -dr); top.quaternion.premultiply(qT);
        if (dx) { qT.setFromAxisAngle(EZ, -dx / .4); top.quaternion.premultiply(qT); }
        if (O.spin && durum === 'oyna') { qT.setFromAxisAngle(EY, O.spin * fdt); top.quaternion.premultiply(qT); }
        top.quaternion.normalize(); izGuncelle(fdt);
      }
      const topGiydir = id => { const t = TOPLAR.find(x => x.id === id) || TOPLAR[0], eski = top.material; izRenkAyarla(t.id);
        const map = doku(512, 256, t.ciz); if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
        top.material = new THREE.MeshStandardMaterial({ map, roughness: t.m.roughness, metalness: t.m.metalness, emissive: t.m.isik ? 0xffffff : 0x000000, emissiveMap: t.m.isik ? map : null, emissiveIntensity: t.m.isik || 0 });
        if (eski) { if (eski.map) eski.map.dispose(); eski.dispose(); } };
      { const t = TOPLAR.find(x => x.id === D.top); if (t && !(t.kilit <= Math.max(0, ...D.en) || (D.acik || []).includes(t.id))) D.top = 'neon'; }
      topGiydir(D.top);
      sahne.add(top); const golge = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 })); golge.rotation.x = -Math.PI / 2; sahne.add(golge);
      const dm = new THREE.Object3D(), gizle = new THREE.Matrix4().makeScale(0, 0, 0);
      /* durum */
      let O = null, durum = 'menu', hedefX = 0, tus = 0, surukle = null, yaziT = 0;
      function yeniOyun() {
        const u = NY.uretici(D.mod, (Math.random() * 2 ** 31) | 0);
        O = { u, t: 0, z: 0, x: 0, y: 0, vy: 0, hiz: MOD[D.mod].hiz, sv: 1, boost: 0, puan: 0, dus: false, rot: 0, sonHiz: 0, tunel: false, enerji: 3, orbs: [], sonOrb: 0 };
        hedefX = 0; u.doldur(GOR + 40, 0); kamY = 0; bakY = 0;
        binalar.forEach((b, i) => binaKur(b, (i >> 1) * 7 + Math.random() * 4, i % 2 === 0));
        q('#ny-m').textContent = MOD[D.mod].ad; q('#ny-h').textContent = D.h.s[D.mod]; q('#ny-p').textContent = '0'; enerjiCiz();
      }
      const kayX = m => Math.max(-2, Math.min(2, m.c - 2 + m.a * Math.sin(m.w * O.t + m.p)));
      const yuk = i => { const R = O.u.R[Math.max(0, i)]; return R ? R.h : 0; };
      const yolY = z => { const i = Math.floor(z), f = z - i; return yuk(i) * (1 - f) + yuk(i + 1) * f; };
      let kamY = 0, bakY = 0;
      const kod = (i, s) => { if (s < 0 || s >= S || i < 0) return 0; const R = O.u.R[i]; return R ? R.l[s] : 1; };
      const zeminMi = c => c === 1 || c === 2 || c === 4 || c === 5;
      /* top kenardan biraz taşsa da (yarıçapın yarısı kadar) ya da iki satır arasındaysa altında zemin varsa düşmez */
      const destek = () => { if (Math.abs(O.x) > 2.7) return false; const i = Math.floor(O.z), f = O.z - i, dzs = f < .25 ? [0, -1] : f > .75 ? [0, 1] : [0];
        for (const dz of dzs) for (const dx of [0, -.24, .24]) { const ss = Math.round(O.x + 2 + dx); if (ss >= 0 && ss < S && zeminMi(kod(i + dz, ss))) return true; } return false; };
      function cizDunya() {
        const i0 = Math.max(0, Math.floor(O.z) - 6); O.u.doldur(i0 + GOR + 30, O.z);
        let nz = 0, nh = 0, nr = 0, nk = 0, nt = 0, ny = 0, nm = 0, ilkDuvar = -1; const ns = [0, 0, 0];
        for (let i = Math.ceil(O.z - .3); i < i0 + GOR; i++) { const R = O.u.R[i]; if (!R) break; if (R.l.includes(3)) { ilkDuvar = i; break; } }
        for (let k = 0; k < GOR; k++) { const i = i0 + k, R = O.u.R[i]; if (!R) break;
          const h0 = R.h, h1 = yuk(i + 1), dh = h1 - h0, yo = (h0 + h1) / 2, ac = Math.atan(dh), boy = Math.sqrt(1 + dh * dh);
          for (let s = 0; s < S; s++) { const c = R.l[s]; if (!c) continue; dm.position.set(s - 2, yo - .15, -(i + .5)); dm.scale.set(1, 1, boy); dm.rotation.set(ac, 0, 0); dm.updateMatrix();
            if (c === 4 && nh < 60) hizT.setMatrixAt(nh++, dm.matrix); else if (c === 5 && nr < 60) rampaT.setMatrixAt(nr++, dm.matrix); else zemin.setMatrixAt(nz++, dm.matrix);
            if ((c === 2 || c === 3) && nk < 260) { const h = c === 3 ? 2.6 : 1; dm.position.set(s - 2, yo + h / 2 - .02, -(i + .5)); dm.scale.set(1, h, 1); dm.rotation.set(0, 0, 0); dm.updateMatrix();
              /* duvar saydamlığı uzaklığa göre kademeli: uzakta silik, yaklaştıkça katılaşır; öndeki ilkinin arkasındakiler silik kalır; topun arkasında kalan (kamerayla top arasındaki) silik */
              let sv = -1; if (c === 3) { const u = i + .5 - O.z; sv = u < -.2 ? 3 : u < 9 ? 0 : u < 14 ? 1 : u < 20 ? 2 : 3; if (i !== ilkDuvar && u >= -.2) sv = Math.max(sv, 2); sv -= 1; }
              if (sv >= 0 && ns[sv] < 80) duvarK[sv].setMatrixAt(ns[sv]++, dm.matrix); else kup.setMatrixAt(nk++, dm.matrix); } }
          if (R.m && nm < 40) { dm.position.set(kayX(R.m), yo + .48, -(i + .5)); dm.scale.set(1, 1, 1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); kayK.setMatrixAt(nm++, dm.matrix); }
          if (R.t && nt < 40 && k % 2 === 0) { dm.position.set(0, yo, -(i + .5)); dm.scale.set(1, 1, 1); dm.rotation.set(0, 0, 0); dm.updateMatrix(); halka.setMatrixAt(nt++, dm.matrix);
            for (const sx of [-1, 1]) if (ny < 80) { dm.position.set(sx * 2.9, yo + 1.1, -(i + .5)); dm.rotation.set(0, Math.PI / 2, sx * .35); dm.scale.set(2, 1, 1); dm.updateMatrix(); tunelYan.setMatrixAt(ny++, dm.matrix); } } }
        zemin.count = nz; hizT.count = nh; rampaT.count = nr; kup.count = nk; duvarK.forEach((m, k) => { m.count = ns[k]; m.instanceMatrix.needsUpdate = true; }); kayK.count = nm; halka.count = nt; tunelYan.count = ny;
        [zemin, hizT, rampaT, kup, kayK, halka, tunelYan].forEach(m => m.instanceMatrix.needsUpdate = true);
        binalar.forEach(b => { if (b.z < O.z - 10) binaKur(b, b.z + 18 * 7 + Math.random() * 3, b.sol); });
        const yb = yolY(O.z); top.position.set(O.x, yb + O.y + .4, -O.z); topDondur(); golge.position.set(O.x, yb + .02, -O.z); golge.rotation.x = -Math.PI / 2 + Math.atan(yuk(Math.floor(O.z) + 1) - yuk(Math.floor(O.z))); golge.visible = !O.dus && O.y < 3; golge.scale.setScalar(Math.max(.3, 1 - O.y * .25));
        const hk = Math.max(yolY(O.z - 4.6), yb) , hb = yolY(O.z + 7); kamY += (hk - kamY) * .2; bakY += (hb - bakY) * .16;
        const kx = O.x * .55; kamera.position.set(kx, kamY + 2.5 + Math.min(O.y * .3, 1), -O.z + 4.6); kamera.lookAt(kx * .8, bakY * .6 + yb * .4 + .2, -O.z - 7);
        orbCiz(); hizCiz();
        renderer.render(sahne, kamera);
      }
      function adim(dt) {
        if (durum !== 'oyna') return;
        const eg = yuk(Math.floor(O.z) + 1) - yuk(Math.floor(O.z)), hiz = O.hiz * (O.boost > 0 ? 1.45 : 1) * Math.max(.78, Math.min(1.4, 1 - eg * .9)); O.boost = Math.max(0, O.boost - dt);
        O.z += hiz * dt; O.rot += hiz * dt / .4; O.t += dt; O.anlik = hiz;
        if (tus) hedefX += tus * 7.5 * dt; hedefX = Math.max(-3.2, Math.min(3.2, hedefX));
        const x0 = O.x; O.x += (hedefX - O.x) * Math.min(1, dt * 16);
        { const vx = (O.x - x0) / dt, dv = vx - (O.vx || 0); O.vx = vx; O.spin = Math.max(-28, Math.min(28, ((O.spin || 0) - dv * 1.7) * Math.exp(-dt * 1.3))); }
        const i = Math.floor(O.z), s = Math.round(O.x + 2), c = kod(i, s);
        if (O.y > 0 || O.vy > 0) { O.vy -= 26 * dt; O.y += O.vy * dt; if (O.y <= 0 && !O.dus) { if (destek()) { O.y = 0; O.vy = 0; ses('tap'); } } }
        if (O.dus) { O.vy -= 30 * dt; O.y += O.vy * dt; if (O.y < -6) return bitti(); return; }
        if (O.y <= 0) {
          if (!destek()) { O.kenar = (O.kenar || 0) + dt; if (O.kenar > .09) { O.dus = true; O.vy = -1; ses('lose'); return; } } else O.kenar = 0;
          if (c === 4 && O.boost < 2.6) { O.boost = 3; yazi('Hızlan!'); ses('score'); }
          if (c === 5) { const sure = 6.2 / hiz; O.vy = 26 * sure / 2; O.y = .01; ses('click'); }
        }
        /* küp/duvar çarpışması */
        for (let r = Math.floor(O.z - .45); r <= Math.floor(O.z + .45); r++) for (let k = Math.floor(O.x + 2 - .45 + .5); k <= Math.floor(O.x + 2 + .45 + .5); k++) {
          const cc = kod(r, k); if (cc !== 2 && cc !== 3) continue; const h = cc === 3 ? 2.6 : 1; if (O.y > h - .05) continue;
          const bx = k - 2, bz = r + .5, dx = Math.max(Math.abs(O.x - bx) - .47, 0), dz = Math.max(Math.abs(O.z - bz) - .47, 0);
          if (dx * dx + dz * dz < .37 * .37) return carp(); }
        for (let r = Math.floor(O.z - .45); r <= Math.floor(O.z + .45); r++) { const R = O.u.R[r]; if (!R || !R.m || O.y > .95) continue;
          const bx = kayX(R.m), bz = r + .5, dx = Math.max(Math.abs(O.x - bx) - .47, 0), dz = Math.max(Math.abs(O.z - bz) - .47, 0); if (dx * dx + dz * dz < .37 * .37) return carp(); }
        enerjiAdim();
        const p = Math.floor(O.z / 4); if (p !== O.puan) { O.puan = p; q('#ny-p').textContent = p; const sv = 1 + Math.floor(p / 40); if (sv > O.sv) { O.sv = sv; O.hiz = MOD[D.mod].hiz * (1 + Math.min(.8, (sv - 1) * .08)); yazi('Seviye ' + sv + '!'); ses('score'); q('#ny-m').textContent = MOD[D.mod].ad + ' · S' + sv; } }
      }
      /* zıplama: yalnızca yerdeyken; küplerin (1 birim) üstünden geçer, duvarlardan (2,6) geçmez. Havada ~0,7 sn kalır. */
      function zipla() { if (durum !== 'oyna' || O.dus || O.y > .02 || O.vy > 0) return;
        if (O.enerji <= 0) { const e = q('#ny-en'); e.classList.remove('titre'); void e.offsetWidth; e.classList.add('titre'); if (performance.now() - (O.yokT || 0) > 1500) { O.yokT = performance.now(); yazi('Enerji yok!'); } return; }
        O.enerji--; enerjiCiz(); O.vy = 9.5; O.y = .01; O.zip = (O.zip || 0) + 1; ses('click'); try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } }
      function yazi(t) { const y = q('#ny-y'); y.textContent = t; y.classList.add('ac'); clearTimeout(yaziT); yaziT = setTimeout(() => y.classList.remove('ac'), 1100); }
      function carp() { ses('bad'); try { navigator.vibrate && navigator.vibrate(120); } catch (e) { } O.dus = false; bitti(); }
      function bitti() {
        durum = 'bitti'; muz.dur(); const p = O.puan, m = D.mod, yeniEn = p > D.en[m], yeniH = p > D.h.s[m], eskiEn = enIyi();
        if (yeniEn) D.en[m] = p; if (yeniH) D.h.s[m] = p; D.oyn++; kaydet(); q('#ny-h').textContent = D.h.s[m]; if (p > 0) api.submitScore(p);
        try { window.Progress && Progress.olay('ny_' + (p >= 100 ? '100' : 'oyn')); } catch (e) { }
        oyun._paylas = `Neon Yol (${MOD[m].ad.toLowerCase()}): ${p} puan${yeniEn ? ' — yeni rekor! 🏆' : ''}\nerdevelop.com/oyunlar/#o/neonyol`;
        ekran(`<h2>${yeniEn ? 'Yeni rekor!' : 'Oyun bitti'}</h2><div class="puan">${p}</div><p>${MOD[m].ad.toLowerCase()} · en iyi ${D.en[m]} · bu hafta ${D.h.s[m]}</p>
          ${TOPLAR.filter(t => t.kilit > eskiEn && t.kilit <= enIyi() && !(D.acik || []).includes(t.id)).map(t => `<div class="ny-yeni"><i style="background-image:url(${resim(t)})"></i><span style="flex:1">Yeni top açıldı: ${t.ad}</span><button data-top="${t.id}" data-giy="1" style="padding:8px 12px">Giy</button></div>`).join('')}
          <button class="ana" data-a="basla">↻ Yeniden</button><div class="ny-mod">${MOD.map((x, i) => `<button data-mod="${i}" class="${i === m ? 'ak' : ''}">${x.ad}</button>`).join('')}</div><div class="ny-mod"><button data-a="toplar">🎨 Toplar</button><button data-a="paylas">Paylaş</button></div>`);
        if (yeniEn) { ses('win'); try { window.FX && FX.confetti && FX.confetti(); } catch (e) { } }
      }
      function ekran(h) { const e = q('#ny-e'); if (!h) { e.style.display = 'none'; e.innerHTML = ''; return; } e.style.display = ''; e.innerHTML = `<div>${h}</div>`; }
      function menu() { durum = 'menu'; ekran(`<h2>Neon Yol</h2><p>Parmağını sağa sola kaydırarak topu yönlendir. Pembe bloklardan ve sağa sola kayan <span style="color:#f3c3a3">turuncu</span> küplerden kaç, boşluklara düşme. Yokuşta yavaşlar, inişte hızlanırsın. <span style="color:#9de3d7">Turkuaz</span> şeritler hızlandırır, <span style="color:#f2dc8c">sarı</span> rampa zıplatır. <b>Zıplamak için ekrana dokun</b> (ya da yukarı kaydır, klavyede boşluk / ↑): küplerin ve boşlukların üstünden atlarsın, yüksek duvarlardan atlayamazsın. Her zıplama 1 <span style="color:#ffe66d">⚡ enerji</span> harcar; en fazla 3 taşırsın, yoldaki sarı enerji toplarını topla. Her 40 puanda seviye atlarsın: yol hızlanır, engeller sıklaşır.</p>
        <div class="ny-mod">${MOD.map((x, i) => `<button data-mod="${i}" class="${i === D.mod ? 'ak' : ''}">${x.ad}<br><small>en iyi ${D.en[i]}</small></button>`).join('')}</div><button class="ana" data-a="basla">▶ Başla</button><button data-a="toplar">🎨 Toplar <small>(${TOPLAR.filter(acikMi).length}/${TOPLAR.length})</small></button>`); }
      function basla() { yeniOyun(); durum = 'oyna'; ekran(''); son = performance.now(); muz.bastan(); if (D.mz !== 0) muz.basla(O.hiz); }
      function duraklat() { if (durum !== 'oyna') return; durum = 'durdu'; muz.dur(); ekran('<h2>Durdu</h2><button class="ana" data-a="devam">▶ Devam</button><button data-a="basla">↻ Baştan</button><button data-a="menu">Menü</button>'); }
      kok.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
        if (b.dataset.top) { const t = TOPLAR.find(x => x.id === b.dataset.top);
          if (!acikMi(t)) { api.toast && api.toast(`${t.ad}: herhangi bir zorlukta ${t.kilit} puana ulaşınca açılır.`); return; }
          D.top = t.id; kaydet(); topGiydir(t.id); ses('click');
          if (b.dataset.giy) { b.textContent = '✓'; b.disabled = true; } else toplarEkran(); return; }
        if (a === 'toplar') { toplarEkran(); return; }
        if (b.dataset.mod != null) { D.mod = +b.dataset.mod; kaydet(); if (durum === 'menu') menu(); else basla(); return; }
        if (a === 'basla') basla(); else if (a === 'devam') { durum = 'oyna'; ekran(''); son = performance.now(); if (D.mz !== 0) muz.basla(); }
        else if (a === 'muzik') { D.mz = D.mz === 0 ? 1 : 0; kaydet(); mzSimge(); if (D.mz === 0) muz.dur(); else if (durum === 'oyna') { if (window.FX && FX.muted) api.toast && api.toast('Oyun Bahçesi’nin sesi kapalı; üstteki ses düğmesinden aç.'); muz.basla(); } } else if (a === 'menu') { yeniOyun(); menu(); } else if (a === 'dur') { if (durum === 'oyna') duraklat(); else if (durum === 'durdu') { durum = 'oyna'; ekran(''); son = performance.now(); if (D.mz !== 0) muz.basla(); } }
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } } });
      /* dokunma ve klavye */
      cv.addEventListener('pointerdown', e => { if (durum !== 'oyna') return; if (surukle && surukle.id !== e.pointerId) { zipla(); e.preventDefault(); return; }   /* ikinci parmakla dokunuş: zıpla */
        surukle = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), h: hedefX, z: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
      cv.addEventListener('pointermove', e => { if (!surukle || surukle.id !== e.pointerId) return; const w = cv.clientWidth || 360; hedefX = surukle.h + (e.clientX - surukle.x) / w * 7.5;
        if (!surukle.z && surukle.y - e.clientY > 38 && performance.now() - surukle.t < 350) { surukle.z = true; zipla(); } });   /* yukarı hızlı kaydırma: zıpla */
      const birak = e => { if (surukle && surukle.id === e.pointerId) { if (e.type === 'pointerup' && !surukle.z && Math.hypot(e.clientX - surukle.x, e.clientY - surukle.y) < 12 && performance.now() - surukle.t < 280) zipla(); surukle = null; } };   /* kısa dokunuş: zıpla */ cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
      const tusBas = e => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { tus = -1; e.preventDefault(); } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { tus = 1; e.preventDefault(); } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { if (durum === 'oyna') zipla(); else if (e.key === ' ') basla(); e.preventDefault(); } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (durum === 'oyna') duraklat(); e.preventDefault(); } };
      const tusBirak = e => { if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && tus < 0) tus = 0; if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && tus > 0) tus = 0; };
      addEventListener('keydown', tusBas); addEventListener('keyup', tusBirak);
      const gorunur = () => { if (document.hidden) duraklat(); }; document.addEventListener('visibilitychange', gorunur);
      const yeniBoyut = () => { boyut(); const w = kok.clientWidth, h = kok.clientHeight; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.fov = w / h < .7 ? 68 : 58; kamera.updateProjectionMatrix(); };
      addEventListener('resize', yeniBoyut); yeniBoyut();
      let son = performance.now();
      const dongu = t => { if (!canli) return; raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (t - son) / 1000); son = t;
        if (durum === 'oyna') { const n = Math.ceil(dt / .012); for (let k = 0; k < n && durum === 'oyna'; k++) adim(dt / n); muz.guncelle(O.hiz, O.boost); }
        else if ((durum === 'menu' || durum === 'toplar') && O) { O.z += 4 * dt; O.rot += 10 * dt; O.t += dt; }
        if (O) cizDunya(); };
      temizle = () => { muz.kapat(); removeEventListener('keydown', tusBas); removeEventListener('keyup', tusBirak); removeEventListener('resize', yeniBoyut); document.removeEventListener('visibilitychange', gorunur); try { renderer.dispose(); } catch (e) { } };
      yeniOyun(); menu(); raf = requestAnimationFrame(dongu);
      if (/[?&]nytest/.test(location.search)) window.__ny = { O: () => O, durum: () => durum, basla, set: v => { hedefX = v; }, zipla, NY };
    }
  }
});
})();
