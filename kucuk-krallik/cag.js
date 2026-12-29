/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çağa bağlı bina sınırı ve ustalık yıldızları
   · Binalar en çok "10 × çağ" seviyesine çıkar: Köy 10, Kasaba 20, Şehir 30, Krallık 40, İmparatorluk 50,
     Hanedanlık 60, Cihan Devleti 70, Altın Çağ 80. Çağ eşikleri (Ana bina): 3, 6, 10, 20, 30, 40, 50.
   · Etkisi bir tavana dayanan bina (ör. Tüccar %99, Gözcü kulesi 72 saat) tavana ulaştığı seviyede "Tamamlandı" olur.
   · Sınırdaki bina 5 ustalık yıldızı alabilir (kalıntı + altın). Her yıldız binaya özgü kalıcı bir etki verir;
     5 yıldızlı bina altın çerçeve alır.
   · Sınırı zaten aşmış eski kayıtlardaki binalar olduğu gibi kalır, yalnızca yeni seviye almaz.
   · Araştırmalar ve teçhizat bağlı oldukları binayı geçemez: Odun araştırması en çok Üniversite seviyesine,
     Piyade silahı en çok Piyade kışlası seviyesine çıkar. Bunlarda yıldız yoktur; bağlı bina yükselince açılır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const CAG_ADIM = 10, CAG_IMP = 30, YLD_MAX = 5;
/* Sv 20'den sonra artışlar yarıya iner (sayılar milyarlara kaçmasın):
   kkUs(b, l): katlanan artış — 20 seviyeye kadar b^l, sonrası her seviye (1 + (b−1)/2) katı
   kkLin(l): doğrusal artış için etkin seviye — 20'ye kadar aynı, sonrası her seviye yarım sayılır */
const KK_YUM = 20;
function kkUs(b, l) { l = l || 0; return l <= KK_YUM ? Math.pow(b, l) : Math.pow(b, KK_YUM) * Math.pow(1 + (b - 1) / 2, l - KK_YUM); }
// kışla eğitim hızı çarpanı: seviye başına +%5, her 10 seviyede ek +%10 (Sv 1 = ×1)
function kkKislaHiz(l) { l = Math.max(1, l || 1); return 1 + .05 * (l - 1) + .1 * Math.floor(l / 10); }
function kkLin(l) { l = l || 0; return l <= KK_YUM ? l : KK_YUM + (l - KK_YUM) / 2; }
/* inşaat süresi tablosu (Sv l → l+1, saat): oyunun temposunu belirler (Sürüm 15.5'te yeniden ayarlandı).
   Erken oyun hızlı, orta ölçülü, geç yavaş. Hedef (günde 4 giren oyuncu, kışlalar ayrı sırada, çağ desteğiyle):
   Kasaba ~30 dk, Şehir ~2 sa, Krallık ~12 sa, İmparatorluk ~5. gün, Hanedanlık ~3. hafta, Cihan Devleti ~7. hafta, Altın Çağ ~13. hafta.
   Süre hiçbir yerde üst seviyede kısalmaz; ara değerler logaritmik doğrusal. */
const KK_SURE_TAB = [[0, .03], [2, .15], [5, .6], [7, 1.6], [8, 3.5], [9, 6.5], [12, 7], [15, 8], [19, 10], [22, 32], [25, 80], [29, 145], [39, 150], [49, 265], [59, 390], [79, 780]];
function kkSureSaat(l) {
  const T = KK_SURE_TAB; l = Math.max(0, l || 0);
  if (l >= T[T.length - 1][0]) { const a = T[T.length - 2], b = T[T.length - 1]; return b[1] * Math.pow(b[1] / a[1], (l - b[0]) / (b[0] - a[0])); }
  for (let i = 1; i < T.length; i++) if (l <= T[i][0]) { const a = T[i - 1], b = T[i], f = (l - a[0]) / (b[0] - a[0]); return a[1] * Math.pow(b[1] / a[1], f); }
  return T[0][1];
}
/* savaş bonusları küçük ve düzenli artar; her 10 seviyede bir kilometre taşı (küçük farklar taktiği öldürmesin) */
function kkEgitBon(l) { l = l || 0; return .01 * l + .03 * Math.floor(l / 10); }   // vuruş / savunma eğitimi: %1/sv, her 10 sv +%3
function kkTczBon(l) { l = l || 0; return .015 * l + .05 * Math.floor(l / 10); }  // silah / zırh: %1,5/sv, her 10 sv +%5
function kkYzd(x) { const p = Math.round(x * 1000) / 10; return String(p).replace('.', ','); }
const CAG_MAX = 8, CAG_ESIK = [0, 1, 5, 8, 10, 20, 30, 40, 50]; // çağ n için gereken ana bina seviyesi
/* Çağ şartları: Ana bina eşiğine ek olarak her çağın birkaç şartı vardır; hepsi tamamlanınca çağ atlanır.
   ['b', bina, sv] · ['kisla', sv] (piyade, mızrakçı, okçu, ahır) · ['dalga', n] (n. dalga kazanılmış) · ['bolge', n] · ['lord', n] · ['harika', sv, adet]
   Ulaşılmış çağdan geri düşülmez (S.cagUlas). */
const CAG_SART = {
  2: [['b', 'store', 2], ['b', 'farm', 1], ['b', 'well', 1]],
  3: [['b', 'inf', 3], ['b', 'iron', 2], ['dalga', 1]],
  4: [['b', 'univ', 3], ['b', 'wall', 3], ['dalga', 5]],
  5: [['kisla', 10], ['b', 'univ', 10], ['bolge', 3]],
  6: [['b', 'wall', 20], ['b', 'univ', 20], ['lord', 3]],
  7: [['kisla', 30], ['harika', 5, 1], ['bolge', 8]],
  8: [['kisla', 40], ['b', 'univ', 40], ['harika', 10, 2]]
};
const CAG_KISLA = ['inf', 'spear', 'arch', 'cav'];
function kkStgAna(L) { let s = 1; for (let n = 2; n <= CAG_MAX; n++) if ((L.main || 1) >= CAG_ESIK[n]) s = n; return s; }
// şartın [şu anki, gereken] değeri (bina şartları verilen seviyelerden, diğerleri oyun durumundan)
function kkSartDeger(x, L) {
  L = L || S.lv;
  if (x[0] === 'b') return [L[x[1]] || 0, x[2]];
  if (x[0] === 'kisla') return [Math.min.apply(null, CAG_KISLA.map(function (k) { return L[k] || 0; })), x[1]];
  if (x[0] === 'dalga') return [Math.max(0, (S.wave || 1) - 1), x[1]];
  if (x[0] === 'bolge') return [Object.keys(S.ter || {}).length, x[1]];
  if (x[0] === 'lord') return [(S.st && S.st.lw) || 0, x[1]];
  if (x[0] === 'harika') { const W = S.won || {}; let n = 0; for (const k in W) if ((W[k] || 0) >= x[1]) n++; return [n, x[2]]; }
  return [0, 1];
}
function kkSartTamam(st, L) { return (CAG_SART[st] || []).every(function (x) { const d = kkSartDeger(x, L); return d[0] >= d[1]; }); }
// stg() buradan geçer: ana binanın izin verdiği çağ, şartları tamamlanmış en yüksek çağla sınırlanır
function kkCagIzin(L, ana) {
  try {
    if (typeof S === 'undefined' || !S || !S.lv) return ana;
    if (S.cagUlas == null) S.cagUlas = kkStgAna(S.lv); // eski kayıt: ulaştığı çağda kalır
    let s = 1; for (let n = 2; n <= ana; n++) { if (kkSartTamam(n, L)) s = n; else break; }
    if (L === S.lv && s > S.cagUlas) S.cagUlas = s;
    return Math.max(s, Math.min(ana, S.cagUlas || 1));
  } catch (e) { return ana; }
}
function kkSartAd(x) {
  const bn = function (k) { return D[k] ? kkT(D[k].n) : k; };
  if (x[0] === 'b') return bn(x[1]) + kkL(' Sv ', ' Lv ') + x[2];
  if (x[0] === 'kisla') return kkL('4 kışla Sv ' + x[1], '4 barracks Lv ' + x[1]);
  if (x[0] === 'dalga') return x[1] === 1 ? kkL('İlk dalga kazanılmış', 'First wave won') : kkL('Dalga ' + x[1] + ' kazanılmış', 'Wave ' + x[1] + ' won');
  if (x[0] === 'bolge') return kkL(x[1] + ' bölge fethedilmiş', x[1] + ' regions conquered');
  if (x[0] === 'lord') return kkL(x[1] + ' lord zaferi', x[1] + ' lord victories');
  if (x[0] === 'harika') return x[2] > 1 ? kkL('İki harika Sv ' + x[1], 'Two wonders Lv ' + x[1]) : kkL('Bir harika Sv ' + x[1], 'A wonder Lv ' + x[1]);
  return '';
}
/* 15.20: Ana bina, bir sonraki çağın diğer şartları tamamlanmadan o çağın eşik seviyesine çıkamaz (Kasaba'da en çok Sv 7, Şehir'de 9 …).
   Dönen değer: kapıyı tutan çağın numarası (yoksa 0). Eşiği zaten aşmış eski kayıtlar da şartlar tamamlanana kadar bekler. */
