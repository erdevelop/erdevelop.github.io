/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kale görünümleri (17.6)
   Lord sekmesinde "Kale görünümü" kartı. Köy sahnesindeki ana kalenin görünümü değişir; seçili görünüm küçük bir etki verir.
   · Açılma: Taş kale baştan; Orman kalesi Şehir çağı; Buz kalesi 💎300; Altın kale bir turnuva kupası; Kara kale bir kez kral olmak;
     Ejder kalesi Cihan Devleti çağı.
     17.48: 10 yeni görünüm elmasla: Hasat/Değirmen/Kuzey 💎200, Deniz/Gül 💎250, Bilge/Demir 💎300, Ay 💎400, Kartal 💎450, Kristal 💎600. Açılan görünüm kalıcıdır, istendiği an değiştirilir.
   · Resim: kucuk-krallik/sahne/kale-<id>.webp (sahne, şeffaf) ve kucuk-krallik/bina/kale-<id>.webp (kart) yüklenirse onlar kullanılır;
     yoksa ana kale resmi renk süzgeciyle (SVG feColorMatrix) boyanır. Resimler gelince kod değişmeden devreye girer.
   Durum: S.kale = { s: seçili, a: {id:1}, kr: bir kez kral oldu }. Yalnızca tanımlar; klInit icerikInit içinden çağrılır. */

const KL = {
  tas: { i: '🏰', n: ['Taş kale', 'Stone keep'], d: null, ac: ['Başlangıç', 'Default'], f: '' },
  orman: { i: '🌲', n: ['Orman kalesi', 'Forest hold'], k: ['w'], m: .03, d: ['odun üretimi', 'wood output'], ac: ['Şehir çağı', 'City age'],
    f: '<feColorMatrix type="hueRotate" values="48"/><feColorMatrix type="saturate" values="1.25"/>' },
  buz: { i: '❄️', n: ['Buz kalesi', 'Frost citadel'], k: ['egit'], m: -.05, d: ['eğitim süresi', 'training time'], ac: ['💎 300', '💎 300'], mc: 300,
    f: '<feColorMatrix type="saturate" values=".3"/><feColorMatrix type="matrix" values=".85 0 0 0 .06  0 .95 0 0 .1  0 0 1.12 0 .2  0 0 0 1 0"/>' },
  altin: { i: '✨', n: ['Altın kale', 'Golden keep'], k: ['loot'], m: .05, d: ['ganimet', 'loot'], ac: ['Turnuva kupası', 'Tournament trophy'],
    f: '<feColorMatrix type="matrix" values=".393 .769 .189 0 0  .349 .686 .168 0 0  .272 .534 .131 0 0  0 0 0 1 0"/><feColorMatrix type="saturate" values="1.9"/><feComponentTransfer><feFuncR type="linear" slope="1.12"/><feFuncG type="linear" slope="1.05"/></feComponentTransfer>' },
  kara: { i: '🖤', n: ['Kara kale', 'Black fortress'], k: ['guc'], m: .03, d: ['savaş gücü', 'battle power'], ac: ['Bir kez kral ol', 'Be king once'],
    f: '<feColorMatrix type="saturate" values=".15"/><feComponentTransfer><feFuncR type="linear" slope=".62" intercept=".04"/><feFuncG type="linear" slope=".55"/><feFuncB type="linear" slope=".6" intercept=".02"/></feComponentTransfer>' },
  ejder: { i: '🐉', n: ['Ejder kalesi', 'Dragon keep'], k: ['uretim'], m: .03, d: ['tüm üretim', 'all output'], ac: ['Cihan Devleti çağı', 'World Empire age'],
    f: '<feColorMatrix type="hueRotate" values="-28"/><feColorMatrix type="saturate" values="1.7"/><feComponentTransfer><feFuncR type="linear" slope="1.08"/><feFuncG type="linear" slope=".82"/><feFuncB type="linear" slope=".78"/></feComponentTransfer>' },
  // 17.48: yeni görünümler (yalnız resimli, süzgeçsiz)
  hasat: { i: '🌾', n: ['Hasat kalesi', 'Harvest castle'], k: ['f'], m: .03, d: ['yemek üretimi', 'food output'], ac: ['💎 200', '💎 200'], mc: 200, f: '' },
  bilge: { i: '📖', n: ['Bilge kalesi', "Scholar's castle"], k: ['aras'], m: -.05, d: ['araştırma süresi', 'research time'], ac: ['💎 300', '💎 300'], mc: 300, f: '' },
  degirmen: { i: '⚙️', n: ['Değirmen kalesi', 'Mill castle'], k: ['a'], m: .03, d: ['su üretimi', 'water output'], ac: ['💎 200', '💎 200'], mc: 200, f: '' },
  kuzey: { i: '🐎', n: ['Kuzey kalesi', 'Northern hall'], k: ['s'], m: .03, d: ['taş üretimi', 'stone output'], ac: ['💎 200', '💎 200'], mc: 200, f: '' },
  kartal: { i: '🦅', n: ['Kartal kalesi', 'Eagle hold'], k: ['guc'], m: .02, d: ['savaş gücü', 'battle power'], ac: ['💎 450', '💎 450'], mc: 450, f: '' },
  demir: { i: '🔨', n: ['Demir kalesi', 'Iron forge castle'], k: ['i'], m: .03, d: ['demir üretimi', 'iron output'], ac: ['💎 300', '💎 300'], mc: 300, f: '' },
  deniz: { i: '⚓', n: ['Deniz kalesi', 'Sea fortress'], k: ['loot'], m: .03, d: ['ganimet', 'loot'], ac: ['💎 250', '💎 250'], mc: 250, f: '' },
  gul: { i: '🌹', n: ['Gül kalesi', 'Rose castle'], k: ['egit'], m: -.03, d: ['eğitim süresi', 'training time'], ac: ['💎 250', '💎 250'], mc: 250, f: '' },
  ay: { i: '🌙', n: ['Ay kalesi', 'Moon citadel'], k: ['insa'], m: -.04, d: ['yapım süresi', 'building time'], ac: ['💎 400', '💎 400'], mc: 400, f: '' },
  kristal: { i: '💠', n: ['Kristal kalesi', 'Crystal castle'], k: ['uretim'], m: .02, d: ['tüm üretim', 'all output'], ac: ['💎 600', '💎 600'], mc: 600, f: '' }
};
/* 17.397: Taş kale ana bina seviyesiyle büyür: Sv 1'de minik kulübe, Sv 30'da eski ana kale resmi, Sv 80'de saray (Erdal).
   Her satır: [seviye, boy (ana kaleye oranı), haritada sancak direğinin dibi (resim enine oran), ad]. Resimler sahne/ ve bina/kale-sv<seviye>.webp;
   sv 30 = main.webp. Özel görünümlerin (Buz, Altın…) resmi değişmez, yalnız boyu büyür. */
