/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · İçerik ve geç oyun dengesi
   Sayı biçimi, düşman gücünün oyuncuyla büyümesi, ganimet tabanı, lord kademeleri ve sancaklar,
   kahramanlar, haftalık etkinlik, başarım listesi, inşaat ustası ve kısa bildirimler.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. Oyun hazır olunca icerikInit() çağrılır. */

/* ================= SAYI BİÇİMİ ================= */
// üretim hızı ve küçük sayılar: 0,015 · 1,2 · 48,5 · 7.500 · 1,25Mn
function fmtR(x) {
  x = +x || 0; const a = Math.abs(x);
  if (a >= 1000) return fmt(x);
  const d = a < 1 ? 3 : a < 100 ? 1 : 0;
  return x.toLocaleString(EN() ? 'en-GB' : 'tr', { maximumFractionDigits: d, minimumFractionDigits: 0 });
}
function fmtS(x) { return (x >= 0 ? '+' : '−') + fmtR(Math.abs(x)); }

/* ================= DÜŞMAN GÜCÜ ================= */
// oyuncunun savaş çarpanı (taç, kalıntı, harikalar, taç ağacı, komutan)
function kkSavasCm() { return (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul(); }
// bir ordunun kaba gücü: toplam vuruş × toplam can (karekök). Savaş motoru da bu ikisiyle çalışır.
function kkOrduGuc(A) { let a = 0, h = 0; for (const k in A) { const n = +A[k] || 0; if (n > 0 && AT[k]) { a += n * AT[k]; h += n * HP[k]; } } return Math.sqrt(a * h); }
let _kkPG = { t: 0, v: 0 };
// oyuncunun tüm ordusu (evdeki + seferdeki), çarpanlarıyla
function kkOyuncuGuc() {
  const now = Date.now(); if (now - _kkPG.t < 1000) return _kkPG.v;
  // 16.20: sefer çözülürken S.ar geçici olarak seferdeki birlik olur (seferCoz0); o an evdeki ordu _kkEvAr'da.
  // Yoksa seferdeki birlik hem S.ar'dan hem S.sefer'den iki kez sayılır ve düşman tabanı ikiye katlanır.
  const ev = window._kkEvAr || S.ar;
  const A = {}; for (const k in U) A[k] = ev[k] || 0;
  (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) A[k] = (A[k] || 0) + (m.A[k] || 0); });
  let a = 0, h = 0; for (const k in A) { const n = A[k]; if (n > 0 && AT[k]) { let w = 1, d = 1; try { w = tW(k) * (k === 'cat' ? 1.5 : 1); d = tA(k); } catch (e) { } a += n * AT[k] * w; h += n * HP[k] * d; } }
  let v = Math.sqrt(a * h); window._kkGucHesap = 1;
  // 16.20: vuruş/savunma eğitimi savaş motoruyla aynı oranda (kkEgitBon); eskiden sv başına %8 sayılıyordu
  try { const cm = kkSavasCm(), ma = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm, ha = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; v *= Math.sqrt(ma * ha); } catch (e) { }
  window._kkGucHesap = 0; _kkPG = { t: now, v: v }; return v;
}
// düşman, oyuncu gücünün en az f katı olsun: geç oyunda dalgalar ve kamplar boş geçmesin
function kkTaban(E, mult, f, P0) {
  if (!(f > 0)) return E;
  const P = P0 > 0 ? P0 : kkOyuncuGuc(), e = kkOrduGuc(E) * mult;
  if (!(P > 0) || !(e > 0) || e >= f * P) return E;
  const s = f * P / e, o = {}; for (const k in E) o[k] = Math.max(1, Math.round(E[k] * s)); return o;
}
// 17.377 (Erdal seçti): birlikle gidilen hedeflerde (dalga, bölge, kamp, ejder ini, av) taban bütün orduya değil en güçlü birliğe göre;
// sefere tek birlik gittiği için geç oyunda düşman hiçbir birlikle yenilemiyordu. Birliği olmayanda eskisi gibi bütün ordu.
function kkSeferTaban(E, mult, f) { let P = 0; try { P = typeof otkEnGuc === 'function' ? otkEnGuc() : 0; } catch (e) { } return kkTaban(E, mult, f, P); }
function kkDalgaTaban(w) { return w % 5 === 0 ? .5 : .3; }
function kkKampMin() { return Math.max(1, Math.round((S.wave || 1) * .4)); }
function enemyT(lv) { return kkSeferTaban(enemy(lv), 1 + .02 * (lv - 1), .25); }
function enemyC(lv) { return kkSeferTaban(enemy(lv), 1 + .02 * (lv - 1), .2); }
// kamp ya da ejder ini: [düşman, çarpan]
function kkKampDusman(o) {
  if (o && o.ej) { const kz = (S.etk && S.etk.ej) || 0, E = enemy(o.lv), m = (1 + .02 * (o.lv - 1)) * 1.2; for (const k in E) E[k] = E[k] * 2; return [kkSeferTaban(E, m, Math.min(.95, .55 + .07 * kz)), m]; }
  return [enemyC(o.lv), 1 + .02 * (o.lv - 1)];
}

/* ================= GANİMET TABANI ================= */
// ganimet, en az birkaç dakikalık odun üretimi kadar olsun; erken oyunda değişmez
function kkGX(tur, lv) {
  let base = 0, sn = 0;
  if (tur === 'wave') { base = 60 * lv; sn = 60; }
  else if (tur === 'camp') { base = 70 * lv; sn = 45; }
  else if (tur === 'ejder') { base = 70 * lv; sn = 150; }
  else if (tur === 'lord') { base = 40 * lv; sn = 40 + 20 * lv; }
  else return 1;
  let p = 0; try { p = prod(S.lv).w; } catch (e) { }
  return base > 0 ? Math.max(1, p * sn / base) : 1;
}
// ek ganimet çarpanı: lord sancakları, sefere katılan kahraman, ganimet tabanı
function kkIcLoot() { return (1 + .01 * Math.min(30, S.sancak || 0)) * kahLoot(window._kahAktif) * (window._kkGX || 1); }
function kkIcGuc() { return (typeof lncCarp === 'function' ? lncCarp('guc') : 1) * (window._takCarp && !window._kkGucHesap ? window._takCarp : 1) * kahGuc(window._kahAktif) * (typeof kkBuf === 'function' ? kkBuf('guc') : 1) * (typeof hanCarp === 'function' ? hanCarp('guc') : 1); }

/* ================= LORD KADEMELERİ ================= */
// ordu büyüdükçe yeni lordlar daha üst kademeden gelir
function kkLordMinTier() { const P = lordArmyTot(); return P >= 200000 ? 5 : P >= 50000 ? 4 : P >= 10000 ? 3 : P >= 2000 ? 2 : 1; }
function kkSancakKazan(l) {
  const t = l.tier || 1; if (t < 3 || (S.sancak || 0) >= 30) return;
  if (Math.random() >= Math.min(.8, .3 + .05 * t)) return;
  S.sancak = (S.sancak || 0) + 1;
  const m = '🚩 ' + kkL('Lord sancağı ele geçirildi: ', 'Lord banner captured: ') + l.ad;
  kkOlay(m); try { postaEkle('savas', m, kkL('Her sancak bütün ganimeti kalıcı olarak %1 artırır. Toplam ' + S.sancak + ' sancak, ganimet +%' + S.sancak + '.', 'Each banner permanently raises all loot by 1%. ' + S.sancak + ' banners in total, loot +' + S.sancak + '%.'), { ik: '🚩' }); } catch (e) { }
}

/* ================= KAHRAMANLAR =================
   Kahramanlar seferlere katılır. Bir sefere çağa göre en çok 1 (Şehir'e kadar), 2 (Krallık) ya da 3 (İmparatorluk) kahraman katılır.
   Zaferler deneyim kazandırır, altınla da eğitilebilir (en çok Sv 50). Sv 10/25/40'ta unvan alır ve etkileri güçlenir. */