function kkAnaKapi() {
  try { const n = stg(S.lv) + 1; if (n > CAG_MAX) return 0; return kkHedefSv('main') + 1 >= CAG_ESIK[n] && !kkSartTamam(n) ? n : 0; } catch (e) { return 0; }
}
function kkAnaKapiKart(b, n) {
  const L = kkCagSartListe(n).filter(function (o) { return o.x[1] !== 'main'; }), ok = L.filter(function (o) { return o.ok; }).length, ad = kkT(SN[n - 1]);
  const co = $('co-main'); if (co) co.innerHTML = '';
  const kalan = L.filter(function (o) { return !o.ok; }).map(function (o) { return o.ad; }).join(', ');
  const ef = $('ef-main'), t = kkL('Sv ' + CAG_ESIK[n] + ' için önce ' + ad + ' çağının şartları: ' + kalan, 'Before Lv ' + CAG_ESIK[n] + ', the ' + ad + ' age needs: ' + kalan);
  if (ef && ef.textContent !== t) ef.textContent = t;
  const h = '🔒 ' + ad + ' ' + ok + '/' + L.length; if (b._h !== h) { b._h = h; b.textContent = h; } b.disabled = false; b.title = '';
}
// Ana bina seviye müjdesi: çağ eşiği olan seviyede (5, 8, 10 …) çağın diğer şartları eksikse "açıldı" demez, kalan şartları söyler
function kkPerkMetin(lv) {
  const p = (typeof PERK !== 'undefined' && PERK[lv]) || '';
  try {
    const n = CAG_ESIK.indexOf(lv); if (n < 2 || stg(S.lv) >= n) return p;
    const kalan = []; for (let m = 2; m <= n; m++) kkCagSartListe(m).forEach(function (o) { if (!o.ok && o.x[1] !== 'main' && kalan.indexOf(o.ad) < 0) kalan.push(o.ad); });
    if (!kalan.length) return p;
    const ad = typeof SN !== 'undefined' && SN[n - 1] ? kkT(SN[n - 1]) : '';
    return kkL((ad ? ad + ' çağı' : 'Yeni çağ') + ' için Ana bina hazır · kalan şartlar: ', 'Town hall is ready for the ' + (ad || 'next') + ' age · still needed: ') + kalan.join(', ');
  } catch (e) { return p; }
}
// bir çağın bütün şartları (Ana bina dahil): [{x, ad, d:[şu an, gereken], ok}]
function kkCagSartListe(st) {
  const L = [{ x: ['b', 'main', CAG_ESIK[st]], ad: kkT(D.main.n) + kkL(' Sv ', ' Lv ') + CAG_ESIK[st] }].concat((CAG_SART[st] || []).map(function (x) { return { x: x, ad: kkSartAd(x) }; }));
  L.forEach(function (o) { o.d = kkSartDeger(o.x); o.ok = o.d[0] >= o.d[1]; });
  return L;
}
// şarta dokununca ilgili yere git ve parlat
function kkSartGit(x) {
  const sek = function (t) { const b = document.querySelector('#tabs .tab[data-t="' + t + '"]'); if (b && !b.classList.contains('on')) b.click(); };
  const vur = function (f) { setTimeout(function () { if (typeof nkVurgu === 'function') nkVurgu([f]); }, 160); };
  let k = x[0] === 'b' ? x[1] : null;
  if (x[0] === 'kisla') k = CAG_KISLA.slice().sort(function (a, b) { return (S.lv[a] || 0) - (S.lv[b] || 0); })[0];
  if (k) { const c = $('c-' + k), pn = c && c.closest('.pane'); if (pn) sek(pn.id.slice(2)); vur(function () { const b = $('bt-' + k); return b && b.offsetParent ? b : $('c-' + k); }); return; }
  if (x[0] === 'harika') { const w = $('won'), pn = w && w.closest('.pane'); if (pn) sek(pn.id.slice(2)); vur(function () { return document.querySelector('#won .kut.hazir') || $('won'); }); return; }
  const hk = { dalga: 'wave', bolge: 'ter', lord: 'lord' }[x[0]];
  sek('s'); if (typeof svkAc === 'function') svkAc(null); vur(function () { return document.querySelector('#hedefv .hrow[data-hk="' + hk + '"],#hedefv .hrow[data-svks="' + hk + '"]') || $('hedefv'); });
}
function kkCagSartAc() {
  const st = stg(S.lv); if (st >= CAG_MAX || typeof kkMAc !== 'function') return;
  const n = st + 1, ad = typeof SN !== 'undefined' ? SN[n - 1] : '', L = kkCagSartListe(n), ok = L.filter(function (o) { return o.ok; }).length;
  const h = '<p class="eff" style="margin:0 0 8px">' + kkL('Bütün şartlar tamamlanınca çağ atlanır. Bir şarta dokun: ilgili yere gidersin.', 'Complete every requirement to reach the next age. Tap one to go there.') + '</p><div class="kcs">' +
    L.map(function (o, i) { return '<button type="button" class="kcsr' + (o.ok ? ' ok' : '') + '" data-kcs="' + i + '"><span>' + (o.ok ? '✅' : '⬜') + '</span><b>' + kkEsc(o.ad) + '</b><small>' + (o.ok ? kkL('tamam', 'done') : fmt(o.d[0]) + ' / ' + fmt(o.d[1])) + '</small><i>›</i></button>'; }).join('') + '</div>';
  kkMAc('🏰 ' + kkEsc(kkL(ad + ' çağı için ', ad + ' age: ')) + ok + '/' + L.length, h, function (e, b) {
    b = b || (e.target.closest && e.target.closest('[data-kcs]')); if (!b || b.dataset.kcs == null) return;
    const o = L[+b.dataset.kcs]; kkMKapat(); try { sfx('tap'); } catch (x) { } kkSartGit(o.x);
  });
}
/* yeni çağların kalıcı bonusları: Cihan Devleti savaş gücü +%10, Altın Çağ üretim +%15 (lonca çarpanı kancasına eklenir) */
function cagCarp(r) { const c = kkCag(); if (r === 'guc') return c >= 7 ? 1.1 : 1; if (r && r.length === 1 && 'wsfai'.indexOf(r) >= 0) return c >= 8 ? 1.15 : 1; return 1; }
function kkCag() { return stg(S.lv); }
function kkSinir(k) { return !D[k] ? Infinity : D[k].tek ? 1 : D[k].req ? Math.min(D[k].mx || Infinity, S.lv[D[k].req] || 0) : CAG_ADIM * kkCag(); } // mx: en üst seviyesi sabit araştırma (VI–VIII. kademe)
// seviye + sürmekte olan yükseltme + sıradakiler
function kkHedefSv(k) { return (S.lv[k] || 0) + (S.up[k] ? 1 : 0) + (S.up[k] ? ((S.upq && S.upq[k]) || 0) : 0); }
let _kkDyg = {};
// etkisi tavana dayandı mı: "X → X" (sonraki seviye bir şey katmıyor)
function kkDoygun(k) {
  const l = S.lv[k] || 0; if (l < 1 || k === 'main' || !D[k]) return false; if (D[k].mx && l >= D[k].mx) return true; if (D[k].tek) return true; // tek seviyelik araştırma (üstat yuvası)
  const key = k + ':' + l, c = _kkDyg[key], now = Date.now(); if (c && now - c.t < 4000) return c.v;
  let v = false;
  try { const m = String(effText(k, l)).split(' → '); if (m.length === 2) { const a = m[0].match(/\d[\d.,]*/g) || [], b = m[1].match(/\d[\d.,]*/g) || []; v = !!(a.length && b.length && a[a.length - 1] === b[0]); } } catch (e) { }
  _kkDyg[key] = { v: v, t: now }; return v;
}
function kkSinirda(k) { if (!D[k] || (D[k].req && !S.lv[D[k].req]) || (typeof arsKilit === 'function' && arsKilit(k))) return false; return kkHedefSv(k) >= kkSinir(k) || kkDoygun(k); }
function kkSinirdaSira(k) { return kkSinirda(k) || kkHedefSv(k) + 1 > kkSinir(k); }

