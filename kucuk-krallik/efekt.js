/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Düğme ve geçiş efektleri (resimsiz, yalnız CSS ve küçük bir izleyici)
   · Basınca: düğme hafifçe içeri çöker ve kararır; bırakınca yaylanarak geri gelir.
   · Seçili sekme: altın çerçeve, hafif parıltı, simgesi biraz büyür.
   · Sekme değişince içerik yumuşakça belirir.
   · İnşaat / araştırma bitince o binanın kartı kısa bir altın parıltıyla yanıp söner, resmi zıplar.
   · Kırmızı rozetler ve "YENİ" işareti yavaşça nabız gibi atar.
   Hareketi azalt ayarı açık cihazlarda animasyonlar kapanır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. efektInit icerikInit içinden çağrılır. */

let _efUp = null;
function efektBitti(k) {
  const c = $('c-' + k); if (!c) return;
  c.classList.remove('kkbitti'); void c.offsetWidth; c.classList.add('kkbitti');
  setTimeout(function () { c.classList.remove('kkbitti'); }, 1600);
}
function efektTick() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  const simdi = {}; for (const k in (S.up || {})) simdi[k] = S.lv[k] || 0;
  if (_efUp) for (const k in _efUp) if ((S.lv[k] || 0) > _efUp[k]) efektBitti(k); // seviye arttı: bitti (sırada başka seviye olsa da)
  _efUp = simdi;
}
function efektInit() {
  const st = document.createElement('style');
  st.textContent =
    // seçim kapalı: uzun basınca ya da sürükleyince yazılar/resimler mavi seçilmesin, resimler sürüklenmesin, iOS'ta uzun basma menüsü çıkmasın
    'body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}img,svg image{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none}' +
    'input,textarea,select,[contenteditable],[contenteditable] *,#hkM .hkb,#hkM .hkb *{-webkit-user-select:text;user-select:text}' +
    // basma hissi
    'button{transition:transform .14s cubic-bezier(.3,1.6,.5,1),filter .12s,box-shadow .12s}' +
    'button:active:not(:disabled){transform:translateY(1px) scale(.96);filter:brightness(.9) saturate(1.05);transition-duration:.05s}' +
    '#tabs .tab:active:not(:disabled){transform:translateY(1px) scale(.95)}' +
    '.clk .hdr .mini:active{transform:scale(.88)}' +
    // seçili sekme
    ':root:not([data-ui="sade"]) #tabs .tab.on{box-shadow:inset 0 0 0 2px var(--gold,#C9A145),inset 0 2px 4px rgba(0,0,0,.2),0 0 0 1px rgba(201,161,69,.35),0 0 10px rgba(233,190,70,.45)}' +
    '#tabs .tab .tik{transition:transform .2s cubic-bezier(.3,1.6,.5,1)}#tabs .tab.on .tik{transform:scale(1.15) translateY(-1px)}#tabs .tab[data-t=o].on .tik{transform:scale(1.4) translateY(-1px)}' +
    // sekme geçişi
    '@keyframes kkGir{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.pane.kkgir{animation:kkGir .22s ease-out}' +
    // inşaat bitti
    '@keyframes kkBit{0%{box-shadow:0 0 0 0 rgba(233,190,70,0)}25%{box-shadow:0 0 0 3px rgba(233,190,70,.95),0 0 22px rgba(233,190,70,.7)}100%{box-shadow:0 0 0 0 rgba(233,190,70,0)}}' +
    '@keyframes kkZipla{0%,100%{transform:none}30%{transform:translateY(-6px) scale(1.06)}55%{transform:translateY(0) scale(.98)}}' +
    'article.card.kkbitti{animation:kkBit 1.5s ease-out}article.card.kkbitti>.bimg{animation:kkZipla .7s ease-out}' +
    // rozet nabzı
    '@keyframes kkNabiz{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}' +
    '#tabs .tab.kknok::after,.prz:not(.hide),.cnty{animation:kkNabiz 2.4s ease-in-out infinite}' +
    // kart üstüne gelince (fare) hafif kalkma
    '@media (hover:hover){article.card[id^="c-"]:not(.kilit),#army>article.card{transition:transform .15s,box-shadow .15s}article.card[id^="c-"]:not(.kilit):hover,#army>article.card:hover{transform:translateY(-1px)}}' +
    '@media (prefers-reduced-motion:reduce){button,#tabs .tab .tik{transition:none!important}.pane.kkgir,article.card.kkbitti,article.card.kkbitti>.bimg,#tabs .tab.kknok::after,.prz,.cnty{animation:none!important}}';
  document.head.appendChild(st);
  document.addEventListener('dragstart', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
  const nav = $('tabs');
  if (nav) nav.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button.tab'); if (!b) return;
    const p = $('p-' + b.dataset.t); if (!p) return;
    p.classList.remove('kkgir'); void p.offsetWidth; p.classList.add('kkgir');
    setTimeout(function () { p.classList.remove('kkgir'); }, 300);
  });
  setInterval(function () { try { efektTick(); } catch (e) { } }, 400);
}
