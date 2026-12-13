/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Gezinme düzeni (17.18, 17.19: sekme satırı altta, 17.20: üst simge satırı yok, 17.26: bölüm ekranı)
   · Alt gezinme çubuğu: 16 sekme 5 grupta toplanır (Köy, Ordu, Savaş, Krallık, Ben). Çubuk ekranın altında sabittir;
     #tabs yalnız seçili grubun sekmelerini tek satırda gösterir (kaydırınca yapışan üst bölüm incelir).
     Sekme düğmeleri ve kimlikleri aynen durur; öbür grupların düğmeleri yalnız gizlenir (gzGizli), yani bütün eski kod çalışır.
     Koddan başka gruptaki bir sekme açılırsa grup kendiliğinden değişir (MutationObserver).
     Rehber parmağı gizli gruptaki bir sekmeyi gösterecekse kkGezHedef onu grubun düğmesine çevirir (tur.js).
   · Kaynak kartları kapalı başlar; üstteki kaynak şeridine dokununca açılır, "Gizle" ile kapanır (kkResAcik).
   · Üst simge satırı: simgeler büyür ve altlarına adları yazılır; tarih saatin üstüne taşınır (kırpılmaz).
   Yeni sekme eklenirse GEZ_GRUP'a da eklenmeli; listede olmayan sekme her grupta görünür. */

const GEZ_GRUP = [
  ['koy', 'Köy', 'Village', ['b', 'r', 't', 'u'], 'b'],
  ['ordu', 'Ordu', 'Army', ['k', 'o', 'e', 'v'], 'o'],
  ['savas', 'Savaş', 'War', ['s', 'h', 'a'], 's'],
  ['krl', 'Krallık', 'Kingdom', ['l', 'n'], 'l'],
  ['ben', 'Ben', 'Me', ['g', 'c', 'p'], 'p']
];
var gezSon = {}, gezIstek = null, gezIstekT = 0, gezBek = 0;

