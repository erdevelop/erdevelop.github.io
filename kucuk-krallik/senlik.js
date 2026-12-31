/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Şenlik hatıraları, şenlik jetonu ve ayın yolu (17.370)
   Erdal: "yıl içinde sürekli etkinlikler olsun, yapanlar az miktarlarda ödül alsın"; şenlik ödülleri de birbirinden farklı olsun.
   · Hatıralar: her şenliğin (takvim.js TK_OZEL) kendine özel müze eseri (100 🎯), köy süsü (250 🎯), kale görünümü (400 🎯) ve
     600 🎯'de yıllı unvan + kalkan kubbesi / ordu izi efekti vardır; üç şenlikte 600 🎯 ayrıca binek verir. Satın alınamaz.
     Zaten sende olan hatıra jetona döner; unvan her yıl yenilenir.
   · Şenlik jetonu 🎟️: şenlikte her 10 🎯 bir jeton, ayın yolundan da biraz gelir. Şenlik dükkânında harcanır (aylık sınır).
   · Ayın yolu: ayın 1–15'i ve 16–sonu birer küçük etkinliktir (yılda 24). Üç işi vardır; 1, 2 ve 3 iş bitince küçük ödül.
   · Öteki oyuncular kale görünümünü, efekti ve unvanı kingdoms.pv.v metninden görür (pv 12 alanla dolu, yeni alan açılamaz).
   Durum: S.snl = { r: {id: [yıllar]}, ef: {id: 1}, rs: seçili unvan "id.yıl", es: seçili efekt, jt: jeton, d: {k: ay, id: adet} }; ayın yolu S.tk.m.
   takvim.js, kale.js, sus.js, muze.js ve binek.js'ten SONRA yüklenir; tanımlarını onların listelerine ekler. */

