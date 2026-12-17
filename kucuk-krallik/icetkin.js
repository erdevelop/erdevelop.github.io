/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina iç mekânlarını canlandırma (17.291, Erdal seçti: A, B, C, D, H)
   A · Canlı oda: kıvılcım, duman, buhar, ışıkta uçuşan toz, büyü çemberi parıltısı; pencereden mevsim (kar, yağmur) ve gece.
   B · Konuşan görevli: odadaki kişiye dokununca binaya göre işe yarar bir söz (ve bir düğme) söyler; girişte bir kez kendiliğinden konuşur.
   C · Binanın işi odada: inşaat, araştırma, eğitim, yaralı tedavisi kalan süresiyle odada kart olarak durur (⏩ çantadan hızlandır);
       bina yükselirken odaya iskele kurulur.
   D · Toplanacak eşyalar: Dökümhane, Çiftlik, Marangozhane, Taşçı 4 saatte bir dolar, 10 dakikalık üretim kadar kaynak verir (S.icm.d).
   H · Ortam sesi: her odanın kendi sesi (ocak, çekiç, at, tavuk, rüzgâr, kalabalık…), Ayarlar'da "İç mekân sesi" ile kapanır.
   icmekan.js'ten SONRA yüklenir; icmekan.js iceCiz / iceYaz / iceAcildi / iceKapandi / iceTik işlevlerini varsa çağırır.
   Koordinatlar resim pikseli (1600×1200). Yeni oda: ICE'ye satır ekle (hepsi isteğe bağlı). */

