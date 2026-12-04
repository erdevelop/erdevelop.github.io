/* ================= keşif: gezegen özellikleri, galaksi tipleri, derin tarama, derin uzay nesneleri ================= */
Object.assign(KOD_KAT, { ozl: ['🌟 Gezegen özellikleri', '🌟 Planet features'], gok: ['🌌 Derin uzay', '🌌 Deep space'], gal: ['🌀 Galaksi tipleri', '🌀 Galaxy types'] });
const NDR = [null, { ad: ['Yaygın', 'Common'], c: '#BFD7FF', od: 300, b: 2 }, { ad: ['Nadir', 'Rare'], c: '#7FE3FF', od: 1500, b: 8 }, { ad: ['Çok nadir', 'Very rare'], c: '#C39BFF', od: 5000, b: 20 }, { ad: ['Efsanevi', 'Legendary'], c: '#FFC857', od: 20000, b: 60 }];
const KAYA_T = ['kaya', 'col', 'buz', 'lav', 'okyanus', 'orman', 'zehir'];
const OZL = {
  firtina: { n: 1, e: '⚡', tip: ['gaz', 'buzdevi', 'zehir', 'okyanus'], ad: ['Şimşek fırtınaları', 'Lightning storms'], ne: ['Atmosferi durmadan şimşekle yanıp sönen dünyalar. Uzaktan bakınca gezegen göz kırpıyor gibi görünür.', 'Worlds whose skies never stop flashing. From afar the planet seems to wink.'] },
  aurora: { n: 1, e: '🌈', tip: ['buz', 'buzdevi', 'okyanus', 'orman'], ad: ['Kutup ışıkları', 'Auroras'], ne: ['Güçlü manyetik alan, yıldız rüzgârını kutuplarda yeşil ve mor perdelere çeviriyor.', 'A strong magnetic field turns the stellar wind into green and violet curtains at the poles.'] },
  krater: { n: 1, e: '🕳', tip: ['kaya', 'col', 'buz', 'lav'], ad: ['Dev krater', 'Giant crater'], ne: ['Gezegenin yüzünde, bir zamanlar onu neredeyse ikiye bölen çarpışmanın izi duruyor.', 'The scar of an impact that nearly split the planet in two.'] },
  kanyon: { n: 1, e: '🏞', tip: ['kaya', 'col', 'lav'], ad: ['Dev kanyon', 'Great canyon'], ne: ['Binlerce kilometre uzanan bir yarık; dibinde eski bir nehrin izleri var.', 'A rift thousands of kilometres long, with traces of an ancient river at the bottom.'] },
  sis: { n: 1, e: '🌫', tip: ['okyanus', 'orman', 'zehir'], ad: ['Sonsuz sis', 'Endless fog'], ne: ['Yüzeyi hiç görünmeyen, sisle örtülü dünyalar. İnen pilotlar burnunun ucunu göremez.', 'Fog-wrapped worlds whose surface is never seen. Landing pilots cannot see their own nose.'] },
  gayzer: { n: 1, e: '♨', tip: ['buz', 'lav', 'col'], ad: ['Gayzer tarlaları', 'Geyser fields'], ne: ['Yüzeyden uzaya kadar fışkıran buhar sütunları. Bazıları yörüngedeki gemilere kadar ulaşır.', 'Steam columns shooting from the surface into space. Some reach ships in orbit.'] },
  toz: { n: 1, e: '🌪', tip: ['col', 'kaya'], ad: ['Gezegen boyu toz fırtınası', 'Planet-wide dust storm'], ne: ['Aylarca dinmeyen bir fırtına bütün gezegeni turuncu bir örtüyle sarıyor.', 'A storm that rages for months wraps the whole planet in an orange shroud.'] },
  goz: { n: 1, e: '👁', tip: ['gaz', 'buzdevi'], ad: ['Dev fırtına gözü', 'Great storm eye'], ne: ['Yüzyıllardır dönen, birkaç gezegen sığacak büyüklükte bir kasırga.', 'A hurricane spinning for centuries, big enough to swallow several planets.'] },
  kristal: { n: 2, e: '💎', tip: ['kaya', 'buz', 'col'], ad: ['Kristal yüzey', 'Crystal surface'], ne: ['Yüzey dev kristallerle kaplı; yıldız ışığını bin renge bölerek parıldıyor.', 'The surface is covered with giant crystals that split starlight into a thousand colours.'] },
  adalar: { n: 2, e: '🏝', tip: ['okyanus'], ad: ['Yüzen adalar', 'Floating islands'], ne: ['Hafif bir gaz sayesinde havada süzülen ormanlık adalar.', 'Forested islands drifting in the air, lifted by a light gas.'] },
  ikiz: { n: 2, e: '🪐', tip: KAYA_T, ad: ['İkiz gezegen', 'Twin planet'], ne: ['Birbirinin etrafında dönen iki eş gezegen. Gelgitleri her iki dünyayı da şekillendiriyor.', 'Two sibling planets circling each other; their tides shape both worlds.'] },
  biyolum: { n: 2, e: '✨', tip: ['okyanus', 'orman', 'zehir'], ad: ['Işıldayan geceler', 'Glowing nights'], ne: ['Gece tarafında milyarlarca canlı mavi ışık saçıyor; gezegen karanlıkta parlıyor.', 'On the night side billions of creatures glow blue; the planet shines in the dark.'] },
  volkan: { n: 2, e: '🌋', tip: ['lav', 'kaya'], ad: ['Süper volkan', 'Supervolcano'], ne: ['Uzaydan görülebilen dev bir volkan; dumanı atmosferin üstüne taşıyor.', 'A giant volcano visible from space; its plume rises above the atmosphere.'] },
  halka2: { n: 2, e: '💍', tip: ['kaya', 'buz', 'col', 'orman', 'okyanus'], ad: ['Taş gezegende halka', 'Ring on a rocky world'], ne: ['Halkalar genelde gaz devlerine aittir; bu gezegen parçalanmış bir uydusunu halka olarak taşıyor.', 'Rings usually belong to giants; this world wears a shattered moon as a ring.'] },
  tuz: { n: 2, e: '🧂', tip: ['col'], ad: ['Tuz ovaları', 'Salt flats'], ne: ['Kurumuş bir denizin bıraktığı, ufka kadar uzanan beyaz ovalar.', 'Blinding white plains left by a dried-up sea, stretching to the horizon.'] },
  yanki: { n: 2, e: '📻', tip: null, ad: ['Şarkı söyleyen gezegen', 'Singing planet'], ne: ['Yüzeydeki kristaller yıldız ışığıyla titreşip radyo dalgaları yayıyor; telsizden bir melodi duyuluyor.', 'Surface crystals vibrate in starlight and broadcast radio waves; a melody plays on your radio.'] },
  mercan: { n: 3, e: '🪸', tip: ['okyanus'], ad: ['Gezegen boyu mercan resifi', 'Planet-wide coral reef'], ne: ['Okyanusun tamamı tek bir canlı resif; uzaydan pembe damarlar halinde görünüyor.', 'The whole ocean is a single living reef, visible from space as pink veins.'] },
  yarik: { n: 3, e: '💔', tip: ['kaya', 'lav'], ad: ['Yarılmış gezegen', 'Cracked world'], ne: ['Bir çarpışma gezegeni ortasından yarmış; çatlaktan erimiş çekirdek parlıyor.', 'An impact split the planet; molten core glows through the crack.'] },
  metal: { n: 3, e: '🔩', tip: ['kaya'], ad: ['Çıplak metal çekirdek', 'Bare metal core'], ne: ['Kabuğunu kaybetmiş bir gezegenin demir-nikel çekirdeği; ayna gibi parlıyor.', 'The iron-nickel core of a planet that lost its crust; it shines like a mirror.'] },
  agac: { n: 3, e: '🌲', tip: ['orman'], ad: ['Gökdelen ağaçlar', 'Skyscraper trees'], ne: ['Ağaçları atmosferin dışına kadar uzanıyor; tepeleri uzaydan görülebiliyor.', 'Its trees reach beyond the atmosphere; their crowns can be seen from space.'] },
  cam: { n: 3, e: '🪞', tip: ['col'], ad: ['Cam çöl', 'Glass desert'], ne: ['Sayısız yıldırım kumu cama çevirmiş; gezegen yıldız ışığını ayna gibi yansıtıyor.', 'Countless lightning strikes turned the sand to glass; the planet mirrors the starlight.'] },
  kalp: { n: 4, e: '💗', tip: ['orman', 'okyanus'], ad: ['Atan kalp', 'Beating heart'], ne: ['Bütün gezegen yavaşça, düzenli bir ritimle parlayıp sönüyor. Bilim insanları bunun tek bir dev canlı olduğunu düşünüyor.', 'The whole planet glows and fades in a slow, steady rhythm. Scientists think it is a single giant organism.'] },
  yapay: { n: 4, e: '🛸', tip: null, ad: ['Yapay gezegen', 'Artificial planet'], ne: ['Yüzeyinin altında altıgen plakalar var. Bu gezegen doğmamış, inşa edilmiş.', 'Hexagonal plates lie beneath the surface. This planet was not born; it was built.'] },
  golge: { n: 4, e: '🌑', tip: null, ad: ['Gölge gezegen', 'Shadow planet'], ne: ['Üstüne düşen ışığın neredeyse tamamını yutuyor. Etrafında yıldızlar hafifçe bükülüyor.', 'It swallows almost all the light that falls on it. Stars bend slightly around it.'] },
  donmus: { n: 3, e: '⏸', tip: ['okyanus', 'buz'], ad: ['Donmuş dalga', 'Frozen wave'], ne: ['Okyanus bir anda donmuş; kilometrelerce yükseklikteki dalgalar havada asılı kalmış.', 'The ocean froze in an instant; waves kilometres high hang in the air.'] },
};
for (const k in OZL) { const o = OZL[k]; KODX['o:' + k] = ['ozl', o.e, o.ad, o.ne, [`${NDR[o.n].ad[0]} · ` + (o.tip ? o.tip.map(x => PT[x].ad[0]).join(', ') : 'her tür gezegen'), `${NDR[o.n].ad[1]} · ` + (o.tip ? o.tip.map(x => PT[x].ad[1]).join(', ') : 'any planet')]]; }

