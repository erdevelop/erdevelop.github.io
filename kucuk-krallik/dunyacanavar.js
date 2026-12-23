/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dünya canavarı
   Her hafta bütün oyuncuların ortak bir canavarı gelir (Kızıl ejderha, Buz devi …). Herkes birliğiyle günde 3 kez vurur.
   · Vuruş 0–100 puandır: canavarın canı oyuncunun en büyük birliğine göre büyür, bu yüzden yeni oyuncu da eski oyuncu da benzer puan alır.
     Zayıf yana uygun asker, komutan ve Kışla/Zırh eğitimi puanı artırır.
   · Kayıp: birlik %15 kayıpta geri çekilir, düşenlerin en az %85'i revire gider.
   · Ortak basamaklar (bütün dünyanın toplamı) katılan herkese, kişisel basamaklar kendi puanına göre, hafta sonunda ilk 3'e ayrı ödül. Ödüller postayla gelir.
   Katkı kk_saldiri'de {f, fa, to:'dc_<hafta>', t, tur:'d', d} belgesidir (yeni kural gerekmez). Belge güncellenemediği için yenisi yazılır, eskisi silinir;
   okurken oyuncu başına en yüksek puan sayılır. Geçen haftanın belgesi, hafta sonu sıralaması okunabilsin diye bir hafta daha durur.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. dcInit icerikInit içinden çağrılır. */

const DC_SV = 10, DC_HAK = 3, DC_EN = 5, DC_GERI = .15, DC_YARALI = .85, DC_OKU = 5 * 60 * 1000, DC_AZAMI = DC_HAK * 7 * 100;
const DC_ORTA = 50, DC_TUR = 7; // can ölçeği (karışık birlik ~40, güçlü komutanlı birlik ~70–90 puan), geri çekilmeye kadar geçen tur
const DC_ORTAK = [500, 1500, 4000, 9000], DC_KISI = [300, 800, 1400];
const DC_ADLAR = [
  ['🐉', 'Kızıl ejderha', 'Red dragon'], ['🧊', 'Buz devi', 'Frost giant'], ['🦑', 'Derin deniz krakeni', 'Deep-sea kraken'],
  ['🦅', 'Fırtına kartalı', 'Storm eagle'], ['🐍', 'Dokuz başlı yılan', 'Nine-headed serpent'], ['🦁', 'Altın aslan', 'Golden lion']
];
const DC_OZ = [
  { vk: 0.75, z: .2, zy: ['arch', 2.5], yt: 'pence' },
  { vk: 0.95, z: .3, zy: ['cat', 2], yt: 'ezme' },
  { vk: 1, z: .15, zy: ['spear', 1.8], yt: 'ofke' },
  { vk: 0.8, z: .1, zy: ['arch', 2.5], yt: 'hucum' },
  { vk: 1.05, z: .2, zy: ['inf', 1.5], yt: 'suru' },
  { vk: 0.75, z: .25, zy: ['cav', 1.5], yt: 'pence' }
];
let _dcMesgul = false, _dcTk = null;
function dcHafta() { return Math.floor((Date.now() / 864e5 + 3) / 7); }
function dcSira(k) { return ((k % DC_ADLAR.length) + DC_ADLAR.length) % DC_ADLAR.length; }
function dcAd(k) { const a = DC_ADLAR[dcSira(k == null ? dcHafta() : k)]; return { i: a[0], ad: kkL(a[1], a[2]) }; }
function dcAcik() { return typeof S !== 'undefined' && S && S.lv && (S.lv.main || 0) >= DC_SV; }
/* S.dc: k hafta, d kendi puanım, top dünya toplamı, n katılan, uy ilk sıralar, al/ak alınan ortak/kişisel basamaklar,
   g günlük hak, bel yazdığım belgeler [{id, k, d}], on sonucu bekleyen geçen hafta */
