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

const TCZ_BIR = ['inf', 'spear', 'arch', 'cav', 'cat', 'mage'];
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
  wCat: ['cat', 1], aCat: ['cat', 1], kSiege: ['cat', 2, 'wCat'], eCat: ['cat', 3, 'aCat'],
  // 17.178: Büyücü (asa / cüppe / Büyü küresi = alan büyüsü / Seçkin büyücü)
  wMage: ['mage', 1], aMage: ['mage', 1], oMage: ['mage', 2, 'wMage'], eMage: ['mage', 3, 'aMage']
};
const TCZ_EN = { oInf: 'Shield wall', oSpear: 'Long spear', oArch: 'Fire arrows', oCav: 'Charge', eInf: 'Elite infantry', eSpear: 'Elite spearmen', eArch: 'Elite archers', eCav: 'Elite cavalry', eCat: 'Elite catapults', wMage: 'Mage staff', aMage: 'Mage robe', oMage: 'Spell orb', eMage: 'Elite mages' };
const TCZ_RENK = { inf: '#b0805a', spear: '#9a8a4a', arch: '#6f9a4e', cav: '#b65a48', cat: '#6f7f95', mage: '#8a5cf0' };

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
const TCZ_SEC = { inf: 'eInf', spear: 'eSpear', arch: 'eArch', cav: 'eCav', cat: 'eCat', mage: 'eMage' };
function tczSec(u) { return 1 + .012 * ((S.lv && S.lv[TCZ_SEC[u]]) || 0); }

function tczBirlik() { const b = (typeof kAyar !== 'undefined' && kAyar.tczB) || 'inf'; return TCZ_BIR.indexOf(b) >= 0 ? b : 'inf'; }
function tczKur() {
  const L5 = $('list5'); if (!L5 || L5._tcz) return; L5._tcz = 1; L5.classList.add('tczv');
  const nav = document.createElement('nav'); nav.className = 'arsn tczn'; nav.setAttribute('aria-label', kkL('Asker türleri', 'Units'));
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
    tczAgacKur(agac, u); // kartlar belgede olmalı ($ ile bulunur)
  });
  L5.classList.add('arsAgac');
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
  tczAgacCiz(L5, u0);
}
/* ---------- 17.116: ağaç görünümü (araştırmadaki gibi) ----------
   Erdal "burayı da araştırmalardaki gibi dallı" dedi. Her birliğin tepesinde kendi resmi (kök), ondan iki kol:
   Silah kolu (silah → Kademe II uzmanlık, uzmanlık silah Sv 5 ister) ve Zırh kolu (zırh → Kademe III seçkinler, zırh Sv 5 ister).
   Düğümler, çizgiler ve alttan açılan kart penceresi araştırma ağacının (arastirma.js 17.108) görünümünü kullanır. */