/* ---- galaksi tipleri ---- */
const GTUR = {
  sarmal: { e: '🌀', ad: ['Sarmal galaksi', 'Spiral galaxy'], ne: ['Kolları boyunca yeni yıldızların doğduğu, dengeli galaksiler. Samanyolu da bunlardan biri.', 'Balanced galaxies where new stars are born along the arms. The Milky Way is one of them.'], et: ['dengeli', 'balanced'], m: {} },
  eliptik: { e: '🥚', ad: ['Eliptik galaksi', 'Elliptical galaxy'], ne: ['Yaşlı yıldızlarla dolu, sakin bir yumurta biçimi. Burada sıradan şeyler azdır ama efsaneviler daha sık görülür.', 'A calm egg of old stars. Ordinary things are rarer here, but legends turn up more often.'], et: ['efsanevi özellik ×2', 'legendary features ×2'], m: { oz: 0.8, ef: 2 } },
  carpisan: { e: '💥', ad: ['Çarpışan galaksiler', 'Colliding galaxies'], ne: ['İki galaksi birbirinin içinden geçiyor. Kaos garip olayları ve tuhaf dünyaları besliyor.', 'Two galaxies pass through each other. The chaos feeds strange events and odd worlds.'], et: ['garip olay ×2, derin uzay ×1.5', 'strange events ×2, deep space ×1.5'], m: { oz: 1.3, dc: 1.5, gar: 2 } },
  cuce: { e: '🔹', ad: ['Cüce galaksi', 'Dwarf galaxy'], ne: ['Küçük ve sessiz. Kayıp uygarlıkların izleri burada iyi korunmuş.', 'Small and quiet. Traces of lost civilisations are well preserved here.'], et: ['kalıntı parçası ×2', 'relic fragments ×2'], m: { dc: 0.8, ark: 2 } },
  halkali: { e: '⭕', ad: ['Halkalı galaksi', 'Ring galaxy'], ne: ['Bir çarpışmanın dalgası yıldızları dev bir halkaya dizmiş. Halka boyunca derin uzay nesneleri toplanıyor.', 'A collision wave lined the stars up in a giant ring. Deep-space objects gather along it.'], et: ['derin uzay ×1.8', 'deep space ×1.8'], m: { dc: 1.8 } },
  duzensiz: { e: '☁', ad: ['Düzensiz galaksi', 'Irregular galaxy'], ne: ['Belli bir biçimi yok; kurallar da yok. Gezegenleri her yerden daha tuhaf.', 'It has no clear shape and no rules. Its planets are stranger than anywhere else.'], et: ['gezegen özelliği ×1.6', 'planet features ×1.6'], m: { oz: 1.6 } },
  patlama: { e: '🎆', ad: ['Yıldız patlaması galaksisi', 'Starburst galaxy'], ne: ['Normalin yüz katı hızla yıldız doğuruyor. Fidanlıklar, kuasarlar ve ışık her yerde.', 'Forming stars a hundred times faster than normal. Nurseries, quasars and light everywhere.'], et: ['derin uzay ×2.2', 'deep space ×2.2'], m: { oz: 1.2, dc: 2.2 } },
};
for (const k in GTUR) { const o = GTUR[k]; KODX['gt:' + k] = ['gal', o.e, o.ad, [o.ne[0] + ' (' + o.et[0] + ')', o.ne[1] + ' (' + o.et[1] + ')'], ['Bu tipte bir galaksiye gir', 'Enter a galaxy of this type']]; }
function gTur(g) {
  if (!g) return 'sarmal'; if (g.gTur) return g.gTur; if (g.gx === 0 && g.gy === 0) return (g.gTur = 'sarmal'); if (g.tip === 'eliptik') return (g.gTur = 'eliptik');
  const r = rng(g.seed ^ 0x5151)(); return (g.gTur = r < 0.13 ? 'carpisan' : r < 0.25 ? 'cuce' : r < 0.36 ? 'halkali' : r < 0.49 ? 'duzensiz' : r < 0.58 ? 'patlama' : 'sarmal');
}
const gTurS = (sx, sy) => gTur(galaksi(Math.round(sx / GH), Math.round(sy / GH)));
const gMod = (sx, sy, k) => { const m = GTUR[gTurS(sx, sy)].m[k]; return m == null ? 1 : m; };

