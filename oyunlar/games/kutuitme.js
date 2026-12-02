/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kutu İtme — Sokoban. Bütün kutuları hedeflere it. Kutular yalnız itilir, çekilemez; aynı anda tek kutu.
   70 bölüm (Kolay/Orta/Zor), bilgisayarla üretildi: her biri çözülebilir ve en az itme sayısı bilinir (yıldız buna göre).
   Denetim: kaydır, ok tuşları, ekran okları ya da boş bir kareye dokun (oraya yürür); yanındaki kutuya dokununca iter. Geri al sınırsız. */
(function () {
'use strict';
let BOL = null;
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function coz(m) { /* xsb → durum */ const S = { W: 0, H: m.length, duv: [], hed: [], kut: [], p: 0 }; S.W = Math.max(...m.map(r => r.length));
  m.forEach((r, y) => { for (let x = 0; x < S.W; x++) { const c = r[x] || ' ', i = y * S.W + x; S.duv[i] = c === '#'; S.hed[i] = '.*+'.includes(c); if ('$*'.includes(c)) S.kut.push(i); if ('@+'.includes(c)) S.p = i; } });
  /* dışarıdaki boşlukları duvar say (görünmesin) */
  const ic = new Set([S.p]), q = [S.p]; while (q.length) { const i = q.pop(), x = i % S.W, y = (i / S.W) | 0; D4.forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, n = ny * S.W + nx; if (nx >= 0 && ny >= 0 && nx < S.W && ny < S.H && !S.duv[n] && !ic.has(n)) { ic.add(n); q.push(n); } }); }
  S.ic = ic; return S; }
function adim(S, y) { const [dx, dy] = D4[y], x = S.p % S.W, yy = (S.p / S.W) | 0, n = (yy + dy) * S.W + x + dx; if (S.duv[n]) return 0;
  const k = S.kut.indexOf(n); if (k >= 0) { const n2 = (yy + 2 * dy) * S.W + x + 2 * dx; if (S.duv[n2] || S.kut.includes(n2)) return 0; S.kut[k] = n2; S.p = n; return 2; } S.p = n; return 1; }
const bitti = S => S.kut.every(k => S.hed[k]);
function yol(S, hedef) { /* oyuncu → hedef BFS, yön listesi */ const onceki = new Map([[S.p, -1]]), q = [S.p]; while (q.length) { const i = q.shift(); if (i === hedef) break; const x = i % S.W, y = (i / S.W) | 0; D4.forEach(([dx, dy], d) => { const n = (y + dy) * S.W + x + dx; if (!S.duv[n] && !S.kut.includes(n) && !onceki.has(n)) { onceki.set(n, [i, d]); q.push(n); } }); }
  if (!onceki.has(hedef)) return null; const Y = []; let i = hedef; while (i !== S.p) { const [o, d] = onceki.get(i); Y.unshift(d); i = o; } return Y; }
