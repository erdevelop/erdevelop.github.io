/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çanta (envanter)
   Ödüllerin bir kısmı eşya olarak gelir ve oyuncu istediği anda kullanır: hızlandırmalar, kaynak sandıkları,
   süreli güçlendirmeler, kalkan ve şifa iksiri. Eşyalar S.canta = {id: adet} içinde tutulur.
   Kaynaklar: günlük çark, giriş serisi, sezon ödül yolu, lord / ejder / kuşatma zaferleri.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. cantaInit, icerikInit içinden çağrılır. */

const ESYA = {
  // 17.186: genel hızlandırma her işte (inşaat, araştırma, eğitim) çalışır; artık daha seyrek (günlük ödüller, dükkanda pahalı). Türlü olanlar aşağıda.
  hz5: { i: '⏩', n: ['Genel hızlandırma 5 dk', 'General speed-up 5 min'], d: ['Her işi kısaltır: inşaat, araştırma ya da eğitim, 5 dakika. İşin yanındaki ⏩ düğmesi önce o işin kendi hızlandırmalarını, yetmezse bunu kullanır.', 'Works on any job: build, research or training, 5 minutes. The ⏩ button next to a job uses that job’s own speed-ups first, then this.'], hz: 5, r: 2 },
  hz60: { i: '⏩', n: ['Genel hızlandırma 1 saat', 'General speed-up 1 hour'], d: ['Her işi 1 saat kısaltır: inşaat, araştırma ya da eğitim. Artan süre 5 dk genel hızlandırma olarak çantaya döner.', 'Cuts 1 hour from any job: build, research or training. Leftover time returns as 5 min general speed-ups.'], hz: 60, r: 3 },
  hz480: { i: '⏩', n: ['Genel hızlandırma 8 saat', 'General speed-up 8 hours'], d: ['Her işi 8 saat kısaltır: inşaat, araştırma ya da eğitim. Artan süre 5 dk genel hızlandırma olarak çantaya döner.', 'Cuts 8 hours from any job: build, research or training. Leftover time returns as 5 min general speed-ups.'], hz: 480, r: 3 },
  // 17.186: türlü hızlandırmalar yalnız kendi işinde çalışır (tur: in inşaat · ar araştırma ve teçhizat · eg eğitim). Artan süre 15 dk'lık parçalar hâlinde aynı türden döner.
  in15: { i: '🔨', n: ['İnşaat hızlandırma 15 dk', 'Building speed-up 15 min'], d: ['Yalnız bina inşaatını 15 dakika kısaltır.', 'Cuts 15 minutes from a building upgrade only.'], hz: 15, tur: 'in', res: 'hz-insaat', r: 1 },
  in60: { i: '🔨', n: ['İnşaat hızlandırma 1 saat', 'Building speed-up 1 hour'], d: ['Yalnız bina inşaatını 1 saat kısaltır. Artan süre 15 dk olarak döner.', 'Cuts 1 hour from a building upgrade only. Leftover returns as 15 min items.'], hz: 60, tur: 'in', res: 'hz-insaat', r: 2 },
  in480: { i: '🔨', n: ['İnşaat hızlandırma 8 saat', 'Building speed-up 8 hours'], d: ['Yalnız bina inşaatını 8 saat kısaltır. Artan süre 15 dk olarak döner.', 'Cuts 8 hours from a building upgrade only. Leftover returns as 15 min items.'], hz: 480, tur: 'in', res: 'hz-insaat', r: 3 },
  ar15: { i: '📖', n: ['Araştırma hızlandırma 15 dk', 'Research speed-up 15 min'], d: ['Yalnız araştırmayı ya da teçhizat yükseltmesini 15 dakika kısaltır.', 'Cuts 15 minutes from research or an equipment upgrade only.'], hz: 15, tur: 'ar', res: 'hz-arastirma', r: 1 },
  ar60: { i: '📖', n: ['Araştırma hızlandırma 1 saat', 'Research speed-up 1 hour'], d: ['Yalnız araştırmayı ya da teçhizat yükseltmesini 1 saat kısaltır. Artan süre 15 dk olarak döner.', 'Cuts 1 hour from research or an equipment upgrade only. Leftover returns as 15 min items.'], hz: 60, tur: 'ar', res: 'hz-arastirma', r: 2 },
  ar480: { i: '📖', n: ['Araştırma hızlandırma 8 saat', 'Research speed-up 8 hours'], d: ['Yalnız araştırmayı ya da teçhizat yükseltmesini 8 saat kısaltır. Artan süre 15 dk olarak döner.', 'Cuts 8 hours from research or an equipment upgrade only. Leftover returns as 15 min items.'], hz: 480, tur: 'ar', res: 'hz-arastirma', r: 3 },
  // 15.30: eğitim hızlandırma: yalnız asker / keşifçi eğitimini kısaltır; her zaferden gelir (dalga 15 dk, lord ve kamp 30 dk, boss ve ejder 1 saat)
  eg15: { i: '🏋️', n: ['Eğitim hızlandırma 15 dk', 'Training speed-up 15 min'], d: ['Süren bir asker eğitimini 15 dakika kısaltır. Eğitim satırındaki 🏋️ ya da ⏩ düğmesiyle kullanılır. Her zaferden gelir.', 'Cuts 15 minutes from a training in progress. Used with the 🏋️ or ⏩ button on the training row. Comes from every victory.'], tur: 'eg', hz: 15, eg: 1, res: 'hz-egitim' },
  eg30: { i: '🏋️', n: ['Eğitim hızlandırma 30 dk', 'Training speed-up 30 min'], d: ['Süren bir asker eğitimini 30 dakika kısaltır. Lord ve kamp zaferlerinden gelir.', 'Cuts 30 minutes from a training in progress. Comes from lord and camp victories.'], tur: 'eg', hz: 30, eg: 1, r: 2, res: 'hz-egitim' },
  eg60: { i: '🏋️', n: ['Eğitim hızlandırma 1 saat', 'Training speed-up 1 hour'], d: ['Süren bir asker eğitimini 1 saat kısaltır. Boss ve ejder zaferlerinden gelir.', 'Cuts 1 hour from a training in progress. Comes from boss and dragon victories.'], tur: 'eg', hz: 60, eg: 1, r: 3, res: 'hz-egitim' },
  snd30: { i: '📦', n: ['Erzak sandığı', 'Supply crate'], d: ['10 dakikalık üretimin kadar odun, taş, yemek, su ve demir.', 'Wood, stone, food, water and iron worth 10 minutes of your production.'], snd: 10, r: 1 },
  snd120: { i: '🎁', n: ['Büyük erzak sandığı', 'Large supply crate'], d: ['30 dakikalık üretimin kadar odun, taş, yemek, su ve demir.', 'Wood, stone, food, water and iron worth 30 minutes of your production.'], snd: 30, r: 2 },
  kese: { i: '💰', n: ['Altın kesesi', 'Gold pouch'], d: ['Krallığına göre büyüyen bir kese altın.', 'A pouch of gold that grows with your kingdom.'], kese: 1, r: 1 },
  bereket: { i: '🌾', n: ['Bereket tılsımı', 'Charm of plenty'], d: ['8 saat bütün üretim +%25.', 'All production +25% for 8 hours.'], buf: ['uretim', 1.25, 480], r: 2 },
  boru: { i: '📯', n: ['Savaş borusu', 'War horn'], d: ['4 saat savaş gücü +%15.', 'Battle power +15% for 4 hours.'], buf: ['guc', 1.15, 240], r: 2 },
  yagma: { i: '🗺️', n: ['Yağma haritası', 'Plunder map'], d: ['4 saat ganimet +%30.', 'Loot +30% for 4 hours.'], buf: ['loot', 1.3, 240], r: 2 },
  kalkan: { i: '🛡️', n: ['Barış kalkanı', 'Peace shield'], d: ['8 saat krallığına baskın gelmez. Uzun süre uzak kalacaksan kullan.', 'No raids on your kingdom for 8 hours. Use it before a long break.'], kalkan: 480, r: 2 },
  kartc: { i: '🎴', n: ['Kart çağrısı', 'Card call'], d: ['Komutan kartı çağrısında mücevher yerine kullanılır: tek çağrıda 1 tane, 10’lu çağrıda en çok 9 tane (eksiği mücevherle). Kullan’a basınca Komutan kartlarına gidersin. Komutanlar Kasaba çağında açılır.', 'Used instead of gems when calling commander cards: 1 for a single call, up to 9 for a 10-call (the rest in gems). Tap Use to go to Commander cards.'], kart: 1, r: 3, havuzDisi: 1 },
  secp: { i: '⭐', n: ['Seçmeli parça', 'Selectable shard'], d: ['İstediğin komutan kartına yıldız parçası (5 yıldızdan sonra uyanış parçası) olarak eklenir. Kartın ayrıntısından kullanılır; Kullan’a basınca Komutan kartlarına gidersin.', 'Added to any commander card you choose as a star shard (an awakening shard after 5 stars). Use it from the card’s details; Use takes you to Commander cards.'], kart: 1, r: 3, havuzDisi: 1 },
  enerji: { i: '⚡', n: ['Enerji iksiri', 'Energy potion'], d: ['+50 enerji. Enerji seferlere çıkmak için harcanır.', '+50 energy. Energy is spent to send marches.'], en: 50, r: 2 },
  adm: { i: '🔏', n: ['İsim mührü', 'Name seal'], d: ['Lord adını değiştirmek için harcanır: ilk değişiklik altınla (10 dakikalık altın geliri kadar, en az 100), sonrakiler 1 mühür (7 günde bir). Kullan’a basınca Arena’daki ad kutusuna gidersin. Arena sezonu bitince ve Krallık çağına geçerken hediye gelir; Dükkan’da 150 💎. Çantada en çok 2 tane birikir.', 'Spent to change your lord name: the first change costs gold (10 minutes of gold income, at least 100), later ones 1 seal (once every 7 days). Use takes you to the name box in the Arena. One is given when an arena season ends and on reaching the Kingdom age; 150 💎 in the Shop. You can hold at most 2.'], adm: 1, r: 3 },
  // 17.136: yürüyüş hızlandırma: yoldaki ordunun kalan yürüyüş süresini kısaltır (yuruyus.js)
  yr25: { i: '🥾', n: ['Yürüyüş hızlandırma %25', 'March speed-up 25%'], d: ['Yoldaki bir ordunun kalan yürüyüş süresini %25 kısaltır. Haritada yürüyen orduna dokun ya da Seferler kartındaki 🥾 düğmesine bas.', 'Cuts 25% from the remaining march time of an army on the road. Tap your marching army on the map or press 🥾 in the Marches card.'], yr: 25, r: 1 },
  yr50: { i: '🥾', n: ['Yürüyüş hızlandırma %50', 'March speed-up 50%'], d: ['Yoldaki bir ordunun kalan yürüyüş süresini yarıya indirir. Haritada yürüyen orduna dokun ya da Seferler kartındaki 🥾 düğmesine bas.', 'Halves the remaining march time of an army on the road. Tap your marching army on the map or press 🥾 in the Marches card.'], yr: 50, r: 2 },
  sifa: { i: '🧪', n: ['Şifa iksiri', 'Healing potion'], d: ['Revirdeki bütün yaralılar anında iyileşip orduya döner.', 'All wounded in the infirmary heal at once and rejoin the army.'], sifa: 1, r: 2 }
};
// değişken miktarlı eşyalar: şu an kullanılırsa ne gelir (cantaKullan ile aynı hesap)
function esyaSimdi(id) {
  const E = ESYA[id]; if (!E) return '';
  try {
    if (E.snd) {
      let p = {}; try { p = prod(S.lv); } catch (e) { } const sn = E.snd * 60, AD = { w: ['odun', 'wood'], s: ['taş', 'stone'], f: ['yemek', 'food'], a: ['su', 'water'], i: ['demir', 'iron'] };
      return ['w', 's', 'f', 'a', 'i'].map(function (r) { const v = Math.max(50 * E.snd / 30, Math.round((p[r] || 0) * sn)); return '+' + fmt(v) + ' ' + kkL(AD[r][0], AD[r][1]); }).join(', ');
    }
    if (E.kese) return '+' + fmt(typeof kkOdul === 'function' ? kkOdul('g', 400, 30) : 400) + kkL(' altın', ' gold');
    if (E.en) return '+' + E.en + kkL(' enerji', ' energy') + (typeof enDurum === 'function' ? ' (' + kkL('şu an ', 'now ') + enDurum().v + ')' : '');
    if (E.sifa) { const R = S.revir || {}; let n = 0; for (const k in R) n += Math.floor(R[k] || 0); return n ? fmt(n) + kkL(' yaralı orduya döner', ' wounded rejoin the army') : kkL('Revirde yaralı yok', 'No wounded in the infirmary'); }
  } catch (e) { }
  return '';
}
function canta() { if (!S.canta || typeof S.canta !== 'object') S.canta = {}; return S.canta; }
function cantaSay() { const C = canta(); let n = 0; for (const k in C) n += C[k] || 0; return n; }
function esyaAd(id) { const E = ESYA[id]; return E ? E.i + ' ' + kkL(E.n[0], E.n[1]) : id; }
// eşya ver (sessiz değilse bildir)
function cantaEkle(id, n, neden, eskiSay) {
  if (!ESYA[id]) return; n = n || 1; const C = canta(); C[id] = (C[id] || 0) + n;
  if (!eskiSay) { if (!S.cantaY || typeof S.cantaY !== 'object') S.cantaY = {}; S.cantaY[id] = (S.cantaY[id] || 0) + n; } // yeni gelen: çanta açılana kadar rozet
  if (neden !== false) { const m = '🎒 ' + esyaAd(id) + (n > 1 ? ' ×' + n : '') + (neden ? ' · ' + neden : ''); try { kkOlay(m); } catch (e) { } try { toast(m); } catch (e) { } }
  cantaRozet();
}
// ağırlıklı rastgele eşya: nadirlik 1 sık, 3 seyrek
function cantaRastgele(havuz) {
  const L = havuz || Object.keys(ESYA).filter(function (k) { return !ESYA[k].havuzDisi; }), w = L.map(function (k) { return [6, 3, 1][(ESYA[k].r || 1) - 1]; }), t = w.reduce(function (a, b) { return a + b; }, 0);
  let x = Math.random() * t; for (let i = 0; i < L.length; i++) { x -= w[i]; if (x <= 0) return L[i]; } return L[0];
}
/* ---------- kullanma ---------- */
/* Çantada sahip olunan her şey görünür. Asıl çanta eşyalarının (S.canta) yanında başka yerde tutulanlar da
   (mücevher, enerji, taç, kalıntı, bilgi kitabı, komutan kartları, sancak, kupa) satır olarak listelenir:
   kullanılabilenlerde "Git" kullanıldığı yere götürür, kullanılamayanlarda "Bilgi" açıklama ve etkisini gösterir. */
