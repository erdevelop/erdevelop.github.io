/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca bölgesi ve bayraklar (17.4)
   Lonca sekmesinde "Lonca bölgesi" kartı. Her üye loncanın bölgesine kendi bayrağını diker (altınla, 7 gün dalgalanır,
   istendiği zaman yenilenir). Dalgalanan her bayrak loncadaki HERKESİN kaynak toplama hızını +%3 artırır (en çok 10 bayrak, +%30).
   · Toplama hızı: haritadaki kaynak alanlarında askerlerin ve köylü kafilelerinin toplama süresi kısalır (RESRATE).
   · Bayrak, Firestore'da üyenin kendi satırına yazılır (guilds/{kod}.uyeler.{uid}.byr = bitiş zamanı); toplam lonca belgesinden okunur.
   Durum: S.byr = { e: kendi bayrağının bitişi, n: dalgalanan bayrak, tR }. Yalnızca tanımlar; byrInit icerikInit içinden çağrılır. */

const BYR_SURE = 7 * 864e5, BYR_ART = .03, BYR_MAX = 10, BYR_OKU = 3 * 60 * 1000;
function byr() { if (!S.byr || typeof S.byr !== 'object') S.byr = { e: 0, n: 0, tR: 0, uy: [] }; return S.byr; }
function byrBedel() { return typeof kkOdul === 'function' ? kkOdul('g', 400, 30) : 400; }
function byrSay() { if (typeof kAyar === 'undefined' || !kAyar.lonca || typeof S === 'undefined' || !S || !S.byr) return 0; return Math.min(BYR_MAX, S.byr.n || 0); }
function byrCarp() { return 1 + BYR_ART * byrSay(); }
// toplama hızı: RESRATE değerleri bayrakla çarpılır
function byrSar() {
  if (typeof RESRATE === 'undefined' || RESRATE._byr) return;
  Object.keys(RESRATE).forEach(function (r) { const t = RESRATE[r]; Object.defineProperty(RESRATE, r, { get: function () { return t * byrCarp(); }, enumerable: true, configurable: true }); });
  Object.defineProperty(RESRATE, '_byr', { value: 1, enumerable: false });
}
var _byrMesgul = false;
async function byrDik() {
  if (!kAyar.lonca) return toast(kkL('Önce bir loncaya katıl', 'Join a guild first'));
  const B = byr(), c = byrBedel(); if ((S.g || 0) < c) return toast(kkL('Altın yetmiyor: ' + fmt(c) + ' gerekli', 'Not enough gold: ' + fmt(c) + ' needed'));
  if (_byrMesgul) return; _byrMesgul = true;
  const e = Date.now() + BYR_SURE;
  try {
    const h = typeof bulut === 'function' ? await bulut() : null; if (!h) throw 0;
    await h.db.collection('guilds').doc(kAyar.lonca).set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { byr: e }) } }, { merge: true });
    S.g -= c; const yeni = !(B.e > Date.now()); B.e = e; if (yeni) B.n = Math.min(BYR_MAX, (B.n || 0) + 1);
    save(); render(); toast('🚩 ' + kkL('Bayrağın dikildi · 7 gün dalgalanır', 'Your banner is planted · it flies for 7 days') + ' · −' + fmt(c) + kkL(' altın', ' gold'));
    if (typeof sfx === 'function') sfx('coin');
  } catch (x) { toast(kkL('Bayrak dikilemedi (bağlantı yok)', 'Could not plant the banner (offline)')); }
  finally { _byrMesgul = false; B.tR = 0; byrSenk(true); }
}
async function byrSenk(zorla) {
  if (_byrMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const B = byr(), now = Date.now(); if (!zorla && now - (B.tR || 0) < BYR_OKU) return;
  _byrMesgul = true;
  try {
    const h = await bulut(); if (!h) return;
    const snap = await h.db.collection('guilds').doc(kAyar.lonca).get(); if (!snap.exists) return;
    const g = snap.data() || {}, uy = g.uyeler || {}; let n = 0; const L = [];
    Object.keys(uy).forEach(function (id) { const u = uy[id] || {}, e = +u.byr || 0; if (e > now) { n++; L.push({ ad: id === h.uid ? benimAd(h.ad) : String(u.ad || 'Lord').slice(0, 24), e: e, ben: id === h.uid ? 1 : 0 }); } if (id === h.uid) B.e = e; });
    L.sort(function (a, b) { return b.e - a.e; });
    B.n = n; B.uy = L.slice(0, 12); B.ad = String(g.ad || '').slice(0, 24); B.tR = now; B.hata = 0; save();
  } catch (e) { B.hata = 1; B.tR = now; }
  finally { _byrMesgul = false; byrCiz(true); }
}
function byrHtml() {
  let h = '<div class="top"><h3>' + kartIk('loncabolge', '🚩') + ' ' + kkL('Lonca bölgesi', 'Guild territory') + '</h3>';
  if (!kAyar.lonca) return h + '</div><p class="eff" style="margin:0">' + kkL('Loncanın bölgesine bayrak diken her üye, loncadaki herkesin kaynak toplama hızını artırır. Bir loncaya katılınca açılır.', 'Every member who plants a banner in the guild’s territory speeds up resource gathering for everyone in the guild. Join a guild to unlock it.') + '</p>';
  const B = byr(), n = byrSay(), now = Date.now(), benim = B.e > now, c = byrBedel();
  h += '<span class="lv">' + (B.ad ? kkEsc(B.ad) + ' · ' : '') + n + ' / ' + BYR_MAX + ' 🚩</span></div>';
  h += '<p class="eff" style="margin:0 0 6px">' + kkL('Toplama hızı <b>+%' + Math.round(BYR_ART * n * 100) + '</b> (her bayrak +%3, en çok +%30). Haritadaki kaynak alanlarında askerler ve köylüler daha çabuk toplar.', 'Gathering speed <b>+' + Math.round(BYR_ART * n * 100) + '%</b> (+3% per banner, up to +30%). Soldiers and villagers gather faster at resource sites on the map.') + (B.hata ? ' ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</p>';
  h += '<div class="byrl">' + (B.uy && B.uy.length ? B.uy.map(function (u) { return '<span' + (u.ben ? ' class="ben"' : '') + '>🚩 ' + kkEsc(u.ad) + ' <small>' + tm(Math.max(0, (u.e - now) / 1000)) + '</small></span>'; }).join('') : '<small>' + kkL('Henüz bayrak yok.', 'No banners yet.') + '</small>') + '</div>';
  h += '<div class="foot" style="gap:6px;align-items:center;margin-top:6px"><small style="color:var(--mute)">' + (benim ? kkL('Bayrağın ' + tm((B.e - now) / 1000) + ' daha dalgalanır', 'Your banner flies for ' + tm((B.e - now) / 1000) + ' more') : kkL('Bayrağın yok', 'You have no banner')) + '</small><button class="sm" data-byr="1"' + ((S.g || 0) < c || _byrMesgul ? ' disabled' : '') + '>🚩 ' + (benim ? kkL('Yenile', 'Renew') : kkL('Bayrak dik', 'Plant banner')) + ' · <i class="ic g"></i> ' + fmt(c) + '</button></div>';
  return h;
}
function byrCiz(zorla) {
  const el = $('byrv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = byrHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function byrKur(deneme) {
  const yer = $('kvv') || $('lcv') || $('lhv'); if (!yer) { if ((deneme || 0) < 30) setTimeout(function () { byrKur((deneme || 0) + 1); }, 500); return; }
  if ($('byrv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'byrv'; yer.after(a);
  a.addEventListener('click', function (e) { const b = e.target.closest('button[data-byr]'); if (!b || b.disabled) return; e.stopPropagation(); byrDik(); });
  byrCiz(true);
}
function byrInit() {
  const st = document.createElement('style');
  st.textContent = '#byrv .byrl{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px}#byrv .byrl small{color:var(--mute)}#byrv .byrl .ben{font-weight:700;color:var(--acc2,var(--acc))}';
  document.head.appendChild(st);
  byrSar(); setTimeout(function () { byrKur(0); }, 1500);
  setTimeout(function () { try { byrSenk(true); } catch (e) { } }, 7000);
  setInterval(function () { try { byrSenk(false); byrCiz(false); } catch (e) { } }, 20000);
}
