/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş › Cephe › Hedefler: kutucuklu sade ekran (17.358, Erdal "B: Kutucuklar"ı seçti)
   Ana görünümde üstte üç küçük düğme (gece/gündüz, son seferi tekrarla, harita), altında kutular durur. Üç görünüm var (#p-s[data-svk]):
   · ana: kutular. Tek hedefli kutular (dalga, bölge, kuşatma) hedef kartını doğrudan açar.
   · mey, hafta, rakip, lord, av: kutunun listesi. Meydan okuma #zrlv, Ezeli rakipler #rkpv kartını kullanır; kartlar taşınmaz, CSS ile gizlenir.
   · kart: seçili hedefin kartı (w2Card).
   Geri: üstteki satır, sol alttaki Geri ve telefonun geri tuşu karttan listeye, listeden kutulara döner (svkGeri; geritus.js çağırır).
   Kutu içerikleri savas.js > hedefHtml'den gelir. Gizli bir karta gidilirse (atAc) svkBul doğru görünümü açar. */

var svkSec = null, svkKulYol = false; // svkKulYol: bu görünüme kutulardan dokunarak gelindi

function svkAd(k) {
  if (k === 'mey') return kkL('Meydan okuma', 'Challenge');
  if (k === 'hafta') return kkL('Haftalık etkinlik', 'Weekly event');
  if (k === 'rakip') return typeof rkpAcik === 'function' && rkpAcik() ? kkL('Ezeli rakipler', 'Sworn rivals') : kkL('Komşu krallıklar', 'Neighbouring kingdoms');
  if (k === 'lord') return kkL('Lordlar', 'Lords');
  if (k === 'av') return kkL('Av ve kaynak', 'Hunts and resources');
  return kkL('Hedefler', 'Targets');
}
function svkSecili() { // listede kartı açılabilen seçili hedef
  const k = window.selKind; if (!k || k === 'none' || ['ter', 'wave', 'lord', 'obj', 'npc', 'boss'].indexOf(k) < 0) return null;
  try { return wEnts().find(function (e) { return wSelIs(e) && !(e.k === 'ter' && (e.own || !e.open)); }) || null; } catch (e) { return null; }
}
function svkNe() { return svkSecili() ? 'kart' : svkSec || 'ana'; }
// o: { k: hedef türü (doğrudan kart) | sec: liste, ik, ad, alt, pil, odul, hod: ödül bölümü (savasodul.js) }
function svkKutu(o) {
  return '<button type="button" class="hrow svkk' + (o.odul ? ' odul' : '') + '"' + (o.k ? ' data-hk="' + o.k + '" data-hid="' + kkEsc(o.id == null ? '' : String(o.id)) + '"' : ' data-svks="' + o.sec + '"') + '><span class="svku"><span class="svki">' + o.ik + '</span>' + (o.pil || '') + '</span><b>' + o.ad + '</b><small>' + o.alt + '</small>' + (o.hod || '') + '</button>';
}
function svkIk(yol) { return '<img loading="lazy" src="kucuk-krallik/' + yol + '.webp" alt="" width="42" height="42" decoding="async">'; }
function svkPil(t) { return '<span class="hpill hpn">' + t + '</span>'; }

function svkBasHtml(v) {
  if (v !== 'ana') return '<button type="button" class="svkg" data-svkg="1"><b aria-hidden="true">‹</b> ' + svkAd(v === 'kart' ? svkSec : v === 'lord' || v === 'av' ? v : null) + '</button>';
  const g = kkGece(), q = S.sonSefer;
  let h = '<button type="button" class="svkc' + (g ? ' gc' : '') + '" data-bilgi="y_gece">' + (g ? '🌙' : '☀️') + ' <b>' + (g ? kkL('Gece', 'Night') : kkL('Gündüz', 'Day')) + '</b> <small>' + tm(geceSonraki() / 1000) + '</small></button>';
  if (typeof kkSonVar === 'function' && kkSonVar() && !(S.sefer || []).length && !(S.seferQ || []).length) {
    const ok = typeof kkSonGecerli === 'function' ? kkSonGecerli() : true;
    h += '<button type="button" class="svkc" data-kson="1"' + (ok ? '' : ' disabled') + ' aria-label="' + kkL('Son seferi tekrarla', 'Repeat the last march') + '">🔁 <b class="svkt">' + kkEsc(kkT(q.ad || seferAd(q))) + '</b> <small>' + kkL('tekrarla', 'repeat') + '</small></button>';
  }
  return h + '<button type="button" class="svkc" data-svkm="1">🗺️ <b>' + kkL('Harita', 'Map') + '</b></button>';
}
function svkCiz() {
  const p = $('p-s'), hv = $('hedefv'); if (!p || !hv || !hv._bag) return;
  let b = $('svkBas');
  if (!b) {
    b = document.createElement('div'); b.id = 'svkBas'; p.insertBefore(b, p.firstChild); if (typeof atCiz === 'function') try { atCiz('s'); } catch (e) { }
    b.addEventListener('click', function (e) {
      const d = e.target.closest('button'); if (!d) return;
      if (d.dataset.svkg) { try { sfx('tap'); } catch (x) { } svkGeri(); }
      else if (d.dataset.svkm) mapAc();
    });
  }
  const v = svkNe(); if (p.dataset.svk !== v) p.dataset.svk = v;
  const hed = typeof atSecili === 'undefined' || atSecili.s !== 'sefer'; p.classList.toggle('svkHed', hed); // Seferler bölümünde sefer kartı hep durur
  p.classList.toggle('svkSakin', !(S.sefer || []).length && !(S.seferQ || []).length); // 17.396: yolda ordu yokken destan, zindan, kule... sayfalarının başında boş sefer kartı durmaz
  p.classList.toggle('svkBos', hed && !(S.sefer || []).length && !(S.seferQ || []).length);
  kkYaz(b, svkBasHtml(v));
}
function svkYenile(ust) {
  const hv = $('hedefv'); if (hv) hv._h = null;
  try { if (typeof zrlCiz === 'function') zrlCiz(true); if (typeof rkpCiz === 'function') rkpCiz(true); } catch (e) { }
  renderHedef(); svkCiz();
  if (typeof atCiz === 'function') try { atCiz('s'); } catch (e) { }
  if (ust) { const p = $('p-s'), y = typeof gezUstBoy === 'function' ? gezUstBoy() : 0; if (p && p.getBoundingClientRect().top < y) window.scrollTo(0, Math.max(0, p.getBoundingClientRect().top + window.scrollY - y - 10)); }
}
function svkSecSil() { window.selKind = 'none'; window.w2AI = null; }
function svkAc(k, kul) { // k: liste adı ya da null (kutular)
  svkSecSil(); svkSec = k || null; if (kul) svkAdim(); else if (!k) svkBitti();
  svkYenile(true);
}
function svkAdim() { svkKulYol = true; if (typeof kkGtIt === 'function') kkGtIt('svk'); } // telefonun geri tuşu için bir adım
function svkBitti() { if (!svkKulYol) return; svkKulYol = false; if (typeof kkGtCek === 'function') kkGtCek('svk'); }
// bir basamak geri; geri gidecek yer yoksa false
function svkGeri() {
  const p = $('p-s'); if (!p || p.classList.contains('hide') || window.mapOpen || (typeof atSecili !== 'undefined' && atSecili.s === 'sefer')) return false;
  const v = svkNe(); if (v === 'ana') return false;
  if (v === 'kart') svkSecSil(); else svkSec = null;
  if (svkNe() === 'ana') svkBitti();
  svkYenile(true); return true;
}
// gizli bir öğeye gidilecekse görünümünü aç (altsekme.js > atAc)
function svkBul(el) {
  const u = el && el.closest && el.closest('#p-s>*'); if (!u) return;
  const k = { zrlv: 'mey', rkpv: 'rakip' }[u.id];
  if (k) { if (svkNe() !== k) svkAc(k); }
  else if (u.id !== 'hedefv' && u.id !== 'svkBas' && u.dataset.at === 'hedef' && svkNe() !== 'ana') svkAc(null);
}
(function () {
  const st = document.createElement('style'), g = '#p-s[data-svk]';
  st.textContent =
    g + '>h2[data-bk="savas"],' + g + '>.svkEski,' + g + '>#gecev,' + g + '.svkBos>#seferv,#p-s.svkSakin[data-skt]:not([data-skt="ana"])>#seferv{display:none!important}' +
    g + '.svkHed:not([data-svk="ana"])>#seferv,' + g + ':not([data-svk="ana"])>:is(#raporv,#rep,#kkAcemiNot,h2[data-bk="hedefsec"],h2[data-bk="hedefsec"]+*)[data-at="hedef"]{display:none!important}' +
    g + ':not([data-svk="mey"])>#zrlv,' + g + ':not([data-svk="rakip"])>#rkpv,' + g + '[data-svk="mey"]>#hedefv{display:none!important}' +
    '#svkBas{display:flex;gap:7px;margin:0 0 10px}' +
    'html body #svkBas .svkc{flex:1 1 auto;min-width:0;min-height:42px;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 9px;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13px;font-weight:600;white-space:nowrap;text-shadow:none;box-shadow:0 1px 2px rgba(0,0,0,.12)}' +
    '#svkBas .svkc small{color:var(--mute);font-size:12px;font-weight:600}#svkBas .svkt{overflow:hidden;text-overflow:ellipsis;min-width:0}#svkBas .svkc:disabled{opacity:.5}' +
    'html body #svkBas .svkc.gc{background:linear-gradient(90deg,#1d2a5a,#2b3a6e);color:#e8ecff;border-color:#3b4a80}#svkBas .svkc.gc small{color:#c3ccf0}' +
    'html body #svkBas .svkg{min-height:44px;width:100%;display:flex;align-items:center;gap:8px;padding:0 12px;text-align:left;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;font-weight:800;text-shadow:none;box-shadow:none}#svkBas .svkg b{font-size:24px;line-height:1;margin-top:-3px;color:var(--acc)}' +
    '#hedefv .svkgr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}@media (min-width:640px){#hedefv .svkgr{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}}@media (max-width:359px){#svkBas .svkc[data-kson] small{display:none}html body #svkBas .svkc{padding:0 6px;font-size:12px}}' +
    'html body #hedefv button.svkk{display:flex;flex-direction:column;align-items:stretch;gap:4px;margin:0;padding:10px;min-height:104px;min-width:0;border-radius:14px;text-align:left}' +
    '.svkk .svku{display:flex;justify-content:space-between;align-items:flex-start;gap:6px;min-height:44px}.svkk .svki{width:42px;height:42px;flex:none;display:flex;align-items:center;justify-content:center;font-size:30px}.svkk .svki img{width:42px;height:42px;border-radius:9px;object-fit:cover}' +
    '.svkk b{font-size:14px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}.svkk>small{font-size:12px;color:var(--mute);line-height:1.3;font-weight:500}.svkk.odul{border-color:#D9A93C!important;box-shadow:0 0 0 1px #D9A93C!important}';
  document.head.appendChild(st);
  const hi = document.getElementById('hedefInfo'); if (hi && hi.parentNode) hi.parentNode.classList.add('svkEski');
  // oyuncu Savaş'ı ana ekrandan ya da sekmelerden açınca hep kutular gelsin
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target.closest || !e.target.closest('#kkHud,#kkGez,#kkBas,#tabs')) return;
    if (svkSec === null && !svkKulYol) { if (window.mapOpen || !window.selKind || window.selKind === 'none') return; }
    setTimeout(function () { if (window.mapOpen) return; svkAc(null); }, 0);
  });
})();