const KL_KAD = [
  [1, .64, .68, ['Kulübe', 'Cabin']], [3, .7, .68, ['Uzun ev', 'Longhouse']], [6, .78, .83, ['Konak', 'Manor']], [10, .84, .8, ['Taş kule', 'Stone tower']],
  [15, .9, .77, ['Küçük kale', 'Small keep']], [20, .95, .83, ['Surlu kale', 'Walled castle']], [25, 1, .88, ['Dört kuleli kale', 'Four-tower castle']], [30, 1, .8, ['Büyük kale', 'Great castle']],
  [40, 1.05, .85, ['Sivri kuleli kale', 'Spired castle']], [50, 1.09, .93, ['Ulu kale', 'Grand castle']], [65, 1.13, .91, ['Kraliyet kalesi', 'Royal castle']], [80, 1.17, .96, ['Altın saray', 'Golden palace']]
];
const KL_KADB = [512, 560, .7]; // kademe resimlerinin eni, boyu ve taban ortasının yüksekliği (main.webp: 512, 512, KI_YENI.main)
function klKad(sv) { let i = 0; for (let n = 1; n < KL_KAD.length; n++) if ((sv || 1) >= KL_KAD[n][0]) i = n; return i; }
function klKadBen() { try { return klKad(S.lv.main); } catch (e) { return 0; } }
function klOlcek() { return KL_KAD[klKadBen()][1]; }
function klKadYol(tur, i) { const v = KL_KAD[i][0]; return v === 30 ? 'kucuk-krallik/' + tur + '/main.webp?v=' + (tur === 'bina' ? 4 : 3) : 'kucuk-krallik/' + tur + '/kale-sv' + v + '.webp?v=1'; }
// kademe atlayınca kısa kutlama: üstte küçük kart (oyunu durdurmaz); açık pencere, savaş sahnesi ya da çağ töreni varken bekler
function klKadKontrol() {
  const K = kale(), i = klKadBen();
  if (K.kd == null) K.kd = Math.min(i, 7); // eski oyun: Sv 30 resmi zaten görülüyordu, üstündeyse yeni kale bir kez kutlanır
  if (i < K.kd) K.kd = i;
  if (i === K.kd || document.hidden || !window.kkAcildi) return;
  if (Array.prototype.some.call(document.querySelectorAll('#cagM,#kkSah,#kkM,#hkM,#frkM'), function (m) { return !m.classList.contains('hide') && m.offsetWidth > 0; })) return;
  K.kd = i; try { save(); } catch (e) { }
  const ad = KL_KAD[i][3], e = document.createElement('button'); e.type = 'button'; e.id = 'klKut'; const o = $('klKut'); if (o) o.remove();
  e.innerHTML = '<img src="' + klKadYol('bina', i) + '" alt=""><span><small>' + kkL('Kalen büyüdü', 'Your castle has grown') + '</small><b>' + kkEsc(kkL(ad[0], ad[1])) + '</b><small>' + (KL_KAD[i + 1] ? kkL('Sıradaki görünüm: ana bina Sv ', 'Next look: main building Lv ') + KL_KAD[i + 1][0] : kkL('Kalen son hâline ulaştı', 'Your castle has reached its final form')) + '</small></span>';
  e.addEventListener('click', function () { e.remove(); }); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 6000);
  try { sfx('win'); } catch (x) { }
  const g = $('g-main'), im = g && g.querySelector('image.kkres'); // CSS animasyonu değil: sahne kkDur ile durdurulunca kale ilk karede soluk kalıyordu
  if (im && im.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { im.style.transformBox = 'fill-box'; im.style.transformOrigin = '50% 72%'; im.animate([{ transform: 'scale(.7)', opacity: .3 }, { transform: 'scale(1.07)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1000, easing: 'ease-out' }); }
}
function klIk(id) { const B = KL[id] || {}; return typeof IK_VAR !== 'undefined' && IK_VAR['kl-' + id] && typeof ikRes === 'function' ? ikRes('kl-' + id, B.i) : (B.i || ''); }
function kale() { if (!S.kale || typeof S.kale !== 'object') S.kale = { s: 'tas', a: { tas: 1 }, kr: 0 }; if (!S.kale.a) S.kale.a = { tas: 1 }; return S.kale; }
function klCag() { try { return stg(S.lv); } catch (e) { return 1; } }
// otomatik açılanlar (para gerektirmeyenler)
function klKosul(id) {
  const K = kale();
  if (id === 'tas') return true;
  if (id === 'orman') return klCag() >= 3;
  if (id === 'altin') return ((S.trn && S.trn.kup) || 0) > 0;
  if (id === 'kara') return !!(K.kr || (S.taht && S.taht.kral));
  if (id === 'ejder') return klCag() >= 7;
  return false;
}
function klDenetle() {
  const K = kale(); if (S.taht && S.taht.kral) K.kr = 1; let yeni = null;
  Object.keys(KL).forEach(function (id) { if (!K.a[id] && !KL[id].mc && klKosul(id)) { K.a[id] = 1; yeni = id; } });
  if (yeni && yeni !== 'tas') { try { const m = KL[yeni].i + ' ' + kkL('Yeni kale görünümü: ' + KL[yeni].n[0], 'New castle look: ' + KL[yeni].n[1]); kkOlay(m); toast(m); } catch (e) { } save(); }
}
function klBuf(k) {
  if (typeof S === 'undefined' || !S || !S.kale) return 1;
  const B = KL[S.kale.s]; if (!B || !B.k || !(S.kale.a || {})[S.kale.s]) return 1;
  const tek = k && k.length === 1 && 'wsfai'.indexOf(k) >= 0;
  return B.k.indexOf(k) >= 0 || (B.k[0] === 'uretim' && tek) ? 1 + B.m : 1;
}
function klSar() { const o = window.kkBuf; if (typeof o !== 'function' || o._kl) return; const w = function (k) { return o.apply(this, arguments) * klBuf(k); }; for (const f in o) w[f] = o[f]; w._kl = 1; window.kkBuf = w; }
function klYuzde(x) { return (x < 0 ? '−' : '+') + '%' + Math.round(Math.abs(x) * 100); }
// resimler: varsa gerçek resim, yoksa süzgeç
const _klRes = {};
function klResim(id, tur) {
  const a = tur + id; if (id === 'tas') return false;
  if (_klRes[a] === undefined) { _klRes[a] = 0; const im = new Image(); im.onload = function () { _klRes[a] = 1; klUygula(); const el = $('klv'); if (el) el._h = ''; klCiz(true); }; const yk = function () { im.src = 'kucuk-krallik/' + tur + '/kale-' + id + '.webp?v=3'; }; if (tur === 'bina') kkSonra(yk); else yk(); }
  return _klRes[a] === 1;
}
function klSuzgec() {
  if ($('klSvg')) return;
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = '<svg id="klSvg" width="0" height="0"><defs>' + Object.keys(KL).filter(function (id) { return KL[id].f; }).map(function (id) { return '<filter id="kkKale-' + id + '" color-interpolation-filters="sRGB">' + KL[id].f + '</filter>'; }).join('') + '</defs></svg>';
  document.body.appendChild(d);
}
function klUygula() {
  const g = $('g-main'); if (!g) return; const im = g.querySelector('image.kkres'); if (!im) return;
  const id = kale().s || 'tas', B = KL[id] || KL.tas, h = im.getAttribute('href') || '';
  // süzgeç resmin kabına (kkic) konur: koy.js'teki CSS filter kuralı resmin kendi filter niteliğini ezer
  const set = function (a, v) { const el = a === 'filter' ? (im.parentNode && im.parentNode.classList && im.parentNode.classList.contains('kkic') ? im.parentNode : im) : im; if (v == null) { if (el.hasAttribute(a)) el.removeAttribute(a); } else if (el.getAttribute(a) !== v) el.setAttribute(a, v); };
  const i = klKadBen(), oz = klResim(id, 'sahne'), kd = !oz && KL_KAD[i][0] !== 30, ol = KL_KAD[i][1];
  // boy ve yer: taban ortası hep aynı noktada kalır
  const w = KOY_EN.main * ol, b = w * KI_KALE_BAS * (kd ? KL_KADB[1] / KL_KADB[0] : 1);
  set('x', (-w / 2).toFixed(1)); set('y', (-b * (kd ? KL_KADB[2] : KI_YENI.main)).toFixed(1)); set('width', w.toFixed(1)); set('height', b.toFixed(1));
  const sk = g.querySelector('.kkisk'); if (sk) sk.setAttribute('transform', 'scale(' + ol + ')');
  const bi = document.querySelector('#c-main>.bimg'), by = klKadYol('bina', i); if (bi && bi.getAttribute('src') !== by) bi.setAttribute('src', by);
  if (oz) { set('href', 'kucuk-krallik/sahne/kale-' + id + '.webp?v=3'); set('filter', null); return; }
  const y = klKadYol('sahne', i); if (h !== y) set('href', y);
  if (B.f) { klSuzgec(); set('filter', 'url(#kkKale-' + id + ')'); } else set('filter', null);
}
function klSec(id) {
  const K = kale(), B = KL[id]; if (!B) return;
  if (!K.a[id]) {
    if (B.mc) {
      if ((S.mc || 0) < B.mc) return toast(kkL('💎 ' + B.mc + ' gerek', '💎 ' + B.mc + ' needed'));
      S.mc -= B.mc; K.a[id] = 1; try { sfx('coin'); } catch (e) { }
    } else return toast('🔒 ' + kkL(B.ac[0], B.ac[1]));
  }
  K.s = id; klUygula(); save(); render(); klCiz(true);
  toast(B.i + ' ' + kkL(B.n[0] + ' seçildi', B.n[1] + ' selected'));
}
function klOnizle(id) {
  if (klResim(id, 'bina')) return '<img loading="lazy" src="kucuk-krallik/bina/kale-' + id + '.webp?v=3" alt="">';
  return '<svg viewBox="0 0 100 100"><image href="' + klKadYol('bina', klKadBen()) + '" width="100" height="100"' + (KL[id].f ? ' filter="url(#kkKale-' + id + ')"' : '') + '/></svg>';
}
function klHtml() {
  const K = kale(); klSuzgec();
  let h = '<div class="top"><h3>' + kartIk('kalegorunum', '🏰') + ' ' + kkL('Kale görünümü', 'Castle look') + '</h3><span class="lv">' + Object.keys(K.a).length + ' / ' + Object.keys(KL).length + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Köydeki ana kalenin görünümünü değiştirir. Etkiyi yalnız seçili görünüm verir. Taş kale ana bina yükseldikçe yeni bir hâl alır; öbür görünümler yalnız büyür.', 'Changes how the castle looks in your village. Only the selected look gives its effect. The Stone keep takes a new form as the main building rises; the other looks only grow in size.') + '</small></p><div class="klg">';
  h += Object.keys(KL).map(function (id) {
    const B = KL[id], ac = !!K.a[id], sec = K.s === id;
    return '<button class="klk' + (sec ? ' kls' : '') + (ac ? '' : ' klz') + '" data-kls="' + id + '"><span class="klo">' + klOnizle(id) + '</span><b>' + klIk(id) + ' ' + kkL(B.n[0], B.n[1]) + '</b><small>' + (B.d ? kkL(B.d[0], B.d[1]) + ' ' + klYuzde(B.m) : kkL('etki yok', 'no effect')) + '</small><small class="kla">' + (sec ? '✓ ' + kkL('Seçili', 'Selected') : ac ? kkL('Seç', 'Select') : '🔒 ' + kkL(B.ac[0], B.ac[1])) + '</small></button>';
  }).join('');
  return h + '</div>';
}
function klCiz(zorla) {
  const el = $('klv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = klHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function klKur(deneme) {
  const hv = $('bnv') || (deneme > 6 ? $('hanv') : null); if (!hv) { if ((deneme || 0) < 30) setTimeout(function () { klKur((deneme || 0) + 1); }, 500); return; }
  if ($('klv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'klv'; hv.after(a);
  a.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation(); if (b.dataset.kls) klSec(b.dataset.kls); });
  klCiz(true);
}
function klInit() {
  const st = document.createElement('style');
  st.textContent = '#klv .klg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#klv .klk{min-width:0;overflow-wrap:anywhere}#klv .klk{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;border-radius:12px;border:1px solid var(--line);background:transparent;color:inherit;font:inherit;text-align:center;line-height:1.2;cursor:pointer}#klv .klk.kls{box-shadow:0 0 0 2px #c9a227;background:rgba(201,162,39,.12)}#klv .klk.klz .klo{opacity:.45;filter:grayscale(.6)}#klv .klo{width:64px;height:64px;display:block}#klv .klo svg,#klv .klo img{width:100%;height:100%;display:block;object-fit:contain}#klv .klk b{font-size:12px}#klv .klk small{font-size:10.5px;color:var(--mute)}#klv .klk .kla{color:inherit;font-weight:600}';
  document.head.appendChild(st);
  const s2 = document.createElement('style');
  s2.textContent = '#klKut{position:fixed;z-index:130;left:50%;top:56%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);padding:8px 18px 8px 10px;border-radius:16px;border:2px solid #d9b25c;background:rgba(36,24,14,.94);color:#f6ead0;font:inherit;text-align:left;box-shadow:0 8px 28px rgba(0,0,0,.45);cursor:pointer;animation:klKut .5s ease-out both}#klKut img{width:84px;height:84px;object-fit:contain;flex:none}#klKut span{display:flex;flex-direction:column;gap:2px;min-width:0}#klKut b{font-size:18px;color:#ffe9a8}#klKut small{font-size:12px;color:#f6ead0}@keyframes klKut{from{opacity:0;transform:translate(-50%,-24px)}to{opacity:1;transform:translate(-50%,0)}}@media(prefers-reduced-motion:reduce){#klKut{animation:none}}';
  document.head.appendChild(s2);
  try { klUygula(); } catch (e) { } // ilk karede doğru kademe (büyük kale görünüp küçülmesin)
  klSar(); setTimeout(function () { klKur(0); klDenetle(); klUygula(); }, 600);
  setInterval(function () { try { klUygula(); klKadKontrol(); } catch (e) { } }, 1500);
  setInterval(function () { try { klDenetle(); klUygula(); klCiz(false); } catch (e) { } }, 4000);
}
