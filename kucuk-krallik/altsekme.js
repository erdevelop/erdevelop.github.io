/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Alt sekmeler ve sadeleştirme (17.18)
   · Uzun sekmeler (Lord, Görevler, Savaş, Komutan, Arena) üstlerindeki küçük düğmelerle bölünür: aynı anda yalnız seçili
     bölümün kartları görünür. Hiçbir öğe taşınmaz; öbür bölümlerin öğeleri yalnız gizlenir (atGizli), kimlikler aynen durur.
     Bir öğenin bölümü: önce kimliği (id), sonra başlığının data-bk / data-sec değeri; başlıksız öğe üstündeki başlığın bölümünde.
     "duz" başlıkları (Lord > Hanedan) açılır-kapanır olmaktan çıkar, içindeki kartlar tek tek bölümlere dağılır.
     Koddan gizli bölümdeki bir öğeye gidilirse (scrollIntoView, nkAc) bölüm kendiliğinden açılır: atAc.
     Rehber parmağı gizli bölümdeki bir öğeyi gösterecekse bölüm düğmesini gösterir: atHedef (gezinme.js > kkGezHedef).
     Yeni kart eklenirse ALTS'ye de eklenmeli; listede olmayan kart üstündeki başlığın bölümünde görünür.
   · Uzun açıklama yazıları iki satıra kısalır, dokununca açılır (atKisa).
   · Lonca sekmesi: loncasızken "katılınca açılır" kartları tek özet kartta toplanır. */

const ALTS = {
  l: {
    ad: [['lord', 'Güç', 'Power', '🛡️'], ['han', 'Hanedan', 'Dynasty', '🌳'], ['binek', 'Binek', 'Mounts', '🐎'], ['kale', 'Kale', 'Castle', '🏰'], ['tac', 'Taç', 'Crown', '👑']],
    bk: { lordguc: 'lord', askerguc: 'lord', yetenek: 'lord', hanedan: 'han', harika: 'kale', tacyolu: 'tac', tacagaci: 'tac', valhalla: 'tac' },
    id: { frkv: 'lord', ferv: 'han', asnv: 'han', hanv: 'han', bnv: 'binek', byrsv: 'binek', klv: 'kale', muzv: 'kale' }, duz: ['hanedan']
  },
  g: {
    ad: [['gun', 'Günlük', 'Daily', '📅'], ['gorev', 'Ana görevler', 'Main quests', '📜'], ['sezon', 'Sezon', 'Season', '🏆'], ['bas', 'Başarımlar', 'Achievements', '🏅']],
    bk: { gorev: 'gun', cark: 'gun', gorevler: 'gorev', zincir: 'gorev', sezon: 'sezon', basarim: 'bas' }, id: { rtH: 'gun', tsrv: 'gun', rtK: 'gun', adwrap: '*' }
  },
  s: {
    ad: [['hedef', 'Hedefler', 'Targets', '🎯'], ['sefer', 'Seferler', 'Expeditions', '🚩']],
    bk: { savas: 'hedef', hedefsec: 'hedef' }, id: { seferv: '*', dstv: 'sefer', esv: 'sefer', thv: 'sefer', lmnv: 'sefer', hydv: 'sefer', zrlv: 'hedef', kulv: 'sefer', zndv: 'sefer', dcv: 'sefer', kyolv: 'sefer', hedefv: 'hedef', svkBas: 'hedef', gecev: 'hedef', kkAcemiNot: 'hedef', raporv: 'hedef', rep: 'hedef' }
  },
  h: { ad: [['kom', 'Kale komutanı', 'Castle', '🏰'], ['kart', 'Kartlar', 'Cards', '🃏']], bk: { komutan: 'kom', komutankart: 'kart', kahraman: 'kom' } },
  a: { ad: [['arena', 'Maçlar', 'Matches', '⚔️'], ['trn', 'Turnuva', 'Tournament', '🏟️'], ['sira', 'Sıralama', 'Rankings', '📊']], bk: { arena: 'arena', rakip: 'sira' }, id: { trnv: 'trn' }, sec: { 'Skor tablosu (online)': 'sira' } }
};
var atSecili = {}, atAcikYazi = {};

