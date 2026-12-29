/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dallı araştırma (Araştırma sekmesi)
   17.104: 4 dal (Ekonomi, Askeri, Yapı, Üstatlar) × 5 kademe (17.367: 8 kademe, Üstatlar 5). Ticaret dalı Ekonomi'ye katıldı, Kervan yolları Askeri'ye geçti,
   Askeri'ye Tahkimat, Sahra cerrahisi ve Akıncılar eklendi. Dal içindeki "önce Sv 5" zinciri kalktı: kademesi açık her araştırma
   seçilebilir, oyuncu istediği daldan güçlenir. Kademeler Üniversite seviyesi ve çağla açılır. Seviyeler Üniversite seviyesini geçemez.
   Daha önce başlanmış (Sv ≥ 1) bir araştırma hiçbir zaman yeniden kilitlenmez; eski kayıtlar ilerlemesini kaybetmez.
   Kartlar oyunun kendi araştırma kartlarıdır (Araştır, ⚡, çanta, sıra hepsi aynı); bu dosya onları dal ve kademeye dizer,
   kilit kuralını (arsKilit) ve yeni araştırmaların etkilerini (arsCarp: lonca çarpanı kancasına eklenir) sağlar.
   16.0: Üstatlar dalı. Üstat yuvaları artık araştırmayla, bina bina açılır (uy_<bina>, tek seviye). Ana bina yuvası baştan açıktır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. arsInit icerikInit içinden çağrılır. */

const ARS_DAL = {
  e: { ad: ['Ekonomi', 'Economy'], renk: '#7fb35a' },
  o: { ad: ['Askeri', 'Military'], renk: '#c9604f' },
  y: { ad: ['Yapı', 'Building'], renk: '#c9a145' },
  u: { ad: ['Üstatlar', 'Masters'], renk: '#a87fc9' },
  m: { ad: ['Büyü', 'Magic'], renk: '#8a5cf0' } // 17.180
};
const ARS_KADEME = [
  { ad: ['Temeller', 'Foundations'], uni: 1, cag: 2 },
  { ad: ['Gelişme', 'Growth'], uni: 8, cag: 3 },
  { ad: ['Ustalık', 'Mastery'], uni: 16, cag: 4 },
  { ad: ['Krallık', 'Kingdom'], uni: 24, cag: 5 },
  { ad: ['İmparatorluk', 'Empire'], uni: 32, cag: 6 },
  { ad: ['Cihan', 'Dominion'], uni: 40, cag: 7 }, // 17.367
  { ad: ['Altın Çağ', 'Golden Age'], uni: 50, cag: 8 },
  { ad: ['Efsane', 'Legend'], uni: 60, cag: 8 }
];
// k: [dal, kademe (1–5)] · 17.104: önkoşul zinciri yok
const ARS = {
  rwood: ['e', 1], rstone: ['e', 1], rfarm: ['e', 1], rDem: ['e', 1], rtrade: ['e', 1], rSul: ['e', 2], rgold: ['e', 2], rDeg: ['e', 3], rOcak: ['e', 3], rLonca: ['e', 4], rBanka: ['e', 4], rAltin: ['e', 5], rDeniz: ['e', 5],
  rtrain: ['o', 1], rTahk: ['o', 1], rLegion: ['o', 2], rZincir: ['o', 2], rCerrah: ['o', 2], rDuzen: ['o', 3], rKervan: ['o', 3], rAkad: ['o', 4], rAkin: ['o', 4], rEfs: ['o', 5],
  // 17.180 Büyü dalı: Savaş büyüsü kolu (Büyü bozma Askeri'den buraya taşındı, seviyesi aynı) ve Simya kolu
  rBuyuG: ['m', 1], rAlan: ['m', 2], rBozma: ['m', 3], rMistik: ['m', 4], rKadim: ['m', 5],
  rDemle: ['m', 1], rUzun: ['m', 2], rCember: ['m', 3], rOkul: ['m', 4],
  rbuild: ['y', 1], rstore: ['y', 2], rKemer: ['y', 3], rPlan: ['y', 4], rHarUs: ['y', 5]
};
/* 17.367 (Erdal seçti): VI–VIII. kademeler. Eski beş kademenin sonuncusu Üniversite 32'de açılıyor, ondan sonra yeni bir şey gelmiyordu.
   Her dalda (Üstatlar hariç) kademe başına iki yeni araştırma, en çok Sv ARS_YENI_MX. d dal, t kademe, x seviye başına etki, y '−' = azaltır.
   Bedel ve süre ARS_YENI_TB'deki seviyeden başlıyormuş gibi hesaplanır (cost, kkIsSn). Etkiler: arsCarp, arsBy, arsSehir ve arsYv çağıranlar. */
