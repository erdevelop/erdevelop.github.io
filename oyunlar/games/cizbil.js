/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Çiz Bil — sırası gelen üç kelimeden birini seçip çizer, diğerleri tahmin eder. Erken bilen çok puan alır; çizen her bilen için puan kazanır.
   Çevrimiçi 2–4 kişi (masa.js). Çizim, durumdaki tek bir dizgede saklanır: her çizgi 'renk boy noktalar' (nokta = 2 karakterlik 0–4095 koordinat)
   ve çizen kişi bunu ~3 kez/sn yazar; tahminler durumu okuyup birleştirerek yazılır. Ayrıca aynı telefonda iki takımlı parti kipi var. */
(function () {
'use strict';
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const RENK = ['#1f2937', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#92400e', '#ffffff'], BOY = [5, 12, 26];
const SURE = 80000, SEC_SURE = 15000, ARA = 5000;
const kod = v => { v = Math.max(0, Math.min(4095, Math.round(v * 4.095))); return B64[v >> 6] + B64[v & 63]; };
const coz = (s, i) => (B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1])) / 4.095;
function cizgilerYaz(L) { return L.map(c => c.r + '' + c.b + c.p.map(([x, y]) => kod(x) + kod(y)).join('')).join('|'); }
function cizgilerOku(s) { if (!s) return []; return s.split('|').filter(Boolean).map(t => { const p = []; for (let i = 2; i + 3 < t.length; i += 4) p.push([coz(t, i), coz(t, i + 2)]); return { r: +t[0], b: +t[1], p }; }); }
const sade = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü0-9]/g, '');
function yakin(a, b) { if (Math.abs(a.length - b.length) > 1) return false; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length] <= 1; }
const CB = { cizgilerYaz, cizgilerOku, sade, yakin };
if (typeof module !== 'undefined' && module.exports) { module.exports = CB; return; }
if (!window.registerGame) return;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ORENK = ['#e4728f', '#5c9fe0', '#e0b02c', '#4fb37a'];
let KEL = null;
const kelYukle = () => KEL ? Promise.resolve() : fetch('veri/cizbil-tr.txt').then(r => r.text()).then(t => { KEL = {}; t.split('\n').forEach(s => { const [k, v] = s.split('|'); if (k && v) KEL[k] = v.split(',').map(x => x.trim()).filter(Boolean); }); });
function ucKelime(r) { const L = [KEL.kolay, KEL.orta, KEL.zor]; return L.map(x => x[Math.floor(r() * x.length)]); }
const CSS = `
.cb-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.cb{width:min(560px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none}
.cb-menu{display:flex;flex-direction:column;gap:9px}.cb-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.cb-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.cb-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.cb-b.ana{background:var(--accent);color:#fff}.cb-b:disabled{opacity:.4}
.cb-ust{display:flex;gap:7px;align-items:center}.cb-ust>button{flex:none;width:40px;height:40px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.cb-kel{flex:1;text-align:center;font-weight:900;font-size:18px;letter-spacing:3px;color:var(--ink)}.cb-kel small{display:block;letter-spacing:0;font-size:11.5px;font-weight:800;color:var(--ink-soft)}
.cb-sure{width:44px;height:40px;border-radius:12px;background:var(--bg2);display:grid;place-items:center;font-weight:900;font-size:15px;flex:none}.cb-sure.az{background:#ffe4e6;color:#e11d48}
.cb-oyl{display:flex;gap:4px}.cb-oyl div{flex:1;min-width:0;padding:4px 6px;border-radius:10px;background:var(--bg2);font-size:11.5px;font-weight:800;text-align:center;line-height:1.25;border:2px solid transparent}.cb-oyl div span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb-oyl div.cizer{border-color:var(--c)}.cb-oyl div.bildi{background:#dcfce7}
.cb-tuval{position:relative;width:100%;aspect-ratio:1;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px #e2e8f0;overflow:hidden;touch-action:none}.cb-tuval canvas{width:100%;height:100%;display:block}
.cb-tuval .ort{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;background:rgba(255,255,255,.88)}
.cb-arac{display:flex;gap:5px;align-items:center;flex-wrap:wrap}.cb-arac button{width:34px;height:34px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 2px rgba(0,0,0,.1)}.cb-arac button.ak{box-shadow:0 0 0 3px var(--accent)}
.cb-arac .boy{background:var(--bg2);display:grid;place-items:center}.cb-arac .boy i{display:block;border-radius:50%;background:var(--ink)}.cb-arac .yaz{width:auto;padding:0 10px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}
.cb-tahmin{display:flex;gap:6px}.cb-tahmin input{flex:1;min-width:0;padding:12px;border-radius:12px;border:2px solid var(--bg2);background:var(--card);font-size:16px;font-weight:700;color:var(--ink);outline:none}.cb-tahmin input:focus{border-color:var(--accent)}.cb-tahmin button{padding:0 16px;border-radius:12px;background:var(--accent);color:#fff;font-weight:900}
.cb-log{display:flex;flex-direction:column-reverse;gap:3px;max-height:120px;overflow:auto;font-size:13.5px;font-weight:700}.cb-log div{padding:3px 8px;border-radius:8px;background:var(--bg2)}.cb-log div.ok{background:#dcfce7;color:#166534}.cb-log b{color:var(--c)}
.cb-sec{display:flex;flex-direction:column;gap:8px;width:min(280px,90%)}.cb-sec button{padding:13px;border-radius:13px;background:var(--accent-soft);color:var(--accent-ink);font-weight:900;font-size:17px}.cb-sec small{font-weight:700;color:var(--ink-soft)}
.cb-skor{display:flex;flex-direction:column;gap:5px}.cb-skor div{display:flex;justify-content:space-between;padding:8px 12px;border-radius:11px;background:var(--bg2);font-weight:800}
.cb-not{text-align:center;font-weight:700;font-size:13.5px;color:var(--ink-soft);min-height:18px}
`;
registerGame({
  id: 'cizbil', title: 'Çiz Bil', category: 'Kelime', tags: 'çiz bil resim çizme tahmin pictionary benzeri parti oyunu çok kişilik çevrimiçi arkadaş takım', noRestart: true,
  aciklama: 'Biri çizer, diğerleri tahmin eder! Çevrimiçi 2–4 kişi: erken bilen çok puan alır. Ya da aynı telefonda iki takımla parti kipi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#fff7ed"/><rect x="10" y="10" width="70" height="56" rx="8" fill="#fff" stroke="#fed7aa" stroke-width="2"/><path d="M22 52c6-14 10-22 16-22s8 14 14 14 8-12 16-16" fill="none" stroke="#3b82f6" stroke-width="3.500" stroke-linecap="round"/><circle cx="62" cy="24" r="6" fill="none" stroke="#f59e0b" stroke-width="3"/><rect x="18" y="72" width="54" height="10" rx="5" fill="#fde68a"/><text x="45" y="80.500" text-anchor="middle" font-size="8" font-weight="900" fill="#92400e" font-family="system-ui">_ _ _ _ ?</text></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/></svg>',
  shareText() { return this._paylas || 'Çiz Bil: biri çizer, diğerleri bilir!'; },
  render(root, api) {
    const oyun = this;
    if (!document.getElementById('cb-css')) { const s = document.createElement('style'); s.id = 'cb-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('cb-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, turSay: 2, oyn: 0, galip: 0, pTur: 5 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'cb' }); root.append(kok); const q = s => kok.querySelector(s);
    let S = null, oda = null, odaBirak = null, lobi = null, sohbetK = null, izle = false, ben = 0, saatT = 0, asamaCiz = '', yerel = [], cizilen = null, renk = 0, boy = 1, gonderT = 0, degisti = false, sayilan = '', parti = null, canli = true;
    const simdi = () => window.Masa ? Masa.simdi() : Date.now();
    const yonetici = () => oda && !izle && oda.yonetici();
    const ad = p => { const K = oda ? oda.koltuklar() : []; return K[p] ? K[p].n : 'Oyuncu ' + (p + 1); };
    const bagli = p => { const K = oda ? oda.koltuklar() : []; return !!(K[p] && K[p].var); };
    function temizle() { clearInterval(saatT); clearTimeout(gonderT); if (sohbetK) { sohbetK.kapat(); sohbetK = null; } if (lobi) { const x = lobi.kapat && lobi.kapat(); lobi = null; if (x) x.ayril(); } if (odaBirak) odaBirak(); odaBirak = null; if (oda) { oda.ayril(); oda = null; } S = null; parti = null; asamaCiz = ''; }
    function menu() {
      temizle();
      const sec = (k, A) => A.map(([v, t]) => `<button data-s="${k}" data-v="${v}" class="${D[k] === v ? 'ak' : ''}">${t}</button>`).join('');
      kok.innerHTML = `<div class="cb-menu"><h2>🎨 Çiz Bil</h2><p>Sırası gelen gizli kelimeyi çizer, diğerleri tahmin eder. Erken bilen daha çok puan alır, çizen de her bilen için puan kazanır.</p>
        <button class="cb-b ana" data-a="ag">🌐 Arkadaşlarla çevrimiçi (2–4 kişi)</button>
        <button class="cb-b" data-a="parti">📱 Aynı telefonda iki takım</button>
        <p style="font-size:13px">${D.oyn ? `${D.oyn} çevrimiçi oyun · ${D.galip} birincilik` : 'Çizerken harf ya da rakam yazmak yok!'}</p></div>`;
      if (new URLSearchParams(location.search).get('masa') && /#o\/cizbil/.test(location.hash) && !menu._bir) { menu._bir = true; agLobi(); }
    }
    async function degistir(fn) { for (let i = 0; i < 8; i++) { const d = oda.durum(), v = oda.surum(); if (!d) return false; if (fn(d) === false) return true; if (await oda.yaz(d, v)) return true; await new Promise(r => setTimeout(r, 80 + Math.random() * 220)); } return false; }
    /* ---------- tuval ---------- */
    function tuvalKur(el, ciziyor) {
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'); let ol = 0;
      const boyut = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; ol = cv.width / 1000; ciz(); };
      function cizgi(s) { if (!s.p.length) return; c.strokeStyle = RENK[s.r]; c.lineWidth = BOY[s.b] * ol; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(s.p[0][0] * ol, s.p[0][1] * ol); if (s.p.length === 1) c.lineTo(s.p[0][0] * ol + .1, s.p[0][1] * ol); for (const [x, y] of s.p) c.lineTo(x * ol, y * ol); c.stroke(); }
      function ciz() { c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); (ciziyor ? yerel : cizilen || []).forEach(cizgi); }
      if (ciziyor) {
        let akt = null;
        const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000]; };
        cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } if (cizgilerYaz(yerel).length > 30000) { api.toast && api.toast('Çizim alanı doldu, biraz sil.'); return; } akt = { r: renk, b: boy, p: [xy(e)] }; yerel.push(akt); ciz(); });
        cv.addEventListener('pointermove', e => { if (!akt) return; const p = xy(e), s = akt.p[akt.p.length - 1]; if (Math.hypot(p[0] - s[0], p[1] - s[1]) < 7) return; akt.p.push(p); cizgi({ r: akt.r, b: akt.b, p: akt.p.slice(-2) }); });
        const bit = () => { if (!akt) return; akt = null; degisti = true; gonderPlanla(); };
        cv.addEventListener('pointerup', bit); cv.addEventListener('pointercancel', bit);
      }
      boyut(); return { ciz, boyut };
    }
    let tv = null;
    function gonderPlanla() { if (!oda || gonderT) return; gonderT = setTimeout(async () => { gonderT = 0; if (!degisti) return; degisti = false; const s = cizgilerYaz(yerel); await degistir(d => { if (d.d !== 'ciz' || d.sira !== ben) return false; d.cz = s; }); if (degisti) gonderPlanla(); }, 300); }
    function araclar() { return `<div class="cb-arac">${RENK.map((r, i) => `<button data-r="${i}" style="background:${r}" class="${renk === i ? 'ak' : ''}" aria-label="${i === 8 ? 'Silgi' : 'Renk'}">${i === 8 ? '🧽' : ''}</button>`).join('')}${BOY.map((b, i) => `<button class="boy${boy === i ? ' ak' : ''}" data-b="${i}" aria-label="Kalınlık"><i style="width:${4 + i * 5}px;height:${4 + i * 5}px"></i></button>`).join('')}<button class="yaz" data-a="geri">↶ Geri</button><button class="yaz" data-a="temiz">🗑 Temizle</button></div>`; }
    /* ---------- çevrimiçi ---------- */
    function agLobi() {
      temizle(); if (!window.Masa) { kok.innerHTML = '<div class="cb-menu"><p>Çevrimiçi bölüm yüklenemedi.</p><button class="cb-b" data-a="menu">‹ Geri</button></div>'; return; }
      kelYukle().catch(() => { });
      lobi = Masa.lobi(kok, { oyun: 'cizbil', koltuk: 4, koltukSec: [2, 4], enAz: 2, botlu: false, baslik: 'Çiz Bil', onGeri: menu, onIzle: o => { lobi = null; agBasla(o); },
        baslat: async o => { await kelYukle(); const K = o.koltuklar(), r = Math.random; return o.baslat({ n: K.length, sira: 0, cizdi: Array(K.length).fill(0), turSay: D.turSay, d: 'sec', sec: ucKelime(r), k: '', bas: Masa.simdi(), cz: '', T: [], bil: {}, P: Array(K.length).fill(0), mac: 1, ipT: (Math.random() * 1e6) | 0 }); },
        onOda: o => { lobi = null; agBasla(o); } });
    }
    function agBasla(o) {
      oda = o; izle = !!o.izleyici; ben = izle ? -1 : Math.max(0, o.ben); kelYukle().catch(() => { });
      odaBirak = o.dinle(v => { if (!v) { kok.innerHTML = '<div class="cb-menu"><p>Masa kapandı.</p><button class="cb-b ana" data-a="menu">Menü</button></div>'; S = null; return; } const d = o.durum(); if (!d) return; ben = izle ? -1 : Math.max(0, o.ben); const eski = S; S = d; guncelle(eski); });
      saatT = setInterval(tik, 300);
    }
    function sonrakiCizer(d) { for (let i = 1; i <= d.n; i++) { const p = (d.sira + i) % d.n; if (d.cizdi[p] < d.turSay && bagli(p)) return p; } return -1; }
    function tik() {
      if (!S) return; const t = simdi();
      if (S.d === 'ciz') { const kal = Math.max(0, Math.ceil((S.bas + SURE - t) / 1000)), e = q('.cb-sure'); if (e) { e.textContent = kal; e.classList.toggle('az', kal <= 10); } const k = q('.cb-kel'); if (k && S.sira !== ben) k.innerHTML = maske(); }
      else if (S.d === 'sec') { const e = q('.cb-sure'); if (e) e.textContent = Math.max(0, Math.ceil((S.bas + SEC_SURE - t) / 1000)); }
      if (!yonetici()) return;
      if (S.d === 'sec' && (t > S.bas + SEC_SURE || !bagli(S.sira))) degistir(d => { if (d.d !== 'sec') return false; if (!bagli(d.sira)) { const p = sonrakiCizer(d); if (p < 0) { d.d = 'bitti'; return; } d.sira = p; d.bas = t; return; } basCiz(d, d.sec[0], t); });
      else if (S.d === 'ciz') { const bekl = Array.from({ length: S.n }, (_, p) => p).filter(p => p !== S.sira && bagli(p)); if (t > S.bas + SURE || (bekl.length && bekl.every(p => S.bil[p])) || !bagli(S.sira)) degistir(d => { if (d.d !== 'ciz') return false; d.d = 'ara'; d.bas = t; }); }
      else if (S.d === 'ara' && t > S.bas + ARA) degistir(d => { if (d.d !== 'ara') return false; d.cizdi[d.sira]++; const p = sonrakiCizer(d); if (p < 0) { d.d = 'bitti'; return; } d.sira = p; d.d = 'sec'; d.sec = ucKelime(Math.random); d.bas = t; d.cz = ''; d.T = []; d.bil = {}; d.k = ''; });
    }
    function basCiz(d, k, t) { d.k = k; d.d = 'ciz'; d.bas = t; d.cz = ''; d.T = []; d.bil = {}; }
    function maske() {
      if (!S.k) return ''; const ge = simdi() - S.bas, acik = ge > 55000 ? 2 : ge > 35000 ? 1 : 0, harf = [...S.k], idx = harf.map((h, i) => i).filter(i => harf[i] !== ' ');
      const sec = new Set(); let r = S.ipT; for (let i = 0; i < acik && idx.length; i++) { r = (r * 9301 + 49297) % 233280; sec.add(idx[r % idx.length]); }
      return harf.map((h, i) => h === ' ' ? '&nbsp;' : sec.has(i) || S.bil[ben] ? h.toLocaleUpperCase('tr-TR') : '_').join(' ') + `<small>${idx.length} harf${S.k.includes(' ') ? ', iki kelime' : ''}</small>`;
    }
    const dolu = p => !oda || !!oda.koltuklar()[p];
    function oyuncular() { return `<div class="cb-oyl">${Array.from({ length: S.n }, (_, p) => !dolu(p) ? '' : `<div style="--c:${ORENK[p]}" class="${p === S.sira && S.d !== 'bitti' ? 'cizer' : ''}${S.bil[p] ? ' bildi' : ''}"><span style="color:${ORENK[p]}">${p === S.sira ? '✏️' : ''}${esc(ad(p))}</span>${S.P[p]}</div>`).join('')}</div>`; }
    function guncelle(eski) {
      const asama = S.d + ':' + S.sira + ':' + S.mac + ':' + (S.cizdi || []).join(',');
      if (asama !== asamaCiz) { asamaCiz = asama; tamCiz(); }
      else { const o = q('.cb-oyl'); if (o) o.outerHTML = oyuncular(); if (S.d === 'ciz' && S.sira !== ben) { cizilen = cizgilerOku(S.cz); tv && tv.ciz(); logCiz(); } }
      if (eski && eski.d === 'ciz' && S.d === 'ciz') { const yeniBil = Object.keys(S.bil).filter(p => !eski.bil[p]); if (yeniBil.length) ses(S.sira === ben ? 'score' : 'tap'); }
      if (S.d === 'bitti') bitis();
    }
    function logCiz() { const L = q('.cb-log'); if (!L) return; L.innerHTML = (S.T || []).slice().map(([p, m, ok]) => ok ? `<div class="ok" style="--c:${ORENK[p]}">✓ <b>${esc(ad(p))}</b> bildi!</div>` : `<div style="--c:${ORENK[p]}"><b>${esc(ad(p))}:</b> ${esc(m)}</div>`).reverse().join(''); }
    function tamCiz() {
      tv = null; const cizer = S.sira === ben;
      if (S.d === 'sec') {
        kok.innerHTML = `<div class="cb-ust"><button data-a="cik">‹</button><div class="cb-kel">${cizer ? 'Çizeceğin kelimeyi seç' : `${esc(ad(S.sira))} kelime seçiyor…`}</div><div class="cb-sure"></div></div>${oyuncular()}
          <div class="cb-tuval"><canvas></canvas><div class="ort">${cizer ? `<div class="cb-sec">${S.sec.map((k, i) => `<button data-k="${i}">${esc(k)}<br><small>${['kolay', 'orta', 'zor'][i]} · ${[1, 1.5, 2][i]}× puan</small></button>`).join('')}</div>` : '<p style="font-weight:800;color:var(--ink-soft)">Birazdan çizim başlıyor…</p>'}</div></div>`;
        if (cizer) ses('win');
      } else if (S.d === 'ciz') {
        if (cizer) { yerel = cizgilerOku(S.cz); kok.innerHTML = `<div class="cb-ust"><button data-a="cik">‹</button><div class="cb-kel">${esc(S.k.toLocaleUpperCase('tr-TR'))}<small>bunu çiz — harf yazmak yok!</small></div><div class="cb-sure"></div></div>${oyuncular()}<div class="cb-tuval"><canvas></canvas></div>${araclar()}<div class="cb-log"></div>`; tv = tuvalKur(q('.cb-tuval'), true); }
        else { cizilen = cizgilerOku(S.cz); kok.innerHTML = `<div class="cb-ust"><button data-a="cik">‹</button><div class="cb-kel">${maske()}</div><div class="cb-sure"></div></div>${oyuncular()}<div class="cb-tuval"><canvas></canvas></div>${izle ? '' : `<form class="cb-tahmin" onsubmit="return false"><input id="cb-t" placeholder="${S.bil[ben] ? 'Bildin! Diğerlerini bekle…' : 'Tahminini yaz…'}" autocomplete="off" maxlength="30" ${S.bil[ben] ? 'disabled' : ''}><button data-a="tahmin">↵</button></form>`}<div class="cb-not" id="cb-not"></div><div class="cb-log"></div>`; tv = tuvalKur(q('.cb-tuval'), false); }
        logCiz(); tik();
      } else if (S.d === 'ara') {
        cizilen = cizgilerOku(S.cz); const n = Object.keys(S.bil).length;
        kok.innerHTML = `<div class="cb-ust"><button data-a="cik">‹</button><div class="cb-kel">${esc((S.k || '').toLocaleUpperCase('tr-TR'))}<small>${n ? `${n} kişi bildi` : 'kimse bilemedi'}</small></div></div>${oyuncular()}<div class="cb-tuval"><canvas></canvas></div><div class="cb-not">Sıradaki çizer hazırlanıyor…</div>`;
        tv = tuvalKur(q('.cb-tuval'), false); ses(n ? 'score' : 'lose');
      }
    }
    function bitis() {
      const sira = S.P.map((v, p) => [v, p]).filter(([, p]) => dolu(p)).sort((a, b) => b[0] - a[0]), kaz = sira[0][1], anahtar = (oda ? oda.kod : '') + ':' + S.mac;
      if (sayilan !== anahtar && !izle) { sayilan = anahtar; D.oyn++; if (kaz === ben) { D.galip++; api.submitScore(S.P[ben]); try { window.FX && FX.confetti(); } catch (e) { } } kaydet(); if (window.Masa && Masa.sonuc) Masa.sonuc(oda, kaz === ben ? 1 : 0, 'm' + S.mac); try { window.Progress && Progress.olay('cizbil_bitti'); } catch (e) { } ses(kaz === ben ? 'win' : 'lose'); }
      oyun._paylas = `Çiz Bil: ${izle ? '' : S.P[ben] + ' puan'}${kaz === ben ? ', birinciyim! 🎨' : ''}\nerdevelop.com/oyunlar/#o/cizbil`;
      kok.innerHTML = `<div class="cb-menu"><h2>${kaz === ben ? '🏆 Kazandın!' : `${esc(ad(kaz))} kazandı`}</h2><div class="cb-skor">${sira.map(([v, p], i) => `<div><span>${i + 1}. <span style="color:${ORENK[p]}">${esc(ad(p))}</span></span><b>${v}</b></div>`).join('')}</div>
        ${yonetici() ? '<button class="cb-b ana" data-a="yine">🔁 Yeniden oyna</button>' : ''}<button class="cb-b" data-a="paylas">Paylaş</button><button class="cb-b" data-a="menu">Menü</button></div>`;
      if (yonetici()) oda.bitir();
    }
    function tahmin() {
      const i = q('#cb-t'); if (!i || !S || S.d !== 'ciz' || S.bil[ben]) return; const m = i.value.trim().slice(0, 30); if (!m) return; i.value = '';
      const dogru = sade(m) === sade(S.k); if (!dogru && yakin(sade(m), sade(S.k))) { const n = q('#cb-not'); if (n) n.innerHTML = '🔥 Çok yaklaştın!'; }
      const t = simdi();
      degistir(d => { if (d.d !== 'ciz' || d.bil[ben]) return false;
        if (sade(m) === sade(d.k)) { const sira = Object.keys(d.bil).length + 1, kat = [1, 1.5, 2][Math.max(0, (d.sec || []).indexOf(d.k))] || 1, kalan = Math.max(0, d.bas + SURE - t) / SURE; d.bil[ben] = sira; d.P[ben] += Math.round((Math.max(4, 12 - 2 * (sira - 1)) + 8 * kalan) * kat); d.P[d.sira] += Math.round(4 * kat); d.T.push([ben, '', 1]); }
        else d.T.push([ben, m, 0]); if (d.T.length > 14) d.T.splice(0, d.T.length - 14); });
      if (dogru) { ses('win'); i.disabled = true; i.placeholder = 'Bildin! Diğerlerini bekle…'; }
    }
    /* ---------- aynı telefonda parti kipi ---------- */
    function partiBasla() {
      temizle(); kok.innerHTML = '<div class="cb-menu"><p>Yükleniyor…</p></div>';
      kelYukle().then(() => { parti = { P: [0, 0], tur: 0, tSay: D.pTur * 2, takim: 0, k: '', bas: 0, d: 'hazir', zor: 1 }; partiCiz(); });
    }
    function partiCiz() {
      const p = parti, T = ['🔴 Kırmızı takım', '🔵 Mavi takım'];
      if (p.d === 'hazir') {
        kok.innerHTML = `<div class="cb-menu"><h2>${T[p.takim]}</h2><p>Tur ${p.tur + 1}/${p.tSay}. Takımdan biri telefonu alsın; kelimeyi yalnız o görsün.</p>
          <div class="cb-skor"><div><span>${T[0]}</span><b>${p.P[0]}</b></div><div><span>${T[1]}</span><b>${p.P[1]}</b></div></div>
          <div class="is-sec" style="display:flex;gap:6px">${['Kolay', 'Orta', 'Zor'].map((a, i) => `<button class="cb-b" style="flex:1;${p.zor === i ? 'box-shadow:inset 0 0 0 2px var(--accent)' : ''}" data-pz="${i}">${a}</button>`).join('')}</div>
          <button class="cb-b ana" data-a="pgor">👀 Kelimeyi gör ve başla</button><button class="cb-b" data-a="menu">Menü</button></div>`;
      } else if (p.d === 'ciz') {
        yerel = []; kok.innerHTML = `<div class="cb-ust"><button data-a="menu">‹</button><div class="cb-kel" id="cb-pk">${esc(p.k.toLocaleUpperCase('tr-TR'))}<small>çiz! (kelimeyi gizlemek için dokun)</small></div><div class="cb-sure"></div></div><div class="cb-tuval"><canvas></canvas></div>${araclar()}
          <div style="display:flex;gap:8px"><button class="cb-b ana" style="flex:2" data-a="pbildi">✓ Bildiler!</button><button class="cb-b" style="flex:1" data-a="ppas">Pas</button></div>`;
        tv = tuvalKur(q('.cb-tuval'), true); clearInterval(saatT); saatT = setInterval(() => { const kal = Math.max(0, Math.ceil((p.bas + 90000 - Date.now()) / 1000)), e = q('.cb-sure'); if (e) { e.textContent = kal; e.classList.toggle('az', kal <= 10); } if (kal <= 0) { clearInterval(saatT); partiBitir(false); } }, 300);
      }
    }
    function partiBitir(bildi) {
      const p = parti; clearInterval(saatT); const sn = (Date.now() - p.bas) / 1000;
      if (bildi) { const pu = sn < 30 ? 3 : sn < 60 ? 2 : 1; p.P[p.takim] += pu; ses('win'); api.toast && api.toast(`+${pu} puan`); } else { ses('lose'); api.toast && api.toast(`Kelime: ${p.k}`); }
      p.tur++; p.takim = 1 - p.takim; p.d = 'hazir';
      if (p.tur >= p.tSay) { const k = p.P[0] === p.P[1] ? -1 : p.P[0] > p.P[1] ? 0 : 1; kok.innerHTML = `<div class="cb-menu"><h2>${k < 0 ? '🤝 Berabere!' : ['🔴 Kırmızı', '🔵 Mavi'][k] + ' takım kazandı!'}</h2><div class="cb-skor"><div><span>🔴 Kırmızı takım</span><b>${p.P[0]}</b></div><div><span>🔵 Mavi takım</span><b>${p.P[1]}</b></div></div><button class="cb-b ana" data-a="parti">🔁 Yeniden</button><button class="cb-b" data-a="menu">Menü</button></div>`; try { window.FX && FX.confetti(); } catch (e) { } return; }
      partiCiz();
    }
    kok.addEventListener('click', e => {
      const sb = e.target.closest('[data-s]'); if (sb) { D[sb.dataset.s] = +sb.dataset.v; kaydet(); return menu(); }
      const rb = e.target.closest('[data-r]'); if (rb) { renk = +rb.dataset.r; kok.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('ak', +x.dataset.r === renk)); return; }
      const bb = e.target.closest('[data-b]'); if (bb) { boy = +bb.dataset.b; kok.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('ak', +x.dataset.b === boy)); return; }
      const kb = e.target.closest('[data-k]'); if (kb && S && S.d === 'sec' && S.sira === ben) { const k = S.sec[+kb.dataset.k], t = simdi(); degistir(d => { if (d.d !== 'sec' || d.sira !== ben) return false; basCiz(d, k, t); }); return; }
      const pz = e.target.closest('[data-pz]'); if (pz && parti) { parti.zor = +pz.dataset.pz; return partiCiz(); }
      if (e.target.closest('#cb-pk')) { const x = q('#cb-pk'); x.style.filter = x.style.filter ? '' : 'blur(9px)'; return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'ag') agLobi(); else if (a === 'parti') partiBasla(); else if (a === 'menu') menu();
      else if (a === 'cik') { if (S && S.d !== 'bitti' && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = '✕?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.emin; b.textContent = '‹'; } }, 2500); return; } menu(); }
      else if (a === 'tahmin') tahmin();
      else if (a === 'geri') { yerel.pop(); tv && tv.ciz(); degisti = true; gonderPlanla(); }
      else if (a === 'temiz') { yerel = []; tv && tv.ciz(); degisti = true; gonderPlanla(); }
      else if (a === 'pgor') { const L = [KEL.kolay, KEL.orta, KEL.zor][parti.zor]; parti.k = L[Math.floor(Math.random() * L.length)]; parti.bas = Date.now(); parti.d = 'ciz'; partiCiz(); }
      else if (a === 'pbildi') partiBitir(true); else if (a === 'ppas') partiBitir(false);
      else if (a === 'yine') { const K = oda.koltuklar(); oda.yeniden({ n: K.length, sira: 0, cizdi: Array(K.length).fill(0), turSay: S.turSay, d: 'sec', sec: ucKelime(Math.random), k: '', bas: simdi(), cz: '', T: [], bil: {}, P: Array(K.length).fill(0), mac: (S.mac || 1) + 1, ipT: (Math.random() * 1e6) | 0 }); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    kok.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'cb-t') { e.preventDefault(); tahmin(); } });
    const yb = () => tv && tv.boyut(); addEventListener('resize', yb);
    api.onCleanup(() => { canli = false; temizle(); removeEventListener('resize', yb); root.classList.remove('cb-mount'); });
    menu();
    if (/[?&]cbtest/.test(location.search)) window.__cb = { S: () => S, yerel: () => yerel };
  }
});
})();
