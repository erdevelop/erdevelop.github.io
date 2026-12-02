/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Beşte Bir — 15×15 tahtada sırayla taş koyulur; yatay, dikey ya da çapraz beş (ya da daha fazla) taşını yan yana getiren kazanır (gomoku).
   Bilgisayar: 5'lik pencere değerlendirmesi (saldırı + savunma), zor seviyede rakibin en iyi cevabına bakar.
   Aynı dosyada XOX (3×3, üçlü): mükemmel oynayan minimax; kolayda ara sıra hata yapar. İkisi de bilgisayara karşı ya da çevrimiçi. */
(function () {
'use strict';
const N = 15, YON = [[1, 0], [0, 1], [1, 1], [1, -1]];
function besli(G, i, n, gerek) {
  const p = G[i], x = i % n, y = (i / n) | 0;
  for (const [dx, dy] of YON) { const L = [i]; for (const s of [1, -1]) { let a = x + dx * s, b = y + dy * s; while (a >= 0 && b >= 0 && a < n && b < n && G[b * n + a] === p) { L.push(b * n + a); a += dx * s; b += dy * s; } } if (L.length >= gerek) return L; }
  return null;
}
/* hücre değeri: c'ye p konursa, c'yi içeren her 5'lik pencerede rakip taşı yoksa p taşı sayısına göre puan */
const AG = [0, 2, 24, 420, 9000, 1e7];
function deger(G, c, p) {
  const x0 = c % N, y0 = (c / N) | 0, o = 1 - p; let t = 0;
  for (const [dx, dy] of YON) for (let k = -4; k <= 0; k++) {
    let say = 1, temiz = true; for (let j = 0; j < 5; j++) { const x = x0 + dx * (k + j), y = y0 + dy * (k + j); if (x < 0 || y < 0 || x >= N || y >= N) { temiz = false; break; } if (k + j === 0) continue; const v = G[y * N + x]; if (v === o) { temiz = false; break; } if (v === p) say++; }
    if (temiz) t += AG[say];
  }
  return t;
}
function adaylar(G) {
  const A = []; let bos = true;
  for (let i = 0; i < N * N; i++) { if (G[i] >= 0) { bos = false; continue; } const x = i % N, y = (i / N) | 0; let yakin = false;
    for (let dy = -2; dy <= 2 && !yakin; dy++) for (let dx = -2; dx <= 2; dx++) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < N && b < N && G[b * N + a] >= 0) { yakin = true; break; } }
    if (yakin) A.push(i); }
  return bos ? [(N * N - 1) / 2] : A;
}
function sirala(G, p, sev) { return adaylar(G).map(c => ({ c, v: deger(G, c, p) + deger(G, c, 1 - p) * (sev === 0 ? .6 : .92) })).sort((a, b) => b.v - a.v); }
const BB = {
  yeni({ ilk }) { return { G: Array(N * N).fill(-1), s: ilk || 0, son: -1, k: null, n: 0 }; },
  sira: S => S.s,
  bitti: S => S.k ? { k: S.k.k, neden: S.k.k < 0 ? 'Tahta doldu' : 'Beş taş yan yana' } : null,
  uygula(S, p, h) { if (S.k || p !== S.s) return false; const i = +h; if (!(i >= 0 && i < N * N) || S.G[i] >= 0) return false; S.G[i] = p; S.son = i; S.n++; const L = besli(S.G, i, N, 5); if (L) S.k = { k: p, L }; else if (S.n >= N * N) S.k = { k: -1 }; else S.s = 1 - p; return true; },
  bot(S, p, sev) {
    const G = S.G.slice(), L = sirala(G, p, sev);
    if (!L.length) return null;
    /* hemen kazan, yoksa hemen engelle */
    for (const a of L.slice(0, 30)) { G[a.c] = p; const w = besli(G, a.c, N, 5); G[a.c] = -1; if (w) return a.c; }
    for (const a of L.slice(0, 30)) { G[a.c] = 1 - p; const w = besli(G, a.c, N, 5); G[a.c] = -1; if (w) return a.c; }
    if (sev === 0) { const k = L.slice(0, 5); return (Math.random() < .35 ? k[(Math.random() * k.length) | 0] : k[0]).c; }
    if (sev === 1) { const k = L.slice(0, 2); return (Math.random() < .2 && k[1] && k[1].v > k[0].v * .8 ? k[1] : k[0]).c; }
    /* zor: ilk 8 aday için rakibin en iyi cevabını hesaba kat */
    let en = L[0].c, ev = -Infinity;
    for (const a of L.slice(0, 8)) { G[a.c] = p; const R = sirala(G, 1 - p, 2).slice(0, 6); let kotu = 0;
      for (const r of R) { const sald = deger(G, r.c, 1 - p); if (sald > kotu) kotu = sald; }
      const v = deger(G, a.c, p) * 0 + a.v - kotu * .75; G[a.c] = -1; if (v > ev) { ev = v; en = a.c; } }
    return en;
  }
};
/* XOX */
const XC = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const xKaz = G => { for (const L of XC) if (G[L[0]] >= 0 && G[L[0]] === G[L[1]] && G[L[1]] === G[L[2]]) return L; return null; };
function xMm(G, p, ben) { const w = xKaz(G); if (w) return G[w[0]] === ben ? 10 : -10; if (!G.includes(-1)) return 0; let en = p === ben ? -99 : 99;
  for (let i = 0; i < 9; i++) if (G[i] < 0) { G[i] = p; const v = xMm(G, 1 - p, ben) * .9; G[i] = -1; en = p === ben ? Math.max(en, v) : Math.min(en, v); } return en; }
