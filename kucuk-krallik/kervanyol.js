/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kervan yolu: baskın ve muhafız (17.14)
   Savaş sekmesinde "Kervan yolu" kartı (Kasaba çağından).
   · Yabancı kervan: her 2 saatlik dilimin ilk 50 dakikasında yoldan bir kervan geçer (dilim başına biri).
     Baskın 6 enerji; muhafızlar dalga ölçeğinde, ordu %30 kayıpta geri çekilir. Zaferde kervanın yükü (kaynak + altın).
     Kaçırılan kervan gider; sonraki dilimde yenisi gelir.
   · Muhafız: Tüccar'dan gönderdiğin kervan yoldayken evden asker verirsin (10 + 2 × Tüccar Sv); kervan 1 ek ganimetle döner (17.388),
     askerler kervanla birlikte döner.
   Durum: S.kyol = { d: son baskın dilimi, esk: {A, e} | null }. Yalnızca tanımlar; kyolInit icerikInit içinden çağrılır. */

const KYOL_DILIM = 2 * 3600e3, KYOL_ACIK = 50 * 60e3, KYOL_EN = 6, KYOL_CAG = 2;
const KYOL_TUR = [
  { i: '🐫', n: ['Baharat kervanı', 'Spice caravan'], r: { f: 1, a: 1 }, mix: { inf: 2, arch: 2 } },
  { i: '🐂', n: ['Kereste kervanı', 'Timber caravan'], r: { w: 1, s: .5 }, mix: { spear: 2, inf: 2 } },
  { i: '🐎', n: ['Demir kervanı', 'Iron caravan'], r: { i: 1, s: .5 }, mix: { cav: 2, spear: 2 } },
  { i: '🐪', n: ['İpek kervanı', 'Silk caravan'], r: { g: 1 }, mix: { arch: 2, cav: 2, inf: 1 } }
];
function kyol() { if (!S.kyol || typeof S.kyol !== 'object') S.kyol = { d: -1, esk: null }; return S.kyol; }
// kervan simgesi: ikon/kvy-<sıra>.webp (IK_VAR'da varsa)
function kyolIk(T) { const n = KYOL_TUR.indexOf(T); return n >= 0 && typeof IK_VAR !== 'undefined' && IK_VAR['kvy-' + n] && typeof ikRes === 'function' ? ikRes('kvy-' + n, T.i) : T.i; }
function kyolAcik() { try { return stg(S.lv) >= KYOL_CAG; } catch (e) { return false; } }
function kyolDilim() { return Math.floor(Date.now() / KYOL_DILIM); }
function kyolSimdi() { const d = kyolDilim(), t = Date.now() - d * KYOL_DILIM; return { d: d, var_: t < KYOL_ACIK && kyol().d !== d, kalan: KYOL_ACIK - t, sonraki: (d + 1) * KYOL_DILIM - Date.now(), tur: KYOL_TUR[(d * 7 + 3) % KYOL_TUR.length] }; }
function kyolLv() { return Math.max(3, (S.wave || 1)) + 2; }
function kyolDusman(T) { return kkMiniDusman(kyolLv(), T.mix, .9, .25); }
function kyolYuk(T) {
  const o = { r: {} }, L = kyolLv();
  for (const r in T.r) { if (r === 'g') o.g = Math.round((typeof kkOdul === 'function' ? kkOdul('g', 70 * L, 14) : 70 * L) * T.r[r]); else o.r[r] = Math.round((typeof kkOdul === 'function' ? kkOdul(r, 120 * L, 25) : 120 * L) * T.r[r]); }
  if (!o.g) o.g = Math.round((typeof kkOdul === 'function' ? kkOdul('g', 20 * L, 4) : 20 * L));
  return o;
}
function kyolBaskin(oran) {
  if (!kyolAcik()) return; const N = kyolSimdi(); if (!N.var_) return toast(kkL('Yolda kervan yok', 'No caravan on the road'));
  const A = kkEvPay(oran); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(KYOL_EN)) return;
  const T = N.tur, D = kyolDusman(T), ad = T.i + ' ' + kkL(T.n[0], T.n[1]);
  const R = kkMiniSavas(A, D[0], D[1], { ad: ad, yer: 'kervan', geri: .3 });
  kyol().d = N.d;
  if (R.win) { S.st.kyol = (S.st.kyol || 0) + 1; const o = kyolYuk(T); try { const lm = typeof kkBuf === 'function' ? kkBuf('loot') : 1; if (o.g) o.g = Math.round(o.g * lm); for (const r in o.r) o.r[r] = Math.round(o.r[r] * lm); } catch (e) { } kkMiniOdulVer(o, ad); toast(T.i + ' ' + kkL('Kervan yağmalandı: ', 'Caravan raided: ') + kkMiniOdulMetin(o)); }
  else toast('💀 ' + kkL('Muhafızlar seni püskürttü, kervan kaçtı', 'The guards drove you off and the caravan got away'));
  save(); render(); kyolCiz(true);
}
function kyolMuhSay() { return (10 + 2 * ((S.lv && S.lv.trader) || 0)) * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1); } // 17.293: asker ×10
function kyolMuhafiz() {
  const c = S.caravan, K = kyol(); if (!c || !(c.e > Date.now())) return toast(kkL('Yolda kervanın yok', 'You have no caravan on the road'));
  if (K.esk) return toast(kkL('Kervanın zaten korunuyor', 'Your caravan is already guarded'));
  const n = kyolMuhSay(), A = {}; let kal = n;
  ['spear', 'inf', 'cav', 'arch'].forEach(function (k) { if (kal < 1) return; const v = Math.min(kal, Math.floor(S.ar[k] || 0)); if (v > 0) { A[k] = v; kal -= v; } });
  if (kal > 0) return toast(kkL(n + ' asker gerekir', n + ' soldiers needed'));
  for (const k in A) S.ar[k] -= A[k];
  K.esk = { A: A, e: c.e }; c.esk = 1; if (c.od) krvMuhafizOdul(c); else c.gold = Math.round((c.gold || 0) * 1.2);
  toast('🛡️ ' + kkL(n + ' muhafız kervana katıldı · +1 ganimet', n + ' guards joined the caravan · +1 loot')); if (typeof sfx === 'function') sfx('tap');
  save(); render(); kyolCiz(true);
}
function kyolTick() {
  if (typeof S === 'undefined' || !S || !S.kyol || !S.kyol.esk) return;
  const K = S.kyol; if (Date.now() < K.esk.e) return;
  for (const k in K.esk.A) S.ar[k] = (S.ar[k] || 0) + K.esk.A[k];
  try { bitti.push('🛡️ ' + kkL('Kervan muhafızları döndü', 'The caravan guards are back')); } catch (e) { }
  K.esk = null; save(); kyolCiz(true);
}
function kyolHtml() {
  let h = '<div class="top"><h3>' + kartIk('kervanyol', '🛤️') + ' ' + kkL('Kervan yolu', 'Caravan road') + '</h3>';
  if (!kyolAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Kasaba çağında açılır: geçen kervanlara baskın yap, kendi kervanına muhafız ver.', 'Opens in the Town age: raid passing caravans and guard your own.') + '</p>';
  const N = kyolSimdi(), T = N.tur;
  h += '<span class="lv">' + (N.var_ ? '⏳ ' + tm(N.kalan / 1000) : kkL('sonraki ', 'next in ') + tm(N.sonraki / 1000)) + '</span></div>';
  if (N.var_) {
    const D = kyolDusman(T), ol = Object.keys(D[0]).map(function (k) { return fmt(D[0][k]) + ' ' + kkT(U[k].n); }).join(', ');
    h += '<p class="eff" style="margin:0 0 4px"><b>' + kyolIk(T) + ' ' + kkL(T.n[0] + ' geçiyor', T.n[1] + ' passing') + '</b></p><p class="eff" style="margin:0 0 4px">' + kkL('Muhafızlar: ', 'Guards: ') + ol + '</p><p class="eff" style="margin:0 0 6px"><small>' + kkL('Yük: ', 'Cargo: ') + kkMiniOdulYaz(kyolYuk(T)) + '</small></p>';
    h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + KYOL_EN + ' · ' + kkL('%30 kayıpta geri çekil', 'retreat at 30% losses') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-kyb="0.5">½</button><button class="sm" data-kyb="1">⚔️ ' + kkL('Baskın', 'Raid') + '</button></span></div>';
  } else h += '<p class="eff" style="margin:0 0 6px">' + (kyol().d === N.d ? kkL('Bu kervanı vurdun. ', 'You hit this caravan. ') : kkL('Yol şimdilik boş. ', 'The road is empty for now. ')) + kkL('Her 2 saatte bir kervan geçer ve 50 dakika yolda kalır.', 'A caravan passes every 2 hours and stays on the road for 50 minutes.') + '</p>';
  const c = S.caravan, K = kyol();
  h += '<div class="kyolm"><b>🛡️ ' + kkL('Kendi kervanın', 'Your caravan') + '</b> ';
  if (K.esk) h += kkL('korunuyor · muhafızlar ' + tm(Math.max(0, (K.esk.e - Date.now()) / 1000)) + ' sonra döner', 'guarded · guards back in ' + tm(Math.max(0, (K.esk.e - Date.now()) / 1000)));
  else if (c && c.e > Date.now()) h += '<div class="foot" style="gap:6px;align-items:center;margin-top:4px"><small style="color:var(--mute)">' + kkL(kyolMuhSay() + ' asker muhafız olur, kervan 1 ek ganimetle döner', kyolMuhSay() + ' soldiers escort it; the caravan returns with 1 extra loot') + '</small><button class="sm" data-kym="1">' + kkL('Muhafız ver', 'Escort') + '</button></div>';
  else h += '<small style="color:var(--mute)">' + kkL('Tüccar sekmesinden kervan gönderince buradan muhafız verebilirsin.', 'Send a caravan from the Merchant tab, then you can escort it from here.') + '</small>';
  h += '</div>';
  return h;
}
function kyolCiz(zorla) {
  const el = $('kyolv'); if (!el) return;
  const gizle = !(function () { try { return stg(S.lv) >= KYOL_CAG; } catch (e) { return false; } })(); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('kyolv', kyolHtml(), true);
}
function kyolInit() {
  const st = document.createElement('style');
  st.textContent = '#kyolv .kyolm{margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:13.5px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('kyolv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) { if (b.dataset.kyb) kyolBaskin(+b.dataset.kyb); else if (b.dataset.kym) kyolMuhafiz(); }, kyolCiz, 0);
  }, 600);
  setInterval(function () { try { kyolTick(); kyolCiz(false); } catch (e) { } }, 3000);
}
