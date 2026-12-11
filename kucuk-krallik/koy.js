/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Köy sahnesi düzeni (yağlı boya sahnenin "yapıştırılmış" görünmemesi için)
   · Binalar arka plandaki toprak yolun çevresine, yollarla bağlı bir köy düzenine dizilir.
   · Derinlik: arkadaki (yukarıdaki) binalar biraz küçük, öndekiler büyük; seviye büyütmesi hafif (en çok +%20).
   · Her binanın altında yumuşak bir temas gölgesi; resimler uzak manzara kırıntılarından temizlenmiş
     sahne sürümleri (kucuk-krallik/sahne/<bina>.webp; kartlardaki resimler aynı kalır).
   · Yollar: boyalı toprak yollar (kenarları düzensiz), ana yol arka plandaki yolun üstünden kaleye çıkar.
   · Köylüler yollarda yürür, askerler kışlaların önünde nöbet tutar; kale ve madenden duman tüter.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. koyInit icerikInit içinden çağrılır. */

// 16.7: binalar üst üste binmesin diye yeniden dizildi: satırlar kaydırmalı (alt satırdaki bina üsttekinin tam önüne gelmez), ön sıralar biraz küçüldü
const KOY_YER = {
  ev: [178, 170], main: [250, 166], tower: [436, 156], saw: [110, 186], mason: [356, 180],
  wood: [40, 218], univ: [150, 230], store: [330, 226], stone: [420, 206],
  farm: [90, 272], well: [194, 264], trader: [322, 274], iron: [406, 262],
  inf: [44, 322], spear: [142, 322], wall: [250, 320], arch: [350, 326], cav: [422, 322]
};
const KOY_EN = { ev: 56, main: 96, wall: 82, tower: 54, store: 60, saw: 62, mason: 60, wood: 58, stone: 62, farm: 66, well: 40, iron: 60, trader: 60, univ: 66, inf: 68, spear: 68, arch: 66, cav: 56 };
function koyDerin(y) { return .74 + .26 * Math.max(0, Math.min(1, (y - 150) / 180)); }
/* Yollar: [kalınlık, yol] — ana yol arka plandaki boyalı yolu izler */
const KOY_YOL = [
  [8, 'M252,342 C268,302 296,268 290,246 C284,222 236,206 216,190 C206,180 226,170 250,168'],
  [5, 'M286,254 C250,262 222,264 194,266 C160,274 122,278 90,278'],
  [5, 'M290,252 C302,262 312,272 322,276 C356,280 386,272 406,266'],
  [4.5, 'M214,190 C190,194 162,194 140,192 C126,190 118,189 110,190'],
  [4.5, 'M236,180 C276,190 320,188 356,184'],
  [4, 'M262,212 C232,224 196,232 150,234'],
  [4, 'M288,236 C302,234 316,232 330,230'],
  [4, 'M112,192 C90,200 64,210 42,222'],
  [4, 'M358,186 C380,194 400,202 420,210'],
  [3.5, 'M358,184 C384,176 412,166 436,158'],
  [4, 'M158,274 C154,292 148,306 142,322'],
  [4, 'M86,280 C72,294 56,308 44,320'],
  [4, 'M324,278 C332,294 342,310 350,326'],
  [4, 'M406,268 C412,286 418,304 422,322']
];
function koyKur() {
  const sv = document.querySelector('svg.scene'); if (!sv || !sv._res || sv._koy) return; sv._koy = 1;
  const NS = 'http://www.w3.org/2000/svg', df = sv.querySelector('defs') || sv.insertBefore(document.createElementNS(NS, 'defs'), sv.firstChild);
  // yol kenarı için düzensizlik ve gölge bulanıklığı
  df.insertAdjacentHTML('beforeend',
    '<filter id="kkYolF" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/><feGaussianBlur stdDeviation=".35"/></filter>' +
    '<filter id="kkGolF" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<filter id="kkDumF" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>');
  for (const k in KOY_YER) if (POS[k]) { POS[k][0] = KOY_YER[k][0]; POS[k][1] = KOY_YER[k][1]; }
  for (const k in KOY_YER) { const g = $('g-' + k); if (g) g.setAttribute('transform', (g.getAttribute('transform') || '').replace(/translate\([^)]*\)/, 'translate(' + KOY_YER[k][0] + ' ' + KOY_YER[k][1] + ')')); }
  // yollar: arka planın hemen üstünde
  const arka = sv.querySelector('rect.kkgece') || sv.querySelector('image.kkarka');
  const yol = document.createElementNS(NS, 'g'); yol.id = 'kkyol'; yol.setAttribute('pointer-events', 'none'); yol.setAttribute('filter', 'url(#kkYolF)');
  yol.innerHTML = KOY_YOL.map(function (r, i) {
    const w = r[0];
    return '<path id="kky' + i + '" d="' + r[1] + '" fill="none" stroke="rgba(78,48,22,.32)" stroke-width="' + (w + 2.4) + '" stroke-linecap="round"/>' +
      '<path d="' + r[1] + '" fill="none" stroke="#9c7144" stroke-opacity=".72" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="' + r[1] + '" fill="none" stroke="#c39a66" stroke-opacity=".38" stroke-width="' + (w * .42).toFixed(1) + '" stroke-linecap="round" stroke-dasharray="7 4 2 5"/>' +
      '<path d="' + r[1] + '" fill="none" stroke="rgba(70,42,18,.25)" stroke-width=".5" stroke-dasharray="3 6" transform="translate(0 ' + (w * .22).toFixed(1) + ')"/>';
  }).join('');
  if (arka) arka.after(yol); else sv.insertBefore(yol, sv.firstChild);
  // binalar: temiz sahne resmi + temas gölgesi
  Object.keys(KOY_YER).forEach(function (k) {
    const g = $('g-' + k); if (!g) return; const im = g.querySelector('image.kkres'); if (!im) return;
    const w = KOY_EN[k] || 60;
    im.setAttribute('href', 'kucuk-krallik/sahne/' + k + '.webp?v=2');
    im.setAttribute('x', -w / 2); im.setAttribute('y', -w * .86); im.setAttribute('width', w); im.setAttribute('height', w);
    const gol = document.createElementNS(NS, 'ellipse'); gol.setAttribute('class', 'kkgol');
    gol.setAttribute('cx', (w * .05).toFixed(1)); gol.setAttribute('cy', (-w * .07).toFixed(1)); gol.setAttribute('rx', (w * .44).toFixed(1)); gol.setAttribute('ry', (w * .13).toFixed(1));
    gol.setAttribute('filter', 'url(#kkGolF)');
    const ic = document.createElementNS(NS, 'g'); ic.setAttribute('class', 'kkic'); g.insertBefore(ic, im); ic.appendChild(gol); ic.appendChild(im);
    // inşaat göstergesi: binanın önüne oturan ahşap iskele ve toz (yalnız inşaat sürerken görünür)
    const isk = document.createElementNS(NS, 'g'); isk.setAttribute('class', 'kkisk'); isk.setAttribute('pointer-events', 'none');
    const x0 = -w * .34, x1 = w * .34, y0 = -w * .6, y1 = -w * .1, sw = (w / 60).toFixed(2); let ih = '';
    for (let i = 0; i <= 3; i++) { const x = (x0 + (x1 - x0) * i / 3).toFixed(1); ih += '<line x1="' + x + '" y1="' + y0.toFixed(1) + '" x2="' + x + '" y2="' + y1.toFixed(1) + '" stroke="#6e4524" stroke-width="' + sw + '" stroke-linecap="round"/>'; }
    [.3, .68].forEach(function (f) { const y = (y0 + (y1 - y0) * f).toFixed(1); ih += '<rect x="' + (x0 - 1).toFixed(1) + '" y="' + y + '" width="' + (x1 - x0 + 2).toFixed(1) + '" height="' + (w / 28).toFixed(1) + '" rx=".6" fill="#b88a55" stroke="#6e4524" stroke-width="' + (sw * .5).toFixed(2) + '"/>'; });
    ih += '<line x1="' + x0.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + ((x0 + x1) / 2).toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="#6e4524" stroke-width="' + (sw * .7).toFixed(2) + '" opacity=".8"/>';
    ih += '<g class="kktoz"><circle cx="' + (x0 * .6).toFixed(1) + '" cy="' + (y1 - 1).toFixed(1) + '" r="' + (w / 16).toFixed(1) + '"/><circle cx="' + (x1 * .5).toFixed(1) + '" cy="' + (y1 - 2).toFixed(1) + '" r="' + (w / 18).toFixed(1) + '" style="animation-delay:-1.1s"/></g>';
    isk.innerHTML = ih; ic.appendChild(isk);
    // seviye rozeti (sağ alt köşe): yükseltilirken etrafında ilerleme halkası, sınırdaysa altın
    const rz = document.createElementNS(NS, 'g'); rz.setAttribute('class', 'kkrz'); rz.setAttribute('pointer-events', 'none');
    rz.innerHTML = '<circle class="kkrzz" r="7.4"/><circle class="kkrzh" r="7.4" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90)"/><text class="kkrzt" y=".35" text-anchor="middle" dominant-baseline="middle"></text>';
    g.appendChild(rz);
  });
  // duman: kale avlusu ve demir madeni
  [['main', -.18, -.62], ['iron', .12, -.42], ['saw', -.2, -.55]].forEach(function (d) {
    const g = $('g-' + d[0]) && $('g-' + d[0]).querySelector('.kkic'); if (!g) return; const w = KOY_EN[d[0]];
    const s = document.createElementNS(NS, 'g'); s.setAttribute('class', 'kkdum'); s.setAttribute('transform', 'translate(' + (w * d[1]).toFixed(1) + ' ' + (w * d[2]).toFixed(1) + ')'); s.setAttribute('filter', 'url(#kkDumF)'); s.setAttribute('pointer-events', 'none');
    s.innerHTML = '<circle r="2.4" style="animation-delay:0s"/><circle r="2.4" style="animation-delay:-1.4s"/><circle r="2.4" style="animation-delay:-2.8s"/>';
    g.appendChild(s);
  });
  // eski çizgi film işçiler yerine köylüler
  const wk = $('workers'); if (wk) wk.classList.add('kkesk');
  const halk = document.createElementNS(NS, 'g'); halk.id = 'kkhalk'; halk.setAttribute('pointer-events', 'none');
  sv.insertBefore(halk, $('fx') || null);
  koyDerinSirala(); koyHalk();
}
function koyDerinSirala() {
  const sv = document.querySelector('svg.scene'); if (!sv) return; const ref = $('kkhalk') || $('workers') || null;
  Object.keys(KOY_YER).map(function (k) { return $('g-' + k); }).filter(Boolean)
    .sort(function (a, b) { return POS[a.id.slice(2)][1] - POS[b.id.slice(2)][1]; })
    .forEach(function (g) { sv.insertBefore(g, ref); });
}
/* Binaların ölçeği: oyun dış gruba seviyeyle büyüyen bir ölçek verir (Sv 10'da ×1,6); iç grup bunu dengeleyip
   derinliğe göre ölçek ve en çok +%20 seviye büyümesi bırakır. Dış grubun konumu POS'tan (yukarıda değiştirildi) gelir. */
