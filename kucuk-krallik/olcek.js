/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Asker sayıları ×10 (17.293, Erdal seçti: "10 kat büyüsün", düşmanlar da ×10)
   KK_OLC (GameKingdom10.html) = 10. Kışla sınırı, komutan kapasitesi, düşman sayıları ×10; asker başı bedel, yemek/su,
   eğitim süresi, lord gücüne katkı ÷10. Savaş doğrusal olduğu için iki taraf birlikte büyüyünce sonuçlar aynı kalır.
   · Eski kayıt (S.olc yok): load() içinde kkOlcTasi(j) ordu sayılarını ×10 yapar (evde, eğitimde, revirde, seferde,
     kademeler, birlikler, NPC/lord orduları, raporlar), ruhları (val) ve asker sayaçlarını (tn, dead, kill) da ×10.
   · Firestore'a yazılan ordu sayıları eski birimde kalır (÷10, kural değişmesin, güncellenmemiş oyuncularla uyumlu):
     kkOrduYaz(A) yazarken, kkOrduOku(A) okurken. Saray garnizonu (kk_saray hp/max) de eski birimde saklanır. */
// 17.391: ilk ekranda görünmeyen resimleri açılıştan sonraya bırakan kuyruk sayfanın başında (GameKingdom10.html); eski sayfa kopyasıyla gelirse iş hemen yapılır
if (!window.kkSonra) window.kkSonra = function (f) { f(); };

const KK_OLC_U = ['inf', 'spear', 'arch', 'cav', 'cat', 'mage'];
function kkOlcX() { return typeof KK_OLC !== 'undefined' ? KK_OLC : 10; }
function kkOrduMu(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
  const ks = Object.keys(o); if (!ks.length) return false;
  let u = 0; for (const k of ks) { if (k === 'sc') continue; if (KK_OLC_U.indexOf(k) < 0) return false; if (typeof o[k] !== 'number') return false; u++; }
  return u > 0;
}
function kkOrduCarp(o, x) { for (const k of KK_OLC_U) if (typeof o[k] === 'number') o[k] = o[k] * x; return o; }
// Firestore: yaz ÷10, oku ×10 (yeni nesne döner)
function kkOrduYaz(A) { const o = {}, x = kkOlcX(); for (const k in (A || {})) { const v = +A[k] || 0; if (v > 0) o[k] = KK_OLC_U.indexOf(k) >= 0 ? Math.max(1, Math.round(v / x)) : v; } return o; }
function kkOrduOku(A) { const o = {}, x = kkOlcX(); for (const k in (A || {})) { const v = +A[k] || 0; if (v > 0) o[k] = KK_OLC_U.indexOf(k) >= 0 ? v * x : v; } return o; }
// kingdoms/{uid} belgesi okununca: ordu ×10
function kkKrDoc(x) { if (x && x.ordu && typeof x.ordu === 'object') x.ordu = kkOrduOku(x.ordu); return x; }
function kkOlcTasi(j) {
  if (!j || j.olc) return; const x = kkOlcX(); j.olc = 1;
  const gez = function (o, ad) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(function (v) { gez(v, ad); }); return; }
    if (kkOrduMu(o)) { kkOrduCarp(o, x); return; }
    for (const k in o) { if (k === 'kd' || k === 'lv' || k === 'guc') continue; gez(o[k], k); }
  };
  try { gez(j, ''); } catch (e) { console.error('olcek', e); }
  try { // kademe sayıları [K2, K3, K4]
    const kd = function (K) { if (!K || typeof K !== 'object') return; for (const k in K) if (Array.isArray(K[k])) K[k] = K[k].map(function (v) { return (+v || 0) * x; }); };
    kd(j.kd); (j.sefer || []).forEach(function (m) { kd(m && m.kd); });
    for (const k in (j.tr || {})) if (KK_OLC_U.indexOf(k) >= 0 && j.tr[k] && j.tr[k].n > 0) j.tr[k].n *= x;
    if (j.boss) { if (j.boss.hp > 0) j.boss.hp *= x; if (j.boss.max > 0) j.boss.max *= x; }
    j.val = (j.val || 0) * x;
    const st = function (o) { if (!o) return; ['tn', 'dead', 'kill'].forEach(function (k) { if (o[k] > 0) o[k] *= x; }); };
    st(j.st); st(j.dq && j.dq.b); st(j.tk && j.tk.g && j.tk.g.b);
  } catch (e) { console.error('olcek', e); }
}
