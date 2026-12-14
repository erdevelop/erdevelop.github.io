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

function bycInit() {
  try { if (window.erDil && erDil.dict) erDil.dict({ 'Büyücü': 'Mage', 'Büyücü asası': 'Mage staff', 'Büyücü cüppesi': 'Mage robe', 'Büyü küresi': 'Spell orb', 'Seçkin büyücü': 'Elite mages', 'Büyücü salonu': 'Mage hall', 'Güçlü: Piyade · zırh deler, alan büyüsü': 'Strong: Infantry · pierces armour, area spell', 'Zayıf: Süvari': 'Weak: Cavalry' }); } catch (e) { }
  try { if (typeof BIRIM_RESIM !== 'undefined') BIRIM_RESIM.mage = 1; } catch (e) { }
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
}
