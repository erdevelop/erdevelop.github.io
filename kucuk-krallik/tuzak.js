/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sur tuzakları (17.2)
   Savunma sekmesinde "Tuzaklar" kartı. Surlar Sv 1 ile açılır; tuzaklar askerler gibi parti parti yapılır.
   · 🪵 Kazık çukuru  → süvari
   · 🔥 Yağ kazanı    → piyade ve mızrakçı
   · 🪨 Taş mancınığı → okçu ve katapult
   · Baskın gelince savaştan ÖNCE tuzaklar çalışır: her tuzak hedef türünden 10 düşmanı durdurur (17.293; önce 1), ama bir türün en çok
     %35'i tuzaklarda kalır. Çalışan tuzakların yarısı kırılır (yeniden yapılmalı).
   · Sığa: Surlar Sv × 25 tuzak (üç tür birlikte). Bedel askerinki gibi çağla artar (KK_ASK_BEDEL); süre askerinki gibi.
   · Baskın tahmini (şerit, akıllı sığınma) tuzakları hesaba katar.
   Durum: S.tz = { n: {kazik, kazan, manc}, q: {k, n, t0, t1} | null, son: {...} }.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. tzInit icerikInit içinden çağrılır. */

const TZ = {
  kazik: { i: '🪵', n: ['Kazık çukuru', 'Spike pit'], h: ['cav'], c: { w: 40, s: 25 }, t: 6 },
  kazan: { i: '🔥', n: ['Yağ kazanı', 'Boiling oil'], h: ['inf', 'spear'], c: { w: 35, s: 20, i: 6 }, t: 6 },
  manc: { i: '🪨', n: ['Taş mancınığı', 'Stone thrower'], h: ['arch', 'cat'], c: { w: 55, s: 45, i: 10 }, t: 9 }
};
const TZ_SIGA = 25, TZ_PAY = .35, TZ_KIRIL = .5;
function tz() { if (!S.tz || typeof S.tz !== 'object') S.tz = { n: {}, q: null }; if (!S.tz.n) S.tz.n = {}; return S.tz; }
function tzSur() { return (S.lv && S.lv.wall) || 0; }
function tzSiga() { return tzSur() * TZ_SIGA; }
function tzToplam() { const T = tz(); let n = 0; for (const k in TZ) n += T.n[k] || 0; if (T.q) n += T.q.n; return n; }
// 17.259: süsler gibi üretime bağlı: tuzak başına en az 12 saniyelik (0,2 dk) üretim (Erdal seçti)
function tzBedel(k, n) { const c = TZ[k].c, o = {}; let b; if (typeof kkUretBedel === 'function') b = kkUretBedel(c, .2); else { const m = typeof kkAskBedel === 'function' ? kkAskBedel() : 1; b = {}; for (const r in c) b[r] = Math.round(c[r] * m); } for (const r in b) o[r] = b[r] * n; return o; }
function tzSure(k, n) { const m = typeof kkAskSure === 'function' ? kkAskSure() : 1; return Math.max(5, Math.round(TZ[k].t * m * n)); }
function tzYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function tzIk(k) { return typeof ikRes === 'function' && typeof IK_VAR !== 'undefined' && IK_VAR['tzk-' + k] ? ikRes('tzk-' + k, TZ[k].i) : TZ[k].i; }
function tzKad(k) { return TZ[k].i + ' ' + kkL(TZ[k].n[0], TZ[k].n[1]); }
function tzHedefAd(k) { return TZ[k].h.map(function (u) { return U[u] ? kkT(U[u].n) : u; }).join(kkL(' ve ', ' and ')); }
function tzYap(k, n) {
  const T = tz(); if (!TZ[k]) return;
  if (tzSur() < 1) return toast(kkL('Tuzaklar için önce Surlar', 'Build Walls first'));
  if (T.q) return toast(kkL('Önce sıradaki tuzaklar bitsin', 'Wait for the current batch'));
  n = Math.min(Math.max(1, n | 0), tzSiga() - tzToplam());
  if (n < 1) return toast(kkL('Tuzak yeri dolu: Surları yükselt', 'No room for traps: upgrade the Walls'));
  const c = tzBedel(k, n); if (!tzYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r];
  const now = Date.now(); T.q = { k: k, n: n, t0: now, t1: now + tzSure(k, n) * 1000 };
  if (typeof sfx === 'function') sfx('tap');
  toast(TZ[k].i + ' ' + kkL(n + ' tuzak yapılıyor', n + ' traps under way') + ' · ' + tm(tzSure(k, n)));
  save(); render(); tzCiz(true);
}
function tzTick() {
  if (typeof S === 'undefined' || !S || !S.tz || !S.tz.q) return;
  const T = S.tz; if (Date.now() < T.q.t1) return;
  T.n[T.q.k] = (T.n[T.q.k] || 0) + T.q.n;
  try { if (typeof bitti !== 'undefined' && bitti) bitti.push(TZ[T.q.k].i + ' ' + kkL(T.q.n + ' ' + TZ[T.q.k].n[0].toLowerCase() + ' hazır', T.q.n + ' ' + TZ[T.q.k].n[1].toLowerCase() + ' ready')); } catch (e) { }
  T.q = null; save(); tzCiz(true);
}
// tuzakların düşmana etkisi: { E: kalan düşman, kill: {birlik: n}, kir: {tuzak: n} } (uygula=false ise yalnız hesap)
function tzUygula(E, uygula) {
  const T = tz(), E2 = {}, kill = {}, kir = {}; let top = 0;
  for (const k in E) E2[k] = E[k];
  for (const tk in TZ) {
    const X = typeof KK_OLC !== 'undefined' ? KK_OLC : 1; // 17.293: asker ×10 → her tuzak 10 düşman durdurur
    let var_ = (T.n[tk] || 0) * X; if (var_ < 1) continue;
    let kul = 0;
    TZ[tk].h.forEach(function (u) {
      const d = E2[u] || 0; if (d < 1 || var_ < 1) return;
      const n = Math.min(var_, Math.floor(d * TZ_PAY)); if (n < 1) return;
      E2[u] = d - n; kill[u] = (kill[u] || 0) + n; var_ -= n; kul += n; top += n;
    });
    if (kul > 0) { const k2 = Math.ceil(kul / X * TZ_KIRIL); kir[tk] = k2; if (uygula) T.n[tk] = Math.max(0, (T.n[tk] || 0) - k2); }
  }
  return { E: E2, kill: kill, kir: kir, top: top };
}
// baskın savunması ve tahmini tuzaklardan geçsin
function tzSar() {
  const d = window.defend0;
  if (typeof d === 'function' && !d._tz) {
    const w = function (E, auto) {
      let r = null; try { r = tzUygula(E || {}, true); } catch (e) { r = null; }
      if (!r || r.top < 1) return d.apply(this, arguments);
      try { S.st.kill = (S.st.kill || 0) + r.top; } catch (e) { }
      const ks = Object.keys(r.kill).map(function (u) { return fmt(r.kill[u]) + ' ' + kkT(U[u].n); }).join(', '), kr = Object.keys(r.kir).map(function (t) { return r.kir[t] + ' ' + TZ[t].i; }).join(' ');
      const msg = '🪤 ' + kkL('Tuzaklar ' + fmt(r.top) + ' düşmanı durdurdu (' + ks + ') · kırılan: ' + kr, 'Traps stopped ' + fmt(r.top) + ' enemies (' + ks + ') · broken: ' + kr);
      tz().son = { t: Date.now(), top: r.top, kill: r.kill, kir: r.kir };
      try { kkOlay(msg); } catch (e) { }
      try { postaEkle('savunma', '🪤 ' + kkL('Tuzaklar çalıştı', 'Traps sprung'), msg.slice(3), { ik: '🪤' }); } catch (e) { }
      const win = d.call(this, r.E, auto);
      try { S.lr2 = (S.lr2 || '') + ' ' + msg; } catch (e) { }
      return win;
    };
    w._tz = 1; window.defend0 = w;
  }
  const t = window.savTahmin;
  if (typeof t === 'function' && !t._tz) { const w = function (E) { let E2 = E; try { E2 = tzUygula(E || {}, false).E; } catch (e) { } return t.call(this, E2); }; w._tz = 1; window.savTahmin = w; }
}
var tzSecim = 10;
function tzHtml() {
  const T = tz(), sur = tzSur(), siga = tzSiga(), top = tzToplam(), now = Date.now();
  let h = '<div class="top"><h3>' + kartIk('tuzak', '🪤') + ' ' + kkL('Tuzaklar', 'Traps') + '</h3><span class="lv">' + fmt(top) + ' / ' + fmt(siga) + '</span></div>';
  if (sur < 1) return h + '<p class="eff">' + kkL('Surlar kurulunca tuzak yapabilirsin. Baskın gelince tuzaklar savaştan önce düşmanın bir kısmını durdurur.', 'Once you build Walls you can lay traps. When a raid comes, traps stop part of the enemy before the battle.') + '</p>';
  h += '<p class="eff" style="margin:0 0 6px">' + kkL('Baskında savaştan önce çalışır: her tuzak ' + (typeof KK_OLC !== 'undefined' ? KK_OLC : 1) + ' düşmanı durdurur (bir türün en çok %' + Math.round(TZ_PAY * 100) + '’i). Çalışan tuzakların yarısı kırılır. Sığa: Surlar Sv ' + sur + ' × ' + TZ_SIGA + '.', 'Sprung before the raid battle: each trap stops ' + (typeof KK_OLC !== 'undefined' ? KK_OLC : 1) + ' enemies (up to ' + Math.round(TZ_PAY * 100) + '% of a troop type). Half of the traps that fire break. Room: Walls Lv ' + sur + ' × ' + TZ_SIGA + '.') + '</p>';
  if (T.q) { const q = T.q, p = Math.min(100, (now - q.t0) / Math.max(1, q.t1 - q.t0) * 100); h += '<div class="tzq"><span>' + tzIk(q.k) + ' ' + kkL(q.n + ' tuzak yapılıyor', q.n + ' traps under way') + '</span><span>' + tm(Math.max(0, (q.t1 - now) / 1000)) + '</span></div><div class="tzb"><i style="width:' + p.toFixed(0) + '%"></i></div>'; }
  const bos = Math.max(0, siga - top), n = Math.max(1, Math.min(tzSecim, bos || 1));
  h += '<div class="tzs">' + [10, 50, 100].map(function (x) { return '<button class="sm' + (tzSecim === x ? '' : ' g') + '" data-tzn="' + x + '">×' + x + '</button>'; }).join('') + '<small>' + kkL('Boş yer: ', 'Free room: ') + fmt(bos) + '</small></div>';
  h += Object.keys(TZ).map(function (k) {
    const c = tzBedel(k, n), ok = !T.q && bos > 0 && tzYeter(c);
    const cs = Object.keys(c).map(function (r) { return '<span' + ((S[r] || 0) < c[r] ? ' class="lack"' : '') + '><i class="ic ' + r + '"></i> ' + fmt(c[r]) + '</span>'; }).join(' ');
    return '<div class="tzr"><div class="tzm"><b>' + tzIk(k) + ' ' + kkL(TZ[k].n[0], TZ[k].n[1]) + ' <span class="tzv">' + fmt(T.n[k] || 0) + '</span></b><small>' + kkL('→ ', '→ ') + tzHedefAd(k) + ' · ' + cs + ' · ' + tm(tzSure(k, n)) + '</small></div><button class="sm" data-tzy="' + k + '"' + (ok ? '' : ' disabled') + '>' + kkL('Yap', 'Build') + ' ×' + n + '</button></div>';
  }).join('');
  if (T.son) h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Son baskın: ', 'Last raid: ') + kkL(fmt(T.son.top) + ' düşman tuzakta kaldı', fmt(T.son.top) + ' enemies caught') + '</small></p>';
  return h;
}
function tzCiz(zorla) {
  const el = $('tzv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = tzHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function tzKur(deneme) {
  const pv = $('p-v'); if (!pv) { if ((deneme || 0) < 30) setTimeout(function () { tzKur((deneme || 0) + 1); }, 500); return; }
  if ($('tzv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'tzv';
  const la = $('listA'); if (la && la.parentNode === pv) la.after(a); else pv.appendChild(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.tzn) { tzSecim = +b.dataset.tzn; tzCiz(true); return; }
    if (b.dataset.tzy) tzYap(b.dataset.tzy, tzSecim);
  });
  tzCiz(true);
}
function tzInit() {
  const st = document.createElement('style');
  st.textContent = '#tzv .tzr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--line)}#tzv .tzm{display:flex;flex-direction:column;gap:2px;min-width:0}#tzv .tzm small{color:var(--mute);font-size:12.5px}#tzv .tzr button{white-space:nowrap;flex:none}#tzv .tzv{color:var(--acc2,var(--acc));margin-left:4px}#tzv .tzs{display:flex;align-items:center;gap:6px;margin:4px 0 6px;flex-wrap:wrap}#tzv .tzs small{color:var(--mute);margin-left:auto}#tzv .tzq{display:flex;justify-content:space-between;font-size:13px;margin-top:4px}#tzv .tzb{height:7px;border-radius:5px;background:var(--line);overflow:hidden;margin:4px 0 6px}#tzv .tzb i{display:block;height:100%;background:var(--acc2,var(--acc));transition:width .5s}#tzv .lack{color:var(--lack)}';
  document.head.appendChild(st);
  tzSar(); tzKur(0);
  tzTick(); setInterval(function () { try { tzTick(); tzCiz(false); } catch (e) { } }, 1000);
}
