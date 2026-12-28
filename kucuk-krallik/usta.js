/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Üstatlar (15.18)
   Komutanlar savaşta, üstatlar şehirde: binalarda tarihten üstatlar çalışır. Kendi sekmeleri vardır (Üstat).
   · Kazanma: "üstat çağrısı" ile (kendi havuzu, 42 kart). Çağrı kaynakları: sekmedeki hediye (3), her binanın her 5 seviyesi (+1), 💎 ile satın alma.
   · Yıldız: aynı üstat yeniden gelirse +1 yıldız (en çok 5); 5 yıldızdan sonra gelen kopya 5 icazete döner.
   · Uyanış (17.375): 5 yıldızlı üstadın kendi kartı ayrıca 1 uyanış parçası (c.p) verir. n. uyanış n parça ister (en çok 5, c.u);
     her uyanış seviye sınırını +5, etkiyi +%3 artırır.
   · Seviye: "icazet" ile yükseltilir (Sv başına 2 + seviye). Seviye sınırı yıldıza bağlıdır: 5 + 5 × yıldız (10 … 30).
     İcazet kaynakları: biten her yükseltme +1, alınan her görev ödülü +3, kazanılan her savaş +1.
   · Etki: taban × seviye × (1 + %10 × (yıldız − 1)); üstat kendi binasında TAM, başka binada YARIM etki verir. Bir binada tek üstat.
   · Yeni gelen üstat, kendi binası boşsa oraya kendiliğinden yerleşir.
   · Kahraman atanamayan 8 binaya da üstat atanır: Ev (köylü sınırı), Marangozhane (odun), Taşçı atölyesi (taş), Surlar (depo),
     Gözcü kulesi (ganimet), Tüccar (takas oranı), Vergi dairesi (vergi geliri), Revir (iyileşme hızı).
   16.0: Üstat yuvaları araştırmayla açılır. Her binanın yuvası Araştırma sekmesindeki Üstatlar dalında ayrı bir araştırmadır
     (uy_<bina>, arastirma.js); Ana bina yuvası baştan açıktır. Yuvası kapalı binaya üstat atanamaz; o binanın üstadı çağrıyla gelir,
     seviye ve yıldız alır ama yuva açılana kadar boşta bekler (yuvası açık başka bir binada yarım etkiyle çalışabilir).
     Yuva açıldığında binanın boştaki kendi üstadı oraya kendiliğinden yerleşir.
   17.5: "Boştakileri otomatik yerleştir" düğmesi (ustaOtoYerlestir): boştaki üstatları açık ve boş yuvalara dağıtır, çalışanlara dokunmaz.
   kartkahraman.js'ten SONRA yüklenir ve bina görevlendirme işlevlerini yeniden tanımlar; ustaInit() açılışın sonunda çağrılır. */