const KAHS = {
  savasci: { i: '⚔️', n: 'Savaşçı', ne: 'Warrior', d: 'Savaş gücü +%1 / seviye', de: '+1% battle power per level' },
  yagmaci: { i: '💰', n: 'Yağmacı', ne: 'Raider', d: 'Ganimet +%1,5 / seviye, savaş gücü +%0,2 / seviye', de: '+1.5% loot and +0.2% battle power per level' },
  kasif: { i: '🧭', n: 'Kâşif', ne: 'Pathfinder', d: 'Yol süresi −%1 / seviye (en çok %60), savaş gücü +%0,4 / seviye; düşmanın taktiğini kesin görür', de: '−1% travel time per level (up to 60%), +0.4% battle power per level; sees the enemy tactic for certain' },
  muhafiz: { i: '🛡️', n: 'Muhafız', ne: 'Guardian', d: 'Ölen askerlerin seviye başına +%0,6’sı yaralı olarak revire döner (en çok +%40), savaş gücü +%0,4 / seviye', de: '+0.6% of fallen soldiers per level return wounded to the infirmary (up to +40%), +0.4% battle power per level' },
  kusatmaci: { i: '🏰', n: 'Kuşatmacı', ne: 'Siege master', d: 'Lord, ejder ve Dünya Kuşatması’na karşı savaş gücü +%1,4 / seviye; diğer hedeflerde +%0,2 / seviye', de: '+1.4% battle power per level against lords, dragons and the World Siege; +0.2% per level elsewhere' }
};
const KAHAD = ['Aras', 'Defne', 'Tolga', 'Ilgaz', 'Mete', 'Elif', 'Kaya', 'Asena', 'Oğuz', 'Nehir', 'Bora', 'Ece', 'Alp', 'Yağmur', 'Doruk', 'Tomris', 'Atlas', 'Lara', 'Kartal', 'Su'];
const KAHMAX = 6, KAHCOST = [1500, 15000, 150000, 2e6, 3e7, 5e8], KAHSV = 50;
const KAHUN = [[40, 'Efsane', 'Legend', 1.5], [25, 'Usta', 'Master', 1.25], [10, 'Kıdemli', 'Veteran', 1.1]];
function kahUnvan(h) { for (let i = 0; i < KAHUN.length; i++) if ((h.sv || 1) >= KAHUN[i][0]) return KAHUN[i]; return null; }
function kahUnvanAd(h) { const u = kahUnvan(h); return u ? kkL(u[1], u[2]) : ''; }
function kahUC(h) { const u = kahUnvan(h); return u ? u[3] : 1; }
function kahIkon(h, cls) { return typeof kahIk === 'function' ? kahIk(h, cls) : ((KAHS[h.s] || {}).i || '') + ' '; }
function kahDizi(x) { if (!x) return []; return (Array.isArray(x) ? x : [x]).filter(Boolean); }
function kahListe() { if (!Array.isArray(S.kahr)) S.kahr = []; return S.kahr; }
function kahBul(id) { return kahListe().find(function (h) { return h.id === id; }); }
function kahSeferIds(m) { return m ? (Array.isArray(m.kahs) ? m.kahs : m.kah ? [m.kah] : []) : []; }
function kahMesgul(id) { return (S.sefer || []).some(function (m) { return kahSeferIds(m).indexOf(id) >= 0; }); }
function kahHedefAgir() { const t = window._kkHedefTur; return t === 'lord' || t === 'boss' || t === 'ejder'; }
function kahGucOran(h, agir) { const s = h.s; return s === 'savasci' ? .01 : s === 'kasif' || s === 'muhafiz' ? .004 : s === 'yagmaci' ? .002 : s === 'kusatmaci' ? (agir ? .014 : .002) : 0; }
function kahGuc1(h, agir) { return 1 + kahGucOran(h, agir == null ? kahHedefAgir() : agir) * kkLin(h.sv || 1) * kahUC(h); }
function kahGuc(x) { return kahDizi(x).reduce(function (a, h) { return a * kahGuc1(h); }, 1); }
function kahLoot(x) { return kahDizi(x).reduce(function (a, h) { return a * (h.s === 'yagmaci' ? 1 + .015 * kkLin(h.sv || 1) * kahUC(h) : 1); }, 1); }
function kahHiz(x) { return kahDizi(x).reduce(function (a, h) { return Math.min(a, h.s === 'kasif' ? Math.max(.4, 1 - .01 * kkLin(h.sv || 1) * kahUC(h)) : 1); }, 1); }
function kahYarali(x) { return kahDizi(x).reduce(function (a, h) { return a + (h.s === 'muhafiz' ? Math.min(.4, .006 * kkLin(h.sv || 1) * kahUC(h)) : 0); }, 0); }
function kahSlot() { const c = typeof kkCag === 'function' ? kkCag() : 3; return c >= 6 ? 4 : c >= 5 ? 3 : c >= 4 ? 2 : 1; }
function kahGerek(sv) { return 2 + sv; } // bir sonraki seviye için zafer
function kahEgitCost(sv) { return Math.round(400 * Math.pow(1.7, Math.min(sv, 20)) * Math.pow(1.45, Math.max(0, sv - 20))); }
function kahAcik() { return !!S.komutan; }
function kahAd(h) { return h.ad + ' · ' + kkL(KAHS[h.s].n, KAHS[h.s].ne); }
function kahEtki(h) {
  const p = [], y = function (x) { const v = (x - 1) * 100; return String(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).replace('.', kkL(',', '.')); };
  if (h.s === 'kusatmaci') p.push(kkL('lord, ejder, kuşatma: güç +%', 'lords, dragons, siege: power +') + y(kahGuc1(h, true)) + kkL('', '%'), kkL('diğer: güç +%', 'elsewhere: power +') + y(kahGuc1(h, false)) + kkL('', '%'));
  else p.push(kkL('güç +%', 'power +') + y(kahGuc1(h, false)) + kkL('', '%'));
  if (h.s === 'yagmaci') p.push(kkL('ganimet +%', 'loot +') + y(kahLoot(h)) + kkL('', '%'));
  if (h.s === 'kasif') p.push(kkL('yol −%', 'travel −') + Math.round((1 - kahHiz(h)) * 100) + kkL('', '%'));
  if (h.s === 'muhafiz') p.push(kkL('yaralı dönüş +%', 'wounded return +') + Math.round(kahYarali(h) * 100) + kkL('', '%'));
  return p.join(' · ');
}
function kahUnvanKontrol(h, sv0) {
  const u0 = kahUnvan({ sv: sv0 }), u1 = kahUnvan(h); if (!u1 || u0 === u1) return;
  const m = KAHS[h.s].i + ' ' + kkL(h.ad + ' artık ' + u1[1] + '! Etkileri ×' + String(u1[3]).replace('.', ','), h.ad + ' is now a ' + u1[2] + '! Effects ×' + u1[3]);
  try { kkOlay(m); postaEkle('krallik', m, kahEtki(h), { ik: KAHS[h.s].i }); } catch (e) { }
}
function kahAl(s) {
  if (!KAHS[s] || !kahAcik()) return; const L = kahListe(); if (L.length >= KAHMAX) return;
  const c = KAHCOST[L.length]; if ((S.g || 0) < c) return toast(kkL(fmt(c) + ' altın gerek', fmt(c) + ' gold needed'));
  S.g -= c; const used = L.map(function (h) { return h.ad; }), free = KAHAD.filter(function (n) { return used.indexOf(n) < 0; });
  const h = { id: 'h' + Date.now().toString(36), ad: free[(Math.random() * free.length) | 0] || 'Kahraman', s: s, sv: 1, xp: 0 };
  L.push(h); toast(KAHS[s].i + ' ' + kkL(h.ad + ' kahraman oldu!', h.ad + ' joined as a hero!')); sfx('win'); save(); render();
}
function kahEgit(id) {
  const h = kahBul(id); if (!h || h.sv >= KAHSV) return; const c = kahEgitCost(h.sv);
  if ((S.g || 0) < c) return toast(kkL(fmt(c) + ' altın gerek', fmt(c) + ' gold needed'));
  S.g -= c; const sv0 = h.sv; h.sv++; h.xp = 0; toast(KAHS[h.s].i + ' ' + h.ad + kkL(' Sv ', ' Lv ') + h.sv); kahUnvanKontrol(h, sv0); sfx('coin'); save(); render();
}
function kahXp(h, n) {
  if (!h || h.sv >= KAHSV) return; h.xp = (h.xp || 0) + n;
  if (h.xp >= kahGerek(h.sv)) { h.xp = 0; const sv0 = h.sv; h.sv++; const m = KAHS[h.s].i + ' ' + kkL(h.ad + ' seferlerde pişti: Sv ' + h.sv, h.ad + ' grew from the marches: Lv ' + h.sv); kkOlay(m); try { postaEkle('krallik', m, kahEtki(h), { ik: KAHS[h.s].i }); } catch (e) { } kahUnvanKontrol(h, sv0); }
}
// sefer kartında kahraman seçimi (çağa göre 1–3 kahraman)
function kahSeciliList() {
  const ids = Array.isArray(window.w2Kahs) ? window.w2Kahs : window.w2Kah ? [window.w2Kah] : [], out = [], n = kahSlot();
  ids.forEach(function (id) { const h = kahBul(id); if (h && !kahMesgul(h.id) && !(typeof kahBasKom === 'function' && kahBasKom(h)) && out.length < n && out.indexOf(h) < 0) out.push(h); });
  return out;
}
function kahSecili() { return kahSeciliList()[0] || null; }
function kahSecToggle(id) {
  if (!id) { window.w2Kahs = []; window.w2Kah = null; return; }
  if (typeof kahBasKom === 'function' && kahBasKom(kahBul(id))) return;
  const L = kahSeciliList().map(function (h) { return h.id; }), i = L.indexOf(id);
  if (i >= 0) L.splice(i, 1); else { if (L.length >= kahSlot()) L.shift(); L.push(id); }
  window.w2Kahs = L; window.w2Kah = L[0] || null;
}
function kahSecHtml() {
  const L = kahListe(); if (!L.length) return '';
  const sec = kahSeciliList(), n = kahSlot(), ids = sec.map(function (h) { return h.id; });
  return '<div class="kahsec"><b>' + kkL('Kahraman', 'Heroes') + ' <small>' + sec.length + '/' + n + '</small></b><span class="btns" style="gap:4px;flex-wrap:wrap"><button class="sm' + (sec.length ? ' g' : '') + '" data-kahs="">' + kkL('Yok', 'None') + '</button>' + L.map(function (h) {
    const mg = kahMesgul(h.id);
    return '<button class="sm' + (ids.indexOf(h.id) >= 0 ? '' : ' g') + '" data-kahs="' + h.id + '"' + (mg ? ' disabled title="' + kkL('Seferde', 'On a march') + '"' : ' title="' + kkEsc(kahEtki(h)) + '"') + '>' + kahIkon(h, 'uik') + kkEsc(h.ad) + ' <small>' + kkL('Sv', 'Lv') + h.sv + '</small>' + (mg ? ' ⏳' : '') + '</button>';
  }).join('') + '</span>' + (sec.length ? '<small class="kahet">' + sec.map(function (h) { return KAHS[h.s].i + ' ' + kkEsc(kahEtki(h)); }).join('<br>') + '</small>' : '') +
    (n < 4 ? '<small class="kahet">' + kkL(n === 1 ? 'Krallık çağında bir sefere 2 kahraman katılabilir.' : n === 2 ? 'İmparatorluk çağında bir sefere 3 kahraman katılabilir.' : 'Hanedanlık çağında bir sefere 4 kahraman katılabilir.', n === 1 ? 'From the Kingdom age 2 heroes can join a march.' : n === 2 ? 'From the Empire age 3 heroes can join a march.' : 'From the Dynasty age 4 heroes can join a march.') + '</small>' : '') + '</div>';
}
/* ---------- kahramanı binada görevlendirme ----------
   Seferde olmayan bir kahraman bir binaya atanır: üretim binasında o kaynağın üretimi, Ana binada inşaat,
   Üniversitede araştırma, kışlada o birliğin eğitimi hızlanır. Bir binada tek kahraman olur; kahraman sefere çıkınca görev bekler. */