const ICE_TOP_SA = 4, ICE_TOP_DK = 10;
// gor: [x, y, [tr, en] rolü] · is: iş kartı · isk: iskelenin alt ortası · fx: [tür, x, y, (gen, yük)] · pen: pencereler [x, y, gen, yük] · top: [x, y, kaynak, simge, [tr, en]] · ses: katmanlar
const ICE = {
  main: { gor: [1050, 610, ['Muhafız', 'Guard']], is: [917, 360], isk: [560, 1060], fx: [['kiv', 390, 790], ['dum', 390, 700], ['toz', 1180, 480, 300, 420]], pen: [[1400, 200, 85, 360]], ses: ['ocak', 'sayfa'] },
  inf: { gor: [935, 640, ['Çavuş', 'Sergeant']], is: [1000, 380], isk: [690, 1010], fx: [['toz', 200, 150, 320, 500], ['toz', 520, 260, 220, 380]], pen: [[230, 90, 80, 110], [530, 210, 60, 80]], ses: ['kilic', 'kalabalik'] },
  spear: { gor: [1150, 640, ['Mızrakçıbaşı', 'Pike captain']], is: [1050, 380], isk: [330, 1090], fx: [['kiv', 1320, 690], ['toz', 220, 220, 300, 520]], pen: [[230, 120, 60, 170], [580, 270, 40, 90]], ses: ['kilic', 'kalabalik'] },
  arch: { gor: [1040, 650, ['Okçubaşı', 'Master archer']], is: [880, 380], isk: [500, 1080], fx: [['toz', 1100, 300, 380, 420]], pen: [[1480, 250, 120, 300]], ses: ['ruzgar', 'kus', 'ok'] },
  cav: { gor: [950, 700, ['Seyis', 'Groom']], is: [800, 470], isk: [560, 1060], fx: [['toz', 900, 560, 240, 300], ['toz', 300, 60, 200, 260]], pen: [[960, 560, 90, 170], [290, 30, 130, 160]], ses: ['at'] },
  cat: { gor: [1200, 640, ['Mühendis', 'Engineer']], is: [870, 420], isk: [500, 1100], fx: [['kiv', 730, 590], ['dum', 730, 520]], pen: [[1110, 470, 120, 200]], ses: ['cekic', 'ocak'] },
  mage: { gor: [1160, 640, ['Büyücü çırağı', 'Apprentice']], is: [1000, 380], isk: [250, 1060], fx: [['isil', 700, 905], ['bkiv', 700, 880], ['kiv', 830, 660]], pen: [[175, 260, 60, 140], [520, 380, 40, 90]], ses: ['buyu'] },
  univ: { gor: [620, 700, ['Bilgin', 'Scholar']], is: [900, 420], isk: [1100, 1090], fx: [['toz', 220, 60, 300, 600], ['toz', 1150, 180, 300, 500]], pen: [[230, 40, 60, 210], [1240, 130, 60, 170]], ses: ['sayfa'] },
  trader: { gor: [380, 640, ['Tüccar', 'Merchant']], is: [940, 480], isk: [700, 1090], fx: [['toz', 820, 380, 300, 420]], pen: [[850, 400, 220, 280]], ses: ['kalabalik', 'para'] },
  simya: { is: [1100, 560], isk: [250, 1100], fx: [['buh', 780, 720], ['buh', 760, 700], ['kiv', 780, 990]], ses: ['kazan', 'ocak'] },
  revir: { gor: [1070, 760, ['Şifacı', 'Healer']], is: [760, 560], isk: [700, 1100], fx: [['kiv', 1000, 690], ['toz', 1150, 400, 260, 400]], pen: [[500, 460, 40, 110], [740, 460, 40, 110], [1240, 400, 60, 180]], ses: ['ocak'] },
  meclis: { gor: [730, 640, ['Meclis üyesi', 'Councillor']], is: [1130, 560], isk: [700, 1060], fx: [['toz', 480, 360, 360, 420], ['toz', 1250, 280, 260, 460]], pen: [[255, 330, 50, 180], [530, 360, 50, 170], [790, 360, 50, 170], [1025, 330, 40, 170], [1300, 280, 50, 200]], ses: ['kalabalik'] },
  iron: { gor: [620, 560, ['Demirci', 'Smith']], is: [800, 300], isk: [300, 1100], fx: [['kiv', 760, 620], ['kiv', 340, 560], ['dum', 330, 480], ['kiv', 1040, 680]], top: [1220, 740, 'i', '⛓️', ['Maden arabası', 'Ore cart']], ses: ['cekic', 'ocak'] },
  saw: { gor: [560, 590, ['Marangoz', 'Carpenter']], is: [880, 420], isk: [700, 1100], fx: [['toz', 520, 380, 240, 420], ['toz', 1380, 320, 220, 500], ['tal', 640, 640]], pen: [[560, 380, 120, 180], [1060, 370, 40, 130], [1410, 320, 90, 260]], top: [720, 900, 'w', '🪵', ['Kesilmiş tahtalar', 'Cut planks']], ses: ['testere'] },
  store: { gor: [980, 620, ['Ambar memuru', 'Storekeeper']], is: [800, 380], isk: [400, 1060], fx: [['toz', 150, 130, 220, 420], ['toz', 1400, 150, 200, 400]], pen: [[180, 130, 40, 100], [440, 300, 30, 80], [1230, 300, 30, 80], [1450, 150, 40, 110]], ses: ['sayfa'] },
  ev: { gor: [1050, 590, ['Ev hanımı', 'Housewife']], is: [760, 400], isk: [400, 1080], fx: [['kiv', 350, 770], ['buh', 370, 660]], pen: [[590, 460, 60, 100], [1470, 430, 40, 120]], ses: ['ocak', 'kalabalik'] },
  farm: { gor: [1090, 680, ['Çiftçi', 'Farmer']], is: [700, 560], isk: [600, 1100], fx: [['toz', 880, 520, 360, 420]], pen: [[920, 500, 240, 250]], top: [690, 720, 'f', '🌾', ['Hasat', 'Harvest']], ses: ['tavuk', 'ruzgar'] },
  wall: { gor: [560, 650, ['Kapı nöbetçisi', 'Gate guard']], is: [900, 580], isk: [300, 1080], fx: [['kiv', 610, 720], ['dum', 610, 650], ['toz', 820, 150, 160, 400]], pen: [[200, 420, 70, 200], [480, 450, 30, 130], [850, 170, 100, 80]], ses: ['ruzgar', 'ocak'] },
  mason: { gor: [880, 570, ['Taş ustası', 'Stonemason']], is: [600, 330], isk: [600, 1100], fx: [['tas', 860, 690], ['toz', 1000, 380, 300, 400]], pen: [[560, 380, 60, 180], [1080, 420, 120, 180]], top: [1250, 990, 's', '🪨', ['Taş blokları', 'Stone blocks']], ses: ['keski'] },
  tower: { gor: [960, 620, ['Gözcü', 'Lookout']], is: [740, 300], isk: [700, 1080], fx: [['kiv', 500, 760]], pen: [[180, 320, 220, 380], [560, 360, 220, 300], [940, 360, 200, 300]], ses: ['ruzgar', 'kus'] },
  vergi: { gor: [1380, 620, ['Vergi sırası', 'Tax queue']], is: [700, 460], isk: [1000, 1050], fx: [['toz', 260, 280, 260, 460]], pen: [[300, 290, 50, 130], [610, 350, 30, 100], [810, 380, 30, 90]], ses: ['para', 'kalabalik'] }
};
// binaya özgü süs sözleri (bağlamlı söz yoksa ya da sırayla dokununca)
const ICE_LAF = {
  main: [['Taht salonu bugün çok sakin, efendim.', 'The throne hall is quiet today, my lord.'], ['Haritadaki krallıklar sizi konuşuyor.', 'The kingdoms on the map speak of you.']],
  inf: [['Kalkanını yukarıda tut, kılıcını aşağıda!', 'Shield up, sword low!'], ['Bir piyade, on okçuya bedeldir derler.', 'They say one footman is worth ten archers.']],
  spear: [['Mızrak süvariyi durdurur, unutma!', 'The pike stops the horse, remember!'], ['Sıra bozulmaz, mızraklar ileri!', 'Hold the line, pikes forward!']],
  arch: [['Rüzgâr soldan, biraz sağa nişan al.', 'Wind from the left, aim a little right.'], ['Her ok bir nefes: çek, tut, bırak.', 'Every arrow is a breath: draw, hold, loose.']],
  cav: [['Atlar bugün huysuz, yağmur kokusu alıyorlar.', 'The horses are restless, they smell rain.'], ['İyi bir at, iyi bir yoldaştır.', 'A good horse is a good companion.']],
  cat: [['Bir taş daha, bir sur daha yıkılır.', 'One more stone, one more wall falls.'], ['Ölç, kes, yine ölç.', 'Measure, cut, measure again.']],
  mage: [['Çemberin içine adım atma, daha sönmedi.', 'Do not step into the circle, it is still lit.'], ['Büyü sabır ister, efendim.', 'Magic takes patience, my lord.']],
  univ: [['Bu kitap üç yüz yıllık, dikkatli tutun.', 'This book is three hundred years old, hold it gently.'], ['Bilgi, en sağlam surdur.', 'Knowledge is the strongest wall.']],
  trader: [['Uzak diyarlardan ipek geldi, ister misiniz?', 'Silk arrived from far lands, would you like some?'], ['Kervan yolu açık oldukça kese dolar.', 'While the caravan road is open, the purse fills.']],
  revir: [['Ihlamur ve sabır, her derde deva.', 'Linden tea and patience cure most ills.'], ['Sessiz olun, yaralılar uyuyor.', 'Hush, the wounded are sleeping.']],
  meclis: [['Kanunsuz krallık, temelsiz evdir.', 'A kingdom without law is a house without a base.'], ['Meclis sizin sözünüzü bekliyor.', 'The council awaits your word.']],
  iron: [['Demir sıcakken dövülür!', 'Strike while the iron is hot!'], ['Ocak hiç sönmez, efendim.', 'The forge never goes out, my lord.']],
  saw: [['Meşe sağlam ama zor işlenir.', 'Oak is strong but hard to work.'], ['Talaşa dikkat, kayarsınız.', 'Mind the shavings, they are slippery.']],
  store: [['Her çuval sayıldı, her fıçı yazıldı.', 'Every sack counted, every barrel recorded.'], ['Fareler yine tahıla dadandı.', 'The mice are at the grain again.']],
  ev: [['Çorba hazır, buyurun!', 'The soup is ready, do come in!'], ['Çocuklar şövalye olmak istiyor.', 'The children want to be knights.']],
  farm: [['Tavuklar bugün cömert.', 'The hens are generous today.'], ['Yağmur yağarsa hasat bereketli olur.', 'If it rains, the harvest will be rich.']],
  wall: [['Kapı kapalı, gözümüz açık.', 'Gate shut, eyes open.'], ['Gece nöbeti soğuk geçiyor.', 'The night watch is cold.']],
  mason: [['Taş sabırlıdır, usta daha sabırlı.', 'Stone is patient, the mason more so.'], ['Bu heykel bitince sizi andıracak.', 'This statue will look like you when done.']],
  tower: [['Ufuk temiz, şimdilik.', 'The horizon is clear, for now.'], ['Kartallar bile buradan alçakta uçar.', 'Even eagles fly lower than this.']],
  vergi: [['Sırada bekleyen çok, kâtip yetişemiyor.', 'The queue is long, the clerk cannot keep up.'], ['Adil vergi, mutlu halk.', 'Fair taxes, happy people.']]
};

