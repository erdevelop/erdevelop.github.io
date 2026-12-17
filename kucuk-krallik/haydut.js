/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Aranan haydutlar panosu (17.12)
   Savaş sekmesinde "Aranıyor" kartı (dalga 5'ten). Her hafta (pazartesi) 5 adlı haydut reisi; her biri bir öncekinden güçlü.
   · İz sür: 5 enerji, 15 + 10 × sıra dakika. İz bulununca 3 saat içinde saldırılır (10 enerji).
   · Ordu %30 kayıpta geri çekilir; yenilirsen iz süresi bitene kadar yeniden saldırabilirsin.
   · Ödül (başlık parası): altın + bir eşya; 5. reis seçmeli parça ve kart çağrısı verir. Beşi de yakalanınca mücevher.
   Durum: S.hyd = { k: hafta, d: { sıra: { iz: bitiş, son: iz geçerlilik sonu, y: 1 } } }.
   Yalnızca tanımlar; hydInit icerikInit içinden çağrılır. */

const HYD_AD = [
  ['Kızıl Bran', 'Red Bran'], ['Tek Göz Morten', 'One-Eyed Morten'], ['Kara Isolde', 'Black Isolde'], ['Kurt Dişi Ragnar', 'Ragnar Wolf-Tooth'],
  ['Sessiz Corvin', 'Silent Corvin'], ['Demir Elli Hilda', 'Iron-Hand Hilda'], ['Sinsi Lorcan', 'Sly Lorcan'], ['Yaralı Dagny', 'Scarred Dagny'],
  ['Gölge Emeric', 'Shadow Emeric'], ['Çakal Tobias', 'Jackal Tobias'], ['Kanlı Sigrun', 'Bloody Sigrun'], ['Baltacı Osric', 'Osric the Axe']
];
const HYD_MIX = [{ inf: 3, arch: 2 }, { cav: 3, inf: 2 }, { arch: 4, spear: 2 }, { spear: 3, cav: 2, inf: 2 }, { inf: 3, spear: 2, arch: 3, cav: 2, cat: 1 }];
const HYD_ESYA = ['kese', 'yagma', 'boru', 'in60', 'secp', 'yr25'];
const HYD_DALGA = 5, HYD_IZ_EN = 5, HYD_EN = 10, HYD_GECER = 3 * 3600e3;
function hyd() { const k = typeof etkHafta === 'function' ? etkHafta() : 0; if (!S.hyd || S.hyd.k !== k) S.hyd = { k: k, d: {} }; return S.hyd; }
function hydAcik() { return (S.wave || 1) >= HYD_DALGA; }
function hydAd(i) { const k = hyd().k, j = (k * 7 + i * 5) % HYD_AD.length; return kkL(HYD_AD[j][0], HYD_AD[j][1]); }
function hydLv(i) { return Math.max(HYD_DALGA, (S.wave || 1)) + 1 + i * 3; }
function hydDusman(i) { return kkMiniDusman(hydLv(i), HYD_MIX[i], 1.2 + i * .1, .4 + i * .05); }
function hydOdul(i) { const L = hydLv(i), o = { g: typeof kkOdul === 'function' ? kkOdul('g', 80 * L, 12 + L / 2) : 80 * L, e: {} }; o.e[HYD_ESYA[i]] = 1; if (i === 4) o.e.kartc = 1; return o; }
function hydDurum(i) { return hyd().d[i] || (hyd().d[i] = {}); }
function hydIzSur(i) {
  if (!hydAcik()) return; const D = hydDurum(i), now = Date.now();
  if (D.y) return; if (i > 0 && !hydDurum(i - 1).y) return toast(kkL('Önce önceki reisi yakala', 'Catch the previous chief first'));
  if (D.iz && (D.iz > now || D.son > now)) return;
  if (Object.keys(hyd().d).some(function (j) { const x = hyd().d[j]; return x.iz > now; })) return toast(kkL('İzciler başka bir izin peşinde', 'Your trackers are on another trail'));
  if (typeof enHarca === 'function' && !enHarca(HYD_IZ_EN)) return;
  const sn = (15 + 10 * i) * 60; D.iz = now + sn * 1000; D.son = D.iz + HYD_GECER;
  toast('🔍 ' + kkL(hydAd(i) + ' izleniyor · ', 'Tracking ' + hydAd(i) + ' · ') + tm(sn)); if (typeof sfx === 'function') sfx('tap');
  save(); hydCiz(true);
}
function hydSaldir(i, oran) {
  const D = hydDurum(i), now = Date.now();
  if (D.y || !D.iz || D.iz > now || D.son < now) return;
  const A = kkEvPay(oran); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(HYD_EN)) return;
  const T = hydDusman(i), ad = '🎯 ' + hydAd(i);
  const R = kkMiniSavas(A, T[0], T[1], { ad: ad, yer: 'haydut', geri: .3 });
  if (R.win) {
    D.y = 1; S.st.hyd = (S.st.hyd || 0) + 1; const o = hydOdul(i); kkMiniOdulVer(o, hydAd(i));
    let ek = ''; if ([0, 1, 2, 3, 4].every(function (j) { return hydDurum(j).y; })) { if (typeof mcVer === 'function') mcVer(15, kkL('Aranıyor panosu', 'Wanted board'), true); ek = ' · 💎 15'; }
    try { postaEkle('krallik', '🎯 ' + kkL(hydAd(i) + ' yakalandı', hydAd(i) + ' caught'), kkL('Başlık parası: ', 'Bounty: ') + kkMiniOdulMetin(o) + ek, { ik: '🎯' }); } catch (e) { }
    if (typeof lhEkle === 'function') try { lhEkle(1); } catch (e) { }
  }
  toast(R.win ? '🎯 ' + kkL(hydAd(i) + ' yakalandı!', hydAd(i) + ' caught!') : '💀 ' + kkL(hydAd(i) + ' kaçtı, ordun geri çekildi', hydAd(i) + ' escaped, your army fell back'));
  save(); render(); hydCiz(true);
}
var hydSec = null;
function hydHtml() {
  let h = '<div class="top"><h3>' + kartIk('haydut', '🎯') + ' ' + kkL('Aranıyor', 'Wanted') + '</h3>';
  if (!hydAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Dalga ' + kkDe(HYD_DALGA) + ' açılır: her hafta 5 haydut reisi için başlık parası.', 'Opens at wave ' + HYD_DALGA + ': bounties on 5 bandit chiefs every week.') + '</p>';
  const now = Date.now(), say = [0, 1, 2, 3, 4].filter(function (j) { return hydDurum(j).y; }).length;
  h += '<span class="lv">' + say + ' / 5 · ' + (typeof etkSure === 'function' ? etkSure(Math.max(0, (etkBitis() - now) / 1000)) : '') + '</span></div>';
  h += '<div class="hydl">' + [0, 1, 2, 3, 4].map(function (i) {
    const D = hydDurum(i), acik = i === 0 || hydDurum(i - 1).y;
    const dur = D.y ? '✅' : !acik ? '🔒' : D.iz && D.iz > now ? '🔍 ' + tm((D.iz - now) / 1000) : D.iz && D.son > now ? '📍 ' + tm((D.son - now) / 1000) : '';
    return '<button class="hydr' + (hydSec === i ? ' on' : '') + (D.y ? ' yak' : '') + '" data-hys="' + i + '"' + (acik || D.y ? '' : ' disabled data-kilit="' + kkEsc(kkL('Önce ' + hydAd(i - 1) + ' yakalanmalı', 'Capture ' + hydAd(i - 1) + ' first')) + '"') + '><span class="hydp">' + ['🗡️', '🐎', '🏹', '🔱', '👹'][i] + '</span><span class="hydm"><b>' + kkEsc(hydAd(i)) + '</b><small>' + kkL('Sv ', 'Lv ') + hydLv(i) + ' · <i class="ic g"></i> ' + fmt(hydOdul(i).g) + '</small></span><span class="hydd">' + dur + '</span></button>';
  }).join('') + '</div>';
  if (hydSec != null && !hydDurum(hydSec).y) {
    const i = hydSec, D = hydDurum(i), T = hydDusman(i), ol = Object.keys(T[0]).map(function (k) { return fmt(T[0][k]) + ' ' + kkT(U[k].n); }).join(', ');
    h += '<div class="hyds"><p class="eff" style="margin:0 0 4px">' + kkL('Çetesi: ', 'Gang: ') + ol + '</p><p class="eff" style="margin:0 0 6px"><small>' + kkL('Başlık parası: ', 'Bounty: ') + kkMiniOdulYaz(hydOdul(i)) + '</small></p>';
    if (D.iz && D.iz <= now && D.son > now) h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + HYD_EN + ' · ' + kkL('%30 kayıpta geri çekil', 'retreat at 30% losses') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-hya="0.5">½</button><button class="sm" data-hya="1">⚔️ ' + kkL('Yakala', 'Capture') + '</button></span></div>';
    else if (!(D.iz > now)) h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + HYD_IZ_EN + ' · ' + tm((15 + 10 * i) * 60) + kkL(' · iz 3 saat geçerli', ' · trail lasts 3 h') + '</small><button class="sm" data-hyi="1">🔍 ' + kkL('İz sür', 'Track') + '</button></div>';
    h += '</div>';
  }
  return h;
}
function hydCiz(zorla) {
  const el = $('hydv'); if (!el) return;
  const gizle = (S.wave || 1) < HYD_DALGA - 2; el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('hydv', hydHtml(), true);
}
function hydInit() {
  const st = document.createElement('style');
  st.textContent = '#hydv .hydl{display:grid;gap:4px}#hydv .hydr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit}#hydv .hydr.on{border-color:var(--acc)}#hydv .hydr.yak{opacity:.6}#hydv .hydr:disabled{opacity:.45}#hydv .hydp{font-size:20px}#hydv .hydm{flex:1;display:flex;flex-direction:column}#hydv .hydm small{color:var(--mute);font-size:12px}#hydv .hydd{white-space:nowrap;font-size:12.5px}#hydv .hyds{margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('hydv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.hys != null) { const i = +b.dataset.hys; hydSec = hydSec === i ? null : i; }
      else if (b.dataset.hyi) return hydIzSur(hydSec);
      else if (b.dataset.hya) return hydSaldir(hydSec, +b.dataset.hya);
      if (typeof sfx === 'function') sfx('tap'); hydCiz(true);
    }, hydCiz, 0);
  }, 500);
  setInterval(function () { try { hydCiz(false); } catch (e) { } }, 3000);
}
