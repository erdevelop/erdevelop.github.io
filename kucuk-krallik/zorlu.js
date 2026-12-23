/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Günün meydan okumaları (17.143)
   Savaş › Hedefler'in başında "Meydan okuma" kartı (dalga 5'ten). Her gün (yerel gece yarısı) 3 seçkin düşman:
   · Sefere ordunun en çok %40'ı gider (ZRL_PAY). Düşman gücü bu payın Zor ×0,9, Çok zor ×1,2, Efsane ×1,5 katı (kkOyuncuGuc ölçüsü).
   · Seçili birlikler sınırı evdeki sayılarına göre paylaşır: üstün birlikleri seçen az askerle çok iş görür, her şeyi seçen Efsane'yi kaybeder.
   · Düşman, ordunun en kalabalık birliklerine ÜSTÜN gelen birliklerden kurulur: tüm orduyla düşünmeden giden kaybedebilir.
     Kart, düşmanın dizilişini ve hangi birliklerinin ona üstün olduğunu gösterir; birlikleri tek tek seçip tahmini görürsün.
   · Saldırı 10 enerji; ordu %40 kayıpta geri çekilir, kayıplar gerçektir. Yenilirsen aynı gün yeniden denenebilir.
   · Her biri günde bir kez ödül verir; üçü de aynı gün kazanılırsa 💎 10 ek ödül ve S.st.zrl3 sayacı.
   Durum: S.zrl = { g: gün anahtarı, d: { sıra: 1 } }; S.st.zrl (toplam zafer), S.st.zrl3 (üçü birden günleri).
   Yalnızca tanımlar; zrlInit icerikInit içinden çağrılır. */