const SNL = {
  yilbasi: { un: ['Yılbaşı Beyi', 'New Year Lord'], ef: ['❄️', 'Kar taneleri', 'Snowflakes'], rk: '190,225,255',
    kale: ['Kış ışıkları kalesi', 'Winter lights castle', ['uretim'], .02, 'tüm üretim', 'all output'],
    sus: ['Işıklı çam', 'Lit pine tree', '🎄'], eser: ['🔔', 'Gümüş çan', 'Silver bell'],
    bnk: ['🦌', 'Ren geyiği', 'Reindeer', ['loot'], .08, 'ganimet', 'loot', 'Boynuzundaki çanlar uzaktan duyulur.', 'The bells on its antlers ring from afar.', 9] },
  kar: { un: ['Kar Beyi', 'Snow Lord'], ef: ['🧊', 'Buz kırıkları', 'Ice shards'], rk: '150,235,245',
    kale: ['Kar kalesi', 'Snow castle', ['insa'], -.03, 'yapım süresi', 'building time'],
    sus: ['Kardan nöbetçi', 'Snow sentry', '⛄'], eser: ['⛸️', 'Kemik paten', 'Bone skates'] },
  bahar: { un: ['Bahar Beyi', 'Spring Lord'], ef: ['🍃', 'Taze yapraklar', 'Fresh leaves'], rk: '150,230,140',
    kale: ['Panayır kalesi', 'Fairground castle', ['f', 'a'], .03, 'yemek ve su üretimi', 'food and water output'],
    sus: ['Panayır çadırı', 'Fair tent', '🎪'], eser: ['🪁', 'İlk uçurtma', 'First kite'] },
  cicek: { un: ['Çiçek Beyi', 'Blossom Lord'], ef: ['🌸', 'Çiçek yaprakları', 'Petals'], rk: '255,170,205',
    kale: ['Çiçekli kale', 'Blossom castle', ['egit'], -.03, 'eğitim süresi', 'training time'],
    sus: ['Çiçek takı', 'Flower arch', '💐'], eser: ['🌼', 'Dilek tacı', 'Wishing wreath'] },
  yazortasi: { un: ['Yaz Ortası Beyi', 'Midsummer Lord'], ef: ['🔥', 'Ateş kıvılcımları', 'Bonfire sparks'], rk: '255,190,90',
    kale: ['Güneş kalesi', 'Sun castle', ['guc'], .02, 'savaş gücü', 'battle power'],
    sus: ['Şenlik ateşi', 'Festival bonfire', '🔥'], eser: ['🌞', 'Güneş diski', 'Sun disc'],
    bnk: ['🦊', 'Ateş tilkisi', 'Fire fox', ['egit'], -.06, 'eğitim süresi', 'training time', 'Şenlik ateşinin çevresinde görünür, iz bırakmaz.', 'Seen around the bonfire, it leaves no tracks.', 10] },
  hasat: { un: ['Hasat Beyi', 'Harvest Lord'], ef: ['🌾', 'Buğday başakları', 'Ears of wheat'], rk: '240,205,110',
    kale: ['Başaklı kale', 'Wheat castle', ['w', 's'], .03, 'odun ve taş üretimi', 'wood and stone output'],
    sus: ['Hasat arabası', 'Harvest cart', '🛒'], eser: ['🌽', 'Altın orak', 'Golden sickle'],
    bnk: ['🐂', 'Hasat öküzü', 'Harvest ox', ['f', 'a'], .08, 'yemek ve su üretimi', 'food and water output', 'Ambarı dolduran arabayı o çeker.', 'It pulls the cart that fills the granary.', 7] },
  fener: { un: ['Fener Beyi', 'Lantern Lord'], ef: ['🍂', 'Güz yaprakları', 'Autumn leaves'], rk: '255,160,80',
    kale: ['Fenerli kale', 'Lantern castle', ['aras'], -.03, 'araştırma süresi', 'research time'],
    sus: ['Fener ağacı', 'Lantern tree', '🏮'], eser: ['🕯️', 'Gezgin feneri', 'Wanderer’s lantern'] }
};
const SNL_YER = [730, 502]; // şehirde şenlik alanı (kale kapısının solundaki boş meydan); şenlik süslerinden biri burada durur
const SN_JT_YILDIZ = 10, SN_JT_TEKRAR = 15; // kaç 🎯 = 1 jeton; sende olan hatıranın jeton karşılığı
const SN_DUK = [
  { id: 'snd', c: 6, lim: 4, o: { esya: { snd120: 1 } } },
  { id: 'hiz', c: 8, lim: 4, o: { esya: { in60: 1, ar60: 1 } } },
  { id: 'egt', c: 5, lim: 4, o: { esya: { eg60: 1 } } },
  { id: 'ber', c: 12, lim: 2, o: { esya: { bereket: 1 } } },
  { id: 'toz', c: 15, lim: 3, o: { toz: 20 } },
  { id: 'krt', c: 15, lim: 2, o: { esya: { kartc: 1 } } },
  { id: 'ust', c: 20, lim: 1, o: { ustaC: 1 } },
  { id: 'sec', c: 25, lim: 1, o: { esya: { secp: 1 } } }
];

/* ---------- listelere ekleme ---------- */
// kale resmi (sahne/kale-sn<id>.webp) yüklenemezse taş kale bu renk süzgeciyle boyanır
const SNL_F = {
  yilbasi: '<feColorMatrix type="matrix" values=".9 0 0 0 .08  0 .92 0 0 .08  0 0 1.05 0 .16  0 0 0 1 0"/>', kar: '<feColorMatrix type="saturate" values=".3"/><feColorMatrix type="matrix" values="1 0 0 0 .16  0 1 0 0 .2  0 0 1 0 .24  0 0 0 1 0"/>',
  bahar: '<feColorMatrix type="matrix" values=".9 0 0 0 .02  0 1.08 0 0 .06  0 0 .85 0 0  0 0 0 1 0"/>', cicek: '<feColorMatrix type="matrix" values="1.1 0 0 0 .1  0 .88 0 0 .03  0 0 1 0 .08  0 0 0 1 0"/>',
  yazortasi: '<feColorMatrix type="matrix" values="1.2 0 0 0 .08  0 1 0 0 .04  0 0 .7 0 0  0 0 0 1 0"/>', hasat: '<feColorMatrix type="matrix" values="1.12 0 0 0 .05  0 1.02 0 0 .04  0 0 .75 0 0  0 0 0 1 0"/>',
  fener: '<feColorMatrix type="matrix" values="1.15 0 0 0 .05  0 .9 0 0 0  0 0 .8 0 .02  0 0 0 1 0"/>'
};
(function () {
  TK_OZEL.forEach(function (e) {
    const X = SNL[e.id], k = 'sn' + e.id; if (!X) return;
    const yol = [e.i + ' ' + e.n[0] + ' 400🎯', e.i + ' ' + e.n[1] + ' 400🎯'];
    KL[k] = { i: e.i, n: [X.kale[0], X.kale[1]], k: X.kale[2], m: X.kale[3], d: [X.kale[4], X.kale[5]], ac: yol, sn: e.id, f: SNL_F[e.id] || '' };
    SUS.push({ id: k, w: 46, i: X.sus[2], n: [X.sus[0], X.sus[1]], h: 1, sn: e.id, xy: [330, 270] });
    if (X.bnk) {
      const b = X.bnk; BNK[k] = { i: b[0], cag: 2, sn: e.id, n: [b[1], b[2]], k: b[3], m: b[4], d: [b[5], b[6]], b: [b[7], b[8]] };
      if (typeof BYRS_HIZ !== 'undefined') BYRS_HIZ[k] = b[9];
    }
  });
  MUZE.push({ id: 'senlik', sn: 1, i: '🎉', n: ['Şenlik koleksiyonu', 'Festival collection'], b: ['uretim', 1.02], bd: ['üretim +%2', 'output +2%'],
    e: TK_OZEL.filter(function (e) { return SNL[e.id]; }).map(function (e) { const x = SNL[e.id].eser; return ['sn' + e.id, x[0], x[1], x[2]]; }) });
})();