const KAHG = {
  wood: ['w', 'odun üretimi'], stone: ['s', 'taş üretimi'], iron: ['i', 'demir üretimi'], farm: ['f', 'yemek üretimi'], well: ['a', 'su üretimi'],
  store: ['cap', 'depo'], main: ['insa', 'inşaat hızı'], univ: ['aras', 'araştırma hızı'],
  inf: ['egit', 'eğitim hızı'], spear: ['egit', 'eğitim hızı'], arch: ['egit', 'eğitim hızı'], cav: ['egit', 'eğitim hızı'], cat: ['egit', 'eğitim hızı']
};
const KAHG_EN = { w: 'wood output', s: 'stone output', i: 'iron output', f: 'food output', a: 'water output', cap: 'storage', insa: 'build speed', aras: 'research speed', egit: 'training speed' };
// binalara görevlendirme Krallık çağında (Ana bina Sv 10) açılır
const KAHG_CAG = 4;
function kahGorevAcik() { try { return stg(S.lv) >= KAHG_CAG; } catch (e) { return false; } }
function kahGorevOran(h) { const t = (KAHG[h.gorev] || [])[0]; return (t === 'cap' ? .02 : t === 'insa' || t === 'aras' || t === 'egit' ? .01 : .015) * kkLin(h.sv || 1) * kahUC(h); }
function kahGorevMetin(h) {
  const g = KAHG[h.gorev]; if (!g || !D[h.gorev]) return '';
  const p = Math.round(kahGorevOran(h) * 100);
  return '🏠 ' + kkT(D[h.gorev].n) + ': ' + kkL(g[1], KAHG_EN[g[0]] || g[1]) + ' +%' + p + (!kahGorevAcik() ? kkL(' (Krallık çağında başlar)', ' (starts in the Kingdom age)') : kahMesgul(h.id) ? kkL(' (seferde, bekliyor)', ' (on a march, paused)') : '');
}
// oyunun çarpanlarına bağlanan giriş: üretim/depo için çarpan, süreler için bölen
function kahGorevCarp(r, u) {
  try {
    if (!S || !Array.isArray(S.kahr) || !S.kahr.length || !kahGorevAcik()) return 1;
    let m = 1;
    S.kahr.forEach(function (h) {
      const g = KAHG[h.gorev]; if (!g || g[0] !== r || kahMesgul(h.id)) return;
      if (r === 'egit' && u && u !== h.gorev) return;
      const x = kahGorevOran(h);
      m *= (r === 'insa' || r === 'aras' || r === 'egit') ? 1 / (1 + x) : 1 + x;
    });
    return m;
  } catch (e) { return 1; }
}
function kahGorevPencere(id) {
  const h = kahBul(id); if (!h || typeof kkMAc !== 'function') return;
  if (!kahGorevAcik()) return toast(kkL('Binalara görevlendirme Krallık çağında açılır', 'Building posts open in the Kingdom age'));
  const dolu = {}; kahListe().forEach(function (x) { if (x.gorev && x.id !== id) dolu[x.gorev] = x; });
  const ks = Object.keys(KAHG).filter(function (k) { return D[k] && (S.lv[k] || 0) >= 1; });
  const ornek = Object.assign({}, h);
  const g = '<p class="eff" style="margin:0 0 8px">' + kkL('Kahraman bir binada çalışırken o binayı güçlendirir. Seviyesi ve unvanı arttıkça etkisi büyür. Sefere çıkarsa görev, dönene kadar bekler.', 'A hero working in a building strengthens it. The effect grows with level and title. If the hero marches, the post waits until return.') + '</p><div class="kgg">' +
    ks.map(function (k) { ornek.gorev = k; const t = KAHG[k], d = dolu[k]; return '<button class="sm' + (h.gorev === k ? '' : ' g') + '" data-kgs="' + k + '"' + (d ? ' disabled' : '') + '><b>' + kkEsc(kkT(D[k].n)) + '</b><small>' + (d ? kkEsc(d.ad) + kkL(' çalışıyor', ' works here') : kkL(t[1], KAHG_EN[t[0]] || t[1]) + ' +%' + Math.round(kahGorevOran(ornek) * 100)) + '</small></button>'; }).join('') + '</div>' +
    (h.gorev ? '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-kgs="">' + kkL('Görevden al', 'Unassign') + '</button></div>' : '');
  kkMAc((KAHS[h.s] || {}).i + ' ' + kkEsc(h.ad) + ' · ' + kkL('Görev', 'Post'), g, function (e, b) {
    if (!b || b.dataset.kgs == null) return;
    h.gorev = b.dataset.kgs || undefined; if (!h.gorev) delete h.gorev;
    kkMKapat(); _kkPG.t = 0; try { sfx('tap'); } catch (x) { } save(); render();
    toast(h.gorev ? (KAHS[h.s] || {}).i + ' ' + kahGorevMetin(h) : kkL(h.ad + ' görevden alındı', h.ad + ' was unassigned'));
  });
}
/* ---------- bina kartında kahraman ataması ----------
   Görev alabilen her bina kartında (kurulmuşsa ve kahraman varsa) bir satır: atanmış kahraman ve etkisi ya da "Kahraman ata".
   Dokununca o binaya uygun kahraman listesi açılır; başka binadaki kahraman seçilirse oradan buraya geçer. */
function kahBinaHtml(k) {
  if (!KAHG[k] || !D[k] || !(S.lv[k] >= 1) || !kahAcik() || !kahGorevAcik()) return '';
  const L = kahListe(); if (!L.length) return '';
  const h = L.find(function (x) { return x.gorev === k; });
  if (h) return '<button class="kahbn on" data-khb="' + k + '"><span>' + kahIkon(h, 'kahp') + '</span><span class="kahbm"><b>' + kkEsc(h.ad) + ' <small>' + kkL('Sv ', 'Lv ') + h.sv + '</small></b><small>' + kkEsc(kahGorevMetin(h).replace(/^🏠 [^:]*: /, '')) + '</small></span><em>' + kkL('Değiştir', 'Change') + '</em></button>';
  const ornek = { gorev: k, sv: 1 }, t = KAHG[k];
  return '<button class="kahbn" data-khb="' + k + '"><span>🦸</span><span class="kahbm"><b>' + kkL('Kahraman ata', 'Assign a hero') + '</b><small>' + kkL(t[1], KAHG_EN[t[0]] || t[1]) + kkL(' artar (Sv başına +%', ' boosted (+') + String(Math.round(kahGorevOran(ornek) * 1000) / 10).replace('.', kkL(',', '.')) + kkL(')', '% per level)') + '</small></span><em>›</em></button>';
}
function kahBinaPencere(k) {
  if (!KAHG[k] || !D[k] || typeof kkMAc !== 'function' || !kahGorevAcik()) return;
  const L = kahListe(), simdi = L.find(function (x) { return x.gorev === k; }), t = KAHG[k];
  const satir = L.slice().sort(function (a, b) { return (b.sv || 1) * kahUC(b) - (a.sv || 1) * kahUC(a); }).map(function (h) {
    const o = Object.assign({}, h, { gorev: k }), p = Math.round(kahGorevOran(o) * 100), bu = h.gorev === k;
    const nerede = bu ? kkL('burada çalışıyor', 'works here') : h.gorev && D[h.gorev] ? kkL('şu an ', 'now at ') + kkT(D[h.gorev].n) + kkL(' · buraya alınır', ' · will move here') : kahMesgul(h.id) ? kkL('seferde (dönünce başlar)', 'on a march (starts on return)') : kkL('boşta', 'idle');
    return '<button class="sm' + (bu ? '' : ' g') + '" data-kbs="' + h.id + '"' + (bu ? ' disabled' : '') + '><b>' + kahIkon(h, 'uik') + kkEsc(h.ad) + ' <small>' + kkL('Sv ', 'Lv ') + h.sv + (kahUnvanAd(h) ? ' · ' + kahUnvanAd(h) : '') + '</small></b><small>' + kkL(t[1], KAHG_EN[t[0]] || t[1]) + ' +%' + p + ' · ' + nerede + '</small></button>';
  }).join('');
  const g = '<p class="eff" style="margin:0 0 8px">' + kkL('Kahraman bu binada çalışırken ' + t[1] + ' artar. Seviyesi ve unvanı yükseldikçe etkisi büyür; sefere çıkarsa görev dönene kadar bekler.', 'While a hero works here, ' + (KAHG_EN[t[0]] || t[1]) + ' increases. The effect grows with level and title; if the hero marches, the post waits.') + '</p><div class="kgg">' + satir + '</div>' +
    (simdi ? '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-kbs="">' + kkL('Görevden al', 'Unassign') + '</button></div>' : '');
  kkMAc('🏠 ' + kkEsc(kkT(D[k].n)) + ' · ' + kkL('Kahraman', 'Hero'), g, function (e, b) {
    if (!b || b.disabled || b.dataset.kbs == null) return;
    const id = b.dataset.kbs;
    if (simdi) delete simdi.gorev;
    const h = id ? kahBul(id) : null; if (h) h.gorev = k;
    kkMKapat(); _kkPG.t = 0; try { sfx('tap'); } catch (x) { } save(); render();
    toast(h ? (KAHS[h.s] || {}).i + ' ' + kahGorevMetin(h) : kkL((simdi ? simdi.ad : '') + ' görevden alındı', (simdi ? simdi.ad : '') + ' was unassigned'));
  });
}
function kahBinaRender() {
  Object.keys(KAHG).forEach(function (k) {
    const c = $('c-' + k); if (!c) return;
    let d = $('kh-' + k);
    if (!d) {
      d = document.createElement('div'); d.id = 'kh-' + k; d.className = 'kahbw hide';
      const ef = $('ef-' + k); if (ef) ef.after(d); else c.appendChild(d);
      d.addEventListener('click', function (e) { e.stopPropagation(); const b = e.target.closest('button[data-khb]'); if (b) kahBinaPencere(b.dataset.khb); });
    }
    const h = kahBinaHtml(k); if (d._h !== h) { if (typeof kkYaz === 'function') kkYaz(d, h); else { d._h = h; d.innerHTML = h; } d.classList.toggle('hide', !h); }
  });
}
// Lord sekmesindeki kahraman kartı
function kahKartHtml() {
  if (!kahAcik()) return '<p class="eff" style="margin:0">' + kkL('Kahramanlar, bir komutan işe alınca açılır.', 'Heroes unlock once you hire a commander.') + '</p>';
  const L = kahListe(), n = kahSlot();
  let h = '<p class="eff" style="margin:0 0 8px">' + kkL('Hedef kartında kahraman seç: bir sefere şu an en çok ' + n + ' kahraman katılır (Krallık 2, İmparatorluk 3, Hanedanlık 4). Her zafer deneyim kazandırır; Sv 10 Kıdemli, 25 Usta, 40 Efsane olur ve etkileri artar. Kahramanı bir binada çalıştırmak için o binanın kartındaki 🦸 satırına dokun.', 'Pick heroes on the target card: up to ' + n + ' can join a march now (Kingdom 2, Empire 3). Every victory gives experience; at Lv 10, 25 and 40 they become Veteran, Master and Legend and grow stronger. To put a hero to work in a building, tap the 🦸 row on that building’s card.') + '</p>';
  L.forEach(function (x) {
    const K = KAHS[x.s] || KAHS.savasci, mg = kahMesgul(x.id), mx = x.sv >= KAHSV, c = kahEgitCost(x.sv), need = kahGerek(x.sv), un = kahUnvanAd(x);
    h += '<div class="kahrow"><span class="kahic">' + kahIkon(x, 'kahp') + '</span><span class="kahmid"><b>' + kkEsc(x.ad) + ' <button class="mini kkduz" data-kahr="' + x.id + '" title="' + kkL('Adını değiştir', 'Rename') + '" aria-label="' + kkL('Adını değiştir', 'Rename') + '">✎</button>' + (un ? ' <span class="kahun">' + un + '</span>' : '') + '</b><small>' + kkL(K.n, K.ne) + kkL(' · Sv ', ' · Lv ') + x.sv + (mg ? ' · ⏳ ' + kkL('seferde', 'on a march') : '') + '</small><small>' + kkEsc(kahEtki(x)) + '</small>' +
      (x.gorev && KAHG[x.gorev] ? '<small class="kahgr">' + kkEsc(kahGorevMetin(x)) + '</small>' : '') + (mx ? '' : '<span class="kahxp"><i style="width:' + Math.round((x.xp || 0) / need * 100) + '%"></i></span><small>' + (x.xp || 0) + ' / ' + need + kkL(' zafer', ' victories') + '</small>') + '</span>' +
      '<span class="kahbt">' + (x.gorev && KAHG[x.gorev] ? '<button class="sm g" data-kahgit="' + x.gorev + '">🏠 ' + kkL('Binaya git', 'Go to building') + '</button>' : '') + (mx ? '<small>' + kkL('en üst', 'max') + '</small>' : '<button class="sm g" data-kahe="' + x.id + '"' + ((S.g || 0) < c ? ' disabled' : '') + '>' + kkL('Eğit', 'Train') + ' · ' + fmt(c) + '</button>') + '</span></div>';
  });
  if (L.length < KAHMAX) {
    const c = KAHCOST[L.length];
    h += '<p class="eff" style="margin:8px 0 4px">' + kkL('Yeni kahraman (' + fmt(c) + ' altın) · ' + L.length + '/' + KAHMAX + ':', 'New hero (' + fmt(c) + ' gold) · ' + L.length + '/' + KAHMAX + ':') + '</p><div class="btns wrapb" style="gap:4px">' + Object.keys(KAHS).map(function (s) { return '<button class="sm g" data-kaha="' + s + '" title="' + kkEsc(kkL(KAHS[s].d, KAHS[s].de)) + '"' + ((S.g || 0) < c ? ' disabled' : '') + '>' + KAHS[s].i + ' ' + kkL(KAHS[s].n, KAHS[s].ne) + '</button>'; }).join('') + '</div>' +
      '<p class="eff" style="margin:6px 0 0"><small>' + Object.keys(KAHS).map(function (s) { return KAHS[s].i + ' <b>' + kkL(KAHS[s].n, KAHS[s].ne) + '</b>: ' + kkL(KAHS[s].d, KAHS[s].de); }).join('<br>') + '</small></p>';
  }
  return h;
}

