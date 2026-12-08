/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ustalar (15.17)
   Komutanlar savaşta, üstatlar şehirde: binalarda artık komutan kartları değil, tarihten ustalar çalışır.
   · Her binanın iki ustası vardır; bina Sv 5 olunca birincisi, Sv 10 olunca ikincisi krallığa katılır (kart çağrısı gerekmez).
   · Bir binada tek usta çalışır. Usta kendi binasında TAM, başka binada YARIM etki verir.
   · Ustanın seviyesi kendi binasının seviyesinin yarısıdır (en çok 25): binasını yükselttikçe ustalaşır.
   · Yeni katılan usta, kendi binası boşsa oraya kendiliğinden yerleşir.
   · Daha önce kahraman atanamayan 8 binaya da usta atanır: Ev (köylü sınırı), Marangozhane (odun), Taşçı atölyesi (taş),
     Surlar (depo), Gözcü kulesi (ganimet), Tüccar (takas oranı), Vergi dairesi (vergi geliri), Revir (iyileşme hızı).
   · Çağ kilidi yok (eski görevlendirme Krallık'ta açılıyordu).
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
const KK_USTA_ESIK = [5, 10]; // binanın 1. ve 2. ustası bu seviyelerde gelir
const USTA_ORAN = { w: .015, s: .015, i: .015, f: .015, a: .015, cap: .02, insa: .01, aras: .01, egit: .01, koylu: .01, loot: .01, takas: .01, vergi: .02, sifa: .02 };

// yeni 8 bina
try {
  Object.assign(KAHG, {
    ev: ['koylu', 'köylü sınırı'], saw: ['w', 'odun üretimi'], mason: ['s', 'taş üretimi'], wall: ['cap', 'depo'],
    tower: ['loot', 'ganimet'], trader: ['takas', 'takas oranı'], vergi: ['vergi', 'vergi geliri'], revir: ['sifa', 'iyileşme hızı']
  });
  Object.assign(KAHG_EN, { koylu: 'villager cap', loot: 'loot', takas: 'trade rate', vergi: 'tax income', sifa: 'healing speed' });
} catch (e) { }

function ustaDef(id) { for (let i = 0; i < KK_USTA.length; i++) if (KK_USTA[i].id === id) return KK_USTA[i]; return null; }
function ustaAd(u) { return kkL(u.ad, u.ne); }
function ustaBinaL(k) { return KK_USTA.filter(function (u) { return u.b === k; }); }
function ustaEsik(u) { return KK_USTA_ESIK[ustaBinaL(u.b).indexOf(u)] || 5; }
function ustaVar(u) { try { return (S.lv[u.b] || 0) >= ustaEsik(u); } catch (e) { return false; } }
function ustaSv(u) { try { return Math.max(1, Math.min(25, Math.ceil((S.lv[u.b] || 0) / 2))); } catch (e) { return 1; } }
function ustaG() { if (!S.ustaG || typeof S.ustaG !== 'object') S.ustaG = {}; return S.ustaG; }
function ustaBina(k) { const u = ustaDef(ustaG()[k]); return u && ustaVar(u) ? u : null; } // o binada çalışan usta
function ustaNerede(u) { const G = ustaG(); for (const k in G) if (G[k] === u.id) return k; return null; }
// u ustası k binasında çalışırsa oran
function ustaOran(u, k) { const t = (KAHG[k] || [])[0]; return (USTA_ORAN[t] || .01) * kkLin(ustaSv(u)) * (u.b === k ? 1 : .5); }
function ustaYuzde(x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); }
function ustaEtki(u, k) { const g = KAHG[k]; return g ? kkL(g[1], KAHG_EN[g[0]] || g[1]) + ' +%' + ustaYuzde(ustaOran(u, k)) : ''; }

// oyunun çarpanlarına bağlanan giriş (cap, üretim, süreler): artık ustalar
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
function kahGorevPencere() { toast(kkL('Binalarda artık üstatlar çalışır: bina kartındaki “Üstat” satırına dokun', 'Masters now work in the buildings: tap the “Master” row on a building card')); }
function kahGorevMetin() { return ''; }

