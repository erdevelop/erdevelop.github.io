/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Halkların kaleleri (17.405, Erdal)
   Ana binayla büyüyen 12 kademe (kale.js KL_KAD) oyuncunun halkına göre görünür (fraksiyon.js, S.frk). İnsanlar kale-sv<seviye> resimlerini kullanır,
   ötekiler kale-<halk>-sv<seviye>.webp (sahne/ 1024x1000, bina/ 384x384).
   var: resmi hazır kademeler; listede olmayan kademede İnsanların kalesi ve adı görünür.
   k: her kademenin [ad, açıklama] çiftleri, KL_KAD sırasıyla. Yalnızca tanımlar. */
const KL_HALK = {
  elf: { var: [1, 3, 6, 10, 15, 20, 25, 30, 40, 50, 65, 80], k: [
    [['Dal barınağı', 'Branch shelter'], ['Yaşlı bir ağacın köküne yaslanmış, yapraklarla örtülü küçük bir barınak.', 'A small leaf-covered shelter resting against the roots of an old tree.']],
    [['Kök evi', 'Root house'], ['Kıvrık çatılı ahşap bir ev; direkleri canlı ağaç gövdeleri.', 'A timber house with a curved roof, its posts still living trunks.']],
    [['Orman konağı', 'Woodland manor'], ['Zarif kemerli iki katlı konak ve ağaca kurulu gözcü yuvası.', 'A two-storey manor with graceful arches and a lookout nest in a tree.']],
    [['Yaprak kule', 'Leaf tower'], ['İlk beyaz taş kule: gövdesini sarmaşık sarar, çatısı yaprak biçimli.', 'The first white stone tower, wrapped in ivy, with a leaf-shaped roof.']],
    [['Koru kalesi', 'Grove keep'], ['Beyaz kulenin çevresinde alçak kemerli bir duvar ve küçük bir koru.', 'A low arched wall and a small grove around the white tower.']],
    [['Pınar kalesi', 'Spring castle'], ['Köşelerinde ince kuleler, avlusunda berrak bir pınar.', 'Slender corner towers and a clear spring in the yard.']],
    [['Dört mevsim kalesi', 'Four seasons castle'], ['Dört ince kule ve ağaçların arasına kurulmuş kemerli salonlar.', 'Four slender towers and arched halls set among the trees.']],
    [['Genç meşe hisarı', 'Young oak hold'], ['Avlusunda genç bir meşe büyüyen beyaz kale ve kemerli uzun salonu.', 'A white castle with a young oak in its yard and a long arched hall.']],
    [['Gümüş kuleler', 'Silver towers'], ['Gümüş uçlu yeşil çatılar kalenin dört yanında yükselir.', 'Silver-tipped green roofs rise on every side of the castle.']],
    [['Ay ışığı kalesi', 'Moonlight castle'], ['Kuleleri birbirine bağlayan ince köprüler ve yüksek pencereli bir salon.', 'Fine bridges link the towers around a hall with tall windows.']],
    [['Orman tahtı', 'Forest throne'], ['Kökleri surlara karışmış dev bir ağacı saran beyaz kraliyet kalesi.', 'A white royal castle wrapped around a giant tree whose roots join the walls.']],
    [['Sonsuz bahar sarayı', 'Palace of endless spring'], ['Son hâli: gümüş ve altın yapraklı kuleler, dalların üstünde asılı salonlar ve ışıyan ağaç.', 'The final form: towers leafed in silver and gold, halls hung among the boughs and a glowing tree.']]
  ] },
  ork: { var: [1, 3, 6, 10, 15, 20, 25, 30, 40, 50, 65, 80], k: [
    [['Post çadırı', 'Hide tent'], ['Kemik direkli, postla örtülü bir çadır ve önünde büyük bir ateş.', 'A hide tent on bone poles with a big fire in front.']],
    [['Kabile evi', 'Tribal lodge'], ['Uzun bir post çatı, boynuzlu direkler ve savaş davulu.', 'A long hide-roofed lodge, horned posts and a war drum.']],
    [['Kazık ordugâh', 'Stake camp'], ['Kalın kütüklerden iki katlı bir salon, çevresinde sivri kazıklar.', 'A two-storey hall of thick logs ringed by sharpened stakes.']],
    [['Demir gözcü', 'Iron lookout'], ['Kara taştan ilk kule; tepesini demir dikenler korur.', 'The first tower of black stone, crowned with iron spikes.']],
    [['Diş kalesi', 'Fang keep'], ['Kara kuleyi saran kaba taş duvar ve dev fil dişli kapı.', 'A rough stone wall around the black tower and a gate of giant tusks.']],
    [['Davul hisarı', 'Drum hold'], ['Köşelerinde kütük kuleler, avlusunda gece gündüz çalan davullar.', 'Log towers at the corners and drums that beat day and night.']],
    [['Ocak kalesi', 'Forge castle'], ['Dört köşe kulesi ve kıpkızıl yanan demirci ocakları.', 'Four corner towers and forges that burn deep red.']],
    [['Kara kaya hisarı', 'Black rock hold'], ['İki kat kara taş duvarın üstünde kalın gövdeli ana kule.', 'A massive main tower above two tiers of black stone walls.']],
    [['Demir diken', 'Iron thorn'], ['Demir plakalı sivri çatılar ve dikenli surlar.', 'Pointed roofs plated in iron and walls lined with spikes.']],
    [['Savaş beyi kalesi', 'Warlord castle'], ['Boynuzlu ana kule, kızıl sancaklar ve geniş savaş salonu.', 'A horned main tower, red banners and a wide war hall.']],
    [['Kızıl taht', 'Red throne'], ['Üç kat yükselen kara kale; kapısı dev bir canavar ağzı gibi açılır.', 'A black castle in three tiers whose gate opens like a giant maw.']],
    [['Kıyamet hisarı', 'Doom citadel'], ['Son hâli: dev dişlerle taçlanmış ana kule, erimiş demir akan oluklar ve durmayan ocaklar.', 'The final form: a main tower crowned with giant tusks, channels of molten iron and forges that never sleep.']]
  ] },
  buyucu: { var: [1, 3, 6, 10, 15, 20, 25, 30, 40, 50, 65, 80], k: [
    [['Çırak kulübesi', "Apprentice's hut"], ['Eğri çatılı minik bir kulübe ve önünde ışıldayan küçük bir kristal.', 'A tiny hut with a crooked roof and a small glowing crystal in front.']],
    [['Simya evi', "Alchemist's house"], ['Taş temelli küçük bir ev ve yanında pirinç teleskoplu gözlem çardağı.', 'A small stone-footed house with a brass telescope on a stand beside it.']],
    [['Rün konağı', 'Rune manor'], ['Duvarlarına rünler kazınmış iki katlı konak ve teleskoplu kulesi.', 'A two-storey manor carved with runes, with a telescope tower.']],
    [['Yıldız kulesi', 'Star tower'], ['İlk büyücü kulesi: mor çatısının ucunda bir kristal parlar.', "The first mage tower, a crystal shining at the tip of its purple roof."]],
    [['Kristal kale', 'Crystal keep'], ['Kulenin çevresinde rünlü alçak bir duvar ve kristal fenerler.', 'A low runed wall and crystal lanterns around the tower.']],
    [['Büyü havuzu kalesi', 'Magic pool castle'], ['Küçük köşe kuleleri ve avluda mor ışıkla parlayan büyü havuzu.', 'Small corner towers and a magic pool glowing violet in the yard.']],
    [['Bilgelik hisarı', 'Hold of lore'], ['Kubbeli kütüphane, dört kule ve rünlü bir kapı.', 'A domed library, four towers and a runed gatehouse.']],
    [['Gök hisarı', 'Sky hold'], ['İki kat surun ortasında yıldızları izleyen dev kule.', 'A great star-watching tower amid two tiers of walls.']],
    [['Ametist kuleler', 'Amethyst towers'], ['Mor sivri çatılar ve uçlarında süzülen ametistler.', 'Purple spires with amethysts floating at their tips.']],
    [['Tutulma kalesi', 'Eclipse castle'], ['Pirinç halkalarla çevrili ana kule ve camlı gözlem salonu.', 'A main tower circled by brass rings and a glazed observatory hall.']],
    [['Başbüyücü kalesi', "Archmage's castle"], ['Koyu taştan üç kat, rünlü kapı ve kulelerin üstünde dönen kristaller.', 'Three tiers of dark stone, a runed gate and crystals turning above the towers.']],
    [['Yıldız tahtı', 'Star throne'], ['Son hâli: göğe asılı kuleler, altın yıldız halkaları ve kalbi atan dev kristal.', 'The final form: towers hung in the sky, golden star rings and a giant crystal that beats like a heart.']]
  ] }
};
/* kademenin halka göre ad eki: resmi hazırsa halk anahtarı, yoksa '' (İnsanların kalesi). halk verilmezse oyuncunun halkı */
function klHalk(i, halk) { const h = halk === undefined ? (typeof frkK === 'function' ? frkK() : '') : halk, H = h && Object.prototype.hasOwnProperty.call(KL_HALK, h) && KL_HALK[h]; return H && H.var.indexOf(KL_KAD[i][0]) >= 0 ? h : ''; }
function klKadDosya(i, halk) { const h = klHalk(i, halk); return 'kale-' + (h ? h + '-' : '') + 'sv' + KL_KAD[i][0]; }
function klKadAd(i, halk) { const h = klHalk(i, halk); return h ? KL_HALK[h].k[i][0] : KL_KAD[i][3]; }
/* haritadaki öteki oyuncular için tek harf (senlik.js snPv, beşinci alan) */
const KL_HALK_H = { elf: 'e', ork: 'o', buyucu: 'b' };
function klHalkHarf() { const h = typeof frkK === 'function' ? frkK() : ''; return h && KL_HALK[h] && KL_HALK[h].var.length ? KL_HALK_H[h] : ''; }
function klHalkOku(x) { for (const h in KL_HALK_H) if (KL_HALK_H[h] === x) return h; return ''; }
/* 17.409 (Erdal): kale dışındaki binalar da halkın tarzında; seviyeyle değişmez, İnsanlarınki aynı kalır.
   Resimler sahne/<halk>-<bina>.webp (512x512, taban KI_YENI hizasında) ve bina/<halk>-<bina>.webp (384x384). Listede olmayan bina İnsanların resmini gösterir. */
