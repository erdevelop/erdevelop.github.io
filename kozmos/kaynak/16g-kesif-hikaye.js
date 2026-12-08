/* ================= keşif hikâyeleri: kayıp uygarlıklar, yeni türler, efsanevi canlılar, garip olaylar, koleksiyon ================= */
Object.assign(KOD_KAT, { uyg: ['🏺 Kayıp uygarlıklar', '🏺 Lost civilisations'], efs: ['🐉 Efsanevi canlılar', '🐉 Legendary creatures'], gar: ['❓ Garip olaylar', '❓ Strange events'] });
DESEN.kadim = ['Kadim yazıt', 'Ancient script']; IZR.kadim = '235,205,140'; IZAD.kadim = ['🏺 Kadim iz', '🏺 Ancient trail'];
Object.assign(UNVAN, { arkeolog: ['Arkeolog', 'Archaeologist'], zoolog: ['Zoolog', 'Zoologist'], efsAvci: ['Efsane avcısı', 'Legend hunter'], oncu: ['Öncü', 'Pioneer'] });

/* ---- kayıp uygarlıklar ---- */
const ARK = {
  saat: { e: '⚙', ad: ['Saatçiler', 'The Clockmakers'], ne: ['Zamanı ölçen değil, üreten mühendisler. Galaksiye dağılmış saat kuleleri onların makinesinin parçaları.', 'Engineers who did not measure time but made it. The clock towers across the galaxy are parts of their machine.'], P: [
    ['Her şeyi ölçtüler: yıldızların nefesini, gezegenlerin kalp atışını.', 'They measured everything: the breath of stars, the heartbeat of planets.'],
    ['Galaksiye dağılmış dev saat kuleleri aslında birbirine bağlı tek bir makineydi.', 'The giant clock towers scattered across the galaxy were one connected machine.'],
    ['Makine zamanı saymıyordu; zamanı üretiyordu.', 'The machine did not count time; it made it.'],
    ['Bir gün dişlilerden biri durdu ve bir sistemde yüzyıl bir anda geçti.', 'One day a gear stopped, and a century passed in an instant in one system.'],
    ['Saatçiler hatayı onarmak için kendi zamanlarını makineye bağladı.', 'To fix the fault the Clockmakers bound their own time to the machine.'],
    ['Her onarım onları biraz daha yaşlandırdı.', 'Every repair aged them a little more.'],
    ['Son Saatçi son dişliyi yerine taktığında artık bir saniyesi bile kalmamıştı.', 'When the last Clockmaker set the final gear, they had not a second left.'],
    ['Makine hâlâ çalışıyor. Duyduğun o hafif tıkırtı evrenin kalbi.', 'The machine still runs. That faint ticking you hear is the heart of the universe.']] },
  sarki: { e: '🎶', ad: ['Şarkıcılar', 'The Singers'], ne: ['Taşı sesle yontan, şehirlerini tek bir notanın üstünde taşıyan bir halk.', 'A people who carved stone with sound and held their cities up on a single note.'], P: [
    ['Taşı keskiyle değil, sesle yontarlardı.', 'They carved stone not with chisels but with sound.'],
    ['Şehirleri tek bir notanın titreşimiyle havada dururdu.', 'Their cities floated on the vibration of a single note.'],
    ['Her çocuk doğduğunda yeni bir nota icat edilirdi.', 'Each child born brought a new note into the world.'],
    ['Bin yıl boyunca hiçbir şarkı iki kez söylenmedi.', 'For a thousand years no song was sung twice.'],
    ['Sonra bir gün susmayı keşfettiler ve sessizlik onları büyüledi.', 'Then one day they discovered silence, and it enchanted them.'],
    ['Şehirler birer birer yere indi; kimse onları tutan notayı söylemiyordu.', 'One by one the cities came down; no one sang the note that held them.'],
    ['Son Şarkıcı şarkısını kristallere sakladı ki bir gün biri bulsun.', 'The last Singer hid their song in crystals so that someone would one day find it.'],
    ['Şarkı söyleyen gezegenler onların sesi. Dinlersen nakaratı sen de bilirsin.', 'The singing planets are their voice. Listen, and you will know the chorus too.']] },
  tohum: { e: '🌱', ad: ['Tohumcular', 'The Sowers'], ne: ['Çorak dünyalara yaşam ekerek galaksiyi dolaşan bahçıvanlar.', 'Gardeners who roamed the galaxy sowing life on barren worlds.'], P: [
    ['Çorak dünyalara yaşam tohumu ekerek galaksiyi gezdiler.', 'They roamed the galaxy sowing the seeds of life on barren worlds.'],
    ['Her tohum bir milyon yıl sonra filizlenecek şekilde ayarlanmıştı.', 'Each seed was set to sprout a million years later.'],
    ['Hasadı hiçbir zaman göremeyeceklerini biliyorlardı.', 'They knew they would never see the harvest.'],
    ['Okyanus dünyalarının ilk balıkları onların bahçelerinden kaçmıştı.', 'The first fish of the ocean worlds escaped from their gardens.'],
    ['Bazı tohumlar yanlış yere düştü; zehirli dünyalar o kazaların mirası.', 'Some seeds fell in the wrong place; the toxic worlds are the legacy of those accidents.'],
    ['Tohumcular son tohumu nereye ekeceklerini uzun süre tartıştı.', 'The Sowers argued long over where to plant the last seed.'],
    ['Sonunda onu küçük, mavi, sıradan bir gezegene bıraktılar.', 'In the end they left it on a small, blue, ordinary planet.'],
    ['O gezegenin adı Dünya’ydı. Sen onların hasadısın.', 'That planet was called Earth. You are their harvest.']] },
  ayna: { e: '🪞', ad: ['Aynacılar', 'The Mirror-makers'], ne: ['Işığı büküp saklayan, geceyi unutup rüya görmeyi yeniden öğrenen bir uygarlık.', 'A civilisation that bent and stored light, forgot night, and had to learn to dream again.'], P: [
    ['Işığı bükmeyi, katlamayı ve saklamayı öğrendiler.', 'They learned to bend, fold and store light.'],
    ['Yıldız ışığını aynalarla toplayıp gezegenlerini sonsuz gündüze boğdular.', 'Gathering starlight with mirrors, they drowned their worlds in endless day.'],
    ['Gece olmayınca uyumayı unuttular.', 'Without night they forgot how to sleep.'],
    ['Rüya göremeyen bir uygarlık yavaş yavaş hayal kurmayı da unuttu.', 'A civilisation that could not dream slowly forgot how to imagine.'],
    ['Genç bir Aynacı tek bir aynayı ters çevirdi ve ilk gölgeyi yarattı.', 'A young Mirror-maker turned one mirror around and made the first shadow.'],
    ['Gölgenin içinde herkes ilk kez uyudu ve aynı rüyayı gördü.', 'In that shadow everyone slept for the first time and dreamed the same dream.'],
    ['Rüyalarında bir yolculuk vardı; uyandıklarında aynalarını bırakıp yola çıktılar.', 'Their dream was of a journey; when they woke they left their mirrors and set off.'],
    ['Gölge gezegenler onların yatak odası. Hâlâ orada uyuyan biri var.', 'The shadow planets were their bedrooms. Someone is still sleeping there.']] },
  derin: { e: '🕳', ad: ['Derinlerdekiler', 'The Deep Ones'], ne: ['Kara deliklerin kıyısında, zamanın neredeyse durduğu yerde yaşayan yalnız bir halk.', 'A lonely people who lived at the edge of black holes, where time almost stops.'], P: [
    ['Kara deliklerin olay ufkunun hemen kıyısında yaşadılar.', 'They lived right at the edge of black-hole event horizons.'],
    ['Orada zaman öyle yavaş akardı ki bir sohbet dışarıda bin yıl sürerdi.', 'Time ran so slowly there that one conversation lasted a thousand years outside.'],
    ['Bir galaksinin doğuşunu ve ölümünü bir öğle yemeğinde izleyebilirlerdi.', 'They could watch a galaxy be born and die over lunch.'],
    ['Dışarıya mesaj gönderdiler; cevaplar ancak yıldızlar söndüğünde geldi.', 'They sent messages out; the answers came only when the stars went dark.'],
    ['Yalnızlıklarını kimse anlamadı, çünkü kimse yeterince uzun yaşamadı.', 'No one understood their loneliness, because no one lived long enough.'],
    ['Bir gün dışarı çıkmaya karar verdiler.', 'One day they decided to come out.'],
    ['Ufkun ötesine geçtiklerinde evren onlara tamamen yabancıydı.', 'When they crossed the horizon, the universe was a stranger to them.'],
    ['Hâlâ aramızdalar; bizi çok hızlı konuşan kuşlar gibi izliyorlar.', 'They are still among us, watching us like birds that talk too fast.']] },
  yolcu: { e: '⛵', ad: ['Son Yolcular', 'The Last Voyagers'], ne: ['Galaksiden galaksiye göç eden, yol boyunca fenerler ve halka dünyalar bırakan gezginler.', 'Wanderers who migrated from galaxy to galaxy, leaving beacons and ring worlds along the way.'], P: [
    ['Bir galaksiden ötekine yürüyen tek uygarlık onlardı.', 'They were the only civilisation to walk from one galaxy to another.'],
    ['Gemileri içinde ormanlar ve denizler taşıyan koca dünyalardı.', 'Their ships were whole worlds carrying forests and seas within.'],
    ['Yolculuk o kadar uzundu ki hedefi kimse hatırlamıyordu.', 'The voyage was so long that no one remembered the destination.'],
    ['Kuşaklar boyunca yol, yolculuğun kendisi oldu.', 'Over generations, the road became the journey itself.'],
    ['Uğradıkları her galaksiye bir fener bıraktılar.', 'They left a beacon in every galaxy they passed.'],
    ['Fenerlerin ışığı bir harita çiziyor; sonu bilinmeyen bir harita.', 'The beacons’ light draws a map, one whose end is unknown.'],
    ['Son kayıtta yalnızca şu yazıyor: “Kıyıyı gördük.”', 'The last record says only: “We have seen the shore.”'],
    ['Kıyının ne olduğunu bilmiyoruz. Ama halka dünyalar onların bıraktığı limanlar.', 'We do not know what the shore is. But the ring worlds are the harbours they left.']] },
};
for (const k in ARK) { const o = ARK[k]; KODX['u:' + k] = ['uyg', o.e, o.ad, o.ne, ['Kalıntılarda ve kadim anıtlarda bu uygarlığın bir parçasını bul', 'Find a fragment of this civilisation in ruins or ancient monuments']]; }
const ARK_K = Object.keys(ARK);
const arkL = () => ST.ark && typeof ST.ark === 'object' && !Array.isArray(ST.ark) ? ST.ark : (ST.ark = {});
const arkBolge = (sx, sy) => ARK_K[h32(Math.floor(sx / 16), Math.floor(sy / 16), 6464) % ARK_K.length];
function arkParca(sx, sy, kaynak) {
  if (sx == null) { sx = Math.floor(SH.x / SEK); sy = Math.floor(SH.y / SEK); }
  const A = arkL(), civ = arkBolge(sx, sy), C = ARK[civ], n0 = Math.min(8, A[civ] | 0);
  if (n0 >= 8) { const od = 1200; kazan(od, 'kesif'); duyur('🏺 ' + T(`${L(C.ad)} hikâyesi tamam`, `The ${L(C.ad)} story is complete`), 'kesif', `+${SAYI(od)} 💰 · ` + T('Başka bölgelerde başka uygarlıkların izleri var', 'Other regions hold traces of other civilisations')); return; }
  const kat = gMod(sx, sy, 'ark') > 1 && n0 < 7 && Math.random() < 0.5 ? 2 : 1, n = Math.min(8, n0 + kat); A[civ] = n; ST.arkN = (ST.arkN || 0) + kat; kodAc('u:' + civ); bilimEkle(4 * kat); kazan(600 * kat, 'kesif');
  const metin = `<img src="kozmos/kart/u-${civ}.webp" alt="" style="width:100%;max-width:340px;aspect-ratio:16/9;object-fit:cover;border-radius:14px;display:block;margin:0 auto 10px" onerror="this.remove()">` + C.P.slice(n0, n).map(x => '“' + L(x) + '”').join('<br><br>'), bas = `${C.e} ${L(C.ad)} · ${T('parça', 'fragment')} ${n}/8`;
  const goster = () => { if (diyalogAcik) { duyur('🏺 ' + bas, 'galaksi', L(C.P[n - 1]).slice(0, 90)); return; } diyalogSec([[bas, bas], [(kaynak ? `<small class="alt">${kaynak}</small><br>` : '') + metin, (kaynak ? `<small class="alt">${kaynak}</small><br>` : '') + metin]], [[T('📖 Kodekste oku', '📖 Read in the codex'), T('Bütün parçalar Ambar → Kodeks’te', 'All fragments in Hold → Codex'), () => ambarAc('kod')], [T('👍 Devam', '👍 Continue'), '', () => { }]]); };
  SES.galaksi(); setTimeout(goster, 400); defter(`🏺 ${C.ad[0]}: ${n}. parçayı buldum.`, `🏺 ${C.ad[1]}: I found fragment ${n}.`);
  if (n >= 8) {
    kazan(15000, 'kesif'); bilimEkle(40); ilkDene('u_' + civ, C.e + ' ' + L(C.ad)); const tam = ARK_K.filter(k => (A[k] | 0) >= 8).length;
    setTimeout(() => { duyur('🏆 ' + T('Kayıp uygarlık çözüldü: ', 'Lost civilisation solved: ') + L(C.ad), 'galaksi', `+${SAYI(15000)} 💰 · 🔬 +40 · ${tam}/6`); SES.galaksi(); }, 3500);
    if (tam >= 3 && !KOZM.desen.includes('kadim')) { KOZM.desen.push('kadim'); setTimeout(() => duyur('🎨 ' + T('Yeni gemi deseni: Kadim yazıt', 'New ship pattern: Ancient script'), 'galaksi', T('Sezon yolu → Görünüm', 'Season pass → Looks')), 6000); }
    if (tam >= 6) { if (!KOZM.unvan.includes('arkeolog')) KOZM.unvan.push('arkeolog'); if (!KOZM.iz.includes('kadim')) KOZM.iz.push('kadim'); kazan(60000, 'kesif'); setTimeout(() => duyur('👑 ' + T('Altı uygarlığın hepsi çözüldü!', 'All six civilisations solved!'), 'galaksi', `+${SAYI(60000)} 💰 · 🏷 ${L(UNVAN.arkeolog)} · 🔥 ${L(IZAD.kadim)}`), 8000); }
  }
  kaydet();
}

