/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Yılan — yemleri ye, uza, kendine ve duvara çarpma. Klasik tek kişilik (duvarlı ya da duvarsız), bilgisayar yılanlarına karşı arena
   ve çevrimiçi 2–4 kişi. Arenada çarpan yılanın gövdesi yeme dönüşür; son kalan kazanır (eşitlikte uzun olan).
   Çevrimiçi düzen Bombacı'daki gibidir: masayı yöneten cihaz oyunu adım adım yürütür ve yazar; diğerleri yalnızca yönünü (m kanalı, 20+yön) gönderir.
   Dokunmatik: kaydırarak yön ver. Klavye: ok tuşları / WASD. */
(function () {
'use strict';
const GW = 22, GH = 26, DIR = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]], TERS = [0, 3, 4, 1, 2];
const RENK = ['#86efac', '#93c5fd', '#f9a8d4', '#fde68a'], KOYU = ['#22a35a', '#3b82c4', '#d9558a', '#c99a1c'];
const BAS = [[4, 5, 3], [GW - 5, GH - 6, 1], [GW - 5, 5, 4], [4, GH - 6, 2]];
function rnd(S) { let t = S.rs = (S.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const sar = (v, m) => (v + m) % m;
function yeni(o) {
  const S = { n: o.n, mod: o.mod, duvar: o.duvar !== false, bot: o.bot || [], sev: o.sev == null ? 1 : o.sev, rs: o.seed | 0, Y: [], E: [], z: 0, tik: 0, d: 'hazir', bek: 1200, kaz: -1, mac: o.mac || 1 };
  for (let p = 0; p < o.n; p++) { const [x, y, d] = o.n === 1 ? [Math.floor(GW / 2), Math.floor(GH / 2) + 3, 1] : BAS[p], g = []; for (let k = 0; k < 4; k++) g.push([x - DIR[d][0] * k, y - DIR[d][1] * k]); S.Y.push({ g, d, can: 1, uz: 0, yedi: 0, olus: 0 }); }
  for (let i = 0; i < (o.n === 1 ? 1 : 3 + o.n); i++) yem(S, 0);
  return S;
}
function dolu(S) { const D = new Set(); S.Y.forEach(y => { if (y.can) y.g.forEach(([x, z]) => D.add(z * GW + x)); }); S.E.forEach(e => D.add(e[1] * GW + e[0])); return D; }
function yem(S, tip, x, y) {
  if (x == null) { const D = dolu(S); for (let k = 0; k < 400; k++) { const a = (rnd(S) * GW) | 0, b = (rnd(S) * GH) | 0; if (!D.has(b * GW + a)) { x = a; y = b; break; } } if (x == null) return; }
  S.E.push([x, y, tip || 0]);
}
/* bir adım: inp[p] = yön (1..4) */
function adim(S, inp) {
  const ol = []; S.tik++;
  S.Y.forEach((y, p) => { if (!y.can) return; const d = inp[p]; if (d && d !== TERS[y.d]) y.d = d; });
  const yeniBas = S.Y.map(y => { if (!y.can) return null; let [x, z] = y.g[0]; x += DIR[y.d][0]; z += DIR[y.d][1]; if (!S.duvar) { x = sar(x, GW); z = sar(z, GH); } return [x, z]; });
  /* gövdeler (bu adımda kuyruk boşalacaksa hariç) */
  const govde = new Map(); S.Y.forEach((y, p) => { if (!y.can) return; const son = y.uz > 0 ? y.g.length : y.g.length - 1; for (let i = 0; i < son; i++) govde.set(y.g[i][1] * GW + y.g[i][0], p); });
  const olen = new Set();
  yeniBas.forEach((b, p) => { if (!b) return; const [x, z] = b; if (x < 0 || z < 0 || x >= GW || z >= GH) { olen.add(p); return; } if (govde.has(z * GW + x)) olen.add(p);
    yeniBas.forEach((c, q) => { if (q !== p && c && c[0] === x && c[1] === z) olen.add(p); }); });
  S.Y.forEach((y, p) => {
    if (!y.can) return;
    if (olen.has(p)) { y.can = 0; y.olus = S.tik; ol.push(['ol', p]); if (S.n > 1) y.g.forEach((c, i) => { if (i % 2 === 0) S.E.push([c[0], c[1], 1]); }); return; }
    y.g.unshift(yeniBas[p]); if (y.uz > 0) y.uz--; else y.g.pop();
    const i = S.E.findIndex(e => e[0] === yeniBas[p][0] && e[1] === yeniBas[p][1]);
    if (i >= 0) { const e = S.E.splice(i, 1)[0]; y.uz += e[2] === 1 ? 1 : e[2] === 2 ? 5 : 3; y.yedi++; ol.push(['ye', p, e[2]]); if (e[2] === 0) yem(S, 0); if (S.n === 1 && y.yedi % 7 === 0 && !S.E.some(q => q[2] === 2)) { yem(S, 2); S.ozelT = 40; } }
  });
  if (S.n === 1 && S.ozelT > 0 && --S.ozelT === 0) S.E = S.E.filter(e => e[2] !== 2);
  if (S.n > 1 && S.E.filter(e => e[2] === 0).length < 2 + S.n) yem(S, 0);
  const sag = S.Y.map((y, p) => y.can ? p : -1).filter(p => p >= 0);
  if (S.n === 1 ? !sag.length : sag.length <= 1 || (S.mod === 'yz' && !S.Y[0].can)) {
    S.d = 'bitti'; ol.push(['bitti']);
    if (S.n > 1) { const sira = S.Y.map((_, p) => p).sort((a, b) => (S.Y[b].can - S.Y[a].can) || (S.Y[b].olus - S.Y[a].olus) || (S.Y[b].g.length - S.Y[a].g.length)); S.sira = sira; S.kaz = S.Y[sira[0]].can || S.Y[sira[0]].olus > S.Y[sira[1]].olus ? sira[0] : -1; }
  }
  return ol;
}
const aralik = S => S.n === 1 ? Math.max(62, 135 - S.Y[0].yedi * 2.2) : 115;
/* ---------- bilgisayar ---------- */
function bot(S, p) {
  const y = S.Y[p], [hx, hz] = y.g[0], D = new Set(); S.Y.forEach((o, q) => { if (o.can) o.g.forEach(([x, z], i) => { if (i < o.g.length - 1 || o.uz > 0) D.add(z * GW + x); }); if (o.can && q !== p) { const [ox, oz] = o.g[0]; for (let d = 1; d <= 4; d++) D.add((oz + DIR[d][1]) * GW + ox + DIR[d][0]); } });
  const gecer = (x, z) => S.duvar ? x >= 0 && z >= 0 && x < GW && z < GH && !D.has(z * GW + x) : !D.has(sar(z, GH) * GW + sar(x, GW));
  const n = (x, z) => S.duvar ? [x, z] : [sar(x, GW), sar(z, GH)];
  const alan = (x, z, sinir) => { const g = new Set([z * GW + x]), Q = [[x, z]]; while (Q.length && g.size < sinir) { const [a, b] = Q.pop(); for (let d = 1; d <= 4; d++) { const [c, e] = n(a + DIR[d][0], b + DIR[d][1]); if (gecer(c, e) && !g.has(e * GW + c)) { g.add(e * GW + c); Q.push([c, e]); } } } return g.size; };
  /* en yakın yeme BFS */
  const on = new Map([[hz * GW + hx, 0]]), Q = [[hx, hz]]; let hedef = null;
  while (Q.length && !hedef) { const [a, b] = Q.shift(); for (let d = 1; d <= 4; d++) { if (a === hx && b === hz && d === TERS[y.d]) continue; const [c, e] = n(a + DIR[d][0], b + DIR[d][1]), k = e * GW + c; if (!gecer(c, e) || on.has(k)) continue; on.set(k, a === hx && b === hz ? d : on.get(b * GW + a)); if (S.E.some(f => f[0] === c && f[1] === e)) { hedef = k; break; } Q.push([c, e]); } }
  const sec = [1, 2, 3, 4].filter(d => d !== TERS[y.d]).map(d => { const [c, e] = n(hx + DIR[d][0], hz + DIR[d][1]); return { d, ok: gecer(c, e), a: gecer(c, e) ? alan(c, e, y.g.length + 12) : 0 }; });
  const gerek = y.g.length + 4;
  if (hedef != null) { const d = on.get(hedef), s = sec.find(x => x.d === d); if (s && s.ok && (S.sev === 0 || s.a >= Math.min(gerek, Math.max(...sec.map(x => x.a))))) { const hata = S.sev === 0 ? .07 : S.sev === 1 ? .025 : 0; if (Math.random() < hata) { const ok = sec.filter(x => x.ok); if (ok.length) return ok[(Math.random() * ok.length) | 0].d; } return d; } }
  sec.sort((a, b) => b.a - a.a); return sec[0].ok ? sec[0].d : y.d;
}
const YL = { yeni, adim, bot, aralik, GW, GH };
if (typeof module !== 'undefined' && module.exports) { module.exports = YL; return; }
if (!window.registerGame) return;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CSS = `
.yl-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.yl{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:7px;-webkit-user-select:none;user-select:none;position:relative}
.yl-ust{display:flex;gap:5px;align-items:stretch}.yl-ust>button{flex:none;width:40px;border-radius:11px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.yl-oy{flex:1;display:flex;gap:4px;min-width:0}.yl-oy>div{flex:1;min-width:0;padding:4px;border-radius:11px;background:color-mix(in srgb,var(--c) 18%,var(--bg2));font-size:11px;font-weight:800;line-height:1.2;text-align:center;border:2px solid transparent}.yl-oy>div.ben{border-color:var(--c)}.yl-oy>div.olu{opacity:.4}.yl-oy b{display:block;font-size:15px}
.yl-oy span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yl canvas{display:block;margin:0 auto;border-radius:14px;touch-action:none}
.yl-not{text-align:center;font-size:12px;font-weight:700;color:var(--ink-soft)}
.yl-menu{display:flex;flex-direction:column;gap:9px;padding:6px 4px}.yl-menu h2{margin:4px 0 0;text-align:center;font-size:26px}.yl-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px}
.yl-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.yl-b.ana{background:var(--accent);color:#fff}
.yl-sec{display:flex;gap:6px;align-items:center}.yl-sec>span{flex:none;width:92px;font-weight:800;font-size:13px;color:var(--ink-soft)}.yl-sec button{flex:1;padding:10px 0;border-radius:11px;background:var(--bg2);font-weight:800;color:var(--ink)}.yl-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.yl-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(40,40,70,.5);border-radius:14px;z-index:5}
.yl-son>div{width:min(320px,90%);background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px;text-align:center}.yl-son h3{margin:0;font-size:22px}.yl-son p{margin:0;font-weight:700;color:var(--ink-soft)}
`;
registerGame({
  id: 'yilan', title: 'Yılan', category: 'Refleks', tags: 'yılan snake nokia retro klasik yem uzama arena çok oyunculu çevrimiçi bilgisayara karşı', noRestart: true,
  aciklama: 'Eski telefonların sevilen oyunu: yemleri ye, uza, kendine çarpma. Klasik mod, bilgisayar yılanlarına karşı arena ve çevrimiçi 2–4 kişi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef7e8"/><path d="M18 70h30V50H30V30h40" fill="none" stroke="#86efac" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="70" cy="30" r="6" fill="#22a35a"/><circle cx="72" cy="28" r="1.600" fill="#fff"/><circle cx="66" cy="62" r="5" fill="#fb7185"/><path d="M66 57q2-4 5-3" stroke="#22a35a" stroke-width="2" fill="none"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h8v-6H7V7h12"/><circle cx="19" cy="7" r="1"/></svg>',
  shareText() { return this._paylas || 'Yılan: yemleri ye, uza!'; },
  render(root, api) {
    const oyun = this;
    if (!document.getElementById('yl-css')) { const s = document.createElement('style'); s.id = 'yl-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('yl-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } }, titre = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
    let D = Object.assign({ v: 1, en: 0, enD: 0, rakip: 2, sev: 1, duvar: 1, oyn: 0, galip: 0 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'yl' }); root.append(kok); const q = s => kok.querySelector(s);
    let S = null, mod = 'tek', oda = null, izle = false, ben = 0, lobi = null, odaBirak = null, mesajBirak = null, sohbetK = null, raf = 0, son = 0, birikim = 0, inp = [], benYon = 0, cv = null, cx = null, ts = 16, dpr = 1, sayilan = '', bekleyen = [], durdu = false;
    const yonetici = () => mod !== 'ag' || (oda && !izle && oda.yonetici());
    const ad = p => { if (mod === 'tek') return 'Sen'; if (mod === 'yz') return p === 0 ? 'Sen' : ['', 'Mavi', 'Pembe', 'Sarı'][p]; const K = oda ? oda.koltuklar() : []; return K[p] ? K[p].n : 'Bot'; };
    const botMu = p => mod === 'yz' ? p > 0 : mod === 'ag' && ((S && S.bot[p]) || !(oda && oda.koltuklar()[p] && oda.koltuklar()[p].var));
    function temizle() { cancelAnimationFrame(raf); raf = 0; if (sohbetK) { sohbetK.kapat(); sohbetK = null; } if (mesajBirak) { mesajBirak(); mesajBirak = null; } if (lobi) { const x = lobi.kapat && lobi.kapat(); lobi = null; if (x) x.ayril(); } if (odaBirak) odaBirak(); odaBirak = null; if (oda) { oda.ayril(); oda = null; } S = null; }
    function menu() {
      temizle(); mod = 'tek';
      const sec = (k, A) => A.map(([v, t]) => `<button data-s="${k}" data-v="${v}" class="${D[k] === v ? 'ak' : ''}">${t}</button>`).join('');
      kok.innerHTML = `<div class="yl-menu"><h2>🐍 Yılan</h2><p>Yemleri ye, uza. Kendine${D.duvar ? ' ve duvara' : ''} çarpma! Kaydırarak (bilgisayarda ok tuşlarıyla) yön ver.</p>
        <div class="yl-sec"><span>Kenarlar</span>${sec('duvar', [[1, 'Duvarlı'], [0, 'Duvarsız']])}</div>
        <button class="yl-b ana" data-a="tek">▶ Klasik (tek kişi)</button>
        <div class="yl-sec"><span>Rakip</span>${sec('rakip', [[1, '1'], [2, '2'], [3, '3']])}</div>
        <div class="yl-sec"><span>Zorluk</span>${sec('sev', [[0, 'Kolay'], [1, 'Orta'], [2, 'Zor']])}</div>
        <button class="yl-b" data-a="yz">🐍 Bilgisayara karşı arena</button><button class="yl-b" data-a="ag">🌐 Çevrimiçi arena (2–4 kişi)</button>
        <p style="text-align:center">${D.en ? `Klasik rekorun: <b>${D.en}</b>` : ''}${D.oyn ? ` · arena: ${D.oyn} maç, ${D.galip} galibiyet` : ''}</p></div>`;
      if (new URLSearchParams(location.search).get('masa') && /#o\/yilan/.test(location.hash) && !menu._bir) { menu._bir = true; agLobi(); }
    }
    function ekran() {
      kok.innerHTML = `<div class="yl-ust"><button data-a="menu" aria-label="Çık">‹</button><div class="yl-oy" id="yl-oy"></div><button data-a="dur" aria-label="Duraklat">❚❚</button></div><canvas id="yl-c"></canvas><div class="yl-not" id="yl-not">${matchMedia('(hover:hover) and (pointer:fine)').matches ? 'Ok tuşları ya da WASD ile yön ver. P duraklatır.' : 'Ekranda kaydırarak yön ver.'}</div>`;
      cv = q('#yl-c'); cx = cv.getContext('2d'); boyut(); dokunma(); if (mod === 'ag') q('[data-a=dur]').style.visibility = 'hidden';
    }
    function boyut() { if (!cv) return; dpr = Math.min(2, devicePixelRatio || 1); const ust = cv.getBoundingClientRect().top; ts = Math.max(10, Math.floor(Math.min((kok.clientWidth - 2) / GW, (innerHeight - ust - 40) / GH))); cv.style.width = ts * GW + 'px'; cv.style.height = ts * GH + 'px'; cv.width = ts * GW * dpr; cv.height = ts * GH * dpr; }
    function yonVer(d) { if (!S || S.d === 'bitti' || izle) return; const y = S.Y[ben]; if (!y || !y.can) return; const sonY = bekleyen.length ? bekleyen[bekleyen.length - 1] : y.d; if (d === sonY || d === TERS[sonY]) return; if (bekleyen.length < 2) bekleyen.push(d); if (mod === 'ag' && !yonetici() && oda) oda.mesaj(20 + d); }
    function dokunma() {
      let d0 = null;
      cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } d0 = [e.clientX, e.clientY]; });
      cv.addEventListener('pointermove', e => { if (!d0) return; const dx = e.clientX - d0[0], dy = e.clientY - d0[1]; if (Math.hypot(dx, dy) > 18) { yonVer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1)); d0 = [e.clientX, e.clientY]; } });
      const b = () => { d0 = null; }; cv.addEventListener('pointerup', b); cv.addEventListener('pointercancel', b);
    }
    const TUS = { ArrowUp: 1, w: 1, W: 1, ArrowRight: 2, d: 2, D: 2, ArrowDown: 3, s: 3, S: 3, ArrowLeft: 4, a: 4, A: 4 };
    const tus = e => { if (!cv || !S) return; const d = TUS[e.key]; if (d) { e.preventDefault(); yonVer(d); } else if ((e.key === 'p' || e.key === 'Escape') && mod !== 'ag') { durdu = !durdu; } };
    addEventListener('keydown', tus);
    /* çizim */
    function ciz(t) {
      if (!S || !cx) return; const c = cx, s = ts * dpr; c.clearRect(0, 0, cv.width, cv.height);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { c.fillStyle = (x + y) % 2 ? '#eaf6e3' : '#f2faee'; c.fillRect(x * s, y * s, s, s); }
      if (S.duvar) { c.strokeStyle = '#a3c99a'; c.lineWidth = s * .25; c.strokeRect(s * .12, s * .12, cv.width - s * .25, cv.height - s * .25); }
      for (const [x, y, k] of S.E) { const X = x * s + s / 2, Y = y * s + s / 2; if (k === 1) { c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(X, Y, s * .22, 0, 7); c.fill(); } else { const r = k === 2 ? s * .48 + Math.sin(t / 120) * s * .05 : s * .38; c.fillStyle = k === 2 ? '#c084fc' : '#fb7185'; c.beginPath(); c.arc(X, Y + s * .04, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(X - r * .35, Y - r * .25, r * .25, 0, 7); c.fill(); c.strokeStyle = '#22a35a'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(X, Y - r * .8); c.quadraticCurveTo(X + r * .3, Y - r * 1.3, X + r * .6, Y - r * 1.2); c.stroke(); } }
      S.Y.forEach((y, p) => {
        c.globalAlpha = y.can ? 1 : .25; const L = y.g.length;
        for (let i = L - 1; i >= 0; i--) { const [x, z] = y.g[i], k = 1 - i / L * .35; c.fillStyle = i % 2 ? RENK[p] : KOYU[p] + 'cc'; c.beginPath(); c.roundRect(x * s + s * (1 - k * .9) / 2, z * s + s * (1 - k * .9) / 2, s * k * .9, s * k * .9, s * .3); c.fill();
          if (i > 0) { const [a, b] = y.g[i - 1]; if (Math.abs(a - x) + Math.abs(b - z) === 1) { c.fillStyle = RENK[p]; c.fillRect(Math.min(a, x) * s + s * .22 + (a !== x ? s * .3 : 0), Math.min(b, z) * s + s * .22 + (b !== z ? s * .3 : 0), a !== x ? s * .9 : s * .56, b !== z ? s * .9 : s * .56); } } }
        const [hx, hz] = y.g[0], X = hx * s + s / 2, Y = hz * s + s / 2, [ex, ey] = DIR[y.d];
        c.fillStyle = KOYU[p]; c.beginPath(); c.arc(X, Y, s * .5, 0, 7); c.fill();
        c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.arc(X + ex * s * .15 + (ey ? k * s * .2 : 0), Y + ey * s * .15 + (ex ? k * s * .2 : 0), s * .16, 0, 7); c.fill(); }
        c.fillStyle = '#1e1b4b'; for (const k of [-1, 1]) { c.beginPath(); c.arc(X + ex * s * .2 + (ey ? k * s * .2 : 0), Y + ey * s * .2 + (ex ? k * s * .2 : 0), s * .08, 0, 7); c.fill(); }
        if (p === ben && S.n > 1 && !izle && y.can) { c.strokeStyle = KOYU[p]; c.lineWidth = s * .08; c.beginPath(); c.arc(X, Y, s * .75, 0, 7); c.stroke(); }
        c.globalAlpha = 1;
      });
      if (S.d === 'hazir' || durdu) { c.fillStyle = 'rgba(30,40,30,.35)'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; c.font = `900 ${s * 1.6}px system-ui`; c.textAlign = 'center'; c.fillText(durdu ? 'Durdu' : S.bek > 600 ? 'Hazır…' : 'Başla!', cv.width / 2, cv.height / 2); }
    }
    function hud() {
      if (!S || !q('#yl-oy')) return;
      q('#yl-oy').innerHTML = S.n === 1 ? `<div style="--c:${KOYU[0]}"><span>UZUNLUK</span><b>${S.Y[0].g.length + S.Y[0].uz}</b></div><div style="--c:#a78bfa"><span>YEM</span><b>${S.Y[0].yedi}</b></div><div style="--c:#fbbf24"><span>REKOR</span><b>${D.en}</b></div>`
        : S.Y.map((y, p) => `<div style="--c:${KOYU[p]}" class="${p === ben && !izle ? 'ben' : ''}${y.can ? '' : ' olu'}"><span>${botMu(p) && mod === 'ag' ? '🤖' : ''}${esc(ad(p))}</span><b>${y.g.length + y.uz}</b></div>`).join('');
    }
    function olaylar(L) { for (const [t, p, k] of L) { if (t === 'ye' && (p === ben || S.n === 1)) { ses(k === 2 ? 'win' : 'tap'); } else if (t === 'ol') { ses(p === ben && !izle ? 'lose' : 'bad'); if (p === ben) titre([40, 40, 60]); } else if (t === 'bitti') bitti(); } }
    function bitti() {
      if (!S) return; const anahtar = (oda ? oda.kod : mod) + ':' + S.mac + ':' + S.tik;
      if (sayilan !== anahtar) { sayilan = anahtar;
        if (S.n === 1) { const p = S.Y[0].yedi * 10 + S.Y[0].g.length; S.puan = p; if (p > D.en) D.en = p; kaydet(); api.submitScore(p); oyun._paylas = `Yılan: ${p} puan, ${S.Y[0].yedi} yem 🐍\nerdevelop.com/oyunlar/#o/yilan`; }
        else if (!izle) { D.oyn++; if (S.kaz === ben) { D.galip++; try { window.FX && FX.confetti && FX.confetti(); } catch (e) { } } kaydet(); if (mod === 'ag' && oda && window.Masa && Masa.sonuc) Masa.sonuc(oda, S.kaz === ben ? 1 : 0, 'm' + S.mac); oyun._paylas = `Yılan arenası: ${S.kaz === ben ? 'son kalan yılan bendim! 🏆' : (S.sira.indexOf(ben) + 1) + '. oldum.'}\nerdevelop.com/oyunlar/#o/yilan`; }
        try { window.Progress && Progress.olay('yilan_bitti'); } catch (e) { } }
      if (q('.yl-son')) return; const rov = mod !== 'ag' || yonetici();
      const elendi = S.n > 1 && !izle && !S.Y[ben].can && S.Y.filter(y => y.can).length > 1;
      const bas = S.n === 1 ? (S.puan >= D.en && S.puan ? '🏆 Yeni rekor!' : 'Oyun bitti') : elendi ? `Elendin · ${S.sira.indexOf(ben) + 1}. oldun` : S.kaz === ben && !izle ? '🏆 Kazandın!' : S.kaz >= 0 ? `${esc(ad(S.kaz))} kazandı` : 'Berabere';
      const icerik = S.n === 1 ? `<p>${S.puan} puan · ${S.Y[0].yedi} yem · uzunluk ${S.Y[0].g.length}</p>` : `<p>${S.sira.map((p, i) => `${i + 1}. <b style="color:${KOYU[p]}">${esc(ad(p))}</b>`).join(' · ')}</p>`;
      kok.insertAdjacentHTML('beforeend', `<div class="yl-son"><div><h3>${bas}</h3>${icerik}${rov ? '<button class="yl-b ana" data-a="yine">↻ Yeniden oyna</button>' : '<p>Yeni turu masayı yöneten başlatır.</p>'}<button class="yl-b" data-a="paylas">Paylaş</button><button class="yl-b" data-a="menu">Menü</button></div></div>`);
      if (mod === 'ag' && oda && yonetici()) oda.bitir();
    }
    function dongu(t) {
      raf = requestAnimationFrame(dongu); const dt = Math.min(100, t - (son || t)); son = t; if (!S) return;
      if (yonetici() && S.d !== 'bitti' && !durdu) {
        if (S.d === 'hazir') { S.bek -= dt; if (S.bek <= 0) S.d = 'oyna'; }
        else { birikim += dt; const ar = YL.aralik(S); let n = 0; while (birikim >= ar && n < 3 && S.d === 'oyna') { birikim -= ar; n++;
          if (bekleyen.length) inp[ben] = bekleyen.shift(); S.Y.forEach((y, p) => { if (y.can && botMu(p)) inp[p] = YL.bot(S, p); });
          olaylar(YL.adim(S, inp)); inp = inp.map((v, p) => botMu(p) ? 0 : (p === ben ? 0 : v));
          if (mod === 'ag' && oda) yay(); } }
        if (mod === 'ag' && oda && S.d === 'hazir' && Math.floor(t / 300) !== Math.floor((t - dt) / 300)) yay();
      }
      ciz(t); hud();
    }
    function yay() { try { oda.yeniden(JSON.parse(JSON.stringify(S))); } catch (e) { } }
    function basla(m) {
      temizle(); mod = m; izle = false; ben = 0; inp = []; bekleyen = []; durdu = false; birikim = 0;
      S = m === 'tek' ? YL.yeni({ n: 1, mod: 'tek', duvar: !!D.duvar, seed: (Math.random() * 2 ** 31) | 0 }) : YL.yeni({ n: 1 + D.rakip, mod: 'yz', duvar: !!D.duvar, sev: D.sev, seed: (Math.random() * 2 ** 31) | 0 });
      ekran(); son = 0; raf = requestAnimationFrame(dongu);
    }
    function agLobi() {
      temizle(); if (!window.Masa) { kok.innerHTML = '<div class="yl-menu"><p>Çevrimiçi bölüm yüklenemedi.</p><button class="yl-b" data-a="menu">‹ Geri</button></div>'; return; } mod = 'ag';
      lobi = Masa.lobi(kok, { oyun: 'yilan', koltuk: 4, koltukSec: [2, 4], enAz: 2, botlu: true, baslik: 'Yılan arenası', onGeri: menu, onIzle: o => { lobi = null; agBasla(o); },
        baslat: o => { const K = o.koltuklar(); return o.baslat(YL.yeni({ n: K.length, mod: 'ag', duvar: !!D.duvar, bot: K.map(x => !x), sev: 1, seed: (Math.random() * 2 ** 31) | 0 })); }, onOda: o => { lobi = null; agBasla(o); } });
    }
    function agBasla(o) {
      oda = o; mod = 'ag'; izle = !!o.izleyici; ben = izle ? 0 : Math.max(0, o.ben); inp = []; bekleyen = []; S = o.durum(); ekran(); hud();
      if (!izle && window.Masa && Masa.sohbet) sohbetK = Masa.sohbet(o, { yer: q('.yl-ust'), sonra: q('[data-a=menu]'), koltuk: p => q('#yl-oy') && q('#yl-oy').children[p] });
      mesajBirak = o.mesajDinle((uid, i) => { if (i < 21 || i > 24 || !yonetici() || !S) return; const p = o.koltuklar().findIndex(x => x && x.uid === uid); if (p < 0 || p === ben) return; inp[p] = i - 20; });
      let sonV = 0;
      odaBirak = o.dinle(v => {
        if (!v) { S = null; kok.innerHTML = '<div class="yl-menu"><p>Masa kapandı.</p><button class="yl-b ana" data-a="menu">Menü</button></div>'; return; }
        if (yonetici() && S && S.d !== 'bitti' && sonV) return;
        const sv = o.surum(); if (sv === sonV) return; sonV = sv; const d = o.durum(); if (!d) return;
        const eski = S; S = d; if (eski && eski.mac !== d.mac) { const x = q('.yl-son'); if (x) x.remove(); }
        if (!yonetici() && eski) { d.Y.forEach((y, p) => { if (eski.Y[p] && eski.Y[p].can && !y.can) { ses(p === ben && !izle ? 'lose' : 'bad'); } else if (eski.Y[p] && y.yedi > eski.Y[p].yedi && p === ben) ses('tap'); }); if (d.d === 'bitti' && eski.d !== 'bitti') bitti(); }
        else if (d.d === 'bitti' && !q('.yl-son')) bitti();
      });
      son = 0; raf = requestAnimationFrame(dongu);
    }
    function yine() {
      const x = q('.yl-son'); if (x) x.remove(); if (mod !== 'ag') return basla(mod);
      if (!oda || !yonetici() || !S) return; const K = oda.koltuklar(); S = YL.yeni({ n: S.n, mod: 'ag', duvar: S.duvar, bot: K.map(k => !k), sev: 1, mac: (S.mac || 1) + 1, seed: (Math.random() * 2 ** 31) | 0 }); inp = []; bekleyen = []; yay();
    }
    kok.addEventListener('click', e => {
      const sb = e.target.closest('[data-s]'); if (sb) { D[sb.dataset.s] = +sb.dataset.v; kaydet(); ses('click'); return menu(); }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'tek' || a === 'yz') basla(a); else if (a === 'ag') agLobi(); else if (a === 'menu') menu(); else if (a === 'yine') yine(); else if (a === 'dur') durdu = !durdu;
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    const gizlen = () => { if (document.hidden && mod !== 'ag' && S && S.d === 'oyna') durdu = true; }; document.addEventListener('visibilitychange', gizlen);
    addEventListener('resize', boyut);
    api.onCleanup(() => { temizle(); removeEventListener('keydown', tus); removeEventListener('resize', boyut); document.removeEventListener('visibilitychange', gizlen); root.classList.remove('yl-mount'); });
    menu();
    if (/[?&]yltest/.test(location.search)) window.__yl = { S: () => S, yonVer };
  }
});
})();
