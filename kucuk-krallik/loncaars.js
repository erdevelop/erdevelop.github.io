/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca araştırmaları
   Üyeler kaynak bağışlar; bağışlar dallara (Bereket, Savaş sanatı …) puan olarak toplanır ve dalın seviyesini yükseltir.
   Dalların etkisi loncadaki herkese uygulanır. Bütün bağışların toplamı Lonca seviyesini belirler:
   Lonca seviyesi yükseldikçe dalların sınırı (2 × Lonca Sv) yükselir ve yeni dallar açılır.
   Her üyenin toplam bağışı Firestore'daki lonca belgesinde kendi üye satırına yazılır (guilds/{kod}.uyeler.{uid}.lb),
   loncanın toplamı bu satırların toplamıdır — yeni koleksiyon ya da kural gerekmez.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. loncaArsInit, icerikInit içinden çağrılır. */

const LA = [
  { k: 'uretim', i: '🌾', n: ['Bereket', 'Abundance'], d: ['Bütün üretim', 'All production'], x: .02, acil: 1 },
  { k: 'guc', i: '⚔️', n: ['Savaş sanatı', 'Art of war'], d: ['Savaş gücü', 'Battle power'], x: .02, acil: 1 },
  { k: 'insa', i: '🏗️', n: ['Usta loncası', 'Builders’ guild'], d: ['İnşaat süresi', 'Build time'], x: -.02, acil: 2 },
  { k: 'depo', i: '📦', n: ['Ortak ambar', 'Common granary'], d: ['Depo', 'Storage'], x: .05, acil: 2 },
  { k: 'egit', i: '🏹', n: ['Talim alanı', 'Drill ground'], d: ['Eğitim süresi', 'Training time'], x: -.02, acil: 3 },
  { k: 'loot', i: '💰', n: ['Ticaret ağı', 'Trade network'], d: ['Ganimet', 'Loot'], x: .03, acil: 4 }
];
// 17.221: dal satırına dokununca açılan bilgi penceresindeki "ne işe yarar" açıklaması
const LA_ACK = {
  uretim: ['Odun, taş, yemek, su, demir ve altın üretimin artar (çevrimdışı üretim dahil).', 'Your wood, stone, food, water, iron and gold production rises (offline production too).'],
  guc: ['Ordunun savaş gücü artar: seferlerde, baskınlarda ve kale savunmasında.', 'Your army’s battle power rises: on marches, raids and in castle defence.'],
  insa: ['Bina yükseltmeleri daha kısa sürer.', 'Building upgrades take less time.'],
  depo: ['Depolarının alabileceği kaynak artar.', 'Your storehouses hold more resources.'],
  egit: ['Asker eğitimi daha kısa sürer.', 'Training soldiers takes less time.'],
  loot: ['Savaşlardan ve baskınlardan gelen ganimet artar.', 'Loot from battles and raids increases.']
};
const LA_DEGER = { w: 1, s: 1, f: 1, a: 1, i: 2, g: 3 };   // bağış puanı / birim
const LA_TABAN = 1e5, LA_GTABAN = 1e6, LA_KAT = 4, LA_GMAX = 15;
const LA_OKU = 3 * 60 * 1000;
// kAyar ana betikte let ile tanımlı; tanımlanmadan önce (ilk hesaplarda) erişim hata verir
function laKod() { try { return (kAyar && kAyar.lonca) || ''; } catch (e) { try { return JSON.parse(localStorage.getItem('kucuk-krallik-ayar') || '{}').lonca || ''; } catch (x) { return ''; } } } // 17.74: kAyar kurulmadan (çevrimdışı hesapta) ayardan okunur

