/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Büyücü birliği (17.172, büyücü planı 2. adım)
   Altıncı birlik U.mage "Büyücü", binası D.mage "Büyücü salonu" (ana betikte tanımlı; Şehir çağı, lock 3).
   · Salon ayrıca Simya kulesi Sv 10 ister (arsKilit sarmalı). Kapasitesi kışlaların yarısı (kyAskCap sarmalı).
   · Savaşta arka safta durur (savasdizilis SZ_ARKA), zırhı 0, delmesi 20: büyü zırh tanımaz. Can 6, vuruş 5.
   · Karşılık: Piyadeye üstün (×2), Süvariye zayıf (×0,5); Süvari ve Piyade listeleri de buna göre güncellendi.
   · Alan büyüsü: 2. ve 4. turda büyücülerin o turki vuruşunun %50'si kadar ek hasar düşmanın ön safına yayılır.
   · Oran sınırı: büyücü ordunun %25'inden fazlaysa fazlası yarım güçle vurur (iki taraf için).
   · Kademe (kademe.js) U'dan kendiliğinden gelir; teçhizat şimdilik yok.
   · Düşman dalgaları ve lordlar büyücü taşımaz (enemy, genLord süzer); Meydan okuma Şehir çağından taşıyabilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. bycInit icerikInit içinden çağrılır. */

const BYC_SIM = 10, BYC_KAP = .5, BYC_ALAN = .5, BYC_ORAN = .25;
function bycSalonAcik() { try { return ((S.sim && S.sim.lv) || 0) >= BYC_SIM; } catch (e) { return false; } }

function bycHitSar() {
  if (typeof hit !== 'function' || hit._byc) return;
  const o = hit;
  hit = function (at, df, out, mx, p) {
    if (!(at && at.mage > 0)) return o.apply(this, arguments);
    // oran sınırı: büyücü toplamın %25'ini aşarsa fazlası yarım
    let dig = 0; for (const k in at) if (k !== 'mage') dig += at[k] || 0;
    const sin = dig * BYC_ORAN / (1 - BYC_ORAN), m = at.mage;
    if (m > sin) { at = Object.assign({}, at); at.mage = sin + (m - sin) * .5; }
    const anah = p + 'mage>', once = {}; for (const k in mx) if (k.indexOf(anah) === 0) once[k] = mx[k];
    const res = o.call(this, at, df, out, mx, p);
    const r = window._kkTur || 0;
    if (r === 1 || r === 3) try {
      let vur = 0; for (const k in mx) if (k.indexOf(anah) === 0) vur += mx[k] - (once[k] || 0);
      if (vur > 0) {
        let hed = ['inf', 'spear', 'cav'].filter(function (k) { return df[k] >= .5; });
        if (!hed.length) hed = Object.keys(df).filter(function (k) { return df[k] >= .5; });
        let top = 0; hed.forEach(function (k) { top += df[k]; });
        if (top > 0) hed.forEach(function (k) { const x = vur * BYC_ALAN * (typeof kkBuyuF === 'function' ? kkBuyuF() : 1) * (p === 'A:' ? 1 + .03 * ((S.lv && S.lv.oMage) || 0) + (typeof arsBy === 'function' ? arsBy('rAlan') : 0) : 1) * df[k] / top; out[k] = (out[k] || 0) + x; mx[anah + k] = (mx[anah + k] || 0) + x; });
      }
    } catch (e) { }
    return res;
  };
  hit._byc = 1;
}

/* 17.188: kale şehrinde Büyücü salonu. Yer resim koordinatında (dünya = /2). 17.193: eski yer [610,1050] değirmen ve
   tarlaların (koy.js KI_TARLA) üstüne biniyordu; şimdi alt terasın doğu ucunda, vergi dairesinin sağı, yol ile
   güney sur arasındaki boş çimen (köşe kulesi ile kapı kulesinin arası). Resim tek kademe, boyu seviyeyle değişmez. Resim sahne/buyucu.webp (512 geniş, taban tam genişlik; o = taban ortasının yüksekliği, hw = boy/en).
   Salon kurulunca (ya da kuruluşu sürerken) görünür; dokununca bina penceresi (binaDetayAc('mage')) açılır. */