const ARS_YENI_MX = 10, ARS_YENI_TB = { 6: 35, 7: 45, 8: 55 }, ARS_YENI_C = { w: 500, s: 420, i: 140, g: 50 };
const ARS_YENI = {
  rRotasyon: { d: 'e', t: 6, i: '🌱', n: ['Ekim nöbeti', 'Crop rotation'], x: .02, e: ['Yemek ve su üretimi', 'Food and water output'], y: '+' },
  rSigorta: { d: 'e', t: 6, i: '🧾', n: ['Kervan sigortası', 'Caravan insurance'], x: .02, e: ['Savaş ganimeti', 'Battle loot'], y: '+' },
  rManif: { d: 'e', t: 7, i: '🧵', n: ['Manifaktür', 'Manufactory'], x: .02, e: ['Odun, taş ve demir üretimi', 'Wood, stone and iron output'], y: '+' },
  rBorsa: { d: 'e', t: 7, i: '📈', n: ['Ticaret borsası', 'Trade exchange'], x: .03, e: ['Günlük altın takası sınırı', 'Daily gold exchange limit'], y: '+' },
  rBolluk: { d: 'e', t: 8, i: '🌻', n: ['Bolluk çağı', 'Age of plenty'], x: .01, e: ['Bütün kaynakların üretimi', 'Output of every resource'], y: '+' },
  rMahzen: { d: 'e', t: 8, i: '🗝️', n: ['Gizli mahzen', 'Hidden vault'], x: .03, e: ['Yağmalanan kaynak', 'Plundered resources'], y: '−' },
  rManevra: { d: 'o', t: 6, i: '🧭', n: ['Manevra', 'Manoeuvre'], x: .008, e: ['Ordu gücü', 'Army power'], y: '+' },
  rIstihkam: { d: 'o', t: 6, i: '🧱', n: ['İstihkâm', 'Earthworks'], x: .02, e: ['Kale savunmasında askerlerin canı', 'Troop health in castle defence'], y: '+' },
  rSancak: { d: 'o', t: 7, i: '🔱', n: ['Sancak düzeni', 'Banner order'], x: .01, e: ['Birlik asker sınırı', 'Squad troop limit'], y: '+' },
  rSifa: { d: 'o', t: 7, i: '🌿', n: ['Ordu hekimleri', 'Army physicians'], x: .03, e: ['Revir yatağı', 'Infirmary beds'], y: '+' },
  rYenilmez: { d: 'o', t: 8, i: '🦁', n: ['Yenilmez ordu', 'Invincible army'], x: .01, e: ['Ordu gücü', 'Army power'], y: '+' },
  rSeri: { d: 'o', t: 8, i: '🏹', n: ['Seri talim', 'Rapid drill'], x: .02, e: ['Asker eğitim süresi', 'Troop training time'], y: '−' },
  rIskele: { d: 'y', t: 6, i: '🪜', n: ['Döner iskele', 'Swing scaffold'], x: .01, e: ['İnşaat süresi', 'Building time'], y: '−' },
  rSilo: { d: 'y', t: 6, i: '🧺', n: ['Büyük silolar', 'Grand silos'], x: .03, e: ['Depo kapasitesi', 'Storage capacity'], y: '+' },
  rMatbaa: { d: 'y', t: 7, i: '📰', n: ['Matbaa', 'Printing press'], x: .02, e: ['Araştırma süresi', 'Research time'], y: '−' },
  rMahalle: { d: 'y', t: 7, i: '🏘️', n: ['Yeni mahalleler', 'New quarters'], x: .01, e: ['Köylü sınırı', 'Villager cap'], y: '+' },
  rBasmimar: { d: 'y', t: 8, i: '📏', n: ['Başmimarlık', 'Chief architect'], x: .015, e: ['İnşaat süresi', 'Building time'], y: '−' },
  rRasat: { d: 'y', t: 8, i: '🔭', n: ['Gözlemevi', 'Observatory'], x: .03, e: ['Sonsuz araştırma hızı', 'Endless research speed'], y: '+' },
  rRun: { d: 'm', t: 6, i: '🪄', n: ['Rün işleme', 'Rune carving'], x: .01, e: ['Büyücü vuruşu ve canı', 'Mage attack and health'], y: '+' },
  rDamit: { d: 'm', t: 6, i: '🫧', n: ['Damıtma', 'Distillation'], x: .02, e: ['Simya hazırlama süresi', 'Alchemy brewing time'], y: '−' },
  rFirtina: { d: 'm', t: 7, i: '🌩️', n: ['Fırtına çağrısı', 'Storm call'], x: .02, e: ['Ateş topu, Yıldırım ve Şifa dalgası', 'Fireball, Lightning and Healing wave'], y: '+' },
  rOz: { d: 'm', t: 7, i: '🍶', n: ['Öz saklama', 'Essence keeping'], x: .02, e: ['Simya büyülerinin süresi', 'Alchemy spell duration'], y: '+' },
  rEjder: { d: 'm', t: 8, i: '🐲', n: ['Ejder dili', 'Dragon tongue'], x: .02, e: ['Mistik komutan büyüsü', 'Mystic commander spells'], y: '+' },
  rFelsefe: { d: 'm', t: 8, i: '💎', n: ['Felsefe taşı', 'Philosopher’s stone'], x: .02, e: ['Simya büyüsü bekleme süresi', 'Alchemy spell cooldown'], y: '−' }
};
function arsYv(k) { try { return ARS_YENI[k].x * Math.min(ARS_YENI_MX, (S.lv && S.lv[k]) || 0); } catch (e) { return 0; } } // toplam etki (0–0,3)
function arsYeniMetin(k, l) {
  const Y = ARS_YENI[k], f = function (n) { return Y.y + '%' + kkYzd(Y.x * Math.min(ARS_YENI_MX, n)); };
  return kkL(Y.e[0], Y.e[1]) + ' ' + f(l) + ' → ' + f(l + 1);
}
// ikinci şehrin uzmanlık anahtarlarıyla aynı yere bağlanan etkiler (iseCarp çağırır)
const ARS_SEHIR = { takas: 'rBorsa', birlik: 'rSancak', revir: 'rSifa', sonsuz: 'rRasat' };
function arsSehir(key) { return ARS_SEHIR[key] ? arsYv(ARS_SEHIR[key]) : 0; }
/* üstat yuvası araştırmaları: kademe → binalar; bedel kademeye göre. Tek seviyedir (D[k].tek), bitince o binada üstat çalışabilir. */
const ARS_YUVA = { 1: ['wood', 'stone', 'farm'], 2: ['well', 'iron', 'store', 'ev', 'univ'], 3: ['saw', 'mason', 'wall', 'tower', 'inf', 'spear'], 4: ['arch', 'cav', 'cat', 'trader', 'revir'], 5: ['vergi'] };
const ARS_YUVA_C = { 1: { w: 150, s: 120, g: 15 }, 2: { w: 320, s: 270, i: 50, g: 30 }, 3: { w: 600, s: 500, i: 140, g: 55 }, 4: { w: 900, s: 750, i: 230, g: 80 }, 5: { w: 1200, s: 1000, i: 320, g: 110 } };
function arsYuvaK(b) { return 'uy_' + b; }
function arsYuvaKeys() { const L = []; for (const t in ARS_YUVA) ARS_YUVA[t].forEach(function (b) { L.push(arsYuvaK(b)); }); return L; }
function arsEkKeys() { return arsYuvaKeys().concat(Object.keys(ARS_YENI)); }
function arsYuvaLv() { const o = {}; arsEkKeys().forEach(function (k) { o[k] = 0; }); return o; }
// ana betik D ve ORDER'ı kurduktan hemen sonra çağırır
function arsYuvaEkle(D, ORDER) {
  Object.keys(ARS_YENI).forEach(function (k) {
    const Y = ARS_YENI[k]; if (D[k]) return;
    D[k] = { n: Y.n[0], c: Object.assign({}, ARS_YENI_C), req: 'univ', mx: ARS_YENI_MX, tb: ARS_YENI_TB[Y.t] };
    ARS[k] = [Y.d, Y.t]; ARS_EN[k] = Y.n[1]; ARS_IK[k] = Y.i; ORDER.push(k);
  });
  for (const t in ARS_YUVA) ARS_YUVA[t].forEach(function (b) {
    const k = arsYuvaK(b); if (!D[b] || D[k]) return;
    D[k] = { n: D[b].n + ' üstadı', c: Object.assign({}, ARS_YUVA_C[t]), req: 'univ', tek: 1, yuva: b };
    ARS[k] = ['u', +t]; ORDER.push(k);
  });
}
function arsYuvaMetin(k, l) { const b = D[k].yuva; return l >= 1 ? '✓ ' + kkL(D[b].n + ' binasında üstat yuvası açık', 'Master slot open in the ' + kkT(D[b].n)) : kkL(D[b].n + ' binasında üstat çalıştırma yuvasını açar', 'Opens the master slot in the ' + kkT(D[b].n)); }
const ARS_ROMA = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const ARS_EN = { rZincir: 'Chain of command', rBozma: 'Spellbreaking', rBuyuG: 'Spell power', rAlan: 'Area magic', rMistik: 'Mystic bond', rKadim: 'Ancient magic', rDemle: 'Potion brewing', rUzun: 'Lasting spells', rCember: 'Spell circle', rOkul: 'Mage school', rSul: 'Water channels', rDem: 'Iron casting', rDeg: 'Water mill', rOcak: 'Deep quarries', rLonca: 'Guild system', rAltin: 'Golden age', rKemer: 'Arch and dome', rPlan: 'City planning', rHarUs: 'Wonder craft', rDuzen: 'Battle order', rAkad: 'War academy', rEfs: 'Legendary army', rKervan: 'Caravan roads', rBanka: 'Banking', rDeniz: 'Sea trade', rTahk: 'Fortification', rCerrah: 'Field surgery', rAkin: 'Raiders' };

