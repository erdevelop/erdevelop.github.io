/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Retro — eski arcade oyunları için ortak kabuk: tuval boyutlama, sabit adımlı döngü, başlangıç/duraklat/bitiş ekranları,
   puan/can/rekor şeridi, dokunmatik denetimler (kaydırma, sürükleme, ekran düğmeleri) ve klavye.
   o = { id, baslik, emoji, W, H, arka, giris (html), denetim: 'kaydir' | 'surukle' | 'dugme', dugmeler: [{ k, e, sag }],
         yeni(g), adim(S, dt, G), ciz(c, S, t), hud(S) -> { puan, can, ek }, bitti(S), paylas(S), ekMenu (html), tikla(a) }
   G (girdi) = { tus: {sol,sag,yuk,asa,ates,itki}, yon: son kaydırma 1..4 (okununca sıfırlanmaz; oyun kendisi siler), x/y: sürükleme konumu (oyun birimi), bas: dokunuluyor mu, ates1: tek seferlik ateş } */
(function () {
'use strict';
const CSS = `
.rt2-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.rt2{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:6px;-webkit-user-select:none;user-select:none;position:relative}
.rt2-ust{display:flex;gap:5px;align-items:stretch}.rt2-k{flex:1;padding:4px 8px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:10.5px;color:var(--ink-soft);text-align:center;line-height:1.2}.rt2-k b{display:block;font-size:16px;color:var(--ink)}
.rt2-ust button{flex:none;width:44px;border-radius:11px;background:var(--bg2);font-weight:900;font-size:15px;color:var(--ink)}
.rt2-sahne{position:relative;margin:0 auto}.rt2 canvas{display:block;border-radius:14px;touch-action:none}
.rt2-ekran{position:absolute;inset:0;display:grid;place-items:center;background:rgba(22,22,40,.72);border-radius:14px;z-index:5}
.rt2-ekran>div{width:min(320px,88%);display:flex;flex-direction:column;gap:9px;text-align:center;color:#fff;max-height:96%;overflow:auto}
.rt2-ekran h2{margin:0;font-size:25px;font-weight:900}.rt2-ekran p{margin:0;font-weight:700;font-size:13.5px;line-height:1.45;color:#e7e5f7}
.rt2-ekran button{padding:12px;border-radius:13px;font-weight:900;font-size:15px;background:rgba(255,255,255,.15);color:#fff}.rt2-ekran button.ana{background:linear-gradient(90deg,#a5b4fc,#99f6e4);color:#1e1b4b}
.rt2-dg{display:flex;gap:8px;justify-content:space-between}.rt2-dg>div{display:flex;gap:8px}
.rt2-dg button{width:68px;height:62px;border-radius:16px;background:var(--bg2);font-size:24px;font-weight:900;color:var(--ink);touch-action:none;box-shadow:0 3px 0 rgba(0,0,0,.08)}.rt2-dg button.ak{background:var(--accent-soft);transform:translateY(2px);box-shadow:none}
.rt2-not{text-align:center;font-size:12px;font-weight:700;color:var(--ink-soft)}
@media (hover:hover) and (pointer:fine){.rt2-dg{display:none}}
`;
function kur(root, api, o) {
  if (!document.getElementById('rt2-css')) { const s = document.createElement('style'); s.id = 'rt2-css'; s.textContent = CSS; document.head.appendChild(s); }
  root.innerHTML = ''; root.classList.add('rt2-mount');
  const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
  let D = Object.assign({ v: 1, en: 0, oyn: 0 }, (api.loadState && api.loadState()) || {});
  const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
  const kok = E('div', { class: 'rt2' }); root.append(kok);
  const dokunmatik = !matchMedia('(hover:hover) and (pointer:fine)').matches;
  kok.innerHTML = `<div class="rt2-ust"><div class="rt2-k">PUAN<b id="rt2-p">0</b></div><div class="rt2-k" id="rt2-ck">CAN<b id="rt2-c">–</b></div><div class="rt2-k" id="rt2-ek" hidden></div><div class="rt2-k">REKOR<b id="rt2-r">${D.en}</b></div><button data-a="dur" aria-label="Duraklat">❚❚</button></div>
    <div class="rt2-sahne"><canvas id="rt2-c2"></canvas><div class="rt2-ekran" id="rt2-e"></div></div>
    ${o.denetim === 'dugme' ? `<div class="rt2-dg">${['sol', 'sag'].map(y => `<div>${(o.dugmeler || []).filter(d => !!d.sag === (y === 'sag')).map(d => `<button data-k="${d.k}">${d.e}</button>`).join('')}</div>`).join('')}</div>` : ''}
    <div class="rt2-not">${dokunmatik ? (o.notDokun || '') : (o.notKlavye || '')}</div>`;
  const q = s => kok.querySelector(s), cv = q('#rt2-c2'), c = cv.getContext('2d');
  let S = null, durum = 'menu', raf = 0, son = 0, birikim = 0, olcek = 1, dpr = 1;
  const G = { tus: {}, yon: 0, x: o.W / 2, y: o.H / 2, bas: false, ates1: false };
  function boyut() {
    dpr = Math.min(2, devicePixelRatio || 1); const ust = cv.getBoundingClientRect().top + scrollY, alt = o.denetim === 'dugme' && dokunmatik ? 100 : 30;
    olcek = Math.min((kok.clientWidth) / o.W, Math.max(200, innerHeight - (ust - scrollY) - alt) / o.H);
    cv.style.width = o.W * olcek + 'px'; cv.style.height = o.H * olcek + 'px'; cv.width = Math.round(o.W * olcek * dpr); cv.height = Math.round(o.H * olcek * dpr); ciz(performance.now());
  }
  function ciz(t) { c.setTransform(olcek * dpr, 0, 0, olcek * dpr, 0, 0); c.fillStyle = o.arka || '#1b1b33'; c.fillRect(0, 0, o.W, o.H); if (S) o.ciz(c, S, t); }
  function hud() { if (!S) return; const h = o.hud(S); q('#rt2-p').textContent = h.puan; q('#rt2-ck').hidden = h.can == null; if (h.can != null) q('#rt2-c').textContent = h.can > 5 ? '♥×' + h.can : '♥'.repeat(Math.max(0, h.can)) || '–'; const e = q('#rt2-ek'); e.hidden = !h.ek; if (h.ek) e.innerHTML = h.ek; }
  function ekran(h) { const e = q('#rt2-e'); if (!h) { e.style.display = 'none'; e.innerHTML = ''; return; } e.style.display = ''; e.innerHTML = `<div>${h}</div>`; }
  function menu() { durum = 'menu'; S = o.yeni(G, { onizleme: true }); ciz(0); hud(); ekran(`<h2>${o.emoji} ${o.baslik}</h2>${o.giris}<button class="ana" data-a="basla">▶ Başla</button>${o.ekMenu ? o.ekMenu(D) : ''}${D.en ? `<p>Rekorun: ${D.en}</p>` : ''}`); }
  function basla(sec) { S = o.yeni(G, sec || {}); G.yon = 0; G.ates1 = false; durum = 'oyna'; ekran(''); hud(); son = 0; ses('click'); }
  function duraklat() { if (durum !== 'oyna') return; durum = 'durdu'; ekran('<h2>Durdu</h2><button class="ana" data-a="surdur">▶ Devam</button><button data-a="menu">Menü</button>'); }
  function bitir() {
    durum = 'bitti'; const h = o.hud(S), p = h.puan, yeni = p > D.en; if (yeni) D.en = p; D.oyn++; kaydet(); q('#rt2-r').textContent = D.en; if (p) api.submitScore(p);
    ses(yeni ? 'win' : 'lose'); try { window.Progress && Progress.olay(o.id + '_bitti'); } catch (e) { }
    paylasMetin = o.paylas ? o.paylas(S) : `${o.baslik}: ${p} puan\nerdevelop.com/oyunlar/#o/${o.id}`;
    ekran(`<h2>${yeni && p ? '🏆 Yeni rekor!' : (o.bitisBaslik ? o.bitisBaslik(S) : 'Oyun bitti')}</h2><p>${o.bitisMetin ? o.bitisMetin(S) : p + ' puan'}</p><button class="ana" data-a="basla">↻ Yeniden oyna</button><button data-a="paylas">Paylaş</button><button data-a="menu">Menü</button>`);
  }
  let paylasMetin = '';
  function dongu(t) {
    raf = requestAnimationFrame(dongu); const dt = Math.min(100, t - (son || t)); son = t;
    if (durum === 'oyna') { birikim += dt; let n = 0; while (birikim >= 1000 / 60 && n < 6) { o.adim(S, 1000 / 60, G); birikim -= 1000 / 60; n++; G.ates1 = false; if (o.bitti(S)) break; } if (S.ses) { S.ses.forEach(ses); S.ses = []; } if (S.titre) { try { navigator.vibrate && navigator.vibrate(S.titre); } catch (e) { } S.titre = 0; } hud(); if (o.bitti(S)) bitir(); }
    ciz(t);
  }
  /* dokunma */
  let d0 = null;
  const oyunXY = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / olcek, (e.clientY - r.top) / olcek]; };
  cv.addEventListener('pointerdown', e => { if (durum !== 'oyna') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } const [x, y] = oyunXY(e); d0 = { x: e.clientX, y: e.clientY, t: Date.now(), yon: false }; G.bas = true; G.x = x; G.y = y; if (o.denetim === 'surukle') G.ates1 = true; });
  cv.addEventListener('pointermove', e => { if (!d0 || durum !== 'oyna') return; const [x, y] = oyunXY(e); G.x = x; G.y = y;
    if (o.denetim === 'kaydir') { const dx = e.clientX - d0.x, dy = e.clientY - d0.y; if (Math.hypot(dx, dy) > 22) { G.yon = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 4) : (dy > 0 ? 3 : 1); d0.x = e.clientX; d0.y = e.clientY; d0.yon = true; } } });
  const birak = e => { if (d0 && o.denetim === 'kaydir' && !d0.yon && Date.now() - d0.t < 300 && o.dokun) o.dokun(S, G); d0 = null; G.bas = false; };
  cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
  /* ekran düğmeleri */
  kok.querySelectorAll('.rt2-dg button').forEach(b => {
    const k = b.dataset.k, ac = e => { e.preventDefault(); G.tus[k] = true; b.classList.add('ak'); if (k === 'ates') G.ates1 = true; }, kapa = () => { G.tus[k] = false; b.classList.remove('ak'); };
    b.addEventListener('pointerdown', ac); b.addEventListener('pointerup', kapa); b.addEventListener('pointercancel', kapa); b.addEventListener('pointerleave', kapa);
  });
  const TUS = { ArrowLeft: 'sol', a: 'sol', A: 'sol', ArrowRight: 'sag', d: 'sag', D: 'sag', ArrowUp: 'yuk', w: 'yuk', W: 'yuk', ArrowDown: 'asa', s: 'asa', S: 'asa', ' ': 'ates', x: 'ates', X: 'ates' };
  const YON = { yuk: 1, sag: 2, asa: 3, sol: 4 };
  const tusA = e => { if (durum === 'menu' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return basla(); } if (durum !== 'oyna') { if (e.key === 'p' && durum === 'durdu') { durum = 'oyna'; ekran(''); } return; } const k = TUS[e.key]; if (k) { e.preventDefault(); if (!e.repeat && k === 'ates') G.ates1 = true; G.tus[k] = true; if (YON[k]) G.yon = YON[k]; if (k === 'yuk') G.tus.itki = true; } else if (e.key === 'p' || e.key === 'Escape') duraklat(); };
  const tusB = e => { const k = TUS[e.key]; if (k) { G.tus[k] = false; if (k === 'yuk') G.tus.itki = false; } };
  addEventListener('keydown', tusA); addEventListener('keyup', tusB);
  const gizlen = () => { if (document.hidden) duraklat(); }; document.addEventListener('visibilitychange', gizlen); addEventListener('resize', boyut);
  kok.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'basla') basla(b.dataset.v ? JSON.parse(b.dataset.v) : null); else if (a === 'menu') menu(); else if (a === 'surdur') { durum = 'oyna'; ekran(''); son = 0; } else if (a === 'dur') { if (durum === 'oyna') duraklat(); else if (durum === 'durdu') { durum = 'oyna'; ekran(''); son = 0; } }
    else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    else if (o.tikla) o.tikla(a, b, { basla, D, kaydet }); });
  boyut(); menu(); raf = requestAnimationFrame(dongu);
  api.onCleanup(() => { cancelAnimationFrame(raf); removeEventListener('keydown', tusA); removeEventListener('keyup', tusB); removeEventListener('resize', boyut); document.removeEventListener('visibilitychange', gizlen); root.classList.remove('rt2-mount'); });
  return { S: () => S, G, durum: () => durum, basla, paylas: () => paylasMetin, D: () => D };
}
window.Retro = { kur };
})();
