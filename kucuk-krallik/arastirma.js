/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dallı araştırma (Araştırma sekmesi)
   17.104: 4 dal (Ekonomi, Askeri, Yapı, Üstatlar) × 5 kademe. Ticaret dalı Ekonomi'ye katıldı, Kervan yolları Askeri'ye geçti,
   Askeri'ye Tahkimat, Sahra cerrahisi ve Akıncılar eklendi. Dal içindeki "önce Sv 5" zinciri kalktı: kademesi açık her araştırma
   seçilebilir, oyuncu istediği daldan güçlenir. Kademeler Üniversite seviyesi ve çağla açılır. Seviyeler Üniversite seviyesini geçemez.
   Daha önce başlanmış (Sv ≥ 1) bir araştırma hiçbir zaman yeniden kilitlenmez; eski kayıtlar ilerlemesini kaybetmez.
   Kartlar oyunun kendi araştırma kartlarıdır (Araştır, ⚡, çanta, sıra hepsi aynı); bu dosya onları dal ve kademeye dizer,
   kilit kuralını (arsKilit) ve yeni araştırmaların etkilerini (arsCarp: lonca çarpanı kancasına eklenir) sağlar.
   16.0: Üstatlar dalı. Üstat yuvaları artık araştırmayla, bina bina açılır (uy_<bina>, tek seviye). Ana bina yuvası baştan açıktır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. arsInit icerikInit içinden çağrılır. */

const ARS_DAL = {
  e: { ad: ['Ekonomi', 'Economy'], renk: '#7fb35a' },
  o: { ad: ['Askeri', 'Military'], renk: '#c9604f' },
  y: { ad: ['Yapı', 'Building'], renk: '#c9a145' },
  u: { ad: ['Üstatlar', 'Masters'], renk: '#a87fc9' }
};
const ARS_KADEME = [
  { ad: ['Temeller', 'Foundations'], uni: 1, cag: 2 },
  { ad: ['Gelişme', 'Growth'], uni: 8, cag: 3 },
  { ad: ['Ustalık', 'Mastery'], uni: 16, cag: 4 },
  { ad: ['Krallık', 'Kingdom'], uni: 24, cag: 5 },
  { ad: ['İmparatorluk', 'Empire'], uni: 32, cag: 6 }
];
// k: [dal, kademe (1–5)] · 17.104: önkoşul zinciri yok
const ARS = {
  rwood: ['e', 1], rstone: ['e', 1], rfarm: ['e', 1], rDem: ['e', 1], rtrade: ['e', 1], rSul: ['e', 2], rgold: ['e', 2], rDeg: ['e', 3], rOcak: ['e', 3], rLonca: ['e', 4], rBanka: ['e', 4], rAltin: ['e', 5], rDeniz: ['e', 5],
  rtrain: ['o', 1], rTahk: ['o', 1], rLegion: ['o', 2], rCerrah: ['o', 2], rDuzen: ['o', 3], rKervan: ['o', 3], rAkad: ['o', 4], rAkin: ['o', 4], rEfs: ['o', 5],
  rbuild: ['y', 1], rstore: ['y', 2], rKemer: ['y', 3], rPlan: ['y', 4], rHarUs: ['y', 5]
};
/* üstat yuvası araştırmaları: kademe → binalar; bedel kademeye göre. Tek seviyedir (D[k].tek), bitince o binada üstat çalışabilir. */
const ARS_YUVA = { 1: ['wood', 'stone', 'farm'], 2: ['well', 'iron', 'store', 'ev', 'univ'], 3: ['saw', 'mason', 'wall', 'tower', 'inf', 'spear'], 4: ['arch', 'cav', 'cat', 'trader', 'revir'], 5: ['vergi'] };
const ARS_YUVA_C = { 1: { w: 150, s: 120, g: 15 }, 2: { w: 320, s: 270, i: 50, g: 30 }, 3: { w: 600, s: 500, i: 140, g: 55 }, 4: { w: 900, s: 750, i: 230, g: 80 }, 5: { w: 1200, s: 1000, i: 320, g: 110 } };
function arsYuvaK(b) { return 'uy_' + b; }
function arsYuvaKeys() { const L = []; for (const t in ARS_YUVA) ARS_YUVA[t].forEach(function (b) { L.push(arsYuvaK(b)); }); return L; }
function arsYuvaLv() { const o = {}; arsYuvaKeys().forEach(function (k) { o[k] = 0; }); return o; }
// ana betik D ve ORDER'ı kurduktan hemen sonra çağırır
function arsYuvaEkle(D, ORDER) {
  for (const t in ARS_YUVA) ARS_YUVA[t].forEach(function (b) {
    const k = arsYuvaK(b); if (!D[b] || D[k]) return;
    D[k] = { n: D[b].n + ' üstadı', c: Object.assign({}, ARS_YUVA_C[t]), req: 'univ', tek: 1, yuva: b };
    ARS[k] = ['u', +t]; ORDER.push(k);
  });
}
function arsYuvaMetin(k, l) { const b = D[k].yuva; return l >= 1 ? '✓ ' + kkL(D[b].n + ' binasında üstat yuvası açık', 'Master slot open in the ' + kkT(D[b].n)) : kkL(D[b].n + ' binasında üstat çalıştırma yuvasını açar', 'Opens the master slot in the ' + kkT(D[b].n)); }
const ARS_ROMA = ['I', 'II', 'III', 'IV', 'V'];
const ARS_EN = { rSul: 'Water channels', rDem: 'Iron casting', rDeg: 'Water mill', rOcak: 'Deep quarries', rLonca: 'Guild system', rAltin: 'Golden age', rKemer: 'Arch and dome', rPlan: 'City planning', rHarUs: 'Wonder craft', rDuzen: 'Battle order', rAkad: 'War academy', rEfs: 'Legendary army', rKervan: 'Caravan roads', rBanka: 'Banking', rDeniz: 'Sea trade', rTahk: 'Fortification', rCerrah: 'Field surgery', rAkin: 'Raiders' };