/* ---------------- ustalık yıldızları ---------------- */
// her yıldızın etkisi: üretim (w,s,f,a,i,uretim), cap, loot, guc, aras, insa, egit (u: yalnız o birim), off (saat), yara
const YLD = {
  main: { e: { uretim: .03 }, d: ['bütün üretim +%3', 'all output +3%'] },
  wood: { e: { w: .08 }, d: ['odun +%8', 'wood +8%'] },
  stone: { e: { s: .08 }, d: ['taş +%8', 'stone +8%'] },
  iron: { e: { i: .08 }, d: ['demir +%8', 'iron +8%'] },
  farm: { e: { f: .08 }, d: ['yemek +%8', 'food +8%'] },
  well: { e: { a: .08 }, d: ['su +%8', 'water +8%'] },
  saw: { e: { w: .05, insa: -.02 }, d: ['odun +%5, yapım süresi −%2', 'wood +5%, build time −2%'] },
  mason: { e: { s: .05, insa: -.02 }, d: ['taş +%5, yapım süresi −%2', 'stone +5%, build time −2%'] },
  store: { e: { cap: .10 }, d: ['depo kapasitesi +%10', 'storage +10%'] },
  wall: { e: { cap: .05, guc: .02 }, d: ['depo +%5, savaş gücü +%2', 'storage +5%, battle power +2%'] },
  tower: { e: { off: 4 }, d: ['çevrimdışı birikim +4 saat', 'offline gains +4 hours'] },
  trader: { e: { loot: .05 }, d: ['ticaret ağı: ganimet +%5', 'trade network: loot +5%'] },
  univ: { e: { aras: -.05 }, d: ['araştırma süresi −%5', 'research time −5%'] },
  revir: { e: { yara: .03 }, d: ['yaralı kurtarma +%3', 'wounded saved +3%'] },
  inf: { e: { egit: -.06 }, u: 1, d: ['piyade eğitimi −%6', 'infantry training −6%'] },
  spear: { e: { egit: -.06 }, u: 1, d: ['mızrakçı eğitimi −%6', 'spearman training −6%'] },
  arch: { e: { egit: -.06 }, u: 1, d: ['okçu eğitimi −%6', 'archer training −6%'] },
  cav: { e: { egit: -.06 }, u: 1, d: ['süvari eğitimi −%6', 'cavalry training −6%'] },
  cat: { e: { egit: -.06 }, u: 1, d: ['katapult eğitimi −%6', 'catapult training −6%'] },
  tatk: { e: { guc: .02 }, d: ['savaş gücü +%2', 'battle power +2%'] },
  tdef: { e: { guc: .02 }, d: ['savaş gücü +%2', 'battle power +2%'] }
};
function kkYildiz(k) { return (S.yld && S.yld[k]) || 0; }
let _yldC = { t: 0, m: {} };
// bütün yıldızların toplam etkisi (çarpan); u: birim (eğitim süresi o birime özel)
function yldCarp(r, u) {
  if (!S.yld) return 1;
  const now = Date.now(), key = r + (u || '');
  if (now - _yldC.t > 1500) _yldC = { t: now, m: {} };
  if (_yldC.m[key] != null) return _yldC.m[key];
  let x = 1;
  for (const k in S.yld) {
    const n = S.yld[k] || 0, Y = YLD[k]; if (!n || !Y) continue;
    if (Y.u) { if (r === 'egit' && u === k) x *= 1 + Y.e.egit * n; continue; }
    const e = Y.e;
    if (e[r] != null && r !== 'off' && r !== 'yara') x *= 1 + e[r] * n;
    if (e.uretim && r.length === 1 && 'wsfai'.indexOf(r) >= 0) x *= 1 + e.uretim * n;
  }
  _yldC.m[key] = x; return x;
}
function yldToplam(r) { let t = 0; for (const k in (S.yld || {})) { const Y = YLD[k]; if (Y && Y.e[r]) t += Y.e[r] * (S.yld[k] || 0); } return t; }
function yldBedel(k) {
  const n = kkYildiz(k) + 1, c = (typeof cost0 === 'function' ? cost0 : cost)(k, Math.max(0, (S.lv[k] || 1) - 1)); // altın bedeli 17'deki bedel çarpanından etkilenmez
  /* 17.342 (Erdal): sabit altına uyduruldu; n. yıldız en çok n × 10.000 altın, Ana bina iki katı (önce Sv 80'de milyarlardı) */
  return { rel: n, g: Math.min((k === 'main' ? 20000 : 10000) * n, Math.max(500, Math.round(((c.w || 0) + (c.s || 0)) * .25 * n))) };
}
function yldAl(k) {
  if (!YLD[k] || !kkSinirda(k) || S.up[k]) return;
  const n = kkYildiz(k); if (n >= YLD_MAX) return;
  const b = yldBedel(k);
  if ((S.rel || 0) < b.rel || (S.g || 0) < b.g) return toast(kkL('Gerekli: ' + b.rel + ' kalıntı ve ' + fmt(b.g) + ' altın', 'Needed: ' + b.rel + ' relics and ' + fmt(b.g) + ' gold'));
  S.rel -= b.rel; S.g -= b.g; S.yld = S.yld || {}; S.yld[k] = n + 1; _yldC.t = 0; try { _kkPG.t = 0; } catch (e) { }
  const m = '🏅 ' + kkL(D[k].n + ' ustalığı ' + (n + 1) + '/' + YLD_MAX + ': ' + YLD[k].d[0], D[k].n + ' mastery ' + (n + 1) + '/' + YLD_MAX + ': ' + YLD[k].d[1]);
  toast(m); sfx(n + 1 === YLD_MAX ? 'win' : 'coin');
  if (n + 1 === YLD_MAX) try { postaEkle('krallik', '🏅 ' + kkL(D[k].n + ' ustalaştı', D[k].n + ' mastered'), kkL('5 ustalığın hepsi alındı; bina altın çerçeve kazandı.', 'All 5 mastery levels earned; the building gets a golden frame.'), { ik: '🏅' }); } catch (e) { }
  save(); render();
}
function yldMetin(n) { return '🏅' + n + '/' + YLD_MAX; /* 17.393 (Erdal): yıldız yalnız kartlarda; binada "ustalık" */ }

