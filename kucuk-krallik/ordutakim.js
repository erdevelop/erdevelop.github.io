/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ordu takımları (17.109)
   · Ordu sekmesi üç alt bölüm: Takımlar · Birlikler · Keşif (altsekme.js ALTS.o).
   · 5 takım (S.takim). Her takımda en çok 4 komutan (kart kahramanı, kart id'si saklanır) ve istenen sayıda birlik.
     Bir komutan yalnız bir takımda olur. Birlik sayıları takımlar arasında paylaşılır: hiçbir birlikte takımların toplamı
     sahip olunan askeri (evde + seferde) aşamaz. Seferde açık komutan yeri çağa bağlıdır (kahSlot: 1–3).
   · Takım gücü: birliklerin vuruş/can gücü (kkOyuncuGuc ile aynı formül) × komutanların sınıf ve birlik yetenekleri.
   · "Bu takımla sefere": takımın birliklerini ve komutanlarını sefer seçimine yükler ve haritayı açar. Harita hedef kartında
     eski Diziliş 1–3 satırı yerine I–V takım düğmeleri. Takımla çıkan seferde m.tk = takım sırası.
   · Keşif ve "Ordunun tamamı" penceresi sadeleşti (aynı kimlikler korunur).
   Ana oyun betiğinden ÖNCE yüklenir; takimInit, icerikInit içinden çağrılır (atInit'ten önce). */

const OTK_N = 6, OTK_KMAX = 4, OTK_ROMA = ['I', 'II', 'III', 'IV', 'V', 'VI']; // 17.209: 6 birlik (her asker türüne bir birlik kurulabilsin)
const OTK_RENK = { inf: '#c9824a', spear: '#b8a83e', arch: '#6fa65a', cav: '#5a8fc4', cat: '#9a6fc8' };
if (typeof ALTS !== 'undefined') ALTS.o = {
  ad: [['tak', 'Birlik I–VI', 'Squads I–VI', '⚔️'], ['bir', 'Askerler', 'Troops', '🛡️'], ['kes', 'Keşif', 'Scouting', '🔭']],
  bk: { takim: 'tak', ordu: 'bir', egitim: 'bir', techizat: 'bir', kislalar: 'bir', kesif: 'kes' },
  id: { otkmv: 'tak', scout: 'kes', ogBtn: 'bir', ast: 'bir', 'am-a': 'bir', army: 'bir' }
};

/* ---------- veri ---------- */
function otkVeri() {
  if (!Array.isArray(S.takim)) S.takim = [];
  for (let i = 0; i < OTK_N; i++) { const t = S.takim[i]; if (!t || typeof t !== 'object') S.takim[i] = { ad: '', k: [], u: {} }; else { if (!Array.isArray(t.k)) t.k = []; if (!t.u || typeof t.u !== 'object') t.u = {}; } }
  S.takim.length = OTK_N;
  return S.takim;
}
function otkAd(i) { const t = otkVeri()[i]; return (t && t.ad) || kkL('Birlik ', 'Squad ') + OTK_ROMA[i]; }
function otkKart(id) { try { return komk().k[id] || null; } catch (e) { return null; } }
function otkDef(id) { try { return komkDef(id); } catch (e) { return null; } }
function otkBas() { return ''; } // 17.302: baş komutan kalktı; kale komutanı da birliğe girebilir
// takımda gerçekten kullanılabilir komutan kartları (sahip olunan, baş komutan değil)
function otkKomlar(t) { const ak = otkBas(); return (t.k || []).filter(function (id, j, a) { return id && id !== ak && otkKart(id) && otkDef(id) && a.indexOf(id) === j; }).slice(0, OTK_KMAX); }
function otkKomSahip(id) { const T = otkVeri(); for (let i = 0; i < OTK_N; i++) if ((T[i].k || []).indexOf(id) >= 0) return i; return -1; }
// 17.304: birlik yuvaları çağla açılır (Köy 1, her çağda +1, en çok OTK_N); eski kayıtlarda kurulu birlikler korunur
function otkAcikN() { let c = 1; try { c = kkCag(); } catch (e) { } return Math.max(1, Math.min(OTK_N, (c || 1) - 1)); } // 17.307: bir çağ geç (Erdal): Köy/Kasaba 1, Şehir 2 … Cihan Devleti 6
function otkKurulu(i) { const t = (S.takim || [])[i]; if (!t) return false; if ((t.k || []).some(function (x) { return x; })) return true; const u = t.u || {}; for (const k in u) if (u[k] > 0) return true; return false; }
function otkKilitli(i) { return i >= otkAcikN() && !otkKurulu(i); }
function otkCagAd(i) { const a = (typeof CAG_AD !== 'undefined' && CAG_AD[i + 1]) || ['?', '?']; return kkL(a[0], a[1]); }
function otkKilitYazi(i) { return kkL(otkCagAd(i) + ' çağında açılır', 'Unlocks in the ' + otkCagAd(i) + ' age'); }
function otkYer() { try { return Math.min(OTK_KMAX, kahSlot()); } catch (e) { return 1; } }
function otkSahip() { // sahip olunan her birlik: evde + seferde
  const A = {}; const ev = window._kkEvAr || S.ar; for (const k in U) A[k] = Math.floor(ev[k] || 0); // sefer çözülürken evdeki ordu _kkEvAr'da
  (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) if (U[k]) A[k] = (A[k] || 0) + Math.round(m.A[k] || 0); });
  return A;
}
function otkBirlikAcik(k) { return (S.lv[k] || 0) >= 1 || (otkSahip()[k] || 0) > 0; }
// takımın birlikleri: sahip olunanı aşamaz (öncekiler önce alır)
// 17.207: birlik asker sınırı (otkSinir) da uygulanır; kayıttaki istek (t.u) silinmez, sınır büyüyünce asker kendiliğinden döner
function otkDagit() {
  const T = otkVeri(), A = otkSahip(), kal = {}, R = [];
  for (const k in U) kal[k] = A[k] || 0;
  for (let j = 0; j < OTK_N; j++) {
    let cap = otkSinir(j); const o = {};
    for (const k in U) { const v = Math.max(0, Math.floor((T[j].u || {})[k] || 0)), al = Math.max(0, Math.min(v, kal[k], cap)); if (al > 0) { o[k] = al; kal[k] -= al; cap -= al; } }
    R.push(o);
  }
  return R;
}
function otkBirlik(i) { return otkDagit()[i] || {}; }
/* ---------- 17.207: birlik asker sınırı ----------
   Komutan kapasitesi = kışla sınırıyla aynı eğri (Sv ≤20: 10+15·Sv, sonra seviye başına ×1,10) × yıldız/uyanış (komkYC)
   × nadirlik (Nadir 1, Destansı 1,15, Efsanevi 1,3) × Liderlik (5 puan ×1, her puan ±%4).
   Birlik sınırı = lider (1. yer) + yardımcıların %40'ı, × (1 + Komuta zinciri araştırması %1/sv). Komutansız birlik: 1.000 (17.293: asker ×10).
   Komutanı olan oyuncu sefere yalnız Birlik I–VI ile çıkar (17.207: "Elle seç" kalktı), sınır her ordu seferinde geçerlidir. Baş komutan birliğe girmez, sınırı etkilemez. */
const OTK_YARD = .4, OTK_TABAN = 1000, /* 17.293: asker ×10 */ OTK_NADK = { 1: 1, 2: 1.15, 3: 1.3 };
function otkEgri(sv) {
  sv = Math.max(1, Math.floor(sv || 1));
  const ta = typeof KY !== 'undefined' && KY.askTaban != null ? KY.askTaban : 10, ad = typeof KY !== 'undefined' && KY.askSv != null ? KY.askSv : 15;
  const yu = typeof KK_YUM_ASK !== 'undefined' ? KK_YUM_ASK : 20, kt = typeof KY_ASK_KAT !== 'undefined' ? KY_ASK_KAT : 1.10;
  const t = (ta + ad * Math.min(sv, yu)) * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1); return sv > yu ? t * Math.pow(kt, sv - yu) : t; // 17.293: ×10
}
function otkKap(id) {
  const def = otkDef(id), c = otkKart(id); if (!def || !c) return 0;
  let lid = 5; try { if (typeof komkSt === 'function') lid = komkSt(def)[2]; } catch (e) { }
  return Math.round(otkEgri(c.sv || 1) * (typeof komkYC === 'function' ? komkYC(c) : 1) * (OTK_NADK[def.r] || 1) * (.8 + .04 * lid));
}
function otkZincir() { try { return typeof arsBy === 'function' ? arsBy('rZincir') : 0; } catch (e) { return 0; } }
function otkSinir(i, ks) {
  if (!ks) { const t = otkVeri()[i]; ks = t ? otkKomlar(t) : []; }
  ks = ks.slice(0, otkYer()); if (!ks.length) return OTK_TABAN;
  let n = 0; ks.forEach(function (id, j) { n += (j ? OTK_YARD : 1) * otkKap(id); });
  return Math.max(OTK_TABAN, Math.round(n * (1 + otkZincir()) * (typeof iseCarp==='function'?iseCarp('birlik'):1)));
}
function otkTop(A) { let n = 0; for (const k in A) n += A[k] || 0; return n; }
function otkBosta() { const A = otkSahip(), B = {}; for (const k in U) B[k] = A[k] || 0; for (let i = 0; i < OTK_N; i++) { const X = otkBirlik(i); for (const k in X) B[k] -= X[k]; } return B; }
function otkSefer(i) { return (S.sefer || []).find(function (m) { return m.tk === i && !m.ky; }) || null; } // 17.328: köylü kafilesi birliği meşgul etmez