function dc() {
  const k = dcHafta(), e = S.dc;
  if (!e || e.k !== k) {
    S.dc = { k: k, d: 0, dW: 0, top: 0, n: 0, uy: [], al: [0, 0, 0, 0], ak: [0, 0, 0], tR: 0, g: e && e.g, bel: (e && e.bel) || [], on: e && e.k === k - 1 && e.d > 0 ? { k: e.k, d: e.d, dW: e.dW || 0, al: e.al, ak: e.ak } : null };
  }
  return S.dc;
}
function dcGun() { const d = new Date().toDateString(), L = dc(); if (!L.g || L.g.d !== d) L.g = { d: d, n: 0 }; return L.g; }
function dcKalanHak() { return Math.max(0, DC_HAK - dcGun().n); }
/* saldırı birlikle yapılır; komutan sistemi açılmamış oyuncu evdeki ordusuyla vurur */
function dcBirlikli() { try { return kahAcik() && otkTakimVar(); } catch (e) { return false; } }
function dcBirlik() { if (!dcBirlikli()) return null; if (_dcTk != null && otkHazir(_dcTk)) return _dcTk; let b = null, n = 0; for (let i = 0; i < OTK_N; i++) { const t = otkHazir(i) ? kkTot(otkEvde(i)) : 0; if (t > n) { n = t; b = i; } } return b; } // seçilmediyse en kalabalık hazır birlik
function dcEv() { const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; } return A; }
function dcOrdu(tk) { return dcBirlikli() ? (tk == null ? {} : otkEvde(tk)) : dcEv(); }
/* canavarın ölçeği: en büyük birlik; birliğin sınırı izin verdiği hâlde boş bırakılmışsa sahip olunan askerin dörtte biri (birliği küçültüp kolay puan alınmasın) */
function dcOlcek() {
  if (!dcBirlikli()) return Math.max(10 * KK_OLC, kkTot(dcEv()));
  let b = 0, sn = 0; for (let i = 0; i < OTK_N; i++) { const n = kkTot(otkBirlik(i)); b = Math.max(b, n); if (n) sn = Math.max(sn, otkSinir(i)); }
  const h = kkTot(otkSahip()); return Math.max(10 * KK_OLC, b, Math.min(h * .25, sn), h * .08);
}
/* Canavar, oyuncunun kendi eğitim ve kademe gücüyle ölçeklenir: karışık bir birlik her aşamada benzer puan alır.
   Fark birlikten gelir: komutanlar, zayıf yana uygun asker, birliğin doluluğu. guc: kademe ve büyü etkileri yüzünden güçlü krallığın puanı hepten tavana vurmasın diye can biraz fazla büyür. */
function dcHv() {
  const ix = dcSira(dcHafta()), a = DC_ADLAR[ix], Z = DC_OZ[ix], T = ['inf', 'spear', 'arch', 'cav'], o = dcOlcek(), v = 1 + vb(), sc = typeof savCarpan === 'function' ? savCarpan() : komMul();
  let at = 0, hp = 0; T.forEach(function (k) { at += AT[k] * tW(k) / T.length; hp += HP[k] * tA(k) / T.length; });
  at *= o * (1 + kkEgitBon(S.lv.tatk)) * v * sc * (1 - Z.z); hp *= o * (1 + kkEgitBon(S.lv.tdef)) * v * sc;
  const guc = Math.pow(Math.max(1, (1 + kkEgitBon(S.lv.tatk)) * v * sc), .25), can0 = Math.max(10, Math.round(at * guc * DC_TUR * 5.5 / (DC_ORTA / 100))); // 5,5 ve üs: gün 6–150 ölçümü (test-bot/dct.js)
  return { t: 'dc', i: a[0], n: [a[1], a[2]], lv: Math.max(1, S.lv.main || 1), can0: can0, can: can0, vur: Math.max(1, Math.round(hp * DC_GERI / DC_TUR * Z.vk)), z: Z.z, zy: Z.zy, yt: Z.yt };
}
function dcSavas(A, hv, tk, kd) {
  const f = function () {
    const oA = mA, oHA = hA;
    try {
      const cm = (1 + vb()) * (typeof savCarpan === 'function' ? savCarpan() : komMul());
      mA = (1 + kkEgitBon(S.lv.tatk)) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * cm;
      return hayDovus(Object.assign({}, A), hv, DC_GERI);
    } finally { mA = oA; hA = oHA; }
  };
  return tk != null ? otkBaglam(tk, A, f, kd) : f();
}
/* karekök: güçlü komutanlı birlik hemen tavana vurmaz, küçük birlik de sıfırda kalmaz */
function dcPuan(hv, s) { return Math.max(0, Math.min(100, Math.round(Math.sqrt(Math.max(0, hv.can0 - s.can) / hv.can0) * 100))); }