function cantaGit(sel, onc, yedek) {
  try {
    const el = (typeof sel === 'string' ? document.querySelector(sel) : sel) || (yedek && document.querySelector(yedek)), pn = el && el.closest('.pane'), t = pn && pn.id.replace(/^p-/, ''), tb = t && document.querySelector('.tab[data-t="' + t + '"]');
    if (typeof kkMKapat === 'function') kkMKapat(); if (onc) onc(); if (t && typeof hudSekme === 'function') hudSekme(t); else if (tb && !tb.classList.contains('on')) tb.click(); // hudSekme: Üstat ve Binalar'da kale ekranında kalmasın
    setTimeout(function () { try { if (typeof render === 'function') render(); } catch (e) { } const x = (typeof sel === 'string' ? document.querySelector(sel) : sel) || (yedek && document.querySelector(yedek)); if (!x) return; if (typeof nkVurgu === 'function') nkVurgu([function () { return x; }]); else x.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 160);
  } catch (e) { }
}
const CANTA_SANAL = [
  { id: '_mc', r: 'mucevher', i: '💎', n: ['Mücevher', 'Gems'], d: ['Komutan kartı çağrısı, altın paketi ve hızlandırma için harcanır.', 'Spent on commander calls, gold packs and speed-ups.'], say: function () { return Math.floor(S.mc || 0); }, git: function () { if (typeof kkMKapat === 'function') kkMKapat(); if (typeof mcPanel === 'function') setTimeout(mcPanel, 60); } },
  { id: '_en', r: 'enerjim', i: '⚡', n: ['Enerji', 'Energy'], d: ['Seferler harcar (dalga, kamp, lord, keşif). 6 dakikada 1 dolar, en çok 100.', 'Marches spend it (waves, camps, lords, scouting). Refills 1 per 6 min, up to 100.'], say: function () { try { return typeof enDurum === 'function' ? Math.floor(enDurum().v) : Math.floor(S.en || 0); } catch (e) { return 0; } }, git: function () { cantaGit('#hedefv'); } },
  { id: '_cr', r: 'tac', i: '👑', n: ['Taç', 'Crown'], d: ['Taç yolundan gelir (çağ atlama, lord gücü rekoru). Taç ağacında kalıcı bonuslara dağıtılır; komutan çağrısında da kullanılabilir.', 'Comes from the crown path (new ages, lord power records). Spread on the crown tree for permanent bonuses; also usable for commander calls.'], say: function () { return S.cr || 0; }, ek: function () { const p = typeof crPoints === 'function' ? crPoints() : 0; return p > 0 ? kkL(p + ' puan dağıtılmamış', p + ' points unspent') : ''; }, git: function () { cantaGit('#crtree'); } },
  { id: '_rel', r: 'kalinti', i: '🏺', n: ['Kalıntı', 'Relic'], d: ['Sınıra gelen binaya yıldız ekler, dükkânda para yerine geçer. Her kalıntı üretimi kalıcı olarak %1 artırır.', 'Adds a star to a building at its limit and pays in the shop. Each relic permanently raises production by 1%.'], say: function () { return S.rel || 0; }, ek: function () { return kkL('üretim +%' + (S.rel || 0), 'production +' + (S.rel || 0) + '%'); }, git: function () { cantaSek = 'd'; if (typeof dkGor === 'function') dkGor(); try { if (typeof skCantaCiz === 'function') skCantaCiz(true); else cantaCiz(); } catch (e) { } } },
  { id: '_kitap', r: 'kitap', i: '📜', n: ['Bilgi kitabı', 'Knowledge book'], d: ['Komutan kartlarını yükseltir ve uyandırır. Çağrılardaki rütbe kartlarından gelir; Komutan sekmesinde harcanır.', 'Levels up and awakens commander cards. Comes from rank cards in calls; spent in the Commander tab.'], say: function () { try { return (typeof komk === 'function' && komk().ep) || 0; } catch (e) { return 0; } }, git: function () { cantaGit('#komk .kmkrt', null, '#komk'); } },
  { id: '_kart', r: 'kart', i: '🎴', n: ['Komutan kartları', 'Commander cards'], kisa: ['Komutan kartları', 'Hero cards'], d: ['Koleksiyonundaki komutanlar. Komutan sekmesinde yükseltilir, kale komutanı seçilir; Ordu › Birlikler’de birliğe konup sefere katılır.', 'The commanders in your collection. In the Commander tab you level them up and pick the castle commander; in Army › Squads they join a squad and march.'], say: function () { try { return typeof komk === 'function' ? Object.keys(komk().k || {}).length : 0; } catch (e) { return 0; } }, git: function () { cantaGit('#komkh', null, '#komk'); } },
  { id: '_sancak', r: 'sancak', i: '🚩', n: ['Lord sancağı', 'Lord banner'], d: ['Yenilen lordlardan alınır. Harcanmaz: her sancak bütün ganimeti kalıcı olarak %1 artırır.', 'Taken from defeated lords. Not spent: each banner permanently raises all loot by 1%.'], say: function () { return S.sancak || 0; }, ek: function () { return kkL('ganimet +%' + (S.sancak || 0), 'loot +' + (S.sancak || 0) + '%'); } },
  { id: '_kupa', r: 'kupa', i: '🏆', n: ['Arena kupası', 'Arena trophy'], d: ['Arena savaşlarından gelir. Harcanmaz: Arena’daki ligini ve sıranı belirler.', 'Earned in arena fights. Not spent: it sets your arena league and rank.'], say: function () { return S.kupa || 0; } }
];
/* 17.346 (Erdal): başka sayfalarda duran koleksiyonlar da çantada görünür; "Git" ait oldukları sayfaya götürüp yerini parlatır.
   Müze eserleri tek tek (cantaEserL), öbürleri birer satır. kol: 1 → "Koleksiyon" çipi ve listenin sonu. */
const CANTA_KOL = [
  { id: '_toz', ik: function () { return ikRes('d-toz', '✨'); }, i: '✨', n: ['Komutan tozu', 'Commander dust'], d: ['Komutan kartlarını toza dönüştürünce gelir. Kartın ayrıntısında yeni komutan ya da yıldız parçası almak için harcanır.', 'Comes from turning commander cards into dust. Spent in a card’s details on a new commander or star shards.'], say: function () { return typeof ktz === 'function' && S.komk ? ktz() : 0; }, git: function () { cantaGit('#komkh', null, '#komk'); } },
  { id: '_kes', i: '⚔️', n: ['Komutan eşyaları', 'Commander gear'], d: ['Dövdüğün silah, zırh, yüzük ve çizmeler. Komutanın kartından kuşandırılır, yükseltilir, eritilir.', 'The weapons, armour, rings and boots you forged. Equip, upgrade or melt them from a commander’s card.'], say: function () { return S.kes && Array.isArray(S.kes.L) ? S.kes.L.length : 0; }, git: function () { cantaGit('#komkh', null, '#komk'); } },
  { id: '_kulce', i: '🧱', n: ['Külçe', 'Ingots'], d: ['Komutan eşyası eritince ve zindandan gelir. Komutan eşyalarını yükseltmek için harcanır.', 'Comes from melting commander gear and from the dungeon. Spent on upgrading commander gear.'], say: function () { return (S.kes && S.kes.kl) || 0; }, git: function () { cantaGit('#komkh', null, '#komk'); } },
  { id: '_ustac', r: 'ustac', i: '🎟️', n: ['Üstat çağrısı', 'Master call'], d: ['Üstat sekmesinde yeni üstat çağırır. Her binanın her 5 seviyesi bir tane verir.', 'Calls a new master on the Masters tab. Every 5 levels of each building give one.'], say: function () { return S.ustaC || 0; }, git: function () { cantaGit('#p-u .ustust'); } },
  { id: '_icz', r: 'icazet', i: '📃', n: ['İcazet', 'Licence'], d: ['Üstatları yükseltir. Yükseltmelerden, görev ödüllerinden ve zaferlerden gelir.', 'Levels up masters. Comes from upgrades, quest rewards and victories.'], say: function () { return Math.floor(S.icz || 0); }, git: function () { cantaGit('#p-u .ustust'); } },
  { id: '_usta', kol: 1, ik: function () { return ikRes('t-u', '🧑‍🎨'); }, i: '🧑‍🎨', n: ['Üstatlar', 'Masters'], d: ['Koleksiyonundaki üstatlar. Üstat sekmesinde yükseltilir ve binalara yerleştirilir.', 'The masters in your collection. Level them up and place them in buildings on the Masters tab.'], say: function () { return typeof KK_USTA !== 'undefined' ? KK_USTA.filter(ustaVar).length : 0; }, git: function () { cantaGit('#p-u .ustust'); } },
  { id: '_bnk', kol: 1, ik: function () { return kartIk('binek', '🐎'); }, i: '🐎', n: ['Binekler', 'Mounts'], d: ['Evcilleştirdiğin hayvanlar. Lord sayfasında beslenir; bindiğin binek etkisini verir.', 'The animals you tamed. Feed them on the Lord page; the one you ride gives its effect.'], say: function () { return S.bnk && S.bnk.h ? Object.keys(S.bnk.h).length : 0; }, git: function () { cantaGit('#bnv'); } },
  { id: '_kale', kol: 1, ik: function () { return kartIk('kalegorunum', '🏰'); }, i: '🏰', n: ['Kale görünümleri', 'Castle looks'], kisa: ['Kale görünümü', 'Castle looks'], d: ['Açtığın kale görünümleri. Seçili olan küçük bir etki verir.', 'The castle looks you unlocked. The selected one gives a small effect.'], say: function () { const n = S.kale && S.kale.a ? Object.keys(S.kale.a).length : 0; return n > 1 ? n : 0; }, git: function () { cantaGit('#klv'); } },
  { id: '_sus', kol: 1, ik: function () { return kartIk('sus', '🌷'); }, i: '🌷', n: ['Köy süsleri', 'Village decorations'], d: ['Köyüne aldığın süsler. Her biri mutluluğu artırır.', 'The decorations you bought for your village. Each one raises happiness.'], say: function () { return S.sus && S.sus.v ? Object.keys(S.sus.v).length : 0; }, git: function () { cantaGit('#susv'); } }
];
// müzede sergilenen eserler: her biri kendi satırında, en yeni bulunan önce
function cantaEserL() {
  const M = (S.muze && S.muze.e) || {}, L = []; if (typeof MUZE === 'undefined') return L;
  MUZE.forEach(function (K) {
    const n = K.e.filter(function (x) { return M[K.id + '.' + x[0]]; }).length, son = n === K.e.length ? ['tamamlandı', 'complete'] : [n + '/' + K.e.length, n + '/' + K.e.length];
    K.e.forEach(function (x) {
      const e = K.id + '.' + x[0]; if (!M[e]) return;
      L.push({ id: '_me.' + e, kol: 1, t: +M[e] || 0, ik: function () { return meIk(x); }, i: x[1], n: [x[2], x[3]],
        d: ['Müze eseri · ' + K.n[0] + ' (' + son[0] + '). Koleksiyon tamamlanınca ' + K.bd[0] + '.', 'Museum artefact · ' + K.n[1] + ' (' + son[1] + '). Completing the collection gives ' + K.bd[1] + '.'],
        say: function () { return 1; }, git: function () { cantaGit('#muzv [data-me="' + e + '"]', function () { muzeCiz(true); }, '#muzv'); } });
    });
  });
  return L.sort(function (a, b) { return b.t - a.t; });
}
function cantaSanalL() { return CANTA_SANAL.concat(CANTA_KOL, cantaEserL()); }
function cantaSanalBul(id) { return cantaSanalL().find(function (o) { return o.id === id; }); }
function cantaSanalIk(o) { return o.r ? '<img class="eik" src="kucuk-krallik/esya/' + o.r + '.webp" alt="" loading="lazy" decoding="async">' : o.ik ? o.ik() : o.i; }
function cantaSanalHtml(L, Y) {
  return L.map(function (o) {
    const ek = o.ek ? o.ek() : '';
    return kutuT({ ac: 'cnt:' + o.id, cls: 'cnte r2', attr: cntAttr(o.id, kkL(o.n[0], o.n[1])), res: cantaSanalIk(o), kose: fmt(o.say()), sol: Y[o.id] ? '<em class="cnty">' + kkL('YENİ', 'NEW') + '</em>' : '', ad: kkEsc(o.kisa ? kkL(o.kisa[0], o.kisa[1]) : kkL(o.n[0], o.n[1])), alt: ek ? kkEsc(ek) : '' }); // 17.389: açıklama ve düğme pencerede
  }).join('');
}
function cantaSanalBilgi(o) {
  const ek = o.ek ? o.ek() : '';
  kkMAc(o.i + ' ' + kkEsc(kkL(o.n[0], o.n[1])), '<p class="eff" style="margin:0 0 6px">' + kkL('Sende: ', 'You have: ') + '<b>' + fmt(o.say()) + '</b>' + (ek ? ' · ' + kkEsc(ek) : '') + '</p><p class="eff" style="margin:0">' + kkEsc(kkL(o.d[0], o.d[1])) + '</p>', function () { });
}
function cantaKullan(id, hedef) {
  if (id[0] === '_') { const o = cantaSanalBul(id); if (!o) return; if (o.git) o.git(); else cantaSanalBilgi(o); return; }
  const C = canta(), E = ESYA[id]; if (!E || !(C[id] > 0)) return;
  if (E.kart) { // harcanmaz: Komutan kartları bölümüne götürür
    try { const h = $('komkh'), pn = h && h.closest('.pane'), t = pn && pn.id.replace(/^p-/, ''), tb = t && document.querySelector('.tab[data-t="' + t + '"]'); if (typeof kkMKapat === 'function') kkMKapat(); if (tb) tb.click(); setTimeout(function () { if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); } catch (e) { }
    return;
  }
  if (E.adm) { cantaGit('#aAd', function () { try { if (typeof arenaAc === 'function') arenaAc(); } catch (e) { } }); setTimeout(function () { const i = $('aAd'); if (i) try { i.focus(); i.select(); } catch (e) { } }, 450); return; } // harcanmaz: isim değişince harcanır
  if (E.yr) { if (typeof kkYrKullan === 'function') kkYrKullan(id, hedef); return; } // eşyayı kkYrUygula düşer
  if (E.hz) {
    if (!hedef) return cantaHizSec(id);
    const key = hedef.indexOf(':') < 0 ? 'b:' + hedef : hedef;
    if (typeof hzcIs === 'function') {
      const is = hzcIs(key); if (!is) return toast(kkL('Bu iş bitmiş', 'That job is already done'));
      if (E.tur && typeof hzcTur === 'function' && hzcTur(key) !== E.tur) return toast(HZC_TUR_YANLIS[E.tur] ? kkL(HZC_TUR_YANLIS[E.tur][0], HZC_TUR_YANLIS[E.tur][1]) : kkL('Bu eşya bu işi hızlandırmaz', 'This item can’t speed up that job'));
      const P = Math.min(E.hz / 5 - 1, Math.max(0, Math.ceil((E.hz * 60 - is.R) / 300))); // artan süre yukarı yuvarlanır (5 dk parça)
      const gv = typeof hzcGeriHesap === 'function' ? hzcGeriHesap(id, P) : (P > 0 ? { hz5: P } : {});
      hzcKisalt(key, E.hz * 60000); for (const g in gv) cantaEkle(g, gv[g], false, true);
      const gy = typeof hzcKulYaz === 'function' ? hzcKulYaz(gv) : '';
      toast('⏩ ' + is.ad + kkL(' hızlandı', ' sped up') + (gy ? kkL(' · ↩ ' + gy + ' çantaya', ' · ↩ ' + gy + ' back to bag') : ''));
    } else {
      if (!S.up || !S.up[hedef]) return toast(kkL('Bu iş bitmiş', 'That job is already done'));
      S.up[hedef] = Math.max(Date.now() - 1, S.up[hedef] - E.hz * 60000);
      toast('⏩ ' + kkT(D[hedef].n) + kkL(' hızlandı', ' sped up'));
    }
  } else if (E.en) {
    if (typeof enEkle === 'function') enEkle(E.en); toast('⚡ +' + E.en + kkL(' enerji', ' energy'));
  } else if (E.snd) {
    let p = {}; try { p = prod(S.lv); } catch (e) { } const c = cap(S.lv), sn = E.snd * 60;
    ['w', 's', 'f', 'a', 'i'].forEach(function (r) { const v = Math.max(50 * E.snd / 30, Math.round((p[r] || 0) * sn)); S[r] = kkTas(c, (S[r] || 0) + v); });
    toast(E.i + ' ' + kkL('Sandık açıldı: ' + E.snd + ' dakikalık üretim depoya eklendi', 'Crate opened: ' + E.snd + ' minutes of production added'));
  } else if (E.kese) {
    const g = typeof kkOdul === 'function' ? kkOdul('g', 400, 30) : 400; S.g = (S.g || 0) + g; if (S.st) S.st.g = (S.st.g || 0) + g;
    toast('💰 +' + fmt(g) + kkL(' altın', ' gold'));
  } else if (E.buf) {
    kkBufEkle(E.buf[0], E.buf[1], E.buf[2], [E.i, E.n[0], E.n[1]]);
    toast(E.i + ' ' + kkL(E.n[0] + ' etkin', E.n[1] + ' active'));
  } else if (E.kalkan) {
    S.kalkan = Math.max(Date.now(), S.kalkan || 0) + E.kalkan * 60000;
    if (S.draid) { S.draid = null; }
    S.raidT = Math.max(S.raidT || 0, S.kalkan);
    toast('🛡️ ' + kkL('Kalkan etkin: ' + (typeof kkSure === 'function' ? kkSure(S.kalkan - Date.now()) : '8 sa') + ' baskın yok', 'Shield active: no raids for ' + (typeof kkSure === 'function' ? kkSure(S.kalkan - Date.now()) : '8 h')));
  } else if (E.sifa) {
    const R = S.revir || {}; let n = 0; for (const k in R) { const v = Math.floor(R[k] || 0); if (v > 0) { S.ar[k] = (S.ar[k] || 0) + v; n += v; } }
    if (!n) return toast(kkL('Revirde yaralı yok', 'No wounded in the infirmary'));
    S.revir = {}; toast('🧪 ' + fmt(n) + kkL(' yaralı iyileşti', ' wounded healed'));
  }
  C[id]--; if (C[id] <= 0) delete C[id];
  try { sfx('coin'); } catch (e) { }
  _kkPG.t = 0; save(); render(); cantaRozet();
  if ($('kkM') && !$('kkM').classList.contains('hide') && $('kkM').querySelector('#cantaV')) cantaAc();
}
const HZC_TUR_YANLIS = { in: ['Bu eşya yalnız bina inşaatını hızlandırır', 'This item only speeds up building upgrades'], ar: ['Bu eşya yalnız araştırma ve teçhizatı hızlandırır', 'This item only speeds up research and equipment'], eg: ['Bu eşya yalnız asker eğitimini hızlandırır', 'This item only speeds up training'] };
function cantaHizSec(id) {
  const now = Date.now(), tur = ESYA[id] && ESYA[id].tur, uy = function (key) { return !tur || typeof hzcTur !== 'function' || hzcTur(key) === tur; };
  const L = Object.keys(S.up || {}).filter(function (k) { return D[k] && S.up[k] > now && uy('b:' + k); }).sort(function (a, b) { return S.up[a] - S.up[b]; })
    .map(function (k) { return { key: k, ad: kkT(D[k].n) + ' Sv ' + ((S.lv[k] || 0) + 1), kal: S.up[k] - now }; });
  if (typeof hzcIs === 'function') {
    Object.keys(S.tr || {}).forEach(function (k) { const is = uy('t:' + k) && hzcIs('t:' + k); if (is) L.push({ key: 't:' + k, ad: '🏋️ ' + is.ad, kal: is.R * 1000 }); });
    if (!tur) (S.ex || []).forEach(function (x) { const is = hzcIs('x:' + x.r); if (is) L.push({ key: 'x:' + x.r, ad: '🧭 ' + is.ad, kal: is.R * 1000 }); });
  }
  if (!L.length) return toast(tur === 'eg' ? kkL('Süren asker eğitimi yok', 'No training in progress') : tur === 'in' ? kkL('Süren inşaat yok', 'No building upgrade in progress') : tur === 'ar' ? kkL('Süren araştırma ya da teçhizat yok', 'No research or equipment in progress') : kkL('Süren inşaat, araştırma ya da eğitim yok', 'No build, research or training in progress'));
  const E = ESYA[id];
  kkMAc(esyaAd(id), '<p class="eff" style="margin:0 0 8px">' + kkL('Hangi işi hızlandıracaksın?', 'Which job do you want to speed up?') + '</p><div class="cnth">' + L.map(function (x) {
    const bit = x.kal <= E.hz * 60000;
    return '<button class="sm' + (bit ? '' : ' g') + '" data-cnh="' + x.key + '"><b>' + kkEsc(x.ad) + '</b><small>' + (typeof kkSure === 'function' ? kkSure(x.kal) : '') + (bit ? kkL(' · hemen biter', ' · finishes now') : '') + '</small></button>';
  }).join('') + '</div>', function (e, b) { if (b && b.dataset.cnh) { kkMKapat(); cantaKullan(id, b.dataset.cnh); } });
}
/* ---------- kutular (17.389) ---------- */
// kutudaki kısa ad: hızlandırmalarda tür + süre ("İnşaat 15 dk"), öbürlerinde eşyanın adı
const ESYA_KISA = { in: ['İnşaat', 'Building'], ar: ['Araştırma', 'Research'], eg: ['Eğitim', 'Training'] };
function esyaKisa(id) {
  const E = ESYA[id]; if (!E) return id;
  if (E.hz) { const t = ESYA_KISA[E.tur] || ['Genel', 'General']; return kkL(t[0], t[1]) + ' ' + (E.hz >= 60 ? E.hz / 60 + kkL(' sa', ' h') : E.hz + kkL(' dk', ' min')); }
  if (E.yr) return kkL('Yürüyüş %' + E.yr, 'March ' + E.yr + '%');
  return kkL(E.n[0], E.n[1]);
}
function esyaPenUst(res, id, satir) { const E = ESYA[id], x = esyaSimdi(id); return '<div class="kupr">' + res + '</div><div class="kups">' + satir + '</div><p class="eff">' + kkEsc(kkL(E.d[0], E.d[1])) + '</p>' + (x ? '<p class="eff"><b>' + kkL('Şimdi: ', 'Now: ') + kkEsc(x) + '</b></p>' : ''); }
KUTU_PEN.cnt = function (id) {
  if (id[0] === '_') {
    const o = cantaSanalBul(id); if (!o || !(o.say() > 0)) return null; const ek = o.ek ? o.ek() : '';
    return { b: kkEsc(kkL(o.n[0], o.n[1])), h: '<div class="kupr">' + cantaSanalIk(o) + '</div><div class="kups"><span>' + kkL('Sende: ', 'You have: ') + fmt(o.say()) + '</span>' + (ek ? '<span>' + kkEsc(ek) + '</span>' : '') + '</div><p class="eff">' + kkEsc(kkL(o.d[0], o.d[1])) + '</p>' + (o.git ? '<button data-cnk="' + o.id + '">' + kkL('Git', 'Go') + '</button>' : ''),
      tik: function (b) { if (b.dataset.cnk) { kkMKapat(); cantaKullan(id); } } };
  }
  const E = ESYA[id], n = canta()[id] || 0; if (!E || !(n > 0)) return null;
  return { b: kkEsc(kkL(E.n[0], E.n[1])), h: esyaPenUst(esyaIk(id) || E.i, id, '<span>' + kkL('Çantada: ', 'In bag: ') + n + '</span>') + '<button data-cnk="' + id + '">' + kkL('Kullan', 'Use') + '</button>',
    // kaynak, altın, güçlendirme gibi yerinde kullanılanlarda pencere açık kalır (art arda kullanım); öbürleri kendi penceresine ya da sayfasına gider
    tik: function (b) {
      if (!b.dataset.cnk) return; const yerinde = E.snd || E.kese || E.en || E.buf || E.kalkan || E.sifa;
      if (!yerinde) kkMKapat(); cantaKullan(id); if (typeof skCantaCiz === 'function') skCantaCiz(true);
    } };
};
/* ---------- süzgeç (17.182) ----------
   Çanta ve Dükkan'ın üstünde tür çipleri + arama kutusu. Seçim oturum boyunca hatırlanır (sessionStorage kkCntF),
   Çanta ve Dükkan'ın seçimi ayrıdır. Süzme DOM üzerinde yapılır (yazarken liste yeniden çizilmez, klavye kapanmaz);
   çizim de aynı durumu okuduğu için saniyelik yenileme seçimi bozmaz. */
const CNT_KAT = [['hg', '⏩', ['Genel', 'General']], ['hin', '🔨', ['İnşaat', 'Building']], ['har', '📖', ['Araştırma', 'Research']], ['heg', '🏋️', ['Eğitim', 'Training']], ['hy', '🥾', ['Yürüyüş', 'March']], ['k', '📦', ['Kaynak', 'Resources']], ['g', '✨', ['Güçlendirme', 'Boosts']], ['m', '🏛️', ['Koleksiyon', 'Collection']], ['d', '🎴', ['Diğer', 'Other']]];
function cntKat(id) {
  if (id[0] === '_') return id === '_mc' || id === '_en' ? 'k' : /^_(me\.|usta$|bnk|kale|sus|kart|sancak|kupa)/.test(id) ? 'm' : 'd';
  const E = ESYA[id]; if (!E) return 'd';
  if (E.yr) return 'hy';
  if (E.hz) return E.tur ? 'h' + E.tur : 'hg';
  if (E.snd || E.kese || E.en) return 'k';
  if (E.buf || E.kalkan || E.sifa) return 'g';
  return 'd';
}
let _cntF = null;
function cntF(sek) {
  if (!_cntF) { try { _cntF = JSON.parse(sessionStorage.getItem('kkCntF') || 'null'); } catch (e) { } if (!_cntF || typeof _cntF !== 'object') _cntF = {}; }
  const k = sek || cantaSek; if (!_cntF[k] || typeof _cntF[k] !== 'object') _cntF[k] = { k: '', q: '' };
  return _cntF[k];
}
function cntFKaydet() { try { sessionStorage.setItem('kkCntF', JSON.stringify(_cntF || {})); } catch (e) { } }
function cntNorm(t) { return String(t || '').toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u'); }
function cntUyar(kat, ad) { const F = cntF(); return (!F.k || F.k === kat) && (!F.q || cntNorm(ad).indexOf(cntNorm(F.q).trim()) >= 0); }
// satırın süzgeç öznitelikleri (data-ck tür, data-ca aranacak ad) ve gizli sınıfı
function cntAttr(id, ad) { const kat = cntKat(id); return ' data-ck="' + kat + '" data-ca="' + kkEsc(ad) + '"' + (cntUyar(kat, ad) ? '' : ' hidden'); }
// ids: görünümdeki eşya kimlikleri (türe göre sayı ve yalnız dolu türlerin çipleri)
function cntBarHtml(ids) {
  const say = {}; ids.forEach(function (id) { const k = cntKat(id); say[k] = (say[k] || 0) + 1; });
  const dolu = CNT_KAT.filter(function (x) { return say[x[0]]; }); if (ids.length < 4 && !cntF().q) return '';
  const F = cntF(); if (F.k && !say[F.k]) F.k = '';
  const cip = function (k, ik, ad, n) { return '<button type="button" class="cnfc' + (F.k === k ? ' on' : '') + '" data-cnf="' + k + '">' + (ik ? '<i>' + ik + '</i>' : '') + kkEsc(ad) + '<small>' + n + '</small></button>'; };
  return '<div class="cnf"><label class="cnfa"><span aria-hidden="true">🔍</span><input id="cntAra" type="search" enterkeyhint="search" autocomplete="off" placeholder="' + kkL('Eşya ara', 'Search items') + '" value="' + kkEsc(F.q) + '"><button type="button" class="cnfx" data-cnfx="1"' + (F.q ? '' : ' hidden') + ' aria-label="' + kkL('Temizle', 'Clear') + '">✕</button></label>' +
    (dolu.length > 1 ? '<div class="cnfs">' + cip('', '', kkL('Tümü', 'All'), ids.length) + dolu.map(function (x) { return cip(x[0], x[1], kkL(x[2][0], x[2][1]), say[x[0]]); }).join('') + '</div>' : '') + '</div>';
}
function cntBosHtml(gor) { return '<p class="eff cnfb"' + (gor ? '' : ' hidden') + '>' + kkL('Bu süzgece uyan eşya yok.', 'No items match this filter.') + '</p>'; }
// seçimi ekrandaki listeye uygula (yeniden çizmeden)
function cntUygula(kok) {
  if (!kok) return; let n = 0;
  kok.querySelectorAll('.cnte[data-ck]').forEach(function (r) { const ok = cntUyar(r.dataset.ck, r.dataset.ca); r.hidden = !ok; if (ok) n++; });
  const F = cntF();
  kok.querySelectorAll('.cnfc').forEach(function (b) { b.classList.toggle('on', (b.dataset.cnf || '') === F.k); });
  const x = kok.querySelector('.cnfx'); if (x) x.hidden = !F.q;
  const b = kok.querySelector('.cnfb'); if (b) b.hidden = n > 0 || !kok.querySelector('.cnte[data-ck]');
  const p = $('cantaP'); if (p && p.contains(kok)) p._h = null; // sonraki saniyelik çizim yeni durumu yazsın
}
function cntKok(el) { return el && (el.closest('#cantaP') || el.closest('.cntSz')); }
function cntSuzInit() {
  if (cntSuzInit._ok) return; cntSuzInit._ok = 1;
  document.addEventListener('input', function (e) { const t = e.target; if (!t || t.id !== 'cntAra') return; cntF().q = t.value.slice(0, 40); cntFKaydet(); cntUygula(cntKok(t)); });
  document.addEventListener('keydown', function (e) { const t = e.target; if (t && t.id === 'cntAra' && e.key === 'Enter') { e.preventDefault(); t.blur(); } });
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-cnf],[data-cnfx]'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    const F = cntF();
    if (b.dataset.cnfx) { F.q = ''; const i = $('cntAra'); if (i) i.value = ''; }
    else F.k = F.k === b.dataset.cnf ? '' : b.dataset.cnf;
    cntFKaydet(); cntUygula(cntKok(b));
  }, true);
}
/* ---------- görünüm ---------- */
let cantaSek = 'c';
function cantaIc() {
  const C = canta(), Y = (typeof _skCantaY !== 'undefined' && _skCantaY) || S.cantaY || {}, ids = Object.keys(ESYA).filter(function (k) { return C[k] > 0; });
  const kal = S.kalkan && S.kalkan > Date.now() ? '<p class="eff" style="margin:0 0 8px">🛡️ ' + kkL('Kalkan etkin: ', 'Shield active: ') + (typeof kkSure === 'function' ? kkSure(S.kalkan - Date.now()) : '') + '</p>' : '';
  const sl = cantaSanalL().filter(function (o) { return o.say() > 0; }), sad = {}; sl.forEach(function (o) { sad[o.id] = kkL(o.n[0], o.n[1]); });
  const kt = cantaSanalHtml(sl.filter(function (o) { return !o.kol; }), Y), kol = cantaSanalHtml(sl.filter(function (o) { return o.kol; }), Y);
  const sids = Object.keys(sad).concat(ids);
  const bar = cntBarHtml(sids), bos = bar ? cntBosHtml(!sids.some(function (id) { return cntUyar(cntKat(id), sad[id] || kkL(ESYA[id].n[0], ESYA[id].n[1])); })) : '';
  const g = (ids.length || kt || kol) ? bar + '<div id="cantaV" class="cntg kutg kut4">' + kt + ids.map(function (k) {
    const E = ESYA[k];
    return kutuT({ ac: 'cnt:' + k, cls: 'cnte r' + (E.r || 1), attr: cntAttr(k, kkL(E.n[0], E.n[1])), res: esyaIk(k) || E.i, kose: C[k], sol: Y[k] ? '<em class="cnty">' + kkL('YENİ', 'NEW') + '</em>' : '', ad: kkEsc(esyaKisa(k)) });
  }).join('') + kol + '</div>' + bos : '<p id="cantaV" class="eff" style="margin:0">' + kkL('Çantan boş. Eşyaları Dükkan’dan alabilirsin; ayrıca günlük çarktan, giriş serisinden, etkinliklerden ve lord, ejder, kuşatma zaferlerinden gelir.', 'Your bag is empty. Buy items in the Shop; they also come from the daily wheel, login streak, events and lord, dragon and siege victories.') + '</p>';
  const dk = typeof dkHtml === 'function', nok = dk && typeof dkNokta === 'function' && dkNokta();
  const sek = dk ? '<div class="cnts"><button class="' + (cantaSek === 'c' ? 'on' : '') + '" data-cns="c">🎒 ' + kkL('Çanta', 'Bag') + '</button><button class="' + (cantaSek === 'd' ? 'on' : '') + '" data-cns="d">🛒 ' + kkL('Dükkan', 'Shop') + (nok ? '<i class="cntn"></i>' : '') + '</button></div>' : '';
  return sek + (cantaSek === 'd' && dk ? dkHtml() : kal + g);
}
function cantaAc(sek) {
  if (sek === 'c' || sek === 'd') cantaSek = sek;
  // 12 sekmeli düzende çanta kendi sekmesinde açılır
  const tb = document.querySelector('.tab[data-t="c"]');
  if (tb && $('cantaP')) { if (tb.classList.contains('on')) skCantaAcildi(); else tb.click(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (cantaSek === 'd' && typeof dkGor === 'function') dkGor();
  kkMAc('🎒 ' + kkL('Çanta', 'Bag'), '<div id="cantaP">' + cantaIc() + '</div>', function (e, b) {
    if (!b) return;
    if (b.dataset.cns) { cantaSek = b.dataset.cns; if (cantaSek === 'd' && typeof dkGor === 'function') dkGor(); cantaCiz(); return; }
    if (b.dataset.cnk) cantaKullan(b.dataset.cnk);
    else if (b.dataset.dka && typeof dkAl === 'function') { dkAl(b.dataset.dka); cantaCiz(); }
  });
  S.cantaY = {}; cantaRozet(); // açıldı: yeni işaretleri bu seferlik gösterildi
}
function cantaCiz() { const p = $('cantaP'); if (p) p.innerHTML = cantaIc(); }
function cantaRozet() { const b = $('cantaBtn'); if (!b) return; const z = b.querySelector('.prz'), Y = S.cantaY || {}; let n = 0; for (const k in Y) n += Y[k] || 0; if (z) { z.textContent = n > 99 ? '99+' : n; z.classList.toggle('hide', !n); } }
/* ---------- kaynaklara bağla ---------- */
function cantaInit() {
  const st = document.createElement('style');
  st.textContent = '#cantaBtn{position:relative}#cantaBtn .prz{position:absolute;top:-6px;right:-7px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--acc);color:#fff;font:800 10.5px/17px Nunito,system-ui,sans-serif;text-shadow:none;box-shadow:0 0 0 2px var(--bg)}#cantaBtn .prz.hide{display:none}.kut4 .cnte{padding:4px}.cnte .kutr{height:auto;aspect-ratio:1;font-size:34px;background:color-mix(in srgb,var(--line) 50%,transparent)}.cnte .kutr>img{object-fit:cover}.cnte.r2 .kutr{box-shadow:0 0 0 2px #9a5bd6}.cnte.r3 .kutr{box-shadow:0 0 0 2px #d6a33a}.cnte .kuta{font-size:11.5px}.cnte .kutn{font-size:11px}.cnte .kutk{top:auto;bottom:3px;right:3px;background:var(--acc)}.cnte .kuts{top:3px;left:3px;padding:0;background:none}' +
    '.cnty{font-style:normal;font-size:10px;font-weight:800;color:#fff;background:#E2574C;border-radius:6px;padding:1px 5px;vertical-align:2px}.cnts{display:flex;gap:6px;margin:0 0 10px}.cnts button{flex:1;position:relative;background:var(--bg)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important}.cnts button.on{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}.cntn{position:absolute;top:4px;right:6px;width:9px;height:9px;border-radius:50%;background:#E2574C}' +
    '.cnth{display:flex;flex-direction:column;gap:6px}.cnth button{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left}.cnth small{opacity:.8;font-weight:500}' +
    // 17.182 süzgeç: arama kutusu + kaydırılabilir tür çipleri
    '.cnte[hidden],.cnfb[hidden],.cnfx[hidden]{display:none!important}.cnf{display:flex;flex-direction:column;gap:6px;margin:0 0 8px}' +
    '.cnfa{display:flex;align-items:center;gap:6px;height:34px;padding:0 4px 0 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-size:13px}.cnfa>span{opacity:.6;font-size:12px}' +
    '.cnfa input{flex:1;min-width:0;height:100%;border:0!important;outline:0;background:transparent!important;box-shadow:none!important;padding:0!important;margin:0;color:var(--ink);font:600 14px Nunito,system-ui,sans-serif;-webkit-appearance:none;appearance:none}.cnfa input::-webkit-search-cancel-button{display:none}.cnfa:focus-within{border-color:var(--acc)}' +
    '.cnfx{flex:none;width:26px;height:26px;min-width:0;padding:0!important;border-radius:50%!important;background:color-mix(in srgb,var(--line) 70%,transparent)!important;color:var(--ink)!important;border:0!important;box-shadow:none!important;font-size:11px;line-height:26px}' +
    '.cnfs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;margin:0 -2px;padding:0 2px}.cnfs::-webkit-scrollbar{display:none}' +
    '.cnfc{flex:none;display:inline-flex;align-items:center;gap:4px;height:28px;min-width:0;padding:0 10px!important;border-radius:14px!important;background:var(--bg)!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important;font:700 12.5px Nunito,system-ui,sans-serif;white-space:nowrap}' +
    '.cnfc i{font-style:normal;font-size:12px}.cnfc small{font-size:10.5px;font-weight:800;opacity:.55}.cnfc.on{background:var(--acc)!important;color:#fff!important;border-color:var(--acc)!important}.cnfc.on small{opacity:.85}.cnfb{margin:6px 0 0;text-align:center}';
  document.head.appendChild(st);
  cntSuzInit();
  const hdr = document.querySelector('.clk .hdr');
  if (hdr && !$('cantaBtn') && typeof sekmeInit !== 'function') { // 12 sekmeli düzende Çanta sekmesi var, üst düğmeye gerek yok
    const b = document.createElement('button'); b.id = 'cantaBtn'; b.className = 'mini'; b.type = 'button'; b.title = kkL('Çanta', 'Bag'); b.setAttribute('aria-label', kkL('Çanta', 'Bag'));
    b.innerHTML = '🎒<span class="prz hide"></span>';
    hdr.insertBefore(b, $('postaBtn') || $('ayarBtn') || null);
    b.addEventListener('click', cantaAc);
  }
  cantaRozet();
  // günlük çark: %40 ihtimalle ek eşya
  const ws = window.wheelSpin;
  if (typeof ws === 'function' && !ws._canta) { const w = function () { const once = S.wheel; const r = ws.apply(this, arguments); if (S.wheel !== once && Math.random() < .4) cantaEkle(cantaRastgele(['in15', 'ar15', 'in60', 'ar60', 'snd30', 'kese', 'bereket', 'yagma']), 1, kkL('çarktan', 'from the wheel')); return r; }; w._canta = 1; window.wheelSpin = w; }
  // giriş serisi ödülleri kaldırıldı: 7 günlük giriş ödülü Günlük ritimde (ritim.js)
  // sezon ödül yolu: her basamak bir eşya
  const sy = window.syClaim;
  if (typeof sy === 'function' && !sy._canta) {
    const w = function () { let a0 = 0; try { a0 = sySeason().al; } catch (e) { } const r = sy.apply(this, arguments); let a1 = a0; try { a1 = sySeason().al; } catch (e) { } for (let t = a0 + 1; t <= a1; t++) cantaEkle(t % 5 === 0 ? cantaRastgele(['in480', 'ar480', 'snd120', 'kalkan', 'bereket']) : cantaRastgele(['in15', 'ar15', 'in60', 'ar60', 'eg30', 'snd30', 'kese', 'sifa']), 1, kkL('sezon yolu', 'season path')); return r; };
    w._canta = 1; window.syClaim = w;
  }
  // Dünya Kuşatması kırılınca
  const br = window.bossReward;
  if (typeof br === 'function' && !br._canta) { const w = function () { const r = br.apply(this, arguments); try { cantaEkle(cantaRastgele(['in480', 'ar480', 'snd120', 'boru', 'kalkan']), 1, kkL('kuşatma ganimeti', 'siege spoils')); } catch (e) { } return r; }; w._canta = 1; window.bossReward = w; }
}
// lord ve ejder zaferleri (kkIcSonra'dan)
const EG_IDS = ['eg15', 'eg30', 'eg60'];
function egSay() { const C = canta(); return EG_IDS.reduce(function (t, id) { return t + (C[id] || 0); }, 0); }
// kalan süreye göre kullanılacak eşya: süreyi aşmayan en büyüğü; hepsi aşıyorsa en küçüğü
function egSec(kalanSn) { const C = canta(), var_ = EG_IDS.filter(function (id) { return C[id] > 0; }); if (!var_.length) return null; const sig = var_.filter(function (id) { return ESYA[id].hz * 60 <= kalanSn; }); return sig.length ? sig[sig.length - 1] : var_[0]; }
function egKalan(k) { const q = S.tr && S.tr[k]; return q ? Math.max(0, (q.e - Date.now()) / 1000 + (q.n - 1) * utime(k)) : 0; }
function egDugmeYaz(k) { const id = egSec(egKalan(k)); return id ? '🏋️ −' + (ESYA[id].hz >= 60 ? kkL('1 sa', '1 h') : ESYA[id].hz + kkL(' dk', ' min')) + ' (' + egSay() + ')' : '🏋️ 0'; }
function egKullan(k) { const id = egSec(egKalan(k)); if (!id) return toast(kkL('🏋️ Eğitim hızlandırman yok: her zaferden gelir', '🏋️ No training speed-ups: every victory gives one')); cantaKullan(id, 't:' + k); }
function cantaSavasSonu(m, o, win) {
  if (win) { try { cantaEkle(m.kind === 'boss' || (o.kamp && o.kamp.ej) ? 'eg60' : (o.lord || o.kamp) ? 'eg30' : 'eg15', 1, kkL('zafer ödülü', 'victory reward')); } catch (e) { } }
  if (o.lord && o.lord.beaten) { if (Math.random() < .5) cantaEkle(cantaRastgele(['in60', 'ar60', 'snd30', 'boru', 'yagma', 'sifa', 'kese', 'yr50']), 1, kkL('lord ganimeti', 'lord spoils')); }
  else if (o.kamp && o.kamp.ej && win) { if (Math.random() < .6) cantaEkle(cantaRastgele(['in480', 'ar480', 'snd120', 'bereket', 'yagma']), 1, kkL('ejder ganimeti', 'dragon spoils')); }
}