/* ---------- yeni usta gelişi ---------- */
function ustaKontrol() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  if (!S.ustaV || typeof S.ustaV !== 'object') {
    S.ustaV = {}; // ilk kez: komutanların eski bina görevleri kalkar; hazır ustalar sessizce yerleşir
    try { const K = komk().k || {}; for (const id in K) if (K[id] && K[id].gorev) delete K[id].gorev; } catch (e) { }
    S.ustaIlk = 1;
  }
  const G = ustaG(), yeni = [];
  KK_USTA.forEach(function (u) {
    if (S.ustaV[u.id] || !ustaVar(u)) return;
    S.ustaV[u.id] = 1; yeni.push(u);
    if (!G[u.b]) G[u.b] = u.id; // kendi binası boşsa oraya yerleşir
  });
  if (!yeni.length) { S.ustaIlk = 0; return; }
  const sessiz = S.ustaIlk; S.ustaIlk = 0;
  try { _kkPG.t = 0; } catch (e) { }
  if (sessiz) {
    if (yeni.length) setTimeout(function () { try { toast('🧑‍🎨 ' + kkL(yeni.length + ' üstat krallığına katıldı: binalarda artık üstatlar çalışır', yeni.length + ' masters joined your kingdom: masters now work in the buildings')); postaEkle('krallik', '🧑‍🎨 ' + kkL('Üstatlar geldi', 'The masters have arrived'), kkL('Komutanlar savaşta, üstatlar şehirde: ' + yeni.map(ustaAd).join(', ') + '. Her bina Sv 5 ve Sv 10’da bir üstat getirir.', 'Commanders at war, masters in the city: ' + yeni.map(ustaAd).join(', ') + '. Each building brings a master at Lv 5 and Lv 10.'), { ik: '🧑‍🎨' }); } catch (e) { } }, 1800);
  } else yeni.forEach(function (u, i) {
    setTimeout(function () {
      try {
        const yer = ustaNerede(u), m = u.i + ' ' + kkL(ustaAd(u) + ' krallığına katıldı', ustaAd(u) + ' joined your kingdom');
        toast(m + (yer ? ' · ' + kkT(D[yer].n) + ': ' + ustaEtki(u, yer) : kkL(' · bir binaya ata', ' · assign to a building')));
        postaEkle('krallik', m, kkL(u.d, u.de) + (yer ? ' · ' + kkT(D[yer].n) + ': ' + ustaEtki(u, yer) : ''), { ik: u.i });
        sfx('win');
      } catch (e) { }
    }, 900 + i * 1600);
  });
  try { save(); } catch (e) { }
}