function atPane(t) { return document.getElementById('p-' + t); }
function atDolu(e) {
  if (e.tagName === 'H2' || e.classList.contains('hide')) return false;
  if (e.classList.contains('accw')) { const h = e.previousElementSibling; return !!e.children.length && !(h && h.classList.contains('hide')); } // kapalı (katlanmış) bölüm de içerik sayılır
  return e.style.display !== 'none' && !!(e.children.length || e.textContent.trim());
}
// bölmenin öğelerini bölümlere ayır (data-at) ve seçili olmayanları gizle
function atCiz(t) {
  const K = ALTS[t], p = atPane(t); if (!K || !p) return;
  let cub = p.querySelector(':scope > .atSek');
  if (!cub) {
    cub = document.createElement('div'); cub.className = 'atSek'; cub.setAttribute('role', 'tablist');
    cub.innerHTML = K.ad.map(function (a) { return '<button type="button" class="atb" role="tab" data-at-sec="' + a[0] + '"><span class="ati" aria-hidden="true">' + (a[3] || '') + '</span><span class="atl">' + kkL(a[1], a[2]) + '</span></button>'; }).join('');
    p.insertBefore(cub, p.firstChild);
    cub.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('.atb'); if (!b) return; try { sfx('tap'); } catch (x) { } atSec(t, b.dataset.atSec, true); });
  } else if (p.firstElementChild !== cub) p.insertBefore(cub, p.firstChild);
  const ilk = K.ad[0][0], dolu = {}; let sim = ilk;
  const koy = function (e, k) { if (e.dataset.at !== k) e.dataset.at = k; if (k !== '*' && atDolu(e)) dolu[k] = 1; };
  Array.prototype.forEach.call(p.children, function (e) {
    if (e === cub) return;
    let k = e.id && K.id && K.id[e.id];
    if (e.tagName === 'H2') { const hk = (K.bk && K.bk[e.dataset.bk]) || (K.sec && K.sec[e.dataset.sec]); if (hk) sim = hk; if (!k) k = sim; }
    const onceki = e.previousElementSibling, duz = onceki && onceki.tagName === 'H2' && K.duz && K.duz.indexOf(onceki.dataset.bk) >= 0 && e.classList.contains('accw');
    if (e.tagName === 'H2' && K.duz && K.duz.indexOf(e.dataset.bk) >= 0) { e.classList.add('atDuzH'); e.dataset.at = '-'; return; }
    if (duz) { e.classList.add('atDuzW'); e.dataset.at = '*'; Array.prototype.forEach.call(e.children, function (c) { koy(c, (c.id && K.id && K.id[c.id]) || sim); }); return; }
    koy(e, k || sim);
  });
  // içeriği olmayan bölümün düğmesi gizlenir; tek bölüm kaldıysa düğme satırı da gizlenir
  const acik = K.ad.filter(function (a) { return dolu[a[0]]; }).map(function (a) { return a[0]; });
  let sec = atSecili[t]; if (!sec || acik.indexOf(sec) < 0) sec = acik[0] || ilk;
  atSecili[t] = sec;
  const tek = acik.length < 2;
  cub.classList.toggle('hide', tek);
  // kırmızı nokta: sekmenin noktası gizli bir bölümdeki bir işten geliyorsa o bölümün düğmesinde de görünür
  const nok = {};
  try { const tb = document.querySelector('#tabs .tab[data-t="' + t + '"]'); if (!tek && tb && tb.classList.contains('kknok') && typeof nkNeden === 'function') nkNeden(t).forEach(function (f) { const x = f(), u = x && x.closest && x.closest('[data-at]'); if (u && u.dataset.at !== '*' && u.dataset.at !== sec) nok[u.dataset.at] = 1; }); } catch (e) { }
  Array.prototype.forEach.call(cub.children, function (b) { const k = b.dataset.atSec; b.classList.toggle('hide', acik.indexOf(k) < 0); b.classList.toggle('on', k === sec); b.setAttribute('aria-selected', k === sec ? 'true' : 'false'); b.classList.toggle('nok', !!nok[k]); });
  p.querySelectorAll('[data-at]').forEach(function (e) { const k = e.dataset.at; e.classList.toggle('atGizli', !tek && k !== '*' && k !== '-' && k !== sec); });
}
function atSec(t, k, kaydir) {
  atSecili[t] = k; atCiz(t); if (typeof sktCiz === 'function') try { sktCiz(t); } catch (e) { } if (t === 's' && typeof svkCiz === 'function') try { svkCiz(); } catch (e) { }
  if (kaydir) { const p = atPane(t); if (p && typeof gezUstBoy === 'function' && p.getBoundingClientRect().top < gezUstBoy()) window.scrollTo(0, Math.max(0, p.getBoundingClientRect().top + window.scrollY - gezUstBoy() - 10)); }
}
// gizli bölümdeki bir öğe için bölümünü aç
function atAc(el) {
  try { if (typeof svkBul === 'function') svkBul(el); } catch (e) { } // 17.358: Hedefler'deki kutunun içindeki kart
  let ok = false;
  try {
    const q = el && el.closest && el.closest('.pane'); if (q && ALTS[q.id.slice(2)] && !el.closest('[data-at]')) atCiz(q.id.slice(2)); // sekme yeni açıldı: bölümler henüz ayrılmadıysa ayır
    const u = el && el.closest && el.closest('.atGizli'), p = u && u.closest('.pane'), t = p && p.id.slice(2);
    if (t && ALTS[t]) { atSec(t, u.dataset.at, false); ok = true; }
  } catch (e) { }
  try { if (typeof sktBul === 'function') sktBul(el); } catch (e) { } // 17.362: kutucuklu sayfalarda kartın kutusu (sayfakutu.js)
  return ok;
}
// rehber: gizli bölümdeki öğe yerine bölüm düğmesi (sekmesi açıksa)
function atHedef(el) {
  try {
    const u = el && el.closest && el.closest('.atGizli'); if (!u) return typeof sktHedef === 'function' ? sktHedef(el) : el;
    const p = u.closest('.pane'); if (!p || p.classList.contains('hide')) return el;
    return p.querySelector(':scope > .atSek .atb[data-at-sec="' + u.dataset.at + '"]') || el;
  } catch (e) { return el; }
}
function atHepsi() { const on = document.querySelector('#tabs .tab.on'); if (on && ALTS[on.dataset.t]) atCiz(on.dataset.t); }