const KK_USTA = [
  ['sinan', 'main', '📐', 'Mimar Sinan', 'Mimar Sinan', 'Osmanlı · 16. yy · Süleymaniye, Selimiye', 'Ottoman · 16th c. · Süleymaniye, Selimiye'],
  ['imhotep', 'main', '🔺', 'İmhotep', 'Imhotep', 'Mısır · MÖ 2650 · basamaklı piramit', 'Egypt · 2650 BC · step pyramid'],
  ['hippodamos', 'ev', '🏘️', 'Hippodamos', 'Hippodamus', 'Milet · MÖ 5. yy · ızgara planlı şehir', 'Miletus · 5th c. BC · grid-plan city'],
  ['vitruvius', 'ev', '📜', 'Vitruvius', 'Vitruvius', 'Roma · MÖ 1. yy · mimarlık üzerine on kitap', 'Rome · 1st c. BC · ten books on architecture'],
  ['hiram', 'wood', '🌲', 'Sur Kralı Hiram', 'Hiram of Tyre', 'Fenike · MÖ 10. yy · sedir ticareti', 'Phoenicia · 10th c. BC · cedar trade'],
  ['gilgamis', 'wood', '🪓', 'Gılgamış', 'Gilgamesh', 'Uruk · sedir ormanı seferi (efsane)', 'Uruk · the cedar forest journey (legend)'],
  ['luban', 'saw', '🪚', 'Lu Ban', 'Lu Ban', 'Çin · MÖ 5. yy · marangozların piri', 'China · 5th c. BC · patron of carpenters'],
  ['daidalos', 'saw', '🪽', 'Daidalos', 'Daedalus', 'Girit · usta zanaatkâr (efsane)', 'Crete · master craftsman (legend)'],
  ['hemiunu', 'stone', '⛏️', 'Hemiunu', 'Hemiunu', 'Mısır · MÖ 2570 · Büyük Piramit', 'Egypt · 2570 BC · the Great Pyramid'],
  ['ferhat', 'stone', '⛰️', 'Ferhat', 'Ferhad', 'Dağı delen usta (efsane)', 'The master who cut through the mountain (legend)'],
  ['phidias', 'mason', '🗿', 'Phidias', 'Phidias', 'Atina · MÖ 440 · Parthenon heykelleri', 'Athens · 440 BC · Parthenon sculptures'],
  ['michelangelo', 'mason', '🎨', 'Michelangelo', 'Michelangelo', 'Floransa · 1500’ler · mermer ustası', 'Florence · 1500s · master of marble'],
  ['masamune', 'iron', '🗡️', 'Masamune', 'Masamune', 'Japonya · 1300’ler · kılıç ustası', 'Japan · 1300s · swordsmith'],
  ['kawa', 'iron', '🔨', 'Demirci Kawa', 'Kaveh the Blacksmith', 'Demirci ustası (efsane)', 'The blacksmith (legend)'],
  ['cincinnatus', 'farm', '🌾', 'Cincinnatus', 'Cincinnatus', 'Roma · MÖ 458 · sabanını bırakıp gelen çiftçi', 'Rome · 458 BC · the farmer who left his plough'],
  ['avvam', 'farm', '🫒', 'İbnü’l-Avvam', 'Ibn al-Awwam', 'Endülüs · 12. yy · tarım kitabı', 'Al-Andalus · 12th c. · book of agriculture'],
  ['cezeri', 'well', '⚙️', 'El-Cezeri', 'Al-Jazari', 'Artuklu · 1206 · su makineleri', 'Artuqid · 1206 · water machines'],
  ['frontinus', 'well', '🚰', 'Frontinus', 'Frontinus', 'Roma · 97 · su kemerleri yöneticisi', 'Rome · AD 97 · keeper of the aqueducts'],
  ['agrippa', 'store', '🏛️', 'Marcus Agrippa', 'Marcus Agrippa', 'Roma · MÖ 1. yy · ikmal ve yapı işleri', 'Rome · 1st c. BC · supply and public works'],
  ['sokollu', 'store', '🐪', 'Sokollu Mehmed Paşa', 'Sokollu Mehmed Pasha', 'Osmanlı · 16. yy · kervansaraylar ve ikmal', 'Ottoman · 16th c. · caravanserais and supply'],
  ['marcopolo', 'trader', '🧭', 'Marco Polo', 'Marco Polo', 'Venedik · 1271 · İpek Yolu', 'Venice · 1271 · the Silk Road'],
  ['fugger', 'trader', '💰', 'Jakob Fugger', 'Jakob Fugger', 'Augsburg · 1500 · tüccar ve banker', 'Augsburg · 1500 · merchant and banker'],
  ['nizamulmulk', 'vergi', '🖋️', 'Nizamülmülk', 'Nizam al-Mulk', 'Selçuklu · 1070’ler · Siyasetname', 'Seljuk · 1070s · Book of Government'],
  ['colbert', 'vergi', '🧾', 'Colbert', 'Colbert', 'Fransa · 1665 · maliye', 'France · 1665 · finance'],
  ['ulugbey', 'univ', '🔭', 'Uluğ Bey', 'Ulugh Beg', 'Semerkant · 1420 · rasathane', 'Samarkand · 1420 · observatory'],
  ['aristoteles', 'univ', '🏺', 'Aristoteles', 'Aristotle', 'Atina · MÖ 335 · Lykeion', 'Athens · 335 BC · the Lyceum'],
  ['ibnisina', 'revir', '⚕️', 'İbn-i Sina', 'Avicenna', '11. yy · Tıbbın Kanunu', '11th c. · The Canon of Medicine'],
  ['hipokrat', 'revir', '🌿', 'Hipokrat', 'Hippocrates', 'Kos · MÖ 400 · hekimliğin babası', 'Kos · 400 BC · father of medicine'],
  ['leonidas', 'inf', '🛡️', 'Leonidas', 'Leonidas', 'Sparta · MÖ 480 · Thermopylai', 'Sparta · 480 BC · Thermopylae'],
  ['marius', 'inf', '🦅', 'Gaius Marius', 'Gaius Marius', 'Roma · MÖ 107 · lejyon reformu', 'Rome · 107 BC · reform of the legions'],
  ['filip', 'spear', '🔱', 'II. Filip', 'Philip II', 'Makedonya · MÖ 350 · sarissalı falanks', 'Macedon · 350 BC · the sarissa phalanx'],
  ['epaminondas', 'spear', '🏛️', 'Epaminondas', 'Epaminondas', 'Thebai · MÖ 371 · Leuktra', 'Thebes · 371 BC · Leuctra'],
  ['tozkoparan', 'arch', '🏹', 'Tozkoparan İskender', 'Tozkoparan İskender', 'Osmanlı · 16. yy · menzil okçusu', 'Ottoman · 16th c. · flight archer'],
  ['tametomo', 'arch', '🎯', 'Minamoto no Tametomo', 'Minamoto no Tametomo', 'Japonya · 12. yy · usta okçu', 'Japan · 12th c. · master archer'],
  ['subutay', 'cav', '🐎', 'Subutay', 'Subutai', 'Moğol · 13. yy · süvari komutanı', 'Mongol · 13th c. · cavalry commander'],
  ['sobieski', 'cav', '🪶', 'Jan Sobieski', 'John III Sobieski', 'Lehistan · 1683 · kanatlı süvariler', 'Poland · 1683 · winged hussars'],
  ['arsimet', 'cat', '🧮', 'Arşimet', 'Archimedes', 'Siraküza · MÖ 213 · savunma makineleri', 'Syracuse · 213 BC · engines of defence'],
  ['urban', 'cat', '💣', 'Topçu Urban', 'Orban', '1453 · Şahi topu', '1453 · the great bombard'],
  ['anthemios', 'wall', '🧱', 'Anthemios', 'Anthemius', 'Bizans · 413 · Konstantinopolis surları', 'Byzantium · 413 · walls of Constantinople'],
  ['qin', 'wall', '🐉', 'Qin Shi Huang', 'Qin Shi Huang', 'Çin · MÖ 220 · Çin Seddi', 'China · 220 BC · the Great Wall'],
  ['hadrianus', 'tower', '🗼', 'Hadrianus', 'Hadrian', 'Roma · 122 · sınır duvarı ve kuleleri', 'Rome · AD 122 · the frontier wall and its towers'],
  ['pirireis', 'tower', '🗺️', 'Piri Reis', 'Piri Reis', 'Osmanlı · 1513 · haritacı', 'Ottoman · 1513 · cartographer']
].map(function (a) { return { id: a[0], b: a[1], i: a[2], ad: a[3], ne: a[4], d: a[5], de: a[6] }; });
const USTA_UMAX = 5, USTA_USV = 5, USTA_UET = .03; // uyanış: en çok, sınır artışı, etki artışı
const USTA_YMAX = 5, USTA_MC = 60, USTA_IK = '🎟️', ICZ_IK = '📃';
// HTML içinde kullanılan resimli simgeler (toast gibi düz yazılarda emoji kalır): kucuk-krallik/esya/ustac.webp, icazet.webp
const USTA_IKH = '<img loading="lazy" class="ustei" src="kucuk-krallik/esya/ustac.webp" alt="🎟️">', ICZ_IKH = '<img loading="lazy" class="ustei" src="kucuk-krallik/esya/icazet.webp" alt="📃">';
const USTA_ORAN = { w: .03, s: .03, i: .03, f: .03, a: .03, cap: .04, insa: .02, aras: .02, egit: .02, koylu: .02, loot: .02, takas: .02, vergi: .04, sifa: .04 }; // 15.20: iki katına çıktı

// yeni 8 bina
try {
  Object.assign(KAHG, {
    ev: ['koylu', 'köylü sınırı'], saw: ['w', 'odun üretimi'], mason: ['s', 'taş üretimi'], wall: ['cap', 'depo'],
    tower: ['loot', 'ganimet'], trader: ['takas', 'takas oranı'], vergi: ['vergi', 'vergi geliri'], revir: ['sifa', 'iyileşme hızı']
  });
  Object.assign(KAHG_EN, { koylu: 'villager cap', loot: 'loot', takas: 'trade rate', vergi: 'tax income', sifa: 'healing speed' });
} catch (e) { }

