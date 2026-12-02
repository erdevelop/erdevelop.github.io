/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina resimleri
   Resmi olan binaların kartında solda küçük bir resim, bina detay penceresinde üstte büyük resim gösterilir.
   Resimler kucuk-krallik/bina/<anahtar>.webp (384×384). Yeni resim gelince BINA_RESIM'e anahtarı eklemek yeter.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. gorselInit icerikInit içinden çağrılır. */

const BINA_RESIM = { main: 1, wood: 1, stone: 1, iron: 1, farm: 1, well: 1, store: 1, saw: 1, mason: 1, wall: 1, tower: 1, revir: 1, trader: 1, univ: 1, inf: 1, spear: 1, arch: 1, cav: 1, cat: 1 };
const BIRIM_RESIM = { inf: 1, spear: 1, arch: 1, cav: 1, cat: 1 };
// küçük asker simgesi (yakın kırpım): rapor tablosu, arena penceresi
function birimIk(k, cls) { return BIRIM_RESIM[k] ? '<img class="' + (cls || 'uik') + '" src="kucuk-krallik/birim/' + k + '-k.webp" alt="" loading="lazy" decoding="async">' : ''; }
const ESYA_RESIM = { hz5: 1, hz60: 1, hz480: 1, snd30: 1, snd120: 1, kese: 1, bereket: 1, boru: 1, yagma: 1, kalkan: 1, sifa: 1 };
// eşya simgesi: resmi varsa resim, yoksa emoji
function esyaIk(id) { const E = typeof ESYA !== 'undefined' && ESYA[id]; return ESYA_RESIM[id] ? '<img class="eik" src="kucuk-krallik/esya/' + id + '.webp" alt="" loading="lazy" decoding="async">' : (E ? E.i : ''); }
// kahraman portreleri: tür + cinsiyet (cinsiyet ilk adından bir kez belirlenir, ad değişse de portre değişmez)
const KAH_RESIM = { 'savasci-e': 1, 'savasci-k': 1, 'yagmaci-e': 1, 'yagmaci-k': 1, 'kasif-e': 1, 'kasif-k': 1, 'muhafiz-e': 1, 'muhafiz-k': 1, 'kusatmaci-e': 1, 'kusatmaci-k': 1 };
const KAH_KADIN = ['Defne', 'Elif', 'Asena', 'Nehir', 'Ece', 'Yağmur', 'Tomris', 'Lara', 'Su'];
function kahCins(h) { if (h.cin !== 'e' && h.cin !== 'k') h.cin = KAH_KADIN.indexOf(h.ad) >= 0 ? 'k' : 'e'; return h.cin; }
function kahIk(h, cls) {
  if (!h) return '';
  const key = h.s + '-' + kahCins(h);
  return KAH_RESIM[key] ? '<img class="' + (cls || 'kahp') + '" src="kucuk-krallik/kahraman/' + key + '.webp" alt="" loading="lazy" decoding="async">' : ((KAHS[h.s] || {}).i || '') + ' ';
}
// sekme simgeleri: kucuk-krallik/ikon/t-<sekme>.webp (şeffaf, 96px)
const SEKME_IKON = { b: 1, k: 1, o: 1, s: 1, h: 1, l: 1, r: 1, t: 1, g: 1, c: 1, a: 1, p: 1 };
function sekmeIkonKoy() {
  document.querySelectorAll('#tabs .tab').forEach(function (b) {
    const t = b.dataset.t; if (!SEKME_IKON[t] || b.querySelector('.tik')) return;
    let yz = b.querySelector('.tyz');
    if (!yz) { yz = document.createElement('span'); yz.className = 'tyz'; Array.prototype.slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3) yz.appendChild(n); }); b.appendChild(yz); }
    b.insertAdjacentHTML('afterbegin', '<img class="tik" src="kucuk-krallik/ikon/t-' + t + '.webp" alt="" decoding="async">'); b.classList.add('tikli');
  });
}
// üst çubuk düğmeleri: düğme yazısı (emoji) gizlenir, simge arka plan olarak çizilir; rozetler (.prz, .kkd) yerinde kalır
const UST_IKON = { thBtn: 'tema', sfxBtn: 'ses', fsBtn: 'tam', mapBtn: 'harita', kayitBtn: 'kayit', tkBtn: 'etkinlik', postaBtn: 'posta', ayarBtn: 'ayar' };
// kaynak simgeleri (.ic.w, .ic.s …): resmi gelenler eski çizimin yerine geçer
const KAYNAK_IKON = ['w', 's', 'f', 'a', 'g', 'i'];
function ustIkonKoy() {
  Object.keys(UST_IKON).forEach(function (id) {
    const b = $(id); if (!b) return;
    if (!b.classList.contains('uik2')) { b.classList.add('uik2'); b.style.setProperty('--uik', 'url("kucuk-krallik/ikon/u-' + UST_IKON[id] + '.webp")'); }
    if (id === 'sfxBtn') b.classList.toggle('sessiz', /🔇/.test(b.textContent));
  });
}
// savaş hedef listesi: emoji yerine resim (hayvanlar, haydut kampı, ejder)
const HEDEF_RESIM = { '🐺': 'kurt', '🐗': 'domuz', '🐻': 'ayi', '🐅': 'kaplan', '🦣': 'mamut', '⛺': 'kamp', '🐉': 'ejder' };
function hedefIk(ic) { const k = HEDEF_RESIM[ic]; return k ? '<img class="hik2" src="kucuk-krallik/hedef/' + k + '.webp" alt="" loading="lazy" decoding="async">' : ''; }
function binaResimYol(k) { return BINA_RESIM[k] ? 'kucuk-krallik/bina/' + k + '.webp?v=2' : ''; } // v=2: arka planı saydam
function binaResim(k, cls) { const y = binaResimYol(k); return y ? '<img class="' + (cls || 'bimg') + '" src="' + y + '" alt="" decoding="async">' : ''; }
function gorselInit() {
  const st = document.createElement('style');
  st.textContent = 'article.card.bres[id^="c-"]:not(.kilit),#army>article.card.bres{position:relative;padding-left:90px;min-height:88px}.card.bres>.bimg{position:absolute;left:6px;top:6px;width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));pointer-events:none}.card.bres.kilit>.bimg{display:none}' +
    '@media (max-width:360px){article.card.bres[id^="c-"]:not(.kilit),#army>article.card.bres{padding-left:78px}.card.bres>.bimg{width:58px;height:58px}}' +
    '.cnti{width:46px!important;height:46px!important}.cnti .eik{width:100%;height:100%;object-fit:cover;border-radius:10px;display:block}.kahp{width:44px;height:44px;border-radius:50%;object-fit:cover;display:block;box-shadow:0 1px 4px rgba(0,0,0,.3)}.kahbn .kahp{width:36px;height:36px}.uik{width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-7px;margin-right:5px;box-shadow:0 0 0 1px rgba(0,0,0,.15)}#tabs .tab.tikli{display:flex;align-items:center;justify-content:center;gap:2px;padding-left:2px;padding-right:2px}#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:12px}#tabs .tab .tik{width:18px;height:18px;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}@media (max-width:340px){#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:10.5px;gap:1px}#tabs .tab .tik{width:14px!important;height:14px!important}}@media (max-width:375px){#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:11px}#tabs .tab .tik{width:16px;height:16px}}#tabs .tab[data-t=o] .tik{transform:scale(1.25)}#tabs .tab .tyz{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.clk .hdr .mini.uik2{position:relative;font-size:0!important;color:transparent;width:32px;height:28px;padding:0!important;min-width:0}.clk .hdr .mini.uik2::before{content:"";position:absolute;inset:2px 3px;background:var(--uik) center/contain no-repeat;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}.clk .hdr .mini.uik2.sessiz::before{opacity:.45;filter:grayscale(1)}.clk .hdr .mini.uik2.sessiz::after{content:"";position:absolute;left:6px;right:6px;top:50%;height:3px;border-radius:2px;background:#C0392B;transform:rotate(-40deg)}@media (max-width:370px){.clk .hdr .mini.uik2{width:29px;height:26px}}' + KAYNAK_IKON.map(function (k) { return ':root:not([data-ui=sade]) i.ic.' + k + ',:root i.ic.' + k + ',:root span.ic.' + k + '{background-image:url(kucuk-krallik/ikon/k-' + k + '.webp)!important}'; }).join('') + '.hic .hik2{width:40px;height:40px;border-radius:9px;object-fit:cover;display:block;box-shadow:0 1px 4px rgba(0,0,0,.3)}.hrow .hic:has(.hik2){width:40px}.bdimg{display:block;width:190px;height:190px;margin:0 auto 6px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.35))}';
  document.head.appendChild(st);
  // Ordu sekmesindeki birlik kartları
  Object.keys(BIRIM_RESIM).forEach(function (k) {
    const c = $('u-' + k); if (!c || c.querySelector('.bimg')) return;
    c.insertAdjacentHTML('afterbegin', '<img class="bimg" src="kucuk-krallik/birim/' + k + '.webp?v=2" alt="" decoding="async">'); c.classList.add('bres');
  });
  try { sekmeIkonKoy(); } catch (e) { }
  try { ustIkonKoy(); setInterval(function () { try { ustIkonKoy(); } catch (e) { } }, 1000); } catch (e) { }
  Object.keys(BINA_RESIM).forEach(function (k) {
    const c = $('c-' + k); if (!c || c.querySelector('.bimg')) return;
    c.insertAdjacentHTML('afterbegin', binaResim(k, 'bimg')); c.classList.add('bres');
  });
}