/* ---------- durum ---------- */
function snl() { if (!S.snl || typeof S.snl !== 'object') S.snl = {}; const N = S.snl; N.r = N.r || {}; N.ef = N.ef || {}; N.jt = N.jt || 0; const a = tkAyNo(); if (!N.d || N.d.k !== a) N.d = { k: a }; return N; }
function snEt(id) { return TK_OZEL.find(function (e) { return e.id === id; }) || null; }
function snUnvan(rs) { const p = String(rs || '').split('.'), X = Object.prototype.hasOwnProperty.call(SNL, p[0]) ? SNL[p[0]] : null, y = +p[1]; return X && y > 2000 && y < 2200 ? kkL(X.un[0], X.un[1]) + ' ' + y : ''; }
function snRozet() { const N = S.snl; return N && N.rs && snUnvan(N.rs) ? snEt(N.rs.split('.')[0]).i : ''; }
function snEfekt() { const N = S.snl; return N && N.es && SNL[N.es] && (N.ef || {})[N.es] ? N.es : ''; }

/* ---------- hatıra verme ---------- */
// parça: eser, sus, kale, son (unvan + efekt + varsa binek). Metin ve verme ayrı: ödül listesi de aynı adları gösterir.
function snParcaMetin(id, p) {
  const e = snEt(id), X = SNL[id]; if (!e || !X) return '';
  if (p === 'eser') return X.eser[0] + ' ' + kkL(X.eser[1] + ' (müze eseri)', X.eser[2] + ' (museum artefact)');
  if (p === 'sus') return X.sus[2] + ' ' + kkL(X.sus[0] + ' (köy süsü)', X.sus[1] + ' (decoration)');
  if (p === 'kale') return '🏰 ' + kkL(X.kale[0] + ' (kale görünümü)', X.kale[1] + ' (castle look)');
  return e.i + ' “' + kkL(X.un[0], X.un[1]) + '” ' + kkL('unvanı', 'title') + ' · ' + X.ef[0] + ' ' + kkL(X.ef[1] + ' (kubbe ve ordu izi)', X.ef[2] + ' (dome and army trail)') + (X.bnk ? ' · ' + X.bnk[0] + ' ' + kkL(X.bnk[1] + ' (binek)', X.bnk[2] + ' (mount)') : '');
}
function snVer(id, p, yil) {
  const N = snl(), k = 'sn' + id, X = SNL[id]; if (!X) return; let tekrar = false;
  if (p === 'eser') { const M = muze().e, a = 'senlik.' + k; if (M[a]) tekrar = true; else { M[a] = Date.now(); if (!S.cantaY || typeof S.cantaY !== 'object') S.cantaY = {}; S.cantaY['_me.' + a] = 1; } }
  else if (p === 'sus') { const M = sus(); if (M.v[k]) tekrar = true; else { M.v[k] = 1; M.sn = k; } }
  else if (p === 'kale') { const K = kale(); if (K.a[k]) tekrar = true; else K.a[k] = 1; }
  else {
    const L = N.r[id] = N.r[id] || []; if (L.indexOf(yil) < 0) L.push(yil); N.rs = id + '.' + yil;
    if (N.ef[id]) tekrar = true; else { N.ef[id] = 1; N.es = id; }
    if (X.bnk && !bnk().h[k]) { bnk().h[k] = 1; if (!bnk().b) bnk().b = k; }
  }
  if (tekrar) N.jt += SN_JT_TEKRAR;
  try { klUygula(); susSahne(); susCiz(true); klCiz(true); bnCiz(true); muzeCiz(true); } catch (e) { }
}
function snVarMi(id, p) {
  const k = 'sn' + id;
  if (p === 'eser') return !!(S.muze && S.muze.e && S.muze.e['senlik.' + k]);
  if (p === 'sus') return !!(S.sus && S.sus.v && S.sus.v[k]);
  if (p === 'kale') return !!(S.kale && S.kale.a && S.kale.a[k]);
  return !!(S.snl && S.snl.ef && S.snl.ef[id]);
}

