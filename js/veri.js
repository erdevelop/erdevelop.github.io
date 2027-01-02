/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · VERİ NOTU — hesap sayfalarının altına "hangi veriyle, hangi tarihe göre hesaplandı" notu ve sayı yazma ipucu.
   Kullanım:  <script src="/js/veri.js" data-veri="asgari sgk gv damga"></script>
              data-veri boşsa yalnızca sayı yazma ipucu görünür.

   GÜNCELLEME — bir oran değişince:
   1. Aşağıdaki KAYIT'ta ilgili satırın metnini ve tarihini düzelt (hesaplayan dosya da değişmeli: js/yil.js ya da sayfanın kendisi).
   2. KONTROL tarihini o günün tarihi yap (bütün kayıtları gözden geçirdiğin gün).
   Tarih ("t") o değerin yürürlüğe girdiği ya da açıklandığı gündür; yoksa yalnızca kaynak yazılır. */
(function () {
  'use strict';
  const KONTROL = '2026-12-07';
  const Y27 = new Date().getFullYear() >= 2027;   /* 2027 değerleri 1 Ocak 2027'de yürürlüğe girer */
  const K = {
    asgari: { tr: 'Asgari ücret: 2027 için brüt 42.966 ₺, net 36.521,10 ₺ (Resmî Gazete, 25 Aralık 2026); 2026 için brüt 33.030 ₺, net 28.075,50 ₺', en: 'Minimum wage: 2027 gross ₺42,966, net ₺36,521.10; 2026 gross ₺33,030, net ₺28,075.50', t: Y27 ? '2027-01-01' : '2026-01-01', k: 'ÇSGB', u: 'https://www.csgb.gov.tr/poco-pages/asgari-ucret/' },
    sgk: { tr: 'SGK primleri: işçi %14 + işsizlik %1, işveren %21,75 + %2; prime esas tavan 2027 için 386.694 ₺, 2026 için 297.270 ₺', en: 'Social security: employee 14% + 1%, employer 21.75% + 2%; ceiling ₺386,694 in 2027, ₺297,270 in 2026', t: Y27 ? '2027-01-01' : '2026-01-01', k: 'SGK', u: 'https://www.sgk.gov.tr' },
    gv: { tr: '2027 gelir vergisi tarifesi: %15–%40 (240.000 / 500.000 / 1.900.000* / 6.700.000 ₺; *ücret dışı gelirlerde 1.270.000 ₺; Resmî Gazete, 31 Aralık 2026). 2026 tarifesi: 190.000 / 400.000 / 1.500.000* / 5.300.000 ₺ (*ücret dışı 1.000.000 ₺)', en: '2027 income tax brackets: 15%–40% (₺240,000 / 500,000 / 1,900,000* / 6,700,000; *1,270,000 for non-wage income)', t: '2027-01-01', k: 'GİB', u: 'https://www.gib.gov.tr' },
    damga: { tr: 'Damga vergisi: binde 7,59', en: 'Stamp duty: 0.759%', k: 'GİB', u: 'https://www.gib.gov.tr' },
    kidem: { tr: 'Kıdem tazminatı tavanı: 73.729,87 ₺ (1 Ocak – 30 Haziran 2026: 64.948,77 ₺)' + (Y27 ? '. Ocak 2027 tavanı henüz eklenmedi' : ''), en: 'Severance pay ceiling: ₺73,729.87' + (Y27 ? ' (January 2027 ceiling not added yet)' : ''), t: '2026-07-01', k: 'ÇSGB', u: 'https://www.csgb.gov.tr' },
    fazla: { tr: 'Fazla çalışma: saat ücretinin %50 fazlası (4857 sayılı İş Kanunu md. 41)', en: 'Overtime: +50% (Labour Law 4857, art. 41)', k: 'mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    izin: { tr: 'Yıllık izin: 1–5 yıl 14, 5–15 yıl 20, 15 yıl üstü 26 gün; 18 yaş altı ve 50 yaş üstüne en az 20 gün (İş Kanunu md. 53)', en: 'Annual leave: 14 / 20 / 26 days (Labour Law art. 53)', k: 'mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    emeklilik: { tr: 'Emeklilik şartları: 5510 sayılı Kanun, 506 geçici 81. madde ve EYT düzenlemesi (3 Mart 2023)', en: 'Retirement rules: Law 5510 and the 2023 EYT amendment', t: '2023-03-03', k: 'SGK', u: 'https://www.sgk.gov.tr' },
    yasal: { tr: 'Yasal faiz: yıllık %31 (1 Haziran 2024 – 30 Temmuz 2026 arası %24, öncesi %9)', en: 'Statutory interest: 31% a year (24% before 31 July 2026)', t: '2026-07-31', k: 'Resmî Gazete (7589 sayılı Kanun)', u: 'https://www.resmigazete.gov.tr' },
    avans: { tr: 'Ticari temerrüt faizi (TCMB avans oranı): 2026 için yıllık %39,75; 2027 için %37,75', en: 'Commercial default interest (CBRT advance rate): 39.75% for 2026; 37.75% for 2027', t: Y27 ? '2027-01-01' : '2026-01-01', k: 'TCMB', u: 'https://www.tcmb.gov.tr' },
    gzam: { tr: 'Vergi gecikme zammı: aylık %3,2 (13 Kasım 2025 – 26 Kasım 2026 arası %3,7)', en: 'Tax late-payment surcharge: 3.2% a month', t: '2026-11-27', k: 'GİB', u: 'https://www.gib.gov.tr' },
    kira: { tr: 'Kira artış üst sınırı: %31,13 (Kasım 2026 TÜFE 12 aylık ortalaması; Aralık 2026 yenilemeleri için). Ocak oranı Ocak başında açıklanır.', en: 'Rent increase cap: 31.13% (12-month average CPI, November 2026; for December 2026 renewals)', t: '2026-12-03', a: 1, k: 'TÜİK', u: 'https://data.tuik.gov.tr' },
    tufe: { tr: 'Yıllık TÜFE serisi 2003–2025 (2025: %30,89)', en: 'Annual CPI series 2003–2025', t: '2026-01-05', a: 1, k: 'TÜİK', u: 'https://data.tuik.gov.tr' },
    kdv: { tr: 'KDV oranları: %1, %10, %20', en: 'VAT rates: 1%, 10%, 20%', t: '2023-07-10', k: 'GİB', u: 'https://www.gib.gov.tr' },
    tevkifat: { tr: 'KDV tevkifat oranları: KDV Genel Uygulama Tebliği; alt sınır 2027 için KDV dahil 15.000 ₺ (2026: 12.000 ₺)', en: 'VAT withholding rates: VAT General Implementation Communiqué', k: 'GİB', u: 'https://www.gib.gov.tr' },
    smm: { tr: 'Serbest meslek gelir vergisi stopajı: %20 (GVK md. 94)', en: 'Self-employment withholding: 20%', k: 'GİB', u: 'https://www.gib.gov.tr' },
    kurum: { tr: 'Kurumlar vergisi: %25', en: 'Corporate tax: 25%', k: 'GİB', u: 'https://www.gib.gov.tr' },
    kkdf: { tr: 'Bireysel kredilerde KKDF %15 + BSMV %15 (faiz üzerinden; konut kredisinde alınmaz)', en: 'Consumer loans: KKDF 15% + BSMV 15% on interest', k: 'bankan / BDDK', u: 'https://www.bddk.org.tr' },
    kkasgari: { tr: 'Kredi kartı asgari ödeme oranı: limiti 100.000 ₺ ve altı %20, 100.001–200.000 ₺ %30, üstü %40', en: 'Credit card minimum payment: 20% / 30% / 40% by card limit', t: '2026-11-19', k: 'BDDK', u: 'https://www.bddk.org.tr' },
    mevduat: { tr: 'Mevduat stopaj oranı vadeye ve hesap türüne göre değişir; oranı bankana sor', en: 'Deposit withholding rate depends on term; ask your bank', k: 'GİB', u: 'https://www.gib.gov.tr' },
    tatil: { tr: 'Resmî tatiller ve dinî bayramlar (Diyanet takvimi, 2025–2028)', en: 'Public and religious holidays (2025–2028)', k: 'Diyanet', u: 'https://vakithesaplama.diyanet.gov.tr' },
    mtv: { tr: 'Araç muayene süreleri (Araç Muayene Yönetmeliği) ve MTV ödeme ayları (Ocak, Temmuz)', en: 'Vehicle inspection periods and road tax months', k: 'TÜVTÜRK / GİB', u: 'https://www.tuvturk.com.tr' },
    doviz: { tr: 'Döviz kurları günde bir kez yenilenir, altın fiyatı anlık alınır; bankanın ve kuyumcunun alış-satış fiyatı farklıdır', en: 'Exchange rates update once a day, gold prices are live; your bank\'s rates differ', k: 'open.er-api.com, gold-api.com' },
    imar: { tr: 'Planlı Alanlar İmar Yönetmeliği (belediyenin plan notları önceliklidir)', en: 'Planned Areas Zoning Regulation', k: 'mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    otopark: { tr: 'Otopark Yönetmeliği (belediyenin otopark yönetmeliği farklı olabilir)', en: 'Parking Regulation', k: 'mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    yangin: { tr: 'Binaların Yangından Korunması Hakkında Yönetmelik (31 Aralık 2027\'ye kadar yürürlükte; yerini 1 Ocak 2028\'de Bina Yangın Yönetmeliği alıyor: Resmî Gazete 27 Kasım 2026, sayı 33443)', en: 'Fire Protection Regulation for Buildings (in force until 31 December 2027; replaced by the new Building Fire Regulation on 1 January 2028)', k: 'mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    erisim: { tr: 'TS 9111 (engelli erişimi) ve Planlı Alanlar İmar Yönetmeliği', en: 'TS 9111 accessibility and zoning regulation', k: 'TSE / mevzuat.gov.tr', u: 'https://www.mevzuat.gov.tr' },
    deprem: { tr: 'Türkiye Bina Deprem Yönetmeliği (TBDY 2018)', en: 'Turkish Building Earthquake Code 2018', k: 'AFAD', u: 'https://www.afad.gov.tr' },
    ts1991_4: { tr: 'TS EN 1991-1-4 Eurocode 1, rüzgar etkileri (Türkiye için ulusal rüzgar haritası yok; temel hız proje şartnamesinden)', en: 'EN 1991-1-4 wind actions', k: 'TSE', u: 'https://www.tse.org.tr' },
    ts498: { tr: 'TS 498 yük değerleri (kar bölgeleri ve rüzgar karşılaştırması)', en: 'TS 498 design loads', k: 'TSE', u: 'https://www.tse.org.tr' },
    ts1991_3: { tr: 'TS EN 1991-1-3 Eurocode 1, kar yükleri', en: 'EN 1991-1-3 snow loads', k: 'TSE', u: 'https://www.tse.org.tr' },
    en16612: { tr: 'EN 16612 cam levhaların yanal yük dayanımı', en: 'EN 16612 lateral load resistance of glass', k: 'CEN / TSE' },
    cam_tur: { tr: 'EN 572, EN 1863, EN 12150 (float, ısıl işlemli ve temperli cam)', en: 'EN 572, EN 1863, EN 12150 glass types', k: 'CEN / TSE' },
    ts1990: { tr: 'TS EN 1990 yük katsayıları (1,35 öz ağırlık, 1,5 rüzgar)', en: 'EN 1990 partial factors', k: 'TSE', u: 'https://www.tse.org.tr' },
    ts1992_4: { tr: 'TS EN 1992-4 betona ankraj tasarımı; dübel dayanımları ürünün ETA belgesinden', en: 'EN 1992-4 fastenings in concrete', k: 'TSE', u: 'https://www.tse.org.tr' },
    ead090005: { tr: 'EAD 090005-00-0404 (eski ETAG 002) yapısal silikon; tasarım değerleri ürünün ETA belgesinden', en: 'EAD 090005 structural sealant glazing', k: 'EOTA', u: 'https://www.eota.eu' },
    iso11600: { tr: 'ISO 11600 mastik hareket kapasitesi sınıfları', en: 'ISO 11600 sealant classes', k: 'ISO' },
    iso12631: { tr: 'TS EN ISO 12631 giydirme cephe ısıl geçirgenliği (bileşen yöntemi)', en: 'EN ISO 12631 thermal transmittance of curtain walls', k: 'TSE / ISO' },
    iso13788: { tr: 'TS EN ISO 13788 iç yüzey sıcaklığı, yoğuşma ve küf kriteri', en: 'EN ISO 13788 surface condensation', k: 'TSE / ISO' },
    malzeme: { tr: 'Isıl genleşme katsayıları: EN 1999-1-1 (alüminyum), EN 1993-1-1 (çelik)', en: 'Thermal expansion coefficients from EN 1999-1-1 and EN 1993-1-1', k: 'CEN' },
    kfaktor: { tr: 'Sac büküm payı K faktörü yöntemi (karşılaştırma: DIN 6935)', en: 'Sheet metal K-factor bend allowance (cf. DIN 6935)', k: 'DIN' },
    ts206: { tr: 'TS EN 206 beton sınıfları', en: 'TS EN 206 concrete classes', k: 'TSE' },
    ts12056: { tr: 'TS EN 12056-3 yağmur suyu drenajı', en: 'EN 12056-3 roof drainage', k: 'TSE' },
    en1991: { tr: 'TS EN 1991-1-1 korkuluk yatay yükleri', en: 'EN 1991-1-1 barrier loads', k: 'TSE' },
    en1999: { tr: 'EN 1999 alüminyum yapılar, EN 13830 giydirme cephe sehim sınırı', en: 'EN 1999 aluminium, EN 13830 curtain wall deflection', k: 'TSE / CEN' }
  };
  const me = document.currentScript || document.querySelector('script[src*="js/veri.js"]');
  const anahtar = ((me && me.dataset.veri) || '').split(/[\s,]+/).filter(k => K[k]);
  const en = () => !!(window.erDil && erDil.lang === 'en');
  const tarih = s => new Date(s + 'T00:00:00').toLocaleDateString(en() ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  const st = document.createElement('style');
  st.textContent = `.er-veri{max-width:860px;margin:18px auto 8px;box-sizing:border-box;padding:12px 16px;border:1px solid var(--line,#cfd8e1);border-radius:10px;font-size:13px;line-height:1.6;color:var(--text,inherit);background:color-mix(in srgb,var(--accent,#2f6fb5) 5%,transparent)}
.er-veri h3{font-size:13.5px;margin:0 0 6px;font-weight:700;color:var(--fg,inherit)}.er-veri ul{margin:0 0 8px;padding-left:18px}.er-veri li{margin:3px 0}
.er-veri .tr{opacity:.75;white-space:nowrap}.er-veri a{color:inherit}.er-veri p{margin:6px 0 0}.er-veri .ip{border-top:1px dashed var(--line,#cfd8e1);padding-top:8px;margin-top:8px}
@media print{.er-veri{background:none}}`;
  document.head.appendChild(st);

  const box = document.createElement('aside'); box.className = 'er-veri'; box.setAttribute('role', 'note'); box.setAttribute('data-no-tr', '');
  function yaz() {
    const E = en(), binlik = !!window.HF;   /* hesapla/formul.js varsa binlik nokta da okunur */
    let h = '';
    if (anahtar.length) {
      h += `<h3>📅 ${E ? 'Data used in this calculation' : 'Bu hesapta kullanılan veriler'}</h3><ul>` + anahtar.map(k => {
        const x = K[k], kay = x.u ? `<a href="${x.u}" target="_blank" rel="noopener">${x.k}</a>` : x.k;
        return `<li>${E ? x.en : x.tr}${x.t ? ` <span class="tr">· ${x.a ? (E ? 'published' : 'açıklanma') : (E ? 'in force from' : 'yürürlük')}: ${tarih(x.t)}</span>` : ''} <span class="tr">· ${E ? 'source' : 'kaynak'}: ${kay}</span></li>`;
      }).join('') + '</ul>';
      h += `<p><b>${E ? 'Last checked' : 'Son kontrol'}: ${tarih(KONTROL)}.</b> ${E ? 'Rates and limits can change during the year; check the current value at the official source before an important decision.' : 'Oranlar ve sınırlar yıl içinde değişebilir; önemli bir kararda güncel değeri resmî kaynaktan kontrol et.'}</p>`;
    }
    h += `<p class="ip"${anahtar.length ? '' : ' style="border:0;padding:0;margin:0"'}>✏️ ${E
      ? 'Typing numbers: use a comma (2,5) or a point (2.5) for decimals' + (binlik ? '; a point also works as a thousands separator (50.000 = fifty thousand).' : '.')
      : 'Sayı yazarken: ondalık için virgül (2,5) ya da nokta (2.5) kullanabilirsin' + (binlik ? '; binlik ayırıcı olarak nokta da olur (50.000 = elli bin).' : '.')} ${E ? 'Units are shown next to each field.' : 'Her kutunun birimi etiketinde yazar.'}</p>`;
    box.innerHTML = h;
  }
  function yerlestir() {
    const m = document.querySelector('main') || document.body;
    const ab = m.querySelector('section.about, #hakkinda, .about');
    const kutular = [...m.querySelectorAll('.box, .card, .panel, section')].filter(e => !e.closest('.about') && e !== ab);
    if (ab) ab.before(box); else if (kutular.length) kutular[kutular.length - 1].after(box); else m.appendChild(box);
    yaz(); if (window.erDil && erDil.on) erDil.on(yaz);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', yerlestir) : yerlestir();
  window.erVeri = { K, KONTROL };
})();
