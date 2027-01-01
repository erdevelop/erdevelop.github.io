/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Yeni açılanlar tanıtım kartı (17.305)
   17.306: dört özel simge (b-ruh, b-mistik, b-birlikyeri, b-arskademe).
   Erdal: "örneğin Revir açıldı; bunu oyun başındaki komşu krallık hediyesi gibi ekranda gösterelim, ne işe yaradığıyla".
   · Yeni bir bina ya da özellik açılınca ortada bir kart çıkar: resim, ad, ne işe yaradığı, nerede olduğu ve "Git" düğmesi.
   · Aynı anda birkaç şey açılırsa (çağ atlayınca) tek kartta sırayla gösterilir (1/5, Sonraki ›). Görülen bir daha çıkmaz.
     ✕ ile kapatınca sıradaki kartlar da görülmüş sayılır; hepsinin adı posta kutusuna tek mektupla yazılır.
   · Eski kayıtlar: bu özellik ilk çalıştığında zaten açık olan her şey görülmüş sayılır (S.ynk). Listeye yeni öğe eklenince
     YNK_SURUM artırılır: o anda açık olan yeni öğeler de görülmüş sayılır, yalnız bundan sonra açılanlar kart olur.
   · Çakışma: başka bir pencere açıkken, sekme tanıtımı sürerken, oyun başlamadan ya da komşu hediyesi açılmadan gösterilmez;
     bir pencere kapandıktan sonra 3 sn bekler. Sekme içindeki özellikler o sekme açılmadan gösterilmez (sekmenin kendi tanıtımı var).
   Kayıt: S.ynk = { id: 1 }, S.ynkV = sürüm. Ana oyun betiğinden ÖNCE yüklenir; ynkInit icerikInit içinden çağrılır.
   Yeni bir bina eklenince YNK_BINA'ya açıklamasını, yeni bir özellik eklenince YNK_OZ'e satırını ekle ve YNK_SURUM'u artır. */