const BN_LISTE = ["wood", "saw", "farm", "meclis", "ev", "stone", "iron", "well", "store", "mason", "tower", "trader", "inf", "spear", "arch", "cav", "univ", "cat", "revir", "vergi"];
const BN_YENI2 = ['wood', 'saw', 'farm', 'meclis']; // 17.410: Büyücülerin ilk dördü kubbeli tarzda yeniden çizildi
const BN_HALK = { elf: BN_LISTE, ork: BN_LISTE, buyucu: BN_LISTE };
/* binanın halka göre resim yolu; halkın resmi yoksa '' */
function bnHalkYol(tur, k) { const h = typeof frkK === 'function' ? frkK() : ''; return h && Object.prototype.hasOwnProperty.call(BN_HALK, h) && BN_HALK[h].indexOf(k) >= 0 ? 'kucuk-krallik/' + tur + '/' + h + '-' + k + '.webp?v=' + (h === 'buyucu' && BN_YENI2.indexOf(k) >= 0 ? 2 : 1) : ''; }
/* 17.413: Büyücü salonu (mage) ve Simya kulesinin üç hâli (simya-1..3), halka göre. Resim sahne/<halk>-<ad>.webp, 512 geniş, taban tam genişlik;
   [o: taban ortasının yüksekliği, hw: boy/en]. Kesme betiği /mnt/project-files/kucuk-krallik/halk-binalar/kes5.py yazar. */
