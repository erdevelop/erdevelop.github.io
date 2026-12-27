/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Gök Diyarı (Erdal: "ikinci şehir yerine gök haritasını devreye alalım", "iki harita birlikte")
   Dünya haritasının üstünde ikinci harita: bulutların arasında uçan adalar ve oyuncunun Gök Kalesi (ikincisehir.js).
   İki haritada da zaman birlikte akar; Toprak / Gök düğmesiyle tek dokunuşta geçilir.
   · Ordu ortaktır: gök adasına giden birlik S.sefer'de kind 'gok' seferidir, evde savunma yapamaz, komutanı da başka sefere çıkamaz.
     Gök seferleri yeryüzündeki sefer hakkından yemez (sefSay saymaz); kendi sınırı Merkez seviyesine bağlıdır (gokSefMax).
   · Adalar: toz (saatlerce yıldız tozu toplanır), yuva (koruyucuyla savaş, toz ve hızlandırma), tapınak (4 saat, savaş büyüsü).
     Sv 1–2 baştan, Sv 3 / 4 / 5 Merkez 3 / 5 / 8 ile açılır. Boşalan ada bir süre sonra yeniden dolar.
   · Koruyucular haritadaki hayvanlar gibi can / vuruş / zırhla savaşır (hayDovus), güçleri oyuncunun ordusuna göre ölçeklenir.
     Gökte hava durumu yoktur, büyücüler ×1,25 vurur. Birlik %35 kayıpta geri çekilir, düşenlerin en az %85'i revire gider.
   · Giderken yemek yenir (yeryüzünden). Yıldız tozu (S.ytz) atölyede harcanır: güçlü savaş büyüsü, simya saati, inşaat harcı, gök binekleri.
   Kayıt: S.gok = { ad: { adaId: yeniden dolma zamanı }, yb: güçlendirilmiş büyü hakkı, sg: Yıldız saati günü }, S.ytz = yıldız tozu.
   Başka oyuncular gök haritasında görünmez (ilk sürüm); yeni sunucu kuralı yok.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar. gokInit icerikInit içinden çağrılır. */

const GOK_W = 2400, GOK_H = 2000, GOK_EV = [1200, 1000];
const GOK_TOZ = [0, 20, 35, 55, 80, 110], GOK_SAAT = [0, 2, 3, 4, 6, 8], GOK_YUVA = [0, 0, 25, 45, 70, 100];
const GOK_ORAN = [0, .3, .45, .6, .75, .9];              // tam yük için gereken asker (en büyük birliğe oranla)
const GOK_AC = [0, 1, 1, 3, 5, 8];                        // ada seviyesi → gereken Merkez seviyesi
const GOK_DOL = { toz: 12, yuva: 20, tapinak: 20 };       // boşalan ada kaç saatte dolar
const GOK_TAP_SA = 4, GOK_TAP_TOZ = 40, GOK_GERI = .35, GOK_YARALI = .85, GOK_BUYUCU = 1.25, GOK_TUR = 6;
const GOK_KAT = [0, 0, .4, .55, .85, 1], GOK_KAYIP = [0, 0, .08, .14, .2, .32]; // koruyucunun canı ve en güçlü birliğe verdireceği kayıp (test-bot/gok2.js)
const GOK_YAR = {
  kus: { i: '🐦', n: ['Fırtına kuşu', 'Storm bird'], z: .05, zy: ['arch', 1.8], yt: 'hucum', vk: .75 },
  grifon: { i: '🦅', n: ['Yaban grifonu', 'Wild griffin'], z: .1, zy: ['spear', 1.6], yt: 'pence', vk: .75 },
  dev: { i: '🌩️', n: ['Bulut devi', 'Cloud giant'], z: .25, zy: ['mage', 1.6], yt: 'ezme', vk: 1 },
  ejder: { i: '🐲', n: ['Yıldız ejderi', 'Star dragon'], z: .2, zy: ['cav', 1.7], yt: 'ofke', vk: .85 }
};
const GOK_TUR_AD = {
  toz: { ad: ['Toz adası', 'Dust island'], d: ['Birliğin yerleşir ve yıldız tozu toplar.', 'Your squad settles in and gathers stardust.'] },
  yuva: { ad: ['Yuva', 'Nest'], d: ['Koruyucuyu yenersen tozunu hemen alıp dönersin; çantana bir hızlandırma girer.', 'Beat the guardian to take its dust right away; a speed-up goes to your bag.'] },
  tapinak: { ad: ['Yıldız tapınağı', 'Star temple'], d: ['Birliğin 4 saat yazıtları okur, bir savaş büyüsüyle döner (yerin yoksa ' + GOK_TAP_TOZ + ' toz).', 'Your squad studies the inscriptions for 4 hours and returns with a battle spell (or ' + GOK_TAP_TOZ + ' dust if you have no room).'] }
};
// [id, x, y, tür, seviye, ad, İngilizce ad, koruyucu, rüzgâr yolu]
const GOK_ADA = [
  ['a1', 905, 900, 'toz', 1, 'Pamuk Adası', 'Cotton Isle'], ['a2', 1480, 860, 'toz', 1, 'Billur Adası', 'Crystal Isle'],
  ['a3', 990, 1235, 'toz', 1, 'Çiy Adası', 'Dew Isle'], ['a4', 1430, 1230, 'toz', 1, 'Tüy Adası', 'Feather Isle'],
  ['b1', 1190, 655, 'toz', 2, 'Şafak Adası', 'Dawn Isle'], ['b2', 665, 1090, 'yuva', 2, 'Kanat Kayası', 'Wing Rock', 'kus'],
  ['b3', 1735, 1060, 'toz', 2, 'Işıltı Adası', 'Glimmer Isle', null, 1], ['b4', 1215, 1450, 'yuva', 2, 'Tüy Yuvası', 'Feather Nest', 'kus'],
  ['b5', 1690, 700, 'tapinak', 2, 'Seher Tapınağı', 'Dawnlight Temple'],
  ['c1', 640, 690, 'toz', 3, 'Kehribar Adası', 'Amber Isle', 'grifon', 1], ['c2', 890, 450, 'yuva', 3, 'Grifon Tepesi', 'Griffin Peak', 'grifon'],
  ['c3', 1500, 440, 'toz', 3, 'Yankı Adası', 'Echo Isle', 'grifon'], ['c4', 1800, 1390, 'yuva', 3, 'Pençe Kayalığı', 'Talon Crag', 'grifon'],
  ['c5', 735, 1480, 'tapinak', 3, 'Rüzgâr Tapınağı', 'Wind Temple', 'grifon'],
  ['d1', 2030, 850, 'toz', 4, 'Gökkuşağı Adası', 'Rainbow Isle', 'dev'], ['d2', 355, 940, 'toz', 4, 'Kuyruklu Ada', 'Comet Isle', 'dev'],
  ['d3', 1480, 1680, 'yuva', 4, 'Gürleyen Kaya', 'Thunder Rock', 'dev', 1], ['d4', 1170, 235, 'tapinak', 4, 'Ay Tapınağı', 'Moon Temple', 'dev'],
  ['e1', 385, 400, 'toz', 5, 'Yıldızdöken', 'Starfall', 'ejder'], ['e2', 2020, 1700, 'toz', 5, 'Sonsuz Ada', 'Endless Isle', 'ejder'],
  ['e3', 2010, 330, 'yuva', 5, 'Ejder Tacı', 'Dragon Crown', 'ejder'], ['e4', 400, 1640, 'tapinak', 5, 'Güneş Tapınağı', 'Sun Temple', 'ejder']
].map(function (a) { return { id: a[0], x: a[1], y: a[2], t: a[3], lv: a[4], n: [a[5], a[6]], k: a[7] || null, rz: a[8] || 0 }; });

/* ---------- durum ---------- */
function gok() { if (!S.gok || typeof S.gok !== 'object') S.gok = {}; if (!S.gok.ad) S.gok.ad = {}; return S.gok; }
function gokAcik() { return typeof iseAcik === 'function' && iseAcik(); }
function gokAda(id) { return GOK_ADA.find(function (a) { return a.id === id; }) || null; }
function gokAdaAd(a) { return kkL(a.n[0], a.n[1]); }
function gokSefler() { return (S.sefer || []).filter(function (m) { return m.kind === 'gok'; }); }
function gokSefMax(mv) { const l = mv == null ? iseLv('m') : mv; return l < 1 ? 0 : l >= 9 ? 3 : l >= 4 ? 2 : 1; }
function gokSefer(id) { return gokSefler().find(function (m) { return m.target === id; }) || null; }
function gokBekle(a) { return Math.max(0, (gok().ad[a.id] || 0) - Date.now()); }
function gokKilitli(a) { return iseLv('m') < GOK_AC[a.lv]; }
// Merkez kartında seviyenin gökteki karşılığı
function gokMerkezYazi(l) { let e = 1; for (let i = 1; i <= 5; i++) if (l >= GOK_AC[i]) e = i; return kkL(' · Sv ' + e + ' adalar · ' + gokSefMax(l) + ' birlik · toz +%' + 2 * l, ' · Lv ' + e + ' islands · ' + gokSefMax(l) + (gokSefMax(l) > 1 ? ' squads' : ' squad') + ' · dust +' + 2 * l + '%'); }
function gokGor() { const m = document.getElementById('gokM'); return !!m && !m.classList.contains('hide'); }
function gokToz(n) { S.ytz = Math.max(0, Math.round((S.ytz || 0) + n)); }