/* ================= SEFER ÖNCESİ VE SONRASI ================= */
function kkIcOnce(m) {
  const o = { bw: (S.st.bw || 0) + (S.st.lw || 0), kah: kahSeferIds(m).map(kahBul).filter(Boolean) };
  if (m.kind === 'obj') { const x = (S.mobj || []).find(function (y) { return y.id === m.target; }); if (x && x.k === 'camp') o.kamp = Object.assign({}, x); }
  if (m.kind === 'lord') { const l = (S.lords || []).find(function (y) { return y.id === m.target; }); if (l) o.lord = l; }
  if (typeof kahIleBas === 'function' && !m.res) o.kah = kahIleBas(o.kah); // baş komutan her savaşa katılır (kaynak kafilesi hariç)
  window._kahAktif = o.kah; /* 17.302: boş dizi = komutansız sefer (kale komutanı sayılmaz) */ window._kkHedefTur = m.kind === 'lord' || m.kind === 'boss' ? m.kind : o.kamp && o.kamp.ej ? 'ejder' : m.kind; window._takCarp = typeof takCarpSefer === 'function' && m.tak && m.dtak ? takCarpSefer(m) : null;
  window._kkGX = m.kind === 'wave' ? kkGX('wave', S.wave || 1) : o.kamp ? kkGX(o.kamp.ej ? 'ejder' : 'camp', o.kamp.lv) : o.lord ? kkGX('lord', o.lord.tier || 1) : 1;
  _kkPG.t = 0; return o;
}
function kkIcSonra(m, o) {
  window._kahAktif = null; window._kkHedefTur = null; window._takCarp = null; window._kkGX = 1; _kkPG.t = 0;
  try {
    const win = (S.st.bw || 0) + (S.st.lw || 0) > o.bw;
    if (win || m.kind === 'boss') (o.kah || []).forEach(function (h) { kahXp(h, 1); });
    if (typeof lhEkle === 'function' && (win || m.kind === 'boss')) lhEkle(o.kamp && o.kamp.ej ? 3 : o.lord ? 2 : 1);
    if (o.lord && o.lord.beaten) kkSancakKazan(o.lord);
    try { if (typeof komkSavasSonu === 'function') komkSavasSonu(m, o, win); } catch (e) { console.error('komk', e); }
    try { if (typeof cantaSavasSonu === 'function') cantaSavasSonu(m, o, win); } catch (e) { console.error('canta', e); }
    if (o.kamp && win && !(S.mobj || []).some(function (y) { return y.id === o.kamp.id; })) {
      if (o.kamp.ej) { const e = etk(); e.ej = (e.ej || 0) + 1; S.st.ejd = (S.st.ejd || 0) + 1; etkIlerle('ejder', 1); etkEjder(); }
      else etkIlerle('haydut', 1);
    }
  } catch (e) { console.error('icerik', e); }
}

/* ================= HAFTALIK ETKİNLİK ================= */
const ETK = [
  { id: 'ejder', i: '🐉', n: 'Ejder Haftası', ne: 'Dragon Week', d: 'Haritada bir Ejder İni belirdi. Ejderi yen: her zaferden sonra daha güçlü döner ve daha çok ganimet bırakır.', de: 'A Dragon’s Lair has appeared on the map. Defeat the dragon: after every victory it returns stronger and drops more loot.', h: 5, b: 'ejder yenildi', be: 'dragons defeated' },
  { id: 'haydut', i: '⛺', n: 'Haydut Avı', ne: 'Bandit Hunt', d: 'Bu hafta haydut kamplarını dağıt. Kamp bulamazsan haritada 🔍 ile ara.', de: 'Break up bandit camps this week. If you cannot find one, use 🔍 on the map.', h: 12, b: 'kamp dağıtıldı', be: 'camps broken' },
  { id: 'hasat', i: '⛏️', n: 'Hasat Haftası', ne: 'Harvest Week', d: 'Haritadaki kaynak noktalarına ordu gönder; dolu dönen her sefer sayılır.', de: 'Send troops to resource sites on the map; every troop that returns loaded counts.', h: 15, b: 'yük getirildi', be: 'loads brought home' }
];
function etkHafta() { return Math.floor((Date.now() / 864e5 + 3) / 7); } // pazartesi başlar
function etkBitis() { return ((etkHafta() + 1) * 7 - 3) * 864e5; }
function etk() { const k = etkHafta(); if (!S.etk || S.etk.k !== k) S.etk = { k: k, t: ETK[k % ETK.length].id, p: 0, al: [0, 0, 0], ej: 0 }; return S.etk; }
// etkinlik simgesi: ikon/etk-<id>.webp (gorsel.js IK_VAR'da varsa)
function etkIk(T) { return typeof IK_VAR !== 'undefined' && IK_VAR['etk-' + T.id] && typeof ikRes === 'function' ? ikRes('etk-' + T.id, T.i) : T.i; }
function etkTanim() { const e = etk(); return ETK.find(function (x) { return x.id === e.t; }) || ETK[0]; }
function etkAcik() { return stg(S.lv) >= 2; }
function etkEsik(T) { return [Math.ceil(T.h / 3), Math.ceil(T.h * 2 / 3), T.h]; }
function etkIlerle(t, n) {
  if (!etkAcik()) return; const e = etk(); if (e.t !== t) return; const T = etkTanim(), p0 = e.p;
  e.p = Math.min(T.h, e.p + n); if (e.p === p0) return;
  const es = etkEsik(T), i = es.findIndex(function (x) { return p0 < x && e.p >= x; });
  if (i >= 0) { const m = T.i + ' ' + kkL(T.n + ': ' + (i + 1) + '. ödül hazır', T.ne + ': reward ' + (i + 1) + ' is ready'); kkOlay(m); try { postaEkle('krallik', m, kkL('Ödülü buradan ya da Savaş sekmesindeki etkinlik kartından alabilirsin.', 'Claim it here or on the event card in the War tab.'), { ik: T.i, od: { etk: i, k: e.k } }); } catch (x) { } }
}
// 17.297: 1. ödülün altını sabit altın düzenine bağlı (1 saatlik vergi geliri); önce 10 dk odun üretimi kadardı, geç oyunda milyarlarca altın yazıyordu
function etkAltin() { try { return typeof kkOdul === 'function' ? Math.round(kkOdul('g', 500, 60)) : 500; } catch (e) { return 500; } }
function etkOdulMetin(i) {
  let p = {}; try { p = prod(S.lv); } catch (e) { }
  const g = fmt(etkAltin()), u = function (r) { return fmt(Math.round((p[r] || 0) * 900)); };
  return [kkL('💰 ' + g + ' altın + 2 × 🥾 %25 yürüyüş hızlandırma', '💰 ' + g + ' gold + 2 × 🥾 25% march speed-up'),
  [['w', 'odun', 'wood'], ['s', 'taş', 'stone'], ['f', 'yemek', 'food'], ['a', 'su', 'water'], ['i', 'demir', 'iron']].filter(function (x) { return (p[x[0]] || 0) * 900 >= 1; }).map(function (x) { return u(x[0]) + ' ' + kkL(x[1], x[2]); }).concat([kkL('1 kalıntı', '1 relic'), kkL('1 × 🥾 %50 yürüyüş hızlandırma', '1 × 🥾 50% march speed-up')]).join(' + '),
  kkL('2 kalıntı + 1 taç + 1 lord sancağı + 2 × 🥾 %50 yürüyüş hızlandırma', '2 relics + 1 crown + 1 lord banner + 2 × 🥾 50% march speed-up')][i];
}
function etkAl(i) {
  const e = etk(), T = etkTanim(), es = etkEsik(T); if (e.al[i] || e.p < es[i]) return;
  const p = prod(S.lv), c = cap(S.lv); e.al[i] = 1; let m = '';
  if (i === 0) { const g = etkAltin(); S.g = (S.g || 0) + g; S.st.g = (S.st.g || 0) + g; m = '+' + fmt(g) + kkL(' altın', ' gold'); }
  if (i === 1) { ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = kkTas(c, (S[r] || 0) + p[r] * 900); }); S.rel = (S.rel || 0) + 1; m = kkL('15 dk üretim + 1 kalıntı', '15 min output + 1 relic'); }
  if (i === 2) { S.rel = (S.rel || 0) + 2; S.cr = (S.cr || 0) + 1; S.sancak = Math.min(30, (S.sancak || 0) + 1); S.st.etk = (S.st.etk || 0) + 1; m = kkL('2 kalıntı, 1 taç, 1 sancak', '2 relics, 1 crown, 1 banner'); }
  // 17.136: yürüyüş hızlandırma (1. ödül 2 × %25, 2. ödül 1 × %50, 3. ödül 2 × %50)
  const yr = [['yr25', 2], ['yr50', 1], ['yr50', 2]][i];
  if (yr && typeof cantaEkle === 'function') { try { cantaEkle(yr[0], yr[1], false); } catch (x) { } m += ' · ' + yr[1] + ' × 🥾 %' + (yr[0] === 'yr25' ? 25 : 50); }
  toast(T.i + ' ' + m); sfx('win'); save(); render();
}
// ejder haftasında haritada ejder ini
function etkEjder() {
  if (!Array.isArray(S.mobj)) S.mobj = [];
  const e = etk(), on = etkAcik() && e.t === 'ejder' && e.p < etkTanim().h;
  const id = 'ejder' + e.k, var0 = S.mobj.find(function (o) { return o.ej; });
  if (var0 && (!on || var0.id !== id)) { if (!(S.sefer || []).some(function (m) { return m.target === var0.id; })) S.mobj = S.mobj.filter(function (o) { return o !== var0; }); return; }
  // ilk ejder çağa göre: Kasaba 4, Şehir 6, Krallık 8, İmparatorluk 10 (dalga ilerledikçe yükselir)
  const tab = [0, 0, 4, 6, 8, 10][Math.min(5, stg(S.lv))] || 4, lv = Math.max(tab, Math.round((S.wave || 1) * .9)) + 6 * (e.ej || 0);
  if (on && !var0) S.mobj.push({ id: id, k: 'camp', ej: 1, lv: lv, e: etkBitis() });
  else if (on && var0 && var0.lv > lv && !(S.sefer || []).some(function (m) { return m.target === var0.id; })) var0.lv = lv;
}
function etkSure(sn) { const d = Math.floor(sn / 86400), h = Math.floor(sn % 86400 / 3600); return d ? kkL(d + ' gün ' + h + ' sa', d + 'd ' + h + 'h') : kkSure(sn * 1000); }
function etkHtml() {
  if (!etkAcik()) return '';
  const e = etk(), T = etkTanim(), es = etkEsik(T), kal = Math.max(0, (etkBitis() - Date.now()) / 1000);
  const btn = es.map(function (x, i) {
    const ok = e.p >= x, al = e.al[i];
    return '<div class="etkod' + (al ? ' al' : ok ? ' hazir' : '') + '"><span>' + (al ? '✓' : ok ? '🎁' : '🔒') + ' <b>' + x + '</b> · ' + etkOdulMetin(i) + '</span>' + (ok && !al ? '<button class="sm" data-etka="' + i + '">' + kkL('Al', 'Claim') + '</button>' : '') + '</div>';
  }).join('');
  return '<article class="card etk"><div class="top"><h3>' + etkIk(T) + ' ' + kkL(T.n, T.ne) + '</h3><span class="lv">' + etkSure(kal) + '</span></div><p class="eff" style="margin:0 0 6px">' + kkL(T.d, T.de) + '</p>' +
    '<div class="etkbar"><i style="width:' + Math.round(e.p / T.h * 100) + '%"></i>' + es.map(function (x) { return '<b style="left:' + (x / T.h * 100) + '%"></b>'; }).join('') + '</div><p class="eff" style="margin:4px 0 6px"><small>' + e.p + ' / ' + T.h + ' ' + kkL(T.b, T.be) + kkL(' · her hafta yeni etkinlik', ' · a new event every week') + '</small></p>' + btn + '</article>';
}