/* ---------- bina kartındaki satır ve pencere ---------- */
function kahBinaHtml(k) {
  if (!KAHG[k] || !D[k] || !(S.lv[k] >= 1)) return '';
  const u = ustaBina(k), t = KAHG[k];
  if (u) return '<button class="kahbn on" data-khb="' + k + '"><span class="ustik">' + u.i + '</span><span class="kahbm"><b>' + kkEsc(ustaAd(u)) + ' <small>' + kkL('Sv ', 'Lv ') + ustaSv(u) + (u.b === k ? '' : kkL(' · misafir', ' · guest')) + '</small></b><small>' + kkEsc(ustaEtki(u, k)) + '</small></span><em>' + kkL('Değiştir', 'Change') + '</em></button>';
  const var_ = KK_USTA.some(function (x) { return S.ustaV && S.ustaV[x.id]; }), sira = ustaBinaL(k).filter(function (x) { return !ustaVar(x); })[0];
  if (!var_ && !sira) return '';
  return '<button class="kahbn" data-khb="' + k + '"><span class="ustik">🧑‍🎨</span><span class="kahbm"><b>' + (var_ ? kkL('Üstat ata', 'Assign a master') : kkL('Üstat yok', 'No master yet')) + '</b><small>' +
    (sira ? kkL('Sv ' + ustaEsik(sira) + '’te ' + sira.ad + ' gelir', sira.ne + ' arrives at Lv ' + ustaEsik(sira)) : kkL(t[1], KAHG_EN[t[0]] || t[1]) + kkL(' artar', ' increases')) + '</small></span><em>›</em></button>';
}
function kahBinaPencere(k) {
  if (!KAHG[k] || !D[k] || typeof kkMAc !== 'function') return;
  const t = KAHG[k], simdi = ustaBina(k), G = ustaG();
  const L = KK_USTA.filter(function (u) { return ustaVar(u); }).sort(function (a, b) { return ustaOran(b, k) - ustaOran(a, k); });
  const satir = L.map(function (u) {
    const bu = simdi === u, yer = ustaNerede(u);
    const nerede = bu ? kkL('burada çalışıyor', 'works here') : yer && D[yer] ? kkL('şu an ', 'now at ') + kkT(D[yer].n) + kkL(' · buraya alınır', ' · will move here') : kkL('boşta', 'idle');
    return '<button class="sm' + (bu ? '' : ' g') + '" data-ubs="' + u.id + '"' + (bu ? ' disabled' : '') + '><b>' + u.i + ' ' + kkEsc(ustaAd(u)) + ' <small>' + kkL('Sv ', 'Lv ') + ustaSv(u) + ' · ' + (u.b === k ? kkL('kendi binası', 'home building') : kkL('yarım etki', 'half effect')) + '</small></b><small>' + kkEsc(ustaEtki(u, k)) + ' · ' + nerede + '</small></button>';
  }).join('');
  const kendi = ustaBinaL(k).map(function (u) { return '<li>' + u.i + ' <b>' + kkEsc(ustaAd(u)) + '</b> · ' + kkEsc(kkL(u.d, u.de)) + ' · ' + (ustaVar(u) ? '✅' : '🔒 ' + kkL('bina Sv ' + ustaEsik(u), 'building Lv ' + ustaEsik(u))) + '</li>'; }).join('');
  const g = '<p class="eff" style="margin:0 0 8px">' + kkL('Bu binada bir üstat çalışırken ' + t[1] + ' artar. Üstat kendi binasında tam, başka binada yarım etki verir; seviyesi kendi binasının seviyesinin yarısıdır.', 'While a master works here, ' + (KAHG_EN[t[0]] || t[1]) + ' increases. A master gives full effect at home and half elsewhere; their level is half their home building’s level.') + '</p>' +
    '<ul class="eff" style="margin:0 0 10px;padding-left:18px">' + kendi + '</ul>' +
    (satir ? '<div class="kgg">' + satir + '</div>' : '<p class="eff" style="margin:0">' + kkL('Henüz üstadın yok: bir binayı Sv 5 yapınca o binanın ilk üstadı gelir.', 'No masters yet: raise a building to Lv 5 and its first master arrives.') + '</p>') +
    (simdi ? '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-ubs="">' + kkL('Görevden al', 'Unassign') + '</button></div>' : '');
  kkMAc('🧑‍🎨 ' + kkEsc(kkT(D[k].n)) + ' · ' + kkL('Üstat', 'Master'), g, function (e, b) {
    if (!b || b.disabled || b.dataset.ubs == null) return;
    const u = ustaDef(b.dataset.ubs);
    if (u) { const eski = ustaNerede(u); if (eski) delete G[eski]; G[k] = u.id; } else delete G[k];
    kkMKapat(); try { _kkPG.t = 0; } catch (x) { } try { sfx('tap'); } catch (x) { } save(); render();
    toast(u ? u.i + ' ' + ustaAd(u) + ' → ' + kkT(D[k].n) + ': ' + ustaEtki(u, k) : kkL((simdi ? ustaAd(simdi) : '') + ' görevden alındı', (simdi ? ustaAd(simdi) : '') + ' was unassigned'));
  });
}

/* ---------- yeni etkilerin bağlanması ---------- */
function ustaCarp(tip) { try { return kahGorevCarp(tip); } catch (e) { return 1; } }
function ustaSar(ad, fn) { const o = window[ad]; if (typeof o !== 'function' || o._usta) return; const w = function () { return fn(o.apply(this, arguments), arguments); }; w._usta = 1; window[ad] = w; }
function ustaInit() {
  if (window._ustaInit) return; window._ustaInit = 1;
  ustaSar('kyKapasite', function (r, a) { return a[0] && a[0] !== S.lv ? r : Math.round(r * ustaCarp('koylu')); });
  ustaSar('hznOran', function (r) { return r * ustaCarp('vergi'); });
  ustaSar('revirHiz', function (r) { return r * ustaCarp('sifa'); });
  ustaSar('tcalc', function (c) { const x = ustaCarp('takas'); if (c && x > 1 && c.get > 0) c.get = Math.floor(c.get * x); return c; });
  const st = document.createElement('style'); st.textContent = '.ustik{font-size:26px;line-height:1;width:34px;text-align:center;flex:0 0 34px}'; document.head.appendChild(st);
  try { ustaKontrol(); } catch (e) { console.error('usta', e); }
  setInterval(function () { try { ustaKontrol(); } catch (e) { } }, 2000);
}
