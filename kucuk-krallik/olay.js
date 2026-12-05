/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Karar olayları ve geçici etkiler
   Oyun açıkken 10–18 dakikada bir (geri dönünce de bir tane) krallığa bir olay gelir; oyuncu iki seçenekten birini seçer.
   Bedeller ve ödüller üretime göre ölçeklenir. Geçici etkiler (üretim, süre, güç, ganimet) burada tutulur.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

/* ================= ÇARPANLAR ================= */
// geçici etkiler: S.kbuf = [{k, x, e}]  k: w,s,f,a,i,uretim,loot,insa,aras,egit,guc
function kkBuf(k) {
  const L = S.kbuf; if (!L || !L.length) return 1; const now = Date.now(); let x = 1;
  for (let i = 0; i < L.length; i++) { const b = L[i]; if (b.e > now && (b.k === k || (b.k === 'uretim' && k.length === 1 && 'wsfai'.indexOf(k) >= 0))) x *= b.x; }
  return x;
}
// üretim ve ganimet çarpanı (sm içinden çağrılır)
function kkCarp(r) { if (r === 'eat') return 1; return (typeof kahGorevCarp === 'function' ? kahGorevCarp(r) : 1) * (typeof lncCarp === 'function' ? lncCarp(r) : 1) * kkBuf(r) * (typeof hanCarp === 'function' ? hanCarp(r) : 1) * (typeof yldCarp === 'function' ? yldCarp(r) : 1); }
// süre çarpanı: insa (yapım), aras (araştırma), egit (eğitim)
// (adı kkSure değil: ek.js'teki kkSure süreyi yazıya çevirir)
function kkSureCarp(k, u) { return (typeof kahGorevCarp === 'function' ? kahGorevCarp(k, u) : 1) * (typeof lncCarp === 'function' ? lncCarp(k) : 1) * kkBuf(k) * (typeof hanCarp === 'function' ? hanCarp(k) : 1) * (typeof yldCarp === 'function' ? yldCarp(k, u) : 1); }
function kkBufEkle(k, x, dk) { if (!Array.isArray(S.kbuf)) S.kbuf = []; const now = Date.now(); S.kbuf = S.kbuf.filter(function (b) { return b.e > now; }); S.kbuf.push({ k: k, x: x, e: now + dk * 60000 }); _kkPG.t = 0; }
const BUFAD = { w: ['🪵 odun', '🪵 wood'], s: ['🪨 taş', '🪨 stone'], f: ['🍞 yemek', '🍞 food'], a: ['💧 su', '💧 water'], i: ['⛓️ demir', '⛓️ iron'], uretim: ['📈 üretim', '📈 output'], loot: ['💰 ganimet', '💰 loot'], insa: ['🔨 yapım', '🔨 building'], aras: ['📚 araştırma', '📚 research'], egit: ['🏹 eğitim', '🏹 training'], guc: ['⚔️ güç', '⚔️ power'] };
function kkBufMetin(k, x) { const a = BUFAD[k] || [k, k], p = Math.round((x - 1) * 100); return kkL(a[0], a[1]) + ' ' + (p >= 0 ? '+' : '−') + '%' + Math.abs(p); }
function kkBufHtml() {
  const L = (S.kbuf || []).filter(function (b) { return b.e > Date.now(); }); if (!L.length) return '';
  return L.map(function (b) { const iyi = (b.k === 'insa' || b.k === 'aras' || b.k === 'egit') ? b.x < 1 : b.x > 1; return '<span class="obuf' + (iyi ? '' : ' kot') + '">' + kkEsc(kkBufMetin(b.k, b.x)) + ' · ' + Math.ceil((b.e - Date.now()) / 60000) + kkL(' dk', ' min') + '</span>'; }).join('');
}