/* ================= BAŞARIMLAR: MADALYA DUVARI =================
   Her başarımın madalyası ikon/ach-<sayaç><hedef>.webp (ör. ach-bw25). Kazanılmayanlar soluk durur; dokununca buyut.js büyük
   resmi, ne istendiğini (ACH_ACK) ve ödülü gösterir. ACH'ye yeni başarım eklenince: madalya resmi + ACH_ACK satırı. {n}: hedef sayı */
const ACH_ACK = {
  bw: ['{n} savaş kazan.', 'Win {n} battles.'], tn: ['{n} asker eğit.', 'Train {n} soldiers.'], dead: ['Savaşlarda toplam {n} asker kaybet.', 'Lose {n} soldiers in battle in total.'],
  kill: ['{n} düşman askeri yen.', 'Defeat {n} enemy soldiers.'], g: ['Toplam {n} altın kazan.', 'Earn {n} gold in total.'], w: ['Toplam {n} odun üret.', 'Produce {n} wood in total.'],
  i: ['Toplam {n} demir üret.', 'Produce {n} iron in total.'], tc: ['{n} takas yap ya da ticaret seferi tamamla.', 'Complete {n} trades or trade runs.'], gs: ['Hızlandırmaya toplam {n} altın harca.', 'Spend {n} gold on speed-ups in total.'],
  bu: ['{n} bina yükseltmesi bitir.', 'Finish {n} building upgrades.'], rc: ['{n} araştırma bitir.', 'Finish {n} research projects.'], xc: ['{n} başarılı keşif yap.', 'Complete {n} successful expeditions.'],
  rel: ['{n} kalıntı biriktir.', 'Collect {n} relics.'], bs: ['{n} boss yen.', 'Defeat {n} bosses.'], main: ['Ana binayı Sv {n} yap.', 'Raise the Town hall to Lv {n}.'],
  ter: ['{n} bölge fethet.', 'Conquer {n} regions.'], cr: ['{n} taç kazan.', 'Earn {n} crown.'], score: ['{n} lord gücüne ulaş.', 'Reach {n} lord power.'], wave: ['{n} düşman dalgasını geç.', 'Get past {n} enemy waves.'],
  lw: ['{n} lord yen.', 'Defeat {n} lords.'], kah: ['{n} kahramanın olsun.', 'Have {n} heroes.'], etk: ['Bir haftalık etkinliği sonuna kadar tamamla.', 'Complete a weekly event to the end.'],
  ejd: ['{n} ejderha yen.', 'Defeat {n} dragons.'], sancak: ['{n} sancak topla.', 'Collect {n} banners.'], boss: ['{n} kuşatma kazan.', 'Win {n} sieges.'], stg5: ['İmparatorluk çağına ulaş.', 'Reach the Empire age.'],
  ust5: ['{n} binayı tam ustalaştır (🏅5).', 'Fully master {n} buildings (🏅5).'], ust: ['Binalarında toplam {n} ustalık topla.', 'Collect {n} mastery levels on your buildings in total.'], ada: ['Liman seferlerinde {n} ada ele geçir.', 'Take {n} isles on harbour voyages.'],
  hyd: ['Aranan haydutlardan {n} tanesini yakala.', 'Catch {n} wanted bandits.'], kule: ['Sonsuz kulede {n}. kata ulaş.', 'Reach floor {n} of the Endless tower.'], muze: ['Müzede {n} eser sergile.', 'Display {n} artefacts in the museum.'],
  dstY: ['Destan seferlerinde {n} yıldız topla.', 'Collect {n} stars in the Saga campaigns.'], kyol: ['Kervan yolunda {n} başarılı baskın yap.', 'Win {n} raids on the Caravan road.'], byrs1: ['Binek yarışında {n} kez birinci ol.', 'Finish first in {n} mount races.'],
  tsr: ['Günün tarih sorusunu {n} kez doğru bil.', 'Answer the daily history question right {n} times.'], taht: ['Taht kalesini ele geçir.', 'Take the Throne Keep.'], sus: ['Köyüne {n} süs yerleştir.', 'Place {n} decorations in your village.']
};
function achRes(a) { return 'kucuk-krallik/ikon/ach-' + a[1] + a[2] + '.webp'; }
function achBilgi(kod, B) { // buyut.js: madalyanın adı, durumu, koşulu
  const i = ACH.findIndex(function (a) { return a[1] + a[2] === kod; }); if (i < 0) return;
  const a = ACH[i], v = av(a[1]), ok = !!S.ach[i], K = ACH_ACK[a[1]];
  B.ad = kkT(a[0]); B.satir = ok ? '✓ ' + kkL('Kazanıldı', 'Earned') : fmt(Math.min(v, a[2])) + ' / ' + fmt(a[2]);
  B.ack = (K ? kkL(K[0], K[1]).replace('{n}', fmt(a[2])) : '') + (ok ? '' : ' ' + kkL('Ödül: ', 'Reward: ') + fmt(typeof kkOdul === 'function' ? kkOdul('g', a[3], Math.max(5, a[3] * .1)) : a[3]) + kkL(' altın.', ' gold.'));
}
function achHtml() {
  const rows = ACH.map(function (a, i) { const v = av(a[1]); return { a: a, n: a[2], v: Math.min(v, a[2]), ok: !!S.ach[i], r: Math.min(1, v / a[2]) }; });
  const bek = rows.filter(function (r) { return !r.ok; }).sort(function (a, b) { return b.r - a.r; }), kaz = rows.filter(function (r) { return r.ok; });
  const kutu = function (r) {
    return '<button type="button" class="achk' + (r.ok ? ' ok' : '') + '"><img src="' + achRes(r.a) + '" alt="" width="68" height="68" loading="lazy" decoding="async"><b>' + kkEsc(kkT(r.a[0])) + '</b>' +
      (r.ok ? '' : '<span class="achp"><i style="width:' + Math.round(r.r * 100) + '%"></i></span><small>' + fmt(r.v) + ' / ' + fmt(r.n) + '</small>') + '</button>';
  };
  const bol = function (ad, L) { return L.length ? '<p class="achh">' + ad + ' <small>' + L.length + '</small></p><div class="achg">' + L.map(kutu).join('') + '</div>' : ''; };
  const n = window.innerWidth < 360 ? 3 : 4; // en yakın hedefler: bir sıra
  return bol(kkL('Sıradakiler', 'Up next'), bek.slice(0, n)) + bol(kkL('Kazanılanlar', 'Earned'), kaz) + bol(kkL('Kalanlar', 'Still to earn'), bek.slice(n));
}
document.addEventListener('click', function (e) { const k = e.target.closest && e.target.closest('#ach .achk'), im = k && k.querySelector('img'); if (im && typeof kkBuyutAc === 'function') kkBuyutAc(im); });

