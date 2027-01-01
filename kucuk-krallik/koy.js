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
const KOY_EN = { ev: 56, main: 96, wall: 82, tower: 54, store: 60, saw: 62, mason: 60, wood: 58, stone: 62, farm: 66, well: 40, iron: 60, trader: 60, univ: 66, inf: 68, spear: 68, arch: 66, cav: 56, cat: 60, revir: 60, vergi: 60, meclis: 60 };
function koyDerin(y) { return .9 + .1 * Math.max(0, Math.min(1, (y - 200) / 400)); } // 17.46: y kale içi dünya koordinatı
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
/* 17.46: Kale şehri. Köy, kaya platosu üstünde basamaklı bir kale şehrine dönüştü. Dünya KI kutusu (1000×750) zemin
   resminin (kucuk-krallik/kale-ici/zemin-<mevsim>.webp, 2000×1500; surlar, teraslar, yollar ve boş taş arsalar resmin
   içinde) yarı ölçeğidir. Her bina bir arsaya (KI_ARSA) oturur, ana kale en üstteki avluya. Sur binası resmin sağ alttaki
   köprülü kapısıdır (kendi resmi gizli, kapıya dokununca açılır). Boş arsalara süsler konur (KI_SUS).
   Mevsim resmi yoksa yaz resmi süzgeçle o mevsime boyanır (KI_VAR). */
