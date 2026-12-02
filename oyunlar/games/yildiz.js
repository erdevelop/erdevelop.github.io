/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Yıldız Savaşı — star battle. Her satırda, her sütunda ve her renkli bölgede tam 1 yıldız (10×10'da 2) olmalı; yıldızlar
   çaprazlar dahil birbirine değemez. Üretici: geçerli yıldız dizilimi + bölgeler yıldızlardan rastgele büyür; çözücü tek çözüm
   bulana kadar bölgeleri değiştirir. Dokun: boş → • (yıldız olamaz işareti) → ★ → boş. Günlük bulmaca: herkese aynı. */
(function () {
'use strict';
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const BOY = { kolay: [6, 1], orta: [8, 1], zor: [10, 2] };
/* çözücü: satır satır, her satıra k yıldız; sütun/bölge sayıları ve komşuluk; en çok `sinir` çözüm */
function coz(n, k, R, sinir) {
  const sut = new Int8Array(n), bol = new Int8Array(n), Y = new Int8Array(n * n); let say = 0, ilk = null;
  const bolKalan = []; /* bölge başına kalan hücre sayısı (satır >= y) erken budama için */
  for (let r = 0; r < n; r++) { bolKalan.push(new Int16Array(n)); }
  for (let y = n - 1; y >= 0; y--) for (let r = 0; r < n; r++) { let c = 0; for (let x = 0; x < n; x++) if (R[y * n + x] === r) c++; bolKalan[r][y] = c + (y + 1 < n ? bolKalan[r][y + 1] : 0); }
  const komsuYok = i => { const x = i % n, y = (i / n) | 0; for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dy && dx >= 0) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && Y[b * n + a]) return false; } return true; };
  function satir(y) {
    if (say >= sinir) return;
    if (y === n) { for (let i = 0; i < n; i++) if (sut[i] !== k || bol[i] !== k) return; say++; if (!ilk) ilk = Y.slice(); return; }
    /* budama: kalan satırlarda her bölge yeterli hücreye sahip mi, sütunlar dolabilir mi */
    for (let r = 0; r < n; r++) { if (bol[r] > k) return; if (bol[r] < k && bolKalan[r][y] === 0) return; }
    for (let c = 0; c < n; c++) if (k - sut[c] > Math.ceil((n - y) / 2)) return;
    sec(y, 0, 0);
  }
  function sec(y, x0, kac) {
    if (kac === k) return satir(y + 1);
    for (let x = x0; x < n; x++) { const i = y * n + x; if (sut[x] >= k || bol[R[i]] >= k || !komsuYok(i)) continue;
      Y[i] = 1; sut[x]++; bol[R[i]]++; sec(y, x + 2, kac + 1); Y[i] = 0; sut[x]--; bol[R[i]]--; if (say >= sinir) return; }
  }
  satir(0);
  return { say, cozum: ilk };
}
function yildizlar(n, k, r) { /* geçerli rastgele dizilim (geri izlemeli) */
  const Y = new Int8Array(n * n), sut = new Int8Array(n);
  const ok = i => { const x = i % n, y = (i / n) | 0; for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy; if ((dy || dx) && a >= 0 && b >= 0 && a < n && Y[b * n + a]) return false; } return true; };
  function satir(y) { if (y === n) return sut.every(v => v === k); const xs = [...Array(n).keys()].sort(() => r() - .5);
    const dene = (j, kac) => { if (kac === k) return satir(y + 1); for (let q = j; q < xs.length; q++) { const x = xs[q], i = y * n + x; if (sut[x] >= k || !ok(i)) continue; Y[i] = 1; sut[x]++; if (dene(q + 1, kac + 1)) return true; Y[i] = 0; sut[x]--; } return false; };
    return dene(0, 0); }
  return satir(0) ? Y : null;
}
function bolgeler(n, k, Y, r) { /* k yıldızlı bölgeler: k=1'de her yıldız bir tohum; k=2'de yakın yıldızları eşle */
  const R = new Int16Array(n * n).fill(-1), Y0 = []; for (let i = 0; i < n * n; i++) if (Y[i]) Y0.push(i);
  if (k === 1) Y0.forEach((i, j) => { R[i] = j; });
  else { const kalan = Y0.slice(); let j = 0; while (kalan.length) { const a = kalan.shift(); let en = 0, ed = 1e9; kalan.forEach((b, q) => { const d = Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0)); if (d < ed) { ed = d; en = q; } }); const b = kalan.splice(en, 1)[0]; R[a] = R[b] = j;
      /* iki yıldızı bağlayan yolu aynı bölgeye kat */ let x = a % n, y = (a / n) | 0; const bx = b % n, by = (b / n) | 0; while (x !== bx || y !== by) { if (x !== bx && (y === by || r() < .5)) x += Math.sign(bx - x); else y += Math.sign(by - y); if (R[y * n + x] < 0) R[y * n + x] = j; } j++; } }
  let bos = R.reduce((s, v) => s + (v < 0), 0);
  while (bos > 0) { const i = (r() * n * n) | 0; if (R[i] >= 0) continue; const x = i % n, y = (i / n) | 0, K = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n && R[b * n + a] >= 0) K.push(R[b * n + a]); }
    if (K.length) { R[i] = K[(r() * K.length) | 0]; bos--; } }
  return R;
}
function bagliMi(n, R, reg) { let bas = -1, top = 0; for (let i = 0; i < n * n; i++) if (R[i] === reg) { top++; if (bas < 0) bas = i; } if (!top) return false; const g = new Set([bas]), q = [bas];
  while (q.length) { const i = q.pop(), x = i % n, y = (i / n) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, j = b * n + a; if (a >= 0 && b >= 0 && a < n && b < n && R[j] === reg && !g.has(j)) { g.add(j); q.push(j); } } } return g.size === top; }