const YNK_SURUM = 5, YNK_BEKLE = 3000, YNK_GIT_BEKLE = 15000;
// binaların "ne işe yarar" metni (bina D'den, resim bina/<k>.webp)
const YNK_BINA = {
  ev: ['Köylülerin yaşadığı yer. Nüfusu artırır; daha çok köylü binalarda çalışır ve üretim büyür.', 'Where your villagers live. Raises population, so more villagers work in your buildings and output grows.'],
  wood: ['Odun üretir. Neredeyse her inşaat ve yükseltme odun ister.', 'Produces wood. Almost every build and upgrade needs wood.'],
  stone: ['Taş üretir. Sağlam binalar, surlar ve kuleler için gerekir.', 'Produces stone. Needed for sturdy buildings, walls and towers.'],
  farm: ['Yemek üretir. Köylüleri ve askerleri besler, asker eğitiminde de harcanır.', 'Produces food. Feeds villagers and soldiers and is spent on training.'],
  well: ['Su üretir. Köylülerin ve askerlerin ihtiyacıdır, eğitimde de harcanır.', 'Produces water. Villagers and soldiers need it, and training uses it.'],
  store: ['Kaynakların saklandığı yer. Depo dolunca üretim durur; yükselttikçe daha çok saklarsın.', 'Where your resources are kept. When it is full production pauses; upgrade it to store more.'],
  iron: ['Demir üretir. Silahlar, teçhizat ve ileri binalar demir ister.', 'Produces iron. Weapons, gear and advanced buildings need iron.'],
  saw: ['Odun üretimini her seviyede yüzde olarak artırır.', 'Raises wood output by a percentage every level.'],
  mason: ['Taş üretimini her seviyede yüzde olarak artırır.', 'Raises stone output by a percentage every level.'],
  wall: ['Kaleni korur ve depo kapasitesini artırır. Baskınlarda savunmana güç katar.', 'Protects your castle and raises storage. Adds strength to your defence in raids.'],
  tower: ['Sen oyunda yokken kaynak birikme süresini uzatır, gelen düşmanı önceden görmeni sağlar.', 'Lets resources pile up longer while you are away and shows incoming enemies early.'],
  revir: ['Savaşta yaralanan askerlerinin bir kısmını kurtarır ve iyileştirir. İyileşen askerler orduna geri döner.', 'Saves part of your soldiers wounded in battle and heals them. Healed soldiers return to your army.'],
  trader: ['Kaynak takası, Hazine ve ticaret seferleri açılır. Fazla kaynağını eksik olanla değiştirirsin.', 'Opens resource trading, the treasury and trade runs. Swap what you have too much of for what you lack.'],
  vergi: ['Her saat kasaya altın biriktirir. Kasayı düzenli toplamayı unutma.', 'Fills a vault with gold every hour. Remember to collect it regularly.'],
  meclis: ['Komutanlarından 4 kişilik kurullar kurup kanun çıkarırsın: her kanun kalıcı bir kazanç ve bir bedel getirir, oyun tarzını sen seçersin.', 'Seat committees of 4 commanders and pass laws: each gives a lasting gain and a cost, so you choose your play style.'],
  univ: ['Araştırma açılır. Üretimi, orduyu ve inşaatı kalıcı güçlendiren bilgileri burada geliştirirsin.', 'Opens research. Develop lasting upgrades for production, army and construction here.'],
  inf: ['Piyade eğitir: ordunun sağlam, ucuz omurgası.', 'Trains infantry: the sturdy, cheap backbone of your army.'],
  spear: ['Mızrakçı eğitir: süvariye karşı en güçlü asker.', 'Trains spearmen: the best answer to cavalry.'],
  arch: ['Okçu eğitir: uzaktan vurur, piyadeye karşı güçlüdür.', 'Trains archers: they strike from afar and beat infantry.'],
  cav: ['Süvari eğitir: hızlı ve güçlü, okçuları ezer; seferlerde yolu kısaltır.', 'Trains cavalry: fast and strong, crushes archers and shortens marches.'],
  cat: ['Kuşatma makinesi eğitir: kalelere ve surlara karşı çok güçlüdür.', 'Builds siege engines: very strong against castles and walls.'],
  mage: ['Büyücü eğitir: savaşta büyü yapan, düşman büyülerine karşı da işe yarayan birlik.', 'Trains mages: troops that cast spells in battle and help against enemy magic.']
};
const YNK_BINA_RES = { mage: 'kucuk-krallik/sahne/buyucu.webp' };
const YNK_BINA_E = { ev: '🏠', wood: '🪓', stone: '🪨', farm: '🌾', well: '💧', store: '📦', iron: '⛏️', saw: '🪚', mason: '🧱', wall: '🧱', tower: '🗼', revir: '⛑️', trader: '⚖️', vergi: '💰', meclis: '📜', univ: '🎓', inf: '🛡️', spear: '🔱', arch: '🏹', cav: '🐎', cat: '🪨', mage: '🔮' };

function ynkCagAd(n) { try { return kkT(SN[n - 1]); } catch (e) { return String(n); } }
function ynkSv(f) { try { return !!f(); } catch (e) { return false; } }
function ynkKmk() { try { return typeof komkAcik === 'function' ? komkAcik() : true; } catch (e) { return true; } }

/* Özellikler: id, resim (kucuk-krallik/ altında), emoji, ad, açıklama, açılma koşulu, sekme (o sekme açılmadan gösterilmez),
   git: sekmedeki öğenin id'si ya da işlev */
