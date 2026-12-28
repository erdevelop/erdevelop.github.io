/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Giriş hikâyesi
   Yeni oyunun ilk açılışında, açılış ekranından (ve varsa güncelleme ekranından) sonra 6 karelik kısa hikâye:
   görsel yavaşça yakınlaşır, yazı harf harf gelir, dokununca ilerler. Son karede hükümdar adı, kral/kraliçe ve
   krallık adı seçilir. "Atla" ile geçilir; Ayarlar'daki "Hikâyeyi yeniden izle" ile tekrar açılır.
   Yalnızca tanımlar içerir; hkInit icerikInit içinden çağrılır. */

const HK_KARE = [
  ['Bir zamanlar, dağın yamacındaki büyük kalenin eteğinde güçlü bir krallık vardı. Halkı tok, yolları güvenliydi.', 'Once upon a time, a mighty kingdom lay at the foot of a great fortress on the mountainside. Its people were fed, its roads were safe.'],
  ['Bir gece kuzeyden karanlık bir ordu geldi. Surlar düştü, şehir alevler içinde kaldı.', 'One night a dark army came from the north. The walls fell and the city was lost to the flames.'],
  ['Son kral, vârisini birkaç sadık adamla gizli geçitten kaçırdı.', 'The last king sent his heir away through a secret pass with a few loyal men.'],
  ['Günler sonra uzak bir vadiye ulaştılar. Birkaç kulübe, bir kamp ateşi… ve yeni bir başlangıç.', 'Days later they reached a distant valley. A few huts, a campfire… and a new beginning.'],
  ['Yaşlı danışman haritayı açtı: “Köyü büyüt, ordunu kur, krallığını geri al.”', 'The old advisor unrolled the map: “Grow the village, raise your army, take back your kingdom.”'],
  ['Şimdi sıra sende, hükümdar. Yolculuğun başlıyor.', 'Now it is your turn, ruler. Your journey begins.']
];
let hkI = 0, hkYaz = null, hkTam = false;