// portresi gelen üstatlar: kucuk-krallik/usta/<id>.webp (olmayanlarda emoji kalır)
const USTA_RESIM = { sinan: 1, imhotep: 1, hippodamos: 1, vitruvius: 1, hiram: 1, gilgamis: 1, luban: 1, daidalos: 1, hemiunu: 1, ferhat: 1, phidias: 1, michelangelo: 1, masamune: 1, kawa: 1, cincinnatus: 1, avvam: 1, cezeri: 1, frontinus: 1, agrippa: 1, sokollu: 1, marcopolo: 1, fugger: 1, colbert: 1, ulugbey: 1, aristoteles: 1, ibnisina: 1, hipokrat: 1, leonidas: 1, marius: 1, filip: 1, epaminondas: 1, tozkoparan: 1, tametomo: 1, subutay: 1, sobieski: 1, arsimet: 1, urban: 1, anthemios: 1, qin: 1, hadrianus: 1, pirireis: 1, nizamulmulk: 1 };
function ustaSimge(u, cls) { return USTA_RESIM[u.id] ? '<img class="' + (cls || 'ustp') + '" src="kucuk-krallik/usta/' + u.id + '.webp" alt="" loading="lazy" decoding="async">' : u.i; }
function ustaDef(id) { for (let i = 0; i < KK_USTA.length; i++) if (KK_USTA[i].id === id) return KK_USTA[i]; return null; }
function ustaAd(u) { return kkL(u.ad, u.ne); }
function ustaBinaL(k) { return KK_USTA.filter(function (u) { return u.b === k; }); }
function ustaK() { if (!S.ustaK || typeof S.ustaK !== 'object') S.ustaK = {}; return S.ustaK; }
function ustaKart(u) { return ustaK()[u.id] || null; }
function ustaVar(u) { return !!ustaKart(u); }
function ustaSv(u) { const c = ustaKart(u); return (c && c.sv) || 1; }
function ustaYildiz(u) { const c = ustaKart(u); return Math.max(1, Math.min(USTA_YMAX, (c && c.y) || 1)); }
function ustaUyan(u) { const c = ustaKart(u); return Math.max(0, Math.min(USTA_UMAX, (c && c.u) || 0)); }
function ustaUyanGerek(u) { return ustaUyan(u) + 1; }
function ustaUyanabilir(u) { const c = ustaKart(u); return !!c && ustaYildiz(u) >= USTA_YMAX && ustaUyan(u) < USTA_UMAX && (c.p || 0) >= ustaUyanGerek(u); }
function ustaTam(u) { return ustaYildiz(u) >= USTA_YMAX && ustaUyan(u) >= USTA_UMAX; }
function ustaCap(u) { return 5 + 5 * ustaYildiz(u) + USTA_USV * ustaUyan(u); }
function ustaYildizKisa(u) { const n = ustaUyan(u); return '★'.repeat(ustaYildiz(u)) + (n ? ' ✦' + n : ''); }
function ustaBedel(sv) { return 2 + sv; }
function ustaYildizYaz(u) { const y = ustaYildiz(u); return '★'.repeat(y) + '☆'.repeat(USTA_YMAX - y) + (ustaUyan(u) ? ' ✦' + ustaUyan(u) : ''); }
function ustaG() { if (!S.ustaG || typeof S.ustaG !== 'object') S.ustaG = {}; return S.ustaG; }
// k binasının üstat yuvası açık mı (Ana bina baştan açık; diğerleri araştırmayla)
function ustaYuva(k) { if (k === 'main') return true; const a = 'uy_' + k; return !D[a] || (S.lv[a] || 0) >= 1; }
function ustaYuvaGit(k) {
  const a = 'uy_' + k;
  if (!(S.lv.univ >= 1)) return toast('🔒 ' + kkL('Önce Üniversite kur: üstat yuvaları orada araştırılır', 'Build the University first: master slots are researched there'));
  toast('🔒 ' + kkL('Önce araştır: ' + D[a].n + ' (Araştırma › Üstatlar)', 'Research first: ' + arsAd(a) + ' (Research › Masters)'));
  try { kAyar.arsDal = 'u'; if (typeof kSak === 'function') kSak(); arsCiz(); if (typeof kkMKapat === 'function') kkMKapat(); kkSartGit(['b', a]); } catch (e) { }
}
function ustaBina(k) { const u = ustaDef(ustaG()[k]); return u && ustaVar(u) && ustaYuva(k) ? u : null; } // o binada çalışan üstat
function ustaNerede(u) { const G = ustaG(); for (const k in G) if (G[k] === u.id) return k; return null; }
// u üstadı k binasında çalışırsa oran
function ustaOran(u, k) { const t = (KAHG[k] || [])[0]; return (USTA_ORAN[t] || .01) * kkLin(ustaSv(u)) * (1 + .1 * (ustaYildiz(u) - 1)) * (1 + USTA_UET * ustaUyan(u)) * (u.b === k ? 1 : .5); }
function ustaYuzde(x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); }
function ustaEtki(u, k) { const g = KAHG[k]; return g ? kkL(g[1], KAHG_EN[g[0]] || g[1]) + ' +%' + ustaYuzde(ustaOran(u, k)) : ''; }
function ustaAcik() { try { return stg(S.lv) >= 2; } catch (e) { return false; } }

// oyunun çarpanlarına bağlanan giriş (cap, üretim, süreler): artık üstatlar
function kahGorevCarp(r, u) {
  try {
    const G = ustaG(); let m = 1;
    for (const k in G) {
      const g = KAHG[k]; if (!g || g[0] !== r || !D[k] || !(S.lv[k] >= 1)) continue;
      if (r === 'egit' && u && u !== k) continue;
      const us = ustaBina(k); if (!us) continue;
      const x = ustaOran(us, k);
      m *= (r === 'insa' || r === 'aras' || r === 'egit') ? 1 / (1 + x) : 1 + x;
    }
    return m;
  } catch (e) { return 1; }
}
function kahGorevAcik() { return true; }
function kahGorevPencere() { toast(kkL('Binalarda artık üstatlar çalışır: Üstat sekmesine ya da bina kartındaki “Üstat” satırına dokun', 'Masters now work in the buildings: open the Masters tab or tap the “Master” row on a building card')); }
function kahGorevMetin() { return ''; }