/* kilit nedeni ('' = açık) */
function arsKilit(k) {
  // Revir ilk savaştan sonra açılır: yaralılar ancak savaşta oluşur (kurulmuş Revir kilitlenmez)
  if (k === 'revir') { if (typeof S === 'undefined' || !S || !S.lv || (S.lv.revir || 0) > 0 || (S.up && S.up.revir)) return ''; const sv = (S.raporlar || []).length || (S.st && ((S.st.bw || 0) + (S.st.bl || 0))); return sv ? '' : kkL('İlk savaşından sonra açılır', 'Opens after your first battle'); }
  const a = ARS[k]; if (!a) return typeof tczKilit === 'function' ? tczKilit(k) : ''; // teçhizat kademeleri: techizat.js
  if (typeof S === 'undefined' || !S || !S.lv) return '';
  if ((S.lv[k] || 0) > 0 || (S.up && S.up[k])) return ''; // başlanmış araştırma kilitlenmez
  const kd = ARS_KADEME[a[1] - 1], uni = S.lv.univ || 0;
  if (kd.cag && stg(S.lv) < kd.cag) return kkL('Kademe ' + ARS_ROMA[a[1] - 1] + ': ' + SN[kd.cag - 1] + ' çağında açılır', 'Tier ' + ARS_ROMA[a[1] - 1] + ': opens in the ' + kkT(SN[kd.cag - 1]) + ' age');
  if (uni < kd.uni) return kkL('Kademe ' + ARS_ROMA[a[1] - 1] + ': Üniversite Sv ' + kd.uni + ' gerekli', 'Tier ' + ARS_ROMA[a[1] - 1] + ': University Lv ' + kd.uni + ' needed');
  return '';
}
function arsAd(k) { return kkL(D[k].n, ARS_EN[k] || D[k].n); }
/* yeni araştırmaların etkileri: lonca çarpanı kancasına (lncCarp) eklenir; r: w,s,f,a,i,loot,cap,guc,insa,aras,egit ya da g (altın) */
function arsCarp(r) {
  if (typeof S === 'undefined' || !S || !S.lv) return 1; const L = S.lv, v = function (k) { return kkLin(L[k] || 0); }; // Sv 20'den sonra yarım artış
  let x = 1;
  if (r === 'w' || r === 's' || r === 'f' || r === 'a' || r === 'i') {
    x *= 1 + .03 * v('rLonca') + .04 * v('rAltin');
    if (r === 'a') x *= 1 + .08 * v('rSul');
    if (r === 'i') x *= (1 + .08 * v('rDem')) * (1 + .05 * v('rOcak'));
    if (r === 's') x *= 1 + .05 * v('rOcak');
    if (r === 'f') x *= 1 + .08 * v('rDeg');
  }
  else if (r === 'g') x *= (1 + .04 * v('rAltin')) * (1 + .05 * v('rBanka')) * (1 + .08 * v('rDeniz'));
  else if (r === 'cap') x *= 1 + .08 * v('rPlan');
  else if (r === 'guc') x *= (1 + .008 * v('rDuzen')) * (1 + .012 * v('rEfs'));
  else if (r === 'loot') x *= 1 + .02 * v('rKervan');
  else if (r === 'insa') x *= Math.pow(.97, v('rKemer'));
  else if (r === 'aras') x *= Math.pow(.97, v('rHarUs'));
  else if (r === 'egit') x *= Math.pow(.97, v('rAkad'));
  return x;
}
/* ---------- 17.106: ağaç görünümü ----------
   Erdal "görseli de dallı yapamaz mıyız" dedi: seçili dalda kademeler soldaki gövdeye bağlı dallar, her araştırma bir düğüm
   (simge, seviye, durum: kilitli / araştırılıyor + süre / başlanabilir / en üst seviye). Düğüme dokununca altında yalnız onun kartı görünür. */