/* ---------- ayın yolu: yılda 24 küçük etkinlik ---------- */
// [simge, ad, ad (en), işler, ilk işin ödülü]
const SN_YOL = [
  ['🧭', 'Yeni Yıl Kararları', 'New Year Resolutions', ['bu', 'rc', 'xc'], 'in60'], ['🛷', 'Kızak Yolu', 'Sledge Road', ['xc', 'tc', 'bw'], 'yr50'],
  ['📚', 'Uzun Gecelerin Kitapları', 'Books of Long Nights', ['rc', 'bu', 'tc'], 'ar60'], ['🐺', 'Kurt Mevsimi', 'Wolf Season', ['kill', 'bw', 'tn'], 'eg60'],
  ['🌱', 'İlk Filizler', 'First Sprouts', ['bu', 'tc', 'xc'], 'snd120'], ['⚒️', 'Demirciler Günleri', 'Days of the Smiths', ['tn', 'rc', 'bw'], 'eg60'],
  ['🌧️', 'Yağmur Hazırlığı', 'Ready for Rain', ['bu', 'tn', 'rc'], 'in60'], ['🗺️', 'Yolların Açılışı', 'Opening of the Roads', ['xc', 'bw', 'tc'], 'yr50'],
  ['🏹', 'Okçular Buluşması', 'Archers’ Meet', ['tn', 'kill', 'xc'], 'eg60'], ['🐎', 'Ulak Günleri', 'Courier Days', ['tc', 'xc', 'bu'], 'yr50'],
  ['🧱', 'Ustaların Yazı', 'Builders’ Summer', ['bu', 'rc', 'tn'], 'in60'], ['⛺', 'Yaz Ordugâhı', 'Summer Camp', ['tn', 'bw', 'kill'], 'eg60'],
  ['⚓', 'Liman Günleri', 'Harbour Days', ['tc', 'bu', 'xc'], 'kese'], ['🦅', 'Kartal Bakışı', 'Eagle’s Eye', ['xc', 'kill', 'rc'], 'ar60'],
  ['🛡️', 'Kalkan Duvarı', 'Shield Wall', ['tn', 'bw', 'bu'], 'eg60'], ['🌠', 'Yıldız Gözlemi', 'Stargazing', ['rc', 'xc', 'tc'], 'ar60'],
  ['🍇', 'Bağ Bozumu', 'Grape Harvest', ['tc', 'bu', 'tn'], 'snd120'], ['📦', 'Ambar Sayımı', 'Granary Count', ['bu', 'tc', 'rc'], 'kese'],
  ['🍁', 'Kızıl Orman', 'Crimson Forest', ['xc', 'kill', 'bw'], 'yr50'], ['🎭', 'Gezgin Tiyatro', 'Travelling Theatre', ['tc', 'xc', 'bw'], 'kese'],
  ['🌫️', 'Sisli Sınırlar', 'Misty Borders', ['bw', 'xc', 'tn'], 'yr50'], ['🪵', 'Kış Odunu', 'Winter Wood', ['bu', 'tc', 'kill'], 'in60'],
  ['🔥', 'Ocak Başı', 'By the Hearth', ['rc', 'tn', 'bu'], 'ar60'], ['⚔️', 'Yılın Son Seferi', 'Last March of the Year', ['bw', 'kill', 'xc'], 'eg60']
];
const SN_IS = {
  bu: ['🔨', 'yükseltme bitir', 'finish upgrades', 12], rc: ['📚', 'araştırma bitir', 'finish research', 4],
  tn: ['🛡️', 'asker eğit', 'train soldiers', 1000, 1], bw: ['⚔️', 'savaş kazan', 'win battles', 10], kill: ['💀', 'düşman yen', 'defeat enemies', 1500, 1],
  tc: ['⚖️', 'takas yap', 'make trades', 4], xc: ['🔭', 'keşif yap', 'go scouting', 10]
};
const SN_YOL_ODUL = [null, { rel: 1, jt: 5 }, { toz: 10, jt: 10 }]; // ilk ödül etkinliğe göre: SN_YOL[4]
function snYolNo(t) { const d = new Date(t || Date.now()); return tkAyNo(d.getTime()) * 2 + (d.getDate() > 15 ? 1 : 0); }
function snYolTanim(k) { return SN_YOL[((k % 24) + 24) % 24]; }
function snYolAralik(k) { const y = Math.floor(k / 24), a = Math.floor(k % 24 / 2), g = k % 2; return [new Date(y, a, g ? 16 : 1), new Date(y, a + (g ? 1 : 0), g ? 0 : 15)]; }
function snYolBitis(k) { const s = snYolAralik(k)[1]; return new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1).getTime(); }
function snYolOdul(k, i) { if (i) return SN_YOL_ODUL[i]; const o = { esya: {} }; o.esya[snYolTanim(k)[4]] = 1; return o; }
function snSayac(f) { return f === 'xc' ? (S.xc || 0) : ((S.st && S.st[f]) || 0); }
// yeni dönem: işler başlarken sabitlenir (asker ve düşman hedefi krallığın o günkü boyuna göre)
function snYolBasla(k) {
  const kas = stg(S.lv) >= 2, sc = typeof dqScale === 'function' ? dqScale() : 1;
  const acik = function (f) { return f === 'tc' || f === 'xc' ? kas : f === 'rc' ? !!(S.lv && S.lv.univ) : true; };
  const L = snYolTanim(k)[3].filter(acik); ['bu', 'tn', 'bw', 'kill'].forEach(function (f) { if (L.length < 3 && L.indexOf(f) < 0) L.push(f); });
  return { k: k, i: L.map(function (f) { return { f: f, b: snSayac(f), h: Math.round(SN_IS[f][3] * (SN_IS[f][4] ? sc : 1)) }; }), s: {} };
}
function snYolIs(M) { return M.i.map(function (x) { const v = Math.max(0, snSayac(x.f) - x.b); return { f: x.f, h: x.h, v: v, ok: v >= x.h }; }); }
function snYolBiten(M) { return snYolIs(M).filter(function (x) { return x.ok; }).length; }