// uzun açıklamalar: iki satır, dokununca tamamı
function atKisalt() {
  const p = document.querySelector('.pane:not(.hide)'); if (!p) return;
  p.querySelectorAll('p.eff').forEach(function (e) {
    if (e.querySelector('button,a,input,select')) { e.classList.remove('atKisa'); return; }
    const n = e.textContent.trim().length, anahtar = e.id || e.textContent.trim().slice(0, 40);
    const uzun = n > 150;
    e.classList.toggle('atUzun', uzun); e.classList.toggle('atKisa', uzun && !atAcikYazi[anahtar]);
  });
}
// Lonca: loncasızken tek özet kart
const ALTS_LONCA = [
  ['🎯', 'Haftalık lonca hedefi', 'Weekly guild goal', 'herkesin zaferleri aynı çubukta toplanır', 'everyone’s victories fill one bar'],
  ['🗿', 'Lonca canavarı', 'Guild monster', 'birlikte saldırıp ödül eşiklerini aşarsınız', 'attack together and pass reward thresholds'],
  ['🐎', 'Lonca kervanı', 'Guild caravan', 'üyelere kaynak gönderirsin', 'send resources to members'],
  ['🚩', 'Lonca bölgesi', 'Guild territory', 'bayraklar herkesin toplama hızını artırır', 'flags speed up everyone’s gathering'],
  ['⚔️', 'Lonca savaşı', 'Guild war', 'loncalar her hafta puan için yarışır', 'guilds race for points every week'],
  ['📚', 'Lonca araştırmaları', 'Guild research', 'bağışlarla ortak güçlendirmeler', 'shared boosts funded by donations'],
  ['🤝', 'Yardım ve sohbet', 'Help and chat', 'inşaatlara yardım, hazır mesajlar', 'help builds, quick messages']
];
function atLonca() {
  const p = atPane('n'); if (!p) return;
  let yok = false; try { yok = !kAyar.lonca; } catch (e) { }
  p.classList.toggle('lnYok', yok);
  let k = document.getElementById('lnOzet');
  if (!yok) { if (k) k.classList.add('hide'); return; }
  if (!k) {
    k = document.createElement('article'); k.className = 'card'; k.id = 'lnOzet';
    k.innerHTML = '<div class="top"><h3>' + kkL('Loncaya katılınca açılanlar', 'What a guild unlocks') + '</h3></div>' +
      ALTS_LONCA.map(function (r) { return '<div class="lnoz"><span class="lnoi">' + r[0] + '</span><span><b>' + kkL(r[1], r[2]) + '</b> <small>' + kkL(r[3], r[4]) + '</small></span></div>'; }).join('');
    const an = document.getElementById('loncav'); if (an && an.parentNode === p) an.after(k); else p.appendChild(k);
  }
  k.classList.remove('hide');
}