/* kilit nedeni ('' = açık) */
function arsKilit(k) {
  // Revir ilk savaştan sonra açılır: yaralılar ancak savaşta oluşur (kurulmuş Revir kilitlenmez)
  if (k === 'revir') { if (typeof S === 'undefined' || !S || !S.lv || (S.lv.revir || 0) > 0 || (S.up && S.up.revir)) return ''; const sv = (S.raporlar || []).length || (S.st && ((S.st.bw || 0) + (S.st.bl || 0))); return sv ? '' : kkL('İlk savaşından sonra açılır', 'Opens after your first battle'); }
  const a = ARS[k]; if (!a) return typeof tczKilit === 'function' ? tczKilit(k) : ''; // teçhizat kademeleri: techizat.js
  if (typeof S === 'undefined' || !S || !S.lv) return '';
  if ((S.lv[k] || 0) > 0 || (S.up && S.up[k])) return ''; // başlanmış araştırma kilitlenmez
  if (a[0] === 'm' && k !== 'rBozma' && !((S.sim && S.sim.lv) || 0)) return kkL('Büyü dalı: önce Simya kulesi kur', 'Magic branch: build the Alchemy tower first');
  const kd = ARS_KADEME[a[1] - 1], uni = S.lv.univ || 0;
  if (kd.cag && stg(S.lv) < kd.cag) return kkL('Kademe ' + ARS_ROMA[a[1] - 1] + ': ' + SN[kd.cag - 1] + ' çağında açılır', 'Tier ' + ARS_ROMA[a[1] - 1] + ': opens in the ' + kkT(SN[kd.cag - 1]) + ' age');
  if (uni < kd.uni) return kkL('Kademe ' + ARS_ROMA[a[1] - 1] + ': Üniversite Sv ' + kd.uni + ' gerekli', 'Tier ' + ARS_ROMA[a[1] - 1] + ': University Lv ' + kd.uni + ' needed');
  return '';
}
// 17.180: Büyü dalı etkileri (Sv 20'den sonra yarım artış). savasbuyu.js, buyucu.js, mistik.js, simya.js kullanır.
function arsV(k) { try { return typeof kkLin === 'function' ? kkLin((S.lv && S.lv[k]) || 0) : ((S.lv && S.lv[k]) || 0); } catch (e) { return 0; } }
const ARS_BY = { rBuyuG: .03, rAlan: .04, rMistik: .03, rKadim: .015, rDemle: .03, rUzun: .04, rCember: .03, rOkul: .04, rZincir: .01 };
const ARS_BAG = { rKadim: 'rRun', rBuyuG: 'rFirtina', rMistik: 'rEjder', rUzun: 'rOz', rDemle: 'rDamit', rCember: 'rFelsefe' }; // aynı etkiye eklenen VI–VIII. kademe araştırması
function arsBy(k) { return (ARS_BY[k] || 0) * arsV(k) + (ARS_BAG[k] ? arsYv(ARS_BAG[k]) : 0); }
function arsByAz(k) { return Math.pow(1 - (ARS_BY[k] || 0), arsV(k)) * (1 - (ARS_BAG[k] ? arsYv(ARS_BAG[k]) : 0)); } // süre kısaltanlar (rDemle, rCember)
function arsAd(k) { return kkL(D[k].n, ARS_EN[k] || D[k].n); }
/* yeni araştırmaların etkileri: lonca çarpanı kancasına (lncCarp) eklenir; r: w,s,f,a,i,loot,cap,guc,insa,aras,egit ya da g (altın) */
function arsCarp(r) {
  if (typeof S === 'undefined' || !S || !S.lv) return 1; const L = S.lv, v = function (k) { return kkLin(L[k] || 0); }; // Sv 20'den sonra yarım artış
  let x = 1;
  if (r === 'w' || r === 's' || r === 'f' || r === 'a' || r === 'i') {
    x *= (1 + .03 * v('rLonca') + .04 * v('rAltin')) * (1 + arsYv(r === 'f' || r === 'a' ? 'rRotasyon' : 'rManif')) * (1 + arsYv('rBolluk'));
    if (r === 'a') x *= 1 + .08 * v('rSul');
    if (r === 'i') x *= (1 + .08 * v('rDem')) * (1 + .05 * v('rOcak'));
    if (r === 's') x *= 1 + .05 * v('rOcak');
    if (r === 'f') x *= 1 + .08 * v('rDeg');
  }
  else if (r === 'g') x *= (1 + .04 * v('rAltin')) * (1 + .05 * v('rBanka')) * (1 + .08 * v('rDeniz'));
  else if (r === 'cap') x *= (1 + .08 * v('rPlan')) * (1 + arsYv('rSilo'));
  else if (r === 'guc') x *= (1 + .008 * v('rDuzen')) * (1 + .012 * v('rEfs')) * (1 + arsYv('rManevra')) * (1 + arsYv('rYenilmez'));
  else if (r === 'loot') x *= (1 + .02 * v('rKervan')) * (1 + arsYv('rSigorta'));
  else if (r === 'insa') x *= Math.pow(.97, v('rKemer')) * (1 - arsYv('rIskele')) * (1 - arsYv('rBasmimar'));
  else if (r === 'aras') x *= Math.pow(.97, v('rHarUs')) * (1 - arsYv('rMatbaa'));
  else if (r === 'egit') x *= Math.pow(.97, v('rAkad')) * (1 - arsYv('rSeri'));
  return x;
}
/* ---------- 17.106 → 17.108: ağaç görünümü ----------
   Erdal "dal derken böyle bir şey" diye çizim gönderdi: tepede kök, ondan iki ana kol ayrılır, her koldan aşağı doğru düğümler,
   yanlara yan dallar; düğümler çizgilerle bağlı. ARS_AGAC her dal için iki kolu tanımlar: [spine, [yan dallar]] sırayla aşağı iner,
   satır (y) kademeye göredir. Görsel bağlantıdır; açılma kuralı yine kademe (arsKilit). Düğüme dokununca kartı alttan bir pencerede açılır.
   Yeni araştırma eklenince ARS_AGAC'a (yoksa en yakın kademedeki kola yan dal olarak eklenir) ve ARS_IK'e simge ekle. */