const BYC_ARSA = [1298, 1100], BYC_EN = 72, BYC_RES = { yol: 'kucuk-krallik/sahne/buyucu.webp?v=1', o: .673, hw: .837 };
function bycRes() { return (typeof bnOzel === 'function' && bnOzel('mage')) || BYC_RES; }
function bycSahne() {
  const sv = document.querySelector('svg.scene.kkkoy'); if (!sv || typeof S === 'undefined' || !S || !S.lv) return;
  const lv = S.lv.mage || 0, var_ = lv >= 1 || !!(S.up && S.up.mage); let g = sv.querySelector('g.kiByc');
  if (!var_) { if (g) g.remove(); return; }
  const w = BYC_EN, x = BYC_ARSA[0] / 2, y = BYC_ARSA[1] / 2;
  if (!g) {
    g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kiByc'); g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    g.innerHTML = '<ellipse class="kkgol" cx="' + (w * .05).toFixed(1) + '" cy="' + (-w * .07).toFixed(1) + '" rx="' + (w * .44).toFixed(1) + '" ry="' + (w * .13).toFixed(1) + '" filter="url(#kkGolF)"/>' +
      '<image class="kkres kiYeni" preserveAspectRatio="none" x="' + (-w / 2) + '" width="' + w + '"/>' +
      '<g class="kiBycZ kzRz" data-rx="' + (w * .36).toFixed(1) + '" data-ry="' + (-w * .04).toFixed(1) + '" transform="translate(' + (w * .36).toFixed(1) + ' ' + (-w * .04).toFixed(1) + ')"><circle r="7.4"/><text y=".35" text-anchor="middle" dominant-baseline="middle"></text></g>';
  }
  const R = bycRes(), im = g.querySelector('image'), h = w * R.hw; if (im.getAttribute('href') !== R.yol) { im.setAttribute('href', R.yol); im.setAttribute('y', (-h * R.o).toFixed(1)); im.setAttribute('height', h.toFixed(1)); } // 17.413: halka göre
  const z = g.querySelector('.kiBycZ'), tx = lv + (S.up && S.up.mage ? '↑' : ''); if (z.lastChild.textContent !== tx) z.lastChild.textContent = tx;
  // 17.232: yakınlaşınca ad etiketi ve sabit boy rozet (koy.js kzEtiket)
  let ay = kkL('Büyücü salonu', 'Mage hall'); try { if (typeof D !== 'undefined' && D.mage) ay = kkT(D.mage.n); } catch (e) { }
  g.setAttribute('data-kzad', ay); if (typeof kzEtiket === 'function') kzEtiket(g);
  let hedef = null, en = 1e9;
  if (typeof KI_ARSA !== 'undefined') for (const k in KI_ARSA) { const b = document.getElementById('g-' + k), by = KI_ARSA[k][1] / 2; if (b && b.parentNode === sv && by > y && by < en) { en = by; hedef = b; } }
  if (!hedef) hedef = document.getElementById('kksus') || document.getElementById('kkhalk') || document.getElementById('fx') || null;
  if (g.parentNode !== sv || g.nextElementSibling !== hedef) sv.insertBefore(g, hedef && hedef.parentNode === sv ? hedef : null);
}
function bycSahneKur() {
  const st = document.createElement('style');
  st.textContent = 'svg.scene g.kiByc{cursor:pointer;pointer-events:auto}svg.scene .kiBycZ circle{fill:#3b2a17;stroke:#b79cff;stroke-width:1.2}svg.scene .kiBycZ text{font:800 7px Nunito,system-ui,sans-serif;fill:#fff}html.kkBaslaBek svg.scene g.kiByc{display:none}';
  document.head.appendChild(st);
  setInterval(function () { try { bycSahne(); } catch (e) { } }, 3000);
  setTimeout(function () { try { bycSahne(); } catch (e) { } }, 1600);
  document.addEventListener('click', function (e) { const g = e.target && e.target.closest && e.target.closest('g.kiByc'); if (!g) return; e.stopPropagation(); if (typeof binaDetayAc === 'function') binaDetayAc('mage'); });
}
function bycInit() {
  try { if (window.erDil && erDil.dict) erDil.dict({ 'Büyücü': 'Mage', 'Büyücü asası': 'Mage staff', 'Büyücü cüppesi': 'Mage robe', 'Büyü küresi': 'Spell orb', 'Seçkin büyücü': 'Elite mages', 'Büyücü salonu': 'Mage hall', 'Güçlü: Piyade · zırh deler, alan büyüsü': 'Strong: Infantry · pierces armour, area spell', 'Zayıf: Süvari': 'Weak: Cavalry' }); } catch (e) { }
  try { if (typeof BIRIM_RESIM !== 'undefined') BIRIM_RESIM.mage = 1; const c = document.getElementById('u-mage'); if (c && !c.querySelector('.bimg')) { c.insertAdjacentHTML('afterbegin', '<img loading="lazy" class="bimg" src="kucuk-krallik/birim/mage.webp?v=2" alt="" decoding="async">'); c.classList.add('bres'); } } catch (e) { }
  try { if (typeof OTK_RENK !== 'undefined') OTK_RENK.mage = '#8a5cf0'; } catch (e) { }
  try { if (typeof PW !== 'undefined' && PW.mage == null) PW.mage = 9; } catch (e) { }
  try { if (typeof OG_IC !== 'undefined') OG_IC.mage = '🧙'; } catch (e) { }
  try { if (typeof ASM_IK !== 'undefined') ASM_IK.mage = '🧙'; } catch (e) { }
  try { if (typeof KOD_ASKER !== 'undefined') KOD_ASKER.buyucu = 'mage'; } catch (e) { }
  try { if (S.lv && S.lv.mage == null) S.lv.mage = 0; } catch (e) { }
  if (typeof arsKilit === 'function' && !arsKilit._byc) {
    const o = arsKilit;
    arsKilit = function (k) { if (k === 'mage' && !bycSalonAcik() && !(S.lv && S.lv.mage)) return kkL('Simya kulesi Sv ' + BYC_SIM + ' gerekir', 'Needs Alchemy tower Lv ' + BYC_SIM); return o.apply(this, arguments); };
    arsKilit._byc = 1;
  }
  if (typeof kyAskCap === 'function' && !kyAskCap._byc) {
    const o = kyAskCap;
    kyAskCap = function (k) { const c = o.apply(this, arguments); return k === 'mage' ? Math.round(c * BYC_KAP * (1 + (typeof arsBy === 'function' ? arsBy('rOkul') : 0))) : c; };
    kyAskCap._byc = 1;
  }
  // 17.180 Kadim büyü (Büyü dalı): büyücü vuruşu ve canı
  if (typeof kkYetW === 'function' && !kkYetW._byc) { const w = kkYetW; kkYetW = function (u) { const x = w.apply(this, arguments); return u === 'mage' && typeof arsBy === 'function' ? x * (1 + arsBy('rKadim')) : x; }; kkYetW._byc = 1; }
  if (typeof kkYetA === 'function' && !kkYetA._byc) { const a = kkYetA; kkYetA = function (u) { const x = a.apply(this, arguments); return u === 'mage' && typeof arsBy === 'function' ? x * (1 + arsBy('rKadim')) : x; }; kkYetA._byc = 1;
  }
  bycHitSar();
  try { bycSahneKur(); } catch (e) { }
}