/* ================= OLAYLAR ================= */
// bedel/ödül birimi: o kaynağın saniyelik üretimi. g = altın: toplam üretim değerinin (odun 1, taş 1,4, demir 2)
// Tüccar oranıyla altına çevrilmişi (1 altın = 15 odun). Yani g:180 ≈ 3 dakikalık üretimin değeri kadar altın.
// etki: {ode:{w,s,f,a,i,g}, ver:{...}, buf:[k,x,dk], rel, asker:[tür, değer (g birimi), verim], kayip:[oran], omur, cocuk, sans:[p, iyi, kotu]}
const OLAYLAR = [
  { id: 'tohum', i: '🧺', b: ['Gezgin tüccar', 'Travelling merchant'], m: ['Kapıya bir tüccar geldi. Uzak diyarlardan bereketli tohumlar getirdiğini söylüyor.', 'A merchant is at the gate. He says he brings fertile seeds from distant lands.'],
    s: [{ t: ['Tohumları satın al', 'Buy the seeds'], e: { ode: { g: 160 }, buf: ['f', 1.25, 40] } }, { t: ['Gönder gitsin', 'Send him away'], e: {} }] },
  { id: 'kurak', i: '☀️', b: ['Kurak yaz', 'Dry summer'], m: ['Kuyuların suyu çekiliyor. Ustalar kuyuları derinleştirmek için taş istiyor.', 'The wells are running low. The masons want stone to dig them deeper.'],
    s: [{ t: ['Kuyuları derinleştir', 'Deepen the wells'], e: { ode: { s: 150 } } }, { t: ['Yağmuru bekle', 'Wait for rain'], e: { buf: ['a', .75, 30] } }] },
  { id: 'harac', i: '🗡️', b: ['Haydut elçisi', 'Bandit envoy'], m: ['Haydutlar haraç istiyor. Ödemezsen ambarlarına dalacaklarını söylüyorlar.', 'Bandits demand tribute. They say they will raid your stores if you refuse.'],
    s: [{ t: ['Haracı öde', 'Pay the tribute'], e: { ode: { g: 140 } } }, { t: ['Reddet', 'Refuse'], e: { sans: [.5, { buf: ['guc', 1.1, 30] }, { ode: { w: 300, s: 300, f: 150 }, zorla: 1 }] } }] },
  { id: 'ozan', i: '🎻', b: ['Ozanlar geldi', 'The minstrels arrive'], m: ['Bir ozan kafilesi şenlik düzenlemek istiyor. Halk çok sevinir ama bedeli var.', 'A band of minstrels wants to hold a festival. The people would love it, but it has a cost.'],
    s: [{ t: ['Şenlik düzenle', 'Hold a festival'], e: { ode: { g: 150, f: 60 }, buf: ['uretim', 1.12, 30] } }, { t: ['Kapıdan çevir', 'Turn them away'], e: {} }] },
  { id: 'demirci', i: '⚒️', b: ['Usta demirci', 'Master smith'], m: ['Ünlü bir demirci ordunun silahlarını bilemeyi teklif ediyor.', 'A famous smith offers to sharpen your army’s weapons.'],
    s: [{ t: ['Demir ver, bilesin', 'Give him iron'], e: { ode: { i: 200 }, buf: ['guc', 1.15, 40] } }, { t: ['Gerek yok', 'No need'], e: {} }] },
  { id: 'salgin', i: '🤒', b: ['Köyde hastalık', 'Sickness in the village'], m: ['Köyde bir hastalık yayılıyor. Şifacı ilaç için yemek ve altın istiyor.', 'A sickness is spreading in the village. The healer asks for food and gold for medicine.'],
    s: [{ t: ['Şifacıya ver', 'Pay the healer'], e: { ode: { f: 120, g: 120 } } }, { t: ['Kendiliğinden geçsin', 'Let it pass'], e: { buf: ['uretim', .85, 30] } }] },
  { id: 'kervan', i: '🐫', b: ['Sahipsiz kervan', 'Abandoned caravan'], m: ['Askerler yolda sahipsiz bir kervan buldu. Yükü değerli görünüyor.', 'Soldiers found an abandoned caravan on the road. Its cargo looks valuable.'],
    s: [{ t: ['Yüke el koy', 'Seize the cargo'], e: { ver: { w: 150, s: 150, g: 100 } } }, { t: ['Sahibini bul', 'Find the owner'], e: { sans: [.6, { rel: 1 }, { ver: { g: 60 } }] } }] },
  { id: 'bilgin', i: '📜', b: ['Gezgin bilgin', 'Wandering scholar'], m: ['Bir bilgin, eski kitaplarını Üniversite’ye bağışlamak için bir süre kalmak istiyor.', 'A scholar wants to stay for a while and donate his old books to the University.'],
    s: [{ t: ['Konuk et', 'Host him'], e: { ode: { g: 150, f: 60 }, buf: ['aras', .8, 45] } }, { t: ['Yer yok', 'No room'], e: {} }] },
  { id: 'mimar', i: '📐', b: ['Usta mimar', 'Master architect'], m: ['Ünlü bir mimar işçileri kısa süre çalıştırmayı teklif ediyor.', 'A renowned architect offers to lead your builders for a while.'],
    s: [{ t: ['İşe al', 'Hire him'], e: { ode: { w: 120, s: 120 }, buf: ['insa', .8, 40] } }, { t: ['Gerek yok', 'No need'], e: {} }] },
  { id: 'parali', i: '🛡️', b: ['Paralı askerler', 'Mercenaries'], m: ['Bir paralı asker bölüğü hizmet teklif ediyor.', 'A company of mercenaries offers its services.'],
    s: [{ t: ['Altınla tut', 'Hire them'], e: { ode: { g: 300 }, asker: ['spear', 300, .8] } }, { t: ['Güvenme', 'Don’t trust them'], e: {} }] },
  { id: 'ayi', i: '🐻', b: ['Ormanda ayı', 'Bear in the woods'], m: ['Oduncular ormanda dev bir ayı gördü. Kimse ağaç kesmeye gitmek istemiyor.', 'The woodcutters saw a huge bear. No one wants to go cutting.'],
    s: [{ t: ['Av düzenle', 'Organise a hunt'], e: { sans: [.7, { ver: { f: 150 } }, { kayip: .02, buf: ['w', .8, 20] }] } }, { t: ['Ormandan uzak dur', 'Stay out of the woods'], e: { buf: ['w', .7, 25] } }] },
  { id: 'harabe', i: '🏛️', b: ['Eski harabe', 'Old ruins'], m: ['Tepede eski bir harabe bulundu. Kazmak için odun ve emek gerek.', 'Old ruins were found on the hill. Digging needs timber and labour.'],
    s: [{ t: ['Kazı yap', 'Dig'], e: { ode: { w: 150 }, sans: [.5, { rel: 1, ver: { g: 120 } }, {}] } }, { t: ['Dokunma', 'Leave it'], e: {} }] },
  { id: 'hekim', i: '⚕️', b: ['Saray hekimi', 'Court physician'], m: ['Ünlü bir hekim, hükümdarın sağlığına bakmayı teklif ediyor.', 'A famous physician offers to look after the ruler’s health.'],
    s: [{ t: ['Hekimi tut', 'Hire the physician'], e: { ode: { g: 300 }, omur: 4 } }, { t: ['Gerek yok', 'No need'], e: {} }] },
  { id: 'evlilik', i: '💍', b: ['Evlilik teklifi', 'Marriage proposal'], m: ['Komşu bir soylu aile, sarayla bir evlilik bağı kurmak istiyor. Çeyiz de istiyorlar.', 'A neighbouring noble house seeks a marriage tie with the court. They also ask for a dowry.'],
    s: [{ t: ['Kabul et', 'Accept'], e: { ode: { g: 250 }, cocuk: 1 } }, { t: ['Kibarca reddet', 'Politely refuse'], e: {} }] },
  { id: 'tapinak', i: '⛪', b: ['Tapınak bağışı', 'Temple donation'], m: ['Rahipler tapınağın onarımı için bağış istiyor. Halk, bağışın sefere şans getireceğine inanıyor.', 'The priests ask for a donation to repair the temple. People believe it will bring luck to the marches.'],
    s: [{ t: ['Bağış yap', 'Donate'], e: { ode: { g: 160 }, buf: ['loot', 1.2, 60] } }, { t: ['Bu sefer olmaz', 'Not this time'], e: {} }] },
  { id: 'sel', i: '🌊', b: ['Sel tehlikesi', 'Flood danger'], m: ['Nehir taşmak üzere. Tarlaları korumak için set yapılmalı.', 'The river is about to flood. A levee must be built to save the fields.'],
    s: [{ t: ['Set yap', 'Build a levee'], e: { ode: { s: 120, w: 60 } } }, { t: ['Şansına bırak', 'Leave it to luck'], e: { sans: [.4, {}, { ode: { f: 200 }, zorla: 1 }] } }] },
  { id: 'hasat', i: '🌾', b: ['Bereketli hasat', 'Rich harvest'], m: ['Bu yıl hasat beklenenden bol oldu. Fazlasıyla ne yapalım?', 'The harvest was richer than expected. What should we do with the surplus?'],
    s: [{ t: ['Pazarda sat', 'Sell at market'], e: { ver: { g: 100 } } }, { t: ['Ambara koy', 'Store it'], e: { ver: { f: 400, a: 240 } } }] },
  { id: 'yolcu', i: '🧥', b: ['Gizemli yolcu', 'Mysterious traveller'], m: ['Kapşonlu bir yolcu gece için sığınak istiyor. Yüzünü göstermiyor.', 'A hooded traveller asks for shelter for the night. He won’t show his face.'],
    s: [{ t: ['Konuk et', 'Take him in'], e: { ode: { f: 40 }, sans: [.5, { rel: 2 }, { ode: { g: 150 }, zorla: 1 }] } }, { t: ['Kapıyı kapat', 'Close the gate'], e: {} }] },
  { id: 'talim', i: '🎯', b: ['Talim günü', 'Drill day'], m: ['Komutanlar askerlerin talim yapmasını istiyor; bir süre yemek tüketimi artar.', 'The captains want the soldiers to drill; food use rises for a while.'],
    s: [{ t: ['Talime çıkar', 'Hold the drill'], e: { ode: { f: 150 }, buf: ['egit', .8, 40] } }, { t: ['Dinlensinler', 'Let them rest'], e: {} }] }
];

