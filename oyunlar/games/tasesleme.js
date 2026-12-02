/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Taş Eşleme — mahjong solitaire. Üst üste dizilmiş taşlardan serbest olan iki aynı taşı eşleştirip kaldır.
   Serbest taş: üstünde taş yok ve sağı ya da solu boş. Her dağıtım çözülebilir: dizilim, tam masadan geriye doğru
   serbest çiftler seçilerek kurulur. Karıştır, ipucu, geri al; üç dizilim; günün dağıtımı. Telefona göre dikey dizilimler. */
(function () {
'use strict';
const SEK = ['🍎', '🍊', '🍋', '🍉', '🍇', '🍓', '🍒', '🥝', '🌸', '🌻', '🌷', '🍀', '🍁', '🌙', '⭐', '☀️', '❄️', '🔥', '💧', '⚡', '🌈', '🐟', '🐢', '🦋', '🐞', '🐝', '🐱', '🐶', '🦊', '🐼', '🐸', '🎈', '🎁', '🔔', '💎', '🍄'];
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
/* dizilimler: yarım birimle (x, y, z); taş 2×2 yarım birim kaplar */
function blok(L, z, x0, y0, en, boy, atla) { for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) if (!(atla && atla(i, j))) L.push([x0 + i * 2, y0 + j * 2, z]); }
const DIZ = {
  kolay: { ad: 'Kolay · Piramit', L: (() => { const L = []; blok(L, 0, 0, 0, 6, 5); blok(L, 1, 2, 2, 4, 3, (i, j) => j === 1 && (i === 0 || i === 3)); blok(L, 2, 3, 3, 3, 2, (i, j) => i === 1 && j === 1); blok(L, 3, 5, 4, 1, 1); return L; })() },
  orta: { ad: 'Orta · Kale', L: (() => { const L = []; blok(L, 0, 0, 0, 8, 8, (i, j) => (i === 0 || i === 7) && (j === 0 || j === 7)); blok(L, 1, 2, 2, 6, 6, (i, j) => (i === 0 || i === 5) && (j === 0 || j === 5)); blok(L, 2, 4, 4, 4, 4); blok(L, 3, 6, 6, 2, 2); return L; })() },
  zor: { ad: 'Zor · Kule', L: (() => { const L = []; blok(L, 0, 0, 0, 8, 10, (i, j) => (j === 0 || j === 9) && (i === 0 || i === 7)); blok(L, 1, 1, 2, 7, 8, (i, j) => (j === 0 || j === 7) && (i === 0 || i === 6)); blok(L, 2, 2, 4, 6, 6, (i, j) => (j === 0 || j === 5) && (i === 0 || i === 5)); blok(L, 3, 4, 6, 4, 4); blok(L, 4, 6, 8, 2, 2); blok(L, 5, 7, 9, 1, 1); L.push([-2, 9, 0], [16, 9, 0]); return L; })() }
};
/* tam çift sayıya getir */
for (const k in DIZ) { const L = DIZ[k].L; if (L.length % 2) L.splice(L.findIndex(p => p[2] === 0 && p[1] === 0), 1); }
/* S: { P: [[x,y,z]], T: [tür | -1 (alındı)] } */
function ustte(P, T, a) { const [x, y, z] = P[a]; for (let b = 0; b < P.length; b++) if (T[b] >= 0 && P[b][2] === z + 1 && Math.abs(P[b][0] - x) < 2 && Math.abs(P[b][1] - y) < 2) return true; return false; }
function yan(P, T, a, d) { const [x, y, z] = P[a]; for (let b = 0; b < P.length; b++) if (T[b] >= 0 && P[b][2] === z && P[b][0] === x + 2 * d && Math.abs(P[b][1] - y) < 2) return true; return false; }
function serbest(P, T, a) { return T[a] >= 0 && !ustte(P, T, a) && (!yan(P, T, a, -1) || !yan(P, T, a, 1)); }
/* çözülebilir türler ata: verilen konumlarda (aktif=true), tam durumdan geriye serbest çiftler sökülür */
function ata(P, aktif, r) {
  for (let deneme = 0; deneme < 300; deneme++) {
    const T = P.map((p, i) => aktif[i] ? 0 : -1), cift = []; let ok = true;
    while (T.some(t => t >= 0)) {
      const F = []; for (let i = 0; i < P.length; i++) if (T[i] >= 0 && serbest(P, T, i)) F.push(i);
      if (F.length < 2) { ok = false; break; }
      /* üst katlardan ve kenarlardan sökmeyi tercih et: daha doğal dağıtım */
      const a = F.splice((r() * F.length) | 0, 1)[0]; T[a] = -1;
      const F2 = F.filter(i => serbest(P, T, i)); if (!F2.length) { ok = false; break; }
      const b = F2[(r() * F2.length) | 0]; T[b] = -1; cift.push([a, b]);
    }
    if (ok) return cift;
  }
  return null;
}
function dagit(dz, tohum) { const P = DIZ[dz].L, r = rng(tohum), tur = Math.min(SEK.length, Math.max(12, Math.round(P.length / 4))), cift = ata(P, P.map(() => true), r);
  const turler = cift.map((c, i) => Math.floor(i / 2) % tur); for (let i = turler.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0;[turler[i], turler[j]] = [turler[j], turler[i]]; }
  const T = P.map(() => -1); cift.forEach(([a, b], i) => { T[a] = T[b] = turler[i]; }); return { dz, P, T }; }
function hamleler(S) { const F = []; for (let i = 0; i < S.P.length; i++) if (serbest(S.P, S.T, i)) F.push(i); const H = []; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) if (S.T[F[i]] === S.T[F[j]]) H.push([F[i], F[j]]); return H; }
if (typeof module !== 'undefined' && module.exports) { module.exports = { DIZ, dagit, hamleler, serbest, ata, rng }; return; }
if (!window.registerGame) return;
const CSS = `
.te-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.te{width:min(640px,100%);margin:0 auto;display:flex;flex-direction:column;gap:6px;-webkit-user-select:none;user-select:none}
.te-ust{display:flex;gap:5px;align-items:center}.te-ust button{padding:8px 10px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.te-ust .say{flex:1;text-align:center;font-weight:800;font-size:12.5px;color:var(--ink-soft);line-height:1.25}
.te-masa{position:relative;border-radius:16px;background:radial-gradient(circle at 50% 30%,#3c8d6b,#24614a);box-shadow:inset 0 0 40px rgba(0,0,0,.25);overflow:hidden;touch-action:manipulation}
.te-t{position:absolute;border-radius:16%/13%;background:linear-gradient(160deg,#fffdf5,#f1e8cf);box-shadow:3px 4px 0 #c9b88d,4px 6px 4px rgba(0,0,0,.28);display:grid;place-items:center;cursor:pointer;transition:opacity .25s,transform .25s,filter .2s;line-height:1}
.te-t.kap{filter:brightness(.72) saturate(.7)}
.te-t.sec{background:linear-gradient(160deg,#fff4b0,#ffd84a);box-shadow:3px 4px 0 #c79d1c,0 0 0 3px #ffb703,4px 6px 8px rgba(0,0,0,.3)}
.te-t.ip{animation:teIp .45s ease-in-out 4 alternate}@keyframes teIp{to{box-shadow:3px 4px 0 #c9b88d,0 0 0 4px #4ade80,0 0 18px #4ade80}}
.te-t.git{opacity:0;transform:scale(.6) translateY(-20px);pointer-events:none}
.te-t.sal{animation:teSal .3s}@keyframes teSal{25%{margin-left:-4px}75%{margin-left:4px}}
.te-alt{display:flex;gap:6px}.te-alt button{flex:1;padding:11px 4px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13.5px;color:var(--ink)}
.te-menu{display:flex;flex-direction:column;gap:9px;width:min(420px,100%);margin:0 auto}.te-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.te-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.te-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.te-menu button.ana{background:var(--accent);color:#fff}.te-menu .sat{display:flex;gap:6px}.te-menu .sat button{flex:1;font-size:13px;padding:11px 4px}.te-menu .sat button.on{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
.te-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,40,30,.55);z-index:900}.te-son>div{background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px;text-align:center;width:min(300px,86%)}.te-son h3{margin:0;font-size:22px}.te-son p{margin:0;font-weight:700;color:var(--ink-soft)}.te-son button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.te-son button.ana{background:var(--accent);color:#fff}
`;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
registerGame({
  id: 'tasesleme', title: 'Taş Eşleme', category: 'Bulmaca', noRestart: true, gunluk: true,
  tags: 'taş eşleme mahjong mahjongg solitaire eşleştirme çift bulmaca günlük',
  aciklama: 'Üst üste dizilmiş taşlardan serbest olan iki aynısını eşleştir, masayı temizle. Her dağıtım çözülebilir; üç dizilim, karıştır, ipucu.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#2f7d5b"/>' + [[12, 40, '#fff'], [32, 40, '#fff'], [52, 40, '#fff'], [22, 22, '#fff'], [42, 22, '#ffd84a']].map(([x, y, f]) => `<rect x="${x + 2}" y="${y + 3}" width="20" height="26" rx="3" fill="#c9b88d"/><rect x="${x}" y="${y}" width="20" height="26" rx="3" fill="${f}"/>`).join('') + '<text x="20" y="58" font-size="12">🌸</text><text x="40" y="58" font-size="12">🍀</text><text x="60" y="58" font-size="12">🌸</text><text x="30" y="40" font-size="12">⭐</text><text x="50" y="40" font-size="12">⭐</text></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="8" height="11" rx="1.500"/><rect x="13" y="8" width="8" height="11" rx="1.500"/><rect x="8" y="3" width="8" height="11" rx="1.500" fill="var(--card,#fff)"/></svg>',
  shareText() { return (this._p && this._p()) || 'Taş Eşleme'; },
  render(root, api) {
    if (!document.getElementById('te-css')) { const s = document.createElement('style'); s.id = 'te-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('te-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, dz: 'orta', soluk: true, coz: {}, en: {}, gunB: -1, gunO: null, kayit: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'te' }); root.append(kok); const q = s => kok.querySelector(s);
    const GN = gun();
    let S = null, G = [], sec = -1, t0 = 0, saatT = 0, gunluk = false, bitti = false, kar = 0, paylasMetin = '', tohum = 0, meydan = null;
    this._p = () => paylasMetin;
    function menu() {
      clearInterval(saatT); S = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="te-menu"><h2>🀄 Taş Eşleme</h2><p>Serbest iki aynı taşı eşleştir: üstü kapalı olmayan ve sağı ya da solu boş olan taşlar serbesttir. Masayı tamamen temizle!</p>
        <div class="sat">${Object.entries(DIZ).map(([k, v]) => `<button data-a="dz" data-v="${k}" class="${D.dz === k ? 'on' : ''}">${v.ad.split(' · ')[0]}<br><small>${v.L.length} taş</small></button>`).join('')}</div>
        ${D.kayit ? '<button class="ana" data-a="devam">▶ Kaldığın yerden devam</button>' : ''}
        <button class="${D.kayit ? '' : 'ana'}" data-a="gunluk">📅 Günün dağıtımı (Orta)${g ? ' ✓ ' + mmss(D.gunO.s) : ''}</button><button data-a="yeni">🎲 Yeni dağıtım: ${DIZ[D.dz].ad}</button>
        <button data-a="soluk">${D.soluk ? '☑' : '☐'} Kilitli taşları soluk göster</button>
        ${Object.keys(D.en).length ? `<p>En iyi süreler: ${Object.entries(D.en).map(([k, s]) => DIZ[k].ad.split(' · ')[0] + ' ' + mmss(s)).join(' · ')}</p>` : ''}</div>`;
    }
    function basla(g, eski, oz) {
      gunluk = g; bitti = false; sec = -1; G = []; kar = 0; meydan = oz || null;
      if (eski) { S = { dz: eski.dz, P: DIZ[eski.dz].L, T: eski.T }; t0 = Date.now() - eski.t * 1000; gunluk = eski.g === GN; kar = eski.kar || 0; tohum = eski.tohum || 0; }
      else { tohum = oz ? oz.tohum : g ? 77000 + GN * 131 : (Math.random() * 2 ** 31) | 0; S = dagit(oz ? oz.sev : g ? 'orta' : D.dz, tohum); t0 = Date.now(); }
      kok.innerHTML = `<div class="te-ust"><button data-a="menu">☰</button><div class="say"><b id="te-s">0:00</b> · <span id="te-k"></span><br><span id="te-h"></span></div><button data-a="geri">↶ Geri</button></div>${meydan ? `<div style="text-align:center;font-weight:800;font-size:13.5px">⚔️ ${(meydan.ad || 'Arkadaşın').replace(/[<>&]/g, '')} bu dağıtımı ${mmss(meydan.sure)} sürede bitirdi. Yenebilir misin?</div>` : ''}<div class="te-masa" id="te-m"></div>
        <div class="te-alt"><button data-a="ipucu">💡 İpucu</button><button data-a="kar">🔀 Karıştır</button></div>`;
      ciz(true); clearInterval(saatT); saatT = setInterval(sure, 1000); sure(); ses('click');
    }
    function sure() { const s = Math.floor((Date.now() - t0) / 1000), e = q('#te-s'); if (e) e.textContent = mmss(s); if (S && !bitti && s % 5 === 0) sakla(); }
    function sakla() { if (!S || bitti) return; D.kayit = { dz: S.dz, T: S.T, t: Math.floor((Date.now() - t0) / 1000), g: gunluk ? GN : -1, kar, tohum }; kaydet(); }
    let el = [];
    function ciz(yeni) {
      const m = q('#te-m'); if (!m) return; const P = S.P;
      const minX = Math.min(...P.map(p => p[0])), maxX = Math.max(...P.map(p => p[0])) + 2, minY = Math.min(...P.map(p => p[1])), maxY = Math.max(...P.map(p => p[1])) + 2, mz = Math.max(...P.map(p => p[2]));
      const W = m.clientWidth || kok.clientWidth, alanH = Math.max(320, innerHeight - m.getBoundingClientRect().top - 80);
      const kx = 3.5, ky = 4.5; /* kat başına kaydırma (px) */
      const u = Math.min((W - 16 - mz * kx) / (maxX - minX), (alanH - 16 - mz * ky) / ((maxY - minY) * 1.3)), tw = u * 2 - 2, th = u * 2.6 - 2;
      const ox = (W - (maxX - minX) * u - mz * kx) / 2 + mz * kx, oy = 8 + mz * ky;
      m.style.height = Math.ceil((maxY - minY) * u * 1.3 + 16 + mz * ky + 6) + 'px';
      if (yeni) { m.innerHTML = ''; el = P.map((p, i) => { const d = document.createElement('div'); d.className = 'te-t'; d.dataset.i = i; m.appendChild(d); return d; }); }
      P.forEach(([x, y, z], i) => { const d = el[i]; Object.assign(d.style, { left: (ox + (x - minX) * u - z * kx) + 'px', top: (oy + (y - minY) * u * 1.3 - z * ky) + 'px', width: tw + 'px', height: th + 'px', fontSize: (tw * .62) + 'px', zIndex: z * 1000 + y * 20 + x + 50 });
        if (S.T[i] < 0) { d.classList.add('git'); return; } d.classList.remove('git'); if (d._t !== S.T[i]) { d._t = S.T[i]; d.textContent = SEK[S.T[i]]; }
        d.classList.toggle('kap', D.soluk && !serbest(P, S.T, i)); d.classList.toggle('sec', i === sec); });
      const kalan = S.T.filter(t => t >= 0).length, H = hamleler(S).length; q('#te-k').textContent = `${kalan} taş kaldı`; q('#te-h').textContent = kalan ? `${H} eşleşme açık` : '';
      if (kalan && !H && !bitti) setTimeout(() => { if (S && !hamleler(S).length) api.toast && api.toast('Açık eşleşme kalmadı: 🔀 Karıştır ya da ↶ Geri al'); }, 400);
    }
    function karistirYap() {
      if (!S || bitti) return; const r = rng((Math.random() * 2 ** 31) | 0), aktif = S.T.map(t => t >= 0);
      /* eldeki türleri koruyarak çözülebilir yeniden dağıtım: ata() eşleşme sırasını üretir, sonra eldeki çiftler dağıtılır */
      const say = {}; S.T.forEach(t => { if (t >= 0) say[t] = (say[t] || 0) + 1; }); const ciftTur = []; for (const t in say) for (let k = 0; k < say[t] / 2; k++) ciftTur.push(+t);
      const Y = ata(S.P, aktif, r); if (!Y) { api.toast && api.toast('Karıştırılamadı'); return; }
      for (let i = ciftTur.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0;[ciftTur[i], ciftTur[j]] = [ciftTur[j], ciftTur[i]]; }
      G.push(JSON.stringify(S.T)); Y.forEach((ix, n) => ix.forEach(i => { S.T[i] = ciftTur[n]; }));
      sec = -1; kar++; ciz(); ses('click'); sakla();
    }
    function kazan() {
      bitti = true; clearInterval(saatT); const s = Math.floor((Date.now() - t0) / 1000), dz = S.dz; D.kayit = null; D.coz[dz] = (D.coz[dz] || 0) + 1; if (!D.en[dz] || s < D.en[dz]) D.en[dz] = s;
      if (gunluk) { D.gunO = { g: GN, s }; if (window.Seri) Seri.kaydet('tasesleme', GN, { ok: true, b: s < 240 ? 0 : s < 420 ? 1 : s < 600 ? 2 : 3, min: true }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); api.submitScore(Math.max(10, S.P.length * 25 - s - kar * 40)); ses('win'); try { window.FX && FX.confetti(); } catch (e) { } try { window.Progress && Progress.olay('tasesleme_bitti'); } catch (e) { }
      paylasMetin = `🀄 Taş Eşleme${gunluk ? ' · günün dağıtımı #' + (GN + 1) : ' · ' + DIZ[dz].ad}: ${mmss(s)}${kar ? `, ${kar} karıştırma` : ''}\n${tohum ? 'Aynı dağıtımı sen de dene: ' + Meydan.baglanti('tasesleme', dz, tohum, s) : 'erdevelop.com/oyunlar/#o/tasesleme'}`;
      const p = document.createElement('div'); p.className = 'te-son'; p.innerHTML = `<div><h3>🎉 Masa temiz!</h3><p>${mmss(s)}${kar ? ` · ${kar} karıştırma` : ''}</p>${meydan ? Meydan.sonucKutu(meydan, s) : ''}<button class="ana" data-a="yeni">🎲 Yeni dağıtım</button><button data-a="paylas">${tohum ? '⚔️ Meydan oku' : 'Paylaş'}</button><button data-a="menu">Menü</button></div>`; q('#te-m').appendChild(p);
    }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]');
      if (b) { const a = b.dataset.a;
        if (a === 'dz') { D.dz = b.dataset.v; kaydet(); menu(); } else if (a === 'soluk') { D.soluk = !D.soluk; kaydet(); menu(); }
        else if (a === 'menu') { sakla(); menu(); } else if (a === 'gunluk') basla(true); else if (a === 'yeni') { D.kayit = null; basla(false); } else if (a === 'devam') basla(false, D.kayit);
        else if (a === 'geri') { if (G.length && !bitti) { S.T = JSON.parse(G.pop()); sec = -1; ciz(); ses('click'); } }
        else if (a === 'kar') karistirYap();
        else if (a === 'ipucu') { const H = hamleler(S); if (!H.length) { api.toast && api.toast('Açık eşleşme yok: karıştır'); return; } const h = H[(Math.random() * H.length) | 0]; h.forEach(i => { el[i].classList.remove('ip'); void el[i].offsetWidth; el[i].classList.add('ip'); }); }
        else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
        return; }
      const t = e.target.closest('.te-t'); if (!t || !S || bitti) return; const i = +t.dataset.i; if (S.T[i] < 0) return;
      if (!serbest(S.P, S.T, i)) { t.classList.remove('sal'); void t.offsetWidth; t.classList.add('sal'); ses('bad'); return; }
      if (sec < 0 || sec === i) { sec = sec === i ? -1 : i; ciz(); ses('tap'); return; }
      if (S.T[sec] === S.T[i]) { G.push(JSON.stringify(S.T)); S.T[sec] = S.T[i] = -1; sec = -1; ciz(); ses('score'); if (S.T.every(x => x < 0)) kazan(); else sakla(); }
      else { sec = i; ciz(); ses('tap'); }
    });
    const yb = () => { if (S) ciz(); }; addEventListener('resize', yb);
    api.onCleanup(() => { sakla(); clearInterval(saatT); removeEventListener('resize', yb); root.classList.remove('te-mount'); });
    const MY = window.Meydan && Meydan.oku('tasesleme'); if (MY && DIZ[MY.sev]) basla(false, null, MY); else menu();
    if (/[?&]tetest/.test(location.search)) window.__te = { S: () => S, hamleler: () => hamleler(S) };
  }
});
})();
