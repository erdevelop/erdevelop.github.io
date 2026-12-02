/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina resimleri
   Resmi olan binaların kartında solda küçük bir resim, bina detay penceresinde üstte büyük resim gösterilir.
   Resimler kucuk-krallik/bina/<anahtar>.webp (384×384). Yeni resim gelince BINA_RESIM'e anahtarı eklemek yeter.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. gorselInit icerikInit içinden çağrılır. */

const BINA_RESIM = { main: 1, wood: 1, stone: 1, iron: 1, farm: 1, well: 1, store: 1, saw: 1, mason: 1, wall: 1, tower: 1, revir: 1, trader: 1, univ: 1, inf: 1, spear: 1, arch: 1, cav: 1, cat: 1 };
function binaResimYol(k) { return BINA_RESIM[k] ? 'kucuk-krallik/bina/' + k + '.webp' : ''; }
function binaResim(k, cls) { const y = binaResimYol(k); return y ? '<img class="' + (cls || 'bimg') + '" src="' + y + '" alt="" decoding="async">' : ''; }
function gorselInit() {
  const st = document.createElement('style');
  st.textContent = 'article.card.bres[id^="c-"]:not(.kilit){position:relative;padding-left:90px;min-height:88px}.card.bres>.bimg{position:absolute;left:10px;top:10px;width:68px;height:68px;border-radius:12px;object-fit:cover;box-shadow:0 1px 5px rgba(0,0,0,.28);pointer-events:none}.card.bres.kilit>.bimg{display:none}' +
    '@media (max-width:360px){article.card.bres[id^="c-"]:not(.kilit){padding-left:78px}.card.bres>.bimg{width:58px;height:58px}}' +
    '.bdimg{display:block;width:170px;height:170px;margin:0 auto 10px;border-radius:16px;object-fit:cover;box-shadow:0 2px 10px rgba(0,0,0,.3)}';
  document.head.appendChild(st);
  Object.keys(BINA_RESIM).forEach(function (k) {
    const c = $('c-' + k); if (!c || c.querySelector('.bimg')) return;
    c.insertAdjacentHTML('afterbegin', binaResim(k, 'bimg')); c.classList.add('bres');
  });
}