/* ---------- çağrı, yıldız, seviye ---------- */
function ustaCagir(n, mc) {
  n = Math.max(1, n | 0);
  if (mc) { if ((S.mc || 0) < USTA_MC * n) return toast(kkL('💎 ' + (USTA_MC * n) + ' mücevher gerek', '💎 ' + (USTA_MC * n) + ' gems needed')); S.mc -= USTA_MC * n; }
  else { if ((S.ustaC || 0) < n) return toast(kkL('Üstat çağrın yok', 'No master calls left')); S.ustaC -= n; }
  const K = ustaK(), G = ustaG(), son = [];
  for (let i = 0; i < n; i++) {
    const u = KK_USTA[(Math.random() * KK_USTA.length) | 0], c = K[u.id];
    if (!c) { K[u.id] = { sv: 1, y: 1 }; if (!G[u.b] && D[u.b] && (S.lv[u.b] || 0) >= 1 && ustaYuva(u.b)) G[u.b] = u.id; son.push({ u: u, t: 'yeni' }); }
    // 17.393 (Erdal): komutanla aynı kural: 2★ 1, 3★ 2, 4★ 3, 5★ 4 kart ister
    else if ((c.y || 1) < USTA_YMAX) { c.yp = (c.yp || 0) + 1; const g = c.y || 1; if (c.yp >= g) { c.y = g + 1; c.yp = 0; son.push({ u: u, t: 'yildiz' }); } else son.push({ u: u, t: 'parca', p: c.yp, g: g }); }
    else {
      S.icz = (S.icz || 0) + 5;
      // uyanışların tamamına yetecek parçadan fazlası birikmez
      let ger = 0; for (let j = ustaUyan(u) + 1; j <= USTA_UMAX; j++) ger += j;
      const pr = (c.p || 0) < ger; if (pr) c.p = (c.p || 0) + 1;
      son.push({ u: u, t: 'icz', p: pr ? c.p : 0 });
    }
  }
  try { _kkPG.t = 0; } catch (e) { } try { sfx('win'); } catch (e) { } save(); render(); ustaSekmeCiz(true);
  ustaGoster(son);
}
function ustaGoster(L) {
  const h = L.map(function (s) {
    const u = s.u;
    return '<div class="ustc' + (s.t === 'yeni' ? ' yeni' : '') + '" data-cg="' + (s.t === 'yeni' ? '#d6a33a' : '#a87fc9') + '"' + (s.t === 'yeni' ? ' data-cgf="1"' : '') + '><span class="usti">' + ustaSimge(u) + '</span><b>' + kkEsc(ustaAd(u)) + '</b><small class="usty">' + ustaYildizYaz(u) + '</small><small>' + kkEsc(kkT(D[u.b].n)) + '</small><em>' +
      (s.t === 'yeni' ? kkL('YENİ!', 'NEW!') : s.t === 'yildiz' ? kkL('+1 yıldız', '+1 star') : s.t === 'parca' ? kkL('parça ', 'shard ') + s.p + '/' + s.g : (s.p ? kkL('✦ parça ', '✦ shard ') + Math.min(s.p, ustaUyanGerek(u)) + '/' + ustaUyanGerek(u) + (s.p >= ustaUyanGerek(u) ? ' ✓' : '') + '<br>' : '') + ICZ_IKH + ' +5 ' + kkL('icazet', 'licences')) + '</em></div>';
  }).join('');
  const n = S.ustaC || 0;
  kkMAc(USTA_IKH + ' ' + kkL('Üstat çağrısı', 'Master call'), '<div class="ustg' + (L.length === 1 ? ' tek' : '') + '">' + h + '</div>' +
    '<div class="ustdv">' + (n > 0 ? '<small>' + kkL('Kalan çağrı: ', 'Calls left: ') + n + '</small><button class="sm" data-uc="1">' + USTA_IKH + ' ' + kkL('Yine çağır', 'Call again') + '</button>' : '') +
    (n >= 10 ? '<button class="sm" data-uc="10">' + USTA_IKH + ' ' + kkL('×10 çağır', 'Call ×10') + '</button>' : '') + '<button class="sm g" data-mx="1">' + kkL('Tamam', 'OK') + '</button></div>',
    function (e, b) { if (b && b.dataset.uc) ustaCagir(+b.dataset.uc); });
  try { document.querySelector('#kkM .kkmk').scrollTop = 0; } catch (e) { } // yeni çağrı baştan görünsün
  // düğmeler pencerenin altında sabit durur (komutan çağrısındaki gibi)
  if (!document.getElementById('ustdvSt')) { const st = document.createElement('style'); st.id = 'ustdvSt'; st.textContent = '.ustdv{position:sticky;bottom:-16px;z-index:6;display:flex;flex-wrap:wrap;gap:6px;margin:12px -16px -16px;padding:8px 16px 14px;background:var(--paper,var(--card));border-top:1px solid var(--line)}.ustdv small{flex:1 0 100%;text-align:center;color:var(--mute);font-weight:700}.ustdv button{flex:1 1 0;min-width:0;white-space:nowrap;padding-left:6px;padding-right:6px}.ustdv [data-uc="10"]+[data-mx]{flex-basis:100%}'; document.head.appendChild(st); }
  try { if (typeof kkCagriEfekt === 'function') kkCagriEfekt(document.querySelector('#kkM .ustg')); } catch (e) { } // çağrı açılış efekti (efekt.js)
}
function ustaYukselt(id) {
  const u = ustaDef(id), c = u && ustaKart(u); if (!c) return;
  if ((c.sv || 1) >= ustaCap(u)) return toast(ustaTam(u) ? kkL('En yüksek seviye', 'Max level') : ustaYildiz(u) >= USTA_YMAX ? kkL('Sv sınırı: uyandırman gerek (kendi kartıyla)', 'Level cap: awaken it (with its own card)') : kkL('Sv sınırı: yeni yıldız gerek (aynı üstat yeniden gelince)', 'Level cap: needs another star (when the same master comes again)'));
  const b = ustaBedel(c.sv || 1); if ((S.icz || 0) < b) return toast(ICZ_IK + ' ' + kkL(b + ' icazet gerek (yükseltme, görev ödülü ve zaferlerden gelir)', b + ' licences needed (from upgrades, quest rewards and victories)'));
  S.icz -= b; c.sv = (c.sv || 1) + 1; try { _kkPG.t = 0; } catch (e) { } try { sfx('coin'); } catch (e) { }
  const yer = ustaNerede(u); toast(u.i + ' ' + ustaAd(u) + kkL(' Sv ', ' Lv ') + c.sv + (yer ? ' · ' + ustaEtki(u, yer) : '')); save(); render(); ustaSekmeCiz(true);
}
// uyanış: üstadın kendi kartından gelen parçalarla ✦ takılır
function ustaUyandir(id) {
  const u = ustaDef(id), c = u && ustaKart(u); if (!c || ustaYildiz(u) < USTA_YMAX || ustaUyan(u) >= USTA_UMAX) return;
  const g = ustaUyanGerek(u); if ((c.p || 0) < g) return toast('✦ ' + kkL(g + ' uyanış parçası gerek (bu üstat çağrıda yeniden gelince)', g + ' awakening shards needed (when this master comes again in a call)'));
  c.p -= g; c.u = ustaUyan(u) + 1; try { _kkPG.t = 0; } catch (e) { } try { sfx('win'); } catch (e) { }
  toast('✦ ' + ustaAd(u) + kkL(' uyandı: ✦' + c.u + ' · Sv sınırı ' + ustaCap(u), ' awakened: ✦' + c.u + ' · level cap ' + ustaCap(u))); save(); render(); ustaSekmeCiz(true);
}
function ustaUyanHtml(u) {
  if (ustaYildiz(u) < USTA_YMAX) return '<p class="eff" style="margin:10px 0 0"><small>★ ' + '<b>' + kkL('Yıldız parçası ', 'Star shards ') + ((ustaKart(u) || {}).yp || 0) + '/' + ustaYildiz(u) + '.</b> ' + kkL('Aynı üstat çağrıda yeniden gelince parça verir (komutanlarla aynı kural: 2★ 1, 3★ 2, 4★ 3, 5★ 4). 5★’dan sonra kartları uyanış parçası olur.', 'When this master comes again it gives a shard (same rule as commanders: 1 for 2★, 2 for 3★, 3 for 4★, 4 for 5★). After 5★ its cards become awakening shards.') + '</small></p>';
  const n = ustaUyan(u), c = ustaKart(u), g = ustaUyanGerek(u), p = c.p || 0, tam = n >= USTA_UMAX;
  return '<div class="ustuy"><b>✦ ' + kkL('Uyanış ', 'Awakening ') + n + '/' + USTA_UMAX + (tam ? '' : ' <small>' + kkL('parça ', 'shards ') + p + '/' + g + '</small>') + '</b>' +
    (tam ? '<small>' + kkL('Bu üstat tam ustalaştı.', 'This master is fully mastered.') + '</small>'
      : '<span class="ustub"><i style="width:' + Math.min(100, p / g * 100) + '%"></i></span><small>' + kkL('Bu üstat çağrıda yeniden gelince kendi kartı 1 parça verir. Uyanış: Sv sınırı ' + ustaCap(u) + ' → ' + (ustaCap(u) + USTA_USV) + ', etkisi +%3.', 'When this master comes again in a call, its card gives 1 shard. Awakening: level cap ' + ustaCap(u) + ' → ' + (ustaCap(u) + USTA_USV) + ', effect +3%.') + '</small>' +
      '<button class="sm' + (p >= g ? '' : ' g') + '" data-uuy="' + u.id + '"' + (p >= g ? '' : ' disabled') + '>✦ ' + kkL('Uyandır', 'Awaken') + ' · ' + g + kkL(' parça', g > 1 ? ' shards' : ' shard') + '</button>') + '</div>';
}
function ustaHediye() {
  if (S.ustaHed) return; S.ustaHed = 1; S.ustaC = (S.ustaC || 0) + 3; S.icz = (S.icz || 0) + 10; save();
  toast('🎁 ' + kkL('3 üstat çağrısı ve 10 icazet geldi', '3 master calls and 10 licences arrived')); ustaSekmeCiz(true);
}

/* ---------- otomatik yerleştirme (17.5) ----------
   Boştaki üstatları, yuvası açık ve boş binalara tek tuşla dağıtır. Elle yerleştirilmiş (çalışan) üstatlara dokunmaz.
   Açgözlü eşleme: her adımda en yüksek etkiyi veren (üstat, bina) çifti seçilir; kendi binası tam etki verdiği için önce oraya gider. */