const KI = { X0: 0, Y0: 0, W: 1000, H: 750 };
const KI_SUR = false, KI_ZEMIN = ['kis', 'ilkbahar', 'yaz', 'sonbahar'], KI_VAR = { kis: 1, ilkbahar: 1, yaz: 1, sonbahar: 1 } /* hepsi yaz resmini kullanır */, KI_ZV = 12; // 17.49: mevsim zeminleri hazır pişmiş (canlı süzgeç yavaştı)
const KI_DUVAR = [[300, 80], [760, 80], [900, 600], [100, 560]];
// arsa merkezleri (resim koordinatı, 2000×1500); binanın tabanı arsa merkezinin biraz önüne oturur
// 17.62: arsasız zemin (her kademe tek parça çim), binalar teraslara dağıtıldı
// 17.73: konumlar ölçülerek hesaplandı (çim maskesi + taban elması, taşma/çakışma yok); bina genişliği 72
// 17.177: cav (Süvari ahırı) sur dışında kuzeybatı çayırdaydı; eski yeri [330,930] Simya kulesinin (simya.js SIM_ARSA)
// 17.222: Erdal isteğiyle cav orta halkadaki boş arsaya (Okçu menzilinin sağı, alt surun önü) taşındı
const KI_ARSA = { ev: [480, 520], well: [632, 545], tower: [1702, 818], univ: [1490, 515], store: [764, 654], mason: [910, 710], stone: [1070, 710], saw: [1220, 641], wood: [370, 680], iron: [1640, 655], inf: [620, 800], spear: [775, 875], arch: [930, 930], farm: [838, 1152], trader: [1260, 850], revir: [1400, 790], cat: [1640, 915], cav: [1110, 940], vergi: [980, 1150], wall: [1530, 1175], meclis: [1360, 560], main: [1000, 330] };
const KI_SUS = { cicek: [267, 286], fener: [428, 212], sancak: [575, 214], cesme: [767, 342], heykel: [225, 470], bahce: [241, 342], kemer: [590, 571], anit: [292, 517] }; // 17.193: kemer [645,553] → [590,571], eski yerine Büyücü salonu (buyucu.js BYC_ARSA) geldi // 17.86: sur/duvar kenarına en uzak noktaya ölçülerek alındı
// 17.47: yeni (şehre uygun, kendi taş arsalı) bina resimleri: resimdeki arsa merkezinin yüksekliği (resim boyuna oranı);
// bu binalar arsa merkezine oturur, genişlikleri KI_GEN (dünya birimi), renk süzgeci ve gölge uygulanmaz
const KI_YENI = { main: .73, ev: .747, wood: .686, stone: .686, iron: .694, farm: .702, well: .71, store: .707, saw: .667, mason: .681, tower: .742, trader: .725, univ: .735, inf: .723, spear: .718, arch: .708, cav: .725, cat: .70, revir: .714, vergi: .721, meclis: .75 };
const KI_GEN = { main: 250, well: 55, tower: 69 }, KI_KALE_BAS = .76;
function koySahneYol(k) { return 'kucuk-krallik/sahne/' + k + '.webp?v=' + (kiYeni(k) ? 3 : 2); } // İnsanların resmi
function kiYeni(k) { return !!KI_YENI[k]; }
function kiOl(p) { return [+(117.4 + p[0] * 1.566).toFixed(1), +(-72.8 + p[1] * 1.941).toFixed(1)]; } // eski 460×330 köy → şehir
(function () {
  for (const k in KI_ARSA) { const a = KI_ARSA[k], y = KI_YENI[k] ? 0 : (k === 'main' ? 78 : k === 'wall' ? 0 : 16); KOY_YER[k] = [a[0] / 2, a[1] / 2 + y]; }
  KOY_YER.main = KI_YENI.main ? [500, 165] : KOY_YER.main;
  for (const k in KOY_EN) KOY_EN[k] = KI_YENI[k] ? (KI_GEN[k] || 72) : Math.round(KOY_EN[k] * (k === 'main' ? 2.1 : k === 'well' ? 1.6 : 1.4));
  // köylülerin yürüdüğü yollar (çizilmez; resimdeki taş yolları izler), resim koordinatında
  // 17.51: yollar resimdeki taş yolları izler (sur, uçurum ve çatı üstünden geçmez)
  // 17.75: yollar taş yolların ve merdivenlerin ortasından ölçülerek çizildi (kapı kulesinden ve surdan geçmez)
  const R = [
    'M372,856 L440,890 L600,958 L760,1040 L830,1075 L900,1085 L1150,1083 L1230,1065 L1330,1008',
    'M372,856 L385,835 L430,768 L560,695 L610,628 L740,560 L790,495',
    'M1330,1008 L1450,945 L1600,868 L1590,850 L1540,778 L1415,712 L1368,640 L1270,582 L1245,565 L1202,500',
    'M1380,1048 L1330,1008 L1450,945 L1600,868'
  ];
  KOY_YOL.length = 0; R.forEach(function (d) { KOY_YOL.push([5, d.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) { return (x / 2) + ',' + (y / 2); })]); });
  // 17.75: yürüyüş hızı yol uzunluğuna bağlı (saniyede ~5 dünya birimi); önceden kısa süre uzun yolda koşturuyordu
  window.KOY_YB = R.map(function (d) { const q = d.match(/-?[\d.]+/g).map(Number); let u = 0; for (let j = 2; j < q.length; j += 2) u += Math.hypot(q[j] - q[j - 2], q[j + 1] - q[j - 1]); return u / 2; });
})();
function kiZeminYol(si) { return 'kucuk-krallik/kale-ici/zemin-' + (KI_ZEMIN[si] || 'yaz') + '.webp?v=' + KI_ZV; } // 17.94: dört mevsim de Erdal'ın resmi (yaz zemininden düzenleme; hiza <1 px). Asıllar /mnt/project-files/kucuk-krallik/kale-sehri-3[-mevsim].jpeg
function kiDisYol(si) { return 'kucuk-krallik/kale-ici/dis-' + (KI_ZEMIN[si] || 'yaz') + '.webp?v=1'; }
function kiSuYol(ad, si) { const m = KI_ZEMIN[si] || 'yaz'; return 'kucuk-krallik/kale-ici/su-' + (m === 'yaz' ? '' : m + '-') + ad + '.webp?v=3'; } // su şeritleri mevsim zemininin pikselleriyle (su/gen.py <resim> <mevsim>)
function kiMevsim() { const sv = document.querySelector('svg.scene'); if (sv) for (let i = 0; i < 4; i++) if (sv.classList.contains('s' + i)) return i; try { return seaIdx(); } catch (e) { return 2; } }
/* surlar: yüz (dikey bant), üst yürüyüş yolu, mazgallar; köşelerde ve yan surların ortasında kare burçlar */
function kiSurCiz() {
  const D = KI_DUVAR, h = 22, ust = 6;
  const yuz = function (a, b, on) {
    const ax = a[0], ay = a[1], bx = b[0], by = b[1];
    let s = '<polygon class="kiS2" points="' + [ax, ay - h - ust, bx, by - h - ust, bx, by - h, ax, ay - h].join(',') + '"/>';
    s += '<polygon class="' + (on ? 'kiS1' : 'kiS3') + '" points="' + [ax, ay, bx, by, bx, by - h, ax, ay - h].join(',') + '"/>';
    s += '<polygon fill="url(#kiTas)" points="' + [ax, ay, bx, by, bx, by - h, ax, ay - h].join(',') + '"/>';
    // mazgallar
    const L = Math.hypot(bx - ax, by - ay), n = Math.floor(L / 9);
    for (let i = 0; i < n; i++) {
      const t0 = (i + .2) / n, t1 = (i + .7) / n, x0 = ax + (bx - ax) * t0, y0 = ay + (by - ay) * t0, x1 = ax + (bx - ax) * t1, y1 = ay + (by - ay) * t1;
      s += '<polygon class="kiS1" points="' + [x0, y0 - h, x1, y1 - h, x1, y1 - h - 5, x0, y0 - h - 5].map(function (v) { return v.toFixed(1); }).join(',') + '"/>';
      s += '<polygon class="kiS2" points="' + [x0, y0 - h - 5, x1, y1 - h - 5, x1 + 1.5, y1 - h - 6.5, x0 + 1.5, y0 - h - 6.5].map(function (v) { return v.toFixed(1); }).join(',') + '"/>';
    }
    return s;
  };
  const burc = function (x, y, w) {
    const hh = h + 18, d = w * .45; let s = '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + (w * .9) + '" ry="' + (w * .28) + '" fill="rgba(30,20,10,.28)"/>';
    s += '<polygon class="kiS2" points="' + [x - w / 2, y - hh, x + w / 2, y - hh, x + w / 2 + d * .6, y - hh - d * .5, x - w / 2 + d * .6, y - hh - d * .5].join(',') + '"/>';
    s += '<polygon class="kiS3" points="' + [x + w / 2, y, x + w / 2 + d * .6, y - d * .5, x + w / 2 + d * .6, y - hh - d * .5, x + w / 2, y - hh].join(',') + '"/>';
    s += '<rect class="kiS1" x="' + (x - w / 2) + '" y="' + (y - hh) + '" width="' + w + '" height="' + hh + '"/><rect fill="url(#kiTas)" x="' + (x - w / 2) + '" y="' + (y - hh) + '" width="' + w + '" height="' + hh + '"/>';
    for (let i = 0; i < 3; i++) s += '<rect class="kiS1" x="' + (x - w / 2 + i * w * .4) + '" y="' + (y - hh - 5) + '" width="' + (w * .2) + '" height="5"/>';
    s += '<rect x="' + (x - 1.6) + '" y="' + (y - hh * .62) + '" width="3.2" height="6" rx="1.6" fill="#2a1e14" opacity=".75"/>';
    return s;
  };
  const orta = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  // arka sur ve yanlar önce (binaların arkasında kalır), ön sur en sonda
  let arka = yuz(D[0], D[1], 0) + yuz(D[3], D[0], 0) + yuz(D[1], D[2], 0);
  [D[0], D[1], orta(D[0], D[1])].forEach(function (p) { arka += burc(p[0], p[1], 24); });
  [orta(D[3], D[0]), orta(D[1], D[2])].forEach(function (p) { arka += burc(p[0], p[1], 22); });
  let on = yuz(D[3], D[2], 1);
  [D[3], D[2]].forEach(function (p) { on += burc(p[0], p[1], 28); });
  return [arka, on];
}
function kiKur(sv) {
  const NS = 'http://www.w3.org/2000/svg', df = sv.querySelector('defs');
  df.insertAdjacentHTML('beforeend', '<pattern id="kiTas" width="9" height="5.5" patternUnits="userSpaceOnUse"><path d="M0,.3H9M0,2.95H9M3,.3V2.95M7.5,2.95V5.6" fill="none" stroke="#3a2a18" stroke-opacity=".28" stroke-width=".5"/></pattern>' +
    '<linearGradient id="kiSG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b596"/><stop offset="1" stop-color="#97836a"/></linearGradient>');
  const zem = document.createElementNS(NS, 'image'); zem.id = 'kiZemin'; zem.setAttribute('pointer-events', 'none');
  zem.setAttribute('x', KI.X0); zem.setAttribute('y', KI.Y0); zem.setAttribute('width', KI.W); zem.setAttribute('height', KI.H); zem.setAttribute('preserveAspectRatio', 'none');
  zem.setAttribute('href', kiZeminYol(kiMevsim()));
  const bg = sv.querySelector('image.kkarka'); if (bg) bg.style.display = 'none';
  sv.insertBefore(zem, df.nextSibling);
  // 17.213: uzaklaşınca şehir resminin dışı boş kalmasın: aynalanmış bulanık manzara, dışa doğru kalınlaşan bulut (kale-ici/dis-<mevsim>.webp, /tmp/gen/dis.py)
  const dis = document.createElementNS(NS, 'image'); dis.id = 'kiDis'; dis.setAttribute('pointer-events', 'none');
  dis.setAttribute('x', KI.X0 - 1.5 * KI.W); dis.setAttribute('y', KI.Y0 - 1.5 * KI.H); dis.setAttribute('width', KI.W * 4); dis.setAttribute('height', KI.H * 4); dis.setAttribute('preserveAspectRatio', 'none');
  dis.setAttribute('href', kiDisYol(kiMevsim())); // su şeritlerinin üstüne konur (içi saydam, kenarda yumuşak geçiş)
  kiZeminGuncelle();
  // 17.79: su hareketi resmin kendi dokusundan (şelale/nehir pikselleri akış yönünde kaydırılıp 10 karelik şeritlere pişirildi: kale-ici/su-*.webp).
  // Her bölge küçük bir iç svg; kare değişimi kiSuTik'te (saniyede ~8 kez, yalnız görünen bölgeler). Gezinirken ve düşük güç modunda durur
  const su = document.createElementNS(NS, 'g'); su.id = 'kiSu'; su.setAttribute('pointer-events', 'none');
  su.innerHTML = KI_SU.map(function (r) {
    return '<svg x="' + r[1] / 2 + '" y="' + r[2] / 2 + '" width="' + r[3] / 2 + '" height="' + r[4] / 2 + '" viewBox="0 0 ' + r[3] + ' ' + r[4] + '" overflow="hidden" preserveAspectRatio="none"><image href="' + kiSuYol(r[0], kiMevsim()) + '" x="0" y="0" width="' + r[3] * KI_SU_N + '" height="' + r[4] + '" preserveAspectRatio="none"/></svg>';
  }).join('');
  sv.insertBefore(su, zem.nextSibling); sv.insertBefore(dis, su.nextSibling);
  // 17.79: otlayan hayvanlar (sur dışındaki çayırlarda), ara sıra geçen küçük kuşlar ve kelebekler
  const hy = document.createElementNS(NS, 'g'); hy.id = 'kiHay'; hy.setAttribute('pointer-events', 'none');
  hy.innerHTML = KI_HAY.map(function (h, i) {
    const T = KI_HAYT[h[0]];
    const w = T.w, hh = w * T.o;
    return '<g transform="translate(' + h[1] + ' ' + h[2] + ')"><g class="kiHyY" style="animation-duration:' + (38 + i * 7) + 's;animation-delay:-' + (i * 5) + 's"><ellipse cx="0" cy="0" rx="' + (w * .42).toFixed(1) + '" ry="' + (w * .1).toFixed(1) + '" fill="#000" opacity=".22"/><image href="kucuk-krallik/kale-ici/hay-' + h[0] + '.webp?v=1" x="' + (-w / 2) + '" y="' + (-hh * .97).toFixed(2) + '" width="' + w + '" height="' + hh.toFixed(2) + '"' + (h[3] ? ' transform="scale(-1 1)"' : '') + '/></g></g>';
  }).join('');
  sv.insertBefore(hy, su.nextSibling);
  const tr = document.createElementNS(NS, 'g'); tr.id = 'kiTarla'; tr.setAttribute('pointer-events', 'none'); tr.innerHTML = kiTarlaCiz(); sv.insertBefore(tr, hy);
  const uc = document.createElementNS(NS, 'g'); uc.id = 'kiUc'; uc.setAttribute('pointer-events', 'none');
  const kus = function (x, y, s) { const d = ((x * 7 + y * 3) % 5 / 10); return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><image class="kiKn" href="kucuk-krallik/kale-ici/kus-1.webp?v=1" x="-2.6" y="-4.6" width="5.2" height="6.5" style="animation-delay:-' + d + 's"/><image class="kiKn kiKn2" href="kucuk-krallik/kale-ici/kus-2.webp?v=1" x="-2.6" y="-2" width="5.2" height="4" style="animation-delay:-' + d + 's"/></g>'; }; // 17.93: iki resim sırayla (kanat yukarı / aşağı); resimler sağa uçar
  uc.innerHTML = KI_KUS.map(function (k, i) {
    return '<g class="kiKus" style="--x0:' + k[0] + 'px;--y0:' + k[1] + 'px;--x1:' + k[2] + 'px;--y1:' + k[3] + 'px;animation-duration:' + k[4] + 's;animation-delay:-' + k[5] + 's"><g' + (k[2] < k[0] ? ' transform="scale(-1 1)"' : '') + '>' + kus(0, 0, 1) + kus(-7, 4, .9) + kus(-5, -5, .85) + (i % 2 ? kus(-13, 1, .8) : '') + '</g></g>';
  }).join('') + KI_KEL.map(function (k, i) {
    return '<g transform="translate(' + k[0] + ' ' + k[1] + ')"><g class="kiKel" style="animation-duration:' + (9 + i * 2.3).toFixed(1) + 's;animation-delay:-' + i * 3 + 's"><g class="kiKk" style="animation-delay:-' + (i * .13).toFixed(2) + 's"><image href="kucuk-krallik/kale-ici/kelebek-' + k[2] + '.webp?v=1" x="-1.9" y="-1.7" width="3.8" height="3.4"/></g></g></g>';
  }).join('');
  sv.insertBefore(uc, $('fx') || null);
  kiSuBasla();
  const gc = sv.querySelector('rect.kkgece'); if (gc) { gc.setAttribute('x', KI.X0 - 1.5 * KI.W); gc.setAttribute('y', KI.Y0 - 1.5 * KI.H); gc.setAttribute('width', KI.W * 4); gc.setAttribute('height', KI.H * 4); } // 17.213: gece şehrin dışını da kaplar
  if (KI_SUR) {
    const c = kiSurCiz(), a = document.createElementNS(NS, 'g'), o = document.createElementNS(NS, 'g');
    a.id = 'kiSurA'; o.id = 'kiSurO'; a.setAttribute('pointer-events', 'none'); o.setAttribute('pointer-events', 'none');
    a.innerHTML = c[0]; o.innerHTML = c[1];
    zem.after(a); a.after(o);
  }
  // Sur binası: resimdeki ön kapı. Kendi resmi gizli, kapının üstünde saydam dokunma alanı
  const gw = $('g-wall'); if (gw) { const hr = document.createElementNS(NS, 'rect'); hr.setAttribute('class', 'kiKapi'); hr.setAttribute('x', -45); hr.setAttribute('y', -95); hr.setAttribute('width', 90); hr.setAttribute('height', 95); hr.setAttribute('fill', 'transparent'); gw.appendChild(hr); }
  const fx = $('fx'); if (fx) fx.setAttribute('transform', 'translate(' + KI.X0 + ' ' + KI.Y0 + ') scale(' + (KI.W / 460).toFixed(4) + ' ' + (KI.H / 330).toFixed(4) + ')');
}
function kiZeminGuncelle() { const z = $('kiZemin'); if (!z) return; const si = kiMevsim(), u = kiZeminYol(si); if (z.getAttribute('href') !== u) { z.setAttribute('href', u); const d = $('kiDis'); if (d) d.setAttribute('href', kiDisYol(si)); const g = $('kiSu'); if (g) for (let i = 0; i < KI_SU.length; i++) { const im = g.children[i] && g.children[i].firstChild; if (im) im.setAttribute('href', kiSuYol(KI_SU[i][0], si)); } } z.classList.toggle('kiBoya', !KI_VAR[KI_ZEMIN[si]]); }
function koyKur() {
  const sv = document.querySelector('svg.scene'); if (!sv || !sv._res || sv._koy) return; sv._koy = 1;
  const NS = 'http://www.w3.org/2000/svg', df = sv.querySelector('defs') || sv.insertBefore(document.createElementNS(NS, 'defs'), sv.firstChild);
  // yol kenarı için düzensizlik ve gölge bulanıklığı
  df.insertAdjacentHTML('beforeend',
    '<filter id="kkYolF" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/><feGaussianBlur stdDeviation=".35"/></filter>' +
    '<filter id="kkGolF" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<filter id="kkDumF" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>');
  kiKur(sv);
  for (const k in KOY_YER) if (POS[k]) { POS[k][0] = KOY_YER[k][0]; POS[k][1] = KOY_YER[k][1]; }
  for (const k in KOY_YER) { const g = $('g-' + k); if (g) g.setAttribute('transform', (g.getAttribute('transform') || '').replace(/translate\([^)]*\)/, 'translate(' + KOY_YER[k][0] + ' ' + KOY_YER[k][1] + ')')); }
  // yollar: arka planın hemen üstünde
  const arka = sv.querySelector('rect.kkgece') || sv.querySelector('image.kkarka');
  // 17.57: yollar artık çizilmiyor (zemin resminde var); yalnız köylülerin izlediği görünmez yol çizgileri kalır (süzgeç yok, hız için)
  const yol = document.createElementNS(NS, 'g'); yol.id = 'kkyol'; yol.setAttribute('pointer-events', 'none'); yol.setAttribute('visibility', 'hidden');
  yol.innerHTML = KOY_YOL.map(function (r, i) { return '<path id="kky' + i + '" d="' + r[1] + '" fill="none" stroke="none"/>'; }).join('');
  const surO = $('kiSurO'); if (surO) surO.after(yol); else if (arka) arka.after(yol); else sv.insertBefore(yol, sv.firstChild);
  // binalar: temiz sahne resmi + temas gölgesi
  Object.keys(KOY_YER).forEach(function (k) {
    const g = $('g-' + k); if (!g) return; const im = g.querySelector('image.kkres'); if (!im) return;
    const w = KOY_EN[k] || 60;
    im.setAttribute('href', k === 'main' && typeof klKadYol === 'function' ? klKadYol('sahne', klKadBen()) : bnHalkYol('sahne', k) || koySahneYol(k)); // 17.397: ana kale seviyeye göre (boyu ve yeri klUygula'da)
    // 17.56: ana kale resmi meydandan daha dik açıyla çizilmiş; dikeyde basılınca taban kenarları meydan surlarına paralel olur
    const h = w * (k === 'main' && kiYeni(k) ? KI_KALE_BAS : 1);
    im.setAttribute('x', -w / 2); im.setAttribute('y', -h * (KI_YENI[k] || .86)); im.setAttribute('width', w); im.setAttribute('height', h);
    if (h !== w) im.setAttribute('preserveAspectRatio', 'none');
    if (kiYeni(k)) im.classList.add('kiYeni');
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
    // 17.217: yeterince yakınlaşınca (KZ_AD_Z) rozetin altında bina adı (Erdal)
    g.appendChild(kzAdYeni());
  });
  // duman: kale avlusu ve demir madeni
  [['main', -.18, -.62], ['iron', .12, -.42], ['saw', -.2, -.55]].forEach(function (d) {
    const g = $('g-' + d[0]) && $('g-' + d[0]).querySelector('.kkic'); if (!g || kiYeni(d[0])) return; const w = KOY_EN[d[0]];
    const s = document.createElementNS(NS, 'g'); s.setAttribute('class', 'kkdum'); s.setAttribute('transform', 'translate(' + (w * d[1]).toFixed(1) + ' ' + (w * d[2]).toFixed(1) + ')'); s.setAttribute('filter', 'url(#kkDumF)'); s.setAttribute('pointer-events', 'none');
    s.innerHTML = '<circle r="2.4" style="animation-delay:0s"/><circle r="2.4" style="animation-delay:-1.4s"/><circle r="2.4" style="animation-delay:-2.8s"/>';
    g.appendChild(s);
  });
  // eski çizgi film işçiler yerine köylüler
  const wk = $('workers'); if (wk) wk.classList.add('kkesk');
  const halk = document.createElementNS(NS, 'g'); halk.id = 'kkhalk'; halk.setAttribute('pointer-events', 'none');
  sv.insertBefore(halk, $('fx') || null);
  // 17.84: yürüyen köylüler ve nöbetçiler binaların ALTINDAKİ katmanda (#kkhalkA): yol binanın arkasındaysa çatı köylüyü örter, çatıda yürüyor görünmez. Bina önü figürleri (KI_IS) üstteki #kkhalk'ta kalır
  const halkA = document.createElementNS(NS, 'g'); halkA.id = 'kkhalkA'; halkA.setAttribute('pointer-events', 'none');
  const hy0 = $('kiHay') || $('kiSu') || $('kiZemin'); sv.insertBefore(halkA, hy0 && hy0.parentNode === sv ? hy0.nextSibling : halk);
  // 17.93: yol kenarı fenerleri (yürüyenlerin üstünde, binaların altında). Gece ışığı ayrı katman (#kiFenI), en üstte
  if (typeof KI_FEN !== 'undefined' && !$('kiFen')) {
    const fn = document.createElementNS(NS, 'g'); fn.id = 'kiFen'; fn.setAttribute('pointer-events', 'none');
    fn.innerHTML = KI_FEN.slice().sort(function (a, b) { return a[1] - b[1]; }).map(function (f) { return '<image href="kucuk-krallik/sus/fener.webp?v=1" x="' + (f[0] - 8).toFixed(1) + '" y="' + (f[1] - 15.4).toFixed(1) + '" width="16" height="16"/>'; }).join('');
    sv.insertBefore(fn, halkA.nextSibling);
    const fi = document.createElementNS(NS, 'g'); fi.id = 'kiFenI'; fi.setAttribute('pointer-events', 'none');
    fi.innerHTML = '<defs><radialGradient id="kiFenG"><stop offset="0" stop-color="#ffd98a" stop-opacity=".6"/><stop offset=".35" stop-color="#ffc35a" stop-opacity=".28"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient></defs>' +
      KI_FEN.map(function (f) { return '<circle cx="' + f[0] + '" cy="' + (f[1] - 9) + '" r="15" fill="url(#kiFenG)"/><circle cx="' + f[0] + '" cy="' + (f[1] - 10.2) + '" r="1.5" fill="#fff0c0" opacity=".9"/>'; }).join('');
    sv.insertBefore(fi, $('fx') || null);
  }
  const kp = sv.querySelector('#g-wall .kiKapi'), kic = sv.querySelector('#g-wall .kkic'); if (kp && kic) kic.appendChild(kp);
  koyDerinSirala(); koyHalk();
  const uc0 = $('kiUc'); if (uc0) sv.insertBefore(uc0, $('fx') || null); // kuşlar ve kelebekler binaların üstünde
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
    const t = 'scale(' + ((kiYeni(k) ? 1 : koyDerin(KOY_YER[k][1]) * (1 + .02 * Math.min(l, 10))) / dis).toFixed(4) + ')';
    if (ic.getAttribute('transform') !== t) ic.setAttribute('transform', t);
    koyRozet(g, k, l, dis);
  }
  kzEtiketler();
}
/* Rozet her zaman aynı boyda görünsün diye dış ölçeğin tersiyle ölçeklenir; konumu binanın sağ alt köşesi */
function koyRozet(g, k, l, dis) {
  const rz = g.querySelector('.kkrz'); if (!rz) return;
  const lv = (S.lv && S.lv[k]) || 0, gizli = lv < 1 && !(S.up && S.up[k]);
  if (rz.style.display !== (gizli ? 'none' : '')) rz.style.display = gizli ? 'none' : '';
  const ad0 = g.querySelector('.kkad'); if (ad0 && ad0.style.display !== (gizli ? 'none' : '')) ad0.style.display = gizli ? 'none' : '';
  if (gizli) return;
  const w = (KOY_EN[k] || 60) * (k === 'main' && typeof klOlcek === 'function' ? klOlcek() : 1), si = (kiYeni(k) ? 1 : koyDerin(KOY_YER[k][1]) * (1 + .02 * Math.min(l, 10))) / dis;
  let bx = w * .36 * si, by = -w * .1 * si; const P = KOY_YER[k];
  const sinX = (KI.X0 + KI.W - 8 - P[0]) / dis, sinY = (KI.Y0 + KI.H - 8 - P[1]) / dis; if (bx > sinX) bx = sinX; if (by > sinY) by = sinY; // rozet sahnenin kenarından taşmasın
  // 17.217: yakınlaştıkça rozet büyümesin: açılış ölçeğinin (KZ_AC.z) ötesinde ekranda aynı boyda kalır
  const zk = typeof KZ !== 'undefined' && KZ.z > KZ_AC.z ? KZ_AC.z / KZ.z : 1;
  const t = 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') scale(' + (zk / dis).toFixed(4) + ')';
  if (rz.getAttribute('transform') !== t) rz.setAttribute('transform', t);
  const ad = g.querySelector('.kkad');
  if (ad) {
    let ay = k; try { ay = kkT(D[k].n); } catch (e) { }
    kzAdYaz(ad, ay);
    const ta = 'translate(' + bx.toFixed(1) + ' ' + (by + 12.5 * zk / dis).toFixed(2) + ') scale(' + (zk / dis).toFixed(4) + ')';
    if (ad.getAttribute('transform') !== ta) ad.setAttribute('transform', ta);
  }
  const tx = rz.querySelector('text'), yz = String(lv); if (tx.textContent !== yz) tx.textContent = yz;
  let sin = Infinity; try { sin = kkSinir(k); } catch (e) { }
  rz.classList.toggle('max', lv >= sin);
  const h = rz.querySelector('.kkrzh'); let p = 0;
  if (S.up && S.up[k]) { let top = 0; try { top = T(lv) * 1000; } catch (e) { } p = top > 0 ? Math.max(.03, Math.min(1, 1 - (S.up[k] - Date.now()) / top)) : .5; }
  rz.classList.toggle('yap', !!p);
  const da = (p * 100).toFixed(1) + ' 100'; if (h.getAttribute('stroke-dasharray') !== da) h.setAttribute('stroke-dasharray', da);
}
/* 17.232: ortak bina adı etiketi. KOY_YER binaları etiketi koyRozet'te alır; sahneye ayrı çizilen binalar
   (simya.js kiSim, buyucu.js kiByc ve ileride eklenecekler) şunu yapar:
     · bina grubuna data-kzad="<görünen ad>" (dil değişince yeniden yazılabilir),
     · seviye rozeti grubuna class "kzRz" ve data-rx / data-ry (grubun içinde rozetin dünya birimi konumu),
     · çizdikten sonra kzEtiket(g) çağırır.
   Böylece ad, yakınlaşınca (KZ_AD_Z) rozetin altında çıkar; rozet ve ad açılış ölçeğinin ötesinde ekranda aynı boyda kalır.
   kzUygula ölçek değişince koyYerles → kzEtiketler ile hepsi yeniden ölçeklenir. Grubun dış ölçeği (scale) olmamalı. */
