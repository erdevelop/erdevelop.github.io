/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Köprüler — hashi. Adalardaki sayı, o adaya bağlanan köprü sayısıdır. Köprüler yatay ya da dikeydir, birbirini kesemez,
   iki ada arasında en çok 2 köprü olur ve sonunda bütün adalar tek bir ağ olmalıdır.
   Üretici: tohumla adalar ve köprüler büyütülür; çözücü (yayılım + geri izleme) tek çözüm yoksa bulmaca atılır. Günlük bulmaca: herkese aynı. */
(function () {
'use strict';
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
/* kenarlar: aynı satır/sütunda arada ada olmayan ada çiftleri; kesişen kenar çiftleri */
function kenarlar(W, H, A) {
  const yer = new Map(A.map((a, i) => [a.y * W + a.x, i])), E = [];
  A.forEach((a, i) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { let x = a.x + dx, y = a.y + dy; while (x < W && y < H) { const j = yer.get(y * W + x); if (j != null) { E.push({ a: i, b: j, yatay: dy === 0 }); break; } x += dx; y += dy; } } });
  const kes = E.map(() => []);
  E.forEach((e, i) => { if (!e.yatay) return; const A1 = A[e.a], B1 = A[e.b];
    E.forEach((f, j) => { if (f.yatay) return; const C = A[f.a], D = A[f.b]; if (C.x > A1.x && C.x < B1.x && A1.y > C.y && A1.y < D.y) { kes[i].push(j); kes[j].push(i); } }); });
  return { E, kes };
}
/* çözücü: en çok `sinir` çözüm sayar */
function coz(W, H, A, sinir) {
  const { E, kes } = kenarlar(W, H, A), n = A.length, adaK = A.map(() => []); E.forEach((e, i) => { adaK[e.a].push(i); adaK[e.b].push(i); });
  const lo = E.map(() => 0), hi = E.map(() => 2); let say = 0, ilk = null;
  const kopyala = () => [lo.slice(), hi.slice()];
  function yay() {
    let deg = true;
    while (deg) { deg = false;
      for (let i = 0; i < E.length; i++) { if (lo[i] > 0) for (const j of kes[i]) if (hi[j] > 0) { if (lo[j] > 0) return false; hi[j] = 0; deg = true; } }
      for (let k = 0; k < n; k++) { const L = adaK[k]; let smin = 0, smax = 0; for (const e of L) { smin += lo[e]; smax += hi[e]; }
        const need = A[k].n; if (smin > need || smax < need) return false;
        for (const e of L) { const digerMax = smax - hi[e], digerMin = smin - lo[e];
          const yLo = Math.max(lo[e], need - digerMax), yHi = Math.min(hi[e], need - digerMin);
          if (yLo > yHi) return false; if (yLo !== lo[e] || yHi !== hi[e]) { lo[e] = yLo; hi[e] = yHi; deg = true; } } }
    }
    return true;
  }
  function bagli() { const p = [...Array(n).keys()], f = x => p[x] === x ? x : (p[x] = f(p[x])); E.forEach((e, i) => { if (lo[i] > 0) p[f(e.a)] = f(e.b); }); const r = f(0); for (let k = 1; k < n; k++) if (f(k) !== r) return false; return true; }
  function olasiBagli() { const p = [...Array(n).keys()], f = x => p[x] === x ? x : (p[x] = f(p[x])); E.forEach((e, i) => { if (hi[i] > 0) p[f(e.a)] = f(e.b); }); const r = f(0); for (let k = 1; k < n; k++) if (f(k) !== r) return false; return true; }
  function ara() {
    if (say >= sinir) return; if (!yay() || !olasiBagli()) return;
    let sec = -1, enIyi = 9; for (let i = 0; i < E.length; i++) if (lo[i] !== hi[i]) { const d = hi[i] - lo[i]; if (d < enIyi) { enIyi = d; sec = i; } }
    if (sec < 0) { if (bagli()) { say++; if (!ilk) ilk = lo.slice(); } return; }
    for (let v = hi[sec]; v >= lo[sec]; v--) { const [L0, H0] = kopyala(); lo[sec] = hi[sec] = v; ara(); for (let i = 0; i < E.length; i++) { lo[i] = L0[i]; hi[i] = H0[i]; } if (say >= sinir) return; }
  }
  ara();
  return { say, cozum: ilk, E };
}
const BOY = { kolay: [7, 7, 9], orta: [9, 9, 15], zor: [11, 11, 24] };
function uret(sev, tohum) {
  const [W, H, hedef] = BOY[sev], r = rng(tohum);
  for (let den = 0; den < 400; den++) {
    const izgara = new Int16Array(W * H).fill(-1), A = [], K = []; /* izgara: -1 boş, -2 köprü, >=0 ada */
    const x0 = (r() * W) | 0, y0 = (r() * H) | 0; A.push({ x: x0, y: y0, n: 0 }); izgara[y0 * W + x0] = 0;
    const yolBos = (a, b) => { const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y); let x = a.x + dx, y = a.y + dy; while (x !== b.x || y !== b.y) { if (izgara[y * W + x] !== -1) return false; x += dx; y += dy; } return true; };
    const koprule = (a, b, k) => { const dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y); let x = a.x + dx, y = a.y + dy; while (x !== b.x || y !== b.y) { izgara[y * W + x] = -2; x += dx; y += dy; } K.push([A.indexOf(a), A.indexOf(b), k]); a.n += k; b.n += k; };
    let dene = 0;
    while (A.length < hedef && dene++ < 600) {
      const a = A[(r() * A.length) | 0], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][(r() * 4) | 0], d = 2 + ((r() * Math.max(1, (dx ? W : H) / 2.5)) | 0);
      const x = a.x + dx * d, y = a.y + dy * d; if (x < 0 || y < 0 || x >= W || y >= H || izgara[y * W + x] !== -1) continue;
      /* yeni ada başka adaya bitişik olmasın */
      let bitisik = false; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + ex, v = y + ey; if (u >= 0 && v >= 0 && u < W && v < H && izgara[v * W + u] >= 0) bitisik = true; } if (bitisik) continue;
      const b = { x, y, n: 0 }; if (!yolBos(a, b)) continue;
      A.push(b); izgara[y * W + x] = A.length - 1; koprule(a, b, r() < .45 ? 2 : 1);
      /* bazen yeni adayı hizasındaki bir başka adaya da bağla (döngü) */
      if (r() < .35) { for (const c of A) { if (c === a || c === b) continue; if ((c.x === b.x || c.y === b.y) && Math.abs(c.x - b.x) + Math.abs(c.y - b.y) >= 2 && yolBos(b, c) && !K.some(k => (A[k[0]] === b && A[k[1]] === c) || (A[k[0]] === c && A[k[1]] === b))) { koprule(b, c, r() < .35 ? 2 : 1); break; } } }
    }
    if (A.length < hedef * .8) continue;
    if (A.some(a => a.n > 8)) continue;
    const S = coz(W, H, A, 2); if (S.say !== 1) continue;
    return { W, H, A: A.map(a => ({ x: a.x, y: a.y, n: a.n })), E: S.E.map(e => [e.a, e.b]), cozum: S.cozum };
  }
  return null;
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { uret, coz, kenarlar }; return; }
if (!window.registerGame) return;
const CSS = `
.kp-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.kp{width:min(560px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.kp-ust{display:flex;gap:5px;align-items:center}.kp-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.kp-ust .say{flex:1;text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft)}
.kp-tahta{position:relative;border-radius:16px;background:linear-gradient(160deg,#cdeffd,#a8dcf3);box-shadow:inset 0 0 0 2px rgba(255,255,255,.5);touch-action:none}
.kp-tahta svg{display:block;width:100%;height:auto}
.kp-not{text-align:center;font-size:12.5px;font-weight:700;color:var(--ink-soft);min-height:18px}
.kp-menu{display:flex;flex-direction:column;gap:9px;width:min(420px,100%);margin:0 auto}.kp-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.kp-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.kp-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.kp-menu button.ana{background:var(--accent);color:#fff}.kp-menu .sat{display:flex;gap:6px}.kp-menu .sat button{flex:1;font-size:13.5px;padding:11px 4px}.kp-menu .sat button.on{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
.kp-son{display:flex;flex-direction:column;gap:8px;text-align:center}.kp-son b{font-size:20px}.kp-son .s{display:flex;gap:6px}.kp-son .s button{flex:1;padding:11px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.kp-son .s button.ana{background:var(--accent);color:#fff}
`;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const SEV = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };
registerGame({
  id: 'kopruler', title: 'Köprüler', category: 'Bulmaca', noRestart: true, gunluk: true,
  tags: 'köprüler hashi hashiwokakero adalar köprü bulmaca mantık günlük',
  aciklama: 'Adaları köprülerle bağla: her adadaki sayı kadar köprü, köprüler kesişmez, en çok çift köprü, hepsi tek ağ. Her bulmacanın tek çözümü var.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#bfe8fb"/><path d="M22 22h46M22 20v0M22 22v46M68 22v46" stroke="#475569" stroke-width="3"/><path d="M22 66h46M22 70h46" stroke="#475569" stroke-width="2.500"/>' + [[22, 22, 3], [68, 22, 2], [22, 68, 3], [68, 68, 2]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#334155" stroke-width="2.500"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a" font-family="system-ui">${n}</text>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="6" r="2.500"/><circle cx="19" cy="6" r="2.500"/><circle cx="5" cy="18" r="2.500"/><path d="M7.500 6h9M5 8.500v7"/></svg>',
  shareText() { return (this._p && this._p()) || 'Köprüler'; },
  render(root, api) {
    if (!document.getElementById('kp-css')) { const s = document.createElement('style'); s.id = 'kp-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('kp-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, sev: 'orta', coz: {}, en: {}, gunB: -1, gunO: null, kayit: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'kp'; root.append(kok); const q = s => kok.querySelector(s);
    const GN = gun();
    let P = null, K = [], G = [], sec = -1, t0 = 0, saatT = 0, gunluk = false, bitti = false, paylasMetin = '', kes = [], ip = 0, haftalik = false, meydan = null;
    this._p = () => typeof paylasMetin === 'function' ? paylasMetin() : paylasMetin;
    function menu() {
      clearInterval(saatT); P = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="kp-menu"><h2>🌉 Köprüler</h2><p>Adaları köprülerle bağla. Her adanın sayısı, ona bağlanan köprü sayısıdır. Köprüler kesişmez, iki ada arasında en çok iki köprü olur ve bütün adalar birbirine bağlanmalı.</p>
        ${D.kayit ? '<button class="ana" data-a="devam">▶ Kaldığın yerden devam</button>' : ''}
        <button class="${D.kayit ? '' : 'ana'}" data-a="gunluk">📅 Günün bulmacası (Orta)${g ? ' ✓ ' + mmss(D.gunO.s) : ''}</button>
        <button data-a="hafta">🏆 Haftanın bulmacası (Zor)${D.hafta && D.hafta.h === (window.Masa && Masa.hafta ? Masa.hafta() : '') ? ' · senin süren ' + mmss(D.hafta.s) : ''}</button>
        <div class="sat">${Object.keys(SEV).map(k => `<button data-a="sev" data-v="${k}" class="${D.sev === k ? 'on' : ''}">${SEV[k]}${D.en[k] ? `<br><small>en iyi ${mmss(D.en[k])}</small>` : ''}</button>`).join('')}</div>
        <button data-a="yeni">🎲 Yeni bulmaca: ${SEV[D.sev]}</button></div>`;
    }
    function basla(g, eski, oz) {
      gunluk = g; bitti = false; sec = -1; G = []; ip = eski ? eski.ip || 0 : 0; haftalik = !!(oz && oz.hafta) || !!(eski && eski.hf); meydan = oz && oz.meydan || null;
      const sev = oz ? oz.sev : eski ? eski.sev : g ? 'orta' : D.sev, tohum = oz ? oz.tohum : eski ? eski.tohum : g ? 31000 + GN * 17 : (Math.random() * 2 ** 31) | 0;
      kok.innerHTML = '<p style="text-align:center;font-weight:700;color:var(--ink-soft)">Bulmaca hazırlanıyor…</p>';
      setTimeout(() => {
        let t = tohum; P = null; for (let i = 0; i < 20 && !P; i++) P = uret(sev, t + i * 7919); if (!P) { kok.innerHTML = '<p>Bulmaca üretilemedi.</p>'; return; }
        P.sev = sev; P.tohum = tohum; kes = kenarlar(P.W, P.H, P.A).kes;
        K = eski ? eski.K.slice() : P.E.map(() => 0); t0 = Date.now() - (eski ? eski.t * 1000 : 0); if (eski) gunluk = eski.g === GN;
        kok.innerHTML = `<div class="kp-ust"><button data-a="menu">☰</button><div class="say"><b id="kp-s">0:00</b> · ${SEV[sev]}${gunluk ? ' · günün bulmacası' : haftalik ? ' · haftanın bulmacası' : ''}</div><button data-a="geri">↶ Geri</button></div>
          <div class="kp-tahta" id="kp-t"></div>${meydan ? `<div class="kp-not" style="color:var(--ink);font-size:14px">⚔️ ${(meydan.ad || 'Arkadaşın').replace(/[<>&]/g, '')} bu bulmacayı ${mmss(meydan.sure)} sürede çözdü. Yenebilir misin?</div>` : ''}<div class="kp-not" id="kp-n">Bir adaya dokun, sonra bağlamak istediğin adaya dokun (ya da sürükle).</div>
          <div class="kp-ust"><button data-a="temizle" style="flex:1">🧹 Temizle</button><button data-a="ipucu" style="flex:1">💡 İpucu</button></div><div id="kp-alt"></div>`;
        ciz(); clearInterval(saatT); saatT = setInterval(sure, 1000); sure(); ses('click');
      }, 30);
    }
    function sure() { const e = q('#kp-s'); if (e) e.textContent = mmss(Math.floor((Date.now() - t0) / 1000)); if (P && !bitti && Math.floor((Date.now() - t0) / 1000) % 5 === 0) sakla(); }
    function sakla() { if (!P || bitti) return; D.kayit = { sev: P.sev, tohum: P.tohum, K, t: Math.floor((Date.now() - t0) / 1000), g: gunluk ? GN : -1, ip, hf: haftalik && P.tohum === Meydan.haftaTohum('kopruler') ? 1 : 0 }; kaydet(); }
    const toplam = i => P.E.reduce((s, e, k) => s + (e[0] === i || e[1] === i ? K[k] : 0), 0);
    function ciz() {
      const t = q('#kp-t'); if (!t || !P) return; const u = 40, W = P.W * u, H = P.H * u, cx = a => a.x * u + u / 2, cy = a => a.y * u + u / 2;
      let s = `<svg viewBox="0 0 ${W} ${H}">`;
      P.E.forEach((e, k) => { if (!K[k]) return; const a = P.A[e[0]], b = P.A[e[1]], yat = a.y === b.y;
        const ofs = K[k] === 2 ? [-4, 4] : [0]; ofs.forEach(o => { s += `<line x1="${cx(a) + (yat ? 0 : o)}" y1="${cy(a) + (yat ? o : 0)}" x2="${cx(b) + (yat ? 0 : o)}" y2="${cy(b) + (yat ? o : 0)}" stroke="#334155" stroke-width="3.500" stroke-linecap="round"/>`; }); });
      P.A.forEach((a, i) => { const n = toplam(i), d = n === a.n ? 'tam' : n > a.n ? 'fazla' : '';
        s += `<g data-ada="${i}"><circle cx="${cx(a)}" cy="${cy(a)}" r="${u * .4}" fill="${i === sec ? '#fde68a' : d === 'tam' ? '#bbf7d0' : d === 'fazla' ? '#fecaca' : '#fff'}" stroke="${i === sec ? '#f59e0b' : d === 'tam' ? '#16a34a' : d === 'fazla' ? '#dc2626' : '#334155'}" stroke-width="2.500"/><text x="${cx(a)}" y="${cy(a) + 6.500}" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a" font-family="system-ui" pointer-events="none">${a.n}</text><circle cx="${cx(a)}" cy="${cy(a)}" r="${u * .62}" fill="transparent"/></g>`; });
      t.innerHTML = s + '</svg>';
    }
    function kenarBul(i, j) { return P.E.findIndex(e => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i)); }
    function bagla(i, j) {
      const k = kenarBul(i, j); if (k < 0) { q('#kp-n').textContent = 'Bu iki ada aynı hizada değil ya da arada başka ada var.'; ses('bad'); return; }
      const yeni = (K[k] + 1) % 3; if (yeni > 0 && kes[k].some(m => K[m] > 0)) { q('#kp-n').textContent = 'Köprüler birbirini kesemez.'; ses('bad'); return; }
      G.push(K.slice()); K[k] = yeni; ses('tap'); q('#kp-n').textContent = yeni === 0 ? 'Köprü kaldırıldı.' : yeni === 2 ? 'Çift köprü.' : 'Köprü kuruldu.'; ciz(); kontrol(); sakla();
    }
    function kontrol() {
      if (!P.A.every((a, i) => toplam(i) === a.n)) return;
      const n = P.A.length, p = [...Array(n).keys()], f = x => p[x] === x ? x : (p[x] = f(p[x])); P.E.forEach((e, k) => { if (K[k]) p[f(e[0])] = f(e[1]); });
      if (![...Array(n).keys()].every(x => f(x) === f(0))) { q('#kp-n').textContent = 'Sayılar tamam ama bütün adalar tek ağda değil.'; return; }
      bitti = true; clearInterval(saatT); const s = Math.floor((Date.now() - t0) / 1000), sev = P.sev; D.kayit = null; D.coz[sev] = (D.coz[sev] || 0) + 1; if (!D.en[sev] || s < D.en[sev]) D.en[sev] = s;
      if (gunluk) { D.gunO = { g: GN, s }; if (window.Seri) Seri.kaydet('kopruler', GN, { ok: true, b: s < 120 ? 0 : s < 240 ? 1 : s < 420 ? 2 : 3, min: true }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(Math.max(10, ({ kolay: 600, orta: 1500, zor: 3000 })[sev] - s * 2)); ses('win'); try { window.FX && FX.confetti(); } catch (e) { } try { window.Progress && Progress.olay('kopruler_bitti'); } catch (e) { }
      const net = s + ip * 30; if (haftalik) D.hafta = { h: Masa.hafta(), s: Math.min(net, D.hafta && D.hafta.h === Masa.hafta() ? D.hafta.s : 1e9) }; kaydet();
      paylasMetin = `🌉 Köprüler${gunluk ? ' · günün bulmacası #' + (GN + 1) : haftalik ? ' · haftanın bulmacası' : ' · ' + SEV[sev]}: ${mmss(s)}${ip ? `, ${ip} ipucu` : ''}\n`; const pmTohum = P.tohum; paylasMetin = (b => () => b + 'Aynı bulmacayı sen de dene: ' + Meydan.baglanti('kopruler', sev, pmTohum, net))(paylasMetin);
      q('#kp-n').textContent = ''; q('#kp-alt').innerHTML = `<div class="kp-son"><b>🎉 Bütün adalar bağlandı!</b><div>${mmss(s)}${ip ? ` · ${ip} ipucu` : ''}</div>${meydan ? Meydan.sonucKutu(meydan, net) : ''}<div class="s"><button class="ana" data-a="yeni">🎲 Yeni</button><button data-a="paylas">⚔️ Meydan oku</button><button data-a="menu">Menü</button></div><div id="kp-hf"></div></div>`;
      if (haftalik) Meydan.haftaPanel(q('#kp-hf'), 'kopruler', net);
      if (gunluk && window.Seri) q('#kp-alt').appendChild(Seri.panel('kopruler', { etiketler: ['<2 dk', '2–4 dk', '4–7 dk', '7+ dk'], baslik: 'Günün bulmacası', api }));
    }
    /* dokunma: ada → ada (dokun-dokun ya da sürükle) */
    let bas = null;
    const adaAl = e => { const g = e.target.closest && e.target.closest('[data-ada]'); return g ? +g.dataset.ada : -1; };
    kok.addEventListener('pointerdown', e => { if (!P || bitti) return; const i = adaAl(e); if (i < 0) return; bas = { i, x: e.clientX, y: e.clientY }; });
    kok.addEventListener('pointerup', e => {
      if (!P || bitti || !bas) { bas = null; return; } const b0 = bas; bas = null; const dx = e.clientX - b0.x, dy = e.clientY - b0.y;
      if (Math.hypot(dx, dy) > 18) { /* sürükleme: yöndeki ilk komşu */ const a = P.A[b0.i], yat = Math.abs(dx) > Math.abs(dy), sg = Math.sign(yat ? dx : dy);
        let en = -1, ed = 99; P.E.forEach(ed0 => { const j = ed0[0] === b0.i ? ed0[1] : ed0[1] === b0.i ? ed0[0] : -1; if (j < 0) return; const c = P.A[j]; if (yat ? (c.y === a.y && Math.sign(c.x - a.x) === sg) : (c.x === a.x && Math.sign(c.y - a.y) === sg)) { const d = Math.abs(c.x - a.x) + Math.abs(c.y - a.y); if (d < ed) { ed = d; en = j; } } });
        sec = -1; if (en >= 0) bagla(b0.i, en); else ciz(); return; }
      const i = adaAl(e); if (i < 0) return;
      if (sec < 0) { sec = i; ciz(); ses('tap'); q('#kp-n').textContent = 'Şimdi bağlanacak adaya dokun.'; return; }
      if (sec === i) { sec = -1; ciz(); return; } const a = sec; sec = -1; bagla(a, i);
    });
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'sev') { D.sev = b.dataset.v; kaydet(); menu(); } else if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) { api.toast && api.toast('Bugünün bulmacasını çözdün; yarın yenisi gelecek. Serbest oyna!'); } basla(!(D.gunO && D.gunO.g === GN)); }
      else if (a === 'yeni') { D.kayit = null; basla(false); } else if (a === 'hafta') { D.kayit = null; basla(false, null, { sev: 'zor', tohum: Meydan.haftaTohum('kopruler'), hafta: 1 }); } else if (a === 'devam') basla(false, D.kayit); else if (a === 'menu') { sakla(); menu(); }
      else if (a === 'geri') { if (G.length && !bitti) { K = G.pop(); sec = -1; ciz(); ses('click'); } }
      else if (a === 'temizle') { if (!bitti && K.some(x => x)) { G.push(K.slice()); K = K.map(() => 0); sec = -1; ciz(); } }
      else if (a === 'ipucu') { if (bitti) return; const k = P.E.findIndex((e, i) => K[i] !== P.cozum[i]); if (k < 0) return; G.push(K.slice());
        /* yanlış köprüyü düzelt ya da eksik bir köprüyü kur */ K[k] = P.cozum[k]; kes[k].forEach(m => { if (K[m] && P.cozum[m] === 0) K[m] = 0; }); ip++; q('#kp-n').textContent = '💡 Bir köprü düzeltildi.'; ciz(); kontrol(); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: this._p() }) : navigator.clipboard.writeText(this._p()); api.toast && api.toast('Meydan okuma bağlantısı kopyalandı'); } catch (x) { } }
    });
    api.onCleanup(() => { sakla(); clearInterval(saatT); root.classList.remove('kp-mount'); });
    const MY = window.Meydan && Meydan.oku('kopruler'); if (MY && BOY[MY.sev]) basla(false, null, { sev: MY.sev, tohum: MY.tohum, meydan: MY }); else menu();
    if (/[?&]kptest/.test(location.search)) window.__kp = { P: () => P, K: () => K, bagla };
  }
});
})();
