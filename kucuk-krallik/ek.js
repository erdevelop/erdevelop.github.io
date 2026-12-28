/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · ek sistemler
   Hava durumu, komutan yetenekleri, lordlarla diplomasi, sefer tekrarı ve sırası,
   köy sahnesine dokunma ve iskele, iş sırası kartı, "sen yokken" olayları.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. Oyun hazır olunca kkInit() çağrılır. */

var kkBoot = Date.now() + 7000;          // açılıştan sonraki bu süre "sen yokken" sayılır
var kkSahneBekleyen = null;              // sekme gizliyken biten savaş sahnesi
/* 17.194: yeni oyun (Baştan başla, sürüm sıfırlaması ya da hiç kaydı olmayan ilk açılış) "sen yokken" penceresi göstermez;
   açılıştaki hediye/keşif olayları özete yazılmaz (hediye çantaya ve postaya yine gider). Ana betikteki load() da işaretler. */
var kkYeniOyun = false;
/* 17.254: işaret kayıtta (S.yeni, fresh() koyar). Önceden localStorage 'kk-yeni' ilk yüklemede siliniyordu; 17.250 kendiliğinden
   yenilemesi (eksik betik) ikinci yüklemeyi yaptığında işaret gitmiş oluyor, pencere yine çıkıyordu. Açılış penceresi bitince silinir. */
try { localStorage.removeItem('kk-yeni'); } catch (e) { }
setTimeout(function () { try { if (typeof S !== 'undefined' && S && S.yeni && window.kkAcildi && !window._kkSaveDur) { delete S.yeni; if (typeof save === 'function') save(); } } catch (e) { } }, 9000);

function kkEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* dil: İngilizce seçiliyse ikinci metin */
function kkL(tr, en) { return window.erDil && erDil.lang === 'en' ? en : tr; }
// 17.216: sayıya Türkçe bulunma eki: kkDe(10) → "10’da", kkDe(5) → "5’te" (son okunan sözcüğe göre)
function kkDe(n) { n = Math.abs(Math.floor(+n || 0)); const b = ['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'], o = ['', 'da', 'de', 'da', 'ta', 'de', 'ta', 'te', 'de', 'da']; const e = n % 10 ? b[n % 10] : n % 100 ? o[(n % 100) / 10] : n === 0 ? 'da' : n % 1e6 ? 'de' : 'da'; return n + '’' + e; }
function kkT(s) {
  if (!window.erDil || s == null) return s; s = String(s); const r = erDil.tr(s);
  return erDil.lang === 'en' && KK_ESKI_RE.test(r) ? kkEskiCevir(r) : r;
}
/* 17.393: Türkçe oynanırken kayda yazılmış rapor ve posta satırları (sözlükte birebir karşılığı olmayanlar) İngilizcede kelime kelime çevrilir */
const KK_ESKI = [[/^Baskın: (.+)$/, function (_, a) { return 'Raid: ' + erDil.tr(a); }], [/^Misilleme: (.+)$/, function (_, a) { return 'Retaliation: ' + erDil.tr(a); }],
  [/Baskın püskürtüldü!/g, 'Raid repelled!'], [/Köy yağmalandı! Kaybettiğin:/g, 'The village was plundered! You lost:'], [/Asker kaybı:/g, 'Soldiers lost:'], [/Kayıp:/g, 'Losses:'], [/Ganimet:/g, 'Loot:'], [/^Zafer!/, 'Victory!'], [/^Yenilgi\./, 'Defeat.'],
  [/Peşlerine düş: Savaş sekmesinde Misilleme yap\./g, 'Go after them: Retaliate on the War tab.'], [/ yaralı/g, ' wounded'], [/\bzafer(?= ·|$)/g, 'victory'], [/\byenilgi(?= ·|$)/g, 'defeat'], [/· kayıp /g, '· losses '], [/(\d[\d.,A-Za-z]*) odun/g, '$1 wood'], [/(\d[\d.,A-Za-z]*) taş/g, '$1 stone'], [/(\d[\d.,A-Za-z]*) yemek/g, '$1 food'], [/(\d[\d.,A-Za-z]*) altın/g, '$1 gold'],
  [/(\d) (Piyade|Mızrakçı|Okçu|Süvari|Katapult|Büyücü)/g, function (_, n, a) { return n + ' ' + erDil.tr(a); }]];
const KK_ESKI_RE = /^(Baskın|Misilleme): |^Baskın püsk|^Köy yağ|^(Zafer!|Yenilgi\.)|(zafer|yenilgi) · kayıp|\d[A-Za-z]* (odun|taş|yemek|altın)/;
function kkEskiCevir(s) { KK_ESKI.forEach(function (x) { s = s.replace(x[0], x[1]); }); return s; }
function kkTot(X) { let t = 0; for (const k in X) t += X[k] || 0; return t; }