function kzAdYeni() {
  const ad = document.createElementNS('http://www.w3.org/2000/svg', 'g'); ad.setAttribute('class', 'kkad'); ad.setAttribute('pointer-events', 'none');
  ad.innerHTML = '<rect class="kkadz" rx="5" height="11" y="-5.5"/><text class="kkadt" y=".4" text-anchor="middle" dominant-baseline="middle"></text>';
  return ad;
}
function kzAdYaz(ad, ay) {
  const at = ad.querySelector('text'); if (!at || at.textContent === ay) return;
  at.textContent = ay; const gw = Math.max(24, ay.length * 4.3 + 10), r = ad.querySelector('rect');
  r.setAttribute('width', gw.toFixed(1)); r.setAttribute('x', (-gw / 2).toFixed(1));
}
function kzEtiket(g) {
  if (!g) return; const rz = g.querySelector('.kzRz'); if (!rz) return;
  const bx = +rz.getAttribute('data-rx') || 0, by = +rz.getAttribute('data-ry') || 0;
  const zk = typeof KZ !== 'undefined' && KZ.z > KZ_AC.z ? KZ_AC.z / KZ.z : 1;
  const t = 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') scale(' + zk.toFixed(4) + ')';
  if (rz.getAttribute('transform') !== t) rz.setAttribute('transform', t);
  let ad = g.querySelector(':scope > .kkad'); if (!ad) { ad = kzAdYeni(); g.appendChild(ad); }
  kzAdYaz(ad, g.getAttribute('data-kzad') || '');
  const ta = 'translate(' + bx.toFixed(1) + ' ' + (by + 12.5 * zk).toFixed(2) + ') scale(' + zk.toFixed(4) + ')';
  if (ad.getAttribute('transform') !== ta) ad.setAttribute('transform', ta);
}
function kzEtiketler() { Array.prototype.forEach.call(document.querySelectorAll('svg.scene [data-kzad]'), kzEtiket); }
/* Köylüler: kurulu bina sayısına göre yollarda yürür; ordu varsa kışla önünde nöbetçiler */
let _koyHalkN = -1;
function koyHalk() {
  const h = $('kkhalk'), hA = $('kkhalkA') || h; if (!h || typeof S === 'undefined' || !S.lv) return;
  let n = 0; for (const k in KOY_YER) if ((S.lv[k] || 0) > 0 || k === 'main') n++;
  const asker = Object.keys(U || {}).some(function (k) { return (S.ar[k] || 0) > 0; });
  const isk = Object.keys(KI_IS).filter(function (k) { return (S.lv[k] || 0) > 0 && KI_ARSA[k]; });
  const say = Math.min(10, 2 + Math.round(n * .7)), anah = say * 2 + (asker ? 1 : 0) + '|' + isk.join();
  if (anah === _koyHalkN) return; _koyHalkN = anah;
  // 17.25: çizgi film figürler yerine resimli köylüler (kucuk-krallik/koylu/<id>.webp, sağa dönük); koyYon yürüdüğü yöne göre aynalar
  const TIP = ['ciftci', 'kadin', 'yasli', 'cocuk', 'ciftci', 'kadin'];
  let s = '';
  for (let i = 0; i < say; i++) {
    const yol = i % KOY_YOL.length === 0 ? 0 : i % KOY_YOL.length, sure = Math.round(2 * (window.KOY_YB && KOY_YB[yol] || 150) / (4.6 + (i % 4) * .35)), ger = i % 2, bas = '-' + ((i * 13) % sure) + 's';
    const tip = i % 5 === 0 ? 'tasiyici' : i % 7 === 3 ? 'sepet' : TIP[i % TIP.length];
    s += '<g class="kkky"><g class="kkyon">' + koyKoylu(tip) + '</g>' +
      '<animateMotion dur="' + sure + 's" repeatCount="indefinite" begin="' + bas + '" rotate="0" keyPoints="' + (ger ? '1;0;1' : '0;1;0') + '" keyTimes="0;.5;1" calcMode="linear"><mpath href="#kky' + yol + '"/></animateMotion></g>';
  }
  if (asker) [[785, 578], [810, 590], [397, 243], [603, 247]].forEach(function (p, i) { s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="kknob" style="animation-delay:-' + i * .7 + 's"><g' + (i < 2 ? ' transform="scale(-1 1)"' : '') + '>' + koyKoylu('nobetci') + '</g></g></g>'; });
  // 17.86: tarlalarda çalışan çiftçiler (alt çimenlik; her zaman)
  KI_TARLA_IS.forEach(function (a, i) {
    if (a[0] === 'sal') s += '<g class="kiTis" transform="translate(' + a[2] + ' ' + a[3] + ')' + (a[4] ? ' scale(-1 1)' : '') + '"><g class="kiIsS" style="animation-duration:2.2s;animation-delay:-' + (i * .6).toFixed(1) + 's">' + koyKoylu(a[1]) + '</g></g>';
    else s += '<g class="kiTis" transform="translate(' + a[2] + ' ' + a[3] + ')"><g class="kiIsY" style="--dx:' + a[4] + 'px;--dy:' + a[5] + 'px;animation-duration:' + a[6] + 's;animation-delay:-' + i * 3 + 's">' + koyKoylu(a[1]) + '</g></g>';
  });
  const sA = s; s = '';
  // 17.80: binaların önünde küçük hareketler (talim yapan asker, taş kıran işçi, odun taşıyan...). Yalnız kurulu binalarda; taş tabanın ön kenarında
  isk.forEach(function (k, n) {
    const c = KI_ARSA[k], cx = c[0] / 2, cy = c[1] / 2;
    KI_IS[k].forEach(function (a, i) {
      const gk = '-' + ((n * 1.3 + i * 2.1) % 7).toFixed(1) + 's';
      if (a[0] === 'yuru') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')"><g class="kiIsY" style="--dx:' + a[4] + 'px;--dy:' + a[5] + 'px;animation-duration:' + a[6] + 's;animation-delay:' + gk + '">' + koyKoylu(a[1]) + '</g></g>';
      else if (a[0] === 'vur') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')"><ellipse cx="3.6" cy="-.6" rx="1.7" ry="1.1" fill="#8d8678"/><ellipse cx="3.3" cy="-1" rx="1.1" ry=".6" fill="#b3ab9b"/><circle class="kiIsT" cx="3.6" cy="-1.6" r="1.1" style="animation-delay:' + gk + '"/><g class="kiIsV" style="animation-delay:' + gk + '">' + koyKoylu(a[1]) + '</g></g>';
      else if (a[0] === 'sal') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')' + (a[4] ? ' scale(-1 1)' : '') + '"><g class="kiIsS" style="animation-delay:' + (a[4] ? '-.75s' : '0s') + '">' + koyKoylu(a[1]) + '</g></g>';
      else if (a[0] === 'it') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')"><g class="kiIsI" style="animation-delay:' + gk + '">' + koyKoylu(a[1]) + '</g></g>';
      else if (a[0] === 'ok') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')"><g transform="rotate(27)"><path class="kiIsO" d="M3,-4.6h3.2" style="animation-delay:' + gk + '"/></g>' + koyKoylu(a[1]) + '</g>';
      else if (a[0] === 'kiv') s += '<g transform="translate(' + (cx + a[2]) + ' ' + (cy + a[3]) + ')"><circle class="kiIsK" r=".7" style="animation-delay:' + gk + '"/><circle class="kiIsK" cx="1.4" cy="-.8" r=".5" style="animation-delay:-' + (i + .4) + 's"/></g>';
    });
  });
  if (hA === h) h.innerHTML = sA + s; else { hA.innerHTML = sA; h.innerHTML = s; }
}
/* 17.87: alt çimenlikte tarlalar Erdal'ın resimleri (sus/tarla-bugday.webp, sus/tarla-sebze.webp) ve değirmen. [tür, x, y, en] dünya birimi, x,y = tarlanın yerdeki merkezi.
   Değirmen (d) 12 karelik şerit (sus/degirmen-kare.webp, 320 px kare; üretim /mnt/project-files/kucuk-krallik/kale-ici-1762/tarla/mill.py), kanatları kiSuTik döndürür; x,y = taş tabanın merkezi.
   Yerler süvari kışlası ve vergi dairesi arsalarına, anıta ve yola değmez; değişirse KI_MEY ve KI_TARLA_IS'e de bak */
const KI_TARLA = [['d', 264, 506, 62], ['b', 298, 525, 56], ['s', 326.5, 541.3, 56], ['b', 355, 557.6, 56], ['k', 300, 521, 9], ['m', 548, 468, 30]]; // 17.88: yan yana bitişik sıra (adım = en·(.509, .291)), başında değirmen; dördüncü tarla sura sığmıyor
const KI_TARLA_IS = [['sal', 'capaci', 320, 546], ['sal', 'capaci', 335, 538, 1], ['yuru', 'sepet', 288, 520, 20, 11.4, 14], ['yuru', 'ciftci', 345, 552, 20, 11.4, 16]];
function kiTarlaCiz() {
  const R = { b: ['tarla-bugday', 640, 389, .527], s: ['tarla-sebze', 640, 386, .514], k: ['korkuluk', 160, 218, .97], m: ['saman', 256, 166, .72] }; // 17.93: k korkuluk (tarlanın içinde), m saman yığını ve el arabası (çiftliğin eski yeri)
  return KI_TARLA.slice().sort(function (a, b) { return a[2] - b[2]; }).map(function (t) {
    const w = t[3];
    if (t[0] === 'd') return '<svg class="kiKare" data-n="12" data-w="320" x="' + (t[1] - w * .556).toFixed(1) + '" y="' + (t[2] - w * .943).toFixed(1) + '" width="' + w + '" height="' + w + '" viewBox="0 0 320 320" overflow="hidden"><image class="kiDeg" href="' + (typeof bnDegirmenYol === 'function' ? bnDegirmenYol() : 'kucuk-krallik/sus/degirmen-kare.webp?v=1') + '" x="0" y="0" width="3840" height="320"/></svg>';
    const r = R[t[0]], h = w * r[2] / r[1];
    return '<image class="kiTy" href="kucuk-krallik/sus/' + r[0] + '.webp?v=1" x="' + (t[1] - w / 2).toFixed(1) + '" y="' + (t[2] - h * r[3]).toFixed(1) + '" width="' + w + '" height="' + h.toFixed(1) + '"/>';
  }).join('');
}
/* 17.80: bina önü hareketleri. ['yuru', resim, x, y, dx, dy, sn] gidip gelir; ['vur', resim, x, y] yerinde vurur (taş + toz); ['kiv', , x, y] kıvılcım. x,y arsa merkezine göre dünya birimi */
const KI_IS = {
  inf: [['sal', 'talim', -18, 7], ['sal', 'talim', -10, 11, 1], ['yuru', 'nobetci', 8, 14, 19, -9.5, 10]],
  spear: [['it', 'mizrak', -17, 8], ['yuru', 'nobetci', 8, 14, 19, -9.5, 10]],
  arch: [['ok', 'okcu', -21, 6], ['yuru', 'nobetci', 8, 14, 19, -9.5, 11]],
  cav: [['yuru', 'atli', -27, 4, 19, 9.5, 13], ['yuru', 'nobetci', 8, 14, 19, -9.5, 12]],
  stone: [['vur', 'tasci', -17, 9]],
  mason: [['vur', 'yontucu', 12, 11]],
  wood: [['sal', 'oduncu', -17, 8], ['yuru', 'tasiyici', 8, 14, 19, -9.5, 12]],
  saw: [['yuru', 'tasiyici', 8, 14, 19, -9.5, 13]],
  farm: [['sal', 'capaci', -17, 8], ['yuru', 'sepet', 8, 14, 19, -9.5, 14]],
  iron: [['sal', 'demirci', -17, 8], ['kiv', '', -13.4, 4.6]]
};
// köylüyü yürüdüğü yöne çevir: sahnedeki konumu ölçülür, sola gidiyorsa resim aynalanır
function koyYon() {
  const h = $('kkhalkA') || $('kkhalk'); if (!h || document.hidden || KZ.drag || KZ.pinch || KZ.suz) return;
  // 17.350: önce hepsi ölçülür, sonra yazılır (ölç-yaz-ölç her köylüde yerleşimi yeniden hesaplatıyordu)
  const L = []; h.querySelectorAll('g.kkky').forEach(function (g) { try { L.push([g, g.getCTM().e]); } catch (e) { } });
  L.forEach(function (p) {
    const g = p[0], x = p[1];
    const o = g._x; g._x = x; if (o === undefined || Math.abs(x - o) < .15) return;
    const sol = x < o; if (g._sol === sol) return; g._sol = sol;
    const y = g.firstElementChild; if (y) y.setAttribute('transform', sol ? 'scale(-1 1)' : '');
  });
}
function koyKoylu(tip) {
  const w = tip === 'cocuk' ? 6 : tip === 'atli' ? 11.5 : 8; // 17.51: binalara oranla küçültüldü (14 → 8)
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
    'svg.scene .kkad{display:none}svg.scene.kzAd g:not(.ghost)>.kkad{display:inline}svg.scene .kkadz{fill:rgba(36,24,14,.86);stroke:#c9a145;stroke-width:.8}svg.scene .kkadt{fill:#f6ead0;font:800 7.2px Nunito,system-ui,sans-serif}' +
    'svg.scene.kkkoy .kkscaf{display:none}svg.scene .kkisk{display:none}svg.scene g.busy .kkisk{display:inline}' +
    'svg.scene .kktoz circle{fill:rgba(214,190,150,.6);transform-box:fill-box;transform-origin:center;animation:kkToz 2.2s ease-out infinite}@keyframes kkToz{0%{transform:scale(.4);opacity:0}30%{opacity:.8}100%{transform:translate(0,-6px) scale(1.8);opacity:0}}' +
    'svg.scene .kkdum circle{fill:rgba(225,218,205,.55);transform-box:fill-box;transform-origin:center;animation:kkDum 4.2s ease-out infinite}' +
    '@keyframes kkDum{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.75}100%{transform:translate(5px,-22px) scale(2.6);opacity:0}}' +
    // 17.354: gizli duran eski sahne parçalarının (ağaçlar, işçiler, kuşlar) hareketleri durmuyor, ekranda görünmeden her kare stil hesaplatıyordu
    'svg.scene.kkkoy .kkesk,svg.scene.kkkoy .kkesk *,svg.scene.kkkoy .bird,svg.scene.kkkoy .bird *,svg.scene.kkkoy>g.hide *,html.kkDusuk svg.scene #fx *,html.kkDusuk #kiUc *,html.kkDusuk #kiHay *{animation:none!important}' +
    'svg.scene.kkkoy .bird{display:none}' + // 17.57: eski çizgi kuşlar şehirde yok (her kare sahneyi yeniden çizdiriyordu)
    'svg.scene g.kkky .kkf{animation:none}@keyframes kkAdim{from{transform:translateY(0)}to{transform:translateY(-.5px)}}' +
    '#kkhalk .kiIsY{animation:kiIsY 9s linear infinite}@keyframes kiIsY{0%{transform:translate(0,0) scale(1,1)}46%,49.9%{transform:translate(var(--dx),var(--dy)) scale(1,1)}50%{transform:translate(var(--dx),var(--dy)) scale(-1,1)}96%,99.9%{transform:translate(0,0) scale(-1,1)}100%{transform:translate(0,0) scale(1,1)}}' +
    '#kkhalk .kiIsV{animation:kiIsV 1.6s ease-in infinite}@keyframes kiIsV{0%,100%{transform:rotate(-9deg)}55%{transform:rotate(-9deg)}70%{transform:rotate(13deg)}82%{transform:rotate(2deg)}}' +
    '#kkhalk .kiIsT{fill:rgba(214,200,175,.7);transform-box:fill-box;transform-origin:center;opacity:0;animation:kiIsT 1.6s ease-out infinite}@keyframes kiIsT{0%,69%{opacity:0;transform:scale(.4)}74%{opacity:.8}100%{opacity:0;transform:scale(2.4) translateY(-1px)}}' +
    '#kkhalk .kiIsS{animation:kiIsS 1.5s ease-in-out infinite}@keyframes kiIsS{0%,100%{transform:translate(0,0) rotate(-6deg)}45%{transform:translate(1.1px,0) rotate(9deg)}60%{transform:translate(.4px,0) rotate(2deg)}}' +
    '#kkhalk .kiIsI{animation:kiIsI 1.8s ease-in-out infinite}@keyframes kiIsI{0%,55%,100%{transform:translate(0,0)}68%{transform:translate(2.2px,.6px)}80%{transform:translate(.6px,.2px)}}' +
    '#kkhalk .kiIsO{fill:none;stroke:#3a2a1a;stroke-width:.35;stroke-linecap:round;opacity:0;animation:kiIsO 2.6s linear infinite}@keyframes kiIsO{0%,60%{opacity:0;transform:translate(0,0)}62%{opacity:1}90%{opacity:1;transform:translate(15px,0)}100%{opacity:0;transform:translate(16px,0)}}' +
    '#kkhalk .kiIsK{fill:#ffb347;animation:kiIsK 1.1s steps(1) infinite}@keyframes kiIsK{0%,100%{opacity:0}35%{opacity:1}55%{opacity:.4}70%{opacity:0}}' +
    'svg.scene.kzHar #kkhalk [class^="kiIs"],svg.scene.aeDur #kkhalk [class^="kiIs"],svg.scene.kkDur #kkhalk [class^="kiIs"]{animation-play-state:paused}html.kkDusuk #kkhalk [class^="kiIs"]{animation:none}' +
    'svg.scene .kknob{animation:kkNob 5s ease-in-out infinite}@keyframes kkNob{0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}}' +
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
  setInterval(function () { try { koyYerles(); kiZeminGuncelle(); if (!KZ.drag && !KZ.pinch) kzUygula(); } catch (e) { } }, 1000);
  setInterval(function () { try { koyHalk(); } catch (e) { } }, 5000);
  setInterval(function () { try { koyYon(); } catch (e) { } }, 350);
}
/* 17.24 + 17.46: kale içinde gezinme. Görünüm (viewBox) her zaman sahnenin ekrandaki en-boy oranındadır; en uzakta
   (z = 1) dünya kutusunun kısa kenarı tam sığar, öbür yönde parmakla/fareyle kaydırılır. İki parmak ve fare tekeriyle
   yakınlaştırma (en çok ×KZ_MAX), bırakınca süzülme (atalet), ⛶ ile tam ekran. Sürükleme sonrası gelen tık yutulur,
   böylece bina penceresi yanlışlıkla açılmaz; kısa dokunuşlar eskisi gibi binayı açar. */
const KZ_MAX = 4, KZ_AD_Z = 2.4; // KZ_AD_Z: bina adlarının göründüğü yakınlık
const KZ_AC = { z: 1.7, zy: 1.35, cx: 500, cy: 190 }; // 17.59: açılış görünümü ana kaleye yakın
const KZ = { z: KZ_AC.z, cx: null, cy: null, w: KI.W, h: KI.H, p: {}, drag: null, pinch: null, yut: 0, iz: [], at: 0, tam: false };
function kzSv() { return document.querySelector('svg.scene'); }
/* z = 1'de görünen alan: ekran oranında, dünyaya sığan en büyük kutu */
// 17.57: sahne boyu her karede ölçülmez (zorunlu yerleşim hesabı); ResizeObserver ile saklanır
function kzBoy(sv) {
  if (sv && KZ.rw && KZ._ro) return { width: KZ.rw, height: KZ.rh };
  if (sv && !KZ._ro && 'ResizeObserver' in window) { KZ._ro = new ResizeObserver(function (en) { const c = en[0].contentRect; KZ.rw = c.width; KZ.rh = c.height; try { kzUygula(); } catch (e) { } }); KZ._ro.observe(sv); }
  const r = sv ? sv.getBoundingClientRect() : null; if (r && r.width) { KZ.rw = r.width; KZ.rh = r.height; } return r;
}
/* 17.213: en uzak ölçek: bütün şehir ekrana sığar, çevresinde biraz bulut görünür (z < 1). Parmaklar daha da kısılırsa
   (lastik gibi direnir) bırakınca dünya haritasına geçilir (gecis.js) */
function kzMin() { const b = kzBaz(); return Math.min(1, Math.min(b[0] / KI.W, b[1] / KI.H) * .88); }
function kzBaz() {
  const sv = kzSv(), r = kzBoy(sv);
  const A = r && r.width && r.height ? r.width / r.height : KI.W / KI.H;
  return A > KI.W / KI.H ? [KI.W, KI.W / A] : [KI.H * A, KI.H];
}
/* 17.79: hareketli su bölgeleri [ad, x, y, en, boy] (zemin resmi pikseli), her şerit KI_SU_N kare. Zemin değişirse /mnt/project-files/kucuk-krallik/kale-ici-1762/su/gen.py ile yeniden üret */
const KI_SU = [['a', 1840, 560, 160, 540], ['b', 1760, 1030, 240, 240], ['c', 1400, 1250, 300, 250], ['d', 440, 200, 350, 150], ['e', 880, 50, 320, 150]];
const KI_SU_N = 10;
let _kiSuT = 0, _kiSuK = 0, _kiSuS = 0;
function kiSuTik() {
  const sv = kzSv(), g = $('kiSu'); if (!sv || !g) return;
  if (document.hidden || document.documentElement.classList.contains('kkDusuk')) return;
  const c = sv.classList; if (c.contains('kzHar') || c.contains('aeDur') || c.contains('kkDur') || c.contains('kkzsur') || c.contains('icAc')) return;
  if (!sv.getClientRects().length) return;
  try { if (typeof kkDokun !== 'undefined' && Date.now() < kkDokun) return; } catch (e) { } // 17.90: parmak ekrandayken (ve hemen sonrasında) kare değiştirme; dokunuşlar gecikmesin
  _kiSuK = (_kiSuK + 1) % KI_SU_N;
  _kiSuS++; const kr = sv.querySelectorAll('svg.kiKare'); const sr = sv.getBoundingClientRect(); for (let i = 0; i < kr.length; i++) { const m = kr[i].parentNode.getScreenCTM(), qx = m ? m.e + m.a * kr[i].x.baseVal.value : 0, qy = m ? m.f + m.d * kr[i].y.baseVal.value : 0, qw = m ? m.a * kr[i].width.baseVal.value : 0; if (m && (qx + qw < sr.left || qx > sr.right || qy + qw < sr.top || qy > sr.bottom)) continue; /* 17.90: ekranda değilse dokunma */ const im = kr[i].firstChild; if (im) im.setAttribute('x', -(_kiSuS % (+kr[i].dataset.n || 1)) * (+kr[i].dataset.w || 256)); } // 17.84: flama kareleri
  const x0 = KZ.cx - KZ.w / 2, y0 = KZ.cy - KZ.h / 2, x1 = x0 + KZ.w, y1 = y0 + KZ.h, ch = g.children;
  for (let i = 0; i < KI_SU.length; i++) {
    const r = KI_SU[i]; if (KZ.cx != null && (r[1] / 2 > x1 || (r[1] + r[3]) / 2 < x0 || r[2] / 2 > y1 || (r[2] + r[4]) / 2 < y0)) continue; // ekranda değil
    const im = ch[i] && ch[i].firstChild; if (im) im.setAttribute('x', -_kiSuK * r[3]);
  }
}
function kiSuBasla() { if (_kiSuT) return; try { if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return; } catch (e) { } _kiSuT = setInterval(kiSuTik, 125); }
/* hayvanlar: [tür, x, y, sola bakar] dünya koordinatı. 17.92: Erdal'ın resimleri (kale-ici/hay-<tür>.webp, 200 px en, sağa dönük); w = dünya birimi en, o = boy/en */
const KI_HAYT = { koyun: { w: 6.4, o: .76 }, inek: { w: 9.5, o: .705 }, geyik: { w: 7.6, o: 1.475 }, tavuk: { w: 2.7, o: 1.109 } };
const KI_HAY = [['koyun', 902, 212, 0], ['koyun', 921, 224, 1], ['koyun', 889, 229, 0], ['koyun', 938, 208, 1], ['geyik', 58, 196, 0], ['geyik', 76, 207, 1], ['inek', 893, 675, 1], ['inek', 912, 694, 0], ['tavuk', 391, 591, 0], ['tavuk', 399, 598, 1], ['tavuk', 408, 603, 0], ['tavuk', 428, 604, 1]];
/* kuş sürüleri [x0, y0, x1, y1, döngü sn, gecikme sn] (döngünün ilk %38'inde geçer); kelebekler [x, y, renk] */
/* 17.93: yol kenarı fenerleri [x, y] dünya birimi = direğin dibi. Taş yolların çim kenarında ~48 birim arayla; /mnt/project-files/kucuk-krallik/kale-ici-1762/yeni-1793/f.py (yol orta çizgisinden dışa ilk çim, bina/süs/tarla/meyve ağacı payı). Yol ya da arsa değişirse yeniden ölç */
// 17.125: fenerler düzenli: alt yolda surun dibinde (y = sur tabanı) eşit aralıklı, merdiven arası yollarda ön kenarda ikişer. Güney kenar kullanılmaz (tarlalar, değirmen)
const KI_FEN = [[235.0, 446.0], [280.0, 468.5], [325.0, 490.9], [370.5, 513.6], [415.5, 536.0], [469.0, 536.0], [522.0, 536.0], [575.5, 536.0], [672.5, 481.6], [718.5, 459.1], [764.5, 436.6], [252.5, 389.6], [274.0, 378.0], [326.0, 323.5], [358.0, 307.5], [645.0, 315.0], [674.0, 329.5], [721.0, 375.8], [756.0, 393.2]];
const KI_KUS = [[-40, 330, 1040, 120, 46, 4], [1040, 520, -40, 300, 63, 30], [-40, 90, 1040, 250, 81, 55]];
const KI_KEL = [[272, 286, 's'], [252, 340, 'b'], [160, 250, 't'], [905, 236, 's'], [690, 276, 'b'], [880, 640, 't'], [480, 600, 's']];
let _kzHarT = 0;
function kzUygula() {
  const sv = kzSv(); if (!sv) return;
  // açılış / ⟲: dik ekranda kaleye yakın, yatay ekranda (görünen yükseklik az) biraz daha uzak ki kale sığsın
  if (KZ.cx == null || KZ.ilk) { KZ.ilk = true; const b0 = kzBaz(); KZ.z = b0[0] > b0[1] ? KZ_AC.zy : KZ_AC.z; KZ.cx = KZ_AC.cx; KZ.cy = KZ_AC.cy; }
  const zm = kzMin(); KZ.z = Math.max(KZ.pinch || KZ.yay ? zm * .55 : zm, Math.min(KZ.pinch || KZ.yay ? KZ_MAX * 1.6 : KZ_MAX, KZ.z)); // 17.236: en yakının ötesi lastik (içeri girme, icmekan.js)
  const b = kzBaz(), w = b[0] / KZ.z, h = b[1] / KZ.z;
  // görünüm şehirden genişse şehir o yönde ortada durur
  KZ.cx = w >= KI.W ? KI.X0 + KI.W / 2 : Math.max(KI.X0 + w / 2, Math.min(KI.X0 + KI.W - w / 2, KZ.cx));
  KZ.cy = h >= KI.H ? KI.Y0 + KI.H / 2 : Math.max(KI.Y0 + h / 2, Math.min(KI.Y0 + KI.H - h / 2, KZ.cy));
  KZ.w = w; KZ.h = h;
  const vb = (KZ.cx - w / 2).toFixed(2) + ' ' + (KZ.cy - h / 2).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2);
  if (sv.getAttribute('viewBox') !== vb) {
    sv.setAttribute('viewBox', vb);
    // 17.78: gezinirken su ve hayvan hareketi durur. 17.355: yalnız görünüm değişince; saniyelik yenileme de sınıfı takıp çıkarıyor, hareketler her saniye takılıyordu
    if (!sv.classList.contains('kzHar')) sv.classList.add('kzHar'); clearTimeout(_kzHarT); _kzHarT = setTimeout(function () { sv.classList.remove('kzHar'); }, 240);
  }
  // yatay kaydırılabiliyorsa ve yakın değilse dikey kaydırma sayfaya kalsın (pan-y); yakınken ya da tam ekranda hepsi sahnenin
  sv.classList.toggle('kkzyak', Math.abs(KZ.z - 1) > .001 || KZ.tam);
  // 17.217: bina adları eşikten sonra; rozetler ekranda sabit boy için ölçek değişince yeniden yerleşir
  sv.classList.toggle('kzAd', KZ.z >= KZ_AD_Z);
  if (Math.abs((KZ._rzZ || 0) - KZ.z) > KZ.z * .01) { KZ._rzZ = KZ.z; try { koyYerles(); } catch (e) { } }
  sv.classList.toggle('kkzyat', !(Math.abs(KZ.z - 1) > .001 || KZ.tam) && w < KI.W - 1);
  kzDugme();
}
/* sahnedeki bir noktayı (px, py: ekran koordinatı) yerinde tutarak yakınlaştır */
function kzYak(z, px, py) {
  const sv = kzSv(); if (!sv) return; const r = sv.getBoundingClientRect(); if (!r.width) return;
  const fx = px == null ? .5 : (px - r.left) / r.width, fy = py == null ? .5 : (py - r.top) / r.height;
  KZ.ilk = false;
  const sx = KZ.cx + (fx - .5) * KZ.w, sy = KZ.cy + (fy - .5) * KZ.h, b = kzBaz();
  KZ.z = Math.max(KZ.pinch || KZ.yay ? kzMin() * .55 : kzMin(), Math.min(KZ.pinch || KZ.yay ? KZ_MAX * 1.6 : KZ_MAX, z));
  const w = b[0] / KZ.z, h = b[1] / KZ.z;
  KZ.cx = sx - (fx - .5) * w; KZ.cy = sy - (fy - .5) * h;
  kzUygula();
}
function kzTam(ac) {
  const sv = kzSv(); if (!sv) return; ac = ac == null ? !KZ.tam : !!ac; if (ac === KZ.tam) return;
  KZ.tam = ac; sv.classList.toggle('kkTam', ac); document.documentElement.classList.toggle('kkTamAcik', ac);
  if (ac) { try { history.pushState({ kkTam: 1 }, ''); } catch (e) { } }
  else if (history.state && history.state.kkTam) { try { history.back(); } catch (e) { } }
  try { kkPopKapat(); } catch (e) { }
  kzUygula();
}
function kzDugme() {
  const sv = kzSv(); if (!sv) return; const NS = 'http://www.w3.org/2000/svg';
  let g = document.getElementById('kkZoom');
  if (!g) {
    g = document.createElementNS(NS, 'g'); g.id = 'kkZoom';
    const d = function (ad, yz, et) { return '<g class="kzb" data-kz="' + ad + '" role="button" aria-label="' + et + '"><title>' + et + '</title><rect x="-15" y="-15" width="30" height="30" rx="8"/><text y="1" text-anchor="middle" dominant-baseline="middle">' + yz + '</text></g>'; };
    g.innerHTML = d('art', '+', kkL('Yakınlaştır', 'Zoom in')) + d('azal', '−', kkL('Uzaklaştır', 'Zoom out')) + d('sifir', '⟲', kkL('Kaleyi ortala', 'Center the castle')) + d('tam', '⛶', kkL('Tam ekran', 'Full screen'));
    g.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    g.addEventListener('click', function (e) {
      e.stopPropagation(); const b = e.target.closest('[data-kz]'); if (!b) return;
      const a = b.dataset.kz; KZ.at = 0;
      if (a === 'art') kzYak(KZ.z * 1.5); else if (a === 'azal') kzYak(KZ.z / 1.5); else if (a === 'tam') kzTam(); else { KZ.cx = null; KZ.z = KZ_AC.z; kzUygula(); }
      if (typeof sfx === 'function') try { sfx('tap'); } catch (er) { }
    });
  }
  if (sv.lastElementChild !== g) sv.appendChild(g);
  // düğmeler ekranda hep ~32 px görünsün: viewBox ölçeğine göre ters ölçek
  const ek = Math.max(1, KZ.rw || sv.clientWidth || 460) / KZ.w, s = 32 / 30 / ek, ust0 = KZ.tam ? 14 : (typeof hudZoomUst === 'function' ? hudZoomUst() : 8); // 17.96: ana ekran düzeninde Komutan düğmesinin altı
  const sag = KZ.cx + KZ.w / 2 - (8 / ek) - 15 * s, ust = KZ.cy - KZ.h / 2 + (ust0 / ek) + 15 * s, ara = 36 * s;
  const B = g.querySelectorAll('.kzb');
  const yer = !KZ.tam && typeof hudZoomYer === 'function' ? hudZoomYer() : null; // 17.104: ana ekranda yatay sıra, altta ortada
  if (yer) { const y = KZ.cy + KZ.h / 2 - (yer.alt / ek) - 15 * s; for (let i = 0; i < B.length; i++) B[i].setAttribute('transform', 'translate(' + (KZ.cx + (i - 1.5) * ara).toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + s.toFixed(3) + ')'); }
  else for (let i = 0; i < B.length; i++) B[i].setAttribute('transform', 'translate(' + sag.toFixed(2) + ' ' + (ust + i * ara).toFixed(2) + ') scale(' + s.toFixed(3) + ')');
  B[0].classList.toggle('kzk', KZ.z >= KZ_MAX - .001); B[1].classList.toggle('kzk', KZ.z <= kzMin() + .001);
  const tx = B[3].querySelector('text'), yz = KZ.tam ? '✕' : '⛶'; if (tx.textContent !== yz) tx.textContent = yz;
  const ti = B[3].querySelector('title'), tiy = KZ.tam ? kkL('Tam ekrandan çık', 'Exit full screen') : kkL('Tam ekran', 'Full screen'); if (ti.textContent !== tiy) ti.textContent = tiy;
}
/* bırakınca süzülme */
function kzSuz(vx, vy) {
  const id = ++KZ.at; let t0 = performance.now();
  const adim = function (t) {
    if (KZ.at !== id) return; const dt = Math.min(40, t - t0); t0 = t;
    KZ.cx -= vx * dt; KZ.cy -= vy * dt; const f = Math.pow(.93, dt / 16); vx *= f; vy *= f;
    kzUygula(); if (Math.hypot(vx, vy) * 16 > .05) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}
// 17.57: parmak hareketi ekran yenilemesinden sık gelir (120 Hz); sahne karede en çok bir kez güncellenir
let _kzKare = 0, _kzIs = null;
function kzKare(f) { _kzIs = f; if (_kzKare) return; _kzKare = requestAnimationFrame(function () { _kzKare = 0; const g = _kzIs; _kzIs = null; if (g) g(); }); }
// 17.154: (x, y) noktasında sahnenin üstünde duran, dokunulabilir bir arayüz öğesi varsa onu döner (en küçük alanlı olan); yoksa null
const KZ_HUD = '#kkHud .hudP>*,#kkHud .hudP>* *,#hudHdf,#hudIsK,#kkSerit>*,main>.hbB,main>.hbB *,#olayv .olayb,#olayv .obuf,#skSerit,#haberv .hbs,#haberv,#kkPop,#kkPop *';
function kzHudBul(x, y) {
  const sv = kzSv(); let en = null, ea = Infinity;
  const L = document.querySelectorAll(KZ_HUD);
  for (let i = 0; i < L.length; i++) {
    const el = L[i]; if (sv && sv.contains(el)) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height || x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const a = r.width * r.height; if (a >= ea) continue;
    const cs = getComputedStyle(el); if (cs.pointerEvents === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    en = el; ea = a;
  }
  return en;
}
function kzKur() {
  const sv = kzSv(); if (!sv || sv._kz) return; sv._kz = 1;
  const st = document.createElement('style');
  st.textContent = 'svg.scene.kkkoy{height:clamp(300px,58vh,600px);touch-action:pan-y;-webkit-user-select:none;user-select:none}' +
    'svg.scene.kkzyat{cursor:grab}svg.scene.kkzyak{touch-action:none;cursor:grab}svg.scene.kkzyak.kkzsur,svg.scene.kkzyat.kkzsur{cursor:grabbing}' +
    'svg.scene.kkTam{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:150;margin:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;background:#2b2116}' +
    'html.kkTamAcik,html.kkTamAcik body{overflow:hidden}' +
    'svg.scene #kkZoom .kzb{cursor:pointer}svg.scene #kkZoom rect{fill:rgba(36,24,14,.96);stroke:#c9a145;stroke-width:1.4}' +
    'svg.scene #kkZoom text{fill:#f6ead0;font:800 20px Nunito,system-ui,sans-serif;pointer-events:none;user-select:none}' +
    'svg.scene #kkZoom .kzb:hover rect{fill:rgba(70,48,24,.92)}svg.scene #kkZoom .kzk{opacity:.45}svg.scene #kkZoom .kzb[data-kz=sifir] text,svg.scene #kkZoom .kzb[data-kz=tam] text{font-size:17px}' +
    'svg.scene .kiS1{fill:url(#kiSG)}svg.scene .kiS2{fill:#d8c7a8}svg.scene .kiS3{fill:#7e6c56}' +
    'svg.scene.s0 .kiS2{fill:#f1f3f5}' +
    // eski bina resimleri şehrin gri taşına uysun: daha az doygun, hafif soğuk (yeni bina resimleri gelince kaldırılabilir)
    'svg.scene.kkkoy image.kkres,svg.scene.kkkoy.s1 image.kkres,svg.scene.kkkoy.s2 image.kkres,svg.scene.kkkoy.s3 image.kkres{filter:saturate(.62) brightness(.97) contrast(1.06) hue-rotate(-6deg)}' +
    'svg.scene.kkkoy image.kkres.kiYeni{filter:none}svg.scene.kkkoy.s0 image.kkres.kiYeni{filter:saturate(.72) brightness(1.06) hue-rotate(-8deg)}svg.scene g[id^="g-"] .kkic:has(.kiYeni) > .kkgol{display:none}' +
    'svg.scene.kkkoy.s0 image.kkres{filter:saturate(.45) brightness(1.04) contrast(1.02) hue-rotate(-8deg)}svg.scene.kkkoy .kkgol{fill:rgba(20,24,18,.5)}' +
    'svg.scene.kkkoy g[id^="g-"]{filter:none!important;transition:none!important}svg.scene.kkkoy .kkgol{filter:none}' +
    'svg.scene #kkyol{opacity:0!important}svg.scene #g-wall image.kkres,svg.scene #g-wall .kkgol{display:none}svg.scene #g-wall .kiKapi{cursor:pointer}' +
    // mevsim resmi gelene kadar yaz resmi boyanır
    'svg.scene.s0 #kiZemin.kiBoya{filter:saturate(.35) brightness(1.22) contrast(.92) hue-rotate(-8deg)}svg.scene.s1 #kiZemin.kiBoya{filter:saturate(1.25) hue-rotate(12deg) brightness(1.04)}svg.scene.s3 #kiZemin.kiBoya{filter:sepia(.45) saturate(1.3) hue-rotate(-14deg)}' +
    // 17.49: hız için büyük zemin ve yeni bina resimlerinde CSS süzgeci yok (koyu temada da)
    'html.kkDusuk #kiSu,html.kkDusuk #kiHay,html.kkDusuk #kiUc{display:none}@media (prefers-reduced-motion:reduce){#kiSu,#kiHay,#kiUc{display:none}}' +
    '#kiHay .kiHyB{transform-origin:3px -1px;animation:kiHyB 7s ease-in-out infinite}@keyframes kiHyB{0%,38%,100%{transform:rotate(0)}48%,86%{transform:rotate(52deg)}60%,74%{transform:rotate(44deg)}}' +
    '#kiHay .kiHyY{animation:kiHyY 40s ease-in-out infinite}@keyframes kiHyY{0%,30%{transform:translate(0,0)}36%,64%{transform:translate(5px,1.5px)}70%,90%{transform:translate(2px,3px)}96%,100%{transform:translate(0,0)}}' +
    '#kiUc .kiKus{animation:kiKus 50s linear infinite;transform:translate(-99px,-99px)}@keyframes kiKus{0%{transform:translate(var(--x0),var(--y0))}38%{transform:translate(var(--x1),var(--y1))}38.01%,100%{transform:translate(-99px,-99px)}}' +
    '#kiUc .kiKn{animation:kiKn .44s steps(1,end) infinite}#kiUc .kiKn2{animation-name:kiKn2}@keyframes kiKn{0%{opacity:1}50%,100%{opacity:0}}@keyframes kiKn2{0%{opacity:0}50%,100%{opacity:1}}svg.scene:not(.kkgeceV) #kiFenI{display:none}svg.scene.s0 #kiTarla .kiTy,svg.scene.s0 #kkhalkA .kiTis,svg.scene.s0 g.kiMeyA{display:none}svg.scene.kkkoy.s3 image.kkres.kiYeni{filter:saturate(.92) sepia(.1)}' +
    '#kiUc .kiKel{animation:kiKel 10s ease-in-out infinite}@keyframes kiKel{0%,100%{transform:translate(0,0)}20%{transform:translate(7px,-5px)}40%{transform:translate(13px,2px)}60%{transform:translate(4px,6px)}80%{transform:translate(-6px,-2px)}}' +
    '#kiUc .kiKk{animation:kiKk .28s steps(2,jump-none) infinite alternate}@keyframes kiKk{to{transform:scale(.3,1)}}svg.scene.s0 #kiUc .kiKel{display:none}' +
    'svg.scene.kzHar #kiHay *,svg.scene.kzHar #kiUc *,svg.scene.aeDur #kiHay *,svg.scene.aeDur #kiUc *,svg.scene.kkDur #kiHay *,svg.scene.kkDur #kiUc *{animation-play-state:paused}' +
    'svg.scene.kkkoy g[id^="g-"]:not(.ghost) image.kkres.kiYeni{filter:none!important}svg.scene.kkkoy rect.kkgece{fill:transparent!important}';
  document.head.appendChild(st);
  const ekr = function (e) { return [e.clientX, e.clientY]; };
  sv.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    KZ.at = 0; KZ.p[e.pointerId] = ekr(e);
    const ids = Object.keys(KZ.p);
    if (ids.length === 2) {
      const a = KZ.p[ids[0]], b = KZ.p[ids[1]];
      KZ.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: KZ.z }; KZ.drag = null;
      try { ids.forEach(function (i) { sv.setPointerCapture(+i); }); } catch (er) { }
    } else if (ids.length === 1) { KZ.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: KZ.cx, vy: KZ.cy, on: false }; KZ.iz = []; }
  });
  sv.addEventListener('pointermove', function (e) {
    if (!KZ.p[e.pointerId]) return; KZ.p[e.pointerId] = ekr(e);
    if (KZ.pinch) {
      const ids = Object.keys(KZ.p); if (ids.length < 2) return;
      const a = KZ.p[ids[0]], b = KZ.p[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const P = KZ.pinch; kzKare(function () { if (!KZ.pinch) return; let z = P.z * d / P.d; const zm = kzMin(); KZ.cek = z < zm ? z / zm : 1; if (z < zm) z = zm * Math.pow(z / zm, .35); /* 17.213: sınırın altında lastik gibi direnir */ KZ.icc = z > KZ_MAX && typeof icCekGoster === 'function' ? z / KZ_MAX : 1; if (KZ.icc > 1) z = KZ_MAX * Math.pow(KZ.icc, .35); /* 17.236: en yakının ötesinde de lastik; ortadaki binaya girilir (icmekan.js) */ kzYak(z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (typeof kzCekGoster === 'function') kzCekGoster(KZ.cek); if (typeof icCekGoster === 'function') icCekGoster(KZ.icc, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }); KZ.yut = 1; e.preventDefault(); return; // 17.74: parmak kalkınca KZ.pinch sonraki karede null olabiliyordu (17.76: yorum satırın sonuna alındı, return yutulmuştu)
    }
    const dr = KZ.drag; if (!dr || dr.id !== e.pointerId) return;
    if (KZ.z <= 1.001 && !KZ.tam && KZ.w >= KI.W - 1 && KZ.h >= KI.H - 1) return; // kaydıracak yer yok (z < 1: ortada durur)
    const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (!dr.on) { if (Math.hypot(dx, dy) < 6) return; dr.on = true; KZ.ilk = false; KZ.yut = 1; sv.classList.add('kkzsur'); try { sv.setPointerCapture(e.pointerId); } catch (er) { } try { kkPopKapat(); } catch (er) { } }
    const k = KZ.w / (KZ.rw || sv.getBoundingClientRect().width || 460);
    KZ.cx = dr.vx - dx * k; KZ.cy = dr.vy - dy * k; kzKare(kzUygula); e.preventDefault();
    const t = performance.now(); KZ.iz.push([t, e.clientX, e.clientY, k]); while (KZ.iz.length > 2 && t - KZ.iz[0][0] > 90) KZ.iz.shift();
  });
  const bitir = function (e) {
    const dr = KZ.drag;
    if (dr && dr.id === e.pointerId && dr.on && KZ.iz.length > 1 && e.type === 'pointerup') {
      const a = KZ.iz[0], b = KZ.iz[KZ.iz.length - 1], dt = b[0] - a[0];
      if (dt > 10 && performance.now() - b[0] < 60) { const vx = (b[1] - a[1]) / dt * b[3], vy = (b[2] - a[2]) / dt * b[3]; if (Math.hypot(vx, vy) > .02) kzSuz(vx, vy); }
    }
    delete KZ.p[e.pointerId];
    if (KZ.pinch && Object.keys(KZ.p).length < 2) { KZ.pinch = null; KZ.drag = null; const c = KZ.cek || 1, ic = KZ.icc || 1; KZ.cek = 1; KZ.icc = 1; if (ic > 1 && typeof icCekBirak === 'function') icCekBirak(ic); else if (typeof kzCekBirak === 'function') kzCekBirak(c); else if (KZ.z < kzMin()) kzUygula(); }
    if (KZ.drag && KZ.drag.id === e.pointerId) KZ.drag = null;
    sv.classList.remove('kkzsur');
    if (KZ.yut) setTimeout(function () { if (!Object.keys(KZ.p).length) KZ.yut = 0; }, 60);
  };
  sv.addEventListener('pointerup', bitir); sv.addEventListener('pointercancel', bitir);
  // sürükleme ya da iki parmak hareketinden sonra gelen tık binayı açmasın
  sv.addEventListener('click', function (e) { if (KZ.yut) { KZ.yut = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  // 17.154: Erdal "alttaki karar bildirimine basınca altındaki binaya tıklıyor" dedi (iPhone). Sahnenin üstündeki arayüz öğelerinden
  // (şeritler, düğmeler, iş sırası, Hedef, Lonca, haber) birinin alanına düşen dokunuş sahneye gelirse sahne onu işlemez; tıklama o öğeye aktarılır.
  // Konum hesabıyla bakılır (tarayıcının isabet testine güvenilmez), böylece hangi tarayıcıda olursa olsun bina açılmaz.
  const hudOlay = function (e) {
    if (KZ.tam || !sv.contains(e.target) || document.documentElement.classList.contains('kkAcilis')) return;
    const u = kzHudBul(e.clientX, e.clientY); if (!u) return;
    e.stopImmediatePropagation(); if (e.type === 'click') { e.preventDefault(); if (!kzHudBul._ak) { kzHudBul._ak = 1; try { u.click(); } finally { kzHudBul._ak = 0; } } }
  };
  window.addEventListener('pointerdown', hudOlay, true); window.addEventListener('click', hudOlay, true);
  sv.addEventListener('wheel', function (e) {
    const ic = e.deltaY < 0;
    if (!ic && KZ.z <= kzMin() + .001 && typeof kzTekerCek === 'function' && kzTekerCek(e)) return; // 17.213: en uzakta tekeri çevirmeyi sürdürünce haritaya
    if (ic && KZ.z >= KZ_MAX - .001 && typeof icTeker === 'function' && icTeker(e)) return; // 17.236: en yakında tekeri çevirmeyi sürdürünce ortadaki binaya gir
    if (!KZ.tam && ((!ic && KZ.z <= kzMin() + .001) || (ic && KZ.z >= KZ_MAX))) return; // sınırda sayfa kaymaya devam etsin
    e.preventDefault(); KZ.at = 0; kzYak(KZ.z * Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 33 : 1)), e.clientX, e.clientY);
  }, { passive: false });
  window.addEventListener('resize', function () { kzUygula(); });
  // tam ekran: Esc, telefonun geri tuşu; bina kartına git düğmesi önce tam ekrandan çıkar
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && KZ.tam) kzTam(false); });
  window.addEventListener('popstate', function () { if (KZ.tam) { KZ.tam = false; sv.classList.remove('kkTam'); document.documentElement.classList.remove('kkTamAcik'); kzUygula(); } });
  document.addEventListener('click', function (e) { if (KZ.tam && e.target.closest && e.target.closest('#kkPop [data-pa=kart]')) kzTam(false); }, true);
  kzUygula();
}