/* ---------- ödüller ---------- */
function dcOrtakOdul(i) {
  if (i === 0) { const o = {}; ['w', 's', 'f', 'i'].forEach(function (r) { o[r] = kkOdul(r, 500, 20); }); return o; }
  return [null, { g: kkOdul('g', 1000, 60), rel: 1 }, { g: kkOdul('g', 1500, 90), rel: 2 }, { rel: 4, cr: 1 }][i];
}
function dcKisiOdul(i) { return [{ g: kkOdul('g', 800, 45) }, { g: kkOdul('g', 1200, 75), rel: 1 }, { g: kkOdul('g', 1500, 120), rel: 2 }][i]; }
function dcIlkOdul(s) { return [{ rel: 5, cr: 1 }, { rel: 4 }, { rel: 3 }][s]; }
function dcOdulMetin(o) { try { return postaOdMetin({ od: o }); } catch (e) { return ''; } }
/* basamakları denetler; W: {k, d, al, ak}, top: o haftanın dünya toplamı. Yalnız katılan (d > 0) ödül alır. */
function dcBasamak(W, top) {
  if (!(W.d > 0)) return;
  const A = dcAd(W.k), bas = A.i + ' ' + kkL('Dünya canavarı: ', 'World monster: ');
  DC_ORTAK.forEach(function (x, i) {
    if (W.al[i] || top < x) return; W.al[i] = 1;
    postaEkle('krallik', bas + kkL((i + 1) + '. ortak basamak', 'shared milestone ' + (i + 1)), kkL('Bütün krallıklar birlikte ' + A.ad + ' canavarına ' + fmt(x) + ' puan vurdu. Payın burada.', 'All kingdoms together dealt ' + fmt(x) + ' points to the ' + A.ad + '. Here is your share.'), { ik: A.i, od: dcOrtakOdul(i) });
  });
  DC_KISI.forEach(function (x, i) {
    if (W.ak[i] || W.d < x) return; W.ak[i] = 1;
    postaEkle('krallik', bas + kkL('senin ' + (i + 1) + '. basamağın', 'your milestone ' + (i + 1)), kkL('Bu hafta tek başına ' + fmt(x) + ' puana ulaştın.', 'You reached ' + fmt(x) + ' points on your own this week.'), { ik: A.i, od: dcKisiOdul(i) });
  });
}