const YNK_OZ = [
  { id: 'harita', r: 'ikon/u-harita.webp', e: '🗺️', ad: ['Dünya haritası', 'World map'], ac: function () { return typeof kkHaritaAcik === 'function' && kkHaritaAcik(); },
    d: ['Kalenin çevresini gezersin: kaynak alanları, haydut kampları, av hayvanları ve öteki krallıklar burada. Asker eğitince haritadan sefer gönderirsin.', 'Explore the land around your castle: resource fields, bandit camps, wild animals and other kingdoms. Once you have soldiers, send marches from the map.'],
    git: function () { if (typeof mapAc === 'function') mapAc(); } },
  { id: 'simya', r: 'ikon/b-simya.webp', e: '⚗️', ad: ['Simya kulesi', 'Alchemy tower'], ac: function () { return typeof simAcik === 'function' && simAcik(); },
    d: ['İksir, tılsım ve savaş büyüleri üretirsin. Kule yükseldikçe yeni tarifler açılır; Sv 10’da Büyücü salonunu açar.', 'Brew potions, charms and battle spells. New recipes open as the tower grows; Lv 10 unlocks the Mage hall.'],
    git: function () { if (typeof simAc === 'function') simAc(); } },
  { id: 'ferman', r: 'ikon/b-ferman.webp', e: '📜', t: 'l', el: 'ferv', ad: ['Kraliyet fermanları', 'Royal decrees'], ac: function () { return typeof ferAcik === 'function' && ferAcik(); },
    d: ['Her gün 3 fermandan birini seçersin; 8 saat boyunca bir kazanç ve bir bedel getirir.', 'Each day pick one of 3 decrees; for 8 hours it brings a gain and a cost.'] },
  { id: 'ambarsenlik', r: 'ikon/e-senlik.webp', e: '🍲', t: 'l', el: 'asnv', ad: ['Ambar şenlikleri', 'Storehouse feasts'], ac: function () { return typeof asnAcik === 'function' && asnAcik(); },
    d: ['Depoda biriken yemek, su, demir ve odunla şenlik yaparsın; 8 saatlik güç, bir hediye ve kalıcı cömertlik seviyesi kazandırır.', 'Spend stored food, water, iron and wood on feasts for an 8-hour bonus, a gift and permanent generosity levels.'] },
  { id: 'kervanyol', r: 'ikon/b-kervanyol.webp', e: '🐫', t: 's', el: 'kyolv', ad: ['Kervan yolu', 'Caravan road'], ac: function () { return typeof kyolAcik === 'function' && kyolAcik(); },
    d: ['Yoldan geçen yabancı kervanlara baskın yapıp ganimet alırsın, kendi kervanına muhafız verirsin.', 'Raid foreign caravans passing by for loot, and guard your own caravan.'] },
  { id: 'liman', r: 'ikon/b-liman.webp', e: '⚓', t: 's', el: 'lmnv', ad: ['Liman ve donanma', 'Harbour and fleet'], ac: function () { return typeof lmnAcik === 'function' && lmnAcik(); },
    d: ['Liman kur, kadırga yap ve korsan adalarını yağmala.', 'Build a harbour, launch galleys and plunder pirate isles.'] },
  { id: 'rakip', r: 'ikon/b-rakip.webp', e: '⚔️', t: 's', el: 'rkpv', ad: ['Ezeli rakipler', 'Arch rivals'], ac: function () { return typeof rkpAcik === 'function' && rkpAcik(); },
    d: ['İki komşu krallık seninle birlikte büyüyen kalıcı rakibin olur. Onları yendikçe ödül kazanırsın.', 'Two neighbouring kingdoms become lasting rivals that grow with you. Beat them for rewards.'] },
  { id: 'haydut', r: 'ikon/b-haydut.webp', e: '🏴', t: 's', el: 'hydv', ad: ['Aranan haydutlar', 'Wanted bandits'], ac: function () { return typeof hydAcik === 'function' && hydAcik(); },
    d: ['Her hafta 5 haydut reisi aranır: izini sür, yakala, ödülü al.', 'Each week 5 bandit chiefs are wanted: track them, catch them, claim the bounty.'] },
  { id: 'zorlu', r: 'ikon/b-zorlu.webp', e: '🔥', t: 's', el: 'zrlv', ad: ['Günün meydan okumaları', 'Daily challenges'], ac: function () { return typeof zrlAcik === 'function' && zrlAcik(); },
    d: ['Her gün 3 seçkin düşman çıkar; ordunun bir payıyla saldırıp büyük ödüller kazanırsın.', 'Every day 3 elite enemies appear; attack with part of your army for big rewards.'] },
  { id: 'zindan', r: 'ikon/b-zindan.webp', e: '🕳️', t: 's', el: 'zndv', ad: ['Zindan', 'Dungeon'], ac: function () { return typeof zndAcik === 'function' && zndAcik(); },
    d: ['12 katlı zindana in: her katta üç kapıdan birini seç, kutsama topla. Alıştırmadır, gerçek askerin ölmez; bekçiler komutan eşyası verir.', 'Descend the 12-floor dungeon: pick one of three doors on each floor and gather blessings. It is practice, no real troops die; wardens drop commander gear.'] },
  { id: 'dunyacanavar', e: '🐉', t: 's', el: 'dcv', ad: ['Dünya canavarı', 'World monster'], ac: function () { return typeof dcAcik === 'function' && dcAcik(); },
    d: ['Bütün oyuncular her hafta aynı canavara vurur. Birliğinle günde 3 kez saldır, dünyanın toplamı arttıkça ödül al.', 'Every week all players hit the same monster. Attack 3 times a day with a squad and earn rewards as the world total grows.'] },
  { id: 'kule', r: 'ikon/b-kule.webp', e: '🗼', t: 's', el: 'kulv', ad: ['Sonsuz kule', 'Endless tower'], ac: function () { return typeof kuleAcik === 'function' && kuleAcik(); },
    d: ['Kat kat tırman: her kat daha güçlü. Kule savaşları alıştırmadır, asker kaybetmezsin.', 'Climb floor by floor, each stronger. Tower fights are practice: you lose no soldiers.'] },
  { id: 'mistik', r: 'ikon/b-mistik.webp', e: '🔮', t: 'h', ad: ['Mistik komutanlar', 'Mystic commanders'], ac: function () { return typeof mstAcik === 'function' && mstAcik() && ynkKmk(); },
    d: ['Komutan çağrısından artık efsanevi büyücü komutanlar da çıkar; savaşta kendi büyülerini yaparlar.', 'Commander calls can now bring legendary mystic commanders who cast their own spells in battle.'] },
  { id: 'taht', r: 'ikon/b-taht.webp', e: '👑', t: 's', el: 'thv', ad: ['Taht kalesi', 'Throne Keep'], ac: function () { return typeof thAcik === 'function' && thAcik(); },
    d: ['Her hafta komşu krallıklarla taht için yarışırsın; tahtı alan kral olur ve unvan dağıtır.', 'Each week you compete with neighbours for the throne; whoever takes it becomes king and grants titles.'] },
  { id: 'ruh', r: 'ikon/b-ruh.webp', e: '☯️', t: 'h', ad: ['Ruh uyanışı', 'Soul awakening'], ac: function () { return typeof komkY2CagOk === 'function' && komkY2CagOk(); },
    d: ['5 yıldızlı ve en az bir kez uyanmış komutanlar ikinci bir yetenek kazanabilir. Komutan kartından açılır.', '5-star commanders with at least one awakening can gain a second ability. Open it from the commander card.'] },
  { id: 'sonsuz', r: 'ikon/b-sonsuz.webp', e: '♾️', t: 'r', el: 'snzv', ad: ['Sonsuz araştırma', 'Endless research'], ac: function () { return typeof snzAcik === 'function' && snzAcik(); },
    d: ['Dört sınırsız araştırma: üretim, güç, yapım hızı ve ganimet; her seviye +%1.', 'Four endless research lines: output, power, build speed and loot; +1% per level.'] },
  { id: 'gok', r: 'ikon/gk-gok.webp', e: '☁️', ad: ['Gök Diyarı', 'Sky Realm'], ac: function () { return typeof gokAcik === 'function' && gokAcik(); },
    d: ['Dünya haritasının üstünde ikinci bir harita: uçan adalar. Gök Kaleni kur, birliklerini adalara yolla; yıldız tozuyla dön. İki harita aynı anda işler.', 'A second map above the world: flying islands. Found your Sky Castle, send squads to the islands and bring back stardust. Both maps run at the same time.'],
    git: function () { if (typeof gokAc === 'function') gokAc(); } }
];
// birlik yerleri (Köy/Kasaba 1, Şehir'den her çağda +1; otkAcikN), araştırma kademeleri (II–V), binekler ve harikalar listeye eklenir
function ynkEkOz() {
  const L = [];
  for (let n = 2; n <= 6; n++) (function (n) {
    L.push({ id: 'otk' + n, r: 'ikon/b-birlikyeri.webp', e: '⚔️', t: 'o', el: 'otkmv', ad: [n + '. birlik yeri', 'Squad slot ' + n],
      ac: function () { return typeof otkAcikN === 'function' && otkAcikN() >= n; },
      d: ['Bir birlik daha kurabilirsin: komutan ata, asker koy ve onu ayrı bir orduyla sefere gönder.', 'You can form one more squad: assign commanders, add troops and send it out as a separate army.'] });
  })(n);
  if (typeof ARS_KADEME !== 'undefined') ARS_KADEME.forEach(function (kd, i) {
    if (!i || !kd.cag) return; const R = ARS_ROMA[i] || (i + 1);
    L.push({ id: 'ars' + (i + 1), r: 'ikon/b-arskademe.webp', e: '📚', t: 'r', ad: [kkL('Araştırma kademesi ' + R, 'Research tier ' + R) + ' · ' + kkL(kd.ad[0], kd.ad[1]), null],
      ac: function () { return stg(S.lv) >= kd.cag && (S.lv.univ || 0) > 0; },
      d: ['Araştırma ağacında yeni araştırmalar açıldı. Bu kademe Üniversite Sv ' + kd.uni + ' ister.', 'New research opened in the research tree. This tier needs University Lv ' + kd.uni + '.'] });
  });
  if (typeof BNK !== 'undefined') Object.keys(BNK).filter(function (k) { return !BNK[k].sn && !BNK[k].gk; }).forEach(function (k) {
    const B = BNK[k]; L.push({ id: 'bnk-' + k, r: 'binek/' + k + '.webp', e: B.i, t: 'l', el: 'bnv', ad: [kkL('Yeni binek: ', 'New mount: ') + kkL(B.n[0], B.n[1]), null],
      ac: function () { return stg(S.lv) >= B.cag; },
      d: [kkL(B.b[0], B.b[1]) + ' ' + kkL('Evcilleştirip binersen ' + B.d[0] + ' artar.', 'Tame and ride it to boost ' + B.d[1] + '.'), null] });
  });
  if (typeof WON !== 'undefined' && WON) WON.forEach(function (w) {
    L.push({ id: 'won-' + w[0], r: 'ikon/won-' + w[0] + '.webp', e: '🏛️', t: 'l', el: 'won', ad: [kkL('Yeni harika: ', 'New wonder: ') + kkL(w[1], w[6] || w[1]), null],
      ac: function () { return stg(S.lv) >= w[4]; }, d: [kkL(w[2], w[5] || w[2]), null] });
  });
  return L;
}

