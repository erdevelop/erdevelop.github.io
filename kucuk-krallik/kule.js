/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sonsuz kule (17.13)
   Savaş sekmesinde "Sonsuz kule" kartı (dalga 8'den). Her kat bir öncekinden güçlü; kule her pazartesi sıfırlanır.
   · Kule savaşları alıştırmadır: asker ölmez, yaralanmaz. Her deneme 3 enerji, günde en çok 10 deneme.
   · Bu hafta ilk kez geçilen her kat altın verir; her 5. kat mücevher, her 10. kat seçmeli parça.
   · Haftalık en yüksek kat loncadaki satırına yazılır (guilds/{kod}.uyeler.{uid}.kul = {k, f}); kart loncanın sıralamasını gösterir.
   Durum: S.kule = { k: hafta, f: geçilen kat, rek: tüm zamanlar, g: {d, n}, uy: [lonca sırası], tR }.
   Yalnızca tanımlar; kuleInit icerikInit içinden çağrılır. */

const KULE_DALGA = 8, KULE_EN = 3, KULE_GUN = 10;
const KULE_MIX = [{ inf: 3, spear: 2 }, { arch: 3, inf: 2 }, { cav: 3, spear: 1 }, { spear: 3, arch: 2 }, { inf: 2, arch: 2, cav: 2, cat: 1 }];
function kule() {
  const k = typeof etkHafta === 'function' ? etkHafta() : 0;
  if (!S.kule || typeof S.kule !== 'object') S.kule = { k: k, f: 0, rek: 0 };
  const K = S.kule; if (K.k !== k) { K.k = k; K.f = 0; K.uy = null; K.tR = 0; }
  const d = new Date().toDateString(); if (!K.g || K.g.d !== d) K.g = { d: d, n: 0 };
  return K;
}
function kuleAcik() { return (S.wave || 1) >= KULE_DALGA; }
function kuleLv(f) { return 3 + Math.round(f * 1.6); }
function kuleDusman(f) { return kkMiniDusman(kuleLv(f), KULE_MIX[(f - 1) % KULE_MIX.length], f % 10 === 0 ? 1.5 : f % 5 === 0 ? 1.25 : 1, 0); }
function kuleOdul(f) { const L = kuleLv(f), o = { g: typeof kkOdul === 'function' ? kkOdul('g', 25 * L, 3 + L / 5) : 25 * L }; if (f % 5 === 0) o.mc = 3 + Math.floor(f / 5); if (f % 10 === 0) o.e = { secp: 1 }; return o; }
function kuleSaldir() {
  if (!kuleAcik()) return; const K = kule(), f = K.f + 1;
  if (K.g.n >= KULE_GUN) return toast(kkL('Bugünkü 10 denemeni kullandın', 'You used today’s 10 attempts'));
  const A = kkEvPay(1); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(KULE_EN)) return;
  const T = kuleDusman(f); K.g.n++;
  const R = kkMiniSavas(A, T[0], T[1], { ad: '🗼 ' + kkL('Kule katı ' + f, 'Tower floor ' + f), yer: 'kule', kayipsiz: true });
  if (R.win) {
    K.f = f; if (f > (K.rek || 0)) K.rek = f;
    const o = kuleOdul(f); kkMiniOdulVer(o, kkL('Kule katı ' + f, 'Tower floor ' + f));
    toast('🗼 ' + kkL('Kat ' + f + ' geçildi', 'Floor ' + f + ' cleared') + ' · ' + kkMiniOdulMetin(o));
    kkLoncaYaz({ kul: { k: K.k, f: f } }).then(function () { K.tR = 0; kuleSenk(); });
  } else toast('💀 ' + kkL('Kat ' + f + ' geçilemedi · ' + fmt(Math.round(R.olen)) + ' düşman düştü', 'Floor ' + f + ' held · ' + fmt(Math.round(R.olen)) + ' enemies fell'));
  save(); render(); kuleCiz(true);
}
/* 17.396: "Hızlı tırman": tahmini "kolay kazanırsın" olan katları savaş penceresi açmadan art arda geçer. Her kat yine 1 deneme ve
   3 enerji harcar, ödülü aynıdır; ilk zorlu katta, deneme ya da enerji bitince durur. */