/* ================= HAVA DURUMU ================= */
const HAVA = {
  acik:    { n: 'Açık', ne: 'Clear', i: '☀️', d: 'Hava açık, etkisi yok', de: 'Clear skies, no effect', u: {}, s: 1 },
  yagmur:  { n: 'Yağmur', ne: 'Rain', i: '🌧️', d: 'Okçular −%20 · seferler %15 yavaş', de: 'Archers −20% · marches 15% slower', u: { arch: .8 }, s: 1.15 },
  kar:     { n: 'Kar', ne: 'Snow', i: '❄️', d: 'Süvari −%25 · seferler %30 yavaş', de: 'Cavalry −25% · marches 30% slower', u: { cav: .75 }, s: 1.3 },
  sis:     { n: 'Sis', ne: 'Fog', i: '🌫️', d: 'Okçular −%15 · katapult −%25', de: 'Archers −15% · catapults −25%', u: { arch: .85, cat: .75 }, s: 1 },
  firtina: { n: 'Fırtına', ne: 'Storm', i: '⛈️', d: 'Okçular ve katapult −%30 · seferler %25 yavaş', de: 'Archers and catapults −30% · marches 25% slower', u: { arch: .7, cat: .7 }, s: 1.25 },
  sicak:   { n: 'Kavurucu sıcak', ne: 'Scorching heat', i: '🔥', d: 'Piyade ve süvari −%10', de: 'Infantry and cavalry −10%', u: { inf: .9, cav: .9 }, s: 1.05 }
};
const HAVA_SURE = 3 * 3600e3; // her hava 3 saat sürer
const HAVA_OLAS = [ // mevsime göre olasılıklar: kış, ilkbahar, yaz, sonbahar
  [['acik', .35], ['kar', .35], ['sis', .15], ['firtina', .15]],
  [['acik', .5], ['yagmur', .3], ['sis', .1], ['firtina', .1]],
  [['acik', .6], ['sicak', .25], ['firtina', .1], ['yagmur', .05]],
  [['acik', .4], ['yagmur', .3], ['sis', .2], ['firtina', .1]]
];
function kkSeason(t) { const m = new Date(t || Date.now()).getMonth(); return m === 11 || m < 2 ? 0 : m < 5 ? 1 : m < 8 ? 2 : 3; }
/* 17.137: mevsim görünümü önizlemesi (yalnız görünüm; üretim/hava/etkinlik gerçek mevsimle sürer). null = otomatik */
function kkMevSecili() { try { const v = localStorage.getItem('kkMevSec'); if (v === '0' || v === '1' || v === '2' || v === '3') return +v; } catch (e) { } return null; }
function kkMevGor() { const v = kkMevSecili(); return v == null ? kkSeason() : v; }
function kkMevSec(v) {
  try { if (v == null) localStorage.removeItem('kkMevSec'); else localStorage.setItem('kkMevSec', String(v)); } catch (e) { }
  try { lastSea = -1; renderSea(); } catch (e) { }
  try { if (typeof kiZeminGuncelle === 'function') kiZeminGuncelle(); } catch (e) { }
  try { if (typeof WTERC !== 'undefined' && wTerRow < 0) WTERC = null; } catch (e) { }
  try { if (typeof seritRender === 'function') seritRender(); } catch (e) { }
}
function havaAt(t) {
  const slot = Math.floor(t / HAVA_SURE);
  let h = (slot * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  const r = (h % 10000) / 10000, L = HAVA_OLAS[kkSeason(slot * HAVA_SURE)];
  let a = 0; for (const p of L) { a += p[1]; if (r < a) return p[0]; } return 'acik';
}
var kkHavaC = { slot: -1, k: 'acik' };
function havaNow() { const s = Math.floor(Date.now() / HAVA_SURE); if (s !== kkHavaC.slot) { kkHavaC = { slot: s, k: havaAt(Date.now()) }; } return kkHavaC.k; }
function havaKalan() { return HAVA_SURE - (Date.now() % HAVA_SURE); }
/* savaşta birim çarpanı (iki taraf için de geçerli); "Her havada" yeteneği cezayı yarıya indirir */
function hvU(a) {
  const m = (HAVA[havaNow()].u[a]) || 1; if (m >= 1) return m;
  return typeof yetVar === 'function' && yetVar('hava') ? 1 - (1 - m) / 2 : m;
}
/* sefer süresi çarpanı */
function kkSeferMul() {
  let m = HAVA[havaNow()].s || 1;
  if (m > 1 && yetVar('hava')) m = 1 + (m - 1) / 2;
  if (yetVar('yuruyus')) m *= .8;
  if (typeof komkHiz === 'function') m *= komkHiz();
  m *= Math.pow(.99, (S.lv && S.lv.rLegion) || 0); // Lejyon: yol süresi −%1 / seviye
  m *= Math.pow(.98, (S.lv && S.lv.rAkin) || 0); // 17.104 Akıncılar: yol süresi −%2 / seviye
  return m;
}
/* haritada mevsim rengi (dünya koordinatlarında, arazinin hemen üstüne) */
function kkHaritaMevsim(c, B) {
  const si = kkMevGor();
  c.save();
  // 17.33: kar, sonbahar yaprakları ve bahar çiçekleri arazi resminin kendisinde; burada yalnız hafif bir ton
  if (si === 0) { c.globalAlpha = .1; c.fillStyle = '#e6eef6'; c.fillRect(B.x0, B.y0, B.w, B.h); }
  else if (si === 3) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .07; c.fillStyle = '#e0a060'; c.fillRect(B.x0, B.y0, B.w, B.h); }
  else if (si === 2) { c.globalAlpha = .08; c.fillStyle = '#ffe49a'; c.fillRect(B.x0, B.y0, B.w, B.h); }
  c.restore();
}
/* haritada hava parçacıkları ve bilgi rozeti (ekran koordinatlarında) */
function kkHaritaHava(c, cw, ch, dpr, now) {
  const k = havaNow(), H = HAVA[k];
  c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  kkHavaCiz(c, cw, ch, now, k, 1);
  // rozet: sol alttaki Geri düğmesi ile mini harita arasında (17.386; önceden Geri'nin altında kalıyordu). Sığmazsa yalnız havanın adı
  const enc = Math.max(70, cw - 82 - Math.max(110, Math.min(180, cw * .34)) - 20), ad = H.i + ' ' + kkL(H.n, H.ne);
  c.font = '600 12px Nunito,system-ui,sans-serif';
  let t = ad + (k === 'acik' ? '' : ' · ' + kkL(H.d, H.de).split(' · ')[0]); if (c.measureText(t).width + 18 > enc) t = ad;
  const w = Math.min(enc, c.measureText(t).width + 18), y = ch - 53;
  c.fillStyle = 'rgba(24,20,17,.84)'; c.beginPath(); if (c.roundRect) c.roundRect(82, y, w, 24, 12); else c.rect(82, y, w, 24); c.fill();
  c.fillStyle = '#f8efdd'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, 91, y + 12.5, w - 18);
  c.restore();
}
/* yağmur, kar, sis, fırtına parçacıkları; durumsuz (zamandan hesaplanır) */
function kkHavaCiz(c, cw, ch, now, k, yog) {
  const t = now / 1000;
  if (k === 'yagmur' || k === 'firtina') {
    const n = Math.round((k === 'firtina' ? 140 : 80) * yog); c.strokeStyle = 'rgba(200,220,240,.55)'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < n; i++) { const sp = 520 + (i * 37 % 200); const x = ((i * 97.13 + t * 90) % (cw + 60)) - 30, y = ((i * 53.7 + t * sp) % (ch + 40)) - 20; c.moveTo(x, y); c.lineTo(x - 4, y + 13); }
    c.stroke();
    if (k === 'firtina') { const f = now % 9000; if (f < 90 || (f > 180 && f < 240)) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, cw, ch); } c.fillStyle = 'rgba(20,25,40,.12)'; c.fillRect(0, 0, cw, ch); }
  } else if (k === 'kar') {
    const n = Math.round(90 * yog); c.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < n; i++) { const sp = 22 + (i * 13 % 30), x = ((i * 71.3 + Math.sin(t * .8 + i) * 18 + t * 12) % (cw + 20)) - 10, y = ((i * 41.9 + t * sp) % (ch + 20)) - 10, r = 1 + (i % 3) * .6; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); }
  } else if (k === 'sis') {
    for (let i = 0; i < 4; i++) { const y = ch * (.15 + i * .24), x = ((t * (8 + i * 3) + i * 300) % (cw + 600)) - 300, g = c.createRadialGradient(x, y, 10, x, y, 320); g.addColorStop(0, 'rgba(235,238,240,.42)'); g.addColorStop(1, 'rgba(235,238,240,0)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch); }
    c.fillStyle = 'rgba(230,234,238,.18)'; c.fillRect(0, 0, cw, ch);
  } else if (k === 'sicak') {
    c.fillStyle = 'rgba(255,196,110,.10)'; c.fillRect(0, 0, cw, ch);
  }
}
function kkSure(ms) { const m = Math.max(1, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24, r = m % 60; return kkL((d ? d + 'g ' : '') + (d || h ? h + 'sa ' : '') + r + 'dk', (d ? d + 'd ' : '') + (d || h ? h + 'h ' : '') + r + 'min').trim(); }
function kkHavaSatir() {
  const k = havaNow(), H = HAVA[k], now = Date.now();
  let nx = k, n = 0; for (n = 1; n <= 8; n++) { nx = havaAt(now + n * HAVA_SURE); if (nx !== k) break; }
  const N = HAVA[nx], kl = kkSure(havaKalan() + (n - 1) * HAVA_SURE), ayni = nx === k;
  return kkL(
    H.i + ' Hava: ' + H.n + (k === 'acik' ? '' : ' — ' + H.d) + ' · ' + (ayni ? 'gün boyu böyle' : kl + ' sonra ' + N.i + ' ' + N.n),
    H.i + ' Weather: ' + H.ne + (k === 'acik' ? '' : ' — ' + H.de) + ' · ' + (ayni ? 'all day' : N.i + ' ' + N.ne + ' in ' + kl));
}

/* ================= KOMUTAN YETENEKLERİ ================= */
const YET = {
  suvari:  { n: 'Süvari hücumu', ne: 'Cavalry charge', i: '🐎', d: 'Süvari saldırısı +%20', de: 'Cavalry attack +20%' },
  kalkan:  { n: 'Kalkan duvarı', ne: 'Shield wall', i: '🛡️', d: 'Piyade dayanıklılığı +%25', de: 'Infantry HP +25%' },
  ok:      { n: 'Ok yağmuru', ne: 'Arrow rain', i: '🏹', d: 'Okçu saldırısı +%20', de: 'Archer attack +20%' },
  mizrak:  { n: 'Mızrak ormanı', ne: 'Forest of spears', i: '🔱', d: 'Mızrakçı saldırısı ve dayanıklılığı +%12', de: 'Spearman attack and HP +12%' },
  kusatma: { n: 'Kuşatma ustası', ne: 'Siege master', i: '🪨', d: 'Katapult saldırısı +%25', de: 'Catapult attack +25%' },
  yuruyus: { n: 'Hızlı yürüyüş', ne: 'Forced march', i: '👣', d: 'Seferler %20 daha hızlı', de: 'Marches 20% faster' },
  hekim:   { n: 'Saha hekimi', ne: 'Field medic', i: '⚕️', d: 'Yaralı kurtarma +%10', de: 'Wounded saved +10%' },
  yagma:   { n: 'Yağmacı', ne: 'Plunderer', i: '💰', d: 'Ganimet +%10', de: 'Loot +10%' },
  hava:    { n: 'Her havada', ne: 'All-weather', i: '🌦️', d: 'Kötü hava cezaları yarıya iner', de: 'Bad weather penalties halved' }
};
const YET_SV = [3, 6, 10, 15]; // yetenek yuvalarının açıldığı komutan seviyeleri
function yetVar(id) { const k = typeof S !== 'undefined' && S && S.komutan; return !!(k && Array.isArray(k.yet) && k.yet.indexOf(id) >= 0); }
const YET_IK = { suvari: 'e-suvari', kusatma: 'e-kusatma', yagma: 'e-loot', kalkan: 'tkt-kalkan', ok: 'tkt-ok', mizrak: 'yet-mizrak', yuruyus: 'yet-yuruyus', hekim: 'yet-hekim', hava: 'yet-hava' };
function yetIk(x) { return typeof ikRes === 'function' && YET_IK[x] ? ikRes(YET_IK[x], YET[x].i) : YET[x].i; }
function kkYetW(u) { return (typeof komkBirlik === 'function' ? komkBirlik(u, 'w') : 1) * (u === 'cav' && yetVar('suvari') ? 1.2 : 1) * (u === 'arch' && yetVar('ok') ? 1.2 : 1) * (u === 'spear' && yetVar('mizrak') ? 1.12 : 1) * (u === 'cat' && yetVar('kusatma') ? 1.25 : 1); }
function kkYetA(u) { return (typeof komkBirlik === 'function' ? komkBirlik(u, 'a') : 1) * (u === 'inf' && yetVar('kalkan') ? 1.25 : 1) * (u === 'spear' && yetVar('mizrak') ? 1.12 : 1); }
function kkLootMul() { return (yetVar('yagma') ? 1.1 : 1) * kkIcLoot(); }
function kkWoundAdd() { return (yetVar('hekim') ? .1 : 0) + (typeof komkYarali === 'function' ? komkYarali() : 0); }
/* savaş gücüne ek çarpan: müttefik lordlar */
function kkExtraMul() { return (1 + .06 * kkMuttefikSay()) * kkIcGuc(); }
function yetHtml(k) {
  const sv = k.sv || 1, my = Array.isArray(k.yet) ? k.yet : [];
  const yn = function (x) { return kkL(YET[x].n, YET[x].ne); }, yd = function (x) { return kkL(YET[x].d, YET[x].de); };
  let h = '<div style="margin-top:10px"><b style="font-size:13px">' + kkL('Komutan ustalıkları', 'Commander masteries') + '</b><p class="eff" style="margin:2px 0 6px">' + kkL('Komutan belirli seviyelerde yeni bir ustalık yuvası açar. Bir kez seçilir; değiştirmek 100 altın.', 'The commander unlocks a new mastery slot at certain levels. Chosen once; changing costs 100 gold.') + '</p>';
  let secildi = false; // 17.362: yalnız sıradaki boş yuva seçim düğmelerini gösterir, ötekiler tek satır
  YET_SV.forEach(function (lv, i) {
    const id = my[i];
    if (sv < lv) { h += '<p class="eff" style="margin:4px 0">🔒 ' + kkL((i + 1) + '. yuva · Sv ' + kkDe(lv) + ' açılır', 'Slot ' + (i + 1) + ' · opens at Lv ' + lv) + '</p>'; return; }
    if (id && YET[id]) { h += '<div class="foot" style="margin:4px 0"><span>' + yetIk(id) + ' <b>' + yn(id) + '</b> <small style="color:var(--mute)">' + yd(id) + '</small></span><button class="sm g" style="flex-shrink:0" data-yetsil="' + i + '">' + kkL('Değiştir', 'Change') + '</button></div>'; return; }
    if (secildi) { h += '<p class="eff" style="margin:4px 0">▫️ ' + kkL((i + 1) + '. yuva boş · sırada', 'Slot ' + (i + 1) + ' is empty · next') + '</p>'; return; }
    secildi = true;
    h += '<p class="eff" style="margin:6px 0 4px">' + kkL((i + 1) + '. yuva boş — bir ustalık seç:', 'Slot ' + (i + 1) + ' is empty — pick a mastery:') + '</p><div class="btns wrapb" style="gap:4px">' + Object.keys(YET).filter(function (x) { return my.indexOf(x) < 0; }).map(function (x) { return '<button class="sm g" data-yet="' + x + '" data-yi="' + i + '" title="' + kkEsc(yd(x)) + '">' + yetIk(x) + ' ' + yn(x) + '</button>'; }).join('') + '</div>';
  });
  return h + '</div>';
}
function yetSec(id, i) { const k = S.komutan; if (!k || !YET[id]) return; k.yet = Array.isArray(k.yet) ? k.yet : []; if ((k.sv || 1) < YET_SV[i]) return; if (k.yet.indexOf(id) >= 0) return; k.yet[i] = id; toast(YET[id].i + ' ' + kkL(YET[id].n + ' öğrenildi', YET[id].ne + ' learned')); sfx('win'); save(); render(); }
function yetSil(i) { const k = S.komutan; if (!k || !Array.isArray(k.yet) || !k.yet[i]) return; if ((S.g || 0) < 100) return toast(kkL('100 altın gerek', '100 gold needed')); S.g -= 100; k.yet[i] = null; save(); render(); }

/* ================= DİPLOMASİ ================= */
const DIP_SURE = 24 * 3600e3;
function dipAktif(l) { return l && l.dip && l.dip.e > Date.now() ? l.dip : null; }
function kkMuttefikSay() { if (typeof S === 'undefined' || !S || !Array.isArray(S.lords)) return 0; return S.lords.filter(function (l) { const d = dipAktif(l); return d && d.t === 'ittifak'; }).length; }
function dipCeza() { return S.dipCeza && S.dipCeza > Date.now() ? 1.5 : 1; }
function dipFiyat(l, t) { const tr = l.tier || 1; return Math.round((t === 'ticaret' ? 40 + 30 * tr : 100 + 60 * tr) * dipCeza()); }
function dipGelir(l) { const t = l.tier || 1; return { w: 6 * t, s: 5 * t, f: 4 * t, g: .4 * t }; } // dakika başına
function dipHtml(l) {
  if (!l || l.beaten) return '';
  const d = dipAktif(l), now = Date.now();
  if (l.kin) return '<p class="eff" style="margin:6px 0 0">😠 ' + kkL('Anlaşmayı bozdun; ' + kkEsc(kkT(l.ad)) + ' kinli. Ordusu %25 güçlü, yenilene kadar anlaşma yapmaz.', 'You broke the pact; ' + kkEsc(kkT(l.ad)) + ' holds a grudge. Army 25% stronger, no deals until defeated.') + '</p>';
  if (d) {
    const gl = dipGelir(l), alli = d.t === 'ittifak';
    let h = '<p class="eff" style="margin:6px 0 0">' + (alli ? kkL('🛡️ <b>Müttefik</b> · savaş gücün +%6', '🛡️ <b>Ally</b> · combat power +6%') : kkL('🤝 <b>Ticaret anlaşması</b>', '🤝 <b>Trade pact</b>')) + kkL(' · kervan dakikada +' + gl.w + ' odun, +' + gl.s + ' taş, +' + gl.f + ' yemek · ' + tm((d.e - now) / 1000) + ' kaldı', ' · caravan per minute +' + gl.w + ' wood, +' + gl.s + ' stone, +' + gl.f + ' food · ' + tm((d.e - now) / 1000) + ' left') + '</p>';
    if (!alli) { const c = dipFiyat(l, 'ittifak'); h += '<div class="btns wrapb" style="margin-top:6px;gap:4px"><button class="sm g" data-dip="ittifak" data-dl="' + l.id + '"' + ((S.g || 0) < c ? ' disabled' : '') + '>🛡️ ' + kkL('İttifak kur (' + fmt(c) + ' altın)', 'Form alliance (' + fmt(c) + ' gold)') + '</button></div>'; }
    return h + '<p class="eff" style="margin:4px 0 0"><small>' + kkL('Anlaşma varken saldırırsan anlaşma bozulur.', 'Attacking while a pact is active breaks it.') + '</small></p>';
  }
  const c = dipFiyat(l, 'ticaret');
  return '<div class="btns wrapb" style="margin-top:6px;gap:4px"><button class="sm g" data-dip="ticaret" data-dl="' + l.id + '"' + ((S.g || 0) < c ? ' disabled' : '') + '>🤝 ' + kkL('Ticaret anlaşması (' + fmt(c) + ' altın)', 'Trade pact (' + fmt(c) + ' gold)') + '</button></div><p class="eff" style="margin:4px 0 0"><small>' + kkL('24 saat kervan geliri; sonra ittifak kurup savaş gücü kazanabilirsin.', '24 hours of caravan income; then you can form an alliance for combat power.') + (dipCeza() > 1 ? kkL(' Anlaşma bozduğun için fiyatlar geçici olarak %50 pahalı.', ' Prices are temporarily 50% higher because you broke a pact.') : '') + '</small></p>';
}
function dipYap(id, t) {
  ensureLords(); const l = S.lords.find(function (x) { return x.id === id; }); if (!l || l.beaten || l.kin) return;
  const d = dipAktif(l); if (t === 'ittifak' && (!d || d.t !== 'ticaret')) return toast(kkL('Önce ticaret anlaşması gerek', 'A trade pact is needed first'));
  const c = dipFiyat(l, t); if ((S.g || 0) < c) return toast(kkL(fmt(c) + ' altın gerek', fmt(c) + ' gold needed'));
  S.g -= c; const now = Date.now();
  if (t === 'ticaret') l.dip = { t: 'ticaret', e: now + DIP_SURE, lt: now };
  else { dipTick(); l.dip = { t: 'ittifak', e: now + DIP_SURE, lt: now }; }
  toast(t === 'ticaret' ? '🤝 ' + kkL(kkT(l.ad) + ' ile ticaret anlaşması yapıldı', 'Trade pact made with ' + l.ad) : '🛡️ ' + kkL(kkT(l.ad) + ' artık müttefikin', kkT(l.ad) + ' is now your ally')); sfx('coin'); save(); render();
}
/* anlaşmalı lorda saldırma: ilk basışta uyar, 6 sn içinde ikinci basışta boz */
var kkBozOnay = null;
function dipSaldiriIzni(id) {
  const l = (S.lords || []).find(function (x) { return x.id === id; }); if (!l || !dipAktif(l)) return true;
  if (kkBozOnay && kkBozOnay.id === id && kkBozOnay.t > Date.now()) {
    kkBozOnay = null; dipTick(); l.dip = null; l.kin = 1; for (const k in l.ordu) l.ordu[k] = Math.ceil(l.ordu[k] * 1.25);
    S.dipCeza = Date.now() + 2 * 3600e3; toast(kkL('Anlaşma bozuldu! ' + kkT(l.ad) + ' kinli, diğer lordlar sana güvenmiyor.', 'Pact broken! ' + kkT(l.ad) + ' holds a grudge and the other lords distrust you.')); return true;
  }
  kkBozOnay = { id: id, t: Date.now() + 6000 }; toast(kkL(kkT(l.ad) + ' ile anlaşman var. Bozup saldırmak için tekrar bas.', 'You have a pact with ' + kkT(l.ad) + '. Press again to break it and attack.')); return false;
}
/* ticaret geliri; çevrimdışı süreyi de kapsar */
function dipTick() {
  if (!Array.isArray(S.lords)) return; const now = Date.now(); let top = { w: 0, s: 0, f: 0, g: 0 }, bit = [];
  S.lords.forEach(function (l) {
    const d = l.dip; if (!d) return; const t1 = Math.min(now, d.e), mn = Math.max(0, t1 - (d.lt || t1)) / 60000;
    if (mn > 0) { const gl = dipGelir(l); for (const r in top) top[r] += gl[r] * mn; d.lt = t1; }
    if (d.e <= now) { bit.push(l.ad); l.dip = null; }
  });
  const c = cap(S.lv); let any = false;
  ['w', 's', 'f'].forEach(function (r) { const v = Math.floor(top[r]); if (v > 0) { S[r] = kkTas(c, (S[r] || 0) + v); any = true; } });
  S.dipG = (S.dipG || 0) + top.g; if (S.dipG >= 1) { const g = Math.floor(S.dipG); S.dipG -= g; S.g = (S.g || 0) + g; any = true; }
  if (any && Date.now() < kkBoot && !kkYeniOyun) { const o = kkOffSum(); o.tic = o.tic || { w: 0, s: 0, f: 0, g: 0 }; for (const r in top) o.tic[r] += top[r]; }
  bit.forEach(function (n) { const t = '🤝 ' + kkL(n + ' ile anlaşma sona erdi', 'Pact with ' + n + ' has ended'); kkOlay(t); try { postaEkle('krallik', t, kkL('Yeniden anlaşmak için lordun kartından ticaret anlaşması yapabilirsin.', 'You can make a new trade pact from the lord’s card.')); } catch (e) { } });
  return any;
}

/* ================= SEFER TEKRARI VE SIRASI ================= */
function kkHedefDusman(kind, target) {
  if (kind === 'ter') { const lv = TR[target].lv; return [enemyT(lv), 1 + .02 * (lv - 1)]; }
  if (kind === 'lord') { const l = (S.lords || []).find(function (x) { return x.id === target; }); return l ? [l.ordu, 1 + .025 * ((l.tier || 1) - 1)] : null; }
  if (kind === 'wave') { const w = S.wave || 1; return [enemyW(w), (1 + .02 * (w - 1)) * (w % 5 === 0 ? 1.3 : 1)]; }
  if (kind === 'obj') { const o = (S.mobj || []).find(function (x) { return x.id === target; }); return o && o.k === 'camp' ? kkKampDusman(o) : o && o.k === 'hay' && typeof hayDusman === 'function' ? hayDusman(o) : null; }
  return null;
}
function kkHedefGecerli(q) {
  if (q.kind === 'ter') return !S.ter[q.target] && (q.target === 0 || !!S.ter[q.target - 1]);
  if (q.kind === 'lord') { const l = (S.lords || []).find(function (x) { return x.id === q.target; }); return !!(l && !l.beaten && !dipAktif(l)); }
  if (q.kind === 'obj') { const o = (S.mobj || []).find(function (x) { return x.id === q.target; }); return !!(o && (o.k !== 'res' || o.amt > 0)); }
  if (q.kind === 'boss') return !!(S.boss && !S.boss.beaten && S.boss.hp > 0);
  return true;
}
function kkSiraEkle(kind, target, A) {
  S.seferQ = Array.isArray(S.seferQ) ? S.seferQ : [];
  if (S.seferQ.length >= 6) return toast(kkL('Sırada en fazla 6 hedef olabilir', 'At most 6 targets can be queued'));
  if (S.seferQ.some(function (q) { return q.kind === kind && q.target === target; })) return toast(kkL('Bu hedef zaten sırada', 'This target is already queued'));
  const res = kind === 'obj' && ((S.mobj || []).find(function (x) { return x.id === target; }) || {}).k === 'res';
  S.seferQ.push({ kind: kind, target: target, tk: window.otkSec != null ? window.otkSec : undefined, A: res ? Object.assign({}, A || {}) : null, ad: seferAd({ kind: kind, target: target }) });
  toast('➕ ' + kkL('Sıraya eklendi: ', 'Queued: ') + kkT(seferAd({ kind: kind, target: target })) + (res ? '' : kkL(' · ordu yola çıkarken düşmana göre ayarlanır', ' · the army is sized to the enemy when it sets off'))); save(); render();
}
function kkSiraTick() {
  const Q = S.seferQ; if (!Array.isArray(Q) || !Q.length) return;
  if (sefSay() >= sefMax()) return;
  const q = Q[0];
  if (!kkHedefGecerli(q)) { Q.shift(); toast(kkL('Sıradaki hedef artık yok: ', 'Queued target is gone: ') + kkT(q.ad)); save(); render(); return; }
  const old = Object.assign({}, sel), home = wHomeArmy(), busy = (S.sefer || []).length;
  let ok = true;
  if (q.ky && typeof kyKafileGonder === 'function') { const o = (S.mobj || []).find(function (x) { return x.id === q.target; }); if (!o || kyKafileSayi(o) < kyKafileMin(o.lv)) ok = false; }
  // 17.208: komutanı olan oyuncuda sıradaki hedefe birlik gider (sıraya eklerken seçili olan, yoksa ilk hazır birlik); hazır birlik yoksa bekler
  else if (typeof otkHazirBul === 'function' && kahAcik()) { const i = otkHazirBul(q.tk); if (i < 0 || !otkSefereHazirla(i, false, true)) ok = false; }
  else if (q.A) { for (const k in U) sel[k] = Math.min(q.A[k] || 0, S.ar[k] || 0); if (kkTot(sel) < 1) ok = false; }
  else {
    const T = kkHedefDusman(q.kind, q.target);
    if (T) { const r = autoOrdu(T[0], T[1]); if (!r) ok = false; else if (r.m === 'full') { ok = false; if (!busy) { Q.shift(); toast(kkL('Sıradan çıkarıldı: ' + q.ad + ' için ordun yetmiyor (' + r.r + ')', 'Removed from queue: your army is not enough for ' + kkT(q.ad) + ' (' + kkT(r.r) + ')')); save(); render(); for (const k in U) sel[k] = old[k] || 0; return; } } }
    else { for (const k in U) sel[k] = home[k] || 0; if (kkTot(home) < 1) ok = false; }
  }
  if (ok) { const n0 = (S.sefer || []).length; seferGonder(q.kind, q.target); if ((S.sefer || []).length > n0) { Q.shift(); save(); } }
  for (const k in U) sel[k] = old[k] || 0;
  if (typeof otkHazirBul === 'function') { window.otkSec = null; window.w2Kahs = []; window.w2Kah = null; }
}
/* kaynak seferi dönünce tekrar gönderilir */
function kkTekrarDonus(m) {
  if (!m.tekrar || m.kind !== 'obj') return;
  const o = (S.mobj || []).find(function (x) { return x.id === m.target; });
  if (!o || o.k !== 'res' || o.amt <= 0) { toast(kkL('🔁 Kaynak tükendi, tekrar durdu', '🔁 Node depleted, repeat stopped')); return; }
  S.seferQ = Array.isArray(S.seferQ) ? S.seferQ : [];
  if (!S.seferQ.some(function (q) { return q.kind === 'obj' && q.target === m.target; })) S.seferQ.unshift({ kind: 'obj', target: m.target, A: Object.assign({}, m.A0 || m.A), ad: seferAd(m), tekrar: 1, ky: m.ky ? 1 : undefined });
}
function kkSiraHtml() {
  const Q = S.seferQ || []; if (!Q.length) return '';
  return '<p class="eff" style="margin:8px 0 2px">' + kkL('<b>Sırada</b> · yer açılınca kendiliğinden yola çıkar', '<b>Queued</b> · sets off automatically when a slot frees up') + '</p>' + Q.map(function (q, i) { return '<div class="foot" style="margin:2px 0"><span class="eff" style="margin:0">' + (i + 1) + '. ' + (q.tekrar ? '🔁 ' : '') + kkEsc(kkT(q.ad)) + (q.A ? ' · ' + fmt(kkTot(q.A)) + kkL(' asker', ' soldiers') : kkL(' · ordu otomatik', ' · auto army')) + '</span><button class="mini" data-kqs="' + i + '" aria-label="' + kkL('Sıradan çıkar', 'Remove from queue') + '">✕</button></div>'; }).join('');
}

/* ================= OLAYLAR, SEN YOKKEN, BİLDİRİM ================= */
function kkOffSum() { window.offSummary = window.offSummary || {}; return window.offSummary; }
/* önemli bir olay: açılışta "sen yokken" kartına, sekme gizliyse bildirime gider */
function kkOlay(msg) {
  if (Date.now() < kkBoot && kkYeniOyun) return 'yeni';
  if (Date.now() < kkBoot) { const o = kkOffSum(); (o.ev = o.ev || []).push(msg); return 'boot'; }
  if (document.hidden && typeof bitti !== 'undefined') { bitti.push(msg); return 'hidden'; }
  return 'live';
}
/* sefer savaşı bitti: sahne, rapor ya da bildirim */
function kkSavasBitti(m, cap, ad, ek) {
  let rap = null; try { rap = kkRaporSavas(m, cap, ad, ek); } catch (e) { console.error('rapor', e); }
  const win = kkTot(cap.B1) < .5 && kkTot(cap.A1) >= .5, lost = ek && ek.ali ? 0 : Math.max(0, Math.round(kkTot(cap.A0) - kkTot(cap.A1)));
  const cn = ek && ek.yer === 'canavar'; // haftalık canavara vuruş yenilgi değildir, puan yazılır
  const msg = (cn ? '👹 ' : win ? '🏆 ' : '💀 ') + kkT(ad) + ': ' + (cn ? fmt(ek.hasar || 0) + (ek.dunya ? kkL(' puan', ' points') : kkL(' hasar', ' damage')) : win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat')) + (ek && ek.ali ? kkL(' · alıştırma, kayıp yok', ' · practice, no losses') : kkL(' · kayıp ', ' · losses ') + fmt(lost)); // 17.292: kule alıştırmasında kimse ölmez
  const w = kkOlay(msg);
  const data = { ad: ad, kind: m ? m.kind : '', yer: ek && ek.yer, hasar: ek && ek.hasar, dunya: ek && ek.dunya, cap: cap, win: win, rep: !!rap, rid: rap && rap.id, col: kkLordRenk(m), bas: (ek && ek.bas) || (m && m.kind === 'lord' ? 'lord' : '') }; // 17.394: bas: düşman ordusunun başındaki figür
  if (w === 'hidden') { if (typeof sbBirik === 'function') sbBirik(data); else kkSahneBekleyen = data; }
  else if (w === 'live' && kAyar.sahne !== false && typeof kkSahneOyna === 'function') kkSahneOyna(data);
}
function kkLordRenk(m) { if (!m || m.kind !== 'lord') return null; const l = (S.lords || []).find(function (x) { return x.id === m.target; }); return l ? l.col : null; }

/* ================= KÖY SAHNESİ: DOKUN, İSKELE ================= */
var kkPopK = null;
function kkSahneTik(e) {
  const g = e.target.closest && e.target.closest('g[id^="g-"]'); if (!g) { kkPopKapat(); return; }
  const k = g.id.slice(2); if (!D[k] || !$('bt-' + k)) return;
  kkPopK = k; kkPopAc(e.clientX, e.clientY); if (typeof sfx === 'function') sfx('tap');
}
function kkPopAc(x, y) {
  let p = $('kkPop'); if (!p) { p = document.createElement('div'); p.id = 'kkPop'; p.className = 'card'; document.body.appendChild(p);
    p.addEventListener('click', function (ev) { const b = ev.target.closest('button'); if (!b) return; const k = kkPopK;
      if (b.dataset.pa === 'up') { const bt = $('bt-' + k); if (bt && !bt.disabled) bt.click(); kkPopYaz(); }
      else if (b.dataset.pa === 'sp') { const sp = $('sp-' + k); if (sp && !sp.disabled) sp.click(); kkPopYaz(); }
      else if (b.dataset.pa === 'kart') { kkPopKapat(); const tb = document.querySelector('.tab[data-t="b"]'); if (tb && !tb.classList.contains('on')) tb.click(); if (typeof gezOdak === 'function') gezOdak(true); const bt = $('bt-' + k), card = bt && bt.closest('article'); if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); } }
      else if (b.dataset.pa === 'det') { kkPopKapat(); if (typeof binaDetayAc === 'function') binaDetayAc(k); }
      else if (b.dataset.pa === 'x') kkPopKapat(); }); }
  kkPopYaz(); p.classList.remove('hide');
  const r = p.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
  p.style.left = Math.max(8, Math.min(vw - r.width - 8, x - r.width / 2)) + 'px';
  p.style.top = Math.max(8, Math.min(vh - r.height - 8, y + 14)) + 'px';
}
function kkPopYaz() {
  const p = $('kkPop'), k = kkPopK; if (!p || !k || !D[k]) return;
  const l = S.lv[k] || 0, bt = $('bt-' + k), sp = $('sp-' + k), busy = !!S.up[k];
  const h = '<div class="top"><h3>' + kkEsc(kkT(D[k].n)) + '</h3><span class="lv">' + (l ? kkL('Sv ', 'Lv ') + l : kkL('Yeni', 'New')) + '</span><button class="mini" data-pa="x" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
    '<p class="eff" style="margin:4px 0 6px">' + kkEsc(($('ef-' + k) || {}).textContent || '') + '</p>' +
    (busy ? '<p class="eff" style="margin:0 0 6px">🔨 ' + kkL('İnşaat sürüyor: ', 'Under construction: ') + tm(Math.max(0, (S.up[k] - Date.now()) / 1000)) + '</p>' : '') +
    '<div class="cost" style="font-size:13px;margin-bottom:8px">' + (($('co-' + k) || {}).innerHTML || '') + '</div>' +
    '<div class="btns wrapb" style="gap:6px"><button data-pa="up"' + (bt && bt.disabled ? ' disabled' : '') + '>' + kkEsc(bt ? bt.textContent : kkL('Yükselt', 'Upgrade')) + '</button>' + (busy && sp && !sp.hidden ? '<button class="sm g" data-pa="sp"' + (sp.disabled ? ' disabled' : '') + '>' + kkEsc(sp.textContent) + '</button>' : '') + (busy && typeof hzcBtnHtml === 'function' ? hzcBtnHtml('b:' + k) : '') + '<button class="sm g" data-pa="det">ⓘ ' + kkL('Ayrıntılar', 'Details') + '</button><button class="sm g" data-pa="kart">' + kkL('Kartına git', 'Go to card') + '</button></div>';
  if (p._h !== h) { p.innerHTML = h; p._h = h; }
}
function kkPopKapat() { const p = $('kkPop'); if (p) p.classList.add('hide'); kkPopK = null; }
const KK_NS = 'http://www.w3.org/2000/svg';
function kkSvg(tag, at) { const e = document.createElementNS(KK_NS, tag); for (const a in at) e.setAttribute(a, at[a]); return e; }
/* inşaat sürerken binanın üstüne iskele ve çekiç sallayan işçi */
function kkIskele() {
  if (typeof ORDER === 'undefined') return;
  for (const k of ORDER) {
    const g = $('g-' + k); if (!g) continue; const busy = !!S.up[k]; let sc = g.querySelector(':scope > g.kkscaf');
    if (busy && !sc) {
      let b; try { b = g.getBBox(); } catch (e) { continue; } if (!b || b.width < 2) continue;
      sc = kkSvg('g', { class: 'kkscaf', 'pointer-events': 'none' });
      const x0 = b.x - 1.5, x1 = b.x + b.width + 1.5, y1 = b.y + b.height, y0 = b.y + b.height * .1, sw = Math.max(.5, b.width / 70), col = '#8a5a32';
      const n = Math.max(2, Math.round(b.width / 14)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; sc.appendChild(kkSvg('line', { x1: x, y1: y0, x2: x, y2: y1, stroke: col, 'stroke-width': sw })); }
      for (let j = 1; j <= 3; j++) { const y = y0 + (y1 - y0) * j / 3.4; sc.appendChild(kkSvg('rect', { x: x0 - 1, y: y - sw, width: x1 - x0 + 2, height: sw * 2.2, fill: '#c9a06a', stroke: col, 'stroke-width': sw * .5 })); }
      sc.appendChild(kkSvg('line', { x1: x0, y1: y1, x2: x1, y2: y0 + (y1 - y0) * .3, stroke: col, 'stroke-width': sw * .8, opacity: .8 }));
      // işçi
      const s = Math.max(.6, b.width / 45), wx = x1 - 3 * s, wy = y0 + (y1 - y0) / 3.4 - sw;
      const w = kkSvg('g', { transform: 'translate(' + wx.toFixed(1) + ' ' + wy.toFixed(1) + ') scale(' + s.toFixed(2) + ')' });
      w.appendChild(kkSvg('rect', { x: -1.6, y: -7, width: 3.2, height: 4.5, rx: .8, fill: '#c98b6b' }));
      w.appendChild(kkSvg('circle', { cx: 0, cy: -8.6, r: 1.6, fill: '#e8c9a0' }));
      w.appendChild(kkSvg('path', { d: 'M-1.8 -9.6 Q0 -11.6 1.8 -9.6 Z', fill: '#e9c84a' }));
      w.appendChild(kkSvg('line', { x1: -.8, y1: -2.5, x2: -1.2, y2: 0, stroke: '#5b4630', 'stroke-width': .9 }));
      w.appendChild(kkSvg('line', { x1: .8, y1: -2.5, x2: 1.2, y2: 0, stroke: '#5b4630', 'stroke-width': .9 }));
      const arm = kkSvg('g', { class: 'swing', transform: 'translate(-1.2 -6)' });
      arm.appendChild(kkSvg('line', { x1: 0, y1: 0, x2: -3.6, y2: -1.2, stroke: '#8c6b4f', 'stroke-width': .7 }));
      arm.appendChild(kkSvg('rect', { x: -4.6, y: -2.2, width: 2, height: 1.4, fill: '#707a80' }));
      w.appendChild(arm); sc.appendChild(w);
      g.appendChild(sc);
    } else if (!busy && sc) sc.remove();
  }
}

/* ================= İŞ SIRASI KARTI ================= */
/* iş sırası: başlıklara göre gruplu; her başlıkta en erken bitecek iş görünür, ▾ ile diğerleri açılır (kAyar.isAc) */
const KK_IS_KAT = [['insa', '🔨', ['İnşaat', 'Building'], ['İnşaatçı bekliyor', 'A builder is waiting']], ['aras', '📜', ['Araştırma', 'Research'], ['Araştırma yok', 'No research']], ['tecz', '🛡️', ['Teçhizat', 'Equipment'], ['Teçhizat yok', 'No equipment']], ['egit', '⚔️', ['Eğitim', 'Training'], ['Eğitim yok', 'No training']], ['sefer', '🗺️', ['Seferler', 'Marches'], ['Sefer yok', 'No marches']]];
/* boştaki sıralar: her başlık için boş yer sayısı ve "git" hedefi (sekme açık değilse başlık yok) */
function kkIsBos() {
  const B = {}, ac = function (t) { try { return typeof kkSekmeAcik !== 'function' || kkSekmeAcik(t); } catch (e) { return true; } };
  const yer = function (kat) { try { return Math.max(0, kkSlotLim(kat) - kkSlotKul(kat)); } catch (e) { return 0; } };
  if (typeof kkSlotLim === 'function') {
    const bi = yer('insa'), bk = ac('k') && KK_ASK_BINA.some(function (k) { return D[k] && !(D[k].lock && stg(S.lv) < D[k].lock && !(S.lv[k] > 0)); }) ? yer('ask') : 0;
    B.insa = { n: bi + bk, git: bi ? 'h2[data-bk="binalar"]' : 'h2[data-bk="kislalar2"]' };
    if ((S.lv.univ || 0) > 0 && ac('r')) B.aras = { n: yer('aras'), git: 'h2[data-bk="universite"]' };
    if (ac('e')) B.tecz = { n: yer('tecz'), git: 'h2[data-bk="techizat"]' };
  }
  if (ac('o') && typeof U !== 'undefined') {
    let e = 0; for (const k in U) { if ((S.lv[k] || 0) < 1 || (S.tr && S.tr[k] && S.tr[k].n > 0)) continue; let bos = 1; try { if (typeof kyAskBos === 'function') bos = kyAskBos(k); } catch (x) { } if (bos > 0) e++; }
    B.egit = { n: e, git: '#army' };
  }
  if (ac('s') && typeof sefMax === 'function') B.sefer = { n: Math.max(0, sefMax() - sefSay()), git: 'h2[data-bk="savas"]' };
  return B;
}
/* boştaki sıranın yerine git: sekmesini aç, kapalı bölümü aç, oraya kaydır ve kısa parlat */
function kkIsGit(sec) {
  const el = document.querySelector(sec); if (!el) return;
  const pane = el.closest('.pane'), tb = pane && document.querySelector('#tabs .tab[data-t="' + pane.id.slice(2) + '"]');
  if (tb && !tb.classList.contains('on')) tb.click();
  setTimeout(function () {
    try { if (el.tagName === 'H2') { const w = el.nextElementSibling; if (w && w.classList.contains('accw') && w.style.display === 'none') el.click(); } else if (typeof nkAc === 'function') nkAc(el); } catch (e) { }
    el.style.scrollMarginTop = 'calc(var(--kmH, 60px) + 10px)';
    try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); }
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1500);
  }, 80);
}
function kkIsKat(k) {
  if (D[k] && D[k].req === 'univ') return 'aras';
  if ((typeof TCZ !== 'undefined' && TCZ[k]) || (typeof KW !== 'undefined' && (Object.values(KW).indexOf(k) >= 0 || Object.values(KA).indexOf(k) >= 0))) return 'tecz';
  return 'insa';
}
function kkIsHtml() {
  const now = Date.now(), G = { insa: [], aras: [], tecz: [], egit: [], sefer: [] };
  if (typeof ORDER !== 'undefined') for (const k of ORDER) {
    if (!S.up[k]) continue; const l = S.lv[k] || 0, q = (S.upq && S.upq[k]) || 0;
    G[kkIsKat(k)].push({ t: S.up[k], h: kkEsc(kkT(D[k].n)) + kkL(' → Sv ', ' → Lv ') + (l + 1) + (q ? ' <small>(+' + q + kkL(' sırada)', ' queued)') + '</small>' : '') });
  }
  for (const k in (S.tr || {})) { const t = S.tr[k]; if (!t || !t.n) continue; const u = U[k] || (typeof SC !== 'undefined' ? SC : { n: k }); G.egit.push({ t: t.e, h: fmt(t.n) + ' ' + kkEsc(kkT(u.n)) }); }
  (S.sefer || []).forEach(function (m) { if (!m || !m.t1) return; let ad = ''; try { ad = typeof seferAd === 'function' ? seferAd(m) : ''; } catch (e) { } G.sefer.push({ id: m.id, t: m.t1, h: kkEsc(ad || kkL('Sefer', 'March')) + ' <small>' + (m.ph === 'go' ? kkL('· varış', '· arrival') : kkL('· dönüş', '· return')) + '</small>' }); });
  let n = 0; for (const c in G) { G[c].sort(function (a, b) { return a.t - b.t; }); n += G[c].length; }
  const B = kkIsBos();
  if (!n && !Object.keys(B).length) return '';
  const ac = (typeof kAyar !== 'undefined' && kAyar.isAc) || {};
  const sat = function (r) { return '<div class="kkisr"' + (r.id ? ' data-sodak="' + kkEsc(String(r.id)) + '" title="' + kkEsc(kkL('Haritada göster', 'Show on map')) + '" style="cursor:pointer"' : '') + '><span class="eff">' + r.h + '</span><small>' + tm(Math.max(0, (r.t - now) / 1000)) + '</small></div>'; };
  let nb = 0; for (const c in B) if (B[c].n > 0) nb++;
  let h = '<div class="top"><h3>' + kartIk('issira', '⏳') + ' ' + kkL('İş sırası', 'Work queue') + '</h3><span class="lv">' + n + kkL(' iş', ' jobs') + (nb ? ' · <b class="kkisbt">' + nb + kkL(' boşta', ' idle') + '</b>' : '') + '</span></div>';
  KK_IS_KAT.forEach(function (c) {
    const L = G[c[0]], bo = B[c[0]]; if (!L.length && !bo) return; const acik = !!ac[c[0]] && L.length > 1;
    const bos = bo && bo.n > 0;
    const git = bo ? '<button type="button" class="kkisgo' + (bos ? ' bos' : '') + '" data-isgo="' + c[0] + '" aria-label="' + kkEsc(kkL(c[2][0], c[2][1])) + (bos ? kkL(' boşta: git', ' idle: go') : kkL(': git', ': go')) + '">' + (bos ? (bo.n > 1 && L.length ? bo.n + kkL(' boş', ' idle') : kkL('Boşta', 'Idle')) + ' ›' : '›') + '</button>' : '';
    const ilk = L.length ? '<span class="eff">' + L[0].h + '</span><small>' + tm(Math.max(0, (L[0].t - now) / 1000)) + '</small>' : '<span class="eff kkisbm">' + kkL(c[3][0], c[3][1]) + '</span>';
    const od = c[0] === 'sefer' && L.length && L[0].id; // seferde satıra dokununca ordu haritada gösterilir; sayı rozeti listeyi açar
    h += '<div class="kkisg' + (acik ? ' ac' : '') + (bos ? ' bos' : '') + '"><div class="kkisrw"><button type="button" class="kkish" data-isk="' + c[0] + '"' + (od ? ' data-sodak="' + kkEsc(String(L[0].id)) + '" title="' + kkEsc(kkL('Haritada göster', 'Show on map')) + '"' : '') + (L.length > 1 ? ' aria-expanded="' + acik + '"' : (od ? '' : (bo ? ' data-isgo="' + c[0] + '"' : ' disabled'))) + '><b>' + c[1] + ' ' + kkL(c[2][0], c[2][1]) + '</b>' +
      '<span class="kkis1">' + ilk + '</span>' +
      (L.length > 1 ? '<span class="kkisn" data-isac="1">' + L.length + ' ' + (acik ? '▴' : '▾') + '</span>' : '') + '</button>' + git + '</div>' +
      (acik ? '<div class="kkisd">' + L.slice(1).map(sat).join('') + '</div>' : '') + '</div>';
  });
  return h + '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Binalarda "+sıra" ile 5 seviyeye kadar sıraya koyabilirsin; "Hepsine +1 seviye" her binayı bir kez sıraya alır.', 'Use "+queue" on buildings to queue up to 5 levels; "All +1 level" queues every building once.') + '</small></p>';
}
function kkIsKur() {
  const is = $('kkIs'); if (!is || is._isk) return; is._isk = 1;
  is.addEventListener('click', function (e) { const g = e.target.closest('[data-isgo]'); if (g) { const bo = kkIsBos()[g.dataset.isgo]; if (bo) { try { sfx('tap'); } catch (x) { } kkIsGit(bo.git); } return; } const b = e.target.closest('[data-isk]'); if (!b || b.disabled) return; if (b.hasAttribute('data-sodak') && !e.target.closest('[data-isac]')) return; if (b.hasAttribute('data-sodak')) e.stopPropagation(); try { if (!kAyar.isAc) kAyar.isAc = {}; kAyar.isAc[b.dataset.isk] = !kAyar.isAc[b.dataset.isk]; if (typeof kSak === 'function') kSak(); } catch (er) { } is._h = ''; kkRender(); });
  const st = document.createElement('style');
  st.textContent = '#kkIs .kkisg{border-top:1px solid var(--line);padding:2px 0}#kkIs .kkisg:first-of-type{border-top:0}' +
    ':root #kkIs .kkish{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;min-height:40px;padding:4px 2px;cursor:pointer;color:var(--ink)}:root #kkIs .kkish:disabled{cursor:default}' +
    '#kkIs .kkish b{font-size:13px;white-space:nowrap}#kkIs .kkis1{display:flex;justify-content:space-between;align-items:center;gap:6px;min-width:0}#kkIs .kkis1 .eff,#kkIs .kkisr .eff{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}' +
    '#kkIs small{color:var(--mute);font-variant-numeric:tabular-nums;white-space:nowrap}#kkIs .kkisn{font-size:12px;font-weight:800;color:var(--mute);padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--line) 60%,transparent)}' +
    '#kkIs .kkisrw{display:flex;align-items:center;gap:6px}#kkIs .kkisrw .kkish{flex:1;min-width:0}#kkIs .kkisbm{color:var(--mute);font-style:italic}#kkIs .kkisbt{color:#e9b949}' +
    ':root #kkIs .kkisgo{all:unset;box-sizing:border-box;flex:none;min-width:34px;min-height:30px;padding:0 9px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;color:var(--mute);border:1px solid var(--line);background:color-mix(in srgb,var(--line) 35%,transparent)}' +
    ':root #kkIs .kkisgo.bos{color:#2a1d08;border-color:#e9b949;background:linear-gradient(#f3cd63,#d9a53a);box-shadow:0 0 0 0 rgba(233,185,73,.6);animation:kkIsNb 2.4s ease-out infinite}:root #kkIs .kkisgo:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}' +
    '@keyframes kkIsNb{0%{box-shadow:0 0 0 0 rgba(233,185,73,.55)}70%,100%{box-shadow:0 0 0 7px rgba(233,185,73,0)}}@media (prefers-reduced-motion:reduce){:root #kkIs .kkisgo.bos{animation:none}}' +
    '#kkIs p small{white-space:normal}#kkIs .kkisd{padding:0 2px 6px 26px}#kkIs .kkisr{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:28px}';
  document.head.appendChild(st);
}