/* ---- gezegen özellikleri ---- */
const OZ_SANS = [0, 0.07, 0.014, 0.0035, 0.0009];
function gezOzl(p) {
  if (p._oz) return p._oz; const r = rng(p.seed ^ 0x0221), sx = p.s.t.sx, sy = p.s.t.sy, mo = gMod(sx, sy, 'oz'), me = gMod(sx, sy, 'ef'), L2 = [];
  for (const k in OZL) { const o = OZL[k], q = r(); if (o.tip && !o.tip.includes(p.tip)) continue; if (L2.length < 3 && q < OZ_SANS[o.n] * mo * (o.n === 4 ? me : 1)) L2.push(k); }
  if (p.halka) { const i = L2.indexOf('halka2'); if (i >= 0) L2.splice(i, 1); }
  return (p._oz = L2);
}
const ozlS = () => ST.ozlS && typeof ST.ozlS === 'object' && !Array.isArray(ST.ozlS) ? ST.ozlS : (ST.ozlS = {});
const ilkL = () => Array.isArray(ST.ilkB) ? ST.ilkB : (ST.ilkB = []);
function ilkDene(anah, ad) {   // evrende bu türü ilk bulan sen misin?
  try { AG.ilkKesif(anah).then(f => { if (!f) return; const I = ilkL(); if (!I.includes(anah)) I.push(anah); setTimeout(() => { duyur('🥇 ' + T('Evrende bunu ilk bulan sensin!', 'You are the first in the universe to find this!'), 'galaksi', ad + T(' · adın kodekste kalacak', ' · your name stays in the codex')); SES.galaksi(); }, 2600); kaydet(); }).catch(() => { }); } catch (e) { }
}
function ozlBul(p) {
  const L2 = gezOzl(p); if (!L2.length) return; const S = ozlS(); let en = 0;
  for (const k of L2) { const o = OZL[k], N = NDR[o.n], ilk = !S[k]; S[k] = (S[k] || 0) + 1; en = Math.max(en, o.n);
    const od = ilk ? N.od : Math.round(N.od * 0.15), b = ilk ? N.b : Math.ceil(N.b / 5); kazan(od, 'kesif'); bilimEkle(b);
    setTimeout(() => { duyur((o.n >= 2 ? '🌟 ' + L(N.ad) + T(' keşif: ', ' find: ') : o.e + ' ') + '<b>' + L(o.ad) + '</b>', o.n >= 3 ? 'galaksi' : 'kesif', esc(p.ad) + ` · +${SAYI(od)} 💰 · 🔬 +${b}` + (ilk ? T(' · ilk kez!', ' · first time!') : '')); if (o.n >= 2) SES.galaksi(); }, 1300 + L2.indexOf(k) * 1600);
    if (ilk) { kodAc('o:' + k); if (o.n >= 2) defter(`${o.e} ${o.ad[0]} buldum: ${p.ad}.`, `${o.e} I found a ${o.ad[1].toLowerCase()}: ${p.ad}.`); if (o.n >= 2) ilkDene('o_' + k, o.e + ' ' + L(o.ad)); }
  }
}