/* ================= İNŞAAT USTASI ================= */
function kkListeKeys(id) { return ORDER.filter(function (k) { const c = $('c-' + k); return c && c.parentNode && (c.parentNode.id === id || (id === 'list4' && c.closest && !!c.closest('#list4'))); }); } // araştırma kartları ağaç kademelerinin içinde durur
function kkBinaKeys() { return kkListeKeys('list').concat(kkListeKeys('listA')); } // savunma yapıları Kışla sekmesinde ama bina sayılır
function kkBinaAcik(k) { return !((D[k].lock && stg(S.lv) < D[k].lock) || (D[k].req && !S.lv[D[k].req]) || (typeof arsKilit === 'function' && arsKilit(k))) && !(typeof kkSinirdaSira === 'function' && kkSinirdaSira(k)) && !(k === 'main' && typeof kkAnaKapi === 'function' && kkAnaKapi()); }
function kkVar(c) { return S.w >= c.w && S.s >= c.s && S.g >= c.g && S.i >= c.i; }
function kkCostTop(c) { return (c.w || 0) + (c.s || 0) + (c.g || 0) * 5 + (c.i || 0) * 2; }
// her binaya bir seviye: boştaysa başlat, çalışıyorsa sıraya ekle; ucuzdan pahalıya
// liste: 'list' (binalar) ya da 'list4' (araştırmalar)
function kkHepsineSira(liste) {
  liste = liste || 'list'; const ar = liste === 'list4';
  S.upq = S.upq || {}; let n = 0, yok = 0;
  const L = (liste === 'list' ? kkBinaKeys() : kkListeKeys(liste)).filter(kkBinaAcik).map(function (k) { const q = S.up[k] ? (S.upq[k] || 0) : 0; return { k: k, q: q, c: cost(k, (S.lv[k] || 0) + q) }; })
    .filter(function (x) { return !(S.up[x.k] && x.q >= 5); }).sort(function (a, b) { return kkCostTop(a.c) - kkCostTop(b.c); });
  L.forEach(function (x) {
    if (!S.up[x.k] && typeof kkSlotDolu === 'function' && kkSlotDolu(x.k)) return; // boş inşaatçı yoksa yalnız süren binaların sırasına eklenir
    const c = cost(x.k, (S.lv[x.k] || 0) + (S.up[x.k] ? (S.upq[x.k] || 0) : 0)); if (!kkVar(c)) { yok++; return; }
    S.w -= c.w; S.s -= c.s; S.g -= c.g; S.i -= c.i;
    if (S.up[x.k]) S.upq[x.k] = (S.upq[x.k] || 0) + 1; else S.up[x.k] = Date.now() + kkIsSn(x.k, S.lv[x.k] || 0) * 1000;
    n++;
  });
  if (n) { sfx('tap'); toast((ar ? '📚 ' + kkL(n + ' araştırma sıraya alındı', n + ' research queued') : '🔨 ' + kkL(n + ' bina sıraya alındı', n + ' buildings queued')) + (yok ? kkL(' · ' + yok + ' tanesine kaynak yetmedi', ' · not enough resources for ' + yok) : '')); save(); render(); }
  else toast(ar ? kkL('Sıraya alınacak araştırma yok ya da kaynak yetmiyor', 'No research to queue or not enough resources') : kkL('Sıraya alınacak bina yok ya da kaynak yetmiyor', 'Nothing to queue or not enough resources'));
}
/* ---------- inşaat ustası (17.149, 17.170) ----------
   Usta sınırsız değil: oyuncu en çok 3 bina seçer (S.ustaL, seçim sırası = yükseltme sırası). 17.170: usta her seçili binayı yalnız BİR kez
   (bir seviye) yükseltir; başlattığı bina listeden düşer, liste boşalınca usta kendiliğinden durur (eski döngü kalktı). Sıradaki bina çalışıyorsa,
   sınırdaysa ya da kaynak/inşaatçı yetmiyorsa beklemez, ondan sonraki seçili binaya bakar; o bina sonra sırası gelince yapılır.
   Oyun kapalıyken de çalışır: advance() her adımda kkUstaAdv(t) çağırır (usta işteyken adımlar en çok 10 dk), böylece açılışta geçen süre için
   kaynak biriktikçe ve inşaatçı boşaldıkça binalar o anki zamanla başlatılır. Eski kayıtlarda usta açık ama liste yoksa en ucuz 3 bina bir kez seçilir. */