function olayAcik() { return stg(S.lv) >= 2 && !(S.rehber && !S.rehber.hide && (S.lv.main || 1) < 3); }
// toplam üretimin saniyelik değeri (odun cinsinden) ve altın karşılığı (Tüccar: 1 altın = 15 odun)
const OLAY_DEGER = { w: 1, s: 1.4, i: 2, f: .6, a: .6, g: 15 };
function olayDegerSn(p) { return Math.max(3, (p.w || 0) * OLAY_DEGER.w + (p.s || 0) * OLAY_DEGER.s + (p.i || 0) * OLAY_DEGER.i); }
function olayAltinSn(p) { return olayDegerSn(p) / OLAY_DEGER.g; }
function olayP() { try { return prod(S.lv); } catch (e) { return { w: 1, s: 1, f: 1, a: 1, i: 1 }; } }
// saniyelik birimden gerçek miktara
function olayMiktar(o) {
  const p = olayP(), m = {}; if (!o) return m;
  const taban = { w: Math.max(1, p.w), s: Math.max(.8, p.s), f: Math.max(1, p.f), a: Math.max(1, p.a), i: Math.max(.5, p.i), g: typeof kkAltinSn === 'function' ? kkAltinSn() : olayAltinSn(p) };
  for (const k in o) if (taban[k]) m[k] = Math.max(k === 'g' ? 20 : 5, Math.round(o[k] * taban[k]));
  return m;
}
const OLAYRAD = { w: ['odun', 'wood'], s: ['taş', 'stone'], f: ['yemek', 'food'], a: ['su', 'water'], i: ['demir', 'iron'], g: ['altın', 'gold'] };
function olayMiktarMetin(m, isaret) { return Object.keys(m).map(function (k) { return isaret + fmt(m[k]) + ' ' + kkL(OLAYRAD[k][0], OLAYRAD[k][1]); }).join(', '); }
function olayYeter(m) { for (const k in m) if ((S[k] || 0) < m[k]) return false; return true; }
// paralı asker: verilen değer kadar asker (anında geldiği için eğitimden biraz pahalı: verim < 1)
function olayBirimDeger(k) { const c = (U[k] && U[k].c) || {}; let v = 0; for (const r in c) v += c[r] * (OLAY_DEGER[r] || 1); return Math.max(1, v); }
function olayAskerSay(e) { const a = e.asker; if (!a) return 0; return Math.max(10, Math.round(a[1] * olayDegerSn(olayP()) * a[2] / olayBirimDeger(a[0]))); }
// seçeneğin kısa açıklaması
function olayEtkiMetin(e, ic) {
  const p = [];
  if (e.ode) p.push(olayMiktarMetin(olayMiktar(e.ode), '−'));
  if (e.ver) p.push(olayMiktarMetin(olayMiktar(e.ver), '+'));
  if (e.buf) p.push(kkBufMetin(e.buf[0], e.buf[1]) + ' · ' + e.buf[2] + kkL(' dk', ' min'));
  if (e.rel) p.push('+' + e.rel + kkL(' kalıntı', ' relic'));
  if (e.asker) p.push('+' + fmt(olayAskerSay(e)) + ' ' + kkL('mızrakçı', 'spearmen') + kkL(' (hemen gelir)', ' (arrive at once)'));
  if (e.kayip) p.push(kkL('birkaç asker yaralanır', 'a few soldiers get hurt'));
  if (e.omur) p.push(kkL('hükümdarın ömrü +' + e.omur + ' yıl', 'ruler’s life +' + e.omur + ' years'));
  if (e.cocuk) p.push(kkL('sarayda yeni bir varis', 'a new heir at court'));
  if (e.sans && !ic) p.push(kkL('%' + Math.round(e.sans[0] * 100) + ' ihtimalle: ', Math.round(e.sans[0] * 100) + '% chance: ') + (olayEtkiMetin(e.sans[1], 1) || kkL('bir şey olmaz', 'nothing happens')) + kkL('; yoksa: ', '; otherwise: ') + (olayEtkiMetin(e.sans[2], 1) || kkL('bir şey olmaz', 'nothing happens')));
  return p.join(' · ');
}
// etkiyi uygula; sonucu metin olarak döndür
function olayUygula(e) {
  const c = cap(S.lv), out = [];
  if (e.ode) { const m = olayMiktar(e.ode); for (const k in m) S[k] = Math.max(0, (S[k] || 0) - m[k]); out.push(olayMiktarMetin(m, '−')); }
  if (e.ver) { const m = olayMiktar(e.ver); for (const k in m) { if (k === 'g') { S.g = (S.g || 0) + m.g; S.st.g = (S.st.g || 0) + m.g; } else S[k] = kkTas(c, (S[k] || 0) + m[k]); } out.push(olayMiktarMetin(m, '+')); }
  if (e.buf) { kkBufEkle(e.buf[0], e.buf[1], e.buf[2]); out.push(kkBufMetin(e.buf[0], e.buf[1]) + ' · ' + e.buf[2] + kkL(' dk', ' min')); }
  if (e.rel) { S.rel = (S.rel || 0) + e.rel; out.push('+' + e.rel + kkL(' kalıntı', ' relic')); }
  if (e.asker) { const n = olayAskerSay(e); S.ar[e.asker[0]] = (S.ar[e.asker[0]] || 0) + n; out.push('+' + fmt(n) + ' ' + kkL('mızrakçı', 'spearmen')); }
  if (e.kayip) { let n = 0; for (const k in U) { const d = Math.floor((S.ar[k] || 0) * e.kayip); S.ar[k] = (S.ar[k] || 0) - d; n += d; } if (n) out.push('−' + fmt(n) + ' ' + kkL('asker', 'soldiers')); }
  if (e.omur && typeof hanOmurEkle === 'function') { const y = hanOmurEkle(e.omur); out.push(y ? kkL('hükümdarın ömrü +' + y + ' yıl', 'ruler’s life +' + y + ' years') : kkL('hekim elinden geleni yaptı', 'the physician did what he could')); }
  if (e.cocuk && S.han) { const H = S.han; if (H.cocuk.length < 4) { const cins = Math.random() < .5 ? 'e' : 'k', ch = { ad: hanYeniAd(cins), cins: cins, oz: hanOzRast(), d: Math.round(hanYas(H.h)) }; H.cocuk.push(ch); out.push(hanCocukUnvan(ch) + ' ' + ch.ad + ' ' + HAN_OZ[ch.oz].i); } }
  if (e.sans) { const iyi = Math.random() < e.sans[0], r = olayUygula(iyi ? e.sans[1] : e.sans[2]); out.unshift(iyi ? '🍀 ' + kkL('Şans yüzüne güldü', 'Luck was on your side') : '😞 ' + kkL('Şans yaver gitmedi', 'Luck was not on your side')); if (r) out.push(r); }
  return out.filter(Boolean).join(' · ');
}
// seçenek seçilebilir mi (bedeli yetiyor mu)
function olaySecebilir(e) { return !e.ode || olayYeter(olayMiktar(e.ode)); }
// olay o an anlamlı mı: gerekli bina/ordu var mı, ilk (iyi) seçeneğin bedeli karşılanıyor mu
function olayOrdu() { let n = 0; for (const k in U) n += S.ar[k] || 0; return n; }
const OLAY_SART = {
  hekim: function () { return S.han && hanYas(S.han.h) >= 40; },
  evlilik: function () { return S.han && S.han.cocuk.length < 3; },
  bilgin: function () { return (S.lv.univ || 0) >= 1; },
  demirci: function () { return (S.lv.iron || 0) >= 1 && olayOrdu() > 0; },
  talim: function () { return olayOrdu() > 0; },
  kervan: function () { return olayOrdu() > 0; },
  ayi: function () { return olayOrdu() > 0; },
  tapinak: function () { return (S.wave || 1) > 1; }
};
function olayUygun(o) { try { return (!OLAY_SART[o.id] || !!OLAY_SART[o.id]()) && olaySecebilir(o.s[0].e); } catch (e) { return false; } }
function olayYeni() {
  const son = (S.olayS || []).slice(-6), L = OLAYLAR.filter(function (o) { return son.indexOf(o.id) < 0 && olayUygun(o); });
  if (!L.length) { S.olayN = Date.now() + 4 * 60000; return; } // uygun olay yoksa biraz sonra yeniden bak
  const o = L[(Math.random() * L.length) | 0];
  S.olayP = { id: o.id, t: Date.now(), v: 2 }; S.olayS = son.concat([o.id]);
  try { sfx('tap'); } catch (e) { }
}
function olayTick() {
  if (!olayAcik()) return; const now = Date.now();
  if (!S.olayN) S.olayN = now + 4 * 60000;
  // eski sürümden kalan, artık uygun olmayan bekleyen olay kaldırılır
  if (S.olayP && !S.olayP.v) { const o = olayBul(); if (!o || !olayUygun(o)) { S.olayP = null; S.olayN = now + 60000; } else S.olayP.v = 2; }
  if (!S.olayP && now >= S.olayN) olayYeni();
}
function olayBul() { return S.olayP ? OLAYLAR.find(function (o) { return o.id === S.olayP.id; }) : null; }
function olaySec(i) {
  const o = olayBul(); if (!o) return; const s = o.s[i]; if (!s || !olaySecebilir(s.e)) return;
  const r = olayUygula(s.e);
  S.olayP = null; S.olayN = Date.now() + (10 + Math.random() * 8) * 60000; S.st.olay = (S.st.olay || 0) + 1;
  try { postaEkle('krallik', o.i + ' ' + kkL(o.b[0], o.b[1]), kkL('Kararın: ', 'Your choice: ') + kkL(s.t[0], s.t[1]) + (r ? ' — ' + r : ''), { ik: o.i }); } catch (e) { }
  try { sfx('coin'); } catch (e) { }
  save(); try { render(); } catch (e) { }
  olayModalSonuc(o, s, r);
}

