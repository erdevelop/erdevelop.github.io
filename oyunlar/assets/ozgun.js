/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Özgün oyunlar vitrini — yalnız erdevelop'ta olan, sitede kendi sayfasında duran oyunlar. Ana sayfada en üstte:
   "🕘 Son oynadıkların" (portal + özgün oyunlar, localStorage 'ob-son'), "Tek Hücreden Krallığa" serisi (oyunların kendi kayıtlarından
   ilerleme: ✓ bitti / ▶ devam / sıradaki / 🔒), diğer özgün oyunlar; altında "🎲 Klasikler". Aramada özgün oyunlar da çıkar.
   Kartlar oyunun kendi sayfasına gider (../<sayfa>.html). Küçük görseller: oyunlar/ozgun/<sayfa>.jpg (og/<sayfa>.jpg'den 560×294). Yeni oyunda bu dosyayı da ekle; yoksa og görseli gösterilir. */
(function () {
'use strict';
const en = () => !!(window.Dil && Dil.en), t = (tr, e) => en() ? e : tr;
const ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
/* [sayfa, ad, ad EN, açıklama, açıklama EN, arama sözcükleri, etiket] */
const SERI = [
  ['organizma', 'Organizma', 'Organism', 'Tek hücre: ye, büyü, bölün', 'A single cell: eat, grow, split', 'hücre mikrop agar cell'],
  ['yaratik', 'Yaratık', 'Creature', 'Gövdeni genlerinden kur', 'Build your body from your genes', 'evrim deniz canlı evolution'],
  ['yuva', 'Yuva', 'Nest', 'Karada yuvanı savun', 'Defend your nest on land', 'savunma yumurta defense'],
  ['kabile', 'Kabile', 'Tribe', 'Ateş, mızrak ve ilk köy', 'Fire, spears and the first village', 'taş devri mamut ateş stone age'],
  ['sehir', 'Şehir', 'City', 'Nehir vadisinde şehir devleti', 'A city-state in a river valley', 'şehir kurma strateji mezopotamya city builder']
];
const KRALLIK = [
  ['GameKingdom10', 'Küçük Krallık', 'Little Kingdom', 'Köyünü krallığa büyüt: odun, taş, çiftlik, asker, dünya haritası ve seferler.', 'Grow your village into a kingdom: wood, stone, farms, soldiers, a world map and campaigns.', 'krallık köy strateji asker kingdom'],
  ['krallik-kartlari', 'Krallık Kartları', 'Kingdom Cards', 'Aynı evrende kart savaşı: 5 kahraman, 56 kart, bilgisayara karşı ya da çevrimiçi maç.', 'A card battler in the same world: 5 heroes, 56 cards, against the computer or online.', 'kart savaş deste card']
];
const DIGER = [
  ['kozmos', 'Kozmos', 'Kozmos', 'Uçsuz bucaksız uzayda gemini uçur: gezegenler, koloniler, korsanlar, galaksiler.', 'Fly your ship through a vast universe: planets, colonies, pirates and galaxies.', 'uzay gemi gezegen galaksi space'],
  ['derin-mavi', 'Derin Mavi', 'Deep Blue', 'Larvadan dev balığa: her gün besle, büyüt, arkadaşlarınla ortak akvaryumda yaşa.', 'From larva to giant fish: feed it daily and live in a shared aquarium with friends.', 'balık akvaryum deniz fish'],
  ['mutfak', 'Mutfak', 'Kitchen', 'Kendi lokantanı işlet: yıka, doğra, pişir, servis et. 25 tarif.', 'Run your own restaurant: wash, chop, cook and serve. 25 recipes.', 'yemek aşçı lokanta cooking'],
  ['bul-boya', 'Bul ve Boya', 'Find & Colour', 'Çocuklar için gizli nesne oyunu: resimde saklananları bul, dokun, rengine boyansın. 14 sahne, kolay, orta, zor.', 'A hidden object game for kids: find what is hiding in the picture and tap to colour it. 14 scenes, easy, medium, hard.', 'gizli nesne bul boya çocuk hidden object kids colouring', 'cocuk'],
  ['minik-mutfak', 'Minik Mutfak', 'Little Kitchen', 'Çocuklar için yazısız yemek oyunu: resimli sipariş, sesli yönerge, 17 yemek, büyük şef seviyesi.', 'A no-text cooking game for kids: picture orders, spoken hints, 17 dishes and a big chef level.', 'çocuk yemek mutfak kids cooking', 'cocuk'],
  ['deney-lab', 'Deney Lab', 'Science Lab', 'Sanal bilim laboratuvarı: karıştır, ısıt, dondur, ölç; 29 keşif.', 'A virtual science lab: mix, heat, freeze and measure; 29 discoveries.', 'deney bilim kimya laboratuvar science experiment', 'cocuk'],
  ['simya', 'Simya', 'Alchemy', 'Parçacıkları birleştir: atomlardan yıldızlara, hücrelerden uygarlığa 150 keşif.', 'Combine particles: from atoms to stars, from cells to civilisation; 150 discoveries.', 'birleştir simya atom element kimya evren little alchemy combine'],
  ['elektrik', 'Elektrik Atölyesi', 'Electric Workshop', 'Pil, ampul, LED, motor ve zille devre kur; seri, paralel, kısa devre.', 'Build circuits with batteries, bulbs, LEDs, motors and buzzers.', 'elektrik devre pil ampul fizik circuit electricity', 'cocuk'],
  ['kopru', 'Köprü Ustası', 'Bridge Builder', 'Yol, tahta, çelik ve halatla köprü kur; araçları karşıya geçir.', 'Build bridges from road, wood, steel and rope; get vehicles across.', 'köprü fizik mühendislik inşaat bridge physics engineering', 'cocuk'],
  ['sera', 'Sera', 'Greenhouse', 'Tohum ek, sula, ışık ve sıcaklığı ayarla, arıyla tozlaştır, hasat et.', 'Sow, water, set light and warmth, pollinate with bees and harvest.', 'sera bitki bahçe tohum fotosentez plant garden greenhouse', 'cocuk'],
  ['harf-firini', 'Harf Fırını', 'Letter Bakery', 'Harf çiz, kurabiye harf pişir, kelime kur, heceleri dinle.', 'Trace letters, bake cookie letters, build words.', 'harf hece kelime okuma yazma 1. sınıf alfabe letters reading', 'cocuk'],
  ['bakkal', 'Bakkal', 'Corner Shop', 'Alışveriş yap, öde, para üstü al; kasiyer ol.', 'Shop, pay, get change; be the cashier.', 'bakkal para alışveriş toplama çıkarma para üstü money shop math', 'cocuk'],
  ['sayi-bahcesi', 'Sayı Bahçesi', 'Number Garden', 'Say, on’luk kutu, topla, çıkar, kurbağayla zıpla.', 'Count, ten frame, add, take away, hop the number line.', 'sayı sayma toplama çıkarma matematik 1. sınıf onluk numbers math counting', 'cocuk'],
  ['saat-atolyesi', 'Saat Atölyesi', 'Clock Workshop', 'Akrep ve yelkovanı çevir, saati oku ve kur.', 'Turn the hands, read and set the clock.', 'saat akrep yelkovan buçuk çeyrek zaman clock time 1. sınıf', 'cocuk'],
  ['carpim-bahcesi', 'Çarpım Bahçesi', 'Times Table Garden', 'Sıra sıra ek, çarpmayı gör, tabloyu doldur.', 'Plant rows, see multiplication, fill the table.', 'çarpım tablosu çarpma ritmik sayma bölme 2. sınıf 3. sınıf multiplication times tables', 'cocuk'],
  ['olcu-ustasi', 'Ölçü Ustası', 'Measure Master', 'Ataç ve cetvelle ölç, tart, sıvı ölç, şekil ve örüntü.', 'Measure, weigh, pour; shapes and patterns.', 'ölçme cetvel santimetre terazi kilogram litre şekil örüntü measure ruler weight', 'cocuk'],
  ['robot-kodlama', 'Robot Kodlama', 'Robot Coding', 'Okları sırala, robotu hedefe götür; döngü ve hata ayıklama.', 'Sequence arrows, loops and debugging.', 'kodlama algoritma robot ok döngü programlama coding loop algorithm', 'cocuk'],
  ['english-garden', 'English Garden', 'English Garden', 'Renkler, sayılar, hayvanlar, meyveler: dinle ve eşleştir.', 'English words: listen, read, match.', 'ingilizce kelime renkler sayılar hayvanlar meyveler english colours numbers animals fruits', 'cocuk'],
  ['trafik-kasabasi', 'Trafik Kasabası', 'Traffic Town', 'Yaya ışığı, geçit, kemer ve okula güvenli yol.', 'Road safety: lights, crossings, seat belts.', 'trafik güvenliği yaya geçidi trafik ışığı emniyet kemeri trafik işaretleri road safety', 'cocuk'],
  ['saglikli-ben', 'Sağlıklı Ben', 'Healthy Me', 'Diş fırçala, el yıka, sağlıklı tabak, uyku saati.', 'Brush, wash, eat well, sleep well.', 'sağlık diş fırçalama el yıkama sağlıklı beslenme uyku hijyen healthy habits', 'cocuk'],
  ['mevsimler', 'Mevsimler ve Hava', 'Seasons and Weather', 'Ağacın dört mevsimi, hava, giysi ve gece-gündüz.', 'Seasons, weather, clothes, day and night.', 'mevsimler hava durumu ilkbahar yaz sonbahar kış aylar gece gündüz seasons weather', 'cocuk'],
  ['turkiye-haritasi', 'Türkiye Haritası', 'Map of Türkiye', '7 bölge, 81 il, yapboz ve ünlü yerler.', 'Regions, provinces and landmarks of Türkiye.', 'türkiye haritası bölgeler iller yapboz coğrafya sosyal bilgiler map regions provinces', 'cocuk'],
];
const OZ = {}; SERI.concat(KRALLIK, DIGER).forEach(x => { OZ[x[0]] = x; });
/* son oynananlar: portal oyunları (id) ve özgün sayfalar ('@' + sayfa) */
const SON = 'ob-son';
const Son = window.Son = {
  liste() { const L = ls(SON); return Array.isArray(L) ? L : []; },
  ekle(id) { const L = [id].concat(Son.liste().filter(x => x !== id)).slice(0, 12); try { localStorage.setItem(SON, JSON.stringify(L)); } catch (e) { } }
};
/* seri ilerlemesi: seri.html ile aynı ölçütler */
function seriDurum() {
  const og = ls('organizma-kayit') || {}, ya = ls('yaratik-kayit') || {}, yu = ls('yuva-kayit') || {}, ka = ls('kabile-kayit') || {}, se = ls('sehir-kayit') || {};
  const kaO = ka.oyun || {}, kaR = ka.rekor || {}, seO = se.oyun || {}, seR = se.rekor || {};
  const tam = [!!og.gecis, !!(ya.gecis || ((ya.rekor || {}).kazan > 0)), yu.kazandi >= 1, (kaR.koy >= 1) || kaO.asama >= 2, (seR.devlet >= 1) || !!seO.kazandi];
  const basl = [(og.oyun | 0) > 0, !!(ya.oyun || (ya.rekor || {}).nesil), !!yu.pop, !!ka.oyun || !!kaR.enKalabalik, !!se.oyun];
  let once = true; return tam.map((x, i) => { const d = x ? 'tam' : basl[i] ? 'devam' : once ? 'sira' : 'kilit'; once = x; return d; });
}
const CSS = `
.oz{display:flex;flex-direction:column;gap:12px;margin:4px 0 18px}
.oz[hidden],.oz-ara[hidden],.klasik-h[hidden]{display:none!important}
.oz-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:6px 0 0;font-size:18px;font-weight:900;letter-spacing:-.01em}.oz-h small{font-size:12.5px;font-weight:700;color:var(--ink-soft)}.oz-h a{margin-left:auto;font-size:13px;font-weight:800;color:var(--accent);text-decoration:none;white-space:nowrap}
.oz-seri{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:thin}
.oz-adim{position:relative;flex:0 0 min(42%,190px);scroll-snap-align:start;border-radius:16px;overflow:hidden;background:var(--card);text-decoration:none;color:var(--ink);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 6px 18px rgba(15,23,42,.06);transition:transform .15s}
.oz-adim:active,.oz-buyuk:active{transform:scale(.98)}
.oz-adim img,.oz-buyuk img{display:block;width:100%;height:auto;aspect-ratio:560/294;object-fit:cover;background:var(--bg2)}
.oz-adim div{padding:8px 10px 10px}.oz-adim b{display:block;font-size:14px}.oz-adim span{display:block;font-size:11.5px;font-weight:700;color:var(--ink-soft);line-height:1.3;margin-top:2px}
.oz-adim i{position:absolute;left:8px;top:8px;font-style:normal;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:rgba(15,23,42,.72);color:#fff;font-size:12px;font-weight:900;display:grid;place-items:center}
.oz-adim em{position:absolute;right:7px;top:8px;font-style:normal;font-size:10.5px;font-weight:900;padding:3px 7px;border-radius:999px;background:rgba(15,23,42,.72);color:#fff}
.oz-adim.tam i,.oz-adim.tam em{background:#16a34a}.oz-adim.devam em,.oz-adim.sira em{background:var(--accent)}.oz-adim.devam{box-shadow:0 0 0 2px var(--accent),0 6px 18px rgba(15,23,42,.08)}
.oz-adim.kilit img{filter:grayscale(.7) brightness(.85)}.oz-adim.kilit div{opacity:.7}
.oz-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:9px}.oz-iki{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(min-width:700px){.oz-adim{flex:1 1 0;min-width:0}.oz-seri{overflow:visible}}
@media(max-width:699px){
.oz-seri{flex-direction:column;overflow:visible;gap:6px;padding:0;margin:0;position:relative}
.oz-seri::before{content:'';position:absolute;left:47px;top:20px;bottom:20px;width:3px;border-radius:2px;background:color-mix(in srgb,var(--accent) 35%,transparent)}
.oz-adim{flex:none;display:flex;align-items:center;gap:10px;padding:6px;border-radius:14px}
.oz-adim img{width:84px;flex:none;border-radius:10px;position:relative;z-index:1}
.oz-adim div{padding:0;flex:1;min-width:0}.oz-adim span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oz-adim i{left:12px;top:12px;z-index:2}
.oz-adim em{position:static;flex:none;margin-right:4px;align-self:center}
.oz-adim:not(:last-child)::after{display:none}}
.oz-seri::-webkit-scrollbar{height:6px}.oz-seri::-webkit-scrollbar-track{background:transparent}.oz-seri::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink-soft) 40%,transparent);border-radius:3px}.oz-seri{scrollbar-color:color-mix(in srgb,var(--ink-soft) 40%,transparent) transparent}
.oz-buyuk{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:var(--card);text-decoration:none;color:var(--ink);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 8px 22px rgba(15,23,42,.07);transition:transform .15s}
.oz-buyuk div{padding:9px 10px 11px;display:flex;flex-direction:column;gap:3px}.oz-buyuk b{font-size:15px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}.oz-buyuk b em{font-style:normal;margin-left:auto;font-size:11px;font-weight:900;padding:3px 8px;border-radius:999px;background:var(--accent-soft);color:var(--accent-ink,var(--accent))}.oz-buyuk b em.c{background:#fde68a;color:#92400e}
.oz-buyuk span{font-size:12px;font-weight:600;color:var(--ink-soft);line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.oz-son{display:flex;gap:7px;overflow-x:auto;padding:2px 2px 6px;margin:0 -2px;scrollbar-width:none}.oz-son::-webkit-scrollbar{display:none}
.oz-son a{flex:none;display:flex;align-items:center;gap:7px;padding:6px 12px 6px 6px;border-radius:999px;background:var(--card);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 4px 12px rgba(15,23,42,.05);text-decoration:none;color:var(--ink);font-weight:800;font-size:13px;white-space:nowrap}
.oz-son img{width:28px;height:28px;border-radius:9px}
.oz-ara{margin:2px 0 10px}.oz-ara .oz-izgara{margin-top:8px}
.klasik-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:14px 0 2px;font-size:18px;font-weight:900;letter-spacing:-.01em}.klasik-h small{font-size:12.5px;font-weight:700;color:var(--ink-soft)}
`;
const ad = x => en() ? x[2] : x[1], ac = x => en() ? x[4] : x[3];
const buyuk = (x, et) => `<a class="oz-buyuk" href="../${x[0]}.html" data-oz="${x[0]}"><img src="ozgun/${x[0]}.jpg" alt="" onerror="this.onerror=null;this.src='../og/${x[0]}.jpg'" loading="lazy" width="560" height="294"><div><b>${ad(x)}${x[6] === 'cocuk' ? `<em class="c">${t('👧 Çocuklar', '👧 Kids')}</em>` : `<em>${et || t('Özgün', 'Original')}</em>`}</b><span>${ac(x)}</span></div></a>`;
function sonCiz(el) {
  const G = window.GAMES || [], L = Son.liste().map(id => { if (id[0] === '@') { const x = OZ[id.slice(1)]; return x && `<a href="../${x[0]}.html" data-oz="${x[0]}"><img src="../logo/${x[0]}.svg" alt="" onerror="this.style.visibility='hidden'">${ad(x)}</a>`; }
    const g = G.find(y => y.id === id && !y.gizli); return g && `<a href="#o/${g.id}"><img src="logo/${g.id}.svg" alt="" onerror="this.style.visibility='hidden'">${g.title}</a>`; }).filter(Boolean).slice(0, 8);
  el.hidden = !L.length; el.innerHTML = L.length ? `<h2 class="oz-h" style="font-size:15px">🕘 ${t('Son oynadıkların', 'Recently played')}</h2><div class="oz-son">${L.join('')}</div>` : '';
}
function kur() {
  const hero = document.querySelector('#home .hero'), chips = document.getElementById('categoryChips'); if (!hero || !chips || document.getElementById('ozgun')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const son = document.createElement('section'); son.id = 'ozSon'; son.className = 'oz'; son.style.marginBottom = '0';
  const s = document.createElement('section'); s.className = 'oz'; s.id = 'ozgun';
  const ciz = () => {
    const D = seriDurum(), ET = { tam: t('✓ Bitti', '✓ Done'), devam: t('▶ Devam', '▶ Continue'), sira: t('Sıradaki', 'Up next'), kilit: '🔒' };
    s.innerHTML = `<h2 class="oz-h">✨ ${t('Sadece Oyun Bahçesi’nde', 'Only in the Game Garden')}<small>${t('erdevelop’un kendi oyunları', 'erdevelop’s own games')}</small></h2>
      <h2 class="oz-h" style="font-size:15px;margin-top:2px">🧬 ${t('Organizma serisi', 'The Organism series')}<small>${t('tek hücreden şehre, 5 bölüm', 'from a single cell to a city, 5 parts')} · ${D.filter(x => x === 'tam').length}/5 ${t('tamamlandı', 'completed')}</small><a href="../seri.html">${t('Yolculuğun ›', 'Your journey ›')}</a></h2>
      <div class="oz-seri">${SERI.map((x, i) => `<a class="oz-adim ${D[i]}" href="../${x[0]}.html" data-oz="${x[0]}"><img src="ozgun/${x[0]}.jpg" alt="" onerror="this.onerror=null;this.src='../og/${x[0]}.jpg'" loading="lazy" width="560" height="294"><i>${D[i] === 'tam' ? '✓' : i + 1}</i><div><b>${ad(x)}</b><span>${ac(x)}</span></div><em>${ET[D[i]]}</em></a>`).join('')}</div>
      <h2 class="oz-h" style="font-size:15px;margin-top:4px">👑 ${t('Küçük Krallık evreni', 'The Little Kingdom world')}<small>${t('strateji ve kart savaşı', 'strategy and card battles')}</small></h2>
      <div class="oz-izgara oz-iki">${KRALLIK.map(x => buyuk(x)).join('')}</div>
      <h2 class="oz-h" style="font-size:15px;margin-top:4px">🎮 ${t('Diğer özgün oyunlar', 'More originals')}</h2>
      <div class="oz-izgara">${DIGER.map(x => buyuk(x)).join('')}</div>`;
    sonCiz(son); if (araKutu && araKutu.value.trim()) { s.hidden = true; son.hidden = true; }
  };
  const araKutu = document.getElementById('search');
  hero.after(son); son.after(s); ciz();
  const h = document.createElement('h2'); h.className = 'klasik-h'; h.id = 'klasikH';
  const n = (window.GAMES || []).filter(g => !g.gizli && !g.sayfa).length;
  h.innerHTML = `🎲 ${t('Klasikler', 'Classics')}<small>${n} ${t('oyun · tavla, okey, sudoku, solitaire ve daha fazlası', 'games · backgammon, okey, sudoku, solitaire and more')}</small>`;
  chips.parentNode.insertBefore(h, chips);
  /* özgün sayfaya gidince son oynananlara yaz */
  document.addEventListener('click', e => { const a = e.target.closest('[data-oz]'); if (a) Son.ekle('@' + a.dataset.oz); }, true);
  /* arama: vitrini gizle, eşleşen özgün oyunları göster */
  const araEl = document.createElement('section'); araEl.className = 'oz-ara'; araEl.hidden = true; s.after(araEl);
  const norm = x => x.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (araKutu) araKutu.addEventListener('input', () => { const q = norm(araKutu.value.trim()), bos = !q; s.hidden = !bos; son.hidden = !bos || !son.innerHTML; h.hidden = !bos;
    const M = bos ? [] : SERI.concat(KRALLIK, DIGER).filter(x => norm([x[1], x[2], x[3], x[4], x[5]].join(' ')).includes(q));
    araEl.hidden = !M.length; araEl.innerHTML = M.length ? `<h2 class="oz-h" style="font-size:15px">✨ ${t('Özgün oyunlarda', 'In original games')}</h2><div class="oz-izgara">${M.map(x => buyuk(x, SERI.includes(x) ? '🧬 ' + t('Seri', 'Series') : '')).join('')}</div>` : ''; });
  /* başka sayfadan dönünce ilerlemeyi ve son oynananları tazele */
  addEventListener('pageshow', e => { if (e.persisted) ciz(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ciz(); });
  const home = document.getElementById('home'); if (home) new MutationObserver(() => { if (!home.hidden) ciz(); }).observe(home, { attributes: true, attributeFilter: ['hidden'] });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
