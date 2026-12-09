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

/* ---------- çağrı açılışı (16.6): komutan ve üstat çağrısında kartlar kapalı gelir, titrer, sonra dönerek açılır ----------
   kok: kartların kabı; içindeki her [data-cg] bir karttır (data-cg: ışık rengi, data-cgf: açılınca kıvılcım saçar).
   Tek kart ~1,1 sn bekler; çoklu çağrıda kartlar sırayla açılır. Kaba dokununca hepsi hemen açılır.
   Hareketi azalt ayarı açıksa efekt hiç oynamaz. */
let _cgSt = 0;
function kkCagriEfekt(kok) {
  if (!kok) return;
  try { if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return; } catch (e) { }
  const L = Array.prototype.slice.call(kok.querySelectorAll('[data-cg]')); if (!L.length) return;
  if (!_cgSt) {
    _cgSt = 1; const st = document.createElement('style');
    st.textContent = '.cgk{position:relative;perspective:700px}.cgk:not(.cgac)>:not(.cgo){opacity:0}' +
      '.cgo{position:absolute;inset:0;z-index:3;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:34px;cursor:pointer;' +
      'background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--cg) 55%,#3a2c1c),#1f170f 75%);border:2px solid var(--cg);' +
      'box-shadow:0 0 0 1px rgba(0,0,0,.4) inset,0 0 14px var(--cg);animation:cgTit .5s ease-in-out infinite,cgIsik 1s ease-in-out infinite}' +
      '.cgo::before{content:"";position:absolute;inset:7px;border-radius:9px;border:1px solid color-mix(in srgb,var(--cg) 70%,transparent);opacity:.7}' +
      '.cgo.git{animation:cgGit .22s ease-in forwards}' +
      '.cgk.cgac>:not(.cgo):not(.cgp){animation:cgGel .42s cubic-bezier(.2,1.3,.4,1) both}' +
      '.cgk.cgac::after{content:"";position:absolute;inset:-6px;border-radius:18px;pointer-events:none;background:radial-gradient(circle,color-mix(in srgb,var(--cg) 75%,#fff) 0,transparent 70%);animation:cgPar .6s ease-out forwards}' +
      '.cgp{position:absolute;left:50%;top:40%;width:7px;height:7px;margin:-3px;border-radius:50%;background:var(--cg);box-shadow:0 0 6px var(--cg);pointer-events:none;z-index:4;animation:cgKiv .8s ease-out forwards}' +
      '@keyframes cgTit{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-1.6deg) scale(1.01)}75%{transform:rotate(1.6deg) scale(1.01)}}' +
      '@keyframes cgIsik{0%,100%{box-shadow:0 0 0 1px rgba(0,0,0,.4) inset,0 0 8px var(--cg)}50%{box-shadow:0 0 0 1px rgba(0,0,0,.4) inset,0 0 24px 4px var(--cg)}}' +
      '@keyframes cgGit{to{transform:rotateY(90deg) scale(1.06);opacity:.2}}' +
      '@keyframes cgGel{0%{transform:rotateY(-90deg) scale(1.08);opacity:0}60%{opacity:1}100%{transform:none;opacity:1}}' +
      '@keyframes cgPar{0%{opacity:.95;transform:scale(.7)}100%{opacity:0;transform:scale(1.35)}}' +
      '@keyframes cgKiv{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}';
    document.head.appendChild(st);
  }
  let acik = 0; const zm = [];
  L.forEach(function (el) {
    el.classList.add('cgk'); el.classList.remove('cgac'); el.style.setProperty('--cg', el.dataset.cg || '#c9a145');
    const o = document.createElement('div'); o.className = 'cgo'; o.textContent = '⚜️'; o.setAttribute('aria-hidden', 'true'); el.appendChild(o);
  });
  const ac = function (el, sessiz) {
    if (el._cgA) return; el._cgA = 1; acik++;
    const o = el.querySelector('.cgo'); if (o) o.classList.add('git');
    setTimeout(function () {
      if (o && o.parentNode) o.parentNode.removeChild(o); el.classList.add('cgac');
      if (el.dataset.cgf) for (let i = 0; i < 14; i++) { const p = document.createElement('i'), a = Math.PI * 2 * i / 14, r = 70 + Math.random() * 50; p.className = 'cgp'; p.style.setProperty('--dx', Math.round(Math.cos(a) * r) + 'px'); p.style.setProperty('--dy', Math.round(Math.sin(a) * r) + 'px'); el.appendChild(p); setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 850); }
      if (!sessiz) try { sfx(el.dataset.cgf ? 'win' : 'coin'); } catch (e) { }
    }, 200);
  };
  const ilk = L.length === 1 ? 1100 : 700, ara = L.length === 1 ? 0 : Math.max(160, Math.min(320, 3000 / L.length));
  L.forEach(function (el, i) { zm.push(setTimeout(function () { if (el.isConnected) ac(el); }, ilk + i * ara)); });
  // dokununca hepsi hemen açılır; o dokunuş kartın ayrıntısını açmaz
  kok.addEventListener('click', function atla(e) {
    if (acik >= L.length) { kok.removeEventListener('click', atla, true); return; }
    e.stopPropagation(); e.preventDefault(); zm.forEach(clearTimeout); L.forEach(function (el, i) { ac(el, i > 0); }); kok.removeEventListener('click', atla, true);
  }, true);
}
