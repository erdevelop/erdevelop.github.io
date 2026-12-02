/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* FreeCell ve Örümcek — iki solitaire çeşidi, ortak kart masası.
   FreeCell: 52 kart 8 sütuna açık dağıtılır; 4 boş hücre ve 4 temel. Sütunlarda renkleri değişen azalan sıra kurulur; aynı anda taşınabilen
   kart sayısı (boş hücre + 1) × 2^(boş sütun). Örümcek: 104 kart (1, 2 ya da 4 renk), 10 sütun; aynı renkten A'dan K'ye tam dizi tamamlanınca
   masadan kalkar. Desteye dokununca her sütuna bir kart dağıtılır (boş sütun yokken). Dokun: kart en uygun yere gider. Geri al sınırsız. */
(function () {
'use strict';
const SEM = ['♠', '♥', '♦', '♣'], SAYI = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const karistir = (A, r) => { for (let i = A.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0;[A[i], A[j]] = [A[j], A[i]]; } return A; };
/* ---------- FreeCell ---------- */
const fTk = c => (c / 13) | 0, fSy = c => c % 13, fKz = c => fTk(c) === 1 || fTk(c) === 2;
const FC = {
  dagit(tohum) { const d = karistir([...Array(52).keys()], rng(tohum)), S = { ko: [[], [], [], [], [], [], [], []], hc: [-1, -1, -1, -1], te: [0, 0, 0, 0] }; d.forEach((c, i) => S.ko[i % 8].push(c)); return S; },
  dizi(S, c, j) { const K = S.ko[c]; for (let i = j; i < K.length - 1; i++) if (fSy(K[i]) !== fSy(K[i + 1]) + 1 || fKz(K[i]) === fKz(K[i + 1])) return false; return true; },
  kapasite(S, hedefBos) { const h = S.hc.filter(x => x < 0).length, b = S.ko.filter(k => !k.length).length - (hedefBos ? 1 : 0); return (h + 1) * Math.pow(2, Math.max(0, b)); },
  temeleOlur: (S, c) => S.te[fTk(c)] === fSy(c),
  ustuneOlur: (alt, ust) => fSy(alt) === fSy(ust) + 1 && fKz(alt) !== fKz(ust),
  /* hamle: { k: 'ko'|'hc', i, j (sütunda başlangıç) } -> hedef: { k: 'te'|'ko'|'hc', i } */
  uygula(S, a, b) {
    let kartlar; if (a.k === 'hc') { if (S.hc[a.i] < 0) return false; kartlar = [S.hc[a.i]]; } else { const K = S.ko[a.i]; if (a.j >= K.length || !FC.dizi(S, a.i, a.j)) return false; kartlar = K.slice(a.j); }
    const ilk = kartlar[0];
    if (b.k === 'te') { if (kartlar.length !== 1 || !FC.temeleOlur(S, ilk)) return false; }
    else if (b.k === 'hc') { if (kartlar.length !== 1 || S.hc[b.i] >= 0) return false; }
    else { const T = S.ko[b.i]; if (b.k === 'ko' && a.k === 'ko' && a.i === b.i) return false; if (T.length && !FC.ustuneOlur(T[T.length - 1], ilk)) return false; if (kartlar.length > FC.kapasite(S, !T.length)) return false; }
    if (a.k === 'hc') S.hc[a.i] = -1; else S.ko[a.i].splice(a.j);
    if (b.k === 'te') S.te[fTk(ilk)]++; else if (b.k === 'hc') S.hc[b.i] = ilk; else S.ko[b.i].push(...kartlar);
    return true;
  },
  /* güvenli otomatik toplama: kart, ters renkli temellerin ikisi de en az (sayı−1) ise */
  otomatik(S) { const L = []; for (let d = 0; d < 60; d++) { let oldu = false; const dene = (a, c) => { const s = fSy(c), kz = fKz(c), karsi = kz ? [0, 3] : [1, 2]; if (FC.temeleOlur(S, c) && (s <= 1 || karsi.every(t => S.te[t] >= s - 1))) { FC.uygula(S, a, { k: 'te' }); L.push(c); oldu = true; return true; } return false; };
      for (let i = 0; i < 4 && !oldu; i++) if (S.hc[i] >= 0) dene({ k: 'hc', i }, S.hc[i]); for (let i = 0; i < 8 && !oldu; i++) { const K = S.ko[i]; if (K.length) dene({ k: 'ko', i, j: K.length - 1 }, K[K.length - 1]); } if (!oldu) break; } return L; },
  bitti: S => S.te.every(x => x === 13),
  hedefler(S, a) { const T = []; const kart = a.k === 'hc' ? S.hc[a.i] : S.ko[a.i][a.j], tek = a.k === 'hc' || a.j === S.ko[a.i].length - 1;
    if (tek && FC.temeleOlur(S, kart)) T.push({ k: 'te' });
    S.ko.forEach((K, i) => { if (K.length && !(a.k === 'ko' && a.i === i)) { const Y = JSON.parse(JSON.stringify(S)); if (FC.uygula(Y, a, { k: 'ko', i })) T.push({ k: 'ko', i }); } });
    S.ko.forEach((K, i) => { if (!K.length) { const Y = JSON.parse(JSON.stringify(S)); if (FC.uygula(Y, a, { k: 'ko', i })) T.push({ k: 'ko', i, bos: 1 }); } });
    if (tek && a.k !== 'hc') { const h = S.hc.indexOf(-1); if (h >= 0) T.push({ k: 'hc', i: h }); }
    return T; }
};
/* ---------- Örümcek ---------- */
const OR = {
  deger: (S, u) => u % 13, renk: (S, u) => S.kat === 1 ? 0 : S.kat === 2 ? [0, 1][((u / 13) | 0) % 2] : ((u / 13) | 0) % 4,
  dagit(tohum, kat) { const d = karistir([...Array(104).keys()], rng(tohum)), S = { kat, ko: Array.from({ length: 10 }, () => []), acik: Array(104).fill(0), st: [], tam: [] };
    for (let i = 0; i < 54; i++) S.ko[i % 10].push(d.pop()); S.st = d; S.ko.forEach(K => { S.acik[K[K.length - 1]] = 1; }); return S; },
  dizi(S, c, j) { const K = S.ko[c]; if (!S.acik[K[j]]) return false; for (let i = j; i < K.length - 1; i++) if (OR.deger(S, K[i]) !== OR.deger(S, K[i + 1]) + 1 || OR.renk(S, K[i]) !== OR.renk(S, K[i + 1])) return false; return true; },
  uygula(S, a, b) {
    const K = S.ko[a.i]; if (a.i === b.i || a.j >= K.length || !OR.dizi(S, a.i, a.j)) return false; const T = S.ko[b.i], ilk = K[a.j];
    if (T.length && OR.deger(S, T[T.length - 1]) !== OR.deger(S, ilk) + 1) return false;
    const kartlar = K.splice(a.j); T.push(...kartlar); OR.duzenle(S, a.i); OR.duzenle(S, b.i); return true;
  },
  duzenle(S, i) { const K = S.ko[i]; if (K.length && !S.acik[K[K.length - 1]]) S.acik[K[K.length - 1]] = 1;
    if (K.length >= 13) { const j = K.length - 13; if (OR.deger(S, K[j]) === 12 && OR.dizi(S, i, j)) { S.tam.push(K.splice(j)); if (K.length) S.acik[K[K.length - 1]] = 1; return true; } } return false; },
  dagitabilir: S => S.st.length && S.ko.every(K => K.length),
  dagitDeste(S) { if (!OR.dagitabilir(S)) return false; for (let i = 0; i < 10; i++) { const u = S.st.pop(); S.acik[u] = 1; S.ko[i].push(u); } for (let i = 0; i < 10; i++) OR.duzenle(S, i); return true; },
  bitti: S => S.tam.length === 8,
  hedefler(S, a) { const ilk = S.ko[a.i][a.j], T = [];
    S.ko.forEach((K, i) => { if (i !== a.i && K.length && OR.deger(S, K[K.length - 1]) === OR.deger(S, ilk) + 1) T.push({ i, ayni: OR.renk(S, K[K.length - 1]) === OR.renk(S, ilk) }); });
    T.sort((x, y) => y.ayni - x.ayni); S.ko.forEach((K, i) => { if (!K.length && !(a.j === 0)) T.push({ i, bos: 1 }); }); S.ko.forEach((K, i) => { if (!K.length && a.j === 0 && i !== a.i) T.push({ i, bos: 1, gereksiz: 1 }); });
    return T.filter(t => !t.gereksiz); }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = { FC, OR }; return; }
if (!window.registerGame) return;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
const CSS = `
.km-mount{padding:6px!important;align-items:stretch!important;justify-content:flex-start!important}
.km{width:min(760px,100%);margin:0 auto;display:flex;flex-direction:column;gap:6px;-webkit-user-select:none;user-select:none}
.km-ust{display:flex;gap:5px;align-items:center}.km-ust button{padding:8px 11px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.km-ust .say{flex:1;text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft)}
.km-masa{position:relative;border-radius:14px;background:#2f7d5b;box-shadow:inset 0 0 40px rgba(0,0,0,.25);overflow:hidden;touch-action:manipulation}
.km-yuva{position:absolute;border-radius:8%/6%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.28);display:grid;place-items:center;color:rgba(255,255,255,.35);font-weight:900}
.km-k{position:absolute;left:0;top:0;border-radius:8%/6%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.35);transition:transform .18s ease-out;color:#2b2f38;overflow:hidden;cursor:pointer}
.km-k.kz{color:#d64545}.km-k .u{position:absolute;left:7%;top:2%;font-weight:800;line-height:1.05;letter-spacing:-.04em}.km-k .u span{font-weight:400;font-size:.85em;margin-left:1px}.km-k .o{position:absolute;left:0;right:0;bottom:7%;text-align:center;line-height:1}
.km-k.kap{background:#3d5bd0;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.14) 0 4px,transparent 4px 8px);box-shadow:inset 0 0 0 2px #fff,0 1px 2px rgba(0,0,0,.35);cursor:default}.km-k.kap *{display:none}
.km-k.sec{box-shadow:0 0 0 3px #ffd84a,0 4px 12px rgba(0,0,0,.4)}.km-k.ip{animation:kmIp .5s ease-in-out 3 alternate}@keyframes kmIp{to{box-shadow:0 0 0 4px #ffd84a,0 0 16px #ffd84a}}
.km-yuva.hedef{box-shadow:inset 0 0 0 3px #ffd84a;background:rgba(255,216,74,.15)}
.km-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,40,30,.55);z-index:500}.km-son>div{background:var(--card);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:9px;text-align:center;width:min(300px,86%)}.km-son h3{margin:0;font-size:22px}.km-son p{margin:0;font-weight:700;color:var(--ink-soft)}
.km-son button{padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.km-son button.ana{background:var(--accent);color:#fff}
.km-menu{display:flex;flex-direction:column;gap:9px;width:min(420px,100%);margin:0 auto}.km-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.km-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}.km-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.km-menu button.ana{background:var(--accent);color:#fff}
`;
function kartIc(sem, sayi, kz) { return `<div class="u">${sayi}<span>${sem}</span></div><div class="o">${sem}</div>`; }
function kur(root, api, o) {
  if (!document.getElementById('km-css')) { const s = document.createElement('style'); s.id = 'km-css'; s.textContent = CSS; document.head.appendChild(s); }
  root.innerHTML = ''; root.classList.add('km-mount');
  const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
  let D = Object.assign({ v: 1, coz: 0, oyn: 0, en: 0, kat: 1, gunB: -1, gunO: null, kayit: null }, (api.loadState && api.loadState()) || {});
  const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
  const kok = E('div', { class: 'km' }); root.append(kok); const q = s => kok.querySelector(s);
  const GN = gun();
  let meydan = null, S = null, G = [], sec = null, t0 = 0, hamle = 0, saatT = 0, gunluk = false, tohum = 0, el = new Map(), W = 0, cw = 0, ch = 0, bitti = false;
  function menu() {
    clearInterval(saatT); S = null; const g = D.gunO && D.gunO.g === GN;
    kok.innerHTML = `<div class="km-menu"><h2>${o.emoji} ${o.baslik}</h2><p>${o.giris}</p>${o.menuEk ? o.menuEk(D) : ''}
      ${D.kayit ? '<button class="ana" data-a="devam">▶ Kaldığın yerden devam</button>' : ''}
      <button class="${D.kayit ? '' : 'ana'}" data-a="gunluk">📅 Günün dağıtımı${g ? ' ✓' : ''}</button><button data-a="yeni">🎲 Yeni dağıtım</button>
      ${D.oyn ? `<p>${D.coz}/${D.oyn} oyun çözüldü${D.en ? ` · en hızlı ${Math.floor(D.en / 60)}:${String(D.en % 60).padStart(2, '0')}` : ''}</p>` : ''}</div>`;
  }
  function basla(gun_, eski, oz) {
    gunluk = gun_; bitti = false; sec = null; el = new Map(); meydan = oz || null; if (oz && o.id === 'orumcek' && [1, 2, 4].includes(+oz.sev)) D.kat = +oz.sev;
    if (eski) { S = eski.S; G = []; hamle = eski.h; t0 = Date.now() - eski.t * 1000; gunluk = eski.g === GN; tohum = eski.tohum; }
    else if (oz) { tohum = oz.tohum; S = o.dagit(tohum, D.kat); G = []; hamle = 0; t0 = Date.now(); }
    else { tohum = gun_ ? 9100 + GN * 37 + (o.id === 'orumcek' ? D.kat * 7 : 0) : (Math.random() * 2 ** 31) | 0; S = o.dagit(tohum, D.kat); G = []; hamle = 0; t0 = Date.now(); }
    kok.innerHTML = `<div class="km-ust"><button data-a="menu">☰</button><div class="say"><b id="km-t">0:00</b> · <span id="km-h">0</span> hamle${o.ustEk ? ' · <span id="km-e"></span>' : ''}</div><button data-a="ipucu">💡</button><button data-a="geri">↶ Geri</button></div>${meydan ? `<div style="text-align:center;font-weight:800;font-size:13.5px">⚔️ ${(meydan.ad || 'Arkadaşın').replace(/[<>&]/g, '')} bu dağıtımı ${Math.floor(meydan.sure / 60)}:${String(meydan.sure % 60).padStart(2, '0')} sürede çözdü. Yenebilir misin?</div>` : ''}<div class="km-masa" id="km-m"></div>`;
    boyut(); ciz(); clearInterval(saatT); saatT = setInterval(sure, 1000); sure(); ses('click');
  }
  function sure() { const s = Math.floor((Date.now() - t0) / 1000), x = q('#km-t'); if (x) x.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (S && !bitti && s % 5 === 0) sakla(); }
  function sakla() { if (!S || bitti) return; D.kayit = { S, h: hamle, t: Math.floor((Date.now() - t0) / 1000), g: gunluk ? GN : -1, tohum }; kaydet(); }
  function boyut() { const m = q('#km-m'); if (!m) return; W = m.clientWidth; cw = Math.min(W / (o.kol + .6), 96); ch = cw * 1.4; }
  function kartEl(u, deger, renk) {
    let e = el.get(u); if (!e) { e = document.createElement('div'); e.className = 'km-k'; e.dataset.u = u; el.set(u, e); q('#km-m').appendChild(e); }
    const an = deger + ':' + renk; if (e._an !== an) { e._an = an; e.innerHTML = kartIc(SEM[renk], SAYI[deger]); e.classList.toggle('kz', renk === 1 || renk === 2); }
    e.style.width = cw + 'px'; e.style.height = ch + 'px'; e.style.fontSize = (cw * .27) + 'px'; return e;
  }
  function yuva(x, y, metin, veri) { const d = document.createElement('div'); d.className = 'km-yuva'; Object.assign(d.style, { left: x + 'px', top: y + 'px', width: cw + 'px', height: ch + 'px', fontSize: cw * .35 + 'px' }); d.innerHTML = metin || ''; Object.entries(veri || {}).forEach(([k, v]) => d.dataset[k] = v); return d; }
  function ciz() {
    const m = q('#km-m'); m.querySelectorAll('.km-yuva').forEach(x => x.remove());
    const yer = o.yerlesim(S, { W, cw, ch }), gor = new Set();
    let yukseklik = ch * 2;
    for (const y of yer.yuvalar) m.appendChild(yuva(y.x, y.y, y.m, y.v));
    yer.kartlar.forEach(k => { const e = kartEl(k.u, k.d, k.r); gor.add(String(k.u)); e.style.transform = `translate(${k.x}px,${k.y}px)`; e.style.zIndex = k.z; e.classList.toggle('kap', !!k.kap); e.classList.toggle('sec', !!(sec && k.sec)); Object.assign(e.dataset, { yer: k.yer, i: k.i, j: k.j == null ? '' : k.j }); yukseklik = Math.max(yukseklik, k.y + ch + 8); });
    el.forEach((e, u) => { if (!gor.has(String(u))) { e.remove(); el.delete(u); } });
    m.style.height = Math.max(yukseklik, ch * 5.2) + 'px';
    q('#km-h').textContent = hamle; if (o.ustEk) q('#km-e').textContent = o.ustEk(S);
  }
  function kaydetGeri() { G.push(JSON.stringify(S)); if (G.length > 400) G.shift(); }
  function hareket(fn) { kaydetGeri(); if (!fn()) { G.pop(); return false; } hamle++; sec = null; const oto = o.otomatik ? o.otomatik(S) : []; ciz(); ses(oto.length ? 'score' : 'tap'); if (o.bitti(S)) kazan(); else sakla(); return true; }
  function kazan() {
    bitti = true; clearInterval(saatT); const s = Math.floor((Date.now() - t0) / 1000); D.oyn++; D.coz++; if (!D.en || s < D.en) D.en = s; D.kayit = null;
    if (gunluk) { D.gunO = { g: GN, s, h: hamle }; if (window.Seri) Seri.kaydet(o.id, GN, { ok: true, b: hamle < o.iyi[0] ? 0 : hamle < o.iyi[1] ? 1 : 2, min: true }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
    kaydet(); api.submitScore(Math.max(10, 3000 - s * 2 - hamle * 5)); ses('win'); try { window.FX && FX.confetti(); } catch (e) { } try { window.Progress && Progress.olay(o.id + '_bitti'); } catch (e) { }
    o.paylasMetin = `${o.baslik}${gunluk ? ' · günün dağıtımı #' + (GN + 1) : ''}: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, ${hamle} hamle 🃏\nAynı dağıtımı sen de dene: ${window.Meydan ? Meydan.baglanti(o.id, o.id === 'orumcek' ? D.kat : '-', tohum, s) : 'erdevelop.com/oyunlar/#o/' + o.id}`;
    const p = document.createElement('div'); p.className = 'km-son'; p.innerHTML = `<div><h3>🎉 Çözdün!</h3><p>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · ${hamle} hamle</p>${meydan && window.Meydan ? Meydan.sonucKutu(meydan, s) : ''}<button class="ana" data-a="yeni">🎲 Yeni dağıtım</button><button data-a="paylas">⚔️ Meydan oku</button><button data-a="menu">Menü</button></div>`; q('#km-m').appendChild(p);
  }
  function ipucu() { const h = o.ipucu(S); if (!h) { api.toast && api.toast(o.ipYok || 'Görünen hamle yok. Geri almayı dene.'); return; } const e = el.get(h.u); if (e) { e.classList.remove('ip'); void e.offsetWidth; e.classList.add('ip'); } else if (h.mesaj) api.toast && api.toast(h.mesaj); }
  kok.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (b) { const a = b.dataset.a;
      if (a === 'menu') { sakla(); menu(); } else if (a === 'yeni') { if (S && !bitti && hamle) { D.oyn++; kaydet(); } D.kayit = null; basla(false); } else if (a === 'gunluk') basla(true); else if (a === 'devam') basla(false, D.kayit);
      else if (a === 'geri') { if (G.length && !bitti) { S = JSON.parse(G.pop()); hamle++; sec = null; ciz(); ses('click'); } } else if (a === 'ipucu') ipucu();
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: o.paylasMetin }) : navigator.clipboard.writeText(o.paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
      else if (o.tikla) o.tikla(a, D, kaydet, menu); return; }
    if (!S || bitti) return;
    const k = e.target.closest('.km-k'), y = e.target.closest('.km-yuva');
    const r = o.dokun(S, k ? { yer: k.dataset.yer, i: +k.dataset.i, j: k.dataset.j === '' ? null : +k.dataset.j, kap: k.classList.contains('kap') } : y ? { yuva: y.dataset } : null, sec);
    if (!r) return;
    if (r.sec !== undefined) { sec = r.sec; ciz(); if (r.sec) ses('tap'); return; }
    if (r.fn) { if (!hareket(r.fn)) { sec = null; ciz(); ses('bad'); } }
  });
  const yb = () => { if (S) { boyut(); ciz(); } }; addEventListener('resize', yb);
  api.onCleanup(() => { sakla(); clearInterval(saatT); removeEventListener('resize', yb); root.classList.remove('km-mount'); });
  const MY = window.Meydan && Meydan.oku(o.id); if (MY) basla(false, null, MY); else menu();
  return { S: () => S, paylas: () => o.paylasMetin };
}
/* ---------- FreeCell görünümü ---------- */
const fcO = {
  id: 'freecell', baslik: 'FreeCell', emoji: '🃏', kol: 8, iyi: [100, 140], dagit: t => FC.dagit(t), otomatik: S => FC.otomatik(S), bitti: S => FC.bitti(S),
  giris: 'Bütün kartlar açık! 4 boş hücreyi akıllıca kullanarak kartları temellere (A’dan K’ye, her renk ayrı) taşı. Neredeyse her dağıtım çözülebilir.',
  ustEk: S => `${S.hc.filter(x => x < 0).length} boş hücre`,
  yerlesim(S, { W, cw, ch }) {
    const ara = (W - 8 * cw) / 9, Y = [], K = [];
    for (let i = 0; i < 4; i++) { Y.push({ x: ara + i * (cw + ara), y: 8, m: '', v: { hc: i } }); if (S.hc[i] >= 0) K.push({ u: S.hc[i], d: fSy(S.hc[i]), r: fTk(S.hc[i]), x: ara + i * (cw + ara), y: 8, z: 1, yer: 'hc', i, sec: 1 }); }
    for (let t = 0; t < 4; t++) { const x = ara + (t + 4) * (cw + ara); Y.push({ x, y: 8, m: SEM[t], v: { te: t } }); if (S.te[t]) { const c = t * 13 + S.te[t] - 1; K.push({ u: c, d: fSy(c), r: t, x, y: 8, z: 2, yer: 'te', i: t }); } }
    const y0 = ch + 22, adim = Math.min(ch * .28, (Math.max(ch * 5, 520) - ch) / Math.max(7, ...S.ko.map(k => k.length)));
    S.ko.forEach((Ko, i) => { const x = ara + i * (cw + ara); Y.push({ x, y: y0, m: '', v: { ko: i } }); Ko.forEach((c, j) => K.push({ u: c, d: fSy(c), r: fTk(c), x, y: y0 + j * adim, z: 10 + j, yer: 'ko', i, j, sec: 1 })); });
    return { yuvalar: Y, kartlar: K.map(k => Object.assign(k, { sec: secili && k.yer === secili.k && k.i === secili.i && (k.yer === 'hc' || k.j >= secili.j) })) };
  },
  dokun(S, t, sec) {
    secili = sec;
    if (t && t.yer && t.yer !== 'te') {
      const a = t.yer === 'hc' ? { k: 'hc', i: t.i } : { k: 'ko', i: t.i, j: t.j };
      if (sec) { if (sec.k === a.k && sec.i === a.i && sec.j === a.j) { secili = null; return { sec: null }; } const b = a.k === 'hc' ? { k: 'hc', i: a.i } : { k: 'ko', i: a.i }; const s2 = sec; secili = null; return { fn: () => FC.uygula(S, s2, b) }; }
      if (a.k === 'ko' && !FC.dizi(S, a.i, a.j)) return { sec: null };
      const H = FC.hedefler(S, a); if (!H.length) { secili = a; return { sec: a }; }
      const h = H[0]; return { fn: () => FC.uygula(S, a, h) };
    }
    if (sec && t && t.yuva) { const v = t.yuva, s2 = sec; secili = null; const b = v.te != null ? { k: 'te' } : v.hc != null ? { k: 'hc', i: +v.hc } : { k: 'ko', i: +v.ko }; return { fn: () => FC.uygula(S, s2, b) }; }
    if (sec && t && t.yer === 'te') { const s2 = sec; secili = null; return { fn: () => FC.uygula(S, s2, { k: 'te' }) }; }
    secili = null; return { sec: null };
  },
  ipucu(S) { for (let i = 0; i < 8; i++) { const K = S.ko[i]; for (let j = 0; j < K.length; j++) { if (!FC.dizi(S, i, j)) continue; const H = FC.hedefler(S, { k: 'ko', i, j }).filter(h => h.k === 'te' || (h.k === 'ko' && !h.bos)); if (H.length) return { u: K[j] }; } } for (let i = 0; i < 4; i++) if (S.hc[i] >= 0 && FC.hedefler(S, { k: 'hc', i }).some(h => h.k !== 'hc')) return { u: S.hc[i] }; return null; }
};
let secili = null;
/* ---------- Örümcek görünümü ---------- */
const orO = {
  id: 'orumcek', baslik: 'Örümcek', emoji: '🕷️', kol: 10, iyi: [150, 220], dagit: (t, kat) => OR.dagit(t, kat || 1), bitti: S => OR.bitti(S),
  giris: 'Aynı renkten K’den A’ya tam bir dizi kurunca dizi masadan kalkar. 8 diziyi tamamla! Kartlar sıra fark etmeden bir büyüğünün üstüne konabilir ama yalnız aynı renk diziler birlikte taşınır.',
  menuEk: D => `<div style="display:flex;gap:6px">${[[1, '1 renk (kolay)'], [2, '2 renk'], [4, '4 renk (zor)']].map(([k, t]) => `<button data-a="kat${k}" style="flex:1;font-size:13px;${D.kat === k ? 'box-shadow:inset 0 0 0 2px var(--accent)' : ''}">${t}</button>`).join('')}</div>`,
  tikla(a, D, kaydet, menu) { if (/^kat/.test(a)) { D.kat = +a.slice(3); kaydet(); menu(); } },
  ustEk: S => `${S.tam.length}/8 dizi · deste ${S.st.length / 10}`,
  ipYok: 'Görünen hamle yok: desteden dağıtmayı dene.',
  yerlesim(S, { W, cw, ch }) {
    const ara = (W - 10 * cw) / 11, Y = [], K = [], y0 = ch + 22;
    for (let d = 0; d < S.st.length / 10; d++) K.push({ u: S.st[d * 10], d: 0, r: 0, x: W - ara - cw - d * 8, y: 8, z: 1 + d, kap: 1, yer: 'st', i: 0 });
    Y.push({ x: W - ara - cw, y: 8, m: S.st.length ? '' : '·', v: { st: 1 } });
    S.tam.forEach((T, n) => K.push({ u: T[0], d: 12, r: OR.renk(S, T[0]), x: ara + n * (cw * .45), y: 8, z: 1 + n, yer: 'tm', i: n }));
    const mx = Math.max(6, ...S.ko.map(k => k.length)), adim = Math.min(ch * .26, (Math.max(ch * 5.5, 600) - ch) / mx);
    S.ko.forEach((Ko, i) => { const x = ara + i * (cw + ara); Y.push({ x, y: y0, m: '', v: { ko: i } }); let y = y0; Ko.forEach((u, j) => { K.push({ u, d: OR.deger(S, u), r: OR.renk(S, u), x, y, z: 10 + j, yer: 'ko', i, j, kap: !S.acik[u], sec: secili && secili.i === i && j >= secili.j }); y += S.acik[u] ? adim : adim * .45; }); });
    return { yuvalar: Y, kartlar: K };
  },
  dokun(S, t, sec) {
    if (t && (t.yer === 'st' || (t.yuva && t.yuva.st))) { secili = null; if (!S.st.length) return { sec: null }; if (!OR.dagitabilir(S)) { window.dispatchEvent(new CustomEvent('km-uyari', { detail: 'Dağıtmadan önce boş sütun kalmamalı.' })); return { sec: null }; } return { fn: () => OR.dagitDeste(S) }; }
    if (t && t.yer === 'ko') {
      if (t.kap) return null; const a = { i: t.i, j: t.j };
      if (sec) { const s2 = sec; secili = null; if (s2.i === a.i) return { sec: null }; return { fn: () => OR.uygula(S, s2, { i: a.i }) }; }
      if (!OR.dizi(S, a.i, a.j)) return { sec: null };
      const H = OR.hedefler(S, a); if (!H.length) { secili = a; return { sec: a }; } const h = H[0]; return { fn: () => OR.uygula(S, a, { i: h.i }) };
    }
    if (sec && t && t.yuva && t.yuva.ko != null) { const s2 = sec; secili = null; return { fn: () => OR.uygula(S, s2, { i: +t.yuva.ko }) }; }
    secili = null; return { sec: null };
  },
  ipucu(S) { let en = null; S.ko.forEach((K, i) => K.forEach((u, j) => { if (en || !S.acik[u] || !OR.dizi(S, i, j)) return; const H = OR.hedefler(S, { i, j }).filter(h => !h.bos); const alt = j > 0 && S.acik[K[j - 1]] && OR.deger(S, K[j - 1]) === OR.deger(S, u) + 1 && OR.renk(S, K[j - 1]) === OR.renk(S, u); if (H.length && !alt) en = { u }; })); if (!en && OR.dagitabilir(S)) return { mesaj: 'Desteden dağıtabilirsin.' }; return en; }
};
function kayitOyun(o, extra) {
  registerGame(Object.assign({ id: o.id, title: o.baslik, category: 'Kart', noRestart: true, gunluk: true,
    shareText() { return (this._k && this._k.paylas()) || o.baslik; },
    render(root, api) { const uyari = e => api.toast && api.toast(e.detail); addEventListener('km-uyari', uyari); api.onCleanup(() => removeEventListener('km-uyari', uyari)); secili = null; this._k = kur(root, api, o); if (/[?&]kmtest/.test(location.search)) window.__km = this._k; } }, extra));
}
kayitOyun(fcO, { tags: 'freecell serbest hücre solitaire iskambil kart sabır oyunu günlük', aciklama: 'Bütün kartların açık olduğu solitaire: 4 boş hücreyle kartları temellere diz. Günün dağıtımı, geri alma, ipucu, otomatik toplama.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#2f7d5b"/>' + [0, 1, 2, 3].map(i => `<rect x="${6 + i * 20}" y="8" width="16" height="22" rx="2.500" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.500"/>`).join('') + [0, 1, 2, 3].map(i => [0, 1, 2].map(j => `<rect x="${6 + i * 20}" y="${38 + j * 12}" width="16" height="22" rx="2.500" fill="#fff" stroke="#cbd5e1"/><text x="${9 + i * 20}" y="${46 + j * 12}" font-size="7" font-weight="900" fill="${(i + j) % 2 ? '#d64545' : '#2b2f38'}" font-family="system-ui">${'AKQJ'[(i + j) % 4]}</text>`).join('')).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="5" height="7" rx="1"/><rect x="10" y="3" width="5" height="7" rx="1"/><rect x="3" y="13" width="5" height="8" rx="1"/><rect x="10" y="13" width="5" height="8" rx="1"/><rect x="17" y="13" width="4" height="8" rx="1"/></svg>' });
kayitOyun(orO, { tags: 'örümcek spider solitaire iskambil kart sabır oyunu iki deste günlük', aciklama: 'İki desteyle oynanan ünlü solitaire: aynı renkten K’den A’ya dizileri tamamla. 1, 2 ya da 4 renk zorluk, günün dağıtımı, geri alma.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#2f7d5b"/>' + [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3].map(j => `<rect x="${5 + i * 16.500}" y="${10 + j * 10 + (i % 2) * 6}" width="14" height="20" rx="2" fill="${j < 2 ? '#3d5bd0' : '#fff'}" stroke="#fff" stroke-width="1"/>`).join('')).join('') + '<text x="45" y="84" text-anchor="middle" font-size="16">🕷️</text></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="3"/><circle cx="12" cy="8" r="2"/><path d="M9 12 4 9M9 14l-5 2M15 12l5-3M15 14l5 2M10 16l-3 5M14 16l3 5M10 7 7 3M14 7l3-4"/></svg>' });
})();
