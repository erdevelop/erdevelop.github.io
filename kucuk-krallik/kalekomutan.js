/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kale komutanı (17.301, Erdal: "Ekle + Kale komutanı seç")
   Kalende savunmayı baş komutan yerine istenen bir komutan kartı yönetebilir (Rise of Kingdoms'taki garnizon gibi).
   Kayıt: S.komk.kk = kart id ('' ya da yok = baş komutan savunur). Savunma sırasında (window._kkSav) komkAktif()
   kale komutanını döndürür; böylece komkOz, komkBirlik (birlik yetenekleri), komkYarali, komkGucOran ve yetenek ağacı
   kendiliğinden ona göre çalışır. komMul'da S.komutan.sv geçici olarak kale komutanının seviyesi olur (donanım karargâhındır).
   Savunma girişleri: defend0 (baskınlar, çevrimdışı baskınlar da), savTahmin (savunma tahmini), oyuncusaldiri.js pvVeri
   (buluta yazılan savunma özeti) ve isleSaldiri'deki yaralı payı. Ana betikten sonra yüklenir (oyuncusaldiri.js'ten sonra). */

function kmkKaleId() { try { const K = komk(), id = K.kk; return id && K.k[id] && komkDef(id) ? id : ''; } catch (e) { return ''; } }
// savunanın komutanı: kale komutanı, yoksa baş komutan
function kmkKaleSavunan() { const id = kmkKaleId(); if (id) return id; try { return komk().ak || ''; } catch (e) { return ''; } }
function kmkKaleSav(fn, ctx, args) { const e = window._kkSav; window._kkSav = 1; try { return fn.apply(ctx || this, args || []); } finally { window._kkSav = e; } }
function kmkKaleYap(id) {
  const K = komk(); if (!K.k[id]) return;
  const def = komkDef(id);
  if (K.kk === id) { K.kk = ''; toast('🏰 ' + kkL('Kale komutanı kaldırıldı: kaleyi baş komutan savunur', 'Castle commander removed: your commander-in-chief defends')); }
  else { K.kk = id; toast('🏰 ' + def.i + ' ' + kkL(komkAd(def) + ' kale komutanı oldu: kalende savunmayı o yönetir', komkAd(def) + ' is now castle commander: they lead your castle’s defence')); }
  try { sfx('tap'); } catch (e) { } save(); try { render(); } catch (e) { }
  try { if (typeof window._kmkPvYaz === 'function') window._kmkPvYaz(); } catch (e) { }
}
// kart penceresindeki düğme ve satır
function kmkKaleDugme(id) {
  const K = komk(), on = kmkKaleId() === id;
  return '<button class="sm' + (on ? ' g' : '') + '" data-kmkkale="1">🏰 ' + (on ? kkL('Kale komutanı ✓', 'Castle commander ✓') : kkL('Kale komutanı yap', 'Make castle commander')) + '</button>';
}
function kmkKaleNot(id) {
  const on = kmkKaleId() === id, ak = (komk().ak || '') === id, yok = !kmkKaleId();
  const t = on ? kkL('🏰 <b>Kale komutanı.</b> Kalene baskın ya da oyuncu saldırısı gelince savunmayı o yönetir: genel gücü, birlik yeteneği, ikinci yeteneği ve yetenek ağacı savunmada çalışır. Düğmeye yeniden basarsan kaldırılır, kaleyi baş komutan savunur.', '🏰 <b>Castle commander.</b> When a raid or a player attacks your castle, they lead the defence: power, troop ability, second ability and talent tree work in defence. Tap the button again to remove; then your commander-in-chief defends.')
    : ak && yok ? kkL('🏰 Kale komutanı seçmediğin için kaleyi baş komutan savunur. Savunmaya başka bir komutan atamak için onun kartında “Kale komutanı yap”a dokun.', '🏰 With no castle commander, your commander-in-chief defends the castle. To assign another, tap “Make castle commander” on their card.')
    : '';
  return t ? '<p class="eff kkDet" style="margin:8px 0 0"><small>' + t + '</small></p>' : '';
}
(function () {
  // savunmada komkAktif kale komutanını döndürür
  if (typeof komkAktif === 'function' && !komkAktif._kale) {
    const o = komkAktif;
    komkAktif = function () {
      if (window._kkSav) { const id = kmkKaleId(); if (id) { const K = komk(); return { id: id, c: K.k[id], def: komkDef(id) }; } }
      return o.apply(this, arguments);
    };
    komkAktif._kale = 1;
  }
  if (typeof komMul === 'function' && !komMul._kale) {
    const o = komMul;
    komMul = function () {
      const id = window._kkSav ? kmkKaleId() : '', k = S.komutan;
      if (!id || !k) return o.apply(this, arguments);
      const sv0 = k.sv; k.sv = komk().k[id].sv || 1;
      try { return o.apply(this, arguments); } finally { k.sv = sv0; }
    };
    komMul._kale = 1;
  }
  // baskın savunması ve tahmini
  ['defend0', 'savTahmin'].forEach(function (ad) {
    const o = window[ad]; if (typeof o !== 'function' || o._kale) return;
    const w = function () { return kmkKaleSav(o, this, arguments); }; w._kale = 1; window[ad] = w;
  });
})();
// birlik türü başına savunma çarpanları (oyuncu saldırısında savunanın tW/tA'sı); pv.tw / pv.ta
function kmkKaleBirlik() {
  return kmkKaleSav(function () {
    const w = {}, a = {}; for (const k in U) { try { w[k] = Math.round(tW(k) * 100) / 100; a[k] = Math.round(tA(k) * 100) / 100; } catch (e) { } }
    return { w: w, a: a };
  });
}
// saldıranın cihazında: savunanın birlik çarpanı (pv'den, sınırlı)
function kmkBW(k) { const t = window._kkBW; const v = t && +t[k]; return v > 0 ? Math.max(.5, Math.min(12, v)) : 1; }
function kmkBA(k) { const t = window._kkBA; const v = t && +t[k]; return v > 0 ? Math.max(.5, Math.min(12, v)) : 1; }