function kuleHizliN() {
  const K = kule(), A = kkEvPay(1), en = typeof enDurum === 'function' ? Math.floor(enDurum().v / KULE_EN) : KULE_GUN, enCok = Math.min(KULE_GUN - K.g.n, en); let n = 0;
  if (kkTot(A) < 1) return 0;
  while (n < enCok) { const T = kuleDusman(K.f + 1 + n); if (tahminA(A, T[0], T[1]) !== 'kolay kazanırsın') break; n++; }
  return n;
}
function kuleHizli() {
  const n = kuleHizliN(); if (n < 1) return; const K = kule(), top = { g: 0, mc: 0, e: {} };
  for (let i = 0; i < n; i++) {
    if (typeof enHarca === 'function' && !enHarca(KULE_EN)) break;
    K.g.n++; K.f++; const o = kuleOdul(K.f); kkMiniOdulVer(o, kkL('Kule katı ' + K.f, 'Tower floor ' + K.f));
    top.g += o.g || 0; top.mc += o.mc || 0; for (const x in (o.e || {})) top.e[x] = (top.e[x] || 0) + o.e[x];
  }
  if (K.f > (K.rek || 0)) K.rek = K.f; if (!Object.keys(top.e).length) delete top.e;
  toast('🗼 ' + kkL(K.f + '. kata çıktın', 'You reached floor ' + K.f) + ' · ' + kkMiniOdulMetin(top)); try { sfx('win'); } catch (e) { }
  kkLoncaYaz({ kul: { k: K.k, f: K.f } }).then(function () { K.tR = 0; kuleSenk(); });
  save(); render(); kuleCiz(true);
}
var _kuleMesgul = false;
async function kuleSenk() {
  const K = kule(); if (_kuleMesgul || !kAyar.lonca || Date.now() - (K.tR || 0) < 5 * 60e3) return;
  _kuleMesgul = true;
  try {
    const r = await kkLoncaOku(); if (!r) return; const uy = r.g.uyeler || {}, L = [];
    Object.keys(uy).forEach(function (id) { const u = uy[id] || {}, v = u.kul; const f = id === r.uid ? K.f : v && v.k === K.k ? +v.f || 0 : 0; if (f > 0 || id === r.uid) L.push({ ad: id === r.uid ? benimAd(r.ad) : String(u.ad || 'Lord').slice(0, 24), f: f, ben: id === r.uid ? 1 : 0 }); });
    L.sort(function (a, b) { return b.f - a.f; }); K.uy = L.slice(0, 10); K.tR = Date.now(); save();
  } catch (e) { } finally { _kuleMesgul = false; kuleCiz(true); }
}
function kuleHtml() {
  let h = '<div class="top"><h3>' + kartIk('kule', '🗼') + ' ' + kkL('Sonsuz kule', 'Endless tower') + '</h3>';
  if (!kuleAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Dalga ' + KULE_DALGA + '’de açılır: kat kat tırman, asker kaybetmeden ordunu sına.', 'Opens at wave ' + KULE_DALGA + ': climb floor by floor and test your army without losing troops.') + '</p>';
  const K = kule(), f = K.f + 1, T = kuleDusman(f), hak = Math.max(0, KULE_GUN - K.g.n);
  let hizli = 0; try { hizli = kuleHizliN(); } catch (e) { }
  h += '<span class="lv">' + kkL('Kat ', 'Floor ') + K.f + kkL(' · rekor ', ' · best ') + (K.rek || 0) + '</span></div>';
  h += '<div class="kulk">' + [f + 2, f + 1, f].map(function (x) { return '<span class="' + (x === f ? 'on' : '') + (x % 10 === 0 ? ' b10' : x % 5 === 0 ? ' b5' : '') + '">' + x + (x % 10 === 0 ? ' ⭐' : x % 5 === 0 ? ' 💎' : '') + '</span>'; }).join('') + '<span class="gec">✓ ' + K.f + '</span></div>';
  const ol = Object.keys(T[0]).map(function (k) { return fmt(T[0][k]) + ' ' + kkT(U[k].n); }).join(', ');
  let tah = ''; try { const ev = kkEvPay(1); tah = tahminA(ev, T[0], T[1]); } catch (e) { }
  h += '<p class="eff" style="margin:6px 0 4px"><b>' + kkL('Kat ' + f, 'Floor ' + f) + '</b> · ' + ol + (tah ? ' <span class="w2est" style="background:' + wEstCol(tah) + '">' + kkEsc(kkT(tah)) + '</span>' : '') + '</p>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Ödül: ', 'Reward: ') + kkMiniOdulYaz(kuleOdul(f)) + kkL(' · kayıp yok (alıştırma) · pazartesi sıfırlanır', ' · no losses (practice) · resets on Monday') + '</small></p>';
  h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + KULE_EN + ' · ' + kkL('bugün ' + hak + '/' + KULE_GUN, hak + '/' + KULE_GUN + ' today') + '</small>' + (hizli > 1 ? '<button class="sm g" data-kuh="1" title="' + kkL('Kolay katları art arda geç; her kat 1 deneme ve ' + KULE_EN + ' enerji', 'Clear easy floors in a row; each floor costs 1 attempt and ' + KULE_EN + ' energy') + '">⏫ ' + kkL('Hızlı ' + hizli + ' kat', 'Fast ' + hizli + ' floors') + '</button>' : '') + '<button class="sm" data-kus="1"' + (hak < 1 ? ' disabled' : '') + '>⚔️ ' + kkL('Tırman', 'Climb') + '</button></div>';
  if (kAyar.lonca && K.uy && K.uy.length) h += '<div class="kuls"><small>' + kkL('Loncada bu hafta', 'Guild this week') + '</small>' + K.uy.map(function (u, i) { return '<span' + (u.ben ? ' class="ben"' : '') + '>' + (i + 1) + '. ' + kkEsc(u.ad) + ' <b>' + u.f + '</b></span>'; }).join('') + '</div>';
  return h;
}
function kuleCiz(zorla) {
  const el = $('kulv'); if (!el) return;
  const gizle = (S.wave || 1) < KULE_DALGA - 2; el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('kulv', kuleHtml(), true);
}
function kuleInit() {
  const st = document.createElement('style');
  st.textContent = '#kulv .foot{flex-wrap:nowrap}#kulv .foot>small{flex:1 1 auto;min-width:0}#kulv .foot button{white-space:nowrap;padding-left:11px;padding-right:11px}#kulv .kulk{display:flex;flex-direction:column;align-items:center;gap:3px;margin:2px 0}#kulv .kulk span{width:62%;text-align:center;padding:4px;border:1px solid var(--line);border-radius:6px;font-weight:600;font-size:13px}#kulv .kulk span.on{border-color:var(--acc);background:var(--line)}#kulv .kulk span.b5{color:#2f7fb5}#kulv .kulk span.b10{color:#c9a227}#kulv .kulk span.gec{border-style:dashed;color:var(--mute);width:70%}#kulv .kuls{display:flex;flex-direction:column;gap:2px;margin-top:8px;padding-top:6px;border-top:1px solid var(--line);font-size:13px}#kulv .kuls .ben{font-weight:700}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('kulv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) { if (b.dataset.kus) kuleSaldir(); else if (b.dataset.kuh) kuleHizli(); }, kuleCiz, 0);
  }, 550);
  setInterval(function () { try { kuleCiz(false); if (S.kule && S.kule.f) kuleSenk(); } catch (e) { } }, 5000);
}