/* ---------- yardımcılar ---------- */
function iceL(a) { return kkL(a[0], a[1]); }
function iceYuz(x, w) { return (x / w * 100).toFixed(2) + '%'; }
function iceAz() { try { return icAzHareket(); } catch (e) { return false; } }
function iceRnd(a, b) { return a + Math.random() * (b - a); }
function iceAd(k) { try { if (U[k]) return kkT(U[k].n); if (D[k]) return kkT(D[k].n); } catch (e) { } return k; }

/* ---------- A · canlı oda ---------- */
function iceFxHtml(k, D0) {
  const E = ICE[k]; if (!E) return '';
  const W = D0.w, H = D0.h, az = iceAz(); let h = '<div class="iceFxK">';
  (E.fx || []).forEach(function (f) {
    const t = f[0], st = 'left:' + iceYuz(f[1], W) + ';top:' + iceYuz(f[2], H);
    if (t === 'isil') { h += '<i class="iceIsil" style="' + st + '"></i>'; return; }
    if (az) return;
    if (t === 'kiv' || t === 'bkiv' || t === 'tal' || t === 'tas') {
      const n = t === 'kiv' ? 12 : 8; h += '<div class="iceP ice-' + t + '" style="' + st + '">';
      for (let i = 0; i < n; i++) {
        const yuk = t === 'kiv' || t === 'bkiv', x = iceRnd(-60, 60), y = yuk ? iceRnd(-150, -50) : iceRnd(10, 60), s = iceRnd(.8, 1.8);
        h += '<i style="--x:' + x.toFixed(0) + 'px;--y:' + y.toFixed(0) + 'px;animation-duration:' + s.toFixed(2) + 's;animation-delay:-' + iceRnd(0, s).toFixed(2) + 's"></i>';
      }
      h += '</div>'; return;
    }
    if (t === 'dum' || t === 'buh') {
      h += '<div class="iceP ice-' + t + '" style="' + st + '">';
      for (let i = 0; i < 4; i++) h += '<i style="--x:' + iceRnd(-40, 40).toFixed(0) + 'px;animation-delay:-' + (i * 1.4 + iceRnd(0, .5)).toFixed(2) + 's"></i>';
      h += '</div>'; return;
    }
    if (t === 'toz') {
      h += '<div class="iceToz" style="' + st + ';width:' + iceYuz(f[3], W) + ';height:' + iceYuz(f[4], H) + '">';
      for (let i = 0; i < 12; i++) h += '<i style="left:' + iceRnd(0, 100).toFixed(1) + '%;top:' + iceRnd(0, 100).toFixed(1) + '%;--x:' + iceRnd(-30, 30).toFixed(0) + 'px;--y:' + iceRnd(-30, 30).toFixed(0) + 'px;animation-duration:' + iceRnd(6, 12).toFixed(1) + 's;animation-delay:-' + iceRnd(0, 10).toFixed(1) + 's"></i>';
      h += '</div>';
    }
  });
  // pencereler: kışın kar, sonbaharda yağmur, gece koyu
  let mev = 2; try { mev = kiMevsim(); } catch (e) { }
  (E.pen || []).forEach(function (p) {
    h += '<div class="icePen" style="left:' + iceYuz(p[0], W) + ';top:' + iceYuz(p[1], H) + ';width:' + iceYuz(p[2], W) + ';height:' + iceYuz(p[3], H) + '"><b class="icePenG"></b>';
    if (!az && (mev === 0 || mev === 3)) {
      const n = Math.max(3, Math.min(14, Math.round(p[2] / 14)));
      for (let i = 0; i < n; i++) h += '<i class="' + (mev === 0 ? 'iceKar' : 'iceYag') + '" style="left:' + iceRnd(0, 100).toFixed(1) + '%;animation-duration:' + (mev === 0 ? iceRnd(4, 8) : iceRnd(.5, .9)).toFixed(2) + 's;animation-delay:-' + iceRnd(0, 8).toFixed(2) + 's"></i>';
    }
    h += '</div>';
  });
  return h + '</div>';
}

/* ---------- C · binanın işi ---------- */
function iceIsler(k) {
  const L = [], now = Date.now();
  try {
    if (S.up && S.up[k] > now) L.push({ e: '🔨', ad: kkL('Yapım Sv ', 'Building Lv ') + ((S.lv[k] || 0) + 1), R: (S.up[k] - now) / 1000, key: 'b:' + k });
    for (const x in (S.up || {})) {
      if (x === k || !D[x] || D[x].req !== k || !(S.up[x] > now)) continue;
      L.push({ e: k === 'univ' ? '📜' : '🛡️', ad: kkT(D[x].n) + kkL(' Sv ', ' Lv ') + ((S.lv[x] || 0) + 1), R: (S.up[x] - now) / 1000, key: 'b:' + x });
    }
    const tr = function (u, e) { const q = S.tr && S.tr[u]; if (!q) return; const is = typeof hzcIs === 'function' ? hzcIs('t:' + u) : null; L.push({ e: e, ad: (U[u] ? kkT(U[u].n) : kkL('Keşifçi', 'Scout')) + ' ×' + fmt(q.n), R: is ? is.R : Math.max(0, (q.e - now) / 1000), key: 't:' + u }); };
    if (U[k]) tr(k, '⚔️');
    if (k === 'trader') tr('sc', '🕵️');
    if (k === 'revir' && typeof revirToplam === 'function' && revirToplam() > 0) L.push({ e: '🩹', ad: fmt(revirToplam()) + kkL(' yaralı', ' wounded'), R: typeof revirKalanSn === 'function' ? revirKalanSn() : 0, key: '' });
  } catch (e) { }
  return L.slice(0, 3);
}
function iceIsHtml(L) {
  return L.map(function (j, i) {
    return '<div class="iceIr" data-i="' + i + '"><span class="iceIe">' + j.e + '</span><span class="iceIa">' + kkEsc(j.ad) + '<small></small></span>' + (j.key && typeof hzcBtnHtml === 'function' ? hzcBtnHtml(j.key) : '') + '</div>';
  }).join('');
}
const ICE_ISK = '<svg viewBox="0 0 100 130" aria-hidden="true"><g fill="none" stroke="#6b4423" stroke-width="5" stroke-linecap="round"><path d="M12 128V8M88 128V8M50 128V20"/></g><g fill="none" stroke="#8a5a2b" stroke-width="7"><path d="M6 44H94M6 86H94"/></g><g fill="none" stroke="#7a4e25" stroke-width="3"><path d="M12 86L50 44L88 86M12 128L50 86L88 128"/></g><g fill="#c7a46a" stroke="#6b4423" stroke-width="1.5"><rect x="4" y="38" width="92" height="7" rx="2"/><rect x="4" y="80" width="92" height="7" rx="2"/></g></svg><i>🔨</i>';

