/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kademeli ordu teçhizatı (Ordu sekmesi › Teçhizat)
   Araştırma ağacıyla aynı düzen: üstte 5 birlik düğmesi, seçilen birliğin teçhizatı 3 kademede.
   · Kademe I  Silah ve zırh (eski 10 teçhizat, seviyeleri korunur) — kışla Sv 1
   · Kademe II Uzmanlık — kışla Sv 10 ve o birliğin silahı Sv 5
       Piyade: Kalkan duvarı (can) · Mızrakçı: Uzun mızrak (süvariye vuruş) · Okçu: Ateşli ok (katapult ve piyadeye vuruş)
       Süvari: Hücum (ilk 3 turda vuruş) · Katapult: Kuşatma mühendisliği (eski; dünya kuşatmasına hasar)
   · Kademe III Seçkinler — kışla Sv 20 ve o birliğin zırhı Sv 5: vuruş ve can birlikte
   Seviyeler eskisi gibi kışla seviyesini geçemez; başlanmış teçhizat yeniden kilitlenmez.
   Etkiler oyunun kendi çarpanlarına eklenir (kkYetW / kkYetA ve savaştaki hit → tczOzel).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. tczInit icerikInit içinden çağrılır. */

const TCZ_BIR = ['inf', 'spear', 'arch', 'cav', 'cat'];
const TCZ_KADEME = [
  { ad: ['Silah ve zırh', 'Weapons and armour'], kisla: 1, cag: 2 },
  { ad: ['Uzmanlık', 'Speciality'], kisla: 10, cag: 4 },
  { ad: ['Seçkinler', 'Elite'], kisla: 20, cag: 6 }
];
// k: [birlik, kademe, önceki]
const TCZ = {
  wInf: ['inf', 1], aInf: ['inf', 1], oInf: ['inf', 2, 'wInf'], eInf: ['inf', 3, 'aInf'],
  wSpear: ['spear', 1], aSpear: ['spear', 1], oSpear: ['spear', 2, 'wSpear'], eSpear: ['spear', 3, 'aSpear'],
  wArch: ['arch', 1], aArch: ['arch', 1], oArch: ['arch', 2, 'wArch'], eArch: ['arch', 3, 'aArch'],
  wCav: ['cav', 1], aCav: ['cav', 1], oCav: ['cav', 2, 'wCav'], eCav: ['cav', 3, 'aCav'],
  wCat: ['cat', 1], aCat: ['cat', 1], kSiege: ['cat', 2, 'wCat'], eCat: ['cat', 3, 'aCat']
};
const TCZ_EN = { oInf: 'Shield wall', oSpear: 'Long spear', oArch: 'Fire arrows', oCav: 'Charge', eInf: 'Elite infantry', eSpear: 'Elite spearmen', eArch: 'Elite archers', eCav: 'Elite cavalry', eCat: 'Elite catapults' };
const TCZ_RENK = { inf: '#b0805a', spear: '#9a8a4a', arch: '#6f9a4e', cav: '#b65a48', cat: '#6f7f95' };

