/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kelime Oyunu — televizyondaki biçim: 4'ten 10 harfe ikişer, toplam 14 soru, 4 dakika. Her harf 100 puan.
   "Harf al" rastgele bir harfi açar (soru 100 puan değer kaybeder). "Cevapla" ana saati durdurur, 20 saniyede yazarsın:
   doğruysa sorunun kalan değeri eklenir, yanlışsa ya da süre biterse o kadar düşer. Günün yarışması herkese aynı sorular. */
(function () {
'use strict';
const UZ = [4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10], ANA = 240, CEVAP = 20;
const rng = t => () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const norm = s => String(s || '').toLocaleUpperCase('tr-TR').replace(/Â/g, 'A').replace(/Î/g, 'İ').replace(/Û/g, 'U').replace(/[^A-ZÇĞİÖŞÜ]/g, '');
const gevsek = s => norm(s).replace(/Ç/g, 'C').replace(/Ğ/g, 'G').replace(/[İI]/g, 'I').replace(/Ö/g, 'O').replace(/Ş/g, 'S').replace(/Ü/g, 'U');
function sorular(L, tohum) {
  const r = rng(tohum), Q = [], kul = new Set();
  for (const n of UZ) { const A = L.filter(x => norm(x.w).length === n && !kul.has(x.w)); if (!A.length) continue; const s = A[(r() * A.length) | 0]; kul.add(s.w); Q.push({ w: norm(s.w), g: s.w, d: s.d }); }
  return Q;
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { sorular, norm, gevsek, UZ }; return; }
if (!window.registerGame) return;
const CSS = `
.ko-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.ko{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:10px}
.ko-ust{display:flex;gap:6px;align-items:stretch}.ko-ust>button{padding:8px 11px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}
.ko-kut{flex:1;display:flex;gap:6px}.ko-kut div{flex:1;padding:6px;border-radius:12px;background:var(--bg2);text-align:center;font-weight:800;font-size:11px;color:var(--ink-soft);line-height:1.15}.ko-kut b{display:block;font-size:19px;color:var(--ink)}
.ko-kut div.az b{color:#dc2626}.ko-kut div.dur{background:#fde68a}
.ko-sahne{border-radius:20px;padding:16px 12px;background:radial-gradient(circle at 50% 0%,#3b3fa8,#1e1b4b 75%);color:#fff;display:flex;flex-direction:column;gap:14px;align-items:center;box-shadow:0 8px 22px rgba(30,27,75,.3)}
.ko-no{font-size:12px;font-weight:800;letter-spacing:.08em;color:#c7d2fe}
.ko-tanim{font-size:clamp(17px,4.6vw,21px);font-weight:800;text-align:center;line-height:1.35;min-height:2.7em;display:grid;place-items:center}
.ko-kutular{display:flex;gap:4px;justify-content:center;flex-wrap:nowrap;width:100%}
.ko-kutular i{flex:1 1 0;min-width:0;max-width:40px;aspect-ratio:.85;border-radius:8px;background:#312e81;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 0 0 2px #6366f1;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:min(5.4vw,22px);color:#fff}
.ko-kutular i.acik{background:#fbbf24;color:#1e1b4b;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2);animation:koA .35s}@keyframes koA{from{transform:rotateY(90deg)}}
.ko-kutular i.dogru{background:#22c55e;color:#fff}.ko-kutular i.yanlis{background:#ef4444;color:#fff}
.ko-deger{font-weight:900;font-size:14px;color:#fde68a}
.ko-alt{display:flex;gap:8px}.ko-alt button{flex:1;padding:14px;border-radius:14px;font-weight:900;font-size:16px;color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.2)}
.ko-alt .harf{background:#6366f1}.ko-alt .cevap{background:#16a34a}.ko-alt button:disabled{opacity:.45}
.ko-giris{display:flex;gap:8px}.ko-giris input{flex:1;min-width:0;padding:13px;border-radius:13px;border:2px solid var(--accent);background:var(--card);color:var(--ink);font-size:18px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}
.ko-giris button{padding:13px 16px;border-radius:13px;background:var(--accent);color:#fff;font-weight:900}
.ko-sayac{height:6px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden;width:100%}.ko-sayac i{display:block;height:100%;background:#fbbf24;transition:width .25s linear}
.ko-sonuc{font-weight:900;font-size:16px;text-align:center;min-height:22px}
.ko-menu{display:flex;flex-direction:column;gap:9px;width:min(440px,100%);margin:0 auto}.ko-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.ko-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.ko-menu button{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.ko-menu button.ana{background:var(--accent);color:#fff}
.ko-ozet{display:flex;flex-direction:column;gap:4px;max-height:none}.ko-ozet div{display:flex;gap:8px;align-items:center;padding:7px 10px;border-radius:10px;background:var(--bg2);font-weight:700;font-size:13px}.ko-ozet b{flex:1}.ko-ozet span{font-weight:900}
.ko-son{display:flex;flex-direction:column;gap:9px;text-align:center}.ko-son h3{margin:0;font-size:24px}.ko-son .s{display:flex;gap:6px}.ko-son .s button{flex:1;padding:12px;border-radius:12px;background:var(--bg2);font-weight:800;color:var(--ink)}.ko-son .s button.ana{background:var(--accent);color:#fff}
`;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
registerGame({
  id: 'kelimeoyunu', title: 'Kelime Oyunu', category: 'Kelime', noRestart: true, gunluk: true,
  tags: 'kelime oyunu televizyon yarışma harf al tanım bil 4 dakika 14 soru günlük',
  aciklama: 'Televizyondaki gibi: tanımı oku, kelimeyi bil. 4’ten 10 harfe 14 soru, 4 dakika; harf aldıkça sorunun değeri düşer. Günün yarışması herkese aynı.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#1e1b4b"/><circle cx="45" cy="30" r="18" fill="none" stroke="#fbbf24" stroke-width="3.500" stroke-dasharray="80 40" transform="rotate(-90 45 30)"/><text x="45" y="36" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="system-ui">240</text>' + ['K', '', 'L', '', 'M', 'E'].map((h, i) => `<rect x="${8 + i * 13}" y="60" width="11" height="14" rx="2.500" fill="${h ? '#fbbf24' : '#4338ca'}"/><text x="${13.500 + i * 13}" y="71" text-anchor="middle" font-size="9" font-weight="900" fill="#1e1b4b" font-family="system-ui">${h}</text>`).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="9" width="5" height="7" rx="1"/><rect x="9.500" y="9" width="5" height="7" rx="1"/><rect x="17" y="9" width="5" height="7" rx="1"/><path d="M12 3v3M8 5l1 1M16 5l-1 1"/></svg>',
  shareText() { return (this._p && this._p()) || 'Kelime Oyunu'; },
  render(root, api) {
    if (!document.getElementById('ko-css')) { const s = document.createElement('style'); s.id = 'ko-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('ko-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, en: 0, oyn: 0, gunB: -1, gunO: null }, (api.loadState && api.loadState()) || {});
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = document.createElement('div'); kok.className = 'ko'; root.append(kok); const q = s => kok.querySelector(s);
    const GN = gun();
    let L = null, Q = [], i = 0, acik = new Set(), puan = 0, kalanAna = ANA, kalanCvp = 0, kip = '', T = 0, son0 = 0, gunluk = false, sonuclar = [], paylasMetin = '', bekliyor = false;
    this._p = () => paylasMetin;
    function menu() {
      clearInterval(T); const g = D.gunO && D.gunO.g === GN;
      kok.innerHTML = `<div class="ko-menu"><h2>🎙️ Kelime Oyunu</h2><p>Tanımı oku, kelimeyi bil! 4’ten 10 harfe ikişer, 14 soru ve 4 dakikan var. Her harf 100 puan; harf aldıkça sorunun değeri düşer. “Cevapla”ya basınca saat durur, 20 saniyede yazarsın; yanlış cevap puan götürür.</p>
        <button class="ana" data-a="gunluk">📅 Günün yarışması${g ? ` ✓ ${D.gunO.p} puan` : ''}</button><button data-a="serbest">🎲 Yeni yarışma</button>
        ${D.oyn ? `<p>${D.oyn} yarışma · en yüksek ${D.en} puan</p>` : ''}</div>`;
    }
    async function yukle() { if (L) return L; const t = await (await fetch('veri/kelimeoyunu-tr.txt')).text(); L = t.trim().split('\n').map(s => { const [w, d] = s.split('|'); return { w: (w || '').trim(), d: (d || '').trim() }; }).filter(x => x.w && x.d); return L; }
    async function basla(g) {
      await yukle(); gunluk = g; Q = sorular(L, g ? 61000 + GN * 29 : (Math.random() * 2 ** 31) | 0); i = 0; puan = 0; kalanAna = ANA; sonuclar = []; kip = 'ana';
      kok.innerHTML = `<div class="ko-ust"><button data-a="menu">☰</button><div class="ko-kut"><div id="ko-sk"><b id="ko-s">4:00</b>süre</div><div><b id="ko-p">0</b>puan</div><div><b id="ko-n">1/14</b>soru</div></div></div>
        <div class="ko-sahne"><div class="ko-no" id="ko-no"></div><div class="ko-tanim" id="ko-t"></div><div class="ko-kutular" id="ko-k"></div><div class="ko-deger" id="ko-d"></div><div class="ko-sayac" id="ko-c" hidden><i></i></div></div>
        <div class="ko-sonuc" id="ko-r"></div><div id="ko-alan"></div>`;
      soru(); son0 = Date.now(); clearInterval(T); T = setInterval(tik, 250); ses('click');
    }
    const deger = () => Math.max(0, (Q[i].w.length - acik.size) * 100);
    function soru() { acik = new Set(); bekliyor = false; kip = 'ana'; q('#ko-r').textContent = ''; q('#ko-c').hidden = true; q('#ko-sk').classList.remove('dur');
      const s = Q[i]; q('#ko-no').textContent = `${s.w.length} HARFLİ · ${i + 1}. SORU`; q('#ko-t').textContent = s.d; q('#ko-n').textContent = `${i + 1}/${Q.length}`;
      q('#ko-alan').innerHTML = `<div class="ko-alt"><button class="harf" data-a="harf">🔤 Harf al</button><button class="cevap" data-a="cevapla">🙋 Cevapla</button></div>`; kutular(); }
    function kutular(sinif) { const s = Q[i]; q('#ko-k').innerHTML = [...s.w].map((h, k) => `<i class="${sinif ? sinif : acik.has(k) ? 'acik' : ''}">${sinif || acik.has(k) ? h : ''}</i>`).join(''); q('#ko-d').textContent = sinif ? '' : `Bu soru: ${deger()} puan`; }
    function tik() {
      const now = Date.now(), dt = (now - son0) / 1000; son0 = now;
      if (kip === 'ana') { kalanAna = Math.max(0, kalanAna - dt); if (kalanAna <= 0) return bitir('Süre doldu'); }
      else if (kip === 'cevap') { kalanCvp = Math.max(0, kalanCvp - dt); q('#ko-c i').style.width = (kalanCvp / CEVAP * 100) + '%'; if (kalanCvp <= 0) return degerlendir(null); }
      const s = Math.ceil(kalanAna); q('#ko-s').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; q('#ko-sk').classList.toggle('az', s <= 30);
    }
    function harfAl() { if (kip !== 'ana' || bekliyor) return; const s = Q[i], kap = [...s.w].map((_, k) => k).filter(k => !acik.has(k)); if (!kap.length) return;
      acik.add(kap[(Math.random() * kap.length) | 0]); ses('tap'); kutular();
      if (acik.size >= s.w.length) { sonuclar.push({ w: s.w, p: 0, d: 'acildi' }); q('#ko-r').textContent = 'Bütün harfler açıldı, puan yok.'; bekliyor = true; setTimeout(sonraki, 1400); } }
    function cevapla() { if (kip !== 'ana' || bekliyor) return; kip = 'cevap'; kalanCvp = CEVAP; q('#ko-sk').classList.add('dur'); q('#ko-c').hidden = false; ses('click');
      q('#ko-alan').innerHTML = `<form class="ko-giris" id="ko-f"><input id="ko-i" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="${Q[i].w.length} harf"><button>Tamam</button></form>`;
      const inp = q('#ko-i'); inp.focus(); q('#ko-f').onsubmit = e => { e.preventDefault(); degerlendir(inp.value); }; }
    function degerlendir(metin) {
      if (kip !== 'cevap') return; kip = 'bekle'; const s = Q[i], d = deger(), ok = metin != null && gevsek(metin) === gevsek(s.w);
      puan += ok ? d : -d; q('#ko-p').textContent = puan; sonuclar.push({ w: s.w, p: ok ? d : -d, d: ok ? 'dogru' : metin == null ? 'sure' : 'yanlis', y: metin });
      kutular(ok ? 'dogru' : 'yanlis'); q('#ko-r').innerHTML = ok ? `✅ Doğru! +${d}` : `${metin == null ? '⏰ Süre bitti' : '❌ Yanlış'} · cevap: <b>${s.g}</b> · −${d}`;
      q('#ko-c').hidden = true; q('#ko-alan').innerHTML = ''; ses(ok ? 'score' : 'bad'); setTimeout(sonraki, ok ? 1300 : 2200);
    }
    function sonraki() { if (!Q.length) return; i++; if (i >= Q.length) return bitir('Bütün sorular bitti'); soru(); son0 = Date.now(); }
    function bitir(neden) {
      clearInterval(T); kip = ''; for (let k = sonuclar.length; k < Q.length; k++) sonuclar.push({ w: Q[k].w, p: 0, d: 'yok' });
      D.oyn++; const rekor = puan > D.en; if (rekor) D.en = puan;
      if (gunluk) { if (!(D.gunO && D.gunO.g === GN)) { D.gunO = { g: GN, p: puan }; if (window.Seri) Seri.kaydet('kelimeoyunu', GN, { ok: puan > 0, b: puan >= 5000 ? 3 : puan >= 3500 ? 2 : puan >= 2000 ? 1 : 0 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } } }
      kaydet(); api.submitScore(Math.max(0, puan)); ses(puan > 0 ? 'win' : 'lose'); if (rekor && puan > 0) { try { window.FX && FX.confetti(); } catch (e) { } } try { window.Progress && Progress.olay('kelimeoyunu_bitti'); } catch (e) { }
      const dogru = sonuclar.filter(x => x.d === 'dogru').length, izg = sonuclar.map(x => x.d === 'dogru' ? '🟩' : x.d === 'yanlis' || x.d === 'sure' ? '🟥' : '⬜').join('');
      paylasMetin = `🎙️ Kelime Oyunu${gunluk ? ' · günün yarışması #' + (GN + 1) : ''}: ${puan} puan, ${dogru}/14 doğru, ${Math.ceil(kalanAna)} sn kaldı\n${izg}\nerdevelop.com/oyunlar/#o/kelimeoyunu`;
      kok.innerHTML = `<div class="ko-son"><h3>${rekor && puan > 0 ? '🏆 Yeni rekor!' : neden}</h3><div style="font-size:34px;font-weight:900">${puan} puan</div><div style="font-weight:700;color:var(--ink-soft)">${dogru}/14 doğru · ${Math.ceil(kalanAna)} saniye kaldı</div>
        <div class="ko-ozet">${sonuclar.map((x, k) => `<div><span>${x.d === 'dogru' ? '✅' : x.d === 'yanlis' || x.d === 'sure' ? '❌' : '·'}</span><b>${Q[k].g}</b><small style="color:var(--ink-soft)">${Q[k].d}</small><span>${x.p > 0 ? '+' : ''}${x.p}</span></div>`).join('')}</div>
        <div class="s"><button class="ana" data-a="serbest">🎲 Yeni yarışma</button><button data-a="paylas">Paylaş</button><button data-a="menu">Menü</button></div></div>`;
      if (gunluk && window.Seri) kok.appendChild(Seri.panel('kelimeoyunu', { etiketler: ['<2000', '2000+', '3500+', '5000+'], baslik: 'Günün yarışması', api }));
    }
    kok.addEventListener('click', e => {
      const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'gunluk') { if (D.gunO && D.gunO.g === GN) api.toast && api.toast(`Bugün ${D.gunO.p} puan yaptın; tekrar oynayabilirsin ama sıralamada ilk sonucun kalır.`); basla(true); }
      else if (a === 'serbest') basla(false); else if (a === 'menu') { clearInterval(T); menu(); }
      else if (a === 'harf') harfAl(); else if (a === 'cevapla') cevapla();
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    });
    const tus = e => { if (kip !== 'ana' || e.target.closest('input')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cevapla(); } else if (e.key.toLowerCase() === 'h') harfAl(); };
    addEventListener('keydown', tus);
    api.onCleanup(() => { clearInterval(T); removeEventListener('keydown', tus); root.classList.remove('ko-mount'); });
    menu();
    if (/[?&]kotest/.test(location.search)) window.__ko = { Q: () => Q, i: () => i };
  }
});
})();