/* ---------- koruyucu ve savaş ---------- */
// en güçlü birliğin komutan katkısı (güç / komutansız güç); hangi birlik seçili olursa olsun aynı
function gokKomOran() {
  let v = 0, o = 1; const T = otkVeri();
  for (let i = 0; i < OTK_N; i++) { const A = otkBirlik(i); if (otkTop(A) < 1) continue; const g = otkGucK(i, A, otkKomlar(T[i]).slice(0, Math.max(1, otkYer()))); if (g.v > v && g.v0 > 0) { v = g.v; o = g.v / g.v0; } }
  return Math.max(1, o);
}
// koruyucu en güçlü birliğe göre ölçeklenir (seçilen birliğe göre değişmez); komutanlar geliştikçe savaş biraz kolaylaşır (üs .9)
function gokHv(a) {
  if (!a.k) return null;
  const Y = GOK_YAR[a.k], k0 = window._kahAktif, t0 = window._takCarp; window._kahAktif = []; window._takCarp = null;
  try {
    const T = ['inf', 'spear', 'arch', 'cav'], o = dcOlcek(), cm = (1 + vb()) * savCarpan() * Math.pow(gokKomOran(), .9); let at = 0, hp = 0;
    T.forEach(function (k) { at += AT[k] * tW(k) / T.length; hp += HP[k] * tA(k) / T.length; });
    at *= o * (1 + kkEgitBon(S.lv.tatk)) * cm * (1 - Y.z); hp *= o * (1 + kkEgitBon(S.lv.tdef)) * cm;
    const can = Math.max(10, Math.round(at * GOK_TUR * GOK_KAT[a.lv]));
    return { t: 'gk-' + a.k, i: Y.i, n: Y.n, lv: a.lv, can0: can, can: can, vur: Math.max(1, Math.round(hp * GOK_KAYIP[a.lv] / GOK_TUR / GOK_KAT[a.lv] * Y.vk)), z: Y.z, zy: Y.zy, yt: Y.yt };
  } finally { window._kahAktif = k0; window._takCarp = t0; }
}
function gokDovus(A, hv) {
  const oA = mA, oH = hA, g0 = window._gokSavas; window._gokSavas = 1;
  try { const cm = (1 + vb()) * savCarpan(); mA = (1 + kkEgitBon(S.lv.tatk)) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * cm; return hayDovus(Object.assign({}, A), hv, GOK_GERI); }
  finally { mA = oA; hA = oH; window._gokSavas = g0; }
}
function gokTahmin(tk, A, hv) {
  const s = otkBaglam(tk, A, function () { return gokDovus(A, hv); }), k = 1 - kkTot(s.A) / Math.max(1, kkTot(A));
  return { win: s.win, kayip: k, r: s.win ? (k < .1 ? ['kolay kazanırsın', 'easy win', 'ok'] : ['kazanırsın', 'you win', 'ok']) : s.can < hv.can * .3 ? ['çok zorlu', 'very hard', 'zor'] : ['kaybedersin', 'you lose', 'zor'] };
}

/* ---------- ödül, süre, bedel ---------- */
function gokMistik(kahs) { let n = 0; (kahs || []).forEach(function (id) { const d = typeof komkDef === 'function' ? komkDef(String(id).replace(/^k_/, '')) : null; if (d && d.m) n++; }); return Math.min(3, n); }
function gokTozCarp(kahs) { return (1 + .02 * iseLv('m')) * (1 + .1 * gokMistik(kahs)); }
function gokYuk(a, A) { if (a.t !== 'toz') return 1; let e = 0; for (const k in A) e += (A[k] || 0) * (k === 'mage' ? 1.5 : 1); return Math.min(1, e / Math.max(1, GOK_ORAN[a.lv] * dcOlcek())); }
function gokKazanc(a, A, kahs) { return a.t === 'tapinak' ? 0 : Math.max(1, Math.round((a.t === 'toz' ? GOK_TOZ : GOK_YUVA)[a.lv] * gokYuk(a, A) * gokTozCarp(kahs))); }
function gokYol(a, kahs) {
  const d = Math.hypot(a.x - GOK_EV[0], a.y - GOK_EV[1]), kh = (kahs || []).map(kahBul).filter(Boolean);
  let s = (120 + d * 1.15) * (a.rz ? .5 : 1) * kkSeferMul(); try { s *= kahHiz(kh); } catch (e) { }
  return Math.max(60, Math.round(s));
}
function gokYemek(a) { let f = 0, c = 1e9; try { f = prod(S.lv).f || 0; c = cap(S.lv); } catch (e) { } return Math.max(100, Math.min(Math.round(c * .1), Math.round(f * 600 * a.lv))); }