function tczKilit(k) {
  const a = TCZ[k]; if (!a || typeof S === 'undefined' || !S || !S.lv) return '';
  if ((S.lv[k] || 0) > 0 || (S.up && S.up[k])) return '';
  const kd = TCZ_KADEME[a[1] - 1], kl = S.lv[a[0]] || 0, R = ['I', 'II', 'III'][a[1] - 1];
  if (kd.cag && stg(S.lv) < kd.cag) return kkL('Kademe ' + R + ': ' + SN[kd.cag - 1] + ' çağında açılır', 'Tier ' + R + ': opens in the ' + kkT(SN[kd.cag - 1]) + ' age');
  if (kl < kd.kisla) return kkL('Kademe ' + R + ': ' + D[a[0]].n + ' Sv ' + kd.kisla + ' gerekli', 'Tier ' + R + ': barracks Lv ' + kd.kisla + ' needed');
  if (a[2] && (S.lv[a[2]] || 0) < 5) return kkL('Önce ' + D[a[2]].n + ' Sv 5', 'First ' + D[a[2]].n + ' Lv 5') + ' (' + (S.lv[a[2]] || 0) + '/5)';
  return '';
}
/* savaşta birliğe özel ek vuruş (yalnız oyuncunun tarafı) */
function tczOzel(a, d) {
  const L = (typeof S !== 'undefined' && S && S.lv) || {};
  if (a === 'spear' && d === 'cav') return 1 + .02 * (L.oSpear || 0);
  if (a === 'arch' && (d === 'cat' || d === 'inf')) return 1 + .015 * (L.oArch || 0);
  if (a === 'cav' && (window._kkTur || 0) < 3) return 1 + .025 * (L.oCav || 0);
  return 1;
}
const TCZ_SEC = { inf: 'eInf', spear: 'eSpear', arch: 'eArch', cav: 'eCav', cat: 'eCat' };
function tczSec(u) { return 1 + .012 * ((S.lv && S.lv[TCZ_SEC[u]]) || 0); }