/* ---------- bulut ---------- */
function dcBelgeler(snap) {
  const m = {};
  snap.forEach(function (s) { const x = s.data() || {}; if (x.tur !== 'd' || typeof x.f !== 'string') return; const d = Math.max(0, Math.min(DC_AZAMI, Math.floor(+x.d || 0))); if (!m[x.f] || m[x.f].d < d) m[x.f] = { f: x.f, ad: String(x.fa || 'Lord').slice(0, 24), d: d }; });
  return m;
}
function dcListe(m) { return Object.keys(m).map(function (f) { return m[f]; }).filter(function (x) { return x.d > 0; }).sort(function (a, b) { return b.d - a.d; }); }
async function dcOku(h, k) { return dcBelgeler(await kkSureli(h.db.collection('kk_saldiri').where('to', '==', 'dc_' + k).limit(500).get(), 12000)); }
async function dcSenk(zorla) {
  if (_dcMesgul || !dcAcik() || typeof bulut !== 'function') return;
  const L = dc(), now = Date.now(), yaz = L.d > (L.dW || 0);
  if (!zorla && !yaz && !L.on && now - L.tR < DC_OKU) return;
  if (!zorla && L.hata && now - (L.tH || 0) < 60000) return;
  _dcMesgul = true;
  try {
    const h = await bulut(); if (!h) { L.yok = 1; return; }
    L.yok = 0;
    const kol = h.db.collection('kk_saldiri');
    // geçen haftanın sonucu: sonradan aşılan basamaklar ve ilk 3
    if (L.on) {
      const W = L.on;
      // 17.354: hafta dönerken yazılamamış vuruşlar (bağlantı yoktu ya da oyun kapandı) önce geçen haftaya yazılır, öbür oyuncuların toplamı ve sırası da doğru çıkar
      if (W.d > (W.dW == null ? W.d : W.dW)) { const r = await kkSureli(kol.add({ f: h.uid, fa: benimAd(h.ad), to: 'dc_' + W.k, t: now, tur: 'd', d: W.d }), 12000); W.dW = W.d; L.bel.push({ id: r.id, k: W.k }); save(); }
      const m = await dcOku(h, W.k); if (!m[h.uid] || m[h.uid].d < W.d) m[h.uid] = { f: h.uid, ad: '', d: W.d };
      const li = dcListe(m), top = li.reduce(function (a, x) { return a + x.d; }, 0), s = li.findIndex(function (x) { return x.f === h.uid; }), A = dcAd(W.k);
      dcBasamak(W, top); L.on = null;
      postaEkle('krallik', A.i + ' ' + kkL('Dünya canavarı haftası bitti', 'World monster week is over'), kkL(li.length + ' krallık toplam ' + fmt(top) + ' puan vurdu. Sen ' + fmt(W.d) + ' puanla ' + (s + 1) + '. oldun.', li.length + ' kingdoms dealt ' + fmt(top) + ' points. You placed #' + (s + 1) + ' with ' + fmt(W.d) + ' points.'), s < 3 && li.length > 3 ? { ik: A.i, od: dcIlkOdul(s) } : { ik: A.i });
      save();
    }
    if (yaz) {
      const d = L.d, r = await kkSureli(kol.add({ f: h.uid, fa: benimAd(h.ad), to: 'dc_' + L.k, t: now, tur: 'd', d: d }), 12000);
      L.dW = d; L.bel.push({ id: r.id, k: L.k }); save();
    }
    // eski belgelerim: bu haftanın yenisi dışındakiler ve iki haftadan eskiler silinir
    const son = {}; L.bel.forEach(function (b) { son[b.k] = b.id; });
    for (const b of L.bel.slice()) if (b.k < L.k - 1 || son[b.k] !== b.id) { await kkSureli(kol.doc(b.id).delete(), 12000); L.bel = L.bel.filter(function (x) { return x.id !== b.id; }); }
    const m = await dcOku(h, L.k);
    if (m[h.uid] && m[h.uid].d > L.d) { L.d = L.dW = m[h.uid].d; const t0 = dcListe(m).reduce(function (a, x) { return a + x.d; }, 0); DC_KISI.forEach(function (x, i) { if (L.d >= x) L.ak[i] = 1; }); DC_ORTAK.forEach(function (x, i) { if (t0 >= x) L.al[i] = 1; }); } // bu kayıtta olmayan vuruşlar (başka cihaz, baştan başlama): puan alınır, ödülleri orada verilmişti
    if (L.d > 0) m[h.uid] = { f: h.uid, ad: benimAd(h.ad), d: L.d, ben: 1 };
    const li = dcListe(m); L.top = li.reduce(function (a, x) { return a + x.d; }, 0); L.n = li.length;
    L.sr = li.findIndex(function (x) { return x.ben; }) + 1; L.uy = li.slice(0, 5).map(function (x) { return { ad: x.ad, d: x.d, ben: x.ben ? 1 : 0 }; });
    L.tR = now; L.hata = 0; dcBasamak(L, L.top); save();
  } catch (e) { L.hata = 1; L.tH = now; }
  finally { _dcMesgul = false; try { dcCiz(true); } catch (e) { } }
}