function la() {
  const g = (laKod()) || '';
  if (!S.la || S.la.g !== g) S.la = { g: g, b: {}, top: {}, uy: [], tR: 0, tW: 0, bek: 0 };
  return S.la;
}
// puan → seviye: her seviye bir öncekinin 4 katı puan ister; L. seviye için toplam 1e5·(4^L − 1)/3
function laSv(p) { return Math.max(0, Math.floor(Math.log((LA_KAT - 1) * (p || 0) / LA_TABAN + 1) / Math.log(LA_KAT) + 1e-9)); }
function laEsik(L) { return LA_TABAN * (Math.pow(LA_KAT, L) - 1) / (LA_KAT - 1); }
function laToplam() { const L = la(); let t = 0; LA.forEach(function (d) { t += L.top[d.k] || 0; }); return t; }
function laGSv() { return Math.min(LA_GMAX, 1 + Math.max(0, Math.floor(Math.log((LA_KAT - 1) * laToplam() / LA_GTABAN + 1) / Math.log(LA_KAT) + 1e-9))); }
function laGEsik(G) { return LA_GTABAN * (Math.pow(LA_KAT, G - 1) - 1) / (LA_KAT - 1); }
function laCap() { return 2 * laGSv(); }
function laDal(k) { return LA.find(function (d) { return d.k === k; }); }
function laAcik(d) { return laGSv() >= d.acil; }
function laSeviye(k) { const d = laDal(k); if (!d || !laAcik(d)) return 0; return Math.min(laCap(), laSv(la().top[k] || 0)); }
function laAktif() { const k = laKod(); return !!k && !!S.la && S.la.g === k; }
// oyunun çarpanlarına bağlanan tek giriş
function lncCarp(r) {
  if (!laAktif()) return 1;
  const k = (r === 'w' || r === 's' || r === 'f' || r === 'a' || r === 'i' || r === 'g') ? 'uretim' : r === 'cap' ? 'depo' : r;
  const d = laDal(k); if (!d) return 1; const L = laSeviye(k); if (!L) return 1;
  return d.x < 0 ? Math.pow(1 + d.x, L) : 1 + d.x * L;
}
function laEtkiDeger(d, L) { const v = d.x < 0 ? Math.round((1 - Math.pow(1 + d.x, L)) * 100) : Math.round(d.x * L * 100); return (d.x < 0 ? '−' : '+') + '%' + v; }
function laEtkiMetin(d, L) { return kkL(d.d[0], d.d[1]) + ' ' + laEtkiDeger(d, L); }

function laSvBasi(d) { return kkL(d.d[0], d.d[1]) + ' ' + (d.x < 0 ? '−' : '+') + '%' + Math.round(Math.abs(d.x) * 100) + kkL(' / seviye', ' / level'); }
// 17.221: dala dokununca ne işe yaradığı (açılmamış ya da hiç bağış almamış dalda da)
function laBilgi(k) {
  const d = laDal(k); if (!d) return;
  const acik = laKod() && laAcik(d), Lv = acik ? laSeviye(k) : 0, cap = laKod() ? laCap() : 2, mx = 2 * LA_GMAX;
  const sat = function (a, b) { return '<div class="lais"><span>' + a + '</span><b>' + kkEsc(b) + '</b></div>'; };
  let h = '<p class="eff" style="margin:0 0 8px">' + kkEsc(kkL(LA_ACK[k][0], LA_ACK[k][1])) + ' ' + kkL('Etkisi loncadaki herkese birden uygulanır.', 'It applies to everyone in the guild.') + '</p>';
  h += sat(kkL('Her seviye', 'Each level'), laSvBasi(d));
  if (acik) { h += sat(kkL('Şu an', 'Now'), 'Sv ' + Lv + ' · ' + laEtkiMetin(d, Lv)); if (Lv < mx) h += sat(kkL('Sonraki seviye', 'Next level'), 'Sv ' + (Lv + 1) + ' · ' + laEtkiMetin(d, Lv + 1)); }
  else h += sat('Sv 1', laEtkiMetin(d, 1));
  h += sat('Sv 10', laEtkiMetin(d, 10)) + sat(kkL('En üst (Sv ', 'Max (Lv ') + mx + ')', laEtkiMetin(d, mx));
  h += sat(kkL('Açılma şartı', 'Unlocks at'), kkL('Lonca Sv ', 'Guild Lv ') + d.acil + (acik ? ' ✓' : ''));
  h += sat(kkL('Seviye sınırı', 'Level cap'), kkL('Lonca Sv × 2 (şimdi Sv ' + cap + ')', 'Guild Lv × 2 (now Lv ' + cap + ')'));
  h += '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Üyeler kaynak bağışladıkça dal puan toplar ve seviye atlar; her seviye bir öncekinin 4 katı puan ister.', 'The branch gains points and levels as members donate resources; each level needs 4 times the points of the previous one.') + '</small></p>';
  kkMAc(ikEmo(d.i) + ' ' + kkEsc(kkL(d.n[0], d.n[1])), h, function () { });
}