/* ---- yeni türler: parçalardan üretilen canlılar ---- */
const TGOV = [['🐙', 'mürekkepçi', 'inkling'], ['🦎', 'sürüngen', 'crawler'], ['🦋', 'kanatlı', 'flutterer'], ['🐛', 'tırtıl', 'wriggler'], ['🦀', 'kabuklu', 'shellback'], ['🪼', 'medüz', 'jelly'], ['🐟', 'yüzgeçli', 'finner'], ['🦔', 'dikenli top', 'spineball']];
const TDES = [['benekli', 'spotted'], ['çizgili', 'striped'], ['saydam', 'glassy'], ['pullu', 'scaled'], ['tüylü', 'furry'], ['ışıltılı', 'glowing'], ['halkalı', 'ringed'], ['taş derili', 'stone-skinned']];
const TREN = [['mavi', 'blue'], ['mor', 'violet'], ['altın', 'golden'], ['zümrüt', 'emerald'], ['kızıl', 'crimson'], ['gümüş', 'silver'], ['turkuaz', 'turquoise'], ['gece karası', 'jet-black']];
const TDAV = [['sürü halinde dolaşır', 'roams in herds'], ['yalnızca gece çıkar', 'only comes out at night'], ['şarkı söyler', 'sings'], ['ışıkla beslenir', 'feeds on light'], ['her şeyi taklit eder', 'mimics everything'], ['rüzgârla uçar', 'rides the wind'], ['toprağı kazar', 'burrows'], ['uyurken yürür', 'sleepwalks']];
const turL = () => Array.isArray(ST.turP) ? ST.turP : (ST.turP = []);
function turBilgi(id) { const r = rng(h32(id.length, [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7), 4747)), g = (r() * 8) | 0, d = (r() * 8) | 0, rn = (r() * 8) | 0, v = (r() * 8) | 0; return { g, d, rn, v, ad: isim(r, 2), e: TGOV[g][0] }; }
const turAd = B => `${B.ad} · ${T(`${TREN[B.rn][0]} ${TDES[B.d][0]} ${TGOV[B.g][1]}`, `${TDES[B.d][1]} ${TREN[B.rn][1]} ${TGOV[B.g][2]}`)}`;
function turUret(p, idx) {
  const id = p.id + '#' + idx, Lt = turL(); if (Lt.includes(id)) return null; Lt.push(id); if (Lt.length > 300) Lt.shift(); ST.turN = (ST.turN || 0) + 1;
  const B = turBilgi(id), G = ST.turG = Array.isArray(ST.turG) ? ST.turG : [], V = ST.turV = Array.isArray(ST.turV) ? ST.turV : [];
  if (!G.includes(B.g)) G.push(B.g); if (!V.includes(B.v)) V.push(B.v); kazan(250, 'kesif'); bilimEkle(2);
  duyur(B.e + ' ' + T('Yeni tür: ', 'New species: ') + '<b>' + esc(turAd(B)) + '</b>', 'kesif', T(`${L(TDAV[B.v])} · ${ST.turN}. tür`, `${L(TDAV[B.v])} · species #${ST.turN}`));
  if (G.length >= 8 && !ST.turGT) { ST.turGT = 1; kazan(8000, 'kesif'); bilimEkle(20); setTimeout(() => duyur('📗 ' + T('Bütün gövde aileleri bulundu!', 'Every body family found!'), 'galaksi', `+${SAYI(8000)} 💰 · 🔬 +20`), 2500); }
  if (V.length >= 8 && !ST.turVT) { ST.turVT = 1; kazan(8000, 'kesif'); bilimEkle(20); setTimeout(() => duyur('📗 ' + T('Bütün davranışlar gözlendi!', 'Every behaviour observed!'), 'galaksi', `+${SAYI(8000)} 💰 · 🔬 +20`), 3000); }
  if (ST.turN >= 100 && !KOZM.unvan.includes('zoolog')) { KOZM.unvan.push('zoolog'); setTimeout(() => duyur('🏷 ' + T('Unvan: Zoolog', 'Title: Zoologist'), 'galaksi', T('100 tür keşfettin', 'You discovered 100 species')), 3500); }
  return B;
}
function turBul(p, tur) { try { turUret(p, tur); setTimeout(() => efsDene(p, 'yuzey'), 1500); } catch (e) { } }
function turHtml() {
  const Lt = turL(), G = ST.turG || [], V = ST.turV || []; let h = `<div class="alt" style="margin:14px 0 2px;font-weight:900;color:var(--ink)">🧬 ${T('Keşfedilen türler', 'Discovered species')} <small style="color:var(--mute)">${SAYI(ST.turN || 0)}</small></div>`;
  h += `<div class="alt" style="font-size:12px">${T('Her gezegenin canlıları kendine özgü. Yüzey taramalarında ve inişlerde yenilerini bulursun. 8 gövde ailesi ve 8 davranışın hepsi ödüllü; 100 tür 🏷 Zoolog.', 'Every planet’s life is unique. Find more in surface scans and landings. All 8 body families and all 8 behaviours give rewards; 100 species earns 🏷 Zoologist.')}</div>`;
  h += `<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0">${TGOV.map((g, i) => `<span title="${L([g[1], g[2]])}" style="font-size:20px;opacity:${G.includes(i) ? 1 : 0.2}">${g[0]}</span>`).join('')}<span class="alt" style="margin-left:auto;font-size:12px">${G.length}/8 · ${T('davranış', 'behaviours')} ${V.length}/8</span></div>`;
  for (const id of Lt.slice(-6).reverse()) { const B = turBilgi(id); h += `<div class="satir"><div>${B.e} <b>${esc(turAd(B))}</b><small>${L(TDAV[B.v])}</small></div></div>`; }
  return h;
}

