/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Mücevher — üçlü eşleştirme. Yan yana iki taşı yer değiştir; aynı renkten 3 ya da daha fazlası sıralanınca patlar.
   Özel taşlar: 4'lü → çizgili (sırasını/sütununu temizler), L/T → bomba (3×3), 5'li → renk küresi (değiştiği rengin hepsini alır).
   İki özel taş birleşince daha büyük patlama. Kipler: Bölümler (puan ya da renk toplama hedefi, hamle sınırı, yıldız), Zamanlı (90 sn), Günün oyunu. */
(function () {
'use strict';
const N = 8, R = 6;
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
/* S: { G: [ {c, s, id} | null ], r: rng, id } — s: 0 yok, 1 yatay çizgili, 2 dikey çizgili, 3 bomba, 4 renk küresi (c = -1) */
function yeni(tohum) {
  const r = rng(tohum), S = { G: Array(N * N).fill(null), r, id: 1 };
  for (let i = 0; i < N * N; i++) { let c, d = 0; do { c = (r() * R) | 0; d++; } while (d < 20 && ((i % N >= 2 && S.G[i - 1].c === c && S.G[i - 2].c === c) || (i >= 2 * N && S.G[i - N].c === c && S.G[i - 2 * N].c === c))); S.G[i] = { c, s: 0, id: S.id++ }; }
  if (!hamleVar(S)) return yeni(tohum + 101);
  return S;
}
const ayni = (a, b) => a && b && a.c >= 0 && a.c === b.c;
/* eşleşmeler: gruplar { h: hücre dizileri, ozel: oluşacak özel taş türü } */
function eslesmeler(G) {
  const kos = [];
  for (let y = 0; y < N; y++) { let x = 0; while (x < N) { let e = x + 1; while (e < N && ayni(G[y * N + x], G[y * N + e])) e++; if (e - x >= 3) kos.push({ yon: 'y', L: [...Array(e - x)].map((_, k) => y * N + x + k) }); x = e; } }
  for (let x = 0; x < N; x++) { let y = 0; while (y < N) { let e = y + 1; while (e < N && ayni(G[y * N + x], G[e * N + x])) e++; if (e - y >= 3) kos.push({ yon: 'd', L: [...Array(e - y)].map((_, k) => (y + k) * N + x) }); y = e; } }
  /* kesişen koşuları birleştir */
  const grup = []; const ait = new Map();
  kos.forEach(k => { let g = null; for (const i of k.L) if (ait.has(i)) { g = ait.get(i); break; } if (!g) { g = { h: new Set(), kos: [] }; grup.push(g); } g.kos.push(k); k.L.forEach(i => { g.h.add(i); ait.set(i, g); }); });
  return grup.map(g => { const enUzun = Math.max(...g.kos.map(k => k.L.length)), iki = g.kos.some(k => k.yon === 'y') && g.kos.some(k => k.yon === 'd');
    const ozel = enUzun >= 5 ? 4 : iki ? 3 : enUzun === 4 ? (g.kos[0].yon === 'y' ? 2 : 1) : 0; return { h: [...g.h], ozel, kesisim: iki ? [...g.h].find(i => g.kos.filter(k => k.L.includes(i)).length > 1) : null }; });
}
/* patlayacak hücre kümesini özel taşlarla genişlet */
function genislet(S, kume, renkHedef) {
  const G = S.G, q = [...kume], gor = new Set(kume);
  const ekle = i => { if (i >= 0 && i < N * N && G[i] && !gor.has(i)) { gor.add(i); q.push(i); } };
  while (q.length) { const i = q.pop(), t = G[i]; if (!t || !t.s || t.tetik) continue; t.tetik = 1; const x = i % N, y = (i / N) | 0;
    if (t.s === 1) for (let k = 0; k < N; k++) ekle(y * N + k);
    else if (t.s === 2) for (let k = 0; k < N; k++) ekle(k * N + x);
    else if (t.s === 3) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N) ekle((y + dy) * N + x + dx); }
    else if (t.s === 4) { const c = renkHedef != null ? renkHedef : enCokRenk(G); G.forEach((u, j) => { if (u && u.c === c) ekle(j); }); } }
  return gor;
}
function enCokRenk(G) { const say = Array(R).fill(0); G.forEach(u => { if (u && u.c >= 0) say[u.c]++; }); return say.indexOf(Math.max(...say)); }
function dusur(S) { /* yerçekimi + doldurma; düşen/yeni taşların eski satırını döndür (animasyon için) */
  const G = S.G, hareket = [];
  for (let x = 0; x < N; x++) { let yaz = N - 1; for (let y = N - 1; y >= 0; y--) { const t = G[y * N + x]; if (t) { if (yaz !== y) { G[yaz * N + x] = t; G[y * N + x] = null; hareket.push({ id: t.id, eski: y }); } yaz--; } }
    let k = 1; for (let y = yaz; y >= 0; y--) { const t = { c: (S.r() * R) | 0, s: 0, id: S.id++ }; G[y * N + x] = t; hareket.push({ id: t.id, eski: -k, yeni: 1 }); k++; } }
  return hareket;
}
function takasla(G, a, b) { const t = G[a]; G[a] = G[b]; G[b] = t; }
const komsu = (a, b) => (Math.abs(a - b) === 1 && ((a / N) | 0) === ((b / N) | 0)) || Math.abs(a - b) === N;
function hamleVar(S) { const G = S.G; if (G.some(t => t && t.s === 4)) return true;
  for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) { if (j >= N * N || (j === i + 1 && j % N === 0)) continue; if (G[i].s && G[j].s) return true; takasla(G, i, j); const v = eslesmeler(G).length > 0; takasla(G, i, j); if (v) return true; } return false; }