const BN_OZEL = { elf: { 'mage': [0.695, 0.936], 'simya-1': [0.637, 0.787], 'simya-2': [0.706, 0.971], 'simya-3': [0.738, 1.092] }, ork: { 'mage': [0.706, 0.973], 'simya-1': [0.638, 0.791], 'simya-2': [0.707, 0.975], 'simya-3': [0.719, 1.016] }, buyucu: { 'mage': [0.716, 1.008], 'simya-1': [0.649, 0.814], 'simya-2': [0.698, 0.947], 'simya-3': [0.726, 1.043] } };
function bnOzel(ad) { const h = typeof frkK === 'function' ? frkK() : '', H = h && Object.prototype.hasOwnProperty.call(BN_OZEL, h) && BN_OZEL[h], r = H && H[ad]; return r ? { yol: 'kucuk-krallik/sahne/' + h + '-' + ad + '.webp?v=1', o: r[0], hw: r[1] } : null; }
/* yel değirmeni: 12 karelik dönen şerit (3840x320), halka göre (17.413) */
function bnDegirmenYol() { const h = typeof frkK === 'function' ? frkK() : ''; return 'kucuk-krallik/sus/degirmen-' + (h && Object.prototype.hasOwnProperty.call(BN_HALK, h) ? h : 'kare') + '.webp?v=1'; }
/* şehirdeki resimler: halk seçilince ya da değişince (klUygula çağırır) */
function bnHalkUygula() {
  const dg = document.querySelector('svg.scene image.kiDeg'), dy = bnDegirmenYol(); if (dg && dg.getAttribute('href') !== dy) dg.setAttribute('href', dy);
  try { bycSahne(); simSahne(); } catch (e) { }
  const bm = document.querySelector('#c-mage>.bimg'), my = binaResimYol('mage'); if (bm && bm.getAttribute('src') !== my) bm.setAttribute('src', my);
  for (const k in KOY_YER) {
    if (k === 'main') continue; const g = $('g-' + k), im = g && g.querySelector('image.kkres'); if (!im) continue;
    const y = bnHalkYol('sahne', k) || koySahneYol(k); if (im.getAttribute('href') !== y) im.setAttribute('href', y);
    const bi = document.querySelector('#c-' + k + '>.bimg'), by = binaResimYol(k); if (bi && by && bi.getAttribute('src') !== by) bi.setAttribute('src', by); // yapı kartı
  }
}
