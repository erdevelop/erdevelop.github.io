/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Binekler ve savaş hayvanları (17.6)
   Lord sekmesinde "Binekler" kartı. Her çağda yeni bir hayvan evcilleştirilebilir (altın + yemek).
   · Beslemek: yemekle Sv 1 → 10. Her besleme bir süre ister (30 dk × şimdiki seviye), aynı anda tek hayvan beslenir; hızlandırılamaz.
   · Lord yalnızca bir bineğe biner; etkiyi yalnız binilen hayvan verir: etki = en çok etki × seviye / 10.
   · Etkiler kkBuf kancasına eklenir: ganimet, güç, odun+taş üretimi, araştırma süresi, yapım süresi.
   · Resim: kucuk-krallik/binek/<id>.webp yüklenirse kartta görünür; yoksa emoji kullanılır.
   Durum: S.bnk = { h: {id: seviye}, b: binilen, y: {id, e: bitiş} }. Yalnızca tanımlar; bnInit icerikInit içinden çağrılır. */

const BNK = {
  at: { i: '🐎', cag: 2, n: ['Savaş atı', 'Warhorse'], k: ['loot'], m: .10, d: ['ganimet', 'loot'], b: ['Hızlı akınlar, dolu heybeler.', 'Swift raids, full saddlebags.'] },
  kurt: { i: '🐺', cag: 3, n: ['Ak kurt', 'White wolf'], k: ['guc'], m: .04, d: ['savaş gücü', 'battle power'], b: ['Sürünün başı, ordunun önünde koşar.', 'Leader of the pack, runs ahead of the army.'] },
  ayi: { i: '🐻', cag: 4, n: ['Boz ayı', 'Brown bear'], k: ['w', 's'], m: .08, d: ['odun ve taş üretimi', 'wood and stone output'], b: ['Kütükleri ve taşları kolayca taşır.', 'Hauls logs and stones with ease.'] },
  kartal: { i: '🦅', cag: 5, n: ['Dev kartal', 'Giant eagle'], k: ['aras'], m: -.08, d: ['araştırma süresi', 'research time'], b: ['Uzak diyarlardan haber ve bilgi getirir.', 'Brings news and lore from distant lands.'] },
  mamut: { i: '🦣', cag: 6, n: ['Kar mamutu', 'Snow mammoth'], k: ['insa'], m: -.08, d: ['yapım süresi', 'build time'], b: ['Kale taşlarını tek başına sürükler.', 'Drags castle stones on its own.'] },
  // Gök Diyarı binekleri (gokdiyari.js): gk = yıldız tozu bedeli, Yıldız atölyesinden alınır, tozla beslenir
  grifon: { i: '🦅', cag: 6, gk: 400, n: ['Grifon', 'Griffin'], k: ['guc'], m: .05, d: ['savaş gücü', 'battle power'], b: ['Gök adalarının avcısı, ordunun üstünde süzülür.', 'Hunter of the sky islands, gliding above the army.'] },
  pegasus: { i: '🦄', cag: 6, gk: 700, n: ['Pegasus', 'Pegasus'], k: ['hiz'], m: -.10, d: ['sefer yol süresi', 'march travel time'], b: ['Bulutların üstünden kestirme yolları bilir.', 'Knows the shortcuts above the clouds.'] }
};
const BNK_MAX = 10, BNK_DK = 30;
function bnk() { if (!S.bnk || typeof S.bnk !== 'object') S.bnk = { h: {}, b: null, y: null }; if (!S.bnk.h) S.bnk.h = {}; return S.bnk; }
function bnCag() { try { return stg(S.lv); } catch (e) { return 1; } }
function bnTamBedel(id) { const c = BNK[id].cag; return { g: kkOdul('g', 250 * c, 20), f: kkOdul('f', 400 * c, 20) }; }
function bnBesBedel(id) { const lv = bnk().h[id] || 1, c = BNK[id].cag; return kkOdul('f', 120 * c * lv, 6 * lv); }
function bnTozBedel(id) { return 8 * (bnk().h[id] || 1); }
function bnBesSure(id) { return BNK_DK * 60 * (bnk().h[id] || 1); }
function bnEtki(id) { const lv = bnk().h[id] || 0; return BNK[id].m * lv / BNK_MAX; }
function bnYuzde(x) { const p = Math.round(Math.abs(x) * 1000) / 10; return (x < 0 ? '−' : '+') + '%' + String(p).replace('.', ','); }
function bnBuf(k) {
  if (typeof S === 'undefined' || !S || !S.bnk || !S.bnk.b) return 1;
  const id = S.bnk.b, B = BNK[id]; if (!B || !(S.bnk.h || {})[id]) return 1;
  return B.k.indexOf(k) >= 0 ? 1 + bnEtki(id) : 1;
}
function bnSar() { const o = window.kkBuf; if (typeof o !== 'function' || o._bn) return; const w = function (k) { return o.apply(this, arguments) * bnBuf(k); }; for (const f in o) w[f] = o[f]; w._bn = 1; window.kkBuf = w; }
function bnEvcil(id) {
  const B = BNK[id], H = bnk(); if (!B || H.h[id]) return;
  if (B.sn) return;
  if (B.gk) {
    if (typeof iseVar !== 'function' || !iseVar()) return toast(kkL('Önce Gök Kalesi’ni kur', 'Found the Sky Castle first'));
    if ((S.ytz || 0) < B.gk) return toast(kkL('✨ ' + fmt(B.gk - (S.ytz || 0)) + ' yıldız tozu eksik', '✨ ' + fmt(B.gk - (S.ytz || 0)) + ' stardust short'));
    S.ytz -= B.gk; H.h[id] = 1; if (!H.b) H.b = id;
    try { sfx('coin'); } catch (e) { }
    toast(B.i + ' ' + kkL(B.n[0] + ' artık senin', 'The ' + B.n[1].toLowerCase() + ' is yours')); save(); render(); bnCiz(true); return;
  }
  if (bnCag() < B.cag) return toast(kkL(SN[B.cag - 1] + ' çağında açılır', 'Opens in the ' + kkT(SN[B.cag - 1]) + ' age'));
  const c = bnTamBedel(id); if ((S.g || 0) < c.g || (S.f || 0) < c.f) { const eg = Math.max(0, c.g - (S.g || 0)), ef = Math.max(0, c.f - (S.f || 0)); return toast(kkL('Yetmiyor: ', 'Not enough: ') + [eg ? fmt(eg) + kkL(' altın', ' gold') : '', ef ? fmt(ef) + kkL(' yemek', ' food') : ''].filter(Boolean).join(', ') + kkL(' eksik', ' missing')); }
  S.g -= c.g; S.f -= c.f; H.h[id] = 1; if (!H.b) H.b = id;
  try { sfx('coin'); } catch (e) { }
  try { kkOlay(B.i + ' ' + kkL(B.n[0] + ' evcilleştirildi', B.n[1] + ' tamed')); } catch (e) { }
  toast(B.i + ' ' + kkL(B.n[0] + ' artık senin', 'The ' + B.n[1].toLowerCase() + ' is yours')); save(); render(); bnCiz(true);
}
function bnBesle(id) {
  const B = BNK[id], H = bnk(); if (!B || !H.h[id]) return;
  if (H.h[id] >= BNK_MAX) return toast(kkL('En üst seviyede', 'Already at the top level'));
  if (H.y) return toast(kkL('Şu an başka bir hayvan besleniyor', 'Another animal is being fed'));
  if (B.gk) { const t = bnTozBedel(id); if ((S.ytz || 0) < t) return toast(kkL('✨ ' + t + ' yıldız tozu gerek', '✨ ' + t + ' stardust needed')); S.ytz -= t; }
  else { const f = bnBesBedel(id); if ((S.f || 0) < f) return toast(kkL(fmt(f) + ' yemek gerek', fmt(f) + ' food needed')); S.f -= f; }
  H.y = { id: id, e: Date.now() + bnBesSure(id) * 1000 };
  try { sfx('tap'); } catch (e) { }
  save(); render(); bnCiz(true);
}
function bnBin(id) { const H = bnk(); if (!H.h[id]) return; H.b = id; toast(BNK[id].i + ' ' + kkL(BNK[id].n[0] + ' binek oldu', 'Now riding the ' + BNK[id].n[1].toLowerCase())); save(); render(); bnCiz(true); }
function bnTik() {
  const H = bnk(); if (!H.y || Date.now() < H.y.e) return;
  const id = H.y.id; H.y = null; if (!BNK[id]) return;
  H.h[id] = Math.min(BNK_MAX, (H.h[id] || 1) + 1);
  const m = BNK[id].i + ' ' + kkL(BNK[id].n[0] + ' Sv ' + H.h[id] + ' oldu', BNK[id].n[1] + ' reached Lv ' + H.h[id]);
  try { kkOlay(m); toast(m); } catch (e) { } save(); bnCiz(true);
}
const _bnRes = {};
function bnResim(id) {
  if (_bnRes[id] === undefined) { _bnRes[id] = 0; const im = new Image(); im.onload = function () { _bnRes[id] = 1; const el = $('bnv'); if (el) el._h = ''; bnCiz(true); }; kkSonra(function () { im.src = 'kucuk-krallik/binek/' + id + '.webp?v=1'; }); }
  return _bnRes[id] === 1;
}
function bnHtml() {
  const H = bnk(), cg = bnCag(), gokV = typeof iseVar === 'function' && iseVar();
  let h = '<div class="top"><h3>' + kartIk('binek', '🐎') + ' ' + kkL('Binekler', 'Mounts') + '</h3><span class="lv">' + Object.keys(H.h).length + ' / ' + Object.keys(BNK).length + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Lord yalnızca bindiği hayvanın etkisini alır. Beslemek yemek ve zaman ister; aynı anda tek hayvan beslenir.', 'The lord gets the effect of the mount being ridden only. Feeding takes food and time; one animal at a time.') + '</small></p>';
  // 17.389: iki sütunlu, büyük resimli kutular (kutular.js)
  h += '<div class="kutg kut2">' + Object.keys(BNK).map(function (id) {
    const B = BNK[id], lv = H.h[id] || 0, ac = B.sn ? lv > 0 : B.gk ? lv > 0 || gokV : cg >= B.cag, bin = H.b === id, yem = H.y && H.y.id === id;
    const e = lv ? bnEtki(id) : B.m, lack = function (r, n) { return '<span' + ((S[r] || 0) < n ? ' class="lack"' : '') + '><i class="ic ' + r + '"></i> ' + fmt(n) + '</span>'; }, toz = function (n) { return '<span' + ((S.ytz || 0) < n ? ' class="lack"' : '') + '>✨ ' + fmt(n) + '</span>'; };
    let d = '';
    if (!ac) d = '<small class="kutn bnkl">🔒 ' + (B.sn ? kkL('Şenlik', 'Festival') + ' · 600⭐' : B.gk ? kkL('Gök Kalesi ister', 'Needs the Sky Castle') : kkL(kkT(SN[B.cag - 1]) + ' çağında', kkT(SN[B.cag - 1]) + ' age')) + '</small>';
    else if (!lv && B.gk) d = '<small class="kutn kutc">' + toz(B.gk) + '</small><button class="sm" data-bne="' + id + '">' + kkL('Evcilleştir', 'Tame') + '</button>';
    else if (!lv) { const c = bnTamBedel(id); d = '<small class="kutn kutc">' + lack('g', c.g) + lack('f', c.f) + '</small><button class="sm" data-bne="' + id + '">' + kkL('Evcilleştir', 'Tame') + '</button>'; }
    else {
      if (yem) d += '<small class="kutn vur">🍖 ' + kkL('Besleniyor · ', 'Feeding · ') + tm(Math.max(0, (H.y.e - Date.now()) / 1000)) + '</small>';
      else if (lv < BNK_MAX) d += '<small class="kutn kutc">' + (B.gk ? toz(bnTozBedel(id)) : lack('f', bnBesBedel(id))) + '<span>⏱ ' + tm(bnBesSure(id)) + '</span></small><button class="sm g" data-bnf="' + id + '"' + (H.y ? ' disabled' : '') + '>🍖 ' + kkL('Besle', 'Feed') + '</button>';
      if (!bin) d += '<button class="sm" data-bnb="' + id + '">' + kkL('Bin', 'Ride') + '</button>';
    }
    return kutuT({ cls: (bin ? 'altin' : '') + (ac ? '' : ' kapali'), res: bnResim(id) ? '<img loading="lazy" src="kucuk-krallik/binek/' + id + '.webp?v=1" alt="" decoding="async">' : B.i, ad: kkL(B.n[0], B.n[1]),
      sol: bin ? '✓ ' + kkL('Binilen', 'Ridden') : '', kose: lv ? kkL('Sv ', 'Lv ') + lv + '/' + BNK_MAX : '',
      alt: kkL(B.d[0], B.d[1]) + ' <b>' + bnYuzde(e) + '</b>' + (lv && lv < BNK_MAX ? '<br>Sv ' + BNK_MAX + ': ' + bnYuzde(B.m) : ''), not: d });
  }).join('') + '</div>';
  return h;
}
function bnCiz(zorla) {
  const el = $('bnv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkYaz(el, bnHtml());
}
function bnKur(deneme) {
  const hv = $('hanv'); if (!hv) { if ((deneme || 0) < 30) setTimeout(function () { bnKur((deneme || 0) + 1); }, 500); return; }
  if ($('bnv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'bnv'; hv.after(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.bne) bnEvcil(b.dataset.bne); else if (b.dataset.bnf) bnBesle(b.dataset.bnf); else if (b.dataset.bnb) bnBin(b.dataset.bnb);
  });
  bnCiz(true);
}
function bnInit() {
  const st = document.createElement('style');
  st.textContent = '#bnv .kutn:not(.kutc){flex:none}#bnv .kut>button{margin-top:auto}#bnv .kutr{background:color-mix(in srgb,var(--line) 45%,transparent)}#bnv .kutr>img{object-fit:contain}';
  document.head.appendChild(st);
  bnSar(); setTimeout(function () { bnKur(0); }, 400);
  setInterval(function () { try { bnTik(); bnCiz(false); } catch (e) { } }, 3000);
}
