/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Simya atölyesi (17.13)
   Çanta sekmesinde "Simya atölyesi" kartı (Kasaba çağından). Atölye Sv 1–10 kendi kartında yükselir.
   · Tarifler seviyeyle açılır: şifa iksiri (1), enerji iksiri (2), bereket tılsımı (4), savaş borusu (6),
     yağma haritası (8), 1 saatlik hızlandırma (10). Ürün çantaya gelir.
   · Bir kazan; Sv 5'te ikinci kazan. Her atölye seviyesi demleme süresini %4 kısaltır. Bedel çağla artar.
   Durum: S.sim = { lv, up: bitiş | 0, k: [{id, t1}] }. Yalnızca tanımlar; simInit icerikInit içinden çağrılır. */

const SIM_TARIF = [
  { id: 'sifa', lv: 1, c: { f: 300, a: 300, g: 25 }, dk: 30 },
  { id: 'enerji', lv: 2, c: { f: 250, a: 500, g: 35 }, dk: 45 },
  { id: 'bereket', lv: 4, c: { w: 700, s: 700, g: 70 }, dk: 120 },
  { id: 'boru', lv: 6, c: { i: 350, f: 350, g: 100 }, dk: 120 },
  { id: 'yagma', lv: 8, c: { w: 500, i: 250, g: 130 }, dk: 120 },
  { id: 'hz60', lv: 10, c: { i: 300, s: 300, g: 250 }, dk: 180 }
];
const SIM_CAG = 2, SIM_MAX = 10;
function sim() { if (!S.sim || typeof S.sim !== 'object') S.sim = { lv: 0, up: 0, k: [] }; if (!Array.isArray(S.sim.k)) S.sim.k = []; return S.sim; }
function simAcik() { try { return stg(S.lv) >= SIM_CAG; } catch (e) { return false; } }
function simCarp() { return typeof kkAskBedel === 'function' ? kkAskBedel() : 1; }
function simUpBedel(lv) { const m = Math.pow(1.6, lv) * simCarp(); return { w: Math.round(300 * m), s: Math.round(350 * m), i: Math.round(80 * m), g: Math.round(30 * m) }; }
function simUpSure(lv) { return Math.round(240 * Math.pow(lv + 1, 1.4) * (typeof kkSureCarp === 'function' ? kkSureCarp('insa') : 1)); }
function simBedel(T) { const m = simCarp(), o = {}; for (const r in T.c) o[r] = Math.round(T.c[r] * m); return o; }
function simSure(T) { return Math.round(T.dk * 60 * (1 - .04 * Math.max(0, sim().lv - 1))); }
function simKazan() { return sim().lv >= 5 ? 2 : 1; }
function simYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function simBedelYaz(c) { return Object.keys(c).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(c[r]); }).join(' · '); }
function simYukselt() {
  const M = sim(); if (!simAcik() || M.up) return; if (M.lv >= SIM_MAX) return toast(kkL('Atölye en üst seviyede', 'The workshop is at max level'));
  const c = simUpBedel(M.lv); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r]; M.up = Date.now() + simUpSure(M.lv) * 1000;
  toast('⚗️ ' + kkL('Simya atölyesi Sv ' + (M.lv + 1) + ' yapılıyor', 'Alchemy workshop Lv ' + (M.lv + 1) + ' under way') + ' · ' + tm(simUpSure(M.lv)));
  if (typeof sfx === 'function') sfx('tap'); save(); render(); simCiz(true);
}
function simDemle(id) {
  const M = sim(), T = SIM_TARIF.find(function (x) { return x.id === id; }); if (!T || M.lv < T.lv) return;
  if (M.k.length >= simKazan()) return toast(kkL('Kazanlar dolu', 'All cauldrons are busy'));
  const c = simBedel(T); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r]; M.k.push({ id: id, t1: Date.now() + simSure(T) * 1000 });
  toast('⚗️ ' + esyaAd(id) + ' · ' + tm(simSure(T))); if (typeof sfx === 'function') sfx('tap');
  save(); render(); simCiz(true);
}
function simTick() {
  if (typeof S === 'undefined' || !S || !S.sim) return; const M = S.sim, now = Date.now(); let deg = false;
  if (M.up && now >= M.up) { M.up = 0; M.lv++; deg = true; try { bitti.push('⚗️ ' + kkL('Simya atölyesi Sv ' + M.lv + ' hazır', 'Alchemy workshop Lv ' + M.lv + ' ready')); } catch (e) { } }
  const kal = []; M.k.forEach(function (x) { if (now >= x.t1) { cantaEkle(x.id, 1, kkL('Simya atölyesi', 'Alchemy workshop')); deg = true; try { bitti.push('⚗️ ' + esyaAd(x.id) + kkL(' hazır', ' ready')); } catch (e) { } } else kal.push(x); });
  M.k = kal; if (deg) { save(); simCiz(true); }
}
function simHtml() {
  const M = sim(), now = Date.now();
  let h = '<div class="top"><h3>' + kartIk('simya', '⚗️') + ' ' + kkL('Simya atölyesi', 'Alchemy workshop') + '</h3><span class="lv">' + (M.lv ? kkL('Sv ', 'Lv ') + M.lv : kkL('kurulmadı', 'not built')) + '</span></div>';
  if (!simAcik()) return h + '<p class="eff" style="margin:0">🔒 ' + kkL('Kasaba çağında açılır: iksir ve tılsımları kendin üret.', 'Opens in the Town age: brew your own potions and charms.') + '</p>';
  if (M.up) h += '<p class="eff" style="margin:0 0 6px">🔨 ' + kkL('Sv ' + (M.lv + 1) + ' yapılıyor · ', 'Lv ' + (M.lv + 1) + ' under way · ') + tm(Math.max(0, (M.up - now) / 1000)) + '</p>';
  else if (M.lv < SIM_MAX) { const c = simUpBedel(M.lv); h += '<div class="foot" style="gap:6px;align-items:center;margin-bottom:6px"><small style="color:var(--mute)">' + simBedelYaz(c) + ' · ' + tm(simUpSure(M.lv)) + '</small><button class="sm" data-siu="1"' + (simYeter(c) ? '' : ' disabled') + '>' + (M.lv ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button></div>'; }
  if (M.lv < 1) return h + '<p class="eff" style="margin:0"><small>' + kkL('Şifa ve enerji iksirleri, tılsımlar ve hızlandırma: atölye yükseldikçe yeni tarifler açılır.', 'Healing and energy potions, charms and speed-ups: new recipes open as the workshop grows.') + '</small></p>';
  h += '<p class="eff" style="margin:0 0 4px">' + kartIk('kazan', '🫕') + ' ' + kkL('Kazan ', 'Cauldrons ') + M.k.length + ' / ' + simKazan() + (M.k.length ? ': ' + M.k.map(function (x) { return esyaAd(x.id) + ' ' + tm(Math.max(0, (x.t1 - now) / 1000)); }).join(' · ') : '') + '</p>';
  const dolu = M.k.length >= simKazan();
  h += '<div class="siml">' + SIM_TARIF.map(function (T) {
    const ac = M.lv >= T.lv, c = simBedel(T), E = ESYA[T.id] || { i: '?', n: [T.id, T.id] };
    return '<div class="simr' + (ac ? '' : ' kap') + '"><span class="simi">' + (esyaIk(T.id) || E.i) + '</span><span class="simm"><b>' + kkL(E.n[0], E.n[1]) + '</b><small>' + (ac ? simBedelYaz(c) + ' · ' + tm(simSure(T)) : kkL('Atölye Sv ' + T.lv + ' gerekir', 'Needs workshop Lv ' + T.lv)) + '</small></span>' + (ac ? '<button class="sm" data-sid="' + T.id + '"' + (dolu || !simYeter(c) ? ' disabled' : '') + '>' + kkL('Demle', 'Brew') + '</button>' : '<span>🔒</span>') + '</div>';
  }).join('') + '</div>';
  return h;
}
function simCiz(zorla) {
  const el = $('simv'); if (!el) return;
  const gizle = !(function () { try { return stg(S.lv) >= SIM_CAG; } catch (e) { return false; } })() && !(S.sim && S.sim.lv);
  el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('simv', simHtml(), true);
}
function simInit() {
  const st = document.createElement('style');
  st.textContent = '#simv .siml{display:grid;gap:5px}#simv .simr{display:flex;align-items:center;gap:10px;padding:6px 9px;border:1px solid var(--line);border-radius:10px}#simv .simr.kap{opacity:.55}#simv .simi{font-size:20px;flex:none}#simv .simi .eik{width:40px;height:40px;object-fit:cover;border-radius:8px;display:block}#simv .simr.kap .simi .eik{filter:grayscale(.6)}#simv p.eff .kbi{width:1.5em;height:1.5em;object-fit:contain;vertical-align:-.4em}#simv .simm{flex:1;display:flex;flex-direction:column}#simv .simm small{font-size:12px;color:var(--mute)}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('simv', function () { return $('cantaKart'); }, function (y, a) { y.after(a); }, function (b) { if (b.dataset.siu) simYukselt(); else if (b.dataset.sid) simDemle(b.dataset.sid); }, simCiz, 0);
  }, 800);
  setInterval(function () { try { simTick(); simCiz(false); } catch (e) { } }, 3000);
}