/* ================= ÇİZİM VE BAĞLANTILAR ================= */
function kkRender() {
  try { kkIskele(); } catch (e) { }
  // sayılar bu çizimde güncellendikten sonra okunsun (bir kare sonra)
  if (!window._kkDzR) window._kkDzR = requestAnimationFrame(function () { window._kkDzR = 0; try { kkDuzenRender(); } catch (e) { } });
  const hv = $('kkHava'); if (hv) { const t = kkHavaSatir(); if (hv.textContent !== t) hv.textContent = t; }
  try { kkIsKur(); } catch (e) { }
  const is = $('kkIs'); if (is) { const h = kkIsHtml(); if (is._h !== h) { const l0 = is.querySelector('.kkisl'), st = l0 ? l0.scrollTop : 0; is._h = h; is.innerHTML = h; is.classList.toggle('hide', !h); const l1 = is.querySelector('.kkisl'); if (l1 && st) l1.scrollTop = st; } } // her saniye yenilenir; kaydırma yeri korunur
  if (kkPopK) kkPopYaz();
  const ko = $('komv'); if (ko && S.komutan) { const h = yetHtml(S.komutan); let y = $('kkYet'); if (!y) { y = document.createElement('div'); y.id = 'kkYet'; } if (y.parentNode !== ko) ko.appendChild(y); if (y._h !== h) { y._h = h; y.innerHTML = h; } }
}
function kkTick() {
  try { if (dipTick()) render(); } catch (e) { }
  try { kkSiraTick(); } catch (e) { }
}
function kkInit() {
  const st = document.createElement('style');
  st.textContent = 'svg.scene g[id^="g-"]{cursor:pointer}svg.scene g[id^="g-"]:hover{filter:brightness(1.08) drop-shadow(0 0 3px rgba(255,240,190,.9))}' +
    '#kkPop{position:fixed;z-index:180;width:min(300px,calc(100vw - 16px));box-shadow:0 8px 24px rgba(0,0,0,.28)!important}#kkPop .top .mini{margin-left:4px}#kkPop .cost{flex-wrap:wrap;gap:8px}' +
    '#kkHava{margin:-4px 2px 8px;color:var(--mute);font-size:13px}';
  document.head.appendChild(st);
  const sea = $('sea'); if (sea && !$('kkHava')) { const p = document.createElement('p'); p.id = 'kkHava'; sea.parentNode.insertBefore(p, sea.nextSibling); }
  const off = $('offsum'); if (off && !$('kkIs')) { const a = document.createElement('article'); a.id = 'kkIs'; a.className = 'card hide'; a.style.marginBottom = '10px'; off.parentNode.insertBefore(a, off.nextSibling); }
  const kis = $('kkIs'); if (kis) kis.addEventListener('scroll', function (e) { const l = e.target; if (l.classList && l.classList.contains('kkisl')) l.classList.toggle('son', l.scrollTop + l.clientHeight >= l.scrollHeight - 2); }, true);
  const sc = document.querySelector('svg.scene'); if (sc) sc.addEventListener('click', kkSahneTik);
  document.addEventListener('click', function (e) {
    const p = $('kkPop'); if (p && !p.classList.contains('hide') && !p.contains(e.target) && !(e.target.closest && e.target.closest('svg.scene'))) kkPopKapat();
    const b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.dataset.dip) { dipYap(b.dataset.dl, b.dataset.dip); return; }
    if (b.dataset.yet) { yetSec(b.dataset.yet, +b.dataset.yi); return; }
    if (b.dataset.yetsil != null) { yetSil(+b.dataset.yetsil); return; }
    if (b.dataset.kqs != null) { const Q = S.seferQ || []; Q.splice(+b.dataset.kqs, 1); save(); render(); return; }
    if (b.dataset.ktk) { const m = (S.sefer || []).find(function (x) { return x.id === b.dataset.ktk; }); if (m) { m.tekrar = !m.tekrar; toast(m.tekrar ? kkL('🔁 Dönünce tekrar gönderilecek', '🔁 Will be sent again on return') : kkL('Tekrar kapatıldı', 'Repeat turned off')); save(); render(); } return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kkPopKapat(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden || typeof sbBirik !== 'function') return; setTimeout(function () { if (_sbL.length === 1 && !kkSahneAkt && kAyar.sahne !== false) { kkSonDokun = Date.now(); kkSahneOyna(_sbL.pop()); } else sbBirikGoster(); }, 600); }); // 17.393: arkadayken tek savaş bittiyse sahnesi, çoksa tek satır özet
  // ayar: savaş sahnesi
  const am = $('ayMus'); if (am && !$('aySahne')) { const lb = document.createElement('label'); lb.className = 'kch'; lb.innerHTML = '<input type="checkbox" id="aySahne"> <span>Savaş sahnesini göster</span>'; am.closest('label').after(lb); const cb = $('aySahne'); cb.checked = kAyar.sahne !== false; cb.onchange = function () { kAyar.sahne = cb.checked; kSak(); }; }
  try { kkDuzenInit(); } catch (e) { console.error('kkDuzenInit', e); }
  try { if (typeof savasInit === 'function') savasInit(); } catch (e) { console.error('savasInit', e); }
  try { if (typeof sistemInit === 'function') sistemInit(); } catch (e) { console.error('sistemInit', e); }
  try { if (typeof raporInit === 'function') raporInit(); } catch (e) { console.error('raporInit', e); }
  try { if (typeof postaInit === 'function') postaInit(); } catch (e) { console.error('postaInit', e); }
  try { if (typeof icerikInit === 'function') icerikInit(); } catch (e) { console.error('icerikInit', e); }
  const hi = $('hedefInfo'); if (hi) hi.textContent = kkL('Bir hedefe dokun: ordu düşmana göre kendiliğinden ayarlanır, sana göndermek kalır.', 'Tap a target: the army is sized to the enemy automatically, you just send it.');
  dipTick();
  setInterval(kkTick, 2000);
  render();
}

