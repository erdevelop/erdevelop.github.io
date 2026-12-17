/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Liman ve donanma (17.12)
   Şehir çağında Savaş sekmesinde "Liman" kartı açılır.
   · Liman Sv 1–20: odun, taş, altın ve süreyle yükselir (bedel çağla artar). Her seviye 2 gemi yeri açar.
   · Kadırga: odun + demir + altın, tanesi 10 dk. Her gemi (50 + 5 × liman Sv) × 10 asker taşır (17.293) ve sefere +%2 güç verir (en çok +%30).
   · Korsan adaları (8 ada): her ada günde bir kez yağmalanır; sıradaki ada öncekini bir kez yenince açılır.
     Sefer gidiş süresi 10 + 5 × ada dk; savaş varışta değil çıkışta hesaplanır, ordu ve ödül dönüşte gelir.
     Ordu %30 kayıpta geri çekilir. Kayıp oranının yarısı kadar gemi batar. İlk zaferde seçmeli parça.
   Durum: S.lmn = { lv, up: bitiş | 0, gm: gemi, gq: {n, t1} | null, sf: {ada, A, gm, win, od, t1} | null, y: {gün, ada:[]}, en }.
   Yalnızca tanımlar; lmnInit icerikInit içinden çağrılır. */

const LMN_ADA = [
  { i: '🏝️', n: ['Martı adası', 'Gull Isle'], mix: { inf: 3, arch: 2 } },
  { i: '🪨', n: ['Kayalık koy', 'Rocky Cove'], mix: { spear: 3, arch: 2, inf: 1 } },
  { i: '🌴', n: ['Hurma adası', 'Palm Isle'], mix: { arch: 4, inf: 2 } },
  { i: '🦀', n: ['Yengeç burnu', 'Crab Point'], mix: { inf: 3, spear: 3, cav: 1 } },
  { i: '🌫️', n: ['Sisli ada', 'Misty Isle'], mix: { arch: 3, cat: 1, inf: 2 } },
  { i: '🐙', n: ['Mürekkep koyu', 'Ink Bay'], mix: { inf: 2, spear: 2, arch: 2, cav: 2 } },
  { i: '🌋', n: ['Kızıl ada', 'Red Isle'], mix: { cat: 2, arch: 3, inf: 3 } },
  { i: '☠️', n: ['Korsan kralın adası', 'The Pirate King’s Isle'], mix: { inf: 3, spear: 3, arch: 3, cav: 2, cat: 1 } }
];
const LMN_CAG = 3, LMN_MAX = 20, LMN_GERI = .3;
function lmn() {
  if (!S.lmn || typeof S.lmn !== 'object') S.lmn = { lv: 0, up: 0, gm: 0, gq: null, sf: null, y: null, en: -1 };
  const L = S.lmn, d = new Date().toDateString(); if (!L.y || L.y.d !== d) L.y = { d: d, a: [] }; if (L.en == null) L.en = -1;
  return L;
}
function lmnAcik() { try { return stg(S.lv) >= LMN_CAG; } catch (e) { return false; } }
// 17.259: süsler gibi üretime bağlı (Erdal seçti): liman Sv L en az 10·(L+1) dk, gemi 5 dk üretim; altın eski hesap
function lmnBedel(lv) { const m = Math.pow(1.55, lv), c = typeof kkAskBedel === 'function' ? kkAskBedel() : 1, o = { w: Math.round(600 * m * c), s: Math.round(450 * m * c), g: Math.round(40 * Math.pow(1.45, lv) * c) }; if (typeof kkUretBedel === 'function') { const u = kkUretBedel({ w: 600 * m, s: 450 * m }, 10 * (lv + 1)); o.w = Math.max(o.w, u.w); o.s = Math.max(o.s, u.s); } return o; }
function lmnSure(lv) { return Math.round(300 * Math.pow(lv + 1, 1.35) * (typeof kkSureCarp === 'function' ? kkSureCarp('insa') : 1)); }
// ada simgesi: ikon/lim-<sıra>.webp (gorsel.js IK_VAR'da varsa)
function lmnIk(A) { const n = LMN_ADA.indexOf(A); return n >= 0 && typeof IK_VAR !== 'undefined' && IK_VAR['lim-' + n] && typeof ikRes === 'function' ? ikRes('lim-' + n, A.i) : A.i; }
function lmnGemiBedel() { const c = typeof kkAskBedel === 'function' ? kkAskBedel() : 1, o = { w: Math.round(160 * c), i: Math.round(60 * c), g: Math.round(15 * c) }; if (typeof kkUretBedel === 'function') { const u = kkUretBedel({ w: 160, i: 60 }, 5); o.w = u.w; o.i = u.i; } return o; }
function lmnYer() { return lmn().lv * 2; }
function lmnTasi() { return (50 + 5 * lmn().lv) * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1); } // 17.293: asker ×10
function lmnGemiBonus(n) { return Math.min(.3, .02 * n); }
function lmnAdaLv(i) { return Math.max(4, (S.wave || 1)) + 2 + i * 4; }
function lmnDusman(i) { return kkMiniDusman(lmnAdaLv(i), LMN_ADA[i].mix, 1.15 + i * .05, 0); }
function lmnSefSure(i) { return (10 + 5 * i) * 60; }
function lmnOdul(i, ilk) {
  const L = lmnAdaLv(i), o = { g: typeof kkOdul === 'function' ? kkOdul('g', 60 * L, 10 + L / 2) : 60 * L, mc: 2 + i };
  if (i >= 3) o.rel = 1 + Math.floor((i - 3) / 2);
  if (ilk) o.e = { secp: 1 };
  return o;
}
function lmnYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function lmnYukselt() {
  const L = lmn(); if (!lmnAcik()) return;
  if (L.up) return toast(kkL('Liman zaten yükseliyor', 'The harbour is already upgrading'));
  if (L.lv >= LMN_MAX) return toast(kkL('Liman en üst seviyede', 'The harbour is at max level'));
  const c = lmnBedel(L.lv); if (!lmnYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r];
  L.up = Date.now() + lmnSure(L.lv) * 1000; if (typeof sfx === 'function') sfx('tap');
  toast('⚓ ' + kkL('Liman Sv ' + (L.lv + 1) + ' yapılıyor', 'Harbour Lv ' + (L.lv + 1) + ' under way') + ' · ' + tm(lmnSure(L.lv)));
  save(); render(); lmnCiz(true);
}
function lmnGemiYap(n) {
  const L = lmn(); if (L.lv < 1) return toast(kkL('Önce limanı kur', 'Build the harbour first'));
  if (L.gq) return toast(kkL('Tersanede iş var', 'The shipyard is busy'));
  const bos = lmnYer() - L.gm - (L.sf ? L.sf.gm : 0); n = Math.min(n, bos);
  if (n < 1) return toast(kkL('Gemi yeri dolu: limanı yükselt', 'No berths left: upgrade the harbour'));
  const c0 = lmnGemiBedel(), c = {}; for (const r in c0) c[r] = c0[r] * n;
  if (!lmnYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r];
  const sn = Math.round(600 * n * (typeof kkSureCarp === 'function' ? kkSureCarp('egit') : 1));
  L.gq = { n: n, t1: Date.now() + sn * 1000 }; if (typeof sfx === 'function') sfx('tap');
  toast('⛵ ' + kkL(n + ' kadırga yapılıyor', n + ' galleys under way') + ' · ' + tm(sn));
  save(); render(); lmnCiz(true);
}
function lmnSefer(i, oran) {
  const L = lmn(); if (!LMN_ADA[i]) return;
  if (L.sf) return toast(kkL('Donanma zaten seferde', 'The fleet is already at sea'));
  if (i > L.en + 1) return toast(kkL('Önce önceki adayı yen', 'Beat the previous island first'));
  if (L.y.a.indexOf(i) >= 0) return toast(kkL('Bu ada bugün yağmalandı', 'This island was raided today'));
  if (L.gm < 1) return toast(kkL('Gemin yok', 'You have no ships'));
  const A = kkEvPay(oran, L.gm * lmnTasi()); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(8)) return;
  const T = lmnDusman(i), ad = LMN_ADA[i].i + ' ' + kkL(LMN_ADA[i].n[0], LMN_ADA[i].n[1]);
  for (const k in A) S.ar[k] = (S.ar[k] || 0) - A[k];
  const R = kkMiniSavas(A, T[0], T[1], { ad: ad, yer: 'liman', geri: LMN_GERI, guc: 1 + lmnGemiBonus(L.gm), evden: false });
  const gm = L.gm, bat = Math.min(gm, Math.round(gm * R.oran * .5));
  const ilk = R.win && i > L.en, od = R.win ? lmnOdul(i, ilk) : null;
  if (R.win) { if (i > L.en) L.en = i; L.y.a.push(i); S.st.ada = (S.st.ada || 0) + 1; }
  L.sf = { ada: i, A: R.kalan, gm: gm - bat, bat: bat, win: R.win, od: od, t1: Date.now() + lmnSefSure(i) * 2 * 1000 };
  L.gm = 0;
  toast('⛵ ' + ad + ': ' + (R.win ? kkL('zafer, donanma dönüyor', 'victory, the fleet sails home') : kkL('geri püskürtüldü', 'repelled')) + (bat ? kkL(' · ' + bat + ' gemi battı', ' · ' + bat + ' ships sunk') : ''));
  save(); render(); lmnCiz(true);
}
function lmnTick() {
  if (typeof S === 'undefined' || !S || !S.lmn) return;
  const L = S.lmn, now = Date.now(); let deg = false;
  if (L.up && now >= L.up) { L.up = 0; L.lv++; deg = true; try { bitti.push('⚓ ' + kkL('Liman Sv ' + L.lv + ' hazır', 'Harbour Lv ' + L.lv + ' ready')); } catch (e) { } }
  if (L.gq && now >= L.gq.t1) { L.gm += L.gq.n; deg = true; try { bitti.push('⛵ ' + kkL(L.gq.n + ' kadırga hazır', L.gq.n + ' galleys ready')); } catch (e) { } L.gq = null; }
  if (L.sf && now >= L.sf.t1) {
    const F = L.sf; for (const k in F.A) S.ar[k] = (S.ar[k] || 0) + F.A[k];
    L.gm += F.gm; const ad = LMN_ADA[F.ada] ? kkL(LMN_ADA[F.ada].n[0], LMN_ADA[F.ada].n[1]) : '';
    if (F.win && F.od) kkMiniOdulVer(F.od, ad);
    try { postaEkle('krallik', '⛵ ' + kkL('Donanma döndü', 'The fleet is back'), kkL(ad + (F.win ? ' yağmalandı. Ganimet: ' : ' alınamadı. ') , ad + (F.win ? ' was raided. Spoils: ' : ' could not be taken. ')) + (F.od ? kkMiniOdulMetin(F.od) : '') + (F.bat ? kkL(' · ' + F.bat + ' gemi battı', ' · ' + F.bat + ' ships sunk') : ''), { ik: '⛵' }); } catch (e) { }
    L.sf = null; deg = true;
  }
  if (deg) { save(); lmnCiz(true); }
}
var lmnSec = null;
function lmnHtml() {
  const L = lmn(), now = Date.now();
  let h = '<div class="top"><h3>' + kartIk('liman', '⚓') + ' ' + kkL('Liman ve donanma', 'Harbour and fleet') + '</h3><span class="lv">' + (L.lv ? kkL('Sv ', 'Lv ') + L.lv : kkL('kurulmadı', 'not built')) + '</span></div>';
  if (!lmnAcik()) return h + '<p class="eff" style="margin:0">🔒 ' + kkL('Şehir çağında açılır: liman kur, kadırga yap, korsan adalarını yağmala.', 'Opens in the City age: build a harbour, launch galleys, raid pirate isles.') + '</p>';
  // liman
  if (L.up) h += '<p class="eff" style="margin:0 0 6px">🔨 ' + kkL('Liman Sv ' + (L.lv + 1) + ' yapılıyor · ', 'Harbour Lv ' + (L.lv + 1) + ' under way · ') + tm(Math.max(0, (L.up - now) / 1000)) + '</p>';
  else if (L.lv < LMN_MAX) { const c = lmnBedel(L.lv); h += '<div class="foot" style="gap:6px;align-items:center;margin-bottom:6px"><small style="color:var(--mute)"><i class="ic w"></i> ' + fmt(c.w) + ' · <i class="ic s"></i> ' + fmt(c.s) + ' · <i class="ic g"></i> ' + fmt(c.g) + ' · ' + tm(lmnSure(L.lv)) + '</small><button class="sm" data-lmy="1"' + (lmnYeter(c) ? '' : ' disabled') + '>' + (L.lv ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button></div>'; }
  if (L.lv < 1) return h + '<p class="eff" style="margin:0"><small>' + kkL('Her liman seviyesi 2 gemi yeri açar. Her gemi asker taşır ve sefere güç katar.', 'Every harbour level opens 2 berths. Each ship carries troops and adds power to a raid.') + '</small></p>';
  const bos = lmnYer() - L.gm - (L.sf ? L.sf.gm : 0) - (L.gq ? L.gq.n : 0), gc = lmnGemiBedel();
  h += '<p class="eff" style="margin:0 0 4px">⛵ ' + kkL('Kadırga: ', 'Galleys: ') + '<b>' + L.gm + '</b>' + (L.sf ? kkL(' (+' + L.sf.gm + ' seferde)', ' (+' + L.sf.gm + ' at sea)') : '') + ' / ' + lmnYer() + kkL(' · taşır ', ' · carries ') + fmt(L.gm * lmnTasi()) + kkL(' asker · güç +%', ' troops · power +') + Math.round(lmnGemiBonus(L.gm) * 100) + kkL('', '%') + '</p>';
  if (L.gq) h += '<p class="eff" style="margin:0 0 6px">🔨 ' + kkL(L.gq.n + ' kadırga · ', L.gq.n + ' galleys · ') + tm(Math.max(0, (L.gq.t1 - now) / 1000)) + '</p>';
  else if (bos > 0) h += '<div class="foot" style="gap:6px;align-items:center;margin-bottom:6px"><small style="color:var(--mute)">' + kkL('Tanesi ', 'Each ') + '<i class="ic w"></i> ' + fmt(gc.w) + ' · <i class="ic i"></i> ' + fmt(gc.i) + ' · <i class="ic g"></i> ' + fmt(gc.g) + ' · 10 ' + kkL('dk', 'min') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-lmg="1">+1</button>' + (bos >= 5 ? '<button class="sm g" data-lmg="5">+5</button>' : '') + '</span></div>';
  // sefer
  if (L.sf) {
    const F = L.sf, A = LMN_ADA[F.ada];
    h += '<p class="eff lmnsf">' + lmnIk(A) + ' ' + kkL(A.n[0], A.n[1]) + ': ' + (F.win ? '🏆 ' + kkL('zafer', 'victory') : '💀 ' + kkL('geri çekildi', 'retreated')) + kkL(' · dönüş ', ' · back in ') + tm(Math.max(0, (F.t1 - now) / 1000)) + '</p>';
  }
  h += '<div class="lmna">' + LMN_ADA.map(function (A, i) {
    const acik = i <= L.en + 1, bugun = L.y.a.indexOf(i) >= 0;
    return '<button class="sm' + (lmnSec === i ? '' : ' g') + '" data-lma="' + i + '"' + (acik ? '' : ' disabled') + ' title="' + kkEsc(kkL(A.n[0], A.n[1])) + '">' + lmnIk(A) + (bugun ? '✓' : acik ? '' : '🔒') + '</button>';
  }).join('') + '</div>';
  if (lmnSec != null && LMN_ADA[lmnSec]) {
    const i = lmnSec, A = LMN_ADA[i], T = lmnDusman(i), bugun = L.y.a.indexOf(i) >= 0;
    const ol = Object.keys(T[0]).map(function (k) { return fmt(T[0][k]) + ' ' + kkT(U[k].n); }).join(', ');
    const dis = !!L.sf || bugun || L.gm < 1;
    h += '<div class="lmns"><p class="eff" style="margin:0 0 4px"><b>' + lmnIk(A) + ' ' + kkL(A.n[0], A.n[1]) + '</b> · ' + kkL('Sv ', 'Lv ') + lmnAdaLv(i) + kkL(' · gidiş ', ' · sail ') + tm(lmnSefSure(i)) + '</p><p class="eff" style="margin:0 0 4px">' + kkL('Korsanlar: ', 'Pirates: ') + ol + '</p><p class="eff" style="margin:0 0 6px"><small>' + kkL('Ganimet: ', 'Spoils: ') + kkMiniOdulYaz(lmnOdul(i, i > L.en)) + '</small></p>' +
      '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ 8' + (bugun ? kkL(' · bugün yağmalandı', ' · raided today') : '') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-lms="0.5"' + (dis ? ' disabled' : '') + '>½</button><button class="sm" data-lms="1"' + (dis ? ' disabled' : '') + '>⛵ ' + kkL('Yelken aç', 'Set sail') + '</button></span></div></div>';
  }
  return h;
}
function lmnCiz(zorla) {
  const el = $('lmnv'); if (!el) return;
  const gizle = (function () { try { return stg(S.lv) < LMN_CAG - 1; } catch (e) { return true; } })();
  el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('lmnv', lmnHtml(), true);
}
function lmnInit() {
  const st = document.createElement('style');
  st.textContent = '#lmnv .lmna{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0}#lmnv .lmns{margin-top:6px;padding-top:6px;border-top:1px solid var(--line)}#lmnv .lmnsf{margin:0 0 4px;font-weight:600}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('lmnv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.lmy) return lmnYukselt();
      if (b.dataset.lmg) return lmnGemiYap(+b.dataset.lmg);
      if (b.dataset.lms) return lmnSefer(lmnSec, +b.dataset.lms);
      if (b.dataset.lma != null) { const i = +b.dataset.lma; lmnSec = lmnSec === i ? null : i; }
      if (typeof sfx === 'function') sfx('tap'); lmnCiz(true);
    }, lmnCiz, 0);
  }, 450);
  setInterval(function () { try { lmnTick(); lmnCiz(false); } catch (e) { } }, 3000);
}