/* ---------- D · toplanacak eşyalar ---------- */
function iceTopD() { const h = icHaz(); if (!h.d || typeof h.d !== 'object') h.d = {}; return h.d; }
function iceTopKalan(k) { return Math.max(0, (iceTopD()[k] || 0) - Date.now()); }
function iceTopMiktar(r) { let p = 0; try { p = prod(S.lv)[r] || 0; } catch (e) { } return Math.max(50, Math.round(Math.max(0, p) * 60 * ICE_TOP_DK)); }
function iceTopYazi(k) { const T = ICE[k].top, kal = iceTopKalan(k); return kal > 0 ? T[3] + ' ' + tm(kal / 1000) : T[3] + ' ' + kkL('Topla +', 'Collect +') + fmt(iceTopMiktar(T[2])); }
function iceTopla(k, b) {
  const T = ICE[k].top, kal = iceTopKalan(k);
  if (kal > 0) return toast(T[3] + ' ' + iceL(T[4]) + kkL(' ' + tm(kal / 1000) + ' sonra yeniden dolar', ' refill in ' + tm(kal / 1000)));
  const n = iceTopMiktar(T[2]); S[T[2]] = (S[T[2]] || 0) + n; iceTopD()[k] = Date.now() + ICE_TOP_SA * 3600e3;
  toast(T[3] + ' ' + iceL(T[4]) + ': +' + fmt(n));
  try { sfx('coin'); } catch (e) { }
  icePar(b, '+' + fmt(n) + ' ' + T[3]);
  save(); render(); iceYaz(k);
}
function icePar(b, t) {
  if (!b) return; const sah = document.querySelector('#icM .icSah'); if (!sah) return;
  const p = document.createElement('div'); p.className = 'icPar'; p.style.left = b.style.left; p.style.top = b.style.top; p.textContent = t; sah.appendChild(p);
  setTimeout(function () { p.remove(); }, 1500);
}

/* ---------- B · konuşan görevli ---------- */
function iceGit(f) { icCik(false, function () { try { f(); } catch (e) { } }); }
function iceSekme(s) { return function () { iceGit(function () { const tb = document.querySelector('#tabs .tab[data-t="' + s + '"]') || document.querySelector('.tab[data-t="' + s + '"]'); if (tb && !tb.classList.contains('kkGizli')) tb.click(); }); }; }
function iceHarita() { iceGit(function () { if (typeof mapAc === 'function') mapAc(); }); }
function iceBina(k) { return function () { if (typeof binaDetayAc === 'function') binaDetayAc(k); }; }
// bağlamlı sözler: krallığın şu anki durumundan
function iceSoz(k) {
  const L = [], now = Date.now(), Y = function (t, e, b, f) { L.push({ t: kkL(t, e), b: b, f: f }); };
  try {
    const lv = S.lv[k] || 0, up = S.up && S.up[k] > now, p = prod(S.lv);
    if (up) Y('İskele kuruldu, yapım ' + tm((S.up[k] - now) / 1000) + ' sonra biter.', 'The scaffold is up, building ends in ' + tm((S.up[k] - now) / 1000) + '.');
    if (U[k]) {
      const n = S.ar[k] || 0, q = S.tr && S.tr[k], ad = iceAd(k);
      if (q) Y(fmt(q.n) + ' ' + ad + ' eğitimde, hepsi ' + tm(iceIsler(k).filter(function (j) { return j.key === 't:' + k; }).map(function (j) { return j.R; })[0] || 0) + ' sonra hazır.', fmt(q.n) + ' ' + ad + ' in training, all ready in ' + tm(iceIsler(k).filter(function (j) { return j.key === 't:' + k; }).map(function (j) { return j.R; })[0] || 0) + '.');
      if (n > 0) Y('Komutanım, ' + fmt(n) + ' ' + ad + ' hazır. Sefere çıkalım mı?', 'Commander, ' + fmt(n) + ' ' + ad + ' are ready. Shall we march?', ['🗺️', 'Harita', 'Map'], iceHarita);
      else if (!q) Y('Kışla bomboş. Asker eğitelim mi?', 'The barracks are empty. Shall we train?', ['⚔️', 'Eğit', 'Train'], iceBina(k));
    } else if (k === 'univ') {
      const j = iceIsler(k).filter(function (x) { return x.e === '📜'; })[0];
      if (j) Y('"' + j.ad + '" üzerinde çalışıyoruz, ' + tm(j.R) + ' kaldı.', 'We are working on "' + j.ad + '", ' + tm(j.R) + ' left.');
      else Y('Araştırma masası boş. Yeni bir konu seçelim mi?', 'The research desk is empty. Shall we pick a topic?', ['📜', 'Araştırma', 'Research'], iceSekme('r'));
    } else if (k === 'trader') {
      const R = [['w', '🪵', 'odun', 'wood'], ['s', '🪨', 'taş', 'stone'], ['f', '🍞', 'yemek', 'food'], ['i', '⛓️', 'demir', 'iron']].sort(function (a, b) { return (S[b[0]] || 0) - (S[a[0]] || 0); })[0];
      Y('Ambarda en çok ' + R[2] + ' var (' + R[1] + ' ' + fmt(S[R[0]] || 0) + '). Takas için iyi gün.', 'Most of your stock is ' + R[3] + ' (' + R[1] + ' ' + fmt(S[R[0]] || 0) + '). A good day to trade.', ['⚖️', 'Takas', 'Trade'], iceSekme('t'));
    } else if (k === 'store' || k === 'wall') {
      const c = cap(S.lv), R = [['w', '🪵', 'Odun', 'Wood'], ['s', '🪨', 'Taş', 'Stone'], ['f', '🍞', 'Yemek', 'Food'], ['a', '💧', 'Su', 'Water'], ['i', '⛓️', 'Demir', 'Iron']].map(function (r) { return r.concat([Math.round((S[r[0]] || 0) / c * 100)]); }).sort(function (a, b) { return b[4] - a[4]; })[0];
      if (k === 'store') Y(R[1] + ' ' + R[2] + ' deposu %' + Math.min(100, R[4]) + ' dolu.' + (R[4] >= 90 ? ' Depoyu büyütmeliyiz.' : ''), R[1] + ' ' + R[3] + ' store is ' + Math.min(100, R[4]) + '% full.' + (R[4] >= 90 ? ' We should expand.' : ''), R[4] >= 90 ? ['👑', 'Yükselt', 'Upgrade'] : null, iceBina(k));
    } else if (k === 'farm') {
      const u = upk(), net = (p.f || 0) - u.f;
      if (net < 0) Y('Ambar boşalıyor: saatte ' + fmt(-net * 3600) + ' yemek eksiliyor, ' + tm((S.f || 0) / -net) + ' sonra biter.', 'The granary is emptying: ' + fmt(-net * 3600) + ' food lost per hour, gone in ' + tm((S.f || 0) / -net) + '.', ['👑', 'Yükselt', 'Upgrade'], iceBina(k));
      else Y('Hasat iyi: saatte +' + fmt(net * 3600) + ' yemek artıyor.', 'Good harvest: +' + fmt(net * 3600) + ' food per hour.');
    } else if (k === 'ev') {
      const h = happy(); Y('Halkın mutluluğu %' + h + '.' + (h < 60 ? ' Kuyu ve çiftlik halkı sevindirir.' : ' Herkes halinden memnun.'), 'Happiness is ' + h + '%.' + (h < 60 ? ' Wells and farms cheer people up.' : ' Everyone is content.'));
    } else if (k === 'iron') Y('Saatte ' + fmt((p.i || 0) * 3600) + ' demir döküyoruz.', 'We cast ' + fmt((p.i || 0) * 3600) + ' iron per hour.');
    else if (k === 'saw') Y('Saatte ' + fmt((p.w || 0) * 3600) + ' odun işliyoruz.', 'We work ' + fmt((p.w || 0) * 3600) + ' wood per hour.');
    else if (k === 'mason') Y('Saatte ' + fmt((p.s || 0) * 3600) + ' taş yontuyoruz.', 'We cut ' + fmt((p.s || 0) * 3600) + ' stone per hour.');
    else if (k === 'tower') Y('Ufukta bir hareket var… Haritaya bakalım mı?', 'Something moves on the horizon… Shall we check the map?', ['🔭', 'Harita', 'Map'], iceHarita);
    else if (k === 'vergi' && typeof hznGuncel === 'function') { const g = Math.floor(hznGuncel()); Y('Kasada ' + fmt(g) + ' altın birikti.', fmt(g) + ' gold has piled up in the vault.', g >= 1 ? ['🪙', 'Topla', 'Collect'] : null, function () { const b = document.querySelector('#icM .icN[data-n="0"]'); icVergi(b); }); }
    else if (k === 'revir' && typeof revirToplam === 'function') { const n = revirToplam(); if (n > 0) Y(fmt(n) + ' yaralı tedavide, ' + tm(typeof revirKalanSn === 'function' ? revirKalanSn() : 0) + ' sonra hepsi ayağa kalkar.', fmt(n) + ' wounded in care, all back on their feet in ' + tm(typeof revirKalanSn === 'function' ? revirKalanSn() : 0) + '.'); else Y('Bütün yataklar boş, şükür.', 'All beds are empty, thankfully.'); }
    else if (k === 'main') { if (icHazKalan() <= 0) Y('Hazine sandığı doldu, açmayı unutmayın!', 'The treasury chest is full, do not forget to open it!'); }
    if (!up) { const bt = document.getElementById('bt-' + k); if (bt && !bt.disabled && !L.some(function (x) { return x.b; })) Y('Ustalar hazır, binayı Sv ' + (lv + 1) + '’e yükseltebiliriz.', 'The builders are ready to raise it to Lv ' + (lv + 1) + '.', ['👑', 'Yükselt', 'Upgrade'], iceBina(k)); }
  } catch (e) { }
  (ICE_LAF[k] || []).forEach(function (x) { L.push({ t: kkL(x[0], x[1]) }); });
  return L;
}
let _iceSozI = 0, _iceSozT = 0, _iceSoz = null;
function iceKonus(k, i) {
  const E = ICE[k], m = document.getElementById('icM'); if (!E || !E.gor || !m) return;
  const L = iceSoz(k); if (!L.length) return; const s = L[((i % L.length) + L.length) % L.length]; _iceSoz = s;
  const bl = m.querySelector('.iceBal'); if (!bl) return;
  bl.innerHTML = '<b>' + kkEsc(iceL(E.gor[2])) + '</b>' + kkEsc(s.t) + (s.b && s.f ? '<button type="button" class="iceBb">' + s.b[0] + ' ' + kkL(s.b[1], s.b[2]) + '</button>' : '');
  bl.classList.remove('on'); void bl.offsetWidth; bl.style.setProperty('--dx', '0px'); bl.classList.add('on'); iceSigdir(m, bl);
  clearTimeout(_iceSozT); _iceSozT = setTimeout(function () { bl.classList.remove('on'); }, 7000);
}

