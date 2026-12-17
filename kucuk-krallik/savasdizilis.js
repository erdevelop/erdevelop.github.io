/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Gerçekçi savaş: zırh ve cephe düzeni
   ordu.js'teki hit() işlevini yeniden tanımlar (bu dosya ordu.js'ten SONRA yüklenir).
   · Zırh: her birliğin zırhı (ZR) ve her saldırganın delme gücü (DEL) vardır. Hasar × DEL / (DEL + zırh) × SZ_NORM.
     Ağır piyadeye ok az işler, katapult zırhı büyük ölçüde deler. Oyuncunun zırh teçhizatı zırhı da artırır (+%3/sv, Sv 20 sonrası yarım).
   · Cephe: piyade, mızrakçı ve süvari önde; okçu ve katapult arkada. Ön saf ayaktayken piyade ve mızrakçı arkaya vuramaz;
     süvari 3. turdan (r ≥ 2) sonra kanattan dolaşıp arkaya iki kat ağırlıkla dalar. Okçu ve katapult her yere atar.
   · İlk tur: okçular yaklaşan düşmana ok yağdırır (×1,5), piyade ve mızrakçı henüz temas kurmamıştır (×0,5).
   Düşman da aynı kurallarla savaşır; yalnızca teçhizat zırhı oyuncuya özeldir. */

const SZ_ZR = { inf: 4, spear: 3, arch: 1, cav: 3, cat: 1, mage: 0 };
const SZ_DEL = { inf: 6, spear: 6, arch: 3, cav: 8, cat: 14, mage: 20 };
const SZ_NORM = 1.6; // ortalama zırh kaybını telafi eder; savaşların uzunluğu eskisine yakın kalır
const SZ_ON = { inf: 1, spear: 1, cav: 1 }, SZ_ARKA = { arch: 1, cat: 1, mage: 1 };

function szZirh(d, oyuncu) {
  let z = SZ_ZR[d] || 2;
  if (oyuncu && typeof KA !== 'undefined' && S.lv) z *= 1 + .03 * (typeof kkLin === 'function' ? kkLin(S.lv[KA[d]] || 0) : (S.lv[KA[d]] || 0));
  return z;
}
function szZirhCarp(a, d, oyuncuSavunur) { const p = SZ_DEL[a] || 6; return p / (p + szZirh(d, oyuncuSavunur)) * SZ_NORM; }
function szIlkTur(a, r) { if (r !== 0) return 1; return a === 'arch' ? 1.5 : (a === 'inf' || a === 'spear') ? .5 : 1; }
function szOnAyakta(df) { let n = 0; for (const k in SZ_ON) n += df[k] || 0; return n >= .5; }

function hit(at, df, out, mx, p) {
  const ben = p === 'A:', foc = (ben && S.taktik && S.taktik !== 'dengeli') ? S.taktik : null, r = window._kkTur || 0, on = szOnAyakta(df);
  for (const a in at) {
    if (!(at[a] > 0)) continue;
    const wd = {}; let wt = 0;
    for (const d in df) {
      let w = (df[d] || 0) * (d === foc ? 2.5 : 1);
      if (on && SZ_ARKA[d]) { if (a === 'inf' || a === 'spear') w = 0; else if (a === 'cav') w *= r >= 2 ? 2 : 0; }
      wd[d] = w; wt += w;
    }
    if (wt <= 0) { wt = 0; for (const d in df) { wd[d] = df[d] || 0; wt += wd[d]; } }
    if (wt <= 0) continue;
    const taban = at[a] * AT[a] * (ben ? mA * tW(a) * (a === 'cat' ? 1.5 : 1) : mB * (window._kkBW && typeof kmkBW === 'function' ? kmkBW(a) : 1)) * hvU(a) * szIlkTur(a, r);
    for (const d in df) {
      if (!wd[d]) continue;
      const x = taban * (ben && typeof tczOzel === 'function' ? tczOzel(a, d) : 1) * (wd[d] / wt) * mul(a, d) * szZirhCarp(a, d, !ben);
      out[d] = (out[d] || 0) + x; mx[p + a + '>' + d] = (mx[p + a + '>' + d] || 0) + x;
    }
  }
}