function ustaOtoPlan() {
  const bos = [], kim = KK_USTA.filter(function (u) { return ustaVar(u) && !ustaNerede(u); }), P = [];
  for (const k in KAHG) if (D[k] && (S.lv[k] || 0) >= 1 && ustaYuva(k) && !ustaBina(k)) bos.push(k);
  while (bos.length && kim.length) {
    let en = null;
    for (let i = 0; i < kim.length; i++) for (let j = 0; j < bos.length; j++) {
      const x = ustaOran(kim[i], bos[j]);
      if (!en || x > en.x || (x === en.x && kim[i].b === bos[j])) en = { i: i, j: j, x: x };
    }
    P.push({ u: kim[en.i], k: bos[en.j] }); kim.splice(en.i, 1); bos.splice(en.j, 1);
  }
  return P;
}
function ustaOtoYerlestir() {
  const P = ustaOtoPlan(); if (!P.length) return toast(kkL('Yerleştirilecek boşta üstat ya da boş yuva yok', 'No idle master or empty slot to fill'));
  const G = ustaG(); P.forEach(function (p) { G[p.k] = p.u.id; });
  try { _kkPG.t = 0; } catch (e) { } try { sfx('coin'); } catch (e) { } save(); render(); ustaSekmeCiz(true);
  kkMAc('🪄 ' + kkL('Üstatlar yerleşti', 'Masters placed'), '<ul class="eff" style="margin:0;padding-left:18px">' + P.map(function (p) {
    return '<li>' + ustaSimge(p.u, 'ustmi') + ' <b>' + kkEsc(ustaAd(p.u)) + '</b> → ' + kkEsc(kkT(D[p.k].n)) + ': ' + kkEsc(ustaEtki(p.u, p.k)) + (p.u.b === p.k ? '' : kkL(' (yarım etki)', ' (half effect)')) + '</li>';
  }).join('') + '</ul><p class="eff" style="margin:10px 0 0"><small>' + kkL('Çalışan üstatlar yerinde kaldı. Değiştirmek için üstadın “Ata” düğmesine ya da bina kartındaki üstat satırına dokun.', 'Masters already at work stayed put. To change one, tap a master’s “Assign” button or the master row on a building card.') + '</small></p>' +
    '<div class="btns" style="margin-top:12px;justify-content:center"><button class="sm g" data-mx="1">' + kkL('Tamam', 'OK') + '</button></div>');
}

/* ---------- sayaçlar: çağrı ve icazet kazanımı, eski kayıtların taşınması ---------- */
function ustaKontrol() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  const K = ustaK(), G = ustaG();
  if (!S.ustaT) { // bir kez: 15.17'de bina seviyesiyle gelen üstatlar karta döner; komutanların eski bina görevleri kalkar
    S.ustaT = 1;
    try { const C = komk().k || {}; for (const id in C) if (C[id] && C[id].gorev) delete C[id].gorev; } catch (e) { }
    if (S.ustaV) { for (const id in S.ustaV) { const u = ustaDef(id); if (u && !K[id]) K[id] = { sv: Math.max(1, Math.min(10, Math.ceil((S.lv[u.b] || 0) / 2))), y: 1 }; } delete S.ustaV; }
    for (const k in G) if (!K[G[k]]) delete G[k];
  }
  let deg = 0;
  // yuvası kapalı binada üstat kalmaz; yeni açılan yuvaya binanın boştaki kendi üstadı bir kez kendiliğinden yerleşir
  for (const k in G) if (!ustaYuva(k)) { delete G[k]; deg = 1; }
  if (!S.ustaYA) S.ustaYA = {};
  for (const k in KAHG) {
    if (k === 'main' || S.ustaYA[k] || !ustaYuva(k) || !D[k] || !(S.lv[k] >= 1)) continue;
    S.ustaYA[k] = 1; deg = 1;
    if (!G[k]) { const L = ustaBinaL(k).filter(function (u) { return ustaVar(u) && !ustaNerede(u); }).sort(function (a, b) { return ustaOran(b, k) - ustaOran(a, k); }); if (L[0]) { G[k] = L[0].id; (function (u, k) { setTimeout(function () { try { toast(u.i + ' ' + ustaAd(u) + ' → ' + kkT(D[k].n) + ': ' + ustaEtki(u, k)); } catch (e) { } }, 1200); })(L[0], k); } }
    try { _kkPG.t = 0; } catch (e) { }
  }
  // her binanın her 5 seviyesi bir çağrı
  if (!S.ustaM) { S.ustaM = {}; for (const k in KAHG) S.ustaM[k] = Math.floor((S.lv[k] || 0) / 5); }
  else for (const k in KAHG) {
    const a = Math.floor((S.lv[k] || 0) / 5), o = S.ustaM[k] || 0;
    if (a > o) { S.ustaM[k] = a; S.ustaC = (S.ustaC || 0) + (a - o); deg = 1; if (S.ustaHed) (function (k, n) { setTimeout(function () { try { toast(USTA_IK + ' ' + kkL(kkT(D[k].n) + ' Sv ' + S.lv[k] + ': +' + n + ' üstat çağrısı', kkT(D[k].n) + ' Lv ' + S.lv[k] + ': +' + n + ' master call')); } catch (e) { } }, 1200); })(k, a - o); }
  }
  // icazet: yükseltme +1, görev ödülü +3, zafer +1
  const st = S.st || {}, sim = { bu: st.bu || 0, q: (S.q || []).length, bw: st.bw || 0 };
  if (!S.iczS || !S.ustaHed) S.iczS = sim; // icazet, ilk üstatlar çağrıldıktan sonra birikmeye başlar
  else {
    const e = Math.max(0, sim.bu - (S.iczS.bu || 0)) + 3 * Math.max(0, sim.q - (S.iczS.q || 0)) + Math.max(0, sim.bw - (S.iczS.bw || 0));
    if (e > 0 || sim.bu < S.iczS.bu) { S.icz = (S.icz || 0) + e; S.iczS = sim; deg = deg || e > 0; }
  }
  if (deg) ustaSekmeCiz(false);
}