if (typeof module !== 'undefined' && module.exports) { module.exports = { coz, adim, bitti, yol }; return; }
if (!window.registerGame) return;
const CSS = `
.ki-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.ki{width:min(560px,100%);margin:0 auto;display:flex;flex-direction:column;gap:7px;-webkit-user-select:none;user-select:none}
.ki-ust{display:flex;gap:5px;align-items:center}.ki-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.ki-ust .say{flex:1;text-align:center;font-weight:800;font-size:12.5px;color:var(--ink-soft);line-height:1.25}.ki-ust .say b{color:var(--ink);font-size:14px}
.ki-sahne{display:grid;place-items:center;touch-action:none;padding:4px 0}
.ki canvas{display:block;border-radius:14px}
.ki-dg{display:grid;grid-template-columns:repeat(3,62px);grid-template-rows:repeat(2,52px);gap:6px;justify-content:center}.ki-dg button{border-radius:14px;background:var(--bg2);font-size:21px;font-weight:900;color:var(--ink);touch-action:manipulation}
.ki-dg .y0{grid-column:2}.ki-dg .y3{grid-column:1;grid-row:2}.ki-dg .y2{grid-column:2;grid-row:2}.ki-dg .y1{grid-column:3;grid-row:2}
.ki-not{text-align:center;font-size:12px;font-weight:700;color:var(--ink-soft)}
.ki-menu{display:flex;flex-direction:column;gap:9px;width:min(460px,100%);margin:0 auto}.ki-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.ki-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.ki-menu h4{margin:6px 0 0;font-size:14px}.ki-izg{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}
.ki-izg button{aspect-ratio:1;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}.ki-izg button small{font-size:9.5px;letter-spacing:-1px;color:#f5a524}
.ki-izg button.kilit{opacity:.4}.ki-izg button.cozuldu{background:var(--accent-soft)}
.ki-son{position:fixed;inset:0;display:grid;place-items:center;background:rgba(20,20,40,.5);z-index:900}.ki-son>div{background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px;text-align:center;width:min(300px,86%)}.ki-son h3{margin:0;font-size:22px}.ki-son .yz{font-size:30px;letter-spacing:4px}.ki-son p{margin:0;font-weight:700;color:var(--ink-soft)}.ki-son button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.ki-son button.ana{background:var(--accent);color:#fff}
`;
const SEV = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };
registerGame({
  id: 'kutuitme', title: 'Kutu İtme', category: 'Bulmaca', noRestart: true,
  tags: 'kutu itme sokoban depo bulmaca mantık bölüm',
  aciklama: 'Bütün kutuları hedeflere it! Kutular yalnız itilir, çekilemez. 70 çözülebilir bölüm, en az itme sayısına göre yıldız, sınırsız geri alma.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#3a3550"/>' + [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1], [0, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]].map(([x, y]) => `<rect x="${5 + x * 20}" y="${5 + y * 20}" width="20" height="20" fill="#6b5f8a" stroke="#4a4166"/>`).join('') + '<rect x="27" y="27" width="16" height="16" rx="3" fill="#e0a95a" stroke="#9c6a2a" stroke-width="2"/><path d="M27 27l16 16M43 27 27 43" stroke="#9c6a2a" stroke-width="1.500"/><circle cx="55" cy="55" r="6" fill="none" stroke="#4ade80" stroke-width="2.500"/><circle cx="55" cy="35" r="7" fill="#60a5fa"/><circle cx="35" cy="55" r="6" fill="none" stroke="#4ade80" stroke-width="2.500"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="9" width="11" height="11" rx="1.500"/><path d="M4 9l11 11M15 9 4 20"/><path d="M19 4v6M16 7h6"/></svg>',
  shareText() { return (this._p && this._p()) || 'Kutu İtme'; },
  render(root, api) {
    if (!document.getElementById('ki-css')) { const s = document.createElement('style'); s.id = 'ki-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ki-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, y: {}, son: 0 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'ki' }); root.append(kok); const q = s => kok.querySelector(s);
    const dokunmatik = !matchMedia('(hover:hover) and (pointer:fine)').matches;
    let no = -1, S = null, G = [], hamle = 0, itme = 0, paylasMetin = '', cv = null, c = null, hc = 0, oyuncuYon = 2, anim = null, kuyruk = [], yuruT = 0;
    this._p = () => paylasMetin;
    async function yukle() { if (BOL) return BOL; const t = await (await fetch('veri/kutuitme.txt')).text(); BOL = t.trim().split('\n').map(l => { const [s, en, m] = l.split('|'); return { s, en: +en, m: m.split('/') }; }); return BOL; }
    const acik = i => i === 0 || !!D.y[i - 1] || !!D.y[i] || (BOL[i].s !== BOL[i - 1].s && Object.keys(D.y).filter(k => BOL[k] && BOL[k].s === BOL[i - 1].s).length >= 5);
    const yildiz = (it, en) => it <= en ? 3 : it <= Math.ceil(en * 1.35) ? 2 : 1;
    function menu() {
      clearInterval(yuruT); S = null; no = -1; const top = Object.values(D.y).reduce((a, b) => a + b, 0);
      kok.innerHTML = `<div class="ki-menu"><h2>📦 Kutu İtme</h2><p>Bütün kutuları yeşil hedeflere it. Kutuları yalnız itebilirsin, çekemezsin; bir kutuyu duvar köşesine sıkıştırma!</p><p><b>${Object.keys(D.y).length}/${BOL.length}</b> bölüm · ⭐ ${top}</p>
        ${['kolay', 'orta', 'zor'].map(sv => `<h4>${SEV[sv]}</h4><div class="ki-izg">${BOL.map((b, i) => b.s !== sv ? '' : `<button data-a="b" data-v="${i}" class="${D.y[i] ? 'cozuldu' : ''} ${acik(i) ? '' : 'kilit'}">${i + 1}<small>${D.y[i] ? '★'.repeat(D.y[i]) : acik(i) ? '' : '🔒'}</small></button>`).join('')}</div>`).join('')}
        <p style="font-size:12px">Sonraki bölümler, öncekini çözünce açılır. Orta ve Zor, bir önceki seviyeden 5 bölüm çözünce açılır.</p></div>`;
    }
    function basla(i) {
      no = i; S = coz(BOL[i].m); G = []; hamle = 0; itme = 0; oyuncuYon = 2; kuyruk = []; clearInterval(yuruT); D.son = i; kaydet();
      kok.innerHTML = `<div class="ki-ust"><button data-a="menu">☰</button><div class="say"><b>Bölüm ${i + 1}</b> · ${SEV[BOL[i].s]}<br><span id="ki-s"></span></div><button data-a="bas">⟲</button><button data-a="geri">↶ Geri</button></div>
        <div class="ki-sahne"><canvas></canvas></div>${dokunmatik ? `<div class="ki-dg">${['▲', '▶', '▼', '◀'].map((e, y) => `<button class="y${y}" data-y="${y}">${e}</button>`).join('')}</div>` : ''}
        <div class="ki-not">${dokunmatik ? 'Kaydır, okları kullan ya da bir kareye dokun.' : 'Ok tuşları / WASD · Z ya da Backspace: geri al · R: baştan'}</div>`;
      cv = q('canvas'); c = cv.getContext('2d'); boyut(); ciz(); ses('click');
    }
    function boyut() { if (!cv) return; const dpr = Math.min(2, devicePixelRatio || 1), W = kok.clientWidth - 4, ust = cv.getBoundingClientRect().top, alt = dokunmatik ? 150 : 50; hc = Math.floor(Math.min(W / S.W, Math.max(200, innerHeight - ust - alt) / S.H, 64)); cv.width = S.W * hc * dpr; cv.height = S.H * hc * dpr; cv.style.width = S.W * hc + 'px'; cv.style.height = S.H * hc + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function ciz() {
      if (!S || !c) return; const W = S.W, h = hc; c.clearRect(0, 0, W * h, S.H * h);
      for (let i = 0; i < W * S.H; i++) { const x = (i % W) * h, y = ((i / W) | 0) * h;
        if (S.duv[i]) { let kom = false; D4.forEach(([dx, dy]) => { const n = i + dy * W + dx; if (S.ic.has(n)) kom = true; }); if (!kom) { const kx = i % W, ky = (i / W) | 0; for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (S.ic.has((ky + dy) * W + kx + dx)) kom = true; } if (!kom) continue;
          c.fillStyle = '#6b5f8a'; c.fillRect(x, y, h, h); c.fillStyle = '#7d71a0'; c.fillRect(x + 2, y + 2, h - 4, h * .45 - 2); c.fillStyle = '#5a4f78'; c.fillRect(x + 2, y + h * .55, h - 4, h * .45 - 2); continue; }
        if (!S.ic.has(i)) continue;
        c.fillStyle = ((i % W) + ((i / W) | 0)) % 2 ? '#ede6d6' : '#e6dec9'; c.fillRect(x, y, h, h);
        if (S.hed[i]) { c.strokeStyle = '#22c55e'; c.lineWidth = h * .09; c.beginPath(); c.arc(x + h / 2, y + h / 2, h * .26, 0, 7); c.stroke(); c.fillStyle = 'rgba(34,197,94,.18)'; c.fill(); } }
      S.kut.forEach(k => { const x = (k % W) * h, y = ((k / W) | 0) * h, ok = S.hed[k], p = h * .08;
        c.fillStyle = ok ? '#4ade80' : '#e0a95a'; c.strokeStyle = ok ? '#15803d' : '#9c6a2a'; c.lineWidth = h * .07; yuvarlak(x + p, y + p, h - 2 * p, h * .12); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(x + p * 2.2, y + p * 2.2); c.lineTo(x + h - p * 2.2, y + h - p * 2.2); c.moveTo(x + h - p * 2.2, y + p * 2.2); c.lineTo(x + p * 2.2, y + h - p * 2.2); c.lineWidth = h * .05; c.stroke(); });
      const px = (S.p % W) * h + h / 2, py = ((S.p / W) | 0) * h + h / 2;
      c.fillStyle = '#3b82f6'; c.beginPath(); c.arc(px, py, h * .33, 0, 7); c.fill(); c.fillStyle = '#fff'; const [ex, ey] = D4[oyuncuYon];
      [-1, 1].forEach(s => { const ox = ey !== 0 ? s * h * .12 : ex * h * .12, oy = ex !== 0 ? s * h * .12 : ey * h * .12; c.beginPath(); c.arc(px + ox + ex * h * .08, py + oy + ey * h * .08, h * .07, 0, 7); c.fill(); });
      const hedefte = S.kut.filter(k => S.hed[k]).length; q('#ki-s').textContent = `${hamle} adım · ${itme} itme · ${hedefte}/${S.kut.length} kutu · en az ${BOL[no].en} itme`;
    }
    function yuvarlak(x, y, s, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r); c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r); c.closePath(); }
    function git(y) { if (!S || bitti(S)) return false; oyuncuYon = y; const eskiP = S.p, once = JSON.stringify([S.p, S.kut, hamle, itme]), r = adim(S, y); if (!r) { ciz(); return false; } G.push(once); hamle++; if (r === 2) { itme++; ses(S.hed[S.p + (S.p - eskiP)] ? 'score' : 'tap'); } ciz(); if (bitti(S)) kazan(); return true; }
    function kazan() {
      clearInterval(yuruT); kuyruk = []; const en = BOL[no].en, y = yildiz(itme, en), once = D.y[no] || 0; D.y[no] = Math.max(once, y); kaydet(); ses('win'); try { window.FX && FX.confetti(); } catch (e) { }
      if (!once) { api.submitScore(Object.values(D.y).reduce((a, b) => a + b, 0) * 100 + Object.keys(D.y).length * 50); try { window.Progress && Progress.olay('kutuitme_bitti'); } catch (e) { } }
      paylasMetin = `📦 Kutu İtme · Bölüm ${no + 1}: ${'⭐'.repeat(y)} ${itme} itme (en az ${en})\nerdevelop.com/oyunlar/#o/kutuitme`;
      const p = document.createElement('div'); p.className = 'ki-son'; p.innerHTML = `<div><h3>Bölüm ${no + 1} tamam!</h3><div class="yz">${'⭐'.repeat(y)}${'☆'.repeat(3 - y)}</div><p>${hamle} adım · ${itme} itme<br>${y < 3 ? `3 yıldız için en çok ${en} itme` : 'En kısa çözüm! 🏆'}</p>${no + 1 < BOL.length ? '<button class="ana" data-a="sonraki">Sonraki bölüm ▶</button>' : ''}<button data-a="bas">Yeniden dene</button><button data-a="paylas">Paylaş</button><button data-a="menu">Bölümler</button></div>`; kok.appendChild(p);
    }
    function yuru(Y) { clearInterval(yuruT); kuyruk = Y.slice(); yuruT = setInterval(() => { if (!kuyruk.length) { clearInterval(yuruT); return; } git(kuyruk.shift()); }, 70); }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a],button[data-y]');
      if (b) { const a = b.dataset.a; if (b.dataset.y != null) { clearInterval(yuruT); git(+b.dataset.y); return; } const son = kok.querySelector('.ki-son'); if (son) son.remove();
        if (a === 'b') { const i = +b.dataset.v; if (!acik(i)) { api.toast && api.toast('Önce önceki bölümü çöz'); return; } basla(i); }
        else if (a === 'menu') menu(); else if (a === 'bas') { if (no >= 0) basla(no); } else if (a === 'sonraki') basla(no + 1);
        else if (a === 'geri') { clearInterval(yuruT); if (G.length) { const [p, k, h, it] = JSON.parse(G.pop()); S.p = p; S.kut = k; hamle = h; itme = it; ciz(); ses('click'); } }
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
        return; }
    });
    /* tuval: dokun / kaydır */
    let bas = null;
    kok.addEventListener('pointerdown', e => { if (e.target.tagName !== 'CANVAS') return; bas = { x: e.clientX, y: e.clientY }; });
    kok.addEventListener('pointerup', e => {
      if (!bas || e.target.tagName !== 'CANVAS' || !S) { bas = null; return; } const dx = e.clientX - bas.x, dy = e.clientY - bas.y; bas = null;
      if (Math.hypot(dx, dy) > 24) { clearInterval(yuruT); git(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); return; }
      const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / hc), y = Math.floor((e.clientY - r.top) / hc), i = y * S.W + x; if (x < 0 || y < 0 || x >= S.W || y >= S.H) return;
      const ki = S.kut.indexOf(i); if (ki >= 0) { const px = S.p % S.W, py = (S.p / S.W) | 0; const d = D4.findIndex(([ax, ay]) => px + ax === x && py + ay === y); if (d >= 0) { clearInterval(yuruT); git(d); } return; }
      if (S.duv[i]) return; const Y = yol(S, i); if (Y && Y.length) yuru(Y);
    });
    const tus = e => { if (!S || e.target.closest('input,textarea')) return; const k = e.key.toLowerCase(), m = { arrowup: 0, w: 0, arrowright: 1, d: 1, arrowdown: 2, s: 2, arrowleft: 3, a: 3 };
      if (k in m) { e.preventDefault(); clearInterval(yuruT); git(m[k]); } else if (k === 'z' || k === 'backspace') { e.preventDefault(); q('[data-a=geri]') && q('[data-a=geri]').click(); } else if (k === 'r') basla(no); };
    addEventListener('keydown', tus);
    const yb = () => { if (S) { boyut(); ciz(); } }; addEventListener('resize', yb);
    api.onCleanup(() => { clearInterval(yuruT); removeEventListener('keydown', tus); removeEventListener('resize', yb); root.classList.remove('ki-mount'); });
    kok.innerHTML = '<p style="text-align:center;font-weight:700">Yükleniyor…</p>';
    yukle().then(menu).catch(() => { kok.innerHTML = '<p style="text-align:center">Bölümler yüklenemedi.</p>'; });
    if (/[?&]kitest/.test(location.search)) window.__ki = { S: () => S, git, basla, coz };
  }
});
})();