const ZRL_DALGA = 5, ZRL_EN = 10, ZRL_GERI = .4, ZRL_PAY = .4;
const ZRL_KAT = [.9, 1.2, 1.5];
const ZRL_AD = [['Zor', 'Hard'], ['Çok zor', 'Very hard'], ['Efsane', 'Legendary']];
const ZRL_REIS = [
  ['Kara Muhafız', 'Black Guard'], ['Demir Lejyon', 'Iron Legion'], ['Kızıl Pençeler', 'Red Talons'], ['Gölge Avcıları', 'Shadow Hunters'],
  ['Kuzey Kurtları', 'Northern Wolves'], ['Kemik Tahtı', 'Bone Throne'], ['Fırtına Süvarileri', 'Storm Riders'], ['Taş Yürekler', 'Stoneheart Host']
];
const ZRL_IK = ['🛡️', '⚔️', '👑'];
function zrlGun() { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); }
function zrl() { const g = zrlGun(); if (!S.zrl || S.zrl.g !== g) S.zrl = { g: g, d: {} }; return S.zrl; }
function zrlAcik() { return (S.wave || 1) >= ZRL_DALGA; }
function zrlAd(i) { const j = (zrl().g * 3 + i * 5) % ZRL_REIS.length; return kkL(ZRL_REIS[j][0], ZRL_REIS[j][1]); }
function zrlTip(i) { return kkL(ZRL_AD[i][0], ZRL_AD[i][1]); }
// oyuncunun tüm ordusu (evdeki + seferdeki): düşman bu dizilişe göre kurulur
function zrlOrdu() {
  const A = {}; for (const k in U) A[k] = S.ar[k] || 0;
  (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) if (A[k] != null) A[k] += m.A[k] || 0; });
  return A;
}
// her düşman birliğinin, ordunun dizilişine karşı ne kadar iyi olduğu (üstünlük çarpanları ile)
function zrlKarsiPuan(A) {
  const t = kkTot(A) || 1, P = {};
  for (const e in U) {
    if (e === 'cat') continue;
    if (e === 'mage' && (function () { try { return stg(S.lv) < 3; } catch (x) { return true; } })()) continue; // 17.172: büyücü Şehir çağından
    let s = 0; for (const p in A) if (A[p] > 0) s += (A[p] / t) * (mul(e, p) - .6 * (mul(p, e) - 1));
    P[e] = s;
  }
  return P;
}
// gün ve sıraya göre karışım: ordunu en iyi karşılayan iki birlik ağır basar, bir dolgu birliği ve Efsane'de katapult
function zrlKarisim(i) {
  const A = zrlOrdu(), P = zrlKarsiPuan(A), ks = Object.keys(P).sort(function (a, b) { return P[b] - P[a]; });
  const tohum = zrl().g * 11 + i * 7, M = {};
  M[ks[0]] = 5; M[ks[1]] = (M[ks[1]] || 0) + 3;
  const dolgu = ks[2 + Math.floor(rnd(tohum) * Math.max(1, ks.length - 2))] || ks[2];
  if (dolgu) M[dolgu] = (M[dolgu] || 0) + (i === 0 ? 2 : 1);
  if (i === 2) M.cat = 1;
  return M;
}
function zrlDusman(i) {
  const M = zrlKarisim(i), top = Object.keys(M).reduce(function (s, k) { return s + M[k]; }, 0), m = 1 + .03 * (i + 1) + .01 * Math.min(60, S.wave || 1);
  const E = {}; for (const k in M) E[k] = M[k] / top * 100;
  const P = ZRL_PAY * Math.max(30, typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : kkOrduGuc(zrlOrdu())), e = kkOrduGuc(E) * m, s = e > 0 ? ZRL_KAT[i] * P / e : 1;
  for (const k in E) E[k] = Math.max(1, Math.round(E[k] * s));
  return [E, m];
}
// evdeki ordunun bu düşmana üstün birlikleri
function zrlUstun(E) {
  const t = kkTot(E) || 1, R = [];
  for (const p in U) { let s = 0; for (const e in E) s += (E[e] / t) * (mul(p, e) - 1) - (E[e] / t) * (mul(e, p) - 1) * .6; if (s > .15) R.push([p, s]); }
  return R.sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; });
}
function zrlOdul(i) {
  const L = Math.max(ZRL_DALGA, S.wave || 1), g = typeof kkOdul === 'function' ? kkOdul('g', 60 * L * (i + 1), (10 + L / 3) * (i + 1)) : 60 * L * (i + 1);
  const o = { g: g, e: {} };
  if (i === 0) o.e.eg60 = 1; // 17.186: türlü hızlandırma
  if (i === 1) { o.mc = 5; o.kt = 3; o.e.in60 = 1; o.e.ar60 = 1; }
  if (i === 2) { o.mc = 15; o.rel = 1; o.e.secp = 1; }
  return o;
}
// seçili birlikler (kart açıkken): her birlik için evdekinin tamamı ya da hiçbiri
var zrlSec = null, zrlBir = null;
// sefer sınırı: ordunun (evdeki + seferdeki) %40'ı kadar asker; seçili birlikler bu sınırı evdeki sayılarına göre paylaşır
function zrlSinir() { return Math.max(1, Math.round(ZRL_PAY * kkTot(zrlOrdu()))); }
function zrlSecili() {
  const H = {}; for (const k in U) { const n = S.ar[k] || 0; if (n > 0 && (!zrlBir || zrlBir[k] !== 0)) H[k] = n; }
  let kal = zrlSinir(); const A = {}, ks = Object.keys(H);
  for (let t = 0; t < 6 && kal > 0; t++) {
    const acik = ks.filter(function (k) { return (A[k] || 0) < H[k]; }); if (!acik.length) break;
    const top = acik.reduce(function (s, k) { return s + H[k]; }, 0); let ver = 0;
    acik.forEach(function (k) { const n = Math.min(H[k] - (A[k] || 0), Math.max(1, Math.floor(kal * H[k] / top))); A[k] = (A[k] || 0) + n; ver += n; });
    kal -= ver; if (ver < 1) break;
  }
  let fazla = kkTot(A) - zrlSinir();
  while (fazla > 0) { const k = Object.keys(A).sort(function (x, y) { return A[y] - A[x]; })[0]; if (!k || A[k] <= 1) break; A[k]--; fazla--; }
  for (const k in A) if (!(A[k] > 0)) delete A[k];
  return A;
}
function zrlTahmin(i) {
  const A = zrlSecili(); if (kkTot(A) < 1) return null;
  const T = zrlDusman(i); try { return tahminA(A, T[0], T[1]); } catch (e) { return null; }
}
function zrlSaldir(i) {
  if (!zrlAcik()) return; const D = zrl().d;
  if (i > 0 && !D[i - 1]) return toast(kkL('Önce ' + zrlTip(i - 1) + ' meydan okumasını kazan', 'Win the ' + zrlTip(i - 1) + ' challenge first'));
  if (D[i]) return;
  const A = zrlSecili(); if (kkTot(A) < 1) return toast(kkL('Evde seçili asker yok', 'No selected soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(ZRL_EN)) return;
  const T = zrlDusman(i), ad = ZRL_IK[i] + ' ' + zrlAd(i) + ' · ' + zrlTip(i);
  const R = kkMiniSavas(A, T[0], T[1], { ad: ad, yer: 'zorlu', geri: ZRL_GERI });
  if (R.win) {
    D[i] = 1; S.st.zrl = (S.st.zrl || 0) + 1; const o = zrlOdul(i); kkMiniOdulVer(o, kkL('Meydan okuma', 'Challenge'));
    let ek = '';
    if (D[0] && D[1] && D[2]) { S.st.zrl3 = (S.st.zrl3 || 0) + 1; if (typeof mcVer === 'function') mcVer(10, kkL('Günün meydan okumaları', 'Daily challenges'), true); ek = ' · 💎 10 ' + kkL('mücevher (üçü de)', 'gems (all three)'); }
    try { postaEkle('krallik', ZRL_IK[i] + ' ' + kkL(zrlAd(i) + ' yenildi', zrlAd(i) + ' defeated'), kkL('Meydan okuma (' + zrlTip(i) + ') ödülü: ', 'Challenge (' + zrlTip(i) + ') reward: ') + kkMiniOdulMetin(o) + ek, { ik: ZRL_IK[i] }); } catch (e) { }
    if (typeof lhEkle === 'function') try { lhEkle(1 + i); } catch (e) { }
  }
  toast(R.win ? ZRL_IK[i] + ' ' + kkL(zrlAd(i) + ' yenildi!', zrlAd(i) + ' defeated!') : '💀 ' + kkL('Ordun %' + Math.round(R.oran * 100) + ' kayıpla geri çekildi. Dizilişi değiştirip yeniden dene.', 'Your army fell back with ' + Math.round(R.oran * 100) + '% losses. Change your line-up and try again.'));
  save(); render(); zrlCiz(true);
}
function zrlBirAd(k) { return kkT(U[k].n); }
function zrlHtml() {
  let h = '<div class="top"><h3>' + kartIk('zorlu', '🔥') + ' ' + kkL('Meydan okuma', 'Challenge') + '</h3>';
  if (!zrlAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Dalga ' + kkDe(ZRL_DALGA) + ' açılır: her gün senden güçlü 3 seçkin ordu.', 'Opens at wave ' + ZRL_DALGA + ': three elite armies stronger than you every day.') + '</p>';
  const D = zrl().d, say = [0, 1, 2].filter(function (j) { return D[j]; }).length;
  const kalan = Math.max(0, (new Date(new Date().setHours(24, 0, 0, 0)) - Date.now()) / 1000);
  h += '<span class="lv">' + say + ' / 3 · ' + tm(kalan) + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Bu ordular senin dizilişine göre kurulur. Sefere ordunun en çok %40’ı (' + fmt(zrlSinir()) + ' asker) gider: o yeri düşmana üstün asker türleriyle doldur.', 'These armies are built against your line-up. At most 40% of your army (' + fmt(zrlSinir()) + ' soldiers) can go: fill that space with units that beat them.') + '</small></p>';
  h += '<div class="zrll">' + [0, 1, 2].map(function (i) {
    const acik = i === 0 || D[i - 1], T = zrlDusman(i);
    const dur = D[i] ? '✅' : !acik ? '🔒' : '';
    return '<button class="zrlr z' + i + (zrlSec === i ? ' on' : '') + (D[i] ? ' yak' : '') + '" data-zrs="' + i + '"' + (acik || D[i] ? '' : ' disabled data-kilit="' + kkEsc(kkL('Önce ' + zrlAd(i - 1) + ' ordusunu yen', 'Beat ' + zrlAd(i - 1) + ' first')) + '"') + '><span class="zrlp">' + ZRL_IK[i] + '</span><span class="zrlm"><b>' + kkEsc(zrlAd(i)) + ' <em>' + kkEsc(zrlTip(i)) + '</em></b><small>' + fmt(kkTot(T[0])) + kkL(' asker · güç ×', ' soldiers · power ×') + String(ZRL_KAT[i]).replace('.', kkL(',', '.')) + '</small></span><span class="zrld">' + dur + '</span></button>';
  }).join('') + '</div>';
  if (zrlSec != null && !D[zrlSec]) {
    const i = zrlSec, T = zrlDusman(i), E = T[0], ust = zrlUstun(E);
    const ol = Object.keys(E).sort(function (a, b) { return E[b] - E[a]; }).map(function (k) { return fmt(E[k]) + ' ' + zrlBirAd(k); }).join(', ');
    h += '<div class="zrls"><p class="eff" style="margin:0 0 4px">' + kkL('Dizilişi: ', 'Line-up: ') + ol + '</p>';
    h += '<p class="eff" style="margin:0 0 6px"><small>💡 ' + (ust.length ? kkL('Üstün asker türlerin: ', 'Your units that beat it: ') + ust.map(zrlBirAd).join(', ') : kkL('Belirgin üstün asker türü yok: dengeli git.', 'No clear counter: go balanced.')) + ((S.ar.cat || 0) > 0 ? kkL(' · Katapult her düşmana karşı güçlüdür.', ' · Catapults are strong against everyone.') : '') + '</small></p>';
    const ev = {}; for (const k in U) if ((S.ar[k] || 0) > 0) ev[k] = S.ar[k];
    const gid = zrlSecili();
    h += '<div class="zrlb">' + (Object.keys(ev).length ? Object.keys(ev).map(function (k) { const on = !zrlBir || zrlBir[k] !== 0; return '<button class="zrlc' + (on ? ' on' : '') + (ust.indexOf(k) >= 0 ? ' us' : '') + '" data-zrb="' + k + '" aria-pressed="' + on + '">' + (on ? '✓ ' : '') + zrlBirAd(k) + ' <small>' + (on ? fmt(gid[k] || 0) + ' / ' : '') + fmt(ev[k]) + '</small></button>'; }).join('') : '<small style="color:var(--mute)">' + kkL('Evde asker yok', 'No soldiers at home') + '</small>') + '</div>';
    const r = zrlTahmin(i);
    h += '<p class="eff" style="margin:6px 0 4px"><small>' + kkL('Giden: ', 'Sending: ') + fmt(kkTot(gid)) + ' / ' + fmt(zrlSinir()) + kkL(' asker · Tahmin: ', ' soldiers · Forecast: ') + '</small>' + (r ? '<span class="hpill" style="background:' + wEstCol(r) + '">' + kkEsc(kkT(r)) + '</span>' : '—') + '</p>';
    h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Ödül: ', 'Reward: ') + kkMiniOdulYaz(zrlOdul(i)) + '</small></p>';
    h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + ZRL_EN + ' · ' + kkL('%40 kayıpta geri çekil', 'retreat at 40% losses') + '</small><button class="sm" data-zra="1"' + (r ? '' : ' disabled') + '>⚔️ ' + kkL('Saldır', 'Attack') + '</button></div>';
    h += '</div>';
  }
  return h;
}
function zrlCiz(zorla) {
  const el = $('zrlv'); if (!el) return;
  const gizle = (S.wave || 1) < ZRL_DALGA - 2 || (typeof kkAcemi === 'function' && kkAcemi()); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('zrlv', zrlHtml(), true);
}
// sıradaki hedef / bildirim için: bugün kazanılmamış ilk meydan okuma
function zrlBekleyen() { if (!zrlAcik()) return -1; const D = zrl().d; for (let i = 0; i < 3; i++) if (!D[i]) return i; return -1; }
function zrlInit() {
  const st = document.createElement('style');
  st.textContent = '#zrlv .zrll{display:grid;gap:4px}#zrlv .zrlr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit}#zrlv .zrlr.on{border-color:var(--acc)}#zrlv .zrlr.yak{opacity:.6}#zrlv .zrlr:disabled{opacity:.45}#zrlv .zrlp{font-size:20px}#zrlv .zrlm{flex:1;display:flex;flex-direction:column}#zrlv .zrlm em{font-style:normal;font-size:11px;font-weight:800;padding:1px 6px;border-radius:8px;margin-left:4px;color:#fff;background:#C48A2A}#zrlv .z1 .zrlm em{background:#B9473A}#zrlv .z2 .zrlm em{background:#6B3FA0}#zrlv .zrlm small{color:var(--mute);font-size:12px}#zrlv .zrld{white-space:nowrap;font-size:12.5px}#zrlv .zrls{margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}#zrlv .zrlb{display:flex;flex-wrap:wrap;gap:5px}#zrlv .zrlc{font:inherit;font-size:12.5px;padding:5px 9px;border-radius:14px;border:1px solid var(--line);background:transparent;color:var(--mute)}#zrlv .zrlc.on{color:var(--ink);border-color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,transparent)}#zrlv .zrlc.us{box-shadow:inset 0 0 0 1px #3C8A5A}#zrlv .zrlc small{opacity:.7}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('zrlv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.zrs != null) { const i = +b.dataset.zrs; zrlSec = zrlSec === i ? null : i; zrlBir = {}; }
      else if (b.dataset.zrb) { const k = b.dataset.zrb; zrlBir = zrlBir || {}; zrlBir[k] = zrlBir[k] === 0 ? 1 : 0; }
      else if (b.dataset.zra) return zrlSaldir(zrlSec);
      if (typeof sfx === 'function') sfx('tap'); zrlCiz(true);
    }, zrlCiz, 0);
  }, 500);
  setInterval(function () { try { zrlCiz(false); } catch (e) { } }, 3000);
}