const ARS_IK = { rwood: '🪵', rstone: '🪨', rfarm: '🌾', rDem: '⚒️', rtrade: '⚖️', rSul: '💧', rgold: '🪙', rDeg: '⚙️', rOcak: '⛏️', rLonca: '🏛️', rBanka: '🏦', rAltin: '👑', rDeniz: '⚓',
  rtrain: '🎯', rTahk: '🛡️', rLegion: '⚔️', rCerrah: '🩹', rDuzen: '🚩', rKervan: '🐪', rAkad: '🎓', rAkin: '🐎', rEfs: '🦅',
  rbuild: '🔨', rstore: '📦', rKemer: '🌉', rPlan: '📐', rHarUs: '🏰' };
var arsSecim = {};
function arsIkHtml(k) {
  if (D[k] && D[k].yuva) return '<img src="kucuk-krallik/bina/' + D[k].yuva + '.webp" alt="" loading="lazy">';
  return '<b>' + (ARS_IK[k] || '📜') + '</b>';
}
function arsSecili(d) {
  const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === d && $('c-' + k); });
  if (arsSecim[d] && ks.indexOf(arsSecim[d]) >= 0) return arsSecim[d];
  // varsayılan: araştırılan, yoksa başlanabilen, yoksa ilk açık olan
  return ks.find(function (k) { return S.up[k]; }) || ks.find(function (k) { const b = $('bt-' + k); return !arsKilit(k) && b && !b.disabled; }) || ks.find(function (k) { return !arsKilit(k); }) || ks[0];
}
function arsAgacKur(agac, d) {
  const tr = document.createElement('div'); tr.className = 'arsT';
  let h = '';
  for (let t = 1; t <= 5; t++) {
    const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === d && ARS[k][1] === t && $('c-' + k); }); if (!ks.length) continue;
    h += '<div class="arsTs" data-t="' + t + '"><span class="arsTr">' + ARS_ROMA[t - 1] + '</span><div class="arsTd">' +
      ks.map(function (k) { return '<button type="button" class="arsN" data-arsk="' + k + '"><span class="arsNc">' + arsIkHtml(k) + '<i class="arsNl"></i></span><span class="arsNa">' + kkEsc(arsAd(k)) + '</span><span class="arsNs"></span></button>'; }).join('') +
      '</div></div>';
  }
  tr.innerHTML = h + '<p class="arsTk"></p>';
  agac.insertBefore(tr, agac.firstChild);
  tr.addEventListener('click', function (e) {
    const b = e.target.closest('[data-arsk]'); if (!b) return;
    e.stopPropagation(); // #list4'ün kart düğmesi dinleyicisine gitmesin
    arsSecim[d] = b.dataset.arsk; try { sfx('tap'); } catch (x) { } arsCiz();
  });
}
/* ---------- görünüm: dal düğmeleri + kademeler ---------- */
function arsDal() { const d = (typeof kAyar !== 'undefined' && kAyar.arsDal) || 'e'; return ARS_DAL[d] ? d : 'e'; }
function arsKur() {
  const L4 = $('list4'); if (!L4 || L4._ars) return; L4._ars = 1; L4.classList.add('arsv');
  const nav = document.createElement('nav'); nav.className = 'arsn'; nav.setAttribute('aria-label', kkL('Araştırma dalları', 'Research branches'));
  nav.innerHTML = Object.keys(ARS_DAL).map(function (d) { return '<button type="button" data-arsd="' + d + '" style="--ars:' + ARS_DAL[d].renk + '"><b>' + kkEsc(kkL(ARS_DAL[d].ad[0], ARS_DAL[d].ad[1])) + '</b><small data-arsp="' + d + '"></small></button>'; }).join('');
  L4.parentNode.insertBefore(nav, L4);
  Object.keys(ARS_DAL).forEach(function (d) {
    const agac = document.createElement('div'); agac.className = 'arsa'; agac.dataset.dal = d; agac.style.setProperty('--ars', ARS_DAL[d].renk);
    for (let t = 1; t <= 5; t++) {
      const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === d && ARS[k][1] === t && $('c-' + k); }); if (!ks.length) continue;
      const kd = document.createElement('section'); kd.className = 'arsk'; kd.dataset.t = t;
      kd.innerHTML = '<div class="arskb"><span class="arsr">' + ARS_ROMA[t - 1] + '</span><b>' + kkL('Kademe ' + ARS_ROMA[t - 1], 'Tier ' + ARS_ROMA[t - 1]) + ' · ' + kkEsc(kkL(ARS_KADEME[t - 1].ad[0], ARS_KADEME[t - 1].ad[1])) + '</b><small class="arsku"></small></div><div class="arski"></div>';
      const ic = kd.querySelector('.arski'); ks.forEach(function (k) { ic.appendChild($('c-' + k)); });
      agac.appendChild(kd);
    }
    L4.appendChild(agac);
    arsAgacKur(agac, d); // kartlar belgede olmalı ($ ile bulunur)
  });
  L4.classList.add('arsAgac');
  nav.addEventListener('click', function (e) {
    const b = e.target.closest('[data-arsd]'); if (!b) return;
    try { kAyar.arsDal = b.dataset.arsd; if (typeof kSak === 'function') kSak(); else if (typeof KAY !== 'undefined') localStorage.setItem(KAY, JSON.stringify(kAyar)); } catch (er) { }
    arsCiz(); try { sfx('tap'); } catch (er) { }
  });
  arsCiz();
}
function arsCiz() {
  const L4 = $('list4'); if (!L4 || !L4._ars) return; const d = arsDal(), uni = (S.lv && S.lv.univ) || 0;
  if (L4.dataset.dal !== d) L4.dataset.dal = d;
  document.querySelectorAll('.arsn [data-arsd]').forEach(function (b) { const on = b.dataset.arsd === d; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } });
  // dal başına toplam seviye ve açılabilir/başlanabilir araştırma işareti
  Object.keys(ARS_DAL).forEach(function (dd) {
    const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === dd && D[k]; });
    let top = 0, yeni = 0; ks.forEach(function (k) { top += S.lv[k] || 0; if (!(S.lv[k] || 0) && !S.up[k] && !arsKilit(k) && uni > 0) yeni++; });
    const el = document.querySelector('[data-arsp="' + dd + '"]'); if (!el) return;
    const t = kkL('Sv ', 'Lv ') + top + (yeni ? ' · ' + yeni + kkL(' yeni', ' new') : ''); if (el.textContent !== t) el.textContent = t;
  });
  L4.querySelectorAll('.arsk').forEach(function (kd) {
    const t = +kd.dataset.t, gerek = ARS_KADEME[t - 1].uni, cg = ARS_KADEME[t - 1].cag || 1, cagOk = stg(S.lv) >= cg, acik = uni >= gerek && cagOk, u = kd.querySelector('.arsku');
    const tx = acik ? kkL('Üniversite Sv ' + gerek + ' ✓', 'University Lv ' + gerek + ' ✓') : '🔒 ' + (!cagOk ? kkL(SN[cg - 1] + ' çağı · Üniversite Sv ' + gerek, kkT(SN[cg - 1]) + ' age · University Lv ' + gerek) : kkL('Üniversite Sv ' + gerek + '’te açılır', 'Opens at University Lv ' + gerek));
    if (u.textContent !== tx) u.textContent = tx; kd.classList.toggle('kapali', !acik);
    const ts = L4.querySelector('.arsa[data-dal="' + kd.parentNode.dataset.dal + '"] .arsTs[data-t="' + t + '"]'); if (ts) { ts.classList.toggle('kapali', !acik); ts.title = tx; }
  });
  // 17.106: ağaç düğümleri ve seçili araştırmanın kartı
  const now = Date.now(), sec = arsSecili(d);
  L4.querySelectorAll('.arsa[data-dal="' + d + '"] .arsN').forEach(function (n) {
    const k = n.dataset.arsk, l = S.lv[k] || 0, kil = arsKilit(k), up = S.up[k], b = $('bt-' + k), mx = D[k].tek ? l >= 1 : (l >= uni && uni > 0 && !up);
    const dur = up ? 'up' : kil ? 'kil' : mx ? 'mx' : (b && !b.disabled) ? 'ok' : 'yok';
    if (n.dataset.dur !== dur) n.dataset.dur = dur;
    n.classList.toggle('on', k === sec);
    const lv = n.querySelector('.arsNl'), lt = l ? (D[k].tek ? '✓' : String(l)) : ''; if (lv.textContent !== lt) lv.textContent = lt;
    const st = n.querySelector('.arsNs'), sx = up ? tm(Math.max(0, (up - now) / 1000)) : kil ? '🔒' : mx ? kkL('en üst', 'max') : dur === 'ok' ? kkL('hazır', 'ready') : ''; if (st.textContent !== sx) st.textContent = sx;
  });
  L4.querySelectorAll('.arsa[data-dal="' + d + '"] .arsk').forEach(function (kd) {
    let var_ = false; kd.querySelectorAll('.arski>article.card').forEach(function (c) { const on = c.id === 'c-' + sec; c.classList.toggle('arsSecK', on); if (on) var_ = true; });
    kd.classList.toggle('arsSecT', var_);
    // seçili kart kendi kademe satırının hemen altında açılır
    if (var_) { const ts = kd.parentNode && L4.querySelector('.arsa[data-dal="' + d + '"] .arsTs[data-t="' + kd.dataset.t + '"]'); if (ts && ts.nextElementSibling !== kd) ts.after(kd); }
  });
  const tk = L4.querySelector('.arsa[data-dal="' + d + '"] .arsTk'); if (tk) { const ts = sec && L4.querySelector('.arsa[data-dal="' + d + '"] .arsTs[data-t="' + ARS[sec][1] + '"]'); const tx = ts && ts.classList.contains('kapali') ? ts.title : ''; if (tk.textContent !== tx) tk.textContent = tx; }
}
// 17.74: çarpan kancası ayrı: açılışta çevrimdışı üretimden ÖNCE de kurulur (önceden yalnız arsInit'te, sonra kuruluyordu → çevrimdışı üretim ve depo araştırmasız hesaplanıyordu)
function arsCarpSar() {
  if (typeof lncCarp === 'function' && !lncCarp._ars) { const eski = lncCarp; lncCarp = function (r) { return eski.apply(this, arguments) * arsCarp(r); }; lncCarp._ars = 1; if (eski._cag) lncCarp._cag = 1; }
  else if (typeof lncCarp !== 'function') { lncCarp = function (r) { return arsCarp(r); }; lncCarp._ars = 1; }
}
function arsInit() {
  // yeni araştırmaların etkisi oyunun ortak çarpan kancasına (lonca araştırmaları da burada) eklenir
  arsCarpSar();
  // üstat yuvası araştırmalarının etki yazısı ve İngilizce adları
  try { arsYuvaKeys().forEach(function (k) { if (!D[k]) return; if (typeof EFX !== 'undefined') EFX[k] = function (l) { return arsYuvaMetin(k, l); }; ARS_EN[k] = kkT(D[D[k].yuva].n) + ' master'; }); } catch (e) { }
  // İngilizce adlar
  try { if (window.erDil && erDil.lang === 'en') for (const k in ARS_EN) { const h = document.querySelector('#c-' + k + ' h3'); if (h) h.textContent = ARS_EN[k]; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent =
    '.arsn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 0 12px}' +
    '#p-r .arsn button,:root #p-r .arsn button{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 2px;min-width:0;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;background-image:none;text-shadow:none;transform:none}' +
    '#p-r .arsn button b{font-size:12.5px}#p-r .arsn button small{font-size:10px;white-space:nowrap;color:var(--mute);font-weight:700;text-transform:none}' +
    ':root #p-r .arsn button.on{border:2px solid var(--ars);background:color-mix(in srgb,var(--ars) 26%,var(--card));box-shadow:0 0 0 1px var(--ars)}#p-r .arsn button.on small{color:var(--ink)}' +
    '#list4.arsv{display:block}#list4.arsv .arsa{display:none}#list4[data-dal=e] .arsa[data-dal=e],#list4[data-dal=y] .arsa[data-dal=y],#list4[data-dal=o] .arsa[data-dal=o],#list4[data-dal=u] .arsa[data-dal=u]{display:block}' +
    '.arsk{position:relative;padding-left:22px;margin:0}.arsk::before{content:"";position:absolute;left:12px;top:0;bottom:0;width:2px;background:color-mix(in srgb,var(--ars) 55%,transparent)}.arsk:first-child::before{top:16px}.arsk:last-child::before{bottom:auto;height:16px}' +
    '.arskb{position:relative;display:flex;align-items:center;gap:8px;margin:0 0 8px -22px;padding:4px 0}' +
    '.arsr{width:26px;height:26px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:700 11px Cinzel,Georgia,serif;color:var(--ink);background:var(--card);border:2px solid var(--ars);position:relative;z-index:1}' +
    '.arskb b{font-size:14px}.arskb small{margin-left:auto;font-size:12px;color:var(--mute);font-weight:700;text-align:right}' +
    '.arsk.kapali .arsr{border-color:var(--line);color:var(--mute)}.arsk.kapali .arskb b{color:var(--mute)}' +
    '.arski{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));padding-bottom:14px}' +
    ':root #list4 .arski>article.card{border-left:4px solid var(--ars)}:root #list4 .arski>article.card.kilit{border-left-color:var(--line)}' +
    // 17.106: ağaç
    '#list4.arsAgac .arsk{display:none;padding-left:0;margin:0 0 10px 46px;position:relative;z-index:1}#list4.arsAgac .arsk.arsSecT{display:block}#list4.arsAgac .arsk::before,#list4.arsAgac .arskb{display:none}#list4.arsAgac .arski{display:block;padding:0}#list4.arsAgac .arski>article.card:not(.arsSecK){display:none}' +
    '.arsT{position:relative;margin:0 0 10px;padding:4px 0 2px}.arsT::before{content:"";position:absolute;left:15px;top:18px;bottom:30px;width:4px;border-radius:2px;background:linear-gradient(var(--ars),color-mix(in srgb,var(--ars) 45%,transparent))}' +
    '.arsTs{position:relative;display:flex;align-items:flex-start;gap:6px;margin-bottom:8px}.arsTr{position:relative;z-index:1;flex:none;width:34px;height:34px;margin-top:12px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 12px Cinzel,Georgia,serif;background:var(--card);border:3px solid var(--ars);color:var(--ink)}' +
    '.arsTd{position:relative;flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:6px 4px;padding-left:6px}.arsTd::before{content:"";position:absolute;left:-6px;right:24px;top:29px;height:3px;border-radius:2px;background:color-mix(in srgb,var(--ars) 60%,transparent)}' +
    '.arsTs.kapali .arsTr{border-color:var(--line);color:var(--mute)}.arsTs.kapali .arsTd::before{background:var(--line)}' +
    ':root #p-r .arsN{all:unset;box-sizing:border-box;position:relative;width:64px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#p-r .arsNc{position:relative;z-index:1;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--ars) 30%,var(--card)),var(--card) 80%);border:2.5px solid var(--ars);box-shadow:0 2px 5px rgba(0,0,0,.25)}' +
    '#p-r .arsNc b{font-size:22px;line-height:1}#p-r .arsNc img{width:38px;height:38px;object-fit:contain}' +
    '#p-r .arsNl{position:absolute;right:-5px;bottom:-4px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:var(--ars);color:#fff;font:800 10.5px/18px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 1.5px var(--card)}#p-r .arsNl:empty{display:none}' +
    '#p-r .arsNa{max-width:64px;font-size:10.5px;font-weight:700;line-height:1.15;text-align:center;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '#p-r .arsNs{font-size:10px;font-weight:800;color:var(--mute);font-variant-numeric:tabular-nums;min-height:12px}' +
    '#p-r .arsN[data-dur=kil] .arsNc{filter:grayscale(1);opacity:.5;border-color:var(--line)}#p-r .arsN[data-dur=kil] .arsNa{color:var(--mute)}' +
    '#p-r .arsN[data-dur=ok] .arsNc{border-color:#e0b23c;box-shadow:0 0 0 2px color-mix(in srgb,#e0b23c 35%,transparent),0 0 10px rgba(224,178,60,.55)}#p-r .arsN[data-dur=ok] .arsNs{color:#b98a2a}' +
    '#p-r .arsN[data-dur=up] .arsNc{border-color:#5aa14a;animation:arsNb 1.8s ease-out infinite}#p-r .arsN[data-dur=up] .arsNs{color:#4f8f40}#p-r .arsN[data-dur=mx] .arsNs{color:var(--ars)}' +
    '#p-r .arsN.on .arsNc{outline:3px solid var(--ink);outline-offset:2px}#p-r .arsN.on .arsNa{text-decoration:underline;text-underline-offset:2px}' +
    '@keyframes arsNb{0%{box-shadow:0 0 0 0 rgba(90,161,74,.6)}100%{box-shadow:0 0 0 9px rgba(90,161,74,0)}}@media (prefers-reduced-motion:reduce){#p-r .arsN[data-dur=up] .arsNc{animation:none}}' +
    '.arsTk{margin:0 0 6px 46px;font-size:12px;color:var(--mute);font-weight:700}.arsTk:empty{display:none}';
  document.head.appendChild(st);
  arsKur();
  setInterval(function () { try { arsCiz(); } catch (e) { } }, 1500);
}
