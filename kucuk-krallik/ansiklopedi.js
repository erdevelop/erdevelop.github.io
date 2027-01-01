/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ansiklopedi (17.287)
   Erdal: "oyuna bir ansiklopedi ekleyelim, solda mini resim sağda ad ve açıklama, oyundaki her şey".
   Tam ekran, aranabilir liste. Her satır: solda küçük resim (resmi yoksa emoji), sağda ad, durum satırı ve açıklama.
   Ad/açıklama buyut.js'deki kkBuyutBilgi'den gelir (resme dokununca açılan büyük pencereyle aynı metin); buyut'un tanımadığı
   türler (harika, kale görünümü, müze eseri, olay, destan, liman, tuzak, çağ) için ansBilgi() burada; buyut da bunu yedek olarak kullanır.
   Her şey baştan açık görünür (kilitli değil); sende olmayanlar durum satırında "Henüz sende değil" der.
   Açılış: Krallık menüsü (hud.js 'f:ansAc'), Ayarlar kartı, Kılavuz'un başındaki bağlantı.
   Yeni bir şey eklenince ANS_KAT'a satırını ekle. Ana oyun betiğinden ÖNCE yüklenir; ansInit icerikInit içinden çağrılır. */

function ansL(a) { return a ? kkL(a[0], a[1]) : ''; }
function ansDuz(h) { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
function ansBul(L, id) { for (let i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
const ANS_KAY_AD = { w: ['Odun', 'Wood'], s: ['Taş', 'Stone'], f: ['Yemek', 'Food'], a: ['Su', 'Water'], i: ['Demir', 'Iron'], g: ['Altın', 'Gold'] };
function ansBedel(c) { if (!c) return ''; return Object.keys(c).map(function (r) { return (typeof fmt === 'function' ? fmt(c[r]) : c[r]) + ' ' + ansL(ANS_KAY_AD[r]).toLowerCase(); }).join(', '); }
function ansCagAd(n) { return typeof CY_AD !== 'undefined' && CY_AD[n - 1] ? ansL(CY_AD[n - 1]) : String(n); }

// 17.401: ana binayla büyüyen kale kademelerinin açıklamaları (kale.js KL_KAD ile aynı sırada)
const ANS_KAD = [
  ['Krallığının başladığı yer: sazdan çatılı minik bir kulübe, önünde yanan bir ateş.', 'Where your kingdom begins: a tiny thatched cabin with a fire burning in front.'],
  ['Taş temelli ahşap bir uzun ev ve yanında küçük bir gözcü kulesi.', 'A timber longhouse on a stone footing, with a small lookout post beside it.'],
  ['İki katlı konak, ahşap kulesi ve çevresini saran kazık çit.', 'A two-storey manor with a wooden tower, ringed by a palisade.'],
  ['İlk taş kule: yanında ahşap salon, önünde kapılı alçak duvar.', 'The first stone tower, with a timber hall and a low gated wall.'],
  ['Üç katlı taş kale ve avluyu çepeçevre saran sur.', 'A three-storey stone keep inside a full curtain wall.'],
  ['Daha yüksek bir kale, köşe kuleli surlar ve avluda küçük bir şapel.', 'A taller keep, walls with corner towers and a small chapel in the yard.'],
  ['Dört köşe kulesi, büyük salonlar ve çift kuleli kapı.', 'Four corner towers, great halls and a twin-towered gatehouse.'],
  ['Kat kat yükselen surları ve bayraklı ana kulesiyle büyük taş kale.', 'The great stone castle, with rising walls and a bannered main tower.'],
  ['Sivri çatılı yuvarlak kuleler kalenin dört yanını korur.', 'Round towers with pointed roofs guard every side of the castle.'],
  ['Ana kuleyi saran ince kuleler ve yüksek pencereli büyük salon.', 'Slender turrets around the keep and a great hall with tall windows.'],
  ['Açık renk taştan, üç kat yükselen kraliyet kalesi ve işlemeli kapısı.', 'A royal castle of pale stone in three tiers, with a carved gatehouse.'],
  ['Kalenin son hâli: altın süslemeli çatılar, köprülerle bağlı kuleler ve göğe uzanan ana kule.', 'The final form: gold-trimmed roofs, towers joined by bridges and a main spire reaching for the sky.']
];
// kademe resminin yolu; halk verilmezse oyuncunun kendi halkı
function ansKadYol(i, halk) { return klKadYol('bina', i, halk); }
// 17.408: halk sırası, oyuncunun kendi halkı önde (seçmediyse İnsanlar)
function ansHalk() { return (typeof frkK === 'function' && frkK()) || 'insan'; }
function ansHalklar() { const b = ansHalk(); return typeof FRK === 'undefined' ? [b] : [b].concat(Object.keys(FRK).filter(function (h) { return h !== b; })); }
function ansHalkAd(h) { return typeof FRK !== 'undefined' && FRK[h] ? frkAd(h) + ' · ' : ''; }
// ana bina seviyesine göre durum; yalnız oyuncunun kendi halkında yazılır. E: eşik seviyeleri
function ansSvDurum(E, v, halk) {
  if (halk !== ansHalk()) return '';
  const l = (S.lv && S.lv.main) || 1; let su = E[0]; E.forEach(function (x) { if (l >= x) su = x; });
  return ' · ' + (v === su ? kkL('şu anki kademen', 'your current stage') : v < su ? kkL('geçtin', 'passed') : (v - l) + kkL(' seviye kaldı', v - l === 1 ? ' level to go' : ' levels to go'));
}

// buyut.js'nin tanımadığı resimler için ad/açıklama: { ad, satir, ack }
function ansBilgi(src, B) {
  let m;
  if ((m = /bina\/kale-(?:([a-z]+)-)?sv(\d+)\.webp/i.exec(src)) && typeof KL_KAD !== 'undefined') {
    const hl = m[1] && KL_HALK[m[1]], h = m[1] || 'insan', v = +m[2], E = KL_KAD.map(function (k) { return k[0]; }), i = E.indexOf(v); if (i < 0) return false;
    B.ad = ansL(hl ? hl.k[i][0] : KL_KAD[i][3]); B.satir = ansHalkAd(h) + kkL('Ana bina Sv ', 'Main building Lv ') + v + ansSvDurum(E, v, h);
    B.ack = ansL(hl ? hl.k[i][1] : ANS_KAD[i]); return true;
  }
  if ((m = /ic\/(?:k\/)?taht-([a-z]+)-(\d+)\.webp/i.exec(src)) && typeof KLI !== 'undefined' && KLI[m[1]] && KLI[m[1]][m[2]]) { // 17.408: kalenin içi
    const O = KLI[m[1]][m[2]], v = +m[2];
    B.ad = ansL(O.ad); B.satir = ansHalkAd(m[1]) + kkL('Kalenin içi · ana bina Sv ', 'Castle interior · main building Lv ') + v + ansSvDurum(KLI_KAD, v, m[1]);
    B.ack = kkL('Ana kaleye girince açılan oda. Burada seni karşılayan: ', 'The room you enter in your main castle. Who greets you here: ') + ansL(O.gor[2]) + '.';
    return true;
  }
  if ((m = /ic\/(?:k\/)?(elf|ork|buyucu)-([a-z]+)\.webp/i.exec(src)) && typeof IH_DOSYA !== 'undefined') { // 17.411: binaların içi
    const bk = Object.keys(IH_DOSYA).filter(function (x) { return IH_DOSYA[x] === m[2]; })[0]; if (!bk) return false;
    B.ad = ansL(ihAd(m[1], bk)); B.satir = ansHalkAd(m[1]) + kkL('Binanın içi', 'Building interior');
    B.ack = kkL('Bu halkın krallığında binanın içine girince açılan oda.', 'The room you see inside the building in this people\u2019s kingdom.');
    return true;
  }
  if ((m = /fraksiyon\/(?:onder|arma)-([a-z]+)\.webp/i.exec(src)) && typeof FRK !== 'undefined' && FRK[m[1]]) { // 17.408: halklar
    const h = m[1]; B.ad = frkAd(h); B.satir = kkL('Halk', 'People') + (typeof frkK === 'function' && frkK() === h ? kkL(' · senin halkın', ' · your people') : '');
    B.ack = ansL(FRK[h].m) + ' ' + frkGucler(h).map(function (x) { return x[1].charAt(0).toLocaleUpperCase(kkL('tr', 'en')) + x[1].slice(1) + ' ' + x[2]; }).join(', ') + '.';
    B.simdi = kkL('Güçler her çağda biraz büyür; yazanlar şu anki çağının değerleri.', 'Strengths grow a little with every age; these are the values for your current age.');
    return true;
  }
  if ((m = /ikon\/kl-([a-z]+)\.webp/i.exec(src)) && typeof KL !== 'undefined' && KL[m[1]]) {
    const X = KL[m[1]], v = typeof kale === 'function' && kale().a && kale().a[m[1]];
    B.ad = ansL(X.n); B.satir = kkL('Kale görünümü', 'Castle look') + ' · ' + (v ? kkL('sende var', 'owned') : kkL('Açılış: ', 'Unlock: ') + ansL(X.ac));
    B.ack = (X.d ? ansL(X.d).replace(/^./, function (c) { return c.toLocaleUpperCase(kkL('tr', 'en')); }) + ' ' + (X.m > 0 ? '+' : '−') + kkL('%', '') + Math.round(Math.abs(X.m) * 100) + kkL('', '%') + '. ' : '') +
      kkL('Kalenin haritadaki ve şehirdeki görünüşünü değiştirir; etkisi yalnız seçiliyken geçerlidir.', 'Changes how your castle looks on the map and in town; its bonus works only while it is selected.');
    return true;
  }
  if ((m = /ikon\/me-([a-z]+)\.webp/i.exec(src)) && typeof MUZE !== 'undefined') {
    for (let i = 0; i < MUZE.length; i++) for (let j = 0; j < MUZE[i].e.length; j++) if (MUZE[i].e[j][0] === m[1]) {
      const C = MUZE[i], e = C.e[j]; B.ad = kkL(e[2], e[3]); B.satir = kkL('Müze eseri · ', 'Museum piece · ') + ansL(C.n);
      if (C.sn) { B.ack = kkL('Yalnız kendi şenliğinde 100 ⭐ toplayınca kazanılır. Bütün şenlik eserleri tamamlanınca kalıcı bonus: ', 'Earned only by collecting 100 ⭐ in its own festival. All festival pieces together give a lasting bonus: ') + ansL(C.bd) + '.'; return true; }
      B.ack = kkL('Seferlerden ve keşiflerden ara sıra çıkar, Müze’de sergilenir. Koleksiyonun 4 eseri tamamlanınca kalıcı bonus: ', 'Found now and then on marches and expeditions and shown in the Museum. Completing the collection’s 4 pieces gives a lasting bonus: ') + ansL(C.bd) + '.';
      return true;
    }
  }
  if ((m = /ikon\/muz-([a-z]+)\.webp/i.exec(src)) && typeof MUZE !== 'undefined') {
    const C = ansBul(MUZE, m[1]); if (!C) return false;
    B.ad = ansL(C.n); B.satir = kkL('Müze koleksiyonu · ' + C.e.length + ' eser', 'Museum collection · ' + C.e.length + ' pieces');
    B.ack = C.e.map(function (e) { return kkL(e[2], e[3]); }).join(', ') + '. ' + kkL('Hepsi toplanınca: ', 'When all are found: ') + ansL(C.bd) + '.';
    return true;
  }
  if ((m = /ikon\/olay-([a-z]+)\.webp/i.exec(src)) && typeof OLAYLAR !== 'undefined') {
    const X = ansBul(OLAYLAR, m[1]); if (!X) return false;
    B.ad = ansL(X.b); B.satir = kkL('Köy olayı · ', 'Village event · ') + (X.s || []).map(function (s) { return ansL(s.t); }).join(' / ');
    B.ack = ansL(X.m); return true;
  }
  if ((m = /ikon\/dst-(\d)\.webp/i.exec(src)) && typeof DST !== 'undefined' && DST[+m[1]]) {
    const X = DST[+m[1]]; B.ad = ansL(X.n); B.satir = kkL('Destan seferi · düşman Sv ', 'Saga campaign · enemy Lv ') + X.tb + '+';
    B.ack = ansL(X.h) + ' ' + kkL('Bölümler: ', 'Stages: ') + X.d.map(ansL).join(', ') + '.'; return true;
  }
  if ((m = /ikon\/lim-(\d)\.webp/i.exec(src)) && typeof LMN_ADA !== 'undefined' && LMN_ADA[+m[1]]) {
    const X = LMN_ADA[+m[1]]; B.ad = ansL(X.n); B.satir = kkL('Liman adası · ', 'Harbour isle · ') + (+m[1] + 1) + '. ' + kkL('ada', 'isle');
    B.ack = kkL('Liman’dan gemiyle gidilen korsan adası. Savunanlar: ', 'A pirate isle reached by ship from the Harbour. Defenders: ') + Object.keys(X.mix || {}).map(function (k) { return typeof U !== 'undefined' && U[k] ? kkT(U[k].n) : k; }).join(', ') + kkL('. Yenince kaynak ve ganimet getirir.', '. Beat it for resources and loot.');
    return true;
  }
  if ((m = /ikon\/tzk-([a-z]+)\.webp/i.exec(src)) && typeof TZ !== 'undefined' && TZ[m[1]]) {
    const X = TZ[m[1]]; B.ad = ansL(X.n); B.satir = kkL('Tuzak · bedel: ', 'Trap · cost: ') + ansBedel(X.c);
    B.ack = kkL('Kaleye saldıran düşmanın ', 'Hits attacking enemy ') + (X.h || []).map(function (k) { return typeof U !== 'undefined' && U[k] ? kkT(U[k].n).toLocaleLowerCase(kkL('tr', 'en')) : k; }).join(kkL(' ve ', ' and ')) + kkL(' askerlerini vurur. Savunma bölümünde kurulur; kırılan tuzaklar yeniden kurulmalı.', ' soldiers. Built in the Defence section; broken traps must be rebuilt.');
    return true;
  }
  if ((m = /ikon\/won-([a-z]+)\.webp/i.exec(src)) && typeof WON !== 'undefined') {
    const w = WON.find(function (x) { return x[0] === m[1]; }); if (!w) return false;
    const l = (S.won && S.won[w[0]]) || 0;
    B.ad = kkL(w[1], w[6] || w[1]); B.satir = kkL('Harika · ', 'Wonder · ') + (l ? kkL('Seviye ', 'Level ') + l : kkL('Açılış: ', 'Opens: ') + ansCagAd(w[4])); B.ack = kkL(w[2], w[5] || w[2]);
    return true;
  }
  if ((m = /cag\/cag(\d)\.webp/i.exec(src))) {
    const n = +m[1]; B.ad = ansCagAd(n); B.satir = n === 1 ? kkL('Başlangıç çağı', 'Starting age') : kkL('Ana bina Sv ', 'Main hall Lv ') + (typeof CAG_ESIK !== 'undefined' ? CAG_ESIK[n] : '');
    B.ack = typeof cyKazanc === 'function' ? cyKazanc(n).join(' · ') : ''; return true;
  }
  return false;
}

// bir resim yolunun bilgisi: önce buyut, olmazsa ansBilgi
function ansYol(src) {
  let B = { ad: '', satir: '', ack: '' };
  if (ansBilgi(src, B)) return B;
  try { if (typeof kkBuyutBilgi === 'function') { const im = document.createElement('img'); im.setAttribute('src', src); B = kkBuyutBilgi(im); } } catch (e) { }
  return B;
}
function ansSatir(r, e, B, ek) { return { r: r, e: e || '', ad: B.ad || '', satir: B.satir || '', ack: B.ack || '', simdi: B.simdi || '', ek: ek || '' }; }
function ansP(r, e) { return ansSatir('kucuk-krallik/' + r, e, ansYol('kucuk-krallik/' + r)); }
// D anahtarı (bina, araştırma, teçhizat): ad + seviye + etki
function ansD(k, r, e, tur) {
  const l = (S.lv && S.lv[k]) || 0, X = D[k];
  const ad = tur === 'ars' && typeof arsAd === 'function' ? arsAd(k) : tur === 'tcz' && typeof tczAd === 'function' ? tczAd(k) : kkT(X.n);
  let ack = ''; try { if (typeof effText === 'function') ack = ansDuz(effText(k, l)); } catch (x) { }
  return ansSatir(r ? 'kucuk-krallik/' + r : '', e, { ad: ad, satir: (l ? kkL('Seviye ', 'Level ') + l : X.lock ? kkL('Açılış: ', 'Opens: ') + ansCagAd(X.lock) : kkL('Henüz yok', 'Not yet')), ack: (l ? kkL('Sonraki seviyede: ', 'Next level: ') : kkL('Kurulunca: ', 'Once built: ')) + ack });
}

/* Kategoriler: id, simge (ikon yolu ya da emoji), ad, satırlar */
const ANS_KAT = [
  { id: 'bina', ik: 't-b', b: ['Binalar', 'Buildings'], f: function () {
    const L = typeof ORDER !== 'undefined' ? ORDER : Object.keys(D);
    const R = { mage: 'sahne/buyucu.webp', tatk: 'ikon/e-guc.webp', tdef: 'ikon/e-savunma.webp' }; // bina/ resmi olmayanlar
    return L.filter(function (k) { return D[k] && !D[k].req; }).map(function (k) { const x = ansD(k, R[k] || 'bina/' + k + '.webp', '🏠', ''); if (k === 'main' && typeof klKadBen === 'function') x.r = ansKadYol(klKadBen()); else { const y = k === 'mage' ? binaResimYol(k) : typeof bnHalkYol === 'function' && bnHalkYol('bina', k); if (y) x.r = y; } return x; });
  } },
  { id: 'gok', ik: 'gk-gok', b: ['Gök Diyarı', 'Sky Realm'], f: function () {
    if (typeof GOK_ADA === 'undefined' || typeof ISE_ORTAK === 'undefined') return [];
    const L = [], g = 'kucuk-krallik/gok-diyari/', gd = kkL('Gök Diyarı', 'Sky Realm'), gk = kkL('Gök Kalesi', 'Sky Castle');
    L.push(ansSatir(g + 'kale.webp', '🏰', { ad: gk, satir: gd, ack: kkL('Bulutların üstündeki kalen. Biriken odun, taş ve demiri kalıcı bonuslara çevirir, adalara birlik yollar. Kimse saldıramaz.', 'Your castle above the clouds. It turns spare wood, stone and iron into lasting bonuses and sends squads to the islands. Nobody can attack it.') }));
    L.push(ansSatir(g + 'toz.webp', '✨', { ad: kkL('Yıldız tozu', 'Stardust'), satir: gd, ack: kkL('Gök adalarından gelir, Yıldız atölyesinde harcanır.', 'Comes from the sky islands and is spent in the Star workshop.') }));
    [['toz', 'ada-toz2'], ['yuva', 'ada-yuva'], ['tapinak', 'ada-tapinak']].forEach(function (x) { const T = GOK_TUR_AD[x[0]]; L.push(ansSatir(g + x[1] + '.webp', '🏝️', { ad: kkL(T.ad[0], T.ad[1]), satir: gd, ack: kkL(T.d[0], T.d[1]) })); });
    Object.keys(GOK_YAR).forEach(function (k) { const Y = GOK_YAR[k]; L.push(ansSatir(g + 'yar-' + k + '.webp', Y.i, { ad: kkL(Y.n[0], Y.n[1]), satir: kkL('Ada koruyucusu · zayıf yanı ', 'Island guardian · weak spot ') + kkT(U[Y.zy[0]].n), ack: kkL(HAY_YT[Y.yt].n[0] + ': ' + HAY_YT[Y.yt].d[0], HAY_YT[Y.yt].n[1] + ': ' + HAY_YT[Y.yt].d[1]) })); });
    Object.keys(GOK_UR).forEach(function (k) { const X = GOK_UR[k]; L.push(ansSatir('kucuk-krallik/ikon/' + X.ik + '.webp', '✨', { ad: kkL(X.n[0], X.n[1]), satir: kkL('Yıldız atölyesi · ', 'Star workshop · ') + '✨ ' + X.p, ack: kkL(X.d[0], X.d[1]) })); });
    const s = function (r, B, satir, ack) { return ansSatir('kucuk-krallik/sahne/' + r + '.webp', B[1], { ad: kkL(B[2], B[3]), satir: satir, ack: ack }); }, O = ISE_ORTAK;
    L.push(s('main', O.m, gk, kkL('Öbür binaların seviye sınırını, açık adaları ve gökteki birlik sayısını belirler.', 'Sets the level limit of the other buildings, the open islands and how many squads can be in the sky.')), s('mason', O.u, gk, kkL('Gök Kalesi’nde yapım süresini her seviyede %2 kısaltır.', 'Cuts building time in the Sky Castle by 2% per level.')), s('ev', O.v, gk, kkL('Atadığın valinin kalenin bonuslarına katkısını artırır.', 'Raises what your governor adds to the castle’s bonuses.')));
    Object.keys(ISE_OZEL).forEach(function (u) { ['a', 'b', 'c'].forEach(function (k) { const B = ISE_OZEL[u][k]; L.push(s(B[0], B, gk + ' · ' + kkL(ISE_UZ[u].n[0], ISE_UZ[u].n[1]), kkL('Her seviyede +%0,8 ' + B[5] + '.', '+0.8% ' + B[6] + ' per level.'))); }); });
    return L;
  } },
  { id: 'harika', e: '🏛️', b: ['Harikalar', 'Wonders'], f: function () {
    if (typeof WON === 'undefined') return [];
    return WON.map(function (w) { const l = (S.won && S.won[w[0]]) || 0; return ansSatir('kucuk-krallik/ikon/won-' + w[0] + '.webp', '🏛️', { ad: kkL(w[1], w[6] || w[1]), satir: (l ? kkL('Seviye ', 'Level ') + l : kkL('Açılış: ', 'Opens: ') + ansCagAd(w[4])) + ' · ' + kkL('en çok Sv ', 'max Lv ') + (typeof WMAX !== 'undefined' ? WMAX : 10), ack: kkL(w[2], w[5] || w[2]) }); });
  } },
  { id: 'asker', ik: 't-k', b: ['Askerler', 'Troops'], f: function () { return Object.keys(U).map(function (k) { return ansP('birim/' + k + '-k.webp', '⚔️'); }); } },
  { id: 'kademe', ik: 'b-kademe', b: ['Asker kademeleri', 'Troop tiers'], f: function () { const o = []; Object.keys(U).forEach(function (k) { for (let i = 1; i <= 4; i++) o.push(ansP('birim/' + k + '-k' + i + '.webp', '⚔️')); }); return o; } },
  { id: 'komutan', ik: 't-h', b: ['Komutanlar', 'Commanders'], f: function () {
    if (typeof KOMK === 'undefined') return [];
    return KOMK.filter(function (x) { return !x.eski; }).slice().sort(function (a, b) { return (b.r || 0) - (a.r || 0); }).map(function (x) { const R = ansP('komutan/' + x.id + '.webp', x.i), t = typeof komkTip === 'function' && KOMK_TIP[komkTip(x)]; if (t) R.satir += ' · ' + t[0] + ' ' + kkL(t[1], t[2]); return R; }); // 17.408: birlik tipi (çağrıda tip seçerken aranabilsin)
  } },
  { id: 'rutbe', ik: '', e: '🎖️', b: ['Rütbe kartları', 'Rank cards'], f: function () { return typeof KOMK_RUTBE === 'undefined' ? [] : KOMK_RUTBE.map(function (x, i) { return ansP('rutbe/r' + i + '.webp', '🎖️'); }); } },
  { id: 'kahraman', e: '🦸', b: ['Lord kahramanları', 'Lord heroes'], f: function () { return typeof KAHS === 'undefined' ? [] : Object.keys(KAHS).map(function (k) { const R = ansP('kahraman/' + k + '-e.webp', KAHS[k].i); R.ad = kkL(KAHS[k].n, KAHS[k].ne); R.satir = kkL('Lord kahramanı', 'Lord hero'); return R; }); } },
  { id: 'binek', ik: 'b-binek', b: ['Binekler', 'Mounts'], f: function () { return typeof BNK === 'undefined' ? [] : Object.keys(BNK).map(function (k) { const R = ansP('binek/' + k + '.webp', BNK[k].i); R.satir = (R.satir ? R.satir + ' · ' : '') + kkL('Açılış: ', 'Opens: ') + (BNK[k].sn ? ansL(snEt(BNK[k].sn).n) + ' 600⭐' : BNK[k].gk ? kkL('Gök Diyarı · ', 'Sky Realm · ') + '✨ ' + BNK[k].gk : ansCagAd(BNK[k].cag)); return R; }); } },
  { id: 'ustat', ik: 't-u', b: ['Üstatlar', 'Masters'], f: function () { return typeof KK_USTA === 'undefined' ? [] : KK_USTA.map(function (u) { return ansP('usta/' + (u.id || u[0]) + '.webp', u.i || u[2]); }); } },
  { id: 'esya', ik: 't-c', b: ['Eşyalar', 'Items'], f: function () { return typeof ESYA === 'undefined' ? [] : Object.keys(ESYA).map(function (k) { const R = ansP('esya/' + (ESYA[k].res || k) + '.webp', ESYA[k].i), E = ESYA[k]; R.ad = kkL(E.n[0], E.n[1]); R.ack = kkL(E.d[0], E.d[1]); return R; }); } },
  { id: 'tcz', ik: 't-e', b: ['Teçhizat', 'Equipment'], f: function () { return Object.keys(D).filter(function (k) { return D[k].req && D[k].req !== 'univ'; }).map(function (k) { return ansD(k, typeof TCZ_RES !== 'undefined' && TCZ_RES[k] ? 'esya/tc-' + TCZ_RES[k] + '.webp' : '', '🛡️', 'tcz'); }); } },
  { id: 'ars', ik: 't-r', b: ['Araştırmalar', 'Research'], f: function () { return Object.keys(D).filter(function (k) { return D[k].req === 'univ'; }).map(function (k) { return ansD(k, 'ikon/ars-' + k + '.webp', '📚', 'ars'); }); } },
  { id: 'buyu', ik: 'b-simya', b: ['Savaş büyüleri', 'Battle spells'], f: function () { return typeof SVB === 'undefined' ? [] : SVB.map(function (x) { return ansP('ikon/svb-' + x.id + '.webp', x.i); }); } },
  { id: 'taktik', ik: '', e: '🛡️', b: ['Taktikler ve yetenekler', 'Tactics and skills'], f: function () {
    let o = typeof TAK === 'undefined' ? [] : Object.keys(TAK).map(function (k) { return ansP('ikon/tkt-' + k + '.webp', TAK[k].i); });
    if (typeof YET !== 'undefined') o = o.concat(Object.keys(YET).map(function (k) { const ik = typeof YET_IK !== 'undefined' && YET_IK[k]; return ansSatir(ik ? 'kucuk-krallik/ikon/' + ik + '.webp' : '', YET[k].i, { ad: kkL(YET[k].n, YET[k].ne), satir: kkL('Komutan yeteneği', 'Commander skill'), ack: kkL(YET[k].d, YET[k].de) }); }));
    return o;
  } },
  { id: 'hayvan', ik: '', e: '🐺', b: ['Hayvanlar ve canavarlar', 'Animals and monsters'], f: function () { const L = (typeof HAYV === 'undefined' ? [] : Object.keys(HAYV)).concat(['kamp', 'ejder']); return L.map(function (k) { return ansP('hedef/' + k + '.webp', (typeof HAYV !== 'undefined' && HAYV[k] && HAYV[k].i) || (k === 'kamp' ? '⛺' : '🐉')); }); } },
  { id: 'tuzak', ik: 'b-tuzak', b: ['Tuzaklar', 'Traps'], f: function () { return typeof TZ === 'undefined' ? [] : Object.keys(TZ).map(function (k) { return ansP('ikon/tzk-' + k + '.webp', TZ[k].i); }); } },
  { id: 'hava', ik: '', e: '⛅', b: ['Hava durumları', 'Weather'], f: function () { return typeof HAVA === 'undefined' ? [] : Object.keys(HAVA).map(function (k) { return ansP('ikon/hava-' + k + '.webp', HAVA[k].i); }); } },
  { id: 'felaket', ik: 'b-felaket', b: ['Felaketler ve önlemler', 'Disasters and precautions'], f: function () { return ['fel-yangin', 'fel-salgin', 'fel-kitlik', 'onl-kuyu', 'onl-sifa', 'onl-ambar'].map(function (k) { return ansP('ikon/' + k + '.webp', '⚠️'); }); } },
  { id: 'sus', ik: 'b-sus', b: ['Köy süsleri', 'Decorations'], f: function () { return typeof SUS === 'undefined' ? [] : SUS.map(function (x) { const R = ansP('sus/' + x.id + '.webp', x.i); if (x.c) R.satir += (R.satir ? ' · ' : '') + ansBedel(susBedel(x)); return R; }); } },
  { id: 'halk', ik: '', e: '🚩', b: ['Halklar', 'Peoples'], f: function () { return typeof FRK === 'undefined' ? [] : ansHalklar().map(function (h) { return ansP('fraksiyon/onder-' + h + '.webp', '🚩'); }); } }, // 17.408
  { id: 'kalekad', ik: '', e: '🏰', b: ['Kale kademeleri', 'Castle stages'], f: function () { const o = []; if (typeof KL_KAD !== 'undefined') ansHalklar().forEach(function (h) { KL_KAD.forEach(function (k, i) { const y = ansKadYol(i, h); o.push(ansSatir(y, '🏰', ansYol(y))); }); }); return o; } }, // 17.408: dört halkın hepsi (17.401'de yalnız kendi halkın)
  { id: 'kaleic', ik: '', e: '🚪', b: ['Kale içleri', 'Castle interiors'], f: function () { const o = []; if (typeof KLI !== 'undefined') ansHalklar().forEach(function (h) { KLI_KAD.forEach(function (v) { if (KLI[h] && KLI[h][v]) o.push(ansP('ic/k/taht-' + h + '-' + v + '.webp', '🚪')); }); }); return o; } }, // 17.408: küçük resim ic/k/, büyüğü buyut.js açar
  { id: 'binaic', ik: '', e: '🏠', b: ['Bina içleri', 'Building interiors'], f: function () { const o = []; if (typeof IH !== 'undefined') ansHalklar().forEach(function (h) { if (IH[h]) Object.keys(IH_DOSYA).forEach(function (k) { if (IH[h][k]) o.push(ansP('ic/k/' + h + '-' + IH_DOSYA[k] + '.webp', '🏠')); }); }); return o; } }, // 17.411
  { id: 'kale', ik: 'b-kalegorunum', b: ['Kale görünümleri', 'Castle looks'], f: function () { return typeof KL === 'undefined' ? [] : Object.keys(KL).map(function (k) { return ansP('ikon/kl-' + k + '.webp', KL[k].i); }); } },
  { id: 'muze', ik: 'b-muze', b: ['Müze eserleri', 'Museum pieces'], f: function () { const o = []; if (typeof MUZE === 'undefined') return o; MUZE.forEach(function (C) { o.push(ansP('ikon/muz-' + C.id + '.webp', C.i)); C.e.forEach(function (e) { o.push(ansP('ikon/me-' + e[0] + '.webp', e[1])); }); }); return o; } },
  { id: 'basarim', ik: '', e: '🏅', b: ['Başarım madalyaları', 'Achievement medals'], f: function () { return typeof ACH === 'undefined' ? [] : ACH.map(function (a) { return ansP('ikon/ach-' + a[1] + a[2] + '.webp', '🏅'); }); } },
  { id: 'olay', ik: '', e: '📜', b: ['Olaylar', 'Events'], f: function () { return typeof OLAYLAR === 'undefined' ? [] : OLAYLAR.map(function (x) { return ansP('ikon/olay-' + x.id + '.webp', x.i); }); } },
  { id: 'destan', ik: 'b-destan', b: ['Destan seferleri', 'Saga campaigns'], f: function () { return typeof DST === 'undefined' ? [] : DST.map(function (x, i) { return ansP('ikon/dst-' + i + '.webp', x.i); }); } },
  { id: 'liman', ik: 'b-liman', b: ['Liman adaları', 'Harbour isles'], f: function () { return typeof LMN_ADA === 'undefined' ? [] : LMN_ADA.map(function (x, i) { return ansP('ikon/lim-' + i + '.webp', x.i); }); } },
  { id: 'cag', ik: '', e: '⏳', b: ['Çağlar', 'Ages'], f: function () { const o = []; for (let n = 1; n <= 8; n++) o.push(ansP('cag/cag' + n + '.webp', '⏳')); return o; } },
  { id: 'kaynak', ik: '', e: '🪵', b: ['Kaynaklar', 'Resources'], f: function () { return ['w', 's', 'i', 'f', 'a', 'g'].map(function (k) { return ansP('ikon/k-' + k + '.webp', '•'); }); } }
];

let ansKat = '', ansAraQ = '';
function ansKatIk(K) { return K.ik ? '<img loading="lazy" src="kucuk-krallik/ikon/' + K.ik + '.webp" alt="">' : '<span class="ansE">' + (K.e || '') + '</span>'; }
function ansListe() {
  const q = ansAraQ.trim().toLocaleLowerCase(kkL('tr', 'en'));
  let h = '', top = 0;
  ANS_KAT.forEach(function (K) {
    if (ansKat && K.id !== ansKat && !q) return;
    let L = []; try { L = K.f() || []; } catch (e) { console.error('ans ' + K.id, e); }
    L = L.filter(function (x) { return x.ad; });
    if (q) L = L.filter(function (x) { return (x.ad + ' ' + x.satir + ' ' + x.ack).toLocaleLowerCase(kkL('tr', 'en')).indexOf(q) >= 0; });
    if (!L.length) return;
    top += L.length;
    h += '<section class="anss" id="ans-' + K.id + '"><h3>' + ansKatIk(K) + kkEsc(ansL(K.b)) + '<small>' + L.length + '</small></h3>' + L.map(function (x) {
      const res = x.r ? '<img class="ansR" src="' + x.r + '" alt="' + kkEsc(x.e) + '" loading="lazy" decoding="async" data-e="' + kkEsc(x.e) + '">' : '<span class="ansR ansRe">' + x.e + '</span>';
      return '<article class="ansS">' + res + '<div class="ansB"><b>' + kkEsc(x.ad) + '</b>' + (x.satir ? '<small>' + kkEsc(x.satir) + '</small>' : '') + (x.ack ? '<p>' + kkEsc(x.ack) + '</p>' : '') + (x.simdi ? '<p class="ansZ">' + kkEsc(x.simdi) + '</p>' : '') + '</div></article>';
    }).join('') + '</section>';
  });
  return h || '<p class="ansYok">' + kkL('Sonuç yok.', 'No results.') + '</p>';
}
function ansCiz() {
  const m = $('ansM'); if (!m) return;
  const ara = !!ansAraQ.trim(); // aramada bütün kategoriler taranır
  m.querySelectorAll('[data-ank]').forEach(function (b) { b.classList.toggle('on', (b.dataset.ank || '') === (ara ? '' : ansKat)); });
  const g = m.querySelector('.ansG'); g.innerHTML = ansListe(); g.scrollTop = 0;
}
function ansAc(kat) {
  let m = $('ansM');
  if (!m) {
    m = document.createElement('div'); m.id = 'ansM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="hkh"><b>📚 ' + kkL('Ansiklopedi', 'Encyclopedia') + '</b><button class="mini" data-ansx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
      '<div class="ansU"><input type="search" id="ansAra" placeholder="' + kkL('Ansiklopedide ara… (ör. ejder, Fatih, kalkan)', 'Search… (e.g. dragon, Caesar, shield)') + '" autocomplete="off">' +
      '<nav class="ansN"><button type="button" data-ank="">' + kkL('Hepsi', 'All') + '</button>' + ANS_KAT.map(function (K) { return '<button type="button" data-ank="' + K.id + '">' + ansKatIk(K) + '<span>' + kkEsc(ansL(K.b)) + '</span></button>'; }).join('') + '</nav></div>' +
      '<div class="ansG"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-ansx]')) return ansKapat();
      const b = e.target.closest('[data-ank]'); if (b) { ansKat = b.dataset.ank || ''; ansAraQ = ''; $('ansAra').value = ''; ansCiz(); try { sfx('tap'); } catch (x) { } b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
    });
    let z = 0;
    m.addEventListener('input', function (e) { if (e.target.id !== 'ansAra') return; ansAraQ = e.target.value; clearTimeout(z); z = setTimeout(ansCiz, 160); });
    // resmi olmayan öğe: emojiye dön
    m.addEventListener('error', function (e) { const t = e.target; if (t && t.classList && t.classList.contains('ansR') && t.tagName === 'IMG') { const s = document.createElement('span'); s.className = 'ansR ansRe'; s.textContent = t.dataset.e || '•'; t.replaceWith(s); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide') && !document.querySelector('#kkByt.on')) ansKapat(); });
  }
  ansKat = kat && ansBul(ANS_KAT, kat) ? kat : ''; ansAraQ = ''; $('ansAra').value = '';
  m.classList.remove('hide'); ansCiz();
  try { sfx('tap'); } catch (e) { }
}
function ansKapat() { const m = $('ansM'); if (m) m.classList.add('hide'); }
function ansInit() {
  const st = document.createElement('style');
  st.textContent = '#ansM{position:fixed;inset:0;z-index:267;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#ansM.hide{display:none!important}' +
    '#ansM .hkh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}#ansM .hkh b{flex:1;font-size:17px}' +
    '#ansM .ansU{padding:8px 14px 4px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}#ansM .ansU input{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:15px Nunito,system-ui,sans-serif}' +
    '#ansM .ansN{display:flex;gap:6px;overflow-x:auto;padding:8px 0 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}#ansM .ansN::-webkit-scrollbar{display:none}' +
    '#ansM .ansN button{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;padding:5px 10px 5px 6px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:inherit;font:600 12.5px/1.2 Nunito,system-ui,sans-serif;min-height:0;box-shadow:none;text-transform:none;letter-spacing:0;white-space:nowrap}' +
    '#ansM .ansN button.on{background:var(--acc);border-color:var(--acc);color:#fff}#ansM .ansN img{width:22px;height:22px;object-fit:contain}#ansM .ansE{font-size:16px;line-height:22px}' +
    '#ansM .ansG{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 14px calc(70px + env(safe-area-inset-bottom,0px));max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}' +
    '#ansM .anss h3{display:flex;align-items:center;gap:8px;margin:12px 0 8px;font-size:16px;border-bottom:2px solid var(--line);padding-bottom:4px}#ansM .anss h3 img{width:26px;height:26px;object-fit:contain}#ansM .anss h3 small{margin-left:auto;font-size:12px;color:var(--mute);font-weight:700}' +
    '#ansM .ansS{display:flex;gap:11px;align-items:flex-start;background:var(--card);border-radius:12px;padding:9px 11px;margin:0 0 7px}' +
    '#ansM .ansR{flex:0 0 56px;width:56px;height:56px;object-fit:contain;border-radius:10px;background:rgba(0,0,0,.12);cursor:zoom-in}#ansM #ans-kaleic .ansR,#ansM #ans-halk .ansR{object-fit:cover}#ansM .ansRe{display:flex;align-items:center;justify-content:center;font-size:30px;cursor:default}' +
    '#ansM .ansB{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#ansM .ansB b{font-size:15px}#ansM .ansB small{font-size:12px;font-weight:700;color:var(--gold,#9a6a06)}#ansM .ansB p{margin:2px 0 0;font-size:13.5px;line-height:1.45}#ansM .ansB .ansZ{font-weight:700}' +
    '#ansM .ansYok{text-align:center;color:var(--mute);margin-top:30px}' +
    '#ansKart{display:flex;align-items:center;gap:10px;cursor:pointer}#ansKart .i{font-size:22px}#ansKart div{flex:1}#ansKart b{display:block}#ansKart small{color:var(--mute)}';
  document.head.appendChild(st);
  // Ayarlar: Kılavuz kartının altına
  const body = document.querySelector('#ayarModal .amodal-body');
  if (body && !$('ansKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'ansKart'; a.setAttribute('role', 'button'); a.tabIndex = 0;
    a.innerHTML = '<span class="i">📚</span><div><b>' + kkL('Ansiklopedi', 'Encyclopedia') + '</b><small>' + kkL('Oyundaki her şey: resim, ad ve açıklama', 'Everything in the game: picture, name and description') + '</small></div><span>›</span>';
    const kv = $('kvKart') || $('hkKart'); if (kv) kv.after(a); else body.insertBefore(a, body.firstChild);
    a.addEventListener('click', function () { ansAc(); }); a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ansAc(); } });
  }
}
