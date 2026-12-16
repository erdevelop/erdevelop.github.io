/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan tozu (✨, 17.257)
   Erdal: kart çok, aynı kart nadir geliyor; istenen komutanı yıldızlatabilmek için Hearthstone'daki gibi toz (B: toz + kopya anahtarı).
   · Toza dönüştür: kart bütün kopyalarıyla (yıldız, parça, uyanış) toza döner; harcanan kitapların 2/3'ü geri gelir (Kov gibi).
   · Tozla al: henüz sende olmayan komutan kartı (mistikler Krallık çağından).
   · Tozla parça: sahip olunan karta bir kopya; 5★'a kadar yıldız parçası, sonra uyanış parçası (Seçmeli parça gibi).
   · "Kopyaları toza çevir" anahtarı (c.tzk): o kartın tekrar gelen kopyaları yıldız yerine toz olur.
   · Tam ustalaşmış kartın (5★, 10 uyanış, ruh uyanışı yapılmış ya da yok) kopyaları kitap yerine toz olur.
   Kayıt: S.komk.tz = toz. komutan.js komkCek / komkDetay / komkOnizle buradaki işlevleri çağırır. */
const KTZ_DEG = [0, 25, 100, 400];    // kopya başına toz (toza çevirince)
const KTZ_KART = [0, 100, 400, 1600]; // yeni kart
const KTZ_PARCA = [0, 50, 200, 800];  // sahip olunan karta parça
function ktz() { const K = komk(); return K.tz || 0; }
function ktzEkle(n) { const K = komk(); K.tz = (K.tz || 0) + n; }
function ktzR(def) { return Math.max(1, Math.min(3, def.r || 1)); }
// kartın içindeki kopya sayısı (ilk kart dahil): Kov iadesindeki formül
function ktzKopya(c) { const y = c.y || 1, u = c.u || 0; return 1 + (y - 1) * y / 2 + (c.p || 0) + (c.up || 0) + u * (u + 1) / 2 + (c.y2 ? 3 : 0); }
function ktzTam(id, c) { return (c.y || 1) >= KOMK_YMAX && (c.u || 0) >= KOMK_UMAX && (c.y2 || !(typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[id])); }
// çağrıda tekrar gelen kopya: toza dönecekse sonucu döndürür, yoksa null (komkCek'ten)
function ktzCekKopya(def, c) {
  if (!c || def.eski) return null;
  if (!c.tzk && !ktzTam(def.id, c)) return null;
  const n = KTZ_DEG[ktzR(def)]; ktzEkle(n);
  return { def: def, y: c.y || 1, toz: n };
}
function ktzMetin(n) { return '✨ ' + fmt(n) + kkL(' toz', ' dust'); }
// bir kopya ekle (tozla parça): secpKullan ile aynı sıra
function ktzKopyaEkle(id, c) {
  if ((c.y || 1) < KOMK_YMAX) { c.p = (c.p || 0) + 1; if (c.p >= (c.y || 1)) { c.y = (c.y || 1) + 1; c.p = 0; return '★' + c.y; } return kkL('yıldız parçası ', 'star shard ') + c.p + '/' + (c.y || 1); }
  c.up = (c.up || 0) + 1; return kkL('uyanış parçası ', 'awakening shard ') + c.up;
}
function ktzParcaAl(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def || def.eski) return;
  if (ktzTam(id, c)) return toast(kkL('Bu kart tam ustalaştı', 'This card is fully mastered'));
  const f = KTZ_PARCA[ktzR(def)]; if (ktz() < f) return toast(kkL(ktzMetin(f) + ' gerek', ktzMetin(f) + ' needed'));
  K.tz -= f; const m = ktzKopyaEkle(id, c);
  if (K.ak === id) komkSenk();
  toast('✨ ' + komkAd(def) + ': ' + m); try { sfx('win'); } catch (e) { } save(); render();
}
function ktzKartAl(id) {
  const K = komk(), def = komkDef(id); if (!def || def.eski || K.k[id]) return;
  if (def.m && !(typeof mstAcik === 'function' && mstAcik())) return toast(kkL('🔒 Mistik komutanlar Krallık çağında açılır', '🔒 Mystic commanders open in the Kingdom age'));
  const f = KTZ_KART[ktzR(def)]; if (ktz() < f) return toast(kkL(ktzMetin(f) + ' gerek', ktzMetin(f) + ' needed'));
  K.tz -= f; K.k[id] = { sv: 1, y: 1, t: Date.now() };
  if (!K.ak) { K.ak = id; komkSenk(); }
  try { kkOlay('✨ ' + komkAd(def) + kkL(' tozla alındı', ' made with dust')); } catch (e) { }
  toast('✨ ' + kkL('Yeni komutan kartı: ', 'New commander card: ') + komkAd(def)); try { sfx('win'); } catch (e) { } save(); render();
}
function ktzIade(c, def) { const I = komkKovIade(c); return { kt: I.kt, tz: ktzKopya(c) * KTZ_DEG[ktzR(def)] }; }
function ktzCevirSor(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def) return;
  if (typeof kahMesgul === 'function' && kahMesgul('k_' + id)) return toast(kkL('Bu komutan seferde; dönünce toza çevirebilirsin', 'This commander is on a march; turn it to dust after it returns'));
  const I = ktzIade(c, def);
  const h = '<div class="kmkdt">' + komkKartHtml(def, c, { buyuk: 1 }) + '</div><p class="eff" style="margin:10px 0 0">' +
    kkL('<b>' + kkEsc(komkAd(def)) + '</b> toza dönüşürse kartı, seviyesi, yıldızları ve parçaları gider. İçindeki ' + fmt(ktzKopya(c)) + ' kopya toz olur, harcanan kitapların üçte ikisi geri gelir:', 'If <b>' + kkEsc(komkAd(def)) + '</b> turns to dust, the card with its level, stars and shards is gone. Its ' + fmt(ktzKopya(c)) + ' copies become dust and two thirds of the books spent come back:') + '</p>' +
    '<div class="kmke"><span>✨ +' + fmt(I.tz) + kkL(' toz', ' dust') + '</span><span>📜 +' + fmt(I.kt) + kkL(' bilgi kitabı', ' knowledge books') + '</span></div>' +
    '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Sonra tozla bu kartı yeniden alırsan ' + ktzMetin(KTZ_KART[ktzR(def)]) + ' öder, 1★ Sv 1’den başlarsın.', 'Making it again later costs ' + ktzMetin(KTZ_KART[ktzR(def)]) + ' and starts at 1★ Lv 1.') + '</small></p>' +
    '<div class="btns" style="margin-top:10px;justify-content:flex-end;gap:6px"><button class="sm" data-ktzc="geri">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm kmkkov" data-ktzc="evet">✨ ' + kkL('Toza dönüştür', 'Turn to dust') + '</button></div>';
  kkMAc('✨ ' + kkL('Toza dönüştür', 'Turn to dust'), h, function (e, b) {
    if (!b || !b.dataset.ktzc) return;
    if (b.dataset.ktzc === 'geri') return komkDetay(id);
    ktzCevir(id);
  });
}
function ktzCevir(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def) return;
  if (typeof kahMesgul === 'function' && kahMesgul('k_' + id)) return;
  const I = ktzIade(c, def);
  delete K.k[id];
  if (K.ak === id) { const kalan = Object.keys(K.k); K.ak = kalan.length ? kalan.sort(function (a, b) { return ((K.k[b].sv || 1) - (K.k[a].sv || 1)); })[0] : null; if (K.ak) komkSenk(); }
  K.ep = (K.ep || 0) + I.kt; ktzEkle(I.tz);
  try { kkOlay('✨ ' + komkAd(def) + kkL(' toza dönüştü: +' + fmt(I.tz) + ' toz +📜' + fmt(I.kt), ' turned to dust: +' + fmt(I.tz) + ' dust +📜' + fmt(I.kt))); } catch (e) { }
  toast('✨ ' + komkAd(def) + ' · +' + fmt(I.tz) + kkL(' toz', ' dust') + ' · +📜' + fmt(I.kt)); try { sfx('coin'); } catch (e) { }
  try { kkMKapat(); } catch (e) { }
  save(); render();
}
function ktzAnahtar(id) {
  const c = komk().k[id]; if (!c) return;
  if (c.tzk) delete c.tzk; else c.tzk = 1;
  toast(c.tzk ? kkL('✨ Bu kartın kopyaları artık toza dönüşecek', '✨ This card’s duplicates will now turn to dust') : kkL('★ Bu kartın kopyaları yine yıldız ve parça verecek', '★ This card’s duplicates give stars and shards again'));
  save(); render();
}
// komkDetay düğmeleri (Kov'dan önce)
function ktzDugme(id, c, def) {
  if (def.eski) return '';
  const r = ktzR(def), f = KTZ_PARCA[r], tam = ktzTam(id, c);
  return (tam ? '' : '<button class="sm" data-ktz="p"' + (ktz() < f ? ' disabled' : '') + '>✨ ' + kkL('Tozla parça', 'Dust shard') + ' · ' + fmt(f) + ' / ' + fmt(ktz()) + '</button>') +
    (tam ? '' : '<button class="sm" data-ktz="k" aria-pressed="' + (c.tzk ? 'true' : 'false') + '">' + (c.tzk ? '✨ ' + kkL('Kopyalar: toza', 'Duplicates: to dust') : '★ ' + kkL('Kopyalar: yıldıza', 'Duplicates: to stars')) + '</button>') +
    '<button class="sm kmkkov" data-ktz="c">✨ ' + kkL('Toza dönüştür', 'Turn to dust') + ' · +' + fmt(ktzIade(c, def).tz) + '</button>';
}
function ktzDetayNot(id, c, def) {
  if (def.eski) return '';
  const r = ktzR(def);
  return '<p class="eff kkDet" style="margin:8px 0 0"><small>✨ ' + kkL('Tozun: <b>' + fmt(ktz()) + '</b>. ' + kkEsc(kkL(KOMK_NAD[r][0], KOMK_NAD[r][1])) + ' kartta bir parça ' + fmt(KTZ_PARCA[r]) + ' toz, kopya başına toz değeri ' + fmt(KTZ_DEG[r]) + '. ' + (ktzTam(id, c) ? 'Kart tam ustalaştı: kopyaları kendiliğinden toza döner.' : c.tzk ? 'Bu kartın tekrar gelen kopyaları yıldız yerine toz olur.' : 'Kopyalar şimdi yıldız ve parça veriyor; anahtarla toza çevirebilirsin.'),
    'Your dust: <b>' + fmt(ktz()) + '</b>. On a ' + KOMK_NAD[r][1] + ' card one shard costs ' + fmt(KTZ_PARCA[r]) + ' dust; each copy is worth ' + fmt(KTZ_DEG[r]) + '. ' + (ktzTam(id, c) ? 'This card is fully mastered: its duplicates turn to dust.' : c.tzk ? 'Duplicates of this card become dust instead of stars.' : 'Duplicates give stars and shards now; use the switch to turn them to dust.')) + '</small></p>';
}
function ktzIs(id, t) {
  if (t === 'c') return ktzCevirSor(id);
  if (t === 'p') ktzParcaAl(id); else if (t === 'k') ktzAnahtar(id);
  komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); }
}
// henüz sahip olunmayan kart penceresi (komkOnizle)
function ktzOnizleHtml(def) {
  if (def.eski) return '';
  const f = KTZ_KART[ktzR(def)], kilit = def.m && !(typeof mstAcik === 'function' && mstAcik());
  return '<p class="eff" style="margin:8px 0 0"><small>✨ ' + kkL('Tozla da alabilirsin: ' + fmt(f) + ' toz (sende ' + fmt(ktz()) + '). Toz, istemediğin kartları toza dönüştürünce ya da kopyaları toza çevrilen kartlardan gelir.', 'You can also make it with dust: ' + fmt(f) + ' (you have ' + fmt(ktz()) + '). Dust comes from turning cards you don’t want to dust, or from duplicates set to dust.') + '</small></p>' +
    '<div class="btns" style="margin-top:8px;justify-content:flex-end"><button class="sm g" data-ktzal="1"' + (kilit || ktz() < f ? ' disabled' : '') + '>✨ ' + (kilit ? kkL('Krallık çağında', 'In the Kingdom age') : kkL('Tozla al', 'Make with dust') + ' · ' + fmt(f)) + '</button></div>';
}
// Kılavuz tablosu
function ktzTablo() {
  if (typeof kvTablo !== 'function') return '';
  return kvTablo([kkL('Nadirlik', 'Rarity'), kkL('Kopya başına toz', 'Dust per copy'), kkL('Yeni kart', 'New card'), kkL('Parça', 'Shard')], [1, 2, 3].map(function (r) { return [kkL(KOMK_NAD[r][0], KOMK_NAD[r][1]), fmt(KTZ_DEG[r]), fmt(KTZ_KART[r]), fmt(KTZ_PARCA[r])]; }));
}
