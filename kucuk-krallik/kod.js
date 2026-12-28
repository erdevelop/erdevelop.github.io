/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Hediye kodu kutusu (Ayarlar)
   · Hediye kodları: sosyal medyada paylaşılacak kodlar. Kodun kendisi değil, özeti (kodOzet) saklanır; her kod bir cihazda bir kez kullanılır.
     Yeni kod eklemek için geliştirici modunda "özet KODADI" yaz, çıkan sayıyı KOD_HEDIYE'ye ekle.
   · Geliştirici modu: gizli parola yazılınca açılır; sonra kutuya "100 milyar odun", "20 bin piyade", "ana bina 30"… gibi komutlar yazılır.
     Geliştirici komutu kullanılan oyun işaretlenir (S.hile) ve arenaya / sıralamaya yayınlanmaz; "Baştan başla" bu işareti temizler.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kodInit, icerikInit içinden çağrılır. */

function kodOzet(s) { // cyrb53
  let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
  for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function kodTemiz(s) { return kodNorm(s).toUpperCase().replace(/\s+/g, ''); } // HOŞGELDİN = hosgeldin = HOSGELDIN
const KOD_GEL = '1i8e5gej6tw'; // geliştirici parolasının özeti
// hediye kodları: özet → ödül { g, w, s, f, a, i, rel, cr, esya: { id: adet } }
const KOD_HEDIYE = {
  '19joiu9rboe': { g: 300, esya: { hz60: 2, snd30: 1 } }
};
function kodGel() { try { return !!kAyar.gel; } catch (e) { return false; } }

/* ---------- sayı ve ad çözümleme ---------- */
function kodNorm(s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/\s+/g, ' ').trim(); }
// metindeki ilk sayıyı (sonekleriyle) bulur: "100 milyar", "20bin", "1,5 milyon", "100.000", "2e9"
function kodSayi(t) {
  const m = t.match(/(\d+(?:[.,]\d+)*(?:e\d+)?)\s*(trilyon|milyar|milyon|bin|t|b|m|k)?(?![a-z])/);
  if (!m) return null;
  let x = m[1];
  if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); else x = x.replace(/\./g, '').replace(',', '.');
  let n = parseFloat(x); if (!isFinite(n)) return null;
  const k = { bin: 1e3, k: 1e3, milyon: 1e6, m: 1e6, milyar: 1e9, b: 1e9, trilyon: 1e12, t: 1e12 }[m[2]] || 1;
  return { n: n * k, kalan: (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
}
const KOD_KAYNAK = { odun: 'w', tas: 's', yemek: 'f', yiyecek: 'f', su: 'a', demir: 'i', altin: 'g', kalinti: 'rel', tac: 'cr', sancak: 'sancak', kupa: 'kupa' };
const KOD_ASKER = { piyade: 'inf', mizrakci: 'spear', okcu: 'arch', suvari: 'cav', katapult: 'cat', izci: 'sc', kasif: 'sc' };
function kodBina(ad) {
  let en = null;
  Object.keys(D).forEach(function (k) { const n = kodNorm(D[k].n); if (n === ad) en = k; });
  if (en) return en;
  Object.keys(D).forEach(function (k) { if (!en && kodNorm(D[k].n).indexOf(ad) === 0) en = k; });
  return en || (D[ad] ? ad : null);
}
function kodEsya(ad) {
  if (typeof ESYA === 'undefined') return null; if (ESYA[ad]) return ad;
  let en = null; Object.keys(ESYA).forEach(function (k) { if (!en && kodNorm(ESYA[k].n[0]).indexOf(ad) === 0) en = k; });
  return en;
}

/* ---------- geliştirici komutları ---------- */
function kodBitir() {
  let n = 0;
  for (const k in (S.tr || {})) { const q = S.tr[k]; if (typeof kdmBitti === 'function') kdmBitti(k, q.n); if (k === 'sc') S.ar.sc = (S.ar.sc || 0) + q.n; else S.ar[k] = (S.ar[k] || 0) + q.n; S.st.tn = (S.st.tn || 0) + q.n; n += q.n; }
  S.tr = {};
  for (const k in (S.up || {})) { S.up[k] = Date.now() - 1; n++; }
  try { advance(Date.now()); } catch (e) { }
  return n;
}
/* ---------- 17.52: gün atlatma — "gün 14": ortalama bir oyuncunun 14. gündeki durumuna getirir ----------
   Simülasyon değil, hedef tablosu: oyunun amaçlanan temposundan (Şehir 1–2 sa, Krallık 1–2 gün, İmparatorluk +1 hafta,
   Hanedanlık +2 hafta, Cihan Devleti +4 hafta, Altın Çağ +6 hafta) Ana bina seviyesi çıkar; diğer her şey ona oranlanır.
   Hiçbir değeri düşürmez (yalnızca yükseltir); süren inşaat ve sıraları değişen binalarda iptal eder. */
// 17.259: 500 günlük bot testinden (günde 4 giriş, İnşaat araştırması en çok %50, altınlı yükseltme) ölçülen tempo
const KOD_GUN_ANA = [[0, 1], [.02, 5], [.06, 8], [.5, 10], [3, 20], [20, 30], [45, 40], [62, 50], [95, 60], [175, 70], [365, 80]];
function kodGunAna(d) {
  const T = KOD_GUN_ANA; if (d >= T[T.length - 1][0]) return 80;
  for (let i = 1; i < T.length; i++) if (d <= T[i][0]) { const a = T[i - 1], b = T[i]; return Math.floor(a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]) + 1e-9); }
  return 1;
}
function kodGun(d) {
  d = Math.max(0, Math.min(3650, d)); const now = Date.now();
  const M = Math.max(S.lv.main || 1, kodGunAna(d));
  let A = 1; for (let n = 2; n <= CAG_MAX; n++) if (M >= CAG_ESIK[n]) A = n;
  A = Math.max(A, stg(S.lv));
  const lim = CAG_ADIM * A, deg = {};
  const ata = function (k, v) { if (!D[k]) return; v = Math.max(0, Math.min(Math.round(v), D[k].tek ? 1 : D[k].req ? Math.min(D[k].mx || 999, S.lv[D[k].req] || 0) : (k === 'main' ? 80 : lim))); if (v > (S.lv[k] || 0)) { S.st.bu = (S.st.bu || 0) + (D[k].req ? 0 : v - (S.lv[k] || 0)); S.st.rc = (S.st.rc || 0) + (D[k].req ? v - (S.lv[k] || 0) : 0); S.lv[k] = v; deg[k] = 1; } };
  // 1) Ana bina ve çağ
  ata('main', M); S.cagUlas = Math.max(S.cagUlas || 1, A);
  // 2) binalar: Ana binaya oranla (kilitli olanlar kurulmaz)
  const ORAN = { ev: 1, wood: 1, stone: 1, farm: 1, well: 1, store: 1, univ: 1, wall: .95, iron: .9, inf: .95, spear: .9, arch: .9, cav: .9, cat: .7, saw: .8, mason: .8, tower: .8, trader: .75, vergi: .8, revir: .8, tatk: .8, tdef: .8 };
  if (d > 0) S.st.bw = Math.max(S.st.bw || 0, 1); // ilk savaş yapılmış sayılır (Revir açılır)
  Object.keys(ORAN).forEach(function (k) { if (D[k] && !(D[k].lock && A < D[k].lock)) ata(k, M * ORAN[k]); });
  // 3) çağ şartları eksik kalmasın
  for (let n = 2; n <= A; n++) (CAG_SART[n] || []).forEach(function (x) {
    if (x[0] === 'b') ata(x[1], x[2]);
    else if (x[0] === 'kisla') CAG_KISLA.forEach(function (k) { ata(k, x[1]); });
  });
  // 3b) 17.188: Simya kulesi (Kasaba çağından, Ana binanın %60'ı, en çok 20) ve Büyücü salonu (Şehir çağı + Simya Sv 10)
  if (typeof sim === 'function' && typeof SIM_CAG !== 'undefined' && A >= SIM_CAG) {
    const Mz = sim(), sl = Math.min(SIM_MAX, Math.max(1, Math.round(M * .6)));
    if (sl > (Mz.lv || 0)) { Mz.lv = sl; Mz.up = 0; }
  }
  // 17.215: Meclis (Hanedanlık çağı): Ana bina 40'ta Sv 1, sonra her 1,5 seviyede bir
  if (D.meclis && !(D.meclis.lock && A < D.meclis.lock)) ata('meclis', Math.max(1, 1 + (M - 40) / 1.5));
  if (D.mage && !(D.mage.lock && A < D.mage.lock) && !(typeof arsKilit === 'function' && arsKilit('mage'))) ata('mage', M * .8);
  // 4) dalga, bölgeler, lordlar, harikalar
  let dalga = 1 + Math.round(M * 1.5); for (let n = 2; n <= A; n++) (CAG_SART[n] || []).forEach(function (x) { if (x[0] === 'dalga') dalga = Math.max(dalga, x[1] + 1); });
  S.wave = Math.max(S.wave || 1, dalga); S.st.bw = Math.max(S.st.bw || 0, S.wave - 1); S.rel = Math.max(S.rel || 0, Math.floor((S.wave - 1) / 10));
  S.ter = S.ter || {}; let bol = 0; if (typeof TR !== 'undefined') TR.forEach(function (t, n) { if (t.lv <= M * .9) bol = n + 1; });
  for (let n = 2; n <= A; n++) (CAG_SART[n] || []).forEach(function (x) { if (x[0] === 'bolge') bol = Math.max(bol, x[1]); });
  for (let n = 0; n < bol && (typeof TR === 'undefined' || n < TR.length); n++) S.ter[n] = 1;
  let lw = A >= 4 ? Math.round(1 + (d - 1.5) * 1.2) : 0; if (A >= 6) lw = Math.max(lw, 3); S.st.lw = Math.max(S.st.lw || 0, lw);
  S.won = S.won || {};
  if (typeof WON !== 'undefined') {
    WON.forEach(function (W) { const cg = typeof wonCag === 'function' ? wonCag(W) : (W[4] || 3); if (A >= cg) S.won[W[0]] = Math.max(S.won[W[0]] || 0, Math.min(WMAX, 2 + 3 * (A - cg))); });
    const sira = WON.map(function (W) { return W[0]; }).sort(function (a, b) { return (S.won[b] || 0) - (S.won[a] || 0); });
    if (A >= 7 && sira[0]) S.won[sira[0]] = Math.max(S.won[sira[0]] || 0, 5);
    if (A >= 8) sira.slice(0, 2).forEach(function (k) { S.won[k] = Math.max(S.won[k] || 0, 10); });
    if (S.wonQ && S.wonQ.k && (S.won[S.wonQ.k] || 0) >= S.wonQ.L) S.wonQ = null;
  }
  // 5) araştırma ve teçhizat (birkaç tur: ön şartlar açıldıkça)
  for (let tur = 0; tur < 4; tur++) Object.keys(D).forEach(function (k) {
    const r = D[k].req; if (!r || !(S.lv[r] > 0)) return;
    if (typeof arsKilit === 'function' && arsKilit(k)) return;
    if (D[k].tek) { if (d >= 2) ata(k, 1); return; }
    if (D[k].mx) { ata(k, ((S.lv[r] || 0) - ARS_KADEME[ARS[k][1] - 1].uni) * .6); return; } // VI–VIII. kademe
    ata(k, (S.lv[r] || 0) * (r === 'univ' ? .7 : .6));
  });
  // 6) köylüler ve ordu
  if (typeof ky === 'function' && typeof kyKapasite === 'function') { const K = ky(); K.v = Math.max(K.v || 0, Math.floor(kyKapasite() * .9)); }
  let ask = 0;
  for (const k in U) { if (!(S.lv[k] > 0)) continue; const c = typeof kyAskCap === 'function' ? kyAskCap(k) : 200 * S.lv[k], hedef = Math.floor(c * .8), v = Math.max(0, hedef - (S.ar[k] || 0)); if (v > 0) { S.ar[k] = (S.ar[k] || 0) + v; ask += v; } }
  if (d >= .5) S.ar.sc = Math.max(S.ar.sc || 0, Math.min(5, 1 + Math.floor(M / 10)));
  S.st.tn = (S.st.tn || 0) + ask;
  // 7) komutanlar: sayı günle artar, sıradanlar önce gelir; seviye Ana binaya, yıldız güne bağlı
  let kn = 0;
  if (typeof komk === 'function' && typeof KOMK !== 'undefined' && d >= .06) {
    const K = komk(), sayi = Math.min(KOMK.length, Math.round(1 + 3 * Math.sqrt(d))), sira = {}, w = { 1: 1, 2: 1.8, 3: 3 }, gs = {};
    KOMK.forEach(function (k) { sira[k.r] = (sira[k.r] || 0) + 1; gs[k.id] = sira[k.r] * w[k.r]; });
    const sec = KOMK.slice().sort(function (a, b) { return gs[a.id] - gs[b.id]; }).slice(0, sayi);
    sec.sort(function (a, b) { return b.r - a.r; });
    sec.forEach(function (def, i) {
      const o = K.k[def.id] || { sv: 1, y: 1, t: now }, y = Math.max(o.y || 1, Math.min(KOMK_YMAX, 1 + Math.floor(d / (def.r === 1 ? 10 : def.r === 2 ? 15 : 25))));
      const cp = Math.min(60, 10 + 10 * y) + 10 * (o.u || 0), sv = Math.max(o.sv || 1, Math.min(cp, Math.round(M * (i < 3 ? .9 : .6))));
      K.k[def.id] = Object.assign(o, { sv: sv, y: y }); kn++;
    });
    if (!K.ak || !K.k[K.ak]) K.ak = sec[0] && sec[0].id;
    try { if (typeof komkSenk === 'function') komkSenk(); } catch (e) { }
  }
  // 8) üstatlar
  let un = 0;
  if (typeof ustaK === 'function' && typeof KK_USTA !== 'undefined' && d >= .5) {
    const K = ustaK(), sayi = Math.min(KK_USTA.length, Math.round(2 * Math.sqrt(d))), y0 = Math.min(USTA_YMAX, 1 + Math.floor(d / 20));
    KK_USTA.slice(0, sayi).forEach(function (u) { const o = K[u.id] || { sv: 1, y: 1 }, y = Math.max(o.y || 1, y0); K[u.id] = Object.assign(o, { y: y, sv: Math.max(o.sv || 1, Math.min(5 + 5 * y, Math.round(2 + d / 3))) }); un++; });
    try { if (typeof ustaOtoPlan === 'function') { const G = ustaG(); ustaOtoPlan().forEach(function (p) { G[p.k] = p.u.id; }); } } catch (e) { }
  }
  // 9) kaynaklar: 3 saatlik üretim (en çok deponun %60'ı); altın: en pahalı sıradaki araştırmanın 2 katı
  const C = cap(S.lv), P = prod(S.lv);
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = Math.max(S[r] || 0, Math.min(C * .6, (P[r] || 0) * 3 * 3600)); });
  let gm = 0; Object.keys(D).forEach(function (k) { if ((S.lv[k] || 0) > 0) gm = Math.max(gm, cost(k, S.lv[k]).g || 0); });
  S.g = Math.max(S.g || 0, Math.round(2 * gm + 50 * M));
  // 10) değişen binaların süren inşaatı / sırası iptal; oyun süresi geriye kaydırılır
  for (const k in deg) { if (S.up) delete S.up[k]; if (S.upq) delete S.upq[k]; }
  S.t0 = Math.min(S.t0 || now, now - d * 864e5);
  try { stg(S.lv); } catch (e) { }
  return '📅 ' + fmt(d) + kkL(' gün: ', ' days: ') + kkT(SN[stg(S.lv) - 1]) + ' · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + S.lv.main + ' · ' + kn + kkL(' komutan', ' commanders') + ' · ' + un + kkL(' üstat', ' masters') + ' · +' + fmt(ask) + kkL(' asker', ' soldiers');
}
function kodKomut(ham) {
  const t = kodNorm(ham), C = cap(S.lv);
  if (t === 'yardim' || t === '?' || t === 'menu') { kodPanel(); return ''; }
  if (t === 'gelistirici kapat') { kAyar.gel = false; kSak(); return '🔒 ' + kkL('Geliştirici modu kapandı', 'Developer mode off'); }
  if (/^ozet /.test(t)) { const k = kodTemiz(ham.replace(/^\s*\S+\s+/, '')); return kkL('Özet', 'Hash') + ' ' + k + ' → ' + kodOzet(k); }
  if (t === 'bitir' || t === 'hepsini bitir') return '⏩ ' + kodBitir() + kkL(' iş bitirildi', ' jobs finished');
  if (t === 'doldur' || t === 'depo doldur') { ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = Math.max(S[r] || 0, C); }); return '📦 ' + kkL('Depo dolduruldu', 'Storage filled'); }
  if (t === 'iyilestir' || t === 'revir') { let n = 0; for (const k in (S.revir || {})) { const v = S.revir[k] | 0; if (v > 0) { S.ar[k] = (S.ar[k] || 0) + v; n += v; } } S.revir = {}; return '🧪 ' + fmt(n) + kkL(' yaralı iyileşti', ' wounded healed'); }
  if (t === 'baskin' || t === 'baskin gelsin') { S.rbS = 1; S.draid = null; S.raidT = Date.now() - 1; return '⚔️ ' + kkL('Baskın zamanlayıcısı sıfırlandı', 'Raid timer reset'); }
  if (t === 'lonca bekleme sifirla' || t === 'lonca bekleme') { kAyar.loncaCik = 0; kSak(); try { if (typeof loncaYenile === 'function') loncaYenile(); } catch (e) { } return '🤝 ' + kkL('Lonca bekleme süresi sıfırlandı', 'Guild cooldown reset'); }
  if (t === 'tum sekmeler' || t === 'sekmeler') { S.sekA = S.sekA || {}; S.tur = S.tur || {}; (typeof KK_SEKME_SIRA !== 'undefined' ? KK_SEKME_SIRA : []).forEach(function (k) { S.sekA[k] = 1; S.tur[k] = 1; }); return '🗂️ ' + kkL('Bütün sekmeler açıldı', 'All tabs opened'); }
  if (t === 'enerji doldur') { if (typeof enDurum === 'function') enDurum().v = EN_MAX; return '⚡ ' + kkL('Enerji doldu', 'Energy full'); }
  if (/^etkinlik /.test(t)) { const a = t.slice(9).trim(), e = TK_OZEL.find(function (x) { return x.id === a || kodNorm(x.n[0]).indexOf(a) === 0; }); if (!e) return kkL('Etkinlik bulunamadı: ', 'Event not found: ') + TK_OZEL.map(function (x) { return x.id; }).join(', '); tk().zorla = { id: e.id, e: Date.now() + 3 * 864e5 }; return e.i + ' ' + e.n[0] + kkL(' 3 gün açık', ' open for 3 days'); }
  if (t === 'etkinlik kapat') { tk().zorla = null; return kkL('Zorlanan etkinlik kapandı', 'Forced event closed'); }
  const sy = kodSayi(t); if (!sy) return null;
  const n = Math.max(0, Math.round(sy.n)), ad = sy.kalan;
  if (ad === 'gun' || ad === 'gun oyna' || ad === 'gun atlat') return kodGun(sy.n);
  if (/^(uretim|zaman)/.test(ad)) { // "üretim 2 saat" → o kadar sürelik üretim
    const sn = /dakika|dk/.test(ad) ? n * 60 : /gun/.test(ad) ? n * 86400 : n * 3600, p = prod(S.lv);
    ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = (S[r] || 0) + (p[r] || 0) * sn; }); S.g = (S.g || 0) + (typeof tb === 'function' ? tb('g') : 0) * sn;
    return '⏳ ' + fmt(sn / 3600) + kkL(' saatlik üretim eklendi', ' hours of production added');
  }
  if (ad === 'mucevher' || ad === 'elmas') { S.mc = (S.mc || 0) + n; return '💎 +' + fmt(n); }
  if (ad === 'enerji') { if (typeof enDurum !== 'function') return null; const e = enDurum(); e.v = (e.v || 0) + n; return '⚡ ' + e.v; }
  if (ad === 'bilgi kitabi' || ad === 'kitap') { if (typeof komk !== 'function') return null; const K = komk(); K.ep = (K.ep || 0) + n; return '📜 +' + fmt(n) + kkL(' bilgi kitabı', ' lore books'); }
  if (ad === 'ustat cagrisi' || ad === 'ustat cagri') { S.ustaC = (S.ustaC || 0) + n; return '📯 +' + fmt(n) + kkL(' üstat çağrısı', ' master calls'); }
  if (ad === 'jeton') { snl().jt += n; return '🎟️ +' + fmt(n) + kkL(' şenlik jetonu', ' festival tokens'); }
  if (ad === 'icazet') { S.icz = (S.icz || 0) + n; return '📜 +' + fmt(n) + kkL(' icazet', ' licences'); }
  if (ad === 'tum komutanlar' || ad === 'butun komutanlar' || ad === 'komutanlar') {
    if (typeof komk !== 'function' || typeof KOMK === 'undefined') return null; const K = komk(), sv = Math.max(1, n); let c = 0;
    KOMK.forEach(function (d) { const o = K.k[d.id]; K.k[d.id] = { sv: sv, y: o ? Math.max(1, o.y || 1) : 1, t: o ? o.t : Date.now() }; c++; });
    if (!K.ak && KOMK[0]) K.ak = KOMK[0].id; return '🎖️ ' + c + kkL(' komutan Sv ', ' commanders Lv ') + sv;
  }
  if (ad === 'tum ustatlar' || ad === 'butun ustatlar' || ad === 'ustatlar') {
    if (typeof ustaK !== 'function' || typeof KK_USTA === 'undefined') return null; const K = ustaK(), sv = Math.max(1, n); let c = 0;
    KK_USTA.forEach(function (u) { const o = K[u.id], y = o ? Math.max(1, o.y || 1) : 1; const uy = (o && o.u) || 0; K[u.id] = { sv: Math.min(sv, 5 + 5 * y + 5 * uy), y: y, u: uy, p: (o && o.p) || 0 }; c++; });
    return '🧑‍🏫 ' + c + kkL(' üstat Sv ', ' masters Lv ') + sv + kkL(' (yıldız sınırına kadar)', ' (up to the star cap)');
  }
  if (ad === 'komutan yildizi' || ad === 'ustat yildizi') {
    const y = Math.max(1, Math.min(5, n)); let c = 0;
    if (ad === 'komutan yildizi') { if (typeof komk !== 'function') return null; const K = komk().k; for (const id in K) { K[id].y = y; c++; } }
    else { if (typeof ustaK !== 'function') return null; const K = ustaK(); for (const id in K) { K[id].y = y; c++; } }
    return '⭐ ' + c + kkL(' kart ', ' cards ') + y + kkL(' yıldız', ' stars');
  }
  if (ad === 'cag') {
    if (typeof CAG_ESIK === 'undefined') return null; const c = Math.max(1, Math.min(CAG_MAX, n));
    S.lv.main = Math.max(1, CAG_ESIK[c]); S.cagUlas = c; if (S.up) delete S.up.main; return '🏰 ' + kkL('Çağ ', 'Age ') + c + ' · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + S.lv.main;
  }
  if (ad === 'yildiz') { tkYildiz(n, kkL('geliştirici', 'developer')); return '⭐ +' + n; }
  if (ad === 'muhur') { const T = tk(); T.a.m += n; if (T.a.m >= TK_AY_MADALYA) T.y.m[new Date().getMonth()] = 1; return '📜 ' + T.a.m; }
  if (ad === 'madalya') { const T = tk(); T.y.m = {}; for (let i = 0; i < Math.min(12, n); i++) T.y.m[i] = 1; return '🏅 ' + tkMadalya(); }
  if (ad === 'dalga') { S.wave = Math.max(1, n); return '🔥 ' + kkL('Dalga ', 'Wave ') + S.wave; }
  if (ad === 'kaynak' || ad === 'hepsi' || ad === 'her sey') { ['w', 's', 'f', 'a', 'i', 'g'].forEach(function (r) { S[r] = (S[r] || 0) + n; }); return '+' + fmt(n) + kkL(' her kaynaktan', ' of every resource'); }
  if (KOD_KAYNAK[ad]) { const r = KOD_KAYNAK[ad]; S[r] = (S[r] || 0) + n; if (r === 'g' && S.st) S.st.g = (S.st.g || 0) + n; return '+' + fmt(n) + ' ' + ham.replace(/[\d.,]+\s*(trilyon|milyar|milyon|bin|[tbmk])?\b/i, '').trim(); }
  if (KOD_ASKER[ad]) { const k = KOD_ASKER[ad]; S.ar[k] = (S.ar[k] || 0) + n; if (k !== 'sc' && !(S.lv[k] > 0)) S.lv[k] = 1; S.st.tn = (S.st.tn || 0) + n; return '+' + fmt(n) + ' ' + kkT((U[k] || SC).n); }
  if (ad === 'asker' || ad === 'ordu') { const ks = ['inf', 'spear', 'arch', 'cav'], h = Math.floor(n / 4); ks.forEach(function (k, i) { const v = h + (i < n % 4 ? 1 : 0); S.ar[k] = (S.ar[k] || 0) + v; if (!(S.lv[k] > 0)) S.lv[k] = 1; }); S.st.tn = (S.st.tn || 0) + n; return '+' + fmt(n) + kkL(' asker (dört türe eşit)', ' soldiers (split across four types)'); }
  if (ad === 'tum binalar' || ad === 'butun binalar' || ad === 'binalar') { let c = 0; Object.keys(D).forEach(function (k) { if (!D[k].req) { S.lv[k] = Math.max(1, n); c++; } }); S.up = {}; return '🏗️ ' + c + kkL(' bina Sv ', ' buildings Lv ') + n; }
  if (ad === 'tum arastirmalar' || ad === 'butun arastirmalar' || ad === 'arastirmalar') { let c = 0; Object.keys(D).forEach(function (k) { if (D[k].req) { S.lv[k] = n; c++; } }); return '📜 ' + c + kkL(' araştırma Sv ', ' researches Lv ') + n; }
  { const id = kodEsya(ad.replace(/^esya /, '')); if (id) { cantaEkle(id, Math.max(1, n), false); return '🎒 ' + esyaAd(id) + ' ×' + Math.max(1, n); } }
  const bk = kodBina(ad.replace(/ (sv|seviye|seviyesi)$/, '').replace(/^(sv|seviye) /, ''));
  if (bk) { S.lv[bk] = Math.max(bk === 'main' ? 1 : 0, n); delete S.up[bk]; if (S.upq) delete S.upq[bk]; return '🏗️ ' + kkT(D[bk].n) + ' Sv ' + S.lv[bk]; }
  return null;
}
/* ---------- geliştirici menüsü: listeden seç, miktar yaz, ekle ---------- */
const KOD_ON = { // hazır miktar düğmeleri [etiket, değer]
  res: [['1B', '1 bin'], ['1Mn', '1 milyon'], ['1Mr', '1 milyar'], ['100Mr', '100 milyar']],
  ask: [['100', '100'], ['1B', '1 bin'], ['10B', '10 bin'], ['100B', '100 bin']],
  oz: [['10', '10'], ['100', '100'], ['1B', '1 bin']],
  es: [['1', '1'], ['5', '5'], ['10', '10'], ['50', '50']],
  sv: [['10', '10'], ['20', '20'], ['30', '30'], ['60', '60']],
  dal: [['10', '10'], ['50', '50'], ['100', '100']],
  saat: [['1 sa', '1'], ['8 sa', '8'], ['24 sa', '24']],
  yil: [['20', '20'], ['100', '100'], ['700', '700']],
  muh: [['3', '3'], ['9', '9'], ['12', '12']],
  mad: [['4', '4'], ['12', '12']],
  yld: [['1', '1'], ['3', '3'], ['5', '5']],
  gun: [['1 g', '1'], ['7 g', '7'], ['14 g', '14'], ['30 g', '30'], ['60 g', '60'], ['90 g', '90']],
  cag: [['2', '2'], ['3', '3'], ['4', '4'], ['6', '6'], ['8', '8']]
};
function kodListe() {
  const L = [];
  // [grup, simge, ad, komut şablonu ({n} = miktar), hazır miktar türü]
  [['🪵', 'Odun', 'odun'], ['🪨', 'Taş', 'tas'], ['🍞', 'Yemek', 'yemek'], ['💧', 'Su', 'su'], ['⛓️', 'Demir', 'demir'], ['💰', 'Altın', 'altin'], ['📦', 'Hepsinden', 'kaynak']].forEach(function (x) { L.push({ g: 'kay', i: x[0], n: x[1], k: '{n} ' + x[2], on: 'res' }); });
  [['🏺', 'Kalıntı', 'kalinti'], ['👑', 'Taç', 'tac'], ['🚩', 'Sancak', 'sancak'], ['🏆', 'Kupa', 'kupa']].forEach(function (x) { L.push({ g: 'kay', i: x[0], n: x[1], k: '{n} ' + x[2], on: x[2] === 'kupa' ? 'ask' : 'oz' }); });
  [['💎', kkL('Mücevher', 'Gems'), 'mucevher', 'oz'], ['⚡', kkL('Enerji', 'Energy'), 'enerji', 'oz'], ['📜', kkL('Bilgi kitabı', 'Lore books'), 'kitap', 'oz'], ['📯', kkL('Üstat çağrısı', 'Master calls'), 'ustat cagrisi', 'es'], ['📜', kkL('İcazet', 'Licences'), 'icazet', 'oz']].forEach(function (x) { L.push({ g: 'kay', i: x[0], n: x[1], k: '{n} ' + x[2], on: x[3] }); });
  Object.keys(KOD_ASKER).filter(function (a) { return a !== 'kasif'; }).forEach(function (a) { const k = KOD_ASKER[a], u = U[k] || (typeof SC !== 'undefined' ? SC : null); L.push({ g: 'ask', i: { inf: '🛡️', spear: '🔱', arch: '🏹', cav: '🐎', cat: '🪨', sc: '🔭' }[k] || '⚔️', n: u ? kkT(u.n) : a, k: '{n} ' + a, on: 'ask' }); });
  L.push({ g: 'ask', i: '⚔️', n: kkL('Karışık asker', 'Mixed army'), k: '{n} asker', on: 'ask' });
  if (typeof ESYA !== 'undefined') Object.keys(ESYA).forEach(function (id) { L.push({ g: 'es', i: ESYA[id].i, n: kkL(ESYA[id].n[0], ESYA[id].n[1]), k: '{n} ' + id, on: 'es' }); });
  L.push({ g: 'sv', i: '🏗️', n: kkL('Tüm binalar', 'All buildings'), k: 'tum binalar {n}', on: 'sv' });
  L.push({ g: 'sv', i: '📜', n: kkL('Tüm araştırmalar', 'All research'), k: 'tum arastirmalar {n}', on: 'sv' });
  Object.keys(D).filter(function (k) { return !D[k].req; }).forEach(function (k) { L.push({ g: 'sv', i: '🏠', n: kkT(D[k].n), k: '{n} ' + k, on: 'sv' }); });
  L.push({ g: 'kart', i: '🎖️', n: kkL('Tüm komutanlar (seviye)', 'All commanders (level)'), k: 'tum komutanlar {n}', on: 'sv' });
  L.push({ g: 'kart', i: '⭐', n: kkL('Komutan yıldızı', 'Commander stars'), k: '{n} komutan yildizi', on: 'yld' });
  L.push({ g: 'kart', i: '🧑‍🏫', n: kkL('Tüm üstatlar (seviye)', 'All masters (level)'), k: 'tum ustatlar {n}', on: 'sv' });
  L.push({ g: 'kart', i: '⭐', n: kkL('Üstat yıldızı', 'Master stars'), k: '{n} ustat yildizi', on: 'yld' });
  L.push({ g: 'dig', i: '📅', n: kkL('Gün atlat (ortalama oyuncu)', 'Skip days (average player)'), k: 'gun {n}', on: 'gun' });
  L.push({ g: 'dig', i: '🏰', n: kkL('Çağ', 'Age'), k: 'cag {n}', on: 'cag' });
  L.push({ g: 'dig', i: '🔥', n: kkL('Dalga', 'Wave'), k: 'dalga {n}', on: 'dal' });
  L.push({ g: 'dig', i: '⏳', n: kkL('Üretim (saat)', 'Production (hours)'), k: 'uretim {n} saat', on: 'saat' });
  if (typeof tkYildiz === 'function') { L.push({ g: 'dig', i: '⭐', n: kkL('Etkinlik yıldızı', 'Event stars'), k: '{n} yildiz', on: 'yil' }); L.push({ g: 'dig', i: '📜', n: kkL('Mühür', 'Seals'), k: '{n} muhur', on: 'muh' }); L.push({ g: 'dig', i: '🏅', n: kkL('Madalya', 'Medals'), k: '{n} madalya', on: 'mad' }); }
  [['⏩', kkL('Hepsini bitir', 'Finish all'), 'bitir'], ['📦', kkL('Depoyu doldur', 'Fill storage'), 'doldur'], ['🩹', kkL('Yaralıları iyileştir', 'Heal wounded'), 'iyilestir'], ['⚔️', kkL('Baskın getir', 'Bring a raid'), 'baskin'], ['⚡', kkL('Enerjiyi doldur', 'Fill energy'), 'enerji doldur'], ['🤝', kkL('Lonca beklemesini sıfırla', 'Reset guild cooldown'), 'lonca bekleme sifirla'], ['🗂️', kkL('Bütün sekmeleri aç', 'Open all tabs'), 'tum sekmeler']].forEach(function (x) { L.push({ g: 'an', i: x[0], n: x[1], k: x[2] }); });
  if (typeof TK_OZEL !== 'undefined') { TK_OZEL.forEach(function (e) { L.push({ g: 'an', i: e.i, n: kkL(e.n[0], e.n[1]) + kkL(' aç', ' on'), k: 'etkinlik ' + e.id }); }); L.push({ g: 'an', i: '✖️', n: kkL('Özel etkinliği kapat', 'Close special event'), k: 'etkinlik kapat' }); }
  return L;
}
let kodSec = null, kodListeC = null;
function kodPanel() {
  kodListeC = kodListe();
  const G = [['kay', kkL('Kaynaklar', 'Resources')], ['ask', kkL('Asker', 'Soldiers')], ['es', kkL('Eşyalar', 'Items')], ['kart', kkL('Komutan ve üstat', 'Commanders and masters')], ['sv', kkL('Bina seviyesi', 'Building level')], ['dig', kkL('Diğer', 'Other')], ['an', kkL('Anında', 'Instant')]];
  const h = G.map(function (g) { const its = kodListeC.map(function (x, i) { return x.g === g[0] ? '<button class="kdc" data-kdi="' + i + '"><span>' + x.i + '</span>' + kkEsc(x.n) + '</button>' : ''; }).join(''); return '<h4 class="kdh">' + g[1] + '</h4><div class="kdg">' + its + '</div>'; }).join('') +
    '<div class="kdbar" id="kdBar"></div><p class="eff" style="margin:8px 0 0"><small>' + kkL('Ayarlar’daki kutuya yazılı komut da yazabilirsin. Komut kullanılan oyun arenaya yayınlanmaz.', 'You can also type commands in the box in Settings. A game where commands were used is not published to the arena.') + ' <a href="#" id="kdYazili">' + kkL('Yazılı komutlar', 'Text commands') + '</a></small></p>';
  kkMAc('🛠️ ' + kkL('Geliştirici menüsü', 'Developer menu'), h, function (e, b) {
    if (e.target.closest('#kdYazili')) { e.preventDefault(); kodYardim(); return; }
    if (!b) return;
    if (b.dataset.kdi != null) { kodSec = kodListeC[+b.dataset.kdi]; document.querySelectorAll('#kkM .kdc.on').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); if (kodSec.on) kodBar(); else kodCalistir(''); return; }
    if (b.dataset.kdon != null) { const i = $('kdN'); if (i) { i.value = b.dataset.kdon; i.focus(); } return; }
    if (b.dataset.kdek) kodCalistir(($('kdN') || {}).value || '');
  });
  const k = document.querySelector('#kkM .kkmk'); if (k) k.classList.add('tkgen');
  kodSec = null; kodBar();
}
function kodBar() {
  const bar = $('kdBar'); if (!bar) return;
  if (!kodSec || !kodSec.on) { bar.innerHTML = '<span class="kdbos">' + kkL('Listeden bir şey seç', 'Pick something from the list') + '</span>'; return; }
  const on = KOD_ON[kodSec.on] || [];
  bar.innerHTML = '<div class="kdsec"><span>' + kodSec.i + '</span><b>' + kkEsc(kodSec.n) + '</b></div><div class="kdin"><input id="kdN" inputmode="decimal" autocomplete="off" placeholder="' + kkL('miktar (ör. 100 milyar)', 'amount (e.g. 100 milyar)') + '"><button class="sm" data-kdek="1">' + (kodSec.on === 'sv' || kodSec.on === 'dal' || kodSec.on === 'yld' || kodSec.on === 'cag' || kodSec.on === 'gun' ? kkL('Ayarla', 'Set') : kkL('Ekle', 'Add')) + '</button></div><div class="kdon">' + on.map(function (x) { return '<button class="sm g" data-kdon="' + kkEsc(x[1]) + '">' + kkEsc(x[0]) + '</button>'; }).join('') + '</div>';
  const i = $('kdN'); if (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); kodCalistir(i.value); } }); setTimeout(function () { try { i.focus(); } catch (x) { } }, 50); }
}
function kodCalistir(miktar) {
  if (!kodSec) return;
  let m = String(miktar || '').trim();
  if (kodSec.on && !m) { toast(kkL('Önce miktar yaz', 'Enter an amount first')); return; }
  if (kodSec.on && !kodSayi(kodNorm(m))) { toast(kkL('Miktar anlaşılmadı', 'Amount not understood')); return; }
  const kom = kodSec.k.replace('{n}', m);
  let r = null; try { r = kodKomut(kom); } catch (e) { r = '⚠️ ' + (e && e.message || e); }
  if (r) { S.hile = 1; save(); render(); toast('🛠️ ' + r); try { sfx('coin'); } catch (e) { } }
  else toast(kkL('Uygulanamadı', 'Could not apply'));
}
function kodYardim() {
  const L = [
    ['100 milyar odun', kkL('kaynak ekler: odun, taş, yemek, su, demir, altın', 'adds a resource: wood, stone, food, water, iron, gold')],
    ['1 milyon kaynak', kkL('her kaynaktan aynı miktar', 'the same amount of every resource')],
    ['50 kalıntı · 10 taç · 5 sancak · 3000 kupa', kkL('özel ödüller', 'special rewards')],
    ['500 mücevher · 50 enerji · 100 kitap', kkL('mücevher, sefer enerjisi, bilgi kitabı', 'gems, march energy, lore books')],
    ['5 üstat çağrısı · 50 icazet', kkL('üstat çağrısı ve icazet', 'master calls and licences')],
    ['tüm komutanlar 10 · tüm üstatlar 10', kkL('bütün kartları verir, seviyeyi ayarlar', 'grants every card at that level')],
    ['5 komutan yıldızı · 5 üstat yıldızı', kkL('elindeki kartların yıldızını ayarlar (1–5)', 'sets stars of owned cards (1–5)')],
    ['gün 14 · gün 88', kkL('ortalama bir oyuncunun o gündeki durumuna getirir: çağ, binalar, araştırma, ordu, komutan, üstat, kaynak', 'jumps to where an average player is on that day: age, buildings, research, army, commanders, masters, resources')],
    ['çağ 4', kkL('çağı ayarlar (Ana bina o çağın eşiğine gelir)', 'sets the age (town hall jumps to its threshold)')],
    ['enerji doldur · lonca bekleme sıfırla · tüm sekmeler', kkL('anında işler', 'instant actions')],
    ['20 bin piyade', kkL('mızrakçı, okçu, süvari, katapult, izci de olur', 'also mızrakçı, okçu, süvari, katapult, izci')],
    ['20 bin asker', kkL('dört türe eşit dağıtır', 'split across four types')],
    ['ana bina 30', kkL('bir binanın seviyesini ayarlar (Oduncu 15, Depo 20…)', 'sets a building level')],
    ['tüm binalar 20 · tüm araştırmalar 10', kkL('hepsini birden', 'all at once')],
    ['dalga 50', kkL('dalgayı ayarlar', 'sets the wave')],
    ['üretim 3 saat', kkL('o kadar sürelik üretim ekler (dakika, gün de olur)', 'adds that much production')],
    ['bitir', kkL('süren inşaat ve eğitimleri bitirir', 'finishes builds and training')],
    ['doldur · iyileştir · baskın', kkL('depoyu doldur, yaralıları iyileştir, baskını yakınlaştır', 'fill storage, heal wounded, bring a raid closer')],
    ['5 hızlandırma 1 saat · 3 kalkan', kkL('çantaya eşya ekler', 'adds bag items')],
    ['100 yıldız · 3 mühür · 6 madalya', kkL('etkinlik takvimini dener', 'tests the event calendar')],
    ['etkinlik yılbaşı · etkinlik kapat', kkL('özel etkinliği 3 gün açar (bahar, cicek, yazortasi, hasat)', 'opens a special event for 3 days')],
    ['özet KODADI', kkL('yeni hediye kodu için özet üretir', 'hash for a new gift code')],
    ['geliştirici kapat', kkL('modu kapatır', 'turns the mode off')]
  ];
  kkMAc('🛠️ ' + kkL('Geliştirici komutları', 'Developer commands'), '<div class="kodl">' + L.map(function (x) { return '<div><code>' + kkEsc(x[0]) + '</code><small>' + kkEsc(x[1]) + '</small></div>'; }).join('') + '</div><p class="eff" style="margin:10px 0 0"><small>' + kkL('Komut kullanılan oyun arenaya ve sıralamaya yayınlanmaz. "Baştan başla" bu işareti temizler.', 'A game where commands were used is not published to the arena or rankings. "Start over" clears this mark.') + '</small></p>');
}

