/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Tek Taş — peg solitaire. Bir taş, yanındaki taşın üstünden boş deliğe atlar; atlanan taş kalkar. Tek taş kalana kadar devam.
   Tahtalar: Üçgen (15), Küçük artı (20), İngiliz (33 delik, klasik artı); üçü de tek taşla çözülebilir. Ortada tek taş: "Deha". İpucu: süreli derin arama
   (çözülebilir bir hamle bulursa onu gösterir), sınırsız geri alma. */
(function () {
'use strict';
/* tahta: delik listesi [x,y], başlangıçta boş delik; komşuluk yönleri */
function artı(n) { const L = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const kol = x >= 2 && x <= 4, sat = y >= 2 && y <= 4; if (kol || sat || (n === 37 && ((x === 1 || x === 5) && (y === 1 || y === 5)))) L.push([x, y]); } return L; }
function ucgen() { const L = []; for (let y = 0; y < 5; y++) for (let x = 0; x <= y; x++) L.push([x, y]); return L; }
const TAHTA = {
  ucgen: { ad: 'Üçgen', alt: '15 delik', L: ucgen(), bos: [0, 0], yon: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]] },
  kucuk: { ad: 'Küçük artı', alt: '20 delik · kolay', L: (() => { const L = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if (!((x < 2 || x > 3) && (y < 2 || y > 3))) L.push([x, y]); return L; })(), bos: [2, 1], yon: [[1, 0], [-1, 0], [0, 1], [0, -1]] },
  ingiliz: { ad: 'İngiliz', alt: '33 delik', L: artı(33), bos: [3, 3], yon: [[1, 0], [-1, 0], [0, 1], [0, -1]] }
};
for (const k in TAHTA) { const T = TAHTA[k]; T.idx = new Map(T.L.map((p, i) => [p[0] + ',' + p[1], i])); T.ati = []; /* [kaynak, atlanan, hedef] */
  T.L.forEach(([x, y], i) => T.yon.forEach(([dx, dy]) => { const a = T.idx.get((x + dx) + ',' + (y + dy)), b = T.idx.get((x + 2 * dx) + ',' + (y + 2 * dy)); if (a != null && b != null) T.ati.push([i, a, b]); })); }