/* ---------- jeton ve dükkân ---------- */
function snAl(id) {
  const N = snl(), U = SN_DUK.find(function (x) { return x.id === id; }); if (!U) return;
  if ((N.d[id] || 0) >= U.lim) return toast(kkL('Bu ayki hakkın bitti', 'No more this month'));
  if (N.jt < U.c) return toast('🎟️ ' + kkL((U.c - N.jt) + ' jeton eksik', (U.c - N.jt) + ' tokens short'));
  N.jt -= U.c; N.d[id] = (N.d[id] || 0) + 1; const m = tkOdulMetin(U.o); tkOdulVer(U.o);
  try { sfx('coin'); } catch (e) { } toast('🎟️ ' + m); save(); render(); tkCiz();
}
function snSec(tur, v) {
  const N = snl();
  if (tur === 'rs') { const p = v.split('.'); N.rs = v && (N.r[p[0]] || []).indexOf(+p[1]) >= 0 ? v : ''; }
  else N.es = N.ef[v] ? v : '';
  try { sfx('tap'); } catch (e) { } save(); tkCiz();
  try { if (typeof window._kmkPvYaz === 'function') window._kmkPvYaz(); } catch (e) { } // öteki oyuncular da görsün
}

/* ---------- arayüz (takvim.js çağırır) ---------- */
function snResim(id, p) {
  const X = SNL[id], k = 'sn' + id, y = p === 'eser' ? 'ikon/me-' + k : p === 'sus' ? 'sus/' + k : p === 'kale' ? 'ikon/kl-' + k : 'binek/' + k, u = 'kucuk-krallik/' + y + '.webp';
  const emo = p === 'eser' ? X.eser[0] : p === 'sus' ? X.sus[2] : p === 'kale' ? '🏰' : X.bnk ? X.bnk[0] : X.ef[0];
  return (p !== 'son' || X.bnk) && kkResVar(u) ? '<img loading="lazy" src="' + u + '" alt="">' : '<span>' + emo + '</span>';
}
function snYolHtml() {
  const M = tk().m, D0 = snYolTanim(M.k), I = snYolIs(M), n = snYolBiten(M), kal = Math.max(1, Math.ceil((snYolBitis(M.k) - Date.now()) / 864e5));
  let h = '<h4>' + D0[0] + ' ' + kkEsc(kkL(D0[1], D0[2])) + ' <small>' + kkL('ayın yolu · ' + kal + ' gün kaldı', 'path of the month · ' + kal + (kal > 1 ? ' days' : ' day') + ' left') + '</small></h4>';
  h += '<div class="tkil">' + I.map(function (x) {
    const T = SN_IS[x.f], pc = Math.round(100 * Math.min(1, x.v / x.h));
    return '<div class="tki2' + (x.ok ? ' ok' : '') + '"><span class="tki">' + T[0] + '</span><span class="tkt"><b>' + fmt(x.h) + ' ' + kkEsc(kkL(T[1], T[2])) + '</b>' + (x.ok ? '' : '<i class="tkpb"><i style="width:' + pc + '%"></i></i>') + '</span><em>' + (x.ok ? '✓' : fmt(Math.min(x.v, x.h)) + '/' + fmt(x.h)) + '</em></div>';
  }).join('') + '</div>';
  return h + tkOdulListe([1, 2, 3], [0, 1, 2].map(function (i) { return snYolOdul(M.k, i); }), n, M.s, 'm', kkL(' iş', ' done'));
}
function snYolListe() {
  const k0 = snYolNo(), y = Math.floor(k0 / 24) * 24;
  return '<details class="snyl"><summary>' + kkL('Ayın yolu: yılın 24 küçük etkinliği', 'Path of the month: the year’s 24 small events') + '</summary><div class="tkpl">' + SN_YOL.map(function (D0, i) {
    const a = snYolAralik(y + i), f = function (d) { return tkTarih([d.getMonth() + 1, d.getDate()]); };
    return '<div class="tkp' + (y + i === k0 ? ' acik' : y + i < k0 ? ' gecti' : '') + '"><span class="tki">' + D0[0] + '</span><span class="tkt"><b>' + kkEsc(kkL(D0[1], D0[2])) + (typeof AV_YOL !== 'undefined' && AV_YOL.indexOf(i) >= 0 ? ' <small title="' + kkL('Haritada sandık çıkar', 'Chests appear on the map') + '">🗺️</small>' : '') + '</b><small>' + f(a[0]) + ' – ' + f(a[1]) + '</small></span></div>';
  }).join('') + '</div></details>';
}
function snDukHtml() {
  const N = snl();
  return '<h4>🎟️ ' + kkL('Şenlik dükkânı', 'Festival shop') + ' <small>' + fmt(N.jt) + kkL(' jeton', ' tokens') + '</small></h4><p class="eff tkn2">' + kkL('Şenlikte her ' + SN_JT_YILDIZ + ' 🎯 bir jeton verir; ayın yolundan da jeton gelir. Haklar her ay yenilenir, jetonun silinmez.', 'Every ' + SN_JT_YILDIZ + ' 🎯 during a festival gives one token, and the path of the month gives some too. Limits renew monthly; tokens never expire.') + '</p><div class="tkol">' + SN_DUK.map(function (U) {
    const n = N.d[U.id] || 0, bit = n >= U.lim, az = N.jt < U.c;
    return '<div class="tko"><b>🎟️ ' + U.c + '</b><span>' + kkEsc(tkOdulMetin(U.o)) + ' <small>' + n + '/' + U.lim + '</small></span>' + (bit ? '<em>✓</em>' : '<button class="sm" data-snd="' + U.id + '"' + (az ? ' disabled' : '') + '>' + kkL('Al', 'Get') + '</button>') + '</div>';
  }).join('') + '</div>';
}
function snHatiraHtml() {
  const N = snl(), P = [['eser', 100], ['sus', 250], ['kale', 400], ['son', 600]];
  let h = '<h4>' + kkL('Şenlik hatıraları', 'Festival keepsakes') + '</h4><div class="snht">' + TK_OZEL.map(function (e) {
    return '<div class="snhr"><b>' + tkOzIk(e) + ' ' + kkEsc(kkL(e.n[0], e.n[1])) + '</b><div>' + P.map(function (p) { const v = snVarMi(e.id, p[0]); return '<span class="' + (v ? 'var' : '') + '" title="' + kkEsc(snParcaMetin(e.id, p[0])) + '">' + snResim(e.id, p[0]) + '<small>' + (v ? '✓' : p[1] + '🎯') + '</small></span>'; }).join('') + '</div></div>';
  }).join('') + '</div>';
  const U = []; TK_OZEL.forEach(function (e) { (N.r[e.id] || []).forEach(function (y) { U.push([e.id + '.' + y, e.i]); }); });
  const E = TK_OZEL.filter(function (e) { return N.ef[e.id]; });
  const cip = function (t, v, s, yz) { return '<button type="button" class="sncp' + (s ? ' on' : '') + '" data-sns="' + t + ':' + v + '">' + yz + '</button>'; };
  if (U.length) h += '<p class="eff tkn2">' + kkL('Unvanın (haritada ve dünya sohbetinde görünür)', 'Your title (shown on the map and in world chat)') + '</p><div class="sncl">' + cip('rs', '', !N.rs, kkL('Yok', 'None')) + U.map(function (u) { return cip('rs', u[0], N.rs === u[0], u[1] + ' ' + kkEsc(snUnvan(u[0]))); }).join('') + '</div>';
  if (E.length) h += '<p class="eff tkn2">' + kkL('Kalkan kubbesi ve ordu izi', 'Shield dome and army trail') + '</p><div class="sncl">' + cip('es', '', !N.es, kkL('Sade', 'Plain')) + E.map(function (e) { const x = SNL[e.id].ef; return cip('es', e.id, N.es === e.id, x[0] + ' ' + kkEsc(kkL(x[1], x[2]))); }).join('') + '</div>';
  return h;
}
function snTikla(b) {
  if (b.dataset.snd) { snAl(b.dataset.snd); return true; }
  if (b.dataset.sns) { const i = b.dataset.sns.indexOf(':'); snSec(b.dataset.sns.slice(0, i), b.dataset.sns.slice(i + 1)); return true; }
  return false;
}