/* ---------- gönderme ve varış ---------- */
let _gkTk = null, _gkSec = null;
function gokBirlik() { if (_gkTk != null && otkHazir(_gkTk)) return _gkTk; let b = null, n = 0; for (let i = 0; i < OTK_N; i++) { const t = otkHazir(i) ? kkTot(otkEvde(i)) : 0; if (t > n) { n = t; b = i; } } return b; }
function gokEngel(a, tk) {
  if (!iseVar()) return kkL('Önce Gök Kalesi’ni kur', 'Found the Sky Castle first');
  if (gokKilitli(a)) return kkL('Merkez Sv ' + GOK_AC[a.lv] + ' ister', 'Needs City hall Lv ' + GOK_AC[a.lv]);
  if (gokSefer(a.id)) return kkL('Birliğin zaten yolda', 'Your squad is already on its way');
  if (gokBekle(a) > 0) return kkL('Ada henüz dolmadı', 'The island has not refilled yet');
  if (gokSefler().length >= gokSefMax()) return kkL('Gökte aynı anda ' + gokSefMax() + ' birlik olabilir', 'Only ' + gokSefMax() + ' squad' + (gokSefMax() > 1 ? 's' : '') + ' can be in the sky at once');
  if (tk == null) return kkL('Evde hazır birlik yok', 'No squad is ready at home');
  return '';
}
function gokGonder(id) {
  const a = gokAda(id), tk = gokBirlik(); if (!a) return; const en = gokEngel(a, tk); if (en) return toast(en);
  const f = gokYemek(a); if ((S.f || 0) < f) return toast(kkL(fmt(Math.ceil(f - S.f)) + ' yemek eksik', fmt(Math.ceil(f - S.f)) + ' food short'));
  const A = otkEvde(tk), kahs = otkKahs(tk); if (kkTot(A) < 1) return toast(kkL('Birliğin askerleri evde değil', 'The squad’s troops are not home'));
  const now = Date.now(), dur = gokYol(a, kahs) * 1000, k = KXY();
  if (!Array.isArray(S.sefer)) S.sefer = [];
  S.f -= f; for (const u in A) S.ar[u] = (S.ar[u] || 0) - A[u];
  S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'gok', target: id, tk: tk, res: false, kah: kahs[0], kahs: kahs.length ? kahs : undefined, A: A, A0: Object.assign({}, A), hv: gokHv(a) || undefined, x: k[0], y: k[1], t0: now, t1: now + dur, ph: 'go' });
  try { if (typeof kdmAyir === 'function') kdmAyir(); } catch (e) { }
  _gkTk = null; toast('⛵ ' + kkL('Birlik göğe çıktı: ', 'Squad took to the sky: ') + gokAdaAd(a) + kkL(' · varış ', ' · arrives in ') + tm(dur / 1000)); try { sfx('tap'); } catch (e) { }
  save(); render(); gokKartCiz(true);
}
// seferCoz1 yerine: varış anında savaş ve yük (kkIcOnce komutanları, kademe.js kademeleri kurmuştur)
function gokVaris(m) {
  const a = gokAda(m.target), t = m.t1; if (!a) return;
  const kahs = kahSeferIds(m), dol = GOK_DOL[a.t] * 36e5;
  if (m.hv) {
    const hv = m.hv, A = Object.assign({}, m.A), r0 = kkRap0(), eski = window.kkCap; let s, c; window.kkCap = {};
    try { s = gokDovus(A, hv); } finally { c = window.kkCap; window.kkCap = eski; }
    const yp = Math.max(GOK_YARALI, woundFrac()), sag = {}; let dd = 0;
    for (const k in A) { const n = A[k] || 0, r = Math.min(n, Math.round(s.A[k] || 0)); if (n > r) { const ls = n - r, wd = revirAl(k, Math.floor(ls * yp)); dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } } if (r > 0) sag[k] = r; }
    m.A = sag; S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
    if (s.win) S.st.bw = (S.st.bw || 0) + 1; else S.st.bl = (S.st.bl || 0) + 1;
    if (s.win && a.t === 'yuva') { const e = a.lv >= 4 ? ['in60', 'ar60', 'eg60'] : ['in15', 'ar15', 'eg15']; try { cantaEkle(e[Math.floor(Math.random() * e.length)], 1, gokAdaAd(a)); } catch (x) { } }
    try { if (c && c.A0) kkSavasBitti(m, c, '☁️ ' + gokAdaAd(a), { r0: r0, yer: 'gok', xy: null, kah: kahs }); } catch (e) { console.error('gok', e); }
    if (!s.win) return;
    gok().yen = (gok().yen || 0) + 1;
  }
  const amt = gokKazanc(a, m.A, kahs);
  if (a.t === 'yuva') { m.loot = { r: 'ytz', amt: amt }; gok().ad[a.id] = t + dol; return; }
  m.loot = { r: 'ytz', amt: amt }; m.work = (a.t === 'toz' ? GOK_SAAT[a.lv] : GOK_TAP_SA) * 36e5; if (a.t === 'tapinak') m.gb = 1;
  gok().ad[a.id] = t + m.work + dol;
}
function gokBuyuVer() {
  let L = []; try { const M = sim(), st = svbStok(); L = SVB.filter(function (B) { return M.lv >= B.lv && (st[B.id] || 0) + svbKazanda(B.id) < SVB_MAX; }); } catch (e) { }
  if (!L.length) { gokToz(GOK_TAP_TOZ); return '+' + GOK_TAP_TOZ + ' ' + kkL('yıldız tozu', 'stardust'); }
  const B = L[Math.floor(Math.random() * L.length)]; svbHazir(B.id); return svbAd(B.id);
}
// seferTick sonrası: dönen gök birlikleri
function gokDondu(m) {
  const a = gokAda(m.target); if (!a) return; let ne = m.loot && m.loot.amt > 0 ? '+' + fmt(m.loot.amt) + ' ' + kkL('yıldız tozu', 'stardust') : '';
  if (m.gb && !m.geri) ne = gokBuyuVer();
  if (!ne) return;
  const y = '☁️ ' + kkL('Gökten dönüş: ', 'Back from the sky: ') + gokAdaAd(a) + ' · ' + ne;
  if (m.gb && !m.geri) try { if (kkOlay(y) === 'live') toast(y); } catch (e) { }
  if (m.loot && m.loot.amt > 0) gok().top = (gok().top || 0) + m.loot.amt;
  try { postaEkle('savas', y, '', { ik: '✨' }); } catch (e) { }
}
function gokSar() {
  if (seferTick._gok) return;
  const s0 = seferCoz1; seferCoz1 = function (m) { return m && m.kind === 'gok' ? gokVaris(m) : s0.apply(this, arguments); };
  const p0 = seferPos; seferPos = function (kind) { return kind === 'gok' ? KXY() : p0.apply(this, arguments); };
  const a0 = seferAd; seferAd = function (m) { if (m && m.kind === 'gok') { const a = gokAda(m.target); return '☁️ ' + (a ? gokAdaAd(a) : kkL('Gök Diyarı', 'Sky Realm')); } return a0.apply(this, arguments); };
  // yeryüzü haritası (çizim, mini harita, sis, dokunma) gök seferini görmez: çok uzakta sayılır
  const x0 = kkSeferXY; kkSeferXY = function (m) { return m && m.kind === 'gok' ? [1e9, 1e9, [1e9, 1e9], [1e9, 1e9]] : x0.apply(this, arguments); };
  const o0 = kkSeferOdak; kkSeferOdak = function (id) { const m = (S.sefer || []).find(function (x) { return x.id === id; }); if (m && m.kind === 'gok') { gokAc(m.target); return; } return o0.apply(this, arguments); };
  const n0 = sefSay; sefSay = function () { return n0.apply(this, arguments) - gokSefler().length; };
  const t0 = seferTick; seferTick = function () {
    const G = typeof S !== 'undefined' && S ? gokSefler() : [], r = t0.apply(this, arguments);
    if (G.length) { let d = 0; G.forEach(function (m) { if (S.sefer.indexOf(m) < 0) { d = 1; if (m.ph === 'back') gokDondu(m); } }); if (d) { save(); gokKartCiz(true); } }
    return r;
  }; seferTick._gok = 1;
  // erken geri çağırınca ada, harcanan süre kadar boşalır
  const c0 = window.kkGeriCagir; if (typeof c0 === 'function') window.kkGeriCagir = function (id) {
    const m = (S.sefer || []).find(function (x) { return x.id === id; }), a = m && m.kind === 'gok' && m.ph === 'work' ? gokAda(m.target) : null;
    if (a) { const f = Math.max(0, Math.min(1, (Date.now() - m.t0) / Math.max(1, m.t1 - m.t0))); gok().ad[a.id] = Date.now() + Math.round(GOK_DOL[a.t] * 36e5 * f); }
    const r = c0.apply(this, arguments); if (m && m.kind === 'gok') gokKartCiz(true); return r;
  };
  // gökte hava yok, büyücü güçlü
  const h0 = hvU; hvU = function (a) { return window._gokSavas ? (a === 'mage' ? GOK_BUYUCU : 1) : h0.apply(this, arguments); };
  // Pegasus: yol süresi (yer ve gök)
  const k0 = kkSeferMul; kkSeferMul = function () { return k0.apply(this, arguments) * (typeof bnBuf === 'function' ? bnBuf('hiz') : 1); };
}