// sınırdaki binanın kartı (ana çizim döngüsünden çağrılır)
function cagKart(k, l, b) {
  const n = kkYildiz(k), dg = kkDoygun(k), sinir = kkSinir(k), Y = YLD[k], c = $('c-' + k);
  if (c) { c.classList.add('sinirda'); c.classList.toggle('usta', n >= YLD_MAX); }
  const lv = $('lv-' + k); if (lv) lv.textContent = 'Sv ' + l + (n ? ' ' + (c && /^list[2A]?$/.test(c.parentNode.id) ? '🏅' + n : yldMetin(n)) : ''); // 17.387: üçlü kutuda ★3
  const ef = $('ef-' + k);
  const ets = String(effText(k, l)).split(' → '), son = dg && ets.length === 2 ? ets[0] + (ets[1].replace(/^[+−\-\d.,%\s]+/, '') ? ' ' + ets[1].replace(/^[+−\-\d.,%\s]+/, '') : '') : '';
  const rq = D[k].req ? D[D[k].req] : null;
  let t = dg ? '✓ ' + kkL('Tamamlandı', 'Complete') + ' · ' + son : rq ? kkL(kkT(rq.n) + ' Sv ' + sinir + ' sınırı. ' + kkT(rq.n) + ' yükselince yeni seviye açılır.', 'Limited by ' + kkT(rq.n) + ' Lv ' + sinir + '. Upgrade ' + kkT(rq.n) + ' to unlock the next level.') : (kkCag() < CAG_MAX ? kkL('Çağ sınırı Sv ' + sinir + '. ' + SN[kkCag()] + ' çağında sınır Sv ' + (sinir + CAG_ADIM) + ' olur.', 'Age limit Lv ' + sinir + '. In the ' + SN[kkCag()] + ' age the limit becomes Lv ' + (sinir + CAG_ADIM) + '.') : kkL('En üst seviye', 'Highest level'));
  if (D[k].tek) t = String(effText(k, l));
  if (Y) t += ' · 🏅 ' + kkL(Y.d[0], Y.d[1]) + (n ? kkL(' (şu an ×' + n + ')', ' (now ×' + n + ')') : '');
  if (ef) ef.textContent = t;
  const co = $('co-' + k);
  if (!Y || n >= YLD_MAX) { if (co) co.innerHTML = ''; b.textContent = n >= YLD_MAX ? '🏅 ' + kkL('Ustalaştı', 'Mastered') : rq && !dg ? '🔒 ' + kkT(rq.n) + ' Sv ' + (sinir + 1) : '✓'; b.disabled = true; return; }
  const bd = yldBedel(k);
  if (co) co.innerHTML = '<span class="' + ((S.rel || 0) >= bd.rel ? '' : 'lack') + '">🏺 ' + bd.rel + '</span><span class="' + ((S.g || 0) >= bd.g ? '' : 'lack') + '"><i class="ic g"></i>' + fmt(bd.g) + '</span>';
  b.textContent = '🏅 ' + kkL('Ustalaştır', 'Master') + ' ' + (n + 1) + '/' + YLD_MAX; b.disabled = (S.rel || 0) < bd.rel || (S.g || 0) < bd.g;
}
function cagStil() {
  const st = document.createElement('style');
  st.textContent = 'article.card.sinirda .foot button[id^="bt-"]{background:linear-gradient(180deg,#b98a2c,#8a6418);color:#fff8e6;border-color:#6d4f12}article.card.sinirda .foot button[id^="bt-"]:disabled{opacity:.55}' +
    'article.card.usta{border:2px solid #c9a14a!important;box-shadow:0 0 0 2px color-mix(in srgb,#c9a14a 30%,transparent),0 4px 14px rgba(150,110,30,.25)!important}article.card.sinirda .lv{color:#a77a1c;font-weight:700}' +
    '.kcs{display:flex;flex-direction:column;gap:6px}#kkM .kcsr,.kcsr{display:flex;align-items:center;gap:8px;width:100%;min-height:0;text-align:left;padding:9px 10px;border-radius:10px;border:1px solid var(--line)!important;background:var(--card,#fff)!important;background-image:none!important;box-shadow:0 1px 2px rgba(0,0,0,.08)!important;font:inherit;color:var(--ink)!important;text-shadow:none!important;cursor:pointer}#kkM .kcsr b{flex:1;font-size:14px;color:var(--ink)}#kkM .kcsr small{color:var(--mute);font-weight:700;text-shadow:none}#kkM .kcsr i{font-style:normal;color:var(--mute)}#kkM .kcsr.ok{background:color-mix(in srgb,#3f9a4a 10%,var(--card,#fff))!important;border-color:color-mix(in srgb,#3f9a4a 35%,var(--line))!important}#kkM .kcsr.ok small{color:#3f9a4a}' +
    'article.card.usta .foot button[id^="bt-"]{opacity:1!important;background:transparent;color:#a77a1c;border-color:transparent;box-shadow:none}';
  document.head.appendChild(st);
}
function cagInit() {
  cagStil(); binaDetayInit();
  // Revir yıldızı: yaralı kurtarma
  try { const o = window.kkWoundAdd; if (typeof o === 'function' && !o._yld) { const w = function () { return o.apply(this, arguments) + yldToplam('yara'); }; w._yld = 1; window.kkWoundAdd = w; } } catch (e) { }
}

/* ---------------- bina ayrıntı penceresi: karta (başlığa) ya da köydeki binaya dokununca ----------------
   Seviye ve çağ sınırı, kalan seviye, şu anki ve sonraki etki, sonraki seviyenin bedeli ve süresi,
   sınıra kadar toplam bedel, sürmekte olan inşaat, ustalık yıldızları ve toplam yıldız etkisi. */
let _bdK = null, _bdT = 0, _bdDet = false; // _bdDet: Detay açık mı (16.1: pencere kısa açılır; çağ sınırı, toplam bedel, yıldızlar ve üstat ayrıntısı Detay'da)
function bdMaliyetHtml(c) { return ['w', 's', 'g', 'i'].filter(function (r) { return c[r]; }).map(function (r) { return '<span class="' + ((S[r] || 0) >= c[r] ? '' : 'lack') + '"><i class="ic ' + r + '"></i>' + fmt(c[r]) + '</span>'; }).join(' ') || '—'; }
/* bir işin süresi (sn): bina T(l); araştırma ve teçhizat ayrıca Üniversite ve araştırma hızıyla kısalır.
   17.367 (Erdal seçti): araştırma süreleri Sv 20'den sonra uzar, Sv 30'dan itibaren ×6 (Üniversite büyüdükçe süre kısalıyor, geç oyunda bir
   seviye yarım saate iniyordu). Teçhizat değişmedi. D[k].tb: VI–VIII. kademe araştırmaları bu seviyeden başlıyor gibi hesaplanır. */