function koyYerles() {
  for (const k in KOY_YER) {
    const g = $('g-' + k); if (!g) continue; const ic = g.querySelector('.kkic'); if (!ic) continue;
    const l = Math.min((S.lv && S.lv[k]) || 0, typeof MAXL !== 'undefined' ? MAXL : 10);
    const dis = 1 + ((U[k] || k === 'farm' || k === 'well') ? .03 : .06) * l;
    const t = 'scale(' + (koyDerin(KOY_YER[k][1]) * (1 + .02 * Math.min(l, 10)) / dis).toFixed(4) + ')';
    if (ic.getAttribute('transform') !== t) ic.setAttribute('transform', t);
    koyRozet(g, k, l, dis);
  }
}
/* Rozet her zaman aynı boyda görünsün diye dış ölçeğin tersiyle ölçeklenir; konumu binanın sağ alt köşesi */
function koyRozet(g, k, l, dis) {
  const rz = g.querySelector('.kkrz'); if (!rz) return;
  const lv = (S.lv && S.lv[k]) || 0, gizli = lv < 1 && !(S.up && S.up[k]);
  if (rz.style.display !== (gizli ? 'none' : '')) rz.style.display = gizli ? 'none' : '';
  if (gizli) return;
  const w = KOY_EN[k] || 60, si = koyDerin(KOY_YER[k][1]) * (1 + .02 * Math.min(l, 10)) / dis;
  let bx = w * .36 * si, by = -w * .1 * si; const P = KOY_YER[k];
  const sinX = (452 - P[0]) / dis, sinY = (322 - P[1]) / dis; if (bx > sinX) bx = sinX; if (by > sinY) by = sinY; // rozet sahnenin kenarından taşmasın
  const t = 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') scale(' + (1 / dis).toFixed(3) + ')';
  if (rz.getAttribute('transform') !== t) rz.setAttribute('transform', t);
  const tx = rz.querySelector('text'), yz = String(lv); if (tx.textContent !== yz) tx.textContent = yz;
  let sin = Infinity; try { sin = kkSinir(k); } catch (e) { }
  rz.classList.toggle('max', lv >= sin);
  const h = rz.querySelector('.kkrzh'); let p = 0;
  if (S.up && S.up[k]) { let top = 0; try { top = T(lv) * 1000; } catch (e) { } p = top > 0 ? Math.max(.03, Math.min(1, 1 - (S.up[k] - Date.now()) / top)) : .5; }
  rz.classList.toggle('yap', !!p);
  const da = (p * 100).toFixed(1) + ' 100'; if (h.getAttribute('stroke-dasharray') !== da) h.setAttribute('stroke-dasharray', da);
}
/* Köylüler: kurulu bina sayısına göre yollarda yürür; ordu varsa kışla önünde nöbetçiler */
let _koyHalkN = -1;
function koyHalk() {
  const h = $('kkhalk'); if (!h || typeof S === 'undefined' || !S.lv) return;
  let n = 0; for (const k in KOY_YER) if ((S.lv[k] || 0) > 0 || k === 'main') n++;
  const asker = Object.keys(U || {}).some(function (k) { return (S.ar[k] || 0) > 0; });
  const say = Math.min(14, 2 + Math.round(n * .7)), anah = say * 2 + (asker ? 1 : 0);
  if (anah === _koyHalkN) return; _koyHalkN = anah;
  // 17.25: çizgi film figürler yerine resimli köylüler (kucuk-krallik/koylu/<id>.webp, sağa dönük); koyYon yürüdüğü yöne göre aynalar
  const TIP = ['ciftci', 'kadin', 'yasli', 'cocuk', 'ciftci', 'kadin'];
  let s = '';
  for (let i = 0; i < say; i++) {
    const yol = i % KOY_YOL.length === 0 ? 0 : i % KOY_YOL.length, sure = 26 + ((i * 37) % 23), ger = i % 2, bas = '-' + ((i * 13) % sure) + 's';
    const tip = i % 5 === 0 ? 'tasiyici' : i % 7 === 3 ? 'sepet' : TIP[i % TIP.length];
    s += '<g class="kkky"><g class="kkyon">' + koyKoylu(tip) + '</g>' +
      '<animateMotion dur="' + sure + 's" repeatCount="indefinite" begin="' + bas + '" rotate="0" keyPoints="' + (ger ? '1;0;1' : '0;1;0') + '" keyTimes="0;.5;1" calcMode="linear"><mpath href="#kky' + yol + '"/></animateMotion></g>';
  }
  if (asker) [[104, 330], [156, 331], [334, 331], [384, 330]].forEach(function (p, i) { s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="kknob" style="animation-delay:-' + i * .7 + 's"><g' + (i < 2 ? ' transform="scale(-1 1)"' : '') + '>' + koyKoylu('nobetci') + '</g></g></g>'; });
  h.innerHTML = s;
}
// köylüyü yürüdüğü yöne çevir: sahnedeki konumu ölçülür, sola gidiyorsa resim aynalanır
function koyYon() {
  const h = $('kkhalk'); if (!h || document.hidden) return;
  h.querySelectorAll('g.kkky').forEach(function (g) {
    let x; try { x = g.getCTM().e; } catch (e) { return; }
    const o = g._x; g._x = x; if (o === undefined || Math.abs(x - o) < .15) return;
    const sol = x < o; if (g._sol === sol) return; g._sol = sol;
    const y = g.firstElementChild; if (y) y.setAttribute('transform', sol ? 'scale(-1 1)' : '');
  });
}
function koyKoylu(tip) {
  const w = tip === 'cocuk' ? 11 : 14;
  return '<g class="kkf"><ellipse cy=".2" rx="' + (w * .2).toFixed(1) + '" ry=".7" fill="rgba(30,18,8,.35)"/><image class="kkkr" href="kucuk-krallik/koylu/' + tip + '.webp?v=1" x="' + (-w / 2) + '" y="' + (-w * .97).toFixed(2) + '" width="' + w + '" height="' + w + '"/></g>';
}
function koyInit() {
  const st = document.createElement('style');
  st.textContent =
    'svg.scene.kkkoy image.kkres{filter:saturate(.9) sepia(.08) contrast(1.02)}' +
    // mevsime göre binalara hafif ton: kış soğuk ve soluk, sonbahar sıcak, ilkbahar canlı
    'svg.scene.s0.kkkoy image.kkres{filter:saturate(.68) sepia(.02) brightness(1.05) contrast(.97)}svg.scene.s1.kkkoy image.kkres{filter:saturate(.98) sepia(.04) contrast(1.02)}svg.scene.s3.kkkoy image.kkres{filter:saturate(1) sepia(.2) contrast(1.03)}' +
    'svg.scene.kkkoy g.t3 image.kkres{filter:saturate(.95) sepia(.06) drop-shadow(0 0 3px rgba(233,200,74,.6))}' +
    'svg.scene.kkkoy g.ghost image.kkres{opacity:.4;filter:grayscale(.7) sepia(.2)}svg.scene.kkkoy g.ghost .kkgol{opacity:.4}' +
    ':root[data-theme=dark] svg.scene.kkkoy image.kkres{filter:brightness(.72) saturate(.8)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) svg.scene.kkkoy image.kkres{filter:brightness(.72) saturate(.8)}}' +
    ':root[data-theme=dark] svg.scene image.kkkr{filter:brightness(.75) saturate(.85)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) svg.scene image.kkkr{filter:brightness(.75) saturate(.85)}}' +
    ':root[data-theme=dark] svg.scene #kkyol{opacity:.7}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) svg.scene #kkyol{opacity:.7}}' +
    'svg.scene .kkgol{fill:rgba(38,22,8,.42)}' +
    'svg.scene .kkrzz{fill:rgba(36,24,14,.88);stroke:#c9a145;stroke-width:1.2}svg.scene .kkrzh{fill:none;stroke:#7fd36b;stroke-width:2.2;stroke-linecap:round;opacity:0}svg.scene .kkrz.yap .kkrzh{opacity:1}' +
    'svg.scene .kkrzt{fill:#f6ead0;font:800 8.4px Nunito,system-ui,sans-serif;letter-spacing:-.2px}' +
    'svg.scene .kkrz.max .kkrzz{fill:#c9a145;stroke:#fff3c4}svg.scene .kkrz.max .kkrzt{fill:#3a2508}' +
    'svg.scene g.ghost .kkrz{display:none}' +
    'svg.scene.kkkoy .kkscaf{display:none}svg.scene .kkisk{display:none}svg.scene g.busy .kkisk{display:inline}' +
    'svg.scene .kktoz circle{fill:rgba(214,190,150,.6);transform-box:fill-box;transform-origin:center;animation:kkToz 2.2s ease-out infinite}@keyframes kkToz{0%{transform:scale(.4);opacity:0}30%{opacity:.8}100%{transform:translate(0,-6px) scale(1.8);opacity:0}}' +
    'svg.scene .kkdum circle{fill:rgba(225,218,205,.55);transform-box:fill-box;transform-origin:center;animation:kkDum 4.2s ease-out infinite}' +
    '@keyframes kkDum{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.75}100%{transform:translate(5px,-22px) scale(2.6);opacity:0}}' +
    'svg.scene g.kkky .kkf{animation:kkAdim .5s ease-in-out infinite alternate}@keyframes kkAdim{from{transform:translateY(0)}to{transform:translateY(-.5px)}}' +
    'svg.scene .kknob{animation:kkNob 5s ease-in-out infinite}@keyframes kkNob{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}' +
    'html.kkGucDusuk svg.scene .kkdum{display:none}' + // 17.7: Düşük güç modunda duran duman, süzgeç yüzünden siyah kare çiziyordu
    '@media (prefers-reduced-motion:reduce){svg.scene .kkdum,svg.scene .kkky{display:none}svg.scene .kknob,svg.scene g.kkky .kkf{animation:none}}';
  document.head.appendChild(st);
  try { koyKur(); } catch (e) { console.error('koyKur', e); return; }
  const sv = document.querySelector('svg.scene'); if (sv) sv.classList.add('kkkoy');
  if (typeof render === 'function' && !render._koy) {
    const eski = render;
    render = function () { const r = eski.apply(this, arguments); try { koyYerles(); } catch (e) { } return r; };
    render._koy = 1;
  }
  koyYerles();
  try { kzKur(); } catch (e) { console.error('kzKur', e); }
  setInterval(function () { try { koyYerles(); kzDugme(); } catch (e) { } }, 1000);
  setInterval(function () { try { koyHalk(); } catch (e) { } }, 5000);
  setInterval(function () { try { koyYon(); } catch (e) { } }, 350);
}
/* 17.24: köy sahnesine yakınlaştırma. + / − / ⟲ düğmeleri sahnenin sağ üst köşesinde (SVG içinde, viewBox'a göre sabit kalır).
   Yakınken sürükleyerek kaydırma; fare tekeri (en uzaktayken aşağı teker sayfayı kaydırır) ve iki parmakla yakınlaştırma.
   Sürükleme sonrası gelen tık yutulur, böylece bina penceresi yanlışlıkla açılmaz; kısa dokunuşlar eskisi gibi binayı açar. */
const KZ_W = 460, KZ_H = 330, KZ_MAX = 3;
const KZ = { z: 1, x: 0, y: 0, p: {}, drag: null, pinch: null, yut: 0 };
function kzSv() { return document.querySelector('svg.scene'); }
function kzUygula() {
  const sv = kzSv(); if (!sv) return;
  KZ.z = Math.max(1, Math.min(KZ_MAX, KZ.z));
  const w = KZ_W / KZ.z, h = KZ_H / KZ.z;
  KZ.x = Math.max(0, Math.min(KZ_W - w, KZ.x)); KZ.y = Math.max(0, Math.min(KZ_H - h, KZ.y));
  if (KZ.z <= 1.001) { KZ.z = 1; KZ.x = 0; KZ.y = 0; }
  sv.setAttribute('viewBox', KZ.z === 1 ? '0 0 460 330' : KZ.x.toFixed(2) + ' ' + KZ.y.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2));
  sv.classList.toggle('kkzyak', KZ.z > 1);
  kzDugme();
}
/* sahnedeki bir noktayı (px, py: ekran koordinatı) yerinde tutarak yakınlaştır */
function kzYak(z, px, py) {
  const sv = kzSv(); if (!sv) return; const r = sv.getBoundingClientRect(); if (!r.width) return;
  const fx = px == null ? .5 : (px - r.left) / r.width, fy = py == null ? .5 : (py - r.top) / r.height;
  const w0 = KZ_W / KZ.z, h0 = KZ_H / KZ.z, sx = KZ.x + fx * w0, sy = KZ.y + fy * h0;
  KZ.z = Math.max(1, Math.min(KZ_MAX, z));
  KZ.x = sx - fx * KZ_W / KZ.z; KZ.y = sy - fy * KZ_H / KZ.z;
  kzUygula();
}
function kzDugme() {
  const sv = kzSv(); if (!sv) return; const NS = 'http://www.w3.org/2000/svg';
  let g = document.getElementById('kkZoom');
  if (!g) {
    g = document.createElementNS(NS, 'g'); g.id = 'kkZoom';
    const d = function (ad, yz, et) { return '<g class="kzb" data-kz="' + ad + '" role="button" aria-label="' + et + '"><title>' + et + '</title><rect x="-15" y="-15" width="30" height="30" rx="8"/><text y="1" text-anchor="middle" dominant-baseline="middle">' + yz + '</text></g>'; };
    g.innerHTML = d('art', '+', kkL('Yakınlaştır', 'Zoom in')) + d('azal', '−', kkL('Uzaklaştır', 'Zoom out')) + d('sifir', '⟲', kkL('Tüm köyü göster', 'Show whole village'));
    g.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    g.addEventListener('click', function (e) {
      e.stopPropagation(); const b = e.target.closest('[data-kz]'); if (!b) return;
      const a = b.dataset.kz; if (a === 'art') kzYak(KZ.z * 1.5); else if (a === 'azal') kzYak(KZ.z / 1.5); else kzYak(1);
      if (typeof sfx === 'function') try { sfx('tap'); } catch (er) { }
    });
  }
  if (sv.lastElementChild !== g) sv.appendChild(g);
  // düğmeler ekranda hep ~30 px görünsün: viewBox ölçeğine göre ters ölçek
  const ek = Math.max(1, sv.clientWidth || KZ_W) / KZ_W * KZ.z, s = 32 / 30 / ek;
  const w = KZ_W / KZ.z, sag = KZ.x + w - (8 / ek) - 15 * s, ust = KZ.y + (8 / ek) + 15 * s, ara = 36 * s;
  const B = g.querySelectorAll('.kzb');
  B[0].setAttribute('transform', 'translate(' + sag.toFixed(2) + ' ' + ust.toFixed(2) + ') scale(' + s.toFixed(3) + ')');
  B[1].setAttribute('transform', 'translate(' + sag.toFixed(2) + ' ' + (ust + ara).toFixed(2) + ') scale(' + s.toFixed(3) + ')');
  B[2].setAttribute('transform', 'translate(' + sag.toFixed(2) + ' ' + (ust + 2 * ara).toFixed(2) + ') scale(' + s.toFixed(3) + ')');
  B[0].classList.toggle('kzk', KZ.z >= KZ_MAX - .001); B[1].classList.toggle('kzk', KZ.z <= 1); B[2].style.display = KZ.z > 1 ? '' : 'none';
}
function kzKur() {
  const sv = kzSv(); if (!sv || sv._kz) return; sv._kz = 1;
  const st = document.createElement('style');
  st.textContent = 'svg.scene{touch-action:pan-y}svg.scene.kkzyak{touch-action:none;cursor:grab}svg.scene.kkzyak.kkzsur{cursor:grabbing}' +
    'svg.scene #kkZoom .kzb{cursor:pointer}svg.scene #kkZoom rect{fill:rgba(36,24,14,.82);stroke:#c9a145;stroke-width:1.4}' +
    'svg.scene #kkZoom text{fill:#f6ead0;font:800 20px Nunito,system-ui,sans-serif;pointer-events:none;user-select:none}' +
    'svg.scene #kkZoom .kzb:hover rect{fill:rgba(70,48,24,.92)}svg.scene #kkZoom .kzk{opacity:.45}svg.scene #kkZoom .kzb[data-kz=sifir] text{font-size:17px}';
  document.head.appendChild(st);
  const ekr = function (e) { return [e.clientX, e.clientY]; };
  sv.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    KZ.p[e.pointerId] = ekr(e);
    const ids = Object.keys(KZ.p);
    if (ids.length === 2) {
      const a = KZ.p[ids[0]], b = KZ.p[ids[1]];
      KZ.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: KZ.z }; KZ.drag = null;
      try { ids.forEach(function (i) { sv.setPointerCapture(+i); }); } catch (er) { }
    } else if (ids.length === 1) KZ.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: KZ.x, vy: KZ.y, on: false };
  });
  sv.addEventListener('pointermove', function (e) {
    if (!KZ.p[e.pointerId]) return; KZ.p[e.pointerId] = ekr(e);
    if (KZ.pinch) {
      const ids = Object.keys(KZ.p); if (ids.length < 2) return;
      const a = KZ.p[ids[0]], b = KZ.p[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      kzYak(KZ.pinch.z * d / KZ.pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); KZ.yut = 1; e.preventDefault(); return;
    }
    const dr = KZ.drag; if (!dr || dr.id !== e.pointerId || KZ.z <= 1) return;
    const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (!dr.on) { if (Math.hypot(dx, dy) < 6) return; dr.on = true; KZ.yut = 1; sv.classList.add('kkzsur'); try { sv.setPointerCapture(e.pointerId); } catch (er) { } try { kkPopKapat(); } catch (er) { } }
    const r = sv.getBoundingClientRect(), k = KZ_W / KZ.z / (r.width || KZ_W);
    KZ.x = dr.vx - dx * k; KZ.y = dr.vy - dy * k; kzUygula(); e.preventDefault();
  });
  const bitir = function (e) {
    delete KZ.p[e.pointerId];
    if (KZ.pinch && Object.keys(KZ.p).length < 2) { KZ.pinch = null; KZ.drag = null; }
    if (KZ.drag && KZ.drag.id === e.pointerId) KZ.drag = null;
    sv.classList.remove('kkzsur');
    if (KZ.yut) setTimeout(function () { if (!Object.keys(KZ.p).length) KZ.yut = 0; }, 60);
  };
  sv.addEventListener('pointerup', bitir); sv.addEventListener('pointercancel', bitir);
  // sürükleme ya da iki parmak hareketinden sonra gelen tık binayı açmasın
  sv.addEventListener('click', function (e) { if (KZ.yut) { KZ.yut = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  sv.addEventListener('wheel', function (e) {
    const ic = e.deltaY < 0; if ((!ic && KZ.z <= 1) || (ic && KZ.z >= KZ_MAX)) return; // sınırda sayfa kaymaya devam etsin
    e.preventDefault(); kzYak(KZ.z * Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 33 : 1)), e.clientX, e.clientY);
  }, { passive: false });
  window.addEventListener('resize', kzDugme);
  kzUygula();
}
