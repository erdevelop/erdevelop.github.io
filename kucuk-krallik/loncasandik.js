/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca sandığı (17.221)
   Loncadaki her üye günde bir günlük, haftada bir haftalık sandık açar. İçerik Lonca seviyesiyle (loncaars.js laGSv, 1–15) büyür:
   · Günlük: (4 + 2·Sv) dakikalık odun/taş/yemek/su/demir üretimi + altın; Sv 6'dan sonra 1 kalıntı.
   · Haftalık: (20 + 10·Sv) dakikalık üretim + altın + (1 + Sv/3) kalıntı; Sv 5'ten sonra mücevher, Sv 10'dan sonra 1 taç.
   Sandık oyuncunun kendisine bağlıdır (S.lsd = {g: gün, h: hafta}); lonca değiştirmek ikinci sandık açtırmaz. Bulut alanı ya da kural gerekmez.
   Yalnızca tanımlar; lsdInit icerikInit içinden çağrılır. */

function lsd() { if (!S.lsd || typeof S.lsd !== 'object') S.lsd = { g: -1, h: -1 }; return S.lsd; }
function lsdGun() { return Math.floor(Date.now() / 864e5); }
function lsdHafta() { return typeof etkHafta === 'function' ? etkHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function lsdKod() { try { return (kAyar && kAyar.lonca) || ''; } catch (e) { return ''; } }
function lsdSv() { try { return typeof laAktif === 'function' && laAktif() && typeof laGSv === 'function' ? laGSv() : 1; } catch (e) { return 1; } }
function lsdDk(haftalik, G) { return haftalik ? 20 + 10 * G : 4 + 2 * G; }
function lsdOdul(haftalik, G) {
  G = Math.max(1, Math.min(15, G || 1));
  const p = prod(S.lv), dk = lsdDk(haftalik, G), o = {};
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { o[r] = Math.max(haftalik ? 500 : 100, Math.round(Math.max(0, p[r] || 0) * 60 * dk)); });
  o.g = typeof kkOdul === 'function' ? kkOdul('g', haftalik ? 500 + 300 * G : 100 + 50 * G, haftalik ? 10 + 5 * G : 2 + G) : (haftalik ? 500 + 300 * G : 100 + 50 * G);
  if (haftalik) { o.rel = 1 + Math.floor(G / 3); if (G >= 5) o.mc = 2 * (G - 3); if (G >= 10) o.cr = 1; }
  else if (G >= 6) o.rel = 1;
  return o;
}
function lsdMetin(o) {
  const ad = [['w', ' odun', ' wood'], ['s', ' taş', ' stone'], ['f', ' yemek', ' food'], ['a', ' su', ' water'], ['i', ' demir', ' iron'], ['g', ' altın', ' gold'], ['rel', ' kalıntı', ' relics'], ['mc', ' mücevher', ' gems'], ['cr', ' taç', ' crown']];
  return ad.filter(function (x) { return o[x[0]] > 0; }).map(function (x) { return '+' + fmt(o[x[0]]) + kkL(x[1], x[2]); }).join(' · ');
}
function lsdHazir(haftalik) { const L = lsd(); return !!lsdKod() && (haftalik ? L.h !== lsdHafta() : L.g !== lsdGun()); }
function lsdAc(haftalik) {
  if (!lsdKod()) return toast(kkL('Önce bir loncaya katıl', 'Join a guild first'));
  if (!lsdHazir(haftalik)) return toast(kkL('Bu sandığı zaten açtın', 'You already opened this chest'));
  const L = lsd(), G = lsdSv(), o = lsdOdul(haftalik, G);
  if (haftalik) L.h = lsdHafta(); else L.g = lsdGun();
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { if (o[r] > 0) S[r] = (S[r] || 0) + o[r]; });
  if (o.g > 0) { S.g = (S.g || 0) + o.g; if (S.st) S.st.g = (S.st.g || 0) + o.g; }
  if (o.rel > 0) S.rel = (S.rel || 0) + o.rel;
  if (o.cr > 0) S.cr = (S.cr || 0) + o.cr;
  if (o.mc > 0 && typeof mcVer === 'function') mcVer(o.mc, kkL('Lonca sandığı', 'Guild chest'), true);
  const ad = haftalik ? kkL('Haftalık lonca sandığı', 'Weekly guild chest') : kkL('Günlük lonca sandığı', 'Daily guild chest');
  toast('🎁 ' + ad + ' · ' + lsdMetin(o));
  try { sfx('coin'); } catch (e) { }
  try { kkOlay('🎁 ' + ad + ' ' + kkL('açıldı (Lonca Sv ' + G + ')', 'opened (Guild Lv ' + G + ')')); } catch (e) { }
  save(); render(); lsdCiz(true);
}
function lsdKalan(haftalik) {
  const now = Date.now(), son = haftalik ? (lsdHafta() + 1) * 7 * 864e5 - 3 * 864e5 : (lsdGun() + 1) * 864e5;
  const s = Math.max(0, Math.round((son - now) / 1000));
  return typeof etkSure === 'function' ? etkSure(s) : Math.ceil(s / 3600) + kkL(' sa', ' h');
}
function lsdHtml() {
  const bi = typeof bilgiDugme === 'function' ? bilgiDugme('loncasandik') : '';
  let s = '<div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('loncasandik', '🎁') : '🎁') + ' ' + kkL('Lonca sandığı', 'Guild chest') + bi + '</h3>';
  if (!lsdKod()) return s + '</div><p class="eff" style="margin:0">' + kkL('Bir loncaya katılınca her gün ve her hafta bir lonca sandığı açarsın; Lonca seviyesi yükseldikçe sandık büyür.', 'Join a guild to open a guild chest every day and every week; the chest grows as the guild levels up.') + '</p>';
  const G = lsdSv();
  s += '<span class="lv">' + kkL('Lonca Sv ', 'Guild Lv ') + G + '</span></div>';
  [false, true].forEach(function (hf) {
    const ok = lsdHazir(hf), o = lsdOdul(hf, G);
    s += '<div class="lsdrow' + (ok ? ' hz' : '') + '"><span class="lsdic">' + (hf ? '🧰' : '🎁') + '</span><span class="lsdmid"><b>' + (hf ? kkL('Haftalık sandık', 'Weekly chest') : kkL('Günlük sandık', 'Daily chest')) + '</b><small>' + lsdMetin(o) + '</small>' +
      (ok ? '' : '<small>✓ ' + kkL('Açıldı · yenisi ' + lsdKalan(hf) + ' sonra', 'Opened · next in ' + lsdKalan(hf)) + '</small>') + '</span>' +
      '<button class="sm' + (ok ? '' : ' g') + '" data-lsd="' + (hf ? 'h' : 'g') + '"' + (ok ? '' : ' disabled') + '>' + (ok ? kkL('Aç', 'Open') : '✓') + '</button></div>';
  });
  const sonraki = G < 15 ? lsdOdul(true, G + 1) : null;
  s += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Sandıklar Lonca Sv ile büyür (günlük ' + lsdDk(false, G) + ' dk, haftalık ' + lsdDk(true, G) + ' dk üretim). Lonca araştırmalarına bağış yaparak seviyeyi yükseltin.', 'Chests grow with Guild Lv (daily ' + lsdDk(false, G) + ' min, weekly ' + lsdDk(true, G) + ' min of output). Donate to guild research to level up.') +
    (sonraki ? ' ' + kkL('Sv ' + (G + 1) + ' haftalık: ', 'Lv ' + (G + 1) + ' weekly: ') + lsdMetin(sonraki) : '') + '</small></p>';
  return s;
}
function lsdCiz(zorla) { if (typeof kkKartYaz === 'function') kkKartYaz('lsdv', lsdHtml(), zorla); }
function lsdInit() {
  const st = document.createElement('style');
  st.textContent = '.lsdrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.lsdrow:not(.hz){opacity:.7}.lsdic{font-size:22px;width:28px;text-align:center}.lsdmid{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.lsdmid small{color:var(--mute);font-size:12px}';
  document.head.appendChild(st);
  kkKartKur('lsdv', function () { return $('lav') || $('lhv') || $('loncav'); }, function (y, a) { y.after(a); }, function (b) { if (b.dataset.lsd) lsdAc(b.dataset.lsd === 'h'); }, lsdCiz, 0);
  setInterval(function () { try { lsdCiz(false); } catch (e) { } }, 20000);
}