/* ---- gezegen özelliklerinin çizimi ---- */
function ozlCiz(p, t, X, Y, sr, lx, ly) {
  const L2 = gezOzl(p); if (sr < 3.5) return; const tr = TARA && TARA.p === p;
  if (!L2.length && !tr) return; const c = ctx, sd = p.seed, tt = performance.now() / 1000;
  c.save();
  for (const k of L2) {
    const r = rng(sd ^ h32(k.length, k.charCodeAt(0), 7));
    if (k === 'ikiz') { const a = tt * 0.25 + r() * TAU, d = sr * 2.3, x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d * 0.45; c.fillStyle = p.P.c; c.beginPath(); c.arc(x, y, sr * 0.42, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x - lx * sr * 0.12, y - ly * sr * 0.12, sr * 0.42, 0, TAU); c.fill(); continue; }
    if (k === 'halka2') { c.strokeStyle = 'rgba(210,200,185,.55)'; c.lineWidth = Math.max(1, sr * 0.08); c.beginPath(); c.ellipse(X, Y, sr * 1.75, sr * 0.42, 0.35, 0, TAU); c.stroke(); continue; }
    if (k === 'yanki') { for (let i = 0; i < 3; i++) { const f = (tt * 0.4 + i / 3) % 1; c.strokeStyle = `rgba(160,220,255,${(0.35 * (1 - f)).toFixed(2)})`; c.lineWidth = 1.2; c.beginPath(); c.arc(X, Y, sr * (1.1 + f * 1.6), 0, TAU); c.stroke(); } continue; }
    if (k === 'golge') { const g = c.createRadialGradient(X, Y, sr * 0.9, X, Y, sr * 2.2); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, sr * 2.2, 0, TAU); c.fill(); c.fillStyle = 'rgba(5,5,12,.82)'; c.beginPath(); c.arc(X, Y, sr, 0, TAU); c.fill(); continue; }
    if (k === 'kalp') { const v = 0.5 + 0.5 * Math.sin(tt * 2.4); const g = c.createRadialGradient(X, Y, sr * 0.6, X, Y, sr * 1.9); g.addColorStop(0, `rgba(255,110,170,${(0.15 + 0.35 * v).toFixed(2)})`); g.addColorStop(1, 'rgba(255,110,170,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(X, Y, sr * 1.9, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over'; continue; }
    if (k === 'agac') { c.strokeStyle = 'rgba(40,110,60,.9)'; c.lineWidth = Math.max(1, sr * 0.04); for (let i = 0; i < 14; i++) { const a = r() * TAU, h = sr * (0.08 + r() * 0.14); c.beginPath(); c.moveTo(X + Math.cos(a) * sr, Y + Math.sin(a) * sr); c.lineTo(X + Math.cos(a) * (sr + h), Y + Math.sin(a) * (sr + h)); c.stroke(); } continue; }
    if (k === 'gayzer') { c.strokeStyle = 'rgba(235,245,255,.6)'; c.lineWidth = Math.max(1, sr * 0.035); for (let i = 0; i < 4; i++) { const a = r() * TAU, f = (tt * 0.7 + r()) % 1, h = sr * (0.1 + f * 0.35); c.globalAlpha = 1 - f; c.beginPath(); c.moveTo(X + Math.cos(a) * sr, Y + Math.sin(a) * sr); c.lineTo(X + Math.cos(a) * (sr + h), Y + Math.sin(a) * (sr + h)); c.stroke(); } c.globalAlpha = 1; continue; }
    if (k === 'volkan') { const a = r() * TAU, x = X + Math.cos(a) * sr * 0.98, y = Y + Math.sin(a) * sr * 0.98; c.fillStyle = 'rgba(120,110,105,.5)'; for (let i = 0; i < 5; i++) { const f = (tt * 0.25 + i / 5) % 1; c.globalAlpha = 0.6 * (1 - f); c.beginPath(); c.arc(x + Math.cos(a) * sr * f * 0.7, y + Math.sin(a) * sr * f * 0.7, sr * (0.08 + f * 0.2), 0, TAU); c.fill(); } c.globalAlpha = 1; }
    // yüzey katmanları: gezegen dairesine kırp
    c.save(); c.beginPath(); c.arc(X, Y, sr, 0, TAU); c.clip();
    if (k === 'firtina') { if (Math.sin(tt * 5.3 + sd % 97) > 0.86) { c.strokeStyle = 'rgba(220,235,255,.9)'; c.lineWidth = Math.max(1, sr * 0.03); c.beginPath(); let x = X + (r() - 0.5) * sr, y = Y - sr * 0.4; c.moveTo(x, y); for (let i = 0; i < 5; i++) { x += (Math.random() - 0.5) * sr * 0.3; y += sr * 0.16; c.lineTo(x, y); } c.stroke(); } }
    else if (k === 'aurora') { c.strokeStyle = `rgba(120,255,170,${(0.25 + 0.15 * Math.sin(tt * 1.7)).toFixed(2)})`; c.lineWidth = sr * 0.1; c.beginPath(); c.ellipse(X, Y - sr * 0.82, sr * 0.55, sr * 0.16, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(200,130,255,.18)'; c.beginPath(); c.ellipse(X, Y + sr * 0.84, sr * 0.5, sr * 0.14, 0, 0, TAU); c.stroke(); }
    else if (k === 'krater') { const x = X + (r() - 0.5) * sr, y = Y + (r() - 0.5) * sr, R0 = sr * 0.32; c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x, y, R0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = Math.max(1, sr * 0.03); c.beginPath(); c.arc(x, y, R0, 0, TAU); c.stroke(); }
    else if (k === 'kanyon') { c.strokeStyle = 'rgba(40,20,10,.45)'; c.lineWidth = Math.max(1, sr * 0.06); c.beginPath(); c.moveTo(X - sr, Y + (r() - 0.5) * sr); c.bezierCurveTo(X - sr * 0.3, Y + (r() - 0.5) * sr * 1.5, X + sr * 0.3, Y + (r() - 0.5) * sr * 1.5, X + sr, Y + (r() - 0.5) * sr); c.stroke(); }
    else if (k === 'sis') { c.fillStyle = 'rgba(235,240,245,.32)'; c.fillRect(X - sr, Y - sr, sr * 2, sr * 2); }
    else if (k === 'toz') { c.strokeStyle = 'rgba(230,150,80,.3)'; c.lineWidth = sr * 0.18; c.beginPath(); c.arc(X, Y, sr * 0.6, tt * 0.3, tt * 0.3 + 4); c.stroke(); }
    else if (k === 'goz') { c.save(); c.translate(X + sr * 0.2, Y + sr * 0.25); c.rotate(0.2); c.fillStyle = 'rgba(160,70,40,.45)'; c.beginPath(); c.ellipse(0, 0, sr * 0.28, sr * 0.14, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,220,190,.35)'; c.lineWidth = Math.max(1, sr * 0.03); c.beginPath(); c.ellipse(0, 0, sr * 0.36, sr * 0.19, 0, tt, tt + 4); c.stroke(); c.restore(); }
    else if (k === 'kristal' || k === 'cam' || k === 'metal') { c.globalCompositeOperation = 'lighter'; const n = k === 'metal' ? 3 : 9; for (let i = 0; i < n; i++) { const x = X + (r() - 0.5) * sr * 1.6, y = Y + (r() - 0.5) * sr * 1.6, v = 0.5 + 0.5 * Math.sin(tt * 3 + i * 1.7); c.fillStyle = k === 'kristal' ? `rgba(170,230,255,${(0.7 * v).toFixed(2)})` : `rgba(255,255,255,${(0.6 * v).toFixed(2)})`; c.beginPath(); c.arc(x, y, Math.max(0.8, sr * (k === 'metal' ? 0.18 : 0.04)), 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; if (k === 'metal') { c.fillStyle = 'rgba(200,210,225,.28)'; c.fillRect(X - sr, Y - sr, sr * 2, sr * 2); } }
    else if (k === 'adalar' || k === 'tuz' || k === 'mercan') { c.fillStyle = k === 'adalar' ? 'rgba(80,170,90,.8)' : k === 'tuz' ? 'rgba(250,250,245,.55)' : 'rgba(255,120,170,.5)'; const n = k === 'mercan' ? 14 : 7; for (let i = 0; i < n; i++) { const x = X + (r() - 0.5) * sr * 1.7, y = Y + (r() - 0.5) * sr * 1.7; c.beginPath(); c.ellipse(x, y, sr * (0.05 + r() * 0.12), sr * (0.03 + r() * 0.07), r() * 3, 0, TAU); c.fill(); } }
    else if (k === 'biyolum') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = Math.atan2(-ly, -lx) + (r() - 0.5) * 2.4, d = Math.sqrt(r()) * sr * 0.95; c.fillStyle = `rgba(90,220,255,${(0.35 + 0.3 * Math.sin(tt * 2 + i)).toFixed(2)})`; c.beginPath(); c.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, Math.max(0.7, sr * 0.03), 0, TAU); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    else if (k === 'yarik') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,140,50,.85)'; c.lineWidth = Math.max(1.2, sr * 0.06); c.beginPath(); let x = X - sr, y = Y + (r() - 0.5) * sr * 0.4; c.moveTo(x, y); for (let i = 0; i < 8; i++) { x += sr * 0.25; y += (r() - 0.5) * sr * 0.3; c.lineTo(x, y); } c.stroke(); c.globalCompositeOperation = 'source-over'; }
    else if (k === 'donmus') { c.strokeStyle = 'rgba(230,250,255,.6)'; c.lineWidth = Math.max(1, sr * 0.05); for (let i = 0; i < 4; i++) { const y = Y + (i - 1.5) * sr * 0.4; c.beginPath(); c.moveTo(X - sr, y); for (let x = -1; x <= 1; x += 0.25) c.lineTo(X + x * sr, y + Math.sin(x * 6 + i) * sr * 0.08); c.stroke(); } }
    else if (k === 'yapay') { c.strokeStyle = 'rgba(150,230,255,.3)'; c.lineWidth = 1; const s = Math.max(5, sr * 0.22); for (let y = -sr; y <= sr; y += s * 0.87) for (let x = -sr; x <= sr; x += s * 1.5) { const ox = X + x + ((Math.round(y / (s * 0.87)) & 1) ? s * 0.75 : 0), oy = Y + y; c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; c.lineTo(ox + Math.cos(a) * s * 0.5, oy + Math.sin(a) * s * 0.5); } c.stroke(); } }
    c.restore();
  }
  if (tr) { const f = Math.min(1, TARA.ilr); c.strokeStyle = 'rgba(127,227,255,.85)'; c.lineWidth = 2.5; c.beginPath(); c.arc(X, Y, sr + 10, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke(); c.fillStyle = '#BFF3FF'; c.font = '800 12px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText((TARA.lv === 2 ? '🔍 ' + T('Yüzey taraması', 'Surface scan') : '🧭 ' + T('Çekirdek taraması', 'Core scan')) + ' ' + Math.round(f * 100) + '%', X, Y + sr + 26); }
  c.restore();
}

/* ---- derin tarama: keşfedilen gezegenin yanında yavaş uçunca yüzey ve çekirdek taraması ---- */
const tarL = () => ST.tar && typeof ST.tar === 'object' && !Array.isArray(ST.tar) ? ST.tar : (ST.tar = {});
let TARA = null, taraIp = 0;
const CEK_MAL = { kaya: 'cevher', col: 'cevher', lav: 'cevher', buz: 'su', okyanus: 'su', orman: 'gida', zehir: 'neb', gaz: 'gaz', buzdevi: 'gaz' };
function taraAdim(dt) {
  if (limanP || kapsul || SH.warp > 0.2 || diyalogAcik) { TARA = null; return; }
  const s = sistem(Math.floor(SH.x / SEK), Math.floor(SH.y / SEK)); if (!s) { TARA = null; return; }
  const v = Math.hypot(SH.vx, SH.vy), tm = simT(); let en = null, ed = Infinity;
  for (const p of s.gez) { if (!KESIF.has('p:' + p.id)) continue; const [px, py] = gezPos(p, tm), d = Math.hypot(px - SH.x, py - SH.y) - p.r; if (d < 900 && d < ed) { ed = d; en = p; } }
  if (!en || v > 260) { TARA = null; return; }
  const T0 = tarL(), lv = T0[en.id] || 1; if (lv >= 3) { TARA = null; return; }
  if (lv === 2 && YUK.tara < 1) { TARA = null; if (!taraIp && Date.now() > (ST.taraIpT || 0)) { taraIp = 1; ST.taraIpT = Date.now() + 36e5; duyur('🧭 ' + T('Çekirdek taraması için tarayıcı yükseltmesi gerekir', 'Core scans need a scanner upgrade'), 'kesif', T('Tersane → Tarayıcı', 'Shipyard → Scanner')); } return; }
  if (!TARA || TARA.p !== en) TARA = { p: en, lv: lv + 1, il: 0, ilr: 0 };
  const sure = TARA.lv === 2 ? 5 : 10 / (1 + YUK.tara * 0.25); TARA.il += dt; TARA.ilr = TARA.il / sure;
  if (TARA.il >= sure) { T0[en.id] = TARA.lv; taraBitti(en, TARA.lv); TARA = null; const ks = Object.keys(T0); if (ks.length > 4000) for (const k of ks.slice(0, ks.length - 3500)) delete T0[k]; kaydet(); }
}
function taraBitti(p, lv) {
  ST.taraN = (ST.taraN || 0) + 1;
  if (lv === 2) {
    const L2 = gezOzl(p), yas = ['okyanus', 'orman', 'zehir', 'buz'].includes(p.tip); bilimEkle(3); kazan(200, 'kesif');
    duyur('🔍 ' + T('Yüzey taraması tamam: ', 'Surface scan complete: ') + '<b>' + esc(p.ad) + '</b>', 'kesif', (L2.length ? L2.map(k => OZL[k].e + ' ' + L(OZL[k].ad)).join(' · ') : T('Özel bir şey yok', 'Nothing unusual')) + (yas ? ' · 🦠 ' + T('yaşam izi', 'signs of life') : '') + ' · 🔬 +3');
    if (yas && Math.random() < 0.5) setTimeout(() => turUret(p, 9), 1800);
  } else {
    const m = CEK_MAL[p.tip], n = 2 + ((rng(p.seed ^ 0xC0E)() * 4) | 0), yer = Math.max(0, kapasite() - kargoDolu()), al = Math.min(n, yer); if (m && MAL[m] && al > 0) KARGO[m] = (KARGO[m] || 0) + al;
    const ay = p.ay.length, od = 400 + ay * 250; kazan(od, 'kesif'); bilimEkle(6);
    duyur('🧭 ' + T('Çekirdek taraması tamam: ', 'Core scan complete: ') + '<b>' + esc(p.ad) + '</b>', 'kesif', (m && MAL[m] && al ? `+${al} ${L(MAL[m].ad)} · ` : '') + (ay ? ay + T(' uydu haritalandı · ', ay > 1 ? ' moons mapped · ' : ' moon mapped · ') : '') + `+${SAYI(od)} 💰 · 🔬 +6`);
    setTimeout(() => efsDene(p, 'cekirdek'), 2000);
  }
}

/* ---- derin uzay nesneleri ---- */
const DCT = {
  magnetar: { n: 2, e: '🧲', st: 'kure', c: '200,140,255', R: 900, et: 'radar', ad: ['Magnetar', 'Magnetar'], ne: ['Evrenin en güçlü mıknatısı. Yakınında radar ve aletler çıldırır.', 'The strongest magnet in the universe. Radar and instruments go mad nearby.'] },
  beyazcuce: { n: 1, e: '⚪', st: 'kure', c: '235,245,255', R: 260, et: 'bilim', ad: ['Yalnız beyaz cüce', 'Lone white dwarf'], ne: ['Ölmüş bir yıldızın sıcak kalbi; gezegenleri çoktan dağılmış. Etrafında yavaş uçmak bilim verir.', 'The hot heart of a dead star whose planets scattered long ago. Flying slowly nearby yields science.'] },
  gezgin: { n: 1, e: '🌑', st: 'kure', c: '70,80,110', R: 320, et: 'hazine', ad: ['Gezgin gezegen', 'Rogue planet'], ne: ['Yıldızından kopmuş, karanlıkta yalnız sürüklenen bir dünya. Yüzeyinde kayıp gemilerin enkazı birikir.', 'A world torn from its star, drifting alone in the dark. Lost ships’ wrecks pile up on its surface.'] },
  dyson: { n: 3, e: '🔆', st: 'halka', c: '255,200,110', R: 1100, et: 'parca', ad: ['Dyson küresi kalıntısı', 'Dyson sphere remnant'], ne: ['Bir yıldızın bütün ışığını toplamak için yapılmış dev kabuğun parçaları. Kimin yaptığı bilinmiyor.', 'Fragments of a giant shell built to harvest a star’s entire light. No one knows who built it.'] },
  karanlik: { n: 2, e: '⬛', st: 'bulut', c: '40,30,70', R: 2400, et: 'yavas', ad: ['Karanlık madde bulutu', 'Dark matter cloud'], ne: ['Görünmeyen ama hissedilen bir bulut. İçinde gemi ağırlaşır, ama sensörler eşsiz veri toplar.', 'An invisible cloud you can feel. Ships grow heavy inside, but sensors gather unique data.'] },
  ip: { n: 3, e: '〰', st: 'ip', c: '255,240,180', R: 5000, et: 'hiz', ad: ['Kozmik ip', 'Cosmic string'], ne: ['Evrenin doğuşundan kalma, atomdan ince ama bir galaksi kadar uzun bir çatlak. Boyunca uçanlar savrulur.', 'A crack thinner than an atom but as long as a galaxy, left over from the birth of the universe. It flings ships along it.'] },
  zaman: { n: 3, e: '⏳', st: 'girdap', c: '255,215,140', R: 1300, et: 'yakit', ad: ['Zaman anomalisi', 'Time anomaly'], ne: ['Burada zaman geriye akıyor: harcanan yakıt yavaşça depoya geri dönüyor.', 'Time flows backwards here: spent fuel slowly returns to the tank.'] },
  yasneb: { n: 2, e: '🫧', st: 'bulut', c: '255,140,200', R: 1800, et: 'can', ad: ['Yaşayan nebula', 'Living nebula'], ne: ['Nefes alıp veren pembe bir bulut. İçine girenlerin yaralarını sarıyor.', 'A pink cloud that breathes in and out. It mends the wounds of those who enter.'] },
  fidanlik: { n: 1, e: '🌟', st: 'bulut', c: '255,230,160', R: 2000, et: 'bilim', ad: ['Yıldız fidanlığı', 'Stellar nursery'], ne: ['Gaz ve tozun içinde yeni yıldızlar doğuyor. Her doğum sensörlere yeni veri yazıyor.', 'New stars are born in the gas and dust. Every birth writes fresh data to your sensors.'] },
  gama: { n: 2, e: '💥', st: 'kure', c: '255,120,90', R: 700, et: 'hasar', ad: ['Gama patlaması kalıntısı', 'Gamma-ray burst remnant'], ne: ['Evrenin en güçlü patlamalarından birinin kalıntısı. Çekirdeğe yaklaşmak gövdeyi yakar.', 'The remnant of one of the universe’s mightiest blasts. Getting close to the core burns the hull.'] },
  plazma: { n: 1, e: '🌀', st: 'girdap', c: '120,220,255', R: 1600, et: 'girdap', ad: ['Plazma girdabı', 'Plasma vortex'], ne: ['Dönen sıcak bir gaz kasırgası; içine giren gemiyi döndürerek fırlatır.', 'A spinning storm of hot gas that whirls ships around and flings them out.'] },
  mercek: { n: 2, e: '🔍', st: 'halka', c: '190,220,255', R: 900, et: 'mercek', ad: ['Kütleçekim merceği', 'Gravitational lens'], ne: ['Görünmez bir kütle ışığı büküyor; arkasındaki uzak sistemleri sana gösteriyor.', 'An unseen mass bends the light and reveals distant systems behind it.'] },
  halkadunya: { n: 4, e: '⭕', st: 'halka', c: '170,255,200', R: 1500, et: 'parca', ad: ['Halka dünya', 'Ring world'], ne: ['Bir yıldızın etrafını saran, içinde denizler ve ormanlar olan devasa bir halka. Son Yolcuların limanı.', 'A colossal ring around a star, with seas and forests on its inner face. A harbour of the Last Voyagers.'] },
  antimadde: { n: 3, e: '⚛', st: 'kure', c: '120,255,200', R: 300, et: 'yakit', ad: ['Antimadde cebi', 'Antimatter pocket'], ne: ['Madde ile antimadde arasında ince bir denge. Yakınında yavaş uçmak yakıt deposunu doldurur.', 'A thin balance between matter and antimatter. Flying slowly nearby fills the fuel tank.'] },
  kristalbulut: { n: 1, e: '💠', st: 'bulut', c: '150,230,255', R: 1500, et: 'bilim', ad: ['Kristal bulutu', 'Crystal cloud'], ne: ['Uzayda asılı milyarlarca küçük kristal; ışığı gökkuşağına çeviriyor.', 'Billions of tiny crystals hanging in space, turning light into rainbows.'] },
  hayalet: { n: 2, e: '👻', st: 'yapi', c: '200,230,255', R: 900, et: 'hazine', ad: ['Hayalet filo', 'Ghost fleet'], ne: ['Yüzyıllar önce kaybolmuş bir filo, hâlâ düzen içinde süzülüyor. Mürettebattan iz yok.', 'A fleet lost centuries ago, still gliding in formation. No trace of the crews.'] },
  cift: { n: 3, e: '♊', st: 'cift', c: '255,170,90', R: 1400, et: 'cekim', ad: ['Çift kara delik', 'Binary black hole'], ne: ['Birbirinin etrafında dans eden iki kara delik. Uzay burada dalgalanıyor.', 'Two black holes dancing around each other. Space itself ripples here.'] },
  oort: { n: 1, e: '☄', st: 'bulut', c: '210,240,255', R: 2200, et: 'bilim', ad: ['Kuyruklu yıldız yuvası', 'Comet nest'], ne: ['Binlerce buzlu kuyruklu yıldızın yuvası; arada bir biri yola çıkıyor.', 'Home to thousands of icy comets; every now and then one sets off.'] },
  kuasar: { n: 4, e: '🌠', st: 'kuasar', c: '210,190,255', R: 1200, et: 'hasar', ad: ['Kuasar', 'Quasar'], ne: ['Bir kara deliğin beslenirken yaydığı, bütün galaksiden parlak ışık. Yakınında radyasyon yakıcıdır.', 'The light of a feeding black hole, brighter than its whole galaxy. Radiation near it burns.'] },
  anit: { n: 2, e: '🗿', st: 'yapi', c: '230,210,170', R: 400, et: 'parca', ad: ['Kadim anıt', 'Ancient monument'], ne: ['Boşlukta tek başına duran, kimin diktiği bilinmeyen dev bir taş. Üstünde kayıp bir uygarlığın yazısı var.', 'A giant stone standing alone in the void, raised by no one knows whom. It bears a lost civilisation’s writing.'] },
};
for (const k in DCT) { const o = DCT[k]; KODX['d:' + k] = ['gok', o.e, o.ad, o.ne, [NDR[o.n].ad[0] + ' · derin uzayda, sistemlerin arasında', NDR[o.n].ad[1] + ' · in deep space, between systems']]; }
const DC = new Map(), DCW = [0, 10, 4, 1.6, 0.6];
function dcBul(sx, sy) {
  const k = sx + ',' + sy; if (DC.has(k)) return DC.get(k); if (DC.size > 4000) DC.clear(); let o = null;
  if (Math.abs(sx) + Math.abs(sy) >= 4 && !temel(sx, sy) && !ozelCisim(sx, sy) && !kusBul(sx, sy)) {
    const gt = gTurS(sx, sy), q = (h32(sx, sy, 9090) % 100000) / 100000;
    if (q < 0.016 * gMod(sx, sy, 'dc')) {
      const r = rng(h32(sx, sy, 9091)), L2 = Object.keys(DCT).filter(t => t !== 'kuasar' || gt === 'patlama' || gt === 'carpisan'), top = L2.reduce((a, t) => a + DCW[DCT[t].n], 0); let z = r() * top, tip = L2[0];
      for (const t of L2) { z -= DCW[DCT[t].n]; if (z <= 0) { tip = t; break; } }
      o = { id: 'd' + k, tip, D: DCT[tip], x: (sx + 0.3 + r() * 0.4) * SEK, y: (sy + 0.3 + r() * 0.4) * SEK, a: r() * TAU, ph: r() * TAU, sx, sy };
    }
  }
  DC.set(k, o); return o;
}
const dcK = () => Array.isArray(ST.dcK) ? ST.dcK : (ST.dcK = []);
const dcTur = () => ST.dcT && typeof ST.dcT === 'object' && !Array.isArray(ST.dcT) ? ST.dcT : (ST.dcT = {});
let KYAKIN = [], kyT = 0, dcVeriT = 0, dcUyari = 0;
function dcMesafe(o) { if (o.tip !== 'ip') return Math.hypot(o.x - SH.x, o.y - SH.y); const ux = Math.cos(o.a), uy = Math.sin(o.a), dx = SH.x - o.x, dy = SH.y - o.y, u = Math.max(-o.D.R, Math.min(o.D.R, dx * ux + dy * uy)); return Math.hypot(dx - ux * u, dy - uy * u); }
function dcKesif(o) {
  const K = dcK(); K.push(o.id); if (K.length > 400) K.shift(); const Tt = dcTur(), ilk = !Tt[o.tip]; Tt[o.tip] = (Tt[o.tip] || 0) + 1;
  const N = NDR[o.D.n], od = Math.round(N.od * (ilk ? 0.8 : 0.25)) + 300, b = ilk ? Math.ceil(N.b * 0.8) : 3; kazan(od, 'kesif'); bilimEkle(b);
  const ek = []; if (o.D.et === 'hazine') { const h = 1500 + ((Math.random() * 2500) | 0); kazan(h, 'kesif'); ek.push(T('enkazdan', 'salvage') + ' +' + SAYI(h) + ' 💰'); }
  if (o.D.et === 'mercek') { const S = Array.isArray(ST.gor) ? ST.gor : (ST.gor = []); let y = 0; for (let i = 0; i < 60 && y < 6; i++) { const a = Math.random() * TAU, d = 4 + Math.random() * 14, sx = o.sx + Math.round(Math.cos(a) * d), sy = o.sy + Math.round(Math.sin(a) * d), tm = temel(sx, sy); if (tm && !KESIF.has('s:' + tm.k) && !S.some(z => z[0] === sx && z[1] === sy)) { S.push([sx, sy]); y++; } } if (S.length > 60) S.splice(0, S.length - 60); ek.push(y + T(' uzak sistem haritada (?)', ' distant systems on the map (?)')); }
  if (o.D.et === 'parca') setTimeout(() => arkParca(o.sx, o.sy, o.D.e + ' ' + L(o.D.ad)), 2200);
  duyur(o.D.e + ' ' + (o.D.n >= 2 ? L(N.ad) + T(' keşif: ', ' find: ') : '') + '<b>' + L(o.D.ad) + '</b>', o.D.n >= 2 ? 'galaksi' : 'kesif', `+${SAYI(od)} 💰 · 🔬 +${b}` + (ek.length ? ' · ' + ek.join(' · ') : '') + (ilk ? T(' · ilk kez!', ' · first time!') : '')); SES.galaksi();
  if (ilk) { kodAc('d:' + o.tip); defter(`${o.D.e} ${o.D.ad[0]} buldum.`, `${o.D.e} I found a ${o.D.ad[1].toLowerCase()}.`); if (o.D.n >= 2) ilkDene('d_' + o.tip, o.D.e + ' ' + L(o.D.ad)); }
  kaydet();
}
function dcGun(o) { const g = Math.floor(Date.now() / 864e5), M = ST.dcG = ST.dcG && ST.dcG.g === g ? ST.dcG : { g, n: {} }; return M; }
function dcEtki(o, d, dt) {
  const D = o.D, ic = d < D.R, v = Math.hypot(SH.vx, SH.vy); if (SH.warp > 0.3 || limanP || kapsul) return;
  if (D.et === 'radar' && d < D.R * 5) pulBoz = Math.max(pulBoz, 0.6);
  if (!ic) return; const otoK = mod === 'oto' && oto;   // otopilot rotasını bozmasın
  if (D.et === 'bilim' || D.et === 'yavas') { if (D.et === 'yavas' && !otoK) { const f = Math.max(0, 1 - 1.1 * dt); SH.vx *= f; SH.vy *= f; } dcVeriT += dt; if (dcVeriT >= 6 && v < 600) { dcVeriT = 0; const M = dcGun(o), n = M.n[o.id] || 0; if (n < 10) { M.n[o.id] = n + 1; bilimEkle(1); if (n === 0) duyur('🔬 ' + T('Sensörler veri topluyor', 'Sensors are gathering data'), 'kesif', T('Burada yavaş uçtukça bilim kazanırsın (günde 10)', 'Fly slowly here to earn science (10 a day)')); } } }
  else if (D.et === 'can') can = Math.min(maxCan(), can + 5 * dt);
  else if (D.et === 'yakit') { const M = dcGun(o), n = M.n[o.id] || 0; if (n < 40 && yakit < tank() && v < 500) { yakit = Math.min(tank(), yakit + 0.8 * dt); dcVeriT += dt; if (dcVeriT > 1.25) { dcVeriT = 0; M.n[o.id] = n + 1; } } }
  else if (otoK && (D.et === 'hiz' || D.et === 'girdap' || D.et === 'cekim')) { }
  else if (D.et === 'hiz') { const ux = Math.cos(o.a), uy = Math.sin(o.a), y = SH.vx * ux + SH.vy * uy >= 0 ? 1 : -1; SH.vx += ux * y * 1600 * dt; SH.vy += uy * y * 1600 * dt; }
  else if (D.et === 'girdap') { const dx = SH.x - o.x, dy = SH.y - o.y, dd = Math.hypot(dx, dy) || 1, g = 700 * (1 - dd / D.R); SH.vx += (-dy / dd) * g * dt; SH.vy += (dx / dd) * g * dt; }
  else if (D.et === 'cekim') { const dx = o.x - SH.x, dy = o.y - SH.y, dd = Math.hypot(dx, dy) || 1, g = 520 * Math.pow(1 - dd / D.R, 2); SH.vx += dx / dd * g * dt; SH.vy += dy / dd * g * dt; if (dd < D.R * 0.18) hasar(16 * dt, true, true); }
  else if (D.et === 'hasar') { if (d < D.R * 0.5) { hasar(10 * dt, true, true); if (Date.now() > dcUyari) { dcUyari = Date.now() + 8000; duyur('☢ ' + T('Radyasyon! Çekirdekten uzaklaş', 'Radiation! Move away from the core'), 'uyari'); } } else { dcVeriT += dt; if (dcVeriT >= 5) { dcVeriT = 0; const M = dcGun(o), n = M.n[o.id] || 0; if (n < 10) { M.n[o.id] = n + 1; bilimEkle(2); } } } }
}
function kesAdim(dt) {
  if (!oyunda) return;
  kyT -= dt; if (kyT <= 0) { kyT = 0.5; KYAKIN = []; const sx = Math.floor(SH.x / SEK), sy = Math.floor(SH.y / SEK); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = dcBul(sx + i, sy + j); if (o) KYAKIN.push(o); } galKontrol(sx, sy); }
  for (const o of KYAKIN) { const d = dcMesafe(o); if (d < o.D.R + 1800 && !dcK().includes(o.id)) dcKesif(o); dcEtki(o, d, dt); }
  taraAdim(dt); garipAdim(dt);
}
function galKontrol(sx, sy) { const g = galaksi(Math.round(sx / GH), Math.round(sy / GH)), d = Math.hypot(g.x - SH.x, g.y - SH.y); if (d < g.R * 0.95) { const k = gTur(g); if (!KOD.has('gt:' + k)) { kodAc('gt:' + k); const o = GTUR[k]; if (k !== 'sarmal') setTimeout(() => duyur(o.e + ' ' + L(o.ad), 'galaksi', L(o.et)), 1800); } } }

/* ---- çizim ---- */
function kesCiz(t) {
  const z = cam.z, tt = performance.now() / 1000;
  for (const o of KYAKIN) {
    const D = o.D, [X, Y] = W2S(o.x, o.y), R = D.R * z, m = (D.st === 'ip' ? D.R : D.R * 1.6) * z + 40; if (X < -m || X > W + m || Y < -m || Y > H + m) continue;
    const c = ctx; c.save(); c.globalCompositeOperation = D.tip === 'karanlik' ? 'source-over' : 'lighter';
    if (D.st === 'kure' || D.st === 'kuasar') {
      const r0 = Math.max(3, R * (D.st === 'kuasar' ? 0.12 : 0.35)); const g = c.createRadialGradient(X, Y, 0, X, Y, Math.max(r0 * 4, R)); g.addColorStop(0, `rgba(${D.c},.95)`); g.addColorStop(0.18, `rgba(${D.c},.45)`); g.addColorStop(1, `rgba(${D.c},0)`); c.fillStyle = g; c.beginPath(); c.arc(X, Y, Math.max(r0 * 4, R), 0, TAU); c.fill();
      if (o.tip === 'gezgin') { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#1A1F33'; c.beginPath(); c.arc(X, Y, r0 * 1.6, 0, TAU); c.fill(); }
      if (o.tip === 'magnetar') { c.strokeStyle = `rgba(${D.c},.35)`; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(X, Y, R * (0.6 + i * 0.35), R * (0.25 + i * 0.12), o.a + tt * 0.2, 0, TAU); c.stroke(); } }
      if (D.st === 'kuasar') for (const s of [1, -1]) { const L0 = R * 6; c.strokeStyle = `rgba(${D.c},.5)`; c.lineWidth = Math.max(2, r0); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(o.a) * L0 * s, Y + Math.sin(o.a) * L0 * s); c.stroke(); }
    } else if (D.st === 'bulut') {
      const r = rng(h32(o.sx, o.sy, 3)), nef = o.tip === 'yasneb' ? 0.85 + 0.15 * Math.sin(tt * 1.3) : 1;
      for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * R * 0.6, rr = R * (0.35 + r() * 0.4) * nef, x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d, g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${D.c},${o.tip === 'karanlik' ? '.35' : '.16'})`); g.addColorStop(1, `rgba(${D.c},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
      if (o.tip !== 'karanlik') for (let i = 0; i < 24; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.8, v = 0.5 + 0.5 * Math.sin(tt * 2 + i); c.fillStyle = `rgba(255,255,255,${(0.5 * v).toFixed(2)})`; c.beginPath(); c.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, Math.max(0.8, (o.tip === 'fidanlik' ? 10 : 4) * z), 0, TAU); c.fill(); }
    } else if (D.st === 'ip') {
      const ux = Math.cos(o.a), uy = Math.sin(o.a); for (const [w, a] of [[Math.max(6, 60 * z), 0.08], [Math.max(1.5, 8 * z), 0.6]]) { c.strokeStyle = `rgba(${D.c},${a})`; c.lineWidth = w; c.beginPath(); c.moveTo(X - ux * R, Y - uy * R); for (let i = -10; i <= 10; i++) { const f = i / 10, s = Math.sin(f * 12 + tt * 2) * 30 * z; c.lineTo(X + ux * R * f - uy * s, Y + uy * R * f + ux * s); } c.stroke(); }
    } else if (D.st === 'girdap') {
      for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(${D.c},${0.35 - k * 0.08})`; c.lineWidth = Math.max(1.5, 22 * z); c.beginPath(); for (let i = 0; i < 60; i++) { const f = i / 60, a = o.a + k * TAU / 3 + f * 5 + tt * (o.tip === 'zaman' ? -0.6 : 0.9), d = f * R; c.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } c.stroke(); }
    } else if (D.st === 'halka' || D.st === 'cift') {
      if (D.st === 'cift') { for (const s of [0, Math.PI]) { const a = tt * 0.8 + s, x = X + Math.cos(a) * R * 0.2, y = Y + Math.sin(a) * R * 0.2, g = c.createRadialGradient(x, y, 0, x, y, R * 0.25); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, `rgba(${D.c},.7)`); g.addColorStop(1, `rgba(${D.c},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 0.25, 0, TAU); c.fill(); } c.strokeStyle = `rgba(${D.c},.15)`; for (let i = 1; i < 4; i++) { const f = (tt * 0.3 + i / 4) % 1; c.beginPath(); c.arc(X, Y, R * f, 0, TAU); c.stroke(); } }
      else { const yay = o.tip === 'dyson' ? 0.55 : 1; c.strokeStyle = `rgba(${D.c},.55)`; c.lineWidth = Math.max(2, (o.tip === 'halkadunya' ? 90 : 40) * z); for (let i = 0; i < (o.tip === 'dyson' ? 6 : 1); i++) { const a0 = o.a + i * 1.05; c.beginPath(); c.ellipse(X, Y, R, R * (o.tip === 'halkadunya' ? 0.35 : 1), o.a, a0, a0 + TAU * (o.tip === 'dyson' ? 0.11 : yay)); c.stroke(); }
        if (o.tip !== 'mercek') { const g = c.createRadialGradient(X, Y, 0, X, Y, R * 0.25); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R * 0.25, 0, TAU); c.fill(); } }
    } else if (D.st === 'yapi') {
      c.globalCompositeOperation = 'source-over';
      if (o.tip === 'anit') { const h = Math.max(10, R * 0.6), w = h * 0.28; c.fillStyle = '#5A5248'; c.fillRect(X - w / 2, Y - h / 2, w, h); c.fillStyle = `rgba(${D.c},${(0.4 + 0.3 * Math.sin(tt * 1.5)).toFixed(2)})`; for (let i = 0; i < 5; i++) c.fillRect(X - w * 0.3, Y - h * 0.4 + i * h * 0.16, w * 0.6, Math.max(1, h * 0.03)); }
      else { const r = rng(h32(o.sx, o.sy, 5)); c.fillStyle = `rgba(${D.c},.4)`; for (let i = 0; i < 7; i++) { const x = X + (r() - 0.5) * R, y = Y + (r() - 0.5) * R * 0.6 + Math.sin(tt + i) * 4 * z, s = Math.max(3, 60 * z); c.beginPath(); c.moveTo(x + s, y); c.lineTo(x - s * 0.7, y - s * 0.4); c.lineTo(x - s * 0.4, y); c.lineTo(x - s * 0.7, y + s * 0.4); c.closePath(); c.fill(); } }
    }
    c.restore();
    if (z > 0.02 && dcK().includes(o.id)) { ctx.fillStyle = 'rgba(220,235,255,.75)'; ctx.font = '800 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(D.e + ' ' + L(D.ad), X, Y + (D.st === 'ip' ? 30 : Math.max(16, R * 0.6 + 16))); }
  }
  garipCiz(t);
}
function kesHarita(c, M2S) {
  c.textAlign = 'center'; c.font = '900 13px Nunito, system-ui, sans-serif';
  for (const id of dcK()) { const m = /^d(-?\d+),(-?\d+)$/.exec(id); if (!m) continue; const o = dcBul(+m[1], +m[2]); if (!o) continue; const [X, Y] = M2S(o.x, o.y); if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue; c.fillText(o.D.e, X, Y + 4); }
  const A = garipHedef(); if (A) { const [X, Y] = M2S(A.x, A.y); c.fillStyle = '#FFC857'; c.fillText('❓', X, Y + 4); }
}

/* ---- keşif kancası: kesifEkle her yeni keşifte çağırır ---- */
function kesifKanca(k) {
  if (k.startsWith('p:')) { const m = /^p:(-?\d+),(-?\d+):(\d+)$/.exec(k); if (!m) return; const s = sistem(+m[1], +m[2]), p = s && s.gez[+m[3]]; if (p) { ozlBul(p); const T0 = tarL(); if (!T0[p.id]) T0[p.id] = 1; } }
}
