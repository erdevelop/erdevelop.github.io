/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Tabu — iki takım, aynı telefon. Anlatan, kartın üstündeki kelimeyi altındaki 5 yasaklı kelimeyi söylemeden takımına anlatır.
   Süre içinde bilinen her kart +1, yasaklı kelime söylenirse (karşı takım "Tabu!" der) −1. Turda en çok 3 pas. Kartlar oyunlar/veri/tabu-tr.txt'te. */
(function () {
'use strict';
if (!window.registerGame) return;
const CSS = `
.tb-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.tb{width:min(460px,100%);margin:0 auto;display:flex;flex-direction:column;gap:10px;-webkit-user-select:none;user-select:none}
.tb h2{margin:4px 0 0;text-align:center;font-size:25px}.tb p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.tb-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.tb-b.ana{background:var(--accent);color:#fff}
.tb-sec{display:flex;gap:6px;align-items:center}.tb-sec>span{flex:none;width:96px;font-weight:800;font-size:13px;color:var(--ink-soft)}.tb-sec button{flex:1;padding:10px 0;border-radius:11px;background:var(--bg2);font-weight:800;color:var(--ink)}.tb-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.tb-skor{display:flex;gap:8px}.tb-skor div{flex:1;padding:8px;border-radius:13px;background:var(--bg2);text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft);border:2px solid transparent}.tb-skor div b{display:block;font-size:24px;color:var(--ink)}.tb-skor div.ak{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,var(--bg2))}
.tb-kart{border-radius:20px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.12);text-align:center}
.tb-kart .ust{background:var(--c);color:#fff;padding:22px 12px;font-size:30px;font-weight:900;letter-spacing:.5px}
.tb-kart .alt{background:var(--card);padding:14px;display:flex;flex-direction:column;gap:7px}.tb-kart .alt span{font-size:19px;font-weight:800;color:var(--ink)}
.tb-kart.gel{animation:tbG .25s}@keyframes tbG{from{transform:translateX(40px);opacity:0}}
.tb-ust{display:flex;align-items:center;gap:8px}.tb-ust .sure{flex:1;height:10px;border-radius:5px;background:var(--bg2);overflow:hidden}.tb-ust .sure i{display:block;height:100%;background:var(--accent);transition:width .25s linear}.tb-ust b{font-size:20px;min-width:34px;text-align:right}
.tb-dug{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.tb-dug button{padding:16px 6px;border-radius:15px;font-weight:900;font-size:16px;color:#fff}.tb-dug .tabu{background:#f43f5e}.tb-dug .pas{background:#94a3b8}.tb-dug .dogru{background:#22c55e}.tb-dug button:disabled{opacity:.35}
`;
registerGame({
  id: 'tabu', title: 'Tabu', category: 'Kelime', tags: 'tabu yasaklı kelime anlatma parti oyunu takım arkadaş aile aynı telefon', noRestart: true,
  aciklama: 'Parti klasiği: kartın üstündeki kelimeyi, alttaki yasaklı kelimeleri söylemeden takımına anlat. İki takım, aynı telefon, süreye karşı.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#fdf2f8"/><rect x="18" y="8" width="54" height="74" rx="9" fill="#fff" stroke="#fbcfe8" stroke-width="2"/><rect x="18" y="8" width="54" height="22" rx="9" fill="#ec4899"/><rect x="18" y="20" width="54" height="10" fill="#ec4899"/><text x="45" y="24" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="system-ui">DENİZ</text>' + ['su', 'mavi', 'dalga', 'plaj', 'tuzlu'].map((w, i) => `<text x="45" y="${42 + i * 9}" text-anchor="middle" font-size="7.500" font-weight="800" fill="#475569" font-family="system-ui">${w}</text>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M5 8h14M9 12h6M9 15h6"/></svg>',
  shareText() { return this._paylas || 'Tabu: yasaklı kelimeleri söylemeden anlat!'; },
  render(root, api) {
    const oyun = this;
    if (!document.getElementById('tb-css')) { const s = document.createElement('style'); s.id = 'tb-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('tb-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, sure: 60, tur: 4, gor: [] }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'tb' }); root.append(kok); const q = s => kok.querySelector(s);
    let K = null, O = null, saatT = 0;
    const TAK = [['Kırmızı takım', '#ef4444'], ['Mavi takım', '#3b82f6']];
    kok.innerHTML = '<p>Kartlar yükleniyor…</p>';
    fetch('veri/tabu-tr.txt').then(r => r.text()).then(t => { K = t.trim().split('\n').map(s => { const [w, y] = s.split('|'); return { w, y: (y || '').split(',') }; }).filter(x => x.w && x.y.length === 5); menu(); }).catch(() => { kok.innerHTML = '<p>Kartlar yüklenemedi.</p>'; });
    function menu() {
      clearInterval(saatT); O = null;
      const sec = (k, A) => A.map(([v, t]) => `<button data-s="${k}" data-v="${v}" class="${D[k] === v ? 'ak' : ''}">${t}</button>`).join('');
      kok.innerHTML = `<h2>🚫 Tabu</h2><p>İki takım olun. Anlatan, kartın üstündeki kelimeyi alttaki 5 yasaklı kelimeyi kullanmadan takımına anlatır. Karşı takım telefona bakıp yasaklı kelime söylenirse "Tabu!" der.</p>
        <div class="tb-sec"><span>Tur süresi</span>${sec('sure', [[45, '45 sn'], [60, '60 sn'], [90, '90 sn']])}</div>
        <div class="tb-sec"><span>Tur sayısı</span>${sec('tur', [[3, '3'], [4, '4'], [6, '6']])}</div>
        <button class="tb-b ana" data-a="basla">▶ Oyunu başlat</button><p style="font-size:12.5px">${K.length} kart · Bilinen kart +1, Tabu −1, turda 3 pas hakkı</p>`;
    }
    function kartSec() { let L = K.filter(k => !D.gor.includes(k.w)); if (L.length < 10) { D.gor = []; L = K.slice(); } const k = L[Math.floor(Math.random() * L.length)]; D.gor.push(k.w); if (D.gor.length > K.length - 5) D.gor = D.gor.slice(-50); kaydet(); return k; }
    function hazir() {
      clearInterval(saatT); const t = O.takim;
      kok.innerHTML = `<div class="tb-skor">${TAK.map(([a, r], i) => `<div style="--c:${r}" class="${i === t ? 'ak' : ''}">${a}<b>${O.P[i]}</b></div>`).join('')}</div>
        <h2 style="color:${TAK[t][1]}">${TAK[t][0]}</h2><p>Tur ${Math.floor(O.n / 2) + 1}/${D.tur}. Anlatacak kişi telefonu alsın; karşı takımdan biri de kartı görebilecek şekilde yanında dursun.</p>
        <button class="tb-b ana" data-a="tur">▶ Hazırız, başlat (${D.sure} sn)</button><button class="tb-b" data-a="menu">Menü</button>`;
    }
    function turBasla() { O.bas = Date.now(); O.pas = 3; O.k = kartSec(); O.turP = 0; kartCiz(); saatT = setInterval(tik, 200); ses('click'); }
    function kartCiz() {
      const t = O.takim;
      kok.innerHTML = `<div class="tb-ust"><div class="sure"><i></i></div><b id="tb-s"></b></div>
        <div class="tb-kart gel" style="--c:${TAK[t][1]}"><div class="ust">${O.k.w.toLocaleUpperCase('tr-TR')}</div><div class="alt">${O.k.y.map(y => `<span>${y}</span>`).join('')}</div></div>
        <div class="tb-dug"><button class="tabu" data-a="tabu">🚫 Tabu<br><small>−1</small></button><button class="pas" data-a="pas" ${O.pas ? '' : 'disabled'}>Pas<br><small>${O.pas} hak</small></button><button class="dogru" data-a="dogru">✓ Bildi<br><small>+1</small></button></div>
        <div class="tb-skor">${TAK.map(([a, r], i) => `<div style="--c:${r}" class="${i === t ? 'ak' : ''}">${a}<b>${O.P[i]}${i === t ? ` <small style="font-size:13px">(${O.turP >= 0 ? '+' : ''}${O.turP})</small>` : ''}</b></div>`).join('')}</div>`;
      tik();
    }
    function tik() {
      const kal = O.bas + D.sure * 1000 - Date.now(), i = q('.sure i'), s = q('#tb-s'); if (i) i.style.width = Math.max(0, kal / (D.sure * 1000) * 100) + '%'; if (s) s.textContent = Math.max(0, Math.ceil(kal / 1000));
      if (kal <= 5000 && kal > 4800) ses('click');
      if (kal <= 0) { clearInterval(saatT); ses('lose'); try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) { } O.n++; O.takim = 1 - O.takim; if (O.n >= D.tur * 2) return bitti(); kok.innerHTML = `<h2>⏰ Süre doldu!</h2><p>${TAK[1 - O.takim][0]} bu tur <b>${O.turP >= 0 ? '+' : ''}${O.turP}</b> puan aldı.</p><button class="tb-b ana" data-a="sonraki">Devam</button>`; }
    }
    function bitti() {
      const k = O.P[0] === O.P[1] ? -1 : O.P[0] > O.P[1] ? 0 : 1; ses('win'); try { window.FX && FX.confetti(); } catch (e) { } try { window.Progress && Progress.olay('tabu_bitti'); } catch (e) { }
      oyun._paylas = `Tabu: ${TAK[0][0]} ${O.P[0]} – ${O.P[1]} ${TAK[1][0]} 🚫\nerdevelop.com/oyunlar/#o/tabu`;
      kok.innerHTML = `<h2>${k < 0 ? '🤝 Berabere!' : `🏆 ${TAK[k][0]} kazandı!`}</h2><div class="tb-skor">${TAK.map(([a, r], i) => `<div style="--c:${r}" class="${i === k ? 'ak' : ''}">${a}<b>${O.P[i]}</b></div>`).join('')}</div><button class="tb-b ana" data-a="basla">🔁 Yeniden</button><button class="tb-b" data-a="paylas">Paylaş</button><button class="tb-b" data-a="menu">Menü</button>`;
    }
    kok.addEventListener('click', e => {
      const sb = e.target.closest('[data-s]'); if (sb) { D[sb.dataset.s] = +sb.dataset.v; kaydet(); ses('click'); return menu(); }
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
      if (a === 'menu') menu(); else if (a === 'basla') { O = { P: [0, 0], takim: 0, n: 0 }; hazir(); } else if (a === 'tur') turBasla(); else if (a === 'sonraki') hazir();
      else if (a === 'dogru' || a === 'tabu' || a === 'pas') { if (!O || !O.k) return; if (a === 'dogru') { O.P[O.takim]++; O.turP++; ses('score'); } else if (a === 'tabu') { O.P[O.takim]--; O.turP--; ses('bad'); try { navigator.vibrate && navigator.vibrate(60); } catch (x) { } } else { O.pas--; ses('tap'); } O.k = kartSec(); kartCiz(); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    api.onCleanup(() => { clearInterval(saatT); root.classList.remove('tb-mount'); });
  }
});
})();