/* ---------- Yıldız atölyesi ---------- */
const GOK_UR = {
  svy: { ik: 'gk-svy', p: 60, n: ['Yıldızlı büyü', 'Starlit spell'], d: ['Bir sonraki savaş büyün yarı yarıya daha güçlü olur (en çok 3 tane saklanır).', 'Your next battle spell is half again as strong (keep up to 3).'] },
  saat: { ik: 'gk-saat', p: 90, n: ['Yıldız saati', 'Star clock'], d: ['Simya kulesindeki büyülerin bekleme süreleri sıfırlanır. Günde bir kez.', 'Resets the cooldowns of your Alchemy tower spells. Once a day.'] },
  harc: { ik: 'gk-harc', p: 50, n: ['Yıldız harcı', 'Star mortar'], d: ['En uzun süren inşaatının kalan süresi dörtte bir kısalır (en çok 8 saat).', 'Your longest construction loses a quarter of its remaining time (up to 8 hours).'] }
};
function gokGun() { return new Date().toDateString(); }
function gokIsUzun() { let b = null; try { ORDER.forEach(function (k) { if (S.up[k] && kkIsKat(k) === 'insa' && S.up[k] - Date.now() > 6e4 && (!b || S.up[k] > S.up[b])) b = k; }); } catch (e) { } return b; }
function gokHarcMs(k) { return Math.min(8 * 36e5, (S.up[k] - Date.now()) / 4); }
function gokUrEngel(id) {
  if (id === 'svy') { if ((gok().yb || 0) >= 3) return kkL('3 tane hazır', '3 are ready'); if (!(sim().lv >= SVB[0].lv)) return kkL('Simya kulesi Sv ' + SVB[0].lv + ' ister', 'Needs Alchemy tower Lv ' + SVB[0].lv); }
  if (id === 'saat') { if (gok().sg === gokGun()) return kkL('Bugün kullanıldı', 'Used today'); const b = sim().b || {}; if (!Object.keys(b).some(function (k) { return b[k] > Date.now(); })) return kkL('Bekleyen büyün yok', 'No spell is on cooldown'); }
  if (id === 'harc' && !gokIsUzun()) return kkL('Süren inşaat yok', 'Nothing is under construction');
  return '';
}
function gokUrAl(id) {
  const X = GOK_UR[id]; if (!X || gokUrEngel(id) || (S.ytz || 0) < X.p) return;
  gokToz(-X.p); let y = '';
  if (id === 'svy') { gok().yb = (gok().yb || 0) + 1; y = kkL('Bir sonraki savaş büyün ×1,5 güçlü', 'Your next battle spell is ×1.5 stronger'); }
  if (id === 'saat') { gok().sg = gokGun(); const b = sim().b; for (const k in b) b[k] = 0; y = kkL('Simya büyülerin yeniden hazır', 'Your alchemy spells are ready again'); }
  if (id === 'harc') { const k = gokIsUzun(), ms = gokHarcMs(k); S.up[k] -= ms; y = kkT(D[k].n) + ' −' + tm(ms / 1000); }
  try { sfx('win'); } catch (e) { } toast('✨ ' + y); save(); render(); gokAtolyeYaz();
}
function gokFiyat(p) { const az = p - (S.ytz || 0); return '<span class="gkp' + (az > 0 ? ' lack' : '') + '"><img src="kucuk-krallik/gok-diyari/toz.webp" alt=""> ' + fmt(p) + (az > 0 ? ' <small>' + kkL(fmt(az) + ' eksik', fmt(az) + ' short') + '</small>' : '') + '</span>'; }
function gokAtolyeHtml() {
  let h = '<p class="gkbak"><img src="kucuk-krallik/gok-diyari/toz.webp" alt=""><b>' + fmt(Math.floor(S.ytz || 0)) + '</b> <small>' + kkL('yıldız tozu · gök adalarından gelir', 'stardust · comes from the sky islands') + '</small></p><div class="gkur">';
  Object.keys(GOK_UR).forEach(function (id) {
    const X = GOK_UR[id], en = gokUrEngel(id), k = id === 'harc' ? gokIsUzun() : null;
    h += '<div class="gkuk"><img loading="lazy" src="kucuk-krallik/ikon/' + X.ik + '.webp" alt=""><div><b>' + kkL(X.n[0], X.n[1]) + (id === 'svy' && gok().yb ? ' <em>×' + gok().yb + '</em>' : '') + '</b><small>' + kkL(X.d[0], X.d[1]) + '</small>' + (k ? '<small class="gkne">🔨 ' + kkEsc(kkT(D[k].n)) + ' −' + tm(gokHarcMs(k) / 1000) + '</small>' : '') + gokFiyat(X.p) + '</div><button class="sm" data-gkal="' + id + '"' + (en || (S.ytz || 0) < X.p ? ' disabled' : '') + '>' + (en ? en : kkL('Al', 'Get')) + '</button></div>';
  });
  Object.keys(BNK).filter(function (id) { return BNK[id].gk; }).forEach(function (id) {
    const B = BNK[id], lv = bnk().h[id] || 0;
    h += '<div class="gkuk"><img loading="lazy" src="kucuk-krallik/binek/' + id + '.webp" alt=""><div><b>' + kkL(B.n[0], B.n[1]) + (lv ? ' <em>' + kkL('Sv ', 'Lv ') + lv + '</em>' : '') + '</b><small>' + kkL('Gök bineği: Sv ' + BNK_MAX + '’da ' + B.d[0] + ' ', 'Sky mount: ' + B.d[1] + ' at Lv ' + BNK_MAX + ' ') + bnYuzde(B.m) + '</small>' + (lv ? '' : gokFiyat(B.gk)) + '</div>' +
      (lv ? '<button class="sm g" data-gkbn="1">' + kkL('Binekler', 'Mounts') + '</button>' : '<button class="sm" data-gkba="' + id + '"' + ((S.ytz || 0) < B.gk ? ' disabled' : '') + '>' + kkL('Al', 'Get') + '</button>') + '</div>';
  });
  return h + '</div>';
}
function gokAtolyeYaz() { const e = document.getElementById('gkAt'); if (e) e.innerHTML = gokAtolyeHtml(); gokKartCiz(true); try { iseCiz(true); } catch (x) { } }
function gokAtolyeAc() {
  kkMAc('✨ ' + kkL('Yıldız atölyesi', 'Star workshop'), '<div id="gkAt">' + gokAtolyeHtml() + '</div>', function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.gkal) return gokUrAl(b.dataset.gkal);
    if (b.dataset.gkba) { bnEvcil(b.dataset.gkba); return gokAtolyeYaz(); }
    if (b.dataset.gkbn) { kkMKapat(); iseKapat(); gokKapat(); try { hudSekme('l'); } catch (x) { } setTimeout(function () { const el = $('bnv'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 400); }
  });
}