/* ---- efsanevi canlılar: yalnızca belirli özellikteki gezegenlerde ---- */
const EFS = {
  ejder: { e: '🐉', oz: 'kristal', s: 0.35, ad: ['Kristal ejderi', 'Crystal dragon'], ne: ['Kristal yüzeylerde yaşayan, pulları ışığı kıran dev bir sürüngen.', 'A giant reptile of crystal worlds whose scales split the light.'] },
  simsek: { e: '🦅', oz: 'firtina', s: 0.1, ad: ['Şimşek kuşu', 'Thunderbird'], ne: ['Fırtına bulutlarının içinde yuva yapan, kanatlarından kıvılcım saçan bir kuş.', 'A bird nesting inside storm clouds, sparks trailing from its wings.'] },
  ada: { e: '🐢', oz: 'adalar', s: 0.35, ad: ['Ada kaplumbağası', 'Island turtle'], ne: ['Sırtında bir orman taşıyan, havada süzülen kaplumbağa. Yüzen adaların bazıları aslında onlar.', 'A turtle gliding through the air with a forest on its back. Some floating islands are really them.'] },
  balina: { e: '🐋', oz: 'biyolum', s: 0.3, ad: ['Işık balinası', 'Light whale'], ne: ['Işıldayan denizlerin en büyük canlısı; şarkısı gece tarafını aydınlatır.', 'The largest creature of the glowing seas; its song lights up the night side.'] },
  semender: { e: '🦎', oz: 'volkan', s: 0.35, ad: ['Ateş semenderi', 'Fire salamander'], ne: ['Lav içinde yüzen, volkanların ağzında güneşlenen bir semender.', 'A salamander that swims in lava and basks in volcano mouths.'] },
  kralice: { e: '🦑', oz: 'mercan', s: 0.5, ad: ['Mercan kraliçesi', 'Coral queen'], ne: ['Bütün resifi yöneten dev bir mürekkepçi; resif onun bedeni olabilir.', 'A giant inkling ruling the whole reef; the reef may be her body.'] },
  ruh: { e: '🦌', oz: 'aurora', s: 0.12, ad: ['Kutup ruhu', 'Aurora spirit'], ne: ['Kutup ışıklarının altında görünüp kaybolan, boynuzları ışıktan bir geyik.', 'A stag with antlers of light that appears and vanishes under the auroras.'] },
  bekci: { e: '🦉', oz: 'agac', s: 0.5, ad: ['Gök ağacı bekçisi', 'Sky-tree warden'], ne: ['Atmosferin dışına uzanan ağaçların tepesinde yaşayan bilge bir baykuş.', 'A wise owl living atop trees that reach beyond the atmosphere.'] },
  kelebek: { e: '🦋', oz: 'cam', s: 0.5, ad: ['Cam kelebek', 'Glass butterfly'], ne: ['Kanatları cam çölün kumundan; uçarken tınlıyor.', 'Its wings are made of glass-desert sand; it chimes as it flies.'] },
  cicek: { e: '🌺', oz: 'kalp', s: 0.8, ad: ['Kalp çiçeği', 'Heart flower'], ne: ['Atan kalp gezegeninin ritmiyle açılıp kapanan çiçek. Belki de gezegenin kalbi o.', 'A flower that opens and closes to the beating planet’s rhythm. Perhaps it is the planet’s heart.'] },
  kedi: { e: '🐈‍⬛', oz: 'golge', s: 0.8, ad: ['Gölge kedisi', 'Shadow cat'], ne: ['Işığı yutan gezegenin tek sakini; yalnızca göz kırptığında görünür.', 'The only resident of the light-eating planet; seen only when it blinks.'] },
  kurt: { e: '🐺', oz: 'yanki', s: 0.35, ad: ['Yankı kurdu', 'Echo wolf'], ne: ['Şarkı söyleyen gezegenlerde, kristallerle birlikte uluyan kurtlar.', 'Wolves on singing planets that howl along with the crystals.'] },
};
for (const k in EFS) { const o = EFS[k]; KODX['e:' + k] = ['efs', o.e, o.ad, o.ne, [`Yalnızca ${OZL[o.oz].e} ${OZL[o.oz].ad[0]} olan gezegenlerde; yüzey ya da çekirdek taraması yap`, `Only on planets with ${OZL[o.oz].e} ${OZL[o.oz].ad[1]}; do a surface or core scan`]]; }
const efsL = () => Array.isArray(ST.efs) ? ST.efs : (ST.efs = []);
function efsDene(p, kaynak) {
  const L2 = gezOzl(p), E = efsL(); for (const k in EFS) { const o = EFS[k]; if (E.includes(k) || !L2.includes(o.oz) || Math.random() > o.s) continue;
    E.push(k); kodAc('e:' + k); kazan(5000, 'kesif'); bilimEkle(25); SES.galaksi(); ilkDene('t_' + k, o.e + ' ' + L(o.ad)); defter(`${o.e} Efsanevi bir canlı gördüm: ${o.ad[0]}.`, `${o.e} I saw a legendary creature: ${o.ad[1]}.`);
    const bas = o.e + ' ' + T('Efsanevi canlı!', 'Legendary creature!'), m = `<img src="kozmos/kart/e-${k}.webp" alt="" style="width:100%;max-width:340px;aspect-ratio:1;object-fit:cover;border-radius:14px;display:block;margin:0 auto 10px;box-shadow:0 0 0 2px rgba(255,200,87,.5)" onerror="this.remove()"><b>${L(o.ad)}</b><br>${L(o.ne)}<br><small class="alt">${esc(p.ad)} · +${SAYI(5000)} 💰 · 🔬 +25 · ${E.length}/12</small>`;
    if (!diyalogAcik) diyalogSec([[bas, bas], [m, m]], [[T('🤩 İnanılmaz', '🤩 Incredible'), '', () => { }]]); else duyur(bas, 'galaksi', L(o.ad));
    if (E.length >= 12 && !KOZM.unvan.includes('efsAvci')) { KOZM.unvan.push('efsAvci'); kazan(50000, 'kesif'); setTimeout(() => duyur('👑 ' + T('Bütün efsanevi canlıları gördün!', 'You have seen every legendary creature!'), 'galaksi', `+${SAYI(50000)} 💰 · 🏷 ${L(UNVAN.efsAvci)}`), 4000); }
    kaydet(); return k; }
  return null;
}