/* ================= DÜZEN: sabit sekme çubuğu, mini kaynak satırı, acemi görünümü ================= */
var kkMiniAcik = false;
function kkAcemi() { return !(S.lv.inf || S.lv.spear || S.lv.arch || S.lv.cav || S.lv.cat) && kkTot(S.ar) < 1 && !(S.sefer || []).length; }
function kkSec(pane, ad) { const h = document.querySelector('#' + pane + ' > h2[data-sec="' + ad + '"]'); if (!h) return []; const w = h.nextElementSibling; return w && w.classList.contains('accw') ? [h, w] : [h]; }
// üst küçük kaynak satırında bir sayıya dokununca adı ve ayrıntısı (ör. "Taş: 72 / 819 · +4,4 /sn")
const KK_KAYNAK_AD = { w: ['Odun', 'Wood'], s: ['Taş', 'Stone'], f: ['Yemek', 'Food'], a: ['Su', 'Water'], g: ['Altın', 'Gold'], i: ['Demir', 'Iron'] };
const KK_CHIP_AD = { chm: ['Mücevher', 'Gems'], chen: ['Enerji', 'Energy'], chh: ['Mutluluk', 'Happiness'], chp: ['Nüfus', 'Population'] };
function kkMiniIpucu(sp) {
  const c = document.querySelectorAll('.res .chip')[+sp.dataset.chx]; if (!c) return;
  const i = c.querySelector('i.ic'), k = i && i.className.split(' ').filter(function (x) { return x !== 'ic'; })[0], v = c.querySelector('b > span:last-child');
  const A = KK_KAYNAK_AD[k] || KK_CHIP_AD[c.id], ad = A ? kkL(A[0], A[1]) : '';
  const sm = c.querySelector('small'), em = c.querySelector('em'), ek = [];
  const smt = sm ? sm.textContent.trim() : '';
  if (smt && /[\/·]/.test(smt)) ek.push(smt.replace(/\s+(nüfus|population)$/i, ''));
  if (em && em.textContent.trim()) ek.push(em.textContent.trim());
  let t = $('kkMiniT'); if (!t) { t = document.createElement('div'); t.id = 'kkMiniT'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = '<b>' + kkEsc(ad) + ':</b> ' + kkEsc((v ? v.textContent : '') + (ek.length ? ' ' + ek.join(' · ') : ''));
  const r = sp.getBoundingClientRect(); t.style.left = Math.max(6, Math.min(window.innerWidth - 220, r.left - 8)) + 'px'; t.style.top = (r.bottom + 6) + 'px';
  t.classList.add('on'); clearTimeout(t._z); t._z = setTimeout(function () { t.classList.remove('on'); }, 2600);
}
function kkUstDuzen() {
  const rs = document.querySelector('.res'), an = $('kkSerit') || document.querySelector('main > .clk'); if (!rs || !an) return;
  if (an.nextElementSibling !== rs) an.after(rs);
}
function kkDuzenInit() {
  const nav = $('tabs'); if (!nav) return;
  // kaynak şeridi: sayfanın en üstünde, her zaman görünür ve kaydırınca yerinde kalır
  if (!$('kkMini')) { const m = document.createElement('div'); m.id = 'kkMini'; const mn = document.querySelector('main') || nav.parentNode; mn.insertBefore(m, mn.firstChild); }
  kkMiniAcik = true;
  // üst düzen: şerit → tarih/simgeler → mevsim satırı → kaynak kartları → haber → köy
  kkUstDuzen(); setTimeout(kkUstDuzen, 0); setTimeout(kkUstDuzen, 1500);
  { const m = $('kkMini'), boy = function () { document.documentElement.style.setProperty('--kmH', m.offsetHeight + 'px'); }; boy(); requestAnimationFrame(boy); setTimeout(boy, 600); if ('ResizeObserver' in window) new ResizeObserver(boy).observe(m, { box: 'border-box' }); else window.addEventListener('resize', boy); }
  // şeride dokununca en üste (kaynak kartlarına) kayar; dokunulan kaynağın kartı kısa süre parlar
  $('kkMini').addEventListener('click', function (e) {
    const sp = e.target.closest && e.target.closest('[data-chx]');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, 0); }
    const c = sp && document.querySelectorAll('.res .chip')[+sp.dataset.chx];
    if (c) { c.classList.remove('kkParla'); void c.offsetWidth; c.classList.add('kkParla'); setTimeout(function () { c.classList.remove('kkParla'); }, 1300); }
  });
  { const st = document.createElement('style'); st.textContent = 'html body #kkMini{cursor:pointer}html body #kkMini b.kmdolu{color:var(--altin,#9a6a06)}.res .chip{outline:3px solid transparent;outline-offset:1px;transition:outline-color .5s}.res .chip.kkParla{outline-color:var(--gold,#C9A145);transition:none}html body #kkMini{position:sticky;top:0;z-index:63;margin:-14px -14px 8px;padding:calc(env(safe-area-inset-top,0px) + 7px) 14px 7px;font-size:13.5px;gap:3px 14px;background:var(--bg);box-shadow:0 7px 10px -9px rgba(0,0,0,.45)}#kkMini:empty{display:none}html #tabs{top:var(--kmH,0px)}html.hbSabit body #haberv{top:var(--kmH,0px)}html.hbSabit body #tabs{top:calc(var(--kmH,0px) + var(--hbH,38px))}html{scroll-padding-top:calc(var(--kmH,0px) + env(safe-area-inset-top,0px))}#kkMini span[data-chx]{cursor:pointer}#kkMini .kmv{font-weight:inherit}#kkMiniT{position:fixed;z-index:60;max-width:260px;padding:6px 10px;border-radius:10px;background:var(--ink,#2a2118);color:var(--paper,#f3ead6);font-size:13px;line-height:1.35;box-shadow:0 3px 10px rgba(0,0,0,.3);opacity:0;pointer-events:none;transform:translateY(-4px);transition:opacity .15s,transform .15s}#kkMiniT.on{opacity:1;transform:none}'; document.head.appendChild(st); }
  const res = document.querySelector('.res');

  // başka sekmeye geçince içerik sekme çubuğunun hemen altından başlasın
  nav.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.tab'))) return;
    requestAnimationFrame(function () { const r = nav.getBoundingClientRect(), ust = parseFloat(getComputedStyle(nav).top) || 0; if (r.top > ust + 1) return; const pane = document.querySelector('.pane:not(.hide)'); if (!pane) return; window.scrollTo(0, Math.max(0, pane.getBoundingClientRect().top + window.scrollY - r.height - ust - 2)); if (typeof gezHizala === 'function') requestAnimationFrame(gezHizala); });
  });
  const sh = document.querySelector('#scout > h2'); if (sh) { const sc = $('scout'), key = 'acc2:p-o:Keşif'; try { if (localStorage.getItem(key) === '1') sc.classList.add('kapali'); } catch (e) { } sh.classList.add('acch'); sh.setAttribute('role', 'button'); sh.tabIndex = 0; const tg = function () { const c = sc.classList.toggle('kapali'); sh.classList.toggle('col', c); try { localStorage.setItem(key, c ? '1' : '0'); } catch (e) { } }; sh.classList.toggle('col', sc.classList.contains('kapali')); sh.addEventListener('click', tg); sh.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } }); }
  const sk = $('strk'); if (sk) { const tg = function () { window.strkAcik = !window.strkAcik; if (typeof renderStreak === 'function') renderStreak(); }; sk.addEventListener('click', function (e) { if (e.target.closest('#strkL')) tg(); }); sk.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'strkL') { e.preventDefault(); tg(); const l = $('strkL'); if (l) l.focus(); } }); }
  const ks = $('hedefv') || $('kmsel'); if (ks && !$('kkAcemiNot')) { const p = document.createElement('p'); p.id = 'kkAcemiNot'; p.className = 'eff hide'; p.style.margin = '8px 2px'; ks.parentNode.insertBefore(p, ks.nextSibling); }
}
function kkDuzenRender() {
  try { kkSekmeKilitCiz(); } catch (e) { }
  const m = $('kkMini');
  if (m) {
    m.classList.toggle('hide', !kkMiniAcik);
    if (kkMiniAcik) {
      // yalnız sayılar değiştiyse var olan öğelerin metni güncellenir (dokunurken öğe yerinden kalkmasın)
      const L = []; document.querySelectorAll('.res .chip').forEach(function (c, ix) { if (c.classList.contains('hide') || c.dataset.mini === '0') return; const i = c.querySelector('i.ic'), v = c.querySelector('b > span:last-child'), e = c.dataset.emo; if (v && (e || i)) L.push({ ix: ix, bas: e ? e + ' ' : '<i class="' + i.className + '"></i>', v: v.textContent }); });
      // nüfus: köylü ve ordu (yalnız sayılar); sınıra gelen sarı olur. Dokununca nüfus kartı parlar.
      try {
        const C = document.querySelectorAll('.res .chip'), ix = function (id) { const e = $(id); return e ? Array.prototype.indexOf.call(C, e) : -1; };
        // 17.90: şerit kartlarla aynı sırada: … ⚡ · 😄 mutluluk · 👥 köylü · ⚔️ ordu · 🔭 keşif
        const hx = ix('chh'), hp = $('rhp');
        if (hx >= 0 && hp && hp.textContent) { const he = $('chh').querySelector('.emo'); L.push({ ix: hx, bas: (he ? he.textContent : '🙂') + ' ', v: hp.textContent, t: kkL('Mutluluk', 'Happiness') }); }
        const px = ix('chp');
        if (px >= 0 && typeof kySayi === 'function') {
          const kv = kySayi(); L.push({ ix: px, bas: '👥 ', v: fmt(kv), d: kv >= kyKapasite(), t: kkL('Köylü', 'Villagers') });
          const o = kkOrduSay(), ox = ix('chor'), kx = ix('chke');
          if (o.ac > 0 || o.ord > 0) L.push({ ix: ox >= 0 ? ox : px, bas: '⚔️ ', v: fmt(o.ord), d: o.ac > 0 && o.as >= o.ac, t: kkL('Ordu (seferdekiler dahil)', 'Army (incl. marching)') });
          // keşif ekibi ordu sayılmaz; ayrı gösterilir (evde + harabe yolunda)
          if (o.ke > 0) L.push({ ix: kx >= 0 ? kx : px, bas: '🔭 ', v: fmt(o.ke), t: kkL('Keşif ekibi (yoldakiler dahil)', 'Scout team (incl. on the road)') });
        }
      } catch (er) { }
      const key = L.map(function (o) { return o.ix + o.bas; }).join('|');
      if (m._k !== key) { m._k = key; m.innerHTML = L.map(function (o) { return '<span data-chx="' + o.ix + '"' + (o.t ? ' title="' + o.t + '"' : '') + '>' + o.bas + '<b class="kmv"></b></span>'; }).join(''); }
      const S2 = m.querySelectorAll('.kmv'); L.forEach(function (o, j) { if (!S2[j]) return; if (S2[j].textContent !== o.v) S2[j].textContent = o.v; if (o.d != null) S2[j].classList.toggle('kmdolu', !!o.d); });
    }
  }
  const rs = document.querySelector('.res'); if (rs) rs.classList.toggle('uc', rs.querySelectorAll('.chip:not(.hide)').length >= 5);
  const ac = kkAcemi(), lv = $('lordv'), not = $('kkAcemiNot');
  if (lv) lv.classList.toggle('hide', ac);
  ['Dünya Kuşatması', 'Taktik', 'Savunma'].forEach(function (a) { kkSec('p-s', a).forEach(function (e) { e.classList.toggle('hide', ac); }); });
  const mis = $('misc'); kkSec('p-s', 'Misilleme').forEach(function (e) { e.classList.toggle('hide', ac || !mis || mis.classList.contains('hide')); });
  try { const mh = document.querySelector('#p-v h2[data-bk="misilleme"]'); if (mh) mh.classList.toggle('hide', !mis || mis.classList.contains('hide')); } catch (er) { } // 15.18: Misilleme artık Savunma sekmesinde
  if (not) { not.classList.toggle('hide', !ac); if (ac) { const t = kkL('🔒 Haydut kampları, lordlar, dünya kuşatması, ve taktik ilk kışlanı kurup asker eğitince açılır.', '🔒 Bandit camps, lords, the world siege, and tactics open once you build your first barracks and train soldiers.'); if (not.textContent !== t) not.textContent = t; } }
}