const KK_ARS_UZ = 6;
function kkArsUzat(l) { return 1 + (KK_ARS_UZ - 1) * Math.max(0, Math.min(1, ((l || 0) - 20) / 10)); }
function kkIsSn(k, l) {
  const d = D[k]; if (!d.req) return T(l); const e = (l || 0) + (d.tb || 0);
  return T(e) * Math.pow(.97, S.lv.univ || 0) * kkSureCarp('aras') * (d.req === 'univ' && !d.tek ? kkArsUzat(e) : 1);
}
function bdSure(k, l) { return kkIsSn(k, l); }
function bdYildizEtki(Y, n, en) { return (en ? Y.d[1] : Y.d[0]).replace(/\d+(?:[.,]\d+)?/g, function (x) { return String(Math.round(parseFloat(x.replace(',', '.')) * n * 10) / 10).replace('.', en ? '.' : ','); }); }
// uzun süreler: 4 sa 8 dk · 12 gün 3 sa
function bdSureYaz(sn) { sn = Math.max(0, sn); if (sn < 3600) return tm(sn); const g = Math.floor(sn / 86400), h = Math.floor(sn % 86400 / 3600), d = Math.floor(sn % 3600 / 60); return g ? kkL(g + ' gün ' + h + ' sa', g + 'd ' + h + 'h') : kkL(h + ' sa ' + d + ' dk', h + 'h ' + d + 'm'); }
// "Odun 2.724 → 3.189 /sn" → ["Odun 2.724 /sn", "Odun 3.189 /sn"]
function bdIkiTaraf(t) {
  const m = String(t).split(' → '); if (m.length !== 2) return null;
  const NUM = /^\s*[+\-−]?%?[\d.,]+(?:Mn|Mr|Tn|K|M|B)?/;
  const pm = m[0].match(/^(.*?)[+\-−]?%?\d/), on = pm ? pm[1] : '', son = m[1].replace(NUM, '');
  return [m[0] + son, on + m[1]];
}
function bdSatir(a, b) { return '<div class="bdr"><span>' + a + '</span><b>' + b + '</b></div>'; }
/* 17.165: pencere üç parça: üst (küçük resim, ad, seviye çubuğu), kayan gövde, altta sabit düğmeler.
   Kısa görünüm yalnız gerekli bilgiler: sonraki seviye, inşaat, bedel ve binaya özel ana iş (eğit, işçiler...).
   "Detay" bütün bilgileri açar: şu anki etki, çağ sınırı, kalan seviye, sınıra kadar toplam, üstat, yıldızlar,
   binaya özel ayrıntılar ve "Kartına git". Binaya özel bölümler kyBdEk(k, det) (koylu.js) ve buBdEk(k, det) (birimdetay.js). */