const XO = {
  yeni({ ilk }) { return { G: Array(9).fill(-1), s: ilk || 0, son: -1, k: null }; },
  sira: S => S.s,
  bitti: S => S.k ? { k: S.k.k, neden: S.k.k < 0 ? 'Berabere' : 'Üçü yan yana' } : null,
  uygula(S, p, h) { if (S.k || p !== S.s) return false; const i = +h; if (!(i >= 0 && i < 9) || S.G[i] >= 0) return false; S.G[i] = p; S.son = i; const L = xKaz(S.G); if (L) S.k = { k: p, L }; else if (!S.G.includes(-1)) S.k = { k: -1 }; else S.s = 1 - p; return true; },
  bot(S, p, sev) { const G = S.G.slice(), B = []; for (let i = 0; i < 9; i++) if (G[i] < 0) B.push(i);
    if (sev === 0 && Math.random() < .45 || sev === 1 && Math.random() < .15) return B[(Math.random() * B.length) | 0];
    let en = [], ev = -Infinity; for (const i of B) { G[i] = p; const v = xMm(G, 1 - p, p); G[i] = -1; if (v > ev + 1e-9) { ev = v; en = [i]; } else if (Math.abs(v - ev) < 1e-9) en.push(i); }
    return en[(Math.random() * en.length) | 0]; }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = { BB, XO, deger, N }; return; }