/* ---------- Üstat sekmesi ---------- */
function ustaSekmeHtml() {
  if (!ustaAcik()) return '<article class="card"><p class="eff" style="margin:0">🔒 ' + kkL('Üstatlar Kasaba çağında açılır.', 'Masters open in the Town age.') + '</p></article>';
  const n = S.ustaC || 0, icz = S.icz || 0, K = ustaK(), sahip = KK_USTA.filter(ustaVar), yok = KK_USTA.filter(function (u) { return !ustaVar(u); });
  let h = '<article class="card ustust"><div class="ustsay"><span><b>' + USTA_IKH + ' ' + n + '</b><small>' + kkL('üstat çağrısı', 'master calls') + '</small></span><span><b>' + ICZ_IKH + ' ' + fmt(icz) + '</b><small>' + kkL('icazet', 'licences') + '</small></span><span><b>🧑‍🎨 ' + sahip.length + '/' + KK_USTA.length + '</b><small>' + kkL('üstat', 'masters') + '</small></span></div>';
  if (!S.ustaHed) h += '<div class="btns" style="justify-content:center;margin-top:10px"><button class="g" data-uhed="1" style="min-width:70%">🎁 ' + kkL('İlk üstatlarını çağır (3 hediye çağrı)', 'Call your first masters (3 free calls)') + '</button></div>';
  else h += '<div class="btns wrapb" style="justify-content:center;margin-top:10px"><button class="sm' + (n > 0 ? '' : ' g') + '" data-uc="1"' + (n > 0 ? '' : ' disabled') + '>' + USTA_IKH + ' ' + kkL('Çağır', 'Call') + '</button>' +
    (n >= 10 ? '<button class="sm" data-uc="10">' + USTA_IKH + ' ×10</button>' : '') +
    '<button class="sm g" data-ucm="1"' + ((S.mc || 0) >= USTA_MC ? '' : ' disabled') + '>💎 ' + USTA_MC + kkL(' ile çağır', ' call') + '</button></div>';
  if (S.ustaHed) { const oto = ustaOtoPlan().length; if (oto) h += '<div class="btns" style="justify-content:center;margin-top:8px"><button class="sm" data-uoto="1" style="min-width:70%">🪄 ' + kkL('Boştakileri otomatik yerleştir', 'Auto-place idle masters') + ' (' + oto + ')</button></div>'; }
  h += '<p class="eff" style="margin:10px 0 0"><small>' + kkL('Çağrı: her binanın her 5 seviyesi +1. İcazet: biten yükseltme +1, görev ödülü +3, zafer +1. Bir binada üstat çalıştırmak için o binanın yuvasını Araştırma › Üstatlar dalında aç (Ana bina yuvası açık gelir). Aynı üstat yeniden gelirse yıldız parçası verir; yıldız seviye sınırını yükseltir (5 + 5 × yıldız). 5★ üstadın kendi kartı uyanış parçası (✦) olur; uyanış sınırı 5’er artırır.', 'Calls: +1 for every 5 levels of each building. Licences: +1 per finished upgrade, +3 per quest reward, +1 per victory. To put a master to work in a building, open its slot under Research › Masters (the Town hall slot is open from the start). A repeat raises the star; stars raise the level cap (5 + 5 × stars). A 5★ master’s own cards become awakening shards (✦); each awakening raises the cap by 5.') + '</small></p></article>';
  if (sahip.length) {
    // 17.362: iki sütunlu küçük kartlar; Yükselt ve Ata dokununca açılan pencerede (ustaKartAc)
    h += '<div class="ustl">' + sahip.map(function (u) {
      const sv = K[u.id].sv || 1, cap = ustaCap(u), yer = ustaNerede(u), bed = ustaBedel(sv), uy = ustaUyanabilir(u), hz = uy || sv < cap && icz >= bed;
      return '<button type="button" class="hrow ustt' + (hz ? ' hz' : '') + '" data-uk="' + u.id + '"><span class="usttu">' + ustaSimge(u) + '<span class="ustts"><small class="usty">' + ustaYildizYaz(u) + '</small><small>' + kkL('Sv ', 'Lv ') + sv + '/' + cap + '</small>' + (hz ? '<span class="hpill">' + (uy ? '✦ ' : '⬆ ') + kkL('hazır', 'ready') + '</span>' : '') + '</span></span><b>' + kkEsc(ustaAd(u)) + '</b><small>' + (yer && D[yer] ? '🏠 ' + kkEsc(kkT(D[yer].n)) : '💤 ' + kkL('boşta', 'idle')) + '</small></button>';
    }).join('') + '</div>';
  }
  if (yok.length) h += '<details class="card ustyd"><summary>' + kkL('Henüz gelmeyenler', 'Not yet arrived') + ' (' + yok.length + ')</summary><div class="ustyok">' + yok.map(function (u) { return '<span data-ub="' + u.id + '" title="' + kkEsc(kkL(u.d, u.de)) + '">' + ustaSimge(u, 'ustmi') + ' ' + kkEsc(ustaAd(u)) + ' <small>' + kkEsc(kkT(D[u.b].n)) + '</small></span>'; }).join('') + '</div></details>';
  return h;
}
// üstadın penceresi: nerede çalışıyor, etkisi, Yükselt ve Ata
function ustaKartHtml(u) {
  const c = ustaK()[u.id] || {}, icz = S.icz || 0, sv = c.sv || 1, cap = ustaCap(u), yer = ustaNerede(u), bed = ustaBedel(sv), dolu = sv >= cap;
  return '<div class="ustk"><span class="usti" data-ub="' + u.id + '">' + ustaSimge(u) + '</span><div class="ustm"><b><small class="usty">' + ustaYildizYaz(u) + '</small> <span class="ustsv">' + kkL('Sv ', 'Lv ') + sv + '/' + cap + '</span></b>' +
    '<small>' + kkEsc(kkL(u.d, u.de)) + '</small>' +
    '<small class="ustyer">' + (yer && D[yer] ? '🏠 ' + kkEsc(kkT(D[yer].n)) + ': ' + kkEsc(ustaEtki(u, yer)) + (yer === u.b ? '' : kkL(' (yarım etki)', ' (half effect)')) : (ustaYuva(u.b) ? '💤 ' : '🔒 ') + kkL('boşta · kendi binası: ', 'idle · home: ') + kkEsc(kkT(D[u.b].n)) + ' · ' + kkEsc(ustaEtki(u, u.b)) + (ustaYuva(u.b) ? '' : kkL(' · yuva araştırması gerekli', ' · slot research needed'))) + '</small></div></div>' +
    ustaUyanHtml(u) +
    '<p class="eff" style="margin:10px 0 0"><small>' + kkL('İcazetin: ', 'Your licences: ') + ICZ_IKH + ' ' + fmt(icz) + '</small></p>' +
    '<div class="btns" style="margin-top:8px;justify-content:flex-end"><button class="sm g" data-ua="' + u.id + '">' + kkL('Ata', 'Assign') + '</button><button class="sm' + (dolu || icz < bed ? ' g' : '') + '" data-uy="' + u.id + '"' + (dolu ? ' disabled' : '') + '>' + (dolu ? (ustaTam(u) ? kkL('En yüksek', 'Max') : ustaYildiz(u) >= USTA_YMAX ? kkL('Uyanış gerek', 'Needs awakening') : kkL('Yıldız gerek', 'Needs a star')) : kkL('Yükselt', 'Upgrade') + ' · ' + ICZ_IKH + ' ' + bed) + '</button></div>';
}
function ustaAtaAc(id) { const u = ustaDef(id); if (!u) return; if (!D[u.b] || !(S.lv[u.b] >= 1)) return toast(kkL('Önce ' + kkT(D[u.b].n) + ' binasını kur', 'Build the ' + kkT(D[u.b].n) + ' first')); kahBinaPencere(u.b); }
function ustaKartAc(id) {
  const u = ustaDef(id); if (!u || !ustaVar(u)) return;
  kkMAc(kkEsc(ustaAd(u)), ustaKartHtml(u), function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.uuy) { ustaUyandir(b.dataset.uuy); ustaKartAc(id); }
    else if (b.dataset.uy) { ustaYukselt(b.dataset.uy); ustaSekmeCiz(true); ustaKartAc(id); }
    else if (b.dataset.ua) { kkMKapat(); ustaAtaAc(id); }
  });
}
function ustaSekmeCiz(zorla) {
  const p = document.getElementById('ustaP'); if (!p) return;
  const h = ustaSekmeHtml(); if (p._h !== h) { const d = p.querySelector('.ustyd'), ac = d && d.open; p._h = h; p.innerHTML = h; if (ac) { const y = p.querySelector('.ustyd'); if (y) y.open = true; } }
}
function ustaSekmeKur(pane) {
  if (!pane || document.getElementById('ustaP')) return;
  const h = document.createElement('h2'); h.textContent = kkL('Üstatlar', 'Masters'); h.dataset.bk = 'ustat'; pane.appendChild(h);
  const d = document.createElement('div'); d.id = 'ustaP'; pane.appendChild(d);
  d.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.uhed) return ustaHediye();
    if (b.dataset.uoto) return ustaOtoYerlestir();
    if (b.dataset.uc) return ustaCagir(+b.dataset.uc);
    if (b.dataset.ucm) return ustaCagir(1, true);
    if (b.dataset.uk) return ustaKartAc(b.dataset.uk);
  });
}

