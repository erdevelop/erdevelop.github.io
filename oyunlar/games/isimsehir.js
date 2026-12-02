/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* İsim Şehir — her turda bir harf çekilir; herkes isim, şehir, hayvan, bitki, eşya ve ülke yazar. İlk bitiren "DUR!" derse herkese 10 saniye kalır.
   Puan: o kategoride geçerli cevabı yalnız sen verdiysen 20, cevabın başkalarından farklıysa 10, aynıysa 5. Çevrimiçinde cevaplar oylanır:
   diğer oyuncuların yarısı ya da fazlası itiraz ederse cevap geçersiz sayılır. Bilgisayara karşı oyunda cevaplar listeler ve sözlükle denetlenir.
   Çevrimiçi düzen: herkes kendi cevabını/oyunu durumu okuyup birleştirerek yazar (sürüm çakışırsa yeniden dener); aşamaları masayı yöneten ilerletir. */
(function () {
'use strict';
const KAT = [['isim', 'İsim'], ['sehir', 'Şehir'], ['hayvan', 'Hayvan'], ['bitki', 'Bitki'], ['esya', 'Eşya'], ['ulke', 'Ülke']];
const HARFLER = 'ABCÇDEFGHIİKLMNOÖPRSŞTUÜVYZ'.split('');
const SURE = 90000, DUR_EK = 10000, OY_SURE = 35000;
const kucuk = s => String(s || '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function harfSec(S) { const r = rng(S.rs + S.tur * 977), L = HARFLER.filter(h => !S.kul.includes(h)); return L[Math.floor(r() * L.length)] || 'A'; }
function yeni(o) { const S = { n: o.n, bot: o.bot || [], sev: o.sev == null ? 1 : o.sev, turSay: o.turSay || 5, tur: 0, kul: [], harf: '', d: 'bekle', bas: 0, dur: 0, C: {}, V: {}, R: [], P: Array(o.n).fill(0), rs: (Math.random() * 2 ** 31) | 0, mac: o.mac || 1 }; return S; }
function yeniTur(S, simdi) { S.tur++; S.harf = harfSec(S); S.kul.push(S.harf); S.d = 'yaz'; S.bas = simdi; S.dur = 0; S.C = {}; S.V = {}; S.oyBas = 0; }
const bitis = S => S.dur ? Math.min(S.bas + SURE, S.dur) : S.bas + SURE;
/* gecerlilik: harf + uzunluk + çoğunluk itirazı (dene: ek denetim işlevi, yalnız bilgisayara karşı oyunda) */
function puanla(S, dene) {
  const R = Array(S.n).fill(0), A = {}, insan = S.bot.map((b, p) => !b ? p : -1).filter(p => p >= 0);
  for (const [k] of KAT) {
    const gec = [];
    for (let p = 0; p < S.n; p++) {
      const c = kucuk((S.C[p] || {})[k]); let ok = c.length >= 2 && c[0] === kucuk(S.harf);
      if (ok && dene && !dene(k, c, p)) ok = false;
      if (ok) { const diger = insan.filter(q => q !== p), itiraz = diger.filter(q => (S.V[q] || []).includes(k + ':' + p)).length; if (diger.length && itiraz * 2 >= diger.length && itiraz > 0) ok = false; }
      A[k + ':' + p] = { c, ok, puan: 0 }; if (ok) gec.push(p);
    }
    for (const p of gec) { const c = A[k + ':' + p].c, ayni = gec.filter(q => q !== p && A[k + ':' + q].c === c).length, pu = gec.length === 1 ? 20 : ayni ? 5 : 10; A[k + ':' + p].puan = pu; R[p] += pu; }
  }
  return { R, A };
}
const IS = { KAT, HARFLER, SURE, DUR_EK, OY_SURE, yeni, yeniTur, bitis, puanla, kucuk };
if (typeof module !== 'undefined' && module.exports) { module.exports = IS; return; }
if (!window.registerGame) return;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RENK = ['#e4728f', '#5c9fe0', '#e0b02c', '#4fb37a'];
let LISTE = null, SOZ = null;
function veriYukle() {
  if (LISTE) return Promise.resolve();
  const a = fetch('veri/isimsehir.txt').then(r => r.text()), b = fetch('veri/ulkeler.json').then(r => r.json()), c = fetch('veri/sozluk-tr.txt').then(r => r.text()).catch(() => '');
  return Promise.all([a, b, c]).then(([t, u, s]) => {
    LISTE = {}; t.split('\n').forEach(sat => { const [k, v] = sat.split('|'); if (k && v) LISTE[k] = v.split(',').map(x => x.trim()).filter(Boolean); });
    LISTE.ulke = u.map(x => x.a).concat(['Türkiye']);
    SOZ = new Set(); let onceki = ''; for (const s2 of s.split('\n')) { if (!s2) continue; const w = onceki.slice(0, s2.charCodeAt(0) - 48) + s2.slice(1); SOZ.add(w); onceki = w; }
  });
}
const bilinen = (k, c) => { const L = (LISTE && LISTE[k]) || []; return L.some(x => kucuk(x) === c); };
/* bilgisayara karşı oyunda kabul: ülke listede olmalı; hayvan/bitki/eşya listede ya da sözlükte; isim ve şehirde liste dışı da kabul */
function dene(k, c) { if (bilinen(k, c)) return true; if (k === 'ulke') return false; if (k === 'isim' || k === 'sehir') return /^[a-zçğıöşüâîû' -]+$/.test(c); const ilk = c.split(' ')[0]; return !!(SOZ && (SOZ.has(c) || SOZ.has(ilk) || SOZ.has(c.replace(/ /g, '')))); }
const supheli = (k, c) => !bilinen(k, c) && !(k !== 'ulke' && k !== 'isim' && k !== 'sehir' && SOZ && (SOZ.has(c) || SOZ.has(c.split(' ')[0])));
function botCevap(S, p, sev) {
  const r = Math.random, C = {}, pay = [.45, .68, .88][sev];
  for (const [k] of KAT) { if (r() > pay) continue; const L = ((LISTE && LISTE[k]) || []).filter(x => kucuk(x)[0] === kucuk(S.harf)); if (L.length) C[k] = L[Math.floor(r() * L.length)]; }
  return C;
}
const CSS = `
.is-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.is{width:min(540px,100%);margin:0 auto;display:flex;flex-direction:column;gap:9px}
.is-menu{display:flex;flex-direction:column;gap:9px}.is-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.is-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.is-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.is-b.ana{background:var(--accent);color:#fff}.is-b:disabled{opacity:.4}
.is-sec{display:flex;gap:6px;align-items:center}.is-sec>span{flex:none;width:86px;font-weight:800;font-size:13px;color:var(--ink-soft)}.is-sec button{flex:1;padding:10px 0;border-radius:11px;background:var(--bg2);font-weight:800;color:var(--ink)}.is-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.is-ust{display:flex;gap:8px;align-items:center}.is-ust>button{flex:none;width:40px;height:40px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.is-harf{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#a78bfa,#60a5fa);color:#fff;font-size:32px;font-weight:900;display:grid;place-items:center;flex:none;box-shadow:0 4px 12px rgba(96,165,250,.35)}
.is-bilgi{flex:1;display:flex;flex-direction:column;gap:4px;font-weight:800;font-size:13px;color:var(--ink-soft)}.is-bilgi b{color:var(--ink)}
.is-sure{height:8px;border-radius:4px;background:var(--bg2);overflow:hidden}.is-sure i{display:block;height:100%;background:var(--accent);transition:width .25s linear}.is-sure.az i{background:#f43f5e}
.is-kat{display:grid;grid-template-columns:76px 1fr;gap:7px 8px;align-items:center}.is-kat label{font-weight:800;font-size:14px;color:var(--ink-soft)}
.is-kat input{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;border:2px solid var(--bg2);background:var(--card);font-size:16px;font-weight:700;color:var(--ink);outline:none}.is-kat input:focus{border-color:var(--accent)}.is-kat input:disabled{opacity:.7}
.is-dur{padding:14px;border-radius:14px;background:#f43f5e;color:#fff;font-weight:900;font-size:17px;letter-spacing:.5px}.is-dur:disabled{background:var(--bg2);color:var(--ink-soft)}
.is-oyl{display:flex;gap:5px;flex-wrap:wrap}.is-oyl span{padding:4px 9px;border-radius:9px;background:var(--bg2);font-weight:800;font-size:12px;color:var(--ink-soft)}.is-oyl span.ok{background:#dcfce7;color:#166534}
.is-tab{display:flex;flex-direction:column;gap:8px}.is-tab .k{padding:8px 10px;border-radius:12px;background:var(--bg2)}.is-tab .k h4{margin:0 0 6px;font-size:13px;color:var(--ink-soft)}
.is-cev{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:5px}.is-cev button,.is-cev div{padding:7px 8px;border-radius:10px;background:var(--card);font-weight:800;font-size:13.5px;color:var(--ink);text-align:left;line-height:1.25;border:2px solid transparent;min-height:40px}
.is-cev small{display:block;font-size:10.5px;font-weight:800;color:var(--c)}.is-cev .bos{opacity:.45}.is-cev .itiraz{border-color:#f43f5e;text-decoration:line-through;opacity:.75}.is-cev .sup{box-shadow:inset 0 0 0 1px #f59e0b}
.is-cev .gec{box-shadow:inset 0 0 0 2px #4ade80}.is-cev .gecmez{opacity:.5;text-decoration:line-through}.is-cev b.pu{float:right;color:#16a34a;font-size:12.5px}
.is-skor{display:flex;flex-direction:column;gap:5px}.is-skor div{display:flex;justify-content:space-between;padding:8px 12px;border-radius:11px;background:var(--bg2);font-weight:800}.is-skor div.ben{box-shadow:inset 0 0 0 2px var(--accent)}
.is-not{text-align:center;font-weight:700;font-size:13.5px;color:var(--ink-soft)}
`;
registerGame({
  id: 'isimsehir', title: 'İsim Şehir', category: 'Kelime', tags: 'isim şehir hayvan bitki eşya ülke kelime oyunu harf çok kişilik çevrimiçi arkadaş klasik', noRestart: true,
  aciklama: 'Klasik İsim Şehir: harf çekilir, isim, şehir, hayvan, bitki, eşya ve ülke yaz. İlk bitiren "DUR!" der. Çevrimiçi arkadaşlarınla oyla, ya da bilgisayara karşı oyna.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef2ff"/><rect x="31" y="8" width="28" height="28" rx="8" fill="#818cf8"/><text x="45" y="30" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="system-ui">K</text>' + [['Kerem', 44], ['Kars', 56], ['Kedi', 68], ['Kiraz', 80]].map(([w, y]) => `<rect x="12" y="${y - 9}" width="66" height="11" rx="3" fill="#fff"/><text x="16" y="${y}" font-size="8.500" font-weight="800" fill="#334155" font-family="system-ui">${w}</text>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="2"/><path d="M14 5h7M14 9h5M3 15h18M3 19h14"/></svg>',
  shareText() { return this._paylas || 'İsim Şehir: harfi kap, herkesten önce DUR de!'; },
  render(root, api) {
    const oyun = this;
    if (!document.getElementById('is-css')) { const s = document.createElement('style'); s.id = 'is-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('is-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, rakip: 2, sev: 1, turSay: 5, oyn: 0, galip: 0 }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'is' }); root.append(kok); const q = s => kok.querySelector(s);
    let S = null, mod = 'yz', oda = null, odaBirak = null, lobi = null, sohbetK = null, izle = false, ben = 0, saatT = 0, ciziliAsama = '', taslak = {}, gonderdim = false, oyum = new Set(), oyGonderildi = false, sayilan = '', botDur = 0, canli = true;
    const simdi = () => mod === 'ag' && window.Masa ? Masa.simdi() : Date.now();
    const yonetici = () => mod === 'yz' || (oda && !izle && oda.yonetici());
    const ad = p => { if (mod === 'yz') return p === 0 ? 'Sen' : ['', 'Mavi', 'Sarı', 'Yeşil'][p]; if (S && S.bot[p]) return 'Bot'; const K = oda ? oda.koltuklar() : []; return K[p] ? K[p].n : 'Oyuncu ' + (p + 1); };
    const insanlar = () => S.bot.map((b, p) => !b ? p : -1).filter(p => p >= 0);
    function temizle() { clearInterval(saatT); if (sohbetK) { sohbetK.kapat(); sohbetK = null; } if (lobi) { const x = lobi.kapat && lobi.kapat(); lobi = null; if (x) x.ayril(); } if (odaBirak) odaBirak(); odaBirak = null; if (oda) { oda.ayril(); oda = null; } S = null; ciziliAsama = ''; }
    /* ---------- menü ---------- */
    function menu() {
      temizle(); mod = 'yz';
      const sec = (k, A) => A.map(([v, t]) => `<button data-s="${k}" data-v="${v}" class="${D[k] === v ? 'ak' : ''}">${t}</button>`).join('');
      kok.innerHTML = `<div class="is-menu"><h2>📝 İsim Şehir</h2><p>Harf çekilir; isim, şehir, hayvan, bitki, eşya ve ülke yaz. Herkesten önce biten "DUR!" der, diğerlerine 10 saniye kalır.</p>
        <div class="is-sec"><span>Tur sayısı</span>${sec('turSay', [[3, '3'], [5, '5'], [7, '7']])}</div>
        <div class="is-sec"><span>Rakip</span>${sec('rakip', [[1, '1'], [2, '2'], [3, '3']])}</div>
        <div class="is-sec"><span>Zorluk</span>${sec('sev', [[0, 'Kolay'], [1, 'Orta'], [2, 'Zor']])}</div>
        <button class="is-b ana" data-a="yz">🤖 Bilgisayara karşı</button><button class="is-b" data-a="ag">🌐 Arkadaşlarla çevrimiçi (2–4 kişi)</button>
        <p style="font-size:13px">${D.oyn ? `${D.oyn} oyun · ${D.galip} birincilik` : 'Puan: tek cevap 20, farklı cevap 10, aynı cevap 5.'}</p></div>`;
      if (new URLSearchParams(location.search).get('masa') && /#o\/isimsehir/.test(location.hash) && !menu._bir) { menu._bir = true; agLobi(); }
    }
    /* ---------- durum değişikliği: yz'de doğrudan, çevrimiçinde birleştirerek yaz ---------- */
    async function degistir(fn) {
      if (mod !== 'ag') { fn(S); goster(); return true; }
      for (let i = 0; i < 8; i++) { const d = oda.durum(), v = oda.surum(); if (!d) return false; if (fn(d) === false) return true; if (await oda.yaz(d, v)) return true; await new Promise(r => setTimeout(r, 100 + Math.random() * 250)); }
      return false;
    }
    function cevaplarim() { const C = {}; kok.querySelectorAll('.is-kat input').forEach(i => { if (i.value.trim()) C[i.dataset.k] = i.value.trim().slice(0, 30); }); return C; }
    function gonder() { if (gonderdim || izle) return; gonderdim = true; const C = cevaplarim(); degistir(d => { if (d.d !== 'yaz' || d.C[ben]) return false; d.C[ben] = C; }); }
    /* ---------- yönetici döngüsü ---------- */
    function tik() {
      if (!S) return; const t = simdi();
      if (S.d === 'yaz') {
        const kalan = bitis(S) - t, bar = q('.is-sure i'); if (bar) { bar.style.width = Math.max(0, kalan / SURE * 100) + '%'; q('.is-sure').classList.toggle('az', kalan < 11000); const y = q('#is-kalan'); if (y) y.textContent = Math.max(0, Math.ceil(kalan / 1000)) + ' sn'; }
        if (kalan <= 0 && !gonderdim && !izle) gonder();
        if (yonetici()) {
          if (mod === 'yz' && botDur && t >= botDur && !S.dur) { botDur = 0; S.dur = Math.min(bitis(S), t + DUR_EK); goster(); mesaj(`${ad(1 + Math.floor(Math.random() * (S.n - 1)))} "DUR!" dedi! 10 saniye.`); ses('bad'); }
          const hepsi = insanlar().every(p => S.C[p]); if (hepsi || t > bitis(S) + 6000) degistir(d => { if (d.d !== 'yaz') return false; d.bot.forEach((b, p) => { if (b || (mod === 'ag' && !d.C[p])) d.C[p] = d.C[p] || (b ? botCevap(d, p, mod === 'yz' ? D.sev : 1) : {}); }); if (mod === 'ag' && insanlar().length > 1) { d.d = 'oy'; d.oyBas = t; } else { sonucla(d); } });
        }
      } else if (S.d === 'oy') {
        const kalan = S.oyBas + OY_SURE - t, y = q('#is-kalan'); if (y) y.textContent = Math.max(0, Math.ceil(kalan / 1000)) + ' sn';
        if (kalan <= 0 && !oyGonderildi && !izle) oyGonder();
        if (yonetici() && (insanlar().every(p => S.V[p]) || kalan < -5000)) degistir(d => { if (d.d !== 'oy') return false; sonucla(d); });
      }
    }
    function sonucla(d) { const { R } = puanla(d, mod === 'yz' ? dene : null); d.R.push(R); R.forEach((v, p) => d.P[p] += v); d.d = 'sonuc'; }
    function mesaj(m) { const x = q('#is-not'); if (x) x.innerHTML = m; }
    /* ---------- ekranlar ---------- */
    function goster() {
      if (!S) return; const asama = S.d + ':' + S.tur + ':' + S.mac;
      if (asama === ciziliAsama) { yanCiz(); return; } ciziliAsama = asama;
      if (S.d === 'yaz') yazEkrani(); else if (S.d === 'oy') oyEkrani(); else if (S.d === 'sonuc') sonucEkrani(); else if (S.d === 'bitti') bitisEkrani(); else bekleEkrani();
    }
    const ust = (orta) => `<div class="is-ust"><button data-a="cik" aria-label="Çık">‹</button><div class="is-harf">${S.harf || '?'}</div><div class="is-bilgi">${orta}</div></div>`;
    function yazEkrani() {
      gonderdim = !!S.C[ben] || izle; oyum = new Set(); oyGonderildi = false; if (S.tur && !taslak[S.tur]) taslak = { [S.tur]: {} };
      kok.innerHTML = `${ust(`<span>Tur <b>${S.tur}/${S.turSay}</b> · <span id="is-kalan"></span></span><div class="is-sure"><i></i></div><div class="is-oyl" id="is-oyl"></div>`)}
        <div class="is-kat">${KAT.map(([k, a]) => `<label for="is-${k}">${a}</label><input id="is-${k}" data-k="${k}" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="30" placeholder="${S.harf}…" value="${esc((S.C[ben] || taslak[S.tur] || {})[k] || '')}" ${gonderdim ? 'disabled' : ''}>`).join('')}</div>
        <button class="is-dur" data-a="dur" ${gonderdim ? 'disabled' : ''}>✋ BİTİRDİM — DUR!</button><div class="is-not" id="is-not">${izle ? 'İzliyorsun.' : 'Hepsini doldurunca DUR’a bas; diğerlerine 10 saniye kalır.'}</div>`;
      kok.querySelectorAll('.is-kat input').forEach((i, n, L) => { i.addEventListener('input', () => { (taslak[S.tur] = taslak[S.tur] || {})[i.dataset.k] = i.value; }); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const s = L[n + 1]; if (s) s.focus(); else i.blur(); } }); });
      if (!gonderdim && !matchMedia('(pointer:coarse)').matches) setTimeout(() => { const i = q('.is-kat input'); i && i.focus(); }, 50);
      if (mod === 'yz') botDur = D.sev === 2 ? S.bas + 45000 + Math.random() * 30000 : D.sev === 1 && Math.random() < .5 ? S.bas + 70000 + Math.random() * 15000 : 0;
      ses('click'); yanCiz(); tik();
    }
    function yanCiz() {
      if (!S) return;
      if (S.d === 'yaz') {
        const o = q('#is-oyl'); if (o) o.innerHTML = S.bot.map((b, p) => b ? '' : `<span class="${S.C[p] ? 'ok' : ''}">${S.C[p] ? '✓' : '✎'} ${esc(ad(p))}</span>`).join('');
        if (S.dur) { const n = q('#is-not'); if (n && !n.dataset.dur) { n.dataset.dur = 1; n.innerHTML = '<b style="color:#f43f5e">Biri "DUR!" dedi — son 10 saniye!</b>'; ses('bad'); } }
        if (S.C[ben] && !gonderdim) { gonderdim = true; kok.querySelectorAll('.is-kat input,.is-dur').forEach(x => x.disabled = true); }
      } else if (S.d === 'oy') { const o = q('#is-oyl'); if (o) o.innerHTML = insanlar().map(p => `<span class="${S.V[p] ? 'ok' : ''}">${S.V[p] ? '✓' : '…'} ${esc(ad(p))}</span>`).join(''); }
    }
    function cevapKutusu(k, p, sinif, ic) { return `<${sinif.startsWith('btn') ? 'button' : 'div'} style="--c:${RENK[p]}" class="${sinif.replace('btn', '')}" data-o="${k}:${p}"><small>${esc(ad(p))}</small>${ic}</${sinif.startsWith('btn') ? 'button' : 'div'}>`; }
    function oyEkrani() {
      oyum = new Set(); oyGonderildi = !!S.V[ben] || izle;
      kok.innerHTML = `${ust(`<span>Tur <b>${S.tur}</b> · oylama · <span id="is-kalan"></span></span><div class="is-oyl" id="is-oyl"></div>`)}
        <div class="is-not">Uymayan cevaplara dokunarak itiraz et (kırmızı). Diğerlerinin yarısı itiraz ederse cevap sayılmaz. ⚠ = listede bulunamadı.</div>
        <div class="is-tab">${KAT.map(([k, a]) => `<div class="k"><h4>${a}</h4><div class="is-cev">${S.C && Object.keys(S.C).length ? Array.from({ length: S.n }, (_, p) => { const c = (S.C[p] || {})[k]; if (!c) return cevapKutusu(k, p, 'bos', '—'); const kc = kucuk(c), sup = kc[0] !== kucuk(S.harf) || supheli(k, kc); return cevapKutusu(k, p, (p === ben || oyGonderildi ? '' : 'btn') + (sup ? ' sup' : ''), esc(c) + (sup ? ' ⚠' : '')); }).join('') : ''}</div></div>`).join('')}</div>
        <button class="is-b ana" data-a="oy" ${oyGonderildi ? 'disabled' : ''}>${oyGonderildi ? 'Oyun gönderildi ✓' : 'Oyumu gönder'}</button>`;
      if (!LISTE) veriYukle().then(() => { if (S && S.d === 'oy') { ciziliAsama = ''; goster(); } });
      yanCiz(); tik();
    }
    function oyGonder() { if (oyGonderildi || izle) return; oyGonderildi = true; const L = [...oyum]; degistir(d => { if (d.d !== 'oy' || d.V[ben]) return false; d.V[ben] = L; }); const b = q('[data-a=oy]'); if (b) { b.disabled = true; b.textContent = 'Oyun gönderildi ✓'; } }
    function sonucEkrani() {
      const { A } = puanla(S, mod === 'yz' ? dene : null), R = S.R[S.R.length - 1] || [];
      const son = S.tur >= S.turSay;
      kok.innerHTML = `${ust(`<span>Tur <b>${S.tur}/${S.turSay}</b> sonuçları</span>`)}
        <div class="is-tab">${KAT.map(([k, a]) => `<div class="k"><h4>${a}</h4><div class="is-cev">${Array.from({ length: S.n }, (_, p) => { const x = A[k + ':' + p], c = (S.C[p] || {})[k]; return `<div style="--c:${RENK[p]}" class="${!c ? 'bos' : x.ok ? 'gec' : 'gecmez'}"><small>${esc(ad(p))}</small>${c ? esc(c) : '—'}${x.puan ? `<b class="pu">+${x.puan}</b>` : ''}</div>`; }).join('')}</div></div>`).join('')}</div>
        <div class="is-skor">${S.P.map((v, p) => [v, p]).sort((a, b) => b[0] - a[0]).map(([v, p]) => `<div class="${p === ben && !izle ? 'ben' : ''}"><span style="color:${RENK[p]}">${esc(ad(p))}</span><span>+${R[p] || 0} · <b>${v}</b></span></div>`).join('')}</div>
        ${yonetici() ? `<button class="is-b ana" data-a="ileri">${son ? '🏁 Sonuçları gör' : '▶ Sonraki tur'}</button>` : '<div class="is-not">Sonraki turu masayı yöneten başlatacak.</div>'}`;
      ses('score');
    }
    function bitisEkrani() {
      const sira = S.P.map((v, p) => [v, p]).sort((a, b) => b[0] - a[0]), kaz = sira[0][1], ber = sira.length > 1 && sira[0][0] === sira[1][0];
      const anahtar = (oda ? oda.kod : 'yz') + ':' + S.mac;
      if (sayilan !== anahtar && !izle) { sayilan = anahtar; D.oyn++; if (kaz === ben && !ber) { D.galip++; api.submitScore(S.P[ben]); try { window.FX && FX.confetti(); } catch (e) { } } kaydet(); try { window.Progress && Progress.olay('isimsehir_bitti'); } catch (e) { } if (mod === 'ag' && window.Masa && Masa.sonuc) Masa.sonuc(oda, kaz === ben && !ber ? 1 : 0, 'm' + S.mac); ses(kaz === ben ? 'win' : 'lose'); }
      oyun._paylas = `İsim Şehir: ${S.P[ben]} puan${kaz === ben && !ber ? ', birinciyim! 🏆' : ''}\nerdevelop.com/oyunlar/#o/isimsehir`;
      kok.innerHTML = `<div class="is-menu"><h2>${ber ? '🤝 Berabere!' : kaz === ben && !izle ? '🏆 Kazandın!' : `${esc(ad(kaz))} kazandı`}</h2>
        <div class="is-skor">${sira.map(([v, p], i) => `<div class="${p === ben && !izle ? 'ben' : ''}"><span>${i + 1}. <span style="color:${RENK[p]}">${esc(ad(p))}</span></span><b>${v}</b></div>`).join('')}</div>
        ${yonetici() ? '<button class="is-b ana" data-a="yine">🔁 Yeniden oyna</button>' : '<div class="is-not">Yeni oyunu masayı yöneten başlatabilir.</div>'}<button class="is-b" data-a="paylas">Paylaş</button><button class="is-b" data-a="menu">Menü</button></div>`;
      if (mod === 'ag' && oda && yonetici()) oda.bitir();
    }
    function bekleEkrani() { kok.innerHTML = '<div class="is-menu"><p>Oyun hazırlanıyor…</p></div>'; }
    /* ---------- başlatma ---------- */
    function yzBasla() {
      temizle(); mod = 'yz'; izle = false; ben = 0; taslak = {};
      kok.innerHTML = '<div class="is-menu"><p>Kelimeler yükleniyor…</p></div>';
      veriYukle().then(() => { if (!canli) return; S = IS.yeni({ n: 1 + D.rakip, bot: Array.from({ length: 1 + D.rakip }, (_, p) => p > 0), sev: D.sev, turSay: D.turSay }); IS.yeniTur(S, Date.now()); goster(); saatT = setInterval(tik, 250); }).catch(() => { kok.innerHTML = '<div class="is-menu"><p>Kelimeler yüklenemedi.</p><button class="is-b" data-a="menu">Menü</button></div>'; });
    }
    function agLobi() {
      temizle(); if (!window.Masa) { kok.innerHTML = '<div class="is-menu"><p>Çevrimiçi bölüm yüklenemedi.</p><button class="is-b" data-a="menu">‹ Geri</button></div>'; return; } mod = 'ag';
      veriYukle().catch(() => { });
      lobi = Masa.lobi(kok, { oyun: 'isimsehir', koltuk: 4, koltukSec: [2, 4], enAz: 2, botlu: true, baslik: 'İsim Şehir', onGeri: menu, onIzle: o => { lobi = null; agBasla(o); },
        baslat: o => { const K = o.koltuklar(), Y = IS.yeni({ n: K.length, bot: K.map(k => !k), sev: 1, turSay: D.turSay }); IS.yeniTur(Y, Masa.simdi()); return o.baslat(Y); }, onOda: o => { lobi = null; agBasla(o); } });
    }
    function agBasla(o) {
      oda = o; mod = 'ag'; izle = !!o.izleyici; ben = izle ? 0 : Math.max(0, o.ben); taslak = {};
      odaBirak = o.dinle(v => { if (!v) { kok.innerHTML = '<div class="is-menu"><p>Masa kapandı.</p><button class="is-b ana" data-a="menu">Menü</button></div>'; S = null; return; } const d = o.durum(); if (!d) return; ben = izle ? 0 : Math.max(0, o.ben); S = d; goster(); });
      saatT = setInterval(tik, 250);
    }
    kok.addEventListener('click', e => {
      const sb = e.target.closest('[data-s]'); if (sb) { D[sb.dataset.s] = +sb.dataset.v; kaydet(); ses('click'); return menu(); }
      const ob = e.target.closest('button[data-o]'); if (ob && S && S.d === 'oy' && !oyGonderildi) { const k = ob.dataset.o; if (oyum.has(k)) { oyum.delete(k); ob.classList.remove('itiraz'); } else { oyum.add(k); ob.classList.add('itiraz'); } ses('tap'); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'yz') yzBasla(); else if (a === 'ag') agLobi(); else if (a === 'menu') menu();
      else if (a === 'cik') { if (S && S.d !== 'bitti' && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = '✕?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.emin; b.textContent = '‹'; } }, 2500); return; } menu(); }
      else if (a === 'dur') { if (!S || S.d !== 'yaz' || gonderdim) return; const C = cevaplarim(); if (Object.keys(C).length < 3 && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = 'Az cevap var, yine de bitir?'; return; } const t = simdi(); gonderdim = true; ses('win');
        degistir(d => { if (d.d !== 'yaz') return false; if (!d.C[ben]) d.C[ben] = C; if (!d.dur) d.dur = Math.min(IS.bitis(d), t + DUR_EK); }); kok.querySelectorAll('.is-kat input,.is-dur').forEach(x => x.disabled = true); mesaj('Cevapların gönderildi. Diğerleri bekleniyor…'); }
      else if (a === 'oy') oyGonder();
      else if (a === 'ileri') { degistir(d => { if (d.d !== 'sonuc') return false; if (d.tur >= d.turSay) d.d = 'bitti'; else IS.yeniTur(d, simdi()); }); }
      else if (a === 'yine') { if (mod === 'yz') return yzBasla(); const K = oda.koltuklar(), Y = IS.yeni({ n: S.n, bot: K.map(k => !k), sev: 1, turSay: S.turSay, mac: (S.mac || 1) + 1 }); IS.yeniTur(Y, simdi()); oda.yeniden(Y); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    api.onCleanup(() => { canli = false; temizle(); root.classList.remove('is-mount'); });
    menu();
    if (/[?&]istest/.test(location.search)) window.__is = { S: () => S, tik };
  }
});
})();
