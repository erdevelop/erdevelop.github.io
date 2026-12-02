/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Hava Hokeyi — dikey masa. Alttaki raket senin; diski rakibin kalesine sok. 7 gole ulaşan kazanır.
   Kipler: bilgisayara karşı (3 seviye) ve aynı telefonda iki kişi (çoklu dokunuş: herkes kendi yarısında). Fizik: sabit adımlı
   simülasyon, raket hızı diske aktarılır, kenarlardan sekme, kale ağzı. Koordinatlar: masa eni 1, boyu 1.6. */
(function () {
'use strict';
const EN = 1, BOY = 1.6, PR = .042, RR = .07, KALE = .34, SUR = .985, MAXV = 3.2, GOL = 7;
function yeni(kip, sev) { return { kip, sev, d: { x: .5, y: BOY / 2 + .18, vx: 0, vy: 0 }, R: [{ x: .5, y: BOY - .18, vx: 0, vy: 0, hx: .5, hy: BOY - .18 }, { x: .5, y: .18, vx: 0, vy: 0, hx: .5, hy: .18 }], skor: [0, 0], bekle: 1.2, son: -1, bitti: -1, ses: [], t: 0, vurus: 0 }; }
function koy(S, kim) { /* gol yiyenin yarısına disk */ S.d = { x: .5, y: kim === 0 ? BOY / 2 + .18 : BOY / 2 - .18, vx: 0, vy: 0 }; S.bekle = 1.1; }
function adim(S, dt) {
  S.t += dt; const d = S.d;
  /* raketler: hedefe doğru hızla git (fare/parmak ya da yapay zekâ) */
  if (S.kip === 'yz') yz(S, dt);
  S.R.forEach((r, i) => { const ymin = i === 0 ? BOY / 2 + RR : RR, ymax = i === 0 ? BOY - RR : BOY / 2 - RR;
    const hx = Math.max(RR, Math.min(EN - RR, r.hx)), hy = Math.max(ymin, Math.min(ymax, r.hy)); const lim = i === 1 && S.kip === 'yz' ? [2.2, 3.4, 4.8][S.sev] : 9;
    let vx = (hx - r.x) / dt, vy = (hy - r.y) / dt; const v = Math.hypot(vx, vy); if (v > lim) { vx *= lim / v; vy *= lim / v; }
    r.vx = vx; r.vy = vy; r.x += vx * dt; r.y += vy * dt; });
  if (S.bekle > 0) { S.bekle -= dt; return; }
  /* disk */
  d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= Math.pow(SUR, dt * 60); d.vy *= Math.pow(SUR, dt * 60);
  if (d.x < PR) { d.x = PR; d.vx = Math.abs(d.vx) * .9; S.ses.push('duvar'); } if (d.x > EN - PR) { d.x = EN - PR; d.vx = -Math.abs(d.vx) * .9; S.ses.push('duvar'); }
  const agiz = Math.abs(d.x - .5) < KALE / 2;
  if (d.y < PR && !agiz) { d.y = PR; d.vy = Math.abs(d.vy) * .9; S.ses.push('duvar'); } if (d.y > BOY - PR && !agiz) { d.y = BOY - PR; d.vy = -Math.abs(d.vy) * .9; S.ses.push('duvar'); }
  /* duvara yapışıp kalan diski ortaya doğru it */
  if (d.x < PR * 1.6 || d.x > EN - PR * 1.6) { S.duvarT = (S.duvarT || 0) + dt; if (S.duvarT > 1.5) { d.vx += (d.x < .5 ? 1 : -1) * 1.2; S.duvarT = 0; } } else S.duvarT = 0;
  if (d.y < -PR) return gol(S, 0); if (d.y > BOY + PR) return gol(S, 1);
  /* kale direkleri: ağız kenarlarında küçük daireler */
  for (const px of [.5 - KALE / 2, .5 + KALE / 2]) for (const py of [0, BOY]) { const dx = d.x - px, dy = d.y - py, m = Math.hypot(dx, dy); if (m < PR && m > 0) { const nx = dx / m, ny = dy / m; d.x = px + nx * PR; d.y = py + ny * PR; const vn = d.vx * nx + d.vy * ny; if (vn < 0) { d.vx -= 1.8 * vn * nx; d.vy -= 1.8 * vn * ny; } } }
  /* raket çarpışması */
  S.R.forEach((r, i) => { const dx = d.x - r.x, dy = d.y - r.y, m = Math.hypot(dx, dy), en = PR + RR; if (m >= en || m === 0) return;
    const nx = dx / m, ny = dy / m; d.x = r.x + nx * en; d.y = r.y + ny * en;
    const gvx = d.vx - r.vx, gvy = d.vy - r.vy, vn = gvx * nx + gvy * ny;
    if (vn < 0) { d.vx -= 1.9 * vn * nx; d.vy -= 1.9 * vn * ny; } d.vx += r.vx * .35; d.vy += r.vy * .35;
    const v = Math.hypot(d.vx, d.vy); if (v > MAXV) { d.vx *= MAXV / v; d.vy *= MAXV / v; } S.son = i; S.vurus++; S.ses.push('vur'); });
}
function gol(S, atan) { S.skor[atan]++; S.ses.push('gol'); S.sonGol = atan; if (S.skor[atan] >= GOL) { S.bitti = atan; S.d.vx = S.d.vy = 0; S.d.y = BOY / 2; return; } koy(S, 1 - atan); }
function yz(S, dt) {
  const r = S.R[1], d = S.d, sev = S.sev, kaleY = .08;
  const benim = d.y < BOY / 2, gelen = d.vy < -.05;
  let tx, ty;
  if (benim && (d.vy > -[.5, .9, 1.3][sev] || d.y < r.y)) { /* diskin arkasına geç, rakip kaleye doğru vur */
    const hx = .5 + (Math.random() - .5) * .1 * (2 - sev), hy = BOY, ax = d.x - hx, ay = d.y - hy, m = Math.hypot(ax, ay) || 1;
    tx = d.x + ax / m * (PR + RR * .6); ty = d.y + ay / m * (PR + RR * .6);
    if (r.y > d.y - .02) { tx = d.x + (d.x < r.x ? RR * 1.4 : -RR * 1.4); ty = d.y - RR * 1.5; } else { tx = d.x - ax / m * .05; ty = d.y - ay / m * .05; } }
  else if (gelen) { /* savun: diskin kale çizgisine varacağı x */ const t = (d.y - (kaleY + RR)) / -d.vy; let px = d.x + d.vx * Math.max(0, t); for (let k = 0; k < 4; k++) { if (px < 0) px = -px; if (px > EN) px = 2 * EN - px; }
    tx = .5 + (px - .5) * [.55, .8, .95][sev]; ty = kaleY + RR + .03; }
  else { tx = .5 + (d.x - .5) * .4; ty = .2; }
  const hata = [.06, .03, .008][sev]; r.hx = tx + Math.sin(S.t * 3.1) * hata; r.hy = ty;
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { yeni, adim, BOY, GOL }; return; }
if (!window.registerGame) return;
const CSS = `
.hk-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.hk{width:100%;max-width:480px;margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.hk-ust{display:flex;gap:6px;align-items:center}.hk-ust button{padding:8px 11px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.hk-ust .say{flex:1;text-align:center;font-weight:800;color:var(--ink-soft);font-size:13px}
.hk-alan{position:relative;display:grid;place-items:center;touch-action:none}
.hk canvas{display:block;border-radius:22px;touch-action:none;box-shadow:0 10px 26px rgba(15,23,42,.25)}
.hk-ust2{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.hk-ust2>div{pointer-events:auto;background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px;text-align:center;width:min(300px,84%);box-shadow:0 10px 30px rgba(0,0,0,.25)}
.hk-ust2 h3{margin:0;font-size:22px}.hk-ust2 p{margin:0;font-weight:700;color:var(--ink-soft)}.hk-ust2 button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.hk-ust2 button.ana{background:var(--accent);color:#fff}
.hk-ust2 .sat{display:flex;gap:6px}.hk-ust2 .sat button{flex:1;font-size:13px;padding:10px 4px}.hk-ust2 .sat button.on{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
`;
registerGame({
  id: 'hokey', title: 'Hava Hokeyi', category: 'Refleks', noRestart: true, odak: true,
  tags: 'hava hokeyi air hockey disk raket iki kişilik aynı telefon bilgisayara karşı refleks',
  aciklama: 'Raketini sürükle, diski rakip kaleye sok! Bilgisayara karşı üç seviye ya da aynı telefonda iki kişi karşılıklı. 7 gole ulaşan kazanır.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="4" width="62" height="82" rx="12" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="3"/><path d="M14 45h62" stroke="#f43f5e" stroke-width="2"/><circle cx="45" cy="45" r="10" fill="none" stroke="#f43f5e" stroke-width="2"/><path d="M33 4h24M33 86h24" stroke="#0f172a" stroke-width="5"/><circle cx="45" cy="22" r="8" fill="#ef4444" stroke="#991b1b" stroke-width="2"/><circle cx="45" cy="22" r="3" fill="#fecaca"/><circle cx="52" cy="60" r="8" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2"/><circle cx="52" cy="60" r="3" fill="#bfdbfe"/><circle cx="38" cy="47" r="4.500" fill="#0f172a"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M5 12h14M9.500 2h5M9.500 22h5"/><circle cx="12" cy="7" r="2"/><circle cx="12" cy="17" r="2"/></svg>',
  shareText() { return (this._p && this._p()) || 'Hava Hokeyi'; },
  render(root, api) {
    if (!document.getElementById('hk-css')) { const s = document.createElement('style'); s.id = 'hk-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('hk-mount');
    const sesCal = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, sev: 1, kaz: [0, 0, 0], oyn: 0 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'hk'; root.append(kok);
    kok.innerHTML = `<div class="hk-ust"><button data-a="menu">☰</button><div class="say" id="hk-s">Hava Hokeyi</div></div><div class="hk-alan"><canvas></canvas><div class="hk-ust2" id="hk-o"></div></div>`;
    const cv = kok.querySelector('canvas'), c = cv.getContext('2d'), ov = kok.querySelector('#hk-o');
    let S = null, olcek = 300, raf = 0, onceki = 0, paylasMetin = '', canli = true, duraklat = false;
    this._p = () => paylasMetin;
    function boyut() { const W = kok.clientWidth, ust = cv.getBoundingClientRect().top, H = Math.max(360, innerHeight - Math.max(60, ust) - 16); olcek = Math.floor(Math.min(W - 4, H / BOY)); const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = olcek * dpr; cv.height = olcek * BOY * dpr; cv.style.width = olcek + 'px'; cv.style.height = olcek * BOY + 'px'; c.setTransform(dpr * olcek, 0, 0, dpr * olcek, 0, 0); }
    function menu() {
      S = null; ov.innerHTML = `<div><h3>🏒 Hava Hokeyi</h3><p>Raketini sürükleyerek diske vur. Diski rakibin kalesine sokan gol atar; ${GOL} gole ulaşan kazanır.</p>
        <div class="sat">${['Kolay', 'Orta', 'Zor'].map((t, i) => `<button data-a="sev" data-v="${i}" class="${D.sev === i ? 'on' : ''}">${t}${D.kaz[i] ? `<br><small>${D.kaz[i]} galibiyet</small>` : ''}</button>`).join('')}</div>
        <button class="ana" data-a="yz">🤖 Bilgisayara karşı</button><button data-a="iki">👥 Aynı telefonda iki kişi</button></div>`; ciz(); }
    function basla(kip) { S = yeni(kip, D.sev); ov.innerHTML = ''; durum(); sesCal('click'); }
    function durum() { const s = kok.querySelector('#hk-s'); if (!S) { s.textContent = 'Hava Hokeyi'; return; } s.innerHTML = S.kip === 'yz' ? `<b style="color:#2563eb">Sen ${S.skor[0]}</b> – <b style="color:#dc2626">${S.skor[1]} Bilgisayar</b>` : `<b style="color:#2563eb">Mavi ${S.skor[0]}</b> – <b style="color:#dc2626">${S.skor[1]} Kırmızı</b>`; }
    function ciz() {
      const W = EN, H = BOY; c.clearRect(0, 0, W, H);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f0f9ff'); g.addColorStop(1, '#e0f2fe'); c.fillStyle = g; rr(0, 0, W, H, .06); c.fill();
      c.strokeStyle = 'rgba(244,63,94,.55)'; c.lineWidth = .008; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.beginPath(); c.arc(.5, H / 2, .13, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(14,165,233,.4)'; [0, H].forEach(y => { c.beginPath(); c.arc(.5, y, .22, y ? Math.PI : 0, y ? 2 * Math.PI : Math.PI); c.stroke(); });
      c.fillStyle = 'rgba(14,165,233,.12)'; for (let x = .06; x < W; x += .08) for (let y = .06; y < H; y += .08) { c.beginPath(); c.arc(x, y, .004, 0, 7); c.fill(); }
      c.fillStyle = '#0f172a'; c.fillRect(.5 - KALE / 2, -.01, KALE, .025); c.fillRect(.5 - KALE / 2, H - .015, KALE, .025);
      c.strokeStyle = '#0ea5e9'; c.lineWidth = .012; rr(.006, .006, W - .012, H - .012, .055); c.stroke();
      if (!S) return;
      const d = S.d; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(d.x + .006, d.y + .01, PR, 0, 7); c.fill();
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(d.x, d.y, PR, 0, 7); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = .006; c.beginPath(); c.arc(d.x, d.y, PR * .65, 0, 7); c.stroke();
      S.R.forEach((r, i) => { const [a, b] = i === 0 ? ['#3b82f6', '#1e3a8a'] : ['#ef4444', '#991b1b'];
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(r.x + .008, r.y + .012, RR, 0, 7); c.fill();
        const gr = c.createRadialGradient(r.x - RR * .3, r.y - RR * .3, RR * .1, r.x, r.y, RR); gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.beginPath(); c.arc(r.x, r.y, RR, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(r.x, r.y, RR * .38, 0, 7); c.fill(); });
      if (S.bekle > 0 && S.bitti < 0) { c.fillStyle = 'rgba(15,23,42,.65)'; c.font = '900 .1px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const yazi = S.skor[0] + S.skor[1] === 0 ? 'Hazır!' : S.sonGol === 0 ? (S.kip === 'yz' ? 'GOL! 🎉' : 'Mavi gol!') : (S.kip === 'yz' ? 'Gol yedin' : 'Kırmızı gol!'); c.fillText(yazi, .5, H / 2 - .2); }
      function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    }
    function dongu(t) {
      if (!canli) return; raf = requestAnimationFrame(dongu); const dt = Math.min(.05, (t - (onceki || t)) / 1000); onceki = t;
      if (S && S.bitti < 0 && !duraklat) { const n = 4; for (let k = 0; k < n; k++) adim(S, dt / n || .004);
        if (S.ses.length) { const sv = new Set(S.ses); S.ses = []; if (sv.has('gol')) { sesCal(S.sonGol === 0 || S.kip === 'iki' ? 'score' : 'bad'); durum(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { } } else if (sv.has('vur')) sesCal('tap'); }
        if (S.bitti >= 0) bitir(); }
      ciz();
    }
    function bitir() {
      const k = S.bitti, ben = k === 0; D.oyn++;
      if (S.kip === 'yz') { if (ben) D.kaz[S.sev]++; kaydet(); api.submitScore(ben ? (S.sev + 1) * 500 + (GOL - S.skor[1]) * 60 : S.skor[0] * 40); sesCal(ben ? 'win' : 'lose'); if (ben) { try { window.FX && FX.confetti(); } catch (e) { } } }
      else { kaydet(); sesCal('win'); }
      try { window.Progress && Progress.olay('hokey_bitti'); } catch (e) { }
      const sev = ['kolay', 'orta', 'zor'][S.sev];
      paylasMetin = S.kip === 'yz' ? `🏒 Hava Hokeyi: ${ben ? 'kazandım' : 'kaybettim'} ${S.skor[0]}–${S.skor[1]} (${sev} bilgisayar)\nerdevelop.com/oyunlar/#o/hokey` : `🏒 Hava Hokeyi: ${k === 0 ? 'Mavi' : 'Kırmızı'} kazandı, ${S.skor[0]}–${S.skor[1]}\nerdevelop.com/oyunlar/#o/hokey`;
      ov.innerHTML = `<div><h3>${S.kip === 'yz' ? (ben ? '🏆 Kazandın!' : 'Kaybettin') : (k === 0 ? '🔵 Mavi kazandı!' : '🔴 Kırmızı kazandı!')}</h3><p>${S.skor[0]} – ${S.skor[1]}</p><button class="ana" data-a="tekrar">↻ Rövanş</button><button data-a="paylas">Paylaş</button><button data-a="menu">Menü</button></div>`;
    }
    /* dokunma: her parmak kendi yarısındaki rakete */
    const parmak = new Map();
    const nokta = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * EN, (e.clientY - r.top) / r.height * BOY]; };
    cv.addEventListener('pointerdown', e => { if (!S || S.bitti >= 0) return; const [x, y] = nokta(e); const i = y > BOY / 2 ? 0 : 1; if (i === 1 && S.kip === 'yz') return; parmak.set(e.pointerId, i); try { cv.setPointerCapture(e.pointerId); } catch (x) { } S.R[i].hx = x; S.R[i].hy = y - (e.pointerType === 'touch' ? (i === 0 ? .06 : -.06) : 0); e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (!S) return; let i = parmak.get(e.pointerId); if (i == null) { if (e.pointerType !== 'mouse' || S.kip !== 'yz') return; i = 0; } const [x, y] = nokta(e); S.R[i].hx = x; S.R[i].hy = y - (e.pointerType === 'touch' ? (i === 0 ? .06 : -.06) : 0); e.preventDefault(); });
    const birak = e => parmak.delete(e.pointerId); cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
    kok.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'sev') { D.sev = +b.dataset.v; kaydet(); menu(); } else if (a === 'yz') basla('yz'); else if (a === 'iki') basla('iki'); else if (a === 'menu') { menu(); durum(); } else if (a === 'tekrar') basla(S.kip);
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } } });
    const gizle = () => { duraklat = document.hidden; onceki = 0; }; document.addEventListener('visibilitychange', gizle);
    const yb = () => { boyut(); ciz(); }; addEventListener('resize', yb);
    api.onCleanup(() => { canli = false; cancelAnimationFrame(raf); removeEventListener('resize', yb); document.removeEventListener('visibilitychange', gizle); root.classList.remove('hk-mount'); });
    requestAnimationFrame(() => { boyut(); menu(); raf = requestAnimationFrame(dongu); });
    if (/[?&]hktest/.test(location.search)) window.__hk = { S: () => S };
  }
});
})();