function gezGrup(t) { for (let i = 0; i < GEZ_GRUP.length; i++) if (GEZ_GRUP[i][3].indexOf(t) >= 0) return GEZ_GRUP[i][0]; return null; }
function gezSekmeler(g) { const G = GEZ_GRUP.find(function (x) { return x[0] === g; }); return G ? Array.prototype.filter.call(document.querySelectorAll('#tabs .tab'), function (b) { return G[3].indexOf(b.dataset.t) >= 0 && !b.classList.contains('kkGizli'); }) : []; }
function gezAktif() { const on = document.querySelector('#tabs .tab.on'); return on ? gezGrup(on.dataset.t) : 'koy'; }
function kkGezBoy() { const n = document.getElementById('kkGez'), t = document.getElementById('tabs'); return (n && document.body.classList.contains('kkGez') ? n.offsetHeight : 0) + (t && document.body.classList.contains('kkAlt') ? t.offsetHeight : 0); }
// 17.19: yapışan üst bölümün (kaynak şeridi + sabit haber şeridi) alt kenarı
function gezUstBoy() { const m = document.getElementById('kkMini'), h = document.getElementById('haberv'); let y = m ? m.getBoundingClientRect().height : 0; if (h && document.documentElement.classList.contains('hbSabit')) y += h.getBoundingClientRect().height; return y; }
// rehber: gizli gruptaki sekme düğmesi yerine o grubun alt çubuk düğmesi gösterilir
function kkGezHedef(e) {
  try {
    if (e && e.closest && document.body.classList.contains('kkOdak') && gezPanoda(e)) { const kb = document.querySelector('#kkGez .gzb[data-g="koy"]'); if (kb && document.body.classList.contains('kkGez')) return kb; } // 17.26: gizli köy panosundaki hedef → Köy düğmesi
    if (e && typeof atHedef === 'function') { const a = atHedef(e); if (a !== e) return a; } // gizli alt sekmedeki öğe → alt sekme düğmesi
    if (!e || !e.classList || !e.classList.contains('gzGizli')) return e;
    const g = gezGrup(e.dataset.t), b = g && document.querySelector('#kkGez .gzb[data-g="' + g + '"]');
    if (b && document.body.classList.contains('kkGez')) { gezIstek = e.dataset.t; gezIstekT = Date.now(); return b; }
  } catch (x) { }
  return e;
}
function gezCiz() {
  gezBek = 0;
  if (document.body.classList.contains('kkOdak')) gezPanoIsaretle(); // sonradan eklenen pano kartları da gizlensin
  const nav = document.getElementById('kkGez'); if (!nav) return;
  const ak = gezAktif(); let gorunen = 0;
  const on = document.querySelector('#tabs .tab.on'); if (on && ak) gezSon[ak] = on.dataset.t;
  document.querySelectorAll('#tabs .tab').forEach(function (b) { const g = gezGrup(b.dataset.t); b.classList.toggle('gzGizli', !!g && g !== ak); });
  GEZ_GRUP.forEach(function (G) {
    const b = nav.querySelector('.gzb[data-g="' + G[0] + '"]'), L = gezSekmeler(G[0]); if (!b) return;
    b.classList.toggle('hide', !L.length); if (L.length) gorunen++;
    b.classList.toggle('on', G[0] === ak);
    b.classList.toggle('nok', G[0] !== ak && L.some(function (x) { return x.classList.contains('kknok'); }));
    b.classList.toggle('yeni', G[0] !== ak && L.some(function (x) { return x.classList.contains('kkYeniBek'); }));
    b.setAttribute('aria-current', G[0] === ak ? 'page' : 'false');
  });
  let basla = true; try { basla = S.basla !== 0; } catch (x) { }
  document.body.classList.toggle('kkGez', basla); // 17.20: çubuk Başla'dan sonra hep görünür (Harita, Posta, Ayarlar burada)
  // sağdaki üç kısayol: gizli üst satırdaki asıl düğmelerin durumunu yansıtır
  try {
    const mb = document.getElementById('mapBtn'), uh = nav.querySelector('.gzu[data-u="harita"]'); if (uh) uh.classList.toggle('hide', !mb || mb.classList.contains('kkGizliD') || mb.classList.contains('hide'));
    const pb = document.getElementById('postaBtn'), up = nav.querySelector('.gzu[data-u="posta"]'), pr = pb && pb.querySelector('.prz'), pn = pr && !pr.classList.contains('hide') ? pr.textContent.trim() : '';
    if (up) { up.classList.toggle('hide', !pb); const r = up.querySelector('.gzn'); if (r.textContent !== pn) r.textContent = pn; r.classList.toggle('hide', !pn); }
  } catch (x) { }
  document.body.classList.toggle('kkAlt', basla); // 17.19: sekme satırı da altta (alt çubuğun hemen üstünde) sabit
  document.documentElement.style.setProperty('--gzAlt', (document.body.classList.contains('kkGez') ? nav.offsetHeight : 0) + 'px');
  document.documentElement.style.setProperty('--altH', (kkGezBoy() || 0) + 'px');
}
function gezIste() { if (gezBek) return; gezBek = 1; requestAnimationFrame(gezCiz); }
function gezKaydir() {
  requestAnimationFrame(function () {
    const pane = document.querySelector('.pane:not(.hide)'); if (!pane) return;
    window.scrollTo(0, Math.max(0, pane.getBoundingClientRect().top + window.scrollY - gezUstBoy() - 10));
  });
}
// (17.18'den kalan ad) sekme içeriğinin başı yapışan üst bölümün altında kaldıysa biraz geri kaydır
function gezHizala() { const pane = document.querySelector('.pane:not(.hide)'); if (!pane) return; const d = gezUstBoy() + 6 - pane.getBoundingClientRect().top; if (d > 0 && d < 80) window.scrollBy(0, -d); }
/* 17.26: bölüm ekranı. Sekmeye (ya da alt çubukta Ordu, Savaş...) basınca köy panosu (sahne, iş sırası, Kasaba, sıradaki hedef,
   karar, etkinlikler) gizlenir ve bölüm doğrudan en üstte açılır (body.kkOdak). Köy düğmesi panoyu geri getirir; Köy'deyken
   yeniden basmak pano ↔ bölüm arasında geçer. Kod bir pano öğesine giderse (scrollIntoView, rehber) pano kendiliğinden açılır. */
