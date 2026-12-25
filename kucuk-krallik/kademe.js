/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Birlik kademeleri (17.144)
   Ordu › Askerler: kademe kutuları (askersayfa.js, 17.374) + Terfi penceresi (17.204). Her birlikte 4 kademe: K1, K2, K3, K4.
   · Kademe kışla seviyesiyle açılır: K2 kışla Sv 10, K3 Sv 20, K4 Sv 30.
   · Terfi: askerler bir üst kademeye kaynakla geçer (anında). Bedel, asker başına eğitim bedelinin ×5 / ×10 / ×18'i
     (eğitim bedeli çağla zaten artar): birikmiş kaynağa anlamlı bir harcama yeri.
   · Güç: kademe başına vuruş ve can ×1 / ×1,15 / ×1,32 / ×1,52. Birliğin savaştaki çarpanı sahip olunan askerlerin
     kademe ortalamasıdır; kkYetW / kkYetA sarılır, böylece savaş, tahmin ve güç hesabı kendiliğinden uyar.
   · Sayım: S.kd[k] = [K2, K3, K4] asker sayısı; K1 = sahip olunan − bunlar. Sahip olunan = evde + seferde + revirde.
     Asker ölünce (sahip olunan azalınca) kademeler aynı oranda azalır (S.kdT son sayım). Yeni eğitilenler seçilen kademede başlar (kdmBitti, 17.374).
   · 17.186 "Önce üst kademe": Birlik I–V penceresinde asker türü başına anahtar (S.takim[i].kd[k] = 1). O birlikle çıkan
     seferde (m.tk) askerler en yüksek kademeden ayrılır: m.kd[k] = [K2, K3, K4] (kdmAyir, boştaki kademelerden K4 → K2).
     O seferin savaşında çarpan bu dağılımdan; evdekiler, savunma ve öbür seferler ayrılmayan kademelerin ortalamasıyla vurur.
     Kayıplar o seferin kademelerinden oranla düşer (ölenler S.kd'den de silinir, revire gidenler boştaki havuza döner).
   Yalnızca tanımlar; kdmInit icerikInit içinden çağrılır. */

const KDM_ESIK = [0, 10, 20, 30], KDM_GUC = [1, 1.15, 1.32, 1.52], KDM_BEDEL = [0, 5, 10, 18];
const KDM_AD = ['K1', 'K2', 'K3', 'K4'];
function kdmBirlikler() { return Object.keys(U).filter(function (k) { return k !== 'sc'; }); }
function kdmVeri() { if (!S.kd || typeof S.kd !== 'object') S.kd = {}; if (!S.kdT || typeof S.kdT !== 'object') S.kdT = {}; return S.kd; }
function kdmSahip(k) {
  const ev = window._kkEvAr || S.ar; let n = ev[k] || 0;
  (S.sefer || []).forEach(function (m) { n += (m.A && m.A[k]) || 0; });
  n += Math.floor((S.revir && S.revir[k]) || 0);
  return Math.max(0, Math.floor(n));
}
function kdmSay(k) { const K = kdmVeri(), a = K[k] || [0, 0, 0]; return [0, 1, 2].map(function (i) { return Math.max(0, Math.floor(a[i] || 0)); }); }
// ölen askerleri kademelere oranla böl; sefer çözülürken (S.ar geçici) dokunma
function kdmNorm() {
  if (typeof S === 'undefined' || !S || !S.ar || window._kkEvAr) return;
  const K = kdmVeri(); let deg = false;
  kdmBirlikler().forEach(function (k) {
    const own = kdmSahip(k), a = kdmSay(k), ust = a[0] + a[1] + a[2], T = S.kdT[k];
    if (ust > 0 && T != null && own < T) { const f = T > 0 ? own / T : 0; for (let i = 0; i < 3; i++) a[i] = Math.floor(a[i] * f); deg = true; }
    let fazla = a[0] + a[1] + a[2] - own; for (let i = 0; i < 3 && fazla > 0; i++) { const d = Math.min(a[i], fazla); a[i] -= d; fazla -= d; deg = deg || d > 0; }
    if (a[0] + a[1] + a[2] > 0) K[k] = a; else delete K[k];
    if (S.kdT[k] !== own) S.kdT[k] = own;
  });
  _kdmC = { t: 0 };
  return deg;
}
let _kdmC = { t: 0 };
function kdmOrt(n, a) { if (!(n > 0) || !(a[0] + a[1] + a[2] > 0)) return 1; const n1 = Math.max(0, n - a[0] - a[1] - a[2]); return (n1 + a[0] * KDM_GUC[1] + a[1] * KDM_GUC[2] + a[2] * KDM_GUC[3]) / Math.max(n, n1 + a[0] + a[1] + a[2]); }
/* ---------- 17.186: önce üst kademe (birlik seferine kademe ayırma) ---------- */
// m dışındaki seferlerin ayırdığı kademeler ve asker sayısı
function kdmAyrilan(k, haric) {
  const r = [0, 0, 0]; let n = 0;
  (S.sefer || []).forEach(function (m) { if (m === haric || !m.kd || !m.kd[k]) return; for (let i = 0; i < 3; i++) r[i] += m.kd[k][i] || 0; n += (m.A && m.A[k]) || 0; });
  return { r: r, n: n };
}
// boştaki kademeler (ayrılmamış): [K2, K3, K4]
function kdmBos(k, haric) { const a = kdmSay(k), y = kdmAyrilan(k, haric); return [0, 1, 2].map(function (i) { return Math.max(0, a[i] - y.r[i]); }); }
// n asker için en üstten kademe planı
function kdmPlan(k, n, haric) { const b = kdmBos(k, haric), o = [0, 0, 0]; let kal = Math.max(0, Math.floor(n || 0)); for (let i = 2; i >= 0 && kal > 0; i--) { const d = Math.min(b[i], kal); o[i] = d; kal -= d; } return o; }
function kdmAnahtar(i) { try { const t = S.takim && S.takim[i]; return (t && t.kd) || null; } catch (e) { return null; } }
// birlikle çıkan seferlere kademe ayır (bir kez, yola çıkınca)
function kdmAyir() {
  (S.sefer || []).forEach(function (m) {
    if (m.kd || m.tk == null || !m.A) return; const K = kdmAnahtar(m.tk); m.kd = {};
    if (!K) return;
    for (const k in K) if (K[k] && (m.A[k] || 0) > 0) { const p = kdmPlan(k, m.A[k], m); if (p[0] + p[1] + p[2] > 0) m.kd[k] = p; }
  });
}
// birliğin kademe ortalaması (savaş çarpanı). Ayrılmış kademeli seferin savaşında o seferin dağılımı, başka her yerde boştakilerin ortalaması.
function kdmCarpan(k) {
  if (!U[k] || k === 'sc') return 1;
  const M = window._kdmM; if (M && M.kd && M.kd[k]) return kdmOrt((M.A && M.A[k]) || 0, M.kd[k]);
  const now = Date.now(); if (now - _kdmC.t > 500) _kdmC = { t: now };
  if (k in _kdmC) return _kdmC[k];
  const own = kdmSahip(k), y = kdmAyrilan(k, null), a = kdmSay(k).map(function (x, i) { return Math.max(0, x - y.r[i]); });
  const v = kdmOrt(Math.max(0, own - y.n), a);
  _kdmC[k] = v; return v;
}
// 17.337: sefer kaydı olmayan savaşta (oyuncuya saldırı) ölenler, savaşa giden kademelerden düşer.
// kd: savaşa giden plan, n0 → n1: giden ve sağ dönen, olu: ölen (revire gitmeyen). S.ar ve S.revir güncellendikten sonra çağrılır.
function kdmOlenDus(k, kd, n0, n1, olu) {
  if (!kd || !(n0 > n1)) return;
  const KD = kdmVeri(), kay = n0 - n1, a = kdmSay(k);
  for (let i = 0; i < 3; i++) { const v = kd[i] || 0, d = v - Math.floor(v * n1 / n0); a[i] = Math.max(0, a[i] - Math.round(d * Math.min(1, olu / kay))); }
  if (a[0] + a[1] + a[2] > 0) KD[k] = a; else delete KD[k];
  S.kdT[k] = kdmSahip(k); _kdmC = { t: 0 };
}
// sefer çözülürken o seferin kademeleri; kayıplar o kademelerden düşer
function kdmSeferSar() {
  if (typeof seferCoz !== 'function' || seferCoz._kdm) return;
  const o = seferCoz;
  seferCoz = function (m) {
    try { kdmAyir(); } catch (e) { }
    const ozel = m && m.kd && Object.keys(m.kd).length; if (!ozel) return o.apply(this, arguments);
    const n0 = {}, own0 = {}; for (const k in m.kd) { n0[k] = (m.A && m.A[k]) || 0; own0[k] = kdmSahip(k); }
    const eski = window._kdmM; window._kdmM = m; _kdmC = { t: 0 };
    try { return o.apply(this, arguments); }
    finally {
      window._kdmM = eski; _kdmC = { t: 0 };
      try {
        const KD = kdmVeri();
        for (const k in m.kd) {
          const n1 = Math.max(0, (m.A && m.A[k]) || 0), kay = n0[k] - n1; if (!(kay > 0)) continue;
          const own1 = kdmSahip(k), olu = Math.max(0, own0[k] - own1), f = n0[k] > 0 ? n1 / n0[k] : 0, a = kdmSay(k);
          for (let i = 0; i < 3; i++) { const v = m.kd[k][i] || 0, kal = Math.floor(v * f), d = v - kal; m.kd[k][i] = kal; a[i] = Math.max(0, a[i] - Math.round(d * Math.min(1, olu / kay))); }
          if (a[0] + a[1] + a[2] > 0) KD[k] = a; else delete KD[k];
          S.kdT[k] = own1; // kdmNorm ölenleri bir daha bölmesin
          if (!(m.kd[k][0] + m.kd[k][1] + m.kd[k][2] > 0)) delete m.kd[k];
        }
      } catch (e) { }
    }
  };
  seferCoz._kdm = 1;
}
function kdmAcikEn(k) { const L = S.lv[k] || 0; let t = 0; for (let i = 1; i < 4; i++) if (L >= KDM_ESIK[i]) t = i; return t; }
// t kademesinden t+1'e bir askerin bedeli
function kdmBedel(k, t) { const c = U[k].c, m = KDM_BEDEL[t + 1], o = {}; for (const r in c) o[r] = Math.round(c[r] * m); return o; }
/* ---------- 17.374: istenen kademede doğrudan eğitim (Erdal: "isteyen istediği seviye asker bassın") ----------
   · Bedel = K1 eğitimi + o kademeye kadarki terfiler: ×1 / ×6 / ×16 / ×34. Süre K1 ile aynı (terfi zaten anında), denge değişmez.
   · Eğitim sırası S.tr[k].kd = [{t, n}, …] ilk giren ilk çıkar; kd yoksa (eski kayıt) hepsi K1. Biten askerler kdmBitti ile S.kd'ye yazılır.
   · Seçili kademe S.kdE[k] (Askerler sayfası, kışla penceresi ve İş sırası hızlı eğitimi aynı seçimi kullanır). */
function kdmEgitX(t) { let x = 1; for (let i = 1; i <= t; i++) x += KDM_BEDEL[i]; return x; }
function kdmSecT(k) { const t = (S.kdE && S.kdE[k]) || 0; return Math.max(0, Math.min(t, kdmAcikEn(k))); }
function kdmSecYaz(k, t) { if (t > kdmAcikEn(k)) return false; if (!S.kdE || typeof S.kdE !== 'object') S.kdE = {}; if (t > 0) S.kdE[k] = t; else delete S.kdE[k]; save(); return true; }
// sıraya n asker eklendikten sonra çağrılır
function kdmSiraEk(k, n, t) {
  const q = S.tr[k]; if (!q) return; t = t || 0;
  if (!Array.isArray(q.kd)) { if (!(t > 0)) return; q.kd = q.n > n ? [{ t: 0, n: q.n - n }] : []; }
  const s = q.kd[q.kd.length - 1]; if (s && s.t === t) s.n += n; else q.kd.push({ t: t, n: n });
}
// sıradaki kademe sayıları [K1, K2, K3, K4]
function kdmSira(k) { const q = S.tr && S.tr[k], o = [0, 0, 0, 0]; if (!q) return o; let u = 0; (q.kd || []).forEach(function (s) { o[s.t] += s.n; u += s.n; }); o[0] += Math.max(0, q.n - u); return o; }
// n asker eğitimden çıktı (S.ar'a eklendi, q.n henüz düşmedi)
function kdmBitti(k, n) {
  if (!U[k] || k === 'sc') return; const q = S.tr[k]; if (!q) return;
  if (S.kdT && S.kdT[k] != null) S.kdT[k] += n; // yeni gelenler, aradaki ölümleri kdmNorm'dan gizlemesin
  if (!Array.isArray(q.kd)) return;
  let kal = n; const a = kdmSay(k), K = kdmVeri();
  while (kal > 0 && q.kd.length) { const s = q.kd[0], d = Math.min(s.n, kal); if (s.t > 0) a[s.t - 1] += d; s.n -= d; kal -= d; if (!(s.n > 0)) q.kd.shift(); }
  if (a[0] + a[1] + a[2] > 0) K[k] = a;
  _kdmC = { t: 0 };
}
function kdmKac(k, t) { const own = kdmSahip(k), a = kdmSay(k); return t === 0 ? Math.max(0, own - a[0] - a[1] - a[2]) : a[t - 1]; }
function kdmEnCok(k, t) {
  let n = kdmKac(k, t); const b = kdmBedel(k, t);
  for (const r in b) if (b[r] > 0) n = Math.min(n, Math.floor((S[r] || 0) / b[r]));
  return Math.max(0, n);
}
function kdmTerfi(k, t, n) {
  kdmNorm();
  if (t + 1 > kdmAcikEn(k)) return toast(kkL('K' + (t + 2) + ' için kışla Sv ' + KDM_ESIK[t + 1] + ' gerekir', 'K' + (t + 2) + ' needs barracks Lv ' + KDM_ESIK[t + 1]));
  n = Math.min(n, kdmEnCok(k, t)); if (n < 1) return toast(kkL('Yeterli asker ya da kaynak yok', 'Not enough soldiers or resources'));
  const b = kdmBedel(k, t); for (const r in b) S[r] = (S[r] || 0) - b[r] * n;
  const K = kdmVeri(), a = kdmSay(k); if (t > 0) a[t - 1] -= n; a[t] += n; K[k] = a;
  S.st.kdm = (S.st.kdm || 0) + n; _kdmC = { t: 0 };
  toast('⬆️ ' + fmt(n) + ' ' + kkT(U[k].n) + ' → ' + KDM_AD[t + 1]); if (typeof sfx === 'function') sfx('win');
  save(); render(); kdmCiz(true); if (_kdmPk === k && kdmPAcik()) kdmPAc(k);
}
var kdmAdet = {}, _kdmPk = null, _kdmPt = {};
/* 17.204: kademe asker kartında (Erdal'ın seçimi A). Alttaki ayrı "Asker kademeleri" kartı kalktı:
   Askerler sayfasında K1–K4 kutuları (askersayfa.js), "⬆️ Terfi" düğmesi küçük pencere açar
   (kademe tablosu, hangi kademeden terfi, kaç asker, bedel, güç önce → sonra). Kademe resimleri birim/<tür>-k1..k4.webp,
   yoksa birim/<tür>-k.webp görünür. */
const KDM_RENK = ['#8d8270', '#5fa04a', '#3f86d1', '#c79a2c'];
function kdmBedelYaz(b, n) { return Object.keys(b).filter(function (r) { return b[r] > 0; }).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(b[r] * n); }).join(' '); }
function kdmDag(k) { const own = kdmSahip(k), a = kdmSay(k); return [Math.max(0, own - a[0] - a[1] - a[2]), a[0], a[1], a[2]]; }
function kdmOrtSay(say) { const n = say[0] + say[1] + say[2] + say[3]; if (!(n > 0)) return 1; return (say[0] * KDM_GUC[0] + say[1] * KDM_GUC[1] + say[2] * KDM_GUC[2] + say[3] * KDM_GUC[3]) / n; }
function kdmYuz(x) { return Math.round((x - 1) * 100); }
function kdmX(x) { return '×' + x.toFixed(2).replace('.', kkL(',', '.')); }
function kdmResim(k, i) { return '<img class="kdmIm" src="kucuk-krallik/birim/' + k + '-k' + (i + 1) + '.webp" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'kucuk-krallik/birim/' + k + '-k.webp\'">'; }
function kdmPAcik() { const m = $('kkM'); return !!(m && !m.classList.contains('hide') && m.querySelector('#kdmP')); }
function kdmPHtml(k) {
  const say = kdmDag(k), en = kdmAcikEn(k), own = say[0] + say[1] + say[2] + say[3], ort = kdmOrtSay(say);
  const ad = kkT(D[k] ? D[k].n : U[k].n);
  let h = '<div id="kdmP"><p class="eff kdmA">' + kkL('Terfi eden asker daha sert vurur ve daha dayanıklıdır. Askeri doğrudan açık bir kademede de eğitebilirsin. Kademeler ' + kkEsc(ad) + ' Sv 10, 20 ve 30’da açılır.', 'Promoted soldiers hit harder and last longer. You can also train soldiers directly at any open tier. Tiers open at ' + kkEsc(ad) + ' Lv 10, 20 and 30.') + '</p>';
  h += '<div class="kdmLad"><span class="h">' + kkL('Kademe', 'Tier') + '</span><span class="h">' + kkL('Güç (vuruş ve can)', 'Power (attack and health)') + '</span><span class="h">' + kkL('Asker', 'Soldiers') + '</span>';
  say.forEach(function (n, i) { const kil = i > en; h += '<span class="' + (kil ? 'kil' : '') + '">' + kdmResim(k, i) + '<em style="background:' + KDM_RENK[i] + '">' + KDM_AD[i] + '</em></span><span class="' + (kil ? 'kil' : '') + '">' + kdmX(KDM_GUC[i]) + (i ? ' <small>+%' + kdmYuz(KDM_GUC[i]) + '</small>' : '') + '</span><span>' + (kil ? '<small>🔒 Sv ' + KDM_ESIK[i] + '</small>' : '<b>' + fmt(n) + '</b>') + '</span>'; });
  h += '</div><p class="kdmOrt">' + kkL('Ortalama: ', 'Average: ') + '<b>' + kdmX(ort) + '</b> · ' + fmt(own) + kkL(' asker', ' soldiers') + '</p>';
  if (en === 0) h += '<p class="kdmn">🔒 ' + kkL('K2 için ' + kkEsc(ad) + ' Sv ' + KDM_ESIK[1] + ' gerekir (şimdi Sv ' + (S.lv[k] || 0) + ').', 'K2 needs ' + kkEsc(ad) + ' Lv ' + KDM_ESIK[1] + ' (now Lv ' + (S.lv[k] || 0) + ').') + '</p>';
  else {
    const L = []; for (let i = 0; i < en; i++) L.push(i);
    let t = _kdmPt[k]; if (!(t >= 0 && t < en && say[t] > 0)) { t = L.find(function (i) { return say[i] > 0; }); if (t == null) t = -1; _kdmPt[k] = t; }
    if (t < 0) h += '<p class="kdmn">✅ ' + kkL('Bütün askerler açık en üst kademede', 'All soldiers are at the highest open tier') + (en < 3 ? kkL(' · K' + (en + 2) + ' için ' + kkEsc(ad) + ' Sv ' + KDM_ESIK[en + 1], ' · K' + (en + 2) + ' needs ' + kkEsc(ad) + ' Lv ' + KDM_ESIK[en + 1]) : '') + '</p>';
    else {
      h += '<div class="kdmSec">' + L.map(function (i) { return '<button class="sm g' + (i === t ? ' on' : '') + '" data-kdpt="' + i + '"' + (say[i] > 0 ? '' : ' disabled') + '>' + KDM_AD[i] + ' → ' + KDM_AD[i + 1] + '</button>'; }).join('') + '</div>';
      const mx = kdmEnCok(k, t), sec = kdmAdet[k] || 0, n = sec > 0 ? Math.min(sec, Math.max(1, mx)) : Math.max(1, mx), b = kdmBedel(k, t);
      h += '<div class="kdmSec">' + [10, 100, 0].map(function (x) { return '<button class="sm g' + (sec === x ? ' on' : '') + '" data-kdma="' + x + '">' + (x ? '×' + x : kkL('En çok', 'Max') + ' (' + fmt(mx) + ')') + '</button>'; }).join('') + '</div>';
      const s2 = say.slice(); const m = Math.min(n, say[t]); s2[t] -= m; s2[t + 1] += m;
      h += '<div class="kdmOz">' + kkL('Bedel: ', 'Cost: ') + kdmBedelYaz(b, n) + '<br>' + kkL('Ortalama güç: ', 'Average power: ') + '<b>+%' + kdmYuz(ort) + ' → +%' + kdmYuz(kdmOrtSay(s2)) + '</b>' + (mx < 1 ? '<br><span class="eks">' + kkL('Kaynak ya da asker yetmiyor', 'Not enough resources or soldiers') + '</span>' : '') + '</div>';
      h += '<button class="kdmBig" data-kdmt="' + k + ':' + t + ':' + n + '"' + (mx < 1 ? ' disabled' : '') + '>⬆️ ' + kkL(fmt(n) + ' askeri ' + KDM_AD[t + 1] + ' yap', 'Promote ' + fmt(n) + ' to ' + KDM_AD[t + 1]) + '</button>';
    }
  }
  return h + '<div class="btns bdb"><button class="sm g" data-mx="1">' + kkL('Kapat', 'Close') + '</button></div></div>';
}
function kdmPAc(k) {
  if (!U[k]) return; _kdmPk = k;
  kdmNorm();
  const m = kkMAc('⬆️ ' + kkEsc(kkT(U[k].n)) + ' · ' + kkL('Kademe', 'Tiers'), kdmPHtml(k), function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.kdpt != null) { _kdmPt[k] = +b.dataset.kdpt; }
    else if (b.dataset.kdma != null) { kdmAdet[k] = +b.dataset.kdma; }
    else if (b.dataset.kdmt) { const p = b.dataset.kdmt.split(':'); return kdmTerfi(p[0], +p[1], +p[2]); }
    else return;
    if (typeof sfx === 'function') sfx('tap'); kdmPAc(k);
  });
  if (m) m.querySelector('.kkmk').classList.add('kdmMk');
}
function kdmCiz() { try { asCiz(); } catch (e) { } } // Askerler sayfası (askersayfa.js)
function kdmSar() {
  if (typeof kkYetW === 'function' && !kkYetW._kdm) { const w = kkYetW; kkYetW = function (u) { return w.apply(this, arguments) * kdmCarpan(u); }; kkYetW._kdm = 1; for (const p in w) if (p.charAt(0) === '_') kkYetW[p] = w[p]; }
  if (typeof kkYetA === 'function' && !kkYetA._kdm) { const w = kkYetA; kkYetA = function (u) { return w.apply(this, arguments) * kdmCarpan(u); }; kkYetA._kdm = 1; for (const p in w) if (p.charAt(0) === '_') kkYetA[p] = w[p]; }
}
function kdmInit() {
  kdmSar(); kdmSeferSar(); // tczInit (teçhizat sarmalı) bundan önce çalışır; kademe çarpanı en dışta
  const st = document.createElement('style');
  st.textContent = '.kdmMk .kdmA{margin:0 0 6px;font-size:12.5px}.kdmLad{display:grid;grid-template-columns:auto 1fr auto;gap:5px 10px;align-items:center;font-size:13px}.kdmLad .h{color:var(--mute);font-size:11px}.kdmLad .kil{opacity:.45}.kdmLad small{color:var(--mute)}' +
    '.kdmLad span:first-child,.kdmLad>span:nth-child(3n+1){display:flex;align-items:center;gap:6px}.kdmLad .kdmIm{width:40px;height:40px;object-fit:contain}.kdmLad em{font-style:normal;color:#fff;font-weight:700;font-size:12px;border-radius:6px;padding:1px 6px}' +
    '.kdmOrt{margin:6px 0;font-size:12.5px;color:var(--mute)}.kdmOrt b{color:var(--ink)}.kdmSec{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.kdmSec .on{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}' +
    '.kdmOz{border:1px solid rgba(95,160,74,.45);background:rgba(95,160,74,.10);border-radius:10px;padding:7px 10px;font-size:13px;margin:8px 0}.kdmOz b{color:#5fa04a}.kdmOz .eks{color:#c0573f}.kdmBig{width:100%;padding:10px;font-size:15px;margin-top:2px}.kdmMk .kdmn{font-size:13px;color:var(--mute)}.kdmMk .bdb{margin-top:8px}';
  document.head.appendChild(st);
  // Terfi düğmesi: ordunun eğit dinleyicisinden önce yakala (data-u yok, eğitim sanılmasın)
  setTimeout(function () {
    const a = $('army'); if (!a) return;
    a.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button[data-kdmp]'); if (!b) return; e.stopImmediatePropagation(); e.stopPropagation(); if (typeof sfx === 'function') sfx('tap'); kdmPAc(b.dataset.kdmp); }, true);
    kdmCiz();
  }, 500);
  setInterval(function () { try { kdmAyir(); kdmNorm(); kdmCiz(); } catch (e) { } }, 2000);
}
