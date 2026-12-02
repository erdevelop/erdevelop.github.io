/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Bayrak Bil — 195 ülkenin (BM üyeleri ve iki gözlemci devlet) bayrakları ve başkentleri. Kipler: Bayrak (bayraktan ülkeyi bul),
   Ters (ülke adına göre bayrağı seç), Başkent, Seri (ilk yanlışa kadar), kıta seçimi ve herkese aynı 10 sorulu günün testi.
   Veri: oyunlar/veri/ulkeler.json + veri/bayrak/*.svg (flag-icons, i18n-iso-countries, countries-list; MIT). */
(function () {
'use strict';
if (!window.registerGame) return;
const KITA = ['Avrupa', 'Asya', 'Afrika', 'Amerika', 'Okyanusya'], KITA_EN = { Avrupa: 'Europe', Asya: 'Asia', Afrika: 'Africa', Amerika: 'Americas', Okyanusya: 'Oceania' };
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bay = k => `<img src="veri/bayrak/${k}.svg" alt="" draggable="false">`;
const CSS = `
.by-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.by{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:9px;-webkit-user-select:none;user-select:none}
.by-menu{display:flex;flex-direction:column;gap:9px}.by-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.by-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.by-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);text-align:left}.by-b small{display:block;font-weight:600;font-size:12.5px;color:var(--ink-soft);margin-top:2px}.by-b.ana{background:var(--accent);color:#fff}.by-b.ana small{color:rgba(255,255,255,.85)}
.by-sec{display:flex;gap:5px;flex-wrap:wrap}.by-sec button{flex:1 0 auto;padding:8px 10px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:12.5px;color:var(--ink)}.by-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.by-ust{display:flex;gap:6px;align-items:center}.by-ust>button{flex:none;width:42px;height:40px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}.by-ust .by-sk{flex:1;font-weight:800;color:var(--ink-soft);font-size:13.5px;text-align:right}
.by-ilerle{display:flex;gap:4px}.by-ilerle i{flex:1;height:6px;border-radius:3px;background:var(--bg2)}.by-ilerle i.d{background:#4ade80}.by-ilerle i.y{background:#fb7185}.by-ilerle i.s{background:var(--accent)}
.by-soru{padding:14px;border-radius:16px;background:var(--card);box-shadow:inset 0 0 0 2px var(--accent-soft);text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.by-soru .bb{width:min(260px,70%);aspect-ratio:4/3;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 6px 18px rgba(0,0,0,.1)}.by-soru .bb img{width:100%;height:100%;display:block;object-fit:cover}
.by-soru h3{margin:0;font-size:22px}.by-soru p{margin:0;font-weight:700;color:var(--ink-soft);font-size:14px}
.by-sk4{display:grid;grid-template-columns:1fr 1fr;gap:8px}.by-sk4 button{padding:13px 8px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);min-height:54px}
.by-sk4.bayraklar button{padding:8px}.by-sk4.bayraklar img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;display:block;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.by-sk4 button.dogru{background:#bbf7d0;color:#166534;box-shadow:inset 0 0 0 3px #4ade80}.by-sk4 button.yanlis{background:#fecdd3;color:#9f1239;box-shadow:inset 0 0 0 3px #fb7185}.by-sk4 button:disabled{cursor:default}
.by-not{text-align:center;font-weight:700;font-size:13.5px;color:var(--ink-soft);min-height:18px}
.by-son{display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:16px;background:var(--card);box-shadow:0 0 0 2px var(--accent-soft);text-align:center}.by-son h3{margin:0;font-size:22px}.by-son p{margin:0;font-weight:700;color:var(--ink-soft)}.by-son .izgara{font-size:20px;letter-spacing:2px}
`;
registerGame({
  id: 'bayrak', title: 'Bayrak Bil', category: 'Bulmaca', tags: 'bayrak bil ülkeler başkentler dünya coğrafya bilgi yarışması kıtalar günlük', noRestart: true, gunluk: true,
  aciklama: 'Dünyanın 195 ülkesinin bayraklarını ve başkentlerini ne kadar biliyorsun? Bayraktan ülke, ülkeden bayrak, başkentler, seri kipi ve günün testi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef2ff"/><rect x="10" y="16" width="34" height="25" rx="3" fill="#e30a17"/><circle cx="23" cy="28.500" r="6" fill="#fff"/><circle cx="25" cy="28.500" r="4.800" fill="#e30a17"/><rect x="48" y="16" width="34" height="25" rx="3" fill="#0055a4"/><rect x="59" y="16" width="12" height="25" fill="#fff"/><rect x="71" y="16" width="11" height="25" rx="0" fill="#ef4135"/><rect x="10" y="49" width="34" height="25" rx="3" fill="#000"/><rect x="10" y="57.300" width="34" height="8.400" fill="#dd0000"/><rect x="10" y="65.700" width="34" height="8.300" fill="#ffce00"/><rect x="48" y="49" width="34" height="25" rx="3" fill="#fff" stroke="#e2e8f0"/><circle cx="65" cy="61.500" r="7" fill="#bc002d"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  shareText() { return this._paylas || 'Bayrak Bil: dünyanın bayraklarını tanı!'; },
  render(root, api) {
    const oyun = this, GN = gun();
    if (!document.getElementById('by-css')) { const s = document.createElement('style'); s.id = 'by-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('by-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, kita: 'hepsi', oyn: 0, enSeri: 0, gunB: -1, gunO: null, dil: window.Dil && Dil.en ? 'en' : 'tr' }, (api.loadState && api.loadState()) || {});
    const EN = () => D.dil === 'en', t = (tr, en) => EN() ? en : tr, ad = u => EN() ? u.ae || u.a : u.a, bk = u => EN() ? u.be || u.b : u.b, kt = k => EN() ? KITA_EN[k] || k : k;
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'by' }); root.append(kok); const q = s => kok.querySelector(s);
    let U = null, T = null, canli = true;
    kok.innerHTML = `<p style="text-align:center;font-weight:700;color:var(--ink-soft)">${t('Yükleniyor…', 'Loading…')}</p>`;
    fetch('veri/ulkeler.json').then(r => r.json()).then(v => { U = v; if (canli) menu(); }).catch(() => { kok.innerHTML = `<p style="text-align:center">${t('Veriler yüklenemedi.', 'Could not load data.')}</p>`; });
    const havuz = (kip) => U.filter(u => (D.kita === 'hepsi' || u.t === D.kita) && (kip !== 'baskent' || u.b));
    function menu() {
      T = null; const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="by-menu"><h2>🏳️ ${t('Bayrak Bil', 'Flag Quiz')}</h2><p>${t('Dünyanın 195 ülkesi: bayraklar ve başkentler.', 'All 195 countries of the world: flags and capitals.')}</p>
        <div class="by-sec">${[['tr', '🇹🇷 Türkçe'], ['en', '🇬🇧 English']].map(([k, x]) => `<button data-dil="${k}" class="${D.dil === k ? 'ak' : ''}">${x}</button>`).join('')}</div>
        <button class="by-b ana" data-a="gunluk">📅 ${t('Günün testi', 'Daily quiz')}${g ? ` · ${D.gunO.d}/10 ✓` : ''}<small>${t('Herkese aynı 10 soru: bayrak ve başkent karışık', 'The same 10 questions for everyone: flags and capitals')}</small></button>
        <p style="text-align:left;font-size:13px;font-weight:800">${t('Serbest oyunda kıta:', 'Continent for free play:')}</p>
        <div class="by-sec">${[['hepsi', t('Tümü', 'All')], ...KITA.map(k => [k, kt(k)])].map(([k, x]) => `<button data-kita="${k}" class="${D.kita === k ? 'ak' : ''}">${x}</button>`).join('')}</div>
        <button class="by-b" data-a="bayrak">🏳️ ${t('Bayraktan ülke', 'Flag to country')}<small>${t('Bayrağı gör, ülkesini seç', 'See the flag, pick the country')}</small></button>
        <button class="by-b" data-a="ters">🔁 ${t('Ülkeden bayrak', 'Country to flag')}<small>${t('Ülkenin adını oku, bayrağını seç', 'Read the country, pick its flag')}</small></button>
        <button class="by-b" data-a="baskent">🏛️ ${t('Başkentler', 'Capitals')}<small>${t('Ülkenin başkentini seç', 'Pick the capital city')}</small></button>
        <button class="by-b" data-a="seri">🔥 ${t('Seri', 'Streak')}<small>${t('Karışık sorular, ilk yanlışa kadar. Rekorun: ', 'Mixed questions until your first mistake. Your best: ')}${D.enSeri}</small></button></div>`;
    }
    function soruUret(kip, r, H) {
      const u = H[Math.floor(r() * H.length)], t = kip === 'karisik' ? (r() < .4 ? 'baskent' : r() < .5 ? 'ters' : 'bayrak') : kip;
      const aday = U.filter(x => x !== u && (t !== 'baskent' || x.b)), ayni = aday.filter(x => x.t === u.t), sec = [u];
      while (sec.length < 4) { const k = ayni.length > 6 && r() < .75 ? ayni : aday; const x = k[Math.floor(r() * k.length)]; if (!sec.includes(x)) sec.push(x); }
      for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sec[i], sec[j]] = [sec[j], sec[i]]; }
      return { u, t: t === 'baskent' && !u.b ? 'bayrak' : t, sec };
    }
    function basla(kip) {
      const g = kip === 'gunluk', r = rng(g ? 91000 + GN * 17 : (Math.random() * 2 ** 31) | 0);
      let H = g ? U.slice() : havuz(kip === 'seri' ? 'karisik' : kip); if (!H.length) H = U.slice();
      const Q = []; const kullan = new Set();
      const n = kip === 'seri' ? 1 : 10;
      for (let i = 0; i < n; i++) { let s, d = 0; do { s = soruUret(g || kip === 'seri' ? 'karisik' : kip, r, H); d++; } while (kullan.has(s.u.k) && d < 30); kullan.add(s.u.k); Q.push(s); }
      T = { kip, g, Q, i: 0, son: [], r, H, kullan, t0: Date.now(), cevap: false };
      kok.innerHTML = `<div class="by-ust"><button data-a="menu" aria-label="Menü">‹</button><span class="by-sk" id="by-sk"></span></div>${kip === 'seri' ? '' : `<div class="by-ilerle" id="by-il">${Q.map(() => '<i></i>').join('')}</div>`}<div id="by-s"></div><div class="by-not" id="by-n"></div>`;
      soru();
    }
    function soru() {
      const s = T.Q[T.i]; T.cevap = false; if (T.kip !== 'seri') q('#by-il').children[T.i].className = 's';
      q('#by-sk').textContent = T.kip === 'seri' ? `${t('Seri', 'Streak')}: ${T.son.length} · ${t('rekor', 'best')} ${D.enSeri}` : `${T.i + 1}/${T.Q.length}`;
      let ust = '', sec = '';
      if (s.t === 'bayrak') { ust = `<div class="bb">${bay(s.u.k)}</div><p>${t('Bu hangi ülkenin bayrağı?', 'Which country’s flag is this?')}</p>`; sec = `<div class="by-sk4">${s.sec.map(x => `<button data-k="${x.k}">${esc(ad(x))}</button>`).join('')}</div>`; }
      else if (s.t === 'ters') { ust = `<p>${t('Bayrağını bul:', 'Find the flag of:')}</p><h3>${esc(ad(s.u))}</h3>`; sec = `<div class="by-sk4 bayraklar">${s.sec.map(x => `<button data-k="${x.k}" aria-label="${t('Bayrak', 'Flag')}">${bay(x.k)}</button>`).join('')}</div>`; }
      else { ust = `<div class="bb" style="width:min(120px,36%)">${bay(s.u.k)}</div><h3>${esc(ad(s.u))}</h3><p>${t('Başkenti neresi?', 'What is the capital?')}</p>`; sec = `<div class="by-sk4">${s.sec.map(x => `<button data-k="${x.k}">${esc(bk(x))}</button>`).join('')}</div>`; }
      q('#by-s').innerHTML = `<div class="by-soru">${ust}</div>${sec}`; q('#by-n').textContent = '';
    }
    function cevap(k) {
      const s = T.Q[T.i], ok = k === s.u.k; T.cevap = true; T.son.push(ok ? 1 : 0); ses(ok ? 'score' : 'bad');
      kok.querySelectorAll('.by-sk4 button').forEach(b => { b.disabled = true; if (b.dataset.k === s.u.k) b.classList.add('dogru'); else if (b.dataset.k === k) b.classList.add('yanlis'); });
      if (T.kip !== 'seri') q('#by-il').children[T.i].className = ok ? 'd' : 'y';
      const bilgi = `${esc(ad(s.u))}${s.u.b ? ' · ' + t('başkent', 'capital') + ': ' + esc(bk(s.u)) : ''} · ${kt(s.u.t)}`;
      q('#by-n').innerHTML = `${ok ? '✅' : '❌'} ${bilgi}<br><button class="by-b ana" data-a="sonraki" style="text-align:center;margin-top:8px;width:100%">${T.kip === 'seri' ? (ok ? t('Devam ›', 'Continue ›') : t('Sonucu gör', 'See result')) : T.i + 1 < T.Q.length ? t('Sonraki ›', 'Next ›') : t('Sonucu gör', 'See result')}</button>`;
    }
    function sonraki() {
      if (T.kip === 'seri') { if (!T.son[T.son.length - 1]) return bitir(); let s, d = 0; do { s = soruUret('karisik', T.r, T.H); d++; } while (T.kullan.has(s.u.k) && d < 40); T.kullan.add(s.u.k); if (T.kullan.size >= T.H.length) T.kullan.clear(); T.Q.push(s); T.i++; return soru(); }
      if (T.i + 1 < T.Q.length) { T.i++; soru(); } else bitir();
    }
    function bitir() {
      const d = T.son.reduce((a, b) => a + b, 0), izgara = T.son.map(v => v ? '🟩' : '🟥').join(''); D.oyn++;
      if (T.kip === 'seri') { const yeni = d > D.enSeri; if (yeni) D.enSeri = d; kaydet(); api.submitScore(d); ses(yeni ? 'win' : 'lose');
        oyun._paylas = t(`Bayrak Bil serisi: art arda ${d} doğru 🔥`, `Flag Quiz streak: ${d} correct in a row 🔥`) + '\nerdevelop.com/oyunlar/#o/bayrak';
        kok.innerHTML = `<div class="by-son"><h3>${yeni && d ? t('🏆 Yeni rekor!', '🏆 New record!') : t('Seri bitti', 'Streak over')}</h3><p>${t('Art arda', 'In a row:')} <b>${d}</b> ${t('doğru · rekorun', 'correct · best')} ${D.enSeri}</p><button class="by-b ana" data-a="seri" style="text-align:center">↻ ${t('Yeniden dene', 'Try again')}</button><button class="by-b" data-a="paylas" style="text-align:center">${t('Paylaş', 'Share')}</button><button class="by-b" data-a="menu" style="text-align:center">${t('Menü', 'Menu')}</button></div>`; return; }
      if (T.g) { D.gunO = { g: GN, d, z: izgara }; if (window.Seri) Seri.kaydet('bayrak', GN, { ok: d >= 6, b: d >= 10 ? 3 : d >= 8 ? 2 : d >= 6 ? 1 : 0 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      kaydet(); ses(d >= 8 ? 'win' : 'click'); try { window.Progress && Progress.olay('bayrak_bitti'); } catch (e) { }
      oyun._paylas = `${t('Bayrak Bil', 'Flag Quiz')}${T.g ? ' · ' + t('günün testi', 'daily quiz') + ' #' + (GN + 1) : ''}: ${d}/10\n${izgara}\nerdevelop.com/oyunlar/#o/bayrak`;
      kok.innerHTML = `<div class="by-son"><h3>${d === 10 ? t('🏆 Kusursuz!', '🏆 Perfect!') : d >= 8 ? t('👏 Harika!', '👏 Great!') : d >= 5 ? t('Fena değil!', 'Not bad!') : t('Biraz daha çalışalım', 'Keep practising')}</h3><p class="izgara">${izgara}</p><p>${d}/10 ${t('doğru', 'correct')}</p>
        <button class="by-b ana" data-a="${T.g ? 'bayrak' : T.kip}" style="text-align:center">↻ ${T.g ? t('Serbest oyna', 'Free play') : t('Yeni tur', 'New round')}</button><button class="by-b" data-a="paylas" style="text-align:center">${t('Paylaş', 'Share')}</button><button class="by-b" data-a="menu" style="text-align:center">${t('Menü', 'Menu')}</button></div>`;
      if (T.g && window.Seri) kok.appendChild(Seri.panel('bayrak', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: t('Günün testi', 'Daily quiz'), api }));
    }
    kok.addEventListener('click', e => {
      const kb0 = e.target.closest('[data-kita]'); if (kb0) { D.kita = kb0.dataset.kita; kaydet(); ses('click'); return menu(); }
      const dl = e.target.closest('[data-dil]'); if (dl) { D.dil = dl.dataset.dil; kaydet(); ses('click'); return menu(); }
      const kb = e.target.closest('.by-sk4 button'); if (kb && T && !T.cevap) return cevap(kb.dataset.k);
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'menu') menu(); else if (a === 'sonraki') sonraki();
      else if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) { kok.innerHTML = `<div class="by-son"><h3>${t('Bugünün testi tamam', 'Today’s quiz is done')}</h3><p class="izgara">${D.gunO.z}</p><p>${D.gunO.d}/10 ${t('doğru. Yarın yeni sorular!', 'correct. New questions tomorrow!')}</p><button class="by-b ana" data-a="seri" style="text-align:center">🔥 ${t('Seri kipine geç', 'Play streak mode')}</button><button class="by-b" data-a="menu" style="text-align:center">${t('Menü', 'Menu')}</button></div>`; if (window.Seri) kok.appendChild(Seri.panel('bayrak', { etiketler: ['0–5', '6–7', '8–9', '10'], baslik: t('Günün testi', 'Daily quiz'), api })); return; } basla('gunluk'); }
      else if (['bayrak', 'ters', 'baskent', 'seri'].includes(a)) basla(a);
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast(t('Sonuç kopyalandı', 'Result copied')); } catch (x) { } }
    });
    api.onCleanup(() => { canli = false; root.classList.remove('by-mount'); });
    if (/[?&]bytest/.test(location.search)) window.__by = { T: () => T };
  }
});
})();