/* ---------- saldırı ---------- */
function dcSaldir() {
  if (!dcAcik()) return;
  if (dcKalanHak() < 1) return toast(kkL('Bugünkü 3 vuruş hakkını kullandın', 'You used today’s 3 attacks'));
  const tk = dcBirlik(), A = dcOrdu(tk);
  if (kkTot(A) < 1) return toast(dcBirlikli() ? kkL('Evde hazır birlik yok', 'No squad is ready at home') : kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(DC_EN)) return;
  const L = dc(), hv = dcHv(), kd = tk != null ? otkKdPlan(tk, A) : null, kahs = tk != null ? otkKahs(tk) : [], r0 = typeof kkRap0 === 'function' ? kkRap0() : null, eski = window.kkCap;
  let s, c; window.kkCap = {};
  try { s = dcSavas(A, hv, tk, kd); } finally { c = window.kkCap; window.kkCap = eski; }
  const yp = Math.max(DC_YARALI, tk != null ? otkBaglam(tk, A, woundFrac, kd) : woundFrac()); let dd = 0, dus = 0;
  for (const k in A) {
    const n = A[k], m = Math.min(n, Math.round(s.A[k] || 0)); if (n <= m) continue;
    const ls = n - m, wd = revirAl(k, Math.floor(ls * yp)); dus += ls; dd += ls - wd;
    if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; }
    S.ar[k] = Math.max(0, (S.ar[k] || 0) - ls);
    if (kd && kd[k] && typeof kdmOlenDus === 'function') kdmOlenDus(k, kd[k], n, m, ls - wd);
  }
  S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
  kahs.forEach(function (id) { try { kahXp(kahBul(id), 1); } catch (e) { } });
  const p = dcPuan(hv, s), Ad = dcAd(); L.d += p; L.top += p; dcGun().n++;
  if (c && c.A0) try { kkSavasBitti(null, c, kkL('Dünya canavarı: ', 'World monster: ') + Ad.ad, { r0: r0, yer: 'canavar', dunya: 1, hasar: p }); const r = (S.raporlar || [])[0]; if (r && r.yer === 'canavar') { r.hasar = p; r.dunya = 1; } } catch (e) { console.error('dunyacanavar', e); }
  toast(Ad.i + ' ' + kkL('+' + p + ' puan · ' + fmt(dus) + ' asker düştü, ' + fmt(dus - dd) + ' yaralı revirde', '+' + p + ' points · ' + fmt(dus) + ' soldiers fell, ' + fmt(dus - dd) + ' wounded in the infirmary'));
  dcBasamak(L, L.top); save(); render(); dcCiz(true); dcSenk(true);
}