/* ================= 17.85: MEYVE AĞAÇLARI =================
   Şehirdeki boş yeşilliklerde zaman zaman meyveli bir ağaç çıkar (aynı anda en çok MEY_EN). Dokununca meyveler toplanır,
   2 dakikalık yemek üretimi kadar (en az 40) yemek verir; ağaç kısa süre sonra kaybolur. Ortalama 25 dk'da bir ağaç:
   hepsi toplansa bile yemek üretimine en çok ~%8 ek. Yerler ölçüldü: çimen, bina tabanı/yol/süslerden uzak (dünya koordinatı).
   Durum S.mey = { s: sıradaki ağacın zamanı, a: [{ i: yer, t: çıkış, b: toplanma zamanı }] } */
const KI_MEY = [[211, 321], [149, 419], null, [350, 415], [436, 447], [520, 441], [575, 340], [497, 368], [659, 406], [799, 349], [729, 282], null, null, [545, 580], [851, 441]]; // 17.86: tarlaların üstüne gelen üç yer kapatıldı (sıra numaraları kayıtta, o yüzden null)
const MEY_ARA = 25 * 60e3, MEY_EN = 2, MEY_SOL = 40e3;
function meyDurum() { if (!S.mey || typeof S.mey !== 'object' || !Array.isArray(S.mey.a)) S.mey = { s: Date.now() + 3 * 60e3, a: [] }; return S.mey; }
function meyMiktar() { let p = 0; try { p = prod(S.lv).f; } catch (e) { } return Math.max(40, Math.round(p * 120)); }
function meyTik() {
  if (typeof S === 'undefined' || !S || !S.lv || !S.basla) return;
  const M = meyDurum(), now = Date.now(); let deg = false;
  const n0 = M.a.length; M.a = M.a.filter(function (x) { return KI_MEY[x.i] && (!x.b || now - x.b < MEY_SOL); }); if (M.a.length !== n0) deg = true;
  if (now >= M.s) {
    let ek = 1 + (now - M.s > MEY_ARA ? 1 : 0); // uzun süre uzaktaysa dönüşte iki ağaç bekler
    while (ek-- > 0 && M.a.filter(function (x) { return !x.b; }).length < MEY_EN) {
      const bos = KI_MEY.map(function (q, i) { return i; }).filter(function (i) { return KI_MEY[i] && !M.a.some(function (x) { return x.i === i; }); });
      if (!bos.length) break; M.a.push({ i: bos[Math.floor(Math.random() * bos.length)], t: now }); deg = true;
    }
    M.s = now + MEY_ARA * (.8 + .4 * Math.random());
  }
  meyCiz(); if (deg) { try { save(); } catch (e) { } }
}
function meyAgac(x) {
  // 17.86: Erdal'ın resimleri (sus/meyve.webp meyveli, sus/meyve-bos.webp meyvesiz; aynı ağaç, üst üste). Toplanınca meyveli resim gizlenir
  const q = KI_MEY[x.i], w = 21, r = 'x="' + (-w / 2) + '" y="' + (-w * .975).toFixed(2) + '" width="' + w + '" height="' + w + '"';
  return '<g class="kiMeyA' + (x.b ? ' kiMeyB' : '') + '" data-mi="' + x.i + '" transform="translate(' + q[0] + ' ' + q[1] + ')"><g class="kiMeyG">' +
    '<ellipse cx=".4" cy="-.4" rx="6" ry="1.7" fill="rgba(25,30,12,.28)"/><image href="kucuk-krallik/sus/meyve-bos.webp?v=1" ' + r + '/><image class="kiMeyM" href="kucuk-krallik/sus/meyve.webp?v=1" ' + r + '/>' +
    '<rect x="-8" y="-20" width="16" height="21" fill="transparent"/></g></g>';
}
function meyCiz() {
  const sv = document.querySelector('svg.scene'); if (!sv || typeof S === 'undefined' || !S || !S.mey) return;
  const NS = 'http://www.w3.org/2000/svg', A = S.mey.a || [], var_ = {};
  A.forEach(function (x) {
    const q = KI_MEY[x.i]; if (!q) return; var_[x.i] = 1;
    let g = sv.querySelector('g.kiMeyA[data-mi="' + x.i + '"]');
    if (!g) { const t = document.createElementNS(NS, 'g'); t.innerHTML = meyAgac(x); g = t.firstChild; }
    else if (x.b && !g.classList.contains('kiMeyB')) g.classList.add('kiMeyB');
    // derinlik: tabanı ağaçtan daha aşağıda olan ilk binanın önüne (o bina ağacı örter), yoksa binaların üstüne
    let hedef = null, en = 1e9;
    for (const k in KI_ARSA) { const b = $('g-' + k), y = KI_ARSA[k][1] / 2; if (b && b.parentNode === sv && y > q[1] && y < en) { en = y; hedef = b; } }
    if (!hedef) hedef = $('kksus') || $('kkhalk') || $('fx') || null;
    if (g.parentNode !== sv || g.nextElementSibling !== hedef) sv.insertBefore(g, hedef && hedef.parentNode === sv ? hedef : null);
  });
  sv.querySelectorAll('g.kiMeyA').forEach(function (g) { if (!var_[g.dataset.mi]) g.remove(); });
}
function meyTopla(i, el) {
  const M = meyDurum(), x = M.a.find(function (y) { return y.i === i && !y.b; }); if (!x) return;
  const m = meyMiktar(); x.b = Date.now(); S.f = (S.f || 0) + m;
  if (el) {
    el.classList.add('kiMeyB');
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('class', 'kiMeyY'); t.setAttribute('y', '-22'); t.setAttribute('text-anchor', 'middle'); t.textContent = '+' + (typeof fmt === 'function' ? fmt(m) : m); el.appendChild(t);
  }
  try { toast('🍎 ' + kkL('Meyveler toplandı: +', 'Fruit picked: +') + (typeof fmt === 'function' ? fmt(m) : m) + ' ' + kkL('yemek', 'food')); } catch (e) { }
  try { save(); render(); } catch (e) { }
}
(function () {
  const st = document.createElement('style');
  st.textContent = 'svg.scene g.kiMeyA{cursor:pointer;pointer-events:auto}svg.scene g.kiMeyA .kiMeyG{animation:kiMeyGel .7s ease-out both;transform-origin:0 0}@keyframes kiMeyGel{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}' +
    'svg.scene g.kiMeyB{pointer-events:none;cursor:default}svg.scene g.kiMeyB .kiMeyM{display:none}svg.scene g.kiMeyB .kiMeyG{animation:kiMeyGit 38s ease-in both}@keyframes kiMeyGit{0%,70%{opacity:1}100%{opacity:0}}' +
    'svg.scene .kiMeyY{font:700 5px Nunito,system-ui,sans-serif;fill:#fff;stroke:#3a2410;stroke-width:.9;paint-order:stroke;pointer-events:none;animation:kiMeyY 1.6s ease-out both}@keyframes kiMeyY{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-9px)}}' +
    'html.kkBaslaBek svg.scene g.kiMeyA{display:none}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) { const g = e.target && e.target.closest && e.target.closest('g.kiMeyA'); if (!g || g.classList.contains('kiMeyB')) return; e.stopPropagation(); meyTopla(+g.dataset.mi, g); });
  setInterval(function () { try { if (!document.hidden) meyTik(); } catch (e) { } }, 15000);
  setTimeout(function () { try { meyTik(); } catch (e) { } }, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(function () { try { meyTik(); } catch (e) { } }, 500); });
})();