/* ---------- bağış ---------- */
function laBagis(dal, r, oran) {
  const d = laDal(dal); if (!d || !laAktif() || !laAcik(d)) return;
  const n = Math.floor((S[r] || 0) * oran); if (n < 1) return toast(kkL('Bağışlayacak kaynak yok', 'Nothing to donate'));
  const p = n * (LA_DEGER[r] || 1), L = la();
  S[r] -= n; L.b[dal] = (L.b[dal] || 0) + p; L.top[dal] = (L.top[dal] || 0) + p; L.bek = 1;
  try { const gun = Math.floor(Date.now() / 864e5); if (typeof lhEkle === 'function' && p >= 1e4 && L.lhGun !== gun) { L.lhGun = gun; lhEkle(1); } } catch (e) { }
  toast(d.i + ' ' + kkL(fmt(n) + ' bağışlandı · +' + fmt(p) + ' puan', fmt(n) + ' donated · +' + fmt(p) + ' points'));
  try { sfx('coin'); } catch (e) { }
  save(); render(); laSenk(true);
}
function laBagisPencere(dal) {
  const d = laDal(dal); if (!d) return;
  const RS = ['w', 's', 'f', 'a', 'i', 'g'].filter(function (r) { return (S[r] || 0) >= 1; });
  let sec = RS[0] || 'w';
  const ciz = function () {
    const L = laSeviye(dal), top = la().top[dal] || 0;
    const satir = [.05, .25, .5, 1].map(function (o) {
      const n = Math.floor((S[sec] || 0) * o), p = n * (LA_DEGER[sec] || 1), yeni = Math.min(laCap(), laSv(top + p));
      return '<button class="sm' + (o === 1 ? ' g' : '') + '" data-lao="' + o + '"' + (n < 1 ? ' disabled' : '') + '>' + (o === 1 ? kkL('Hepsi', 'All') : '%' + Math.round(o * 100)) + '<small>' + fmt(n) + ' · +' + fmt(p) + kkL(' puan', ' pts') + (yeni > L ? ' · Sv ' + yeni : '') + '</small></button>';
    }).join('');
    return '<p class="eff" style="margin:0 0 8px">' + kkL('Hangi kaynağı bağışlayacaksın? Odun, taş, yemek ve su 1, demir 2, altın 3 puan değerinde.', 'Which resource will you donate? Wood, stone, food and water are worth 1 point, iron 2, gold 3.') + '</p>' +
      '<div class="lar">' + ['w', 's', 'f', 'a', 'i', 'g'].map(function (r) { return '<button class="sm' + (r === sec ? '' : ' g') + '" data-lar="' + r + '"' + ((S[r] || 0) < 1 ? ' disabled' : '') + '><i class="ic ' + r + '"></i>' + fmt(Math.floor(S[r] || 0)) + '</button>'; }).join('') + '</div>' +
      '<div class="lao">' + satir + '</div>' +
      '<p class="eff" style="margin:8px 0 0"><small>' + ikEmo(d.i) + ' ' + kkEsc(kkL(d.n[0], d.n[1])) + ' · Sv ' + L + '/' + laCap() + ' · ' + kkEsc(laEtkiMetin(d, L)) + '</small></p>';
  };
  const ac = function () {
    kkMAc(d.i + ' ' + kkEsc(kkL(d.n[0], d.n[1])) + ' · ' + kkL('Bağış', 'Donate'), ciz(), function (e, b) {
      if (!b) return;
      if (b.dataset.lar) { sec = b.dataset.lar; ac(); return; }
      if (b.dataset.lao) { kkMKapat(); laBagis(dal, sec, +b.dataset.lao); }
    });
  };
  ac();
}