function ipucu(S) { const G = S.G; for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) { if (j >= N * N || (j === i + 1 && j % N === 0)) continue; if (G[i].s === 4 || G[j].s === 4 || (G[i].s && G[j].s)) return [i, j]; takasla(G, i, j); const v = eslesmeler(G).length > 0; takasla(G, i, j); if (v) return [i, j]; } return null; }
function karistir(S) { const G = S.G; for (let d = 0; d < 50; d++) { for (let i = G.length - 1; i > 0; i--) { const j = (S.r() * (i + 1)) | 0; takasla(G, i, j); } if (!eslesmeler(G).length && hamleVar(S)) return; } }
/* bir hamleyi baştan sona uygula; adımlar animasyon için kaydedilir. dönüş: null (geçersiz) ya da { adim: [...], puan, toplanan[c] } */
function oyna(S, a, b) {
  const G = S.G; if (!komsu(a, b) || !G[a] || !G[b]) return null;
  const adimlar = [], top = Array(R).fill(0); let puan = 0, zincir = 0;
  const A = G[a], B = G[b];
  takasla(G, a, b); adimlar.push({ t: 'takas', a, b });
  let ilk = null;
  /* özel birleşimler */
  if (A.s === 4 || B.s === 4) { const kure = A.s === 4 ? b : a, diger = A.s === 4 ? G[a] : G[b], dIdx = A.s === 4 ? a : b; let kume;
    if (diger.s === 4) kume = new Set(G.map((_, i) => i));
    else { const c = diger.c; kume = new Set([kure]); G.forEach((u, i) => { if (u.c === c) { kume.add(i); if (diger.s && diger.s !== 4) u.s = diger.s === 3 ? 3 : (i % 2 ? 1 : 2); } }); G[kure].tetik = 1; }
    G[kure].tetik = 1; ilk = { kume, ozel: [] }; puan += 600; }
  else if (A.s && B.s) { const x = b % N, y = (b / N) | 0, kume = new Set([a, b]); G[a].tetik = G[b].tetik = 1; const s1 = A.s, s2 = B.s;
    const r = (s1 === 3 && s2 === 3) ? 2 : (s1 === 3 || s2 === 3) ? 1 : 0;
    if (r === 2) { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N) kume.add((y + dy) * N + x + dx); }
    else { for (let k = -r; k <= r; k++) { for (let q = 0; q < N; q++) { if (y + k >= 0 && y + k < N) kume.add((y + k) * N + q); if (x + k >= 0 && x + k < N) kume.add(q * N + x + k); } } }
    ilk = { kume, ozel: [] }; puan += 400; }
  else { const E = eslesmeler(G); if (!E.length) { takasla(G, a, b); adimlar.length = 0; return null; } }
  for (let tur = 0; tur < 50; tur++) {
    let kume, ozel = [];
    if (ilk) { kume = ilk.kume; ilk = null; }
    else { const E = eslesmeler(G); if (!E.length) break; kume = new Set();
      E.forEach(g => { g.h.forEach(i => kume.add(i)); if (g.ozel) { const yer = tur === 0 && g.h.includes(b) ? b : tur === 0 && g.h.includes(a) ? a : g.kesisim != null ? g.kesisim : g.h[(g.h.length / 2) | 0]; ozel.push({ yer, s: g.ozel, c: g.ozel === 4 ? -1 : G[yer].c }); } });
      puan += E.reduce((s, g) => s + g.h.length * 10 + (g.ozel ? 40 * g.ozel : 0), 0) * (1 + zincir * .5); }
    const tum = genislet(S, kume); puan += (tum.size - kume.size) * 15;
    const giden = []; tum.forEach(i => { const t = G[i]; if (!t) return; if (t.c >= 0) top[t.c]++; giden.push({ i, id: t.id, s: t.s, c: t.c }); });
    /* özel taş oluşacak yerler kalır, dönüşür */
    const yeniOzel = [];
    ozel.forEach(o => { if (!G[o.yer] || G[o.yer].tetik) { const t = { c: o.c, s: o.s, id: S.id++ }; yeniOzel.push({ i: o.yer, t }); } else { G[o.yer].s = o.s; if (o.s === 4) G[o.yer].c = -1; yeniOzel.push({ i: o.yer, t: G[o.yer], ayni: 1 }); } });
    tum.forEach(i => { if (!yeniOzel.some(o => o.i === i)) G[i] = null; });
    yeniOzel.forEach(o => { G[o.i] = o.t; delete o.t.tetik; });
    G.forEach(t => { if (t) delete t.tetik; });
    adimlar.push({ t: 'patla', giden: giden.filter(g => !yeniOzel.some(o => o.i === g.i && o.ayni)), ozel: yeniOzel.map(o => ({ i: o.i, id: o.t.id, s: o.t.s, c: o.t.c })), zincir });
    const h = dusur(S); adimlar.push({ t: 'dus', h, kare: G.map(t => t && { id: t.id, c: t.c, s: t.s }) });
    zincir++;
  }
  let kar = false; if (!hamleVar(S)) { karistir(S); kar = true; adimlar.push({ t: 'karistir' }); }
  return { adimlar, puan: Math.round(puan), top, zincir, kar };
}
/* bölümler: 30 bölüm; her 3'ünden biri renk toplama */
function bolum(n) { const hamle = Math.max(15, 24 - Math.floor(n / 4)), hedef = Math.round((60 + n * 4.5) * hamle / 50) * 50;
  if (n % 3 === 2) { const c = n % R, adet = 14 + Math.floor(n * .6); return { n, hamle, tur: 'topla', c, adet, hedef: 0 }; }
  return { n, hamle, tur: 'puan', hedef }; }