/* ================= GÖRÜNÜM ================= */
function olayBannerHtml() {
  const o = olayBul(), b = kkBufHtml();
  if (!o && !b) return '';
  return (o ? '<button class="olayb" data-olay="1"><span class="olayi">' + o.i + '</span><span><b>' + kkL('Bir karar bekliyor', 'A decision awaits') + '</b><small>' + kkEsc(kkL(o.b[0], o.b[1])) + '</small></span><span class="hch">›</span></button>' : '') + (b ? '<div class="obufs">' + b + '</div>' : '');
}
function olayModalAc() {
  const o = olayBul(); if (!o) return; let m = $('olayM');
  if (!m) {
    m = document.createElement('div'); m.id = 'olayM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m) { olayModalKapat(); return; }
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.osec != null) olaySec(+b.dataset.osec);
      if (b.dataset.ox) olayModalKapat();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') olayModalKapat(); });
  }
  m.innerHTML = '<div class="olayk"><div class="olayh"><span class="olayi">' + o.i + '</span><b>' + kkEsc(kkL(o.b[0], o.b[1])) + '</b><button class="mini" data-ox="1" aria-label="' + kkL('Sonra', 'Later') + '">✕</button></div><p>' + kkEsc(kkL(o.m[0], o.m[1])) + '</p>' +
    o.s.map(function (s, i) { const ok = olaySecebilir(s.e), et = olayEtkiMetin(s.e); return '<button class="olays' + (i ? ' g' : '') + '" data-osec="' + i + '"' + (ok ? '' : ' disabled') + '><b>' + kkEsc(kkL(s.t[0], s.t[1])) + '</b><small>' + kkEsc(et || kkL('Bir şey değişmez', 'Nothing changes')) + (ok ? '' : ' · ' + kkL('kaynak yetmiyor', 'not enough resources')) + '</small></button>'; }).join('') +
    '<p class="olayn">' + kkL('Karar vermek zorunda değilsin; olay seni bekler.', 'You don’t have to decide now; the event will wait.') + '</p></div>';
  m.classList.remove('hide');
}
function olayModalSonuc(o, s, r) {
  const m = $('olayM'); if (!m) return;
  m.innerHTML = '<div class="olayk"><div class="olayh"><span class="olayi">' + o.i + '</span><b>' + kkEsc(kkL(s.t[0], s.t[1])) + '</b></div><p>' + kkEsc(r || kkL('Hayat olağan akışında sürüyor.', 'Life goes on as usual.')) + '</p><div class="btns"><button data-ox="1">' + kkL('Tamam', 'OK') + '</button></div></div>';
  m.classList.remove('hide');
}
function olayModalKapat() { const m = $('olayM'); if (m) m.classList.add('hide'); }
function olayRender() {
  const el = $('olayv'); if (!el) return;
  const h = olayAcik() ? olayBannerHtml() : '';
  if (el._h !== h) { el._h = h; el.innerHTML = h; el.classList.toggle('hide', !h); }
}
function olayInit() {
  const st = document.createElement('style');
  st.textContent = '#olayv{margin:0 0 10px}#olayv .olayb{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 12px;border-radius:12px;border:1px solid var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card));color:var(--ink);font:inherit;cursor:pointer;animation:olayn 2.4s ease-in-out infinite}#olayv .olayb>span:nth-child(2){flex:1;display:flex;flex-direction:column}#olayv .olayb small{color:var(--mute)}.olayi{font-size:24px;line-height:1}' +
    '@keyframes olayn{50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent)}}@media (prefers-reduced-motion:reduce){#olayv .olayb{animation:none}}' +
    '.obufs{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.obuf{font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:color-mix(in srgb,var(--acc) 14%,transparent);color:var(--acc2,var(--acc))}.obuf.kot{background:color-mix(in srgb,var(--lack) 16%,transparent);color:var(--lack)}' +
    '#olayM{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,14,12,.5)}#olayM.hide{display:none}.olayk{width:min(420px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--card);color:var(--ink);border-radius:16px;padding:14px 16px 16px;box-shadow:0 18px 50px rgba(0,0,0,.35);border:1px solid var(--line)}' +
    '.olayh{display:flex;align-items:center;gap:10px;margin-bottom:6px}.olayh b{flex:1;font-size:17px}.olayk>p{margin:4px 0 12px;line-height:1.45}.olays{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;text-align:left;margin:0 0 8px;padding:10px 12px}.olays small{font-weight:600;opacity:.85;line-height:1.35}.olayn{font-size:12px;color:var(--mute);margin:6px 0 0!important}';
  document.head.appendChild(st);
  // sekmelerin hemen üstünde
  const tabs = $('tabs'); if (tabs && !$('olayv')) { const d = document.createElement('div'); d.id = 'olayv'; d.className = 'hide'; tabs.parentNode.insertBefore(d, tabs); d.addEventListener('click', function (e) { if (e.target.closest('[data-olay]')) olayModalAc(); }); }
  setInterval(function () { try { olayTick(); olayRender(); } catch (e) { } }, 5000);
  try { olayTick(); } catch (e) { }
}