/* ---------- eşitleme ---------- */
let _laMesgul = false;
async function laSenk(zorla) {
  if (_laMesgul || !laKod() || typeof bulut !== 'function') return;
  const L = la(), now = Date.now();
  if (!zorla && !L.bek && now - L.tR < LA_OKU) return;
  _laMesgul = true;
  try {
    const h = await bulut(); if (!h || !laKod()) return;
    const ref = h.db.collection('guilds').doc(laKod());
    if (L.bek) { await ref.set({ uyeler: { [h.uid]: Object.assign(typeof myLoncaInfo === 'function' ? myLoncaInfo() : {}, { lb: L.b }) } }, { merge: true }); L.bek = 0; L.tW = now; }
    const snap = await ref.get(); if (!snap.exists) return;
    const uy = (snap.data() || {}).uyeler || {}, top = {}, lst = [];
    Object.keys(uy).forEach(function (id) {
      const lb = id === h.uid ? L.b : ((uy[id] || {}).lb || {}); let t = 0;
      LA.forEach(function (d) { const v = +lb[d.k] || 0; top[d.k] = (top[d.k] || 0) + v; t += v; });
      if (t > 0) lst.push({ ad: id === h.uid ? benimAd(h.ad) : String((uy[id] || {}).ad || 'Lord').slice(0, 24), p: t, ben: id === h.uid ? 1 : 0 });
    });
    if (!uy[h.uid]) LA.forEach(function (d) { top[d.k] = (top[d.k] || 0) + (+L.b[d.k] || 0); });
    lst.sort(function (a, b) { return b.p - a.p; });
    L.top = top; L.uy = lst.slice(0, 8); L.tR = now; L.hata = 0; _kkPG.t = 0; save();
  } catch (e) { L.hata = 1; L.tR = now; }
  finally { _laMesgul = false; try { laRender(); } catch (e) { } }
}