// 17.245 (Erdal D seçti): iç mekândayken kısa pencere odayı kapatmaz: üstte levha, altta iri düğmeler. Detay normal pencere.
function bdIcMi() { return !_bdDet && typeof icAcikMi === 'function' && icAcikMi(); }
function bdHtml(k) {
  const l = S.lv[k] || 0, busy = !!S.up[k], q = (S.upq && S.upq[k]) || 0, now = Date.now(), det = _bdDet;
  const locked = (D[k].lock && stg(S.lv) < D[k].lock) || (D[k].req && !S.lv[D[k].req]) || !!(typeof arsKilit === 'function' && arsKilit(k));
  const sinir = kkSinir(k), sinirli = isFinite(sinir), dg = kkDoygun(k), n = kkYildiz(k), Y = YLD[k];
  let h = '<div class="bdUst">' + (typeof binaResim === 'function' ? binaResim(k, 'bdimg') : '') + '<div class="bdUb"><div class="bdh"><b>' + kkEsc(kkT(D[k].n)) + '</b><span class="lv">' + (l ? kkL('Sv ', 'Lv ') + l : kkL('Yeni', 'New')) + (sinirli ? ' / ' + sinir : '') + '</span>' + (Y && n ? '<span class="bdy">' + yldMetin(n) + '</span>' : '') + '<button class="mini" data-bdx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>';
  if (sinirli) h += '<div class="bdbar"><i style="width:' + Math.min(100, Math.round(l / sinir * 100)) + '%"></i></div>';
  const bt = $('bt-' + k), sp = $('sp-' + k), takas = !busy && typeof ttPlan === 'function' ? ttPlan(k) : null;
  if (busy) h += '<div class="bdIns">🔨 ' + kkL('Sv ', 'Lv ') + (l + 1) + ' · <b>' + bdSureYaz((S.up[k] - now) / 1000) + '</b>' + (q ? ' <small>+' + q + kkL(' sırada', ' queued') + '</small>' : '') + (typeof hzcBtnHtml === 'function' ? ' ' + hzcBtnHtml('b:' + k) : '') + (sp && !sp.hidden ? '<button class="sm g" data-bda="sp"' + (sp.disabled ? ' disabled' : '') + '>' + kkEsc(sp.textContent) + '</button>' : '') + '</div>';
  h += '</div></div><div class="bdGov"><div class="bdt">';
  if (locked) h += bdSatir(kkL('Durum', 'Status'), kkEsc((($('ef-' + k) || {}).textContent) || kkL('Kilitli', 'Locked')));
  else {
    const it = bdIkiTaraf(effText(k, l));
    const rq = D[k].req ? D[D[k].req] : null;
    if (it) { if (det) h += bdSatir(kkL('Şu an', 'Now'), kkEsc(kkT(it[0]))); if (!dg) h += bdSatir(kkSinirda(k) && !busy ? (rq ? kkL(kkT(rq.n) + ' yükselince', 'After upgrading ' + kkT(rq.n)) : kkL('Sonraki çağda', 'In the next age')) : kkL('Sonraki seviye', 'Next level'), kkEsc(kkT(it[1]))); else if (!det) h += bdSatir(kkL('Etki', 'Effect'), kkEsc(kkT(it[0])) + ' <small>✓</small>'); }
    else h += bdSatir(D[k].tek ? kkL('Etki', 'Effect') : kkL('Sonraki seviye', 'Next level'), kkEsc(kkT(String(effText(k, l)))));
    if (sinirli && det) {
      const kal = Math.max(0, sinir - l);
      if (D[k].tek) { }
      else if (rq) h += bdSatir(kkL('Bağlı bina', 'Depends on'), kkEsc(kkT(rq.n)) + ' · ' + kkL('sınır Sv ', 'limit Lv ') + sinir + kkL(' (bina yükseldikçe artar)', ' (rises with the building)'));
      else h += bdSatir(kkL('Çağ', 'Age'), kkEsc(kkT(SN[stg(S.lv) - 1])) + ' · ' + kkL('sınır Sv ', 'limit Lv ') + sinir + (stg(S.lv) < CAG_MAX ? kkL(' (sonraki çağda ' + (sinir + CAG_ADIM) + ')', ' (next age ' + (sinir + CAG_ADIM) + ')') : ''));
      h += bdSatir(kkL('Kalan seviye', 'Levels left'), dg ? '✓ ' + kkL('Tamamlandı (etkisi tavanda)', 'Complete (effect maxed)') : kal ? String(kal) : kkL('Sınırda', 'At the limit'));
    }
    if (busy && q && det) h += bdSatir('📋 ' + kkL('Sırada', 'Queued'), '+' + q + kkL(' seviye (Sv ' + (l + 2) + '–' + (l + 1 + q) + ')', ' levels (Lv ' + (l + 2) + '–' + (l + 1 + q) + ')') + ' <button class="mini" data-bda="qiptal">↩️ ' + kkL('−1 iptal', 'Cancel 1') + '</button>');
    if (!kkSinirda(k) || (busy && !kkSinirdaSira(k))) {
      const nl = l + (busy ? 1 + q : 0);
      h += bdSatir(det ? kkL('Sonraki seviyenin bedeli', 'Next level costs') : kkL('Bedel', 'Cost') + (busy ? ' <small>' + kkL('Sv ', 'Lv ') + (nl + 1) + '</small>' : ''), bdMaliyetHtml(cost(k, nl)) + ' · ⏱ ' + bdSureYaz(bdSure(k, nl)));
      if (takas) h += bdSatir('🔁 ' + kkL('Eksiği takasla', 'Trade for the rest'), ttMetin(takas)); // 17.396: takastamam.js
      if (det && sinirli && !dg && sinir - nl > 1) {
        const top = { w: 0, s: 0, g: 0, i: 0 }; let sn = 0;
        for (let i = nl; i < sinir; i++) { const c = cost(k, i); top.w += c.w; top.s += c.s; top.g += c.g; top.i += c.i; sn += bdSure(k, i); }
        h += bdSatir(kkL('Sınıra kadar toplam', 'Total up to the limit'), bdMaliyetHtml(top) + ' · ⏱ ' + bdSureYaz(sn));
      }
    }
  }
  h += '</div>';
  if (bdIcMi()) h += '</div><div class="bdIcAlt">'; // 17.245: iç mekânda binaya özel iş (eğit, işçiler) altta, odanın ortası açık kalır
  if (!locked && typeof kyBdEk === 'function') { try { h += kyBdEk(k, det); } catch (e) { } } // binaya özel bölüm (köylüler, işçiler, depo)
  if (!locked && typeof buBdEk === 'function') { try { h += buBdEk(k, det); } catch (e) { } } // kışla: eğitim
  if (!locked && det && typeof ustaBdHtml === 'function') { try { h += ustaBdHtml(k, true); } catch (e) { } } // üstat (usta.js)
  if (Y && det) {
    h += '<p class="bdh2">🏅 ' + kkL('Ustalık', 'Mastery') + ' <small>' + n + ' / ' + YLD_MAX + '</small></p><div class="bdt">';
    h += bdSatir(kkL('Her ustalık', 'Each level'), kkEsc(kkL(Y.d[0], Y.d[1])));
    if (n) h += bdSatir(kkL('Şu anki toplam', 'Current total'), kkEsc(bdYildizEtki(Y, n, EN())));
    if (n < YLD_MAX) {
      const bd = yldBedel(k);
      h += bdSatir(kkL('Sonraki ustalık', 'Next level'), (kkSinirda(k) && !busy ? '' : '<small>' + kkL('bina sınıra gelince açılır', 'opens when the building reaches its limit') + '</small> · ') + '<span class="' + ((S.rel || 0) >= bd.rel ? '' : 'lack') + '">🏺 ' + bd.rel + '</span> <span class="' + ((S.g || 0) >= bd.g ? '' : 'lack') + '"><i class="ic g"></i>' + fmt(bd.g) + '</span>');
    } else h += bdSatir(kkL('Durum', 'Status'), '🏅 ' + kkL('Ustalaştı (altın çerçeve)', 'Mastered (golden frame)'));
    h += '</div>';
  }
  if (det) h += '<div class="btns wrapb bdLnk"><button class="sm g" data-bda="kart">' + kkL('Kartına git', 'Go to card') + '</button></div>';
  h += '</div><div class="btns bdb">' + (takas ? ttDugme(k) : '<button class="bdUp" data-bda="up"' + (!bt || bt.disabled ? ' disabled' : '') + '>' + kkEsc(bt ? bt.textContent.replace(/(\S)⏱/, '$1 ⏱') : kkL('Yükselt', 'Upgrade')) + '</button>') + '<button class="sm g bdDet" data-bda="det">' + (det ? '‹ ' + kkL('Kısa', 'Short') : 'ⓘ ' + kkL('Detay', 'Details')) + '</button></div>';
  return h;
}
// sıradaki son seviyeyi iptal et: bedeli tam iade edilir
function kkSiraIptal(k) {
  const q = (S.upq && S.upq[k]) || 0; if (q < 1) return;
  const c = cost(k, (S.lv[k] || 0) + q - 1); S.w += c.w || 0; S.s += c.s || 0; S.g += c.g || 0; S.i += c.i || 0;
  S.upq[k] = q - 1; if (!S.upq[k]) delete S.upq[k];
  try { sfx('tap'); } catch (e) { }
  toast('↩️ ' + kkT(D[k].n) + kkL(': sıradan 1 seviye çıkarıldı, bedeli iade edildi', ': 1 queued level removed, cost refunded')); save(); render();
}
function binaDetayCiz() { const m = $('bdM'); if (!m || m.classList.contains('hide') || !_bdK) return; m.classList.toggle('bdIc', bdIcMi()); const k = m.querySelector('.bdk'), h = bdHtml(_bdK); if (k._h !== h) { if (typeof kkYaz === 'function') kkYaz(k, h); else { k._h = h; k.innerHTML = h; } } }
function binaDetayAc(k) {
  if (!D[k]) return; _bdK = k; _bdDet = false; let m = $('bdM');
  if (!m) {
    m = document.createElement('div'); m.id = 'bdM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.innerHTML = '<div class="bdk card"></div>'; document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m) return binaDetayKapat();
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.bdx) return binaDetayKapat();
      const k2 = _bdK;
      if (b.dataset.bda === 'up') { const x = $('bt-' + k2); if (x && !x.disabled) x.click(); }
      if (b.dataset.bda === 'sp') { const x = $('sp-' + k2); if (x && !x.disabled) x.click(); }
      if (b.dataset.bda === 'qiptal') kkSiraIptal(k2);
      if (b.dataset.bda === 'det') { _bdDet = !_bdDet; try { sfx('tap'); } catch (x) { } return binaDetayCiz(); }
      if (b.dataset.khb) { try { kahBinaPencere(b.dataset.khb); } catch (x) { } return; }
      if (b.dataset.bda === 'kart') { binaDetayKapat(); const c = $('c-' + k2), pane = c && c.closest('.pane'), tb = pane && document.querySelector('.tab[data-t="' + pane.id.replace('p-', '') + '"]'); if (tb && !tb.classList.contains('on')) tb.click(); setTimeout(function () { if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('kkparla'); setTimeout(function () { c.classList.remove('kkparla'); }, 1600); } }, 80); return; }
      setTimeout(binaDetayCiz, 30);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') binaDetayKapat(); });
  }
  m.querySelector('.bdk')._h = ''; m.classList.remove('hide'); binaDetayCiz();
  clearInterval(_bdT); _bdT = setInterval(binaDetayCiz, 1000);
}
function binaDetayKapat() { const m = $('bdM'); if (m) m.classList.add('hide'); _bdK = null; clearInterval(_bdT); }
function binaDetayInit() {
  const st = document.createElement('style');
  st.textContent = '#bdM{position:fixed;inset:0;z-index:190;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:rgba(10,8,6,.6)}#bdM.hide{display:none}' +
    '#bdM .bdk{width:min(440px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;margin:0;padding:0;box-shadow:0 18px 50px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}' +
    '.bdUst{display:flex;align-items:center;gap:10px;padding:10px 12px 8px 10px;flex:0 0 auto}#bdM .bdUst .bdimg{width:76px;height:76px;flex:0 0 76px;margin:0}.bdUb{flex:1;min-width:0}' +
    '.bdGov{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 14px 8px;border-top:1px solid var(--line)}' +
    '.bdIns{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;font-size:13px;margin-top:2px}.bdIns small{color:var(--mute)}.bdIns button{padding:3px 9px;min-height:0;margin:0;font-size:12.5px}' +
    '.bdh{display:flex;align-items:center;gap:8px}.bdh b{font-size:17px;line-height:1.2}.bdh .lv{color:var(--mute);font-weight:700;white-space:nowrap}.bdh .bdy{color:#a77a1c;letter-spacing:1px}.bdh .mini{margin-left:auto}' +
    '.bdbar{height:6px;border-radius:4px;background:var(--line);overflow:hidden;margin:6px 0 4px}.bdbar i{display:block;height:100%;background:var(--acc)}' +
    '.bdt{display:flex;flex-direction:column}.bdr{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;border-top:1px solid var(--line);font-size:13.5px}.bdr:first-child{border-top:0}.bdr>span{color:var(--mute);flex:0 0 auto;max-width:45%}.bdr>b{text-align:right;font-weight:600}.bdr b span{white-space:nowrap}.bdr .lack{color:var(--lack)}' +
    '.bdh2{margin:10px 0 2px;font-weight:800;font-size:14px;color:#a77a1c}.bdh2 small{color:var(--mute);font-weight:700}' +
    '#bdM .bdb{flex:0 0 auto;display:flex;flex-wrap:nowrap;gap:6px;margin:0;padding:10px 12px 12px;border-top:1px solid var(--line)}#bdM .bdb>button{margin:0;white-space:nowrap}#bdM .bdb .bdUp{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.bdLnk{margin-top:10px;gap:6px}' +
    '#bdM.bdIc{background:linear-gradient(rgba(10,8,6,.35),transparent 30%,transparent 55%,rgba(10,8,6,.5));align-items:stretch;padding:calc(8px + env(safe-area-inset-top,0px)) 10px calc(10px + env(safe-area-inset-bottom,0px))}' +
    '#bdM.bdIc .bdk{height:100%;max-height:none;margin:0 auto;background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none;gap:8px}#bdM.bdIc .bdk>*{pointer-events:auto}' +
    '#bdM.bdIc .bdUst,#bdM.bdIc .bdGov,#bdM.bdIc .bdIcAlt{background:linear-gradient(rgba(54,40,26,.92),rgba(34,26,18,.92));color:#f3e7cf;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    '#bdM.bdIc .bdUst{border:2px solid #9a7840;border-bottom:0;border-radius:16px 16px 0 0;padding:9px 12px 4px;box-shadow:inset 0 0 0 2px rgba(232,199,122,.12)}#bdM.bdIc .bdUst .bdimg{width:44px;height:44px;flex-basis:44px}' +
    '#bdM.bdIc .bdGov{flex:0 1 auto;max-height:30vh;border:2px solid #9a7840;border-top:1px solid rgba(232,199,122,.25);border-radius:0 0 16px 16px;margin-top:-8px;padding:0 12px 6px;box-shadow:0 8px 22px rgba(0,0,0,.5)}' +
    '#bdM.bdIc .bdIcAlt{margin-top:auto;max-height:36vh;overflow-y:auto;overscroll-behavior:contain;border:1.5px solid rgba(154,120,64,.8);border-radius:16px;padding:2px 12px 8px;box-shadow:0 6px 18px rgba(0,0,0,.5)}#bdM.bdIc .bdIcAlt:empty{display:none}' +
    '#bdM.bdIc .bdh .lv,#bdM.bdIc .bdr>span,#bdM.bdIc .bdIns small,#bdM.bdIc .bdh2 small{color:#c8b38a}#bdM.bdIc .bdh2{color:#f0c96a}#bdM.bdIc .bdr{border-top-color:rgba(232,199,122,.18)}#bdM.bdIc .bdbar{background:rgba(0,0,0,.4)}' +
    '#bdM.bdIc .bdb{border:0;padding:0;gap:8px}#bdM.bdIc .bdb>button{min-height:58px;border-radius:16px;font-size:16.5px;font-weight:900;box-shadow:0 5px 0 rgba(0,0,0,.45),0 8px 18px rgba(0,0,0,.45)}#bdM.bdIc .bdb>button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.45)}#bdM.bdIc .bdb .bdDet{flex:0 0 auto;min-width:74px;background:linear-gradient(#55473a,#2f271f);color:#f3e7cf;border:1.5px solid #9a7840}' +
    '#bdM.bdIc .bueg.buk{flex-wrap:nowrap}#bdM.bdIc .bueg.buk button:last-child{flex-grow:1.6}#bdM.bdIc .bueg.buk button{min-height:44px;font-size:clamp(12px,3.9vw,15px);overflow:hidden;text-overflow:ellipsis;font-weight:800;flex:1 1 0;min-width:0;padding-left:4px;padding-right:4px;white-space:nowrap}' +
    'article.card[id^="c-"]>.top{cursor:pointer}article.card[id^="c-"]>.top h3::after{content:" ⓘ";font-size:.75em;opacity:.45;font-family:system-ui,sans-serif}';
  document.head.appendChild(st);
  // kartın başlığına dokununca (düğmelere değil)
  document.addEventListener('click', function (e) {
    const t = e.target.closest && e.target.closest('article.card[id^="c-"]>.top'); if (!t || e.target.closest('button,a,input')) return;
    const k = t.parentNode.id.slice(2); if (D[k]) binaDetayAc(k);
  });
}