var gezDokunT = 0;
function gezPanoda(e) { return !!(e && e.closest && (e.closest('.gzPano') || e.closest('#tkOzet'))); }
function gezPanoIsaretle() {
  const m = document.querySelector('main'); if (!m) return;
  const DIS = { kkMini: 1, kkSerit: 1, haberv: 1, tabs: 1, kkBasYazi: 1 };
  for (let c = m.firstElementChild; c; c = c.nextElementSibling) {
    if (c.classList.contains('pane') || c.id === 'tabs') break;
    if (DIS[c.id] || c.classList.contains('clk') || c.classList.contains('res') || c.tagName === 'STYLE' || c.tagName === 'SCRIPT') continue;
    c.classList.add('gzPano');
  }
}
/* 17.49: kod bir pano öğesine giderse onu gösteren ekrana geç: sahne → ana ekran (Köy), öbür pano kartları → Köy bölüm ekranı */
function gezPanoGoster(e) {
  if (!gezPanoda(e) || !document.body.classList.contains('kkGez')) return;
  const sahne = !!(e.closest && e.closest('svg.scene')), koy = gezAktif() === 'koy', odak = document.body.classList.contains('kkOdak');
  if (!koy) { const L = gezSekmeler('koy'); const h = L.find(function (x) { return x.dataset.t === gezSon.koy; }) || L[0]; if (h) { h.classList.remove('gzGizli'); h.click(); gezCiz(); } }
  if (sahne ? odak : !odak || !koy) gezOdak(!sahne);
}
function gezOdak(on) {
  on = !!on; if (on) gezPanoIsaretle();
  document.body.classList.toggle('kkOdak', on);
  const kb = document.querySelector('#kkGez .gzb[data-g="koy"]'); if (kb) kb.classList.toggle('gzPanoGit', on);
}
function gezUste(yumusak) { if (yumusak && window.scrollY > 40) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } catch (x) { } } window.scrollTo(0, 0); }
function gezBas(g) {
  const L = gezSekmeler(g); if (!L.length) return;
  if (g === gezAktif()) { // seçili gruba yeniden dokunmak: Köy'de pano ↔ bölüm, öbürlerinde bölümün başı
    if (g === 'koy') { gezOdak(!document.body.classList.contains('kkOdak')); gezUste(false); }
    else { gezOdak(true); gezUste(true); }
    return;
  }
  const bul = function (t) { return t && L.find(function (x) { return x.dataset.t === t; }); };
  const hedef = (Date.now() - gezIstekT < 4000 && bul(gezIstek)) || L.find(function (x) { return x.classList.contains('kkYeniBek'); }) || bul(gezSon[g]) || L[0];
  hedef.classList.remove('gzGizli'); hedef.click(); try { if (typeof turSekmeAc === 'function') turSekmeAc(hedef); } catch (x) { } gezCiz();
  gezOdak(g !== 'koy'); gezUste(false); // Köy'e dönüş panoyu gösterir, öbür gruplar doğrudan bölümü
}
// kaynak kartları: kapalı başlar, şeride dokununca açılır
function gezResAcik() { try { return localStorage.getItem('kkResAcik') === '1'; } catch (e) { return false; } }
function gezResKoy(acik) {
  try { localStorage.setItem('kkResAcik', acik ? '1' : '0'); } catch (e) { }
  document.documentElement.classList.toggle('kkResK', !acik);
  const m = document.getElementById('kkMini'); if (m) m.setAttribute('aria-expanded', acik ? 'true' : 'false');
}
function gezUstAd() {
  const AD = { thBtn: ['Tema', 'Theme'], sfxBtn: ['Ses', 'Sound'], fsBtn: ['Ekran', 'Screen'], mapBtn: ['Harita', 'Map'], kayitBtn: ['Kayıt', 'Save'], tkBtn: ['Takvim', 'Events'], postaBtn: ['Posta', 'Mail'], ayarBtn: ['Ayar', 'Settings'] };
  document.querySelectorAll('.clk .hdr .mini').forEach(function (b) { const a = AD[b.id]; if (a && !b.dataset.ad) b.dataset.ad = kkL(a[0], a[1]); });
}
// 17.20: üst simge satırı kalktı; Tema, Ses, Tam ekran ve Kayıt Ayarlar penceresinin başında (17.38: Takvim köydeki şeritte)
function gezAyarKoy() {
  const govde = document.querySelector('#ayarModal .amodal-body'); if (!govde) return;
  let k = document.getElementById('gzAyar');
  if (!k) {
    k = document.createElement('article'); k.className = 'card'; k.id = 'gzAyar';
    govde.insertBefore(k, govde.firstChild);
    k.addEventListener('click', function (e) {
      const b = e.target.closest && e.target.closest('button[data-b]'); if (!b) return; const o = document.getElementById(b.dataset.b); if (!o) return;
      if (b.dataset.b !== 'thBtn') { const x = document.getElementById('ayarClose'); if (x) x.click(); }
      setTimeout(function () { o.click(); setTimeout(gezAyarKoy, 80); }, b.dataset.b === 'thBtn' ? 0 : 120);
    });
  }
  const L = [['sfxBtn', 'ses', 'Ses', 'Sound'], ['thBtn', 'tema', 'Tema', 'Theme'], ['kayitBtn', 'kayit', 'Kayıt', 'Save'], ['fsBtn', 'tam', 'Tam ekran', 'Full screen']];
  const h = '<div class="gzak">' + L.filter(function (r) { const o = document.getElementById(r[0]); return !!o && !(r[0] === 'fsBtn' && !document.documentElement.requestFullscreen); }).map(function (r) {
    const o = document.getElementById(r[0]), pr = o.querySelector('.prz'), n = pr && !pr.classList.contains('hide') ? pr.textContent.trim() : '';
    return '<button type="button" class="gzab" data-b="' + r[0] + '"><img src="kucuk-krallik/ikon/u-' + r[1] + '.webp" alt=""' + (o.classList.contains('sessiz') ? ' class="soluk"' : '') + '><span>' + kkL(r[2], r[3]) + '</span>' + (n ? '<i class="gzn">' + n + '</i>' : '') + '</button>';
  }).join('') + '</div>';
  if (k._h !== h) { k._h = h; k.innerHTML = h; }
}
function gezInit() {
  if (document.getElementById('kkGez')) return;
  const st = document.createElement('style');
  st.textContent =
    // alt çubuk
    '#kkGez{position:fixed;left:0;right:0;bottom:0;z-index:62;display:none;gap:4px;padding:5px max(8px,env(safe-area-inset-left,0px)) calc(5px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-right,0px));background:var(--bg);border-top:1px solid color-mix(in srgb,var(--frame,#8a6a3a) 45%,transparent);box-shadow:0 -6px 12px -8px rgba(0,0,0,.45)}' +
    'body.kkGez #kkGez{display:flex;justify-content:center}#kkGez .gzb{max-width:130px}body.kkAlt main{padding-bottom:calc(var(--altH,110px) + 18px)}' +
    '#kkGez .gzb{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:50px;padding:4px 2px;border-radius:12px;background:transparent;border:1px solid transparent;box-shadow:none;color:var(--mute);font-size:11.5px;font-weight:800;letter-spacing:0;font-family:inherit;line-height:1.1}' +
    '#kkGez .gzb img{width:26px;height:26px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));opacity:.8}' +
    '#kkGez .gzb.on{color:var(--ink);background:color-mix(in srgb,var(--gold,#C9A145) 22%,transparent);border-color:color-mix(in srgb,var(--gold,#C9A145) 70%,transparent)}#kkGez .gzb.on img{opacity:1;transform:scale(1.08)}' +
    '#kkGez .gzb:active{transform:scale(.95)}' +
    // 17.87: çift dokunma gecikmesi yok; Harita/Posta/Ayarlar öbür düğmelerle aynı genişlikte. Düğme aralarına, çubuğun kenar ve alt boşluğuna (iPhone ana ekran çizgisi payı) dokunmak en yakın düğmeye sayılır (aşağıda click)
    '#kkGez,#kkGez .gzb{touch-action:manipulation;-webkit-tap-highlight-color:transparent}html body #kkGez .gzu{flex:1 1 0}' +
    '#kkGez .gzb.nok::after{content:"";position:absolute;top:4px;left:calc(50% + 10px);width:9px;height:9px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 2px var(--bg)}' +
    '#kkGez .gzb.yeni{animation:kkYeniNabiz 1.6s ease-in-out infinite}' +
    // 17.20: üst simge satırı kalktı; Harita, Posta ve Ayarlar alt çubuğun sağında
    '.clk{display:none!important}' +
    'html body #kkGez{gap:2px;padding-left:max(4px,env(safe-area-inset-left,0px));padding-right:max(4px,env(safe-area-inset-right,0px))}html body #kkGez .gzb{font-size:10.5px;padding:4px 0;max-width:110px}html body #kkGez .gzb img{width:24px;height:24px}' +
    '#kkGez .gzu{flex:.82 1 0}#kkGez .gzu img{opacity:.95}#kkGez .gzb:not(.gzu)+.gzu{margin-left:3px}#kkGez .gzb:not(.gzu)+.gzu::before{content:"";position:absolute;left:-3px;top:10px;bottom:10px;width:1px;background:color-mix(in srgb,var(--frame,#8a6a3a) 40%,transparent)}' +
    '.gzn{position:absolute;top:1px;left:calc(50% + 4px);min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:#E2574C;color:#fff;font:800 10.5px/16px system-ui,sans-serif;font-style:normal;text-align:center}.gzn.hide{display:none}' +
    '.gzak{display:flex;gap:6px}html body .gzak .gzab{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px;font-size:12px;font-weight:700;letter-spacing:0;text-transform:none;white-space:nowrap;background:var(--card)!important;background-image:none!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important;border-radius:12px}.gzak .gzab img{width:30px;height:30px}.gzak .gzab img.soluk{opacity:.4;filter:grayscale(1)}.gzak .gzn{left:auto;right:4px;top:3px}' +
    // sekme satırı: yalnız seçili grubun sekmeleri, tek satır
    'html body #tabs{display:flex;flex-wrap:nowrap;gap:5px}html body #tabs .tab{flex:1 1 auto;grid-column:auto;padding:9px 8px;overflow:visible}html body #tabs .tab.tikli{font-size:12.5px;gap:3px}html body #tabs .tab .tik{width:17px!important;height:17px!important}' +
    '#tabs .tab.gzGizli{display:none!important}html body #tabs .tab.kknok::after{top:-3px;right:-2px}' +
    // 17.19: sekme satırı altta, alt çubuğun hemen üstünde sabit; "Sıradaki" satırı düğmelerin üstünde ayrı satır
    'html body.kkAlt #tabs{position:fixed!important;top:auto!important;left:0;right:0;bottom:var(--gzAlt,0px);z-index:62;margin:0!important;padding:6px max(10px,env(safe-area-inset-left,0px)) 5px max(10px,env(safe-area-inset-right,0px));flex-wrap:wrap;background:var(--bg);border-top:1px solid color-mix(in srgb,var(--frame,#8a6a3a) 45%,transparent);box-shadow:0 -6px 12px -8px rgba(0,0,0,.45)}' +
    'html body.kkAlt:not(.kkGez) #tabs{padding-bottom:calc(6px + env(safe-area-inset-bottom,0px))}body.kkAlt.kkGez #kkGez{border-top:0;box-shadow:none}' +
    'html body.kkAlt #tabs #kkSonraki{order:-1;flex:1 0 100%;padding:0 6px 2px;font-size:11.5px}' +
    // alttaki öbür sabit öğeler çubuğun üstünde dursun
    'html body.kkGez #toast{bottom:calc(var(--altH,110px) + 12px)!important}html body.kkGez.kkdm #toast,html body.kkGez.er-bilgili #toast{bottom:calc(var(--altH,110px) + 44px)!important}html body.kkGez #kkDm{bottom:var(--altH,110px)}html body.kkGez #kkDmL{bottom:calc(var(--altH,110px) + 38px)}html body.kkGez #er-bilgi.on{bottom:var(--altH,110px)}html body.kkGez #er-bilgi-l{bottom:calc(var(--altH,110px) + 40px)}' +
    // 17.22: uygulama penceresinde (fareli cihaz) sitenin x,y durum çubuğu alt çubuğun yazılarını örtüyordu; oyunda gizli. Kayıt şeridi kapanırken alta inip çubuğun üstünden kaymasın
    'html body.kkGez #er-durum,html body.kkGez #er-durum-ac{display:none!important}html body.kkGez #er-bilgi:not(.on),html body.kkGez #kkDm:not(.on){visibility:hidden;transition:none}html body.kkGez #er-bilgi{bottom:var(--altH,110px)}' +
    // kaynak kartları kapalıyken
    'html.kkResK .res{display:none}#kkMini{position:relative;padding-right:30px!important}#kkMini::after{content:"▴";position:absolute;right:10px;bottom:5px;font-size:13px;color:var(--mute)}html.kkResK #kkMini::after{content:"▾"}' +
    '#kkResG{grid-column:1/-1;justify-self:center;margin:-2px 0 0;padding:5px 14px;font-size:12px}' +
    // üst simge satırı
    '.clk{position:relative;align-items:flex-end!important;gap:6px!important}.clk .hdr{flex:1 1 auto!important;gap:4px!important;align-items:flex-end;min-width:0}' +
    '.clk>#cd{position:absolute;right:0;top:0;font-size:11px;line-height:1.2;overflow:visible!important;white-space:nowrap}.clk .hdr #ct{flex:none;margin-left:auto;min-width:66px;text-align:right;padding-top:15px;font-size:16px}' +
    '.hdr .mini.uik2[data-ad]{flex:1 1 0;width:auto!important;max-width:46px;height:44px!important}.hdr .mini.uik2[data-ad]::before{inset:3px 3px 15px!important}' +
    '.hdr .mini.uik2[data-ad]::after{content:attr(data-ad)!important;position:absolute!important;left:-4px!important;right:-4px!important;top:auto!important;bottom:2px;height:auto!important;background:none!important;transform:none!important;border-radius:0;font-size:9.5px;line-height:1;font-weight:700;letter-spacing:0;color:var(--mute);text-align:center;white-space:nowrap;overflow:hidden}' +
    '.hdr .mini.uik2.sessiz[data-ad]::before{background:linear-gradient(140deg,transparent 45%,#C0392B 45%,#C0392B 55%,transparent 55%),var(--uik) center/contain no-repeat}' +
    '@media (prefers-reduced-motion:reduce){#kkGez .gzb.yeni{animation:none}}' +
    // 17.26: bölüm ekranında köy panosu gizli
    'body.kkOdak:not(.kkKoyG) .gzPano,body.kkOdak:not(.kkKoyG) #tkOzet{display:none!important}' // 17.49: Köy bölümünde pano kartları listelerin üstünde (anaekran.js);
  document.head.appendChild(st);

  const nav = document.createElement('nav'); nav.id = 'kkGez'; nav.setAttribute('aria-label', kkL('Bölümler', 'Sections'));
  nav.innerHTML = GEZ_GRUP.map(function (G) { return '<button type="button" class="gzb hide" data-g="' + G[0] + '"><img src="kucuk-krallik/ikon/t-' + G[4] + '.webp" alt="" decoding="async"><span>' + kkL(G[1], G[2]) + '</span></button>'; }).join('');
  nav.innerHTML += [['harita', 'Harita', 'Map', 'mapBtn'], ['posta', 'Posta', 'Mail', 'postaBtn'], ['ayar', 'Ayarlar', 'Settings', 'ayarBtn']].map(function (U) { return '<button type="button" class="gzb gzu" data-u="' + U[0] + '" data-b="' + U[3] + '"><img src="kucuk-krallik/ikon/u-' + U[0] + '.webp" alt="" decoding="async"><span>' + kkL(U[1], U[2]) + '</span><i class="gzn hide"></i></button>'; }).join('');
  document.body.appendChild(nav);
  nav.addEventListener('click', function (e) {
    let b = e.target.closest && e.target.closest('.gzb');
    if (!b && e.target === nav) { // 17.87: boşluğa gelen dokunuş en yakın düğmeye (Ayarlar ekran kenarında zor basılıyordu)
      let en = 1e9; nav.querySelectorAll('.gzb').forEach(function (x) { if (!x.offsetParent) return; const r = x.getBoundingClientRect(), d = Math.max(r.left - e.clientX, e.clientX - r.right, 0); if (d < en) { en = d; b = x; } });
      if (en > 14) b = null;
    }
    if (!b) return; try { sfx('tap'); } catch (x) { }
    if (b.dataset.u) { const o = document.getElementById(b.dataset.b); if (o) o.click(); if (b.dataset.u === 'ayar') setTimeout(gezAyarKoy, 60); return; }
    gezBas(b.dataset.g);
  });
  { const tb = document.getElementById('tabs'); if ('ResizeObserver' in window) { const ro = new ResizeObserver(gezIste); ro.observe(nav); if (tb) ro.observe(tb); } else window.addEventListener('resize', gezIste); }

  const tabs = document.getElementById('tabs');
  if (tabs && 'MutationObserver' in window) new MutationObserver(gezIste).observe(tabs, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
  // sekme satırı artık akışta değil: sekme değişince içerik yapışan üst bölümün altından başlasın
  // 17.26: kullanıcının dokunuşuyla açılan sekme bölüm ekranında açılır (oyunun kendi açtığı sekmeler panoyu kapatmaz)
  ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, function (e) { if (e.isTrusted) gezDokunT = Date.now(); }, true); });
  if (tabs) tabs.addEventListener('click', function (e) {
    if (!(e.target.closest && e.target.closest('.tab[data-t]'))) return;
    if (e.isTrusted || Date.now() - gezDokunT < 1500) { gezOdak(true); requestAnimationFrame(function () { gezUste(false); }); return; }
    requestAnimationFrame(function () { const pane = document.querySelector('.pane:not(.hide)'); if (pane && pane.getBoundingClientRect().top < gezUstBoy()) gezKaydir(); });
  });
  try { const eski = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function () { try { gezPanoGoster(this); } catch (x) { } return eski.apply(this, arguments); }; } catch (x) { }
  setInterval(gezIste, 2000); // S.basla ve kilit değişimleri için güvence
  gezCiz();

  // kaynak kartları
  gezResKoy(false); // 17.20: her açılışta kapalı başlar; şeride dokununca açılır
  const res = document.querySelector('.res'), mini = document.getElementById('kkMini');
  if (res && !document.getElementById('kkResG')) { const g = document.createElement('button'); g.type = 'button'; g.id = 'kkResG'; g.className = 'sm g'; g.textContent = '▴ ' + kkL('Gizle', 'Hide'); res.appendChild(g); g.addEventListener('click', function (e) { e.stopPropagation(); gezResKoy(false); }); }
  if (mini) { mini.setAttribute('role', 'button'); mini.addEventListener('click', function () { const k = document.documentElement.classList.contains('kkResK'); if (k) gezResKoy(true); else if (window.scrollY < 40) gezResKoy(false); }, true); }

  gezUstAd(); setTimeout(gezUstAd, 800); setTimeout(gezUstAd, 3000);
}