// 17.292 (Erdal): balon söyleyenin yanında kalır, sahneyle birlikte kayar. Yalnız açıldığı anda ekrana sığacak kadar yana kaydırılır (kart da içeriği değişince).
function iceSigdir(m, el) {
  m = m || document.getElementById('icM'); if (!m || !el || el.hidden) return; const W = m.clientWidth || window.innerWidth;
  const o = parseFloat(el.style.getPropertyValue('--dx')) || 0, r = el.getBoundingClientRect(), w = el.offsetWidth, c = (r.left + r.right) / 2 - o, l = c - w / 2, rr = c + w / 2;
  const dx = l < 8 ? 8 - l : rr > W - 8 ? Math.max(8 - l, W - 8 - rr) : 0;
  el.style.setProperty('--dx', dx.toFixed(1) + 'px');
}

/* ---------- çizim ---------- */
function iceCiz(k, sah, D0) {
  const E = ICE[k]; iceStil(); if (!E) return;
  const im = sah.querySelector('img'); if (im) im.insertAdjacentHTML('afterend', iceFxHtml(k, D0));
  const W = D0.w, H = D0.h; let h = '';
  if (E.isk) h += '<div class="iceIsk" style="left:' + iceYuz(E.isk[0], W) + ';top:' + iceYuz(E.isk[1], H) + '" hidden>' + ICE_ISK + '</div>';
  if (E.top) h += '<button type="button" class="icN iceT" style="left:' + iceYuz(E.top[0], W) + ';top:' + iceYuz(E.top[1], H) + '"><i></i><span></span></button>';
  if (E.gor) h += '<button type="button" class="iceG" style="left:' + iceYuz(E.gor[0], W) + ';top:' + iceYuz(E.gor[1], H) + '" aria-label="' + kkEsc(iceL(E.gor[2])) + '"><span>💬</span></button><div class="iceBal" style="left:' + iceYuz(E.gor[0], W) + ';top:' + iceYuz(E.gor[1] - 40, H) + '"></div>';
  if (E.is) h += '<div class="iceIs" style="left:' + iceYuz(E.is[0], W) + ';top:' + iceYuz(E.is[1], H) + '" hidden></div>';
  sah.insertAdjacentHTML('beforeend', h);
  _iceSozI = 0;
}
// saniyede bir: iş kartı, iskele, toplanacak eşya
function iceYaz(k, m) {
  m = m || document.getElementById('icM'); const E = ICE[k]; if (!E || !m) return;
  const ik = m.querySelector('.iceIs');
  if (ik) {
    const L = iceIsler(k), imza = L.map(function (j) { return j.key + j.ad; }).join('|');
    if (ik._i !== imza) { ik._i = imza; ik.innerHTML = iceIsHtml(L); ik._L = L; ik.hidden = !L.length; ik.style.setProperty('--dx', '0px'); iceSigdir(m, ik); }
    if (ik.hidden !== !L.length) { ik.hidden = !L.length; ik._i = ''; }
    L.forEach(function (j, i) {
      const r = ik.querySelector('.iceIr[data-i="' + i + '"]'); if (!r) return;
      const sm = r.querySelector('small'), t = ' · ' + tm(Math.max(0, j.R)); if (sm.textContent !== t) sm.textContent = t;
      const hb = r.querySelector('button[data-hzc]'); if (hb && typeof hzcBtnYaz === 'function') hzcBtnYaz(hb, j.key);
    });
  }
  const isk = m.querySelector('.iceIsk'); if (isk) { const v = !!(S.up && S.up[k] > Date.now()); if (isk.hidden === v) { isk.hidden = !v; iceSesInsaat(v); } }
  const tb = m.querySelector('.iceT');
  if (tb && E.top) { const t = iceTopYazi(k), sp = tb.querySelector('span'); if (sp.textContent !== t) sp.textContent = t; tb.setAttribute('aria-label', iceL(E.top[4]) + ': ' + t); tb.classList.toggle('haz', iceTopKalan(k) <= 0); }
}
function iceAcildi(k) {
  iceSesBasla(k);
  // girişte görevli bir kez kendiliğinden konuşur (bağlamlı söz varsa)
  const E = ICE[k]; if (!E || !E.gor) return;
  setTimeout(function () { if (icAcikMi() && _icAcik === k) iceKonus(k, _iceSozI++); }, 900);
}
function iceKapandi() { iceSesDur(); clearTimeout(_iceSozT); }
// tıklamalar (icmekan.js tıklama dinleyicisinden önce)
function iceTik(e) {
  const k = _icAcik; if (!k) return false;
  const bb = e.target.closest('.iceBb'); if (bb) { const s = _iceSoz; if (s && s.f) { try { sfx('tap'); } catch (x) { } s.f(); } return true; }
  const g = e.target.closest('.iceG,.iceBal'); if (g) { try { sfx('tap'); } catch (x) { } iceKonus(k, _iceSozI++); return true; }
  const t = e.target.closest('.iceT'); if (t) { iceTopla(k, t); return true; }
  const r = e.target.closest('.iceIr'); if (r) { const ik = r.closest('.iceIs'), j = ik && ik._L && ik._L[+r.dataset.i]; try { sfx('tap'); } catch (x) { } if (j && j.key && j.key.slice(0, 2) === 'b:' && D[j.key.slice(2)] && D[j.key.slice(2)].req === 'univ') iceSekme('r')(); else if (typeof binaDetayAc === 'function') binaDetayAc(k === 'trader' && j && j.key === 't:sc' ? 'trader' : k); return true; }
  return false;
}