/* Ödüller ekonomiyle büyür: sabit ödüller (günlük çark, giriş serisi, günlük görev, başarım, sezon yolu, arena)
   ilk günlerde olduğu gibi kalır; krallık büyüyünce "en az şu kadar dakikalık üretim" olarak verilir. */
/* 17.261 (Erdal: altının değeri oyun boyunca sabit, milyon/milyar olmasın): ödüllerdeki ve küçük bedellerdeki altın
   Vergi dairesinin sabit gelirinden (saatte 800 + Sv × 10) hesaplanır; Vergi dairesi yoksa saatte 800 sayılır.
   KK_ALTIN_SN yalnız olay seçeneklerindeki altın için hafif artan bir ölçektir. */
const KK_ALTIN_SN = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4], KK_ALTIN_TABAN = 800;
function kkAltinSn() { const c = typeof kkCag === 'function' ? kkCag() : 1; return KK_ALTIN_SN[c] || 4; }
function kkOdulHiz(r) {
  let p; try { p = prod(S.lv); } catch (e) { return 0; }
  if (r === 'g') { let v = 0; try { if (typeof hznSn === 'function') v = hznSn(); } catch (e) { } return Math.max(KK_ALTIN_TABAN / 3600, v); } // altın: Vergi dairesinin sabit geliri (17.261)
  if (r === 'res') return ((p.w || 0) + (p.s || 0) + (p.f || 0)) / 3;
  return p[r] || 0;
}
// Köy ve Kasaba'da ödüller değişmez; Şehir'den itibaren üretime bağlı pay devreye girer, İmparatorluk'ta tamdır
function kkOdulPay() { const c = kkCag(); return c >= 5 ? 1 : c === 4 ? .6 : c === 3 ? .25 : 0; }
function kkOdul(r, sabit, dk) { return Math.max(Math.round(sabit || 0), Math.round(kkOdulHiz(r) * (dk || 0) * 60 * kkOdulPay())); }
/* 17.249: sabit fiyatlı satın almalar (köy süsü, felaket önlemi) üretime bağlı: her kaynak en az o kaynağın dk dakikalık üretimi
   kadar tutar. Altın üretime bağlanmaz (çağ çarpanlı eski fiyat). Taban = eski çağ çarpanlı fiyat. */
function kkUretBedel(c, dk) { const m = typeof kkAskBedel === 'function' ? kkAskBedel() : 1, o = {}; for (const r in c) { let h = 0; if (r !== 'g') try { h = kkOdulHiz(r); } catch (e) { } o[r] = Math.max(Math.round(c[r] * m), Math.round(h * 60 * dk / 10) * 10); } return o; }

