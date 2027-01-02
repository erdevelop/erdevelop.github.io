/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dükkan: her eşya satılır, alınan eşya çantaya girer
   · Altın fiyatları eşyanın karşılığına bağlıdır (aşağıda dkTaban).
   · Nadir tılsımlar ve altın kesesi kalıntıyla alınır. Her eşyanın günlük alım sınırı vardır.
   · Günün fırsatı: her gün bir eşya %30 indirimli ve +1 ek hak.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. dkInit icerikInit içinden çağrılır. */

// p: altın [sabit, dk] · rel: kalıntı · lim: günlük sınır
const DUKKAN = [
  // 17.186: türlü hızlandırmalar ucuz ve bol, genel hızlandırma pahalı ve az
  { id: 'in15', p: [120, 12], lim: 8 },
  { id: 'in60', p: [300, 40], lim: 5 },
  { id: 'in480', p: [1800, 240], lim: 2 },
  { id: 'ar15', p: [120, 12], lim: 8 },
  { id: 'ar60', p: [300, 40], lim: 5 },
  { id: 'ar480', p: [1800, 240], lim: 2 },
  { id: 'eg30', p: [150, 20], lim: 6 },
  { id: 'eg60', p: [300, 40], lim: 4 },
  { id: 'hz5', p: [40, 4], lim: 5 },
  { id: 'hz60', p: [300, 40], lim: 2 },
  { id: 'hz480', p: [1800, 240], lim: 1 },
  { id: 'snd30', p: [150, 20], lim: 5 },
  { id: 'snd120', p: [500, 70], lim: 2 },
  { id: 'yr25', p: [80, 0], lim: 10 },
  { id: 'yr50', p: [200, 0], lim: 5 },
  { id: 'sifa', p: [250, 30], lim: 3 },
  { id: 'kalkan', p: [800, 120], lim: 1 },
  { id: 'bereket', rel: 2, lim: 1 },
  { id: 'boru', rel: 2, lim: 1 },
  { id: 'yagma', rel: 2, lim: 1 },
  { id: 'kese', rel: 1, lim: 3 },
  { id: 'adm', mc: 150, lim: 1, top: 2 }
];
const DK_INDIRIM = .7;
function dk() { const g = dayNo(); if (!S.dk || S.dk.g !== g) S.dk = { g: g, al: {}, gor: 0 }; return S.dk; }
function dkFirsat() { if (stg(S.lv) < 2) return null; /* fırsatlar Kasaba çağında başlar */ const g = dayNo(), L = DUKKAN.filter(function (x) { return x.p; }); return L[((g * 7919) % L.length + L.length) % L.length].id; }
/* Fiyatlar eşyanın karşılığına bağlı:
   · Hızlandırma: ⚡ altınla hızlandırma kuru (her 30 sn 1 altın). Türlü (inşaat/araştırma/eğitim) %20 indirimli, genel %35 pahalı (17.186).
   · Erzak sandığı: içindeki kaynağın Tüccar'daki altın karşılığının %70'i (1 altın = 15 odun; taş 1,4, demir 2, yemek ve su 0,6).
   · Yürüyüş hızlandırma (%25 / %50), şifa iksiri ve kalkan: çağa göre sabit (Köy ×1, Kasaba ×2, Şehir ×4, Krallık ×7, İmparatorluk ×12; taban fiyatın yarısı). */
