/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Destan seferleri (17.3)
   Savaş sekmesinin başında hikâyeli sefer bölümleri: 6 bölüm × 5 durak. Her bölümün kendi hikâyesi ve düşman dizilişi vardır
   (Kara Bataklık okçu ağırlıklı, Buzul Geçidi süvari …); 5. durak bölümün başıdır (güç ×1,3).
   · Durak seviyesi: bölüm tabanı + 2 × durak. Bölümün ilk durağı dalga o tabana gelince açılır; sonrakiler sırayla.
   · Saldırı: evdeki ordunun ¼'ü, yarısı ya da tamamıyla, 5 enerji. Savaş anında çözülür (misilleme gibi), kayıplar gerçektir.
   · Yıldız: kazanınca 1; kayıp ≤ %30 ise 2; kayıp ≤ %10 ise 3. Daha iyi yıldız için durak tekrar oynanabilir.
   · Ödüller her yıldız için bir kez: 1★ altın + bilgi kitabı, 2★ mücevher, 3★ seçmeli parça. Bölüm başı ayrıca kart çağrısı.
   17.394: bölümler tek bir hikâyeye bağlandı: açılışta şehri yakan kara ordunun izi sürülür, son bölümde eski başkent geri alınır.
   Her durağın kısa anlatısı, her bölümün konuşan bir başı (bs) vardır. Başın zayıf olduğu birlik (z) yollanan ordunun en az %40'ıysa
   başın ordusu %15 zayıf dövüşür; hangi birliklerin gideceği durakta seçilir (dstHar: evde kalanlar).
   Durum: S.dst = { y: {"b-d": yıldız} }. Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. dstInit icerikInit içinden çağrılır. */