/* Harikalar: seviye başına etki ve her 5 seviyede kilometre taşı. wonV('tapinak_m') gibi ekli anahtarlar aynı harikanın ikinci etkisidir. */
const WON_ETK = { tapinak: [20, 50], tapinak_m: [3, 5], cesme: [.015, .05], ambar: [.04, .1], saray: [.02, .05], kale: [.02, .05], zafer: [.01, .03], hazine: [.01, .02], dunya: [.01, .05] };
function wonV(k) { const e = WON_ETK[k]; if (!e || typeof S === 'undefined' || !S || !S.won) return 0; const L = S.won[k.split('_')[0]] || 0; return e[0] * L + e[1] * Math.floor(L / 5); }

/* Çağ desteği (acemi desteğinin yerini aldı): erken çağlarda inşaat, araştırma ve teçhizat süreleri kısadır.
   Köy ve Kasaba ×0,5 · Şehir ×0,7 · Krallık ×0,85 · sonrası ×1 */
const KK_CAG_DESTEK = [.5, .5, .7, .85];
function kkAcemiCarp() { try { return KK_CAG_DESTEK[stg(S.lv) - 1] || 1; } catch (e) { return 1; } }
function kkCagDestekMetin() {
  const x = kkAcemiCarp(); if (x >= 1) return '';
  const ad = kkT(SN[stg(S.lv) - 1]);
  return '🌱 ' + (x <= .5 ? kkL(ad + ' desteği: süreler yarı', ad + ' boost: half times') : kkL(ad + ' desteği: süreler %' + Math.round((1 - x) * 100) + ' kısa', ad + ' boost: times ' + Math.round((1 - x) * 100) + '% shorter'));
}
/* Sıralar: binalar, kışlalar (askeri inşaat), araştırma ve teçhizat ayrı sıralarda.
   İnşaat Köy'de 2, diğerleri 1; her çağda +1, en çok 4. Kışla binaları kendi ustalarıyla yapılır, inşaatçıları meşgul etmez. */
const KK_ASK_BINA = ['inf', 'spear', 'arch', 'cav', 'cat', 'mage'];
function kkInsKat(k) { if (k === 'tatk' || k === 'tdef') return 'tecz'; if (KK_ASK_BINA.indexOf(k) >= 0) return 'ask'; return typeof kkIsKat === 'function' ? kkIsKat(k) : 'insa'; }
const KK_SLOT_MAX = 4;
function kkSlotLim(kat) { return Math.min(KK_SLOT_MAX, stg(S.lv) + (kat === 'insa' ? 1 : 0)); }
// binada sürenin son %10'u ücretsiz bitirilir (en az 30 sn, en çok 5 dk); süreler en az 5 dakikadır
function kkBitirSn(k) { if (!k) return 30; try { return Math.max(30, Math.min(300, Math.round(.1 * T(S.lv[k] || 0)))); } catch (e) { return 30; } }
function kkSlotKul(kat) { let n = 0; for (const k in (S.up || {})) if (kkInsKat(k) === kat) n++; return n; }
function kkSlotDolu(k) { if (S.up && S.up[k]) return false; const kat = kkInsKat(k); return kkSlotKul(kat) >= kkSlotLim(kat); }
function kkSlotMesaj(k) {
  const kat = kkInsKat(k);
  return kat === 'insa' ? kkL('Bütün inşaatçılar meşgul (' + kkSlotKul('insa') + '/' + kkSlotLim('insa') + ').' + (kkSlotLim('insa') < KK_SLOT_MAX ? ' Her yeni çağ bir inşaatçı daha getirir (en çok ' + KK_SLOT_MAX + ').' : ''), 'All builders are busy (' + kkSlotKul('insa') + '/' + kkSlotLim('insa') + ').' + (kkSlotLim('insa') < KK_SLOT_MAX ? ' Each new age brings another builder (up to ' + KK_SLOT_MAX + ').' : ''))
    : kat === 'ask' ? kkL('Kışla ustaları meşgul (' + kkSlotKul('ask') + '/' + kkSlotLim('ask') + ').' + (kkSlotLim('ask') < KK_SLOT_MAX ? ' Her yeni çağ bir usta daha getirir (en çok ' + KK_SLOT_MAX + ').' : ''), 'Barracks builders are busy (' + kkSlotKul('ask') + '/' + kkSlotLim('ask') + ').' + (kkSlotLim('ask') < KK_SLOT_MAX ? ' Each new age brings another (up to ' + KK_SLOT_MAX + ').' : ''))
    : kat === 'aras' ? kkL('Araştırma sırası dolu (' + kkSlotKul('aras') + '/' + kkSlotLim('aras') + '). Her yeni çağ +1 (en çok ' + KK_SLOT_MAX + ').', 'Research slots are full (' + kkSlotKul('aras') + '/' + kkSlotLim('aras') + '). +1 each new age (up to ' + KK_SLOT_MAX + ').') : kkL('Teçhizat sırası dolu (' + kkSlotKul('tecz') + '/' + kkSlotLim('tecz') + '). Her yeni çağ +1 (en çok ' + KK_SLOT_MAX + ').', 'Equipment slots are full (' + kkSlotKul('tecz') + '/' + kkSlotLim('tecz') + '). +1 each new age (up to ' + KK_SLOT_MAX + ').');
}
/* Kışla sırası: çağı gelmemiş kışlalardan yalnız sıradaki görünür (soluk, "… çağında açılır"); sonrakiler gizli */
function kkKislaSiraCiz() {
  let ilk = true;
  KK_ASK_BINA.forEach(function (k) {
    const c = document.getElementById('c-' + k); if (!c || !D[k]) return;
    const kapali = !!(D[k].lock && stg(S.lv) < D[k].lock && !(S.lv[k] > 0));
    c.classList.toggle('kkSiraGizli', kapali && !ilk);
    if (kapali) ilk = false;
  });
  if (!document.getElementById('kkSiraSt')) { const st = document.createElement('style'); st.id = 'kkSiraSt'; st.textContent = 'article.kkSiraGizli{display:none!important}'; document.head.appendChild(st); }
}
function kkSlotCiz() {
  try { kkKislaSiraCiz(); } catch (e) { }
  const ak = kkCagDestekMetin();
  [['binalar', 'insa', '🔨', [' inşaatçı', ' builders']], ['kislalar2', 'ask', '🏰', [' kışla ustası', ' barracks builders']], ['universite', 'aras', '📚', [' araştırma sırası', ' research slots']], ['techizat', 'tecz', '⚒️', [' teçhizat sırası', ' equipment slots']], ['egitim', 'tecz', '⚒️', [' teçhizat sırası', ' equipment slots']]].forEach(function (x) {
    const h = document.querySelector('h2[data-bk="' + x[0] + '"]'); if (!h) return;
    let s = h.querySelector('.kkins'); if (!s) { s = document.createElement('small'); s.className = 'kkins'; s.style.cssText = 'font-weight:600;color:var(--mute);font-size:12px;margin-left:6px;text-transform:none;letter-spacing:0'; h.appendChild(s); }
    const t = x[2] + ' ' + kkSlotKul(x[1]) + '/' + kkSlotLim(x[1]) + kkL(x[3][0], x[3][1]) + (ak ? ' · ' + ak : '');
    if (s.textContent !== t) s.textContent = t;
  });
}

/* Görünür mü? Yerleşim hesaplatmadan bakar (offsetParent sayfayı baştan hesaplatır ve yavaş telefonda oyunu kilitler):
   kendisi ya da bir atası .hide, hidden ya da display:none (kapalı akordeon) ise görünmez sayılır. */
function kkGorunur(el) {
  if (!el || !el.isConnected) return false;
  for (let x = el; x && x !== document.body; x = x.parentElement) { if (x.hidden || (x.classList && x.classList.contains('hide')) || (x.style && x.style.display === 'none')) return false; }
  return true;
}