/* ---------- bina kartındaki satır ve pencere ---------- */
function kahBinaHtml(k) {
  if (!KAHG[k] || !D[k] || !(S.lv[k] >= 1) || !ustaAcik()) return '';
  const u = ustaBina(k), t = KAHG[k];
  if (u) return '<button class="kahbn on" data-khb="' + k + '"><span class="ustik">' + ustaSimge(u) + '</span><span class="kahbm"><b>' + kkEsc(ustaAd(u)) + ' <small>' + kkL('Sv ', 'Lv ') + ustaSv(u) + ' · ' + ustaYildizKisa(u) + (u.b === k ? '' : kkL(' · misafir', ' · guest')) + '</small></b><small>' + kkEsc(ustaEtki(u, k)) + '</small></span><em>' + kkL('Değiştir', 'Change') + '</em></button>';
  if (!KK_USTA.some(ustaVar)) return '';
  if (!ustaYuva(k)) return '<button class="kahbn" data-khb="' + k + '"><span class="ustik">🔒</span><span class="kahbm"><b>' + kkL('Üstat yuvası kapalı', 'Master slot locked') + '</b><small>' + kkL('Araştırma › Üstatlar: ', 'Research › Masters: ') + kkEsc(kkL(D['uy_' + k].n, arsAd('uy_' + k))) + '</small></span><em>›</em></button>';
  return '<button class="kahbn" data-khb="' + k + '"><span class="ustik">🧑‍🎨</span><span class="kahbm"><b>' + kkL('Üstat ata', 'Assign a master') + '</b><small>' + kkL(t[1], KAHG_EN[t[0]] || t[1]) + kkL(' artar', ' increases') + '</small></span><em>›</em></button>';
}
function kahBinaPencere(k) {
  if (!KAHG[k] || !D[k] || typeof kkMAc !== 'function') return;
  if (!ustaYuva(k)) return ustaYuvaGit(k);
  const t = KAHG[k], simdi = ustaBina(k), G = ustaG();
  const L = KK_USTA.filter(ustaVar).sort(function (a, b) { return ustaOran(b, k) - ustaOran(a, k); });
  const satir = L.map(function (u) {
    const bu = simdi === u, yer = ustaNerede(u);
    const nerede = bu ? kkL('burada çalışıyor', 'works here') : yer && D[yer] ? kkL('şu an ', 'now at ') + kkT(D[yer].n) + kkL(' · buraya alınır', ' · will move here') : kkL('boşta', 'idle');
    return '<button class="sm' + (bu ? '' : ' g') + '" data-ubs="' + u.id + '"' + (bu ? ' disabled' : '') + '><b>' + ustaSimge(u, 'ustmi') + ' ' + kkEsc(ustaAd(u)) + ' <small>' + kkL('Sv ', 'Lv ') + ustaSv(u) + ' · ' + ustaYildizKisa(u) + ' · ' + (u.b === k ? kkL('kendi binası', 'home building') : kkL('yarım etki', 'half effect')) + '</small></b><small>' + kkEsc(ustaEtki(u, k)) + ' · ' + nerede + '</small></button>';
  }).join('');
  const kendi = ustaBinaL(k).map(function (u) { return '<li>' + ustaSimge(u, 'ustmi') + ' <b>' + kkEsc(ustaAd(u)) + '</b> · ' + kkEsc(kkL(u.d, u.de)) + ' · ' + (ustaVar(u) ? '✅' : '🔒 ' + kkL('çağrıyla gelir', 'comes from a call')) + '</li>'; }).join('');
  const g = '<p class="eff kkDet" style="margin:0 0 8px">' + kkL('Bu binada bir üstat çalışırken ' + t[1] + ' artar. Üstat kendi binasında tam, başka binada yarım etki verir. Bu binanın üstatları:', 'While a master works here, ' + (KAHG_EN[t[0]] || t[1]) + ' increases. Full effect at home, half elsewhere. This building’s masters:') + '</p>' +
    '<ul class="eff kkDet" style="margin:0 0 10px;padding-left:18px">' + kendi + '</ul>' +
    (satir ? '<div class="kgg">' + satir + '</div>' : '<p class="eff" style="margin:0">' + kkL('Henüz üstadın yok: Üstat sekmesinden çağır.', 'No masters yet: call one on the Masters tab.') + '</p>') +
    (simdi ? '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-ubs="">' + kkL('Görevden al', 'Unassign') + '</button></div>' : '');
  kkMAc('🧑‍🎨 ' + kkEsc(kkT(D[k].n)) + ' · ' + kkL('Üstat', 'Master'), g, function (e, b) {
    if (!b || b.disabled || b.dataset.ubs == null) return;
    const u = ustaDef(b.dataset.ubs);
    if (u) { const eski = ustaNerede(u); if (eski) delete G[eski]; G[k] = u.id; } else delete G[k];
    kkMKapat(); try { _kkPG.t = 0; } catch (x) { } try { sfx('tap'); } catch (x) { } save(); render(); ustaSekmeCiz(true);
    toast(u ? u.i + ' ' + ustaAd(u) + ' → ' + kkT(D[k].n) + ': ' + ustaEtki(u, k) : kkL((simdi ? ustaAd(simdi) : '') + ' görevden alındı', (simdi ? ustaAd(simdi) : '') + ' was unassigned'));
  });
}

