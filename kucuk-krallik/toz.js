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
// 17.262: kartın daha kaç uyanış parçasına ihtiyacı var (kalan uyanışlar + ruh uyanışı − eldeki); fazla parça satın alınmasın
function ktzUpIhtiyac(id, c) {
  const u = c.u || 0; let n = 0; for (let i = u + 1; i <= KOMK_UMAX; i++) n += i;
  if (!c.y2 && typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[id]) n += komkY2Gerek ? komkY2Gerek().p : 3;
  return Math.max(0, n - (c.up || 0));
}
function ktzParcaGerekli(id, c) { return (c.y || 1) < KOMK_YMAX || ktzUpIhtiyac(id, c) > 0; }
let ktzSon = null; // son işlemin özeti, pencerede gösterilir (toast düğmeleri örtüyordu)
function ktzParcaAl(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def || def.eski) return;
  if (!ktzParcaGerekli(id, c)) { ktzSon = { id: id, m: kkL('Parça gerekmiyor: kalan bütün uyanışlara yetecek parçan var.', 'No shard needed: you have enough for every remaining awakening.') }; return; }
  const f = KTZ_PARCA[ktzR(def)]; if (ktz() < f) { ktzSon = { id: id, m: kkL(ktzMetin(f) + ' gerek, sende ' + fmt(ktz()) + '.', ktzMetin(f) + ' needed, you have ' + fmt(ktz()) + '.') }; return; }
  const y0 = c.y || 1;
  K.tz -= f; c.tzh = (c.tzh || 0) + f; c.tzp = (c.tzp || 0) + 1; ktzKopyaEkle(id, c);
  if (K.ak === id) komkSenk();
  ktzSon = { id: id, m: '−' + fmt(f) + kkL(' toz → ', ' dust → ') + ((c.y || 1) > y0 ? kkL('yeni yıldız! ', 'new star! ') + '★' + c.y : y0 < KOMK_YMAX ? kkL('yıldız parçası ', 'star shard ') + c.p + '/' + (c.y || 1) : kkL('uyanış parçası ', 'awakening shard ') + c.up) };
  try { sfx((c.y || 1) > y0 ? 'win' : 'coin'); } catch (e) { } save(); render();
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
    '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Sonra tozla bu kartı yeniden alırsan ' + ktzMetin(KTZ_KART[ktzR(def)]) + ' öder, 1★ Sv 1’den başlarsın.', 'Making it again later costs ' + ktzMetin(KTZ_KART[ktzR(def)]) + ' and starts at 1★ Lv 1.') + '</small></p>' + (typeof mclAyrilNot === 'function' ? mclAyrilNot(id) : '') +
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
  delete K.k[id]; if (typeof mclAyril === 'function') mclAyril(id);
  if (K.ak === id) { const kalan = Object.keys(K.k); K.ak = kalan.length ? kalan.sort(function (a, b) { return ((K.k[b].sv || 1) - (K.k[a].sv || 1)); })[0] : null; if (K.ak) komkSenk(); }
  K.ep = (K.ep || 0) + I.kt; ktzEkle(I.tz);
  try { kkOlay('✨ ' + komkAd(def) + kkL(' toza dönüştü: +' + fmt(I.tz) + ' toz +📜' + fmt(I.kt), ' turned to dust: +' + fmt(I.tz) + ' dust +📜' + fmt(I.kt))); } catch (e) { }
  toast('✨ ' + komkAd(def) + ' · +' + fmt(I.tz) + kkL(' toz', ' dust') + ' · +📜' + fmt(I.kt)); try { sfx('coin'); } catch (e) { }
  try { kkMKapat(); } catch (e) { }
  save(); render();
}
function ktzAnahtar(id) { // eski anahtar (yalnız geriye uyum)
  const c = komk().k[id]; if (!c) return;
  if (c.tzk) delete c.tzk; else c.tzk = 1;
  toast(c.tzk ? kkL('✨ Bu kartın kopyaları artık toza dönüşecek', '✨ This card’s duplicates will now turn to dust') : kkL('★ Bu kartın kopyaları yine yıldız ve parça verecek', '★ This card’s duplicates give stars and shards again'));
  save(); render();
}
// komkDetay alt düğmesi: yalnız Toza dönüştür (çerçeveli, kırmızı yazı; yeşil üstünde okunmuyordu)
function ktzDugme(id, c, def) {
  if (def.eski) return '';
  return '<button class="sm ktzcv" data-ktz="c">✨ ' + kkL('Toza dönüştür', 'Turn to dust') + '</button>';
}
// sıradaki seviye için eksik kitap (tozla karşılanabilen kadarı); seviye sınırındaysa 0
function ktzKitapEksik(c) { if ((c.sv || 1) >= komkCap(c)) return 0; const K = komk(); return Math.max(0, Math.min(ktz(), komkEpGerek((c.sv || 1) + 1) - (K.ep || 0))); }
function ktzCubuk(a, b) { const o = Math.max(0, Math.min(100, b ? a / b * 100 : 100)); return '<i class="ktzbar"><i style="width:' + o + '%"></i></i>'; }
// 17.262: kartın gelişim kutusu: yıldız/uyanış için kaç parça var, kaç gerek, tozla parça bedeli, bu karta harcanan toz
function ktzDetayNot(id, c, def) {
  ktzStil();
  if (!komkDetay._ac) ktzSon = null; // pencere yeni açıldıysa eski özet gitmesin
  if (def.eski) return '';
  // 17.262: 17.257'de sınırsız alınabilen fazla uyanış parçaları (tozla alınanlar) toza geri döner
  if ((c.y || 1) >= KOMK_YMAX && c.tzp) { let n = 0; for (let i = (c.u || 0) + 1; i <= KOMK_UMAX; i++) n += i; if (!c.y2 && typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[id]) n += 3; const fz = Math.min((c.up || 0) - n, c.tzp); if (fz > 0) { const g = fz * KTZ_PARCA[ktzR(def)]; c.up -= fz; c.tzp -= fz; c.tzh = Math.max(0, (c.tzh || 0) - g); ktzEkle(g); ktzSon = { id: id, m: kkL('Gereğinden fazla alınan ' + fz + ' uyanış parçası geri alındı: +' + fmt(g) + ' toz.', fz + ' extra awakening shards were taken back: +' + fmt(g) + ' dust.') }; try { save(); } catch (e) { } } }
  const K = komk(), r = ktzR(def), f = KTZ_PARCA[r], y = c.y || 1, u = c.u || 0, ok = function (b) { return b ? '✅' : '❌'; };
  let h = '<div class="ktzk"><b class="ktzb">⭐ ' + kkL('Gelişim', 'Progress') + '</b>';
  if (y < KOMK_YMAX) {
    h += '<div class="ktzs"><span>' + kkL('Yıldız ', 'Star ') + y + '★ → ' + (y + 1) + '★</span><b>' + (c.p || 0) + ' / ' + y + kkL(' parça', ' shards') + '</b></div>' + ktzCubuk(c.p || 0, y) +
      '<small>' + kkL('Her yıldız Sv sınırını +10 yapar, etkileri %10 artırır. 5★ için toplam ' + (KOMK_YMAX * (KOMK_YMAX - 1) / 2 - y * (y - 1) / 2 - (c.p || 0)) + ' parça daha gerek.', 'Each star raises the level cap by 10 and effects by 10%. ' + (KOMK_YMAX * (KOMK_YMAX - 1) / 2 - y * (y - 1) / 2 - (c.p || 0)) + ' more shards to 5★.') + '</small>';
  } else if (u < KOMK_UMAX) {
    const G = komkUyanGerek(c), svOk = (c.sv || 1) >= komkCap(c), pOk = (c.up || 0) >= G.p, kOk = (K.ep || 0) >= G.g;
    h += '<div class="ktzs"><span>' + kkL('Uyanış ✦', 'Awakening ✦') + u + ' → ✦' + (u + 1) + '</span><b>' + (c.up || 0) + ' / ' + G.p + kkL(' parça', ' shards') + '</b></div>' + ktzCubuk(c.up || 0, G.p) +
      '<small>' + ok(pOk) + ' ' + G.p + kkL(' uyanış parçası', ' awakening shard' + (G.p > 1 ? 's' : '')) + ' · ' + ok(svOk) + kkL(' Sv ', ' Lv ') + komkCap(c) + (svOk ? '' : kkL(' (şimdi ', ' (now ') + (c.sv || 1) + ')') + ' · ' + ok(kOk) + ' 📜 ' + fmt(G.g) + '</small>' +
      (pOk && !svOk ? '<small class="ktzu">' + kkL('Parçan yetiyor; önce bilgi kitabıyla Sv ' + komkCap(c) + '’a yükselt, sonra uyandır.', 'You have the shards; level up to ' + komkCap(c) + ' with books first, then awaken.') + '</small>' : '');
  } else h += '<div class="ktzs"><span>✦ ' + kkL('10 uyanış tamam', '10 awakenings done') + '</span><b>' + (c.up || 0) + kkL(' parça', ' shards') + '</b></div>';
  const ih = ktzUpIhtiyac(id, c);
  if (y >= KOMK_YMAX) h += '<small>' + (ih ? kkL('Kalan bütün uyanışlar' + (!c.y2 && typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[id] ? ' ve ruh uyanışı' : '') + ' için <b>' + ih + '</b> parça daha gerek.', '<b>' + ih + '</b> more shards for every remaining awakening' + (!c.y2 && typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[id] ? ' and soul awakening' : '') + '.') : kkL('Kalan her şeye yetecek parçan var.', 'You have enough shards for everything left.')) + '</small>';
  // toz
  h += '<div class="ktzs ktzt"><span>✨ ' + kkL('Tozun', 'Your dust') + ' <b>' + fmt(ktz()) + '</b></span><span>' + kkL('1 parça = ', '1 shard = ') + fmt(f) + kkL(' toz', ' dust') + '</span></div>';
  // 17.297 (Erdal: ikisi birden): fazla toz bilgi kitabına çevrilir, 1 toz = 1 kitap
  if (ktz() > 0) { const kb = ktzKitapEksik(c); h += '<div class="ktzs ktzt"><span>📜 ' + kkL('Kitabın', 'Your books') + ' <b>' + fmt(K.ep || 0) + '</b></span><span>' + kkL('1 toz = 1 kitap', '1 dust = 1 book') + '</span></div><span class="ktzsec">' + (kb > 0 ? '<button class="mini" data-ktz="b1">📜 +' + fmt(kb) + kkL(' (Sv ', ' (Lv ') + ((c.sv || 1) + 1) + ') · −' + fmt(kb) + kkL(' toz', ' dust') + '</button>' : '') + '<button class="mini" data-ktz="b2">📜 ' + kkL('Bütün tozu kitaba çevir', 'Turn all dust into books') + ' (' + fmt(ktz()) + ')</button></span>'; }
  const gerek = ktzParcaGerekli(id, c);
  h += '<button class="sm g ktzal" data-ktz="p"' + (!gerek || ktz() < f ? ' disabled' : '') + '>' + (!gerek ? kkL('Parça gerekmiyor', 'No shard needed') : '✨ ' + kkL('1 parça al', 'Get 1 shard') + ' · −' + fmt(f) + kkL(' toz', ' dust') + (ktz() < f ? kkL(' (yetmiyor)', ' (not enough)') : '')) + '</button>';
  if (ktzSon && ktzSon.id === id) h += '<small class="ktzson">' + kkEsc(ktzSon.m) + '</small>';
  if (c.tzp) h += '<small>' + kkL('Bu karta şimdiye kadar ' + fmt(c.tzh || 0) + ' tozla ' + c.tzp + ' parça aldın.', 'So far ' + c.tzp + ' shards for ' + fmt(c.tzh || 0) + ' dust on this card.') + '</small>';
  // kopyalar anahtarı
  if (!ktzTam(id, c)) h += '<div class="ktzs ktzt"><span>' + kkL('Çağrıda tekrar gelirse', 'If it comes again') + '</span><span class="ktzsec"><button class="mini' + (c.tzk ? '' : ' on') + '" data-ktz="k1">★ ' + kkL('Parça', 'Shard') + '</button><button class="mini' + (c.tzk ? ' on' : '') + '" data-ktz="k2">✨ +' + fmt(KTZ_DEG[r]) + kkL(' toz', ' dust') + '</button></span></div>';
  else h += '<small>' + kkL('Kart tam ustalaştı: tekrar gelirse +' + fmt(KTZ_DEG[r]) + ' toz olur.', 'Fully mastered: a repeat gives +' + fmt(KTZ_DEG[r]) + ' dust.') + '</small>';
  return h + '</div>';
}
function ktzStil() {
  if (document.getElementById('ktzSt')) return;
  const st = document.createElement('style'); st.id = 'ktzSt';
  st.textContent = '.ktzk{margin:10px 0 0;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--card,#fff) 88%,#d6a33a);display:flex;flex-direction:column;gap:5px;font-size:13px}.ktzb{font-size:14px}.ktzs{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.ktzt{margin-top:4px;padding-top:6px;border-top:1px dashed var(--line)}.ktzk small{color:var(--mute);line-height:1.35}.ktzk small b{color:var(--ink)}.ktzbar{display:block;height:8px;border-radius:5px;background:var(--line);overflow:hidden}.ktzbar>i{display:block;height:100%;background:linear-gradient(90deg,#d6a33a,#f0c75e)}.ktzal{align-self:stretch}.ktzson{color:var(--ink)!important;font-weight:700}.ktzu{color:var(--lack)!important}.ktzsec{display:inline-flex;gap:4px}.ktzsec .mini.on{background:#5b7a3a!important;color:#fff!important;border-color:#3f5a26!important}' +
    '.kmkkov,.ktzcv{background:transparent!important;border:1.5px solid var(--lack)!important;color:var(--lack)!important;box-shadow:none!important;text-shadow:none!important}';
  document.head.appendChild(st);
}
function ktzIs(id, t) {
  if (t === 'c') return ktzCevirSor(id);
  if (t === 'p') ktzParcaAl(id);
  else if (t === 'b1' || t === 'b2') { const K = komk(), c = K.k[id]; let n = t === 'b2' ? ktz() : (c ? ktzKitapEksik(c) : 0); n = Math.floor(n); if (n > 0) { K.tz = ktz() - n; K.ep = (K.ep || 0) + n; ktzSon = { id: id, m: kkL(fmt(n) + ' toz ' + fmt(n) + ' bilgi kitabına çevrildi.', fmt(n) + ' dust turned into ' + fmt(n) + ' knowledge books.') }; save(); render(); } }
  else if (t === 'k1' || t === 'k2') { const c = komk().k[id]; if (c) { if (t === 'k2') c.tzk = 1; else delete c.tzk; ktzSon = { id: id, m: t === 'k2' ? kkL('Tekrar gelen kopyalar artık toz olacak.', 'Repeats will now become dust.') : kkL('Tekrar gelen kopyalar yine parça verecek.', 'Repeats give shards again.') }; save(); render(); } }
  komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); }
  setTimeout(function () { const k = document.querySelector('#kkM .ktzk'); if (k && k.scrollIntoView) k.scrollIntoView({ block: 'nearest' }); }, 60);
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
