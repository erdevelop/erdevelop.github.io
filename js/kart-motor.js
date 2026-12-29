/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · Krallık Kartları oyun motoru (arayüzden bağımsız; tarayıcıda window.KK, Node'da module.exports)
   Kurallar: her oyuncunun kalesi (can), destesi, eli (en çok 8) ve sahası (en çok 5 birlik) var.
   Her tur altın bir artar (en çok 10), bir kart çekilir. Deste biterse her çekişte artan yorgunluk hasarı alınır.
   Özellikler: koruma (rakip önce buna saldırmak zorunda), hucum (geldiği tur saldırır), menzil (saldırırken karşılık almaz),
   cal (verdiği hasar kadar kaleyi iyileştirir), ofke (hasar alıp sağ kalınca +2 saldırı), gizli (saldırana kadar hedef alınamaz), delici (Koruma'yı yok sayar),
   kalkan (zırh: aldığı ilk hasarı yok sayar), olum (ölünce etki), sonTur (tur sonunda etki), donuk (o tur saldıramaz).
   Kahramanlar (KH): her tur bir kez, altınla kullanılan güç. Sefer (SEFER): 15 duraklı yol, her durağın rakibi, kuralı ve ödülü.
   Halklar (HALK): dört fraksiyon; destede aynı halktan 8/14 kart olunca halk bağı (P.bag) kurulur. HALK_YOL: halkların önderlerine karşı ek yol.
   G.olay: arayüzün canlandırması için olay listesi. */
(function (root) {
  'use strict';
  const T = (tr, en) => ({ tr, en });
  const EL_MAX = 8, SAHA_MAX = 5, ALTIN_MAX = 10, DESTE = 20;
  /* tohumlu rastgelelik: G.rs varsa (çevrimiçi maç) iki cihaz aynı hamlelerle aynı sonucu bulur */
  let RS = null;
  const rnd = () => { if (RS == null) return Math.random(); RS = (RS + 0x6D2B79F5) | 0; let t = RS; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rast = a => a[Math.floor(rnd() * a.length)];
  const kar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* m: altın bedeli · s: saldırı · c: can · e: simge */
  const K = {
    koylu: { m: 1, s: 1, c: 2, e: '🧑‍🌾', ad: T('Köylü', 'Villager') },
    oduncu: { m: 1, s: 2, c: 1, e: '🪓', ad: T('Oduncu', 'Woodcutter') },
    haberci: { m: 1, s: 1, c: 1, e: '📯', ad: T('Haberci', 'Herald'), yazi: T('Oynanınca: bir kart çek.', 'When played: draw a card.'), oyna: (G, p) => cek(G, p) },
    mizrakci: { m: 2, s: 2, c: 3, e: '🔱', ad: T('Mızrakçı', 'Spearman') },
    okcu: { m: 2, s: 2, c: 2, e: '🏹', menzil: 1, ad: T('Okçu', 'Archer') },
    kalkanci: { m: 2, s: 1, c: 4, e: '🛡️', koruma: 1, ad: T('Kalkancı', 'Shieldbearer') },
    kurt: { m: 2, s: 3, c: 1, e: '🐺', hucum: 1, ad: T('Kurt', 'Wolf') },
    ciftci: { m: 2, s: 1, c: 3, e: '🌾', ad: T('Çiftçi', 'Farmer'), yazi: T('Oynanınca: kalene 2 can.', 'When played: restore 2 to your castle.'), oyna: (G, p) => iyilestir(G, p, 2) },
    suvari: { m: 3, s: 3, c: 2, e: '🐎', hucum: 1, ad: T('Süvari', 'Cavalry') },
    demirci: { m: 3, s: 2, c: 3, e: '⚒️', ad: T('Demirci', 'Blacksmith'), yazi: T('Oynanınca: diğer birliklerine +1 saldırı.', 'When played: your other units get +1 attack.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b) guc(G, x, 1, 0); }) },
    sifaci: { m: 3, s: 2, c: 3, e: '🌿', ad: T('Şifacı', 'Healer'), yazi: T('Oynanınca: kalene 3 can.', 'When played: restore 3 to your castle.'), oyna: (G, p) => iyilestir(G, p, 3) },
    haydut: { m: 3, s: 4, c: 2, e: '🗡️', ad: T('Haydut', 'Bandit') },
    tasduvar: { m: 3, s: 0, c: 6, e: '🧱', koruma: 1, ad: T('Taş Duvar', 'Stone Wall') },
    ustaokcu: { m: 4, s: 3, c: 3, e: '🎯', menzil: 1, ad: T('Usta Okçu', 'Marksman'), yazi: T('Oynanınca: rastgele bir düşman birliğe 1 hasar.', 'When played: 1 damage to a random enemy unit.'), oyna: (G, p) => { const d = G.p[1 - p].saha; if (d.length) hasarVer(G, { t: 'b', p: 1 - p, uid: rast(d).uid }, 1); } },
    sovalye: { m: 4, s: 4, c: 4, e: '⚔️', ad: T('Şövalye', 'Knight') },
    muhafiz: { m: 4, s: 3, c: 5, e: '💂', koruma: 1, ad: T('Muhafız', 'Guard') },
    mancinik: { m: 5, s: 2, c: 4, e: '🪨', ad: T('Mancınık', 'Catapult'), yazi: T('Turunun sonunda: düşman kalesine 2 hasar.', 'At the end of your turn: 2 damage to the enemy castle.'), sonTur: (G, p) => hasarVer(G, { t: 'k', p: 1 - p }, 2) },
    komutan: { m: 5, s: 4, c: 4, e: '🚩', ad: T('Komutan', 'Commander'), yazi: T('Oynanınca: diğer birliklerine +1/+1.', 'When played: your other units get +1/+1.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b) guc(G, x, 1, 1); }) },
    agirsuvari: { m: 5, s: 5, c: 3, e: '🏇', hucum: 1, ad: T('Ağır Süvari', 'Heavy Cavalry') },
    dev: { m: 6, s: 5, c: 7, e: '🗿', koruma: 1, ad: T('Kale Devi', 'Castle Giant') },
    ejder: { m: 8, s: 7, c: 7, e: '🐉', tek: 1, ad: T('Ejder', 'Dragon'), yazi: T('Oynanınca: bütün düşman birliklere 2 hasar.', 'When played: 2 damage to all enemy units.'), oyna: (G, p) => G.p[1 - p].saha.slice().forEach(x => hasarVer(G, { t: 'b', p: 1 - p, uid: x.uid }, 2)) },
    /* --- sefer kartları --- */
    fedai: { m: 1, s: 2, c: 1, e: '🧨', ad: T('Fedai', 'Zealot'), yazi: T('Ölünce: rastgele bir düşman birliğe 1 hasar.', 'On death: 1 damage to a random enemy unit.'), olum: (G, p) => { const d = G.p[1 - p].saha.filter(x => x.c > 0); if (d.length) hasarVer(G, { t: 'b', p: 1 - p, uid: rast(d).uid }, 1); } },
    gozcu: { m: 2, s: 1, c: 2, e: '🔭', ad: T('Gözcü', 'Scout'), yazi: T('Ölünce: bir kart çek.', 'On death: draw a card.'), olum: (G, p) => cek(G, p) },
    zirhlipiyade: { m: 2, s: 2, c: 1, e: '🪖', kalkan: 1, ad: T('Zırhlı Piyade', 'Armoured Footman') },
    rahip: { m: 3, s: 1, c: 4, e: '🕯️', ad: T('Rahip', 'Priest'), yazi: T('Turunun sonunda: kalene 1 can.', 'At the end of your turn: restore 1 to your castle.'), sonTur: (G, p) => iyilestir(G, p, 1) },
    egitmen: { m: 3, s: 2, c: 2, e: '🎓', ad: T('Eğitmen', 'Drillmaster'), yazi: T('Turunun sonunda: rastgele bir diğer birliğine +1 saldırı.', 'At the end of your turn: another random unit of yours gets +1 attack.'), sonTur: (G, p, b) => { const d = G.p[p].saha.filter(x => x !== b && x.uid !== b.uid); if (d.length) guc(G, rast(d), 1, 0); } },
    bombaci: { m: 3, s: 3, c: 2, e: '💣', ad: T('Bombacı', 'Bomber'), yazi: T('Ölünce: bütün birliklere 1 hasar.', 'On death: 1 damage to all units.'), olum: G => [0, 1].forEach(q => G.p[q].saha.slice().forEach(x => { if (x.c > 0) hasarVer(G, { t: 'b', p: q, uid: x.uid }, 1); })) },
    paladin: { m: 4, s: 3, c: 3, e: '🛐', kalkan: 1, koruma: 1, ad: T('Paladin', 'Paladin') },
    suikastci: { m: 4, s: 4, c: 2, e: '🥷', hucum: 1, menzil: 1, ad: T('Suikastçı', 'Assassin') },
    mezarci: { m: 4, s: 2, c: 3, e: '⚰️', ad: T('Mezarcı', 'Gravedigger'), yazi: T('Ölünce: iki Köylü çağır.', 'On death: summon two Villagers.'), olum: (G, p) => { cagir(G, p, 'koylu'); cagir(G, p, 'koylu'); } },
    kraliyetmuhafizi: { m: 5, s: 3, c: 6, e: '🏵️', koruma: 1, kalkan: 1, ad: T('Kraliyet Muhafızı', 'Royal Guard') },
    kusatmakulesi: { m: 6, s: 4, c: 6, e: '🗼', ad: T('Kuşatma Kulesi', 'Siege Tower'), yazi: T('Turunun sonunda: en zayıf düşman birliğe 2 hasar.', 'At the end of your turn: 2 damage to the weakest enemy unit.'), sonTur: (G, p) => { const d = G.p[1 - p].saha.slice().sort((a, b) => a.c - b.c)[0]; if (d) hasarVer(G, { t: 'b', p: 1 - p, uid: d.uid }, 2); } },
    hukumdar: { m: 7, s: 5, c: 6, e: '🤴', tek: 1, ad: T('Hükümdar', 'Sovereign'), yazi: T('Turunun sonunda: bir Mızrakçı çağır.', 'At the end of your turn: summon a Spearman.'), sonTur: (G, p) => cagir(G, p, 'mizrakci') },
    /* --- yeni özellikli birlikler --- */
    yarasa: { m: 2, s: 1, c: 2, e: '🦇', hucum: 1, cal: 1, ad: T('Yarasa Sürüsü', 'Bat Swarm') },
    yabandomuzu: { m: 2, s: 1, c: 3, e: '🐗', ofke: 1, ad: T('Yaban Domuzu', 'Wild Boar') },
    casus: { m: 3, s: 3, c: 2, e: '🕵️', gizli: 1, ad: T('Casus', 'Spy'), yazi: T('Oynanınca: bir kart çek.', 'When played: draw a card.'), oyna: (G, p) => cek(G, p) },
    ayi: { m: 4, s: 2, c: 6, e: '🐻', ofke: 1, koruma: 1, ad: T('Boz Ayı', 'Brown Bear') },
    karasovalye: { m: 4, s: 3, c: 4, e: '🖤', cal: 1, ad: T('Kara Şövalye', 'Black Knight') },
    kocbasi: { m: 5, s: 5, c: 4, e: '🐏', delici: 1, ad: T('Koçbaşı', 'Battering Ram') },
    golgeusta: { m: 6, s: 5, c: 5, e: '🌑', gizli: 1, ofke: 1, ad: T('Gölge Ustası', 'Shadow Master') },
    /* --- Küçük Krallık binekleri (Hayvan) --- */
    akkurt: { m: 3, s: 3, c: 2, e: '🐺', hucum: 1, ad: T('Ak Kurt', 'White Wolf'), yazi: T('Oynanınca: diğer Hayvanlarına +1 saldırı.', 'When played: your other Beasts get +1 attack.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b && soyu(x.id) === 'hay') guc(G, x, 1, 0); }) },
    savasati: { m: 4, s: 4, c: 3, e: '🐎', hucum: 1, ad: T('Savaş Atı', 'Warhorse') },
    devkartal: { m: 4, s: 3, c: 3, e: '🦅', menzil: 1, ad: T('Dev Kartal', 'Giant Eagle'), yazi: T('Oynanınca: bir kart çek.', 'When played: draw a card.'), oyna: (G, p) => cek(G, p) },
    savasayisi: { m: 5, s: 4, c: 6, e: '🐻', koruma: 1, ofke: 1, ad: T('Savaş Ayısı', 'War Bear') },
    karmamutu: { m: 7, s: 6, c: 8, e: '🦣', tek: 1, delici: 1, ad: T('Kar Mamutu', 'Snow Mammoth') },
    /* --- Küçük Krallık üstatları (tekil) --- */
    marcopolo: { m: 3, s: 1, c: 3, e: '🧭', tek: 1, ad: T('Marco Polo', 'Marco Polo'), yazi: T('Oynanınca: 2 kart çek.', 'When played: draw 2 cards.'), oyna: (G, p) => { cek(G, p); cek(G, p); } },
    ibnisina: { m: 4, s: 2, c: 4, e: '⚕️', tek: 1, ad: T('İbn-i Sina', 'Avicenna'), yazi: T('Turunun sonunda: kalene 2 can.', 'At the end of your turn: restore 2 to your castle.'), sonTur: (G, p) => iyilestir(G, p, 2) },
    cezeri: { m: 4, s: 2, c: 4, e: '⚙️', tek: 1, ad: T('El-Cezeri', 'Al-Jazari'), yazi: T('Turunun sonunda: rastgele bir diğer birliğine +1/+1.', 'At the end of your turn: another random unit of yours gets +1/+1.'), sonTur: (G, p, b) => { const d = G.p[p].saha.filter(x => x !== b && x.uid !== b.uid); if (d.length) guc(G, rast(d), 1, 1); } },
    masamune: { m: 4, s: 3, c: 3, e: '🗡️', tek: 1, ad: T('Masamune', 'Masamune'), yazi: T('Oynanınca: diğer birliklerine +1 saldırı ve Zırh.', 'When played: your other units get +1 attack and Armour.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b) { x.kalkan = true; guc(G, x, 1, 0); } }) },
    arsimet: { m: 5, s: 2, c: 5, e: '🧮', tek: 1, ad: T('Arşimet', 'Archimedes'), yazi: T('Turunun sonunda: en güçlü düşman birliğe 2 hasar.', 'At the end of your turn: 2 damage to the strongest enemy unit.'), sonTur: (G, p) => { const d = G.p[1 - p].saha.slice().sort((a, b) => b.s - a.s)[0]; if (d) hasarVer(G, { t: 'b', p: 1 - p, uid: d.uid }, 2); } },
    sinan: { m: 6, s: 2, c: 5, e: '📐', tek: 1, koruma: 1, ad: T('Mimar Sinan', 'Mimar Sinan'), yazi: T('Oynanınca: kalene 3 can ve bir Taş Duvar çağır.', 'When played: restore 3 to your castle and summon a Stone Wall.'), oyna: (G, p) => { iyilestir(G, p, 3); cagir(G, p, 'tasduvar'); } },
    leonidas: { m: 6, s: 4, c: 6, e: '🛡️', tek: 1, koruma: 1, kalkan: 1, ofke: 1, ad: T('Leonidas', 'Leonidas') },
    urban: { m: 6, s: 3, c: 5, e: '💣', tek: 1, ad: T('Topçu Urban', 'Orban'), yazi: T('Turunun sonunda: düşman kalesine 3 hasar.', 'At the end of your turn: 3 damage to the enemy castle.'), sonTur: (G, p) => hasarVer(G, { t: 'k', p: 1 - p }, 3) },
    /* --- aile (soy) kartları --- */
    koyagasi: { m: 3, s: 2, c: 4, e: '👴', ad: T('Köy Ağası', 'Village Elder'), yazi: T('Oynanınca: diğer Köylülerine +1/+1.', 'When played: your other Villagers get +1/+1.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b && soyu(x.id) === 'koy') guc(G, x, 1, 1); }) },
    surulideri: { m: 4, s: 4, c: 5, e: '🐾', ad: T('Sürü Lideri', 'Pack Leader'), yazi: T('Oynanınca: diğer Hayvanlarına +2/+1 ve hemen saldırabilirler.', 'When played: your other Beasts get +2/+1 and can attack at once.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b && soyu(x.id) === 'hay') { guc(G, x, 2, 1); if (!x.sal && !x.donuk) x.hazir = true; } }) },
    kusatmaustasi: { m: 3, s: 3, c: 4, e: '👷', ad: T('Kuşatma Ustası', 'Siege Engineer'), yazi: T('Oynanınca: diğer Kuşatma birliklerine +2 saldırı. Tur sonu: her Kuşatma birliğin için rakip kaleye 1 hasar.', 'When played: your other Siege units get +2 attack. End of turn: 1 damage to the enemy castle per Siege unit.'), oyna: (G, p, h, b) => G.p[p].saha.forEach(x => { if (x !== b && soyu(x.id) === 'kus') guc(G, x, 2, 0); }), sonTur: (G, p) => { const n = G.p[p].saha.filter(x => soyu(x.id) === 'kus').length; if (n) hasarVer(G, { t: 'k', p: 1 - p }, n); } },
    sovalyeyemini: { m: 1, e: '📜', ad: T('Şövalye Yemini', 'Knight\'s Oath'), yazi: T('Şövalyelerine Zırh ve +1 saldırı.', 'Your Knights gain Armour and +1 attack.'), oyna: (G, p) => G.p[p].saha.forEach(x => { if (soyu(x.id) === 'sov') { x.kalkan = true; guc(G, x, 1, 0); } }) },
    koymeclisi: { m: 2, e: '🏛️', ad: T('Köy Meclisi', 'Village Council'), yazi: T('Köylülerine +1/+1 ve her biri için kalene 1 can; en az 2 Köylün varsa bir kart çek.', 'Your Villagers get +1/+1 and restore 1 to your castle each; draw a card if you have 2 or more.'), oyna: (G, p) => { const L = G.p[p].saha.filter(x => soyu(x.id) === 'koy'); L.forEach(x => guc(G, x, 1, 1)); if (L.length) iyilestir(G, p, L.length); if (L.length >= 2) cek(G, p); } },
    avborusu: { m: 1, e: '📯', ad: T('Av Borusu', 'Hunting Horn'), yazi: T('Destenden bir Hayvan çek.', 'Draw a Beast from your deck.'), oyna: (G, p) => { if (!secCek(G, p, id => soyu(id) === 'hay')) cek(G, p); } },
    /* --- tuzaklar: kapalı kurulur, rakibin hamlesinde tetiklenir --- */
    kazik: { m: 1, tip: 'z', e: '🪵', tetik: 'saldiri', ad: T('Kazık Tuzağı', 'Spike Trap'), yazi: T('Tuzak · rakip birlik saldırınca: saldıran 2 hasar alır.', 'Trap · when an enemy unit attacks: it takes 2 damage.'), tetikle: (G, p, x) => { hasarVer(G, { t: 'b', p: 1 - p, uid: x.b.uid }, 2); } },
    pusu: { m: 1, tip: 'z', e: '🌿', tetik: 'birlik', ad: T('Pusu', 'Ambush'), yazi: T('Tuzak · rakip birlik oynayınca: ona 2 hasar.', 'Trap · when the enemy plays a unit: deal 2 damage to it.'), tetikle: (G, p, x) => { hasarVer(G, { t: 'b', p: 1 - p, uid: x.b.uid }, 2); } },
    ag: { m: 1, tip: 'z', e: '🕸️', tetik: 'kale', ad: T('Ağ', 'Net'), yazi: T('Tuzak · rakip birlik kalene saldırınca: saldırı boşa gider, birlik 2 hasar alıp donar.', 'Trap · when an enemy unit attacks your castle: the attack fails, it takes 2 damage and is frozen.'), tetikle: (G, p, x) => { hasarVer(G, { t: 'b', p: 1 - p, uid: x.b.uid }, 2); x.b.donuk = 1; G.olay.push({ t: 'dondu', h: 'b' + x.b.uid }); return 'iptal'; } },
    karsibuyu: { m: 2, tip: 'z', e: '🔮', tetik: 'buyu', ad: T('Karşı Büyü', 'Counterspell'), yazi: T('Tuzak · rakip büyü oynayınca: büyü boşa çıkar ve sen bir kart çekersin.', 'Trap · when the enemy casts a spell: it is countered and you draw a card.'), tetikle: (G, p) => { cek(G, p); return 'iptal'; } },
    /* büyüler */
    sikke: { m: 0, e: '🪙', koleksiyonDisi: 1, ad: T('Sikke', 'The Coin'), yazi: T('Bu tur 1 altın kazan. (İkinci başlayana verilir.)', 'Gain 1 gold this turn. (Given to the player going second.)'), oyna: (G, p) => { G.p[p].altin += 1; G.olay.push({ t: 'altin', p, n: 1 }); } },
    duman: { m: 1, e: '🌫️', hedef: 'dost', ad: T('Duman', 'Smoke'), yazi: T('Bir birliğine Gizlenme ver.', 'Give one of your units Stealth.'), oyna: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.gizli = true; G.olay.push({ t: 'guc', h: 'b' + b.uid, s: 0, c: 0 }); } } },
    kanayini: { m: 2, e: '🩸', hedef: 'dost', ad: T('Kan Ayini', 'Blood Rite'), yazi: T('Bir birliğine Can çalma ve +1 saldırı ver.', 'Give one of your units Lifesteal and +1 attack.'), oyna: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.cal = true; guc(G, b, 1, 0); } } },
    savasnarasi: { m: 3, e: '📣', ad: T('Savaş Narası', 'War Cry'), yazi: T('Bütün birliklerine +1 saldırı ve Öfke.', 'Your units get +1 attack and Rage.'), oyna: (G, p) => G.p[p].saha.forEach(x => { x.ofke = true; guc(G, x, 1, 0); }) },
    zirhla: { m: 1, e: '🔰', hedef: 'dost', ad: T('Zırhla', 'Armour Up'), yazi: T('Bir birliğine Zırh ve +1 can ver.', 'Give one of your units Armour and +1 health.'), oyna: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.kalkan = true; guc(G, b, 0, 1); } } },
    vergi: { m: 1, e: '💰', ad: T('Vergi', 'Tax'), yazi: T('Bu tur 2 altın kazan.', 'Gain 2 gold this turn.'), oyna: (G, p) => { G.p[p].altin += 2; G.olay.push({ t: 'altin', p, n: 2 }); } },
    kis: { m: 3, e: '❄️', ad: T('Kış', 'Winter'), yazi: T('Bütün düşman birlikler bir tur saldıramaz.', 'All enemy units cannot attack for a turn.'), oyna: (G, p) => G.p[1 - p].saha.forEach(x => { x.donuk = 1; G.olay.push({ t: 'dondu', h: 'b' + x.uid }); }) },
    idam: { m: 5, e: '🪓', hedef: 'dbirlik', ad: T('İdam', 'Execution'), yazi: T('Bir düşman birliği yok et.', 'Destroy an enemy unit.'), oyna: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.kalkan = false; hasarVer(G, h, 99); } } },
    kuyu: { m: 1, e: '💧', ad: T('Kuyu Suyu', 'Well Water'), yazi: T('Kalene 4 can.', 'Restore 4 to your castle.'), oyna: (G, p) => iyilestir(G, p, 4) },
    bileme: { m: 1, e: '✨', hedef: 'dost', ad: T('Bileme', 'Sharpen'), yazi: T('Bir birliğine +2 saldırı.', 'Give one of your units +2 attack.'), oyna: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) guc(G, b, 2, 0); } },
    okyagmuru: { m: 2, e: '🌧️', ad: T('Ok Yağmuru', 'Arrow Rain'), yazi: T('Bütün düşman birliklere 1 hasar.', '1 damage to all enemy units.'), oyna: (G, p) => G.p[1 - p].saha.slice().forEach(x => hasarVer(G, { t: 'b', p: 1 - p, uid: x.uid }, 1)) },
    atesoku: { m: 2, e: '🔥', hedef: 'dusman', ad: T('Ateş Oku', 'Fire Arrow'), yazi: T('Bir düşmana 3 hasar.', '3 damage to an enemy.'), oyna: (G, p, h) => hasarVer(G, h, 3) },
    hasat: { m: 2, e: '🧺', ad: T('Hasat', 'Harvest'), yazi: T('2 kart çek.', 'Draw 2 cards.'), oyna: (G, p) => { cek(G, p); cek(G, p); } },
    kalkanduvari: { m: 3, e: '🏰', ad: T('Kalkan Duvarı', 'Shield Wall'), yazi: T('Bütün birliklerine +2 can.', 'Your units get +2 health.'), oyna: (G, p) => G.p[p].saha.forEach(x => guc(G, x, 0, 2)) },
    takviye: { m: 4, e: '🎺', ad: T('Takviye', 'Reinforcements'), yazi: T('İki Mızrakçı çağır.', 'Summon two Spearmen.'), oyna: (G, p) => { cagir(G, p, 'mizrakci'); cagir(G, p, 'mizrakci'); } },
    mancinikatis: { m: 4, e: '☄️', hedef: 'dusman', ad: T('Mancınık Atışı', 'Catapult Shot'), yazi: T('Bir düşmana 5 hasar.', '5 damage to an enemy.'), oyna: (G, p, h) => hasarVer(G, h, 5) },
    deprem: { m: 6, e: '🌋', ad: T('Deprem', 'Earthquake'), yazi: T('Bütün birliklere 3 hasar.', '3 damage to all units.'), oyna: G => [0, 1].forEach(q => G.p[q].saha.slice().forEach(x => hasarVer(G, { t: 'b', p: q, uid: x.uid }, 3))) },
  };
  /* --- dört halkın kartları (fraksiyonlar) --- */
  const halkVar = (G, p, b, h) => G.p[p].saha.some(x => x !== b && x.c > 0 && K[x.id].halk === h);
  const digerHalk = (G, p, b, h, f) => G.p[p].saha.forEach(x => { if (x !== b && K[x.id].halk === h) f(x); });
  const rastDusman = (G, p, n) => { const d = G.p[1 - p].saha.filter(x => x.c > 0); if (d.length) hasarVer(G, { t: 'b', p: 1 - p, uid: rast(d).uid }, n); return d.length; };
  const buyuCek = (G, p) => secCek(G, p, id => K[id].tip !== 'b');
  Object.assign(K, {
    /* İnsanlar */
    yamak: { m: 1, s: 1, c: 1, e: '🛡️', ad: T('Şövalye Yamağı', 'Squire'), yazi: T('Oynanınca: sahanda başka bir İnsan birliği varsa +1/+1.', 'When played: +1/+1 if you have another Human unit.'), oyna: (G, p, h, b) => { if (halkVar(G, p, b, 'insan')) guc(G, b, 1, 1); } },
    sancaktar: { m: 2, s: 1, c: 3, e: '🚩', ad: T('Sancaktar', 'Standard Bearer'), yazi: T('Turunun sonunda: diğer İnsan birliklerinden rastgele birine +1 can.', 'At the end of your turn: another random Human unit of yours gets +1 health.'), sonTur: (G, p, b) => { const d = G.p[p].saha.filter(x => x.uid !== b.uid && K[x.id].halk === 'insan'); if (d.length) guc(G, rast(d), 0, 1); } },
    arbaletci: { m: 3, s: 3, c: 2, e: '🎯', menzil: 1, ad: T('Arbaletçi', 'Crossbowman'), yazi: T('Oynanınca: Koruma\'lı bir birliğin varsa +1/+1.', 'When played: +1/+1 if you have a Guard unit.'), oyna: (G, p, h, b) => { if (G.p[p].saha.some(x => x !== b && x.koruma)) guc(G, b, 1, 1); } },
    safduzeni: { m: 3, e: '🔰', ad: T('Saf Düzeni', 'Close Ranks'), yazi: T('İnsan birliklerine Zırh ve +1 can.', 'Your Human units gain Armour and +1 health.'), oyna: (G, p) => digerHalk(G, p, null, 'insan', x => { x.kalkan = true; guc(G, x, 0, 1); }) },
    bassovalye: { m: 6, s: 5, c: 5, e: '🦁', tek: 1, koruma: 1, ad: T('Altın Aslan Şövalyesi', 'Golden Lion Knight'), yazi: T('Oynanınca: diğer İnsan birliklerine +1/+1.', 'When played: your other Human units get +1/+1.'), oyna: (G, p, h, b) => digerHalk(G, p, b, 'insan', x => guc(G, x, 1, 1)) },
    /* Elfler */
    ormanperisi: { m: 1, s: 1, c: 1, e: '🧚', gizli: 1, ad: T('Orman Perisi', 'Forest Sprite'), yazi: T('Ölünce: kalene 2 can.', 'On death: restore 2 to your castle.'), olum: (G, p) => iyilestir(G, p, 2) },
    yaprakokcu: { m: 2, s: 2, c: 1, e: '🍃', menzil: 1, ad: T('Yaprak Okçusu', 'Leaf Archer'), yazi: T('Oynanınca: sahanda başka bir Elf varsa rastgele bir düşman birliğe 1 hasar.', 'When played: if you have another Elf unit, 1 damage to a random enemy unit.'), oyna: (G, p, h, b) => { if (halkVar(G, p, b, 'elf')) rastDusman(G, p, 1); } },
    geyiksuvari: { m: 3, s: 2, c: 3, e: '🦌', hucum: 1, ad: T('Geyik Süvarisi', 'Stag Rider'), yazi: T('Oynanınca: sahanda başka bir Elf varsa bir kart çek.', 'When played: if you have another Elf unit, draw a card.'), oyna: (G, p, h, b) => { if (halkVar(G, p, b, 'elf')) cek(G, p); } },
    koksarmasigi: { m: 2, e: '🌱', hedef: 'dbirlik', ad: T('Kök Sarmaşığı', 'Entangling Roots'), yazi: T('Bir düşman birliğe 2 hasar ver ve onu bir tur dondur.', '2 damage to an enemy unit and freeze it for a turn.'), oyna: (G, p, h) => { hasarVer(G, h, 2); const b = bul(G, h.p, h.uid); if (b && b.c > 0) { b.donuk = 1; G.olay.push({ t: 'dondu', h: 'b' + b.uid }); } } },
    sessizavci: { m: 4, s: 3, c: 3, e: '🌙', gizli: 1, menzil: 1, ad: T('Sessiz Avcı', 'Silent Hunter') },
    kadimagac: { m: 6, s: 4, c: 8, e: '🌳', koruma: 1, ad: T('Kadim Ağaç', 'Ancient Treant'), yazi: T('Turunun sonunda: kendini 2 iyileştirir.', 'At the end of your turn: heals itself for 2.'), sonTur: (G, p, b) => { const n = Math.min(2, b.mc - b.c); if (b.c > 0 && n > 0) { b.c += n; G.olay.push({ t: 'iyi', h: 'b' + b.uid, n }); } } },
    elfkralicesi: { m: 7, s: 5, c: 5, e: '👸', tek: 1, menzil: 1, ad: T('Orman Kraliçesi', 'Forest Queen'), yazi: T('Oynanınca: iki Yaprak Okçusu çağır.', 'When played: summon two Leaf Archers.'), oyna: (G, p) => { cagir(G, p, 'yaprakokcu'); cagir(G, p, 'yaprakokcu'); } },
    /* Orklar */
    goblin: { m: 1, s: 2, c: 2, e: '👺', ad: T('Goblin Yağmacı', 'Goblin Raider'), yazi: T('Oynanınca: sahanda başka bir Ork birliği varsa +1 saldırı.', 'When played: +1 attack if you have another Orc unit.'), oyna: (G, p, h, b) => { if (halkVar(G, p, b, 'ork')) guc(G, b, 1, 0); } },
    orkakinci: { m: 2, s: 3, c: 3, e: '🪓', ad: T('Ork Akıncısı', 'Orc Raider'), yazi: T('Oynanınca: kalen 2 hasar alır.', 'When played: your castle takes 2 damage.'), oyna: (G, p) => hasarVer(G, { t: 'k', p }, 2) },
    davulcu: { m: 3, s: 3, c: 4, e: '🥁', ad: T('Savaş Davulcusu', 'War Drummer'), yazi: T('Oynanınca: diğer Ork birliklerine +1 saldırı.', 'When played: your other Orc units get +1 attack.'), oyna: (G, p, h, b) => digerHalk(G, p, b, 'ork', x => guc(G, x, 1, 0)) },
    kurtbinici: { m: 3, s: 4, c: 2, e: '🐺', hucum: 1, ad: T('Kurt Binici', 'Wolf Rider') },
    orksavascisi: { m: 4, s: 3, c: 5, e: '😡', ofke: 1, ad: T('Ork Savaşçısı', 'Orc Berserker') },
    kankurbani: { m: 1, e: '🥣', hedef: 'dost', ad: T('Kan Kurbanı', 'Blood Offering'), yazi: T('Bir birliğine 1 hasar ver, +1 saldırı kazansın; bir kart çek.', 'Deal 1 damage to one of your units and give it +1 attack; draw a card.'), oyna: (G, p, h) => { hasarVer(G, h, 1); const b = bul(G, h.p, h.uid); if (b && b.c > 0) guc(G, b, 1, 0); cek(G, p); } },
    savassefi: { m: 6, s: 6, c: 6, e: '👹', tek: 1, ofke: 1, ad: T('Savaş Şefi', 'Warchief'), yazi: T('Oynanınca: iki Goblin Yağmacı çağır; hemen saldırabilirler.', 'When played: summon two Goblin Raiders that can attack at once.'), oyna: (G, p) => { for (let i = 0; i < 2; i++) { const b = cagir(G, p, 'goblin'); if (b) b.hazir = true; } } },
    /* Büyücüler · buyude: sahibi büyü ya da tuzak oynadıktan sonra çalışır */
    cirak: { m: 1, s: 1, c: 3, e: '🪄', ad: T('Büyücü Çırağı', 'Apprentice'), yazi: T('Sen büyü ya da tuzak oynayınca: +1 saldırı.', 'When you play a spell or trap: +1 attack.'), buyude: (G, p, b) => guc(G, b, 1, 0) },
    yildizkahini: { m: 2, s: 2, c: 3, e: '🔮', ad: T('Yıldız Kâhini', 'Star Seer'), yazi: T('Oynanınca: destenden bir büyü ya da tuzak çek.', 'When played: draw a spell or trap from your deck.'), oyna: (G, p) => buyuCek(G, p) },
    yildirim: { m: 1, e: '⚡', hedef: 'dusman', ad: T('Yıldırım', 'Lightning Bolt'), yazi: T('Bir düşmana 2 hasar.', '2 damage to an enemy.'), oyna: (G, p, h) => hasarVer(G, h, 2) },
    atesruhu: { m: 3, s: 4, c: 2, e: '🔥', hucum: 1, ad: T('Ateş Ruhu', 'Fire Spirit'), yazi: T('Ölünce: düşman kalesine 1 hasar.', 'On death: 1 damage to the enemy castle.'), olum: (G, p) => hasarVer(G, { t: 'k', p: 1 - p }, 1) },
    kristalbilge: { m: 3, s: 2, c: 5, e: '💎', ad: T('Kristal Bilgesi', 'Crystal Sage'), yazi: T('Sen büyü ya da tuzak oynayınca: rastgele bir düşman birliğe 1 hasar.', 'When you play a spell or trap: 1 damage to a random enemy unit.'), buyude: (G, p) => rastDusman(G, p, 1) },
    kristalgolem: { m: 4, s: 4, c: 5, e: '🗿', koruma: 1, ad: T('Kristal Golem', 'Crystal Golem'), yazi: T('Oynanınca: bu maçta oynadığın her büyü ve tuzak için +1 can (en çok 5).', 'When played: +1 health for each spell and trap you played this match (max 5).'), oyna: (G, p, h, b) => { const n = Math.min(5, G.p[p].buyuS | 0); if (n) guc(G, b, 0, n); } },
    basbuyucu: { m: 7, s: 5, c: 7, e: '🧙', tek: 1, ad: T('Başbüyücü', 'Archmage'), yazi: T('Oynanınca: bir büyü ya da tuzak çek. Sen büyü ya da tuzak oynayınca: bütün düşman birliklere 1 hasar.', 'When played: draw a spell or trap. When you play a spell or trap: 1 damage to all enemy units.'), oyna: (G, p) => buyuCek(G, p), buyude: (G, p) => G.p[1 - p].saha.slice().forEach(x => hasarVer(G, { t: 'b', p: 1 - p, uid: x.uid }, 1)) },
  });
  for (const id in K) { K[id].id = id; K[id].tip = K[id].tip === 'z' ? 'z' : K[id].s != null ? 'b' : 'y'; }

  const BASLANGIC = ['koylu', 'oduncu', 'mizrakci', 'okcu', 'kalkanci', 'kurt', 'ciftci', 'suvari', 'haydut', 'sovalye', 'muhafiz', 'atesoku', 'okyagmuru', 'kuyu', 'hasat'];
  /* kahramanlar: m altın, tur başına bir kez. dusman: yalnızca rakipte (patron gücü) */
  const KH = {
    kral: { m: 2, e: '👑', saha: 1, ad: T('Kral', 'King'), guc: T('Halkı Topla', 'Rally'), yazi: T('Bir Köylü (1/2) çağır.', 'Summon a Villager (1/2).'), kullan: (G, p) => cagir(G, p, 'koylu') },
    okcubasi: { m: 2, e: '🏹', hedef: 'dbirlik', ad: T('Okçubaşı', 'Master Archer'), guc: T('Keskin Ok', 'Sharp Arrow'), yazi: T('Bir düşman birliğe 1 hasar.', '1 damage to an enemy unit.'), kullan: (G, p, h) => hasarVer(G, h, 1) },
    demirciusta: { m: 2, e: '⚒️', hedef: 'dost', ad: T('Demirci Usta', 'Master Smith'), guc: T('Bileyle', 'Hone'), yazi: T('Bir birliğine +1/+1.', 'Give one of your units +1/+1.'), kullan: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) guc(G, b, 1, 1); } },
    rahibe: { m: 2, e: '🌿', ad: T('Başrahibe', 'High Priestess'), guc: T('Şifa', 'Mend'), yazi: T('Kalene 3 can.', 'Restore 3 to your castle.'), kullan: (G, p) => iyilestir(G, p, 3) },
    kralice: { m: 3, e: '👸', ad: T('Kraliçe', 'Queen'), guc: T('Saray Emri', 'Royal Decree'), yazi: T('Bir kart çek.', 'Draw a card.'), kullan: (G, p) => cek(G, p) },
    haydutbasi: { m: 2, e: '💀', dusman: 1, ad: T('Haydut Başı', 'Bandit Chief'), guc: T('Pusu', 'Ambush'), yazi: T('Rastgele bir düşman birliğe 1 hasar.', '1 damage to a random enemy unit.'), kosul: (G, p) => G.p[1 - p].saha.length > 0, kullan: (G, p) => { const d = G.p[1 - p].saha; if (d.length) hasarVer(G, { t: 'b', p: 1 - p, uid: rast(d).uid }, 1); } },
    komutanK: { m: 2, e: '🎖️', dusman: 1, hedef: 'dost', ad: T('Kuzey Komutanı', 'Northern Commander'), guc: T('Emir', 'Command'), yazi: T('Bir birliğine +1 saldırı.', 'Give one of his units +1 attack.'), kullan: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) guc(G, b, 1, 0); } },
    buzcadisi: { m: 3, e: '🧙‍♀️', dusman: 1, hedef: 'dbirlik', ad: T('Buz Cadısı', 'Ice Witch'), guc: T('Dondur', 'Freeze'), yazi: T('Bir düşman birliği bir tur dondur.', 'Freeze an enemy unit for a turn.'), kullan: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.donuk = 1; G.olay.push({ t: 'dondu', h: 'b' + b.uid }); } } },
    ejderlordu: { m: 4, e: '🐉', dusman: 1, ad: T('Ejder Lordu', 'Dragon Lord'), guc: T('Alev Nefesi', 'Fire Breath'), yazi: T('Bütün düşman birliklere 1 hasar.', '1 damage to all enemy units.'), kosul: (G, p) => G.p[1 - p].saha.length > 0, kullan: (G, p) => G.p[1 - p].saha.slice().forEach(x => hasarVer(G, { t: 'b', p: 1 - p, uid: x.uid }, 1)) },
  };
  for (const id in KH) KH[id].id = id;
  const KAHRAMANLAR = ['kral', 'okcubasi', 'demirciusta', 'rahibe', 'kralice'];
  /* Küçük Krallık komutanları: kahraman olarak seçilir; gücü komutanın sınıfından gelir (Küçük Krallık'taki sınıflarla aynı) */
  const SINIF = {
    kusatmaci: { m: 2, ad: T('Kuşatmacı', 'Besieger'), guc: T('Kuşatma Ateşi', 'Siege Fire'), yazi: T('Düşman kalesine 2 hasar.', '2 damage to the enemy castle.'), kullan: (G, p) => hasarVer(G, { t: 'k', p: 1 - p }, 2) },
    savasci: { m: 3, saha: 1, ad: T('Savaşçı', 'Warrior'), guc: T('Saf Tut', 'Hold the Line'), yazi: T('Bir Mızrakçı (2/3) çağır.', 'Summon a Spearman (2/3).'), kullan: (G, p) => cagir(G, p, 'mizrakci') },
    kasif: { m: 2, ad: T('Kâşif', 'Explorer'), guc: T('Keşif', 'Scout Ahead'), yazi: T('Bir kart çek; kalen 2 hasar alır.', 'Draw a card; your castle takes 2 damage.'), kosul: (G, p) => G.p[p].can > 4, kullan: (G, p) => { cek(G, p); hasarVer(G, { t: 'k', p }, 2); } },
    yagmaci: { m: 2, hedef: 'dbirlik', ad: T('Yağmacı', 'Raider'), guc: T('Yağma', 'Plunder'), yazi: T('Bir düşman birliğe 1 hasar; ölürse 1 altın kazan.', '1 damage to an enemy unit; if it dies, gain 1 gold.'), kullan: (G, p, h) => { hasarVer(G, h, 1); const b = bul(G, h.p, h.uid); if (!b || b.c <= 0) { G.p[p].altin += 1; G.olay.push({ t: 'altin', p, n: 1 }); } } },
    muhafiz: { m: 2, hedef: 'dost', ad: T('Muhafız', 'Guardian'), guc: T('Kalkan Ol', 'Shield Bearer'), yazi: T('Bir birliğine Zırh ve Koruma ver.', 'Give one of your units Armour and Guard.'), kullan: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) { b.kalkan = true; b.koruma = true; G.olay.push({ t: 'guc', h: 'b' + b.uid, s: 0, c: 0 }); } } },
  };
  /* id, ad (tr, en), simge, sınıf (yoksa Savaşçı) */
  const KOMUTAN_L = [
    ['fatih', 'Fatih Sultan Mehmet', 'Mehmed the Conqueror', '🏰', 'kusatmaci'], ['alparslan', 'Alparslan', 'Alp Arslan', '🐎'], ['iskender', 'Büyük İskender', 'Alexander the Great', '👑'],
    ['cengiz', 'Cengiz Han', 'Genghis Khan', '🐺', 'kasif'], ['napolyon', 'Napolyon Bonapart', 'Napoleon Bonaparte', '🎖️'], ['kanuni', 'Kanuni Sultan Süleyman', 'Suleiman the Magnificent', '🌙', 'yagmaci'],
    ['hannibal', 'Hannibal Barka', 'Hannibal Barca', '🐘'], ['suntzu', 'Sun Tzu', 'Sun Tzu', '📜', 'kasif'], ['mete', 'Mete Han', 'Modu Chanyu', '🏹'],
    ['sezar', 'Jül Sezar', 'Julius Caesar', '🦅'], ['selahaddin', 'Selahaddin Eyyubi', 'Saladin', '⚕️', 'muhafiz'], ['barbaros', 'Barbaros Hayreddin', 'Hayreddin Barbarossa', '⚓', 'yagmaci'],
    ['timur', 'Timur', 'Timur', '⚔️', 'kusatmaci'], ['yavuz', 'Yavuz Sultan Selim', 'Selim the Grim', '🗡️', 'kasif'], ['tomris', 'Tomris Hatun', 'Tomyris', '🔱'],
    ['attila', 'Attila', 'Attila', '🔥', 'yagmaci'], ['bilge', 'Bilge Kağan', 'Bilge Khagan', '🐺'], ['jeanne', 'Jeanne d’Arc', 'Joan of Arc', '🚩', 'muhafiz'],
    ['richard', 'Aslan Yürekli Richard', 'Richard the Lionheart', '🦁'], ['baybars', 'Baybars', 'Baibars', '🐆'], ['halid', 'Halid bin Velid', 'Khalid ibn al-Walid', '🏜️', 'kasif'],
    ['scipio', 'Scipio Africanus', 'Scipio Africanus', '🏛️'], ['yisunsin', 'Yi Sun-sin', 'Yi Sun-sin', '🐢', 'muhafiz'], ['belisarius', 'Belisarius', 'Belisarius', '🛡️'],
    ['sarlman', 'Şarlman', 'Charlemagne', '⚜️'], ['nobunaga', 'Oda Nobunaga', 'Oda Nobunaga', '🏯'], ['elcid', 'El Cid', 'El Cid', '🐴', 'kasif'],
    ['boudica', 'Boudica', 'Boudica', '⚡', 'yagmaci'], ['zenobia', 'Zenobia', 'Zenobia', '🌴'], ['shaka', 'Shaka Zulu', 'Shaka Zulu', '🐃'],
  ];
  const KOMUTANLAR = KOMUTAN_L.map(([id, tr, en, e, sn]) => { const h = 'kom_' + id, S0 = SINIF[sn || 'savasci']; KH[h] = Object.assign({}, S0, { id: h, e, kk: id, sinif: sn || 'savasci', sinifAd: S0.ad, ad: T(tr, en) }); return h; });
  /* halk önderleri: Halkların Yolu'nda yenince kahraman olurlar */
  const ONDER = {
    insan: { m: 2, hedef: 'dost', e: '🦁', ad: T('Leydi Rowena', 'Lady Rowena'), guc: T('Aslan Sancağı', 'Lion Banner'), yazi: T('Bir birliğine +2 can.', 'Give one of your units +2 health.'), kullan: (G, p, h) => { const b = bul(G, h.p, h.uid); if (b) guc(G, b, 0, 2); } },
    elf: { m: 2, e: '🦌', ad: T('Elaria', 'Elaria'), guc: T('Çifte Ok', 'Twin Arrows'), yazi: T('Rastgele iki düşman birliğe 1\'er hasar.', '1 damage to two random enemy units.'), kosul: (G, p) => G.p[1 - p].saha.length > 0, kullan: (G, p) => { kar(G.p[1 - p].saha.slice()).slice(0, 2).forEach(x => hasarVer(G, { t: 'b', p: 1 - p, uid: x.uid }, 1)); } },
    ork: { m: 2, hedef: 'dost', e: '👹', ad: T('Gorthak', 'Gorthak'), guc: T('Kan Çağrısı', 'Blood Call'), yazi: T('Bir birliğin 1 hasar alır ve +2 saldırı kazanır.', 'One of your units takes 1 damage and gets +2 attack.'), kullan: (G, p, h) => { hasarVer(G, h, 1); const b = bul(G, h.p, h.uid); if (b && b.c > 0) guc(G, b, 2, 0); } },
    buyucu: { m: 3, e: '🧙', ad: T('Aldemar', 'Aldemar'), guc: T('Yıldız Kitabı', 'Star Tome'), yazi: T('Destenden bir büyü ya da tuzak çek; kalene 1 can.', 'Draw a spell or trap from your deck; restore 1 to your castle.'), kullan: (G, p) => { buyuCek(G, p); iyilestir(G, p, 1); } },
  };
  const ONDERLER = [['insan', 'rowena'], ['elf', 'elaria'], ['ork', 'gorthak'], ['buyucu', 'aldemar']].map(([h, a]) => { const id = 'kom_' + a; KH[id] = Object.assign(ONDER[h], { id, halk: h, sinifAd: T('Halk önderi', 'Faction leader') }); return id; });
  const KILIT_SIRA = ['haberci', 'gozcu', 'bileme', 'fedai', 'yabandomuzu', 'zirhlipiyade', 'demirci', 'yarasa', 'tasduvar', 'zirhla', 'duman', 'sifaci', 'ustaokcu', 'rahip', 'vergi', 'kis', 'casus', 'mancinik', 'takviye', 'bombaci', 'ayi', 'kanayini', 'kalkanduvari', 'egitmen', 'paladin', 'komutan', 'karasovalye', 'kocbasi', 'savasnarasi', 'agirsuvari', 'suikastci', 'mezarci', 'mancinikatis', 'idam', 'dev', 'kraliyetmuhafizi', 'deprem', 'kusatmakulesi', 'golgeusta', 'ejder', 'hukumdar', 'koyagasi', 'koymeclisi', 'avborusu', 'surulideri', 'sovalyeyemini', 'kusatmaustasi', 'ag', 'kazik', 'pusu', 'karsibuyu', 'akkurt', 'savasati', 'devkartal', 'savasayisi', 'karmamutu', 'marcopolo', 'ibnisina', 'cezeri', 'masamune', 'arsimet', 'sinan', 'leonidas', 'urban', 'yamak', 'sancaktar', 'arbaletci', 'safduzeni', 'bassovalye', 'ormanperisi', 'yaprakokcu', 'geyiksuvari', 'koksarmasigi', 'sessizavci', 'kadimagac', 'elfkralicesi', 'goblin', 'orkakinci', 'davulcu', 'kurtbinici', 'orksavascisi', 'kankurbani', 'savassefi', 'cirak', 'yildizkahini', 'yildirim', 'atesruhu', 'kristalbilge', 'kristalgolem', 'basbuyucu'];
  /* aileler: koy · Köylü, sov · Şövalye, hay · Hayvan, kus · Kuşatma */
  const SOY = { koy: ['koylu', 'oduncu', 'ciftci', 'haberci', 'sifaci', 'mezarci', 'demirci', 'fedai', 'koyagasi'], sov: ['sovalye', 'paladin', 'karasovalye', 'agirsuvari', 'kraliyetmuhafizi', 'hukumdar', 'yamak', 'bassovalye'], hay: ['kurt', 'ayi', 'yabandomuzu', 'yarasa', 'ejder', 'surulideri', 'akkurt', 'savasati', 'devkartal', 'savasayisi', 'karmamutu', 'geyiksuvari', 'kurtbinici'], kus: ['mancinik', 'kocbasi', 'kusatmakulesi', 'bombaci', 'kusatmaustasi', 'urban'] };
  const SOY_AD = { koy: T('Köylü', 'Villager'), sov: T('Şövalye', 'Knight'), hay: T('Hayvan', 'Beast'), kus: T('Kuşatma', 'Siege') };
  const SOY_E = { koy: '🌾', sov: '🛡️', hay: '🐾', kus: '🪨' };
  const soyu = id => { for (const s in SOY) if (SOY[s].includes(id)) return s; return ''; };
  for (const id in K) K[id].soy = soyu(id);
  /* ---------- halklar (fraksiyonlar): bir destede aynı halktan 8 kart 1. düzey, 14 kart 2. düzey bağ kurar ---------- */
  const HALK = {
    insan: ['sovalye', 'muhafiz', 'paladin', 'kraliyetmuhafizi', 'komutan', 'agirsuvari', 'hukumdar', 'sovalyeyemini', 'kalkanduvari', 'yamak', 'sancaktar', 'arbaletci', 'safduzeni', 'bassovalye'],
    elf: ['ustaokcu', 'okyagmuru', 'devkartal', 'pusu', 'duman', 'ormanperisi', 'yaprakokcu', 'geyiksuvari', 'koksarmasigi', 'sessizavci', 'kadimagac', 'elfkralicesi'],
    ork: ['yabandomuzu', 'kocbasi', 'savasnarasi', 'kanayini', 'savasayisi', 'karmamutu', 'goblin', 'orkakinci', 'davulcu', 'kurtbinici', 'orksavascisi', 'kankurbani', 'savassefi'],
    buyucu: ['atesoku', 'kis', 'karsibuyu', 'golgeusta', 'deprem', 'cirak', 'yildizkahini', 'yildirim', 'atesruhu', 'kristalbilge', 'kristalgolem', 'basbuyucu'],
  };
  const HALKLAR = Object.keys(HALK), BAG_ESIK = [8, 14], BAG = { insan: [1, 2], elf: [1, 2], ork: [1, 2], buyucu: [1, 2] };
  const HALK_AD = { insan: T('İnsanlar', 'Humans'), elf: T('Elfler', 'Elves'), ork: T('Orklar', 'Orcs'), buyucu: T('Büyücüler', 'Mages') };
  const HALK_E = { insan: '🦁', elf: '🦌', ork: '💀', buyucu: '🔯' };
  const HALK_HUY = { insan: T('Dayanıklı saf: Koruma, Zırh ve birbirini güçlendiren şövalyeler.', 'A sturdy line: Guard, Armour and knights that strengthen each other.'), elf: T('Hızlı ve uzaktan vuran, narin: Menzil, Gizlenme ve kart çekme.', 'Fast, ranged and fragile: Ranged, Stealth and card draw.'), ork: T('Sert ve ucuz: yüksek saldırı, Öfke ve Hücum; kendi canından da yer.', 'Hard-hitting and cheap: high attack, Rage and Charge, at a price in blood.'), buyucu: T('Büyü ve tuzak ustası: her büyüde güçlenen az ama tehlikeli birlik.', 'Masters of spells and traps: few units that grow with every spell.') };
  const bagYazi = (h, d) => ({
    insan: [T('Her tur oynanan ilk İnsan birliği +1 can kazanır.', 'The first Human unit played each turn gets +1 health.'), T('Her tur oynanan ilk İnsan birliği +1 can kazanır, sahibinin kalesi de 1 can iyileşir.', 'The first Human unit played each turn gets +1 health and restores 1 to its owner\'s castle.')],
    elf: [T('Her tur oynanan ilk Elf kartı rastgele bir düşman birliğe 1 hasar verir.', 'The first Elf card played each turn deals 1 damage to a random enemy unit.'), T('Her tur oynanan ilk Elf kartı rastgele bir düşman birliğe ve düşman kalesine 1\'er hasar verir.', 'The first Elf card played each turn deals 1 damage to a random enemy unit and 1 to the enemy castle.')],
    ork: [T('Her tur oynanan ilk Ork birliği +1 saldırı kazanır.', 'The first Orc unit played each turn gets +1 attack.'), T('Her tur oynanan ilk Ork birliği +2 saldırı kazanır.', 'The first Orc unit played each turn gets +2 attack.')],
    buyucu: [T('Büyü ve tuzaklar düşmana 1 fazla hasar verir.', 'Spells and traps deal 1 more damage to enemies.'), T('Büyü ve tuzaklar düşmana 2 fazla hasar verir.', 'Spells and traps deal 2 more damage to enemies.')],
  })[h][d - 1];
  for (const h in HALK) for (const id of HALK[h]) K[id].halk = h;
  const halkSay = d => { const o = {}; HALKLAR.forEach(h => o[h] = d.filter(id => K[id] && K[id].halk === h).length); return o; };
  /* seferde 4. duraktan sonra: oyuncunun halk bağı varsa rakip kale de güçlenir */
  const bagKarsi = (n, bag) => bag && n >= 3 ? 1 + 2 * bag.d : 0;
  const bagOf = d => { const o = halkSay(d), h = HALKLAR.slice().sort((a, b) => o[b] - o[a])[0]; return o[h] >= BAG_ESIK[0] ? { h, d: o[h] >= BAG_ESIK[1] ? 2 : 1 } : null; };
  const ac = o => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id));
  const DESTELER = {
    baslangic: ac({ koylu: 2, oduncu: 2, mizrakci: 2, okcu: 2, kalkanci: 2, kurt: 1, ciftci: 1, suvari: 2, haydut: 1, sovalye: 2, muhafiz: 1, atesoku: 1, okyagmuru: 1 }),
    rakip: [
      { ad: T('Haydut Çetesi', 'Bandit Gang'), e: '🗡️', can: 18, deste: ac({ koylu: 2, oduncu: 2, kurt: 2, haydut: 2, mizrakci: 2, okcu: 2, suvari: 2, kalkanci: 2, sovalye: 2, atesoku: 1, kuyu: 1 }) },
      { ad: T('Kuzey Ordusu', 'Northern Army'), e: '🚩', can: 20, deste: ac({ koylu: 2, mizrakci: 2, okcu: 2, kalkanci: 2, kurt: 1, suvari: 2, demirci: 1, haydut: 1, ustaokcu: 1, ciftci: 1, sovalye: 2, muhafiz: 1, atesoku: 1, okyagmuru: 1 }) },
      { ad: T('Ejder Lordu', 'Dragon Lord'), e: '🐉', can: 20, deste: ac({ haberci: 2, okcu: 2, kalkanci: 2, suvari: 2, ustaokcu: 1, sovalye: 2, muhafiz: 2, mancinik: 1, komutan: 1, agirsuvari: 1, dev: 1, atesoku: 1, mancinikatis: 1, ejder: 1 }) },
    ],
  };

  /* sefer: z = yapay zekâ düzeyi, bas = rakibin sahada başladığı birlikler, kural: 'tipi' (tur başında sırası gelenin birlikleri 1 hasar alır) */
  const SEFER = [
    { bolge: T('Sınır Köyleri', 'Border Villages'), ad: T('Tavuk Hırsızları', 'Chicken Thieves'), e: '🐔', can: 12, z: 0, deste: ac({ koylu: 2, oduncu: 2, mizrakci: 2, okcu: 2, kurt: 2, ciftci: 2, kalkanci: 2, haydut: 2, suvari: 2, kuyu: 2 }), odul: ['haberci', 'gozcu'] },
    { ad: T('Haydut Çetesi', 'Bandit Gang'), e: '🗡️', can: 15, z: 0, deste: ac({ koylu: 2, oduncu: 2, fedai: 2, kurt: 2, haydut: 2, mizrakci: 2, okcu: 2, suvari: 2, sovalye: 2, atesoku: 2 }), odul: ['bileme', 'fedai', 'yabandomuzu'] },
    { ad: T('Kurt Sürüsü', 'Wolf Pack'), e: '🐺', can: 13, z: 0, bas: ['kurt'], not: T('Rakip sahada bir Kurt ile başlar.', 'The enemy starts with a Wolf.'), deste: ac({ kurt: 2, oduncu: 2, fedai: 2, suvari: 2, haydut: 2, mizrakci: 2, koylu: 2, okcu: 2, sovalye: 2, atesoku: 2 }), odul: ['zirhlipiyade', 'demirci', 'yarasa'] },
    { ad: T('Orman Okçuları', 'Forest Archers'), e: '🏹', can: 14, z: 1, deste: ac({ okcu: 2, gozcu: 2, ustaokcu: 2, kalkanci: 2, mizrakci: 2, koylu: 2, okyagmuru: 2, atesoku: 2, suikastci: 1, sovalye: 2, hasat: 1 }), odul: ['tasduvar', 'zirhla', 'duman'] },
    { ad: T('Haydut Başı', 'Bandit Chief'), e: '💀', can: 16, z: 1, kah: 'haydutbasi', patron: 1, deste: ac({ fedai: 2, kurt: 2, haydut: 2, suvari: 2, zirhlipiyade: 2, bombaci: 2, sovalye: 2, suikastci: 2, agirsuvari: 1, atesoku: 2, bileme: 1 }), odul: ['sifaci'], kahOdul: 'okcubasi' },
    { bolge: T('Kuzey Yolu', 'Northern Road'), ad: T('Sınır Devriyesi', 'Border Patrol'), e: '🚩', can: 18, z: 1, deste: ac({ mizrakci: 2, kalkanci: 2, zirhlipiyade: 2, okcu: 2, suvari: 2, demirci: 1, sovalye: 2, muhafiz: 2, ustaokcu: 1, rahip: 1, atesoku: 2, kalkanduvari: 1 }), odul: ['ustaokcu', 'rahip'] },
    { ad: T('Kış Geçidi', 'Winter Pass'), e: '❄️', can: 12, z: 1, kural: 'tipi', not: T('Tipi: her turun başında, sırası gelenin birlikleri 1 hasar alır.', 'Blizzard: at the start of each turn, the active side\'s units take 1 damage.'), deste: ac({ kalkanci: 2, haydut: 2, mizrakci: 2, rahip: 1, muhafiz: 2, sovalye: 2, suvari: 2, paladin: 1, kis: 2, atesoku: 2, dev: 1, kuyu: 1 }), odul: ['vergi', 'kis', 'casus'] },
    { ad: T('Kuşatma Kampı', 'Siege Camp'), e: '🪨', can: 14, z: 1, bas: ['tasduvar'], not: T('Rakip bir Taş Duvar arkasında başlar; mancınıkları kaleni döver.', 'The enemy starts behind a Stone Wall; its catapults pound your castle.'), deste: ac({ kalkanci: 2, tasduvar: 2, muhafiz: 2, mancinik: 2, okcu: 2, zirhlipiyade: 2, bombaci: 2, sovalye: 2, mancinikatis: 1, atesoku: 2, takviye: 1 }), odul: ['mancinik', 'takviye', 'bombaci', 'ayi'] },
    { ad: T('Paralı Askerler', 'Mercenaries'), e: '⚔️', can: 20, z: 2, deste: ac({ zirhlipiyade: 2, haydut: 2, suvari: 2, egitmen: 2, sovalye: 2, paladin: 2, suikastci: 2, agirsuvari: 2, vergi: 1, atesoku: 2, bileme: 1 }), odul: ['kalkanduvari', 'egitmen', 'paladin', 'kanayini'] },
    { ad: T('Kuzey Komutanı', 'Northern Commander'), e: '🎖️', can: 14, z: 1, kah: 'komutanK', patron: 1, deste: ac({ haberci: 2, zirhlipiyade: 2, okcu: 2, suvari: 2, demirci: 2, sovalye: 2, muhafiz: 2, komutan: 2, agirsuvari: 1, takviye: 1, atesoku: 1, mancinikatis: 1 }), odul: ['komutan', 'karasovalye'], kahOdul: 'demirciusta' },
    { bolge: T('Ejder Dağı', 'Dragon Mountain'), ad: T('Dağ Eşkıyaları', 'Mountain Raiders'), e: '🏔️', can: 22, z: 2, deste: ac({ fedai: 2, gozcu: 2, suvari: 2, bombaci: 2, mezarci: 2, suikastci: 2, agirsuvari: 2, sovalye: 2, atesoku: 2, idam: 1, vergi: 1 }), odul: ['agirsuvari', 'suikastci', 'mezarci', 'kocbasi'] },
    { ad: T('Buz Cadısı', 'Ice Witch'), e: '🧙‍♀️', can: 20, z: 1, kah: 'buzcadisi', patron: 1, deste: ac({ gozcu: 2, kalkanci: 2, rahip: 2, tasduvar: 2, paladin: 2, ustaokcu: 2, kis: 2, mancinikatis: 2, okyagmuru: 1, kusatmakulesi: 1, dev: 1, hasat: 1 }), odul: ['mancinikatis', 'idam'], kahOdul: 'rahibe' },
    { ad: T('Dev Mağarası', 'Giant\'s Cave'), e: '🗿', can: 22, z: 2, bas: ['tasduvar'], not: T('Rakip bir Taş Duvar ile başlar; arkasında devler bekler.', 'The enemy starts with a Stone Wall; giants wait behind it.'), deste: ac({ ayi: 2, kalkanci: 2, tasduvar: 1, muhafiz: 2, mizrakci: 2, kraliyetmuhafizi: 2, dev: 2, okcu: 1, sovalye: 2, rahip: 1, kalkanduvari: 1, mancinikatis: 1, zirhla: 1 }), odul: ['dev', 'kraliyetmuhafizi', 'savasnarasi'] },
    { ad: T('Ejder Tapınağı', 'Dragon Temple'), e: '🔥', can: 20, z: 1, deste: ac({ haberci: 2, zirhlipiyade: 2, ustaokcu: 2, egitmen: 1, paladin: 2, komutan: 1, agirsuvari: 2, kusatmakulesi: 2, mancinik: 1, atesoku: 2, mancinikatis: 1, deprem: 1, idam: 1 }), odul: ['deprem', 'kusatmakulesi', 'golgeusta'] },
    { ad: T('Ejder Lordu', 'Dragon Lord'), e: '🐉', can: 21, z: 2, kah: 'ejderlordu', patron: 1, deste: ac({ haberci: 2, gozcu: 2, koylu: 2, zirhlipiyade: 2, ustaokcu: 1, sovalye: 2, muhafiz: 2, komutan: 1, agirsuvari: 1, dev: 1, hukumdar: 1, ejder: 1, atesoku: 1, mancinikatis: 1 }), odul: ['ejder', 'hukumdar'] },
  ];

  /* Halkların Yolu: her halkın bir öncüsü ve bir önderi; istenen sırayla oynanır. Kartların ilk üçü halk seçilince de gelir. */
  const HALK_YOL = [
    { halk: 'insan', ad: T('Aslan Karakolu', 'Lion Outpost'), e: '🦁', can: 16, z: 1, deste: ac({ yamak: 2, sancaktar: 2, kalkanci: 2, mizrakci: 2, arbaletci: 2, sovalye: 2, muhafiz: 2, paladin: 1, agirsuvari: 1, komutan: 1, okcu: 1, suvari: 1, atesoku: 1 }), odul: ['yamak', 'sancaktar', 'arbaletci'] },
    { halk: 'insan', patron: 1, kah: 'kom_rowena', ad: T('Leydi Rowena', 'Lady Rowena'), e: '🦁', can: 14, z: 2, deste: ac({ yamak: 2, sancaktar: 2, arbaletci: 2, sovalyeyemini: 1, safduzeni: 1, sovalye: 2, muhafiz: 2, paladin: 2, agirsuvari: 1, komutan: 1, kraliyetmuhafizi: 1, bassovalye: 1, kalkanci: 1, okcu: 1 }), odul: ['safduzeni', 'bassovalye'], kahOdul: 'kom_rowena' },
    { halk: 'elf', ad: T('Fısıldayan Koru', 'Whispering Grove'), e: '🦌', can: 16, z: 1, deste: ac({ ormanperisi: 2, yaprakokcu: 2, okcu: 2, geyiksuvari: 2, koksarmasigi: 1, okyagmuru: 1, pusu: 1, ustaokcu: 2, sessizavci: 1, kurt: 2, kalkanci: 2, gozcu: 1, sovalye: 1 }), odul: ['ormanperisi', 'yaprakokcu', 'geyiksuvari', 'koksarmasigi'] },
    { halk: 'elf', patron: 1, kah: 'kom_elaria', ad: T('Elaria', 'Elaria'), e: '🦌', can: 13, z: 2, deste: ac({ ormanperisi: 2, yaprakokcu: 2, geyiksuvari: 2, koksarmasigi: 2, okyagmuru: 1, pusu: 1, ustaokcu: 2, sessizavci: 2, kadimagac: 1, elfkralicesi: 1, okcu: 2, kalkanci: 2 }), odul: ['sessizavci', 'kadimagac', 'elfkralicesi'], kahOdul: 'kom_elaria' },
    { halk: 'ork', ad: T('Kızıl Bozkır Kampı', 'Red Steppe Camp'), e: '💀', can: 16, z: 1, deste: ac({ goblin: 2, orkakinci: 2, yabandomuzu: 2, davulcu: 1, kurtbinici: 2, orksavascisi: 1, kurt: 2, haydut: 2, oduncu: 1, suvari: 2, sovalye: 2, atesoku: 1 }), odul: ['goblin', 'orkakinci', 'davulcu', 'kurtbinici'] },
    { halk: 'ork', patron: 1, kah: 'kom_gorthak', ad: T('Gorthak', 'Gorthak'), e: '💀', can: 15, z: 2, deste: ac({ goblin: 2, orkakinci: 2, yabandomuzu: 2, davulcu: 2, kurtbinici: 2, orksavascisi: 2, savasnarasi: 1, kankurbani: 1, kocbasi: 1, savassefi: 1, haydut: 1, suvari: 1, kurt: 1, atesoku: 1 }), odul: ['orksavascisi', 'kankurbani', 'savassefi'], kahOdul: 'kom_gorthak' },
    { halk: 'buyucu', ad: T('Yıldız Kulesi', 'Star Tower'), e: '🔯', can: 16, z: 1, deste: ac({ cirak: 2, yildizkahini: 2, yildirim: 2, atesoku: 2, atesruhu: 1, kristalbilge: 1, kalkanci: 2, okcu: 2, mizrakci: 2, sovalye: 2, muhafiz: 2 }), odul: ['cirak', 'yildizkahini', 'yildirim', 'atesruhu'] },
    { halk: 'buyucu', patron: 1, kah: 'kom_aldemar', ad: T('Aldemar', 'Aldemar'), e: '🔯', can: 15, z: 2, deste: ac({ cirak: 2, yildizkahini: 2, yildirim: 2, atesoku: 2, atesruhu: 2, kristalbilge: 2, kristalgolem: 2, kis: 1, karsibuyu: 1, basbuyucu: 1, kalkanci: 2, muhafiz: 1 }), odul: ['kristalbilge', 'kristalgolem', 'basbuyucu'], kahOdul: 'kom_aldemar' },
  ];
  /* ---------- temel işlemler ---------- */
  const bul = (G, p, uid) => G.p[p].saha.find(b => b.uid === uid);
  function birlik(G, id) { const k = K[id]; return { uid: ++G.uid, id, s: k.s, c: k.c, mc: k.c, koruma: !!k.koruma, hucum: !!k.hucum, menzil: !!k.menzil, kalkan: !!k.kalkan, cal: !!k.cal, ofke: !!k.ofke, gizli: !!k.gizli, delici: !!k.delici, donuk: 0, buz: false, hazir: !!k.hucum, sal: false }; }
  function cagir(G, p, id) { const P = G.p[p]; if (P.saha.length >= SAHA_MAX) return null; const b = birlik(G, id); P.saha.push(b); G.olay.push({ t: 'geldi', uid: b.uid }); return b; }
  function cek(G, p) {
    const P = G.p[p];
    if (!P.deste.length) { P.yorgun++; G.olay.push({ t: 'yorgun', p, n: P.yorgun }); hasarVer(G, { t: 'k', p }, P.yorgun); return; }
    const id = P.deste.pop();
    if (P.el.length >= EL_MAX) G.olay.push({ t: 'yandi', p, id }); else { P.el.push(id); G.olay.push({ t: 'cek', p }); }
  }
  /* desteden koşula uyan en üstteki kartı çeker; yoksa false */
  function secCek(G, p, uyar) {
    const P = G.p[p]; let i = P.deste.length - 1; while (i >= 0 && !uyar(P.deste[i])) i--; if (i < 0) return false;
    const id = P.deste.splice(i, 1)[0]; if (P.el.length >= EL_MAX) G.olay.push({ t: 'yandi', p, id }); else { P.el.push(id); G.olay.push({ t: 'cek', p }); } return true;
  }
  /* Büyücüler bağı: büyü ve tuzakların düşmana verdiği hasar artar (yalnız kart çözülürken dolu) */
  let EK = null;
  const buyuyle = (G, p, f) => { const g = G.p[p].bag; EK = g && g.h === 'buyucu' ? { p, n: BAG.buyucu[g.d - 1] } : null; try { return f(); } finally { EK = null; } };
  function hasarVer(G, h, n) {
    if (!(n > 0)) return 0;
    if (EK && h.p !== EK.p) n += EK.n;
    if (h.t === 'k') { G.p[h.p].can -= n; G.olay.push({ t: 'hasar', h: 'k' + h.p, n }); return n; }
    const b = bul(G, h.p, h.uid); if (!b) return 0; if (b.kalkan) { b.kalkan = false; G.olay.push({ t: 'kalkan', h: 'b' + b.uid }); return 0; }
    b.c -= n; G.olay.push({ t: 'hasar', h: 'b' + b.uid, n });
    if (b.ofke && b.c > 0) { b.s += 2; G.olay.push({ t: 'ofke', h: 'b' + b.uid }); }
    return n;
  }
  /* p'nin kurduğu, 'tur' türündeki ilk tuzağı tetikler; 'iptal' dönerse rakibin hamlesi boşa gider */
  function tuzakTetik(G, p, tur, x) {
    const P = G.p[p]; if (!P.tuzak) return ''; const i = P.tuzak.findIndex(id => K[id].tetik === tur); if (i < 0) return '';
    const id = P.tuzak.splice(i, 1)[0]; G.olay.push({ t: 'tuzak', p, id });
    const once = EK, d = buyuyle(G, p, () => K[id].tetikle(G, p, x || {}) || ''); EK = once; return d;
  }
  function iyilestir(G, p, n) { const P = G.p[p], o = P.can; P.can = Math.min(P.mcan, P.can + n); if (P.can > o) G.olay.push({ t: 'iyi', h: 'k' + p, n: P.can - o }); }
  function guc(G, b, s, c) { b.s += s; b.c += c; b.mc += c; G.olay.push({ t: 'guc', h: 'b' + b.uid, s, c }); }
  function temizle(G) {
    for (let tur = 0; tur < 12; tur++) {   /* ölünce etkileri yeni ölümlere yol açabilir */
      const olen = [];
      for (const p of [0, 1]) { const P = G.p[p]; for (let i = P.saha.length - 1; i >= 0; i--) if (P.saha[i].c <= 0) { const b = P.saha[i]; G.olay.push({ t: 'oldu', h: 'b' + b.uid, p, id: b.id }); P.saha.splice(i, 1); olen.push([p, b]); } }
      if (!olen.length) break;
      for (const [p, b] of olen) { const k = K[b.id]; if (k.olum) k.olum(G, p, b); }
    }
    if (G.bitti == null) { const a = G.p[0].can <= 0, b = G.p[1].can <= 0; if (a && b) G.bitti = 2; else if (a) G.bitti = 1; else if (b) G.bitti = 0; if (G.bitti != null) G.olay.push({ t: 'bitti', k: G.bitti }); }
  }
  function basla(G) {
    const P = G.p[G.tur];
    P.maxAltin = Math.min(ALTIN_MAX, P.maxAltin + 1); P.altin = P.maxAltin; P.guc = false; P.bagK = false;
    if (G.n === 2 && G.ikinciAltin) { P.altin += G.ikinciAltin; G.olay.push({ t: 'bonus', p: G.tur }); } /* ikinci başlayana ilk turunda ek altın */
    P.saha.forEach(b => { b.buz = !!b.donuk; b.hazir = !b.donuk; b.sal = false; if (b.donuk) b.donuk--; });
    G.olay.push({ t: 'tur', p: G.tur });
    if (G.kural === 'tipi' && G.n > 2) P.saha.slice().forEach(b => hasarVer(G, { t: 'b', p: G.tur, uid: b.uid }, 1));
    cek(G, G.tur); temizle(G);
  }
  function yeniOyun(o) {
    if (o.tohum != null) RS = o.tohum | 0;
    const G = { uid: 0, n: 1, tur: o.ilk != null ? o.ilk : (rnd() < .5 ? 0 : 1), bitti: null, olay: [], p: [], ikinciAltin: o.ikinciAltin || 0, kural: o.kural || '' };
    for (const p of [0, 1]) { const can = (o.can && o.can[p]) || 20; G.p.push({ can, mcan: Math.max(can, (o.mcan && o.mcan[p]) || 0), maxAltin: (o.ekAltin && o.ekAltin[p]) || 0, altin: 0, deste: kar(o.desteler[p].slice()), el: [], saha: [], yorgun: 0, kah: (o.kah && o.kah[p]) || '', guc: false, tuzak: [], bag: (o.bag && o.bag[p]) || null, bagK: false, buyuS: 0 }); }
    for (const p of [0, 1]) ((o.bas && o.bas[p]) || []).forEach(id => cagir(G, p, id));
    for (const p of [0, 1]) { const n = (p === G.tur ? 3 : (o.ikinciKart || 5)) + ((o.ekKart && o.ekKart[p]) || 0); /* ikinci başlayan iki kart fazla ve Sikke alır (ilk başlama üstünlüğünü ve güvenceli açılışı dengeler) */ for (let i = 0; i < n; i++) G.p[p].el.push(G.p[p].deste.pop());
      /* güvenceli açılış: destede varsa, elde ilk turda oynanabilecek bir kart bulunsun (ilk başlayana 1, ikinciye Sikke'yle 2 altın) */
      if (o.guvence !== false) { const esik = p === G.tur ? 1 : 2, P = G.p[p];
        if (!P.el.some(id => K[id].m <= esik)) { const aday = P.deste.map((id, i) => K[id].m <= esik ? i : -1).filter(i => i >= 0);
          if (aday.length) { const di = rast(aday), ei = Math.floor(rnd() * P.el.length), t = P.el[ei]; P.el[ei] = P.deste[di]; P.deste[di] = t; } } } }
    if (o.sikke !== false) G.p[1 - G.tur].el.push('sikke');   /* ikinci başlayana Sikke (ilk başlama üstünlüğünü dengeler) */
    basla(G); G.olay = [];
    if (o.tohum != null) { G.rs = RS; RS = null; }
    return G;
  }

  /* ---------- kurallar ---------- */
  const ayni = (a, b) => a && b && a.t === b.t && a.p === b.p && a.uid === b.uid;
  function hedefler(G, p, id) {
    const k = K[id]; if (!k.hedef) return null; return hedefListe(G, p, k.hedef);
  }
  function hedefListe(G, p, tip) {
    if (tip === 'dost') return G.p[p].saha.map(b => ({ t: 'b', p, uid: b.uid }));
    const d = G.p[1 - p].saha.filter(b => !b.gizli).map(b => ({ t: 'b', p: 1 - p, uid: b.uid }));
    return tip === 'dbirlik' ? d : d.concat([{ t: 'k', p: 1 - p }]);
  }
  /* kahraman gücü */
  const gucHedefleri = (G, p) => { const k = KH[G.p[p].kah]; return k && k.hedef ? hedefListe(G, p, k.hedef) : null; };
  function gucEngel(G, p) {
    const P = G.p[p], k = KH[P.kah];
    if (!k) return 'yok'; if (G.bitti != null || G.tur !== p) return 'sira';
    if (P.guc) return 'kullanildi'; if (k.m > P.altin) return 'altin';
    if (k.saha && P.saha.length >= SAHA_MAX) return 'saha';
    if (k.hedef && !hedefListe(G, p, k.hedef).length) return 'hedef';
    if (k.kosul && !k.kosul(G, p)) return 'hedef';
    return '';
  }
  function gucKullan(G, p, hedef) {
    if (gucEngel(G, p)) return false; const P = G.p[p], k = KH[P.kah];
    if (k.hedef && !hedefListe(G, p, k.hedef).some(x => ayni(x, hedef))) return false;
    P.altin -= k.m; P.guc = true; G.olay.push({ t: 'guckul', p, id: k.id }); k.kullan(G, p, hedef); temizle(G); return true;
  }
  /* neden oynanamadığını döndürür; oynanabiliyorsa '' */
  function engel(G, p, i) {
    const P = G.p[p], k = K[P.el[i]];
    if (!k || G.bitti != null || G.tur !== p) return 'sira';
    if (k.m > P.altin) return 'altin';
    if (k.tip === 'b' && P.saha.length >= SAHA_MAX) return 'saha';
    if (k.tip === 'z' && ((P.tuzak || []).length >= 2 || (P.tuzak || []).includes(k.id))) return 'tuzak';
    if (k.hedef && !hedefler(G, p, k.id).length) return 'hedef';
    return '';
  }
  const oynanabilir = (G, p, i) => engel(G, p, i) === '';
  function oyna(G, p, i, hedef) {
    if (!oynanabilir(G, p, i)) return false;
    const P = G.p[p], k = K[P.el[i]];
    if (k.hedef && !hedefler(G, p, k.id).some(x => ayni(x, hedef))) return false;
    P.altin -= k.m; P.el.splice(i, 1); G.olay.push({ t: 'oyna', p, id: k.id });
    if (k.tip === 'z') { (P.tuzak = P.tuzak || []).push(k.id); G.olay.push({ t: 'tuzakKur', p }); bagUygula(G, p, k, null); buyuSonra(G, p); }
    else if (k.tip === 'b') { const b = birlik(G, k.id); P.saha.push(b); G.olay.push({ t: 'geldi', uid: b.uid }); if (k.oyna) k.oyna(G, p, hedef, b); bagUygula(G, p, k, b); if (b.c > 0) tuzakTetik(G, 1 - p, 'birlik', { b }); }
    else if (k.koleksiyonDisi) k.oyna(G, p, hedef);
    else { if (tuzakTetik(G, 1 - p, 'buyu', { id: k.id }) !== 'iptal') { buyuyle(G, p, () => k.oyna(G, p, hedef)); bagUygula(G, p, k, null); } buyuSonra(G, p); }
    temizle(G); return true;
  }
  function buyuSonra(G, p) { const P = G.p[p]; P.buyuS = (P.buyuS | 0) + 1; P.saha.slice().forEach(b => { if (b.c > 0 && K[b.id].buyude) K[b.id].buyude(G, p, b); }); }
  /* halk bağı: her tur o halktan oynanan ilk kart (İnsan ve Orklarda ilk birlik) ek güç getirir */
  function bagUygula(G, p, k, b) {
    const P = G.p[p], g = P.bag; if (!g || P.bagK || k.halk !== g.h || g.h === 'buyucu') return;
    const n = BAG[g.h][g.d - 1];
    if (g.h === 'elf') { if (g.d < 2 && !G.p[1 - p].saha.some(x => x.c > 0)) return; P.bagK = true; G.olay.push({ t: 'bag', p, h: g.h }); rastDusman(G, p, 1); if (n > 1) hasarVer(G, { t: 'k', p: 1 - p }, n - 1); return; }
    if (!b || b.c <= 0) return;
    P.bagK = true; G.olay.push({ t: 'bag', p, h: g.h }); guc(G, b, g.h === 'ork' ? n : 0, g.h === 'insan' ? 1 : 0); if (g.h === 'insan' && n > 1) iyilestir(G, p, n - 1);
  }
  const saldirabilir = (G, p, b) => G.bitti == null && G.tur === p && b && b.hazir && !b.sal && b.s > 0;
  function saldiriHedefleri(G, p, uid) {
    const b = bul(G, p, uid); if (!saldirabilir(G, p, b)) return [];
    const d = G.p[1 - p].saha.filter(x => !x.gizli), kor = b.delici ? [] : d.filter(x => x.koruma);
    if (kor.length) return kor.map(x => ({ t: 'b', p: 1 - p, uid: x.uid }));
    return d.map(x => ({ t: 'b', p: 1 - p, uid: x.uid })).concat([{ t: 'k', p: 1 - p }]);
  }
  function saldir(G, p, uid, hedef) {
    if (!saldiriHedefleri(G, p, uid).some(x => ayni(x, hedef))) return false;
    const a = bul(G, p, uid); a.sal = true; if (a.gizli) { a.gizli = false; G.olay.push({ t: 'goruldu', h: 'b' + uid }); }
    /* tuzaklar: önce kale ağı (saldırıyı boşa çıkarır), sonra kazık (saldırana hasar) */
    if (hedef.t === 'k' && tuzakTetik(G, 1 - p, 'kale', { b: a }) === 'iptal') { temizle(G); return true; }
    tuzakTetik(G, 1 - p, 'saldiri', { b: a });
    if (a.c <= 0) { temizle(G); return true; }
    G.olay.push({ t: 'saldir', uid, h: hedef.t === 'k' ? 'k' + hedef.p : 'b' + hedef.uid });
    let ver = 0;
    if (hedef.t === 'k') ver = hasarVer(G, hedef, a.s);
    else { const d = bul(G, hedef.p, hedef.uid), ds = d.s; ver = hasarVer(G, hedef, a.s); if (!a.menzil) { const geri = hasarVer(G, { t: 'b', p, uid }, ds); if (d.cal && geri) iyilestir(G, hedef.p, geri); } }
    if (a.cal && ver) iyilestir(G, p, ver);
    temizle(G); return true;
  }
  function bitir(G) {
    if (G.bitti != null) return false;
    const p = G.tur; G.p[p].saha.slice().forEach(b => { const k = K[b.id]; if (k.sonTur) k.sonTur(G, p, b); });
    temizle(G); if (G.bitti != null) return true;
    G.tur = 1 - p; G.n++; basla(G); return true;
  }
  function eylemler(G, p) {
    const E = []; if (G.bitti != null || G.tur !== p) return E;
    const P = G.p[p], gorulen = new Set();
    P.el.forEach((id, i) => { if (gorulen.has(id) || !oynanabilir(G, p, i)) return; gorulen.add(id); const hs = hedefler(G, p, id); if (hs) hs.forEach(h => E.push({ t: 'oyna', i, h })); else E.push({ t: 'oyna', i }); });
    P.saha.forEach(b => saldiriHedefleri(G, p, b.uid).forEach(h => E.push({ t: 'saldir', uid: b.uid, h })));
    if (!gucEngel(G, p)) { const hs = gucHedefleri(G, p); if (hs) hs.forEach(h => E.push({ t: 'guc', h })); else E.push({ t: 'guc' }); }
    return E;
  }
  /* maç başında kart değiştirme: seçilen kartlar desteye karışır, yerine yenileri çekilir */
  function degistir(G, p, idx) {
    const P = G.p[p], ger = []; [...new Set(idx)].sort((a, b) => b - a).forEach(i => { if (P.el[i] && !K[P.el[i]].koleksiyonDisi) ger.push(P.el.splice(i, 1)[0]); });
    if (!ger.length) return 0; P.deste.push(...ger); kar(P.deste);
    for (let i = 0; i < ger.length; i++) P.el.push(P.deste.pop()); return ger.length;
  }
  /* yapay zekânın kart değiştirmesi: pahalı (5+) kartları ve ikinci bir 4+ kartı geri yollar */
  function yzDegistir(G, p) { const el = G.p[p].el; let pahali = 0; return el.map((id, i) => { const m = K[id].m; if (K[id].koleksiyonDisi) return -1; if (m >= 5) return i; if (m >= 4 && pahali++) return i; return -1; }).filter(i => i >= 0); }
  function uygula(G, a) {
    if (G.rs != null) RS = G.rs;
    try { if (a.t === 'degis') { degistir(G, a.p, a.i || []); return true; } return a.t === 'oyna' ? oyna(G, G.tur, a.i, a.h) : a.t === 'saldir' ? saldir(G, G.tur, a.uid, a.h) : a.t === 'guc' ? gucKullan(G, G.tur, a.h) : bitir(G); }
    finally { if (G.rs != null) { G.rs = RS; } RS = null; }
  }
  const kopya = G => { const o = G.olay; G.olay = []; const C = JSON.parse(JSON.stringify(G)); G.olay = o; return C; };

  /* ---------- bilgisayar oyuncusu ---------- */
  const bDeger = b => b.s * 1.2 + b.c * .9 + (b.koruma ? 1 : 0) + (b.menzil ? .6 : 0) + (K[b.id].sonTur ? 2 : 0) + (b.kalkan ? 1.4 : 0) + (K[b.id].olum ? .7 : 0) + (K[b.id].buyude ? 1.5 : 0) + (b.cal ? b.s * .4 : 0) + (b.ofke ? .8 : 0) + (b.gizli ? 1 : 0) + (b.delici ? .6 : 0) - (b.donuk || b.buz ? b.s * .5 : 0);
  function deger(G, p, zor) {
    if (G.bitti === p) return 1e6; if (G.bitti != null) return -1e6;
    const B = G.p[p], D = G.p[1 - p]; let v = 0;
    const baski = D.can <= 8 ? 1.15 : .7;
    v += B.can * .55 - D.can * baski;
    B.saha.forEach(b => v += bDeger(b)); D.saha.forEach(b => v -= bDeger(b) * 1.1);
    v += (B.el.length - D.el.length) * .6 + (B.tuzak ? B.tuzak.length * 1.6 : 0);
    if (zor >= 1) {
      const ds = D.saha.reduce((a, b) => a + b.s, 0), bs = B.saha.reduce((a, b) => a + b.s, 0);
      if (ds >= B.can && !B.saha.some(b => b.koruma)) v -= 25;      /* gelecek tur ölürüm */
      if (bs >= D.can && !D.saha.some(b => b.koruma)) v += 10;      /* gelecek tur bitiririm */
    }
    return v;
  }
  /* öldürücü vuruş: bu tur rakip kaleyi düşürebiliyorsa o yolun ilk hamlesini döndürür */
  function oldurucu(G, p) {
    const D = G.p[1 - p], hazir = G.p[p].saha.filter(b => b.hazir && !b.sal && !b.donuk).reduce((a, b) => a + b.s, 0);
    if (hazir + G.p[p].altin * 1.5 + 2 < D.can) return null;   /* hızlı ön eleme */
    const C = kopya(G); C.p[1 - p].tuzak = []; let ilk = null;
    for (let adim = 0; adim < 14 && C.bitti == null && C.tur === p; adim++) {
      let en = null, env = 0;
      for (const a of eylemler(C, p)) { const X = kopya(C); uygula(X, a); const v = X.bitti === p ? 999 : C.p[1 - p].can - X.p[1 - p].can; if (v > env) { env = v; en = a; } }
      if (!en) break; if (!ilk) ilk = en; uygula(C, en);
    }
    return C.bitti === p ? ilk : null;
  }
  /* zor: 0 kolay · 1 orta · 2 zor  →  tek eylem döndürür ({t:'bitir'} dahil) */
  function yzSec(G, p, zor) {
    const E = eylemler(G, p); if (!E.length) return { t: 'bitir' };
    { /* Sikke: bir altın eksik kalan kartı oynatabiliyorsa kullan */
      const P = G.p[p], si = P.el.indexOf('sikke');
      if (si >= 0 && P.el.some((id, i) => i !== si && K[id].m === P.altin + 1 && !(K[id].tip === 'b' && P.saha.length >= SAHA_MAX))) return { t: 'oyna', i: si };
    }
    if (zor === 0) { if (Math.random() < .1) return { t: 'bitir' }; if (Math.random() < .35) return rast(E); }
    if (zor === 1 && Math.random() < .08) return rast(E);
    const taban = deger(G, p, zor), gurultu = zor === 0 ? 3.5 : zor === 1 ? 2.6 : 0;
    if (zor >= 1) { const ol = oldurucu(G, p); if (ol) return ol; }
    let en = null, env = -Infinity;
    for (const a of E) { const C = kopya(G); if (C.p[1 - p].tuzak) C.p[1 - p].tuzak = []; /* rakibin kapalı tuzaklarını bilmez */ uygula(C, a); const v = deger(C, p, zor) + (Math.random() - .5) * gurultu; if (v > env) { env = v; en = a; } }
    return env > taban + .05 ? en : { t: 'bitir' };
  }

  const KK = { K, KH, KAHRAMANLAR, KOMUTANLAR, SINIF, SEFER, gucEngel, gucHedefleri, BASLANGIC, KILIT_SIRA, DESTELER, EL_MAX, SAHA_MAX, ALTIN_MAX, DESTE, yeniOyun, hedefler, engel, oynanabilir, saldirabilir, saldiriHedefleri, eylemler, uygula, kopya, deger, yzSec, bul, ayni, kar, degistir, yzDegistir, SOY, SOY_AD, SOY_E, soyu, oldurucu, HALK, HALKLAR, HALK_AD, HALK_E, HALK_HUY, HALK_YOL, ONDERLER, BAG, BAG_ESIK, bagOf, bagKarsi, bagYazi, halkSay };
  if (typeof module !== 'undefined' && module.exports) module.exports = KK; else root.KK = KK;
})(typeof window !== 'undefined' ? window : globalThis);