/* ---------- kart ---------- */
function dcBasHtml(es, deger, al, od) {
  return es.map(function (x, i) { const ok = al[i]; return '<div class="etkod' + (ok ? ' al' : '') + '"><span>' + (ok ? '✓' : deger >= x ? '🎁' : '🔒') + ' <b>' + fmt(x) + '</b> · ' + dcOdulMetin(od(i)) + '</span></div>'; }).join('');
}
function dcHtml() {
  const L = dc(), A = dcAd(), hak = dcKalanHak(), tk = dcBirlik(), bl = dcBirlikli(), O = dcOrdu(tk), n = kkTot(O), son = DC_ORTAK[DC_ORTAK.length - 1], hv = dcHv();
  const bit = etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000));
  let h = '<div class="top"><h3>' + A.i + ' ' + kkL('Dünya canavarı', 'World monster') + '</h3><span class="lv">' + kkEsc(A.ad) + '</span></div>' +
    '<p class="eff">' + kkL('Bütün oyuncular aynı canavara vurur. Toplam puan arttıkça katılan herkes ödül alır.', 'Every player hits the same monster. As the total grows, everyone who took part is rewarded.') + '</p>' +
    '<div class="dcbar"><i style="width:' + Math.min(100, L.top / son * 100).toFixed(1) + '%"></i>' + DC_ORTAK.slice(0, -1).map(function (x) { return '<b style="left:' + (x / son * 100).toFixed(1) + '%"></b>'; }).join('') + '</div>' +
    '<p class="eff"><small>' + kkL('Dünya ' + fmt(L.top) + ' / ' + fmt(son) + ' puan · ' + L.n + ' krallık · ' + bit + ' kaldı', 'World ' + fmt(L.top) + ' / ' + fmt(son) + ' points · ' + L.n + ' kingdoms · ' + bit + ' left') + (L.yok ? ' · ' + kkL('dünyayla paylaşmak için giriş yap', 'sign in to share with the world') : L.hata ? ' · ⚠️ ' + kkL('bağlantı yok, sonra gönderilecek', 'offline, will be sent later') : '') + '</small></p>' +
    '<p class="eff">' + kkL('Senin puanın: ', 'Your points: ') + '<b>' + fmt(L.d) + '</b>' + (L.sr > 0 && L.d > 0 ? ' · ' + kkL(L.sr + '. sıradasın', 'rank #' + L.sr) : '') + '</p>';
  if (bl) h += '<div class="otksec"><div class="otksh"><b>' + kkL('Birliğini seç', 'Pick a squad') + '</b></div><div class="otkts">' + otkKartlar(tk) + '</div></div>';
  let th = ''; if (n >= 1) try { th = ' · ' + kkL('tahmin ~' + dcPuan(hv, dcSavas(O, hv, tk)) + ' puan', 'estimate ~' + dcPuan(hv, dcSavas(O, hv, tk)) + ' points'); } catch (e) { }
  h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Bugün ' + hak + '/' + DC_HAK + ' hak · ⚡ ' + DC_EN, hak + '/' + DC_HAK + ' attacks today · ⚡ ' + DC_EN) + th + '</small><button class="sm" data-dcs="1"' + (hak < 1 || n < 1 ? ' disabled' : '') + '>⚔️ ' + (hak < 1 ? kkL('Yarın', 'Tomorrow') : n < 1 ? kkL('Asker yok', 'No soldiers') : kkL('Vur', 'Attack')) + '</button></div>';
  h += '<p class="eff" style="margin-top:6px">' + hayStatHtml(hv, true) + '</p><p class="eff"><small>' + kkL('Birliğin %15 kayıpta geri çekilir; revirde yer varsa düşenlerin en az %85’i yaralı kurtulur.', 'Your squad retreats at 15% losses; if the infirmary has room, at least 85% of the fallen survive as wounded.') + '</small></p>';
  h += '<p class="eff dcb"><b>🌍 ' + kkL('Dünyanın basamakları', 'World milestones') + '</b></p>' + dcBasHtml(DC_ORTAK, L.d > 0 ? L.top : 0, L.al, dcOrtakOdul) + '<p class="eff dcb"><b>👤 ' + kkL('Senin basamakların', 'Your milestones') + '</b></p>' + dcBasHtml(DC_KISI, L.d, L.ak, dcKisiOdul);
  if (L.uy.length) h += '<p class="eff dcb"><b>🏆 ' + kkL('Bu haftanın ilk 5’i', 'This week’s top 5') + '</b></p><div class="lhuy">' + L.uy.map(function (u, i) { return '<span' + (u.ben ? ' class="ben"' : '') + '>' + (i + 1) + '. ' + kkEsc(u.ad) + ' <b>' + fmt(u.d) + '</b></span>'; }).join('') + '</div>';
  return h;
}
function dcCiz(zorla) {
  const el = $('dcv'); if (!el) return; el.classList.toggle('hide', !dcAcik()); if (!dcAcik()) return;
  const pane = el.closest('.pane'); if (pane && pane.classList.contains('hide')) return;
  kkKartYaz('dcv', dcHtml(), zorla);
}
function dcInit() {
  const st = document.createElement('style');
  st.textContent = '#dcv .dcbar{position:relative;height:12px;border-radius:7px;background:var(--line);overflow:hidden;margin:6px 0 2px}#dcv .dcbar i{display:block;height:100%;background:linear-gradient(90deg,#8e2b22,#e0a13a);transition:width .6s}#dcv .dcbar b{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.55)}#dcv .dcb{margin:8px 0 0}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('dcv', function () { return $('zndv') || $('kulv') || $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.dcs) dcSaldir();
      else if (b.dataset.asb != null) { _dcTk = +b.dataset.asb; dcCiz(true); }
    }, dcCiz, 0);
  }, 900);
  setTimeout(function () { dcSenk(true); }, 9000);
  setInterval(function () { try { dcSenk(false); dcCiz(false); } catch (e) { } }, 20000);
}