const DK_DEGER = { w: 1, s: 1.4, i: 2, f: .6, a: .6 };
function dkTaban(x) {
  const E = typeof ESYA !== 'undefined' && ESYA[x.id];
  if (E && E.hz) return (typeof spCost === 'function' ? spCost(E.hz * 60) : Math.ceil(E.hz * 2)) * (E.tur ? .8 : 1.35);
  if (E && E.snd) {
    let p = {}; try { p = prod(S.lv); } catch (e) { } const sn = E.snd * 60; let v = 0;
    for (const r in DK_DEGER) v += Math.max(50 * E.snd / 30, (p[r] || 0) * sn) * DK_DEGER[r]; // canta.js ile aynı miktar
    return v / 15 * .7;
  }
  // yürüyüş hızlandırma, şifa iksiri ve kalkan: çağa göre sabit fiyat (altın gelire bağlanmaz)
  const cg = typeof kkCag === 'function' ? kkCag() : 1; return x.p[0] * .5 * ([1, 1, 2, 4, 7, 12][cg] || 12);
}
function dkFiyat(x) {
  const f = x.id === dkFirsat() ? DK_INDIRIM : 1;
  if (x.mc) return { mc: x.mc };
  if (x.p) return { g: Math.max(1, Math.round(dkTaban(x) * f)) };
  return { rel: Math.max(1, Math.round(x.rel * f)) };
}
function dkLim(x) { return x.lim + (x.id === dkFirsat() ? 1 : 0); }
function dkKalan(x) { let k = Math.max(0, dkLim(x) - (dk().al[x.id] || 0)); if (x.top) k = Math.min(k, Math.max(0, x.top - ((typeof canta === 'function' && canta()[x.id]) || 0))); return k; }
function dkFiyatYaz(f) { return f.mc ? '💎 ' + fmt(f.mc) : f.g ? '<i class="ic g"></i> ' + fmt(f.g) : '🏺 ' + f.rel + kkL(' kalıntı', ' relic'); }
function dkYeter(f) { return f.mc ? (S.mc || 0) >= f.mc : f.g ? (S.g || 0) >= f.g : (S.rel || 0) >= f.rel; }
function dkAl(id) {
  const x = DUKKAN.find(function (d) { return d.id === id; }); if (!x) return;
  if (!dkKalan(x)) return toast(x.top && ((canta()[x.id] || 0) >= x.top) ? kkL('Çantada en çok ' + x.top + ' tane taşıyabilirsin', 'You can hold at most ' + x.top) : kkL('Bugünlük sınıra ulaştın', 'Daily limit reached'));
  const f = dkFiyat(x); if (!dkYeter(f)) return toast(f.mc ? kkL('Mücevher yetmiyor', 'Not enough gems') : f.g ? kkL('Altın yetmiyor', 'Not enough gold') : kkL('Kalıntı yetmiyor', 'Not enough relics'));
  if (f.mc) S.mc -= f.mc; else if (f.g) S.g -= f.g; else S.rel -= f.rel;
  const D = dk(); D.al[id] = (D.al[id] || 0) + 1;
  cantaEkle(id, 1, false, true);
  try { sfx('coin'); } catch (e) { try { sfx('tap'); } catch (x2) { } }
  toast('🛒 ' + esyaAd(id) + kkL(' çantaya eklendi', ' added to your bag'));
  save(); render();
}
function dkHtml(yalin) { // yalin: süzgeçsiz (magaza.js)
  const fr = dkFirsat();
  const ust = '<div class="dkust"><span><span class="kkAltin"><i class="ic g"></i> ' + fmt(Math.floor(S.g || 0)) + '</span>' + ' · 🏺 ' + fmt(S.rel || 0) + '</span><small>' + kkL('Sınırlar her gün yenilenir', 'Limits reset daily') + '</small></div>';
  const L = DUKKAN.slice().sort(function (a, b) { return (b.id === fr) - (a.id === fr); }).filter(function (x) { return ESYA[x.id]; });
  // 17.182: süzgeç (canta.js cntBarHtml) — tür çipleri + arama
  const sz = !yalin && typeof cntBarHtml === 'function', ids = L.map(function (x) { return x.id; });
  const bar = sz ? cntBarHtml(ids) : '', bos = bar ? cntBosHtml(!ids.some(function (id) { return cntUyar(cntKat(id), kkL(ESYA[id].n[0], ESYA[id].n[1])); })) : '';
  return ust + bar + '<div class="cntg kutg kut4">' + L.map(function (x) {
    const E = ESYA[x.id]; if (!E) return '';
    const f = dkFiyat(x), k = dkKalan(x), ok = k > 0 && dkYeter(f), fir = x.id === fr;
    // 17.389: resimli kutu; açıklama ve satın alma pencerede
    return kutuT({ ac: 'dk:' + x.id, cls: 'cnte r' + (E.r || 1) + (fir ? ' dkfir' : '') + (k > 0 ? '' : ' kapali'), attr: sz ? cntAttr(x.id, kkL(E.n[0], E.n[1])) : '', res: esyaIk(x.id) || E.i, sol: fir ? '<em class="cnty dkf">−%30</em>' : '', kose: k + '/' + dkLim(x),
      ad: kkEsc(esyaKisa(x.id)), alt: k > 0 ? '<b>' + dkFiyatYaz(f) + '</b>' : kkL('Bugün bitti', 'Sold out today'), altc: k > 0 && !ok ? 'az' : '' });
  }).join('') + '</div>' + bos;
}
KUTU_PEN.dk = function (id) {
  const x = DUKKAN.find(function (d) { return d.id === id; }), E = ESYA[id]; if (!x || !E) return null;
  const f = dkFiyat(x), k = dkKalan(x), ok = k > 0 && dkYeter(f), sahip = canta()[id] || 0;
  return { b: kkEsc(kkL(E.n[0], E.n[1])), h: esyaPenUst(esyaIk(id) || E.i, id, (id === dkFirsat() ? '<span><em class="cnty dkf">' + kkL('FIRSAT −%30', 'DEAL −30%') + '</em></span>' : '') + '<span>' + kkL('Bugün kalan: ', 'Left today: ') + k + '/' + dkLim(x) + '</span>' + (sahip ? '<span>' + kkL('Çantada: ', 'In bag: ') + sahip + '</span>' : '')) +
    '<button data-dka="' + id + '"' + (ok ? '' : ' disabled') + '>' + kkL('Satın al', 'Buy') + ' · ' + dkFiyatYaz(f) + '</button>' + (ok ? '' : '<p class="eff" style="margin:6px 0 0;text-align:center">' + (k > 0 ? f.mc ? kkL('Mücevher yetmiyor', 'Not enough gems') : f.g ? kkL('Altın yetmiyor', 'Not enough gold') : kkL('Kalıntı yetmiyor', 'Not enough relics') : x.top && sahip >= x.top ? kkL('Çantada en çok ' + x.top + ' tane taşıyabilirsin', 'You can hold at most ' + x.top) : kkL('Bugünlük sınıra ulaştın', 'Daily limit reached')) + '</p>'),
    tik: function (b) { if (b.dataset.dka) { dkAl(id); if (typeof skCantaCiz === 'function') skCantaCiz(true); } } };
};
// bugünün fırsatı görülmediyse kırmızı nokta
function dkNokta() { return stg(S.lv) >= 2 && dk().gor !== dayNo(); }
function dkGor() { dk().gor = dayNo(); save(); }
function dkInit() {
  const st = document.createElement('style');
  st.textContent = '.dkust{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 8px;font-weight:800}.dkust small{font-weight:600;color:var(--mute);font-size:12px}.dkb{white-space:nowrap;min-width:84px}.dkk{color:var(--mute)!important;font-size:11.5px!important}.dkfir{outline:2px solid #e9be46;border-radius:10px}.dkf{background:#C8902E!important}' +
    '#dkKart{display:flex;align-items:center;gap:12px;cursor:pointer}#dkKart .i{font-size:30px}#dkKart div{flex:1;min-width:0}#dkKart b{display:block}#dkKart small{color:var(--mute)}';
  document.head.appendChild(st);
  // Tüccar sekmesinin başında dükkan kartı
  const tr = $('trade');
  if (tr && !$('dkKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'dkKart';
    tr.parentNode.insertBefore(a, tr);
    a.addEventListener('click', function () { cantaAc('d'); });
  }
  dkRender();
}
function dkRender() {
  const a = $('dkKart'); if (!a) return; const fr = ESYA[dkFirsat()];
  const h = '<span class="i">🛒</span><div><b>' + kkL('Dükkan', 'Shop') + (dkNokta() ? ' <em class="cnty">' + kkL('YENİ FIRSAT', 'NEW DEAL') + '</em>' : '') + '</b><small>' + kkL('İnşaat, araştırma, eğitim ve genel hızlandırma, yürüyüş hızlandırma, sandık, tılsım, kalkan, iksir. Günün fırsatı: ', 'Building, research, training and general speed-ups, march speed-ups, crates, charms, shields, potions. Deal of the day: ') + (fr ? fr.i + ' ' + kkEsc(kkL(fr.n[0], fr.n[1])) : '') + '</small></div><span class="sm">›</span>';
  if (a._h !== h) { a._h = h; a.innerHTML = h; }
}