function uret(sev, tohum) {
  const [n, k] = BOY[sev], r = rng(tohum);
  for (let den = 0; den < 60; den++) {
    const Y = yildizlar(n, k, r); if (!Y) continue; const R = bolgeler(n, k, Y, r); if (![...Array(n).keys()].every(g => bagliMi(n, R, g) && bolgeYildiz(n, R, Y, g) === k)) continue;
    /* tek çözüm olana dek: başka çözümdeki bir yıldızın hücresini komşu bölgeye kaydır (gerçek çözümü bozmadan) */
    for (let adim = 0; adim < 120; adim++) {
      const S = coz(n, k, R, 2); if (S.say === 1) return { n, k, R: Array.from(R), cozum: Array.from(S.cozum) };
      if (S.say === 0) break;
      const alt = coz2(n, k, R, Y); if (!alt) break;
      const fark = []; for (let i = 0; i < n * n; i++) if (alt[i] && !Y[i]) fark.push(i);
      let degisti = false;
      for (const i of fark.sort(() => r() - .5)) { const x = i % n, y = (i / n) | 0, K = [];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n && R[b * n + a] !== R[i]) K.push(R[b * n + a]); }
        for (const yeni of K.sort(() => r() - .5)) { const eski = R[i]; R[i] = yeni; if (bagliMi(n, R, eski) && bolgeYildiz(n, R, Y, eski) === k && bolgeYildiz(n, R, Y, yeni) === k) { degisti = true; break; } R[i] = eski; }
        if (degisti) break; }
      if (!degisti) break;
    }
  }
  return null;
}
function bolgeYildiz(n, R, Y, reg) { let s = 0; for (let i = 0; i < n * n; i++) if (R[i] === reg && Y[i]) s++; return s; }
function coz2(n, k, R, Y) { /* Y'den farklı bir çözüm */ const S = cozHepsi(n, k, R, 3); return S.find(c => c.some((v, i) => v !== Y[i])) || null; }
function cozHepsi(n, k, R, sinir) { const L = []; /* coz gibi, ama çözümleri toplar */
  const sut = new Int8Array(n), bol = new Int8Array(n), Y = new Int8Array(n * n);
  const komsuYok = i => { const x = i % n, y = (i / n) | 0; for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dy && dx >= 0) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && Y[b * n + a]) return false; } return true; };
  const satir = y => { if (L.length >= sinir) return; if (y === n) { for (let i = 0; i < n; i++) if (sut[i] !== k || bol[i] !== k) return; L.push(Y.slice()); return; } for (let r = 0; r < n; r++) if (bol[r] > k) return; sec(y, 0, 0); };
  const sec = (y, x0, kac) => { if (kac === k) return satir(y + 1); for (let x = x0; x < n; x++) { const i = y * n + x; if (sut[x] >= k || bol[R[i]] >= k || !komsuYok(i)) continue; Y[i] = 1; sut[x]++; bol[R[i]]++; sec(y, x + 2, kac + 1); Y[i] = 0; sut[x]--; bol[R[i]]--; if (L.length >= sinir) return; } };
  satir(0); return L; }