// bütün öğeler (sıra: önce binalar, sonra özellikler)
function ynkListe() {
  const L = [];
  try {
    (typeof ORDER !== 'undefined' ? ORDER : []).forEach(function (k) {
      if (!D[k] || D[k].req || !YNK_BINA[k]) return;
      L.push({ id: 'b-' + k, k: k, r: (k !== 'mage' && YNK_BINA_RES[k]) || (typeof binaResimYol === 'function' ? binaResimYol(k) : ''), e: YNK_BINA_E[k] || '🏠', ad: [D[k].n, null], d: YNK_BINA[k],
        ac: function () { return !((D[k].lock && stg(S.lv) < D[k].lock) || (typeof arsKilit === 'function' && arsKilit(k))); } });
    });
  } catch (e) { }
  YNK_OZ.forEach(function (o) { L.push(o); });
  try { ynkEkOz().forEach(function (o) { L.push(o); }); } catch (e) { }
  return L;
}
function ynkAd(o) { return o.ad[1] == null ? kkT(o.ad[0]) : kkL(o.ad[0], o.ad[1]); }
function ynkAck(o) { return o.d[1] == null ? o.d[0] : kkL(o.d[0], o.d[1]); }
function ynkSekmeAd(t) { const b = document.querySelector('#tabs .tab[data-t="' + t + '"]'); return b ? (b.textContent || '').trim() : ''; }
// öğenin sekmesi (bina: kartının bulunduğu sekme)
function ynkSekme(o) { if (o.t) return o.t; if (o.k) { const c = $('c-' + o.k), p = c && c.closest('.pane'); return p && p.id ? p.id.slice(2) : 'b'; } return ''; }
function ynkHazir(o) {
  if (!ynkSv(o.ac)) return false;
  if (o.t && typeof kkSekmeAcik === 'function' && !kkSekmeAcik(o.t)) return false; // sekmesi henüz açılmadı: sekmenin kendi tanıtımı önce
  return true;
}
function ynkGor() { if (!S.ynk || typeof S.ynk !== 'object') S.ynk = {}; return S.ynk; }
// ilk çalışma ya da yeni sürüm: şu an açık olanlar görülmüş sayılır
function ynkTemel() {
  const G = ynkGor(); if ((S.ynkV || 0) >= YNK_SURUM) return;
  ynkListe().forEach(function (o) { if (ynkSv(o.ac)) G[o.id] = 1; });
  S.ynkV = YNK_SURUM; try { save(); } catch (e) { }
}
function ynkBekleyen() { const G = ynkGor(); return ynkListe().filter(function (o) { return !G[o.id] && ynkHazir(o); }); }