const TCZ_IK = { oInf: '🧱', oSpear: '🔱', oArch: '🔥', oCav: '🐎', kSiege: '⚙️', wMage: '🪄', aMage: '🥻', oMage: '🔮', eMage: '🧙' };
// resmi olan teçhizat (gelmezse emoji): esya/tc-*.webp
const TCZ_RES = { wMage: 'asa', aMage: 'cuppe', oMage: 'kure', eMage: 'secme', wInf: 'inf-w', aInf: 'inf-a', wSpear: 'spear-w', wArch: 'arch-w', aArch: 'arch-a', wCav: 'cav-w', wCat: 'cat-w', aSpear: 'spear-a', aCav: 'cav-a', aCat: 'cat-a', oInf: 'inf-o', oSpear: 'spear-o', oArch: 'arch-o', oCav: 'cav-o', kSiege: 'cat-o', eInf: 'inf-e', eSpear: 'spear-e', eArch: 'arch-e', eCav: 'cav-e', eCat: 'cat-e' };
function tczResYol(k) { const r = TCZ_RES[k]; return r && typeof kkResVar === 'function' && kkResVar('kucuk-krallik/esya/tc-' + r + '.webp') ? 'kucuk-krallik/esya/tc-' + r + '.webp' : ''; }
function tczIk(k) { const y = tczResYol(k); if (y) return '<img loading="lazy" src="' + y + '" alt="" style="width:30px;height:30px;object-fit:contain">'; return TCZ_IK[k] || (k[0] === 'w' ? '🗡️' : k[0] === 'a' ? '🛡️' : k[0] === 'e' ? '⭐' : '⚒️'); }
function tczAd(k) { return kkL(D[k].n, TCZ_EN[k] || D[k].n); }
function tczKollar(u) {
  const ks = Object.keys(TCZ).filter(function (k) { return TCZ[k][0] === u && $('c-' + k); });
  const w = ks.find(function (k) { return TCZ[k][1] === 1 && k[0] === 'w'; }), a = ks.find(function (k) { return TCZ[k][1] === 1 && k[0] === 'a'; });
  const kol = function (ad, bas) { const L = bas ? [bas] : []; ks.forEach(function (k) { if (TCZ[k][2] && TCZ[k][2] === bas) L.push(k); }); return { ad: ad, s: L }; };
  return [kol(['Silah', 'Weapon'], w), kol(['Zırh', 'Armour'], a)].filter(function (k) { return k.s.length; });
}
var tczSecim = null, tczSecKapali = {};
function tczAgacYerles(tr, u) {
  const W = Math.max(300, Math.min(560, tr.clientWidth || (tr.parentNode && tr.parentNode.clientWidth) || 360));
  const rk = Object.keys(TCZ_RES).filter(function (k) { return TCZ[k][0] === u && tczResYol(k); }).join();
  if (tr._w === W && tr._rk === rk) return; tr._w = W; tr._rk = rk;
  const K = tczKollar(u), cx = K.length > 1 ? [W * .27, W * .73] : [W / 2], satY = [0, 128, 230, 332], kok = { x: W / 2, y: 44 }, P = {}, E = [];
  K.forEach(function (kol, i) { let ons = null; kol.s.forEach(function (k) { const p = { x: cx[i], y: satY[TCZ[k][1]] }; P[k] = p; E.push({ a: ons ? P[ons] : { x: kok.x, y: kok.y + 36 }, b: p, k: k, egri: !ons }); ons = k; }); });
  const H = 412;
  const cizgi = E.map(function (e) {
    const yol = e.egri ? 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + ' C' + e.a.x.toFixed(1) + ' ' + ((e.a.y + e.b.y) / 2).toFixed(1) + ' ' + e.b.x.toFixed(1) + ' ' + ((e.a.y + e.b.y) / 2 - 10).toFixed(1) + ' ' + e.b.x.toFixed(1) + ' ' + e.b.y.toFixed(1)
      : 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + ' L' + e.b.x.toFixed(1) + ' ' + e.b.y.toFixed(1);
    return '<path d="' + yol + '" class="arsE ana" data-arse="' + e.k + '"/>';
  }).join('');
  let h = '<svg class="arsS" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + cizgi + '</svg>';
  for (let t = 1; t <= 3; t++) h += '<span class="arsTr" data-t="' + t + '" style="top:' + (satY[t] - 9) + 'px">' + ['I', 'II', 'III'][t - 1] + '</span>';
  h += '<div class="arsKok" style="left:' + (kok.x - 40) + 'px;top:' + (kok.y - 32) + 'px"><span class="arsKc tczKc"><img loading="lazy" src="kucuk-krallik/birim/' + u + '.webp" alt=""></span><b>' + kkEsc(kkT(U[u].n)) + '</b></div>';
  K.forEach(function (kol, i) { h += '<span class="arsKa" style="left:' + (cx[i] - 50) + 'px;top:' + (satY[1] - 52) + 'px">' + kkEsc(kkL(kol.ad[0], kol.ad[1])) + '</span>'; });
  Object.keys(P).forEach(function (k) { h += '<div class="arsNw" style="left:' + (P[k].x - 32) + 'px;top:' + (P[k].y - 24) + 'px"><button type="button" class="arsN" data-tczk="' + k + '"><span class="arsNc"><b>' + tczIk(k) + '</b><i class="arsNl"></i></span><span class="arsNa">' + kkEsc(tczAd(k)) + '</span><span class="arsNs"></span></button></div>'; });
  tr.style.height = H + 'px'; tr.innerHTML = h;
}
function tczAgacKur(agac, u) {
  const tr = document.createElement('div'); tr.className = 'arsT'; agac.insertBefore(tr, agac.firstChild);
  tr.addEventListener('click', function (e) {
    const b = e.target.closest('[data-tczk]'); if (!b) return;
    e.stopPropagation(); // #list5'in kart düğmesi dinleyicisine gitmesin
    try { sfx('tap'); } catch (x) { }
    tczSecim = tczSecim === b.dataset.tczk ? null : b.dataset.tczk; tczCiz();
  });
  tczAgacYerles(tr, u);
}
// seçili teçhizatın kartı alttan açılan pencerede (#list5 içinde kalır ki kart düğmeleri çalışsın)
function tczPencere(L5, k) {
  let w = $('tczPen');
  if (!w) {
    w = document.createElement('div'); w.id = 'tczPen'; w.className = 'hide';
    w.innerHTML = '<div class="arsPb"><b></b><button type="button" class="arsPx" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="arsPi"></div>';
    L5.appendChild(w);
    w.querySelector('.arsPx').addEventListener('click', function (e) { e.stopPropagation(); if (tczSecim) tczSecKapali[tczSecim] = 1; tczSecim = null; tczCiz(); });
  }
  const ic = w.querySelector('.arsPi'), c = k && $('c-' + k), kd = c && c.closest('.arsk');
  const bos = function () { const x = ic.firstElementChild; if (x && x._ev) x._ev.appendChild(x); };
  if (!k || !kd) { if (ic.firstElementChild) bos(); w.classList.add('hide'); return; }
  if (ic.firstElementChild !== kd) { bos(); kd._ev = kd._ev || kd.parentNode; ic.appendChild(kd); }
  kd.querySelectorAll('.arski>article.card').forEach(function (x) { x.classList.toggle('arsSecK', x === c); });
  const ad = tczAd(k), b = w.querySelector('.arsPb b'); if (b.textContent !== ad) b.textContent = ad;
  w.style.setProperty('--ars', TCZ_RENK[TCZ[k][0]]);
  // 17.221: kilitli ya da henüz araştırılmamış teçhizatta da ne işe yaradığı görünsün
  let ek = w.querySelector('.arsPk'); if (!ek) { ek = document.createElement('div'); ek.className = 'arsPk'; w.appendChild(ek); }
  const eh = (typeof arsKilitEtki === 'function' && (c.classList.contains('kilit') || (!(S.lv[k] || 0) && !S.up[k]))) ? arsKilitEtki(k) : ''; if (ek._h !== eh) { ek._h = eh; ek.innerHTML = eh; }
  if (typeof ttCiz === 'function') ttCiz(w, k); // 17.396
  w.classList.remove('hide'); if (typeof arsToastYer === 'function') arsToastYer();
}
function tczAgacCiz(L5, u0) {
  const tr = L5.querySelector('.arsa[data-b="' + u0 + '"] .arsT'); if (tr) tczAgacYerles(tr, u0);
  const pr = L5.querySelector('.arsa .kkparla, .arsa .flash'); if (pr) { const c = pr.closest('article.card'), k = c && c.id.slice(2); if (k && TCZ[k] && !tczSecKapali[k] && TCZ[k][0] === u0) tczSecim = k; }
  if (tczSecim && (!TCZ[tczSecim] || TCZ[tczSecim][0] !== u0)) tczSecim = null;
  const now = Date.now(), sec = tczSecim, kl = S.lv[u0] || 0;
  L5.querySelectorAll('.arsa[data-b="' + u0 + '"] .arsN').forEach(function (n) {
    const k = n.dataset.tczk, l = S.lv[k] || 0, kil = tczKilit(k) || kl < 1, up = S.up[k], b = $('bt-' + k), mx = l >= kl && kl > 0 && !up;
    const dur = up ? 'up' : kil ? 'kil' : mx ? 'mx' : (b && !b.disabled) ? 'ok' : 'yok';
    if (n.dataset.dur !== dur) { n.dataset.dur = dur; L5.querySelectorAll('.arsa[data-b="' + u0 + '"] [data-arse="' + k + '"]').forEach(function (p) { p.classList.toggle('kil', dur === 'kil'); p.classList.toggle('bas', l > 0 || !!up); }); }
    n.classList.toggle('on', k === sec);
    const lv = n.querySelector('.arsNl'), lt = l ? String(l) : ''; if (lv.textContent !== lt) lv.textContent = lt;
    const st = n.querySelector('.arsNs'), sx = up ? tm(Math.max(0, (up - now) / 1000)) : kil ? '🔒' : mx ? kkL('en üst', 'max') : dur === 'ok' ? kkL('hazır', 'ready') : ''; if (st.textContent !== sx) st.textContent = sx;
  });
  L5.querySelectorAll('.arsa[data-b="' + u0 + '"] .arsTr').forEach(function (ts) { const kd = L5.querySelector('.arsk[data-b="' + u0 + '"][data-t="' + ts.dataset.t + '"]'); if (kd) { ts.classList.toggle('kapali', kd.classList.contains('kapali')); const x = kd.querySelector('.arsku'); if (x) ts.title = x.textContent; } });
  tczPencere(L5, L5.offsetParent ? sec : null);
}
function tczInit() {
  // savaş çarpanları: seçkinler vuruş ve can, Kalkan duvarı can
  if (typeof kkYetW === 'function' && !kkYetW._tcz) { const w = kkYetW; kkYetW = function (u) { return w.apply(this, arguments) * tczSec(u); }; kkYetW._tcz = 1; }
  if (typeof kkYetA === 'function' && !kkYetA._tcz) { const a = kkYetA; kkYetA = function (u) { return a.apply(this, arguments) * tczSec(u) * (u === 'inf' ? 1 + .015 * ((S.lv && S.lv.oInf) || 0) : 1); }; kkYetA._tcz = 1; }
  try { if (window.erDil && erDil.lang === 'en') for (const k in TCZ_EN) { const h = document.querySelector('#c-' + k + ' h3'); if (h) h.textContent = TCZ_EN[k]; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent =
    '.tczn{grid-template-columns:repeat(' + TCZ_BIR.length + ',minmax(0,1fr))!important}@media(max-width:520px){.tczn{grid-template-columns:repeat(3,minmax(0,1fr))!important}}' +
    '#p-o .arsn button,:root #p-o .arsn button,#p-e .arsn button,:root #p-e .arsn button{min-width:0;width:100%;box-sizing:border-box;overflow:hidden;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 2px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;background-image:none;text-shadow:none;transform:none}' +
    '#p-o .arsn button b,#p-e .arsn button b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#p-o .arsn button small,#p-e .arsn button small{font-size:10.5px;white-space:nowrap;color:var(--mute);font-weight:700;text-transform:none}' +
    ':root #p-o .arsn button.on,:root #p-e .arsn button.on{border:2px solid var(--ars);background:color-mix(in srgb,var(--ars) 26%,var(--card));box-shadow:0 0 0 1px var(--ars)}#p-o .arsn button.on small,#p-e .arsn button.on small{color:var(--ink)}' +
    '#list5.tczv{display:block}#list5.tczv .arsa{display:none}' + TCZ_BIR.map(function (u) { return '#list5[data-b=' + u + '] .arsa[data-b=' + u + ']'; }).join(',') + '{display:block}' +
    ':root #list5 .arski>article.card{border-left:4px solid var(--ars)}:root #list5 .arski>article.card.kilit{border-left-color:var(--line)}'+
    '#list5.arsAgac .arsk{display:none}#list5.arsAgac .arskb,#tczPen .arsk::before,#tczPen .arskb{display:none}' +
    '#list5 .tczKc{background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--ars) 45%,var(--card)),var(--card) 85%);overflow:hidden}#list5 .tczKc img{width:40px;height:40px;object-fit:contain}';
  document.head.appendChild(st);
  tczKur();
  setInterval(function () { try { tczCiz(); } catch (e) { } }, 1500);
}