if (typeof module !== 'undefined' && module.exports) { module.exports = { uret, coz }; return; }
if (!window.registerGame) return;
const PAL = ['#fecaca', '#fed7aa', '#fef08a', '#d9f99d', '#bbf7d0', '#a5f3fc', '#bfdbfe', '#ddd6fe', '#fbcfe8', '#e7e5e4'];
const CSS = `
.ys-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.ys{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.ys-ust{display:flex;gap:5px;align-items:center}.ys-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.ys-ust .say{flex:1;text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft)}
.ys-t{display:grid;border:3px solid #1f2937;border-radius:10px;overflow:hidden;touch-action:manipulation;aspect-ratio:1}
.ys-t i{position:relative;display:grid;place-items:center;font-style:normal;font-weight:900;color:#1f2937;cursor:pointer;box-shadow:inset 0 0 0 .5px rgba(31,41,55,.18)}
.ys-t i.bt{border-top:2.500px solid #1f2937}.ys-t i.bl{border-left:2.500px solid #1f2937}
.ys-t i .st{font-size:min(7vw,34px);line-height:1;color:#b45309;text-shadow:0 1px 0 #fff}.ys-t i .no{font-size:min(4vw,18px);opacity:.55}
.ys-t i.hata .st{color:#dc2626;animation:ysH .5s ease-in-out 2}@keyframes ysH{50%{transform:scale(1.25)}}
.ys-not{text-align:center;font-size:12.5px;font-weight:700;color:var(--ink-soft);min-height:18px}
.ys-menu{display:flex;flex-direction:column;gap:9px;width:min(420px,100%);margin:0 auto}.ys-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.ys-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.ys-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.ys-menu button.ana{background:var(--accent);color:#fff}.ys-menu .sat{display:flex;gap:6px}.ys-menu .sat button{flex:1;font-size:13px;padding:11px 4px}.ys-menu .sat button.on{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
.ys-son{display:flex;flex-direction:column;gap:8px;text-align:center}.ys-son b{font-size:20px}.ys-son .s{display:flex;gap:6px}.ys-son .s button{flex:1;padding:11px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.ys-son .s button.ana{background:var(--accent);color:#fff}
`;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const SEV = { kolay: 'Kolay 6×6', orta: 'Orta 8×8', zor: 'Zor 10×10 ★★' };
registerGame({
  id: 'yildiz', title: 'Yıldız Savaşı', category: 'Bulmaca', noRestart: true, gunluk: true,
  tags: 'yıldız savaşı star battle yıldız yerleştirme bölge bulmaca mantık günlük',
  aciklama: 'Her satıra, sütuna ve renkli bölgeye bir yıldız yerleştir; yıldızlar çapraz bile olsa birbirine değmesin. Her bulmacanın tek çözümü var.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="80" height="80" rx="8" fill="#fef08a" stroke="#1f2937" stroke-width="3"/><path d="M5 45h40v40" fill="#bfdbfe"/><path d="M45 5h40v30H65v20H45z" fill="#fbcfe8"/><path d="M45 45h40v40H45z" fill="#bbf7d0"/><path d="M5 45h40v40M45 5v50h40M65 35v20" fill="none" stroke="#1f2937" stroke-width="2.500"/>' + [[25, 25], [65, 70], [25, 65], [70, 20]].map(([x, y]) => `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" fill="#b45309">★</text>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 7.500l1.300 2.700 3 .4-2.200 2 .6 3-2.700-1.500-2.700 1.500.6-3-2.200-2 3-.4z"/></svg>',
  shareText() { return (this._p && this._p()) || 'Yıldız Savaşı'; },
  render(root, api) {
    if (!document.getElementById('ys-css')) { const s = document.createElement('style'); s.id = 'ys-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ys-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, sev: 'orta', coz: {}, en: {}, gunB: -1, gunO: null, kayit: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'ys'; root.append(kok); const q = s => kok.querySelector(s);
    const GN = gun();
    let P = null, M = [], G = [], t0 = 0, saatT = 0, gunluk = false, bitti = false, paylasMetin = '', ipucu = 0, haftalik = false, meydan = null;
    this._p = () => typeof paylasMetin === 'function' ? paylasMetin() : paylasMetin;
    function menu() {
      clearInterval(saatT); P = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="ys-menu"><h2>⭐ Yıldız Savaşı</h2><p>Her satıra, her sütuna ve her renkli bölgeye bir yıldız koy (10×10'da ikişer). Yıldızlar çapraz dahil hiçbir yönden birbirine değemez.</p>
        ${D.kayit ? '<button class="ana" data-a="devam">▶ Kaldığın yerden devam</button>' : ''}
        <button class="${D.kayit ? '' : 'ana'}" data-a="gunluk">📅 Günün bulmacası (8×8)${g ? ' ✓ ' + mmss(D.gunO.s) : ''}</button>
        <button data-a="hafta">🏆 Haftanın bulmacası (10×10)${D.hafta && D.hafta.h === (window.Masa && Masa.hafta ? Masa.hafta() : '') ? ' · senin süren ' + mmss(D.hafta.s) : ''}</button>
        <div class="sat">${Object.keys(SEV).map(k => `<button data-a="sev" data-v="${k}" class="${D.sev === k ? 'on' : ''}">${SEV[k]}${D.en[k] ? `<br><small>en iyi ${mmss(D.en[k])}</small>` : ''}</button>`).join('')}</div>
        <button data-a="yeni">🎲 Yeni bulmaca</button></div>`;
    }
    function basla(g, eski, oz) {
      gunluk = g; bitti = false; G = []; ipucu = 0; haftalik = !!(oz && oz.hafta) || !!(eski && eski.hf); meydan = oz && oz.meydan || null;
      const sev = oz ? oz.sev : eski ? eski.sev : g ? 'orta' : D.sev, tohum = oz ? oz.tohum : eski ? eski.tohum : g ? 47000 + GN * 23 : (Math.random() * 2 ** 31) | 0;
      kok.innerHTML = '<p style="text-align:center;font-weight:700;color:var(--ink-soft)">Bulmaca hazırlanıyor…</p>';
      setTimeout(() => {
        P = null; for (let i = 0; i < 30 && !P; i++) P = uret(sev, tohum + i * 7919); if (!P) { kok.innerHTML = '<p>Bulmaca üretilemedi.</p>'; return; }
        P.sev = sev; P.tohum = tohum; M = eski ? eski.M.slice() : Array(P.n * P.n).fill(0); t0 = Date.now() - (eski ? eski.t * 1000 : 0); if (eski) { gunluk = eski.g === GN; ipucu = eski.ip || 0; }
        kok.innerHTML = `<div class="ys-ust"><button data-a="menu">☰</button><div class="say"><b id="ys-s">0:00</b> · ${SEV[sev]}${gunluk ? ' · günün' : haftalik ? ' · haftanın' : ''}</div><button data-a="geri">↶ Geri</button></div>
          <div class="ys-t" id="ys-t" style="grid-template-columns:repeat(${P.n},1fr)"></div>${meydan ? `<div class="ys-not" style="color:var(--ink);font-size:14px">⚔️ ${(meydan.ad || 'Arkadaşın').replace(/[<>&]/g, '')} bu bulmacayı ${mmss(meydan.sure)} sürede çözdü. Yenebilir misin?</div>` : ''}<div class="ys-not" id="ys-n">Dokun: • işaret → ★ yıldız → boş</div>
          <div class="ys-ust"><button data-a="oto" style="flex:1">• Komşuları işaretle</button><button data-a="ipucu" style="flex:1">💡 İpucu</button></div><div id="ys-alt"></div>`;
        ciz(); clearInterval(saatT); saatT = setInterval(sure, 1000); sure(); ses('click');
      }, 30);
    }
    function sure() { const e = q('#ys-s'); if (e) e.textContent = mmss(Math.floor((Date.now() - t0) / 1000)); if (P && !bitti && Math.floor((Date.now() - t0) / 1000) % 5 === 0) sakla(); }
    function sakla() { if (!P || bitti) return; D.kayit = { sev: P.sev, tohum: P.tohum, M, t: Math.floor((Date.now() - t0) / 1000), g: gunluk ? GN : -1, ip: ipucu, hf: haftalik && P.tohum === Meydan.haftaTohum('yildiz') ? 1 : 0 }; kaydet(); }
    function hatalar() { const n = P.n, k = P.k, H = new Set(), Y = []; for (let i = 0; i < n * n; i++) if (M[i] === 2) Y.push(i);
      for (const a of Y) for (const b of Y) if (a < b && Math.abs(a % n - b % n) <= 1 && Math.abs(((a / n) | 0) - ((b / n) | 0)) <= 1) { H.add(a); H.add(b); }
      for (let j = 0; j < n; j++) { const r = Y.filter(i => ((i / n) | 0) === j), c = Y.filter(i => i % n === j), g = Y.filter(i => P.R[i] === j); [r, c, g].forEach(L => { if (L.length > k) L.forEach(i => H.add(i)); }); }
      return H; }
    function ciz() {
      const t = q('#ys-t'); if (!t || !P) return; const n = P.n, H = hatalar();
      t.innerHTML = P.R.map((r, i) => { const x = i % n, y = (i / n) | 0;
        return `<i data-i="${i}" style="background:${PAL[r % PAL.length]}" class="${y > 0 && P.R[i - n] !== r ? 'bt' : ''} ${x > 0 && P.R[i - 1] !== r ? 'bl' : ''} ${H.has(i) ? 'hata' : ''}">${M[i] === 2 ? '<span class="st">★</span>' : M[i] === 1 ? '<span class="no">•</span>' : ''}</i>`; }).join('');
      const ys = M.filter(v => v === 2).length; q('#ys-n').textContent = H.size ? 'Kırmızı yıldızlar kurala uymuyor.' : `${ys}/${n * P.k} yıldız`;
    }
    function kontrol() { if (M.some((v, i) => (v === 2) !== !!P.cozum[i])) return;
      bitti = true; clearInterval(saatT); const s = Math.floor((Date.now() - t0) / 1000), sev = P.sev; D.kayit = null; D.coz[sev] = (D.coz[sev] || 0) + 1; if (!ipucu && (!D.en[sev] || s < D.en[sev])) D.en[sev] = s;
      if (gunluk) { D.gunO = { g: GN, s }; if (window.Seri) Seri.kaydet('yildiz', GN, { ok: true, b: s < 120 ? 0 : s < 300 ? 1 : s < 600 ? 2 : 3, min: true }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(Math.max(10, ({ kolay: 500, orta: 1500, zor: 4000 })[sev] - s * 2 - ipucu * 100)); ses('win'); try { window.FX && FX.confetti(); } catch (e) { } try { window.Progress && Progress.olay('yildiz_bitti'); } catch (e) { }
      const net = s + ipucu * 30; if (haftalik) D.hafta = { h: Masa.hafta(), s: Math.min(net, D.hafta && D.hafta.h === Masa.hafta() ? D.hafta.s : 1e9) }; kaydet();
      paylasMetin = `⭐ Yıldız Savaşı${gunluk ? ' · günün bulmacası #' + (GN + 1) : haftalik ? ' · haftanın bulmacası' : ' · ' + SEV[sev]}: ${mmss(s)}${ipucu ? `, ${ipucu} ipucu` : ''}\n`; const pmTohum = P.tohum; paylasMetin = (b => () => b + 'Aynı bulmacayı sen de dene: ' + Meydan.baglanti('yildiz', sev, pmTohum, net))(paylasMetin);
      q('#ys-n').textContent = ''; q('#ys-alt').innerHTML = `<div class="ys-son"><b>🎉 Bütün yıldızlar yerinde!</b><div>${mmss(s)}${ipucu ? ` · ${ipucu} ipucu` : ''}</div>${meydan ? Meydan.sonucKutu(meydan, net) : ''}<div class="s"><button class="ana" data-a="yeni">🎲 Yeni</button><button data-a="paylas">⚔️ Meydan oku</button><button data-a="menu">Menü</button></div><div id="ys-hf"></div></div>`;
      if (haftalik) Meydan.haftaPanel(q('#ys-hf'), 'yildiz', net);
      if (gunluk && window.Seri) q('#ys-alt').appendChild(Seri.panel('yildiz', { etiketler: ['<2 dk', '2–5 dk', '5–10 dk', '10+ dk'], baslik: 'Günün bulmacası', api }));
    }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]');
      if (b) { const a = b.dataset.a;
        if (a === 'sev') { D.sev = b.dataset.v; kaydet(); menu(); } else if (a === 'gunluk') { const yap = !(D.gunO && D.gunO.g === GN); if (!yap) api.toast && api.toast('Bugünün bulmacasını çözdün; serbest oyna!'); basla(yap); }
        else if (a === 'yeni') { D.kayit = null; basla(false); } else if (a === 'hafta') { D.kayit = null; basla(false, null, { sev: 'zor', tohum: Meydan.haftaTohum('yildiz'), hafta: 1 }); } else if (a === 'devam') basla(false, D.kayit); else if (a === 'menu') { sakla(); menu(); }
        else if (a === 'geri') { if (G.length && !bitti) { M = G.pop(); ciz(); ses('click'); } }
        else if (a === 'oto') { if (bitti) return; G.push(M.slice()); const n = P.n; M.forEach((v, i) => { if (v !== 2) return; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = i % n + dx, y = ((i / n) | 0) + dy; if (x >= 0 && y >= 0 && x < n && y < n && M[y * n + x] === 0) M[y * n + x] = 1; } }); ciz(); }
        else if (a === 'ipucu') { if (bitti) return; const n = P.n; let i = M.findIndex((v, j) => v === 2 && !P.cozum[j]); if (i < 0) i = P.cozum.findIndex((v, j) => v && M[j] !== 2); if (i < 0) return; G.push(M.slice()); M[i] = P.cozum[i] ? 2 : 1; ipucu++; ciz(); const el = q(`[data-i="${i}"]`); if (el) el.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 500); kontrol(); }
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: this._p() }) : navigator.clipboard.writeText(this._p()); api.toast && api.toast('Meydan okuma bağlantısı kopyalandı'); } catch (x) { } }
        return; }
      const c = e.target.closest('.ys-t i'); if (!c || !P || bitti) return; const i = +c.dataset.i; G.push(M.slice()); M[i] = (M[i] + 1) % 3; ses(M[i] === 2 ? 'click' : 'tap'); ciz(); sakla(); kontrol();
    });
    api.onCleanup(() => { sakla(); clearInterval(saatT); root.classList.remove('ys-mount'); });
    const MY = window.Meydan && Meydan.oku('yildiz'); if (MY && BOY[MY.sev]) basla(false, null, { sev: MY.sev, tohum: MY.tohum, meydan: MY }); else menu();
    if (/[?&]ystest/.test(location.search)) window.__ys = { P: () => P, M: () => M };
  }
});
})();