/* ---------- öteki oyuncular: kingdoms.pv.v = "1;kale;efekt;unvan;halk" ---------- */
function snPv() {
  let k = ''; try { if (S.kale && S.kale.s && S.kale.s !== 'tas' && S.kale.a[S.kale.s]) k = S.kale.s; } catch (e) { }
  const ef = snEfekt(), r = S.snl && S.snl.rs && snUnvan(S.snl.rs) ? S.snl.rs : '';
  const hl = typeof klHalkHarf === 'function' ? klHalkHarf() : ''; // 17.405: halkın kalesi
  return k || ef || r || hl ? '1;' + k + ';' + ef + ';' + r + (hl ? ';' + hl : '') : 1;
}
function snPvOku(pv) {
  const L = pv && typeof pv.v === 'string' ? pv.v.split(';') : [], var_ = function (O, k) { return k && Object.prototype.hasOwnProperty.call(O, k) ? k : ''; };
  return { k: var_(KL, L[1]), e: var_(SNL, L[2]), r: L[3] && snUnvan(L[3]) ? L[3] : '', h: typeof klHalkOku === 'function' ? klHalkOku(L[4]) : '' };
}
function snPvKisi(uid) { try { const u = window._oyhC().L.find(function (x) { return x.id === uid; }); return snPvOku(u && u.pv); } catch (e) { return snPvOku(null); } }