if (!window.registerGame) return;
const CSS = `
.bb{position:relative;aspect-ratio:1;width:100%;border-radius:14px;background:#e9c48a;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12),0 2px 8px rgba(0,0,0,.12);touch-action:manipulation;display:grid;grid-template-columns:repeat(15,1fr);padding:2.5%;box-sizing:border-box}
.bb i{position:relative;font-style:normal}
.bb i::before,.bb i::after{content:'';position:absolute;background:rgba(92,58,20,.55)}.bb i::before{left:0;right:0;top:50%;height:1px}.bb i::after{top:0;bottom:0;left:50%;width:1px}
.bb i.sx0::before{left:50%}.bb i.sx1::before{right:50%}.bb i.sy0::after{top:50%}.bb i.sy1::after{bottom:50%}
.bb i.yild>u{position:absolute;left:50%;top:50%;width:18%;height:18%;margin:-9% 0 0 -9%;border-radius:50%;background:rgba(92,58,20,.7)}
.bb b{position:absolute;inset:7%;border-radius:50%;z-index:2;box-shadow:inset 0 -2px 3px rgba(0,0,0,.35),0 1px 2px rgba(0,0,0,.35)}
.bb b.t0{background:radial-gradient(circle at 35% 30%,#555,#111 70%)}.bb b.t1{background:radial-gradient(circle at 35% 30%,#fff,#d7d7d7 75%)}
.bb b.son::after{content:'';position:absolute;inset:34%;border-radius:50%;background:#ef4444}
.bb b.kaz{animation:bbK .8s ease-in-out infinite}@keyframes bbK{50%{transform:scale(.8)}}
.bb b.hay{opacity:.45}
.xo{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(330px,88%);margin:6px auto;aspect-ratio:1;touch-action:manipulation}
.xo i{border-radius:18px;background:var(--bg2);display:grid;place-items:center;font-style:normal;font-size:min(16vw,68px);font-weight:900;box-shadow:inset 0 -4px 0 rgba(0,0,0,.06);cursor:pointer}
.xo i.p0{color:#6366f1}.xo i.p1{color:#f43f5e}.xo i.kaz{background:color-mix(in srgb,currentColor 16%,var(--bg2));animation:bbK .8s ease-in-out infinite}
.xo i.yeni{animation:xoY .25s ease-out}@keyframes xoY{from{transform:scale(.4);opacity:0}}
`;
registerGame({
  id: 'bestebir', title: 'Beşte Bir', category: 'Masa', noRestart: true,
  tags: 'beşte bir gomoku beş taş beşli dizme gobang renju iki kişilik çevrimiçi bilgisayara karşı',
  aciklama: '15×15 tahtada sırayla taş koy; beş taşını yatay, dikey ya da çapraz yan yana dizen kazanır. Bilgisayara karşı (3 seviye) ya da çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="82" height="82" rx="10" fill="#e9c48a"/>' + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${12 + i * 11} 12v66M12 ${12 + i * 11}h66" stroke="#8a5a24" stroke-opacity=".55"/>`).join('') + [[1, 1, 0], [2, 2, 0], [3, 3, 0], [4, 4, 0], [5, 5, 0], [2, 1, 1], [3, 2, 1], [4, 2, 1], [1, 4, 1], [5, 3, 1]].map(([x, y, p]) => `<circle cx="${12 + x * 11}" cy="${12 + y * 11}" r="4.700" fill="${p ? '#f3f3f3' : '#1f1f1f'}" stroke="${p ? '#bbb' : '#000'}" stroke-width=".7"/>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4zM4 12h16M12 4v16"/><circle cx="7" cy="7" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="17" cy="17" r="1.600" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Beşte Bir: beşini yan yana diz!'; },
  render(root, api) {
    let hayal = -1;
    function ciz(alan, S, c) {
      const L = S.k && S.k.L || [];
      if (!c.oynayabilir) hayal = -1;
      alan.innerHTML = `<div class="bb">${S.G.map((v, i) => { const x = i % N, y = (i / N) | 0, yild = (x === 3 || x === 7 || x === 11) && (y === 3 || y === 7 || y === 11);
        return `<i data-i="${i}" class="${x === 0 ? 'sx0' : x === N - 1 ? 'sx1' : ''} ${y === 0 ? 'sy0' : y === N - 1 ? 'sy1' : ''} ${yild ? 'yild' : ''}">${yild ? '<u></u>' : ''}${v >= 0 ? `<b class="t${v} ${L.includes(i) ? 'kaz' : ''} ${i === S.son ? 'son' : ''}"></b>` : i === hayal ? `<b class="t${c.ben} hay"></b>` : ''}</i>`; }).join('')}</div>`;
      const tah = alan.querySelector('.bb');
      tah.onclick = e => { const k = e.target.closest('i'); if (!k || !c.oynayabilir) return; const i = +k.dataset.i; if (S.G[i] >= 0) return;
        /* telefonda yanlış dokunmayı önlemek için iki dokunuş: önce gölge, aynı yere ikinci dokunuşta taş */
        const ince = matchMedia('(pointer:coarse)').matches;
        if (ince && hayal !== i) { hayal = i; ciz(alan, S, c); c.mesaj('Onaylamak için aynı yere tekrar dokun', 1600); return; }
        hayal = -1; if (c.hamle(i)) { try { api.sound && api.sound('tap'); } catch (x) { } } };
    }
    const k = Ikili.kur(root, api, { id: 'bestebir', baslik: 'Beşte Bir', emoji: '⚫', renk: '#1f2937', motor: BB, css: CSS, zor: true, botBekle: 500,
      giris: 'Sırayla taş koy. Beş taşını yan yana, üst üste ya da çapraz dizen kazanır.',
      tasRenk: x => x ? '#f3f3f3' : '#1f1f1f',
      nasil: `<p>• Siyah başlar; oyuncular sırayla boş bir kesişime taş koyar. Taşlar yerinden oynamaz.</p>
        <p>• Kendi renginden <b>beş taşı</b> yatay, dikey ya da çapraz bir çizgide yan yana getiren kazanır.</p>
        <p>• Telefonda yanlış dokunmayı önlemek için önce gölge taş çıkar; aynı yere tekrar dokununca taş konur. Son konan taşta kırmızı nokta vardır.</p>
        <p>• İpucu: iki ucu açık bir üçlü (_XXX_) rakibi engellemeye zorlar; aynı anda iki tehdit kurarsan kazanırsın.</p>`,
      ciz });
    this._k = k; if (/[?&]iktest/.test(location.search)) window.__ik = k;
  }
});
registerGame({
  id: 'xox', title: 'XOX', category: 'Masa', noRestart: true,
  tags: 'xox tic tac toe üçlü kare kare üç taş iki kişilik çocuk çevrimiçi bilgisayara karşı',
  aciklama: 'Klasik 3×3 XOX: üç işaretini yan yana dizen kazanır. Zor bilgisayar hiç kaybetmez; bakalım berabere kalabilecek misin?',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#eef2ff"/><path d="M34 14v62M56 14v62M14 34h62M14 56h62" stroke="#a5b4fc" stroke-width="4" stroke-linecap="round"/><path d="M18 18l11 11M29 18 18 29M40 40l10 10M50 40 40 50M62 62l10 10M72 62 62 72" stroke="#6366f1" stroke-width="4.500" stroke-linecap="round"/><circle cx="67" cy="23" r="6.500" fill="none" stroke="#f43f5e" stroke-width="4"/><circle cx="23" cy="67" r="6.500" fill="none" stroke="#f43f5e" stroke-width="4"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'XOX'; },
  render(root, api) {
    let sonI = -2;
    function ciz(alan, S, c) {
      const L = S.k && S.k.L || [];
      alan.innerHTML = `<div class="xo">${S.G.map((v, i) => `<i data-i="${i}" class="${v >= 0 ? 'p' + v : ''} ${L.includes(i) ? 'kaz' : ''} ${i === S.son && S.son !== sonI && c.onceki ? 'yeni' : ''}">${v === 0 ? '✕' : v === 1 ? '◯' : ''}</i>`).join('')}</div>`;
      sonI = S.son;
      alan.querySelector('.xo').onclick = e => { const k = e.target.closest('i'); if (!k || !c.oynayabilir) return; if (c.hamle(+k.dataset.i)) { try { api.sound && api.sound('tap'); } catch (x) { } } };
    }
    const k = Ikili.kur(root, api, { id: 'xox', baslik: 'XOX', emoji: '✕', renk: '#6366f1', motor: XO, css: CSS, zor: true, botBekle: 350,
      giris: 'Sırayla ✕ ve ◯ koy. Üçünü yan yana, üst üste ya da çapraz dizen kazanır.',
      tasRenk: x => x ? '#f43f5e' : '#6366f1',
      nasil: `<p>• Oyuncular sırayla 3×3 tahtada boş bir kareye işaret koyar (✕ başlar).</p>
        <p>• Üç işaretini yatay, dikey ya da çapraz bir çizgide dizen kazanır; tahta dolarsa berabere.</p>
        <p>• Zor bilgisayar kusursuz oynar: onu yenemezsin ama berabere kalabilirsin!</p>`,
      ciz });
    this._k = k; if (/[?&]iktest/.test(location.search)) window.__ik = k;
  }
});
})();