/* ---------- pencere ---------- */
const GK = { x: GOK_EV[0], y: GOK_EV[1], z: .62, W: 0, H: 0, dpr: 1, im: {}, raf: 0, son: 0, pan: null };
function gokIm(ad) { let i = GK.im[ad]; if (!i) { i = GK.im[ad] = new Image(); i.src = 'kucuk-krallik/gok-diyari/' + ad + '.webp'; } return i.complete && i.naturalWidth ? i : null; }
function gokKur() {
  let m = document.getElementById('gokM'); if (m) return m;
  m = document.createElement('div'); m.id = 'gokM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', kkL('Gök Diyarı', 'Sky Realm'));
  m.innerHTML = '<canvas id="gokC"></canvas>' +
    '<div class="gkUst"><button type="button" class="gkCip" data-gk="atolye"><img src="kucuk-krallik/gok-diyari/toz.webp" alt=""><b id="gkToz"></b><span>' + kkL('Atölye', 'Workshop') + '</span></button><button type="button" class="gkCip" data-gk="kale"><b id="gkSay"></b></button><button type="button" class="gkY" data-gk="x" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
    '<div class="gkSol" id="gkSol"></div>' +
    '<div class="gkSag" id="gkSag"><button type="button" class="gkTp" data-gk="toprak"><img src="kucuk-krallik/ikon/u-harita.webp" alt=""><span>' + kkL('Toprak', 'Ground') + '</span></button><button type="button" class="gkY" data-gk="ev" aria-label="' + kkL('Gök Kalesi’ne dön', 'Back to the Sky Castle') + '"><img src="kucuk-krallik/gok-diyari/kale.webp" alt=""></button><div class="gkZm"><button type="button" data-gk="arti" aria-label="' + kkL('Yakınlaş', 'Zoom in') + '">+</button><button type="button" data-gk="eksi" aria-label="' + kkL('Uzaklaş', 'Zoom out') + '">−</button></div></div>' +
    '<div class="gkK hide" id="gkK"></div>';
  document.body.appendChild(m); m.addEventListener('click', gokTik); gokBagla(m.querySelector('canvas'));
  window.addEventListener('resize', function () { if (gokGor()) gokBoy(); });
  return m;
}
function gokTik(e) {
  const o = e.target.closest('[data-otksf]'); if (o) { gokKapat(); return; } // Birlikler ekranına ordutakim.js götürür
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.gk) {
    if (d.gk === 'x') return gokKapat();
    if (d.gk === 'toprak') return gokToprak();
    if (d.gk === 'atolye') return gokAtolyeAc();
    if (d.gk === 'kale' || d.gk === 'ev') return gokSecim('kale', true);
    if (d.gk === 'gir') return iseAc();
    if (d.gk === 'kapat') return gokSecim(null);
    if (d.gk === 'arti') return gokZoom(GK.z * 1.3); if (d.gk === 'eksi') return gokZoom(GK.z / 1.3);
  }
  if (d.gkm) return gokSecim(d.gkm, true);
  if (d.asb != null) { _gkTk = +d.asb; try { sfx('tap'); } catch (x) { } return gokKartCiz(true); }
  if (d.gkg) return gokGonder(d.gkg);
  if (d.isekur) return iseKur();
}
function gokBoy() {
  const c = document.getElementById('gokC'); if (!c) return; GK.W = c.clientWidth; GK.H = c.clientHeight; GK.dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = Math.round(GK.W * GK.dpr); c.height = Math.round(GK.H * GK.dpr); gokSinir();
}
function gokEnAz() { return Math.max(.26, Math.min(.5, Math.max(GK.W / GOK_W, GK.H / GOK_H * .8))); }
function gokSinir() { GK.z = Math.max(gokEnAz(), Math.min(1.5, GK.z)); GK.x = Math.max(200, Math.min(GOK_W - 200, GK.x)); GK.y = Math.max(150, Math.min(GOK_H - 100, GK.y)); }
function gokZoom(z, sx, sy) {
  if (sx == null) { sx = GK.W / 2; sy = GK.H / 2; } const wx = GK.x + (sx - GK.W / 2) / GK.z, wy = GK.y + (sy - GK.H / 2) / GK.z;
  GK.z = Math.max(gokEnAz(), Math.min(1.5, z)); GK.x = wx - (sx - GK.W / 2) / GK.z; GK.y = wy - (sy - GK.H / 2) / GK.z; gokSinir();
}
function gokBagla(c) {
  const P = {}; let hrk = 0, d0 = 0, z0 = 1;
  const orta = function () { const k = Object.keys(P).map(function (i) { return P[i]; }); return { x: (k[0].x + k[1].x) / 2, y: (k[0].y + k[1].y) / 2, d: Math.hypot(k[0].x - k[1].x, k[0].y - k[1].y) }; };
  c.addEventListener('pointerdown', function (e) { try { c.setPointerCapture(e.pointerId); } catch (x) { } if (!Object.keys(P).length) hrk = 0; P[e.pointerId] = { x: e.offsetX, y: e.offsetY }; GK.pan = null; if (Object.keys(P).length === 2) { d0 = orta().d; z0 = GK.z; hrk = 99; } });
  c.addEventListener('pointermove', function (e) {
    const p = P[e.pointerId]; if (!p) return; const dx = e.offsetX - p.x, dy = e.offsetY - p.y, n = Object.keys(P).length; p.x = e.offsetX; p.y = e.offsetY;
    if (n === 1) { hrk += Math.abs(dx) + Math.abs(dy); if (hrk > 7) { GK.x -= dx / GK.z; GK.y -= dy / GK.z; gokSinir(); } }
    else if (n === 2) { const o = orta(); GK.x -= dx / 2 / GK.z; GK.y -= dy / 2 / GK.z; gokZoom(z0 * o.d / Math.max(20, d0), o.x, o.y); }
  });
  const bit = function (e) { const p = P[e.pointerId]; if (!p) return; delete P[e.pointerId]; if (e.type === 'pointerup' && hrk <= 7 && !Object.keys(P).length) gokDokun(p.x, p.y); };
  c.addEventListener('pointerup', bit); c.addEventListener('pointercancel', bit);
  c.addEventListener('wheel', function (e) { e.preventDefault(); GK.pan = null; gokZoom(GK.z * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 33 : 1) * .0012), e.offsetX, e.offsetY); }, { passive: false });
}
function gokDokun(sx, sy) {
  const wx = GK.x + (sx - GK.W / 2) / GK.z, wy = GK.y + (sy - GK.H / 2) / GK.z; let b = null, bd = Math.max(85, 42 / GK.z);
  gokSefler().forEach(function (m) { if (m.ph === 'work') return; const p = gokGemi(m, Date.now()), d = Math.hypot(wx - p[0], wy - p[1]); if (d < Math.max(40, 26 / GK.z)) b = m.target; });
  if (!b) { const L = GOK_ADA.concat([{ id: 'kale', x: GOK_EV[0], y: GOK_EV[1], kl: 1 }]); L.forEach(function (a) { const d = Math.hypot(wx - a.x, (wy - a.y - 12) * .9) - (a.kl ? 45 : 0); if (d < bd) { bd = d; b = a.id; } }); }
  try { if (b) sfx('tap'); } catch (e) { } gokSecim(b);
}
function gokSecim(id, odak) {
  if (_gkSec !== id) _gkTk = null; _gkSec = id; gokKartCiz(true);
  const k = document.getElementById('gkK'); if (k) k.scrollTop = 0;
  if (id) { // seçilen yer kartın üstünde kalan alana ortalanır
    const a = id === 'kale' ? { x: GOK_EV[0], y: GOK_EV[1] } : gokAda(id), kh = k && !k.classList.contains('hide') ? k.offsetHeight + 12 : 0, z = odak ? Math.max(GK.z, .7) : GK.z;
    GK.pan = { x0: GK.x, y0: GK.y, z0: GK.z, x1: a.x, y1: a.y + Math.max(0, kh - 40) / 2 / z, z1: z, t: performance.now() };
  }
}
function gokAc(sec) {
  if (!gokAcik()) return toast(kkL('🔒 Gök Diyarı Hanedanlık çağında (Ana bina Sv 30) açılır', '🔒 The Sky Realm opens in the Dynasty age (Main hall Lv 30)'));
  if (window.mapOpen && typeof mapKapa === 'function') mapKapa();
  try { kkMKapat(); iseKapat(); } catch (e) { }
  const m = gokKur(), yeni = !gokGor(); m.classList.remove('hide'); window.gokOpen = true; document.body.style.overflow = 'hidden';
  if (yeni) { gokBoy(); if (!GK.ilk) { GK.ilk = 1; GK.z = window.innerWidth < 700 ? .62 : .85; gokSinir(); } if (!GK.raf) GK.raf = requestAnimationFrame(gokDon); }
  if (gokAda(sec)) gokSecim(sec, true); else if (!iseVar()) gokSecim('kale'); else if (yeni) gokSecim(null);
}
function gokKapat() { const m = document.getElementById('gokM'); if (!m || !gokGor()) return; m.classList.add('hide'); if (window.kkGtCek) kkGtCek('gokM'); window.gokOpen = false; document.body.style.overflow = ''; _gkSec = null; try { render(); } catch (e) { } }
// bulutun içinden öbür haritaya
function gokGecis(f) {
  if (typeof kzgAnim !== 'function' || typeof kzgBulut !== 'function') return f();
  kzgAnim(240, function (q) { kzgBulut(q); }, function () { try { f(); } catch (e) { console.error('gok', e); } kzgAnim(420, function (q) { kzgBulut(1 - q); }, function () { kzgBulut(0); }); });
}
function gokToprak() { try { sfx('tap'); } catch (e) { } gokGecis(function () { gokKapat(); mapAc(); }); }
function gokCik() { if (!gokAcik()) return gokAc(); try { sfx('tap'); } catch (e) { } gokGecis(function () { gokAc(); }); }