let _ynkQ = null, _ynkI = 0, _ynkPosta = {}, _ynkMesgulT = 0, _ynkGitT = 0;
function ynkMesgul() {
  if (typeof S === 'undefined' || !S || !S.lv || S.basla !== 1 || !S.hosG) return true;
  if (document.hidden) return true;
  if (document.documentElement.classList.contains('kkBaslaBek')) return true;
  if (typeof turAcik === 'function' && turAcik()) return true;
  if (typeof turAkt !== 'undefined' && turAkt) return true; // sekme tanıtımı sürüyor
  return false;
}
function ynkTik() {
  try {
    if (typeof S === 'undefined' || !S || !S.lv) return;
    ynkTemel();
    if (_ynkQ) return;
    const now = Date.now();
    if (ynkMesgul()) { _ynkMesgulT = now; return; }
    if (now - _ynkMesgulT < YNK_BEKLE || now - _ynkGitT < YNK_GIT_BEKLE) return;
    const L = ynkBekleyen(); if (!L.length) return;
    ynkGoster(L);
  } catch (e) { try { console.error('ynkTik', e); } catch (x) { } }
}
function ynkGoster(L) {
  _ynkQ = L; _ynkI = 0; _ynkL = false;
  // posta: hepsinin adı tek mektupta (kart kapatılsa da kaybolmasın)
  const P = L.filter(function (o) { return !_ynkPosta[o.id]; }); P.forEach(function (o) { _ynkPosta[o.id] = 1; });
  try { if (P.length && typeof postaEkle === 'function') postaEkle('krallik', kkL('Yeni açılanlar', 'Newly unlocked'), P.map(ynkAd).join(', ') + '.', { ik: '✨' }); } catch (e) { }
  if (L.length > 2) ynkListeCiz(); else ynkCiz(); try { sfx('win'); } catch (e) { }
}
/* 17.393 (Erdal): ikiden çok yenilik art arda kart olmaz, tek pencerede liste olur; satıra dokununca o yeniliğin kartı açılır */
let _ynkL = false;
function ynkListeCiz() {
  _ynkL = true; const L = _ynkQ, G = ynkGor(); L.forEach(function (o) { G[o.id] = 1; }); try { save(); } catch (e) { }
  kkMAc('✨ ' + kkL('Yeni açıldı', 'Newly unlocked') + ' · ' + L.length,
    '<div class="ynk ynkLi">' + L.map(function (o, i) {
      const src = o.r ? (o.r.indexOf('kucuk-krallik/') === 0 ? o.r : 'kucuk-krallik/' + o.r) : '';
      return '<button type="button" class="ynkS" data-ynks="' + i + '">' + (src ? '<img src="' + src + '" alt="" onerror="this.outerHTML=\'<span class=&quot;ynkSe&quot;>' + o.e + '</span>\'">' : '<span class="ynkSe">' + o.e + '</span>') + '<span class="ynkSm"><b>' + kkEsc(ynkAd(o)) + '</b><small>' + kkEsc(ynkAck(o)) + '</small></span><i>›</i></button>';
    }).join('') + '<div class="btns ynkB"><button data-ynk="tamam">' + kkL('Tamam', 'OK') + '</button></div></div>',
    function (e, b) {
      if (!b) return; if (b.dataset.ynk === 'tamam') return ynkBitir();
      if (b.dataset.ynks != null) { _ynkI = +b.dataset.ynks; try { sfx('tap'); } catch (x) { } ynkCiz(); }
    });
  const m = $('kkM'); if (m) m.classList.add('ynkM');
}
function ynkCiz() {
  const o = _ynkQ && _ynkQ[_ynkI]; if (!o) return ynkBitir();
  ynkGor()[o.id] = 1; try { save(); } catch (e) { }
  const n = _ynkQ.length, t = ynkSekme(o), sad = t ? ynkSekmeAd(t) : '';
  const src = o.r ? (o.r.indexOf('kucuk-krallik/') === 0 ? o.r : 'kucuk-krallik/' + o.r) : '';
  const res = src ? '<img loading="lazy" src="' + src + '" alt="" class="ynkR" onerror="this.outerHTML=\'<span class=&quot;ynkE&quot;>' + o.e + '</span>\'">' : '<span class="ynkE">' + o.e + '</span>';
  let nok = ''; if (n > 1 && !_ynkL) { nok = '<div class="ynkN">'; for (let i = 0; i < n; i++) nok += '<i' + (i === _ynkI ? ' class="on"' : '') + '></i>'; nok += '</div>'; }
  const son = _ynkI >= n - 1;
  kkMAc('✨ ' + kkL('Yeni açıldı', 'Newly unlocked') + (n > 1 && !_ynkL ? ' · ' + (_ynkI + 1) + '/' + n : ''),
    '<div class="ynk">' + res +
    '<p class="ynkA">' + kkEsc(ynkAd(o)) + '</p>' +
    '<p class="ynkY">' + kkEsc(kkL('artık kullanılabilir', 'is now available')) + '</p>' +
    '<p class="eff ynkD">' + kkEsc(ynkAck(o)) + '</p>' +
    (sad ? '<p class="ynkW">📍 ' + kkEsc(kkL('Nerede: ', 'Where: ') + sad) + '</p>' : '') + nok +
    '<div class="btns ynkB"><button class="g" data-ynk="git">' + kkL('Git', 'Go') + ' ›</button>' +
    '<button data-ynk="' + (_ynkL ? 'liste">' + kkL('Listeye dön', 'Back to list') : 'ileri">' + (son ? kkL('Tamam', 'OK') : kkL('Sonraki', 'Next') + ' (' + (_ynkI + 2) + '/' + n + ')')) + '</button></div></div>',
    function (e, b) {
      if (!b || !b.dataset.ynk) return;
      if (b.dataset.ynk === 'liste') { try { sfx('tap'); } catch (x) { } return ynkListeCiz(); }
      if (b.dataset.ynk === 'ileri') { _ynkI++; try { sfx('tap'); } catch (x) { } if (_ynkI >= _ynkQ.length) return ynkBitir(); return ynkCiz(); }
      if (b.dataset.ynk === 'git') { _ynkQ = null; _ynkGitT = Date.now(); kkMKapat(); ynkGit(o); } // kalanlar görülmedi: bir süre sonra yeniden gelir
    });
  const m = $('kkM'); if (m) m.classList.add('ynkM');
}
// ✕ ya da Tamam: sıradaki kartlar da görülmüş sayılır (adları postada)
function ynkBitir() {
  if (_ynkQ) { const G = ynkGor(); _ynkQ.forEach(function (o) { G[o.id] = 1; }); try { save(); } catch (e) { } }
  _ynkQ = null; const m = $('kkM'); if (m && m.classList.contains('ynkM')) { m.classList.remove('ynkM'); kkMKapat(); }
}
function ynkGit(o) {
  try {
    if (o.k) { if (typeof binaDetayAc === 'function') return binaDetayAc(o.k); if (typeof kkSekmeGit === 'function') return kkSekmeGit(o.k); }
    if (o.git) return o.git();
    const t = o.t; if (!t) return;
    const tb = document.querySelector('#tabs .tab[data-t="' + t + '"]');
    if (tb && !(tb.classList.contains('on') && !document.body.classList.contains('kkEv'))) tb.click();
    try { if (typeof turSekmeAc === 'function' && turSekmeAc(tb)) return; } catch (e) { } // sekmenin tanıtımı daha görülmediyse o başlar
    setTimeout(function () {
      const el = o.el && $(o.el), c = el && (el.closest('article.card') || el); if (!c || !c.offsetParent) return;
      try { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { }
      c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash');
    }, 150);
  } catch (e) { }
}
function ynkInit() {
  if (window._ynkInit) return; window._ynkInit = 1;
  const st = document.createElement('style');
  st.textContent = '.ynk{text-align:center;padding-top:4px}.ynkR{width:120px;height:120px;object-fit:contain;display:block;margin:0 auto 6px;animation:kkHosZ 1.6s ease-in-out infinite}' +
    '.ynkE{display:block;font-size:72px;line-height:1.3;margin:0 auto 4px;animation:kkHosZ 1.6s ease-in-out infinite}' +
    '.ynkA{margin:0;font-size:19px;font-weight:800;color:var(--altin,#e9c86a)}.ynkY{margin:0 0 8px;font-size:13px;color:var(--mute)}' +
    '.ynkD{margin:0 auto 8px;max-width:340px;font-size:14px;line-height:1.4}.ynkW{margin:0 0 10px;font-size:12.5px;color:var(--mute)}' +
    '.ynkN{display:flex;justify-content:center;gap:5px;margin:0 0 10px}.ynkN i{width:7px;height:7px;border-radius:50%;background:rgba(127,127,127,.4)}.ynkN i.on{background:var(--altin,#e9c86a)}' +
    '.ynkB{justify-content:center;flex-wrap:nowrap}.ynkB button{flex:1;max-width:170px}' +
    '.ynkLi{display:flex;flex-direction:column;gap:6px;text-align:left}.ynkLi .ynkS{display:flex;align-items:center;gap:10px;width:100%;padding:7px 10px;text-align:left;background:rgba(120,90,50,.08)!important;color:inherit!important;border:1px solid var(--line)!important;text-shadow:none!important;border-radius:12px;box-shadow:none;font:inherit}.ynkS img,.ynkSe{flex:none;width:44px;height:44px;object-fit:contain;font-size:32px;line-height:44px;text-align:center}.ynkSm{flex:1;min-width:0}.ynkSm b{display:block;font-size:14.5px}.ynkSm small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;line-height:1.35;color:var(--mute);font-weight:500}.ynkS i{font-style:normal;color:var(--mute)}.ynkLi .ynkB{margin-top:6px}' +
    '@keyframes kkHosZ{50%{transform:translateY(-6px) rotate(-3deg)}}';
  document.head.appendChild(st);
  // ✕ / arka plana dokunma: kartın kapanışı ynkBitir'e gider
  document.addEventListener('click', function (e) {
    if (!_ynkQ) return; const m = $('kkM'); if (!m || !m.classList.contains('ynkM')) return;
    if (e.target === m || (e.target.closest && e.target.closest('[data-mx]'))) setTimeout(function () { if (m.classList.contains('hide')) ynkBitir(); }, 0);
  }, true);
  // başka bir pencere kkM'yi devraldıysa sıra yarım kalmasın
  setInterval(function () { const m = $('kkM'); if (_ynkQ && m && (m.classList.contains('hide') || !m.querySelector('.ynk'))) { _ynkQ = null; m.classList.remove('ynkM'); } }, 1000);
  setInterval(ynkTik, 2000);
}
window.kkYeniKart = { liste: ynkListe, bekleyen: ynkBekleyen, tik: ynkTik };