/* ---------- görünüm ---------- */
function laHtml() {
  const bi = typeof bilgiDugme === 'function' ? bilgiDugme('loncaars') : '';
  let s = '<div class="top"><h3>' + kartIk('loncaars', '📚') + ' ' + kkL('Lonca araştırmaları', 'Guild research') + bi + '</h3>';
  if (!laKod()) return s + '</div><p class="eff" style="margin:0">' + kkL('Bir loncaya katılınca üyeler kaynak bağışlayıp ortak araştırmaları yükseltir: üretim, savaş gücü, inşaat ve eğitim hızı, depo ve ganimet herkese birden artar.', 'Join a guild: members donate resources to raise shared research — production, battle power, build and training speed, storage and loot grow for everyone.') + '</p>';
  const L = la(), G = laGSv(), tp = laToplam(), gA = laGEsik(G), gB = laGEsik(G + 1);
  s += '<span class="lv">' + kkL('Lonca Sv ', 'Guild Lv ') + G + '</span></div>';
  s += G < LA_GMAX ? '<div class="labar"><i style="width:' + Math.min(100, Math.round((tp - gA) / Math.max(1, gB - gA) * 100)) + '%"></i></div><p class="eff" style="margin:2px 0 8px"><small>' + kkL('Toplam bağış ' + fmt(tp) + ' · Lonca Sv ' + (G + 1) + ' için ' + fmt(gB) + ' · dal sınırı Sv ' + laCap(), 'Total donations ' + fmt(tp) + ' · Guild Lv ' + (G + 1) + ' at ' + fmt(gB) + ' · branch cap Lv ' + laCap()) + (L.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small></p>' : '<p class="eff" style="margin:2px 0 8px"><small>' + kkL('Lonca en üst seviyede.', 'Guild at max level.') + '</small></p>';
  LA.forEach(function (d) {
    const acik = laAcik(d), top = L.top[d.k] || 0, ham = laSv(top), Lv = Math.min(laCap(), ham), a = laEsik(ham), b = laEsik(ham + 1), sinir = ham >= laCap();
    s += '<div class="larow' + (acik ? '' : ' kilit') + '" data-lai="' + d.k + '" role="button" tabindex="0"><span class="laic">' + ikEmo(d.i) + '</span><span class="lamid"><b>' + kkEsc(kkL(d.n[0], d.n[1])) + ' <small>Sv ' + Lv + '/' + laCap() + '</small></b>' +
      (acik ? '<small>' + kkEsc(laEtkiMetin(d, Lv)) + (sinir ? ' · ' + kkL('sınırda — Lonca Sv yükselince devam eder', 'capped — continues when the guild levels up') : ' → ' + laEtkiDeger(d, Lv + 1)) + '</small><span class="labar k"><i style="width:' + Math.min(100, Math.round((top - a) / Math.max(1, b - a) * 100)) + '%"></i></span><small>' + fmt(top) + ' / ' + fmt(b) + kkL(' puan', ' pts') + ' · ' + kkL('senin ' + fmt(L.b[d.k] || 0), 'yours ' + fmt(L.b[d.k] || 0)) + '</small>'
        : '<small>' + kkEsc(laSvBasi(d)) + '</small><small>🔒 ' + kkL('Lonca Sv ' + d.acil + ' olunca açılır', 'Unlocks at Guild Lv ' + d.acil) + '</small>') + '</span>' +
      (acik ? '<button class="sm" data-lab="' + d.k + '">' + kkL('Bağışla', 'Donate') + '</button>' : '') + '</div>';
  });
  if (L.uy && L.uy.length) s += '<p class="eff" style="margin:8px 0 2px"><small>' + kkL('En çok bağışlayanlar', 'Top donors') + '</small></p><div class="lhuy">' + L.uy.map(function (u) { return '<span' + (u.ben ? ' class="ben"' : '') + '>' + kkEsc(u.ad) + ' <b>' + fmt(u.p) + '</b></span>'; }).join('') + '</div>';
  return s;
}
function laRender() {
  const el = $('lav'); if (!el) return; if (!kkGorunur(el) && el._h) return;
  const h = laHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function loncaArsInit() {
  const st = document.createElement('style');
  st.textContent = '.labar{position:relative;height:8px;border-radius:6px;background:color-mix(in srgb,var(--line) 70%,transparent);overflow:hidden}.labar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,var(--acc),var(--acc2,var(--acc)));border-radius:6px}.labar.k{display:block;height:5px;margin:3px 0 1px}' +
    '.larow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.larow{cursor:pointer}.larow.kilit{opacity:.7}.lais{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:13px;line-height:1.4;padding:3px 0;border-top:1px solid var(--line)}.lais span{color:var(--mute);flex:none}.lais b{text-align:right}.laic{font-size:22px;width:28px;text-align:center}.lamid{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.lamid small{color:var(--mute);font-size:12px}.lamid b small{color:var(--mute);font-weight:600}' +
    '.lar{display:flex;flex-wrap:wrap;gap:6px}.lar .ic{margin-right:3px}.lao{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}.lao button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px}.lao small{font-size:11px;opacity:.85;font-weight:500}';
  document.head.appendChild(st);
  const lh = $('lhv') || $('loncav');
  if (lh && !$('lav')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'lav';
    lh.parentNode.insertBefore(a, lh.nextSibling);
    a.addEventListener('click', function (e) { const b = e.target.closest('button[data-lab]'); if (b) { if (!b.disabled) laBagisPencere(b.dataset.lab); return; } const r = e.target.closest('[data-lai]'); if (r) laBilgi(r.dataset.lai); });
    a.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest && e.target.closest('[data-lai]'); if (r && e.target === r) { e.preventDefault(); laBilgi(r.dataset.lai); } });
  }
  setInterval(function () { try { laSenk(false); } catch (e) { } try { laRender(); } catch (e) { } }, 20000);
  setTimeout(function () { try { laSenk(true); } catch (e) { } }, 5000);
}