if (typeof module !== 'undefined' && module.exports) { module.exports = { yeni, oyna, eslesmeler, hamleVar, ipucu, N, R, bolum }; return; }
if (!window.registerGame) return;
const RENK = [['#f87171', '#b91c1c'], ['#fb923c', '#c2410c'], ['#facc15', '#a16207'], ['#4ade80', '#15803d'], ['#60a5fa', '#1d4ed8'], ['#c084fc', '#7e22ce']];
const SEKIL = ['circle(46% at 50% 50%)', 'polygon(50% 2%,98% 50%,50% 98%,2% 50%)', 'inset(6% round 22%)', 'polygon(50% 4%,97% 90%,3% 90%)', 'polygon(25% 5%,75% 5%,98% 50%,75% 95%,25% 95%,2% 50%)', 'polygon(50% 0%,62% 34%,98% 36%,70% 58%,80% 95%,50% 74%,20% 95%,30% 58%,2% 36%,38% 34%)'];
const CSS = `
.mc-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.mc{width:min(480px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.mc-ust{display:flex;gap:6px;align-items:stretch}.mc-ust>button{padding:8px 11px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}
.mc-kut{flex:1;display:flex;gap:6px}.mc-kut div{flex:1;padding:5px 6px;border-radius:12px;background:var(--bg2);text-align:center;font-weight:800;font-size:11px;color:var(--ink-soft);line-height:1.15}.mc-kut b{display:block;font-size:17px;color:var(--ink)}
.mc-bar{height:7px;border-radius:4px;background:var(--bg2);overflow:hidden}.mc-bar i{display:block;height:100%;background:linear-gradient(90deg,#facc15,#f97316);transition:width .3s}
.mc-tahta{position:relative;width:100%;aspect-ratio:1;border-radius:16px;background:linear-gradient(160deg,#312e81,#1e1b4b);box-shadow:inset 0 0 0 3px rgba(255,255,255,.08),0 6px 18px rgba(30,27,75,.35);touch-action:none;overflow:hidden}
.mc-tahta::before{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:12.5% 12.5%}
.mc-t{position:absolute;left:0;top:0;width:12.5%;height:12.5%;transition:transform .2s cubic-bezier(.3,.7,.4,1.2),opacity .18s;will-change:transform}
.mc-t i{position:absolute;inset:9%;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}
.mc-t i::after{content:'';position:absolute;left:22%;top:14%;width:28%;height:20%;border-radius:50%;background:rgba(255,255,255,.55);filter:blur(1px)}
.mc-t.s1 i::before,.mc-t.s2 i::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.8) 0 3px,transparent 3px 8px)}
.mc-t.s2 i::before{background:repeating-linear-gradient(90deg,rgba(255,255,255,.8) 0 3px,transparent 3px 8px)}
.mc-t.s3 i{filter:drop-shadow(0 0 5px #fff) drop-shadow(0 2px 2px rgba(0,0,0,.4));animation:mcB 1s ease-in-out infinite alternate}@keyframes mcB{to{transform:scale(.88)}}
.mc-t.s4 i{clip-path:circle(46%)!important;background:conic-gradient(#f87171,#facc15,#4ade80,#60a5fa,#c084fc,#f87171)!important;animation:mcD 2s linear infinite}@keyframes mcD{to{transform:rotate(360deg)}}
.mc-t.sec i{transform:scale(1.15);filter:drop-shadow(0 0 6px #fff)}
.mc-t.git{opacity:0;transition:opacity .18s,transform .18s}.mc-t.git i{transform:scale(1.4)}
.mc-t.ip i{animation:mcI .5s ease-in-out 4 alternate}@keyframes mcI{to{transform:scale(1.2);filter:drop-shadow(0 0 8px #fff)}}
.mc-puan{position:absolute;font-weight:900;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.6);pointer-events:none;animation:mcP .9s ease-out forwards;font-size:18px;z-index:5}@keyframes mcP{to{transform:translateY(-40px);opacity:0}}
.mc-menu{display:flex;flex-direction:column;gap:9px;width:min(440px,100%);margin:0 auto}.mc-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.mc-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.mc-menu>button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.mc-menu>button.ana{background:var(--accent);color:#fff}
.mc-izg{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.mc-izg button{aspect-ratio:1;border-radius:12px;background:var(--bg2);font-weight:900;font-size:15px;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.mc-izg button small{font-size:9px;color:#f59e0b;letter-spacing:-1px;margin-top:2px}.mc-izg button.kilit{opacity:.35}
.mc-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(15,10,40,.6);z-index:10}.mc-son>div{background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px;text-align:center;width:min(300px,86%)}.mc-son h3{margin:0;font-size:22px}.mc-son .yz{font-size:30px;letter-spacing:3px}.mc-son p{margin:0;font-weight:700;color:var(--ink-soft)}.mc-son button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.mc-son button.ana{background:var(--accent);color:#fff}
`;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const tasHtml = c => c < 0 ? '' : `background:radial-gradient(circle at 35% 30%,${RENK[c][0]},${RENK[c][1]} 80%);clip-path:${SEKIL[c]}`;
registerGame({
  id: 'mucevher', title: 'Mücevher', category: 'Bulmaca', noRestart: true, gunluk: true,
  tags: 'mücevher eşleştirme üçlü match 3 şeker candy taş patlatma bölüm günlük',
  aciklama: 'Yan yana iki mücevheri değiştir, aynı renkten üçü sıralanınca patlasın. Çizgili taş, bomba ve renk küresiyle zincirleme patlamalar; 30 bölüm, zamanlı kip, günün oyunu.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#1e1b4b"/>' + [[0, 0, 0], [1, 0, 4], [2, 0, 2], [0, 1, 3], [1, 1, 0], [2, 1, 5], [0, 2, 1], [1, 2, 0], [2, 2, 3]].map(([x, y, c]) => { const cx = 18 + x * 27, cy = 18 + y * 27, f = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'][c];
    return c === 0 ? `<circle cx="${cx}" cy="${cy}" r="10" fill="${f}"/>` : c === 4 ? `<path d="M${cx} ${cy - 11}l11 11-11 11-11-11z" fill="${f}"/>` : c === 3 ? `<path d="M${cx} ${cy - 10}l10 18H${cx - 10}z" fill="${f}"/>` : `<rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" rx="4" fill="${f}"/>`; }).join('') + '<circle cx="45" cy="45" r="17" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 6 3-6M12 21 9 9M12 21l3-12"/></svg>',
  shareText() { return (this._p && this._p()) || 'Mücevher'; },
  render(root, api) {
    if (!document.getElementById('mc-css')) { const s = document.createElement('style'); s.id = 'mc-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('mc-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, y: {}, zEn: 0, gunB: -1, gunO: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'mc'; root.append(kok); const q = s => kok.querySelector(s);
    const GN = gun();
    let S = null, kip = null, B = null, puan = 0, hamle = 0, topla = 0, mesgul = false, sec = -1, el = new Map(), bitis = 0, saatT = 0, ipT = 0, paylasMetin = '', canli = true;
    this._p = () => paylasMetin;
    const acik = n => n === 0 || !!D.y[n - 1] || !!D.y[n];
    function menu() {
      clearInterval(saatT); clearTimeout(ipT); S = null; kip = null; const g = D.gunO && D.gunO.g === GN; const top = Object.values(D.y).reduce((a, b) => a + b, 0);
      kok.innerHTML = `<div class="mc-menu"><h2>💎 Mücevher</h2><p>Yan yana iki mücevheri değiştir; aynı renkten üç ya da daha fazlası sıralanınca patlar. 4'lü çizgili taş, L ya da T şekli bomba, 5'li renk küresi yapar.</p>
        <button class="ana" data-a="gunluk">📅 Günün oyunu · 25 hamle${g ? ` ✓ ${D.gunO.p}` : ''}</button><button data-a="zaman">⏱️ Zamanlı · 90 saniye${D.zEn ? ` · rekor ${D.zEn}` : ''}</button>
        <p style="text-align:left;font-weight:800;color:var(--ink)">🗺️ Bölümler <small style="color:var(--ink-soft)">⭐ ${top}/90</small></p>
        <div class="mc-izg">${[...Array(30)].map((_, i) => `<button data-a="b" data-v="${i}" class="${acik(i) ? '' : 'kilit'}">${i + 1}<small>${D.y[i] ? '★'.repeat(D.y[i]) : acik(i) ? (bolum(i).tur === 'topla' ? '●' : '') : '🔒'}</small></button>`).join('')}</div></div>`;
    }
    function basla(k, n) {
      kip = k; B = k === 'bolum' ? bolum(n) : null; puan = 0; topla = 0; mesgul = false; sec = -1; el = new Map();
      hamle = k === 'bolum' ? B.hamle : k === 'gunluk' ? 25 : 0;
      S = yeni(k === 'gunluk' ? 88000 + GN * 41 : k === 'bolum' ? 5000 + n * 977 + ((Math.random() * 1e6) | 0) : (Math.random() * 2 ** 31) | 0);
      if (k === 'gunluk') S.r = rng(91000 + GN * 7);
      kok.innerHTML = `<div class="mc-ust"><button data-a="menu">☰</button><div class="mc-kut"><div><b id="mc-p">0</b>puan</div><div><b id="mc-h"></b><span id="mc-hl"></span></div><div><b id="mc-g"></b><span id="mc-gl"></span></div></div></div>
        <div class="mc-bar"><i id="mc-bar" style="width:0"></i></div><div class="mc-tahta" id="mc-t"></div>`;
      if (k === 'zaman') { bitis = Date.now() + 90000; clearInterval(saatT); saatT = setInterval(() => { ust(); if (Date.now() >= bitis && !mesgul) bitir(); }, 250); }
      ciz(true); ust(); ses('click'); ipZaman();
    }
    function ust() {
      q('#mc-p').textContent = puan;
      if (kip === 'zaman') { const k = Math.max(0, Math.ceil((bitis - Date.now()) / 1000)); q('#mc-h').textContent = k; q('#mc-hl').textContent = 'saniye'; q('#mc-g').textContent = D.zEn || '–'; q('#mc-gl').textContent = 'rekor'; q('#mc-bar').style.width = Math.min(100, k / 90 * 100) + '%'; }
      else { q('#mc-h').textContent = hamle; q('#mc-hl').textContent = 'hamle';
        if (kip === 'bolum' && B.tur === 'topla') { q('#mc-g').innerHTML = `<span style="display:inline-block;width:14px;height:14px;vertical-align:-2px;${tasHtml(B.c)}"></span> ${Math.max(0, B.adet - topla)}`; q('#mc-gl').textContent = 'topla'; q('#mc-bar').style.width = Math.min(100, topla / B.adet * 100) + '%'; }
        else { const h = kip === 'bolum' ? B.hedef : 3000; q('#mc-g').textContent = kip === 'bolum' ? B.hedef : D.gunO && D.gunO.g === GN ? D.gunO.p : '–'; q('#mc-gl').textContent = kip === 'bolum' ? 'hedef' : 'bugün'; q('#mc-bar').style.width = Math.min(100, puan / h * 100) + '%'; } }
    }
    function konum(i) { return `translate(${(i % N) * 100}%,${((i / N) | 0) * 100}%)`; }
    function tasEl(t) { let e = el.get(t.id); if (!e) { e = document.createElement('div'); e.className = 'mc-t'; e.innerHTML = '<i></i>'; e.dataset.id = t.id; el.set(t.id, e); q('#mc-t').appendChild(e); }
      const an = t.c + ':' + t.s; if (e._an !== an) { e._an = an; e.className = 'mc-t' + (t.s ? ' s' + t.s : ''); e.firstChild.style.cssText = t.s === 4 ? '' : tasHtml(t.c); } return e; }
    function ciz(hepsi) { const tah = q('#mc-t'); if (!tah) return; if (hepsi) { tah.innerHTML = ''; el = new Map(); }
      const var_ = new Set(); S.G.forEach((t, i) => { if (!t) return; var_.add(t.id); const e = tasEl(t); e.style.transform = konum(i); e.dataset.i = i; e.classList.toggle('sec', i === sec); });
      el.forEach((e, id) => { if (!var_.has(id)) { e.remove(); el.delete(id); } }); }
    const bekle = ms => new Promise(r => setTimeout(r, ms));
    async function hamleYap(a, b) {
      if (mesgul || !S) return; mesgul = true; sec = -1; clearTimeout(ipT);
      const eA = el.get(S.G[a].id), eB = el.get(S.G[b].id);
      const R0 = oyna(S, a, b);
      if (!R0) { /* geçersiz: gidip gel */ eA.style.transform = konum(b); eB.style.transform = konum(a); ses('bad'); await bekle(180); eA.style.transform = konum(a); eB.style.transform = konum(b); await bekle(180); mesgul = false; ciz(); ipZaman(); return; }
      if (kip !== 'zaman') hamle--;
      eA.style.transform = konum(b); eB.style.transform = konum(a); await bekle(190);
      /* adımları oynat: kalan son durum S'de; animasyon için ara konumları el'lerden yürüt */
      for (const ad of R0.adimlar) {
        if (!canli) return;
        if (ad.t === 'patla') { ad.giden.forEach(g => { const e = el.get(g.id); if (e) e.classList.add('git'); });
          ad.ozel.forEach(o => { const e = tasEl({ id: o.id, c: o.c, s: o.s }); e.style.transform = konum(o.i); e.classList.remove('git'); });
          ses(ad.zincir ? 'score' : 'tap'); if (ad.giden.length >= 6) { try { window.FX && FX.titre && FX.titre(); } catch (e) { } }
          const ilk = ad.giden[0]; if (ilk) { const p = document.createElement('div'); p.className = 'mc-puan'; p.textContent = ad.zincir ? `x${ad.zincir + 1}` : `+${ad.giden.length * 10}`; p.style.left = (ilk.i % N) * 12.5 + '%'; p.style.top = ((ilk.i / N) | 0) * 12.5 + '%'; q('#mc-t').appendChild(p); setTimeout(() => p.remove(), 900); }
          await bekle(200); ad.giden.forEach(g => { const e = el.get(g.id); if (e && !ad.ozel.some(o => o.id === g.id)) { e.remove(); el.delete(g.id); } }); }
        else if (ad.t === 'dus') { /* yeni taşları üstte başlat, sonra herkes kare'deki yerine */ const ara = new Map(ad.h.map(h => [h.id, h]));
          ad.kare.forEach((t, i) => { if (!t) return; const h = ara.get(t.id); if (h && h.yeni && !el.has(t.id)) { const e = tasEl(t); e.style.transition = 'none'; e.style.transform = `translate(${(i % N) * 100}%,${h.eski * 100}%)`; } });
          await bekle(20); el.forEach(e => { e.style.transition = ''; });
          ad.kare.forEach((t, i) => { if (!t) return; const e = tasEl(t); e.style.transform = konum(i); e.dataset.i = i; });
          await bekle(240); }
      }
      ciz();
      puan += R0.puan; if (kip === 'bolum' && B.tur === 'topla') topla += R0.top[B.c]; ust();
      if (R0.kar) { api.toast && api.toast('Hamle kalmadı, karıştırıldı'); await bekle(300); ciz(); }
      mesgul = false;
      if (kip !== 'zaman' && hamle <= 0) return bitir();
      if (kip === 'bolum' && B.tur === 'topla' && topla >= B.adet) return bitir();
      if (kip === 'zaman' && Date.now() >= bitis) return bitir();
      ipZaman();
    }
    function ipZaman() { clearTimeout(ipT); ipT = setTimeout(() => { if (!S || mesgul) return; const h = ipucu(S); if (!h) return; h.forEach(i => { const e = el.get(S.G[i].id); if (e) { e.classList.remove('ip'); void e.offsetWidth; e.classList.add('ip'); } }); }, 6000); }
    function bitir() {
      if (!S) return; clearInterval(saatT); clearTimeout(ipT); const k = kip; let baslik, alt, yz = 0, ok = true;
      if (k === 'bolum') { ok = B.tur === 'topla' ? topla >= B.adet : puan >= B.hedef; const hedef = B.tur === 'topla' ? 1 : B.hedef;
        yz = !ok ? 0 : B.tur === 'topla' ? (hamle >= 6 ? 3 : hamle >= 2 ? 2 : 1) : (puan >= hedef * 2 ? 3 : puan >= hedef * 1.5 ? 2 : 1);
        if (ok) { const once = D.y[B.n] || 0; D.y[B.n] = Math.max(once, yz); kaydet(); if (!once) { try { window.Progress && Progress.olay('mucevher_bitti'); } catch (e) { } } }
        baslik = ok ? `Bölüm ${B.n + 1} tamam!` : 'Hamle bitti'; alt = B.tur === 'topla' ? `${Math.min(topla, B.adet)}/${B.adet} toplandı · ${puan} puan` : `${puan} / ${B.hedef} puan`;
        api.submitScore(Object.values(D.y).reduce((a, b) => a + b, 0) * 1000 + puan); }
      else if (k === 'zaman') { const yeni = puan > D.zEn; if (yeni) D.zEn = puan; kaydet(); baslik = yeni ? '🏆 Yeni rekor!' : 'Süre doldu'; alt = `${puan} puan`; api.submitScore(puan); try { window.Progress && Progress.olay('mucevher_bitti'); } catch (e) { } }
      else { D.gunO = { g: GN, p: Math.max(puan, D.gunO && D.gunO.g === GN ? D.gunO.p : 0) }; if (D.gunB !== GN) { D.gunB = GN; if (window.Seri) Seri.kaydet('mucevher', GN, { ok: true, b: puan >= 6000 ? 3 : puan >= 4000 ? 2 : puan >= 2500 ? 1 : 0 }); try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } }
        kaydet(); baslik = 'Günün oyunu bitti'; alt = `${puan} puan · yarın yeni tahta`; api.submitScore(puan); try { window.Progress && Progress.olay('mucevher_bitti'); } catch (e) { } }
      ses(ok ? 'win' : 'lose'); if (ok && yz === 3) { try { window.FX && FX.confetti(); } catch (e) { } }
      paylasMetin = k === 'bolum' ? `💎 Mücevher · Bölüm ${B.n + 1}: ${ok ? '⭐'.repeat(yz) : 'bu sefer olmadı'} (${puan} puan)\nerdevelop.com/oyunlar/#o/mucevher` : `💎 Mücevher${k === 'gunluk' ? ' · günün oyunu #' + (GN + 1) : ' · zamanlı'}: ${puan} puan\nerdevelop.com/oyunlar/#o/mucevher`;
      S = null;
      const p = document.createElement('div'); p.className = 'mc-son'; p.innerHTML = `<div><h3>${baslik}</h3>${k === 'bolum' && ok ? `<div class="yz">${'⭐'.repeat(yz)}${'☆'.repeat(3 - yz)}</div>` : ''}<p>${alt}</p>
        ${k === 'bolum' && ok && B.n < 29 ? '<button class="ana" data-a="sonraki">Sonraki bölüm ▶</button>' : ''}<button ${k === 'bolum' && ok ? '' : 'class="ana"'} data-a="tekrar">↻ ${k === 'gunluk' ? 'Zamanlı oyna' : 'Yeniden'}</button><button data-a="paylas">Paylaş</button><button data-a="menu">Menü</button></div>`;
      q('#mc-t').appendChild(p);
      if (k === 'gunluk' && window.Seri) kok.appendChild(Seri.panel('mucevher', { etiketler: ['<2500', '2500+', '4000+', '6000+'], baslik: 'Günün oyunu', api }));
    }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'b') { const n = +b.dataset.v; if (!acik(n)) { api.toast && api.toast('Önce önceki bölümü geç'); return; } basla('bolum', n); }
      else if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) api.toast && api.toast(`Bugün ${D.gunO.p} puan yaptın; tekrar oynarsan en iyisi sayılır.`); basla('gunluk'); }
      else if (a === 'zaman') basla('zaman'); else if (a === 'menu') menu();
      else if (a === 'sonraki') basla('bolum', B.n + 1); else if (a === 'tekrar') { if (kip === 'gunluk') basla('zaman'); else basla(kip, B && B.n); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    /* dokunma: kaydır ya da dokun-dokun */
    let bas = null;
    const hucre = e => { const t = q('#mc-t'); if (!t) return -1; const r = t.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; };
    kok.addEventListener('pointerdown', e => { if (!S || mesgul || !e.target.closest('#mc-t')) return; const i = hucre(e); if (i < 0) return; bas = { i, x: e.clientX, y: e.clientY, kaydi: false }; e.preventDefault(); });
    kok.addEventListener('pointermove', e => { if (!bas || bas.kaydi || !S) return; const dx = e.clientX - bas.x, dy = e.clientY - bas.y, esik = q('#mc-t').clientWidth / N * .35;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < esik) return; bas.kaydi = true; const i = bas.i, x = i % N, y = (i / N) | 0; let j = -1;
      if (Math.abs(dx) > Math.abs(dy)) { if (dx > 0 && x < N - 1) j = i + 1; else if (dx < 0 && x > 0) j = i - 1; } else { if (dy > 0 && y < N - 1) j = i + N; else if (dy < 0 && y > 0) j = i - N; }
      if (j >= 0) hamleYap(i, j); });
    kok.addEventListener('pointerup', e => { if (!bas || !S) { bas = null; return; } const b0 = bas; bas = null; if (b0.kaydi || mesgul) return;
      const i = b0.i; if (sec < 0) { sec = i; ses('tap'); ciz(); return; } if (sec === i) { sec = -1; ciz(); return; } if (komsu(sec, i)) { const a = sec; sec = -1; hamleYap(a, i); } else { sec = i; ciz(); } });
    const komsu = (a, b) => (Math.abs(a - b) === 1 && ((a / N) | 0) === ((b / N) | 0)) || Math.abs(a - b) === N;
    api.onCleanup(() => { canli = false; clearInterval(saatT); clearTimeout(ipT); root.classList.remove('mc-mount'); });
    menu();
    if (/[?&]mctest/.test(location.search)) window.__mc = { S: () => S, ipucu: () => S && ipucu(S), hamleYap, mesgul: () => mesgul, ciz };
  }
});
})();
