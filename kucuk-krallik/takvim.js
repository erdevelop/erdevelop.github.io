/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Etkinlik takvimi: Gün → Hafta → Ay → Yıl zinciri
   · Gün: günlük işlerden ve saat pencerelerinden ⭐ kazanılır; 20/40/60/80/100 ⭐'de günlük sandıklar.
   · Hafta: günlerin ⭐'i haftalık sayaca akar; 300/500/700 ⭐'de haftalık sandıklar. Her haftalık kademe 1 mühür + sezon puanı verir.
   · Ay: mühürler aylık mühür yolunu açar (3/6/9/12). 9 mühüre ulaşan ay, yıl defterine madalya olarak işlenir.
   · Yıl: madalya sayısına göre yıllık ödüller ve kalıcı bonuslar; yıl içinde takvim günlerine bağlı özel etkinlikler.
   Saatler cihazın yerel saatidir. Alınmamış sandıklar dönem bitince kaybolmaz, kendiliğinden verilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. tkInit icerikInit'ten, tkRender icerikRender'dan çağrılır. */

/* ---------- tanımlar ---------- */
const TK_GUN_ESIK = [20, 40, 60, 80, 100];
const TK_HAFTA_ESIK = [300, 500, 700];
const TK_AY_ESIK = [3, 6, 9, 12];
const TK_AY_MADALYA = 9; // ayın madalyası için gereken mühür
const TK_YIL_ESIK = [2, 4, 6, 9, 12];
const TK_NADIR = ['bereket', 'boru', 'yagma'];
// ödül: g/res: [sabit, dakika] (kkOdul ile ekonomiye göre büyür), rel, cr, esya {id: adet}, rnd: [havuz, adet]
const TK_GUN_ODUL = [
  { g: [80, 10], esya: { snd30: 1 } },
  { g: [120, 15], esya: { hz60: 1, yr25: 1 } },
  { res: [200, 20], esya: { kese: 1 } },
  { g: [200, 20], rnd: [TK_NADIR, 1], esya: { yr25: 1 } },
  { rel: 1, esya: { snd120: 1 } }
];
const TK_HAFTA_ODUL = [
  { g: [400, 60], esya: { in480: 1, kese: 2, yr50: 1 } },
  { rel: 2, esya: { snd120: 2, bereket: 1 } },
  { g: [1000, 120], cr: 1, rel: 5, esya: { in480: 1, ar480: 1, hz60: 1, yr50: 2 } }
];
const TK_AY_ODUL = [
  { rel: 3, esya: { kese: 3 } },
  { cr: 1, esya: { in480: 2, ar480: 2 } },
  { rel: 5, esya: { bereket: 1, boru: 1, yagma: 1, kalkan: 1 } },
  { cr: 2, esya: { snd120: 3 }, sancak: 1 }
];
// yıllık: kal = kalıcı bonus (bu oyun boyunca)
const TK_YIL_ODUL = [
  { cr: 3, esya: { hz480: 3 } },
  { kal: ['uretim', .03] },
  { cr: 5, rel: 10 },
  { kal: ['guc', .03] },
  { cr: 10, unvan: 1 }
];
// saat pencereleri (yerel saat)
const TK_PENCERE = [
  { id: 'sabah', i: '🌅', n: ['Sabah Hasadı', 'Morning Harvest'], b: 8, s: 10, d: ['2 saat bütün üretim +%20', 'All production +20% for 2 hours'], o: { buf: ['uretim', 1.2, 120] } },
  { id: 'ogle', i: '🍖', n: ['Öğle Ziyafeti', 'Midday Feast'], b: 12, s: 14, d: ['Yemek, su ve 2 kısa hızlandırma', 'Food, water and 2 short speed-ups'], o: { fa: [150, 30], esya: { in15: 1, ar15: 1 } } },
  { id: 'aksam', i: '⚔️', n: ['Akşam Seferi', 'Evening Campaign'], b: 19, s: 21, d: ['90 dk ganimet +%30 ve güç +%10, 2 yürüyüş hızlandırma %25', 'Loot +30% and power +10% for 90 min, 2 march speed-ups 25%'], o: { buf: ['loot', 1.3, 90], buf2: ['guc', 1.1, 90], esya: { yr25: 2 } } },
  { id: 'gece', i: '🌙', n: ['Gece Nöbeti', 'Night Watch'], b: 21, s: 23, d: ['Nöbetçilere altın kesesi ve altın', 'A gold pouch and gold for the watch'], o: { g: [150, 20], esya: { kese: 1 } } }
];
const TK_PENCERE_Y = 10;
// takvim günlerine bağlı yıllık özel etkinlikler (ay 1-12, gün; bitiş dahil)
// 17.284: oyun tüm dünyada oynanacağı için yerel bayramlar (23 Nisan, Hıdırellez, Cumhuriyet) herkese uyan mevsim şenliklerine çevrildi
const TK_OZEL = [
  { id: 'yilbasi', i: '🎆', n: ['Yılbaşı Şenliği', 'New Year Festival'], b: [12, 28], s: [1, 3], d: ['Yeni yılı kutla: kazandığın her ⭐ şenlik puanı olur.', 'Celebrate the new year: every ⭐ you earn becomes festival points.'] },
  { id: 'kar', i: '⛄', n: ['Kar Şenliği', 'Snow Festival'], b: [2, 5], s: [2, 11], d: ['Kışın tam ortası: buz heykelleri dikildi, kızaklar hazır.', 'The heart of winter: ice sculptures are up and the sledges are ready.'] }, // 17.370
  { id: 'bahar', i: '🎈', n: ['Bahar Şenliği', 'Spring Fair'], b: [4, 21], s: [4, 25], d: ['Kış bitti: krallıkta balonlar uçuyor, panayır kuruldu.', 'Winter is over: balloons fly and the fair opens in the kingdom.'] },
  { id: 'cicek', i: '🌹', n: ['Çiçek Şenliği', 'Blossom Festival'], b: [5, 4], s: [5, 7], d: ['Bahçeler çiçek açtı: dileğini çiçeğe bağla, ödülünü al.', 'The gardens bloom: tie a wish to a flower, earn a reward.'] },
  { id: 'yazortasi', i: '☀️', n: ['Yaz Ortası Şenliği', 'Midsummer Festival'], b: [6, 19], s: [6, 23], d: ['Yılın en uzun günü: şenlik ateşleri gece boyu yanar.', 'The longest day of the year: bonfires burn all night.'] },
  { id: 'hasat', i: '🌾', n: ['Hasat Şenliği', 'Harvest Festival'], b: [9, 15], s: [9, 21], d: ['Ambarlar dolsun: bereket haftası.', 'Fill the granaries: a week of plenty.'] },
  { id: 'fener', i: '🏮', n: ['Fener Şenliği', 'Lantern Festival'], b: [11, 1], s: [11, 7], d: ['Geceler uzuyor: her pencereye bir fener asılır.', 'The nights grow longer: a lantern hangs in every window.'] } // 17.370
];
const TK_OZEL_ESIK = [100, 250, 400, 600];
const TK_OZEL_ODUL = [
  { g: [300, 40], esya: { snd120: 1, yr50: 1 } },
  { rel: 3, esya: { in480: 1, ar480: 1, bereket: 1 } },
  { cr: 2, rel: 5, toz: 20, esya: { snd120: 2, kalkan: 1 } },
  { jt: 20 }
];
// 17.370: her kademe ayrıca o şenliğe özel bir hatıra verir (senlik.js SN)
const TK_OZEL_PARCA = ['eser', 'sus', 'kale', 'son'];
function tkOzelOdul(e, yil, al) { return TK_OZEL_ODUL.map(function (o, i) { return Object.assign({ sn: [e.id, TK_OZEL_PARCA[i], yil, al && al[i]] }, o); }); }
const TK_OZEL_CARP = 1.5; // özel etkinlikte ⭐ ×1,5

