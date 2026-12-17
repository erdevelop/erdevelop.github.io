/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kale komutanı ve sefer lideri (17.301 + 17.302, Erdal: "RoK gibi: baş komutan kalksın")
   Her savaşa katılan baş komutan yok. komk().ak artık KALE KOMUTANI: kalende savunmayı yönetir (baskınlar, oyuncu saldırıları).
   Seferde (window._kahAktif dizi) komkAktif() birliğin ilk komutanını (lider) döndürür; komutansız seferde null.
   Sefer bağlamı dışında (savunma, birliksiz anlık savaşlar, arayüz) komkAktif() kale komutanıdır.
   komMul: aktif komutan yoksa yalnız karargâh donanımı + koleksiyon; varsa S.komutan.sv geçici olarak onun seviyesi.
   Savunma girişleri (defend0, savTahmin, oyuncusaldiri.js pvVeri ve yaralı payı) window._kkSav ile çalışır.
   Eski 17.301 kaydı S.komk.kk varsa ak'a taşınır. Ana betikten sonra yüklenir (oyuncusaldiri.js'ten sonra). */

function kmkKaleGoc() { try { const K = komk(); if (K.kk) { if (K.k[K.kk]) K.ak = K.kk; delete K.kk; try { komkSenk(); } catch (e) { } } } catch (e) { } }
function kmkKaleId() { try { kmkKaleGoc(); const K = komk(), id = K.ak; return id && K.k[id] && komkDef(id) ? id : ''; } catch (e) { return ''; } }
function kmkKaleSav(fn, ctx, args) { const e = window._kkSav, a = window._kahAktif; window._kkSav = 1; window._kahAktif = null; try { return fn.apply(ctx || this, args || []); } finally { window._kkSav = e; window._kahAktif = a; } }
// kart penceresindeki açıklama (yalnız kale komutanında)
function kmkKaleNot(id) {
  if (kmkKaleId() !== id) return '';
  return '<p class="eff kkDet" style="margin:8px 0 0"><small>' + kkL('🏰 <b>Kale komutanı.</b> Kalene baskın ya da oyuncu saldırısı gelince savunmayı o yönetir: genel gücü, saldırı/savunma puanı, yeteneği, ikinci yeteneği ve yetenek ağacı savunmada çalışır. Seferde ise yalnız birlikteki komutanlar çalışır; kale komutanını da birliğe koyabilirsin.', '🏰 <b>Castle commander.</b> When a raid or a player attacks your castle, they lead the defence: power, attack/defence scores, ability, second ability and talent tree work in defence. On marches only squad commanders work; you can also put the castle commander in a squad.') + '</small></p>';
}
(function () {
  if (typeof komkAktif === 'function' && !komkAktif._kale) {
    const o = komkAktif;
    komkAktif = function () {
      const A = window._kahAktif;
      if (!window._kkSav && Array.isArray(A)) { // seferde: birlik lideri
        try { const K = komk(); for (let i = 0; i < A.length; i++) { const h = A[i], id = h && h.kart, c = id && K.k[id], def = c && komkDef(id); if (def) return { id: id, c: c, def: def }; } } catch (e) { }
        return null;
      }
      kmkKaleGoc(); return o.apply(this, arguments);
    };
    komkAktif._kale = 1;
  }
  if (typeof komMul === 'function' && !komMul._kale) {
    const o = komMul;
    komMul = function () {
      const k = S.komutan; if (!k) return o.apply(this, arguments);
      const A = komkAktif();
      if (!A) { const e = k.eq || {}; return (1 + .005 * ((e.kilic || 0) + (e.zirh || 0))) * (typeof komkOzelGuc === 'function' ? komkOzelGuc() : 1) * kkExtraMul(); }
      const sv0 = k.sv; k.sv = A.c.sv || 1;
      try { return o.apply(this, arguments); } finally { k.sv = sv0; }
    };
    komMul._kale = 1;
  }
  if (typeof komLoot === 'function' && !komLoot._kale) {
    const o = komLoot;
    komLoot = function () { const k = S.komutan; if (k && !komkAktif()) { const e = k.eq || {}; return (1 + .03 * (e.sancak || 0)) * kkLootMul(); } return o.apply(this, arguments); };
    komLoot._kale = 1;
  }
  // baskın savunması ve tahmini kale komutanıyla
  ['defend0', 'savTahmin'].forEach(function (ad) {
    const o = window[ad]; if (typeof o !== 'function' || o._kale) return;
    const w = function () { return kmkKaleSav(o, this, arguments); }; w._kale = 1; window[ad] = w;
  });
  // birlik gücü (Ordu › Birlikler): komutan etkileri otkGuc içinde birlik komutanlarından hesaplanır; dışarıdaki kale komutanı karışmasın
  if (typeof otkGuc === 'function' && !otkGuc._kale) {
    const o = otkGuc;
    const w = function () { const e = window._kahAktif; window._kahAktif = []; try { return o.apply(this, arguments); } finally { window._kahAktif = e; } };
    w._kale = 1; window.otkGuc = w;
  }
  // sefer süresi: hız yeteneği seçili birliğin komutanlarından (kale komutanından değil)
  if (typeof kkSeferMul === 'function' && !kkSeferMul._kale) {
    const o = kkSeferMul;
    const w = function () { const e = window._kahAktif; if (!Array.isArray(e)) { let L = []; try { L = typeof kahSeciliList === 'function' ? kahSeciliList() : []; } catch (x) { } window._kahAktif = L; } try { return o.apply(this, arguments); } finally { window._kahAktif = e; } };
    w._kale = 1; window.kkSeferMul = w;
  }
  try { setTimeout(kmkKaleGoc, 0); } catch (e) { }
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