const KK_USTA_EN = 3;
function kkUstaListe() {
  if (!Array.isArray(S.ustaL)) S.ustaL = [];
  S.ustaL = S.ustaL.filter(function (k, i, a) { return D[k] && a.indexOf(k) === i; }).slice(0, KK_USTA_EN);
  return S.ustaL;
}
// bu bina şu an usta tarafından yükseltilebilir mi
function kkUstaUygun(k) { return D[k] && !S.up[k] && kkBinaAcik(k) && !(typeof kkSinirda === 'function' && kkSinirda(k)) && !(typeof kkSlotDolu === 'function' && kkSlotDolu(k)) && kkVar(cost(k, S.lv[k] || 0)); }
// upgrade() ile aynı bedel ve süre, ama başlangıç zamanı t (çevrimdışı hesapta geçmişteki an); ekrana dokunmaz
function kkUstaBasla(k, t) {
  if (!kkUstaUygun(k)) return false;
  const l = S.lv[k] || 0, c = cost(k, l);
  S.w -= c.w; S.s -= c.s; S.g -= c.g; S.i -= c.i;
  S.up[k] = t + kkIsSn(k, l) * 1000;
  return true;
}
// usta işte mi (advance adımlarını kısaltmak için)
function kkUstaIste() { return !!(S.usta && Array.isArray(S.ustaL) && S.ustaL.length); }
// t anında usta: seçili binalardan uygun olanları başlatır; liste boşalınca durur. Başlatılan bina sayısını döndürür.
function kkUstaAdv(t) {
  if (!S.usta) return 0;
  const L = kkUstaListe();
  if (!L.length && !S.ustaGoc) {
    // eski kayıt: sınırsız usta açıktı, en ucuz 3 açık bina seçilir (bir kez)
    S.ustaGoc = 1;
    kkBinaKeys().filter(kkBinaAcik).sort(function (a, b) { return kkCostTop(cost(a, S.lv[a] || 0)) - kkCostTop(cost(b, S.lv[b] || 0)); }).slice(0, KK_USTA_EN).forEach(function (k) { L.push(k); });
  }
  let n = 0;
  for (let i = 0; i < L.length;) {
    if (kkUstaBasla(L[i], t)) { L.splice(i, 1); n++; } else i++;
  }
  S.ustaI = 0;
  if (!L.length) {
    S.usta = 0; S.ustaGoc = 1;
    try { if (typeof bitti !== 'undefined') bitti.push(kkL('🧑‍🔧 İnşaat ustası işini bitirdi', '🧑‍🔧 The builder finished the job')); } catch (e) { }
  }
  return n;
}
function kkUstaTick() {
  if (!S.usta) return;
  const a = S.usta, n = kkUstaAdv(Date.now());
  if (n || a !== S.usta) { save(); render(); }
}
function kkUstaSec(k) {
  const L = kkUstaListe(), i = L.indexOf(k);
  if (i >= 0) { L.splice(i, 1); if ((S.ustaI || 0) > i) S.ustaI--; }
  else { if (L.length >= KK_USTA_EN) { toast(kkL('Usta en çok ' + KK_USTA_EN + ' binayla ilgilenir. Önce birini çıkar.', 'The builder handles at most ' + KK_USTA_EN + ' buildings. Remove one first.')); return false; } L.push(k); }
  S.ustaI = 0;
  return true;
}
function kkUstaPencereHtml() {
  const L = kkUstaListe();
  const ks = kkBinaKeys().filter(function (k) { return D[k] && !(D[k].lock && stg(S.lv) < D[k].lock) && !(D[k].req && !S.lv[D[k].req]); });
  const sat = ks.map(function (k) {
    const i = L.indexOf(k), sec = i >= 0, ac = kkBinaAcik(k);
    const dur = !ac ? kkL('şu an yükseltilemez', 'can’t be upgraded now') : S.up[k] ? kkL('inşaat sürüyor', 'building now') : (typeof kkSlotDolu === 'function' && kkSlotDolu(k)) ? kkL('inşaatçı bekliyor', 'waiting for a builder') : kkVar(cost(k, S.lv[k] || 0)) ? kkL('hazır', 'ready') : kkL('kaynak bekliyor', 'waiting for resources');
    return '<button class="sm' + (sec ? '' : ' g') + ' kkUsB" data-kuss="' + k + '"><b>' + (sec ? '<i class="kkUsNo">' + (i + 1) + '</i>' : '') + kkEsc(kkT(D[k].n)) + ' <small>' + kkL('Sv ', 'Lv ') + (S.lv[k] || 0) + '</small></b><small>' + dur + '</small></button>';
  }).join('');
  const sira = L.length ? L.map(function (k, i) { return (i + 1) + '. ' + kkEsc(kkT(D[k].n)); }).join(' → ') + '' : kkL('Henüz bina seçilmedi', 'No building chosen yet');
  return '<p class="eff" style="margin:0 0 6px">' + kkL('En çok ' + KK_USTA_EN + ' bina seç. Usta seçtiğin sırayla her birini bir kez (bir seviye) yükseltir; başlattığı bina listeden düşer, hepsi başlayınca usta kendiliğinden durur. Sıradaki bina meşgulse ya da kaynak yetmiyorsa önce sonrakine geçer. Oyundan çıksan da çalışır: döndüğünde, sen yokken biriken kaynakla başlattıkları da hesaplanır.', 'Pick up to ' + KK_USTA_EN + ' buildings. The builder upgrades each one once (one level) in the order you chose; a started building leaves the list and the builder stops when all have started. If the next one is busy or short of resources it tries the following one first. It keeps working after you leave the game: when you return, what it started while you were away is counted too.') + '</p>' +
    '<p class="eff" style="margin:0 0 8px"><b>' + kkL('Sıra: ', 'Order: ') + '</b>' + sira + ' <small>(' + L.length + '/' + KK_USTA_EN + ')</small></p>' +
    '<div class="kgg">' + sat + '</div>' +
    '<div class="btns" style="margin-top:10px;justify-content:space-between">' + (L.length ? '<button class="sm g" data-kusc="1">' + kkL('Seçimi temizle', 'Clear') + '</button>' : '<span></span>') +
    '<button class="sm' + (S.usta ? ' g' : '') + '" data-kust="1"' + (!S.usta && !L.length ? ' disabled' : '') + '>🧑‍🔧 ' + (S.usta ? kkL('Ustayı durdur', 'Stop builder') : kkL('Ustayı başlat', 'Start builder')) + '</button></div>';
}
function kkUstaPencere() {
  if (typeof kkMAc !== 'function') return;
  kkMAc('🧑‍🔧 ' + kkL('İnşaat ustası', 'Builder'), kkUstaPencereHtml(), function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.kuss) { if (!kkUstaSec(b.dataset.kuss)) return; }
    else if (b.dataset.kusc) { S.ustaL = []; S.ustaI = 0; }
    else if (b.dataset.kust) { S.usta = !S.usta; S.ustaGoc = 1; toast('🧑‍🔧 ' + (S.usta ? kkL('İnşaat ustası işe başladı', 'Builder started') : kkL('İnşaat ustası durdu', 'Builder stopped'))); }
    else return;
    try { sfx('tap'); } catch (x) { }
    save(); render(); kkUstaPencere();
    if (b.dataset.kust && S.usta) try { kkUstaTick(); } catch (x) { }
  });
}
// seçili binaların kartında sıra rozeti (1/2/3)
function kkUstaRozet() {
  const L = S.usta ? kkUstaListe() : [];
  kkBinaKeys().forEach(function (k) {
    const c = $('c-' + k); if (!c) return;
    let r = c.querySelector(':scope>.kkUsR'); const i = L.indexOf(k);
    if (i < 0) { if (r) r.remove(); return; }
    if (!r) { r = document.createElement('span'); r.className = 'kkUsR'; c.appendChild(r); }
    const t = String(i + 1); if (r.textContent !== t) r.textContent = t;
    r.title = kkL('Usta sırası ' + t, 'Builder order ' + t);
  });
}
function kkArasHtml() {
  // açık araştırmalar (bağlı binası kurulmuş olanlar); hiç yoksa çubuk gizli
  const Tum = kkListeKeys('list4').filter(function (k) { return D[k] && !(D[k].lock && stg(S.lv) < D[k].lock) && (!D[k].req || S.lv[D[k].req]) && !(typeof arsKilit === 'function' && arsKilit(k)); }); if (!Tum.length) return '';
  const K = Tum.filter(kkBinaAcik), sur = Tum.filter(function (k) { return S.up[k]; }).length;
  if (!K.length) {
    // hepsi sınırda: araştırma, bağlı olduğu binanın seviyesini geçemez
    const bag = {}; Tum.forEach(function (k) { const r = D[k].req; if (r) bag[r] = 1; });
    const ad = Object.keys(bag).slice(0, 3).map(function (r) { return kkT(D[r].n) + ' Sv ' + (S.lv[r] || 0); }).join(', ');
    return '<button class="sm" disabled>📚 ' + kkL('Hepsine +1', 'All +1') + '</button><small>' + kkL('Hepsi sınırda' + (sur ? ' (' + sur + ' sürüyor)' : '') + ': araştırma, bağlı olduğu binanın seviyesini geçemez (' + ad + '). Daha fazlası için o binaları yükselt.', 'All at their limit' + (sur ? ' (' + sur + ' running)' : '') + ': research can’t exceed the level of its building (' + ad + '). Upgrade those buildings for more.') + '</small>';
  }
  const bos = K.filter(function (k) { return !S.up[k]; }).length;
  return '<button class="sm" data-kkhs="list4" title="' + kkL('Her araştırmaya bir seviye: boştakileri başlatır, sürenleri sıraya ekler', 'One level for every research: starts idle ones, queues running ones') + '">📚 ' + kkL('Hepsine +1', 'All +1') + '</button><small>' + kkL(bos + ' araştırma boşta', bos + ' idle') + (sur ? kkL(' · ' + sur + ' sürüyor', ' · ' + sur + ' running') : '') + '</small>';
}
function kkUstaHtml() {
  if ((S.lv.main || 1) < 2) return '';
  const bos = kkBinaKeys().filter(function (k) { return !S.up[k] && kkBinaAcik(k); }).length;
  return '<button class="sm" data-kkhs="1" title="' + kkL('Her binaya bir seviye: boştakileri başlatır, çalışanları sıraya ekler', 'One level for every building: starts idle ones, queues busy ones') + '">🔨 ' + kkL('Hepsine +1', 'All +1') + '</button><button class="sm' + (S.usta ? '' : ' g') + '" data-kkus="1" title="' + kkL('En çok ' + KK_USTA_EN + ' bina seç; usta onları sırayla birer kez yükseltir, oyun kapalıyken de', 'Pick up to ' + KK_USTA_EN + ' buildings; the builder upgrades each once, in turn, even while the game is closed') + '">🧑‍🔧 ' + kkL('Usta: ', 'Builder: ') + (S.usta ? kkL('açık', 'on') + ' · ' + kkUstaListe().length + '/' + KK_USTA_EN : kkL('kapalı', 'off')) + '</button><small>' + kkL(bos + ' bina boşta', bos + ' idle') + '</small>';
}

/* ================= KISA BİLDİRİM ================= */
// birden çok olay aynı anda gelince ekranı kaplamasın: hepsi postaya gider, ekranda kısa not
function kkPendToast(L) {
  if (!L.length) return;
  L = L.map(function (x) { if (typeof x === 'string') { try { postaEkle('krallik', x, ''); } catch (e) { } return x; } try { postaEkle('krallik', x.b || x.m, x.o || '', x.od ? { od: x.od } : null); } catch (e) { } return x.m; });
  if (L.length === 1 && L[0].length <= 70) { toast(L[0]); return; }
  const t0 = kkT(L[0]), ilk = t0.length > 42 ? t0.slice(0, 40) + '…' : t0;
  toast('✉️ ' + kkL(L.length + ' yeni mektup · ', L.length + ' new letters · ') + ilk);
}