/* ---- garip olaylar: çok nadir, tek seferlik küçük hikâyeler ---- */
const GAR = {
  sinyal: { e: '📡', ad: ['Hayalet sinyal', 'Ghost signal'], m: ['Yakında bir yardım çağrısı var. Kayıtlara göre bu gemi 300 yıl önce kaybolmuş.', 'A distress call nearby. According to the records this ship vanished 300 years ago.'], s: [{ l: ['Sinyali izle', 'Follow the signal'], git: ['Gemi bomboş, ama seyir defterinde eski bir harita parçası var.', 'The ship is empty, but its log holds a piece of an old map.'], od: { k: 3000, p: 1 } }, { l: ['Görmezden gel', 'Ignore it'], o: ['Sinyal birkaç saniye sonra susuyor.', 'The signal falls silent a few seconds later.'], od: {} }] },
  dongu: { e: '🔁', ad: ['Tekrarlayan an', 'The repeating moment'], m: ['Aynı kuyruklu yıldız üçüncü kez önünden geçiyor. Saatin aynı dört saniyeyi tekrar ediyor.', 'The same comet passes you for the third time. Your clock keeps repeating the same four seconds.'], s: [{ l: ['Motorlara tam güç ver', 'Full power to the engines'], o: ['Döngü kırıldı; sensörlerde açıklanamayan veriler kaldı.', 'The loop breaks; unexplained data remains on your sensors.'], od: { b: 25 } }, { l: ['İzlemeye devam et', 'Keep watching'], o: ['Dördüncü geçişte kuyruklu yıldızın yüzeyinde kendi geminin yansımasını görüyorsun.', 'On the fourth pass you see your own ship reflected on the comet.'], od: { b: 10, k: 1500 } }] },
  koloni: { e: '🏚', ad: ['Haritada olmayan koloni', 'The colony not on any map'], m: ['Hiçbir kayıtta olmayan bir koloniden yayın: “Bize ulaşan ilk gemi sensin.”', 'A broadcast from a colony that appears in no record: “You are the first ship to reach us.”'], s: [{ l: ['Koloniye git', 'Go to the colony'], git: ['Koloni yok; yalnızca bin yıllık bir verici ve senin için bırakılmış bir kutu.', 'There is no colony; only a thousand-year-old transmitter and a box left for you.'], od: { k: 5000 } }, { l: ['Yayını kaydet', 'Record the broadcast'], o: ['Kayıt arşive eklendi.', 'The recording is added to the archive.'], od: { b: 8 } }] },
  gelecek: { e: '✉', ad: ['Gelecekten mesaj', 'A message from the future'], m: ['Mesaj senin adınla imzalı ve yarının tarihini taşıyor: “Sola dönme.”', 'The message is signed with your name and dated tomorrow: “Don’t turn left.”'], s: [{ l: ['Sağa dön', 'Turn right'], o: ['Sağda küçük, kârlı bir hurda bulutu var.', 'To the right drifts a small, profitable cloud of scrap.'], od: { k: 2500 } }, { l: ['Sola dön', 'Turn left'], o: ['Bir asteroide sürttün; ama sensörler mesajın kaynağını kaydetti.', 'You scrape an asteroid, but your sensors record where the message came from.'], od: { h: 15, b: 25 } }] },
  sarki: { e: '🎵', ad: ['Şarkı söyleyen asteroit', 'The singing asteroid'], m: ['Bir asteroit telsizine bir ninni söylüyor.', 'An asteroid is singing a lullaby into your radio.'], s: [{ l: ['Dinle', 'Listen'], o: ['Şarkı bitince kendini dinlenmiş hissediyorsun.', 'When the song ends you feel rested.'], od: { b: 15, c: 40 } }, { l: ['Kaydet ve sat', 'Record and sell it'], o: ['Kayıt limanlarda çok tutuldu.', 'The recording is a hit at the ports.'], od: { k: 2500 } }] },
  goz: { e: '👁', ad: ['Dev göz', 'The giant eye'], m: ['Bir nebulanın içinde gezegen büyüklüğünde bir göz sana bakıp kırpıyor.', 'Inside a nebula, a planet-sized eye looks at you and blinks.'], s: [{ l: ['Selam ver', 'Wave hello'], o: ['Göz yavaşça kapanıyor. Yakıt göstergen bir anda doluyor.', 'The eye slowly closes. Your fuel gauge fills in an instant.'], od: { f: 1, b: 15 } }, { l: ['Hızla uzaklaş', 'Get away fast'], o: ['Kaçarken fazladan yakıt yaktın.', 'You burn extra fuel fleeing.'], od: { y: -5 } }] },
  pilot: { e: '🧑‍🚀', ad: ['Uyuyan pilot', 'The sleeping pilot'], m: ['Bir kaçış kapsülünde 80 yıldır uyuyan bir pilot. Uykusunda senin adını sayıklıyor.', 'A pilot asleep in an escape pod for 80 years, murmuring your name in their sleep.'], s: [{ l: ['Kapsülü kurtar', 'Rescue the pod'], git: ['Pilot uyanıyor, teşekkür ediyor ve sana eski bir yıldız haritası veriyor.', 'The pilot wakes, thanks you and hands you an old star chart.'], od: { k: 4000, b: 10, m: 1 } }, { l: ['Yoluna bırak', 'Let it drift'], o: ['Kapsül karanlıkta kayboluyor.', 'The pod drifts into the dark.'], od: {} }] },
  ayna: { e: '🪞', ad: ['Ayna gemi', 'The mirror ship'], m: ['Tam karşında senin gemin var: aynı renk, aynı çizik.', 'Right in front of you is your own ship: the same colour, the same scratch.'], s: [{ l: ['El salla', 'Wave'], o: ['O da el sallıyor, ama bir saniye geç.', 'It waves back, one second late.'], od: { b: 20 } }, { l: ['Yaklaş', 'Move closer'], o: ['Bir yansımaymış; uzay burada ışığı katlıyor.', 'It was a reflection; space folds light here.'], od: { b: 10, k: 1000 } }] },
  cicek: { e: '🌸', ad: ['Boşlukta çiçek', 'A flower in the void'], m: ['Hiçbir gezegenin olmadığı yerde, boşlukta açmış bir çiçek.', 'Far from any planet, a flower has bloomed in empty space.'], s: [{ l: ['Örnek al', 'Take a sample'], o: ['Örnek laboratuvarda yeni bir tür olarak kaydedildi.', 'The lab logs the sample as a new species.'], od: { t: 1, b: 10 } }, { l: ['Fotoğrafla', 'Photograph it'], o: ['Fotoğraf galaksi gazetesinin kapağında.', 'Your photo makes the galaxy newspaper’s front page.'], od: { k: 1200 } }] },
  tuccar: { e: '🧳', ad: ['Zaman tüccarı', 'The time merchant'], m: ['“Sana bir saat satarım; karşılığında bir anını alırım.”', '“I’ll sell you an hour, in exchange for one of your memories.”'], s: [{ l: ['Kabul et', 'Accept'], o: ['Neyi unuttuğunu hatırlamıyorsun, ama cüzdanın dolu.', 'You don’t remember what you forgot, but your wallet is full.'], od: { k: 6000 } }, { l: ['Reddet', 'Refuse'], o: ['Tüccar gülümseyip kayboluyor.', 'The merchant smiles and vanishes.'], od: { b: 6 } }] },
  yavru: { e: '🐋', ad: ['Kayıp balina yavrusu', 'The lost whale calf'], m: ['Küçük bir uzay balinası annesini arıyor ve gemini takip ediyor.', 'A small space whale is looking for its mother and follows your ship.'], s: [{ l: ['Annesine götür', 'Take it to its mother'], git: ['Anne balina sevinçle şarkı söylüyor; şarkısı gövdeni onarıyor.', 'The mother whale sings with joy; the song mends your hull.'], od: { cf: 1, b: 20 } }, { l: ['Uzaktan izle', 'Watch from afar'], o: ['Yavru sonunda kendi yolunu buluyor.', 'The calf finally finds its own way.'], od: { b: 5 } }] },
  kapi: { e: '🚪', ad: ['Boşlukta kapı', 'A door in space'], m: ['Uzayın ortasında, tek başına duran ahşap bir kapı.', 'A wooden door standing alone in the middle of space.'], s: [{ l: ['Kapıyı çal', 'Knock'], o: ['Kapı aralanıyor; içeride bir kütüphane ve senin için ayrılmış bir sayfa var.', 'The door creaks open: a library inside, and a page set aside for you.'], od: { p: 1, b: 15 } }, { l: ['Geçip git', 'Pass by'], o: ['Arkana baktığında kapı yok.', 'When you look back, the door is gone.'], od: {} }] },
  saat: { e: '⏰', ad: ['Duran saatler', 'The stopped clocks'], m: ['Gemideki bütün saatler aynı anda 12:00’de durdu.', 'Every clock on board stopped at 12:00 at the same moment.'], s: [{ l: ['Bekle', 'Wait'], o: ['Saatler yeniden çalıştığında yakıt deposu dolu.', 'When the clocks start again, the fuel tank is full.'], od: { f: 1 } }, { l: ['Saatleri tamir et', 'Fix the clocks'], o: ['İçlerinde tanımadığın bir dişli buldun.', 'Inside you find a gear you do not recognise.'], od: { b: 12, k: 600 } }] },
  isik: { e: '⭐', ad: ['Yıldız çocuğu', 'The star child'], m: ['Küçük bir ışık topu gemini takip ediyor ve kokpitin camına dokunuyor.', 'A small ball of light follows your ship and taps on the cockpit glass.'], s: [{ l: ['İçeri al', 'Let it in'], git: ['Işık seni bir yıldız fidanlığına götürüyor ve kardeşlerine katılıyor.', 'The light leads you to a stellar nursery and joins its siblings.'], od: { b: 40 } }, { l: ['Kovala', 'Chase it'], o: ['Işık kaçarken arkasında parlayan bir iz bırakıyor.', 'The light flees, leaving a glittering trail.'], od: { k: 1500 } }] },
  mars: { e: '🎺', ad: ['Enkazdaki marş', 'The anthem in the wreck'], m: ['Eski bir savaş gemisinin enkazından hâlâ bir marş çalıyor.', 'An anthem still plays from the wreck of an old warship.'], s: [{ l: ['Sonuna kadar dinle', 'Listen to the end'], o: ['Marşın son notaları bir kasa şifresiymiş.', 'The final notes turn out to be a safe’s combination.'], od: { k: 3500, b: 5 } }, { l: ['Hoparlörü kapat', 'Switch it off'], o: ['Sessizlik. Enkazdan biraz hurda topluyorsun.', 'Silence. You salvage a little scrap.'], od: { k: 1500 } }] },
  dans: { e: '👯', ad: ['Dans eden yıldızlar', 'The dancing stars'], m: ['İki küçük yıldız birbirinin etrafında vals yapar gibi dönüyor.', 'Two little stars circle each other as if waltzing.'], s: [{ l: ['İzle', 'Watch'], o: ['Dansın ritmini kaydettin.', 'You recorded the rhythm of the dance.'], od: { b: 15 } }, { l: ['Arasından geç', 'Fly between them'], o: ['Gövde ısındı, ama kuyruklarından değerli gaz topladın.', 'The hull heats up, but you scoop valuable gas from their tails.'], od: { h: 12, k: 3500 } }] },
  yagmur: { e: '🌧', ad: ['Uzayda yağmur', 'Rain in space'], m: ['Gemiye damlalar vuruyor. Uzayda yağmur yağması imkânsız.', 'Drops patter on the hull. Rain in space is impossible.'], s: [{ l: ['Örnek al', 'Take a sample'], o: ['Damlalar saf su değil; içlerinde minik canlılar var.', 'The drops are not plain water; tiny creatures live inside.'], od: { t: 1, b: 15 } }, { l: ['Depoya doldur', 'Fill the tank'], o: ['Yağmur yakıta karışıp depoyu doldurdu.', 'The rain mixes with the fuel and tops up the tank.'], od: { y: 25 } }] },
  harita: { e: '🗺', ad: ['Yaşayan harita', 'The living map'], m: ['Ekrandaki harita kendi kendine yeni sistemler çizmeye başladı.', 'The map on your screen starts drawing new systems by itself.'], s: [{ l: ['Çizimi takip et', 'Follow the drawing'], o: ['Haritada uzak sistemler belirdi (?).', 'Distant systems appear on the map (?).'], od: { m: 1, b: 10 } }, { l: ['Haritayı sıfırla', 'Reset the map'], o: ['Çizimler siliniyor, ama bir an tanıdık bir yüz görüyorsun.', 'The drawings fade, but for a moment you see a familiar face.'], od: { b: 5 } }] },
  klon: { e: '🧬', ad: ['Kopya gezegen', 'The copy planet'], m: ['Yörüngede Yeni Umut’un birebir kopyası duruyor, ama bütünüyle boş.', 'An exact copy of New Hope hangs in orbit, completely empty.'], s: [{ l: ['İn ve incele', 'Land and investigate'], git: ['Boş sokaklarda yalnızca kadim bir yazıt buldun.', 'In the empty streets you find only an ancient inscription.'], od: { p: 1, k: 2500 } }, { l: ['Uzaklaş', 'Leave'], o: ['Arkana baktığında gezegen yok.', 'When you look back, the planet is gone.'], od: { b: 5 } }] },
  paket: { e: '🎁', ad: ['Kuyruklu yıldızdaki paket', 'The parcel on the comet'], m: ['Bir kuyruklu yıldıza bağlı, üstünde “Açma!” yazan bir paket.', 'A parcel tied to a comet, labelled “Do not open!”'], s: [{ l: ['Aç', 'Open it'], o: ['İçinden bir avuç eski kredi çipi çıktı.', 'Inside: a handful of old credit chips.'], od: { k: 4000 } }, { l: ['Kuyruklu yıldıza geri bağla', 'Tie it back on'], o: ['Paket “teşekkürler” diye yanıp sönüyor ve sana bir veri dosyası gönderiyor.', 'The parcel blinks “thank you” and sends you a data file.'], od: { b: 18 } }] },
  fisilti: { e: '🌑', ad: ['Kara delikten fısıltı', 'Whisper from the dark'], m: ['Telsizden, bir kara deliğin içinden geldiği söylenen bir fısıltı duyuluyor.', 'A whisper on the radio, said to come from inside a black hole.'], s: [{ l: ['Cevap ver', 'Answer'], o: ['Cevabın geri döndü, ama yüz yıl yaşlanmış olarak.', 'Your reply comes back, a hundred years older.'], od: { b: 30, h: 8 } }, { l: ['Telsizi kapat', 'Switch off the radio'], o: ['Fısıltı bir süre daha kafanda yankılanıyor.', 'The whisper echoes in your head a little longer.'], od: {} }] },
  goc: { e: '🐦', ad: ['Kozmik göç', 'The cosmic migration'], m: ['Binlerce ışık kuşu bir galaksiden ötekine göç ediyor.', 'Thousands of light-birds are migrating from one galaxy to another.'], s: [{ l: ['Onlara eşlik et', 'Fly with them'], o: ['Sürüyle uçmak yakıt yaktı ama eşsiz kayıtlar topladın.', 'Flying with the flock cost fuel, but you gathered unique records.'], od: { y: -10, b: 30 } }, { l: ['Yol ver', 'Make way'], o: ['Sürü teşekkür eder gibi bir tur atıp geçiyor.', 'The flock circles once, as if in thanks, and passes on.'], od: { b: 6 } }] },
  meteor: { e: '☄', ad: ['Altın meteor', 'The golden meteor'], m: ['Saf altından bir meteor yakınından geçti ve yavaşlıyor.', 'A meteor of pure gold flies past and is slowing down.'], s: [{ l: ['Peşine düş', 'Chase it'], git: ['Meteor bir asteroide çarpıp parçalandı; parçaları topladın.', 'The meteor hits an asteroid and shatters; you collect the pieces.'], od: { k: 6000 } }, { l: ['Bırak gitsin', 'Let it go'], o: ['Altın parıltı ufukta kayboluyor.', 'The golden glint disappears over the horizon.'], od: {} }] },
  sonda: { e: '🤖', ad: ['Satranççı sonda', 'The chess probe'], m: ['Bin yıldır kendini onaran bir sonda seninle satranç oynamak istiyor.', 'A probe that has repaired itself for a thousand years wants to play chess with you.'], s: [{ l: ['Oyna', 'Play'], o: ['Uzun bir oyun oldu. Sonda kaybetmeyi çok sevdi ve sana hediyeler verdi.', 'A long game. The probe loved losing and gave you gifts.'], od: { k: 3000, b: 10 } }, { l: ['Reddet', 'Decline'], o: ['Sonda üzgün bir bip sesiyle uzaklaşıyor.', 'The probe drifts away with a sad beep.'], od: {} }] },
  yazi: { e: '✍', ad: ['Yıldızlarla yazı', 'Writing in the stars'], m: ['Yıldızlar bir anlığına harflere dizilip senin adını yazıyor.', 'For a moment the stars line up into letters spelling your name.'], s: [{ l: ['Fotoğrafla', 'Photograph it'], o: ['Fotoğraf pilotlar arasında elden ele dolaşıyor.', 'The photo is passed around among pilots.'], od: { k: 1200, b: 10 } }, { l: ['Cevap yaz', 'Write back'], o: ['Yıldızlar kısa bir “merhaba” ile karşılık veriyor.', 'The stars reply with a short “hello”.'], od: { b: 20 } }] },
  balon: { e: '🎈', ad: ['Uzayda balon', 'A balloon in space'], m: ['Bir çocuğun balonu süzülüyor; ipine bağlı not: “Kim bulursa arkadaşım olsun.”', 'A child’s balloon drifts by; the note tied to it reads: “Whoever finds this, be my friend.”'], s: [{ l: ['Cevap yaz ve bırak', 'Write back and let go'], o: ['Balon yoluna devam ediyor. Belki bir gün cevap gelir.', 'The balloon floats on. Maybe one day a reply will come.'], od: { b: 10 } }, { l: ['Notu sakla', 'Keep the note'], o: ['Notu kokpitin camına yapıştırdın.', 'You stick the note to the cockpit glass.'], od: { k: 500, b: 5 } }] },
  okyanus: { e: '🌊', ad: ['Uzay okyanusu', 'The space ocean'], m: ['Su buharından dev bir küre; içinde balıklar yüzüyor.', 'A giant sphere of water vapour, fish swimming inside.'], s: [{ l: ['Örnek al', 'Take a sample'], o: ['Balıklar yeni bir tür olarak kaydedildi.', 'The fish are logged as a new species.'], od: { t: 1, b: 15 } }, { l: ['İçinden geç', 'Fly through it'], o: ['Serin su gövdeyi soğuttu ve çiziklerini kapattı.', 'The cool water chills the hull and seals its scratches.'], od: { c: 60 } }] },
  bekci: { e: '🗿', ad: ['Kadim bekçi', 'The ancient guardian'], m: ['Bir anıt gözlerini açıyor: “Bilgi mi, servet mi?”', 'A monument opens its eyes: “Knowledge, or wealth?”'], s: [{ l: ['Bilgi', 'Knowledge'], o: ['Bekçi sana kayıp bir uygarlığın sırrını fısıldıyor.', 'The guardian whispers a lost civilisation’s secret.'], od: { b: 35, p: 1 } }, { l: ['Servet', 'Wealth'], o: ['Anıtın dibinden kredi çipleri dökülüyor.', 'Credit chips pour from the base of the monument.'], od: { k: 8000 } }] },
  ses: { e: '📻', ad: ['Kendi sesin', 'Your own voice'], m: ['Telsizden kendi sesin geliyor; söylediklerin on saniye sonra gerçekleşiyor.', 'Your own voice comes over the radio; what you say comes true ten seconds later.'], s: [{ l: ['“Bir yıldız kaysın”', '“Let a star fall”'], o: ['Bir yıldız kayıyor. Dileğini tuttun.', 'A star falls. You make a wish.'], od: { b: 15 } }, { l: ['“Kredi yağsın”', '“Let it rain credits”'], o: ['Hurda yağmuru başladı; içinden kredi çipleri çıkıyor.', 'A shower of scrap begins, full of credit chips.'], od: { k: 2500 } }] },
  kiyi: { e: '♾', ad: ['Evrenin kıyısı', 'The edge of the universe'], m: ['Ötesinde hiçbir şey olmayan bir sınır. Sensörler yalnızca “son” yazıyor.', 'A boundary with nothing beyond. Your sensors display only “end”.'], s: [{ l: ['Dokun', 'Touch it'], o: ['Sınır geri çekiliyor. Evren az önce biraz daha büyüdü.', 'The boundary recedes. The universe just grew a little bigger.'], od: { b: 50, k: 5000 } }, { l: ['Geri dön', 'Turn back'], o: ['Bazı kapılar kapalı kalsa daha iyi.', 'Some doors are better left closed.'], od: { b: 10 } }], sart: () => sayK('s') >= 150 },
};
for (const k in GAR) { const o = GAR[k]; KODX['z:' + k] = ['gar', o.e, o.ad, o.m, ['Çok nadir; uzayda dolaşırken bir gün karşına çıkar', 'Very rare; one day it finds you while you roam']]; }
const garL = () => Array.isArray(ST.garip) ? ST.garip : (ST.garip = []);
let garT = 0;
function odUygula(od) {
  const y = []; if (!od) return '';
  if (od.k) { kazan(od.k, 'kesif'); y.push('+' + SAYI(od.k) + ' 💰'); } if (od.b) { bilimEkle(od.b); y.push('🔬 +' + od.b); }
  if (od.y) { yakit = Math.max(0, Math.min(tank(), yakit + od.y)); y.push('⛽ ' + (od.y > 0 ? '+' : '') + od.y); } if (od.f) { yakit = tank(); y.push('⛽ ' + T('dolu', 'full')); }
  if (od.c) { can = Math.min(maxCan(), can + od.c); y.push('🛡 +' + od.c); } if (od.cf) { can = maxCan(); y.push('🛡 ' + T('onarıldı', 'repaired')); } if (od.h) { hasar(od.h, true); y.push('💥 -' + od.h); }
  if (od.t) { const s = sistem(Math.floor(SH.x / SEK), Math.floor(SH.y / SEK)), p = s && s.gez[0]; if (p) setTimeout(() => turUret(p, 50 + ((Math.random() * 900) | 0)), 1500); else { const id = 'g' + Date.now(); setTimeout(() => turUret({ id }, 1), 1500); } }
  if (od.m) { const S = Array.isArray(ST.gor) ? ST.gor : (ST.gor = []), sx0 = Math.floor(SH.x / SEK), sy0 = Math.floor(SH.y / SEK); let n = 0; for (let i = 0; i < 60 && n < 5; i++) { const a = Math.random() * TAU, d = 4 + Math.random() * 12, sx = sx0 + Math.round(Math.cos(a) * d), sy = sy0 + Math.round(Math.sin(a) * d), tm = temel(sx, sy); if (tm && !KESIF.has('s:' + tm.k) && !S.some(z => z[0] === sx && z[1] === sy)) { S.push([sx, sy]); n++; } } if (S.length > 60) S.splice(0, S.length - 60); y.push('🗺 +' + n); }
  if (od.p) setTimeout(() => arkParca(null, null, '❓'), 2500);
  kaydet(); return y.join(' · ');
}
const garipHedef = () => { const A = ST.garipA; return A && typeof A === 'object' && GAR[A.k] && Number.isFinite(A.x) && Number.isFinite(A.y) && Date.now() - (A.t || 0) < 2 * 36e5 ? A : null; };
function garipBaslat(k) {
  const G = GAR[k]; if (!G) return false; const S = garL(); if (!S.includes(k)) S.push(k); kodAc('z:' + k); ilkDene('z_' + k, G.e + ' ' + L(G.ad)); SES.galaksi();
  const bas = G.e + ' ' + L(G.ad);
  diyalogSec([[bas, bas], [L(G.m), L(G.m)]], G.s.map(s => [L(s.l), s.git ? T('📍 Haritada işaretlenir', '📍 Marked on the map') : '', () => {
    if (s.git) { const a = Math.random() * TAU, d = SEK * (1.6 + Math.random() * 1.2); ST.garipA = { k, i: G.s.indexOf(s), x: SH.x + Math.cos(a) * d, y: SH.y + Math.sin(a) * d, t: Date.now() }; wp = { x: ST.garipA.x, y: ST.garipA.y, k: '', ad: G.e + ' ' + L(G.ad) }; if (mod === 'oto') oto = { x: ST.garipA.x, y: ST.garipA.y, dur: 300, ad: wp.ad }; duyur('📍 ' + T('Rota kuruldu', 'Route set'), 'kesif', mesafeYaz(d)); kaydet(); return; }
    const sn = odUygula(s.od); setTimeout(() => { const m = L(s.o) + (sn ? `<br><small class="alt">${sn}</small>` : ''); diyalogSec([[bas, bas], [m, m]], [[T('👍 Tamam', '👍 OK'), '', () => { }]]); }, 250);
  }]));
  defter(`${G.e} ${G.ad[0]}: tuhaf bir şey yaşadım.`, `${G.e} ${G.ad[1]}: something strange happened.`); kaydet(); return true;
}
function garipAdim(dt) {
  const A = garipHedef(); if (!A && ST.garipA) ST.garipA = null;
  if (A && !diyalogAcik && !limanP && Math.hypot(A.x - SH.x, A.y - SH.y) < 1400) { const G = GAR[A.k], s = G.s[A.i] || G.s[0]; ST.garipA = null; if (wp && wp.x === A.x) wp = null; const sn = odUygula(s.od), bas = G.e + ' ' + L(G.ad), m = L(s.git || s.o) + (sn ? `<br><small class="alt">${sn}</small>` : ''); SES.galaksi(); diyalogSec([[bas, bas], [m, m]], [[T('👍 Tamam', '👍 OK'), '', () => { }]]); return; }
  garT += dt; if (garT < 15) return; garT = 0;
  if (A || diyalogAcik || limanP || kapsul || SH.warp > 0.3 || sayK('s') < 10 || HM.acik) return;
  const sx = Math.floor(SH.x / SEK), sy = Math.floor(SH.y / SEK); if (Math.random() > (1 / 240) * gMod(sx, sy, 'gar') * (DEV.garip ? 200 : 1)) return;
  const S = garL(), L2 = Object.keys(GAR).filter(k => !S.includes(k) && (!GAR[k].sart || GAR[k].sart())); if (!L2.length) return; garipBaslat(L2[(Math.random() * L2.length) | 0]);
}
function garipCiz() { const A = garipHedef(); if (!A) return; const [X, Y] = W2S(A.x, A.y); if (X < -60 || X > W + 60 || Y < -60 || Y > H + 60) return; const v = 0.5 + 0.5 * Math.sin(performance.now() / 300); ctx.save(); ctx.strokeStyle = `rgba(255,200,87,${(0.4 + 0.5 * v).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, 18 + v * 8, 0, TAU); ctx.stroke(); ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText(GAR[A.k].e, X, Y + 7); ctx.restore(); }

/* ---- kodeks eki: ilk bulanlar, uygarlık parçaları, özet ---- */
const ILK_K = { o: 'o_', d: 'd_', e: 't_', u: 'u_', z: 'z_' };
function kodEk(k) {
  const [p, ad] = k.split(':'); let h = '';
  if (p === 'u' && ARK[ad]) { const n = Math.min(8, arkL()[ad] | 0); h += `<small style="color:var(--altin)">📜 ${n}/8 ${T('parça', 'fragments')}</small>` + ARK[ad].P.slice(0, n).map((x, i) => `<small style="opacity:.9">${i + 1}. ${L(x)}</small>`).join(''); }
  if (p === 'o' && OZL[ad]) h += `<small style="color:${NDR[OZL[ad].n].c}">${L(NDR[OZL[ad].n].ad)} · ${T('bulundu', 'found')} ×${ozlS()[ad] || 0}</small>`;
  if (p === 'd' && DCT[ad]) h += `<small style="color:${NDR[DCT[ad].n].c}">${L(NDR[DCT[ad].n].ad)} · ${T('bulundu', 'found')} ×${dcTur()[ad] || 0}</small>`;
  const ik = ILK_K[p] && ILK_K[p] + ad; if (ik && !(p === 'o' && OZL[ad] && OZL[ad].n < 2) && !(p === 'd' && DCT[ad] && DCT[ad].n < 2)) { const ben = ilkL().includes(ik), n = ben ? pilotAd() : AG.ilkAd(ik); if (n) h += `<small style="color:#FFC857">🥇 ${T('Evrende ilk bulan', 'First in the universe')}: ${esc(n)}${ben ? ' ⭐' : ''}</small>`; }
  return h;
}
function kesOzetHtml() {
  const say = (o, f) => Object.keys(o).filter(f).length, oz = say(OZL, k => ozlS()[k]), dc = say(DCT, k => dcTur()[k]), ar = ARK_K.reduce((a, k) => a + Math.min(8, arkL()[k] | 0), 0), ef = efsL().length, ga = garL().length, gt = say(GTUR, k => KOD.has('gt:' + k)), il = ilkL().length;
  const kut = (e, ad, n, N) => `<div style="padding:7px 4px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.04);text-align:center;font-weight:800;font-size:11.5px"><div style="font-size:19px">${e}</div>${ad}<div style="color:var(--altin);font-size:13px">${N ? SAYI(n) + '/' + N : SAYI(n)}</div></div>`;
  if (il >= 5 && !KOZM.unvan.includes('oncu')) KOZM.unvan.push('oncu');
  return `<div class="alt" style="margin:0 0 4px;font-weight:900;color:var(--ink)">🌟 ${T('Keşif koleksiyonu', 'Discovery collection')}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:4px 0 10px">${kut('🌟', T('Özellik', 'Features'), oz, 25)}${kut('🌌', T('Derin uzay', 'Deep space'), dc, 20)}${kut('🏺', T('Parça', 'Fragments'), ar, 48)}${kut('🐉', T('Efsane', 'Legends'), ef, 12)}${kut('❓', T('Garip', 'Strange'), ga, Object.keys(GAR).length)}${kut('🌀', T('Galaksi', 'Galaxies'), gt, 7)}${kut('🧬', T('Tür', 'Species'), ST.turN || 0, 0)}${kut('🥇', T('İlk buluş', 'Firsts'), il, 0)}</div>`;
}
function kesAc() { $('menu').hidden = true; ambarAc('kod'); }
$('kesBtn').addEventListener('click', kesAc);