function tczBirlik() { const b = (typeof kAyar !== 'undefined' && kAyar.tczB) || 'inf'; return TCZ_BIR.indexOf(b) >= 0 ? b : 'inf'; }
function tczKur() {
  const L5 = $('list5'); if (!L5 || L5._tcz) return; L5._tcz = 1; L5.classList.add('tczv');
  const nav = document.createElement('nav'); nav.className = 'arsn tczn'; nav.setAttribute('aria-label', kkL('Birlikler', 'Units'));
  nav.innerHTML = TCZ_BIR.map(function (u) { return '<button type="button" data-tczb="' + u + '" style="--ars:' + TCZ_RENK[u] + '"><b>' + kkEsc(kkT(U[u].n)) + '</b><small data-tczp="' + u + '"></small></button>'; }).join('');
  L5.parentNode.insertBefore(nav, L5);
  TCZ_BIR.forEach(function (u) {
    const agac = document.createElement('div'); agac.className = 'arsa'; agac.dataset.b = u; agac.style.setProperty('--ars', TCZ_RENK[u]);
    for (let t = 1; t <= 3; t++) {
      const ks = Object.keys(TCZ).filter(function (k) { return TCZ[k][0] === u && TCZ[k][1] === t && $('c-' + k); }); if (!ks.length) continue;
      const kd = document.createElement('section'); kd.className = 'arsk'; kd.dataset.t = t; kd.dataset.b = u;
      kd.innerHTML = '<div class="arskb"><span class="arsr">' + ['I', 'II', 'III'][t - 1] + '</span><b>' + kkL('Kademe ', 'Tier ') + ['I', 'II', 'III'][t - 1] + ' · ' + kkEsc(kkL(TCZ_KADEME[t - 1].ad[0], TCZ_KADEME[t - 1].ad[1])) + '</b><small class="arsku"></small></div><div class="arski"></div>';
      const ic = kd.querySelector('.arski'); ks.forEach(function (k) { ic.appendChild($('c-' + k)); });
      agac.appendChild(kd);
    }
    L5.appendChild(agac);
  });
  nav.addEventListener('click', function (e) {
    const b = e.target.closest('[data-tczb]'); if (!b) return;
    try { kAyar.tczB = b.dataset.tczb; if (typeof kSak === 'function') kSak(); } catch (er) { }
    tczCiz(); try { sfx('tap'); } catch (er) { }
  });
  tczCiz();
}
function tczCiz() {
  const L5 = $('list5'); if (!L5 || !L5._tcz) return; const u0 = tczBirlik();
  if (L5.dataset.b !== u0) L5.dataset.b = u0;
  document.querySelectorAll('.tczn [data-tczb]').forEach(function (b) { const on = b.dataset.tczb === u0; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } });
  TCZ_BIR.forEach(function (u) {
    let top = 0, yeni = 0; Object.keys(TCZ).forEach(function (k) { if (TCZ[k][0] !== u || !D[k]) return; top += S.lv[k] || 0; if (!(S.lv[k] || 0) && !S.up[k] && (S.lv[u] || 0) > 0 && !tczKilit(k)) yeni++; });
    const el = document.querySelector('[data-tczp="' + u + '"]'); if (!el) return;
    const t = (S.lv[u] || 0) < 1 ? kkL('kışla yok', 'no barracks') : kkL('Sv ', 'Lv ') + top + (yeni ? ' · +' + yeni : ''); if (el.textContent !== t) el.textContent = t;
  });
  L5.querySelectorAll('.arsk').forEach(function (kd) {
    const t = +kd.dataset.t, u = kd.dataset.b, gerek = TCZ_KADEME[t - 1].kisla, cg = TCZ_KADEME[t - 1].cag || 1, cagOk = stg(S.lv) >= cg, kl = S.lv[u] || 0, acik = kl >= gerek && cagOk, s = kd.querySelector('.arsku');
    const tx = acik ? kkL('Kışla Sv ' + gerek + ' ✓', 'Barracks Lv ' + gerek + ' ✓') : '🔒 ' + (!cagOk ? kkL(SN[cg - 1] + ' çağı · Kışla Sv ' + gerek, kkT(SN[cg - 1]) + ' age · Barracks Lv ' + gerek) : kkL('Kışla Sv ' + gerek + '’da açılır', 'Opens at barracks Lv ' + gerek));
    if (s.textContent !== tx) s.textContent = tx; kd.classList.toggle('kapali', !acik);
  });
}
function tczInit() {
  // savaş çarpanları: seçkinler vuruş ve can, Kalkan duvarı can
  if (typeof kkYetW === 'function' && !kkYetW._tcz) { const w = kkYetW; kkYetW = function (u) { return w.apply(this, arguments) * tczSec(u); }; kkYetW._tcz = 1; }
  if (typeof kkYetA === 'function' && !kkYetA._tcz) { const a = kkYetA; kkYetA = function (u) { return a.apply(this, arguments) * tczSec(u) * (u === 'inf' ? 1 + .015 * ((S.lv && S.lv.oInf) || 0) : 1); }; kkYetA._tcz = 1; }
  try { if (window.erDil && erDil.lang === 'en') for (const k in TCZ_EN) { const h = document.querySelector('#c-' + k + ' h3'); if (h) h.textContent = TCZ_EN[k]; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent =
    '.tczn{grid-template-columns:repeat(5,minmax(0,1fr))!important}' +
    '#p-o .arsn button,:root #p-o .arsn button,#p-e .arsn button,:root #p-e .arsn button{min-width:0;width:100%;box-sizing:border-box;overflow:hidden;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 2px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;background-image:none;text-shadow:none;transform:none}' +
    '#p-o .arsn button b,#p-e .arsn button b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#p-o .arsn button small,#p-e .arsn button small{font-size:10.5px;white-space:nowrap;color:var(--mute);font-weight:700;text-transform:none}' +
    ':root #p-o .arsn button.on,:root #p-e .arsn button.on{border:2px solid var(--ars);background:color-mix(in srgb,var(--ars) 26%,var(--card));box-shadow:0 0 0 1px var(--ars)}#p-o .arsn button.on small,#p-e .arsn button.on small{color:var(--ink)}' +
    '#list5.tczv{display:block}#list5.tczv .arsa{display:none}' + TCZ_BIR.map(function (u) { return '#list5[data-b=' + u + '] .arsa[data-b=' + u + ']'; }).join(',') + '{display:block}' +
    ':root #list5 .arski>article.card{border-left:4px solid var(--ars)}:root #list5 .arski>article.card.kilit{border-left-color:var(--line)}';
  document.head.appendChild(st);
  tczKur();
  setInterval(function () { try { tczCiz(); } catch (e) { } }, 1500);
}
