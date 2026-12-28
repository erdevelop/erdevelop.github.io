/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ana ekran strateji oyunu düzeni (17.96)
   Erdal mobil strateji oyunlarındaki gibi bir ana ekran istedi: sahne bütün ekranı kaplar, düğmeler yuvarlak çerçeveli simgelerdir.
   Yalnız ana ekranda (body.kkEv) çalışır; bölüm ekranlarında eski üst şerit, sekme satırı ve alt çubuk aynen durur.
   · Sol üst: lord portresi (kale seviyesi rozeti) → Profil; altında lord gücü ve Ayarlar.
   · Sağ üst: yuvarlak kaynak rozetleri, altında ⚡ 😄 👥 ⚔️ satırı ve mevsim/hava/seri çipleri (#kkSerit buraya taşınır).
     Kaynaklara dokunmak eski kaynak şeridini ve kartlarını açar (html.hudKlasik); kartlar kapanınca düzen geri gelir.
   · Sol sütun: Etkinlik, Görevler, Posta, Lord, Lonca, Araştırma, Çanta. Sağda Komutan. Alt köşeler: Binalar, Ordu | Savaş, Harita.
   Düğmeler gizli asıl düğmeleri (sekme, alt çubuk, posta...) tıklar; yani eski kodun hepsi aynen çalışır.
   Sekme kilitliyse düğmesi görünmez; sekmede kırmızı nokta (kknok) varsa düğmede de görünür.
   17.97: bölüm ekranları (Binalar, Ordu...) pencere gibi (html.hudBol): üstte tek koyu başlık (kaleye dön, bölüm adı, kaynaklar),
   altta yalnız o bölümün alt sekmeleri yuvarlak düğme; alt çubuk (#kkGez), kaynak şeridi ve mevsim çipleri gizli.
   Bölümler arasında ana ekrandan geçilir. Başlıktaki kaynaklara dokunmak kaynak kartlarını aç/kapa yapar.
   Yalnızca tanımlar; hudInit icerikInit içinden (aeInit sonrası) çağrılır. */

// [kimlik, simge, Türkçe ad, İngilizce ad, ne yapar: 't:x' sekme, 'g:x' alt çubuk grubu, 'b:id' düğme, 'etk' etkinlik çipi]
const HUD_SOL = [
  // 17.336: Öneri / Hata bildir (oneri.js); ilk satır menünün en altında
  ['onr', 'me-hokka', 'Öneri', 'Feedback', 'f:onrAc'],
  // 17.287: Ansiklopedi (ansiklopedi.js); sütun ters dizildiği için ilk satır menünün en altında
  ['ans', 'u-ansiklopedi', 'Ansiklopedi', 'Encyclopedia', 'f:ansAc'],
  // Gök Diyarı (gokdiyari.js); Hanedanlık'tan önce görünmez (gokAcik)
  ['gok', 'gk-gok', 'Gök Diyarı', 'Sky Realm', 'f:gokAc'],
  ['etk', 'u-etkinlik', 'Etkinlik', 'Events', 'etk'],
  ['g', 't-g', 'Görevler', 'Quests', 't:g'],
  ['l', 't-l', 'Lord', 'Lord', 't:l'],
  // 17.205: Tüccar menüden çıktı (Binalar bölümünde), Arena menüden çıktı (Savaş bölümünde): her sekme tek düğmeden açılır (Erdal, "B: Tekrarsız")
  // 17.134: Çanta Krallık menüsünde en üstte (Erdal); önceden yalnız Görevler bölümünden açılıyordu. Sütun ters dizildiği için sondaki en üstte
  ['c', 't-c', 'Çanta', 'Bag', 't:c']
];
// 17.103: aynı bölümü açan çift düğmeler birleşti (Lonca → Lord, Araştırma → Binalar, Çanta → Görevler, Komutan → Ordu (17.117));
// sağdaki büyük düğme Arena, solda Tüccar. Birleşen sekmenin rozeti onu açan düğmede görünür (HUD_KAPSA).
const HUD_SAG = ['a', 't-a', 'Arena', 'Arena', 't:a'];
// 17.118: sağ kenarda tek başına Lonca (Erdal); rozeti artık Lord'da değil burada
const HUD_LON = ['n', 't-n', 'Lonca', 'Guild', 't:n'];
const HUD_KAPSA = { b: ['b', 'r', 'u', 't'], g: ['g'], l: ['l'], o: ['o', 'k', 'h', 'v', 'e'], s: ['s', 'a'] };
const HUD_GRUP_NE = { koy: 't:b', krl: 't:l', lonca: 't:n', gorev: 't:g', ben: 't:p', ordu: 't:o', savas: 't:s' };
// 17.123: Posta Krallık menüsünden çıktı, alt sırada Ordu ile Krallık arasında (Erdal)
const HUD_POS = ['posta', 'u-posta', 'Posta', 'Mail', 'b:postaBtn'];
const HUD_ALT = [
  ['b', 't-b', 'Binalar', 'Buildings', 't:b', 'hudB'],
  ['ordu', 't-o', 'Ordu', 'Army', 't:o', ''],
  ['savas', 't-s', 'Savaş', 'War', 't:s', ''],
  ['harita', 'u-harita', 'Harita', 'Map', 'b:mapBtn', 'hudB']
];
const HUD_KAY = [['w', 'k-w', 0], ['s', 'k-s', 1], ['i', 'k-i', 5], ['f', 'k-f', 2], ['a', 'k-a', 3], ['g', 'k-g', 4]];
var hudBek = 0;

// 17.100: kaynak sayıları kısa (6.184 · 59,9K · 312K · 1,2M); şeritte "312.099" gibi uzun yazılar üstte çok yer kaplıyordu
function hudKisa(v) {
  v = String(v || '').trim();
  // 17.211: fmt ile kısaltılmış sayılar ("71,6Mr", "1,94Mn") en çok 5 karaktere iner; 320 px'te üst şeritteki sayılar birbirine değiyordu
  const m = /^(\d+)([.,]\d+)?\s?(Mn|Mr|Tn|Kd|Kn|Sk|M|B|T|Qa|Qi|Sx)$/.exec(v);
  if (m) return m[1] + (m[2] && m[1].length < 2 ? m[2].slice(0, 2) : '') + m[3];
  if (!/^[\d.,]+$/.test(v)) return v;
  const n = parseInt(v.replace(/[.,]/g, ''), 10); if (!isFinite(n)) return v;
  const k = function (x, d) { return (Math.floor(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ',').replace(/,0+$/, ''); };
  if (n >= 1e9) return k(n / 1e9, n >= 1e10 ? 0 : 1) + 'B';
  if (n >= 1e6) return k(n / 1e6, n >= 1e7 ? 0 : 1) + 'M';
  if (n >= 1e4) return k(n / 1e3, n >= 1e5 ? 0 : 1) + 'K';
  return v;
}
function hudAcik() { return !!document.getElementById('kkHud') && document.body.classList.contains('kkEv') && !document.documentElement.classList.contains('hudKlasik'); }
function hudSekme(t) {
  let tb = document.querySelector('#tabs .tab[data-t="' + t + '"]');
  // 17.121: sekme henüz kilitliyse aynı düğmenin kapsadığı ilk açık sekme (ör. Ordu kilitliyken Kışla)
  if (tb && (tb.classList.contains('kkGizli') || tb.classList.contains('hide')) && HUD_KAPSA[t]) { const x = HUD_KAPSA[t].map(function (k) { return document.querySelector('#tabs .tab[data-t="' + k + '"]'); }).find(function (e) { return e && !e.classList.contains('kkGizli') && !e.classList.contains('hide'); }); if (x) tb = x; }
  if (!tb) return;
  if (!tb.classList.contains('on')) { tb.classList.remove('gzGizli'); tb.click(); try { if (typeof turSekmeAc === 'function') turSekmeAc(tb); } catch (e) { } }
  try { gezCiz(); gezOdak(true); gezUste(false); } catch (e) { }
}
function hudYap(ne) {
  try { sfx('tap'); } catch (e) { }
  const k = ne.slice(0, 2), v = ne.slice(2);
  if (ne === 'etk') { const c = document.querySelector('#kkSerit [data-sc="etk"]'); if (c) c.click(); return; }
  if (k === 't:') return hudSekme(v);
  if (k === 'g:') { try { gezBas(v); } catch (e) { } return; }
  if (k === 'f:') { try { if (typeof window[v] === 'function') window[v](); } catch (e) { } return; }
  if (k === 'b:') { const o = document.getElementById(v); if (o) o.click(); if (v === 'ayarBtn') setTimeout(function () { try { gezAyarKoy(); } catch (e) { } }, 60); }
}
function hudKlasik(on) {
  const h = document.documentElement; if (h.classList.contains('hudKlasik') === !!on) return;
  h.classList.toggle('hudKlasik', !!on);
  try { gezResKoy(!!on); } catch (e) { }
  setTimeout(function () { try { aeBoy(); kzUygula(); gezCiz(); } catch (e) { } }, 30);
}
function hudDugme(r, cls) {
  return '<button type="button" class="hudD ' + (cls || '') + '" data-h="' + r[0] + '" data-ne="' + r[4] + '"><span class="hudC"><img src="kucuk-krallik/ikon/' + r[1] + '.webp' + (r[0] === 'g' ? '?v=3' : '') + '" alt="" decoding="async"><i class="hudN hide"></i></span><span class="hudL">' + kkL(r[2], r[3]) + '</span></button>';
}
// sekme (ya da grup) açık mı, rozeti ne
function hudDurum(ne) {
  const k = ne.slice(0, 2), v = ne.slice(2);
  if (k === 't:') {
    const tb = document.querySelector('#tabs .tab[data-t="' + v + '"]'), ac = function (x) { return !!x && !x.classList.contains('kkGizli') && !x.classList.contains('hide'); };
    const L = (HUD_KAPSA[v] || [v]).map(function (t) { return document.querySelector('#tabs .tab[data-t="' + t + '"]'); }).filter(ac);
    // 17.121: birleşik düğme (Ordu = Ordu+Kışla+Komutan...) içindeki sekmelerden biri açıksa görünür; yoksa ilk açılan Kışla'da düğme gizli kalıyordu
    return { var: ac(tb) || L.length > 0, nok: L.some(function (x) { return x.classList.contains('kknok'); }), bil: L.some(function (x) { return x.classList.contains('kkbil'); }), yeni: L.some(function (x) { return x.classList.contains('kkYeniBek'); }) };
  }
  if (k === 'g:') { let L = []; try { L = gezSekmeler(v); } catch (e) { } return { var: L.length > 0, nok: L.some(function (x) { return x.classList.contains('kknok'); }), bil: L.some(function (x) { return x.classList.contains('kkbil'); }), yeni: L.some(function (x) { return x.classList.contains('kkYeniBek'); }) }; }
  if (ne === 'etk') { const c = document.querySelector('#kkSerit [data-sc="etk"]'), n = c && c.querySelector('.setkN'); return { var: !!c, say: n ? n.textContent.trim() : '' }; }
  if (k === 'b:') {
    const o = document.getElementById(v); if (!o) return { var: false };
    const pr = o.querySelector('.prz'), say = pr && !pr.classList.contains('hide') ? pr.textContent.trim() : '';
    return { var: !o.classList.contains('kkGizliD') && !(v === 'mapBtn' && o.classList.contains('hide')), say: say, sayBil: !!(say && pr.classList.contains('bil')) };
  }
  if (ne === 'f:gokAc') return { var: typeof gokAcik === 'function' && gokAcik() };
  return { var: true };
}
function hudCiz() {
  hudBek = 0;
  const hud = document.getElementById('kkHud'); if (!hud) return;
  const H = document.documentElement;
  if (H.classList.contains('hudKlasik') && H.classList.contains('kkResK')) hudKlasik(false); // kaynak kartları kapandı → düzen geri
  const on = hudAcik();
  if (H.classList.contains('hudOn') !== on) { H.classList.toggle('hudOn', on); setTimeout(function () { try { aeBoy(); kzUygula(); } catch (e) { } }, 0); }
  let bol = false; try { bol = !on && document.body.classList.contains('kkGez') && !document.body.classList.contains('kkEv') && !H.classList.contains('kkBaslaBek'); } catch (e) { }
  if (H.classList.contains('hudBol') !== bol) { H.classList.toggle('hudBol', bol); setTimeout(function () { try { gezCiz(); } catch (e) { } }, 0); }
  if (bol) hudBasCiz();
  if (!on) { if (H.classList.contains('hudMkAc')) hudMenu(false); return; }
  // düğmeler
  hud.querySelectorAll('.hudD[data-ne]').forEach(function (b) {
    const d = hudDurum(b.dataset.ne); b.classList.toggle('hide', !d.var);
    // 17.147: kırmızı rozet yalnız ödül / acil iş; okunmamış mektup ve yeni açılanlar sade (altın) rozet
    const y = d.say || (d.nok ? '!' : ''), bil = d.say ? !!d.sayBil : !d.nok && !!d.bil, n = b.querySelector('.hudN');
    if (n) { if (n.textContent !== y) n.textContent = y; n.classList.toggle('hide', !y && !bil); n.classList.toggle('bil', bil); }
    b.classList.toggle('hudYeni', !!d.yeni);
  });
  // 17.114: Krallık düğmesi: içindeki düğmelerden kaçında rozet varsa o sayı; yeni açılan varsa nabız
  { const mk = hud.querySelector('#hudMk'), ic = [].slice.call(hud.querySelectorAll('.hudSag .hudD:not(.hide)'));
    const n = ic.filter(function (b) { const x = b.querySelector('.hudN'); return x && !x.classList.contains('hide') && !x.classList.contains('bil'); }).length, nn = mk.querySelector('.hudN'), y = n ? String(n) : '';
    if (nn.textContent !== y) nn.textContent = y; nn.classList.toggle('hide', !n);
    mk.classList.toggle('hudYeni', ic.some(function (b) { return b.classList.contains('hudYeni'); })); mk.classList.toggle('hide', !ic.length); }
  // portre, seviye, güç
  let p = '', ar = ''; try { p = kAyar && kAyar.por && porVar(kAyar.por) ? kAyar.por : ''; ar = (kAyar && kAyar.arma) || ''; } catch (e) { }
  const ph = p ? '<img src="' + porYol(p) + '" alt="">' : '<b>' + kkEsc(ar || '🏰') + '</b>';
  const pc = hud.querySelector('#hudPor .hudC'); if (pc._h !== ph) { pc._h = ph; pc.innerHTML = ph; }
  let sv = 1; try { sv = S.lv.main || 1; } catch (e) { }
  const sve = hud.querySelector('#hudSv'); if (sve.textContent !== String(sv)) sve.textContent = sv;
  let g = ''; try { g = fmt(Math.round(score().t)); } catch (e) { }
  const ge = hud.querySelector('#hudGuc b'); if (ge.textContent !== g) ge.textContent = g;
  // kaynaklar: kaynak şeridindeki sayılar (oyun onları zaten güncel tutar)
  const mini = document.getElementById('kkMini');
  const say = function (i) { const e = mini && mini.querySelector('[data-chx="' + i + '"] .kmv'); return e ? e.textContent : ''; };
  // 17.213: oyun başında kilitli kaynaklar (#kkMini'de yoklar) üst şeritte sayısız boş simge olarak görünmesin
  const varm = function (i) { return !mini || !mini.children.length || !!mini.querySelector('[data-chx="' + i + '"]'); };
  hud.querySelectorAll('#hudKay .hudK').forEach(function (k) { const yok = !varm(+k.dataset.i); if (k.hidden !== yok) k.hidden = yok; const v = hudKisa(say(+k.dataset.i)), b = k.querySelector(':scope>b'); if (b.textContent !== v) b.textContent = v; });
  const st = '⚡ ' + say(7) + '  😄 ' + say(8) + '  👥 ' + hudKisa(say(9)) + '  ⚔️ ' + hudKisa(say(10)), se = hud.querySelector('#hudDur');
  if (se.textContent !== st) se.textContent = st;
  hudUstSigdir(hud);
  // mevsim çipleri sağ üstte, kaynakların altında
  const sr = document.getElementById('kkSerit'), ust = hud.querySelector('#hudUst');
  if (sr) H.style.setProperty('--hudSerit', Math.round(ust.getBoundingClientRect().bottom + 4) + 'px');
  H.style.setProperty('--hudPorAlt', Math.round(hud.querySelector('#hudPorW').getBoundingClientRect().bottom) + 'px');
  H.style.setProperty('--hudUstAlt', Math.round(Math.max(ust.getBoundingClientRect().bottom, sr && sr.offsetHeight ? sr.getBoundingClientRect().bottom : 0, hud.querySelector('#hudPorW').getBoundingClientRect().bottom)) + 'px');
  hudHedefCiz(hud);
  const zu = Math.round(hudZoomUst()); if (hud._zu !== zu) { hud._zu = zu; try { kzUygula(); } catch (e) { } }
}
// 17.233: kaynak çekmecesi. Açık/kapalı kAyar.kayGiz'de saklanır (html.hudCekik).
function hudCekKapali() { try { return !!(kAyar && kAyar.kayGiz); } catch (e) { return false; } }
function hudCekmece(ac) {
  const H = document.documentElement, kay = document.getElementById('hudKay'), b = document.getElementById('hudCek');
  if (ac === undefined) ac = H.classList.contains('hudCekik');
  try { kAyar.kayGiz = !ac; kSak(); } catch (e) { }
  if (!kay) { H.classList.toggle('hudCekik', !ac); return; }
  const w = kay.scrollWidth;
  kay.classList.add('kyAn');
  if (ac) { // 0 → doğal genişlik, sonra serbest bırak
    kay.style.maxWidth = '0px'; H.classList.remove('hudCekik'); void kay.offsetWidth; kay.style.maxWidth = w + 'px';
  } else { // doğal genişlik → 0
    kay.style.maxWidth = w + 'px'; void kay.offsetWidth; kay.style.maxWidth = ''; H.classList.add('hudCekik');
  }
  clearTimeout(kay._ct); kay._ct = setTimeout(function () { kay.classList.remove('kyAn'); if (!H.classList.contains('hudCekik')) kay.style.maxWidth = ''; }, 320);
  if (b) b.setAttribute('aria-expanded', ac ? 'true' : 'false');
  hudIste();
}
// 17.174: dar ekranda üst şerit sığsın. Sol üstteki güç + ayar çarkı ile kaynak rozetleri
// üst üste binmesin, sağdaki rozetler ve ⚡ satırı ekrandan taşmasın: rozet boyu (--ks) ve
// ⚡ satırının yazı boyu kalan genişliğe göre küçülür (en çok 40 px / 11 px).
function hudUstSigdir(hud) {
  const ust = hud.querySelector('#hudUst'), kay = hud.querySelector('#hudKay'), dur = hud.querySelector('#hudDur'), sol = hud.querySelector('#hudPorW');
  if (!ust || !kay || !ust.offsetWidth) return;
  const W = document.documentElement.clientWidth || window.innerWidth, sr = sol.getBoundingClientRect();
  const sag = Math.max(0, W - ust.getBoundingClientRect().right), solR = sr.width ? sr.right : 0;
  const yer = Math.max(120, Math.floor(W - sag - solR - 8));
  if (ust._yer !== yer) { ust._yer = yer; ust.style.maxWidth = yer + 'px'; }
  const n = kay.querySelectorAll('.hudK:not([hidden])').length || 7;
  const ks = Math.max(24, Math.min(40, Math.floor((yer - 23 - (n - 1) * 4) / n))); // 23: çekmece oku (17.233)
  if (kay._ks !== ks) { kay._ks = ks; kay.style.setProperty('--ks', ks + 'px'); }
  // ⚡ satırı: doğal genişliği ölçüp yazıyı sığdır (titreme olmasın diye yalnız değişince yaz)
  const fs = parseFloat(dur.style.getPropertyValue('--durFs')) || 11, dogal = (dur.scrollWidth - 18) * 11 / fs + 18;
  const yeni = dogal > yer ? Math.max(8, Math.floor(11 * (yer - 18) / (dogal - 18) * 2) / 2) : 11;
  if (yeni !== fs) dur.style.setProperty('--durFs', yeni + 'px');
}
// 17.97: bölüm ekranının başlığı
function hudBasCiz() {
  const b = document.getElementById('kkBas'); if (!b) return;
  const on = document.querySelector('#tabs .tab.on');
  // 17.205: başlıkta bölümü açan düğmenin adı (Ordu, Savaş, Binalar...); alttaki seçili sekme ayrıca parlar. Önceden sekme adıydı: "Ordu" düğmesi → "Ordu" sekmesi çifti
  let ad = on ? on.textContent.trim() : '';
  try { const ne = on && HUD_GRUP_NE[gezGrup(on.dataset.t)], l = ne && document.querySelector('#kkHud [data-ne="' + ne + '"] .hudL'); if (l && l.textContent.trim()) ad = l.textContent.trim(); } catch (e) { }
  const ae = b.querySelector('.bsAd'); if (ae.textContent !== ad) ae.textContent = ad;
  const mini = document.getElementById('kkMini');
  b.querySelectorAll('.bsK>span').forEach(function (k) { const yok = !!mini && mini.children.length > 0 && !mini.querySelector('[data-chx="' + k.dataset.i + '"]'); if (k.hidden !== yok) k.hidden = yok; const e = mini && mini.querySelector('[data-chx="' + k.dataset.i + '"] .kmv'), v = e ? hudKisa(e.textContent) : '', x = k.querySelector(':scope>b'); if (x.textContent !== v) x.textContent = v; });
  b.querySelector('.bsK').setAttribute('aria-expanded', document.documentElement.classList.contains('kkResK') ? 'false' : 'true');
  hudBasSigdir(b);
}
// 17.205: bölüm adı telefonda "O.." diye kesiliyordu; ad tam yazılır, sığmazsa kaynak rozetleri iki adımda küçülür (yalnız ad/sayılar/genişlik değişince ölçülür)
var _hbsAnah = '';
function hudBasSigdir(b) {
  if (!b.offsetWidth) return;
  const W = document.documentElement.clientWidth || window.innerWidth, ks = b.querySelector('.bsK');
  const anah = b.textContent + '|' + b.offsetWidth + '|' + W; if (anah === _hbsAnah) return; _hbsAnah = anah;
  // sayılar kendi kutusundan taşıyorsa (yan yana binerler) ya da başlık satırı taşıyorsa sığmıyor demektir
  const asti = function () { const a = b.querySelector('.bsAd'); return (ks && ks.getBoundingClientRect().right > W) /* 17.350: taşan başlık sayfayı genişletince b.clientWidth de büyüyor, ekrana göre ölç */ || b.scrollWidth > b.clientWidth + 1 || (a && a.scrollWidth > a.clientWidth + 1) || Array.prototype.some.call(b.querySelectorAll('.bsK>span'), function (k) { const x = k.querySelector('b'); return x && x.scrollWidth > k.clientWidth + 1; }); };
  b.classList.remove('bsS1', 'bsS2', 'bsS3', 'bsS4');
  if (asti()) { b.classList.add('bsS1'); if (asti()) { b.classList.add('bsS2'); if (asti()) { b.classList.add('bsS3'); if (asti()) b.classList.add('bsS4'); } } }
}
function hudEve() {
  try { sfx('tap'); } catch (e) { }
  try { if (gezAktif() === 'koy') gezOdak(false); else gezBas('koy'); gezOdak(false); gezUste(false); } catch (e) { }
}
// 17.112: sol altta Binalar'ın üstünde "Sıradaki hedef" düğmesi (Erdal): sıradaki hedef kartının yaptığını yapar (kkHedefGit)
function hudHedefCiz(hud) {
  const b = hud.querySelector('#hudHdf'); if (!b) return;
  // 17.119: Lonca sağ altta, Harita'nın üstünde; Hedef'in karşılığı, aynı sabit yükseklikte (Erdal "sağ derken aşağı demek istedim")
  { const lw = hud.querySelector('#hudLonW'), hr = hud.querySelector('.hudAlt .hudB[data-h="harita"]'); if (lw) {
    let a2 = typeof hbTaban === 'function' ? hbTaban() : 142; if (hr && hr.offsetHeight) a2 = Math.max(a2, window.innerHeight - hr.getBoundingClientRect().top + 6);
    a2 = Math.round(a2) + 'px'; if (lw.style.bottom !== a2) lw.style.bottom = a2; } }
  let h = null; try { if (typeof kkHedefRender === 'function') kkHedefRender(); h = typeof _hdfSon !== 'undefined' ? _hdfSon : null; } catch (e) { }
  b.classList.toggle('hide', !h); document.documentElement.classList.toggle('hudHdfVar', !!h);
  if (!h) return;
  const ic = b.querySelector('.hudC>b'); if (ic.textContent !== h.ic) ic.textContent = h.ic;
  const t = kkL('Sıradaki hedef: ', 'Next goal: ') + h.t; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); }
  let R = null; try { R = S.rehber; } catch (e) { } b.classList.toggle('hudYeni', !!(R && R.v === 4 && !R.fin && !R.hide));
  // yer: zoom satırı (haber/bildirimlerin üstü) ile aynı hizada, Binalar düğmesinin üstünde; iş sırası sütunu bunun üstünde biter
  const bn = hud.querySelector('.hudAlt .hudB'), ih = window.innerHeight;
  // 17.118: sabit yer: haber şeridinin üstü (hbTaban). Önceden bildirim yığınının/haberin üstünü izliyordu ve onlar açılıp kapandıkça kayıyordu
  let alt = typeof hbTaban === 'function' ? hbTaban() : 142;
  if (bn && bn.offsetHeight) alt = Math.max(alt, ih - bn.getBoundingClientRect().top + 6);
  alt = Math.round(alt); const H = document.documentElement;
  if (b._alt !== alt) { b._alt = alt; b.style.bottom = alt + 'px'; }
  const ust = Math.round(alt + (b.offsetHeight || 70) + 8) + 'px'; if (H.style.getPropertyValue('--hudHdfUst') !== ust) H.style.setProperty('--hudHdfUst', ust);
}
function hudHedefGit() {
  try { sfx('tap'); } catch (e) { }
  const h = typeof _hdfSon !== 'undefined' ? _hdfSon : null; if (!h) return;
  try { toast(h.ic + ' ' + h.t); } catch (e) { }
  try { kkHedefGit(); } catch (e) { }
}
// 17.114: Erdal sağdaki dikey düğmeleri (Arena, Etkinlik, Görevler, Posta, Lord, Tüccar) altta Ordu ile Savaş arasında tek düğmeye topladı ("A: Sütun").
// Dokununca .hudSag düğmenin üstünde tek sütun olarak açılır, arka plan kararır; bir düğmeye, perdeye ya da yeniden ana düğmeye dokununca kapanır.
function hudMenu(ac) {
  const H = document.documentElement; if (ac === undefined) ac = !H.classList.contains('hudMkAc');
  H.classList.toggle('hudMkAc', !!ac);
  const mk = document.getElementById('hudMk'); if (mk) mk.setAttribute('aria-expanded', ac ? 'true' : 'false');
  if (ac && mk) { const r = mk.getBoundingClientRect(); H.style.setProperty('--hudMkAlt', Math.round(window.innerHeight - r.top + 8) + 'px'); }
  try { if (typeof turCiz === 'function') turCiz(); } catch (e) { }
}
function hudIste() { if (hudBek) return; hudBek = 1; requestAnimationFrame(hudCiz); }
// 17.104: ana ekranda zoom düğmeleri yatay, ekranın altında ortada (haber şeridinin üstünde); px, ekranın altından
function hudZoomYer() {
  // 17.138: Erdal zoom düğmelerini eski yerine, sağ üste (kaynak/mevsim çiplerinin altına) geri aldırdı; null = koy.js dikey sütun, ust0 = hudZoomUst()
  return null;
  // eslint-disable-next-line no-unreachable
  if (!document.documentElement.classList.contains('hudOn')) return null;
  // 17.107: haber şeridinin ve bildirimlerin üstü (iPhone alt boşluğu dahil; önceden sabit 142 px şeridin arkasında kalıyordu)
  if (typeof hbZoomAlt === 'function') return { alt: hbZoomAlt() + 4 };
  return { alt: window.innerHeight <= 560 ? 50 : 142 };
}
// zoom düğmeleri (koy.js kzDugme) sahnenin sağ üstünde: düzen açıkken sağdaki Komutan düğmesinin altına iner
let _hudZu = null;
function hudZoomUst() {
  // 17.355: sahne sürüklenirken düğmelerin yeri değişmez; her karede stil ve yerleşim yeniden ölçülmesin
  if (_hudZu != null && typeof KZ !== 'undefined' && (KZ.drag || KZ.pinch || KZ.suz)) return _hudZu;
  return _hudZu = hudZoomOlc();
}
function hudZoomOlc() {
  if (!document.documentElement.classList.contains('hudOn')) return 8;
  const sv = document.querySelector('svg.scene'), k = document.querySelector('#kkHud .hudSag'); if (!sv) return 8;
  let y = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hudUstAlt')) || 110;
  if (k && k.offsetHeight && k.getBoundingClientRect().top < window.innerHeight / 2) y = Math.max(y, k.getBoundingClientRect().bottom);
  return Math.max(8, y + 10 - sv.getBoundingClientRect().top);
}
function hudInit() {
  if (document.getElementById('kkHud')) return;
  const st = document.createElement('style'); st.id = 'kkHudCss';
  const C = '#kkHud .hudC';
  st.textContent =
    '#kkHud{display:none}html.hudOn #kkHud{display:block}' +
    // düzen açıkken eski üst şerit, sekme satırı ve alt çubuk gizli (bölüm ekranında hepsi geri gelir)
    'html.hudOn body.kkEv #kkMini,html.hudOn body.kkEv main>.res,html.hudOn body.kkEv #tabs,html.hudOn body.kkEv #kkGez{display:none!important}' +
    'html.hudOn body.kkEv #kkSerit{position:fixed;z-index:61;top:var(--hudSerit,96px);right:max(8px,env(safe-area-inset-right,0px));left:auto;max-width:calc(100vw - 96px);margin:0;padding:0;background:none!important;border:0!important;box-shadow:none!important;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px}' +
    'html.hudOn body.kkEv #kkSerit .schip{font-size:11px;padding:3px 9px;min-height:0;background:rgba(36,24,14,.78)!important;color:#f6ead0!important;border:1px solid rgba(217,178,92,.6)!important;box-shadow:0 1px 4px rgba(0,0,0,.35)}html.hudOn body.kkEv #kkSerit .setk{display:none}' +
    'html.hudOn body.kkEv #kkSerit>:not(.schip){flex:1 0 100%;max-width:340px;margin-left:auto}' +
    '#kkHud .hudP{position:fixed;z-index:61;pointer-events:none}#kkHud .hudP>*{pointer-events:auto}' +
    '#kkHud .hudD{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:0;margin:0;background:none!important;border:0!important;box-shadow:none!important;color:#fff;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;min-width:0}#kkHud .hudD.hide{display:none}' +
    C + '{position:relative;display:grid;place-items:center;width:var(--hs,48px);height:var(--hs,48px);border-radius:50%;background:radial-gradient(circle at 40% 35%,#5a4330,#2a1d13 75%);border:2.5px solid #d9b25c;box-shadow:0 0 0 2px #3b2a17,0 3px 8px rgba(0,0,0,.6),inset 0 2px 4px rgba(255,255,255,.2)}' +
    C + '>img{width:72%;height:72%;object-fit:contain;filter:drop-shadow(0 1px 1px #000)}' +
    '#kkHud .hudD:active .hudC{transform:scale(.93)}' +
    '#kkHud .hudL{font-size:10.5px;font-weight:800;line-height:1.1;white-space:nowrap;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000}' +
    '#kkHud .hudN{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#C62828;border:1.5px solid #fff;color:#fff;font:800 10.5px/15px system-ui,sans-serif;font-style:normal;text-align:center}#kkHud .hudN.hide{display:none}#kkHud .hudN.bil{background:#D9A93C;color:#3a2a08}#kkHud .hudN.bil:empty{min-width:11px;width:11px;height:11px;padding:0;top:-1px;right:-1px}' +
    '#kkHud .hudYeni .hudC{animation:kkYeniNabiz 1.6s ease-in-out infinite}' +
    // üst: portre + kaynaklar
    '#kkHud .hudUstP{top:0;left:0;right:0;height:130px;background:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,0));pointer-events:none!important}' +
    '#kkHud .hudAltP{bottom:0;left:0;right:0;height:150px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.45));pointer-events:none!important}' +
    '#hudPorW{top:calc(8px + env(safe-area-inset-top,0px));left:max(8px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px}' +
    '#hudPor{--hs:58px}#hudPor .hudC{overflow:visible}#hudPor .hudC>img{width:100%;height:100%;object-fit:cover;border-radius:50%;filter:none}#hudPor .hudC>b{font-size:30px}' +
    '#kkHud #hudPor{gap:10px}#hudSv{position:absolute;left:50%;top:calc(var(--hs) - 9px);transform:translateX(-50%);min-width:24px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#2a1d13;border:2px solid #d9b25c;color:#fff;font:800 11px/16px system-ui,sans-serif;text-align:center}' +
    '#hudGucS{display:flex;align-items:center;gap:6px;margin-top:4px}#hudGuc{font-size:12.5px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000;white-space:nowrap}' +
    '#hudAyar{--hs:30px}#hudAyar .hudC{border-width:1.5px;box-shadow:0 0 0 1.5px #3b2a17,0 2px 5px rgba(0,0,0,.5)}' +
    '#hudUst{top:calc(8px + env(safe-area-inset-top,0px));right:max(8px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;align-items:flex-end;gap:4px;max-width:calc(100vw - 86px)}' +
    '#hudKay{display:flex;gap:4px;padding:0;margin:0;background:none;border:0;cursor:pointer;font:inherit}' +
    // 17.233: kaynak çekmecesi (Erdal): soldaki ok kaynak rozetlerini sağa kaydırıp gizler / açar
    '#hudKayS{display:flex;align-items:flex-start;gap:3px}#kkHud #hudKay{min-width:0}' +
    '#kkHud #hudCek{flex:0 0 auto;width:20px;min-width:0;max-width:20px;box-sizing:border-box;height:var(--ks,40px);margin:0;padding:0;display:flex;align-items:center;justify-content:center;border-radius:10px;background:rgba(36,24,14,.72);border:1px solid rgba(217,178,92,.6);box-shadow:0 1px 4px rgba(0,0,0,.4);cursor:pointer;-webkit-tap-highlight-color:transparent;position:relative}' +
    '#hudCek::before{content:"";position:absolute;inset:-6px -6px -6px -10px}' + // dokunma alanı biraz büyük
    '#hudCek svg{width:10px;height:16px;transition:transform .25s}html.hudCekik #hudCek svg{transform:scaleX(-1)}' +
    '#hudKay.kyAn{overflow:hidden;transition:max-width .28s ease,opacity .22s ease}html.hudCekik #hudKay{max-width:0;opacity:0;overflow:hidden;pointer-events:none}' +
    // 17.234: çekmece bütün sağ üst bloğu kapsar (Erdal): ⚡ satırı ve mevsim/hava/gün çipleri de gizlenir
    'html.hudCekik #hudDur,html.hudOn.hudCekik body.kkEv #kkSerit{display:none!important}' +
    '#hudKay .hudK[hidden],#kkBas .bsK>span[hidden]{display:none!important}' +
    '#hudKay .hudK{display:flex;flex-direction:column;align-items:center;gap:1px;width:var(--ks,40px)}#hudKay .hudC{--hs:var(--ks,40px);border-width:2px}#hudKay .hudC b{font-size:calc(var(--ks,40px) * .5)}' +
    '#hudKay .hudK>b{font-size:max(9px,min(11.5px,calc(var(--ks,40px) * .29)));font-weight:800;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000;white-space:nowrap}' +
    '#hudDur{font-size:var(--durFs,11px);max-width:100%;box-sizing:border-box;overflow:hidden;font-weight:700;color:#fff;padding:2px 9px;border-radius:12px;background:rgba(36,24,14,.62);white-space:pre;cursor:pointer;border:0;font-family:inherit}' +
    // sol sütun, sağ Komutan, alt köşeler
    '.hudSol{left:max(10px,env(safe-area-inset-left,0px));top:calc(var(--hudPorAlt,128px) + 10px);bottom:calc(118px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;flex-wrap:wrap;align-content:flex-start;gap:9px 10px;--hs:46px}' +
    '.hudSag{right:max(10px,env(safe-area-inset-right,0px));top:calc(var(--hudUstAlt,110px) + 12px);bottom:calc(178px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;flex-wrap:wrap-reverse;align-content:flex-start;align-items:center;gap:8px 10px;--hs:44px}.hudSag .hudSagB{--hs:60px}.hudSag .hudSagB .hudC{border-color:#f5d27a;box-shadow:0 0 0 2px #3b2a17,0 0 14px rgba(245,198,74,.6),inset 0 2px 4px rgba(255,255,255,.2)}' +
    '.hudAlt{left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;align-items:flex-end;gap:12px;pointer-events:none}' +
    '.hudAlt .hudD{--hs:54px}.hudAlt .hudD.hudB{--hs:72px}.hudAlt .hudB .hudC{border-width:3px}.hudAlt .hudBos{flex:1}.hudAlt .hudD.hudPos{--hs:48px}' +
    // kısa (yatay) ekranlar: daha küçük düğmeler, Komutan alt sıraya
    '@media (max-height:560px){.hudSol{--hs:40px;gap:6px 8px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}.hudSol .hudL{font-size:9.5px}.hudAlt .hudD{--hs:46px}.hudAlt .hudD.hudB{--hs:58px}#hudPor{--hs:48px}#kkHud .hudUstP{height:100px}.hudSag{bottom:calc(84px + env(safe-area-inset-bottom,0px));--hs:38px;gap:5px 8px}.hudSag .hudSagB{--hs:46px}.hudSag .hudL{font-size:9.5px}}' +
    '@media (max-width:380px){#hudKay{--ks:34px}.hudSol{--hs:42px}.hudAlt{gap:8px}}' +
    '@media (max-width:340px){#hudKay .hudK>b{font-size:9px;letter-spacing:-.4px}}' + // 17.211: 5 karakterlik sayılar (101Mr) yan yana değmesin
    '@media (prefers-reduced-motion:reduce){#kkHud .hudYeni .hudC{animation:none}}' +
    '#hudHdf{left:max(10px,env(safe-area-inset-left,0px));bottom:calc(178px + env(safe-area-inset-bottom,0px));--hs:52px;max-width:72px}#kkHud #hudHdf{position:fixed;z-index:61;pointer-events:auto}@media (max-height:560px){#hudHdf{--hs:44px}#hudHdf .hudC>b{font-size:22px}}#hudHdf .hudC{border-color:#f5d27a;box-shadow:0 0 0 2px #3b2a17,0 0 12px rgba(245,198,74,.55),inset 0 2px 4px rgba(255,255,255,.2)}#hudHdf .hudC>b{font-size:26px;line-height:1}' +
    'html.hudOn.hudHdfVar #hudIs{bottom:var(--hudHdfUst,240px)}' +
    // açılış ekranında ve tam ekran sahnede düzen görünmez (sahne üstte)
    // yüzen uyarı kartları (Sen yokken, baskın, karar, olay) sol sütunla sağ düğmelerin arasında
    'html.hudOn body.kkEv main>#offsum:not(.hide),html.hudOn body.kkEv main>#draidc:not(.hide),html.hudOn body.kkEv main>#evt:not(.hide),html.hudOn body.kkEv main>#olayv:not(.hide){left:calc(max(10px,env(safe-area-inset-left,0px)) + 58px);right:calc(max(10px,env(safe-area-inset-right,0px)) + 70px);max-height:calc(100vh - var(--aeTop,120px) - 130px)}' +
    'html.hudOn body.kkEv main>#olayv:not(.hide){right:auto;max-width:calc(100% - 150px)}' +
    '@media (max-height:560px){html.hudOn body.kkEv main>#offsum:not(.hide),html.hudOn body.kkEv main>#draidc:not(.hide),html.hudOn body.kkEv main>#evt:not(.hide){left:calc(max(10px,env(safe-area-inset-left,0px)) + 160px)}}' +
    // 17.97: bölüm ekranı pencere gibi
    '#kkBas{display:none}html.hudBol #kkBas{display:flex}' +
    '#kkBas{position:fixed;top:0;left:0;right:0;z-index:63;height:calc(54px + env(safe-area-inset-top,0px));box-sizing:border-box;align-items:center;gap:8px;padding:env(safe-area-inset-top,0px) max(8px,env(safe-area-inset-right,0px)) 0 max(8px,env(safe-area-inset-left,0px));background:linear-gradient(#3a2817,#24180e);border-bottom:2px solid #c9a145;box-shadow:0 3px 10px rgba(0,0,0,.4)}' +
    '#kkBas .bsEv{flex:none;width:54px;height:40px;min-width:0!important;min-height:0!important;padding:0!important;margin:0;display:grid;place-items:center;border-radius:20px!important;background:radial-gradient(circle at 40% 35%,#5a4330,#2a1d13 75%)!important;border:2px solid #d9b25c!important;box-shadow:0 2px 5px rgba(0,0,0,.5)!important;cursor:pointer;overflow:hidden}#kkBas .bsEv svg{width:34px;height:24px}#kkBas .bsEv:active{transform:scale(.93)}' +
    '#kkBas .bsAd{flex:0 0 auto;max-width:46%;min-width:0;font:800 15px/1.1 Cinzel,Georgia,serif;letter-spacing:.5px;color:#f6ead0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#kkBas .bsK{flex:1 0 auto;display:flex;justify-content:flex-end;gap:5px;padding:0;margin:0;background:none!important;border:0!important;box-shadow:none!important;cursor:pointer;font:inherit;min-width:0}' +
    '#kkBas .bsK>span{display:flex;flex-direction:column;align-items:center;min-width:22px}#kkBas .bsK img{width:20px;height:20px;object-fit:contain}#kkBas .bsK i{font-style:normal;font-size:15px;line-height:20px}#kkBas .bsK>span>b{font:800 10.5px/1.15 system-ui,sans-serif;color:#fff;white-space:nowrap}' +
    '@media (max-width:370px){#kkBas .bsK{gap:2px}#kkBas .bsK>span>b{font-size:9.5px}#kkBas .bsAd{font-size:13px}}#kkBas.bsS1 .bsK{gap:2px}#kkBas.bsS1 .bsK>span{min-width:19px}#kkBas.bsS1 .bsK img{width:17px;height:17px}#kkBas.bsS1 .bsK>span>b{font-size:9.5px}#kkBas.bsS2 .bsK>span>b{font-size:8.5px;letter-spacing:-.2px}#kkBas.bsS2 .bsK img{width:15px;height:15px}#kkBas.bsS2 .bsAd{font-size:13px}#kkBas.bsS3 .bsAd{font-size:12px;letter-spacing:0;max-width:30%}#kkBas.bsS3 .bsK{gap:1px}#kkBas.bsS3 .bsK>span{min-width:0}#kkBas.bsS3 .bsK>span>b{font-size:8px;letter-spacing:-.3px}' +
    '#kkBas.bsS4 .bsK{gap:0}#kkBas.bsS4 .bsK>span>b{font-size:7.4px!important;letter-spacing:-.35px!important}#kkBas.bsS4 .bsAd{font-size:11px}' + // 17.350: Mn/Mr'li büyük sayılar 320 px'te son kaynağı ekrandan taşırıyordu
    '@media (max-width:340px){#kkBas{gap:5px}#kkBas .bsEv{width:44px}#kkBas .bsK{flex-shrink:1;gap:1px}#kkBas .bsK>span{min-width:0}#kkBas .bsK img{width:17px;height:17px}#kkBas .bsK>span>b{font-size:8.5px;letter-spacing:-.2px}}' + // 17.184: 320 px'te kaynaklar başlıktan taşmasın

    'html.hudBol body #kkMini,html.hudBol body #kkSerit,html.hudBol body #kkGez{display:none!important}' +
    'html.hudBol body main{padding-top:calc(62px + env(safe-area-inset-top,0px))!important}html.hudBol main>.res{margin-top:0}' +
    'html.hudBol body.kkAlt #tabs{bottom:0!important;justify-content:space-around;gap:4px!important;padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px))!important;background:linear-gradient(#3a2817,#24180e)!important;border-top:2px solid #c9a145!important;box-shadow:0 -3px 10px rgba(0,0,0,.4)!important}' +
    'html.hudBol body #tabs .tab{flex:0 1 auto!important;min-width:0;height:auto!important;min-height:0!important;display:flex;flex-direction:column;align-items:center;gap:2px!important;padding:2px 4px!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;color:#f6ead0!important;font:800 10.5px/1.15 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;overflow:visible!important}' +
    'html.hudBol body #tabs .tab .tik{width:44px!important;height:44px!important;padding:6px;box-sizing:border-box;margin:0!important;border-radius:50%;background:radial-gradient(circle at 40% 35%,#5a4330,#2a1d13 75%);border:2px solid #d9b25c;box-shadow:0 2px 6px rgba(0,0,0,.5);transform:none!important;object-fit:contain}' +
    '@media (max-width:359px){html.hudBol body.kkAlt #tabs{flex-wrap:nowrap!important;gap:0!important;padding-left:2px!important;padding-right:2px!important}html.hudBol body #tabs .tab{padding:2px 1px!important;font-size:9.5px!important}html.hudBol body #tabs .tab .tik{width:38px!important;height:38px!important;padding:5px}}' + // 17.354: 320 px'te Savunma düğmesi ikinci satıra düşüyordu
    'html.hudBol body #tabs .tab.on{color:#f5d27a!important}html.hudBol body #tabs .tab.on .tik{border-color:#f5d27a;box-shadow:0 0 10px rgba(245,198,74,.75)}' +
    'html.hudBol body #tabs .tab:active .tik{transform:scale(.93)!important}html.hudBol body #tabs .tab.kknok::after{top:-2px;right:calc(50% - 26px)}' +
    'html.hudBol body #tabs #kkSonraki{color:#f6ead0}' +
    '@media (max-height:560px){html.hudBol body #tabs .tab .tik{width:36px!important;height:36px!important;padding:5px}#kkBas{height:calc(46px + env(safe-area-inset-top,0px))}#kkBas .bsEv{width:48px;height:34px}html.hudBol body main{padding-top:calc(54px + env(safe-area-inset-top,0px))!important}}' +
    'html.hudOn body.kkGez #toast{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}@media (max-height:560px){html.hudOn body.kkGez #toast{bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}}' +
    'html.hudBol body.kkGez #toast{bottom:calc(var(--altH,80px) + 12px)!important}' +
    'html.hudBol body.kkGez.kkdm #toast,html.hudBol body.kkGez.er-bilgili #toast{bottom:calc(var(--altH,80px) + 46px)!important}' + // 17.350: durum satırı bildirimin altını örtüyordu
    'html.kkAcilis #kkHud,html.kkTamAcik #kkHud{display:none!important}' +
    // 17.103: haber şeridi tek yerde: ana ekranda alt düğmelerin üstünde ince şerit; bölüm ekranında yok
    'html.hudBol #haberv{display:none!important}' +
    'html.hudOn body.kkEv main>#haberv:not(.hide){display:flex!important;position:fixed;z-index:60;left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:calc(106px + env(safe-area-inset-bottom,0px));height:24px;margin:0!important;border-radius:12px;background:rgba(36,24,14,.72)!important;border:1px solid rgba(217,178,92,.55);box-shadow:0 1px 4px rgba(0,0,0,.35)}' +
    'html.hudOn body.kkEv main>#haberv.hbBos:not(.hide){display:none!important}'+'html.hudOn body.kkEv main>#haberv .hbs{color:#f6ead0!important;font-size:12px}html.hudOn body.kkEv main>#haberv .hbe{font-size:9.5px;padding:0 7px}' +
    'html.hudOn .hudSol{bottom:calc(138px + env(safe-area-inset-bottom,0px))}html.hudOn body.kkGez #toast{bottom:calc(180px + env(safe-area-inset-bottom,0px))!important}' +
    // 17.138: ana ekranda bildirim (toast) karar/olay satırlarının ve güçlendirme çiplerinin üstünde çıkar (hudbil.js --hbUst), onları örtmesin
    'html.hudOn.hudOn body.kkEv #toast{bottom:calc(var(--hbUst,180px) + 10px)!important}' +
    // 17.393: savaş sahnesi ya da pencere açıkken bildirim yazıların üstüne binmez, ekranın en altına iner; alt düğmelerin ardına köyün seviye rozetleri karışmaz
    'html.hudOn.hudOn body:has(#kkSah:not(.hide)) #toast{bottom:calc(14px + env(safe-area-inset-bottom,0px))!important}html.hudOn body:has(#kkM:not(.hide)) #toast{bottom:auto!important;top:calc(8px + env(safe-area-inset-top,0px))!important}' +
    'html.hudOn body.kkEv #kkHud .hudAlt::before{content:"";position:absolute;left:-14px;right:-14px;bottom:calc(-10px - env(safe-area-inset-bottom,0px));height:96px;background:linear-gradient(rgba(20,13,7,0),rgba(20,13,7,.96) 60%);pointer-events:none;z-index:-1}' +
    '@media (max-height:560px){html.hudOn body.kkEv main>#haberv:not(.hide){left:calc(max(10px,env(safe-area-inset-left,0px)) + 132px);right:calc(50% + 40px);bottom:calc(16px + env(safe-area-inset-bottom,0px))}html.hudOn .hudSol{bottom:calc(84px + env(safe-area-inset-bottom,0px))}html.hudOn body.kkGez #toast{bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}}' +
    // 17.103: rehberin gösterdiği alt sekme seçili sekmeyle karışmasın: altın çerçeve yerine beyaz nabız halkası
    'html.hudBol body #tabs .tab.kkparla{outline:0!important;animation:none!important}html.hudBol body #tabs .tab.kkparla .tik{border-color:#fff;animation:hudRehber 1.3s ease-out infinite}' +
    '@keyframes hudRehber{0%{box-shadow:0 0 0 0 rgba(255,255,255,.85)}100%{box-shadow:0 0 0 10px rgba(255,255,255,0)}}@media (prefers-reduced-motion:reduce){html.hudBol body #tabs .tab.kkparla .tik{animation:none;box-shadow:0 0 0 3px #fff}}';
  st.textContent +=
    // 17.114: Krallık düğmesi ve açılır sütun
    '#hudLonW{right:max(10px,env(safe-area-inset-right,0px));bottom:calc(178px + env(safe-area-inset-bottom,0px));--hs:52px}#hudLonW .hudSagB{--hs:52px}#hudLonW .hudSagB .hudC{border-color:#f5d27a;box-shadow:0 0 0 2px #3b2a17,0 0 14px rgba(245,198,74,.6),inset 0 2px 4px rgba(255,255,255,.2)}@media (max-height:560px){#hudLonW .hudSagB{--hs:44px}}' +
    '#kkHud #hudMk{--hs:62px}#hudMk .mk4{display:grid;grid-template-columns:1fr 1fr;gap:1px;width:80%;height:80%}#hudMk .mk4 img{width:100%;height:100%;object-fit:contain}' +
    'html.hudMkAc #hudMk .hudC{border-color:#fff;box-shadow:0 0 0 2px #3b2a17,0 0 14px rgba(255,255,255,.7)}#kkHud #hudMk.hide{display:none}' +
    '#kkHud .hudSag{display:none;top:auto;right:auto;left:50%;transform:translateX(-50%);bottom:var(--hudMkAlt,100px);flex-direction:column-reverse;flex-wrap:wrap;align-content:center;align-items:center;gap:6px 10px;padding:8px 6px;max-height:calc(100vh - var(--hudMkAlt,100px) - 20px);border-radius:30px;background:rgba(30,20,12,.78);border:1px solid rgba(217,178,92,.6);box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:63;--hs:46px}' +
    'html.hudMkAc #kkHud .hudSag{display:flex}#kkHud .hudSag .hudSagB{--hs:46px}#kkHud .hudSag .hudSagB .hudC{border-color:#d9b25c;box-shadow:0 0 0 2px #3b2a17,0 2px 6px rgba(0,0,0,.5),inset 0 2px 4px rgba(255,255,255,.2)}' +
    '#kkHud #hudMkP{display:none;inset:0;background:rgba(0,0,0,.38);z-index:62;pointer-events:auto}html.hudMkAc #kkHud #hudMkP{display:block}html.hudMkAc #kkHud .hudAlt{z-index:63}' +
    '@media (max-height:560px){#kkHud #hudMk{--hs:50px}#kkHud .hudSag{--hs:40px;flex-direction:row;flex-wrap:wrap;max-width:300px;justify-content:center;border-radius:22px}#kkHud .hudSag .hudSagB{--hs:40px}}';
  document.head.appendChild(st);

  const hud = document.createElement('div'); hud.id = 'kkHud';
  hud.innerHTML =
    '<div class="hudP hudUstP"></div><div class="hudP hudAltP"></div>' +
    '<div class="hudP" id="hudPorW"><button type="button" class="hudD" id="hudPor" data-ne="t:p" aria-label="' + kkL('Profil', 'Profile') + '"><span class="hudC"></span><i id="hudSv"></i><span class="hudL">' + kkL('Profil', 'Profile') + '</span></button>' +
    '<div id="hudGucS"><span id="hudGuc">⚔ <b></b></span>' + '<button type="button" class="hudD" id="hudAyar" data-ne="b:ayarBtn" aria-label="' + kkL('Ayarlar', 'Settings') + '"><span class="hudC"><img src="kucuk-krallik/ikon/u-ayar.webp" alt=""></span></button></div></div>' +
    '<div class="hudP" id="hudUst"><div id="hudKayS"><button type="button" id="hudCek" aria-expanded="true" aria-label="' + kkL('Kaynakları gizle / göster', 'Hide / show resources') + '"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M3 3l6 7-6 7" fill="none" stroke="#f5d27a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" id="hudKay" aria-label="' + kkL('Kaynaklar', 'Resources') + '">' +
    HUD_KAY.map(function (r) { return '<span class="hudK" data-i="' + r[2] + '"><span class="hudC"><img src="kucuk-krallik/ikon/' + r[1] + '.webp' + (r[0] === 'g' ? '?v=3' : '') + '" alt=""></span><b></b></span>'; }).join('') +
    '<span class="hudK" data-i="6"><span class="hudC"><b>💎</b></span><b></b></span></button></div><button type="button" id="hudDur"></button></div>' +
    // 17.104: sol sütun iş sırasına kaldı (hudis.js); düğmeler sağda Arena'nın altında
    '<div class="hudP" id="hudLonW">' + hudDugme(HUD_LON, 'hudSagB') + '</div>' + '<div class="hudP" id="hudMkP"></div><div class="hudP hudSag">' + HUD_SOL.map(function (r) { return hudDugme(r); }).join('') + '</div>' +
    '<button type="button" class="hudP hudD hide" id="hudHdf"><span class="hudC"><b></b></span><span class="hudL">' + kkL('Hedef', 'Goal') + '</span></button>' +
    '<div class="hudP hudAlt">' + hudDugme(HUD_ALT[0], 'hudB') + hudDugme(HUD_ALT[1]) + '<span class="hudBos"></span>' + hudDugme(HUD_POS, 'hudPos') + '<span class="hudBos"></span><button type="button" class="hudD" id="hudMk" aria-expanded="false" aria-label="' + kkL('Krallık menüsü', 'Kingdom menu') + '"><span class="hudC"><span class="mk4"><img src="kucuk-krallik/ikon/t-c.webp" alt=""><img src="kucuk-krallik/ikon/u-etkinlik.webp" alt=""><img src="kucuk-krallik/ikon/t-g.webp" alt=""><img src="kucuk-krallik/ikon/t-l.webp" alt=""></span><i class="hudN hide"></i></span><span class="hudL">' + kkL('Krallık', 'Kingdom') + '</span></button><span class="hudBos"></span>' + hudDugme(HUD_ALT[2]) + hudDugme(HUD_ALT[3], 'hudB') + '</div>';
  document.body.appendChild(hud);
  if (hudCekKapali()) { document.documentElement.classList.add('hudCekik'); hud.querySelector('#hudCek').setAttribute('aria-expanded', 'false'); }
  const bas = document.createElement('div'); bas.id = 'kkBas';
  bas.innerHTML = '<button type="button" class="bsEv" aria-label="' + kkL('Kaleye dön', 'Back to the castle') + '" title="' + kkL('Kaleye dön', 'Back to the castle') + '"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M7 8 2 14l5 6" fill="none" stroke="#f5d27a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 26V9h3v3h3V9h3v3h3V9h3v3h3V9h3v17h-8v-6a2.5 2.5 0 0 0-5 0v6z" fill="#f5d27a"/></svg></button><div class="bsAd"></div>' +
    '<button type="button" class="bsK" aria-label="' + kkL('Kaynaklar', 'Resources') + '">' + HUD_KAY.map(function (r) { return '<span data-i="' + r[2] + '"><img src="kucuk-krallik/ikon/' + r[1] + '.webp' + (r[0] === 'g' ? '?v=3' : '') + '" alt=""><b></b></span>'; }).join('') + '<span data-i="6"><i>💎</i><b></b></span></button>';
  document.body.appendChild(bas);
  bas.querySelector('.bsEv').addEventListener('click', hudEve);
  bas.querySelector('.bsK').addEventListener('click', function () { try { sfx('tap'); } catch (e) { } try { const k = document.documentElement.classList.contains('kkResK'); gezResKoy(k); if (k) window.scrollTo(0, 0); } catch (e) { } });
  // kaydırma hizası: yapışan üst bölüm artık başlık
  if (typeof gezUstBoy === 'function' && !gezUstBoy._hud) { const o = gezUstBoy; gezUstBoy = function () { if (document.documentElement.classList.contains('hudBol')) return bas.offsetHeight; return o.apply(this, arguments); }; gezUstBoy._hud = 1; }
  hud.querySelector('#hudMkP').addEventListener('click', function () { hudMenu(false); });
  hud.addEventListener('click', function (e) {
    const t = e.target.closest && e.target.closest('button'); if (!t) return;
    if (t.id === 'hudCek') { try { sfx('tap'); } catch (x) { } return hudCekmece(); }
    if (t.id === 'hudKay' || t.id === 'hudDur') { try { sfx('tap'); } catch (x) { } hudKlasik(true); return; }
    if (t.id === 'hudHdf') return hudHedefGit();
    if (t.id === 'hudMk') { try { sfx('tap'); } catch (x) { } return hudMenu(); }
    if (t.closest('.hudSag')) hudMenu(false);
    if (t.dataset.ne) hudYap(t.dataset.ne);
  });
  // kaynak şeridine (eski düzen açıkken) dokunup kartları kapatmak düzeni geri getirir
  if ('MutationObserver' in window) {
    new MutationObserver(hudIste).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(hudIste).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    const tb = document.getElementById('tabs'); if (tb) new MutationObserver(hudIste).observe(tb, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }
  // sahne: düzen açıkken bütün ekran; yüzen uyarı kartları üst düğmelerin altından başlar
  if (typeof aeBoy === 'function' && !aeBoy._hud) {
    const o = aeBoy;
    aeBoy = function () {
      if (!(document.documentElement.classList.contains('hudOn') && document.body.classList.contains('kkEv'))) return o.apply(this, arguments);
      const sv = document.querySelector('svg.scene'); if (!sv) return;
      if (typeof KZ !== 'undefined' && KZ.tam) { sv.style.top = ''; sv.style.height = ''; return; }
      const h = window.innerHeight + 'px';
      document.body.style.setProperty('--aeTop', ((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hudUstAlt')) || 110) + 8) + 'px');
      if (sv.style.top !== '0px' || sv.style.height !== h) { sv.style.top = '0px'; sv.style.height = h; try { kzUygula(); } catch (e) { } }
    };
    aeBoy._hud = 1;
  }
  // rehber parmağı: gizli alt çubuk / sekme düğmesi yerine buradaki düğme gösterilir
  if (typeof kkGezHedef === 'function' && !kkGezHedef._hud) {
    const o = kkGezHedef;
    kkGezHedef = function (e) {
      const r = o.apply(this, arguments);
      try {
        if (!r || !r.closest) return r;
        if (document.documentElement.classList.contains('hudBol')) { // bölüm ekranında gizli alt çubuk düğmesi → kaleye dön
          if (r.closest('#kkGez') && !(r.dataset.g && r.dataset.g === gezAktif() && r.dataset.g !== 'koy')) return document.querySelector('#kkBas .bsEv') || r;
          return r;
        }
        if (!hudAcik()) return r;
        const hud0 = document.getElementById('kkHud');
        // 17.121: sekmenin ana ekranda kendi düğmesi varsa (Arena, Görevler, Lord, Lonca...) grup düğmesi yerine o gösterilir; Krallık menüsündeyse menü kapalıyken Krallık düğmesi
        if (e && e.closest && e.closest('#tabs') && e.dataset && e.dataset.t) {
          const d = hud0.querySelector('[data-ne="t:' + e.dataset.t + '"]:not(.hide)');
          if (d) return d.closest('.hudSag') && !document.documentElement.classList.contains('hudMkAc') ? (hud0.querySelector('#hudMk') || d) : d;
        }
        let ne = null;
        if (r.closest('#kkGez')) ne = r.dataset.u === 'harita' ? 'b:mapBtn' : r.dataset.u === 'posta' ? 'b:postaBtn' : r.dataset.u === 'ayar' ? 'b:ayarBtn' : r.dataset.g ? (HUD_GRUP_NE[r.dataset.g] || null) : null;
        else if (r.closest('#tabs') && r.dataset.t) ne = 't:' + r.dataset.t;
        if (!ne) return r;
        const hud = document.getElementById('kkHud');
        let b = hud.querySelector('[data-ne="' + ne + '"]:not(.hide)');
        if (!b && ne.indexOf('t:') === 0) { const g = gezGrup(ne.slice(2)); if (HUD_GRUP_NE[g]) b = hud.querySelector('[data-ne="' + HUD_GRUP_NE[g] + '"]:not(.hide)'); }
        if (b && b.closest('.hudSag') && !document.documentElement.classList.contains('hudMkAc')) return hud.querySelector('#hudMk') || b;
        return b || r;
      } catch (x) { return r; }
    };
    kkGezHedef._hud = 1;
  }
  window.addEventListener('resize', hudIste);
  setInterval(hudCiz, 1000);
  hudCiz();
  setTimeout(function () { try { aeBoy(); kzUygula(); } catch (e) { } }, 50);
}
