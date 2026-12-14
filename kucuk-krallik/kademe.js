/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Birlik kademeleri (17.144)
   Ordu › Askerler'de "Asker kademeleri" kartı. Her birlikte 4 kademe: K1 (eğitilen), K2, K3, K4.
   · Kademe kışla seviyesiyle açılır: K2 kışla Sv 10, K3 Sv 20, K4 Sv 30.
   · Terfi: askerler bir üst kademeye kaynakla geçer (anında). Bedel, asker başına eğitim bedelinin ×5 / ×10 / ×18'i
     (eğitim bedeli çağla zaten artar): birikmiş kaynağa anlamlı bir harcama yeri.
   · Güç: kademe başına vuruş ve can ×1 / ×1,15 / ×1,32 / ×1,52. Birliğin savaştaki çarpanı sahip olunan askerlerin
     kademe ortalamasıdır; kkYetW / kkYetA sarılır, böylece savaş, tahmin ve güç hesabı kendiliğinden uyar.
   · Sayım: S.kd[k] = [K2, K3, K4] asker sayısı; K1 = sahip olunan − bunlar. Sahip olunan = evde + seferde + revirde.
     Asker ölünce (sahip olunan azalınca) kademeler aynı oranda azalır (S.kdT son sayım). Yeni eğitilenler K1 başlar.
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
  save(); render(); kdmCiz(true);
}
var kdmAdet = {};
function kdmBedelYaz(b, n) { return Object.keys(b).filter(function (r) { return b[r] > 0; }).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(b[r] * n); }).join(' '); }
function kdmHtml() {
  let h = '<div class="top"><h3>' + kartIk('kademe', '⬆️') + ' ' + kkL('Asker kademeleri', 'Troop tiers') + '</h3></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Kışla Sv 10, 20 ve 30’da yeni kademe açılır. Terfi eden asker daha sert vurur ve daha dayanıklıdır (K2 ×1,15 · K3 ×1,32 · K4 ×1,52). Yeni eğitilen asker K1 başlar.', 'Barracks Lv 10, 20 and 30 unlock a new tier. Promoted soldiers hit harder and last longer (K2 ×1.15 · K3 ×1.32 · K4 ×1.52). Newly trained soldiers start at K1.') + '</small></p>';
  h += kdmBirlikler().map(function (k) {
    const own = kdmSahip(k), a = kdmSay(k), n1 = Math.max(0, own - a[0] - a[1] - a[2]), en = kdmAcikEn(k), say = [n1, a[0], a[1], a[2]];
    const cp = kdmCarpan(k), bon = Math.round((cp - 1) * 100);
    let r = '<div class="kdmr"><div class="kdmu"><b>' + kkT(U[k].n) + '</b><small>' + fmt(own) + kkL(' asker', ' soldiers') + (bon > 0 ? ' · ⚔️ +%' + bon : '') + '</small></div><div class="kdmk">';
    r += say.map(function (n, i) { return '<span class="kdmt' + (i > en ? ' kil' : '') + (n > 0 ? ' var' : '') + '" title="' + (i > en ? kkL('Kışla Sv ' + KDM_ESIK[i], 'Barracks Lv ' + KDM_ESIK[i]) : '') + '">' + KDM_AD[i] + ' <b>' + (i > en ? '🔒' : fmt(n)) + '</b></span>'; }).join('') + '</div>';
    // en düşük kademeden, açık bir üst kademeye terfi
    let t = -1; for (let i = 0; i < en; i++) if (say[i] > 0) { t = i; break; }
    if (en === 0) r += '<p class="kdmn">🔒 ' + kkL('K2 için ' + kkT(D[k] ? D[k].n : U[k].n) + ' Sv ' + KDM_ESIK[1] + ' (şimdi Sv ' + (S.lv[k] || 0) + ')', 'K2 needs ' + kkT(D[k] ? D[k].n : U[k].n) + ' Lv ' + KDM_ESIK[1] + ' (now Lv ' + (S.lv[k] || 0) + ')') + '</p>';
    else if (t >= 0) {
      const mx = kdmEnCok(k, t), ad = kdmAdet[k] || 0, n = ad > 0 ? Math.min(ad, Math.max(1, mx)) : Math.max(1, mx), b = kdmBedel(k, t);
      r += '<div class="kdmf"><span class="btns" style="gap:4px">' + [10, 100, 0].map(function (x) { return '<button class="sm g' + ((kdmAdet[k] || 0) === x ? ' on' : '') + '" data-kdma="' + k + ':' + x + '">' + (x ? '×' + x : kkL('En çok', 'Max')) + '</button>'; }).join('') + '</span>';
      r += '<button class="sm" data-kdmt="' + k + ':' + t + ':' + n + '"' + (mx < 1 ? ' disabled' : '') + '>⬆️ ' + KDM_AD[t] + '→' + KDM_AD[t + 1] + ' ×' + fmt(n) + '</button></div>';
      r += '<p class="kdmn">' + kdmBedelYaz(b, n) + (mx < 1 ? ' · ' + kkL('kaynak yetmiyor', 'not enough resources') : '') + '</p>';
    } else if (own > 0) r += '<p class="kdmn">✅ ' + kkL('Bütün askerler açık en üst kademede', 'All soldiers are at the highest open tier') + (en < 3 ? kkL(' · K' + (en + 2) + ' için kışla Sv ' + KDM_ESIK[en + 1], ' · K' + (en + 2) + ' needs barracks Lv ' + KDM_ESIK[en + 1]) : '') + '</p>';
    return r + '</div>';
  }).join('');
  return h;
}
function kdmCiz(zorla) {
  const el = $('kdmv'); if (!el) return;
  const gizle = !Object.keys(U).some(function (k) { return (S.lv[k] || 0) > 0; }); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('kdmv', kdmHtml(), true);
}
function kdmSar() {
  if (typeof kkYetW === 'function' && !kkYetW._kdm) { const w = kkYetW; kkYetW = function (u) { return w.apply(this, arguments) * kdmCarpan(u); }; kkYetW._kdm = 1; for (const p in w) if (p.charAt(0) === '_') kkYetW[p] = w[p]; }
  if (typeof kkYetA === 'function' && !kkYetA._kdm) { const w = kkYetA; kkYetA = function (u) { return w.apply(this, arguments) * kdmCarpan(u); }; kkYetA._kdm = 1; for (const p in w) if (p.charAt(0) === '_') kkYetA[p] = w[p]; }
}
function kdmInit() {
  kdmSar(); kdmSeferSar(); // tczInit (teçhizat sarmalı) bundan önce çalışır; kademe çarpanı en dışta
  try { if (typeof ALTS !== 'undefined' && ALTS.o && ALTS.o.id) ALTS.o.id.kdmv = 'bir'; } catch (e) { }
  const st = document.createElement('style');
  st.textContent = '#kdmv .kdmr{padding:7px 0;border-top:1px solid var(--line)}#kdmv .kdmu{display:flex;justify-content:space-between;align-items:baseline;gap:8px}#kdmv .kdmu small{color:var(--mute);font-size:12px}#kdmv .kdmk{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:5px 0}#kdmv .kdmt{font-size:12px;text-align:center;padding:4px 2px;border-radius:8px;border:1px solid var(--line);color:var(--mute)}#kdmv .kdmt.var{color:var(--ink);border-color:var(--acc)}#kdmv .kdmt.kil{opacity:.5}#kdmv .kdmf{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap}#kdmv .kdmf .on{border-color:var(--acc)}#kdmv .kdmn{margin:4px 0 0;font-size:12px;color:var(--mute)}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('kdmv', function () { return $('army'); }, function (y, a) { y.after(a); }, function (b) {
      if (b.dataset.kdma) { const p = b.dataset.kdma.split(':'); kdmAdet[p[0]] = +p[1]; }
      else if (b.dataset.kdmt) { const p = b.dataset.kdmt.split(':'); return kdmTerfi(p[0], +p[1], +p[2]); }
      if (typeof sfx === 'function') sfx('tap'); kdmCiz(true);
    }, kdmCiz, 0);
  }, 500);
  setInterval(function () { try { kdmAyir(); kdmNorm(); kdmCiz(false); } catch (e) { } }, 2000);
}