/* ================= ÇİZİM ================= */
function icerikRender() {
  try { if (typeof olayRender === 'function') olayRender(); } catch (e) { }
  try { if (typeof kyRender === 'function') kyRender(); } catch (e) { }
  try { if (typeof hanedanRender === 'function') hanedanRender(); } catch (e) { }
  try { if (typeof lhRender === 'function') lhRender(); } catch (e) { }
  try { if (typeof laRender === 'function') laRender(); } catch (e) { }
  try { if (typeof toplulukRender === 'function') toplulukRender(); } catch (e) { }
  try { etkEjder(); } catch (e) { }
  try { if (typeof tkRender === 'function') tkRender(); } catch (e) { }
  const ua = $('kkUstaR'); if (ua) { const h = kkArasHtml(); if (ua._h !== h) { ua._h = h; ua.innerHTML = h; ua.classList.toggle('hide', !h); } }
  const u = $('kkUsta'); if (u) { const h = kkUstaHtml(); if (u._h !== h) { u._h = h; u.innerHTML = h; u.classList.toggle('hide', !h); } }
  const kv = $('kahv'); if (kv) { const h = kahKartHtml(); if (kv._h !== h) { if (typeof kkYaz === 'function') kkYaz(kv, h); else { kv._h = h; kv.innerHTML = h; } } }
  try { kahBinaRender(); } catch (e) { }
  try { kkUstaRozet(); } catch (e) { }
}
function icerikInit() {
  const st = document.createElement('style');
  st.textContent =
    '#kkUsta,#kkUstaR{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:0 0 10px}#kkUsta button,#kkUstaR button{padding:6px 12px;font-size:13.5px}#kkUsta small,#kkUstaR small{color:var(--mute)}' +
    '.kahsec{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:6px 0 2px;font-size:13px}.kahsec .kahet{flex-basis:100%;color:var(--mute)}' +
    '.kahrow{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line)}.kahrow:first-of-type{border-top:0}.kahic{font-size:22px;width:28px;text-align:center}.kahmid{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.kahmid small{color:var(--mute)}.kahbt{display:flex;flex-direction:column;gap:4px;align-items:stretch}.kahmid small.kahgr{color:var(--acc2,var(--acc));font-weight:600}.kgg{display:grid;grid-template-columns:1fr 1fr;gap:6px}.kgg button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:1px;padding:7px 9px}.kgg small{font-size:11.5px;opacity:.85;font-weight:500}' +
    '.kahxp,.achp{display:block;height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin:2px 0}.kahxp i,.achp i{display:block;height:100%;background:var(--acc2,var(--acc))}' +
    '.etkbar{position:relative;height:10px;border-radius:5px;background:var(--line);overflow:hidden}.etkbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--gold,#c9a14a))}.etkbar b{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(0,0,0,.25)}' +
    '.etkod{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;padding:4px 0}.etkod.al{opacity:.6}.etkod.hazir b{color:var(--acc2,var(--acc))}' +
    '.achh{margin:2px 0 4px;font-weight:700;font-size:13px;color:var(--mute)}.achh:not(:first-child){margin-top:14px}.achg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 6px}@media (max-width:359px){.achg{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (min-width:640px){.achg{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}}' +
    'html body #ach button.achk{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;margin:0;padding:0;min-width:0;width:auto;min-height:0;background:none;border:0;box-shadow:none;color:var(--ink);text-shadow:none;text-align:center;font-weight:400}#ach .achk img{width:68px;height:68px;object-fit:contain}#ach .achk:not(.ok) img{filter:grayscale(.9);opacity:.5}#ach .achk b{font-size:11.5px;line-height:1.2;max-width:100%;overflow-wrap:break-word;hyphens:auto}#ach .achk small{font-size:11px;color:var(--mute);font-variant-numeric:tabular-nums}#ach .achk .achp{width:80%;flex:none}' +
    '.kahbw{margin:6px 0 2px;order:4;flex:0 0 100%;width:100%}.kahbn{display:flex;align-items:center;gap:8px;width:100%;padding:6px 10px;border-radius:10px;text-align:left;background:color-mix(in srgb,var(--line) 45%,transparent)!important;color:var(--ink)!important;border:1px dashed var(--line)!important;box-shadow:none!important;text-shadow:none!important;font-weight:600}.kahbn.on{border-style:solid!important;background:color-mix(in srgb,var(--acc) 14%,transparent)!important}.kahbn>span:first-child{font-size:18px}.kahbm{flex:1;min-width:0;display:flex;flex-direction:column}.kahbm b{font-size:13.5px}.kahbm small{color:var(--mute);font-size:12px;font-weight:600}.kahbn.on .kahbm small{color:var(--acc2)}.kahbn em{font-style:normal;font-size:12px;color:var(--mute);white-space:nowrap}' +
    '.kkUsR{position:absolute;left:4px;top:4px;z-index:3;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--gold,#C9A145);color:#2a1d08;font:800 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.45);pointer-events:none}article.card[id^="c-"]{position:relative}' +
    '.kkUsB b{display:flex;align-items:center;gap:5px}.kkUsNo{font-style:normal;display:inline-block;min-width:18px;height:18px;border-radius:9px;background:var(--gold,#C9A145);color:#2a1d08;font-size:11.5px;line-height:18px;text-align:center}';
  document.head.appendChild(st);
  // inşaat ustası çubuğu: bina listesinin üstünde
  const li = $('list'); if (li && !$('kkUsta')) { const d = document.createElement('div'); d.id = 'kkUsta'; d.className = 'hide'; li.parentNode.insertBefore(d, li); d.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; if (b.dataset.kkhs) kkHepsineSira('list'); if (b.dataset.kkus) kkUstaPencere(); }); }
  // kahramanlar kartı (Lord sekmesi, komutanın altında)
  const kv = $('kahv'); if (kv && !kv._bag) { kv._bag = 1; kv.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.kaha) kahAl(b.dataset.kaha); if (b.dataset.kahr && typeof kahAdDuzenle === 'function') return kahAdDuzenle(b.dataset.kahr); if (b.dataset.kahg) return kahGorevPencere(b.dataset.kahg); if (b.dataset.kahgit && typeof gitGorev === 'function') return gitGorev(b.dataset.kahgit); if (b.dataset.kahe) kahEgit(b.dataset.kahe); }); }
  // araştırma: Üniversite listesinin üstünde
  const l4 = $('list4'); if (l4 && !$('kkUstaR')) { const d = document.createElement('div'); d.id = 'kkUstaR'; d.className = 'hide'; l4.parentNode.insertBefore(d, l4); d.addEventListener('click', function (e) { const b = e.target.closest('button[data-kkhs]'); if (b) kkHepsineSira('list4'); }); }
  try { if (typeof durumInit === 'function') durumInit(); } catch (e) { console.error('durumInit', e); }
  try { if (typeof cagInit === 'function') cagInit(); } catch (e) { console.error('cagInit', e); }
  try { if (typeof taktikInit === 'function') taktikInit(); } catch (e) { console.error('taktikInit', e); }
  try { if (typeof kimlikInit === 'function') kimlikInit(); } catch (e) { console.error('kimlikInit', e); }
  try { if (typeof komkInit === 'function') komkInit(); } catch (e) { console.error('komkInit', e); }
  try { if (typeof bilgiInit === 'function') bilgiInit(); } catch (e) { console.error('bilgiInit', e); }
  try { if (typeof loncaArsInit === 'function') loncaArsInit(); } catch (e) { console.error('loncaArsInit', e); }
  try { if (typeof toplulukInit === 'function') toplulukInit(); } catch (e) { console.error('toplulukInit', e); }
  try { if (typeof cantaInit === 'function') cantaInit(); } catch (e) { console.error('cantaInit', e); }
  try { if (typeof kodInit === 'function') kodInit(); } catch (e) { console.error('kodInit', e); }
  try { if (typeof tkInit === 'function') tkInit(); } catch (e) { console.error('tkInit', e); }
  try { if (typeof dkInit === 'function') dkInit(); } catch (e) { console.error('dkInit', e); }
  try { if (typeof noktaInit === 'function') noktaInit(); } catch (e) { console.error('noktaInit', e); }
  try { if (typeof dunyaInit === 'function') dunyaInit(); } catch (e) { console.error('dunyaInit', e); }
  try { if (typeof uygInit === 'function') uygInit(); } catch (e) { console.error('uygInit', e); }
  try { if (typeof arenaSimInit === 'function') arenaSimInit(); } catch (e) { console.error('arenaSimInit', e); }
  try { if (typeof sekmeInit === 'function') sekmeInit(); } catch (e) { console.error('sekmeInit', e); }
  try { if (typeof gorselInit === 'function') gorselInit(); } catch (e) { console.error('gorselInit', e); }
  try { if (typeof efektInit === 'function') efektInit(); } catch (e) { console.error('efektInit', e); }
  try { if (typeof hakkindaInit === 'function') hakkindaInit(); } catch (e) { console.error('hakkindaInit', e); }
  try { if (typeof kdInit === 'function') kdInit(); } catch (e) { console.error('kdInit', e); }
  try { if (typeof gdInit === 'function') gdInit(); } catch (e) { console.error('gdInit', e); }
  try { if (typeof portreInit === 'function') portreInit(); } catch (e) { console.error('portreInit', e); }
  try { if (typeof bdInit2 === 'function') bdInit2(); } catch (e) { console.error('bdInit2', e); }
  try { if (typeof komkBioInit === 'function') komkBioInit(); } catch (e) { console.error('komkBioInit', e); }
  try { if (typeof hzcInit === 'function') hzcInit(); } catch (e) { console.error('hzcInit', e); }
  try { if (typeof kvzInit === 'function') kvzInit(); } catch (e) { console.error('kvzInit', e); }
  try { if (typeof ansInit === 'function') ansInit(); } catch (e) { console.error('ansInit', e); }
  try { if (typeof dnsInit === 'function') dnsInit(); } catch (e) { console.error('dnsInit', e); }
  try { if (typeof ynkInit === 'function') ynkInit(); } catch (e) { console.error('ynkInit', e); }
  try { if (typeof tyInit === 'function') tyInit(); } catch (e) { console.error('tyInit', e); }
  try { if (typeof koyInit === 'function') koyInit(); } catch (e) { console.error('koyInit', e); }
  try { if (typeof hbInit === 'function') hbInit(); } catch (e) { console.error('hbInit', e); }
  try { if (typeof arsInit === 'function') arsInit(); } catch (e) { console.error('arsInit', e); }
  try { if (typeof tczInit === 'function') tczInit(); } catch (e) { console.error('tczInit', e); }
  try { if (typeof gzInit === 'function') gzInit(); } catch (e) { console.error('gzInit', e); }
  try { if (typeof rgInit === 'function') rgInit(); } catch (e) { console.error('rgInit', e); }
  try { if (typeof haberInit === 'function') haberInit(); } catch (e) { console.error('haberInit', e); }
  try { if (typeof blInit === 'function') blInit(); } catch (e) { console.error('blInit', e); }
  try { if (typeof sbInit === 'function') sbInit(); } catch (e) { console.error('sbInit', e); }
  try { if (typeof hznInit === 'function') hznInit(); } catch (e) { console.error('hznInit', e); }
  try { if (typeof kkhInit === 'function') kkhInit(); } catch (e) { console.error('kkhInit', e); }
  try { if (typeof cyInit === 'function') cyInit(); } catch (e) { console.error('cyInit', e); }
  try { if (typeof mcInit === 'function') mcInit(); } catch (e) { console.error('mcInit', e); }
  try { if (typeof rtInit === 'function') rtInit(); } catch (e) { console.error('rtInit', e); }
  try { if (typeof szInit === 'function') szInit(); } catch (e) { console.error('szInit', e); }
  try { if (typeof hkInit === 'function') hkInit(); } catch (e) { console.error('hkInit', e); }
  try { if (typeof hzInit === 'function') hzInit(); } catch (e) { console.error('hzInit', e); }
  try { if (typeof olayInit === 'function') olayInit(); } catch (e) { console.error('olayInit', e); }
  try { if (typeof hanedanInit === 'function') hanedanInit(); } catch (e) { console.error('hanedanInit', e); }
  try { if (typeof loncaHedefInit === 'function') loncaHedefInit(); } catch (e) { console.error('loncaHedefInit', e); }
  try { if (typeof csInit === 'function') csInit(); } catch (e) { console.error('csInit', e); }
  try { if (typeof tzInit === 'function') tzInit(); } catch (e) { console.error('tzInit', e); }
  try { if (typeof lcInit === 'function') lcInit(); } catch (e) { console.error('lcInit', e); }
  try { if (typeof dstInit === 'function') dstInit(); } catch (e) { console.error('dstInit', e); }
  try { if (typeof esirInit === 'function') esirInit(); } catch (e) { console.error('esirInit', e); }
  try { if (typeof kvInit === 'function') kvInit(); } catch (e) { console.error('kvInit', e); }
  try { if (typeof thInit === 'function') thInit(); } catch (e) { console.error('thInit', e); }
  try { if (typeof trnInit === 'function') trnInit(); } catch (e) { console.error('trnInit', e); }
  try { if (typeof byrInit === 'function') byrInit(); } catch (e) { console.error('byrInit', e); }
  try { if (typeof bnInit === 'function') bnInit(); } catch (e) { console.error('bnInit', e); }
  try { if (typeof klInit === 'function') klInit(); } catch (e) { console.error('klInit', e); }
  ['sahToastInit', 'ttInit', 'lmnInit', 'ferInit', 'asnInit', 'frkInit', 'mclInit', 'snzInit', 'iseInit', 'gokInit', 'hydInit', 'zrlInit', 'kdmInit', 'rkpInit', 'lbInit', 'rlInit', 'muzeInit', 'kuleInit', 'zndInit', 'dcInit', 'pzrInit', 'simInit', 'svbInit', 'bmInit', 'bycInit', 'mstInit', 'susInit', 'snInit', 'kyolInit', 'lsvInit', 'lsdInit', 'tsrInit', 'byrsInit', 'geceInit', 'entInit', 'gezInit', 'takimInit', 'atInit', 'sktInit', 'aeInit', 'hudInit', 'hudIsInit', 'mgzInit', 'hudBilInit', 'sefInit', 'skInit', 'onrInit'].forEach(function (f) { try { if (typeof window[f] === 'function') window[f](); } catch (e) { console.error(f, e); } });
  setInterval(function () { try { kkUstaTick(); } catch (e) { } }, 2000);
}