/* ---------- komutan yetenekleri ---------- */
function otkYetX(def, c, o) { return KOMK_OZK * o[1] * ((c && c.sv) || 1) * (c ? komkYC(c) : 1); }
function otkYuz(x) { const v = Math.round(x * 1000) / 10; return String(v).replace('.', kkL(',', '.')); }
function otkYetKisa(id) {
  const def = otkDef(id), c = otkKart(id); if (!def || !def.o || !def.o.length) return { t: '', b: null };
  const o = def.o.find(function (x) { return x[0] === 'birlik'; }) || def.o[0], x = otkYetX(def, c, o);
  const ad = { agir: ['Kuşatma', 'Siege'], guc: ['Güç', 'Power'], loot: ['Ganimet', 'Loot'], hiz: ['Hız', 'Speed'], taktik: ['Taktik', 'Tactics'], yarali: ['Yaralı', 'Wounded'], gor: ['Görüş', 'Sight'] }[o[0]];
  // 17.196: mistik komutanların yeteneği 'buyu' (ad tablosunda yoktu, pencere hata verip açılmıyordu)
  if (o[0] === 'buyu') { const by = { sifa: ['Şifa büyüsü', 'Healing magic'], ates: ['Ateş büyüsü', 'Fire magic'], doga: ['Doğa büyüsü', 'Nature magic'], kehanet: ['Kehanet', 'Prophecy'] }[o[2]] || ['Büyü', 'Magic']; return { t: kkL(by[0], by[1]), b: null }; }
  if (o[0] === 'birlik') return { t: kkT(U[o[2]] ? U[o[2]].n : o[2]) + ' +' + kkL('%', '') + otkYuz(x) + kkL('', '%'), b: o[2] };
  if (!ad) return { t: '', b: null };
  if (o[0] === 'gor') return { t: kkL(ad[0], ad[1]), b: null };
  return { t: kkL(ad[0], ad[1]) + ' +' + kkL('%', '') + otkYuz(x) + kkL('', '%'), b: null };
}
// takım gücü: kkOyuncuGuc formülü, birlik bazında komutan yetenekleriyle
function otkGuc(A, ks) {
  let a = 0, h = 0, a0 = 0, h0 = 0; const ma = {}, mh = {};
  for (const k in U) { ma[k] = 1; mh[k] = 1; }
  let g = 1;
  (ks || []).forEach(function (id, j) {
    const def = otkDef(id), c = otkKart(id); if (!def) return;
    (typeof komkO === 'function' ? komkO(def, c) : def.o).forEach(function (o) { const x = otkYetX(def, c, o); if (o[0] === 'birlik' && ma[o[2]]) { ma[o[2]] *= 1 + x; if (o[3] === 'wa') mh[o[2]] *= 1 + x; } else if (o[0] === 'guc') g *= 1 + x; });
    try { const h1 = kahListe().find(function (x) { return x.kart === id; }); if (h1) g *= kahGuc1(h1, false); } catch (e) { }
    // 17.302: birlik liderinin genel savaş gücü (eskiden baş komutanınki her savaşa ekleniyordu)
    if (!j) g *= 1 + KOMK_OZK * def.g * (typeof komkLidCarp === 'function' ? komkLidCarp(def) : 1) * (c ? komkYC(c) * (c.sv || 1) : 1);
    // 17.300: yetenek ağacı (lider tam, yardımcılar %40)
    if (typeof kyaEtki === 'function') kyaEtki(def, c, j ? KYA_YARD : 1).forEach(function (o) { if (o[0] === 'birlik' && ma[o[2]]) { if (o[3].indexOf('w') >= 0) ma[o[2]] *= 1 + o[1]; if (o[3].indexOf('a') >= 0) mh[o[2]] *= 1 + o[1]; } else if (o[0] === 'guc') g *= 1 + o[1]; });
  });
  for (const k in A) { const n = A[k] || 0; if (n > 0 && AT[k]) { let w = 1, d = 1; try { w = tW(k) * (k === 'cat' ? 1.5 : 1); d = tA(k); } catch (e) { } a0 += n * AT[k] * w; h0 += n * HP[k] * d; a += n * AT[k] * w * ma[k]; h += n * HP[k] * d * mh[k]; } }
  let m = 1; try { const cm = kkSavasCm(); m = Math.sqrt((1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm * (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm); } catch (e) { }
  const v0 = Math.sqrt(a0 * h0) * m, v = Math.sqrt(a * h) * m * g;
  return { v: v, v0: v0, b: v0 > 0 ? v / v0 - 1 : 0 };
}
/* 17.377: en güçlü birliğin gücü (evde ya da yolda), komutanlarıyla. Seçili birlikten ve taktikten bağımsızdır: düşman sayısı
   hangi birliği seçersen seç aynı kalır. Yoldaki birlik ayrıca kendi askerleriyle sayılır; sefer sürerken birliği boşaltmak düşmanı küçültmez. */
let _otkEG = { t: 0, v: 0 };
function otkEnGuc() {
  if (!kahAcik()) return 0; const now = Date.now(); if (now - _otkEG.t < 1000) return _otkEG.v;
  const k0 = window._kahAktif, c0 = window._takCarp, h0 = window._kkGucHesap; let v = 0;
  window._kahAktif = []; window._takCarp = null; window._kkGucHesap = 1;
  try {
    otkTakimVar(); const D = otkDagit(), T = otkVeri();
    for (let i = 0; i < OTK_N; i++) if (otkTop(D[i]) >= 1) v = Math.max(v, otkGucK(i, D[i], otkKomlar(T[i]).slice(0, Math.max(1, otkYer()))).v);
    (S.sefer || []).forEach(function (m) { if (m.tk != null && !m.ky && otkTop(m.A || {}) >= 1) v = Math.max(v, otkGuc(m.A, kahSeferIds(m).map(function (x) { return String(x).replace(/^k_/, ''); })).v); });
  } finally { window._kahAktif = k0; window._takCarp = c0; window._kkGucHesap = h0; }
  _otkEG = { t: now, v: v }; return v;
}
function otkUyum(A, ks) { let n = 0, t = 0; ks.forEach(function (id) { const y = otkYetKisa(id); if (y.b) { t++; if ((A[y.b] || 0) > 0) n++; } }); return { n: n, t: t }; }
function otkKisa(n) { n = Math.round(n || 0); if (n < 10000) return fmt(n); const s = n >= 1e6 ? [n / 1e6, kkL('Mn', 'M')] : [n / 1e3, 'K']; return String(Math.round(s[0] * 10) / 10).replace('.', kkL(',', '.')) + s[1]; }

/* ---------- liste ---------- */
function otkPor(id, cls) {
  const def = otkDef(id); if (!def) return '';
  const r = 'r' + (def.r || 1);
  return (typeof KOMK_RESIM !== 'undefined' && KOMK_RESIM[id]) ? '<img class="' + cls + ' ' + r + '" src="kucuk-krallik/komutan/' + id + '.webp" alt="" loading="lazy" decoding="async">' : '<span class="' + cls + ' ' + r + ' otkem">' + (def.i || '🎖️') + '</span>';
}
function otkDurum(i, A, ks) {
  const m = otkSefer(i); if (m) return ['sf', (m.ph === 'back' ? kkL('Dönüyor ', 'Returning ') : kkL('Seferde ', 'Marching ')) + tm(Math.max(0, ((m.t1 || 0) - Date.now()) / 1000))];
  if (ks.some(function (id) { return kahMesgul('k_' + id); })) return ['sf', kkL('Komutan seferde', 'Commander away')];
  let ev = 0, n = 0; for (const k in A) { n += A[k]; ev += Math.min(A[k], Math.floor(S.ar[k] || 0)); }
  if (!n && !ks.length) return null;
  if (!n) return ['bos', kkL('Asker yok', 'No troops')];
  if (ev < n) return ['eks', kkL('Evde ', 'Home ') + Math.round(ev / n * 100) + '%'];
  return ['ok', kkL('Hazır', 'Ready')];
}
function otkBar(A) { const n = otkTop(A); if (!n) return '<span class="otkbar"></span>'; return '<span class="otkbar">' + Object.keys(U).filter(function (k) { return A[k]; }).map(function (k) { return '<i style="width:' + (A[k] / n * 100) + '%;background:' + OTK_RENK[k] + '"></i>'; }).join('') + '</span>'; }
function otkListeHtml() {
  if (!kahAcik()) return '<article class="card otkbos"><p class="eff" style="margin:0">' + kkL('Birlik kurmak için önce bir komutan işe al: Komutan sekmesi.', 'Hire a commander first to build squads: Commander tab.') + '</p></article>';
  const T = otkVeri(), bos = otkBosta(), rv = Object.keys(S.revir || {}).reduce(function (a, k) { return a + Math.floor(S.revir[k] || 0); }, 0);
  let top = 0, ask = 0, dolu = 0, satir = '';
  for (let i = 0; i < OTK_N; i++) {
    const A = otkBirlik(i), ks = otkKomlar(T[i]), n = otkTop(A);
    if (otkKilitli(i)) { satir += '<div class="otkr otkyeni otkkil" aria-disabled="true"><span class="otkno">' + OTK_ROMA[i] + '</span><span>🔒 ' + otkKilitYazi(i) + '</span></div>'; continue; }
    if (!n && !ks.length) { satir += '<div class="otkr otkyeni" data-tk="' + i + '" role="button" tabindex="0"><span class="otkno">' + OTK_ROMA[i] + '</span><span>＋ ' + kkL('Birlik kur · ' + Math.max(1, otkYer()) + ' komutan, istediğin askerler', 'Build a squad · ' + Math.max(1, otkYer()) + ' commander' + (otkYer() > 1 ? 's' : '') + ', any troops') + '</span></div>'; continue; }
    dolu++; ask += n; const G = otkGuc(A, ks); top += G.v;
    const d = otkDurum(i, A, ks);
    let por = ''; for (let j = 0; j < Math.max(1, otkYer(), ks.length); j++) por += ks[j] ? otkPor(ks[j], 'otkp' + (j ? '' : ' otkl')) : '<span class="otkp otkpe">+</span>'; // 17.217: yalnız açık komutan yerleri
    satir += '<div class="otkr" data-tk="' + i + '" role="button" tabindex="0"><span class="otkno">' + OTK_ROMA[i] + '</span><span class="otkps">' + por + '</span><span class="otkm"><b><span class="otkad">' + kkEsc(otkAd(i)) + '</span>' + (d ? '<i class="otkd ' + d[0] + '">' + d[1] + '</i>' : '') + '</b>' + otkBar(A) +
      '<small>' + Object.keys(U).filter(function (k) { return A[k]; }).map(function (k) { return kkT(U[k].n) + ' ' + otkKisa(A[k]); }).join(' · ') + '</small></span><span class="otkg"><b>' + otkKisa(G.v) + '</b>' + (G.b > .0005 ? '<small>+' + kkL('%', '') + otkYuz(G.b) + kkL('', '%') + '</small>' : '') + '</span></div>';
  }
  const bt = otkTop(bos);
  let h = '<article class="card otkoz"><div><b>' + otkKisa(top) + '</b><small>' + kkL('birleşik güç · ' + dolu + '/' + Math.max(dolu, otkAcikN()) + ' birlik', 'combined power · ' + dolu + '/' + Math.max(dolu, otkAcikN()) + ' squads') + '</small></div><div class="otkozs"><span><b>' + fmt(ask) + '</b> ' + kkL('asker birliklerde', 'in squads') + '</span><span><b>' + fmt(bt) + '</b> ' + kkL('boşta', 'free') + (rv ? ' · <b>' + fmt(rv) + '</b> ' + kkL('revirde', 'wounded') : '') + '</span></div></article>';
  { const o = otkOtoPlan(); if (o) h += '<button type="button" class="otkoto" data-otkoto="1">⚡ ' + kkL('Birlikleri doldur', 'Fill the squads') + '<small>' + [o.kom ? o.kom + kkL(' komutan', o.kom > 1 ? ' commanders' : ' commander') : '', o.ask ? fmt(o.ask) + kkL(' asker', ' troops') : ''].filter(Boolean).join(' · ') + '</small></button>'; }
  h += satir;
  h += '<div class="otkleg">' + Object.keys(U).filter(otkBirlikAcik).map(function (k) { return '<span><i style="background:' + OTK_RENK[k] + '"></i>' + kkT(U[k].n) + '</span>'; }).join('') + '</div>';
  h += '<p class="eff otknot"><small>' + kkL('Birliğe dokun: komutanlarını ve askerlerini seç. Birlik hazırsa “Bu birlikle sefere” onu haritada hedefe gönderir.', 'Tap a squad to pick its commanders and troops. When ready, “March with this squad” sends it to a target on the map.') + '</small></p>';
  return h;
}
/* 17.396: "Birlikleri doldur": açık ve evdeki birliklerin boş komutan yerlerine boştaki en iyi komutanlar, boş asker yerlerine boştaki
   askerler gelir. Elle kurulan hiçbir şey değişmez, yalnız boşluklar dolar. Yardımcı, liderin asker türünden seçilir; askerin
   yarıdan çoğu komutanların türünden, kalanı elde ne varsa ondan. Sıra Birlik I'den başlar (en güçlü birlik önce). */
function otkOtoPlan() {
  try {
    if (!kahAcik()) return null;
    const T = otkVeri(), yer = Math.max(1, otkYer()), sira = [], K = {}, V = {}; let kom = 0, ask = 0;
    for (let i = 0; i < OTK_N; i++) if (!otkKilitli(i) && !otkSefer(i) && !otkKomlar(T[i]).some(function (id) { return kahMesgul('k_' + id); })) { sira.push(i); K[i] = otkKomlar(T[i]).slice(); }
    if (!sira.length) return null;
    const dolu = {}; T.forEach(function (t) { otkKomlar(t).forEach(function (id) { dolu[id] = 1; }); });
    const bk = kahListe().map(function (x) { return x.kart; }).filter(function (id) { return id && otkDef(id) && otkKart(id) && !dolu[id] && !kahMesgul('k_' + id); }).sort(function (a, b) { return otkKap(b) - otkKap(a); });
    for (let j = 0; j < yer; j++) sira.forEach(function (i) {
      if (K[i].length !== j || !bk.length) return;
      let n = 0; if (j) { const b = K[i].map(function (id) { return otkYetKisa(id).b; }).find(Boolean), u = bk.findIndex(function (id) { return b && otkYetKisa(id).b === b; }); if (u >= 0) n = u; }
      K[i].push(bk.splice(n, 1)[0]); kom++;
    });
    // yeni komutanlarla büyüyen sınırda, kayıttaki asker isteğiyle kendiliğinden kaç asker gelecek
    const k0 = T.map(function (t) { return t.k; }), n0 = otkTop(otkBosta()); let bos, D;
    try { sira.forEach(function (i) { T[i].k = K[i]; }); bos = otkBosta(); D = otkDagit(); } finally { T.forEach(function (t, i) { t.k = k0[i]; }); }
    ask = Math.max(0, n0 - otkTop(bos));
    sira.forEach(function (i) {
      const o = Object.assign({}, D[i]); let yr = Math.max(0, otkSinir(i, K[i]) - otkTop(o));
      const koy = function (ks, n) { // n yeri ks türlerine boştaki sayılarıyla orantılı böl
        const top = ks.reduce(function (a, k) { return a + Math.max(0, bos[k] || 0); }, 0); if (top < 1 || n < 1) return;
        const x = Math.min(1, n / top); ks.forEach(function (k) { const v = Math.min(yr, Math.floor(Math.max(0, bos[k] || 0) * x)); if (v > 0) { o[k] = (o[k] || 0) + v; bos[k] -= v; yr -= v; ask += v; } });
      };
      const tip = Object.keys(U).filter(function (k) { return K[i].some(function (id) { return otkYetKisa(id).b === k; }); });
      if (tip.length) koy(tip, Math.floor(yr * .6)); koy(Object.keys(U), yr); V[i] = o;
    });
    return kom || ask >= 10 ? { kom: kom, ask: ask, K: K, V: V } : null;
  } catch (e) { return null; }
}
function otkOto() {
  const P = otkOtoPlan(); if (!P) return; const T = otkVeri();
  Object.keys(P.K).forEach(function (i) { T[i].k = P.K[i]; const u = Object.assign({}, T[i].u); for (const k in P.V[i]) u[k] = Math.max(u[k] || 0, P.V[i][k]); T[i].u = u; });
  try { sfx('build'); } catch (e) { }
  toast('⚡ ' + kkL('Birlikler dolduruldu: ', 'Squads filled: ') + [P.kom ? P.kom + kkL(' komutan', P.kom > 1 ? ' commanders' : ' commander') : '', P.ask ? fmt(P.ask) + kkL(' asker', ' troops') : ''].filter(Boolean).join(' · '));
  _otkH = ''; save(); otkCiz(); render();
}
let _otkH = '';
function otkCiz() {
  const el = $('otkmv'); if (!el) return;
  const p = $('p-o'); if (p && p.classList.contains('hide') && _otkH) return;
  const h = otkListeHtml(); if (h !== _otkH) { _otkH = h; el.innerHTML = h; }
}

/* ---------- düzenleme penceresi ---------- */
let _otkI = -1, _otkFil = '';
/* 17.186: "Önce üst kademe" anahtarı (kademe.js kdmPlan / kdmAyir) */
function otkKdVar(k) { try { const a = kdmSay(k); return a[0] + a[1] + a[2] > 0; } catch (e) { return false; } }
function otkKdPlan(i, A) { const K = (otkVeri()[i] || {}).kd || {}, o = {}; if (typeof kdmPlan !== 'function') return o; const m = otkSefer(i); for (const k in K) if (K[k] && (A[k] || 0) > 0) o[k] = m && m.kd && m.kd[k] ? m.kd[k] : kdmPlan(k, A[k], m || null); return o; }
function otkGucK(i, A, ks) { const e = window._kdmM; window._kdmM = { A: A, kd: otkKdPlan(i, A) }; try { if (typeof _kdmC !== 'undefined') _kdmC = { t: 0 }; return otkGuc(A, ks); } finally { window._kdmM = e; try { _kdmC = { t: 0 }; } catch (x) { } } }
function otkKdYazi(i, k, n) {
  const t = otkVeri()[i] || {}, on = !!(t.kd && t.kd[k]);
  let d = ''; if (on && n > 0) { const p = otkKdPlan(i, (function () { const o = {}; o[k] = n; return o; })())[k] || [0, 0, 0]; d = [2, 1, 0].filter(function (j) { return p[j] > 0; }).map(function (j) { return KDM_AD[j + 1] + ' ' + fmt(p[j]); }).join(' · ') || kkL('boşta üst kademe yok', 'no free higher tiers'); }
  return '<button class="sm otkkd' + (on ? ' on' : ' g') + '" data-otkkd="' + k + '">⬆️ ' + kkL('Önce üst kademe', 'Best tiers first') + '</button><small id="otkkd-' + k + '">' + d + '</small>';
}
function otkPencereHtml(i) {
  const T = otkVeri(), t = T[i], ks = otkKomlar(t), A = otkBirlik(i), sahip = otkSahip(), yer = otkYer(), ak = otkBas();
  let h = '';
  // komutan yerleri
  h += '<div class="otksl">';
  for (let j = 0; j < OTK_KMAX; j++) {
    const id = ks[j];
    if (j >= yer) { h += '<div class="otks kil"><span>🔒</span><small>' + kkL(j === 1 ? 'Krallık çağında açılır' : j === 2 ? 'İmparatorluk çağında açılır' : 'Hanedanlık çağında açılır', j === 1 ? 'Opens in the Kingdom age' : j === 2 ? 'Opens in the Empire age' : 'Opens in the Dynasty age') + '</small></div>'; continue; }
    if (!id) { h += '<div class="otks bos"><span>＋</span><small>' + kkL('Aşağıdan komutan seç', 'Pick a commander below') + '</small></div>'; continue; }
    const def = otkDef(id), y = otkYetKisa(id);
    h += '<button class="otks" data-otkc="' + id + '" title="' + kkL('Birlikten çıkar', 'Remove from squad') + '"><em>' + (j ? kkL('Yardımcı', 'Aide') : '👑 ' + kkL('Lider', 'Leader')) + '</em>' + otkPor(id, 'otksp') + '<b>' + kkEsc(komkAd(def)) + '</b><small>' + kkEsc(y.t) + '</small><small class="otkkp">👥 ' + otkKisa(otkKap(id) * (j ? OTK_YARD : 1)) + '</small><i>✕</i></button>';
  }
  h += '</div>';
  // birlikler
  const n = otkTop(A), G = otkGucK(i, A, ks), U2 = otkUyum(A, ks);
  const sn = otkSinir(i, ks), skal = Math.max(0, sn - n);
  h += '<div class="otkh"><b>' + kkL('Askerler', 'Troops') + '</b><small id="otksn"' + (n >= sn ? ' class="dol"' : '') + '>' + fmt(n) + ' / ' + fmt(sn) + kkL(' asker sınırı', ' troop limit') + '</small></div>';
  h += '<p class="eff otksnb"><small>👥 ' + (ks.length ? kkL('Sınırı komutanlar belirler: lider tam, yardımcılar %' + Math.round(OTK_YARD * 100) + ' katar', 'Commanders set the limit: leader in full, aides add ' + Math.round(OTK_YARD * 100) + '%') + (otkZincir() > 0 ? kkL(' · Komuta zinciri +%' + otkYuz(otkZincir()), ' · Chain of command +' + otkYuz(otkZincir()) + '%') : '') : kkL('Komutansız birliğe en çok ' + OTK_TABAN + ' asker girer: komutan ekle', 'A squad without commanders holds ' + OTK_TABAN + ' troops: add a commander')) + '</small></p>';
  const bonus = {}; ks.forEach(function (id, j) { const def = otkDef(id), c = otkKart(id); (typeof komkO === 'function' ? komkO(def, c) : def.o).forEach(function (o) { if (o[0] === 'birlik') bonus[o[2]] = (bonus[o[2]] || 0) + otkYetX(def, c, o); }); if (typeof kyaEtki === 'function') kyaEtki(def, c, j ? KYA_YARD : 1).forEach(function (o) { if (o[0] === 'birlik' && o[3].indexOf('w') >= 0) bonus[o[2]] = (bonus[o[2]] || 0) + o[1]; }); });
  Object.keys(U).filter(otkBirlikAcik).forEach(function (k) {
    let dig = 0; for (let j = 0; j < OTK_N; j++) if (j !== i) dig += otkBirlik(j)[k] || 0;
    const v0 = A[k] || 0, mx = Math.max(0, Math.min((sahip[k] || 0) - dig, v0 + skal)), v = Math.min(v0, mx);
    h += '<div class="otku"><img loading="lazy" src="kucuk-krallik/birim/' + k + '-k.webp" alt=""><b>' + kkEsc(kkT(U[k].n)) + '</b><input type="range" min="0" max="' + mx + '" value="' + v + '" data-otku="' + k + '" aria-label="' + kkEsc(kkT(U[k].n)) + '" style="--otkr:' + OTK_RENK[k] + '"' + (mx ? '' : ' disabled') + '><span><b id="otkv-' + k + '">' + fmt(v) + '</b><small>/ ' + fmt(mx) + '</small></span><em>' + (bonus[k] ? '+' + kkL('%', '') + otkYuz(bonus[k]) + kkL('', '%') : '') + '</em></div>' + (otkKdVar(k) ? '<div class="otkkdr">' + otkKdYazi(i, k, v) + '</div>' : '');
  });
  h += '<div class="btns otkhb"><button class="sm g" data-otka="bos">' + kkL('Boştakileri ekle', 'Add free troops') + '</button><button class="sm g" data-otka="uy">' + kkL('Komutanlara uygun', 'Match commanders') + '</button><button class="sm g" data-otka="sil">' + kkL('Temizle', 'Clear') + '</button></div>';
  h += '<div class="otkgv"><div><small>' + kkL('Birlik gücü', 'Squad power') + '</small><b id="otkgv">' + otkKisa(G.v) + '</b></div><div><small id="otkgb">' + kkL('Komutan katkısı +%', 'Commander bonus +') + otkYuz(G.b) + kkL('', '%') + '</small><small id="otkgu">' + (U2.t ? kkL('Asker uyumu ', 'Troop match ') + U2.n + '/' + U2.t + (U2.n === U2.t ? ' ✓' : '') : '') + '</small></div></div>';
  if (ak && otkDef(ak)) h += '<p class="eff otknot"><small>👑 ' + kkEsc(komkAd(otkDef(ak))) + kkL(' baş komutan: her sefere zaten katılır, birliğe ayrıca eklenmez.', ' is your commander-in-chief: joins every march already, not added to squads.') + '</small></p>';
  // komutan seçimi
  const L = (typeof kahSirali === 'function' ? kahSirali() : kahListe()).filter(function (x) { return x.kart && x.kart !== ak && otkDef(x.kart); });
  const fil = _otkFil;
  h += '<div class="otkh"><b>' + kkL('Komutan seç', 'Pick commanders') + '</b><small>' + kkL('dokun: ekle / çıkar · basılı tut: kart', 'tap: add / remove · hold: card') + '</small></div>';
  h += '<div class="otkfl"><button class="' + (fil ? '' : 'on') + '" data-otkf="">' + kkL('Hepsi', 'All') + '</button>' + Object.keys(U).filter(otkBirlikAcik).map(function (k) { return '<button class="' + (fil === k ? 'on' : '') + '" data-otkf="' + k + '"><img loading="lazy" src="kucuk-krallik/birim/' + k + '-k.webp" alt="">' + kkEsc(kkT(U[k].n)) + '</button>'; }).join('') + '</div>';
  const L2 = fil ? L.slice().sort(function (a, b) { return (otkYetKisa(b.kart).b === fil) - (otkYetKisa(a.kart).b === fil); }) : L;
  h += '<div class="otkpk">' + (L2.length ? L2.map(function (x) {
    const id = x.kart, def = otkDef(id), c = otkKart(id) || {}, y = otkYetKisa(id), on = ks.indexOf(id) >= 0, sah = otkKomSahip(id), bas = sah >= 0 && sah !== i;
    return '<button class="otkc r' + (def.r || 1) + (on ? ' on' : '') + (bas ? ' dig' : '') + (fil && y.b === fil ? ' uy' : '') + '" data-otkk="' + id + '"><i class="otky">' + '★'.repeat(c.y || 1) + '</i><i class="otkv">' + kkL('Sv', 'Lv') + (c.sv || 1) + '</i>' + otkPor(id, 'otkcp') + '<b>' + kkEsc(komkAd(def)) + '</b><small>' + (y.b ? '<img loading="lazy" src="kucuk-krallik/birim/' + y.b + '-k.webp" alt="' + kkEsc(kkT(U[y.b] ? U[y.b].n : '')) + '">' : '') + kkEsc(y.b ? y.t.replace(/^.*\s(?=\+)/, '') : y.t) + '</small><small class="otkkp">👥 ' + otkKisa(otkKap(id)) + '</small>' + (bas ? '<em>' + kkL('Birlik ', 'Squad ') + OTK_ROMA[sah] + '</em>' : '') + '</button>';
  }).join('') : '<p class="eff">' + kkL('Başka komutan kartın yok: Komutan sekmesinden çağır.', 'No other commander cards: draw some in the Commander tab.') + '</p>') + '</div>';
  // sefer
  const m = otkSefer(i);
  h += '<div class="btns otkalt"><button class="sm g" data-otkad="1">✎ ' + kkL('Adı değiştir', 'Rename') + '</button><button class="sm" data-otkgo="1"' + (n && !m ? '' : ' disabled') + '>🗺️ ' + (m ? kkL('Birlik seferde', 'Squad is marching') : kkL('Bu birlikle sefere', 'March with this squad')) + '</button></div>';
  return h;
}
function otkBaslik(i) { return '<span class="otkno">' + OTK_ROMA[i] + '</span> ' + kkEsc(otkAd(i)); }
function otkAc(i) {
  otkVeri(); if (otkKilitli(i)) { try { toast('🔒 ' + kkL('Birlik ' + OTK_ROMA[i] + ': ', 'Squad ' + OTK_ROMA[i] + ': ') + otkKilitYazi(i)); } catch (e) { } return null; }
  _otkI = i;
  const m = kkMAc(otkBaslik(i), '<div id="otkpv">' + otkPencereHtml(i) + '</div>', function (e, b) {
    if (!b) return; const t = otkVeri()[_otkI]; if (!t) return;
    if (b.dataset.otkc) { t.k = otkKomlar(t).filter(function (x) { return x !== b.dataset.otkc; }); return otkYenile(); }
    if (b.dataset.otkk != null) {
      const id = b.dataset.otkk, ks = otkKomlar(t), j = ks.indexOf(id);
      if (j >= 0) ks.splice(j, 1);
      else {
        const s = otkKomSahip(id); if (s >= 0 && s !== _otkI) { const T = otkVeri(); T[s].k = (T[s].k || []).filter(function (x) { return x !== id; }); }
        if (ks.length >= otkYer()) { if (otkYer() <= 1) ks.length = 0; else return toast(kkL('Birlik dolu: önce bir komutanı çıkar', 'Squad is full: remove a commander first')); }
        ks.push(id);
      }
      t.k = ks; try { sfx('tap'); } catch (x) { } return otkYenile();
    }
    if (b.dataset.otkf != null) { _otkFil = b.dataset.otkf; return otkYenile(); }
    if (b.dataset.otkkd) { if (!t.kd || typeof t.kd !== 'object') t.kd = {}; const k = b.dataset.otkkd; if (t.kd[k]) delete t.kd[k]; else t.kd[k] = 1; save(); try { sfx('tap'); } catch (x) { } return otkYenile(); }
    if (b.dataset.otka) {
      const a = b.dataset.otka, bos = otkBosta();
      if (a === 'sil') t.u = {};
      else if (a === 'bos') { const A = otkBirlik(_otkI); for (const k in U) if (bos[k] > 0) t.u[k] = (A[k] || 0) + bos[k]; }
      else if (a === 'uy') { const A = otkBirlik(_otkI), ks = otkKomlar(t), tip = {}; ks.forEach(function (id) { const y = otkYetKisa(id); if (y.b) tip[y.b] = 1; }); if (!Object.keys(tip).length) return toast(kkL('Birlikteki komutanların asker yeteneği yok', 'These commanders have no troop skill')); for (const k in tip) if (bos[k] > 0) t.u[k] = (A[k] || 0) + bos[k]; }
      return otkYenile();
    }
    if (b.dataset.otkad) { const i0 = _otkI; return kkAdPencere({ baslik: kkL('Birlik adı', 'Squad name'), ad: t.ad || otkAd(i0), kaydet: function (ad) { t.ad = ad; setTimeout(function () { otkAc(i0); }, 30); } }); }
    if (b.dataset.otkgo) return otkSefereHazirla(_otkI, true);
  });
  m.classList.add('otkSh');
  return m;
}
function otkYenile() { const el = $('otkpv'); if (!el || _otkI < 0) return; const sc = el.closest('.kkmk'), y = sc ? sc.scrollTop : 0; el.innerHTML = otkPencereHtml(_otkI); if (sc) sc.scrollTop = y; const h = document.querySelector('#kkM .kkmh h3'); if (h) h.innerHTML = otkBaslik(_otkI); _otkH = ''; save(); otkCiz(); }
function otkKaydirma(e) {
  const r = e.target; if (!r.dataset || !r.dataset.otku || _otkI < 0) return;
  const t = otkVeri()[_otkI], k = r.dataset.otku; let v = Math.max(0, Math.floor(+r.value || 0));
  { const A0 = otkBirlik(_otkI), bas = otkTop(A0) - (A0[k] || 0), sn = otkSinir(_otkI); if (bas + v > sn) { v = Math.max(0, sn - bas); r.value = v; } } // 17.207: birlik sınırı
  t.u[k] = v;
  const s = $('otkv-' + k); if (s) s.textContent = fmt(v);
  const A = otkBirlik(_otkI), ks = otkKomlar(t), G = otkGucK(_otkI, A, ks), U2 = otkUyum(A, ks);
  const kd = $('otkkd-' + k); if (kd && t.kd && t.kd[k]) { const p = otkKdPlan(_otkI, A)[k] || [0, 0, 0]; kd.textContent = [2, 1, 0].filter(function (j) { return p[j] > 0; }).map(function (j) { return KDM_AD[j + 1] + ' ' + fmt(p[j]); }).join(' · ') || kkL('boşta üst kademe yok', 'no free higher tiers'); }
  const g = $('otkgv'); if (g) g.textContent = otkKisa(G.v);
  const gb = $('otkgb'); if (gb) gb.textContent = kkL('Komutan katkısı +%', 'Commander bonus +') + otkYuz(G.b) + kkL('', '%');
  const gu = $('otkgu'); if (gu) gu.textContent = U2.t ? kkL('Asker uyumu ', 'Troop match ') + U2.n + '/' + U2.t + (U2.n === U2.t ? ' ✓' : '') : '';
  { const sn = otkSinir(_otkI, ks), n = otkTop(A), el = $('otksn'); if (el) { el.textContent = fmt(n) + ' / ' + fmt(sn) + kkL(' asker sınırı', ' troop limit'); el.classList.toggle('dol', n >= sn); } }
  if (e.type === 'change') return otkYenile(); // diğer kaydırıcıların üst sınırı da yenilensin
}
/* takımı sefer seçimine yükle; ac: haritayı aç */
function otkSefereHazirla(i, ac, sessiz) {
  const t = otkVeri()[i]; if (!t) return false;
  if (otkSefer(i)) { if (!sessiz) toast(kkL('Bu birlik zaten seferde', 'This squad is already marching')); return false; }
  const A = otkBirlik(i); let n = 0;
  for (const k in U) n += Math.min(A[k] || 0, Math.floor(S.ar[k] || 0));
  if (n < 1) { if (!sessiz) toast(kkL('Birliğin askerleri evde değil', 'The squad’s troops are not home')); return false; }
  for (const k in U) sel[k] = Math.min(A[k] || 0, Math.floor(S.ar[k] || 0));
    const ks = otkKomlar(t).map(function (id) { return 'k_' + id; }).filter(function (id) { return !kahMesgul(id); }).slice(0, otkYer());
  window.w2Kahs = ks; window.w2Kah = ks[0] || null; window.w2AI = null; window.otkSec = i;
  if (!sessiz) _otkSabit = ac ? { i: i, t: Date.now() } : null; // 17.376
  if (sessiz) return true;
  try { sfx('tap'); } catch (e) { }
  if (ac) {
    kkMKapat();
    const b = $('mapBtn2') || $('mapBtn'); if (b && typeof b.onclick === 'function') b.onclick(); else if (typeof mapAc === 'function') mapAc();
    toast(kkL(otkAd(i) + ' hazır: haritada hedef seç', otkAd(i) + ' is ready: pick a target on the map'));
  } else { otkKartYenile(); }
  return true;
}
function otkKartYenile() { ['kmselBig', 'hedefv'].forEach(function (id) { const el = $(id); if (el) el._h = ''; }); render(); }
/* ---------- 17.111: sefer kartı (harita ve Savaş sekmesi) ----------
   Gönderilecek ordu artık takım kartlarıyla seçilir: takıma dokununca birlikleri ve komutanları gelir. Kaydırıcılar ve komutan
   listesi yalnız "Elle seç"te görünür (ya da hiç hazır takım yoksa). Düşman birlik resimleriyle, ganimet simgelerle; altta
   senin gücün ile düşman gücü tek çubukta, beklenen kayıp, yaralı ve cesur sefer kutularda. */
// 17.207: "Elle seç" kalktı (Erdal). Elle seçim yalnız komutan sistemi açılmadan önce (kahAcik değilken) kalır.
function otkElleMi() { return !kahAcik(); }
function otkHazir(i) { const t = otkVeri()[i]; if (!t || otkSefer(i)) return false; const A = otkBirlik(i); for (const k in A) if (Math.floor(S.ar[k] || 0) > 0) return true; return false; }
// 17.208: hazır birlik bul (önce tercih edilen, sonra I→V); yoksa -1
function otkHazirBul(t) { if (t != null && otkHazir(t)) return t; for (let i = 0; i < OTK_N; i++) if (otkHazir(i)) return i; return -1; }
function otkResMi(kind, target) { return kind === 'obj' && (S.mobj || []).some(function (x) { return x.id === target && x.k === 'res'; }); }
/* 17.295: komutan sistemi açılınca (Kasaba) sefere yalnız birlikle çıkılıyor; yeni oyuncu ilk dalgada "Birlik oluştur" penceresinde takılıyordu
   (rehber parmağı oraya gitmiyordu, saldır düğmesi kapalı kalıyordu). Hiç birliği olmayana bir kez Birlik I kendiliğinden kurulur:
   bütün asker türlerini ister (t.u büyük sayı), otkDagit sahip olunanla ve birlik sınırıyla keser; yeni eğitilen askerler de birliğe girer. */
function otkOtoKur() {
  if (S.takimOto || !kahAcik()) return; const T = otkVeri();
  for (let i = 0; i < OTK_N; i++) if (Object.keys(T[i].u || {}).length || (T[i].k || []).length) { S.takimOto = 1; return; }
  const A = otkSahip(); if (!otkTop(A)) return;
  const u = {}; for (const k in U) u[k] = 1e9; T[0].u = u; S.takimOto = 1;
}
function otkTakimVar() { if (!kahAcik()) return false; try { otkOtoKur(); } catch (e) { } const T = otkVeri(); for (let i = 0; i < OTK_N; i++) if (otkTop(otkBirlik(i)) || otkKomlar(T[i]).length) return true; return false; }
// sc: arena / oyuncu saldırısı penceresinde (17.337) seçili birlik; verilirse kartlar data-asb taşır ve harita seçimine dokunmaz
function otkKartlar(sc) {
  const as = sc !== undefined;
  const T = otkVeri(), el = otkElleMi(); let h = '';
  for (let i = 0; i < OTK_N; i++) {
    const A = otkBirlik(i), ks = otkKomlar(T[i]), n = otkTop(A); if (!n && !ks.length) continue;
    const sf = otkSefer(i), hz = otkHazir(i); let ev = 0; for (const k in A) ev += Math.min(A[k], Math.floor(S.ar[k] || 0));
    const G = otkGuc(A, ks), on = as ? sc === i : !el && window.otkSec === i;
    let por = ''; for (let j = 0; j < Math.min(OTK_KMAX, Math.max(1, otkYer())); j++) por += ks[j] ? otkPor(ks[j], 'otkp' + (j ? '' : ' otkl')) : '<span class="otkp otkpe">+</span>';
    h += '<button class="otkt' + (on ? ' on' : '') + (hz ? '' : ' off') + '" data-' + (as ? 'asb' : 'otksf') + '="' + i + '"' + (hz ? '' : ' disabled') + '><i class="otkt0">' + OTK_ROMA[i] + '</i><span class="otkps">' + por + '</span><b>' + kkEsc(otkAd(i)) + '</b><em>' + otkKisa(G.v) + '</em><small>' + (sf ? '⏳ ' + kkL('seferde', 'marching') : !hz ? kkL('asker evde yok', 'troops away') : fmt(ev) + kkL(' asker', ' soldiers') + (ev < n ? ' · ' + Math.round(ev / n * 100) + '%' : '')) + '</small></button>';
  }
  h += '<button class="otkt otke otkk" data-otksf="o"><span>＋</span><b>' + kkL('Birlikler', 'Squads') + '</b><small>' + kkL('kur, düzenle', 'build, edit') + '</small></button>';
  return h;
}
/* 17.337: birliğin sefere katılacak komutanları ve birlik bağlamı (arena, oyuncuya saldırı: sefer kaydı olmadan savaşılır).
   fn, seferdeki gibi birliğin komutanları (_kahAktif) ve "Önce üst kademe" dağılımıyla (_kdmM) çalışır. */
function otkKahs(i) { const t = otkVeri()[i]; if (!t) return []; return otkKomlar(t).map(function (id) { return 'k_' + id; }).filter(function (id) { return !kahMesgul(id) && kahBul(id); }).slice(0, otkYer()); }
function otkEvde(i) { const A = otkBirlik(i), o = {}; for (const k in A) { const n = Math.min(A[k], Math.floor(S.ar[k] || 0)); if (n > 0) o[k] = n; } return o; }
function otkBaglam(i, A, fn, kd) {
  if (i == null) return fn();
  const k0 = window._kahAktif, m0 = window._kdmM, sf = function () { try { _kdmC = { t: 0 }; } catch (e) { } };
  window._kahAktif = otkKahs(i).map(kahBul); window._kdmM = { A: A, kd: kd || otkKdPlan(i, A) }; sf();
  try { return fn(); } finally { window._kahAktif = k0; window._kdmM = m0; sf(); }
}
/* 17.376: hedef etiketleri (Savaş › Hedefler, harita, öneriler) evdeki bütün orduya göre "kolay" diyordu; sefere ise tek birlik gider ve
   kart "kaybedersin" diyordu. Tahmin artık hazır birliklerin her biriyle, hedef kartındaki koşullarla (komutanlar, taktik, kademeler)
   yapılır ve en iyi sonuç veren birlik alınır; hedefe dokununca kartta da o birlik seçili gelir. Düşman sayısı da kartla aynıdır.
   Dönen: { r: sonuç, i: birlik (-1 hazır yok), T: [düşman, çarpan] }; birliksiz oyuncuda null (eski yol: evdeki ordu). */
const OTK_DERECE = ['kaybedersin', 'çok zorlu', 'kazanırsın', 'kolay kazanırsın'];
let _otkSabit = null; // "Bu birlikle sefere" ile seçilen birlik: sonraki hedefte değiştirilmez
function otkSabitBirlik() { return _otkSabit && Date.now() - _otkSabit.t < 300000 && otkHazir(_otkSabit.i) ? _otkSabit.i : -1; }
function otkHedefTahmin(e) {
  if (!kahAcik()) return null;
  const sb = otkSabitBirlik(), L = []; let iyi = null;
  otkTakimVar(); // ilk birlik gerekiyorsa kurulsun
  if (sb >= 0) L.push(sb); else { for (let i = 0; i < OTK_N; i++) if (otkHazir(i)) L.push(i); const j = L.indexOf(window.otkSec); if (j > 0) { L.splice(j, 1); L.unshift(window.otkSec); } } // eşitlikte seçili birlik kalır
  const k0 = window._kahAktif, t0 = window._kkHedefTur, c0 = window._takCarp, w0 = window.w2Kahs;
  try {
    window._kkHedefTur = e.k === 'obj' ? (e.o && e.o.ej ? 'ejder' : 'obj') : e.k;
    (L.length ? L : [-1]).forEach(function (i) {
      if (iyi && iyi.r === OTK_DERECE[3]) return;
      const ks = i < 0 ? [] : otkKahs(i); window.w2Kahs = ks; window._kahAktif = ks.map(kahBul); window._takCarp = null;
      const h = takHedef(e); if (h) { const g = takGorunen(h[0], h[1]); if (g) window._takCarp = takCarp(takCoz(takSecim(), h[0], h[1]), g.t); }
      _kkPG.t = 0; const T = wTargetEnemy(e); if (!T) return;
      if (i < 0) { iyi = { r: 'asker seç', i: -1, T: T }; return; }
      const A = otkEvde(i), r = otkBaglam(i, A, function () { return tahminA(A, T[0], T[1]); });
      const d = OTK_DERECE.indexOf(r), g = d < 2 ? otkGuc(A, otkKomlar(otkVeri()[i])).v : 0; // hiçbiri kazanamıyorsa en güçlü birlik
      if (!iyi || d > iyi.d || (d === iyi.d && g > iyi.g)) iyi = { r: r, i: i, T: T, d: d, g: g };
    });
  } finally { window._kahAktif = k0; window._kkHedefTur = t0; window._takCarp = c0; window.w2Kahs = w0; _kkPG.t = 0; }
  return iyi;
}
function otkSeferOrdu() {
  if (!otkTakimVar()) return null; // takım yoksa eski görünüm
  const bas = otkBas(), bd = bas && otkDef(bas);
  return '<div class="otksec"><div class="otksh"><b>' + kkL('Birliğini seç', 'Pick a squad') + '</b>' + (bd ? '<small>👑 ' + kkEsc(komkAd(bd)) + kkL(' her sefere katılır', ' joins every march') + '</small>' : '') + '</div><div class="otkts">' + otkKartlar() + '</div></div>';
}
/* 17.175: birliği olmayan oyuncuya sefer kartında "takım kur" yönlendirmesi (ilk saldırıda) */
function otkKurIpucu() {
  if (!kahAcik() || otkTakimVar()) return '';
  return '<div class="otkkur"><span>⚔️</span><div><b>' + kkL('Birliğini kur', 'Build your squad') + '</b><small>' + kkL('Askerlerini ve komutanlarını bir birlikte topla; sonraki seferlerde tek dokunuşla gönder.', 'Group your troops and commanders into a squad; send them with one tap next time.') + '</small></div><button class="sm" data-otksf="n">＋ ' + kkL('Birlik oluştur', 'Create squad') + '</button></div>';
}
function otkGucE(E, def) { if (E && E.__hv && typeof hayGuc === 'function') return hayGuc(E.__hv); let a = 0, h = 0; for (const k in E) { const n = E[k] || 0; if (n > 0 && AT[k]) { a += n * AT[k]; h += n * HP[k]; } } return Math.sqrt(a * h) * (def || 1); }
let _otkVsT = null;
function otkVsHtml(A, T) {
  _otkVsT = T || null;
  if (!T || kkTot(A) < 1) return '<span id="w2es"></span><p class="eff" style="margin:0">' + (kahAcik() ? kkL('Bir birlik seç. Hazır birlik yoksa Birlikler’den kur.', 'Pick a squad. If none is ready, build one in Squads.') : kkL('Asker seç.', 'Pick soldiers.')) + '</p>';
  // 17.189: birlik seçiliyse ve "Önce üst kademe" açıksa tahmin ve güç çubuğu o kademelerle (savaşla aynı)
  const si = otkElleMi() ? null : window.otkSec, e0 = window._kdmM;
  if (si != null) { window._kdmM = { A: A, kd: otkKdPlan(si, A) }; try { _kdmC = { t: 0 }; } catch (x) { } }
  let d, ben; const ks = (window.w2Kahs || []).map(function (id) { return String(id).replace(/^k_/, ''); });
  try { d = tahminD(A, T[0], T[1]); ben = otkGuc(A, ks).v; } finally { if (si != null) { window._kdmM = e0; try { _kdmC = { t: 0 }; } catch (x) { } } }
  const kazan = d.r === 'kolay kazanırsın' || d.r === 'kazanırsın';
  const dus = otkGucE(T[0], T[1]), top = ben + dus || 1;
  const yar = Math.floor(d.lost * Math.min(.6, woundFrac()));
  const renk = kazan ? (d.r === 'kolay kazanırsın' ? 'ok' : 'iy') : d.r === 'çok zorlu' ? 'zr' : 'kt';
  return '<div class="otkvl"><span class="me">' + kkL('Sen ', 'You ') + otkKisa(ben) + '</span><span class="otkrz ' + renk + '" id="w2es">' + kkEsc(kkT(d.r)) + '</span><span class="en">' + kkL('Düşman ', 'Enemy ') + otkKisa(dus) + '</span></div>' +
    '<div class="otkvb"><i style="flex:' + Math.max(1, Math.round(ben / top * 1000)) + '"></i><i style="flex:' + Math.max(1, Math.round(dus / top * 1000)) + '"></i></div>' +
    '<div class="otkkv"><div><b>~' + fmt(d.lost) + '</b><small>' + kkL('kayıp', 'losses') + ' / ' + fmt(d.sent) + '</small></div><div><b>' + fmt(yar) + '</b><small>' + kkL('yaralı döner', 'return wounded') + '</small></div>' +
    (d.r === 'kazanırsın' ? '<div><b>+%25</b><small>🎲 ' + kkL('cesur sefer', 'bold march') + '</small></div>' : '<div><b>' + fmt(d.sent) + '</b><small>' + kkL('giden asker', 'soldiers sent') + '</small></div>') + '</div>';
}
function otkDusmanHtml(E) {
  const ks = Object.keys(U).filter(function (k) { return (E[k] || 0) >= .5; }); if (!ks.length) return '';
  return '<span class="otken">' + ks.map(function (k) { return '<span title="' + kkEsc(kkT(U[k].n)) + '"><img loading="lazy" src="kucuk-krallik/birim/' + k + '-k.webp" alt=""><b>' + otkKisa(E[k]) + '</b></span>'; }).join('') + '</span>';
}
function otkGanimetHtml(m) {
  const ic = function (r, v) { return '<span><i class="ic ' + r + '"></i>' + v + '</span>'; };
  return '<span class="otklt">' + ic('w', m[1]) + ic('s', m[2]) + ic('f', m[3]) + ic('g', m[4]) + '</span>';
}
function otkSeferKartKur() {
  if (typeof w2Army === 'function' && !w2Army._tk) {
    const o = w2Army; w2Army = function () {
      let h = o.apply(this, arguments);
      const i = h.indexOf('<div class="btns wrapb hdz"'); if (i >= 0) { const j = h.lastIndexOf('</div></div>'); if (j > i) h = h.slice(0, i) + h.slice(j + 6); } // eski Diziliş satırı
      const t = otkSeferOrdu(); if (t == null) return kahAcik() ? otkKurIpucu() : h;
      return t;
    }; w2Army._tk = 1;
  }
  if (typeof kahSecHtml === 'function' && !kahSecHtml._tk) {
    const o = kahSecHtml; kahSecHtml = function () { if (kahAcik()) return ''; return o.apply(this, arguments); }; kahSecHtml._tk = 1;
  }
  if (typeof w2EkHtml === 'function' && !w2EkHtml._tk) {
    const o = w2EkHtml; w2EkHtml = function (A, T) { if (!otkTakimVar()) return o.apply(this, arguments); return otkVsHtml(A, T) + '<!--otk-->'; }; w2EkHtml._tk = 1;
  }
  if (typeof w2Card === 'function' && !w2Card._tk) {
    const o = w2Card; w2Card = function () {
      _otkVsT = null; let h = o.apply(this, arguments); if (!h) return h;
      // 17.216: komutan açıldı ama hiç birlik yok: eski "Seçtiğin orduyla: asker seç · tüm ordunla …" satırı yanıltıyordu (Sefer gönder kapalı)
      if (!otkTakimVar()) { if (kahAcik()) h = h.replace(/<p class="eff" style="margin:6px 0">(?:Seçtiğin orduyla|With your selected army)[\s\S]*?<\/p>/, '<p class="eff" style="margin:6px 0">' + kkL('Sefere birlikle çıkılır: önce yukarıdaki “Birlik oluştur” ile askerlerini bir birliğe topla.', 'Marches go out as squads: first gather your troops with “Create squad” above.') + '</p>'); return h; }
      // "Seçtiğin orduyla: …" ve kayıp satırı yerine güç çubuğu (w2EkHtml sarmalı içeriği verir; w2EstLive #w2ek'i yeniler)
      { const a = h.search(/<p class="eff" style="margin:6px 0">(?:Seçtiğin orduyla|With your selected army)/), m = '<p class="eff" id="w2ek" style="margin:0 0 6px">', b = h.indexOf(m, a);
        if (a >= 0 && b > a) { const c = h.indexOf('<!--otk--></p>', b); if (c > b) h = h.slice(0, a) + '<div class="otkvs" id="w2ek">' + h.slice(b + m.length, c) + '</div>' + h.slice(c + 14); } }
      // düşman birlik resimleriyle, ganimet simgelerle
      try {
        const e = wEnts().find(wSelIs), T = e && (_otkVsT || wTargetEnemy(e)); // 17.376: güç çubuğuyla aynı düşman
        if (T) h = h.replace(/(Düşman|Enemy): [^<]*?(<br>)/, '<span class="otkenw">' + otkDusmanHtml(T[0]) + '</span>');
      } catch (x) { }
      h = h.replace(/(?:Ganimet|Loot): ([\d.,]+[KMBn]*r?) (?:odun|wood), ([\d.,]+[KMBn]*r?) (?:taş|stone), ([\d.,]+[KMBn]*r?) (?:yemek|food), ([\d.,]+[KMBn]*r?) (?:altın|gold)/, function (m0, a, b, c, d) { return otkGanimetHtml([m0, a, b, c, d]); });
      return '<div class="otkskt">' + h + '</div>';
    }; w2Card._tk = 1;
  }
  // takım yüklüyken hedefe dokunmak orduyu düşmana göre yeniden ayarlamaz; takım seçili değilse ilk hazır takım gelir
  if (typeof w2AutoSel === 'function' && !w2AutoSel._tk) {
    const o = w2AutoSel; w2AutoSel = function (e, risk) {
      if (arguments.length < 2 && kahAcik()) { // 17.329: kaynak alanına da birlik
        if (e && w2Fightable(e)) { const y = otkHedefTahmin(e); if (y && y.i >= 0 && otkSefereHazirla(y.i, false, true)) return; } // 17.376: hedefe en uygun birlik
        if (window.otkSec != null && otkHazir(window.otkSec) && otkSefereHazirla(window.otkSec, false, true)) return;
        for (let i = 0; i < OTK_N; i++) if (otkHazir(i) && otkSefereHazirla(i, false, true)) return;
        window.otkSec = null; window.w2Kahs = []; window.w2Kah = null; for (const k in U) sel[k] = 0; // hazır birlik yok: elle ordu kurulmaz
        return;
      }
      return o.apply(this, arguments);
    }; w2AutoSel._tk = 1;
  }
  document.addEventListener('click', function (e) {
    const b = e.target.closest('[data-otksf]'); if (b) {
      e.stopPropagation(); const v = b.dataset.otksf;
      if (v === 'o') { try { if (window.mapOpen) mapKapa(); } catch (x) { } try { kkMKapat(); } catch (x) { } try { hudSekme('o'); } catch (x) { const t = document.querySelector('.tab[data-t="o"]'); if (t) t.click(); } try { atSec('o', 'tak'); } catch (x) { } return; }
      if (v === 'n') { try { if (window.mapOpen) mapKapa(); } catch (x) { } try { kkMKapat(); } catch (x) { } try { hudSekme('o'); } catch (x) { const t = document.querySelector('.tab[data-t="o"]'); if (t) t.click(); } try { atSec('o', 'tak'); } catch (x) { } setTimeout(function () { otkAc(0); }, 120); return; }
      otkSefereHazirla(+v, false); return;
    }
  }, true);
}

/* ---------- Keşif: sade görünüm (aynı kimlikler) ---------- */
function otkKesifKur() {
  const el = $('scl'); if (!el || el._tk || typeof RU === 'undefined') return; el._tk = 1;
  const amT = $('am-t'), amX = $('am-x'); // olay dinleyicileri olan adet düğmeleri: taşınır
  el.innerHTML = '<article class="card kxk"><div class="kxb"><img loading="lazy" src="kucuk-krallik/ikon/t-e.webp" alt="" onerror="this.remove()"><div><b>' + kkL('Keşif ekibi', 'Scout team') + ' <span class="lv" id="scn"></span></b><small>' + kkL('Harabelere gider, altın bulur · yemek ve su tüketir', 'Searches ruins for gold · eats food and water') + '</small></div></div>' +
    '<i id="otkAmT"></i><div class="foot"><span class="cost" id="scc"></span><span class="btns"><button class="sm g" data-us="sc" id="scs" hidden></button><button class="sm" data-u="sc">' + kkL('Eğit', 'Train') + '</button></span></div><div class="prog off" id="scp"><i id="scg"></i></div></article>' +
    '<article class="card kxk"><div class="kxh"><b>' + kkL('Harabeler', 'Ruins') + '</b><small>' + kkL('ekip sayısı', 'teams') + '</small></div><i id="otkAmX"></i>' +
    RU.map(function (r, i) {
      return '<div class="kxr"><span class="kxi">' + (['🗼', '🏚️', '🏛️', '⛩️', '🏯'][i] || '🏚️') + '</span><span class="kxm"><b>' + kkEsc(kkT(r.n)) + '</b><small>' + r.need + kkL(' keşifçi', ' scouts') + ' · ' + tm(r.t) + ' · ' + kkL('%' + Math.round(r.ok * 100), Math.round(r.ok * 100) + '%') + '</small><small class="kxt" id="rl' + i + '"></small></span><span class="btns"><button class="sm g" data-xs="' + i + '" id="rs' + i + '" hidden></button><button class="sm" data-x="' + i + '" id="rb' + i + '">' + kkL('Gönder', 'Send') + '</button></span><div class="prog off" id="rp' + i + '"><i id="rq' + i + '"></i></div></div>';
    }).join('') + '<p class="eff kxn"><small>ⓘ ' + kkL('1 ekip, harabenin istediği keşifçi kadardır; her ekip ayrı şansını dener, çok büyük ekiplerde verim düşer. Başarısızlıkta ekibin yarısı kaybolur.', 'One team is as many scouts as the ruin needs; each team rolls on its own and very large groups lose efficiency. On failure half the team is lost.') + '</small></p></article>';
  [[amT, 'otkAmT'], [amX, 'otkAmX']].forEach(function (x) { const yer = $(x[1]); if (yer && x[0]) { x[0].style.margin = ''; yer.replaceWith(x[0]); } });
}

/* ---------- Ordunun tamamı: sade pencere ---------- */
function otkOgHtml() {
  const N = ogSayilar(), now = Date.now();
  let topEv = 0, topSef = 0, topEgt = 0, topRev = 0;
  N.ks.forEach(function (k) { if (k === 'sc') return; topEv += N.ev[k]; topSef += N.sef[k]; topEgt += N.egt[k]; topRev += N.rev[k]; });
  let guc = 0; try { _kkPG.t = 0; guc = kkOyuncuGuc(); } catch (e) { }
  let up = { f: 0, a: 0 }; try { up = upk(); } catch (e) { }
  let pop = 0, cp = 0; try { if (typeof kyAskCap === 'function') { for (const k in U) { pop += kyAskSay(k); cp += kyAskCap(k); } } else { pop = armyPop(); cp = popCap(); } } catch (e) { }
  let h = '<div class="ogust"><div><b>' + fmt(topEv + topSef) + '</b><small>' + kkL('asker', 'soldiers') + '</small></div><div><b>' + otkKisa(guc) + '</b><small>' + kkL('güç', 'power') + '</small></div><div><b>' + fmt(topEgt) + '</b><small>' + kkL('eğitimde', 'training') + '</small></div><div><b>' + fmt(topRev) + '</b><small>' + kkL('revirde', 'wounded') + '</small></div></div>';
  h += '<p class="eff ogbak"><small><i class="ic f"></i>' + fmt(Math.round(up.f * 10) / 10) + kkL('/sn', '/s') + ' · <i class="ic a"></i>' + fmt(Math.round(up.a * 10) / 10) + kkL('/sn', '/s') + ' · ⚔️ ' + fmt(pop) + '/' + fmt(cp) + kkL(' kışla', ' barracks') + ' · 🔭 ' + fmt(N.ev.sc + N.sef.sc) + '</small></p>';
  h += '<div class="otkog">' + Object.keys(U).filter(function (k) { return (S.lv[k] || 0) >= 1 || N.ev[k] + N.sef[k] + N.egt[k] > 0; }).map(function (k) {
    const u = U[k], tot = N.ev[k] + N.sef[k];
    return '<div class="ogrow" data-ogu="' + k + '" role="button" tabindex="0"><img loading="lazy" src="kucuk-krallik/birim/' + k + '-k.webp" alt=""><b>' + fmt(tot) + '</b><small>' + kkEsc(kkT(u.n)) + '</small>' + (u.g && u.g.length ? '<small class="ogus">› ' + u.g.map(kkT).join(', ') + '</small>' : '<small class="ogus">&nbsp;</small>') + (N.sef[k] || N.egt[k] || N.rev[k] ? '<small class="ogek">' + (N.sef[k] ? '⚔️' + otkKisa(N.sef[k]) + ' ' : '') + (N.egt[k] ? '🏋️' + otkKisa(N.egt[k]) + ' ' : '') + (N.rev[k] ? '🩹' + otkKisa(N.rev[k]) : '') + '</small>' : '') + '</div>';
  }).join('') + '</div><p class="eff" style="margin:4px 0 0"><small>' + kkL('“›” üstün olduğu asker türü. Ayrıntı için asker türüne dokun.', '“›” is what it beats. Tap a unit for details.') + '</small></p>';
  // takımlar
  if (kahAcik()) {
    const T = otkVeri(); let r = '', top = 0;
    for (let i = 0; i < OTK_N; i++) { const A = otkBirlik(i), ks = otkKomlar(T[i]), n = otkTop(A); if (!n && !ks.length) continue; const G = otkGuc(A, ks); top += G.v; r += '<div class="ogsf" data-oga="tk' + i + '" role="button"><span><b>' + OTK_ROMA[i] + '</b> ' + ks.map(function (id) { return otkPor(id, 'ogpor'); }).join('') + kkEsc(otkAd(i)) + '</span><small>' + fmt(n) + ' · ' + otkKisa(G.v) + '</small></div>'; }
    h += '<h4 class="ogh">' + kkL('Birlikler', 'Squads') + (r ? ' <small>' + otkKisa(top) + kkL(' birleşik güç', ' combined') + '</small>' : '') + '</h4>' + (r || '<p class="eff" style="margin:0"><small>' + kkL('Henüz birlik yok: Ordu › Birlikler.', 'No squads yet: Army › Squads.') + '</small></p>');
  }
  const SF = (S.sefer || []).slice().sort(function (a, b) { return (a.t1 || 0) - (b.t1 || 0); });
  h += '<h4 class="ogh">' + kkL('Seferler', 'Marches') + ' <small>' + SF.length + '</small></h4>';
  if (!SF.length) h += '<p class="eff" style="margin:0"><small>' + kkL('Şu an yolda sefer yok.', 'No marches on the road right now.') + '</small></p>';
  SF.forEach(function (m) {
    let ad = ''; try { ad = seferAd(m); } catch (e) { ad = m.kind; }
    const n = Object.keys(m.A || {}).reduce(function (a, k) { return a + Math.round(m.A[k] || 0); }, 0), kal = Math.max(0, (m.t1 || now) - now);
    h += '<div class="ogsf"><span>' + (m.res ? '⛏️' : '⚔️') + ' <b>' + kkEsc(kkT(ad)) + '</b>' + (m.tk != null && OTK_ROMA[m.tk] ? ' · ' + OTK_ROMA[m.tk] : '') + ' · ' + fmt(n) + '</span><small>' + (m.ph === 'back' ? kkL('dönüş ', 'return ') : m.ph === 'work' ? kkL('iş ', 'work ') : kkL('varış ', 'arrival ')) + ogSure(kal) + '</small></div>';
  });
  // komuta: portre ızgarası
  const L = typeof kahListe === 'function' ? kahListe() : [], ak = otkBas();
  h += '<h4 class="ogh">' + kkL('Komuta', 'Command') + ' <small>' + L.length + '</small></h4>';
  if (!S.komutan) h += '<p class="eff" style="margin:0"><small>' + kkL('Komutan yok: Komutan sekmesinden işe al.', 'No commander: hire one in the Commander tab.') + '</small></p>';
  else h += '<div class="otkogk">' + L.slice().sort(function (a, b) { return (b.kart === ak) - (a.kart === ak) || (b.sv - a.sv); }).map(function (x) {
    const s = x.kart ? otkKomSahip(x.kart) : -1, mg = kahMesgul(x.id);
    return '<span title="' + kkEsc(x.ad) + '">' + (x.kart ? otkPor(x.kart, 'otkcp') : '') + '<b>' + kkEsc(x.ad) + '</b><small>' + (x.kart === ak ? '👑' : s >= 0 ? OTK_ROMA[s] : '') + ' ' + kkL('Sv', 'Lv') + x.sv + (mg ? ' ⏳' : '') + '</small></span>';
  }).join('') + '</div>';
  h += '<div class="btns" style="margin-top:12px;justify-content:flex-end"><button class="sm g" data-oga="o">' + kkL('Birlikler', 'Squads') + '</button><button class="sm g" data-oga="s">' + kkL('Cephe', 'Front') + '</button></div>';
  return h;
}

/* ---------- kurulum ---------- */
function takimInit() {
  const p = $('p-o'); if (!p || $('otkmv')) return;
  const h2 = document.createElement('h2'); h2.dataset.bk = 'takim'; h2.textContent = kkL('Birlikler', 'Squads');
  const sec = document.createElement('section'); sec.id = 'otkmv';
  p.insertBefore(sec, p.firstChild); p.insertBefore(h2, sec);
  sec.addEventListener('click', function (e) { if (e.target.closest('[data-otkoto]')) return otkOto(); const r = e.target.closest('[data-tk]'); if (r) otkAc(+r.dataset.tk); });
  sec.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest('[data-tk]'); if (r) { e.preventDefault(); otkAc(+r.dataset.tk); } });
  document.addEventListener('input', otkKaydirma); document.addEventListener('change', otkKaydirma);
  // her pencere açılışında takım sınıfı kalkar; takım penceresi kendisi ekler
  if (typeof kkMAc === 'function' && !kkMAc._tk) { const o = kkMAc; kkMAc = function () { const m = o.apply(this, arguments); m.classList.remove('otkSh'); if (_otkI >= 0 && !m.querySelector('#otkpv')) _otkI = -1; return m; }; kkMAc._tk = 1; }
  if (typeof kkMKapat === 'function' && !kkMKapat._tk) { const o = kkMKapat; kkMKapat = function () { _otkI = -1; const m = $('kkM'); if (m) m.classList.remove('otkSh'); return o.apply(this, arguments); }; kkMKapat._tk = 1; }
  // Ordunun tamamı: sade görünüm, takım satırı pencereyi açar
  if (typeof ogHtml === 'function') { ogHtml = otkOgHtml; }
  document.addEventListener('click', function (e) { const b = e.target.closest('#ogv [data-oga^="tk"]'); if (b) { e.stopPropagation(); otkAc(+b.dataset.oga.slice(2)); } }, true);
  otkSeferKartKur();
  if (typeof seferGonder === 'function' && !seferGonder._tk) {
    const o = seferGonder; seferGonder = function (kind, target) {
      // 17.208: komutanı olan oyuncunun her ordu seferi bir birlikle çıkar; askerler birliğin (sınırlı) askerleriyle kırpılır
      if (kahAcik()) { // 17.329: kaynak alanına da birlik gider
        let si = window.otkSec; if (si != null && (!otkVeri()[si] || otkSefer(si))) si = window.otkSec = null;
        if (si == null) { const h = otkHazirBul(null); if (h < 0 || !otkSefereHazirla(h, false, true)) return toast(otkTakimVar() ? kkL('Hazır birlik yok: hepsi seferde ya da askerleri evde değil', 'No squad ready: all marching or troops away') : kkL('Önce bir birlik kur: Ordu › Birlikler', 'Build a squad first: Army › Squads')); si = h; }
        const B = otkBirlik(si); for (const k in U) sel[k] = Math.min(sel[k] || 0, B[k] || 0, Math.floor(S.ar[k] || 0));
      }
      const n0 = (S.sefer || []).length, i = window.otkSec; const r = o.apply(this, arguments);
      if (i != null && (S.sefer || []).length > n0) { S.sefer[S.sefer.length - 1].tk = i; if (S.sonSefer) S.sonSefer.tk = i; window.otkSec = null; _otkSabit = null; save(); }
      return r;
    }; seferGonder._tk = 1;
  }
  otkKesifKur();
  try {
    if (typeof BILGI !== 'undefined') BILGI.takim = function () {
      return [['Birlikler', 'Squads'], [
        [['Nasıl çalışır?', 'How does it work?'], ['6 birlik kurabilirsin (her asker türüne bir birlik de olur). Her birlikte en çok 4 komutan (lider + 3 yardımcı; 2., 3. ve 4. yer Krallık, İmparatorluk ve Hanedanlık çağında açılır) ve istediğin kadar asker olur. Bir komutan yalnız bir birlikte bulunur; askerler birlikler arasında paylaşılır. Seferde açık komutan yeri çağa bağlıdır: önce 1, Krallık’ta 2, İmparatorluk’ta 3.', 'You can build 6 squads (one per troop type if you like). Each has up to 4 commanders (leader + 3 aides; seats 2, 3 and 4 open in the Kingdom, Empire and Dynasty ages) and any number of troops. A commander belongs to one squad only; troops are shared out between squads. Open commander slots depend on the age: 1 at first, 2 in the Kingdom, 3 in the Empire.']],
        [['Güç', 'Power'], ['Birlik gücü askerlerin vuruş ve canından hesaplanır; komutanların sınıf etkisi ve asker yetenekleri (ör. Süvari +%5) eklenir. Komutanın yeteneği birlikteki askere uyuyorsa "uyum" sayılır. Birleşik güç bütün birliklerin toplamıdır. Birliğin 1. yerindeki komutan liderdir: savaş gücü ve yetenek ağacı tam sayılır.', 'Squad power comes from the troops’ attack and health, plus the commanders’ class effects and troop skills (e.g. Cavalry +5%). A skill that fits a troop in the squad counts as a "match". Combined power is the sum of all squads. The commander in the 1st slot leads the squad: its battle power and talent tree count in full.']],
        [['Sefer', 'March'], ['Birliğin penceresinde “Bu birlikle sefere” birliğin askerlerini ve komutanlarını seçer, haritayı açar; hedefe dokunup gönder. Haritadaki hedef kartında birlik düğmeleriyle de birlik seçilir. Henüz birliğin yoksa sefer kartındaki “Birlik oluştur” düğmesi seni doğrudan ilk birliğin penceresine götürür.', '“March with this squad” in the squad window picks its troops and commanders and opens the map; tap a target and send. The squad buttons on the map target card pick a squad too.']]]];
    };
  } catch (e) { }
  const st = document.createElement('style');
  st.textContent =
    '#otkmv{display:flex;flex-direction:column;gap:7px}' +
    '.otkoz{display:flex;align-items:center;gap:10px;margin:0!important;padding:10px 12px!important}.otkoz>div:first-child b{font:700 24px Cinzel,Georgia,serif;color:var(--gold,#C9A145);display:block;line-height:1}.otkoz small{color:var(--mute);font-size:11.5px;font-weight:700}' +
    '.otkozs{margin-left:auto;text-align:right;display:flex;flex-direction:column;font-size:12px;color:var(--mute);line-height:1.45}.otkozs b{color:var(--ink,inherit)}' +
    '.otkr{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:var(--card);border:1px solid var(--line);cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08)}.otkr:active{transform:scale(.99)}' +
    '.otkno{width:26px;height:26px;flex:none;border-radius:8px;display:inline-grid;place-items:center;font:700 12px Cinzel,Georgia,serif;color:var(--gold,#C9A145);border:1px solid var(--frame,#7A5A38);background:color-mix(in srgb,var(--frame,#7A5A38) 22%,transparent)}' +
    '.otkps{display:flex;flex:none;align-items:center}.otkp{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 22%;margin-left:-9px;border:2px solid #4f8fc0;background:#111;flex:none}.otkps>:first-child{margin-left:0}.otkp.otkl{width:40px;height:40px;position:relative;z-index:1}' +
    ':is(.otkp,.otksp,.otkcp,.ogpor).r3{border-color:#e3a234!important}:is(.otkp,.otksp,.otkcp,.ogpor).r2{border-color:#a274e0!important}:is(.otkp,.otksp,.otkcp,.ogpor).r1{border-color:#4f8fc0!important}.otkem{display:inline-grid;place-items:center;font-size:18px}' +
    '.otkpe{border:2px dashed var(--line);background:transparent;display:inline-grid;place-items:center;color:var(--mute);font-weight:800}' +
    '.otkm{flex:1;min-width:0;display:flex;flex-direction:column}.otkm b{display:flex;align-items:center;gap:6px;font-size:14px;min-width:0}.otkad{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.otkm small{font-size:11px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.otkd{font-style:normal;font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:9px;white-space:nowrap;flex:none}.otkd.ok{background:#3c5a2a;color:#d6f0b8}.otkd.sf{background:#6a4518;color:#ffdca0}.otkd.eks,.otkd.bos{background:#5a2a22;color:#ffc2b5}' +
    '.otkbar{display:flex;height:6px;border-radius:4px;overflow:hidden;margin:4px 0 2px;background:color-mix(in srgb,var(--line) 70%,transparent)}.otkbar i{display:block;height:100%}' +
    '.otkg{text-align:right;flex:none;display:flex;flex-direction:column}.otkg b{font:700 16px Cinzel,Georgia,serif;color:var(--gold,#C9A145)}.otkg small{font-size:10.5px;color:#7fae4a;font-weight:800}' +
    '.otkyeni{justify-content:flex-start;border-style:dashed;color:var(--mute);font-weight:800;font-size:13px;min-height:54px}' +
    '.otkkil{opacity:.55;cursor:default;font-weight:700}' +
    '.otkleg{display:flex;flex-wrap:wrap;gap:3px 10px;font-size:11px;color:var(--mute);padding:0 4px}.otkleg span{display:flex;align-items:center;gap:4px}.otkleg i{width:9px;height:9px;border-radius:3px;display:block}.otknot{margin:2px 4px!important}' +
    /* pencere */
    '#kkM.otkSh{align-items:flex-end;padding:0}#kkM.otkSh .kkmk{width:min(520px,100%);max-height:min(92vh,92dvh);border-radius:22px 22px 0 0;border-top:2px solid var(--gold,#C9A145);padding:12px 12px calc(14px + env(safe-area-inset-bottom))}' +
    '#kkM.otkSh .kkmh h3{display:flex;align-items:center;gap:8px;font-size:17px}' +
    '.otksl{display:flex;gap:7px;margin-bottom:6px}.otks{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 4px!important;border-radius:12px!important;background:var(--card)!important;border:1px solid var(--line)!important;color:inherit!important;box-shadow:none!important;min-height:104px;justify-content:center}' +
    '.otks em{position:absolute;top:4px;left:6px;font-style:normal;font-size:9.5px;font-weight:800;color:var(--gold,#C9A145)}.otks>i{position:absolute;top:3px;right:6px;font-style:normal;font-size:11px;color:var(--mute)}' +
    '.otksp{width:50px;height:50px;border-radius:50%;object-fit:cover;object-position:50% 22%;border:2px solid #4f8fc0;margin-top:10px}.otks b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.otks small{font-size:10.5px;color:#7fae4a;font-weight:800}' +
    '.otks.bos,.otks.kil{border-style:dashed!important;color:var(--mute)!important;font-weight:800;text-align:center}.otks.bos span,.otks.kil span{font-size:22px}.otks.bos small,.otks.kil small{color:var(--mute);font-weight:700;padding:0 4px}' +
    '.otkh small.dol{color:#e8955a;font-weight:700}.otksnb{margin:0 2px 6px!important}.otksnb small{font-size:11px;color:var(--mute)}.otkc .otkkp,.otks .otkkp{display:block;font-size:10px;color:var(--mute);white-space:nowrap}' +
    '.otkh{display:flex;justify-content:space-between;align-items:baseline;margin:10px 2px 4px}.otkh b{font:700 13px Cinzel,Georgia,serif;color:var(--gold,#C9A145)}.otkh small{font-size:11px;color:var(--mute)}' +
    '.otkkdr{display:flex;align-items:center;gap:8px;margin:0 0 4px 37px;flex-wrap:wrap}.otkkd{font-size:12.5px;padding:4px 10px}.otkkdr small{font-size:11.5px;color:var(--mute)}' +
    '.otku{display:flex;align-items:center;gap:7px;padding:3px 0;border-bottom:1px solid var(--line)}.otku img{width:30px;height:30px;flex:none}.otku>b{width:66px;font-size:12.5px;flex:none}.otku input{flex:1;min-width:0;accent-color:var(--otkr)}.otku span{width:70px;text-align:right;display:flex;flex-direction:column;line-height:1.15}.otku span b{font-size:12.5px}.otku span small{font-size:10px;color:var(--mute)}.otku em{width:40px;font-style:normal;font-size:10.5px;color:#7fae4a;font-weight:800;text-align:right}' +
    '.otkhb{gap:5px!important;margin-top:6px;flex-wrap:wrap}.otkhb button{flex:1;padding:5px 4px!important;font-size:12px!important}' +
    '.otkgv{display:flex;justify-content:space-between;align-items:center;margin:8px 0 2px;padding:7px 10px;border-radius:12px;background:color-mix(in srgb,#6f9446 22%,var(--card));border:1px solid color-mix(in srgb,#6f9446 60%,transparent)}.otkgv b{font:700 19px Cinzel,Georgia,serif;color:var(--gold,#C9A145);display:block}.otkgv small{display:block;font-size:11px;font-weight:700}.otkgv>div:last-child{text-align:right}' +
    '.otkfl{display:flex;gap:4px;overflow-x:auto;padding-bottom:3px;margin-bottom:5px}.otkfl button{flex:none;padding:3px 8px!important;font-size:11.5px!important;border-radius:9px!important;background:var(--card)!important;color:var(--mute)!important;border:1px solid var(--line)!important;box-shadow:none!important;display:flex;align-items:center;gap:3px;min-height:0!important}.otkfl button.on{color:var(--gold,#C9A145)!important;border-color:var(--gold,#C9A145)!important}.otkfl img{width:15px;height:15px}' +
    '.otkpk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.otkc{position:relative;display:flex;flex-direction:column;align-items:center;padding:5px 2px 4px!important;border-radius:10px!important;background:var(--card)!important;border:1px solid var(--line)!important;color:inherit!important;box-shadow:none!important;min-width:0;min-height:0!important}' +
    '.otkc.on{border-color:var(--gold,#C9A145)!important;box-shadow:inset 0 0 0 1px var(--gold,#C9A145)!important}.otkc.dig{opacity:.55}.otkc.uy{background:color-mix(in srgb,#6f9446 18%,var(--card))!important}' +
    '.otkoto{width:100%;margin:0 0 8px;display:flex;align-items:center;justify-content:center;gap:4px 10px;flex-wrap:wrap}.otkoto small{font-weight:600;opacity:.9}' +
    '.otkcp{width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:50% 22%;border:2px solid #4f8fc0;background:#111}.otkc b{font-size:10.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}.otkc small{font-size:9.5px;font-weight:800;color:#7fae4a;display:flex;align-items:center;gap:2px;white-space:nowrap;max-width:100%;overflow:hidden}.otkc small img{width:13px;height:13px}' +
    '.otky{position:absolute;top:2px;left:4px;font-style:normal;font-size:8.5px;color:#f0c030;letter-spacing:-1px}.otkv{position:absolute;top:2px;right:3px;font-style:normal;font-size:9px;font-weight:800;background:rgba(0,0,0,.6);color:#fff;padding:0 3px;border-radius:5px}' +
    '.otkc em{position:absolute;top:34px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9px;font-weight:800;background:rgba(0,0,0,.75);color:var(--gold,#C9A145);padding:0 4px;border-radius:5px;white-space:nowrap}' +
    '.otkalt{gap:6px!important;margin-top:12px;position:sticky;bottom:-14px;padding:8px 0 4px;background:var(--card)}.otkalt button:last-child{flex:1}' +
    '.otksfr{margin:8px 0 0;gap:4px;align-items:center}.otksfr small{color:var(--mute)}' +
    /* 17.111 sefer kartı */
    '.otkkur{display:flex;align-items:center;gap:9px;margin:8px 0 6px;padding:9px 10px;border-radius:12px;border:1px solid var(--gold,#C9A145);background:color-mix(in srgb,var(--gold,#C9A145) 13%,var(--card))}.otkkur>span{font-size:22px;flex:none}.otkkur>div{flex:1;min-width:0;display:flex;flex-direction:column}.otkkur b{font:700 13.5px Cinzel,Georgia,serif;color:var(--gold,#C9A145)}.otkkur small{font-size:11.5px;color:var(--mute);line-height:1.3}.otkkur button{flex:none;white-space:nowrap}' +
    '.otksec{margin:8px 0 4px}.otksh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:5px}.otksh b{font:700 13px Cinzel,Georgia,serif;color:var(--gold,#C9A145)}.otksh small{font-size:11px;color:var(--mute);text-align:right}' +
    '.otkts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
    '@media (max-width:360px){.otkr{gap:6px;padding:8px}.otkr .otkp{width:28px;height:28px;margin-left:-13px}.otkr .otkp:first-child{margin-left:0}}' +
    '.otkt{position:relative;display:flex!important;flex-direction:column;align-items:center;gap:0;padding:6px 3px 5px!important;min-height:0!important;border-radius:12px!important;background:var(--card)!important;border:1px solid var(--line)!important;color:inherit!important;box-shadow:none!important;min-width:0}' +
    '.otkt.on{border-color:var(--gold,#C9A145)!important;box-shadow:inset 0 0 0 1px var(--gold,#C9A145)!important;background:color-mix(in srgb,var(--gold,#C9A145) 14%,var(--card))!important}.otkt.off{opacity:.45}' +
    '.otkt0{position:absolute;top:3px;left:6px;font:700 10px Cinzel,Georgia,serif;font-style:normal;color:var(--gold,#C9A145)}.otkt .otkps{margin:1px 0 2px}.otkt .otkp{width:28px;height:28px;margin-left:-8px}.otkt .otkp.otkl{width:32px;height:32px}.otkt .otkps>:first-child{margin-left:0}' +
    '.otkt b{font-size:11.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.otkt em{font:700 14px Cinzel,Georgia,serif;font-style:normal;color:var(--gold,#C9A145);line-height:1.2}.otkt small{font-size:9.5px;color:var(--mute);white-space:nowrap}' +
    '.otke{border-style:dashed!important;justify-content:center;min-height:86px!important}.otke span{font-size:18px}.otkk{opacity:.75}' +
    '.otkel{margin-top:6px;padding:6px 8px;border-radius:12px;border:1px dashed var(--line)}' +
    '.otkvs{margin:8px 0 6px;padding:9px 10px;border-radius:14px;background:color-mix(in srgb,var(--line) 35%,var(--card));border:1px solid var(--line)}' +
    '.otkvl{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;font-weight:800}.otkvl .me{color:#6fa0d6}.otkvl .en{color:#d2735f}' +
    '.otkrz{padding:2px 10px;border-radius:10px;font-size:12px;font-weight:800;white-space:nowrap;background:#3c5a2a!important;color:#d6f0b8!important}.otkrz.iy{background:#4f6b2a!important}.otkrz.zr{background:#6a5518!important;color:#ffe9a0!important}.otkrz.kt{background:#6a2a22!important;color:#ffc2b5!important}' +
    '.otkvb{display:flex;height:11px;border-radius:6px;overflow:hidden;margin:6px 0}.otkvb i{display:block}.otkvb i:first-child{background:#5a8fc4}.otkvb i:last-child{background:#a04a38}' +
    '.otkkv{display:flex;gap:6px}.otkkv div{flex:1;text-align:center;padding:4px 2px;border-radius:10px;background:color-mix(in srgb,var(--bg) 60%,transparent)}.otkkv b{display:block;font-size:14px}.otkkv small{font-size:10px;color:var(--mute)}' +
    '.otkenw{display:block;margin:2px 0 4px}.otken{display:flex;gap:4px}.otken span{flex:1;display:flex;flex-direction:column;align-items:center;padding:2px 0;border-radius:10px;border:1px solid color-mix(in srgb,#a04a38 55%,transparent);background:color-mix(in srgb,#a04a38 10%,transparent)}.otken img{width:30px;height:30px}.otken b{font-size:12px;color:#d2735f}' +
    '.otklt{display:inline-flex;flex-wrap:wrap;gap:4px 10px;font-weight:800;vertical-align:middle}.otklt span{display:inline-flex;align-items:center;gap:3px}' +
    '.otkskt .foot .btns>button:not(.g){padding:10px 18px!important;font-size:15px!important}.otkskt .foot{flex-wrap:wrap}.otkskt .foot>small{flex:1 1 120px;min-width:0;font-size:11px}' +
    /* keşif */
    '.kxk{padding:10px 12px!important}.kxb{display:flex;align-items:center;gap:8px;margin-bottom:6px}.kxb img{width:34px;height:34px}.kxb b{font-size:14px;display:flex;align-items:center;gap:6px}.kxb small{display:block;font-size:11.5px;color:var(--mute)}' +
    '#scl #am-t button,#scl #am-x button{padding:4px 0!important;font-size:12px!important;min-height:0!important}#scl .foot{margin-top:6px}' +
    '.kxh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}.kxh b{font-size:14px}.kxh small{font-size:11px;color:var(--mute)}' +
    '.kxr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0 6px;border-top:1px solid var(--line)}.kxr:first-of-type{margin-top:6px}.kxi{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:18px;background:color-mix(in srgb,var(--line) 60%,transparent);flex:none}' +
    '.kxm{flex:1;min-width:0;display:flex;flex-direction:column}.kxm b{font-size:13.5px}.kxm small{font-size:11px;color:var(--mute)}.kxm .kxt{color:#7fae4a;font-weight:700}.kxr .btns button{padding:6px 10px!important;font-size:12.5px!important}.kxr .prog{flex-basis:100%;margin:0}.kxn{margin:8px 0 0!important}' +
    /* ordunun tamamı */
    '.otkog{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:10px}.otkog .ogrow{display:flex!important;flex-direction:column;align-items:center;gap:0!important;padding:5px 2px!important;border:1px solid var(--line)!important;border-radius:12px;text-align:center}.otkog img{width:42px;height:42px}.otkog b{font-size:14px}.otkog small{font-size:10px;color:var(--mute);line-height:1.2}.otkog .ogus{color:#7fae4a;font-weight:700}.otkog .ogek{font-size:9.5px}' +
    '.ogsf[data-oga]{cursor:pointer}.ogsf .ogpor{margin-right:2px!important}' +
    '.otkogk{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}.otkogk span{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}.otkogk .otkcp{width:40px;height:40px}.otkogk b{font-size:10.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.otkogk small{font-size:9.5px;color:var(--mute)}';
  document.head.appendChild(st);
  setInterval(function () { try { otkCiz(); } catch (e) { } }, 1000);
  setTimeout(function () { try { otkCiz(); } catch (e) { } }, 50);
}