/* ---------- H · ortam sesi ---------- */
let _iceSes = null, _iceGur = null;
function iceSesAcik() { try { return sesOn() && kAyar.icSes !== false && !document.hidden; } catch (e) { return false; } }
function iceGurultu(a) {
  if (_iceGur && _iceGur.sampleRate === a.sampleRate) return _iceGur;
  const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let br = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; br = (br + .02 * w) / 1.02; d[i] = i % 2 ? w * .6 : br * 3.5 * .4 + w * .4; }
  return (_iceGur = b);
}
// sürekli gürültü katmanı: süzgeç + kazanç (+ yavaş dalgalanma)
function iceSurekli(S0, tip, f, q, v, lfo) {
  const a = S0.a, src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  src.buffer = iceGurultu(a); src.loop = true; fl.type = tip; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v;
  src.connect(fl); fl.connect(g); g.connect(S0.out); src.start();
  S0.dur.push(function () { try { src.stop(); } catch (e) { } });
  if (lfo) { const o = a.createOscillator(), lg = a.createGain(); o.frequency.value = lfo[0]; lg.gain.value = lfo[1]; o.connect(lg); lg.connect(lfo[2] === 'f' ? fl.frequency : g.gain); o.start(); S0.dur.push(function () { try { o.stop(); } catch (e) { } }); }
}
// kısa gürültü patlaması
function icePat(S0, t, tip, f, q, v, d) {
  const a = S0.a, src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  src.buffer = iceGurultu(a); fl.type = tip; fl.frequency.value = f; fl.Q.value = q;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  src.connect(fl); fl.connect(g); g.connect(S0.out); src.start(t, Math.random() * 1.5); src.stop(t + d + .05);
}
// kısa ton (çınlama, gıdaklama, fokurtu)
function iceTon(S0, t, tip, f1, f2, v, d) {
  const a = S0.a, o = a.createOscillator(), g = a.createGain(); o.type = tip; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .8);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(S0.out); o.start(t); o.stop(t + d + .05);
}
// ara ara çalan olay
function iceAra(S0, min, max, f) {
  let tm0 = 0; const dn = function () { if (!_iceSes || _iceSes !== S0) return; try { f(S0, S0.a.currentTime + .03); } catch (e) { } tm0 = setTimeout(dn, iceRnd(min, max) * 1000); };
  tm0 = setTimeout(dn, iceRnd(.2, min) * 1000); S0.dur.push(function () { clearTimeout(tm0); });
}
const ICE_SES = {
  ocak: function (S0) { iceSurekli(S0, 'bandpass', 700, .6, .035); iceAra(S0, .08, .35, function (s, t) { icePat(s, t, 'highpass', 1800, .7, iceRnd(.04, .12), .03); }); },
  kalabalik: function (S0) { iceSurekli(S0, 'bandpass', 420, 1.2, .07, [.23, .03]); iceSurekli(S0, 'bandpass', 900, 2, .025, [.37, .012]); },
  ruzgar: function (S0) { iceSurekli(S0, 'lowpass', 420, 1.5, .09, [.09, 260, 'f']); },
  sayfa: function (S0) { iceSurekli(S0, 'lowpass', 300, .5, .02); iceAra(S0, 4, 9, function (s, t) { icePat(s, t, 'bandpass', 2600, .8, .05, .32); }); },
  cekic: function (S0) { iceAra(S0, 1.2, 2.6, function (s, t) { const n = Math.random() < .4 ? 2 : 1; for (let i = 0; i < n; i++) { iceTon(s, t + i * .32, 'sine', 1720, 0, .06, .35); iceTon(s, t + i * .32, 'sine', 2630, 0, .03, .22); icePat(s, t + i * .32, 'highpass', 2500, .7, .06, .04); } }); },
  kilic: function (S0) { iceAra(S0, .7, 2.4, function (s, t) { iceTon(s, t, 'sine', iceRnd(2100, 2500), 0, .045, .28); iceTon(s, t, 'triangle', iceRnd(3000, 3400), 0, .02, .18); icePat(s, t, 'highpass', 3000, .7, .05, .03); }); },
  testere: function (S0) { iceAra(S0, 2.5, 5, function (s, t) { for (let i = 0; i < 4; i++) icePat(s, t + i * .42, 'bandpass', i % 2 ? 2300 : 1900, 2.5, .08, .36); }); },
  keski: function (S0) { iceAra(S0, .45, 1.3, function (s, t) { icePat(s, t, 'highpass', 2200, .8, .08, .025); iceTon(s, t, 'sine', 1500, 0, .025, .09); }); },
  at: function (S0) { iceSurekli(S0, 'lowpass', 900, .5, .018); iceAra(S0, 5, 12, function (s, t) { if (Math.random() < .5) icePat(s, t, 'lowpass', 420, 1, .12, .5); else for (let i = 0; i < 3; i++) iceTon(s, t + i * .18, 'sine', 190, 90, .07, .09); }); },
  tavuk: function (S0) { iceAra(S0, 2, 6, function (s, t) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) iceTon(s, t + i * .13, 'square', iceRnd(620, 760), iceRnd(820, 980), .012, .07); }); },
  kazan: function (S0) { iceAra(S0, .12, .55, function (s, t) { iceTon(s, t, 'sine', iceRnd(180, 320), iceRnd(450, 700), .035, .07); }); },
  buyu: function (S0) { const a = S0.a; [110, 165.3, 220.6].forEach(function (f, i) { const o = a.createOscillator(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = .012 / (i + 1); l.frequency.value = .2 + i * .13; lg.gain.value = .006 / (i + 1); l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(S0.out); o.start(); l.start(); S0.dur.push(function () { try { o.stop(); l.stop(); } catch (e) { } }); }); iceAra(S0, 3, 7, function (s, t) { iceTon(s, t, 'sine', iceRnd(1300, 1900), 0, .015, 1.2); }); },
  para: function (S0) { iceAra(S0, 3, 8, function (s, t) { const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) iceTon(s, t + i * iceRnd(.06, .14), 'sine', iceRnd(2900, 3900), 0, .025, .16); }); },
  kus: function (S0) { iceAra(S0, 3, 8, function (s, t) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) iceTon(s, t + i * .15, 'sine', iceRnd(2800, 3400), iceRnd(3800, 4600), .012, .09); }); },
  ok: function (S0) { iceAra(S0, 3, 7, function (s, t) { icePat(s, t, 'bandpass', 1400, 1.2, .03, .25); iceTon(s, t + .28, 'sine', 160, 70, .08, .12); }); },
  insaat: function (S0) { iceAra(S0, .8, 1.7, function (s, t) { iceTon(s, t, 'sine', 320, 120, .07, .12); icePat(s, t, 'bandpass', 900, 1, .05, .06); }); }
};
function iceSesBasla(k) {
  iceSesDur(); const E = ICE[k]; if (!E || !E.ses || !iceSesAcik()) return;
  let a = null; try { a = ac(); } catch (e) { } if (!a) return; if (a.state === 'suspended') try { a.resume(); } catch (e) { }
  const out = a.createGain(), v = .8 * (kAyar.sesVol == null ? 1 : kAyar.sesVol); out.gain.setValueAtTime(.0001, a.currentTime); out.gain.linearRampToValueAtTime(v, a.currentTime + 1.2); out.connect(a.destination);
  const S0 = { a: a, out: out, dur: [], k: k }; _iceSes = S0;
  E.ses.forEach(function (s) { try { if (ICE_SES[s]) ICE_SES[s](S0); } catch (e) { } });
  if (S.up && S.up[k] > Date.now()) iceSesInsaat(true);
}
function iceSesInsaat(v) {
  const S0 = _iceSes; if (!S0) return;
  if (v && !S0.ins) { const d0 = S0.dur.length; ICE_SES.insaat(S0); S0.ins = S0.dur.slice(d0); }
  else if (!v && S0.ins) { S0.ins.forEach(function (f) { try { f(); } catch (e) { } }); S0.ins = null; }
}
function iceSesDur() {
  const S0 = _iceSes; if (!S0) return; _iceSes = null;
  try { const t = S0.a.currentTime; S0.out.gain.cancelScheduledValues(t); S0.out.gain.setTargetAtTime(.0001, t, .15); } catch (e) { }
  setTimeout(function () { S0.dur.forEach(function (f) { try { f(); } catch (e) { } }); try { S0.out.disconnect(); } catch (e) { } }, 500);
}
document.addEventListener('visibilitychange', function () { try { if (!icAcikMi()) return; if (document.hidden) iceSesDur(); else iceSesBasla(_icAcik); } catch (e) { } });
// Ayarlar: "İç mekân sesi" (müzik satırının altına)
(function () {
  const kur = function () {
    if (document.getElementById('ayIcSes')) return; const am = document.getElementById('ayMus'), lb = am && am.closest('label'); if (!lb) return;
    const l = document.createElement('label'); l.className = 'kch'; l.innerHTML = '<input type="checkbox" id="ayIcSes"> <span></span>'; lb.after(l);
    const c = l.querySelector('input'); l.querySelector('span').textContent = kkL('İç mekân sesi (bina içleri)', 'Interior sounds (inside buildings)');
    c.checked = kAyar.icSes !== false;
    c.onchange = function () { kAyar.icSes = c.checked; try { kSak(); } catch (e) { } try { if (icAcikMi()) { if (c.checked) iceSesBasla(_icAcik); else iceSesDur(); } } catch (e) { } };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else setTimeout(kur, 0);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#ayarBtn')) setTimeout(function () { kur(); const c = document.getElementById('ayIcSes'); if (c) c.checked = kAyar.icSes !== false; }, 0); }, true);
})();

/* ---------- görünüm ---------- */
function iceStil() {
  if (document.getElementById('iceSt')) return;
  const st = document.createElement('style'); st.id = 'iceSt';
  st.textContent =
    '#icM .iceFxK{position:absolute;inset:0;pointer-events:none;overflow:hidden}' +
    '#icM .iceP{position:absolute;width:0;height:0}#icM .iceP i{position:absolute;left:0;top:0;border-radius:50%}' +
    '#icM .ice-kiv i{width:3px;height:3px;background:#ffd27a;box-shadow:0 0 5px 2px rgba(255,150,40,.8);animation:iceKiv 1.2s ease-out infinite}' +
    '#icM .ice-bkiv i{width:3px;height:3px;background:#cfeaff;box-shadow:0 0 6px 2px rgba(120,190,255,.85);animation:iceKiv 2.4s ease-out infinite}' +
    '#icM .ice-tal i,#icM .ice-tas i{width:4px;height:3px;border-radius:1px;background:#e2c58c;animation:iceDus 1.4s ease-in infinite}#icM .ice-tas i{background:#d9d4c8}' +
    '@keyframes iceKiv{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--x),var(--y));opacity:0}}' +
    '@keyframes iceDus{0%{transform:translate(0,0) rotate(0);opacity:.95}100%{transform:translate(var(--x),var(--y)) rotate(200deg);opacity:0}}' +
    '#icM .ice-dum i,#icM .ice-buh i{width:70px;height:70px;margin:-35px 0 0 -35px;background:radial-gradient(circle,rgba(150,140,130,.42),rgba(150,140,130,0) 68%);animation:iceDum 5.6s ease-out infinite}' +
    '#icM .ice-buh i{background:radial-gradient(circle,rgba(200,255,190,.38),rgba(200,255,200,0) 68%);animation-duration:4.2s}' +
    '@keyframes iceDum{0%{transform:translate(0,0) scale(.5);opacity:0}20%{opacity:1}100%{transform:translate(var(--x),-170px) scale(1.9);opacity:0}}' +
    '#icM .iceToz{position:absolute}#icM .iceToz i{position:absolute;width:3px;height:3px;border-radius:50%;background:rgba(255,240,200,.75);box-shadow:0 0 4px rgba(255,235,180,.7);animation:iceToz 9s ease-in-out infinite alternate}' +
    '@keyframes iceToz{0%{transform:translate(0,0);opacity:.15}50%{opacity:.75}100%{transform:translate(var(--x),var(--y));opacity:.2}}' +
    '#icM .iceIsil{position:absolute;width:44%;height:20%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(140,210,255,.28),rgba(120,190,255,.08) 55%,rgba(120,190,255,0) 70%);mix-blend-mode:screen;animation:iceIsil 3.2s ease-in-out infinite alternate}' +
    '@keyframes iceIsil{0%{opacity:.35}100%{opacity:1}}' +
    '#icM .icePen{position:absolute;overflow:hidden;border-radius:4px}#icM .icePenG{position:absolute;inset:0;background:rgba(14,24,60,.62);mix-blend-mode:multiply;opacity:0;transition:opacity 1s}#icM.icGece .icePenG{opacity:1}' +
    '#icM .icePen i{position:absolute;top:0;height:100%;width:6px;animation:iceKarA 6s linear infinite}#icM .icePen i:before{content:"";position:absolute;left:0;top:0;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 3px #fff}' +
    '#icM .icePen i.iceYag:before{width:1.5px;height:14px;border-radius:1px;background:rgba(210,225,255,.75);box-shadow:none;transform:rotate(12deg)}' +
    '@keyframes iceKarA{0%{transform:translate(0,-100%)}100%{transform:translate(10px,100%)}}' +
    '#icM .iceIsk{position:absolute;width:14%;transform:translate(-50%,-100%);pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.55))}#icM .iceIsk svg{display:block;width:100%}' +
    '#icM .iceIsk i{position:absolute;left:58%;top:2%;font-size:26px;font-style:normal;transform-origin:80% 80%;animation:iceCek .7s ease-in-out infinite}' +
    '@keyframes iceCek{0%,100%{transform:rotate(-30deg)}50%{transform:rotate(20deg)}}' +
    '#icM button.iceG{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;width:38px;height:38px;min-width:0;min-height:0;padding:0;margin:0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid rgba(246,234,208,.9);background:rgba(30,19,10,.72);box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer;font:18px/1 system-ui;-webkit-tap-highlight-color:transparent}' +
    '#icM .iceG span{display:block;animation:iceGs 2.6s ease-in-out infinite}@keyframes iceGs{0%,80%,100%{transform:translateY(0)}88%{transform:translateY(-4px)}}#icM button.iceG:active{transform:translate(-50%,-50%) scale(.9)}' +
    '#icM .iceBal{position:absolute;z-index:3;transform:translate(calc(-50% + var(--dx,0px)),-100%) scale(.85);opacity:0;pointer-events:none;width:max-content;max-width:min(230px,62vw);padding:8px 11px;border-radius:14px;background:#f6ead0;color:#3a2614;font:700 13px/1.3 Nunito,system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.55);transition:opacity .25s,transform .25s;text-align:left}' +
    '#icM .iceBal.on{opacity:1;transform:translate(calc(-50% + var(--dx,0px)),-100%) scale(1);pointer-events:auto}#icM .iceBal:after{content:"";position:absolute;left:calc(50% - var(--dx,0px));bottom:-9px;margin-left:-9px;border:9px solid transparent;border-top-color:#f6ead0;border-bottom:0}' +
    '#icM .iceBal b{display:block;font-size:11px;color:#8a4a12;text-transform:uppercase;letter-spacing:.03em;margin-bottom:2px}' +
    '#icM .iceBb{display:block;margin:7px 0 0;padding:5px 10px;border-radius:9px;border:0;background:#d9b25c;color:#2a1d13;font:900 12px system-ui;cursor:pointer}' +
    '#icM .iceIs{position:absolute;z-index:2;transform:translate(calc(-50% + var(--dx,0px)),-50%);display:grid;gap:4px;width:max-content;max-width:min(300px,86vw);padding:6px 8px;border-radius:12px;background:rgba(30,19,10,.88);border:1px solid rgba(217,178,92,.8);box-shadow:0 3px 10px rgba(0,0,0,.5);color:#f6ead0;font:800 12px/1.25 Nunito,system-ui,sans-serif}' +
    '#icM .iceIs[hidden],#icM .iceIsk[hidden]{display:none}#icM .iceIr{display:flex;align-items:center;gap:6px;cursor:pointer}#icM .iceIe{font-size:16px}#icM .iceIa{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#icM .iceIa small{color:#e9c97a;font-weight:800;white-space:nowrap}' +
    '#icM .iceIs .hzc{padding:2px 7px;min-height:0;min-width:0;margin:0;font-size:11px;line-height:1.2;display:inline-flex;align-items:center;gap:3px;flex:none}#icM .iceIs .hzc[hidden]{display:none}#icM .iceIs .hzci{width:16px;height:16px}' +
    '@media (prefers-reduced-motion:reduce){#icM .iceIsil,#icM .iceIsk i,#icM .iceG span{animation:none}}html.kkGucDusuk #icM .iceIsil,html.kkGucDusuk #icM .iceIsk i,html.kkGucDusuk #icM .iceG span{animation:none}';
  document.head.appendChild(st);
}