const baslangic = k => { const T = TAHTA[k]; return T.L.map(p => p[0] === T.bos[0] && p[1] === T.bos[1] ? 0 : 1); };
const hamleler = (k, S) => TAHTA[k].ati.filter(([a, b, c]) => S[a] && S[b] && !S[c]);
/* çözücü: tek taşa giden hamle (süre sınırlı, başarısız durumlar hatırlanır) */
function coz(k, S, ms) {
  const T = TAHTA[k], kotu = new Set(), bitis = Date.now() + (ms || 600); let zaman = false;
  const anahtar = S => S.join('');
  function ara(S, n) { if (n === 1) return []; if (Date.now() > bitis) { zaman = true; return null; } const a = anahtar(S); if (kotu.has(a)) return null;
    for (const h of T.ati) { const [x, y, z] = h; if (!S[x] || !S[y] || S[z]) continue; S[x] = 0; S[y] = 0; S[z] = 1; const r = ara(S, n - 1); S[x] = 1; S[y] = 1; S[z] = 0; if (r) return [h].concat(r); if (zaman) return null; }
    kotu.add(a); return null; }
  const r = ara(S.slice(), S.reduce((s, v) => s + v, 0)); return { yol: r, zaman };
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { TAHTA, baslangic, hamleler, coz }; return; }
if (!window.registerGame) return;
const CSS = `
.tt-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.tt{width:min(460px,100%);margin:0 auto;display:flex;flex-direction:column;gap:9px;-webkit-user-select:none;user-select:none}
.tt-ust{display:flex;gap:5px;align-items:center}.tt-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.tt-ust .say{flex:1;text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft)}
.tt-tahta{position:relative;width:100%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 35%,#c98a4b,#8a5426 75%,#6b3f1a);box-shadow:inset 0 0 0 6px rgba(0,0,0,.12),inset 0 -10px 24px rgba(0,0,0,.25),0 8px 22px rgba(0,0,0,.25);touch-action:manipulation}
.tt-tahta.ucg{border-radius:24px;clip-path:polygon(50% 2%,98% 96%,2% 96%);aspect-ratio:1.08}
.tt-d{position:absolute;width:11%;aspect-ratio:1;margin:-5.5% 0 0 -5.5%;border-radius:50%;background:radial-gradient(circle at 50% 60%,#4a2810,#2e1806);box-shadow:inset 0 3px 5px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.18);cursor:pointer}
.tt-d b{position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7e0,#f2b84b 45%,#b0651b 100%);box-shadow:0 3px 4px rgba(0,0,0,.45);transition:transform .15s}
.tt-d.sec b{transform:translateY(-12%) scale(1.08);box-shadow:0 0 0 3px #fff,0 7px 10px rgba(0,0,0,.45)}
.tt-d.hedef::after{content:'';position:absolute;inset:28%;border-radius:50%;background:#4ade80;box-shadow:0 0 10px #4ade80;animation:ttH 1s ease-in-out infinite alternate}@keyframes ttH{from{opacity:.4}}
.tt-d.ip b{animation:ttI .5s ease-in-out 4 alternate}@keyframes ttI{to{box-shadow:0 0 0 4px #60a5fa,0 0 18px #60a5fa}}
.tt-d.kalk b{transform:scale(0);opacity:0;transition:transform .25s,opacity .25s}
.tt-not{text-align:center;font-size:13px;font-weight:700;color:var(--ink-soft);min-height:18px}
.tt-menu{display:flex;flex-direction:column;gap:9px;width:min(420px,100%);margin:0 auto}.tt-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.tt-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.tt-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);text-align:left;display:flex;justify-content:space-between;align-items:center}.tt-menu button small{font-weight:700;color:var(--ink-soft);font-size:12.5px}
.tt-son{display:flex;flex-direction:column;gap:8px;text-align:center}.tt-son b{font-size:20px}.tt-son .s{display:flex;gap:6px}.tt-son .s button{flex:1;padding:11px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.tt-son .s button.ana{background:var(--accent);color:#fff}
`;
const UNVAN = (n, orta) => n === 1 ? (orta ? '🏆 Deha! Ortada tek taş' : '🌟 Usta: tek taş kaldı') : n === 2 ? '👏 Çok iyi: 2 taş' : n === 3 ? '👍 İyi: 3 taş' : n <= 5 ? 'Fena değil' : 'Bir daha dene';
registerGame({
  id: 'tektas', title: 'Tek Taş', category: 'Bulmaca', noRestart: true,
  tags: 'tek taş peg solitaire bilye atlama zeka oyunu ahşap tahta bulmaca',
  aciklama: 'Ahşap tahtadaki klasik zekâ oyunu: taşlar birbirinin üstünden atlar, atlanan taş kalkar. Tek taş bırakabilir misin? İngiliz, Fransız ve üçgen tahta.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><circle cx="45" cy="45" r="42" fill="#a86a33"/>' + (() => { let s = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if ((x >= 2 && x <= 4) || (y >= 2 && y <= 4)) { const cx = 15 + x * 10, cy = 15 + y * 10, dolu = !(x === 3 && y === 3) && (x + y) % 3; s += `<circle cx="${cx}" cy="${cy}" r="3.800" fill="#3b2008"/>` + (dolu ? `<circle cx="${cx}" cy="${cy - .6}" r="3.400" fill="#f2b84b"/>` : ''); } return s; })() + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="8" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="16" cy="12" r="1.300"/><circle cx="12" cy="8" r="1.300" fill="currentColor"/><circle cx="12" cy="16" r="1.300" fill="currentColor"/></svg>',
  shareText() { return (this._p && this._p()) || 'Tek Taş'; },
  render(root, api) {
    if (!document.getElementById('tt-css')) { const s = document.createElement('style'); s.id = 'tt-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('tt-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, en: {}, deha: {}, oyn: 0, kayit: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'tt'; root.append(kok); const q = s => kok.querySelector(s);
    let k = 'ucgen', S = null, G = [], sec = -1, bitti = false, paylasMetin = '', ipSay = 0;
    this._p = () => paylasMetin;
    function menu() {
      S = null;
      kok.innerHTML = `<div class="tt-menu"><h2>🪵 Tek Taş</h2><p>Bir taşı, yanındaki taşın üstünden boş deliğe atlat; atlanan taş tahtadan kalkar. Hamle kalmayana dek sürer: tek taş bırakmaya çalış, ortada kalırsa “Deha”sın!</p>
        ${D.kayit ? `<button data-a="devam" style="background:var(--accent);color:#fff">▶ Kaldığın yerden devam <small style="color:#fff">${TAHTA[D.kayit.k].ad}</small></button>` : ''}
        ${Object.entries(TAHTA).map(([id, T]) => `<button data-a="tahta" data-v="${id}">${T.ad} <small>${T.alt}${D.en[id] ? ` · en iyi ${D.en[id]} taş${D.deha[id] ? ' 🏆' : ''}` : ''}</small></button>`).join('')}</div>`;
    }
    function basla(kk, eski) { k = kk; S = eski ? eski.S.slice() : baslangic(k); G = eski ? (eski.G || []) : []; sec = -1; bitti = false; ipSay = eski ? eski.ip || 0 : 0;
      kok.innerHTML = `<div class="tt-ust"><button data-a="menu">☰</button><div class="say"><b>${TAHTA[k].ad}</b> · <span id="tt-k"></span></div><button data-a="bas">⟲</button><button data-a="geri">↶ Geri</button></div>
        <div class="tt-tahta ${k === 'ucgen' ? 'ucg' : ''}" id="tt-t"></div><div class="tt-not" id="tt-n">Bir taşa dokun, sonra yeşil deliğe dokun.</div>
        <div class="tt-ust"><button data-a="ipucu" style="flex:1">💡 İpucu</button></div><div id="tt-alt"></div>`;
      ciz(true); ses('click'); }
    function konum(i) { const T = TAHTA[k], [x, y] = T.L[i]; if (k === 'ucgen') { const cx = 50 + (x - y / 2) * 17, cy = 18 + y * 17; return [cx, cy]; } const n = Math.max(...T.L.map(p => p[0])) + 1, a = 72 / (n - 1); return [14 + x * a, 14 + y * a]; }
    function ciz(yeni) {
      const t = q('#tt-t'); if (!t) return;
      const H = sec >= 0 ? hamleler(k, S).filter(h => h[0] === sec).map(h => h[2]) : [];
      t.innerHTML = S.map((v, i) => { const [x, y] = konum(i); return `<div class="tt-d ${i === sec ? 'sec' : ''} ${H.includes(i) ? 'hedef' : ''}" data-i="${i}" style="left:${x}%;top:${y}%">${v ? '<b></b>' : ''}</div>`; }).join('');
      const n = S.reduce((s, v) => s + v, 0), M = hamleler(k, S); q('#tt-k').textContent = `${n} taş · ${M.length} hamle açık`;
      if (!M.length && !bitti) son(n);
    }
    function sakla() { if (!S || bitti) return; D.kayit = { k, S, G: G.slice(-60), ip: ipSay }; kaydet(); }
    function son(n) {
      bitti = true; D.kayit = null; D.oyn++; const T = TAHTA[k], orta = n === 1 && S[T.idx.get(T.bos[0] + ',' + T.bos[1])] === 1;
      if (!D.en[k] || n < D.en[k]) D.en[k] = n; if (orta) D.deha[k] = 1; kaydet();
      const puan = Math.max(10, (T.L.length - n) * 20 + (n === 1 ? 300 : 0) + (orta ? 400 : 0) - ipSay * 30); api.submitScore(puan);
      ses(n === 1 ? 'win' : 'lose'); if (n === 1) { try { window.FX && FX.confetti(); } catch (e) { } } try { window.Progress && Progress.olay('tektas_bitti'); } catch (e) { }
      paylasMetin = `🪵 Tek Taş · ${T.ad}: ${n === 1 ? (orta ? 'ortada tek taş! 🏆' : 'tek taş bıraktım 🌟') : n + ' taş kaldı'}${ipSay ? ` (${ipSay} ipucu)` : ''}\nerdevelop.com/oyunlar/#o/tektas`;
      q('#tt-n').textContent = 'Hamle kalmadı.'; q('#tt-alt').innerHTML = `<div class="tt-son"><b>${UNVAN(n, orta)}</b><div>${n} taş kaldı${ipSay ? ` · ${ipSay} ipucu` : ''}</div><div class="s"><button class="ana" data-a="bas">↻ Yeniden</button><button data-a="paylas">Paylaş</button><button data-a="menu">Tahtalar</button></div></div>`;
    }
    function oyna(h) { G.push(S.slice()); const [a, b, c] = h; S[a] = 0; S[c] = 1; const el = q(`.tt-d[data-i="${b}"]`); if (el) el.classList.add('kalk'); S[b] = 0; sec = -1; ses('tap'); setTimeout(() => { ciz(); sakla(); }, 160); }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]');
      if (b) { const a = b.dataset.a;
        if (a === 'tahta') basla(b.dataset.v); else if (a === 'devam') basla(D.kayit.k, D.kayit); else if (a === 'menu') { sakla(); menu(); } else if (a === 'bas') { D.kayit = null; basla(k); }
        else if (a === 'geri') { if (G.length) { S = G.pop(); sec = -1; bitti = false; q('#tt-alt').innerHTML = ''; q('#tt-n').textContent = ''; ciz(); ses('click'); sakla(); } }
        else if (a === 'ipucu') { if (bitti) return; q('#tt-n').textContent = 'Düşünüyorum…'; setTimeout(() => { const r = coz(k, S, 900);
          if (r.yol && r.yol.length) { ipSay++; const [x, , z] = r.yol[0]; sec = x; ciz(); const el = q(`.tt-d[data-i="${x}"]`); if (el) el.classList.add('ip'); q('#tt-n').textContent = `💡 Bu taşı yeşil deliğe atlat (${r.yol.length} hamlede tek taş).`; }
          else q('#tt-n').textContent = r.zaman ? 'Çözümü bulamadım, biraz daha ilerle ya da geri al.' : 'Buradan tek taşa inilemiyor. Geri almayı dene.'; }, 30); }
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
        return; }
      const d = e.target.closest('.tt-d'); if (!d || !S || bitti) return; const i = +d.dataset.i;
      if (S[i]) { const var_ = hamleler(k, S).some(h => h[0] === i); sec = sec === i ? -1 : var_ ? i : -1; if (!var_) { q('#tt-n').textContent = 'Bu taşın atlayabileceği yer yok.'; ses('bad'); } else { q('#tt-n').textContent = ''; ses('tap'); } ciz(); return; }
      if (sec >= 0) { const h = hamleler(k, S).find(h => h[0] === sec && h[2] === i); if (h) oyna(h); else { ses('bad'); } }
    });
    api.onCleanup(() => { sakla(); root.classList.remove('tt-mount'); });
    menu();
    if (/[?&]tttest/.test(location.search)) window.__tt = { S: () => S, coz: () => coz(k, S, 3000) };
  }
});
})();