/* bina penceresi (cag.js bdHtml): kısa görünümde üstat satırı, Detay'da ayrıca ayrıntı tablosu (16.1) */
function ustaBdHtml(k, det) {
  if (!KAHG[k] || !D[k] || !(S.lv[k] >= 1) || !ustaAcik()) return '';
  const t = KAHG[k], ad = kkL(t[1], KAHG_EN[t[0]] || t[1]), u = ustaBina(k), yuva = ustaYuva(k);
  let h = '<p class="bdh2">🧑‍🎨 ' + kkL('Üstat', 'Master') + ' <small>' + kkEsc(ad) + '</small></p>';
  const satir = kahBinaHtml(k);
  h += satir ? '<div class="kahbw" style="margin:0 0 4px">' + satir + '</div>' : '<p class="eff" style="margin:0 0 4px">' + (yuva ? kkL('Henüz üstadın yok: Üstat sekmesinden çağır.', 'No masters yet: call one on the Masters tab.') : '🔒 ' + kkL('Yuva kapalı · Araştırma › Üstatlar: ', 'Slot locked · Research › Masters: ') + kkEsc(kkL(D['uy_' + k].n, arsAd('uy_' + k)))) + '</p>';
  if (!det) return h;
  h += '<div class="bdt">';
  if (u) {
    const sv = ustaSv(u), cap = ustaCap(u), sonra = sv < cap ? ustaOran(u, k) / kkLin(sv) * kkLin(sv + 1) : 0;
    h += bdSatir(kkL('Çalışan', 'Working'), kkEsc(ustaAd(u)) + ' · ' + kkL('Sv ', 'Lv ') + sv + '/' + cap + ' · ' + ustaYildizYaz(u));
    h += bdSatir(kkL('Verdiği değer', 'Gives'), kkEsc(ustaEtki(u, k)) + (u.b === k ? kkL(' (kendi binası, tam etki)', ' (home building, full effect)') : kkL(' (misafir, yarım etki)', ' (guest, half effect)')));
    h += bdSatir(kkL('Üstadın sonraki seviyesi', 'Master’s next level'), sonra ? '+%' + ustaYuzde(sonra) + ' · ' + ICZ_IKH + ' ' + ustaBedel(sv) : (ustaTam(u) ? kkL('En yüksek seviye', 'Max level') : ustaYildiz(u) >= USTA_YMAX ? kkL('Uyanış gerek (✦)', 'Needs awakening (✦)') : kkL('Yeni yıldız gerek', 'Needs a star')));
  }
  ustaBinaL(k).forEach(function (x) {
    h += bdSatir(kkL('Binanın üstadı', 'Home master'), ustaSimge(x, 'ustmi') + ' ' + kkEsc(ustaAd(x)) + ' · ' + (ustaVar(x) ? kkL('Sv ', 'Lv ') + ustaSv(x) + ' · ' + kkEsc(ustaEtki(x, k)) + (u === x ? '' : ustaNerede(x) ? kkL(' · başka binada', ' · elsewhere') : kkL(' · boşta', ' · idle')) : '🔒 ' + kkL('çağrıyla gelir', 'comes from a call')));
  });
  return h + '</div>';
}

/* ---------- yeni etkilerin bağlanması ---------- */
function ustaCarp(tip) { try { return kahGorevCarp(tip); } catch (e) { return 1; } }
function ustaSar(ad, fn) { const o = window[ad]; if (typeof o !== 'function' || o._usta) return; const w = function () { return fn(o.apply(this, arguments), arguments); }; w._usta = 1; window[ad] = w; }
// 17.74: sarmalayıcılar açılışta çevrimdışı ilerlemeden ÖNCE de kurulur (köylü sınırı üstatsız kalıyordu)
function ustaCarpSar() {
  ustaSar('kyKapasite', function (r, a) { return a[0] && a[0] !== S.lv ? r : Math.round(r * ustaCarp('koylu')); });
  ustaSar('hznOran', function (r) { return r * ustaCarp('vergi'); });
  ustaSar('revirHiz', function (r) { return r * ustaCarp('sifa'); });
  ustaSar('tcalc', function (c) { const x = ustaCarp('takas'); if (c && x > 1 && c.get > 0) c.get = Math.floor(c.get * x); return c; });
}
function ustaInit() {
  if (window._ustaInit) return; window._ustaInit = 1;
  ustaCarpSar();
  const st = document.createElement('style');
  st.textContent = '.ustp{width:100%;aspect-ratio:1;object-fit:cover;border-radius:50%;display:block;box-sizing:border-box;border:2px solid var(--gold,#C9A145);background:var(--card,#f6eedd);box-shadow:0 1px 3px rgba(0,0,0,.4)}.ustk .usti{flex-basis:64px}.ustc .usti{width:84px}.ustmi{width:1.7em;height:1.7em;border-radius:50%;object-fit:cover;vertical-align:-.5em;box-sizing:border-box;border:1.5px solid var(--gold,#C9A145);box-shadow:0 1px 2px rgba(0,0,0,.35)}' + '.ustei{width:1.5em;height:1.5em;border-radius:6px;vertical-align:-.4em;object-fit:cover}.ustsay .ustei{width:34px;height:34px;vertical-align:-10px}' + '.ustik{font-size:26px;line-height:1;width:34px;text-align:center;flex:0 0 34px}' +
    '.ustuy{display:grid;gap:6px;margin-top:12px;padding:10px 12px;border:1px solid var(--gold,#C9A145);border-radius:12px}.ustuy small{color:var(--mute)}.ustuy button{justify-self:end}.ustub{display:block;height:8px;border-radius:99px;background:var(--line);overflow:hidden}.ustub i{display:block;height:100%;background:var(--gold,#C9A145)}' +
    '@media (max-width:379px){html body .ustl .ustt .usttu{gap:6px}html body .ustl .ustt .ustp{width:42px;height:42px}html body .ustl .ustt .ustts .usty{letter-spacing:-.5px;font-size:11px}}' +
    '.ustsay{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}.ustsay b{display:block;font-size:19px}.ustsay small{color:var(--mute)}' +
    '.ustl{display:grid;gap:10px;margin-top:10px}.ustk{display:flex;gap:12px;align-items:flex-start}.usti{font-size:38px;line-height:1.1;flex:0 0 46px;text-align:center}.ustm{flex:1;min-width:0}.ustm>b{display:block;font-size:16px}.ustm>small{display:block;color:var(--mute);margin-top:2px}.ustm>small.ustyer{color:var(--ok,#4a6b2f);font-weight:700}' +
    '.usty{color:#b8860b;letter-spacing:1px;white-space:nowrap}.ustsv{font-weight:800;white-space:nowrap;align-self:center;margin-right:auto}' +
    '.ustl{grid-template-columns:repeat(2,minmax(0,1fr))}@media (min-width:640px){.ustl{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}}html body .ustl button.ustt{display:flex;flex-direction:column;align-items:stretch;gap:3px;margin:0;padding:10px;min-height:104px;min-width:0;border-radius:14px;text-align:left}.ustt .usttu{display:flex;gap:8px;align-items:center;min-height:50px}.ustt .ustp{width:50px;height:50px;flex:none}.ustt .ustts{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px}.ustt .ustts small{font-size:11.5px;white-space:nowrap}.ustt>b{font-size:14px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}.ustt>small,.ustt .ustts small:not(.usty){color:var(--mute)}.ustt>small{font-size:12px}.ustt .hpill{background:#D9A93C;color:#3a2a08;font-size:10.5px;padding:1px 6px}.ustt.hz{border-color:#D9A93C!important}.ustyd{margin-top:12px}.ustyd summary{cursor:pointer;font-weight:800;min-height:28px}.ustyd .ustyok{margin-top:8px}' +
    '.ustyok{display:flex;flex-wrap:wrap;gap:6px}.ustyok span{padding:4px 8px;border:1px solid var(--line);border-radius:999px;font-size:12.5px;opacity:.75}.ustyok small{color:var(--mute)}' +
    '.ustg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}.ustg.tek{grid-template-columns:minmax(0,220px);justify-content:center}.ustc{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;padding:10px 6px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.ustc.yeni{border-color:#c9a145;box-shadow:0 0 0 2px rgba(201,161,69,.35)}.ustc b{font-size:14px}.ustc small{color:var(--mute);font-size:12px}.ustc em{font-style:normal;font-weight:800;font-size:12.5px;color:#8a5a12}';
  document.head.appendChild(st);
  try { if (typeof ustaBioInit === 'function') ustaBioInit(); } catch (e) { }
  try { ustaSekmeKur(document.getElementById('p-u')); } catch (e) { }
  try { ustaKontrol(); } catch (e) { console.error('usta', e); }
  setInterval(function () { try { ustaKontrol(); ustaSekmeCiz(false); } catch (e) { } }, 1500);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tab[data-t="u"]')) setTimeout(function () { ustaSekmeCiz(true); }, 50); });
}