/* ---------- alt kart ve sol liste ---------- */
function gokSn(t) { return '<b class="gksn" data-gkt="' + Math.round(t) + '"></b>'; }
function gokSaYaz() { const now = Date.now(); document.querySelectorAll('#gokM .gksn').forEach(function (e) { const t = tm(Math.max(0, Math.ceil((+e.dataset.gkt - now) / 1000))); if (e.textContent !== t) e.textContent = t; }); }
function gokPh(m) { return m.ph === 'go' ? kkL('varış', 'arrives in') : m.ph === 'work' ? (m.gb ? kkL('okuyor', 'studying') : kkL('topluyor', 'gathering')) : kkL('dönüş', 'home in'); }
function gokTozS(n) { return '<span class="gkp"><img src="kucuk-krallik/gok-diyari/toz.webp" alt=""> ' + fmt(n) + '</span>'; }
function gokKartHtml(id) {
  const kp = '<button type="button" class="gkX" data-gk="kapat" aria-label="' + kkL('Kapat', 'Close') + '">✕</button>';
  if (id === 'kale') {
    const I = ise(), bas = function (im, ad, alt) { return kp + '<div class="gkB"><img src="kucuk-krallik/gok-diyari/' + im + '.webp" alt=""><div><h3>' + ad + '</h3><small>' + alt + '</small></div></div>'; };
    if (!I) return bas('kapi', kkL('Gök kapısı', 'Sky gate'), kkL('Gök Diyarı’nın girişi', 'The entrance to the Sky Realm')) + iseKurHtml();
    if (I.kur) return bas('kapi', kkL('Gök Kalesi kuruluyor', 'Founding the Sky Castle'), kkL('Kervanın varışı: ', 'Caravan arrives in ') + gokSn(I.kur.t1));
    const n = gokSefler().length, mx = gokSefMax(), J = I.is;
    return bas('kale', kkL('Gök Kalesi', 'Sky Castle'), kkL('Merkez Sv ', 'City hall Lv ') + iseLv('m') + ' · ' + kkL('gökte ' + n + '/' + mx + ' birlik', n + '/' + mx + ' squads in the sky')) +
      (J ? '<p class="eff">🔨 ' + kkEsc(iseAd(J.k)) + kkL(' → Sv ', ' → Lv ') + (iseLv(J.k) + 1) + (I.dur ? ' ⏸' : ' · ' + tm(Math.ceil((J.T - J.p) / 60) * 60)) + '</p>' : '<p class="eff">🔨 ' + kkL('İnşaat boşta', 'No building in progress') + '</p>') +
      '<div class="gkBt"><button type="button" class="g" data-gk="atolye">✨ ' + kkL('Yıldız atölyesi', 'Star workshop') + '</button><button type="button" data-gk="gir">🏰 ' + kkL('Kaleye gir', 'Enter castle') + '</button></div>';
  }
  const a = gokAda(id), T = GOK_TUR_AD[a.t], m = gokSefer(id), bek = gokBekle(a), kil = gokKilitli(a);
  let h = kp + '<div class="gkB"><img src="kucuk-krallik/gok-diyari/ada-' + (a.t === 'toz' ? (a.lv > 2 ? 'toz2' : 'toz1') : a.t) + '.webp" alt=""><div><h3>' + kkEsc(gokAdaAd(a)) + '</h3><small>' + kkL(T.ad[0], T.ad[1]) + ' · ' + kkL('Sv ', 'Lv ') + a.lv + (a.rz ? ' · 🌬️ ' + kkL('rüzgâr yolu, yol yarıya iner', 'wind route, half the travel') : '') + '</small></div></div>';
  if (m) {
    const od = m.loot ? (m.gb ? kkL('Savaş büyüsü getirecek', 'Will bring a battle spell') : gokTozS(m.loot.amt)) : m.ph === 'back' ? kkL('eli boş dönüyor', 'returning empty-handed') : '';
    return h + '<p class="eff gkDr">⛵ ' + kkEsc(otkAd(m.tk)) + ' · ' + fmt(kkTot(m.A)) + kkL(' asker', ' soldiers') + ' · ' + gokPh(m) + ' ' + gokSn(m.t1) + '</p>' + (od ? '<p class="eff">' + od + '</p>' : '') +
      '<div class="gkBt gkYr">' + (typeof kkYrBtn === 'function' ? kkYrBtn(m) : '') + kkGeriBtn(m) + '</div>' + (m.ph === 'work' ? '<p class="eff"><small>' + (m.gb ? kkL('Erken geri çağırırsan büyü gelmez.', 'If recalled early, no spell comes back.') : kkL('Erken geri çağırırsan o ana kadar topladığını getirir.', 'If recalled early, it brings what it has gathered so far.')) + '</small></p>' : '');
  }
  const tk = gokBirlik(), A = tk == null ? {} : otkEvde(tk), kahs = tk == null ? [] : otkKahs(tk), n = kkTot(A), hv = gokHv(a), T0 = a.t === 'toz' ? GOK_TOZ[a.lv] : GOK_YUVA[a.lv], C = gokTozCarp(kahs);
  h += '<p class="eff">' + kkL(T.d[0], T.d[1]) + '</p><p class="eff gkO">' + (a.t === 'tapinak' ? '📜 ' + kkL('Savaş büyüsü', 'Battle spell') : gokTozS(Math.round(T0 * C))) + (a.t === 'toz' ? ' <span>⏱ ' + kkL(GOK_SAAT[a.lv] + ' saat', GOK_SAAT[a.lv] + ' hours') + '</span>' : a.t === 'tapinak' ? ' <span>⏱ ' + kkL(GOK_TAP_SA + ' saat', GOK_TAP_SA + ' hours') + '</span>' : ' <span>🎒 ' + kkL('hızlandırma', 'speed-up') + '</span>') + '</p>';
  if (hv) h += '<div class="gkYa"><img src="kucuk-krallik/gok-diyari/yar-' + a.k + '.webp" alt=""><div><b>' + kkL(hv.n[0], hv.n[1]) + '</b>' + hayStatHtml(hv, true) + '</div></div>';
  if (kil) return h + '<p class="eff gkKi">🔒 ' + kkL('Gök Kalesi’nin Merkez binası Sv ' + GOK_AC[a.lv] + ' olunca açılır.', 'Opens when the Sky Castle’s City hall reaches Lv ' + GOK_AC[a.lv] + '.') + '</p>' + (iseVar() ? '<div class="gkBt"><button type="button" data-gk="gir">🏰 ' + kkL('Kaleye gir', 'Enter castle') + '</button></div>' : '<div class="gkBt"><button type="button" data-gk="ev">🏰 ' + kkL('Önce Gök Kalesi’ni kur', 'Found the Sky Castle first') + '</button></div>');
  if (bek > 0) return h + '<p class="eff gkKi">⏳ ' + kkL('Ada boşaldı, yeniden dolmasına: ', 'The island is spent, refills in: ') + gokSn(gok().ad[a.id]) + '</p>';
  if (typeof otkTakimVar === 'function') h += '<div class="otkts">' + otkKartlar(tk) + '</div>';
  const f = gokYemek(a), az = f - (S.f || 0), en = gokEngel(a, tk), yuk = gokYuk(a, A);
  if (n >= 1) {
    if (hv) { const t = gokTahmin(tk, A, hv); h += '<p class="eff gkTh ' + t.r[2] + '">⚔️ ' + kkL('Tahmin: ', 'Estimate: ') + '<b>' + kkL(t.r[0], t.r[1]) + '</b> · ' + kkL('kayıp ~%' + Math.round(t.kayip * 100), 'losses ~' + Math.round(t.kayip * 100) + '%') + '</p>'; }
    if (a.t === 'toz' && yuk < .995) h += '<p class="eff lack">' + kkL('Bu birlik adanın %' + Math.round(yuk * 100) + '’ini taşır: ', 'This squad can carry ' + Math.round(yuk * 100) + '%: ') + gokTozS(gokKazanc(a, A, kahs)) + '</p>';
    if (gokMistik(kahs)) h += '<p class="eff"><small>🔮 ' + kkL('Mistik komutan: toz +%' + 10 * gokMistik(kahs), 'Mystic commander: dust +' + 10 * gokMistik(kahs) + '%') + '</small></p>';
  }
  let P = 0; try { P = prod(S.lv).f || 0; } catch (e) { }
  h += '<p class="eff gkBe"><span class="iseK' + (az > 0 ? ' lack' : '') + '"><i class="ic f"></i> ' + fmt(f) + '</span><span>⛵ ' + tm(gokYol(a, kahs)) + '</span></p>' + (az > 0 ? '<p class="eff lack">' + kkL(fmt(Math.ceil(az)) + ' yemek eksik', fmt(Math.ceil(az)) + ' food short') + (P > 0 ? kkL(' · yaklaşık ' + Math.max(1, Math.ceil(az / P / 60)) + ' dk sonra yeter', ' · about ' + Math.max(1, Math.ceil(az / P / 60)) + ' min to go') : '') + '</p>' : '');
  return h + '<div class="gkBt"><button type="button" data-gkg="' + a.id + '"' + (en || az > 0 || n < 1 ? ' disabled' : '') + '>' + (en ? en : '⛵ ' + kkL('Birliği gönder', 'Send squad')) + '</button></div>';
}
let _gkT = 0;
function gokKartCiz(zorla) {
  if (!gokGor()) return; const now = Date.now(), k = document.getElementById('gkK');
  const yaz = function (id, h) { const e = document.getElementById(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  yaz('gkToz', fmt(Math.floor(S.ytz || 0))); yaz('gkSay', '⛵ ' + gokSefler().length + '/' + gokSefMax());
  yaz('gkSol', gokSefler().map(function (m) { const a = gokAda(m.target); return a ? '<button type="button" class="gkM' + (_gkSec === a.id ? ' on' : '') + '" data-gkm="' + a.id + '">' + (m.ph === 'go' ? '⛵' : m.ph === 'work' ? (m.gb ? '📜' : '✨') : '📦') + ' ' + kkEsc(gokAdaAd(a)) + ' · ' + gokPh(m) + ' ' + gokSn(m.t1) + '</button>' : ''; }).join(''));
  // kart: durum değişince hemen, yoksa 10 saniyede bir (dokunurken düğme değişmesin)
  const m = _gkSec && _gkSec !== 'kale' ? gokSefer(_gkSec) : null, a = _gkSec && _gkSec !== 'kale' ? gokAda(_gkSec) : null;
  const im = _gkSec + '|' + (m ? m.id + m.ph + m.t1 : '') + '|' + (a ? gokBekle(a) > 0 : JSON.stringify([!!ise(), ise() && ise().kur, iseLv('m')])) + '|' + (window._kgcOnay ? 1 : 0);
  if (zorla || im !== GK.imza || now - _gkT > 10000) {
    GK.imza = im; _gkT = now; const h = _gkSec ? gokKartHtml(_gkSec) : ''; k.classList.toggle('hide', !h);
    if (k._h !== h) { const y = k.scrollTop, o = k.querySelector('.otkts'), x = o ? o.scrollLeft : 0; k._h = h; k.innerHTML = h; k.scrollTop = y; const o2 = k.querySelector('.otkts'); if (o2) o2.scrollLeft = x; }
    document.getElementById('gkSag').style.bottom = (h && GK.W < 760 ? k.offsetHeight + 20 : 14) + 'px';
    document.getElementById('gkSag').classList.toggle('kis', !!h && GK.W < 760);
  }
  gokSaYaz();
}

/* ---------- çizim ---------- */
function gokGemi(m, now) {
  const a = gokAda(m.target), f = Math.max(0, Math.min(1, (now - m.t0) / Math.max(1, m.t1 - m.t0))), q = m.ph === 'go' ? f : m.ph === 'work' ? 1 : 1 - f;
  if (!a) return GOK_EV; const x = GOK_EV[0] + (a.x - GOK_EV[0]) * q, y = GOK_EV[1] + (a.y - GOK_EV[1]) * q - Math.sin(q * Math.PI) * 46;
  return m.ph === 'work' ? [a.x + 78, a.y - 26] : [x, y];
}
const GOK_SUS = [[520, 520, 1, 90], [1370, 640, 2, 70], [780, 760, 2, 64], [1580, 1000, 1, 72], [560, 1310, 2, 92], [1900, 1180, 1, 84], [1010, 1610, 1, 88], [1720, 1560, 2, 86], [1330, 330, 1, 80], [2180, 1240, 2, 96], [220, 700, 1, 92], [1760, 480, 2, 74], [230, 1290, 1, 88], [1260, 1820, 2, 96], [700, 220, 2, 90], [1650, 180, 1, 84]];
const GOK_BUL = []; (function () { let s = 7; const r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 26; i++) GOK_BUL.push([r() * GOK_W, r() * GOK_H, 150 + r() * 210, 5 + r() * 9, .28 + r() * .34, i % 3 ? 0 : 1]); })();
function gokPuf() { // tek bulut kümesi, bir kez çizilir
  if (GK.puf) return GK.puf; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  [[60, 78, 40], [100, 58, 48], [146, 62, 46], [192, 80, 38], [126, 86, 46]].forEach(function (b) { const g = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); g.addColorStop(0, 'rgba(255,253,247,.85)'); g.addColorStop(.55, 'rgba(250,250,250,.4)'); g.addColorStop(1, 'rgba(245,248,252,0)'); x.fillStyle = g; x.fillRect(b[0] - b[2], b[1] - b[2], b[2] * 2, b[2] * 2); });
  return GK.puf = c;
}
function gokDon(t) {
  GK.raf = 0; if (!gokGor()) return; GK.raf = requestAnimationFrame(gokDon);
  if (document.hidden || t - GK.son < 30) return; GK.son = t;
  const ust = document.getElementById('iseM'); if (ust && !ust.classList.contains('hide')) return; // kale ekranı üstteyken çizme
  try { gokCiz(t / 1000); } catch (e) { if (!GK.hata) { GK.hata = 1; console.error('gok', e); } }
}
function gokCiz(t) {
  const cv = document.getElementById('gokC'), c = cv.getContext('2d'), W = GK.W, H = GK.H, now = Date.now(); if (!W || !H) return gokBoy();
  if (GK.pan) { const p = GK.pan, k = Math.min(1, (performance.now() - p.t) / 420), q = 1 - Math.pow(1 - k, 3); GK.z = p.z0 + (p.z1 - p.z0) * q; GK.x = p.x0 + (p.x1 - p.x0) * q; GK.y = p.y0 + (p.y1 - p.y0) * q; if (k >= 1) GK.pan = null; }
  const z = GK.z, ex = function (x) { return (x - GK.x) * z + W / 2; }, ey = function (y) { return (y - GK.y) * z + H / 2; };
  c.setTransform(GK.dpr, 0, 0, GK.dpr, 0, 0);
  // gökyüzü: uzakta, yavaş kayar
  const bg = gokIm('gok'); if (bg) { const s = Math.max(W, H) * 1.35, px = (GK.x / GOK_W - .5) * (s - W) * .9, py = (GK.y / GOK_H - .5) * (s - H) * .9; c.drawImage(bg, (W - s) / 2 - px, (H - s) / 2 - py, s, s); } else { c.fillStyle = '#9fc0d6'; c.fillRect(0, 0, W, H); }
  c.fillStyle = 'rgba(34,66,112,.3)'; c.fillRect(0, 0, W, H);
  const puf = gokPuf(), bulut = function (on) { GOK_BUL.forEach(function (b) { if (b[5] !== on) return; const w = b[2] * (on ? 1.5 : 1.1) * z, x = ex((b[0] + t * b[3]) % (GOK_W + 500) - 250), y = ey(b[1]); if (x + w < 0 || x - w > W || y + w < 0 || y - w > H) return; c.globalAlpha = b[4] * (on ? .55 : .8); c.drawImage(puf, x - w, y - w / 2, w * 2, w); }); c.globalAlpha = 1; };
  bulut(0);
  const res = function (ad, x, y, w, a, ters) { const i = gokIm(ad), X = ex(x), Y = ey(y), s = w * z; if (!i || X + s < 0 || X - s > W || Y + s < 0 || Y - s > H) return; if (a != null) c.globalAlpha = a; if (ters) { c.save(); c.translate(X, Y); c.scale(-1, 1); c.drawImage(i, -s / 2, -s / 2, s, s); c.restore(); } else c.drawImage(i, X - s / 2, Y - s / 2, s, s); c.globalAlpha = 1; };
  GOK_SUS.forEach(function (d, i) { res('ada-sus' + d[2], d[0], d[1] + Math.sin(t * .5 + i * 1.7) * 5, d[3], .8); });
  // rüzgâr yolları
  c.lineCap = 'round';
  GOK_ADA.forEach(function (a) {
    if (!a.rz) return; const dx = a.x - GOK_EV[0], dy = a.y - GOK_EV[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (let i = 0; i < 9; i++) { const f = ((i / 9 + t * .06) % 1), o = Math.sin(i * 2.4) * 22, x = GOK_EV[0] + dx * f + nx * o, y = GOK_EV[1] + dy * f + ny * o, u = 34 / L; c.strokeStyle = 'rgba(255,255,255,' + (.5 * Math.sin(f * Math.PI)).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(ex(x), ey(y)); c.lineTo(ex(x + dx * u), ey(y + dy * u)); c.stroke(); }
  });
  // seferlerin yolu
  const G = gokSefler();
  G.forEach(function (m) { const a = gokAda(m.target); if (!a || m.ph === 'work') return; c.save(); c.setLineDash([7, 8]); c.lineDashOffset = (m.ph === 'go' ? -1 : 1) * t * 22; c.strokeStyle = m.ph === 'go' ? 'rgba(255,240,200,.95)' : 'rgba(190,235,255,.95)'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20, x = ex(GOK_EV[0] + (a.x - GOK_EV[0]) * q), y = ey(GOK_EV[1] + (a.y - GOK_EV[1]) * q - Math.sin(q * Math.PI) * 46); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); });
  // adalar ve kale (arkadan öne)
  const I = ise(), YZ = [], var0 = iseVar();
  GOK_ADA.concat([{ id: 'kale', x: GOK_EV[0], y: GOK_EV[1], kl: 1 }]).sort(function (a, b) { return a.y - b.y; }).forEach(function (a, i) {
    const sal = Math.sin(t * .8 + a.x) * 5, sec = _gkSec === a.id;
    if (sec) { const X = ex(a.x), Y = ey(a.y + (a.kl ? 60 : 30)), r = (a.kl ? 150 : 92) * z * (1 + .03 * Math.sin(t * 4)); c.strokeStyle = '#ffe08a'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y, r, r * .5, 0, 0, 6.3); c.stroke(); c.fillStyle = 'rgba(255,224,138,.2)'; c.fill(); }
    if (a.kl) {
      if (I && I.kur) { res('kapi', a.x, a.y + sal, 200); const f = Math.max(0, Math.min(1, (now - I.kur.t0) / Math.max(1, I.kur.t1 - I.kur.t0))); res('gemi', a.x - 260 * (1 - f), a.y + 210 * (1 - f) + 20, 90); }
      else res(I ? 'kale' : 'kapi', a.x, a.y + sal, I ? 280 : 210);
      YZ.push({ x: a.x, y: a.y + (I ? 128 : 100), a: I ? kkL('Gök Kalesi', 'Sky Castle') : kkL('Gök kapısı', 'Sky gate'), b: I && I.kur ? '⏳ ' + tm(Math.max(0, (I.kur.t1 - now) / 1000)) : I ? kkL('Sv ', 'Lv ') + iseLv('m') : '', on: 1 }); return;
    }
    const kil = gokKilitli(a), bek = gokBekle(a), m = G.find(function (x) { return x.target === a.id; }), bos = !m && bek > 0, w = 128 + a.lv * 12;
    res(a.t === 'toz' ? (a.lv > 2 ? 'ada-toz2' : 'ada-toz1') : 'ada-' + a.t, a.x, a.y + sal, w, kil ? .5 : bos ? .62 : 1);
    if (a.k && !kil && !bos && !(m && m.ph !== 'go')) res('yar-' + a.k, a.x + (a.t === 'yuva' ? 0 : 34), a.y + sal - w * .27, 62 + a.lv * 5);
    YZ.push({ x: a.x, y: a.y + w * .47, a: gokAdaAd(a), kil: kil, b: kil ? '🔒 ' + kkL('Merkez ', 'Hall ') + GOK_AC[a.lv] : m && m.ph === 'work' ? (m.gb ? '📜 ' : '✨ ') + tm(Math.max(0, (m.t1 - now) / 1000)) : bos ? '⏳ ' + tm(bek / 1000) : kkL('Sv ', 'Lv ') + a.lv, on: !kil && !bos && var0 });
  });
  G.forEach(function (m, i) { const p = gokGemi(m, now), a = gokAda(m.target); if (!a) return; const sola = (a.x < GOK_EV[0]) !== (m.ph === 'back'); res('gemi', p[0], p[1] + Math.sin(t * 1.6 + i) * 4, m.ph === 'work' ? 66 : 92, 1, !sola); if (m.ph !== 'work') YZ.push({ x: p[0], y: p[1] + 48, a: '', b: tm(Math.max(0, (m.t1 - now) / 1000)), on: 1 }); });
  bulut(1);
  // yazılar ekran boyutunda
  c.textAlign = 'center'; c.textBaseline = 'middle';
  YZ.forEach(function (y) {
    const X = ex(y.x), Y = ey(y.y); if (X < -80 || X > W + 80 || Y < -30 || Y > H + 30) return;
    const ad = y.a && (z > .5 || y.on && z > .42) ? y.a : '', s = ad ? 12 : 11; c.font = '800 ' + s + 'px Nunito,system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';
    const w1 = ad ? c.measureText(ad).width : 0, w2 = y.b ? c.measureText(y.b).width : 0, w = w1 + w2 + (w1 && w2 ? 6 : 0) + 14, h = 20;
    c.globalAlpha = y.kil ? .75 : 1; c.fillStyle = 'rgba(24,20,17,.78)'; c.beginPath(); c.roundRect ? c.roundRect(X - w / 2, Y - h / 2, w, h, 10) : c.rect(X - w / 2, Y - h / 2, w, h); c.fill();
    c.textAlign = 'left'; if (ad) { c.fillStyle = '#f8efdd'; c.fillText(ad, X - w / 2 + 7, Y + .5); } if (y.b) { c.fillStyle = '#f5d27a'; c.fillText(y.b, X + w / 2 - 7 - w2, Y + .5); } c.textAlign = 'center'; c.globalAlpha = 1;
  });
}