/* ---------- dünya sohbeti: rozet adın sonunda taşınır (yeni kural gerekmez) ---------- */
function snAdYaz(ad) { const r = snRozet(); return r ? String(ad).slice(0, 24 - r.length - 1) + ' ' + r : String(ad).slice(0, 24); }
function snAdAyir(ad) { ad = String(ad || ''); const e = TK_OZEL.find(function (x) { return ad.slice(-x.i.length - 1) === ' ' + x.i; }); return e ? { ad: ad.slice(0, -e.i.length - 1), rz: e.i } : { ad: ad, rz: '' }; }

/* ---------- harita efektleri ---------- */
const _snEmo = {};
function snEmoRes(id) { // emoji bir kez küçük tuvale çizilir; karede yalnız drawImage
  if (_snEmo[id]) return _snEmo[id];
  const cv = document.createElement('canvas'); cv.width = cv.height = 48; const c = cv.getContext('2d');
  c.font = '34px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SNL[id].ef[0], 24, 26);
  return (_snEmo[id] = cv);
}
// kubbenin içinde süzülen tanecikler + renkli taban halkası
function snKubbe(c, x, cy, r, ry, id, now) {
  if (!SNL[id]) return; const im = snEmoRes(id), dus = document.documentElement.classList.contains('kkGucDusuk'); if (dus) now = 0;
  c.save(); c.strokeStyle = 'rgba(' + SNL[id].rk + ',.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, cy, r, r * .36, 0, 0, Math.PI); c.stroke();
  c.beginPath(); c.ellipse(x, cy, r, ry, 0, Math.PI, 0); c.strokeStyle = 'rgba(' + SNL[id].rk + ',.55)'; c.lineWidth = 4; c.stroke();
  for (let k = 0; k < (dus ? 5 : 9); k++) {
    const t = (now / 5200 + k * .137) % 1, a = k * 2.4 + now / 4000, yy = cy - ry * (.92 - t * .9), gen = r * .8 * Math.sqrt(Math.max(0, 1 - Math.pow((cy - yy) / ry, 2)));
    c.globalAlpha = Math.min(1, Math.min(t, 1 - t) * 6); c.drawImage(im, x + Math.cos(a) * gen - 5, yy - 5, 10, 10);
  }
  c.restore();
}
// yürüyen ordunun arkasında kalan iz
function snIz(c, x, y, sol, id, now) {
  if (!SNL[id]) return; const im = snEmoRes(id), yon = sol ? 1 : -1;
  c.save();
  for (let k = 0; k < 6; k++) { const t = (now / 1600 + k / 6) % 1; c.globalAlpha = .95 * (1 - t); c.drawImage(im, x + yon * (14 + t * 34) - 5, y - 6 - Math.sin(t * 5 + k * 2) * 6, 10, 10); }
  c.restore();
}
function snInit() {
  const st = document.createElement('style');
  st.textContent = '.snht{display:grid;gap:6px}.snhr{border:1px solid var(--line);border-radius:10px;padding:6px 8px}.snhr>b{font-size:13px}.snhr>div{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px}.snhr span{min-width:0}.snhr>div>span{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:4px 2px;border-radius:8px;background:var(--bg);opacity:.55}.snhr>div>span.var{opacity:1;box-shadow:0 0 0 1px #c9a227 inset}.snhr>div>span>span{font-size:26px;line-height:40px}.snhr img{width:40px;height:40px;object-fit:contain}.snhr small{font-size:11px;color:var(--mute)}.snhr small img{width:13px;height:13px;vertical-align:-2px}' +
    '.sncl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0}.sncp{border:1px solid var(--line);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12.5px;padding:6px 10px;min-height:34px;cursor:pointer;box-shadow:none}.sncp.on{border-color:#c9a227;box-shadow:0 0 0 1px #c9a227}.snyl{margin:8px 0}.snyl summary{cursor:pointer;font-size:13.5px;font-weight:600;padding:6px 0}.skRz{margin-left:3px}';
  document.head.appendChild(st);
  // kendi ordularının izi
  if (typeof hbSefer === 'function') { const eski = hbSefer; hbSefer = function (c, m, x, y, a, b, now) { try { const e = m && m.ph !== 'work' && snEfekt(); if (e) snIz(c, x, y + 6, b[0] < a[0], e, now); } catch (h) { } return eski.apply(this, arguments); }; }
}