const DST = [
  { i: '🐸', n: ['Kara Bataklık', 'The Blackmire'], tb: 6, a: { arch: 5, spear: 2, inf: 2, cav: 1 },
    h: ['Şehri yakan kara ordunun izi bataklıkta kayboluyor. Sazlıklarda gizlenen okçular o gece surlara ilk oku atanlardı. Onlar bir şey biliyor.', 'The trail of the dark army that burned the city fades in the mire. The archers hiding in the reeds loosed the first arrows at the walls that night. They know something.'],
    d: [['Sazlık pusu', 'Reed ambush', 'Sisin içinden ıslıklar geliyor. Oklar başlamadan sazlığa gir.', 'Whistles come through the fog. Reach the reeds before the arrows start.'],
      ['Batık köprü', 'Sunken bridge', 'Köprünün ayaklarında eski krallığın arması duruyor. Kaçanlar buradan geçmiş.', 'The old kingdom’s crest is still on the bridge piers. The refugees crossed here.'],
      ['Sis kulesi', 'Mist tower', 'Kuledeki gözcü her gece kuzeye ışıkla haber yolluyor. Işığı söndür.', 'A watcher in the tower signals north every night. Put out the light.'],
      ['Kurbağa adası', 'Toad isle', 'Adada yağmalanan sandıklar var. Üstlerinde senin ailenin mührü.', 'Looted chests lie on the isle, stamped with your family’s seal.'],
      ['Bataklık lordu', 'Lord of the Mire', 'Lord son adada bekliyor. Kara orduya yolu o göstermişti.', 'The lord waits on the last isle. He showed the dark army the way.']],
    bs: { g: 'lord', z: 'cav', s: ['Son kralın vârisi demek… O gece kapıyı bana açtırdılar. Bedelini altınla ödediler.', 'So, the last king’s heir… They had me open the gate that night. They paid in gold.'], y: ['Dur! Emri ben vermedim. Atlılar kuzeyden, Buzul Geçidi’nden geldi. Aradığın iz orada.', 'Stop! The order was not mine. The riders came from the north, through the Frost Pass. Your trail is there.'] } },
  { i: '🏔️', n: ['Buzul Geçidi', 'The Frost Pass'], tb: 14, a: { cav: 5, inf: 2, arch: 2, spear: 1 },
    h: ['Kara ordunun atlıları geçidi hâlâ tutuyor. Kervanlar kar fırtınasında kayboluyor, kuzeyden kimse dönmüyor. Geçidi aç ve izi sür.', 'The dark army’s riders still hold the pass. Caravans vanish in the snow and nobody returns from the north. Open the pass and follow the trail.'],
    d: [['Donmuş nehir', 'Frozen river', 'Buz ince, atlar ağır. İyi seçilmiş bir yer, onlar için kötü.', 'The ice is thin and the horses are heavy. A good spot, though not for them.'],
      ['Kurt kayalığı', 'Wolf crag', 'Uluyan kurtlar değil, nöbetçiler. Kayalığı sessizce sar.', 'Those howls are sentries, not wolves. Surround the crag quietly.'],
      ['Çığ yamacı', 'Avalanche slope', 'Yamaçta sıkışan bir kervan var. Çığ inmeden yolu aç.', 'A caravan is trapped on the slope. Clear the road before the snow comes down.'],
      ['Buz kalesi', 'Ice keep', 'Kalenin zindanında yaşlı bir demirci var. Kara ordunun silahlarını kimin döktüğünü biliyor.', 'An old smith sits in the keep’s dungeon. He knows who forged the dark army’s weapons.'],
      ['Kar atlıları reisi', 'Chief of the Snow Riders', 'Reis kurtlarıyla geçidin ağzında duruyor.', 'The chief stands at the mouth of the pass with the wolves.']],
    bs: { g: 'akkurt', z: 'spear', s: ['Kurtlarım kokunu şehir yanarken almıştı. Yarım kalan işi bitirelim.', 'My wolves caught your scent while the city burned. Let us finish it.'], y: ['Kurtlar sustu… Silahlarımız Kül Dağları’ndan gelir. Ocakları söndürmeden bu savaş bitmez.', 'The wolves are silent… Our weapons come from the Ashen Peaks. This war will not end while those forges burn.'] } },
  { i: '🌋', n: ['Kül Dağları', 'The Ashen Peaks'], tb: 24, a: { cat: 4, inf: 4, spear: 2 },
    h: ['Surları yıkan mancınıklar burada döküldü. Demirciler şimdi daha büyüklerini yapıyor. Ocakları sönmeden yollarını kes.', 'The catapults that broke the walls were cast here. Now the smiths are building bigger ones. Cut them off before they march.'],
    d: [['Kara cüruf yolu', 'Black slag road', 'Yolda derin tekerlek izleri var. İlk makineler yola çıkmış bile.', 'Deep wheel tracks scar the road. The first engines are already moving.'],
      ['Ateş ocağı', 'Fire forge', 'Ocakta esirler çalışıyor. Aralarında eski şehirden insanlar var.', 'Captives work the forge. Some of them are from the old city.'],
      ['Mancınık sırtı', 'Catapult ridge', 'Sırttaki makineler vadini hedef alıyor.', 'The engines on the ridge are aimed at your valley.'],
      ['Lav kapısı', 'Lava gate', 'Kapının iki yanından lav akıyor. Tek yol ortadan.', 'Lava runs on both sides of the gate. The only way is through the middle.'],
      ['Demir ustası', 'The Iron Master', 'Usta, surları yıkan koca balyozu omzunda taşıyor.', 'The master carries the great hammer that broke the walls.']],
    bs: { g: 'usta', z: 'arch', s: ['Senin surlarını ben yıktım. Güzel taştı, yazık oldu. Şimdi sıra yenilerinde.', 'I broke your walls. Fine stone, a pity. Now for the new ones.'], y: ['Ocak söndü… Siparişi Gölge Kral verdi. Eski ormanda ordusunu topluyor.', 'The forge is cold… The Shadow King placed the order. He gathers his host in the old forest.'] } },
  { i: '🌲', n: ['Gölge Ormanı', 'The Shadow Wood'], tb: 36, a: { inf: 3, spear: 3, arch: 3, cav: 3, cat: 1 },
    h: ['Kara ordunun başındaki Gölge Kral ormanın derinliklerinde saklanıyor. Bütün asker türleri onun sancağı altında.', 'The Shadow King who led the dark army hides deep in the forest. Every kind of troop marches under his banner.'],
    d: [['Yosunlu yol', 'Mossy path', 'Kuşlar sustu. Biri sizi ağaçların arasından izliyor.', 'The birds have gone quiet. Someone is watching from the trees.'],
      ['Örümcek vadisi', 'Spider hollow', 'Ağların arasında eski krallığın miğferleri asılı.', 'Helmets of the old kingdom hang among the webs.'],
      ['Taş halka', 'Stone ring', 'Taşlara bir ant kazınmış: “Vâris dönerse kapı açılmayacak.”', 'An oath is carved in the stones: “If the heir returns, the gate stays shut.”'],
      ['Kara ağaç', 'The Black Tree', 'Ağacın altında Gölge Kral’ın muhafızları bekliyor.', 'The Shadow King’s guards stand beneath the tree.'],
      ['Gölge kral', 'The Shadow King', 'Kara atının üstünde, yüzü görünmüyor.', 'He sits on a black horse, face hidden.']],
    bs: { g: 'golge', z: 'inf', s: ['Babanın tahtına ben oturmadım. Ben yalnız kapıyı kırdım. Yine de seni geçirmem.', 'I never sat on your father’s throne. I only broke the gate. Still, you shall not pass.'], y: ['Taht Kızıl Kraliçe’nin… Eski şehrin yolunu o tutuyor. Beni de o yolladı.', 'The throne belongs to the Red Queen… She holds the road to the old city. She sent me too.'] } },
  { i: '🔥', n: ['Kızıl Yayla', 'The Crimson Heights'], tb: 50, a: { spear: 5, cav: 3, arch: 2 },
    h: ['Kızıl Kraliçe’nin mızrakları eski başkente giden tek yolu tutuyor. Yaylada her tepede bir ateş yanıyor: geldiğini biliyorlar.', 'The Red Queen’s spears hold the only road to the old capital. A fire burns on every hill: they know you are coming.'],
    d: [['İşaret ateşi', 'Signal fire', 'İlk ateşi söndür ki öbür tepeler geç haber alsın.', 'Put out the first fire so the other hills learn too late.'],
      ['Kızıl geçit', 'Red gorge', 'Dar geçitte sayı değil sıra kazanır.', 'In the narrow gorge order wins, not numbers.'],
      ['Yanık köy', 'Burnt village', 'Köylüler sancağını tanıyor. Bazıları saflarına katılmak istiyor.', 'The villagers know your banner. Some want to join your ranks.'],
      ['Mızrak tepesi', 'Spear hill', 'Tepe bir kirpi gibi. Okçuların önce konuşsun.', 'The hill bristles like a hedgehog. Let your archers speak first.'],
      ['Kızıl Kraliçe', 'The Red Queen', 'Kraliçe çadırının önünde tek başına bekliyor.', 'The queen waits alone before her tent.']],
    bs: { g: 'kralice', z: 'arch', s: ['Taht boş kalmaz. Baban onu koruyamadı, ben aldım. Sen koruyabilir misin?', 'A throne is never left empty. Your father could not guard it, so I took it. Could you?'], y: ['Güçlüymüşsün. Ama tahtta artık ben de oturmuyorum: şehre bir ejder yerleşti. Kapının anahtarını al.', 'You are strong. But I no longer sit on that throne either: a dragon has nested in the city. Take the key to the gate.'] } },
  { i: '🏰', n: ['Eski Başkent', 'The Old Capital'], tb: 64, a: { inf: 4, spear: 3, arch: 3, cat: 3, cav: 2 },
    h: ['Dağın yamacındaki büyük kale karşında. Yıllar önce gizli geçitten kaçırılmıştın; şimdi ön kapıdan giriyorsun.', 'The great fortress on the mountainside stands before you. Years ago you were smuggled out through a secret pass; now you enter by the front gate.'],
    d: [['Gizli geçit', 'The secret pass', 'Kaçtığın geçit hâlâ açık. Birkaç adamı buradan içeri yolla.', 'The pass you escaped through is still open. Send a few men in this way.'],
      ['Yıkık surlar', 'Fallen walls', 'Surların taşları yerde. Paralı askerler yıkıntıya yerleşmiş.', 'The wall stones lie on the ground. Sellswords have settled in the ruins.'],
      ['Pazar meydanı', 'Market square', 'Çocukluğunun meydanı. Şimdi her köşede bir barikat var.', 'The square of your childhood. Now there is a barricade on every corner.'],
      ['Kale kapısı', 'Fortress gate', 'Kraliçenin anahtarı kilide uyuyor. Kapının ardında son muhafızlar var.', 'The queen’s key fits the lock. The last guards wait behind the gate.'],
      ['Tahttaki ejder', 'The dragon on the throne', 'Taht salonunun çatısı yok. Ejder tahtın üstüne kıvrılmış uyuyor.', 'The throne hall has no roof. The dragon sleeps coiled over the throne.']],
    bs: { g: 'ejder', z: 'cat', s: ['(Ejder tek gözünü açar. Salon ısınır.)', '(The dragon opens one eye. The hall grows hot.)'], y: ['Ejder kanatlanıp dağların ardına kaçtı. Halk meydanda sancağını açtı: krallığın geri döndü.', 'The dragon took wing and fled beyond the mountains. In the square the people raised your banner: your kingdom is yours again.'] } }
];
const DST_EN = 5;
// bölüm simgesi: ikon/dst-<sıra>.webp (gorsel.js IK_VAR'da varsa)
function dstIk(b) { const B = DST[b]; return typeof IK_VAR !== 'undefined' && IK_VAR['dst-' + b] && typeof ikRes === 'function' ? ikRes('dst-' + b, B.i) : B.i; }
function dst() { if (!S.dst || typeof S.dst !== 'object') S.dst = { y: {} }; if (!S.dst.y) S.dst.y = {}; return S.dst; }
function dstY(b, d) { return dst().y[b + '-' + d] || 0; }
function dstLv(b, d) { return DST[b].tb + 2 * d; }
function dstAcik(b, d) {
  if (d > 0) return dstY(b, d - 1) > 0;
  if (b > 0 && dstY(b - 1, 4) < 1) return false;
  return (S.wave || 1) >= DST[b].tb;
}
function dstBolumBitti(b) { return dstY(b, 4) > 0; }
// düşman: bölümün dizilişinde, dalga büyüklüğünün 1,3 katı; oyuncu gücünün en az %40'ı
function dstDusman(b, d) {
  const L = dstLv(b, d), A = DST[b].a, top = Object.keys(A).reduce(function (s, k) { return s + A[k]; }, 0), n = Math.round(enemyN(L) * 1.3 * (d === 4 ? 1.5 : 1)), E = {};
  for (const k in A) if (U[k]) E[k] = Math.max(1, Math.round(n * A[k] / top));
  const m = (1 + .04 * (L - 1)) * (d === 4 ? 1.3 : 1);
  return [typeof kkTaban === 'function' ? kkTaban(E, m, d === 4 ? .55 : .4) : E, m];
}
function dstOdul(b, d, y) {
  const L = dstLv(b, d);
  if (y === 1) return { g: typeof kkOdul === 'function' ? kkOdul('g', 40 * L, 8 + L / 2) : 40 * L, kt: 2 + b * 2 + (d === 4 ? 3 : 0) };
  if (y === 2) return { mc: 5 + 2 * b + (d === 4 ? 5 : 0) };
  return { secp: 1, kartc: d === 4 ? 1 : 0 };
}
function dstOdulMetin(b, d, y) {
  const o = dstOdul(b, d, y);
  if (y === 1) return '<i class="ic g"></i> ' + fmt(o.g) + ' · 📜 ' + o.kt;
  if (y === 2) return '💎 ' + o.mc;
  return '⭐ ' + kkL('seçmeli parça', 'selectable shard') + (o.kartc ? ' · 🎴 ' + kkL('kart çağrısı', 'card call') : '');
}
function dstOdulVer(b, d, y) {
  const o = dstOdul(b, d, y), ad = kkL(DST[b].d[d][0], DST[b].d[d][1]);
  if (o.g) { S.g = (S.g || 0) + o.g; S.st.g = (S.st.g || 0) + o.g; }
  if (o.kt && typeof kitapVer === 'function') kitapVer(o.kt, ad, true);
  if (o.mc && typeof mcVer === 'function') mcVer(o.mc, ad, true);
  if (o.secp && typeof cantaEkle === 'function') cantaEkle('secp', 1, ad);
  if (o.kartc && typeof cantaEkle === 'function') cantaEkle('kartc', 1, ad);
}
/* yollanacak birlikler: dstHar'da işaretli olanlar evde kalır */
const dstHar = {};
function dstOrdu(oran) { const A = {}; for (const k in U) { const n = dstHar[k] ? 0 : Math.floor((S.ar[k] || 0) * oran); if (n > 0) A[k] = n; } return A; }
/* bölüm başının zayıf yanı: doğru birlik ordunun %40'ı mı */
function dstZayif(b, d, A) { const t = kkTot(A); return d === 4 && t > 0 && (A[DST[b].bs.z] || 0) >= t * .4; }
/* bölüm başının resmi: savaş figürünün ilk karesi */
function dstBasIk(b, boy) { const q = typeof SVF !== 'undefined' && SVF[DST[b].bs.g]; if (!q) return '👑'; const o = boy / q.h; return '<i class="dstbi" style="width:' + Math.round(q.w * o) + 'px;height:' + boy + 'px;background-image:url(kucuk-krallik/savas/' + q.d + '-1.webp?v=1);background-size:' + Math.round(q.w * o * 14) + 'px ' + boy + 'px"></i>'; }
/* bölüm sonu penceresi: başın son sözü ve sıradaki bölüm */
function dstSonAc(b) {
  const B = DST[b], X = DST[b + 1]; let m = $('dstM'); if (!m) { m = document.createElement('div'); m.id = 'dstM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('button')) m.remove(); }); }
  m.innerHTML = '<div class="dstmk"><div class="dstmu">' + dstBasIk(b, 130) + '</div><h3>' + kkL(B.n[0] + ' tamamlandı', B.n[1] + ' complete') + '</h3><p class="dstms">' + kkL(B.bs.y[0], B.bs.y[1]) + '</p><p class="eff">' + (X ? kkL('Sıradaki bölüm: <b>' + X.n[0] + '</b> · dalga ' + X.tb, 'Next chapter: <b>' + X.n[1] + '</b> · wave ' + X.tb) : kkL('Destan bitti. Yıldızları tamamlamak için duraklara dönebilirsin.', 'The saga is complete. Return to any stage to finish its stars.')) + '</p><button type="button">' + kkL('Devam', 'Continue') + '</button></div>';
}
function dstSaldir(b, d, oran) {
  if (!DST[b] || !dstAcik(b, d)) return toast(kkL('Bu durak henüz kapalı', 'This stage is still locked'));
  const A = dstOrdu(oran);
  if (kkTot(A) < 1) return toast(kkL('Yollanacak asker yok', 'No soldiers to send'));
  if (typeof enHarca === 'function' && !enHarca(DST_EN)) return;
  const T = dstDusman(b, d), B = T[0], r0 = typeof kkRap0 === 'function' ? kkRap0() : null, ad = kkL(DST[b].d[d][0], DST[b].d[d][1]);
  const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {};
  let a, c;
  try {
    const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = T[1] * (dstZayif(b, d, A) ? .85 : 1);
    const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; const bb = fr[1];
    c = window.kkCap; c._win = kkTot(bb) < .5 && kkTot(a) >= .5; c._olen = Math.max(0, kkTot(B) - kkTot(bb));
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; window.kkCap = eski; }
  let dd = 0, kay = 0;
  for (const k in A) {
    const n = A[k], m = a[k] >= .5 ? Math.round(a[k]) : 0;
    if (n > m) { const ls = n - m, wd = revirAl(k, Math.floor(ls * woundFrac())); kay += ls; dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } }
    S.ar[k] = (S.ar[k] || 0) - n + m;
  }
  S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.round(c._olen || 0);
  const win = !!c._win, oranK = kay / Math.max(1, kkTot(A)), y = win ? (oranK <= .1 ? 3 : oranK <= .3 ? 2 : 1) : 0, eskiY = dstY(b, d);
  if (y > eskiY) { for (let i = eskiY + 1; i <= y; i++) dstOdulVer(b, d, i); dst().y[b + '-' + d] = y; }
  if (c && c.A0) try { kkSavasBitti(null, c, DST[b].i + ' ' + ad, { r0: r0, yer: 'destan', bas: d === 4 ? DST[b].bs.g : '' }); } catch (e) { console.error('destan', e); }
  if (win && typeof lhEkle === 'function') try { lhEkle(1); } catch (e) { }
  toast(win ? DST[b].i + ' ' + ad + ': ' + '★'.repeat(y) + '☆'.repeat(3 - y) + (y > eskiY ? kkL(' · yeni ödül', ' · new reward') : '') : '💀 ' + ad + kkL(': yenildin', ': defeated'));
  if (win && d === 4 && eskiY < 1) try { postaEkle('krallik', DST[b].i + ' ' + kkL(DST[b].n[0] + ' tamamlandı', DST[b].n[1] + ' complete'), kkL('“' + DST[b].bs.y[0] + '” ', '“' + DST[b].bs.y[1] + '” ') + (DST[b + 1] ? kkL('Sıradaki bölüm: ' + DST[b + 1].n[0] + ' (dalga ' + DST[b + 1].tb + ').', 'Next chapter: ' + DST[b + 1].n[1] + ' (wave ' + DST[b + 1].tb + ').') : kkL('Bütün destan seferlerini bitirdin!', 'You finished every saga campaign!')), { ik: DST[b].i }); } catch (e) { }
  if (win && d === 4 && eskiY < 1) dstSonAc(b);
  save(); render(); dstCiz(true);
}
var dstBol = null, dstSec = null;
function dstHtml() {
  // gösterilecek bölüm: seçili ya da açık olan son bölüm
  let son = 0; for (let b = 0; b < DST.length; b++) if (dstAcik(b, 0) || dstY(b, 0)) son = b;
  const b = dstBol != null ? dstBol : son, B = DST[b], acik0 = dstAcik(b, 0) || dstY(b, 0) > 0;
  let topY = 0; for (let x = 0; x < DST.length; x++) for (let d = 0; d < 5; d++) topY += dstY(x, d);
  let h = '<div class="top"><h3>' + kartIk('destan', '📜') + ' ' + kkL('Destan seferleri', 'Saga campaigns') + '</h3><span class="lv">' + topY + ' / ' + DST.length * 15 + ' ★</span></div>';
  h += '<div class="dstb">' + DST.map(function (x, i) { const ok = dstAcik(i, 0) || dstY(i, 0) > 0; return '<button class="sm' + (i === b ? '' : ' g') + '" data-dsb="' + i + '"' + (ok ? '' : ' title="' + kkEsc(kkL('Dalga ' + x.tb + ' ve önceki bölüm gerekir', 'Needs wave ' + x.tb + ' and the previous chapter')) + '"') + '>' + dstIk(i) + (ok ? '' : ' 🔒') + '</button>'; }).join('') + '</div>';
  h += '<p class="dstn"><b>' + dstIk(b) + ' ' + kkL(B.n[0], B.n[1]) + '</b> · ' + kkL('Sv ', 'Lv ') + dstLv(b, 0) + '–' + dstLv(b, 4) + '</p><p class="eff dsth">' + kkL(B.h[0], B.h[1]) + '</p>';
  if (!acik0) return h + '<p class="eff" style="margin:4px 0 0">🔒 ' + (b > 0 && !dstBolumBitti(b - 1) ? kkL('Önce ' + DST[b - 1].n[0] + ' bölümünü bitir.', 'Finish ' + DST[b - 1].n[1] + ' first.') : kkL('Dalga ' + B.tb + '’e ulaşınca açılır (şu an ' + (S.wave || 1) + ').', 'Opens at wave ' + B.tb + ' (now ' + (S.wave || 1) + ').')) + '</p>';
  h += '<div class="dstd">' + B.d.map(function (dd, d) {
    const y = dstY(b, d), ok = dstAcik(b, d) || y > 0, sec = dstSec === d;
    return '<button class="dstr' + (sec ? ' on' : '') + (ok ? '' : ' kap') + '" data-dsd="' + d + '"' + (ok ? '' : ' disabled data-kilit="' + kkEsc(kkL('Önce ' + d + '. durağı geç', 'Clear stage ' + d + ' first')) + '"') + '><span class="dsti">' + (d === 4 ? '👑' : (d + 1)) + '</span><span class="dstm"><b>' + kkEsc(kkL(dd[0], dd[1])) + '</b><small>' + kkL('Sv ', 'Lv ') + dstLv(b, d) + '</small></span><span class="dsty">' + (ok ? '<b>' + '★'.repeat(y) + '</b>' + '☆'.repeat(3 - y) : '🔒') + '</span></button>';
  }).join('') + '</div>';
  if (dstSec != null && (dstAcik(b, dstSec) || dstY(b, dstSec) > 0)) {
    const d = dstSec, T = dstDusman(b, d), y = dstY(b, d), ev = {}; Object.assign(ev, dstOrdu(1)); const zy = dstZayif(b, d, ev), bs = B.bs;
    const ol = Object.keys(T[0]).map(function (k) { return fmt(T[0][k]) + ' ' + kkT(U[k].n); }).join(', ');
    let tah = ''; try { tah = tahminA(ev, T[0], T[1] * (zy ? .85 : 1)); } catch (e) { }
    h += '<div class="dsts">';
    if (d === 4) h += '<div class="dstbs">' + dstBasIk(b, 92) + '<p>' + (bs.g === 'ejder' ? '' : '“') + kkL(y ? bs.y[0] : bs.s[0], y ? bs.y[1] : bs.s[1]) + (bs.g === 'ejder' ? '' : '”') + '</p></div>';
    else h += '<p class="eff dsth" style="margin:0 0 6px">' + kkL(B.d[d][2], B.d[d][3]) + '</p>';
    h += '<p class="eff" style="margin:0 0 4px">' + kkL('Düşman: ', 'Enemy: ') + ol + '</p>' + (tah ? '<p class="eff" style="margin:0 0 4px">' + kkL('Seçtiğin orduyla: ', 'With the army you picked: ') + '<span class="w2est" style="background:' + wEstCol(tah) + '">' + kkEsc(kkT(tah)) + '</span></p>' : '') +
      (d === 4 ? '<p class="eff" style="margin:0 0 4px">' + (zy ? '✓ ' : '🎯 ') + kkL('Zayıf yanı: ordunun en az %40’ı ' + U[bs.z].n + ' olursa %15 zayıf dövüşür.', 'Weak spot: fights 15% weaker if at least 40% of your army is ' + kkT(U[bs.z].n) + '.') + '</p>' : '') +
      '<div class="dstt">' + Object.keys(U).filter(function (k) { return (S.ar[k] || 0) >= 1; }).map(function (k) { return '<button class="sm g' + (dstHar[k] ? ' kal' : ' sec') + '" data-dst="' + k + '" aria-pressed="' + !dstHar[k] + '">' + (dstHar[k] ? '' : '✓ ') + kkT(U[k].n) + ' <small>' + fmt(Math.floor(S.ar[k])) + '</small>' + '</button>'; }).join('') + '</div>' +
      '<p class="eff" style="margin:0 0 6px"><small>' + [1, 2, 3].map(function (i) { return (y >= i ? '✓ ' : '') + '★'.repeat(i) + ' ' + dstOdulMetin(b, d, i); }).join(' · ') + '</small></p>' +
      '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + DST_EN + ' · ' + kkL('kayıp ≤%10 ★★★, ≤%30 ★★', 'losses ≤10% ★★★, ≤30% ★★') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-dss="0.25">¼</button><button class="sm g" data-dss="0.5">½</button><button class="sm" data-dss="1">⚔️ ' + kkL('Tümü', 'All') + '</button></span></div></div>';
  }
  return h;
}
function dstCiz(zorla) {
  const el = $('dstv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const sakla = (S.wave || 1) < Math.max(3, DST[0].tb - 2) && !Object.keys(dst().y).length; // erken oyunda gizli
  el.classList.toggle('hide', sakla); if (sakla) return;
  const h = dstHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function dstKur(deneme) {
  const hv = $('hedefv'); if (!hv) { if ((deneme || 0) < 30) setTimeout(function () { dstKur((deneme || 0) + 1); }, 500); return; }
  if ($('dstv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'dstv'; hv.before(a);
  a.addEventListener('click', function (e) {
    const t = e.target.closest('button'); if (!t || t.disabled) return; e.stopPropagation();
    if (t.dataset.dsb != null) { dstBol = +t.dataset.dsb; dstSec = null; }
    else if (t.dataset.dsd != null) { const d = +t.dataset.dsd; dstSec = dstSec === d ? null : d; }
    else if (t.dataset.dst) { const k = t.dataset.dst; if (dstHar[k]) delete dstHar[k]; else dstHar[k] = 1; }
    else if (t.dataset.dss) { const b = dstBol != null ? dstBol : (function () { let s = 0; for (let x = 0; x < DST.length; x++) if (dstAcik(x, 0) || dstY(x, 0)) s = x; return s; })(); dstSaldir(b, dstSec, +t.dataset.dss); return; }
    if (typeof sfx === 'function') sfx('tap'); dstCiz(true);
  });
  dstCiz(true);
}
function dstInit() {
  const st = document.createElement('style');
  st.textContent = '#dstv .dstt{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}#dstv .dstt button{padding:6px 10px;font-size:13px}#dstv .dstt .sec{box-shadow:0 0 0 2px var(--acc) inset}#dstv .dstt .kal{opacity:.5}#dstv .dstbs{display:flex;align-items:center;gap:12px;margin:0 0 8px}#dstv .dstbs p{margin:0;font-style:italic;font-size:14.5px}.dstbi{display:inline-block;flex:none;background-repeat:no-repeat;background-position:0 0}' +
    '#dstM{position:fixed;inset:0;z-index:250;background:rgba(10,8,5,.62);display:flex;align-items:center;justify-content:center;padding:16px}#dstM .dstmk{width:min(400px,100%);box-sizing:border-box;background:var(--card);color:var(--ink);border:2px solid var(--frame,#8b6a44);border-radius:14px;padding:16px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.5)}#dstM h3{margin:6px 0}#dstM .dstms{font-style:italic;font-size:16px;margin:0 0 10px}#dstM button{margin-top:8px}' +
    '#dstv .dstb{display:flex;gap:6px;margin:2px 0 8px;flex-wrap:wrap}#dstv .dstn{margin:0 0 2px;font-size:14.5px}#dstv .dsth{margin:0 0 8px;font-style:italic}#dstv .dstd{display:grid;gap:4px}#dstv .dstr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit}#dstv .dstr.on{border-color:var(--acc2,var(--acc));box-shadow:0 0 0 1px var(--acc2,var(--acc)) inset}#dstv .dstr.kap{opacity:.55}#dstv .dsti{width:24px;text-align:center;font-weight:700}#dstv .dstm{flex:1;display:flex;flex-direction:column}#dstv .dstm small{color:var(--mute);font-size:12px}#dstv .dsty{color:#c9a227;letter-spacing:1px;white-space:nowrap}#dstv .dsts{margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}';
  document.head.appendChild(st);
  dstKur(0);
  setInterval(function () { try { dstCiz(false); } catch (e) { } }, 3000);
}