/* ================= SEKME AÇILIŞI =================
   Oyun basit başlar: yeni oyunda sekme alanında yalnız yanıp sönen "Başla" vardır. Basınca Binalar tek satırı kaplar;
   oyun ilerledikçe yeni sekmeler var olanlardan bölünerek çıkar; bir satır 4 sekmeyi geçince yeni satır eklenir (en çok 12, 3 satır).
   Şartı sağlanmayan sekme gizlidir; bir kez açılan sekme kapanmaz (S.sekA). Koddan gizli bir sekmeye gidilirse ne gerektiği söylenir. */
const KK_SEKME = {
  b: { ac: function () { return true; } },
  g: { ac: function () { return ((S.st && S.st.bu) || 0) > 0; }, git: 'main', m: ['Görevler ilk inşaatın bitince açılır.', 'Quests open when your first building finishes.'] },
  c: { ac: function () { return (S.q || []).length > 0 || stg(S.lv) >= 2; }, git: 'main', m: ['Çanta ilk görev ödülünü alınca açılır (Görevler).', 'The bag opens once you claim your first quest reward (Quests).'] },
  k: { ac: function () { return stg(S.lv) >= 2; }, git: 'main', m: ['Kışla Kasaba çağında açılır. Ana binayı yükselt.', 'Barracks open in the Town age. Upgrade the Town hall.'] },
  o: { ac: function () { return KK_ASK_BINA.some(function (k) { return (S.lv[k] || 0) > 0; }) || kkTot(S.ar || {}) > 0; }, git: 'inf', m: ['Ordu ilk kışlanı kurunca açılır (Kışla → Piyade kışlası).', 'The Army opens once you build your first barracks (Barracks → Infantry barracks).'] },
  s: { ac: function () { if (kkTot(S.ar || {}) > 0 || (S.raporlar || []).length) return true; for (const k in (S.tr || {})) if (S.tr[k] && S.tr[k].n > 0) return true; return false; }, git: 'inf', m: ['Savaş ilk askerini eğitince açılır (Ordu).', 'War opens once you train your first soldier (Army).'] },
  a: { ac: function () { return (S.wave || 1) > 1; }, git: 'inf', m: ['Arena ilk dalgayı kazanınca açılır (Savaş).', 'The Arena opens after you win the first wave (War).'] },
  h: { ac: function () { return stg(S.lv) >= 2 && !!((S.lv.inf || 0) > 0 || S.komkHediye || S.komutan); }, git: 'inf', m: ['Komutan sekmesi ilk kışlanı kurunca açılır: hediye komutanın orada bekler.', 'The Commander tab opens once you build your first barracks: your gift commander waits there.'] },
  p: { ac: function () { return stg(S.lv) >= 3 || !!(typeof kAyar !== 'undefined' && kAyar.yay); }, git: 'main', m: ['Profil, Arena’da krallığını yayınlayınca ya da Şehir çağında açılır.', 'The Profile opens when you publish your kingdom in the Arena, or in the City age.'] },
  l: { ac: function () { return stg(S.lv) >= 2; }, git: 'main', m: ['Lord sekmesi Kasaba çağında, ilk taç ödülünle açılır.', 'The Lord tab opens in the Town age with your first crown reward.'] },
  e: { ac: function () { return kkTot(S.ar || {}) > 0 || (S.st && S.st.tn > 0) || (S.lv.tatk || 0) > 0 || (S.lv.tdef || 0) > 0; }, git: 'inf', m: ['Teçhizat ilk askerini eğitince açılır (Ordu).', 'Gear opens once you train your first soldier (Army).'] },
  v: { ac: function () { return (S.wave || 1) > 1 || stg(S.lv) >= 3; }, git: 'inf', m: ['Savunma ilk dalgayı kazanınca açılır (Savaş): baskınlar o zaman başlar.', 'Defence opens after you win the first wave (War): raids start then.'] },
  u: { ac: function () { return stg(S.lv) >= 2 && (S.wave || 1) > 1; }, git: 'inf', m: ['Üstat sekmesi ilk dalgayı kazanınca açılır (Savaş).', 'The Masters tab opens after you win the first wave (War).'] },
  n: { ac: function () { return stg(S.lv) >= 3 || !!(S.ty && S.ty.g); }, git: 'main', m: ['Lonca Şehir çağında açılır.', 'The Guild opens in the City age.'] },
  r: { ac: function () { return (S.lv.univ || 0) > 0; }, git: 'univ', m: ['Araştırma için önce Üniversite kur (Kasaba çağında açılır).', 'Build the University first for research (opens in the Town age).'] },
  t: { ac: function () { return (S.lv.trader || 0) > 0; }, git: 'trader', m: ['Tüccar, Hazine ve ticaret seferi için önce Tüccar binasını kur (Kasaba çağında açılır).', 'Build the Merchant first for trading, the treasury and trade runs (opens in the Town age).'] }
};
/* Açılış sırası: şartı sağlanan sekmeler bu sırayla, TEK TEK açılır. Yeni açılan sekme parlar; oyuncu ona dokununca
   şartı sağlanmış sıradaki sekme açılır (S.sekYeni). Açılan sekme kapanmaz (S.sekA). */