/* ---------- zaman anahtarları (yerel) ---------- */
// 17.220: dilim ve günlük görev simgeleri resimli (ikon/*.webp, yoksa emoji)
const TK_IK = { sabah: 'gun-sabah', ogle: 'gun-ogle', aksam: 'e-guc', gece: 'gun-gece', giris: 'b-kalegorunum', bu: 'e-insa', tn: 'e-savunma', bw: 'e-guc', kill: 'gg-kill', tc: 'gg-takas', cark: 'gg-cark', dq: 'gg-dq', xc: 'gg-kesif' };
function tkOzIk(e) { const k = e && 'bay-' + e.id; return e && typeof IK_VAR !== 'undefined' && IK_VAR[k] && typeof ikRes === 'function' ? ikRes(k, e.i) : (e ? e.i : ''); }
function tkIk(x) { return x && TK_IK[x.id] && typeof ikRes === 'function' ? ikRes(TK_IK[x.id], x.i) : (x ? x.i : ''); }
function tkGunNo(t) { const d = new Date(t || Date.now()); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
function tkHaftaNo(t) { return Math.floor((tkGunNo(t) + 3) / 7); } // pazartesi başlar
function tkAyNo(t) { const d = new Date(t || Date.now()); return d.getFullYear() * 12 + d.getMonth(); }
function tkSaat() { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }

/* ---------- durum ---------- */
function tk() {
  if (!S.tk || typeof S.tk !== 'object') S.tk = {};
  const T = S.tk, g = tkGunNo(), h = tkHaftaNo(), a = tkAyNo(), y = new Date().getFullYear();
  T.kal = T.kal || {};
  // dönem geçişleri: alınmamış ödüller kendiliğinden verilir
  if (T.g && T.g.k !== g) tkDevret('g');
  if (!T.g || T.g.k !== g) T.g = { k: g, p: 0, s: {}, c: {}, w: {}, b: tkTaban() };
  if (T.h && T.h.k !== h) tkDevret('h');
  if (!T.h || T.h.k !== h) T.h = { k: h, p: 0, s: {}, gl: {} };
  if (T.a && T.a.k !== a) tkDevret('a');
  if (!T.a || T.a.k !== a) T.a = { k: a, m: 0, s: {} };
  if (T.y && T.y.k !== y) tkDevret('y');
  if (!T.y || T.y.k !== y) T.y = { k: y, m: {}, s: {} };
  T.oz = T.oz || {};
  // 17.370: ayın yolu ve biten şenlikler (alınmamış şenlik ödülleri de kendiliğinden verilir)
  const yk = snYolNo();
  if (T.m && T.m.k !== yk) tkDevret('m');
  if (!T.m || T.m.k !== yk) T.m = snYolBasla(yk);
  const ak = tkOzelAktif(), akk = ak ? tkOzelKey(ak) : '';
  for (const k in T.oz) if (k !== akk && !T.oz[k].bt) { T.oz[k].bt = 1; tkDevret('o', k); }
  return T;
}
function tkTaban() { const b = {}; ['bu', 'tn', 'bw', 'kill', 'g', 'tc'].forEach(function (k) { b[k] = (S.st && S.st[k]) || 0; }); b.xc = S.xc || 0; return b; }
function tkDevret(d, ok) {
  const T = S.tk; let n = 0; const yaz = [];
  try {
    if (d === 'g') TK_GUN_ESIK.forEach(function (e, i) { if (T.g.p >= e && !T.g.s[i]) { T.g.s[i] = 1; tkOdulVer(TK_GUN_ODUL[i]); yaz.push(tkOdulMetin(TK_GUN_ODUL[i])); n++; } });
    if (d === 'h') TK_HAFTA_ESIK.forEach(function (e, i) { if (T.h.p >= e && !T.h.s[i]) { T.h.s[i] = 1; tkOdulVer(TK_HAFTA_ODUL[i]); yaz.push(tkOdulMetin(TK_HAFTA_ODUL[i])); n++; } });
    if (d === 'a') TK_AY_ESIK.forEach(function (e, i) { if (T.a.m >= e && !T.a.s[i]) { T.a.s[i] = 1; tkOdulVer(TK_AY_ODUL[i]); yaz.push(tkOdulMetin(TK_AY_ODUL[i])); n++; } });
    if (d === 'y') TK_YIL_ESIK.forEach(function (e, i) { if (tkMadalya() >= e && !T.y.s[i]) { T.y.s[i] = 1; tkOdulVer(TK_YIL_ODUL[i]); yaz.push(tkOdulMetin(TK_YIL_ODUL[i])); n++; } });
    if (d === 'm') { const b = snYolBiten(T.m); for (let i = 0; i < b; i++) if (!T.m.s[i]) { const o = snYolOdul(T.m.k, i); T.m.s[i] = 1; tkOdulVer(o); yaz.push(tkOdulMetin(o)); n++; } }
    if (d === 'o') { const e = TK_OZEL.find(function (x) { return ok.replace(/\d+$/, '') === x.id; }), O = T.oz[ok]; if (e) tkOzelOdul(e, +ok.slice(e.id.length)).forEach(function (o, i) { if (O.p >= TK_OZEL_ESIK[i] && !O.s[i]) { O.s[i] = 1; tkOdulVer(o); yaz.push(tkOdulMetin(o)); n++; } }); }
  } catch (e) { }
  if (n) { try { postaEkle('krallik', '📅 ' + kkL('Alınmamış etkinlik ödüllerin verildi', 'Your unclaimed event rewards were granted'), n + kkL(' sandık: ', ' chests: ') + yaz.join(' · ')); } catch (e) { } }
}
function tkMadalya() { const m = (S.tk && S.tk.y && S.tk.y.m) || {}; return Object.keys(m).length; }

/* ---------- ödül ---------- */
function tkOdulMetin(o) {
  const p = [], ko = typeof kkOdul === 'function' ? kkOdul : function (r, s) { return Math.round(s); };
  if (o.g) p.push('💰 ' + fmt(ko('g', o.g[0], o.g[1])) + kkL(' altın', ' gold'));
  if (o.res) { const v = fmt(ko('res', o.res[0], o.res[1])); p.push('🪵🪨🍞 ' + kkL(v + ' odun, ' + v + ' taş, ' + v + ' yemek', v + ' wood, ' + v + ' stone, ' + v + ' food')); }
  if (o.fa) { const v = fmt(ko('res', o.fa[0], o.fa[1])); p.push('🍞💧 ' + kkL(v + ' yemek, ' + v + ' su', v + ' food, ' + v + ' water')); }
  if (o.rel) p.push('🏺 ' + o.rel + kkL(' kalıntı', ' relic'));
  if (o.cr) p.push('👑 ' + o.cr + kkL(' taç', ' crown'));
  for (const id in (o.esya || {})) p.push((typeof esyaAd === 'function' ? esyaAd(id) : id) + (o.esya[id] > 1 ? ' ×' + o.esya[id] : ''));
  if (o.rnd) p.push('🎲 ' + kkL('nadir eşya (tılsım, boru ya da harita)', 'a rare item'));
  if (o.sancak) p.push('🚩 ' + kkL('lord sancağı', 'lord banner'));
  if (o.toz) p.push('✨ ' + o.toz + kkL(' komutan tozu', ' commander dust'));
  if (o.jt) p.push('🎟️ ' + o.jt + kkL(' şenlik jetonu', ' festival tokens'));
  if (o.ustaC) p.push('📯 ' + o.ustaC + kkL(' üstat çağrısı', ' master call'));
  if (o.sn) p.unshift(snParcaMetin(o.sn[0], o.sn[1]) + (o.sn[1] !== 'son' && !o.sn[3] && snVarMi(o.sn[0], o.sn[1]) ? kkL(' → sende var, 🎟️ ' + SN_JT_TEKRAR, ' → owned, 🎟️ ' + SN_JT_TEKRAR) : ''));
  if (o.kal) p.push((o.kal[0] === 'uretim' ? '📈 ' + kkL('kalıcı üretim', 'permanent output') : '⚔️ ' + kkL('kalıcı güç', 'permanent power')) + ' +%' + Math.round(o.kal[1] * 100));
  if (o.unvan) p.push('🏅 ' + kkL('“Yılın Hükümdarı”', '“Sovereign of the Year”'));
  if (o.buf) p.push(kkBufMetin(o.buf[0], o.buf[1]) + ' · ' + o.buf[2] + kkL(' dk', ' min'));
  if (o.buf2) p.push(kkBufMetin(o.buf2[0], o.buf2[1]));
  return p.join(' · ');
}
function tkOdulVer(o) {
  const ko = typeof kkOdul === 'function' ? kkOdul : function (r, s) { return Math.round(s); }, c = cap(S.lv);
  if (o.g) { const v = ko('g', o.g[0], o.g[1]); S.g = (S.g || 0) + v; S.st.g = (S.st.g || 0) + v; if (S.tk && S.tk.g && S.tk.g.b) S.tk.g.b.g = (S.tk.g.b.g || 0) + v; }
  if (o.res) { const v = ko('res', o.res[0], o.res[1]); ['w', 's', 'f'].forEach(function (r) { S[r] = kkTas(c, (S[r] || 0) + v); }); }
  if (o.fa) { const v = ko('res', o.fa[0], o.fa[1]); ['f', 'a'].forEach(function (r) { S[r] = kkTas(c, (S[r] || 0) + v); }); }
  if (o.rel) S.rel = (S.rel || 0) + o.rel;
  if (o.cr) S.cr = (S.cr || 0) + o.cr;
  for (const id in (o.esya || {})) { try { cantaEkle(id, o.esya[id], false); } catch (e) { } }
  if (o.rnd) { for (let i = 0; i < o.rnd[1]; i++) { try { cantaEkle(cantaRastgele(o.rnd[0]), 1, false); } catch (e) { } } }
  if (o.sancak) S.sancak = (S.sancak || 0) + 1;
  if (o.kal) { const K = S.tk.kal; K[o.kal[0]] = (K[o.kal[0]] || 0) + o.kal[1]; }
  if (o.toz) ktzEkle(o.toz);
  if (o.jt) snl().jt += o.jt;
  if (o.ustaC) S.ustaC = (S.ustaC || 0) + o.ustaC;
  if (o.sn) snVer(o.sn[0], o.sn[1], o.sn[2]);
  if (o.unvan) S.tk.unvan = (S.tk.unvan || 0) + 1;
  if (o.buf) kkBufEkle(o.buf[0], o.buf[1], o.buf[2]);
  if (o.buf2) kkBufEkle(o.buf2[0], o.buf2[1], o.buf2[2]);
}

/* ---------- günlük işler ---------- */
function tkIsler() {
  const st = stg(S.lv), sc = typeof dqScale === 'function' ? dqScale() : 1, L = [
    { id: 'giris', i: '🏰', n: ['Krallığına uğra', 'Visit your kingdom'], y: 10, v: 1, h: 1 },
    { id: 'bu', i: '🔨', n: ['3 yükseltme başlat', 'Start 3 upgrades'], y: 15, f: 'bu', h: 3 },
    { id: 'tn', i: '🛡️', n: ['Asker eğit', 'Train soldiers'], y: 15, f: 'tn', h: 200 * sc }, // 17.293: asker ×10
    { id: 'bw', i: '⚔️', n: ['2 savaş kazan', 'Win 2 battles'], y: 20, f: 'bw', h: 2 },
    { id: 'kill', i: '💀', n: ['Düşman yen', 'Defeat enemies'], y: 10, f: 'kill', h: 300 * sc },
    { id: 'cark', i: '🎡', n: ['Günlük çarkı çevir', 'Spin the daily wheel'], y: 10, v: S.wheel === dayNo() ? 1 : 0, h: 1 },
    { id: 'dq', i: '📋', n: ['3 günlük görevi bitir', 'Finish the 3 daily quests'], y: 20, v: S.dq && S.dq.d === dqKey() ? Object.keys(S.dq.c || {}).length : 0, h: 3 }
  ];
  if (st >= 2) {
    L.push({ id: 'tc', i: '⚖️', n: ['Tüccarla takas yap', 'Trade with the merchant'], y: 10, f: 'tc', h: 1 });
    L.push({ id: 'xc', i: '🔭', n: ['2 keşif yap', 'Scout twice'], y: 10, f: 'xc', h: 2 });
  }
  const b = (S.tk.g && S.tk.g.b) || {};
  L.forEach(function (x) { if (x.f) x.v = Math.max(0, (x.f === 'xc' ? (S.xc || 0) : ((S.st && S.st[x.f]) || 0)) - (b[x.f] || 0)); x.ok = x.v >= x.h; });
  return L;
}
function tkOzelAktif() {
  const T = S.tk || {}, now = Date.now(), d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  if (T.zorla && T.zorla.e > now) { const e = TK_OZEL.find(function (x) { return x.id === T.zorla.id; }); if (e) return e; }
  return TK_OZEL.find(function (e) { const b = e.b[0] * 100 + e.b[1], s = e.s[0] * 100 + e.s[1]; return b <= s ? (md >= b && md <= s) : (md >= b || md <= s); }) || null;
}
function tkOzelKey(e) { // yılbaşı gibi yıl atlayan etkinlikler başladıkları yıla yazılır
  const d = new Date(); let y = d.getFullYear(); if (e.b[0] > e.s[0] && d.getMonth() + 1 <= e.s[0]) y--; return e.id + y;
}
function tkOzelYil(e) { return +tkOzelKey(e).slice(e.id.length); }
function tkOzelDurum(e) { const T = tk(), k = tkOzelKey(e); if (!T.oz[k]) T.oz[k] = { p: 0, s: {} }; return T.oz[k]; }
// ⭐ ekle: gün, hafta ve (varsa) özel etkinlik sayaçlarına
function tkYildiz(n, neden) {
  const T = tk(), oz = tkOzelAktif(); let v = n; if (oz) v = Math.round(n * TK_OZEL_CARP);
  T.g.p += v;
  const once = T.h.p; T.h.p += v; T.h.gl[T.g.k] = (T.h.gl[T.g.k] || 0) + v;
  // haftalık eşik geçildiyse: mühür + sezon puanı
  TK_HAFTA_ESIK.forEach(function (e) {
    if (once < e && T.h.p >= e) {
      T.a.m++; try { syAdd(60); } catch (x) { }
      try { kkOlay('📜 ' + kkL('Haftalık kademe: +1 mühür', 'Weekly tier: +1 seal')); } catch (x) { }
      if (T.a.m >= TK_AY_MADALYA && !T.y.m[new Date().getMonth()]) { T.y.m[new Date().getMonth()] = 1; try { kkOlay('🏅 ' + kkL('Ayın madalyası yıl defterine işlendi', 'This month’s medal entered your yearbook')); } catch (x) { } }
    }
  });
  if (oz) { const O = tkOzelDurum(oz), j = Math.floor(O.p / SN_JT_YILDIZ); O.p += v; snl().jt += Math.floor(O.p / SN_JT_YILDIZ) - j; }
  try { toast('+' + v + '⭐' + (neden ? ' · ' + neden : '')); } catch (e) { }
}
function tkKontrol() {
  const T = tk(); let deg = false;
  tkIsler().forEach(function (x) { if (x.ok && !T.g.c[x.id]) { T.g.c[x.id] = 1; deg = true; tkYildiz(x.y, kkL(x.n[0], x.n[1])); } });
  if (deg) { save(); }
}
function tkPencereDurum(p) { const s = tkSaat(), T = tk(); if (T.g.w[p.id]) return 'ok'; if (s >= p.b && s < p.s) return 'acik'; return s < p.b ? 'gelecek' : 'gecti'; }
function tkPencereKatil(id) {
  const p = TK_PENCERE.find(function (x) { return x.id === id; }); if (!p || tkPencereDurum(p) !== 'acik') return;
  const T = tk(); T.g.w[id] = 1; tkOdulVer(p.o); tkYildiz(TK_PENCERE_Y, kkL(p.n[0], p.n[1]));
  try { sfx('win'); } catch (e) { } save(); render(); tkCiz();
}
function tkAl(tur, i) {
  const T = tk(); let o = null, ok = false;
  if (tur === 'g' && T.g.p >= TK_GUN_ESIK[i] && !T.g.s[i]) { T.g.s[i] = 1; o = TK_GUN_ODUL[i]; ok = true; }
  if (tur === 'h' && T.h.p >= TK_HAFTA_ESIK[i] && !T.h.s[i]) { T.h.s[i] = 1; o = TK_HAFTA_ODUL[i]; ok = true; }
  if (tur === 'a' && T.a.m >= TK_AY_ESIK[i] && !T.a.s[i]) { T.a.s[i] = 1; o = TK_AY_ODUL[i]; ok = true; }
  if (tur === 'y' && tkMadalya() >= TK_YIL_ESIK[i] && !T.y.s[i]) { T.y.s[i] = 1; o = TK_YIL_ODUL[i]; ok = true; }
  if (tur === 'o') { const e = tkOzelAktif(); if (e) { const O = tkOzelDurum(e); if (O.p >= TK_OZEL_ESIK[i] && !O.s[i]) { O.s[i] = 1; o = tkOzelOdul(e, tkOzelYil(e))[i]; ok = true; } } }
  if (tur === 'm' && snYolBiten(T.m) > i && !T.m.s[i]) { T.m.s[i] = 1; o = snYolOdul(T.m.k, i); ok = true; }
  if (tur === 'v') { o = avOdulAl(i); ok = !!o; } // 17.372: harita avı (haritaav.js)
  if (!ok) return;
  const m = tkOdulMetin(o); tkOdulVer(o);
  try { sfx('win'); } catch (e) { } try { kkOlay('🎁 ' + m); } catch (e) { } try { toast('🎁 ' + m); } catch (e) { }
  save(); render(); tkCiz();
}
// alınabilir ödül sayısı, sekme sekme: g gün, h hafta, a ay (ayın yolu dahil), y yıl, o şenlik; harita avı kendi döneminin sekmesinde
function tkHazirSek() {
  const T = tk(), R = {}, say = function (E, v, al) { return E.filter(function (e, i) { return v >= e && !al[i]; }).length; };
  R.g = say(TK_GUN_ESIK, T.g.p, T.g.s);
  R.h = say(TK_HAFTA_ESIK, T.h.p, T.h.s);
  R.a = say(TK_AY_ESIK, T.a.m, T.a.s) + say([1, 2, 3], snYolBiten(T.m), T.m.s);
  R.y = say(TK_YIL_ESIK, tkMadalya(), T.y.s);
  const oz = tkOzelAktif(), O = oz && tkOzelDurum(oz); R.o = O ? say(TK_OZEL_ESIK, O.p, O.s) : 0;
  const av = typeof avHazir === 'function' ? avHazir() : 0; if (av) R[avDonem().tur === 'o' ? 'o' : 'a'] += av;
  return R;
}
// toplam (rozet ve sıradaki hedef için)
function tkHazir() { const R = tkHazirSek(); return R.g + R.h + R.a + R.y + R.o; }
function tkAcikPencere() { return TK_PENCERE.find(function (p) { return tkPencereDurum(p) === 'acik'; }) || null; }

/* ---------- arayüz ---------- */
let tkSekme = 'g';
function tkSaatYaz(h) { return (h < 10 ? '0' : '') + Math.floor(h) + ':00'; }
function tkBar(v, max, esik, tur, alinan) {
  const pct = Math.min(100, v / max * 100);
  return '<div class="tkbar"><i style="width:' + pct.toFixed(1) + '%"></i>' + esik.map(function (e, i) {
    const dur = alinan[i] ? 'al' : v >= e ? 'haz' : '';
    return '<button class="tkn ' + dur + '" style="left:' + (e / max * 100).toFixed(1) + '%" data-tka="' + tur + ':' + i + '"' + (dur === 'haz' ? '' : ' disabled') + ' title="' + kkEsc(e + '') + '">' + (dur === 'al' ? '✓' : '🎁') + '</button>';
  }).join('') + '</div>';
}
function tkOdulListe(esik, odul, v, alinan, tur, birim) {
  return '<div class="tkol">' + esik.map(function (e, i) {
    const dur = alinan[i] ? 'al' : v >= e ? 'haz' : '';
    return '<div class="tko ' + dur + '"><b>' + e + birim + '</b><span>' + kkEsc(tkOdulMetin(odul[i])) + '</span>' + (dur === 'haz' ? '<button class="sm" data-tka="' + tur + ':' + i + '">' + kkL('Al', 'Claim') + '</button>' : dur === 'al' ? '<em>✓</em>' : '') + '</div>';
  }).join('') + '</div>';
}
function tkGunHtml() {
  const T = tk(), L = tkIsler(), oz = tkOzelAktif();
  let s = (oz ? '<div class="tkoz">' + tkOzIk(oz) + ' <b>' + kkEsc(kkL(oz.n[0], oz.n[1])) + '</b> · ' + kkL('⭐ ×1,5', '⭐ ×1.5') + ' <a href="#" data-tks="o">' + kkL('ayrıntı', 'details') + ' ›</a></div>' : '');
  s += '<div class="tkh"><span>' + kkL('Bugünkü yıldız', 'Today’s stars') + '</span><b>' + T.g.p + ' ⭐</b></div>' + tkBar(T.g.p, 100, TK_GUN_ESIK, 'g', T.g.s);
  s += '<h4>' + kkL('Saat pencereleri', 'Time windows') + '</h4><div class="tkpl">' + TK_PENCERE.map(function (p) {
    const d = tkPencereDurum(p);
    return '<div class="tkp ' + d + '"><span class="tki">' + tkIk(p) + '</span><span class="tkt"><b>' + kkEsc(kkL(p.n[0], p.n[1])) + ' <small>' + tkSaatYaz(p.b) + '–' + tkSaatYaz(p.s) + '</small></b><small>' + kkEsc(kkL(p.d[0], p.d[1])) + ' · +' + TK_PENCERE_Y + '⭐</small></span>' +
      (d === 'acik' ? '<button class="sm" data-tkp="' + p.id + '">' + kkL('Katıl', 'Join') + '</button>' : d === 'ok' ? '<em>✓</em>' : d === 'gelecek' ? '<em class="tkg">' + tkSaatYaz(p.b) + '</em>' : '<em class="tkg">' + kkL('kaçtı', 'missed') + '</em>') + '</div>';
  }).join('') + '</div>';
  // 17.115: Görevler'deki gibi tek satır: simge, ad, ince çubuk, ödül; sağda sayı ya da ✓. Bitenler alta iner.
  const LS = L.map(function (x, i) { return { x: x, i: i, ok: !!T.g.c[x.id] }; }).sort(function (a, b) { return (a.ok - b.ok) || (a.i - b.i); });
  s += '<h4>' + kkL('Günlük işler', 'Daily tasks') + ' <small>' + LS.filter(function (r) { return r.ok; }).length + '/' + LS.length + '</small></h4><div class="tkil">' + LS.map(function (r) {
    const x = r.x, ok = r.ok, pc = Math.round(100 * Math.min(1, x.h ? x.v / x.h : 0));
    return '<div class="tki2' + (ok ? ' ok' : '') + '"><span class="tki">' + tkIk(x) + '</span><span class="tkt"><b>' + kkEsc(kkL(x.n[0], x.n[1])) + '</b>' + (ok ? '' : '<i class="tkpb"><i style="width:' + pc + '%"></i></i><small>+' + x.y + '⭐</small>') + '</span><em>' + (ok ? '✓' : fmt(Math.min(x.v, x.h)) + '/' + fmt(x.h)) + '</em></div>';
  }).join('') + '</div>';
  s += tkOdulListe(TK_GUN_ESIK, TK_GUN_ODUL, T.g.p, T.g.s, 'g', '⭐');
  return s;
}
function tkHaftaHtml() {
  const T = tk(), gn = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], gne = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], g0 = T.h.k * 7 - 3, bug = tkGunNo();
  let s = '<div class="tkh"><span>' + kkL('Bu hafta', 'This week') + '</span><b>' + T.h.p + ' ⭐</b></div>' + tkBar(T.h.p, 700, TK_HAFTA_ESIK, 'h', T.h.s);
  s += '<div class="tkgun">' + gn.map(function (n, i) { const k = g0 + i, v = T.h.gl[k] || 0; return '<div class="' + (k === bug ? 'bug' : k > bug ? 'ile' : '') + '"><small>' + kkL(n, gne[i]) + '</small><b>' + (k > bug ? '·' : v) + '</b></div>'; }).join('') + '</div>';
  s += '<p class="eff tkn2">' + kkL('Her haftalık kademe 1 📜 mühür ve sezon yolu puanı verir. 700 ⭐ için her gün kusursuz oynaman gerekmez: 5 iyi gün yeter.', 'Each weekly tier gives 1 📜 seal and season-path points. You don’t need 7 perfect days for 700 ⭐: 5 good days are enough.') + '</p>';
  try { const e = etkTanim(); if (etkAcik()) s += '<p class="eff tkn2">' + (typeof etkIk === 'function' ? etkIk(e) : e.i) + ' ' + kkL('Bu haftanın etkinliği: ', 'This week’s event: ') + '<b>' + kkEsc(kkL(e.n, e.ne)) + '</b> · ' + kkL('kademe ödüllerini aldıkça +30⭐', '+30⭐ for each tier reward you claim') + '</p>'; } catch (e) { }
  s += tkOdulListe(TK_HAFTA_ESIK, TK_HAFTA_ODUL, T.h.p, T.h.s, 'h', '⭐');
  return s;
}
function tkAyHtml() {
  const T = tk(), ay = new Date().toLocaleDateString(kkL('tr-TR', 'en-GB'), { month: 'long' });
  let s = '<div class="tkh"><span>' + kkEsc(ay) + ' · ' + kkL('mühürler', 'seals') + '</span><b>' + T.a.m + ' 📜</b></div>' + tkBar(T.a.m, 12, TK_AY_ESIK, 'a', T.a.s);
  s += '<p class="eff tkn2">' + kkL('Mühürler haftalık kademelerden gelir (haftada en çok 3). ' + TK_AY_MADALYA + ' mühüre ulaşınca bu ayın madalyası yıl defterine işlenir.', 'Seals come from weekly tiers (up to 3 a week). Reach ' + TK_AY_MADALYA + ' seals and this month’s medal goes into your yearbook.') + (T.y.m[new Date().getMonth()] ? ' <b>🏅 ' + kkL('Bu ayın madalyası alındı.', 'This month’s medal is earned.') + '</b>' : '') + '</p>';
  s += tkOdulListe(TK_AY_ESIK, TK_AY_ODUL, T.a.m, T.a.s, 'a', ' 📜');
  return snYolHtml() + (typeof avHtml === 'function' ? avHtml('m') : '') + s;
}
function tkYilHtml() {
  const T = tk(), n = tkMadalya(), buAy = new Date().getMonth();
  let s = '<div class="tkh"><span>' + T.y.k + ' · ' + kkL('yıl defteri', 'yearbook') + '</span><b>' + n + ' 🏅</b></div>';
  s += '<div class="tkay">' + Array.from({ length: 12 }, function (_, i) { const ad = new Date(2026, i, 1).toLocaleDateString(kkL('tr-TR', 'en-GB'), { month: 'short' }); return '<div class="' + (T.y.m[i] ? 'ok' : i === buAy ? 'bu' : i < buAy ? 'gec' : '') + '"><span>' + (T.y.m[i] ? '🏅' : '○') + '</span><small>' + kkEsc(ad) + '</small></div>'; }).join('') + '</div>';
  s += tkOdulListe(TK_YIL_ESIK, TK_YIL_ODUL, n, T.y.s, 'y', ' 🏅');
  const K = T.kal || {}; if (K.uretim || K.guc || T.unvan) s += '<p class="eff tkn2">' + kkL('Kalıcı kazanımların: ', 'Permanent gains: ') + [K.uretim ? '📈 +%' + Math.round(K.uretim * 100) + kkL(' üretim', ' output') : '', K.guc ? '⚔️ +%' + Math.round(K.guc * 100) + kkL(' güç', ' power') : '', T.unvan ? '🏅 ' + kkL('Yılın Hükümdarı', 'Sovereign of the Year') + (T.unvan > 1 ? ' ×' + T.unvan : '') : ''].filter(Boolean).join(' · ') + '</p>';
  s += '<h4>' + kkL('Yılın şenlikleri', 'Festivals of the year') + '</h4>' + tkOzelListe() + snYolListe();
  return s;
}
function tkTarih(md) { return new Date(2026, md[0] - 1, md[1]).toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }); }
// sıradaki şenlik ve kaç gün kaldığı
function tkSiradaki() {
  const b = new Date(), g0 = tkGunNo(); let en = null;
  TK_OZEL.forEach(function (e) { for (let y = 0; y < 2; y++) { const g = tkGunNo(new Date(b.getFullYear() + y, e.b[0] - 1, e.b[1], 12).getTime()) - g0; if (g > 0 && (!en || g < en.g)) en = { e: e, g: g }; } });
  return en;
}
function tkOzelListe() {
  const ak = tkOzelAktif();
  return '<div class="tkpl">' + TK_OZEL.map(function (e) { const a = ak && ak.id === e.id; return '<div class="tkp ' + (a ? 'acik' : '') + '"><span class="tki">' + tkOzIk(e) + '</span><span class="tkt"><b>' + kkEsc(kkL(e.n[0], e.n[1])) + '</b><small>' + tkTarih(e.b) + ' – ' + tkTarih(e.s) + '</small></span>' + (a ? '<button class="sm" data-tks="o">' + kkL('Şimdi', 'Now') + '</button>' : '') + '</div>'; }).join('') + '</div>';
}
function tkOzelHtml() {
  const e = tkOzelAktif(), alt = snDukHtml() + snHatiraHtml();
  if (!e) { const x = tkSiradaki(); return '<div class="tkoz big">' + tkOzIk(x.e) + ' <b>' + kkEsc(kkL(x.e.n[0], x.e.n[1])) + '</b><br><small>' + kkL(x.g + ' gün sonra başlıyor', 'Starts in ' + x.g + (x.g > 1 ? ' days' : ' day')) + ' · ' + tkTarih(x.e.b) + ' – ' + tkTarih(x.e.s) + '</small></div>' + alt; }
  const O = tkOzelDurum(e);
  return '<div class="tkoz big">' + tkOzIk(e) + ' <b>' + kkEsc(kkL(e.n[0], e.n[1])) + '</b><br><small>' + kkEsc(kkL(e.d[0], e.d[1])) + ' ' + kkL('Bu sürede kazandığın her ⭐ ×1,5 sayılır.', 'Every ⭐ you earn now counts ×1.5.') + '</small></div>' +
    '<div class="tkh"><span>' + kkL('Şenlik puanı', 'Festival points') + '</span><b>' + O.p + ' ⭐</b></div>' + tkBar(O.p, 600, TK_OZEL_ESIK, 'o', O.s) + tkOdulListe(TK_OZEL_ESIK, tkOzelOdul(e, tkOzelYil(e), O.s), O.p, O.s, 'o', '⭐') + (typeof avHtml === 'function' ? avHtml('o') : '') + alt;
}
function tkCiz() {
  const m = $('kkM'); if (!m || m.classList.contains('hide') || !m.querySelector('#tkPanel')) return;
  const b = $('tkPanel'), h = tkPanelIc(); if (typeof kkYaz === 'function') kkYaz(b, h); else b.innerHTML = h;
}
function tkPanelIc() {
  const T = tk(), oz = tkOzelAktif(), sek = [['g', kkL('Gün', 'Day'), T.g.p + '⭐'], ['h', kkL('Hafta', 'Week'), T.h.p + '⭐'], ['a', kkL('Ay', 'Month'), T.a.m + '📜'], ['y', kkL('Yıl', 'Year'), tkMadalya() + '🏅']];
  sek.push(['o', oz ? tkOzIk(oz) : '🎉', kkL('Şenlik', 'Festival')]);
  const hz = tkHazirSek(); if (tkAcikPencere()) hz.g++; // 17.384: alınacak ödülü (ya da açık saat penceresi) olan sekmede kırmızı nokta
  return '<div class="tksk">' + sek.map(function (x) { const n = hz[x[0]]; return '<button class="' + (tkSekme === x[0] ? 'on' : '') + (n ? ' hz' : '') + '" data-tks="' + x[0] + '"' + (n ? ' title="' + kkL('Alınacak ödül var', 'Reward to claim') + '"' : '') + '>' + x[1] + '<small>' + x[2] + '</small></button>'; }).join('') + '</div>' +
    '<div class="tkic">' + (tkSekme === 'h' ? tkHaftaHtml() : tkSekme === 'a' ? tkAyHtml() : tkSekme === 'y' ? tkYilHtml() : tkSekme === 'o' ? tkOzelHtml() : tkGunHtml()) + '</div>';
}
function tkAc(sek) {
  if (sek) tkSekme = sek; tkKontrol();
  kkMAc('📅 ' + kkL('Etkinlikler', 'Events'), '<div id="tkPanel">' + tkPanelIc() + '</div>', function (e, b) {
    const a = e.target.closest('[data-tks]'); if (a) { e.preventDefault(); tkSekme = a.dataset.tks; tkCiz(); return; }
    if (!b) return;
    if (snTikla(b)) return;
    if (b.dataset.tka) { const p = b.dataset.tka.split(':'); tkAl(p[0], +p[1]); }
    else if (b.dataset.tkp) tkPencereKatil(b.dataset.tkp);
  });
  const k = document.querySelector('#kkM .kkmk'); if (k) k.classList.add('tkgen');
}
function tkOzetHtml() {
  const T = tk(), hz = tkHazir(), p = tkAcikPencere(), oz = tkOzelAktif();
  let yan = '';
  if (hz) yan = '<b class="tkhz">🎁 ' + hz + kkL(' ödül hazır', ' ready') + '</b>';
  else if (p) yan = '<b class="tkhz">' + tkIk(p) + ' ' + kkEsc(kkL(p.n[0], p.n[1])) + kkL(' açık', ' open') + '</b>';
  else { const s = tkSaat(), g = TK_PENCERE.find(function (x) { return x.b > s && !T.g.w[x.id]; }); if (g) yan = '<small>' + g.i + ' ' + tkSaatYaz(g.b) + '</small>'; }
  return '<span class="tki">📅</span><span class="tkt"><b>' + kkL('Etkinlikler', 'Events') + (oz ? ' · ' + tkOzIk(oz) + ' ' + kkEsc(kkL(oz.n[0], oz.n[1])) : '') + '</b><small>' + kkL('Bugün ', 'Today ') + T.g.p + '⭐ · ' + kkL('Hafta ', 'Week ') + T.h.p + '⭐ · ' + T.a.m + '📜 · ' + tkMadalya() + '🏅' + (oz ? '' : (function (x) { return x && x.g < 15 ? '<br>' + tkOzIk(x.e) + ' ' + kkEsc(kkL(x.e.n[0], x.e.n[1])) + kkL(' ' + x.g + ' gün sonra', ' in ' + x.g + (x.g > 1 ? ' days' : ' day')) : ''; })(tkSiradaki())) + '</small></span>' + yan + '<span class="tko2">›</span>';
}
let _tkT = 0;
function tkRender() {
  const now = Date.now(); if (now - _tkT < 1000) return; _tkT = now;
  try { tkKontrol(); } catch (e) { }
  // 17.370: şenlik başlayınca bir kez mektup
  try { const z = tkOzelAktif(); if (z) { const O = tkOzelDurum(z); if (!O.mk) { O.mk = 1; postaEkle('krallik', z.i + ' ' + kkL(z.n[0] + ' başladı', z.n[1] + ' has begun'), kkL(z.d[0] + ' Son gün: ' + tkTarih(z.s) + '. 📅 Etkinlikler › Şenlik sekmesinde yalnız bu şenlikte kazanılan hatıralar var.', z.d[1] + ' Last day: ' + tkTarih(z.s) + '. The Festival tab in 📅 Events has keepsakes you can only earn now.'), { ik: z.i }); save(); } } } catch (e) { }
  const o = $('tkOzet'); if (o) { const h = tkOzetHtml(); if (o._h !== h) { o._h = h; o.innerHTML = h; } }
  const b = $('tkBtn'); if (b) { const n = tkHazir() + (tkAcikPencere() ? 1 : 0), r = b.querySelector('.prz'); if (r) { r.textContent = n || ''; r.classList.toggle('hide', !n); } }
  const m = $('kkM'); if (m && !m.classList.contains('hide') && m.querySelector('#tkPanel') && now - (tkCiz._t || 0) > 5000) { tkCiz._t = now; tkCiz(); }
}
function tkInit() {
  const st = document.createElement('style');
  st.textContent =
    '#tkOzet{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;box-shadow:none}#tkOzet .tkt{flex:1;min-width:0}#tkOzet .tkt b{display:block;font-size:14.5px}#tkOzet .tkt small{color:var(--mute);font-size:12.5px}#tkOzet .tki{font-size:22px}#tkOzet .tko2{font-size:20px;color:var(--mute)}.tkhz{font-size:12.5px;color:var(--acc2,var(--acc));white-space:nowrap}' +
    '#kkM .kkmk.tkgen{width:min(520px,100%)}.tksk{display:flex;gap:4px;margin:0 0 10px}.tksk button{flex:1;min-width:0;padding:6px 2px!important;font-size:13px!important;display:flex;flex-direction:column;align-items:center;gap:1px;background:var(--bg)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important}.tksk button small{font-size:11px;color:var(--mute);font-weight:700}.tksk button.on{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}.tksk button.on small{color:#fff}.tksk button.hz{position:relative;overflow:visible!important}.tksk button.hz::after{content:"";position:absolute;top:-3px;right:-2px;left:auto;bottom:auto;width:10px;height:10px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 2px var(--card);pointer-events:none}' +
    '.tkh{display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 6px}.tkh b{font-size:18px}.tkbar{position:relative;height:10px;border-radius:6px;background:var(--line);margin:8px 12px 22px}.tkbar>i{display:block;height:100%;border-radius:6px;background:var(--acc)}' +
    '.tkn:active:not(:disabled),.tkn:hover{transform:translate(-50%,-50%) scale(.94)!important;filter:none!important}.tkn:hover{transform:translate(-50%,-50%)!important}.tkn::before{content:"";position:absolute;inset:-8px;border-radius:50%}' +
    '.tkn{position:absolute;top:50%;transform:translate(-50%,-50%);width:28px!important;height:28px!important;min-width:0!important;padding:0!important;border-radius:50%!important;font-size:14px!important;line-height:1;background:var(--card)!important;border:2px solid var(--line)!important;box-shadow:none!important;color:var(--ink)!important;opacity:1!important}.tkn.haz{border-color:#e9be46!important;box-shadow:0 0 0 3px rgba(233,190,70,.55)!important;cursor:pointer}.tkn.al{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}' +
    '#tkPanel h4{margin:14px 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);display:flex;justify-content:space-between}#tkPanel h4 small{font-size:11.5px;letter-spacing:0}.tkpl,.tkil{display:flex;flex-direction:column;gap:0;padding:1px 10px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.tkp,.tki2{display:flex;align-items:center;gap:10px;padding:7px 2px;border-top:1px solid var(--line)}.tkp:first-child,.tki2:first-child{border-top:0}.tkp.acik{background:linear-gradient(90deg,color-mix(in srgb,#6f9446 26%,transparent),transparent 85%);border-radius:10px;border-top-color:transparent;padding-left:6px}.tkp.acik+.tkp{border-top-color:transparent}.tkp.gecti,.tki2.ok,.tkp.ok{opacity:.5}.tki2.ok .tkt b{font-weight:700}.tki{font-size:17px;flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;text-align:center;background:color-mix(in srgb,var(--mute) 14%,transparent);border:1px solid color-mix(in srgb,var(--mute) 28%,transparent)}.tkpb{display:block;height:4px;border-radius:2px;margin:4px 0 2px;overflow:hidden;background:color-mix(in srgb,var(--mute) 22%,transparent)}.tkpb i{display:block;height:100%;border-radius:2px;background:var(--acc2,#C9A145)}#tkPanel .tkp button.sm{min-height:30px;padding:4px 14px}' +
    '.tkt{flex:1;min-width:0}.tkt b{display:block;font-size:14px}.tkt b small{font-weight:600;color:var(--mute)}.tkt>small{display:block;font-size:11.5px;color:var(--mute);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tkp em,.tki2 em{font-style:normal;font-weight:800;font-size:12.5px;white-space:nowrap}.tkg{color:var(--mute)}' +
    '.tkol{display:flex;flex-direction:column;gap:0;margin-top:12px;padding:1px 10px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.tko{display:flex;align-items:center;gap:8px;padding:6px 2px;border-top:1px solid var(--line)}.tko:first-child{border-top:0}.tko b{flex:none;min-width:48px;font-size:13px}.tko span{flex:1;min-width:0;font-size:12px;line-height:1.3;color:var(--mute)}.tko em{font-style:normal;color:var(--acc)}.tko.al{opacity:.5}.tko.haz{background:linear-gradient(90deg,color-mix(in srgb,#6f9446 26%,transparent),transparent 85%);border-radius:10px;border-top-color:transparent;padding-left:6px}.tko.haz+.tko{border-top-color:transparent}.tko.haz span{color:inherit}.tko button.sm{min-height:30px;padding:4px 14px}' +
    '.tkgun{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:4px 0 8px}.tkgun div{text-align:center;padding:5px 0;border-radius:8px;background:var(--bg)}.tkgun div small{display:block;font-size:11px;color:var(--mute)}.tkgun div b{font-size:13px}.tkgun .bug{outline:2px solid var(--acc)}.tkgun .ile{opacity:.45}.tkn2{margin:8px 0 0}' +
    '.tkay{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:6px 0 4px}.tkay div{text-align:center;padding:5px 0;border-radius:8px;background:var(--bg)}.tkay div span{display:block;font-size:17px}.tkay div small{font-size:11px;color:var(--mute)}.tkay .bu{outline:2px solid var(--acc)}.tkay .gec{opacity:.45}.tkay .ok{background:color-mix(in srgb,var(--acc) 16%,transparent)}' +
    '.tkoz{padding:8px 10px;border-radius:10px;margin:0 0 8px;background:color-mix(in srgb,var(--acc2,var(--acc)) 14%,transparent);font-size:13.5px}.tkoz.big{font-size:15px}.tkoz small{font-size:12.5px;color:var(--mute)}' +
    '@media (max-width:440px){#fsBtn{display:none!important}.clk .hdr{gap:4px}.clk .hdr .mini{padding:4px 6px}}@media (max-width:370px){.clk .hdr .mini{font-size:14px;padding:3px 5px}}#tkBtn{position:relative}#tkBtn .prz{position:absolute;top:-3px;right:-3px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#E2574C;color:#fff;font-size:10px;font-weight:800;line-height:16px;text-align:center}#tkBtn .prz.hide{display:none}';
  document.head.appendChild(st);
  // Binalar sekmesinde özet kartı (rehberin altında)
  const rb = $('rehber');
  if (rb && !$('tkOzet')) { const d = document.createElement('button'); d.id = 'tkOzet'; d.type = 'button'; rb.parentNode.insertBefore(d, rb.nextSibling); d.addEventListener('click', function () { tkAc(); }); }
  // üst çubukta 📅
  const hdr = document.querySelector('.clk .hdr');
  if (hdr && !$('tkBtn')) { const b = document.createElement('button'); b.id = 'tkBtn'; b.className = 'mini'; b.type = 'button'; b.title = kkL('Etkinlikler', 'Events'); b.setAttribute('aria-label', b.title); b.innerHTML = '📅<span class="prz hide"></span>'; const p = $('postaBtn'); hdr.insertBefore(b, p || $('ayarBtn') || null); b.addEventListener('click', function () { tkAc(); }); }
  // haftalık etkinlik kademe ödülü → +30⭐
  if (typeof etkAl === 'function' && !etkAl._tk) { const eski = etkAl; const y = function (i) { const e = etk(), once = (e.al || []).slice(); const r = eski.apply(this, arguments); try { const sonra = etk().al || []; if (sonra[i] && !once[i]) tkYildiz(30, kkL('Haftalık etkinlik', 'Weekly event')); } catch (x) { } return r; }; y._tk = 1; window.etkAl = y; }
  // yıllık kalıcı bonuslar
  if (typeof kkCarp === 'function' && !kkCarp._tk) { const eski = kkCarp; const y = function (r) { const K = (S.tk && S.tk.kal) || {}; let x = eski.apply(this, arguments); if (K.uretim && typeof r === 'string' && r.length === 1 && 'wsfai'.indexOf(r) >= 0) x *= 1 + K.uretim; return x; }; y._tk = 1; window.kkCarp = y; }
  if (typeof kkBuf === 'function' && !kkBuf._tk) { const eski = kkBuf; const y = function (k) { const K = (S.tk && S.tk.kal) || {}; let x = eski.apply(this, arguments); if (k === 'guc' && K.guc) x *= 1 + K.guc; return x; }; for (const f in eski) y[f] = eski[f]; y._tk = 1; window.kkBuf = y; }
  tk();
}
