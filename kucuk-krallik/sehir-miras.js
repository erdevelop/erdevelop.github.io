/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Şehir oyunundan miras (Organizma serisinin son adımı).
   Şehir'de şehir devleti kuran oyuncuya her yeni zaferde bir kez: hazineye altın, ambara odun/taş/yiyecek (ambar sınırına kadar).
   Kaç zaferin verildiği ayrı tutulur ('kucuk-krallik-sehir-miras'): yeniden doğuşta tekrar verilmez.
   Ana oyun betiğinden SONRA yüklenir (S, save, render, toast, cap hazır olmalı). */
(function () {
  try {
    if (typeof S === 'undefined' || !S) return;
    const k = JSON.parse(localStorage.getItem('sehir-kayit') || 'null'); if (!k) return;
    const R = k.rekor || {}, o = k.oyun || {}, dev = R.devlet | 0; if (!dev) return;
    const ANAHTAR = 'kucuk-krallik-sehir-miras', verilen = +localStorage.getItem(ANAHTAR) || 0; if (verilen >= dev) return;
    const nuf = Math.floor(o.nuf || R.enKalabalik || 0), pus = (o.puskurt | 0) || (R.puskurt | 0), ad = String(o.ad || '').slice(0, 18);
    const altin = Math.round(300 + Math.min(nuf, 700) + Math.min(pus, 20) * 25), c = cap(S.lv), ekle = (r, n) => { const once = S[r] || 0; S[r] = kkTas(c, once + n); return Math.round(S[r] - once); };
    S.g = (S.g || 0) + altin; const w = ekle('w', 150), s = ekle('s', 120), f = ekle('f', 120);
    S.sehirMiras = { ad: ad, nuf: nuf, pus: pus, n: dev };
    localStorage.setItem(ANAHTAR, String(dev)); save(); try { render(); } catch (e) { }
    const en = window.erDil && erDil.lang === 'en', nm = ad || (en ? 'your city' : 'şehrin');
    setTimeout(() => { toast(en ? `🏛 Legacy of ${nm}: +${altin} gold, +${w} wood, +${s} stone, +${f} food. Your kingdom begins where your city left off!`
      : `🏛 ${ad ? ad + ' mirası' : 'Şehrinin mirası'}: +${altin} altın, +${w} odun, +${s} taş, +${f} yiyecek. Krallığın şehrinin bıraktığı yerden başlıyor!`) ;
      try { clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 8000); } catch (e) { } }, 1800);   // uzun haber: 8 sn
  } catch (e) { }
})();
