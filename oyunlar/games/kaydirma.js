/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kaydırmalı Bulmaca — 3×3, 4×4, 5×5 parçalı klasik kaydırma bulmacası. Sayılarla, hazır resimlerle ya da kendi fotoğrafınla.
   Karıştırma, çözülmüş durumdan rastgele geçerli kaydırmalarla yapılır: her zaman çözülebilir. Bir parçaya dokununca (aynı satır/sütundaysa)
   boşluğa doğru kayar; birden çok parça birlikte kayabilir. Fotoğraf yalnız cihazda kalır (localStorage), sunucuya gitmez. */
(function () {
'use strict';
function karistir(n, r) { const T = [...Array(n * n).keys()].map(i => (i + 1) % (n * n)); let b = n * n - 1, onceki = -1;
  for (let k = 0; k < n * n * 40; k++) { const bx = b % n, by = (b / n) | 0, A = []; if (bx > 0) A.push(b - 1); if (bx < n - 1) A.push(b + 1); if (by > 0) A.push(b - n); if (by < n - 1) A.push(b + n);
    const C = A.filter(a => a !== onceki), s = C[(r() * C.length) | 0]; T[b] = T[s]; T[s] = 0; onceki = b; b = s; }
  if (T.every((v, i) => v === (i + 1) % (n * n))) return karistir(n, r); return T; }
const cozuldu = T => T.every((v, i) => v === (i + 1) % T.length);
/* dokunulan parça boşlukla aynı satır/sütundaysa aradakileri kaydır; kayan parça sayısını döndür */
function kaydir(T, n, i) { const b = T.indexOf(0), bx = b % n, by = (b / n) | 0, x = i % n, y = (i / n) | 0; if (i === b || (x !== bx && y !== by)) return 0;
  const ad = x === bx ? (y > by ? n : -n) : (x > bx ? 1 : -1); let k = b, say = 0; while (k !== i) { T[k] = T[k + ad]; k += ad; say++; } T[i] = 0; return say; }
if (typeof module !== 'undefined' && module.exports) { module.exports = { karistir, kaydir, cozuldu }; return; }
if (!window.registerGame) return;
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
/* hazır resimler: tuvalde çizilen sahneler */
const RESIM = {
  sayi: { ad: '🔢 Sayılar' },
  gunbatimi: { ad: '🌅 Gün batımı', ciz(c, s) { const g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#312e81'); g.addColorStop(.45, '#db2777'); g.addColorStop(.7, '#f59e0b'); g.addColorStop(1, '#fde68a'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.fillStyle = '#fff7d6'; c.beginPath(); c.arc(s * .5, s * .62, s * .17, 0, 7); c.fill(); c.fillStyle = '#1e1b4b'; c.beginPath(); c.moveTo(0, s); [[0, .72], [.18, .55], [.32, .68], [.5, .5], [.7, .66], [.85, .52], [1, .64], [1, 1]].forEach(([x, y]) => c.lineTo(x * s, y * s)); c.fill();
    c.fillStyle = '#3730a3'; c.fillRect(0, s * .84, s, s * .16); c.fillStyle = 'rgba(255,247,214,.7)'; for (let i = 0; i < 6; i++) c.fillRect(s * (.4 + Math.sin(i) * .03), s * (.86 + i * .022), s * (.2 - i * .025), s * .008);
    c.fillStyle = '#fff'; [[.12, .1], [.3, .18], [.8, .08], [.9, .22], [.6, .12]].forEach(([x, y]) => { c.beginPath(); c.arc(x * s, y * s, s * .006, 0, 7); c.fill(); }); } },
  bahce: { ad: '🌷 Bahçe', ciz(c, s) { c.fillStyle = '#bae6fd'; c.fillRect(0, 0, s, s * .55); c.fillStyle = '#86efac'; c.fillRect(0, s * .55, s, s * .45); c.fillStyle = '#fde047'; c.beginPath(); c.arc(s * .82, s * .16, s * .09, 0, 7); c.fill();
    c.fillStyle = '#fff'; [[.2, .14], [.45, .22]].forEach(([x, y]) => { [0, .06, .12].forEach(d => { c.beginPath(); c.arc((x + d) * s, y * s, s * .05, 0, 7); c.fill(); }); });
    c.fillStyle = '#7c2d12'; c.fillRect(s * .1, s * .3, s * .08, s * .3); c.fillStyle = '#16a34a'; c.beginPath(); c.arc(s * .14, s * .28, s * .14, 0, 7); c.fill();
    const R = ['#ef4444', '#f97316', '#a855f7', '#ec4899', '#facc15', '#3b82f6']; for (let i = 0; i < 9; i++) { const x = s * (.3 + i * .075), y = s * (.68 + (i % 3) * .08); c.strokeStyle = '#15803d'; c.lineWidth = s * .012; c.beginPath(); c.moveTo(x, y); c.lineTo(x, s); c.stroke(); c.fillStyle = R[i % 6]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * s * .025, y + Math.sin(k * 1.26) * s * .025, s * .022, 0, 7); c.fill(); } c.fillStyle = '#fde047'; c.beginPath(); c.arc(x, y, s * .015, 0, 7); c.fill(); } } },
  deniz: { ad: '🐠 Deniz', ciz(c, s) { const g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#67e8f9'); g.addColorStop(1, '#1e3a8a'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.fillStyle = '#fde68a'; c.beginPath(); c.moveTo(0, s); c.quadraticCurveTo(s * .5, s * .8, s, s * .9); c.lineTo(s, s); c.fill();
    [[.2, .3, '#f97316', 1], [.65, .45, '#facc15', -1], [.4, .62, '#ec4899', 1], [.78, .2, '#a3e635', -1]].forEach(([x, y, f, d]) => { c.fillStyle = f; c.beginPath(); c.ellipse(x * s, y * s, s * .08, s * .045, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo((x - d * .07) * s, y * s); c.lineTo((x - d * .13) * s, (y - .04) * s); c.lineTo((x - d * .13) * s, (y + .04) * s); c.fill(); c.fillStyle = '#0f172a'; c.beginPath(); c.arc((x + d * .045) * s, (y - .01) * s, s * .01, 0, 7); c.fill(); });
    c.strokeStyle = '#16a34a'; c.lineWidth = s * .02; [.1, .15, .85, .9].forEach((x, i) => { c.beginPath(); c.moveTo(x * s, s); c.bezierCurveTo((x + .05) * s, s * .85, (x - .05) * s, s * .8, x * s, s * (.66 + i % 2 * .06)); c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.6)'; [[.3, .1], [.33, .16], [.55, .08]].forEach(([x, y]) => { c.beginPath(); c.arc(x * s, y * s, s * .015, 0, 7); c.fill(); }); } }
};
const CSS = `
.kb-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.kb{width:min(480px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.kb-ust{display:flex;gap:5px;align-items:center}.kb-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.kb-ust .say{flex:1;text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft)}
.kb-tahta{position:relative;width:100%;aspect-ratio:1;border-radius:16px;background:var(--bg2);overflow:hidden;touch-action:manipulation;box-shadow:inset 0 0 0 3px var(--bg2)}
.kb-p{position:absolute;left:0;top:0;border-radius:9px;display:grid;place-items:center;font-weight:900;color:#fff;background-color:#6366f1;background-repeat:no-repeat;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 1px 2px rgba(0,0,0,.2);transition:transform .12s ease-out;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.kb-p.yerinde{background-color:#10b981}.kb-p .no{position:absolute;left:5px;top:3px;font-size:11px;opacity:.9}
.kb-tahta.bitti .kb-p{border-radius:0;box-shadow:none}.kb-tahta.bitti .kb-p .no{display:none}
.kb-menu{display:flex;flex-direction:column;gap:9px;width:min(440px,100%);margin:0 auto}.kb-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.kb-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.kb-menu button{padding:12px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:14.5px;color:var(--ink)}.kb-menu button.ana{background:var(--accent);color:#fff}.kb-menu .sat{display:flex;gap:6px;flex-wrap:wrap}.kb-menu .sat button{flex:1 1 30%;padding:10px 4px;font-size:13px}.kb-menu .sat button.on{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
.kb-menu h4{margin:4px 0 0;font-size:13.5px;color:var(--ink-soft)}
.kb-on{width:84px;height:84px;border-radius:12px;margin:0 auto;background-size:cover;background-position:center;box-shadow:0 0 0 2px var(--bg2)}
.kb-son{text-align:center;display:flex;flex-direction:column;gap:7px}.kb-son b{font-size:20px}.kb-son .s{display:flex;gap:6px}.kb-son .s button{flex:1;padding:11px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.kb-son .s button.ana{background:var(--accent);color:#fff}
`;
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
registerGame({
  id: 'kaydirma', title: 'Kaydırmalı Bulmaca', category: 'Bulmaca', noRestart: true,
  tags: 'kaydırmalı bulmaca 15 bulmacası sliding puzzle 8 puzzle resim fotoğraf parça',
  aciklama: 'Klasik kaydırmalı bulmaca: 3×3, 4×4, 5×5. Sayılarla, hazır resimlerle ya da kendi fotoğrafınla oyna. Her karıştırma çözülebilir.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef2ff"/>' + [1, 2, 3, 4, 5, 6, 7, 8, 0].map((v, i) => v ? `<rect x="${7 + (i % 3) * 26}" y="${7 + ((i / 3) | 0) * 26}" width="24" height="24" rx="5" fill="${v === 5 || v === 8 ? '#6366f1' : '#10b981'}"/><text x="${19 + (i % 3) * 26}" y="${25 + ((i / 3) | 0) * 26}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="system-ui">${[1, 2, 3, 4, 8, 6, 7, 5][v - 1]}</text>` : '').join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="1.500"/><rect x="13" y="3" width="8" height="8" rx="1.500"/><rect x="3" y="13" width="8" height="8" rx="1.500"/><path d="M15 17h5M18 15l2 2-2 2"/></svg>',
  shareText() { return (this._p && this._p()) || 'Kaydırmalı Bulmaca'; },
  render(root, api) {
    if (!document.getElementById('kb-css')) { const s = document.createElement('style'); s.id = 'kb-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('kb-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, n: 4, r: 'sayi', no: true, en: {}, oyn: 0 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const FOTO = 'ob-kaydirma-foto', fotoAl = () => { try { return localStorage.getItem(FOTO); } catch (e) { return null; } };
    const kok = E('div', { class: 'kb' }); root.append(kok); const q = s => kok.querySelector(s);
    let T = null, n = 4, hamle = 0, t0 = 0, saatT = 0, resim = null, el = [], paylasMetin = '', bitti = false;
    this._p = () => paylasMetin;
    function resimUrl(k) { if (k === 'sayi') return null; if (k === 'foto') return fotoAl(); const cv = document.createElement('canvas'); cv.width = cv.height = 600; RESIM[k].ciz(cv.getContext('2d'), 600); return cv.toDataURL('image/jpeg', .85); }
    function menu() {
      clearInterval(saatT); T = null; const foto = fotoAl(); if (D.r === 'foto' && !foto) D.r = 'sayi';
      const onUrl = resimUrl(D.r);
      kok.innerHTML = `<div class="kb-menu"><h2>🧩 Kaydırmalı Bulmaca</h2><p>Parçaları boşluğa kaydırarak sıraya diz. Aynı satır ya da sütundaki bir parçaya dokununca aradakiler birlikte kayar.</p>
        <h4>Boyut</h4><div class="sat">${[3, 4, 5].map(k => `<button data-a="n" data-v="${k}" class="${D.n === k ? 'on' : ''}">${k}×${k}${D.en[k] ? `<br><small>en iyi ${D.en[k].h} hamle</small>` : ''}</button>`).join('')}</div>
        <h4>Görsel</h4><div class="sat">${Object.entries(RESIM).map(([k, v]) => `<button data-a="r" data-v="${k}" class="${D.r === k ? 'on' : ''}">${v.ad}</button>`).join('')}<button data-a="r" data-v="foto" class="${D.r === 'foto' ? 'on' : ''}">📷 ${foto ? 'Fotoğrafım' : 'Fotoğraf seç'}</button></div>
        ${onUrl ? `<div class="kb-on" style="background-image:url(${onUrl})"></div>` : ''}
        ${D.r !== 'sayi' ? `<button data-a="no">${D.no ? '☑' : '☐'} Parçalarda numara göster</button>` : ''}
        ${foto ? '<button data-a="fotoSil" style="font-size:12.5px;padding:9px">🗑 Fotoğrafımı sil</button>' : ''}
        <button class="ana" data-a="basla">▶ Başla</button><input type="file" accept="image/*" hidden id="kb-f"></div>`;
    }
    function fotoSec() { const f = q('#kb-f'); f.onchange = () => { const d = f.files && f.files[0]; if (!d) return; const img = new Image(), u = URL.createObjectURL(d);
      img.onload = () => { const s = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = 600; cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 600, 600); URL.revokeObjectURL(u);
        try { localStorage.setItem(FOTO, cv.toDataURL('image/jpeg', .82)); D.r = 'foto'; kaydet(); } catch (e) { api.toast && api.toast('Fotoğraf kaydedilemedi (yer yok)'); } menu(); };
      img.onerror = () => api.toast && api.toast('Bu dosya açılamadı'); img.src = u; }; f.click(); }
    function basla() {
      n = D.n; T = karistir(n, rng((Math.random() * 2 ** 31) | 0)); hamle = 0; t0 = 0; bitti = false; resim = resimUrl(D.r); clearInterval(saatT);
      kok.innerHTML = `<div class="kb-ust"><button data-a="menu">☰</button><div class="say"><b id="kb-s">0:00</b> · <span id="kb-h">0</span> hamle</div><button data-a="basla">🔀 Yeni</button></div><div class="kb-tahta" id="kb-t"></div><div id="kb-alt"></div>`;
      const t = q('#kb-t'); el = []; for (let v = 1; v < n * n; v++) { const d = document.createElement('div'); d.className = 'kb-p'; d.dataset.v = v; const x = (v - 1) % n, y = ((v - 1) / n) | 0;
        if (resim) { d.style.backgroundImage = `url(${resim})`; d.style.backgroundSize = `${n * 100}% ${n * 100}%`; d.style.backgroundPosition = `${n > 1 ? x / (n - 1) * 100 : 0}% ${n > 1 ? y / (n - 1) * 100 : 0}%`; if (D.no) d.innerHTML = `<span class="no">${v}</span>`; }
        else d.textContent = v; t.appendChild(d); el[v] = d; }
      yerlestir(); ses('click');
    }
    function yerlestir() { const t = q('#kb-t'); if (!t) return; const W = t.clientWidth, g = resim ? 2 : 5, s = (W - g * (n + 1)) / n;
      T.forEach((v, i) => { if (!v) return; const d = el[v]; d.style.width = d.style.height = s + 'px'; if (!resim) d.style.fontSize = s * .4 + 'px'; d.style.transform = `translate(${g + (i % n) * (s + g)}px,${g + ((i / n) | 0) * (s + g)}px)`; d.classList.toggle('yerinde', !resim && v === i + 1); });
      const h = q('#kb-h'); if (h) h.textContent = hamle; }
    function sure() { const e = q('#kb-s'); if (e && t0) e.textContent = mmss(Math.floor((Date.now() - t0) / 1000)); }
    function kazan() {
      bitti = true; clearInterval(saatT); const s = Math.floor((Date.now() - t0) / 1000), e = D.en[n]; D.oyn++; if (!e || hamle < e.h) D.en[n] = { h: hamle, s }; kaydet();
      q('#kb-t').classList.add('bitti'); if (resim) { const son = document.createElement('div'); son.className = 'kb-p'; son.style.cssText = el[1].style.cssText; const W = q('#kb-t').clientWidth, sz = W / n; Object.assign(son.style, { width: sz + 'px', height: sz + 'px', backgroundPosition: '100% 100%', transform: `translate(${(n - 1) * sz}px,${(n - 1) * sz}px)` }); q('#kb-t').appendChild(son); T.forEach((v, i) => { if (v) { el[v].style.width = el[v].style.height = sz + 'px'; el[v].style.transform = `translate(${(i % n) * sz}px,${((i / n) | 0) * sz}px)`; } }); }
      api.submitScore(Math.max(10, ({ 3: 400, 4: 1500, 5: 3500 })[n] - hamle * 2 - s)); ses('win'); try { window.FX && FX.confetti(); } catch (x) { } try { window.Progress && Progress.olay('kaydirma_bitti'); } catch (x) { }
      paylasMetin = `🧩 Kaydırmalı Bulmaca ${n}×${n}: ${hamle} hamle, ${mmss(s)}\nerdevelop.com/oyunlar/#o/kaydirma`;
      q('#kb-alt').innerHTML = `<div class="kb-son"><b>🎉 Tamamlandı!</b><div>${hamle} hamle · ${mmss(s)}${e && hamle < e.h ? ' · yeni rekor!' : ''}</div><div class="s"><button class="ana" data-a="basla">🔀 Yeniden</button><button data-a="paylas">Paylaş</button><button data-a="menu">Menü</button></div></div>`;
    }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]');
      if (b) { const a = b.dataset.a;
        if (a === 'n') { D.n = +b.dataset.v; kaydet(); menu(); } else if (a === 'r') { if (b.dataset.v === 'foto' && !fotoAl()) { fotoSec(); return; } if (b.dataset.v === 'foto' && D.r === 'foto') { fotoSec(); return; } D.r = b.dataset.v; kaydet(); menu(); }
        else if (a === 'no') { D.no = !D.no; kaydet(); menu(); } else if (a === 'fotoSil') { try { localStorage.removeItem(FOTO); } catch (x) { } if (D.r === 'foto') D.r = 'sayi'; kaydet(); menu(); }
        else if (a === 'basla') basla(); else if (a === 'menu') menu();
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
        return; }
      const p = e.target.closest('.kb-p'); if (!p || !T || bitti) return; const i = T.indexOf(+p.dataset.v), k = kaydir(T, n, i);
      if (!k) { ses('bad'); return; } if (!t0) { t0 = Date.now(); saatT = setInterval(sure, 1000); } hamle++; yerlestir(); ses('tap'); if (cozuldu(T)) setTimeout(kazan, 150);
    });
    const yb = () => { if (T) yerlestir(); }; addEventListener('resize', yb);
    api.onCleanup(() => { clearInterval(saatT); removeEventListener('resize', yb); root.classList.remove('kb-mount'); });
    menu();
    if (/[?&]kbtest/.test(location.search)) window.__kb = { T: () => T, n: () => n };
  }
});
})();
