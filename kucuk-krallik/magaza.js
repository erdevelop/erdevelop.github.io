/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Mağaza ön izlemesi (17.414)
   Oyun genel kullanıma açılınca satılacakların yeri hazır, SATIŞ KAPALI: fiyat düğmeleri yalnız "henüz satış yok" uyarısı açar.
   Bu dosyada ödeme, mücevher ekleme ya da sahiplik kaydı yoktur; S'ye hiçbir şey yazmaz. Gerçek satış, satın alınanlar sunucuda
   doğrulanmadan açılmamalı (S tarayıcıda durur, oyuncu değiştirebilir).
   · Ana ekran: 💎 rozetinde "+", solda İş sırası'nın altında Mağaza ve (Kasaba çağından sonra) Teklif düğmesi.
   · Pencere: Öne çıkan / Mücevher / Görünüm / Altınla (altınla = bugünkü Dükkan, gerçekten çalışır).
   · Mücevheri yetmeyen kale görünümünde eksik kadarı yazar, pencereden Mücevher sekmesine gidilir (kale.js klSec).
   Yalnızca tanımlar içerir; mgzInit icerikInit içinden (hudIsInit sonrası) çağrılır. */

const MGZ_KUR = { // satılacaklar: r resim, n ad, d açıklama, tl fiyat
  aylik: { r: 'esya/mucevher', n: ['Aylık kart', 'Monthly card'], d: ['Hemen 300 💎, 30 gün boyunca her gün 100 💎', '300 💎 now, then 100 💎 every day for 30 days'], tl: '149,99' },
  sezon: { r: 'esya/tac', n: ['Altın sezon yolu', 'Golden season path'], d: ['30 basamağın her birinde ikinci ödül ve sezona özel görünüm', 'A second reward on each of the 30 steps and a seasonal look'], tl: '199,99' },
  usta: { r: 'esya/hz-insaat', n: ['Kalıcı +1 inşaatçı', 'Permanent +1 builder'], d: ['Bir kez alınır, hep seninle kalır', 'Bought once, yours for good'], tl: '149,99' },
  gorunum: { r: 'sahne/kale-ejderha', n: ['Görünüm takımı', 'Look set'], d: ['Kale, sur ve binek aynı temada', 'Castle, walls and mount in one theme'], tl: '149,99' },
  baslangic: { r: 'ikon/av-sandik', n: ['Başlangıç paketi', 'Starter pack'], d: ['500 💎, seçtiğin 1 Nadir komutan ve 3 inşaat hızlandırma', '500 💎, 1 Rare commander of your choice and 3 building speed-ups'], tl: '49,99' },
  m300: { mc: 300, tl: '49,99' }, m1000: { mc: 1000, tl: '149,99' }, m1800: { mc: 1800, tl: '249,99' }, m4000: { mc: 4000, tl: '499,99' }
};
let mgzSek = 'one';
function mgzFiyat(x) { return '₺' + kkL(x.tl, x.tl.replace(',', '.')); }
function mgzR(r) { return '<img src="kucuk-krallik/' + r + '.webp" alt="" decoding="async">'; }
function mgzAdi(id) { const x = MGZ_KUR[id]; return x.mc ? fmt(x.mc) + ' 💎' : kkL(x.n[0], x.n[1]); }
function mgzKart(id) {
  const x = MGZ_KUR[id];
  return '<div class="mgzk">' + mgzR(x.r) + '<div><b>' + mgzAdi(id) + '</b><small>' + kkL(x.d[0], x.d[1]) + '</small></div><button type="button" class="sm" data-mgzal="' + id + '">' + mgzFiyat(x) + '</button></div>';
}
function mgzMcler() {
  return '<div class="mgzm">' + ['m300', 'm1000', 'm1800', 'm4000'].map(function (id) { const x = MGZ_KUR[id]; return '<div>' + mgzR('ikon/d-elmas') + '<b>' + fmt(x.mc) + '</b><button type="button" class="sm" data-mgzal="' + id + '">' + mgzFiyat(x) + '</button></div>'; }).join('') + '</div>';
}
function mgzNot() { return '<p class="mgzn">🔒 ' + kkL('Satışlar henüz açılmadı. Ürünler ve fiyatlar değişebilir.', 'Sales are not open yet. Items and prices may change.') + '</p>'; }
function mgzTeklifVar() { try { return stg(S.lv) >= 2; } catch (e) { return false; } }
function mgzIc() {
  const s = mgzSek, T = [['one', 'Öne çıkan', 'Featured'], ['mc', 'Mücevher', 'Gems'], ['gor', 'Görünüm', 'Looks'], ['al', 'Altınla', 'For gold']];
  let h = '<div class="mgzt" role="tablist">' + T.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (s === t[0]) + '" class="' + (s === t[0] ? 'on' : '') + '" data-mgzs="' + t[0] + '">' + kkL(t[1], t[2]) + '</button>'; }).join('') + '</div>';
  if (s === 'one') h += mgzNot() + (mgzTeklifVar() ? mgzKart('baslangic') : '') + mgzKart('aylik') + mgzKart('sezon') + mgzKart('usta') + mgzKart('gorunum') + mgzMcler();
  if (s === 'mc') h += mgzNot() + '<p class="mgzv">' + kkL('Mücevherin: ', 'Your gems: ') + '<b>💎 ' + fmt(S.mc || 0) + '</b></p>' + mgzMcler() + mgzKart('aylik') +
    '<button type="button" class="sm g mgzg" data-mgzgit="mc">' + kkL('Altınla mücevher al', 'Get gems with gold') + ' ›</button>';
  if (s === 'gor') {
    const K = kale(), L = Object.keys(KL).filter(function (id) { return KL[id].mc && !K.a[id]; }).sort(function (a, b) { return (KL[b].oz || 0) - (KL[a].oz || 0) || KL[b].mc - KL[a].mc; });
    h += mgzNot() + mgzKart('gorunum') + '<h4 class="mgzb">' + kkL('Mücevherle kale görünümleri', 'Castle looks for gems') + '</h4>' + (L.length ? '<div class="mgzl">' + L.map(function (id) {
      const B = KL[id]; return '<button type="button" data-mgzkl="' + id + '">' + klOnizle(id) + '<b>' + kkL(B.n[0], B.n[1]) + '</b><small>💎 ' + fmt(B.mc) + '</small></button>';
    }).join('') + '</div>' : '<p class="eff">' + kkL('Mücevherle alınan bütün görünümler sende.', 'You own every look sold for gems.') + '</p>');
  }
  if (s === 'al') h += dkHtml(true);
  return h;
}
function mgzCiz() { const p = $('mgzP'); if (p) p.innerHTML = mgzIc(); }
function mgzAc(sek) {
  mgzSek = typeof sek === 'string' && sek ? sek : 'one';
  const m = kkMAc('🛍️ ' + kkL('Mağaza', 'Store'), '<div id="mgzP">' + mgzIc() + '</div>', mgzTik);
  if (mgzSek === 'al') dkGor();
  m.querySelector('.kkmk').scrollTop = 0;
}
function mgzTeklif() {
  kkMAc('🎁 ' + mgzAdi('baslangic'), '<div id="mgzP" class="mgzo"><p class="eff">' + kkL('Her krallığa bir kez', 'Once per kingdom') + '</p><div class="mgz3"><div>' + mgzR('ikon/d-elmas') + kkL('500 mücevher', '500 gems') + '</div><div>' + mgzR('esya/kart') + kkL('Seçtiğin 1 Nadir komutan', '1 Rare commander of your choice') + '</div><div>' + mgzR('esya/hz-insaat') + kkL('8 saatlik inşaat hızlandırma × 3', '8-hour building speed-up × 3') + '</div></div>' +
    '<button type="button" class="mgzbb" data-mgzal="baslangic">' + mgzFiyat(MGZ_KUR.baslangic) + '</button>' + mgzNot() + '<button type="button" class="sm g mgzg" data-mgzs="one">' + kkL('Mağazanın tamamı', 'See the whole store') + ' ›</button></div>', mgzTik);
}
// satış kapalıyken fiyat düğmelerinin tek işi bu uyarı
function mgzUyari(id) {
  const p = $('mgzP'); if (!p || $('mgzU')) return; const ge = document.activeElement;
  const u = document.createElement('div'); u.id = 'mgzU'; u.setAttribute('role', 'alertdialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-labelledby', 'mgzUb');
  u.innerHTML = '<div><b id="mgzUb">🔒 ' + kkL('Henüz satış yok', 'Not on sale yet') + '</b><p><b>' + mgzAdi(id) + '</b> ' + kkL('oyun genel kullanıma açıldıktan sonra satışa çıkacak. Şu an ödeme alınmıyor, hesabından bir şey düşmez.', 'will go on sale after the game’s full launch. No payment is taken now and nothing is charged.') + '</p><button type="button">' + kkL('Tamam', 'OK') + '</button></div>';
  const kapat = function () { u.remove(); try { ge.focus({ preventScroll: true }); } catch (e) { } };
  u.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === u || e.target.closest('button')) kapat(); });
  u.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } if (e.key === 'Tab') e.preventDefault(); });
  p.appendChild(u); u.querySelector('button').focus({ preventScroll: true });
}
function mgzTik(e, b) {
  if (!b) return; const d = b.dataset;
  if (d.mgzal) { try { sfx('tap'); } catch (x) { } return mgzUyari(d.mgzal); }
  if (d.mgzs) { try { sfx('tap'); } catch (x) { } return mgzAc(d.mgzs); }
  if (d.mgzgit === 'mc') return mcPanel();
  if (d.mgzkl) { kkMKapat(); klSec(d.mgzkl); }
}
// Altınla sekmesindeki eşyanın penceresi aynı kutuda açılır: dönüş düğmesi
document.addEventListener('click', function (e) {
  if (!e.target.closest || !e.target.closest('#mgzP [data-kutu]')) return;
  setTimeout(function () {
    const k = document.querySelector('#kkM:not(.hide) #kutPen'); if (!k) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sm g mgzg'; b.textContent = '‹ ' + kkL('Mağazaya dön', 'Back to the store');
    b.addEventListener('click', function (x) { x.stopPropagation(); mgzAc('al'); }); k.after(b);
  }, 0);
}, true);
/* ---------- ana ekran ---------- */
function mgzHud() {
  const w = $('mgzHud'), is = $('hudIs'); if (!w) return;
  // iş sırası açıkken sütun onun; düğmeler kapanınca döner
  w.classList.toggle('hide', !!(is && !is.classList.contains('hide') && hisAcik()));
  const t = w.querySelector('[data-mgzh="t"]'); t.classList.toggle('hide', !mgzTeklifVar());
  const a = is && !is.classList.contains('hide') && is.querySelector('.hisAna'); if (!a || !a.offsetHeight) { if (!a) w.style.top = ''; return; }
  const r = a.getBoundingClientRect(), yatay = window.innerHeight <= 560;
  const top = Math.round(yatay ? r.top : r.bottom + 8) + 'px', left = Math.round(yatay ? r.right + 10 : r.left) + 'px', gen = yatay ? '' : Math.round(r.width) + 'px';
  if (w.style.top !== top) w.style.top = top; if (w.style.left !== left) w.style.left = left; if (w.style.minWidth !== gen) w.style.minWidth = gen;
}
function mgzInit() {
  const hud = $('kkHud'); if (!hud || $('mgzHud')) return;
  const st = document.createElement('style'); st.id = 'mgzCss';
  st.textContent =
    '#kkHud #mgzHud{left:max(10px,env(safe-area-inset-left,0px));top:calc(var(--hudPorAlt,128px) + 10px);display:flex;flex-direction:column;align-items:center;gap:8px;--hs:50px}#kkHud #mgzHud.hide{display:none}#mgzHud .hudC{overflow:hidden}#mgzHud .hudC>img{width:100%;height:100%;object-fit:cover;filter:none}#mgzHud [data-mgzh="t"] .hudC{border-color:#ff9a4a}#mgzHud [data-mgzh="t"] .hudC>img{width:78%;height:78%;object-fit:contain}' +
    '@media (max-height:560px){#kkHud #mgzHud{flex-direction:row;--hs:40px}}' +
    '#hudKay .hudK[data-i="6"]{position:relative}#hudKay .mgzArti{position:absolute;top:-4px;right:-5px;width:17px;height:17px;box-sizing:border-box;border-radius:50%;background:#4f8f30;border:1.5px solid #fff;display:block}#hudKay .mgzArti::before,#hudKay .mgzArti::after{content:"";position:absolute;left:3px;right:3px;top:6px;height:2px;background:#fff}#hudKay .mgzArti::after{transform:rotate(90deg)}' +
    '.mgzt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:0 0 10px}#kkM .mgzt button{min-width:0;min-height:40px;margin:0;padding:6px 2px;font-size:12.5px;line-height:1.15;border-radius:10px;background:var(--bg)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important}#kkM .mgzt button.on{background:#c9a145!important;color:#241b15!important;border-color:#c9a145!important}' +
    '.mgzn{margin:0 0 10px;font-size:12.5px;text-align:center;color:var(--mute)}.mgzv{margin:0 0 8px;text-align:center;font-size:15px}.mgzb{margin:12px 0 6px;font-size:14px}' +
    '.mgzk{display:flex;align-items:center;gap:10px;padding:8px;margin:0 0 8px;border:1px solid var(--line);border-radius:13px;background:var(--card)}.mgzk>img{width:56px;height:56px;flex:none;object-fit:contain;border-radius:10px}.mgzk>div{flex:1;min-width:0}.mgzk b{display:block;font-size:14.5px;line-height:1.2}.mgzk small{display:block;font-size:12px;line-height:1.3;color:var(--mute)}' +
    '#kkM [data-mgzal]{flex:none;min-width:74px;min-height:40px;margin:0;padding:6px 8px;white-space:nowrap;font-weight:800;color:#241b15!important;background:linear-gradient(#e6c566,#c0933a)!important;border:1px solid #8d6a24!important;text-shadow:none!important}' +
    '.mgzm{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 8px}.mgzm>div{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:8px 4px 4px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.mgzm img{width:40px;height:40px;object-fit:contain}.mgzm b{font-size:14px}#kkM .mgzm [data-mgzal]{width:100%;min-width:0;padding:6px 0;font-size:12px}@media (max-width:360px){.mgzk{gap:7px}.mgzk>img{width:42px;height:42px}#kkM .mgzk [data-mgzal]{min-width:64px;padding:6px 5px;font-size:13px}.mgzm{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '.mgzl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#kkM .mgzl button{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;margin:0;padding:6px 4px;border:1px solid var(--line)!important;border-radius:12px;background:var(--card)!important;box-shadow:none!important;text-shadow:none!important;color:var(--ink)!important;font:inherit;line-height:1.2}.mgzl button>img,.mgzl button>svg{width:72px;height:72px;object-fit:contain}.mgzl b{font-size:12px;overflow-wrap:anywhere}.mgzl small{font-size:12px;font-weight:700}' +
    '#kkM .mgzg{width:100%;margin:6px 0 0;min-height:40px}.mgzo>.eff{text-align:center;margin:0 0 10px}.mgz3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.mgz3>div{padding:8px 4px;border:1px solid var(--line);border-radius:12px;text-align:center;font-size:12.5px;line-height:1.25}.mgz3 img{display:block;width:56px;height:56px;object-fit:contain;margin:0 auto 6px;border-radius:10px}#kkM .mgzbb{display:block;width:100%;min-height:48px;margin:10px 0;font-size:17px;border-radius:12px}' +
    '#mgzU{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.6)}#mgzU>div{max-width:320px;padding:18px;border-radius:16px;border:2px solid #d9b25c;background:#24180e;color:#f6ead0;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.5)}#mgzUb{display:block;font-size:18px;color:#ffe9a8}#mgzU p{margin:8px 0 14px;font-size:14px;line-height:1.4;color:#f6ead0}#mgzU button{width:100%;min-height:44px;margin:0}';
  document.head.appendChild(st);
  const w = document.createElement('div'); w.className = 'hudP'; w.id = 'mgzHud';
  w.innerHTML = [['m', 'esya/kese', 'Mağaza', 'Store'], ['t', 'ikon/av-sandik', 'Teklif', 'Offer']].map(function (r) { return '<button type="button" class="hudD" data-mgzh="' + r[0] + '"><span class="hudC">' + mgzR(r[1]) + '</span><span class="hudL">' + kkL(r[2], r[3]) + '</span></button>'; }).join('');
  hud.appendChild(w);
  const g = hud.querySelector('#hudKay .hudK[data-i="6"]'); if (g) { const a = document.createElement('i'); a.className = 'mgzArti'; g.appendChild(a); }
  // 💎 rozeti kaynak düğmesinin içinde: dokunuş kaynak kartlarına gitmeden mağazayı açar
  hud.addEventListener('click', function (e) {
    const b = e.target.closest('[data-mgzh]'), k = e.target.closest('#hudKay .hudK[data-i="6"]'); if (!b && !k) return;
    e.stopPropagation(); try { sfx('tap'); } catch (x) { }
    if (k) mgzAc('mc'); else if (b.dataset.mgzh === 't') mgzTeklif(); else mgzAc();
  }, true);
  const o = hisCiz; hisCiz = function () { const r = o.apply(this, arguments); try { mgzHud(); } catch (e) { } return r; };
  window.addEventListener('resize', function () { setTimeout(mgzHud, 60); });
  mgzHud();
}
