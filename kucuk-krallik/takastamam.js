/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Takasla yükselt (17.396)
   Yükseltme yalnız odun, taş ya da demir eksik diye duruyorsa, elde bol olan kaynak Tüccar'ın o anki oranıyla takas edilir ve iş tek
   dokunuşla başlar. Altın hiç kullanılmaz; eksik altınsa ya da iş başka bir nedenle kapalıysa (çağ, meşgul, depo sınırı) çıkmaz.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */
const TT_K = ['w', 's', 'i'];
// k işinin eksiğini kapatan takaslar: [{g: verilen, r: alınan, v: verilen miktar, a: alınan miktar}] ya da null
function ttPlan(k) {
  try {
    if (!D[k] || (S.lv.trader || 0) < 1 || S.up[k]) return null;
    if ((D[k].lock && stg(S.lv) < D[k].lock) || (D[k].req && !S.lv[D[k].req]) || (typeof arsKilit === 'function' && arsKilit(k))) return null;
    if (kkSinirda(k) || (k === 'main' && kkAnaKapi()) || (typeof kkSlotDolu === 'function' && kkSlotDolu(k))) return null;
    const c = cost(k, S.lv[k] || 0), sinir = cap(S.lv);
    if ((S.g || 0) < (c.g || 0)) return null;
    const eksik = TT_K.filter(function (r) { return (S[r] || 0) < (c[r] || 0); });
    if (!eksik.length || eksik.some(function (r) { return c[r] > sinir; })) return null;
    const or = trate(S.lv.trader), deg = function (r) { return VAL[r] * mkt(r); };
    const bol = TT_K.filter(function (r) { return eksik.indexOf(r) < 0; }).map(function (r) { return { r: r, n: Math.floor((S[r] || 0) - (c[r] || 0)) }; });
    const P = [];
    for (let j = 0; j < eksik.length; j++) {
      const r = eksik[j]; let ist = Math.ceil(c[r] - (S[r] || 0));
      bol.sort(function (a, b) { return b.n * deg(b.r) - a.n * deg(a.r); }); // en bol olandan başla
      for (let i = 0; i < bol.length && ist > 0; i++) {
        const o = bol[i], q = deg(o.r) / deg(r) * or; let v = Math.ceil(ist / q), a = ist;
        if (v > o.n) { v = o.n; a = Math.floor(v * q); }
        if (v < 1 || a < 1) continue;
        o.n -= v; ist -= a; P.push({ g: o.r, r: r, v: v, a: a });
      }
      if (ist > 0) return null;
    }
    return P;
  } catch (e) { return null; }
}
function ttMetin(P) { return P.map(function (p) { return '<i class="ic ' + p.g + '"></i>' + fmt(p.v) + ' → <i class="ic ' + p.r + '"></i>' + fmt(p.a); }).join(' · '); }
function ttYap(k) {
  const P = ttPlan(k); if (!P) return false;
  P.forEach(function (p) { S[p.g] -= p.v; S[p.r] = (S[p.r] || 0) + p.a; S.st.tc = (S.st.tc || 0) + 1; });
  upgrade(k); // kaydı ve çizimi kendi yapar
  if (!S.up[k]) { save(); render(); return false; }
  const rn = { w: ['odun', 'wood'], s: ['taş', 'stone'], i: ['demir', 'iron'] };
  toast('🔁 ' + P.map(function (p) { return fmt(p.v) + ' ' + kkL(rn[p.g][0], rn[p.g][1]) + ' → ' + fmt(p.a) + ' ' + kkL(rn[p.r][0], rn[p.r][1]); }).join(' · '));
  try { sfx('build'); } catch (e) { }
  return true;
}
function ttDugme(k) { return '<button type="button" class="bdUp ttB" data-tt="' + k + '">🔁 ' + kkL('Takasla ', 'Trade and ') + (S.lv[k] ? kkL('yükselt', 'upgrade') : D[k].req ? kkL('araştır', 'research') : kkL('inşa et', 'build')) + '</button>'; }
// w penceresinin ya da kartının altına takas satırı: plan yoksa boş kalır
function ttCiz(w, k) {
  let t = w.querySelector('.arsPt'); if (!t) { t = document.createElement('div'); t.className = 'arsPt'; w.appendChild(t); }
  const P = ttPlan(k), h = P ? '<div class="ttS"><span>🔁 ' + kkL('Eksiği takasla', 'Trade for the rest') + '</span><b>' + ttMetin(P) + '</b>' + ttDugme(k) + '</div>' : ''; if (t._h !== h) { t._h = h; t.innerHTML = h; }
}
function ttKartlar() { ['tatk', 'tdef'].forEach(function (k) { const c = $('c-' + k); if (c && c.offsetParent) ttCiz(c, k); }); }
function ttInit() {
  setInterval(function () { try { ttKartlar(); } catch (e) { } }, 1000);
  const st = document.createElement('style');
  st.textContent = '.ttB{background:linear-gradient(#4d7f8f,#2f5d6c)!important;color:#fff!important}#bdM .bdb>.ttB{white-space:normal;line-height:1.15}.ttS{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px;font-size:12.5px}.ttS b{font-weight:700}.ttS button{margin:0;flex:1 1 100%}.arsPt:empty{display:none}.arsPt{margin-top:8px;order:99;flex:1 1 100%}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-tt]'); if (!b) return; e.stopPropagation(); e.preventDefault();
    ttYap(b.dataset.tt); setTimeout(function () { try { binaDetayCiz(); } catch (x) { } try { arsCiz(); } catch (x) { } try { ttKartlar(); } catch (x) { } }, 30);
  }, true);
}