const ARS_IK = { rwood: '🪵', rstone: '🪨', rfarm: '🌾', rDem: '⚒️', rtrade: '⚖️', rSul: '💧', rgold: '🪙', rDeg: '⚙️', rOcak: '⛏️', rLonca: '🏛️', rBanka: '🏦', rAltin: '👑', rDeniz: '⚓',
  rtrain: '🎯', rTahk: '🛡️', rLegion: '⚔️', rCerrah: '🩹', rDuzen: '🚩', rZincir: '📯', rKervan: '🐪', rAkad: '🎓', rAkin: '🐎', rEfs: '🦅', rBozma: '🧿', rBuyuG: '✨', rAlan: '💥', rMistik: '🌙', rKadim: '📖', rDemle: '⚗️', rUzun: '⏳', rCember: '🔯', rOkul: '🧙',
  rbuild: '🔨', rstore: '📦', rKemer: '🌉', rPlan: '📐', rHarUs: '🏰' };
const ARS_KOK_IK = { e: '💰', o: '⚔️', y: '🏗️', u: '🎓', m: '🔮' };
const ARS_AGAC = {
  e: [[['Üretim', 'Production'], [['rfarm', ['rwood', 'rstone']], ['rSul', []], ['rDeg', []], ['rLonca', []], ['rAltin', []], ['rRotasyon', []], ['rManif', []], ['rBolluk', []]]],
      [['Ticaret', 'Trade'], [['rtrade', ['rDem']], ['rgold', []], ['rOcak', []], ['rBanka', []], ['rDeniz', []], ['rSigorta', []], ['rBorsa', []], ['rMahzen', []]]]],
  o: [[['Saldırı', 'Offence'], [['rtrain', []], ['rLegion', []], ['rZincir', []], ['rDuzen', []], ['rAkad', []], ['rEfs', []], ['rManevra', []], ['rSancak', []], ['rYenilmez', []]]],
      [['Savunma', 'Defence'], [['rTahk', []], ['rCerrah', []], ['rKervan', []], ['rAkin', []], ['rIstihkam', []], ['rSifa', []], ['rSeri', []]]]],
  y: [[['İnşaat', 'Construction'], [['rbuild', []], ['rKemer', []], ['rHarUs', []], ['rIskele', []], ['rMatbaa', []], ['rBasmimar', []]]],
      [['Şehir', 'City'], [['rstore', []], ['rPlan', []], ['rSilo', []], ['rMahalle', []], ['rRasat', []]]]],
  u: [[['Ekonomi', 'Economy'], [['uy_farm', ['uy_wood', 'uy_stone']], ['uy_store', ['uy_well', 'uy_ev', 'uy_univ']], ['uy_saw', ['uy_mason']], ['uy_trader', ['uy_revir']], ['uy_vergi', []]]],
      [['Ordu', 'Army'], [['uy_iron', []], ['uy_inf', ['uy_spear', 'uy_wall', 'uy_tower']], ['uy_cav', ['uy_arch', 'uy_cat']]]]],
  m: [[['Savaş büyüsü', 'Battle magic'], [['rBuyuG', []], ['rAlan', []], ['rBozma', []], ['rMistik', []], ['rKadim', []], ['rRun', []], ['rFirtina', []], ['rEjder', []]]],
      [['Simya', 'Alchemy'], [['rDemle', []], ['rUzun', []], ['rCember', []], ['rOkul', []], ['rDamit', []], ['rOz', []], ['rFelsefe', []]]]]
};
// resimli simge: ortak etki simgesi (e-*) ya da ikon/ars-<k>.webp; yalnız IK_VAR'da olanlar (gorsel.js)
const ARS_RES = { rwood: 'e-orman', rtrade: 'e-esnaf', rOcak: 'e-maden', rLegion: 'e-guc', rTahk: 'e-savunma', rAkin: 'e-suvari', rbuild: 'e-insa', rstore: 'e-depo', rKervan: 'b-kervanyol' };
var arsSecim = null, arsSecKapali = {};
function arsIkHtml(k) {
  if (D[k] && D[k].yuva) return '<img src="kucuk-krallik/bina/' + D[k].yuva + '.webp" alt="" loading="lazy">';
  const r = ARS_RES[k] || 'ars-' + k;
  if (typeof IK_VAR !== 'undefined' && IK_VAR[r]) return '<img src="kucuk-krallik/ikon/' + r + '.webp" alt="' + (ARS_IK[k] || '') + '" loading="lazy">';
  return '<b>' + (ARS_IK[k] || '📜') + '</b>';
}
// dalın kolları: tanımda olmayan araştırmalar en yakın kademedeki omurga düğümüne yan dal olarak eklenir
function arsKollar(d) {
  const K = (ARS_AGAC[d] || []).map(function (k) { return { ad: k[0], s: k[1].filter(function (x) { return ARS[x[0]] && $('c-' + x[0]); }).map(function (x) { return { k: x[0], y: x[1].filter(function (z) { return ARS[z] && $('c-' + z); }) }; }) }; }).filter(function (k) { return k.s.length; });
  const var_ = {}; K.forEach(function (k) { k.s.forEach(function (s) { var_[s.k] = 1; s.y.forEach(function (z) { var_[z] = 1; }); }); });
  Object.keys(ARS).forEach(function (x, i) {
    if (ARS[x][0] !== d || var_[x] || !$('c-' + x)) return;
    if (!K.length) { K.push({ ad: ['', ''], s: [{ k: x, y: [] }] }); return; }
    const kol = K[i % K.length]; let en = kol.s[0];
    kol.s.forEach(function (s) { if (Math.abs(ARS[s.k][1] - ARS[x][1]) < Math.abs(ARS[en.k][1] - ARS[x][1])) en = s; });
    en.y.push(x);
  });
  return K;
}
function arsDugum(k, cls) {
  return '<button type="button" class="arsN' + (cls || '') + '" data-arsk="' + k + '"><span class="arsNc">' + arsIkHtml(k) + '<i class="arsNl"></i></span><span class="arsNa">' + kkEsc(arsAd(k)) + '</span><span class="arsNs"></span></button>';
}
function arsAgacKur(agac, d) {
  const tr = document.createElement('div'); tr.className = 'arsT';
  agac.insertBefore(tr, agac.firstChild);
  tr.addEventListener('click', function (e) {
    const b = e.target.closest('[data-arsk]'); if (!b) return;
    e.stopPropagation(); // #list4'ün kart düğmesi dinleyicisine gitmesin
    try { sfx('tap'); } catch (x) { }
    arsSecim = arsSecim === b.dataset.arsk ? null : b.dataset.arsk; arsCiz();
  });
  arsAgacYerles(tr, d);
}
// düğümlerin yerini genişliğe göre hesaplar ve çizgileri çizer
function arsAgacYerles(tr, d) {
  const W = Math.max(300, Math.min(560, tr.clientWidth || (tr.parentNode && tr.parentNode.clientWidth) || 360));
  if (tr._w === W) return; tr._w = W;
  const K = arsKollar(d), n = K.length, cx = n > 1 ? [W * .27, W * .73] : [W / 2], DX = 62, R0 = 118, RH = 102, YD = 58;
  // kademe satırlarının yüksekliği: aynı tarafta birden çok yan dal aşağı doğru dizilir
  const derin = [0, 0, 0, 0, 0, 0, 0, 0, 0], son = Math.max.apply(null, K.map(function (kol) { return Math.max.apply(null, kol.s.map(function (s) { return ARS[s.k][1]; })); })); // son: dalın en üst kademesi
  K.forEach(function (kol) { kol.s.forEach(function (s) { const t = ARS[s.k][1]; derin[t] = Math.max(derin[t], Math.ceil(s.y.length / 2) - 1); }); });
  const satY = []; let y = R0; for (let t = 1; t <= son; t++) { satY[t] = y; y += RH + derin[t] * YD; }
  const P = {}, E = [], kok = { x: W / 2, y: 40 };
  K.forEach(function (kol, i) {
    const c = cx[i], dis = n > 1 ? (i === 0 ? -1 : 1) : -1;
    let ons = null;
    kol.s.forEach(function (s) {
      const t = ARS[s.k][1], p = { x: c, y: satY[t] }; P[s.k] = p;
      E.push({ a: ons ? P[ons] : kok, b: p, k: s.k, ana: 1, egri: !ons }); ons = s.k;
      s.y.forEach(function (z, j) {
        const yan = j % 2 === 0 ? dis : -dis, sira = Math.floor(j / 2);
        let x = c + yan * DX; x = Math.max(30, Math.min(W - 30, x));
        const q = { x: x, y: p.y + 30 + sira * YD }; P[z] = q; E.push({ a: sira ? P[s.y[j - 2]] : p, b: q, k: z });
      });
    });
  });
  const H = Math.round(y - RH + 96);
  const cizgi = E.map(function (e) {
    const yol = e.egri ? 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + ' C' + e.a.x.toFixed(1) + ' ' + ((e.a.y + e.b.y) / 2).toFixed(1) + ' ' + e.b.x.toFixed(1) + ' ' + ((e.a.y + e.b.y) / 2 - 10).toFixed(1) + ' ' + e.b.x.toFixed(1) + ' ' + e.b.y.toFixed(1)
      : 'M' + e.a.x.toFixed(1) + ' ' + e.a.y.toFixed(1) + ' L' + e.b.x.toFixed(1) + ' ' + e.b.y.toFixed(1);
    return '<path d="' + yol + '" class="arsE' + (e.ana ? ' ana' : '') + '" data-arse="' + e.k + '"/>';
  }).join('');
  let h = '<svg class="arsS" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + cizgi + '</svg>';
  for (let t = 1; t <= son; t++) if (K.some(function (kol) { return kol.s.some(function (s) { return ARS[s.k][1] === t; }); })) h += '<span class="arsTr" data-t="' + t + '" style="top:' + (satY[t] - 9) + 'px">' + ARS_ROMA[t - 1] + '</span>';
  h += '<div class="arsKok" style="left:' + (kok.x - 40) + 'px;top:' + (kok.y - 30) + 'px"><span class="arsKc">' + ikRes('dal-' + d, ARS_KOK_IK[d]) + '</span><b>' + kkEsc(kkL(ARS_DAL[d].ad[0], ARS_DAL[d].ad[1])) + '</b></div>';
  K.forEach(function (kol, i) { if (kol.ad[0]) h += '<span class="arsKa" style="left:' + (cx[i] - 50) + 'px;top:' + (satY[1] - 52) + 'px">' + kkEsc(kkL(kol.ad[0], kol.ad[1])) + '</span>'; });
  Object.keys(P).forEach(function (k) { h += '<div class="arsNw" style="left:' + (P[k].x - 32) + 'px;top:' + (P[k].y - 24) + 'px">' + arsDugum(k) + '</div>'; });
  tr.style.height = H + 'px'; tr.innerHTML = h;
}
// seçili araştırmanın kartı alttan açılan pencerede (kart oyunun kendi kartı; #list4 içinde kalır ki düğmeleri çalışsın)
function arsPencere(L4, k) {
  let w = $('arsPen');
  if (!w) {
    w = document.createElement('div'); w.id = 'arsPen'; w.className = 'hide';
    w.innerHTML = '<div class="arsPb"><b></b><button type="button" class="arsPx" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="arsPi"></div>';
    L4.appendChild(w);
    w.querySelector('.arsPx').addEventListener('click', function (e) { e.stopPropagation(); if (arsSecim) arsSecKapali[arsSecim] = 1; arsSecim = null; arsCiz(); });
  }
  const ic = w.querySelector('.arsPi'), c = k && $('c-' + k), kd = c && (c.closest('.arsk'));
  if (!k || !kd) { if (ic.firstElementChild) arsPenBosalt(ic); if (!w.classList.contains('hide')) { w.classList.add('hide'); arsToastYer(); } return; }
  if (ic.firstElementChild !== kd) { arsPenBosalt(ic); kd._ev = kd._ev || kd.parentNode; ic.appendChild(kd); }
  kd.querySelectorAll('.arski>article.card').forEach(function (x) { x.classList.toggle('arsSecK', x === c); });
  const ad = arsAd(k), b = w.querySelector('.arsPb b'); if (b.textContent !== ad) b.textContent = ad;
  w.style.setProperty('--ars', ARS_DAL[ARS[k][0]].renk);
  // 17.155: kilitli araştırmada da ne işe yaradığı görünsün (kilit nedeni kartta kalır)
  let ek = w.querySelector('.arsPk'); if (!ek) { ek = document.createElement('div'); ek.className = 'arsPk'; w.appendChild(ek); }
  // 17.221: henüz araştırılmamış (Sv 0) olanda da
  const eh = (c.classList.contains('kilit') || (!(S.lv[k] || 0) && !S.up[k])) ? arsKilitEtki(k) : ''; if (ek._h !== eh) { ek._h = eh; ek.innerHTML = eh; }
  // 17.396: yalnız odun, taş ya da demir eksikse bol kaynaktan takasla araştır (takastamam.js)
  if (typeof ttCiz === 'function') ttCiz(w, k);
  w.classList.remove('hide'); arsToastYer();
}
// kilitli araştırmanın etkisi: ne işe yarar, Sv 1'de ve Sv 10'da ne verir (kilit nedeni kartın kendisinde görünür)
function arsKilitEtki(k) {
  const l = S.lv[k] || 0, sat = function (a, b) { return '<div class="arsPr"><span>' + a + '</span><b>' + kkEsc(kkT(String(b))) + '</b></div>'; };
  const et = function (sv) { try { return String(effText(k, sv)); } catch (e) { return ''; } };
  // "A 1 → 2 · B 3 → 4" metninin bir tarafı (0: şimdiki, 1: sonraki seviye)
  const yan = function (x, i) { let ok = false; const r = x.split(' · ').map(function (p) { const t = typeof bdIkiTaraf === 'function' ? bdIkiTaraf(p) : null; if (t) ok = true; return t ? t[i] : p; }).join(' · '); return ok ? r : null; };
  const t = et(l); if (!t) return '';
  if (!yan(t, 1)) return sat(kkL('Ne işe yarar', 'What it does'), t);
  if (l) return sat(kkL('Şu an', 'Now'), yan(t, 0)) + sat(kkL('Sonraki seviye', 'Next level'), yan(t, 1));
  let h = sat(kkL('Sv 1', 'Lv 1'), yan(t, 1));
  if (!D[k].tek) { const t10 = yan(et(9), 1); if (t10) h += sat(kkL('Sv 10', 'Lv 10'), t10); }
  return h;
}
// bildirim (toast) açık araştırma/teçhizat penceresinin üstüne binmesin: pencerenin hemen üstüne çıkar
function arsToastYer() {
  const t = $('toast'); if (!t) return; let ust = 0;
  ['arsPen', 'tczPen'].forEach(function (id) { const w = $(id); if (!w || w.classList.contains('hide')) return; const r = w.getBoundingClientRect(); if (r.height) ust = Math.max(ust, innerHeight - r.top); });
  if (ust) t.style.setProperty('bottom', Math.round(ust + 10) + 'px', 'important'); else t.style.removeProperty('bottom');
}
function arsToastSar() { if (typeof toast !== 'function' || toast._ars) return; const eski = toast; toast = function () { arsToastYer(); return eski.apply(this, arguments); }; toast._ars = 1; }
function arsPenBosalt(ic) { const kd = ic.firstElementChild; if (kd && kd._ev) kd._ev.appendChild(kd); }
/* ---------- görünüm: dal düğmeleri + kademeler ---------- */
function arsDal() { const d = (typeof kAyar !== 'undefined' && kAyar.arsDal) || 'e'; return ARS_DAL[d] ? d : 'e'; }
function arsKur() {
  const L4 = $('list4'); if (!L4 || L4._ars) return; L4._ars = 1; L4.classList.add('arsv');
  const nav = document.createElement('nav'); nav.className = 'arsn'; nav.setAttribute('aria-label', kkL('Araştırma dalları', 'Research branches'));
  nav.innerHTML = Object.keys(ARS_DAL).map(function (d) { return '<button type="button" data-arsd="' + d + '" style="--ars:' + ARS_DAL[d].renk + '"><b>' + kkEsc(kkL(ARS_DAL[d].ad[0], ARS_DAL[d].ad[1])) + '</b><small data-arsp="' + d + '"></small></button>'; }).join('');
  L4.parentNode.insertBefore(nav, L4);
  Object.keys(ARS_DAL).forEach(function (d) {
    const agac = document.createElement('div'); agac.className = 'arsa'; agac.dataset.dal = d; agac.style.setProperty('--ars', ARS_DAL[d].renk);
    for (let t = 1; t <= ARS_KADEME.length; t++) {
      const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === d && ARS[k][1] === t && $('c-' + k); }); if (!ks.length) continue;
      const kd = document.createElement('section'); kd.className = 'arsk'; kd.dataset.t = t;
      kd.innerHTML = '<div class="arskb"><span class="arsr">' + ARS_ROMA[t - 1] + '</span><b>' + kkL('Kademe ' + ARS_ROMA[t - 1], 'Tier ' + ARS_ROMA[t - 1]) + ' · ' + kkEsc(kkL(ARS_KADEME[t - 1].ad[0], ARS_KADEME[t - 1].ad[1])) + '</b><small class="arsku"></small></div><div class="arski"></div>';
      const ic = kd.querySelector('.arski'); ks.forEach(function (k) { ic.appendChild($('c-' + k)); });
      agac.appendChild(kd);
    }
    L4.appendChild(agac);
    arsAgacKur(agac, d); // kartlar belgede olmalı ($ ile bulunur)
  });
  L4.classList.add('arsAgac');
  nav.addEventListener('click', function (e) {
    const b = e.target.closest('[data-arsd]'); if (!b) return;
    try { kAyar.arsDal = b.dataset.arsd; if (typeof kSak === 'function') kSak(); else if (typeof KAY !== 'undefined') localStorage.setItem(KAY, JSON.stringify(kAyar)); } catch (er) { }
    arsCiz(); try { sfx('tap'); } catch (er) { }
  });
  arsCiz();
}
function arsCiz() {
  const L4 = $('list4'); if (!L4 || !L4._ars) return; const d = arsDal(), uni = (S.lv && S.lv.univ) || 0;
  if (L4.dataset.dal !== d) L4.dataset.dal = d;
  document.querySelectorAll('.arsn [data-arsd]').forEach(function (b) { const on = b.dataset.arsd === d; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } });
  // dal başına toplam seviye ve açılabilir/başlanabilir araştırma işareti
  Object.keys(ARS_DAL).forEach(function (dd) {
    const ks = Object.keys(ARS).filter(function (k) { return ARS[k][0] === dd && D[k]; });
    let top = 0, yeni = 0; ks.forEach(function (k) { top += S.lv[k] || 0; if (!(S.lv[k] || 0) && !S.up[k] && !arsKilit(k) && uni > 0) yeni++; });
    const el = document.querySelector('[data-arsp="' + dd + '"]'); if (!el) return;
    const t = kkL('Sv ', 'Lv ') + top + (yeni ? ' · ' + yeni + kkL(' yeni', ' new') : ''); if (el.textContent !== t) el.textContent = t;
  });
  L4.querySelectorAll('.arsk').forEach(function (kd) {
    const t = +kd.dataset.t, gerek = ARS_KADEME[t - 1].uni, cg = ARS_KADEME[t - 1].cag || 1, cagOk = stg(S.lv) >= cg, acik = uni >= gerek && cagOk, u = kd.querySelector('.arsku');
    const tx = acik ? kkL('Üniversite Sv ' + gerek + ' ✓', 'University Lv ' + gerek + ' ✓') : '🔒 ' + (!cagOk ? kkL(SN[cg - 1] + ' çağı · Üniversite Sv ' + gerek, kkT(SN[cg - 1]) + ' age · University Lv ' + gerek) : kkL('Üniversite Sv ' + kkDe(gerek) + ' açılır', 'Opens at University Lv ' + gerek));
    if (u.textContent !== tx) u.textContent = tx; kd.classList.toggle('kapali', !acik);
    const ts = L4.querySelector('.arsa[data-dal="' + (kd._ev || kd.parentNode).dataset.dal + '"] .arsTr[data-t="' + t + '"]'); if (ts) { ts.classList.toggle('kapali', !acik); ts.title = tx; }
  });
  // 17.108: ağaç düğümleri, çizgiler ve seçili araştırmanın penceresi
  const tr = L4.querySelector('.arsa[data-dal="' + d + '"] .arsT'); if (tr) arsAgacYerles(tr, d);
  // rehber bir araştırma düğmesini gösteriyorsa onun kartı açılsın
  const pr = L4.querySelector('.arsa .kkparla, .arsa .flash'); if (pr) { const c = pr.closest('article.card'), k = c && c.id.slice(2); if (k && ARS[k] && !arsSecKapali[k] && ARS[k][0] === d) arsSecim = k; }
  const gor = !!($('p-r') && $('p-r').offsetParent);
  if (arsSecim && (!ARS[arsSecim] || ARS[arsSecim][0] !== d)) arsSecim = null;
  const now = Date.now(), sec = arsSecim;
  L4.querySelectorAll('.arsa[data-dal="' + d + '"] .arsN').forEach(function (n) {
    const k = n.dataset.arsk, l = S.lv[k] || 0, kil = arsKilit(k), up = S.up[k], b = $('bt-' + k), mx = D[k].tek ? l >= 1 : D[k].mx && l >= D[k].mx ? !up : (l >= uni && uni > 0 && !up);
    const dur = up ? 'up' : kil ? 'kil' : mx ? 'mx' : (b && !b.disabled) ? 'ok' : 'yok';
    if (n.dataset.dur !== dur) { n.dataset.dur = dur; L4.querySelectorAll('.arsa[data-dal="' + d + '"] [data-arse="' + k + '"]').forEach(function (p) { p.classList.toggle('kil', dur === 'kil'); p.classList.toggle('bas', l > 0 || !!up); }); }
    n.classList.toggle('on', k === sec);
    const lv = n.querySelector('.arsNl'), lt = l ? (D[k].tek ? '✓' : String(l)) : ''; if (lv.textContent !== lt) lv.textContent = lt;
    const st = n.querySelector('.arsNs'), sx = up ? tm(Math.max(0, (up - now) / 1000)) : kil ? '🔒' : mx ? kkL('en üst', 'max') : dur === 'ok' ? kkL('hazır', 'ready') : ''; if (st.textContent !== sx) st.textContent = sx;
  });
  arsPencere(L4, gor ? sec : null);
}
// 17.74: çarpan kancası ayrı: açılışta çevrimdışı üretimden ÖNCE de kurulur (önceden yalnız arsInit'te, sonra kuruluyordu → çevrimdışı üretim ve depo araştırmasız hesaplanıyordu)
function arsCarpSar() {
  if (typeof lncCarp === 'function' && !lncCarp._ars) { const eski = lncCarp; lncCarp = function (r) { return eski.apply(this, arguments) * arsCarp(r); }; lncCarp._ars = 1; if (eski._cag) lncCarp._cag = 1; }
  else if (typeof lncCarp !== 'function') { lncCarp = function (r) { return arsCarp(r); }; lncCarp._ars = 1; }
}
function arsInit() {
  arsToastSar();
  // yeni araştırmaların etkisi oyunun ortak çarpan kancasına (lonca araştırmaları da burada) eklenir
  arsCarpSar();
  // üstat yuvası araştırmalarının etki yazısı ve İngilizce adları
  try { arsYuvaKeys().forEach(function (k) { if (!D[k]) return; if (typeof EFX !== 'undefined') EFX[k] = function (l) { return arsYuvaMetin(k, l); }; ARS_EN[k] = kkT(D[D[k].yuva].n) + ' master'; }); } catch (e) { }
  try { if (typeof EFX !== 'undefined') Object.keys(ARS_YENI).forEach(function (k) { EFX[k] = function (l) { return arsYeniMetin(k, l); }; }); } catch (e) { } // VI–VIII. kademe
  // 17.180 Büyü dalı etki yazıları
  try {
    const yz = function (x) { return typeof kkYzd === 'function' ? kkYzd(x) : Math.round(x * 1000) / 10; }, li = function (l) { return typeof kkLin === 'function' ? kkLin(l) : l; };
    const ET = { rBuyuG: ['Ateş topu, Yıldırım ve Şifa dalgası', '+'], rAlan: ['Büyücü alan büyüsü', '+'], rMistik: ['Mistik komutan büyüsü', '+'], rKadim: ['Büyücü vuruşu ve canı', '+'], rDemle: ['Simya hazırlama süresi', '−'], rUzun: ['Simya büyülerinin süresi', '+'], rCember: ['Simya büyüsü bekleme süresi', '−'], rOkul: ['Büyücü salonu asker sınırı', '+'], rZincir: ['Birlik asker sınırı', '+'] };
    if (typeof EFX !== 'undefined') Object.keys(ET).forEach(function (k) { const e = ET[k]; const f = function (l) { return e[1] === '−' ? 1 - Math.pow(1 - ARS_BY[k], li(l)) : ARS_BY[k] * li(l); }; EFX[k] = function (l) { return e[0] + ' ' + e[1] + '%' + yz(f(l)) + ' → ' + e[1] + '%' + yz(f(l + 1)); }; });
  } catch (e) { }
  // İngilizce adlar
  try { if (window.erDil && erDil.lang === 'en') for (const k in ARS_EN) { const h = document.querySelector('#c-' + k + ' h3'); if (h) h.textContent = ARS_EN[k]; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent =
    '.arsn{display:grid;grid-template-columns:repeat(' + Object.keys(ARS_DAL).length + ',minmax(0,1fr));gap:4px;margin:0 0 12px}' +
    '#p-r .arsn button,:root #p-r .arsn button{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 2px;min-width:0;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;background-image:none;text-shadow:none;transform:none}' +
    '#p-r .arsn button b{font-size:12.5px}#p-r .arsn button small{font-size:10px;white-space:nowrap;color:var(--mute);font-weight:700;text-transform:none}' +
    ':root #p-r .arsn button.on{border:2px solid var(--ars);background:color-mix(in srgb,var(--ars) 26%,var(--card));box-shadow:0 0 0 1px var(--ars)}#p-r .arsn button.on small{color:var(--ink)}' +
    '#list4.arsv{display:block}#list4.arsv .arsa{display:none}' + Object.keys(ARS_DAL).map(function (d) { return '#list4[data-dal=' + d + '] .arsa[data-dal=' + d + ']'; }).join(',') + '{display:block}' +
    '.arsk{position:relative;padding-left:22px;margin:0}.arsk::before{content:"";position:absolute;left:12px;top:0;bottom:0;width:2px;background:color-mix(in srgb,var(--ars) 55%,transparent)}.arsk:first-child::before{top:16px}.arsk:last-child::before{bottom:auto;height:16px}' +
    '.arskb{position:relative;display:flex;align-items:center;gap:8px;margin:0 0 8px -22px;padding:4px 0}' +
    '.arsr{width:26px;height:26px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:700 11px Cinzel,Georgia,serif;color:var(--ink);background:var(--card);border:2px solid var(--ars);position:relative;z-index:1}' +
    '.arskb b{font-size:14px}.arskb small{margin-left:auto;font-size:12px;color:var(--mute);font-weight:700;text-align:right}' +
    '.arsk.kapali .arsr{border-color:var(--line);color:var(--mute)}.arsk.kapali .arskb b{color:var(--mute)}' +
    '.arski{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));padding-bottom:14px}' +
    ':root #list4 .arski>article.card{border-left:4px solid var(--ars)}:root #list4 .arski>article.card.kilit{border-left-color:var(--line)}' +
    // 17.108: düğüm ağacı
    '#list4.arsAgac .arsk{display:none}#list4.arsAgac .arskb,:is(#arsPen,#tczPen) .arsk::before,:is(#arsPen,#tczPen) .arskb{display:none}' +
    '.arsT{position:relative;margin:0 0 12px;overflow:hidden}.arsS{position:absolute;left:0;top:0;pointer-events:none}' +
    '.arsE{fill:none;stroke:var(--ars);stroke-width:3;stroke-linecap:round;opacity:.55}.arsE.ana{stroke-width:5}.arsE.bas{opacity:1}.arsE.kil{stroke:var(--line);opacity:.9;stroke-dasharray:5 6}' +
    '.arsTr{position:absolute;left:2px;font:700 11px Cinzel,Georgia,serif;color:var(--mute);opacity:.8}.arsTr.kapali::after{content:" 🔒";font-size:9px}' +
    '.arsKok{position:absolute;width:80px;display:flex;flex-direction:column;align-items:center;gap:2px}.arsKc{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:24px;background:var(--ars);border:3px solid color-mix(in srgb,var(--ars) 60%,#000);box-shadow:0 2px 8px rgba(0,0,0,.3)}.arsKok b{font:800 12px Cinzel,Georgia,serif;color:var(--ink)}' +
    '.arsKa{position:absolute;width:100px;text-align:center;font:800 10.5px Nunito,system-ui,sans-serif;letter-spacing:1px;text-transform:uppercase;color:var(--ars)}' +
    '.arsNw{position:absolute;width:64px}' +
    ':root :is(#p-r,#list5) .arsN{all:unset;box-sizing:border-box;position:relative;width:64px;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    ':is(#p-r,#list5) .arsNc{position:relative;z-index:1;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--ars) 30%,var(--card)),var(--card) 80%);border:2.5px solid var(--ars);box-shadow:0 2px 5px rgba(0,0,0,.25)}' +
    ':is(#p-r,#list5) .arsNc b{font-size:22px;line-height:1}:is(#p-r,#list5) .arsNc img{width:38px;height:38px;object-fit:contain}' +
    ':is(#p-r,#list5) .arsNl{position:absolute;right:-5px;bottom:-4px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:var(--ars);color:#fff;font:800 10.5px/18px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 1.5px var(--card)}:is(#p-r,#list5) .arsNl:empty{display:none}' +
    ':is(#p-r,#list5) .arsNa{max-width:64px;font-size:10px;font-weight:700;line-height:1.12;text-align:center;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 0 3px var(--bg),0 0 3px var(--bg)}' +
    ':is(#p-r,#list5) .arsNs{font-size:9.5px;font-weight:800;color:var(--mute);font-variant-numeric:tabular-nums;min-height:11px}' +
    ':is(#p-r,#list5) .arsN[data-dur=kil] .arsNc{filter:grayscale(1);opacity:.5;border-color:var(--line)}:is(#p-r,#list5) .arsN[data-dur=kil] .arsNa{color:var(--mute)}' +
    ':is(#p-r,#list5) .arsN[data-dur=ok] .arsNc{border-color:#e0b23c;box-shadow:0 0 0 2px color-mix(in srgb,#e0b23c 35%,transparent),0 0 10px rgba(224,178,60,.55)}:is(#p-r,#list5) .arsN[data-dur=ok] .arsNs{color:#b98a2a}' +
    ':is(#p-r,#list5) .arsN[data-dur=up] .arsNc{border-color:#5aa14a;animation:arsNb 1.8s ease-out infinite}:is(#p-r,#list5) .arsN[data-dur=up] .arsNs{color:#4f8f40}:is(#p-r,#list5) .arsN[data-dur=mx] .arsNs{color:var(--ars)}' +
    ':is(#p-r,#list5) .arsN.on .arsNc{outline:3px solid var(--ink);outline-offset:2px}' +
    '@keyframes arsNb{0%{box-shadow:0 0 0 0 rgba(90,161,74,.6)}100%{box-shadow:0 0 0 9px rgba(90,161,74,0)}}@media (prefers-reduced-motion:reduce){:is(#p-r,#list5) .arsN[data-dur=up] .arsNc{animation:none}}' +
    // alttan açılan kart penceresi
    ':is(#arsPen,#tczPen){position:fixed;z-index:62;left:max(8px,env(safe-area-inset-left,0px));right:max(8px,env(safe-area-inset-right,0px));bottom:calc(var(--altH,80px) + 8px);max-width:560px;margin:0 auto;max-height:58vh;overflow:auto;padding:8px 10px 10px;border-radius:16px;background:var(--bg);border:2px solid var(--ars);box-shadow:0 -6px 24px rgba(0,0,0,.35)}:is(#arsPen,#tczPen).hide{display:none}' +
    ':is(#arsPen,#tczPen) .arsPb{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}:is(#arsPen,#tczPen) .arsPb b{font:800 14px Cinzel,Georgia,serif;color:var(--ink)}' +
    ':root :is(#arsPen,#tczPen) .arsPx{all:unset;cursor:pointer;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line);background:var(--card);font-size:14px}' +
    ':is(#arsPen,#tczPen) .arsPk:not(:empty){margin:8px 0 0;padding:8px 10px;border-radius:10px;background:var(--card);border:1px solid var(--line)}:is(#arsPen,#tczPen) .arsPr{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:12.5px;line-height:1.35;padding:2px 0}:is(#arsPen,#tczPen) .arsPr span{color:var(--mute);flex:none}:is(#arsPen,#tczPen) .arsPr b{color:var(--ink);text-align:right;font-weight:700}' +
    ':is(#arsPen,#tczPen) .arsk{display:block!important;padding:0;margin:0}:is(#arsPen,#tczPen) .arski{display:block;padding:0}:is(#arsPen,#tczPen) .arski>article.card{margin:0}:is(#arsPen,#tczPen) .arski>article.card:not(.arsSecK){display:none}';
  document.head.appendChild(st);
  arsKur();
  setInterval(function () { try { arsCiz(); } catch (e) { } }, 1500);
}