function hkAc(bekle) {
  if (document.getElementById('hkM')) return;
  hkI = 0;
  const m = document.createElement('div'); m.id = 'hkM';
  m.innerHTML = '<div class="hkarka"></div><div class="hkc"><div class="hkg"></div><div class="hkt"><p></p><div class="hkf"></div><div class="hkn"></div></div><button type="button" class="hkatla">' + kkL('Atla', 'Skip') + ' ›</button></div>';
  document.body.appendChild(m);
  // görselleri önceden yükle
  HK_KARE.forEach(function (_, i) { const yk = function () { const im = new Image(); im.src = 'kucuk-krallik/hikaye/h' + (i + 1) + '.webp?v=2'; }; if (i < 2) yk(); else kkSonra(yk); });
  m.addEventListener('click', function (e) {
    if (e.target.closest('.hkatla')) { // Atla: hikâyeyi geçer ama ad seçme ekranı (son kare) yine gösterilir; orada Atla kapatır
      if (hkI < HK_KARE.length - 1) { hkI = HK_KARE.length - 1; hkGoster(); hkYazBitir(); } else hkBitir(true);
      return; }
    if (e.target.closest('.hkf')) return; // son karedeki form
    if (!hkTam) { hkYazBitir(); return; }
    if (hkI < HK_KARE.length - 1) { hkI++; hkGoster(); }
  });
  if (!bekle) return hkGoster();
  { const u = 'url(kucuk-krallik/hikaye/h1.webp?v=2)', i0 = document.createElement('i'); i0.className = 'on'; i0.style.backgroundImage = u; m.querySelector('.hkg').appendChild(i0); m.querySelector('.hkarka').style.backgroundImage = u; }
  // açılış/güncelleme ekranının altında hazır bekler (oyun arada görünmesin); üstteki ekranlar kapanınca başlar
  const bas = function () { if (document.getElementById('acilis') || document.getElementById('kkSifM')) return setTimeout(bas, 150); hkGoster(); }; bas();
}
function hkGoster() {
  const m = document.getElementById('hkM'); if (!m) return;
  const g = m.querySelector('.hkg'), a = m.querySelector('.hkarka'), src = 'url(kucuk-krallik/hikaye/h' + (hkI + 1) + '.webp?v=2)';
  const yeni = document.createElement('i'); yeni.style.backgroundImage = src; g.appendChild(yeni);
  requestAnimationFrame(function () { yeni.classList.add('on'); });
  setTimeout(function () { while (g.children.length > 1) g.removeChild(g.firstChild); }, 1300);
  a.style.backgroundImage = src;
  m.querySelector('.hkn').innerHTML = HK_KARE.map(function (_, i) { return '<b' + (i === hkI ? ' class="on"' : '') + '></b>'; }).join('');
  const f = m.querySelector('.hkf'); f.innerHTML = '';
  const p = m.querySelector('.hkt p'), metin = kkL(HK_KARE[hkI][0], HK_KARE[hkI][1]);
  p.textContent = ''; hkTam = false; clearInterval(hkYaz);
  let k = 0;
  hkYaz = setInterval(function () { k += 1; p.textContent = metin.slice(0, k); if (k >= metin.length) hkYazBitir(); }, 32);
  p.dataset.m = metin;
}
function hkYazBitir() {
  const m = document.getElementById('hkM'); if (!m) return; clearInterval(hkYaz); hkTam = true;
  const p = m.querySelector('.hkt p'); p.textContent = p.dataset.m || '';
  if (hkI === HK_KARE.length - 1) hkForm(); else m.classList.add('hkdevam');
}
function hkForm() {
  const m = document.getElementById('hkM'), f = m.querySelector('.hkf'); m.classList.remove('hkdevam'); m.classList.add('hkson'); // 17.18: ad seçme karesinde Atla gizlenir
  if (f.innerHTML) return;
  let h = null; try { h = hanKur().h; } catch (e) { }
  const ad = (h && h.ad) || (kAyar && kAyar.ad) || '', cins = (h && h.cins) || 'e';
  f.innerHTML = '<label>' + kkL('Hükümdarın adı', 'Your ruler’s name') + '<input id="hkAd" maxlength="14" value="' + kkEsc(ad) + '"></label>' +
    '<div class="hkcins"><button type="button" data-c="e"' + (cins === 'e' ? ' class="on"' : '') + '>🤴 ' + kkL('Kral', 'King') + '</button><button type="button" data-c="k"' + (cins === 'k' ? ' class="on"' : '') + '>👸 ' + kkL('Kraliçe', 'Queen') + '</button></div>' +
    '<label>' + kkL('Krallığının adı', 'Your kingdom’s name') + '<input id="hkKr" maxlength="22" value="' + kkEsc(S.krAd || '') + '" placeholder="' + kkL('ör. Gökvadi', 'e.g. Skyvale') + '"></label>' +
    '<button type="button" class="hkbas">' + kkL('Yolculuğa başla', 'Begin the journey') + '</button>';
  f.dataset.c = cins;
  f.addEventListener('click', function (e) {
    const c = e.target.closest('button[data-c]'); if (c) { f.dataset.c = c.dataset.c; f.querySelectorAll('button[data-c]').forEach(function (x) { x.classList.toggle('on', x === c); }); return; }
    if (e.target.closest('.hkbas')) {
      const yAd = (document.getElementById('hkAd').value || '').trim().slice(0, 14), kr = (document.getElementById('hkKr').value || '').trim().slice(0, 22);
      try { const H = hanKur(); if (yAd) H.h.ad = yAd; H.h.cins = f.dataset.c || H.h.cins; } catch (x) { }
      if (yAd && !(kAyar.ad && kAyar.ad.trim())) { kAyar.ad = yAd; try { kSak(); } catch (x) { } }
      S.krAd = kr || S.krAd || '';
      // 17.395: ad verildikten sonra halk seçilir (fraksiyon.js)
      if (typeof frkAc === 'function' && !frkK()) frkAc({ ilk: 1, bitti: function () { hkBitir(false); } }); else hkBitir(false);
    }
  });
}
function hkBitir(atla) {
  const m = document.getElementById('hkM'); clearInterval(hkYaz);
  S.hikaye = 1; try { save(); render(); } catch (e) { }
  if (m) { m.classList.add('kapan'); setTimeout(function () { m.remove(); }, 700); }
  if (!atla && S.krAd) try { toast('👑 ' + kkL(S.krAd + ' yükselmeye hazır!', S.krAd + ' is ready to rise!')); } catch (e) { }
}
// yalnız yeni oyunda bir kez; perde açılış ekranının altında hemen kurulur
function hkGerekli() {
  if (S.hikaye) return false;
  if ((S.lv && S.lv.main > 1) || (S.st && S.st.dead)) { S.hikaye = 1; return false; } // süren eski oyunda gösterme
  return true;
}
function hkInit() {
  const st = document.createElement('style');
  st.textContent = '#hkM{position:fixed;inset:0;z-index:8990;background:#1a130c;display:flex;align-items:center;justify-content:center;animation:hkG .6s ease-out;transition:opacity .7s}#hkM.kapan{opacity:0;pointer-events:none}@keyframes hkG{from{opacity:0}}' +
    '#hkM .hkarka{position:absolute;inset:-40px;background:center/cover no-repeat;filter:blur(28px) brightness(.55);transition:background-image .8s}' +
    '#hkM .hkc{position:relative;height:100%;width:min(100vw,56.25vh);overflow:hidden;box-shadow:0 0 60px rgba(0,0,0,.6);cursor:pointer}' +
    '#hkM .hkg{position:absolute;inset:0}#hkM .hkg i{position:absolute;inset:0;background:center top/cover no-repeat;opacity:0;transform:scale(1.02);transform-origin:50% 25%;transition:opacity 1.2s ease}#hkM .hkg i.on{opacity:1;animation:hkZ 14s ease-out forwards}@keyframes hkZ{from{transform:scale(1.02)}to{transform:scale(1.08)}}' +
    '#hkM .hkt{position:absolute;left:0;right:0;bottom:0;min-height:36%;box-sizing:border-box;background:linear-gradient(180deg,rgba(246,236,214,0) 0,rgba(246,236,214,.82) 34px,rgba(246,236,214,.9) 100%);padding:22px 26px calc(22px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:flex-start;gap:12px;color:#3a2a16}' +
    '#hkM .hkt p{margin:0;font:600 clamp(17px,2.6vh,22px)/1.5 Georgia,"Times New Roman",serif;text-align:center;min-height:4.5em}' +
    '#hkM .hkn{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center;gap:7px}#hkM .hkn b{width:7px;height:7px;border-radius:50%;background:rgba(90,60,25,.3)}#hkM .hkn b.on{background:#8a5a1e;width:20px;border-radius:4px}' +
    '#hkM.hkdevam .hkt::after{content:"";position:absolute;right:26px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:10px;height:10px;border-right:2px solid #8a5a1e;border-bottom:2px solid #8a5a1e;transform:rotate(-45deg);animation:hkOk 1.2s ease-in-out infinite}@keyframes hkOk{50%{transform:translateX(5px) rotate(-45deg)}}' +
    '#hkM .hkf:not(:empty){margin-bottom:20px}' +
    '#hkM .hkt{min-height:0;justify-content:center;padding-top:30px;padding-bottom:calc(46px + env(safe-area-inset-bottom,0px))}#hkM.hkson .hkatla{display:none}#hkM.hkson .hkt p{min-height:0}' + // 17.18: yazı kutusu içeriği kadar; alt yarı boş kalmaz

    '#hkM .hkatla{all:unset;position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px;padding:6px 14px;border-radius:16px;background:rgba(30,20,10,.45);color:#fff3d6;font:700 13px Nunito,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(4px)}' +
    '#hkM .hkf{display:flex;flex-direction:column;gap:8px;cursor:default;animation:hkG .6s}#hkM .hkf label{display:flex;flex-direction:column;gap:3px;font:700 12px Nunito,system-ui,sans-serif;color:#6a4a22;text-transform:uppercase;letter-spacing:1px}' +
    '#hkM .hkf input{font:600 16px Nunito,system-ui,sans-serif;padding:9px 12px;border-radius:10px;border:1.5px solid #c9a86a;background:rgba(255,250,238,.9);color:#2a1d0e;text-transform:none;letter-spacing:0}' +
    '#hkM .hkcins{display:grid;grid-template-columns:1fr 1fr;gap:6px}#hkM .hkcins button{all:unset;text-align:center;padding:8px;border-radius:10px;border:1.5px solid #c9a86a;background:rgba(255,250,238,.6);font:700 14px Nunito,system-ui,sans-serif;color:#4a3216;cursor:pointer}#hkM .hkcins button.on{background:#8a5a1e;border-color:#8a5a1e;color:#fff3d6}' +
    '#hkM .hkbas{all:unset;text-align:center;margin-top:4px;padding:12px;border-radius:12px;background:linear-gradient(180deg,#f0d78a,#c9a145);color:#2a2016;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 0 #8a6a20}' +
    '@media (prefers-reduced-motion:reduce){#hkM .hkg i.on{animation:none}}';
  document.head.appendChild(st);
  const rst = document.getElementById('rst');
  if (rst && !document.getElementById('hkTekrar')) { const b = document.createElement('button'); b.id = 'hkTekrar'; b.type = 'button'; b.className = 'reset'; b.style.marginBottom = '8px'; b.textContent = '📜 ' + kkL('Hikâyeyi yeniden izle', 'Watch the story again'); b.addEventListener('click', hkAc); rst.parentNode.insertBefore(b, rst); }
  if (hkGerekli()) hkAc(true);
}