/* 17.222: birlik penceresinde komutana basılı tutunca kartı (arka yüz: biyografi, istatistik, yetenekler) açılır; seçim değişmez */
(function () {
  let zm = null, x0 = 0, y0 = 0, yut = 0;
  function iptal() { if (zm) { clearTimeout(zm); zm = null; } }
  function kapat() { const m = document.getElementById('otkKD'); if (m) m.classList.remove('on'); }
  function ac(id) {
    const def = typeof komkDef === 'function' ? komkDef(id) : null; if (!def) return;
    const c = (komk().k || {})[id] || {};
    let m = document.getElementById('otkKD');
    if (!m) {
      m = document.createElement('div'); m.id = 'otkKD'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.addEventListener('click', function (e) {
        if (e.target.closest('.kmkf') && !e.target.closest('[data-otkkx]')) return; // kartı çevir (komutanbio.js)
        e.stopPropagation(); kapat();
      });
      document.body.appendChild(m);
    }
    const kart = typeof komkCevirHtml === 'function' ? komkCevirHtml(def, c, { arka: 1 }) : komkKartHtml(def, c, { buyuk: 1 });
    m.innerHTML = '<div class="otkkdk"><div class="kmkdt">' + kart + '</div><small>' + kkL('Kartı çevirmek için dokun · kapatmak için dışarı dokun', 'Tap the card to flip · tap outside to close') + '</small></div><button class="otkkdx" data-otkkx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button>';
    m.classList.add('on');
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { }
    try { sfx('tap'); } catch (x) { }
  }
  window.otkKartGoster = ac;
  function hedef(t) { return t && t.closest ? t.closest('#otkpv [data-otkk],#otkpv [data-otkc]') : null; }
  document.addEventListener('pointerdown', function (e) {
    iptal(); const b = hedef(e.target); if (!b || (e.button && e.button !== 0)) return;
    x0 = e.clientX; y0 = e.clientY;
    const id = b.dataset.otkk || b.dataset.otkc;
    zm = setTimeout(function () { zm = null; yut = Date.now(); ac(id); }, 420);
  }, true);
  document.addEventListener('pointermove', function (e) { if (zm && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) iptal(); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, iptal, true); });
  // uzun basıştan sonra gelen tıklama seçimi değiştirmesin (ve açılan pencereyi hemen kapatmasın)
  window.addEventListener('click', function (e) { if (yut && Date.now() - yut < 1500) { yut = 0; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (hedef(e.target)) e.preventDefault(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
  const st = document.createElement('style');
  st.textContent = '#otkpv .otkc,#otkpv .otks{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#otkpv .otkc *,#otkpv .otks *{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
    '#otkKD{position:fixed;inset:0;z-index:320;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(8,10,9,.72);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    '#otkKD.on{display:flex;animation:kbyf .18s ease-out}' +
    '#otkKD .otkkdk{width:min(92vw,340px);max-height:calc(100dvh - 32px);overflow:auto;display:flex;flex-direction:column;gap:8px}#otkKD .otkkdk>small{text-align:center;color:#ddd;font-size:11.5px}' +
    '#otkKD .otkkdx{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:40px!important;min-width:0!important;height:40px;min-height:0;padding:0!important;border-radius:50%!important;box-shadow:none;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:18px}';
  document.head.appendChild(st);
})();
