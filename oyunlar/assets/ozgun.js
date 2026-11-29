/* Özgün oyunlar vitrini — yalnız erdevelop'ta olan, sitede kendi sayfasında duran oyunlar. Ana sayfada en üstte:
   "Tek Hücreden Krallığa" serisi (sırayla) ve diğer özgün oyunlar; altında "🎲 Klasikler" başlığıyla portal oyunları.
   Kartlar oyunun kendi sayfasına gider (../<sayfa>.html). Küçük görseller: oyunlar/ozgun/<sayfa>.jpg (og görsellerinden). */
(function () {
'use strict';
const en = () => !!(window.Dil && Dil.en), t = (tr, e) => en() ? e : tr;
const SERI = [
  ['organizma', 'Organizma', 'Organism', 'Tek hücre: ye, büyü, bölün', 'A single cell: eat, grow, split'],
  ['yaratik', 'Yaratık', 'Creature', 'Gövdeni genlerinden kur', 'Build your body from your genes'],
  ['yuva', 'Yuva', 'Nest', 'Karada yuvanı savun', 'Defend your nest on land'],
  ['kabile', 'Kabile', 'Tribe', 'Ateş, mızrak ve ilk köy', 'Fire, spears and the first village'],
  ['sehir', 'Şehir', 'City', 'Nehir vadisinde şehir devleti', 'A city-state in a river valley'],
  ['GameKingdom10', 'Küçük Krallık', 'Little Kingdom', 'Köyden krallığa strateji', 'From village to kingdom']
];
const DIGER = [
  ['kozmos', 'Kozmos', 'Kozmos', 'Uçsuz bucaksız uzayda gemini uçur: gezegenler, koloniler, korsanlar, galaksiler.', 'Fly your ship through a vast universe: planets, colonies, pirates and galaxies.'],
  ['derin-mavi', 'Derin Mavi', 'Deep Blue', 'Larvadan dev balığa: her gün besle, büyüt, arkadaşlarınla ortak akvaryumda yaşa.', 'From larva to giant fish: feed it daily and live in a shared aquarium with friends.'],
  ['mutfak', 'Mutfak', 'Kitchen', 'Kendi lokantanı işlet: yıka, doğra, pişir, servis et. 25 tarif.', 'Run your own restaurant: wash, chop, cook and serve. 25 recipes.'],
  ['krallik-kartlari', 'Krallık Kartları', 'Kingdom Cards', 'Küçük Krallık evreninde kart savaşı: 5 kahraman, 56 kart, çevrimiçi maç.', 'A card battler in the Little Kingdom world: 5 heroes, 56 cards, online matches.']
];
const CSS = `
.oz{display:flex;flex-direction:column;gap:12px;margin:4px 0 18px}
.oz-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:6px 0 0;font-size:18px;font-weight:900;letter-spacing:-.01em}.oz-h small{font-size:12.5px;font-weight:700;color:var(--ink-soft)}.oz-h a{margin-left:auto;font-size:13px;font-weight:800;color:var(--accent);text-decoration:none;white-space:nowrap}
.oz-seri{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:thin}
.oz-adim{position:relative;flex:0 0 min(42%,190px);scroll-snap-align:start;border-radius:16px;overflow:hidden;background:var(--card);text-decoration:none;color:var(--ink);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 6px 18px rgba(15,23,42,.06);transition:transform .15s}
.oz-adim:active,.oz-buyuk:active{transform:scale(.98)}
.oz-adim img,.oz-buyuk img{display:block;width:100%;height:auto;aspect-ratio:560/294;object-fit:cover;background:var(--bg2)}
.oz-adim div{padding:8px 10px 10px}.oz-adim b{display:block;font-size:14px}.oz-adim span{display:block;font-size:11.5px;font-weight:700;color:var(--ink-soft);line-height:1.3;margin-top:2px}
.oz-adim i{position:absolute;left:8px;top:8px;font-style:normal;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:rgba(15,23,42,.72);color:#fff;font-size:12px;font-weight:900;display:grid;place-items:center}
.oz-adim:not(:last-child)::after{content:'›';position:absolute;right:6px;top:22px;font-size:22px;font-weight:900;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.oz-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:9px}
.oz-buyuk{display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:var(--card);text-decoration:none;color:var(--ink);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 8px 22px rgba(15,23,42,.07);transition:transform .15s}
.oz-buyuk div{padding:10px 12px 12px;display:flex;flex-direction:column;gap:3px}.oz-buyuk b{font-size:16px;display:flex;align-items:center;gap:6px}.oz-buyuk b em{font-style:normal;margin-left:auto;font-size:11px;font-weight:900;padding:3px 8px;border-radius:999px;background:var(--accent-soft);color:var(--accent-ink,var(--accent))}
.oz-buyuk span{font-size:12px;font-weight:600;color:var(--ink-soft);line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.oz-buyuk div{padding:9px 10px 11px!important}.oz-buyuk b{font-size:15px!important;flex-wrap:wrap}
.klasik-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;margin:14px 0 2px;font-size:18px;font-weight:900;letter-spacing:-.01em}.klasik-h small{font-size:12.5px;font-weight:700;color:var(--ink-soft)}
`;
function kur() {
  const hero = document.querySelector('#home .hero'), chips = document.getElementById('categoryChips'); if (!hero || !chips || document.getElementById('ozgun')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const s = document.createElement('section'); s.className = 'oz'; s.id = 'ozgun';
  const a = (id, x) => `href="../${id}.html"`, ad = x => en() ? x[2] : x[1];
  s.innerHTML = `<h2 class="oz-h">✨ ${t('Sadece Oyun Bahçesi’nde', 'Only in the Game Garden')}<small>${t('erdevelop’un kendi oyunları', 'erdevelop’s own games')}</small></h2>
    <h2 class="oz-h" style="font-size:15px;margin-top:2px">🧬 ${t('Tek Hücreden Krallığa', 'From a Single Cell to a Kingdom')}<small>${t('6 oyunluk seri', '6-game series')}</small><a href="../seri.html">${t('Yolculuğun ›', 'Your journey ›')}</a></h2>
    <div class="oz-seri">${SERI.map((x, i) => `<a class="oz-adim" ${a(x[0])}><img src="ozgun/${x[0]}.jpg" alt="" loading="lazy" width="560" height="294"><i>${i + 1}</i><div><b>${ad(x)}</b><span>${en() ? x[4] : x[3]}</span></div></a>`).join('')}</div>
    <div class="oz-izgara">${DIGER.map(x => `<a class="oz-buyuk" ${a(x[0])}><img src="ozgun/${x[0]}.jpg" alt="" loading="lazy" width="560" height="294"><div><b>${ad(x)}<em>${t('Özgün', 'Original')}</em></b><span>${en() ? x[4] : x[3]}</span></div></a>`).join('')}</div>`;
  hero.after(s);
  const h = document.createElement('h2'); h.className = 'klasik-h'; h.id = 'klasikH';
  const n = (window.GAMES || []).filter(g => !g.gizli && !g.sayfa).length;
  h.innerHTML = `🎲 ${t('Klasikler', 'Classics')}<small>${n} ${t('oyun · tavla, okey, sudoku, solitaire ve daha fazlası', 'games · backgammon, okey, sudoku, solitaire and more')}</small>`;
  chips.parentNode.insertBefore(h, chips);
  /* arama yapılırken vitrini gizle */
  const ara = document.getElementById('search'); if (ara) ara.addEventListener('input', () => { const bos = !ara.value.trim(); s.hidden = !bos; h.hidden = !bos; });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