function gokInit() {
  gokSar();
  const st = document.createElement('style'), cip = 'border:1px solid rgba(255,236,200,.2)!important;background:rgba(24,20,17,.84)!important;color:#f8efdd!important;box-shadow:0 2px 10px rgba(0,0,0,.28)!important;text-shadow:none!important;margin:0;min-width:0!important;';
  st.textContent = '#gokM{position:fixed;inset:0;z-index:180;overflow:hidden;background:#9fc0d6;font-family:Nunito,system-ui,sans-serif}#gokM.hide,#gokM .hide{display:none!important}#gokC{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}' +
    '#gokM .gkUst{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));display:flex;gap:8px;pointer-events:none}#gokM .gkUst>*{pointer-events:auto}#gokM .gkUst .gkY{margin-left:auto}' +
    '#gokM .gkCip{' + cip + 'display:flex;align-items:center;gap:6px;height:44px;min-height:0!important;padding:0 14px 0 8px!important;border-radius:22px!important;font-size:15px}#gokM .gkCip img{width:30px;height:30px;object-fit:contain}#gokM .gkCip b{color:#f5d27a;font-variant-numeric:tabular-nums}#gokM .gkCip[data-gk=kale]{padding-left:14px!important}#gokM .gkCip span{font-size:13px;font-weight:700;opacity:.9}' +
    '#gokM .gkY{' + cip + 'width:44px;height:44px;min-height:0!important;padding:0!important;border-radius:50%!important;display:grid;place-items:center;font-size:17px;flex:none}#gokM .gkY img{width:32px;height:32px;object-fit:contain}' +
    '#gokM .gkSol{position:absolute;top:calc(62px + env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;max-width:calc(100% - 20px)}#gokM .gkM{' + cip + 'border-radius:16px!important;min-height:32px!important;padding:5px 12px!important;font-size:13px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gokM .gkM b{color:#f5d27a}#gokM .gkM.on{border-color:#f5d27a!important}' +
    '#gokM .gkSag{position:absolute;right:max(10px,env(safe-area-inset-right,0px));bottom:14px;margin-bottom:env(safe-area-inset-bottom,0px);display:flex;flex-direction:column;align-items:flex-end;gap:8px}#gokM .gkSag.kis .gkZm{display:none}#gokM .gkTp,#mapFull #hrSag #mapGok{' + cip + 'display:flex;align-items:center;gap:6px;width:auto;height:44px;min-height:0!important;padding:0 14px 0 7px!important;border-radius:22px!important;font:800 14px Nunito,system-ui,sans-serif}#gokM .gkTp img,#mapGok img{width:32px;height:32px;object-fit:contain}#mapFull #hrSag #mapGok[hidden]{display:none}#mapFull #hrSag:has(#mapGok:not([hidden])){align-items:flex-end}' +
    '#gokM .gkZm{display:flex;flex-direction:column;border:1px solid rgba(255,236,200,.2);border-radius:22px;overflow:hidden;background:rgba(24,20,17,.84)}#gokM .gkZm button{width:44px;height:44px;min-width:0!important;min-height:0!important;padding:0!important;margin:0;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#f8efdd!important;font-size:22px}#gokM .gkZm button+button{border-top:1px solid rgba(255,236,200,.2)!important}' +
    '#gokM .gkK{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));max-width:440px;margin:0 auto;max-height:min(58vh,560px);overflow-y:auto;box-sizing:border-box;padding:12px 14px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);box-shadow:0 8px 28px rgba(0,0,0,.4)}@media(min-width:760px){#gokM .gkK{left:88px;right:auto;width:420px;max-height:calc(100vh - 140px)}}' +
    '#gokM .gkK .eff{margin:7px 0 0}#gokM .gkB{display:flex;align-items:center;gap:10px;padding-right:36px}#gokM .gkB img{width:58px;height:58px;object-fit:contain;flex:none}#gokM .gkB h3{margin:0;font-size:17px}#gokM .gkB small{color:var(--mute);font-size:12.5px}#gokM .gkX{position:absolute;right:8px;top:8px;width:34px;height:34px;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%!important;z-index:1}' +
    '.gkp{display:inline-flex;align-items:center;gap:4px;font-weight:800;white-space:nowrap}.gkp img{width:24px;height:24px;object-fit:contain}.gkp.lack,.gkp.lack small{color:#B5543C}#gokM .gkO,#gokM .gkBe{display:flex;align-items:center;gap:14px;font-weight:700}#gokM .lack{color:#B5543C}' +
    '.gkuk>button:disabled{font-size:10.5px!important;padding:6px 3px!important}' +
    '#gokM .gkYa{display:flex;gap:10px;align-items:flex-start;margin-top:8px;padding:8px;border:1px solid var(--line);border-radius:12px;font-size:12.5px}#gokM .gkYa>img{width:62px;height:62px;object-fit:contain;flex:none}#gokM .gkYa>div>b:first-child{display:block;font-size:14px}#gokM .gkYa>div{min-width:0}' +
    '#gokM .otkts{margin-top:8px}#gokM .gkTh.ok b{color:#3C8A5A}#gokM .gkTh.zor b{color:#B5543C}#gokM .gkKi{padding:9px 11px;border-radius:12px;background:color-mix(in srgb,var(--line) 55%,transparent);font-weight:700}' +
    '#gokM .gkBt{display:flex;gap:8px;position:sticky;bottom:-12px;margin:10px -14px -12px;padding:8px 14px 12px;background:var(--card)}#gokM .gkBt>button{flex:1;margin:0}#gokM .gkK>button[data-isekur]{width:100%;margin:10px 0 0}#gokM .gkYr{justify-content:flex-start}#gokM .gkYr>button{flex:none;min-height:40px;min-width:56px;padding:6px 14px}' +
    '#gokM:has(.gkK:not(.hide)) .kkAltGeri{display:none!important}' +
    '.gkbak{display:flex;align-items:center;gap:6px;margin:0 0 10px}.gkbak img{width:40px;height:40px;object-fit:contain}.gkbak b{font-size:21px}.gkbak small{color:var(--mute)}.gkur{display:grid;gap:8px}.gkuk{display:flex;align-items:center;gap:10px;padding:9px;border:1px solid var(--line);border-radius:14px}.gkuk>img{width:58px;height:58px;object-fit:contain;flex:none}.gkuk>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.gkuk em{font-style:normal;color:var(--mute);font-size:12px}.gkuk small{font-size:12px;color:var(--mute);line-height:1.35}.gkuk .gkp{font-size:14px}.gkuk>button{flex:none;max-width:96px;white-space:normal;line-height:1.2}' +
    '@media(max-width:350px){#gokM .gkCip span{display:none}.gkuk>img{width:46px;height:46px}.gkuk>button{max-width:76px;padding:7px 8px!important;font-size:12px}}';
  document.head.appendChild(st);
  setInterval(function () { try { gokKartCiz(false); } catch (e) { } }, 500);
}