function atInit() {
  if (window._atKur) return; window._atKur = 1;
  const st = document.createElement('style');
  st.textContent =
        // alt sekme şeridi (17.32): ahşap çerçeveli ayrı şerit, simgeli ahşap düğmeler, seçili altın
    '.atSek{display:flex;gap:5px;margin:2px 0 14px;padding:5px;border-radius:14px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,0,0,.18));border:1.5px solid var(--frame,#8B6A44);box-shadow:inset 0 2px 6px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.06),0 4px 10px -6px rgba(0,0,0,.6)}.atSek::-webkit-scrollbar{display:none}' +
    'html body .atSek .atb{position:relative;flex:1 1 0;min-width:58px;min-height:50px;padding:5px 6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:10px;background:linear-gradient(180deg,var(--woodA,#6E5134),var(--woodB,#553C25))!important;color:#F1E8D8!important;border:1px solid var(--woodE,#2E2115)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 2px 0 rgba(0,0,0,.35)!important;text-shadow:0 1px 1px rgba(0,0,0,.55)!important;font-size:12.5px;font-weight:800;letter-spacing:.1px;text-transform:none;font-family:inherit;white-space:nowrap;transition:transform .08s,filter .15s}' +
    '@media (max-width:340px){html body .atSek .atb{min-width:0;padding:5px 2px 4px;font-size:11.5px}}' + // 17.184: 5 düğmeli satır 320 px'e sığsın
    'html body .atSek .atb .ati{font-size:18px;line-height:1.1;filter:saturate(.85)}html body .atSek .atb .atl{line-height:1.15;opacity:.92}' +
    'html body .atSek .atb:active{transform:translateY(1px);filter:brightness(1.1)}' +
    'html body .atSek .atb.on{background:linear-gradient(180deg,#F3D987,#D3AE55 55%,#B88D33)!important;color:#2A1C0C!important;border-color:#FBE7A6!important;text-shadow:0 1px 0 rgba(255,255,255,.4)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 0 0 2px rgba(211,174,85,.35),0 3px 8px rgba(0,0,0,.45)!important}' +
    'html body .atSek .atb.on .ati{filter:none}html body .atSek .atb.on .atl{opacity:1}' +
    '.atSek .atb.nok::after{content:"";position:absolute;top:3px;right:4px;width:9px;height:9px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 2px var(--woodE,#2E2115)}' +
    '.atGizli{display:none!important}.pane h2.atDuzH{display:none!important}.pane .accw.atDuzW{display:block!important}' +
    '.pane p.eff.atUzun{cursor:pointer}.pane p.eff.atKisa{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;position:relative;padding-right:18px}.pane p.eff.atKisa::after{content:"▾";position:absolute;right:2px;bottom:0;color:var(--mute);font-weight:800}' +
    // küçük yazılar en az 11 px
    '.pane .kmkn,.pane .kmkd,.pane .kmkrtk b,.pane .kmkrtk em,.pane .rtgk b,.pane .rtgk small,.pane .rtbar .hz,.pane .klk small,.pane small.bsure,#ustaP small,.pane .yok small,.pane small.szb{font-size:11px}.pane .eff small{font-size:11.5px}' +
    // Başla'dan önce sade ekran: yalnız köy sahnesi, karşılama yazısı ve Başla düğmesi
    'html.kkBaslaBek #kkMini,html.kkBaslaBek .clk,html.kkBaslaBek #kkSerit,html.kkBaslaBek .res,html.kkBaslaBek #haberv,html.kkBaslaBek #kkIs,html.kkBaslaBek .stage,html.kkBaslaBek #kkHedef{display:none!important}' +
    '#kkBasYazi{display:none;text-align:center;margin:14px 8px 12px}html.kkBaslaBek #kkBasYazi{display:block}#kkBasYazi b{display:block;font-size:20px;color:var(--ink);margin-bottom:4px}#kkBasYazi span{color:var(--mute);font-size:14px;line-height:1.4}' +
    'html.kkBaslaBek #kkBasla{min-height:52px;font-size:17px!important}html.kkBaslaBek main{padding-top:calc(env(safe-area-inset-top,0px) + 18px)}' +
    // lonca özeti
    '#p-n.lnYok #lhv,#p-n.lnYok #lcv,#p-n.lnYok #kvv,#p-n.lnYok #byrv,#p-n.lnYok #lsvv,#p-n.lnYok #lav,#p-n.lnYok #tyv{display:none!important}' +
    '.lnoz{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-top:1px solid var(--line);font-size:14px;line-height:1.35}.lnoz .lnoi{flex:none;width:22px;text-align:center}.lnoz small{color:var(--mute);font-size:12.5px}';
  document.head.appendChild(st);

  // gizli bölümdeki öğeye kaydırma ya da "nedenine git": önce bölümü aç
  try { const eski = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function () { try { atAc(this); } catch (e) { } return eski.apply(this, arguments); }; } catch (e) { }
  try { if (typeof nkAc === 'function') { const eskiAc = nkAc; window.nkAc = nkAc = function (el) { atAc(el); return eskiAc(el); }; } } catch (e) { }

  document.addEventListener('click', function (e) {
    const y = e.target.closest && e.target.closest('.pane p.eff.atUzun'); if (!y || (e.target.closest && e.target.closest('button,a'))) return;
    const anahtar = y.id || y.textContent.trim().slice(0, 40); atAcikYazi[anahtar] = !atAcikYazi[anahtar]; atKisalt();
  });
  { const tb = document.getElementById('tabs'); if (tb && !document.getElementById('kkBasYazi')) { const y = document.createElement('div'); y.id = 'kkBasYazi'; y.innerHTML = '<b>' + kkL('Köyün seni bekliyor', 'Your village awaits') + '</b><span>' + kkL('Başla’ya dokun; ilk adımlarda sana yol göstereceğim.', 'Tap Start; I will guide your first steps.') + '</span>'; tb.parentNode.insertBefore(y, tb); } }
  const tabs = document.getElementById('tabs');
  if (tabs) tabs.addEventListener('click', function () { setTimeout(function () { atHepsi(); atKisalt(); atLonca(); }, 0); });
  const tur = function () { try { atHepsi(); atKisalt(); atLonca(); } catch (e) { } };
  setInterval(tur, 1500); tur();
}