const KK_SEKME_BEKLE = 60000;
const KK_SEKME_SIRA = ['b', 'g', 'c', 'k', 'h', 'l', 'o', 'e', 's', 'v', 'u', 'a', 'p', 'r', 't', 'n'];
// sekme alanının altındaki "Sıradaki" satırı için kısa şartlar
const KK_SEKME_KISA = { e: ['ilk asker', 'first soldier'], v: ['ilk dalga zaferi', 'first wave victory'], u: ['ilk dalga zaferi', 'first wave victory'], n: ['Şehir çağı', 'City age'], g: ['ilk inşaat', 'first building'], c: ['ilk görev ödülü', 'first quest reward'], k: ['Kasaba çağı', 'Town age'], h: ['Kasaba çağı', 'Town age'], l: ['Kasaba çağı', 'Town age'], o: ['ilk kışla', 'first barracks'], s: ['ilk asker', 'first soldier'], a: ['ilk dalga zaferi', 'first wave victory'], p: ['krallığını yayınla ya da Şehir çağı', 'publish your kingdom or City age'], r: ['Üniversite kur', 'build the University'], t: ['Tüccar binası kur', 'build the Merchant'] };
let kkSekmeOnc = null, kkSekmeAnah = '';
function kkSekmeSart(t) { const k = KK_SEKME[t]; if (!k) return true; try { return !!k.ac(); } catch (e) { return true; } }
function kkSekmeAcik(t) {
  if (t === 'b') return S.basla !== 0;
  if (S.basla === 0) return false;
  if (!KK_SEKME[t]) return true;
  return !!(S.sekA && S.sekA[t]);
}
// sıradaki sekmeyi aç: bekleyen (dokunulmamış) yeni sekme yoksa, şartı sağlanmış ilk kapalı sekme
function kkSekmeIlerle() {
  if (S.basla === 0) return;
  if (!S.sekA) { // ilk kez (eski kayıt): şartı sağlananların hepsi hemen açık, sıra yalnız bundan sonrası için
    S.sekA = {}; KK_SEKME_SIRA.forEach(function (t) { if (t !== 'b' && kkSekmeSart(t)) S.sekA[t] = 1; }); return;
  }
  if (!S.sek16) { S.sek16 = 1; if (Object.keys(S.sekA).length) ['v', 'e', 'u', 'n'].forEach(function (t) { if (kkSekmeSart(t)) { S.sekA[t] = 1; S.tur = S.tur || {}; S.tur[t] = 1; } }); } // 15.18: eski kayıtlarda yeni dört sekme (şartı tamamsa) beklemeden açılır, içerikleri kaybolmasın
  if (!S.sekD) { S.sekD = 1; KK_SEKME_SIRA.forEach(function (t) { if (t !== 'b' && S.sekA[t] && !kkSekmeSart(t)) delete S.sekA[t]; }); if (S.sekYeni && !S.sekA[S.sekYeni]) S.sekYeni = null; } // 15.13: hükümdar adı yüzünden erken açılan Arena/Profil geri alınır
  // parlayan yeni sekmeye dokunulmasa da 60 sn sonra sıradaki açılır (oyuncu beklediği sekmeyi aramasın)
  if (typeof kkTurMesgul === 'function' && kkTurMesgul()) return; // açılan sekmenin tanıtımı bitmeden sıradaki gelmez
  if (S.sekYeni && S.sekA[S.sekYeni] && Date.now() - (S.sekYeniT || 0) < KK_SEKME_BEKLE) return;
  S.sekYeni = null;
  for (let i = 0; i < KK_SEKME_SIRA.length; i++) { const t = KK_SEKME_SIRA[i]; if (t === 'b' || S.sekA[t]) continue; if (kkSekmeSart(t)) { S.sekA[t] = 1; S.sekYeni = t; S.sekYeniT = Date.now(); try { save(); } catch (e) { } return; } }
}
// yeni oyun mu: hiçbir şey yapılmamışsa "Başla" beklenir; ilerlemiş bir kayıtta (eski oyuncu, test) kendiliğinden başlar
function kkBaslaDurum() {
  if (S.basla === 0) { const ilerledi = (S.lv.main || 1) > 1 || ((S.st && S.st.bu) || 0) > 0 || Object.keys(S.up || {}).length > 0; if (ilerledi) S.basla = 1; }
  else if (S.basla == null) S.basla = ((S.lv.main || 1) <= 1 && !((S.st && S.st.bu) || 0) && !Object.keys(S.up || {}).length) ? 0 : 1;
}
function kkBaslaBas() { setTimeout(function () { try { kkHosgeldin(); } catch (e) { } }, 900); S.basla = 1; if (!S.sekA) S.sekA = {}; S.sekD = 1; try { save(); } catch (e) { } try { sfx('tap'); } catch (e) { } kkSekmeKilitCiz(); try { render(); } catch (e) { } window.scrollTo({ top: 0, behavior: 'smooth' }); }
function kkSekmeKilitCiz() {
  const nav = $('tabs'); if (!nav || typeof S === 'undefined' || !S.lv) return;
  kkBaslaDurum(); kkSekmeIlerle();
  const tabs = Array.prototype.slice.call(nav.querySelectorAll('.tab[data-t]')), ac = {}, yeni = [];
  // 17.295: yeni sekme alt çubuktan/menüden (koddan tıklama) açıldıysa da bakılmış sayılır; önce tanıtım bitince parmak açık sekmenin düğmesini yeniden gösteriyordu
  { const on = nav.querySelector('.tab.on[data-t]'); if (on && S.sekYeni && on.dataset.t === S.sekYeni && !document.body.classList.contains('kkEv') && !(typeof turAkt !== 'undefined' && turAkt && turAkt.t === S.sekYeni)) { S.sekYeni = null; try { save(); } catch (x) { } setTimeout(kkSekmeKilitCiz, 1200); } }
  tabs.forEach(function (b) { const t = b.dataset.t, a = kkSekmeAcik(t); ac[t] = a; if (a && kkSekmeOnc && !kkSekmeOnc[t]) yeni.push(b); b.classList.toggle('kkYeniBek', !!(a && S.sekYeni === t)); });
  const bekle = S.basla === 0;
  let bas = $('kkBasla');
  if (bekle && !bas) { bas = document.createElement('button'); bas.id = 'kkBasla'; bas.type = 'button'; bas.className = 'tab'; bas.innerHTML = '▶ ' + kkL('Başla', 'Start'); bas.addEventListener('click', function (e) { e.stopPropagation(); kkBaslaBas(); }); nav.insertBefore(bas, nav.firstChild); }
  if (!bekle && bas) bas.remove();
  document.documentElement.classList.toggle('kkBaslaBek', bekle);
  const gor = bekle ? [bas] : tabs.filter(function (b) { return ac[b.dataset.t]; });
  const anah = (bekle ? 'B' : '') + gor.map(function (b) { return b.dataset.t || 'B'; }).join('');
  if (anah !== kkSekmeAnah) {
    // önceki yerler (bölünme hareketi için)
    const once = {}; if (kkSekmeAnah) tabs.concat(bas ? [bas] : []).forEach(function (b) { if (b.offsetParent) once[b.dataset.t || 'B'] = b.getBoundingClientRect(); });
    kkSekmeAnah = anah;
    const n = gor.length, r = Math.max(1, Math.ceil(n / 4)), taban = Math.floor(n / r), art = n % r;
    tabs.forEach(function (b) { b.classList.toggle('kkGizli', !ac[b.dataset.t] || bekle); });
    let k = 0; for (let j = 0; j < r; j++) { const say = taban + (j < art ? 1 : 0); for (let q = 0; q < say; q++, k++) gor[k].style.gridColumn = 'span ' + (12 / say); }
    nav.style.gridTemplateRows = ''; // satırlar normal sekme boyunda; sekme sayısı arttıkça satır eklenir
    nav.dataset.satir = r; nav.dataset.say = n;
    // FLIP: düğmeler eski yerlerinden yenisine kayar; yeni gelen komşusundan bölünerek çıkar
    if (Object.keys(once).length && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      gor.forEach(function (b) {
        const o = once[b.dataset.t || 'B'], s2 = b.getBoundingClientRect(); if (!s2.width) return;
        if (o && o.width) { b.style.transition = 'none'; b.style.transformOrigin = '0 0'; b.style.transform = 'translate(' + (o.left - s2.left) + 'px,' + (o.top - s2.top) + 'px) scale(' + (o.width / s2.width) + ',' + (o.height / s2.height) + ')'; }
        else { b.classList.remove('kkBolun'); void b.offsetWidth; b.classList.add('kkBolun'); }
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () { gor.forEach(function (b) { if (b.style.transform) { b.style.transition = 'transform .45s cubic-bezier(.3,1.2,.5,1)'; b.style.transform = ''; } }); setTimeout(function () { gor.forEach(function (b) { b.style.transition = ''; b.style.transformOrigin = ''; }); }, 500); }); });
    }
  }
  yeni.forEach(function (b) { if (b.dataset.t !== 'b') try {
    const ek = b.dataset.t === 'c' && Object.keys(S.canta || {}).some(function (k) { return (S.canta[k] || 0) > 0; }) ? kkL(': başlangıç hediyelerin içinde', ': your starting gifts are inside') : b.dataset.t === 'l' ? kkL(': taç ödüllerin Taç yolunda', ': your crown rewards are on the Crown path') : '';
    toast('🔓 ' + kkL((b.textContent || '').trim() + ' sekmesi açıldı' + ek, 'The ' + (b.textContent || '').trim() + ' tab is open' + ek)); } catch (e) { } });
  // sıradaki sekme: ne açılacağı ve şartı (hepsi açıldıysa satır kalkar)
  try {
    let sn = $('kkSonraki'); const st2 = bekle ? null : KK_SEKME_SIRA.find(function (t) { return t !== 'b' && !(S.sekA && S.sekA[t]); });
    if (!st2) { if (sn) sn.remove(); }
    else {
      if (!sn) { sn = document.createElement('button'); sn.id = 'kkSonraki'; sn.type = 'button'; nav.appendChild(sn); sn.addEventListener('click', function (e) { e.stopPropagation(); const t = sn.dataset.s, k = KK_SEKME[t]; if (!k) return; if (kkSekmeSart(t) && S.sekYeni) { const y = document.querySelector('.tab[data-t="' + S.sekYeni + '"]'); if (y) y.click(); return; } toast('🔒 ' + kkL(k.m[0], k.m[1])); kkSekmeGit(k.git); }); }
      const tb = nav.querySelector('.tab[data-t="' + st2 + '"]'), ad = tb ? (tb.textContent || '').trim() : '', hazir = kkSekmeSart(st2) && S.sekYeni, ks = KK_SEKME_KISA[st2] || ['', ''];
      const m = hazir ? '✨ ' + (function () { const y = nav.querySelector('.tab[data-t="' + S.sekYeni + '"]'), ya = y ? (y.textContent || '').trim() : ''; return kkL(ya + ' sekmesine dokun → ' + ad + ' açılır', 'Tap ' + ya + ' → ' + ad + ' opens'); })() : '🔒 ' + kkL('Sıradaki: ' + ad + ' · ' + ks[0], 'Next: ' + ad + ' · ' + ks[1]);
      if (sn.textContent !== m) sn.textContent = m; sn.dataset.s = st2;
    }
  } catch (e) { }
  // yeni oyuncu koruması: Savunma başlığında kalan süre
  try { const h = document.querySelector('h2[data-bk="savunma"]'); if (h && typeof kkKorumaKalan === 'function') { let e = h.querySelector('.kkKor'); const kl = kkKorumaKalan(); if (kl > 0) { if (!e) { e = document.createElement('span'); e.className = 'kkins kkKor'; h.appendChild(e); } const m = '🛡️ ' + kkL('Yeni oyuncu koruması: baskın yok · ', 'New player protection: no raids · ') + tm(Math.ceil(kl / 60000) * 60); if (e.textContent !== m) e.textContent = m; } else if (e) e.remove(); } } catch (e) { }
  // dünya haritası düğmesi Kasaba çağında görünür (17.384; önce Savaş sekmesiyle birlikteydi)
  try { const mb = $('mapBtn'); if (mb) mb.classList.toggle('kkGizliD', bekle || !kkHaritaAcik()); } catch (e) { }
  kkSekmeOnc = bekle ? {} : ac;
  // gizli bir sekmede kalındıysa Binalar'a dön
  const on = nav.querySelector('.tab.on'); if (!bekle && on && on.dataset.t && !ac[on.dataset.t]) { const b = nav.querySelector('.tab[data-t="b"]'); if (b) b.click(); }
}
function kkSekmeGit(k) {
  const c = $('c-' + k), pane = c && c.closest('.pane'), tb = pane && document.querySelector('.tab[data-t="' + pane.id.slice(2) + '"]');
  if (tb && !tb.classList.contains('on') && kkSekmeAcik(tb.dataset.t)) tb.click();
  setTimeout(function () { const el = $('c-' + k); if (el && el.offsetParent) { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { } el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }, 80);
}
(function () {
  // yakalama evresinde: gizli sekmeye koddan gidilirse durdurulur, ne gerektiği söylenir
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#aYayin')) { try { kAyar.yay = 1; kSak(); } catch (x) { } } // krallık yayınlandı (rehberin son adımı, Profil sekmesi)
    const b = e.target.closest && e.target.closest('.tab[data-t]'); if (!b || typeof S === 'undefined') return;
    if (S.basla === 0) { kkBaslaBas(); } // "Sıradaki hedef" gibi bir kısayol Binalar'a götürmek isterse oyun başlar
    if (kkSekmeAcik(b.dataset.t)) {
      if (S.sekYeni === b.dataset.t && e.isTrusted) { S.sekYeni = null; b.classList.remove('kkYeniBek'); try { save(); } catch (x) { } setTimeout(kkSekmeKilitCiz, 1200); } // bakıldı: sıradaki açılabilir
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    const k = KK_SEKME[b.dataset.t]; if (!k || !k.m) return;
    if (kkSekmeSart(b.dataset.t) && S.sekYeni) { const y = document.querySelector('.tab[data-t="' + S.sekYeni + '"]'); try { toast('✨ ' + kkL('Önce yeni açılan ' + (y ? y.textContent.trim() : '') + ' sekmesine bak.', 'First look at the newly opened ' + (y ? y.textContent.trim() : '') + ' tab.')); } catch (x) { } return; }
    try { toast('🔒 ' + kkL(k.m[0], k.m[1])); } catch (x) { }
    kkSekmeGit(k.git);
  }, true);
  const st = document.createElement('style');
  st.textContent = '#tabs .tab.kkGizli{display:none!important}' +
    '#tabs .tab.kkBolun{animation:kkBolun .5s cubic-bezier(.3,1.3,.5,1),kkYeniSek 1.8s ease-out}' +
    '@keyframes kkBolun{from{transform:scale(.2,.6);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes kkYeniSek{0%,35%{box-shadow:0 0 0 2px #7fc36a,0 0 14px rgba(127,195,106,.8)}100%{box-shadow:none}}' +
    '#tabs .tab.kkYeniBek{animation:kkYeniNabiz 1.6s ease-in-out infinite}@keyframes kkYeniNabiz{50%{box-shadow:0 0 0 2px #7fc36a,0 0 12px rgba(127,195,106,.75)}}' +
    '.kkGizliD{display:none!important}#kkSonraki{all:unset;box-sizing:border-box;grid-column:span 12;text-align:center;font-size:12px;font-weight:700;color:var(--mute);padding:2px 6px 0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#kkBasla{grid-column:span 12;font-size:16px;letter-spacing:.08em;animation:kkBaslaYan 1.3s ease-in-out infinite}' +
    '@keyframes kkBaslaYan{50%{filter:brightness(1.35);box-shadow:0 0 0 2px var(--gold,#C9A145),0 0 18px rgba(233,190,70,.7)}}' +
    'html.kkBaslaBek .pane,html.kkBaslaBek #kkHedef{display:none!important}' +
    '@media (prefers-reduced-motion:reduce){#kkBasla,#tabs .tab.kkBolun,#tabs .tab.kkYeniBek{animation:none}}';
  document.head.appendChild(st);
})();