/* ---------- hediye kodu ---------- */
function kodOdulVer(o) {
  const p = [];
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { if (o[r] > 0) { S[r] = (S[r] || 0) + o[r]; p.push('+' + fmt(o[r]) + ' ' + RNN[r]); } });
  if (o.g > 0) { S.g = (S.g || 0) + o.g; S.st.g = (S.st.g || 0) + o.g; p.push('+' + fmt(o.g) + kkL(' altın', ' gold')); }
  if (o.rel > 0) { S.rel = (S.rel || 0) + o.rel; p.push('+' + o.rel + kkL(' kalıntı', ' relic')); }
  if (o.cr > 0) { S.cr = (S.cr || 0) + o.cr; p.push('+' + o.cr + kkL(' taç', ' crown')); }
  for (const id in (o.esya || {})) { try { cantaEkle(id, o.esya[id], false); p.push(esyaAd(id) + ' ×' + o.esya[id]); } catch (e) { } }
  return p.join(', ');
}
function kodKullan(ham) {
  ham = String(ham || '').trim(); if (!ham) return;
  const k = kodTemiz(ham), oz = kodOzet(k);
  if (oz === KOD_GEL) { kAyar.gel = true; kSak(); kodSonuc('🛠️ ' + kkL('Geliştirici modu açık. Komutlar için "yardım" yaz.', 'Developer mode on. Type "yardım" for commands.'), 'ok'); kodRender(); return true; }
  const h = KOD_HEDIYE[oz];
  if (h) {
    kAyar.kodlar = kAyar.kodlar || {}; if (kAyar.kodlar[oz]) { kodSonuc(kkL('Bu kodu zaten kullandın.', 'You already used this code.'), 'hata'); return false; }
    kAyar.kodlar[oz] = Date.now(); kSak();
    const m = kodOdulVer(h); save(); render();
    try { sfx('win'); } catch (e) { } try { kkOlay('🎁 ' + kkL('Hediye kodu: ', 'Gift code: ') + m); } catch (e) { }
    kodSonuc('🎁 ' + m, 'ok'); return true;
  }
  if (kodGel()) {
    let r = null; try { r = kodKomut(ham); } catch (e) { r = '⚠️ ' + (e && e.message || e); }
    if (r === '') return true;
    if (r) { S.hile = 1; save(); render(); kodSonuc(r, 'ok'); return true; }
    kodSonuc(kkL('Komut anlaşılmadı. "yardım" yaz.', 'Command not understood. Type "yardım".'), 'hata'); return false;
  }
  kodSonuc(kkL('Geçersiz kod.', 'Invalid code.'), 'hata'); return false;
}
function kodSonuc(m, tur) { const e = $('kodSonuc'); if (e) { e.textContent = m; e.className = 'eff kods ' + (tur || ''); } if (tur === 'ok') try { toast(m); } catch (x) { } }
function kodRender() {
  const b = $('kodYard'); if (b) b.classList.toggle('hide', !kodGel());
  const i = $('kodIn'); if (i) i.placeholder = kodGel() ? kkL('Komut: 100 milyar odun, 20 bin piyade…', 'Command: 100 milyar odun…') : kkL('Hediye kodunu yaz', 'Enter a gift code');
}
function kodInit() {
  const body = document.querySelector('#ayarModal .amodal-body'); if (!body || $('kodv')) return;
  const ref = Array.prototype.find.call(body.querySelectorAll('h2'), function (h) { return /Kayıt|Save/.test(h.textContent); });
  const h = document.createElement('h2'); h.textContent = 'Hediye kodu';
  const a = document.createElement('article'); a.className = 'card'; a.id = 'kodv';
  a.innerHTML = '<div class="kodg"><input id="kodIn" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="sm" id="kodBtn">' + kkL('Kullan', 'Redeem') + '</button><button class="sm g hide" id="kodYard" title="' + kkL('Geliştirici menüsü', 'Developer menu') + '">🛠️</button></div><p class="eff kods" id="kodSonuc"><small>' + kkL('Sosyal medyada paylaştığımız kodları buraya yaz.', 'Enter codes we share on social media.') + '</small></p>';
  if (ref) { body.insertBefore(h, ref); body.insertBefore(a, ref); } else { body.appendChild(h); body.appendChild(a); }
  const st = document.createElement('style');
  st.textContent = '#kkM{z-index:260!important}.kdh{margin:12px 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}.kdg{display:flex;flex-wrap:wrap;gap:6px}.kdc{display:inline-flex;align-items:center;gap:5px;padding:6px 10px!important;min-width:0!important;font-size:13.5px!important;background:var(--bg)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important;border-radius:999px!important}.kdc span{font-size:15px}.kdc.on{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}' +
    '.kdbar{position:sticky;bottom:-16px;margin:12px -16px -16px;padding:10px 16px 14px;background:var(--paper,var(--card));border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px}.kdbos{color:var(--mute);font-size:13.5px}.kdsec{display:flex;align-items:center;gap:8px;font-size:15px}.kdsec span{font-size:20px}.kdin{display:flex;gap:6px}.kdin input{flex:1;min-width:0;font:inherit;font-size:16px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}.kdon{display:flex;gap:6px;flex-wrap:wrap}.kdon button{flex:1;min-width:0}' +
    '.kodg{display:flex;gap:6px}.kodg input{flex:1;min-width:0;font:inherit;font-size:16px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}.kods{margin:8px 0 0}.kods.ok{color:var(--acc2,var(--acc));font-weight:700}.kods.hata{color:var(--lack)}.kodl>div{display:flex;flex-direction:column;padding:6px 0;border-bottom:1px solid var(--line)}.kodl code{font-weight:800;font-size:14px}.kodl small{color:var(--mute)}';
  document.head.appendChild(st);
  const go = function () { const i = $('kodIn'); if (kodKullan(i.value)) i.value = ''; i.focus(); };
  $('kodBtn').onclick = go;
  $('kodIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  $('kodYard').onclick = kodPanel;
  kodRender();
  // geliştirici komutu kullanılan oyun yayınlanmaz
  if (typeof kYaz === 'function' && !kYaz._kod) { const eski = kYaz; const y = async function (hh) { if (S.hile) return; return eski(hh); }; y._kod = 1; window.kYaz = y; }
}
