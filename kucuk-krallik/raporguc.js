/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş raporunda güç karşılaştırması
   · rgAl(A, B): savaş başlarken (ordu.js fight, kkCap varken) iki tarafın çarpanlarını kaynak kaynak kaydeder
   · rgHtml(r): rapor ayrıntısında Sen / Düşman karşılaştırması, güç kaynakları, birlik çarpanları ve
     "Neden kazandın / kaybettin" çözümlemesi. Yalnızca bu sürümden sonra kaydedilen raporlarda görünür.
   Yalnızca tanımlar içerir; ana oyun betiğinden önce yüklenir. */

function rgYuv(x) { return Math.round(x * 1000) / 1000; }
function rgSv(k) { return (typeof S !== 'undefined' && S && S.lv && S.lv[k]) || 0; }
function rgDene(f, v) { try { const x = f(); return typeof x === 'number' && isFinite(x) && x > 0 ? x : v; } catch (e) { return v; } }

function rgAl(A, B) {
  try {
    const f = []; // [anahtar, değer, etki: 'b' ikisi, 'w' vuruş, 'a' can, düzey metni]
    const ekle = function (k, x, t, sv) { f.push([k, rgYuv(x), t, sv == null ? '' : String(sv)]); };
    const L = S.lv || {};
    ekle('tatk', 1 + kkEgitBon(L.tatk), 'w', L.tatk || 0);
    ekle('tdef', 1 + kkEgitBon(L.tdef), 'a', L.tdef || 0);
    ekle('val', 1 + rgDene(vb, 0), 'b', fmt(S.val || 0));
    ekle('tac', 1 + .005 * Math.min(kkTacKaz(), 60), 'b', kkTacKaz());
    ekle('war', 1 + .01 * ((S.sk && S.sk.war) || 0), 'b', (S.sk && S.sk.war) || 0);
    ekle('rel', 1 + .01 * (S.rel || 0), 'b', S.rel || 0);
    ekle('zafer', 1 + wonV('zafer'), 'b', S.won ? (S.won.zafer || 0) : 0);
    ekle('crT', 1 + rgDene(function () { return crB('savas'); }, 0), 'b', S.crTree ? (S.crTree.savas || 0) : 0);
    const k = S.komutan;
    if (k) {
      const e = k.eq || {}, g = typeof komkGucOran === 'function' ? komkGucOran(k) : (k.tip === 'hazine' ? .004 : .01);
      // 17.308: seferde birlik lideri (kale komutanı değil); komutansızsa yalnız donanım
      let A = null; try { A = typeof komkAktif === 'function' ? komkAktif() : null; } catch (x) { }
      const kad = A ? komkAd(A.def) : (Array.isArray(window._kahAktif) ? kkL('Komutansız', 'No commander') : k.ad), ksv = A ? (A.c.sv || 1) : (Array.isArray(window._kahAktif) ? 0 : (k.sv || 1));
      ekle('kom', 1 + g * ksv + .005 * ((e.kilic || 0) + (e.zirh || 0)), 'b', String(kad || '').replace(/\|/g, ' ') + '|' + ksv + '|' + (e.kilic || 0) + '|' + (e.zirh || 0));
      ekle('kart', rgDene(function () { return komkOzelGuc(); }, 1), 'b', typeof komk === 'function' ? Object.keys(komk().k || {}).length : '');
    }
    ekle('mut', 1 + .06 * rgDene(kkMuttefikSay, 0), 'b', rgDene(kkMuttefikSay, 0));
    const ars = rgDene(function () { return arsCarp('guc'); }, 1), lnc = rgDene(function () { return lncCarp('guc'); }, 1);
    ekle('ars', ars, 'b', '');
    const cgc = rgDene(function () { return cagCarp('guc'); }, 1);
    ekle('lnc', lnc / ars / cgc, 'b', '');
    ekle('cag', cgc, 'b', typeof SN !== 'undefined' ? SN[stg(S.lv) - 1] : '');
    ekle('tak', window._takCarp && !window._kkGucHesap ? window._takCarp : 1, 'b', '');
    ekle('kah', rgDene(function () { return kahGuc(window._kahAktif); }, 1), 'b', Array.isArray(window._kahAktif) ? window._kahAktif.length : 0);
    ekle('buf', rgDene(function () { return kkBuf('guc'); }, 1), 'b', '');
    ekle('han', rgDene(function () { return hanCarp('guc'); }, 1), 'b', '');
    let pw = 1, pa = 1; f.forEach(function (x) { if (x[2] !== 'a') pw *= x[1]; if (x[2] !== 'w') pa *= x[1]; });
    const rw = mA / pw, ra = hA / pa;
    if (Math.abs(rw - 1) > .015) ekle('dig', rw, 'w', '');
    if (Math.abs(ra - 1) > .015) {
      const sur = (1 + (L.wall || 0) * .12) * (1 + wonV('kale'));
      if (Math.abs(ra - sur) < .03 && sur > 1) ekle('sur', ra, 'a', L.wall || 0); else ekle('dig', ra, 'a', '');
    }
    // baş komutanın saldırı ve savunma puanı: birlik çarpanlarına girer (genel çarpana değil), ayrıca gösterilir
    if (typeof komkSDCarp === 'function' && typeof komkAktif === 'function' && komkAktif()) {
      const st = typeof komkSt === 'function' ? komkSt(komkAktif().def) : ['', ''];
      ekle('bsw', rgDene(function () { return komkSDCarp('w'); }, 1), 'w', st[0]);
      ekle('bsa', rgDene(function () { return komkSDCarp('a'); }, 1), 'a', st[1]);
    }
    const u = {}, e2 = {};
    Object.keys(U).forEach(function (b) {
      if (!(A[b] || 0) && !(B[b] || 0)) return;
      const hv = rgDene(function () { return hvU(b); }, 1);
      if (A[b]) u[b] = { w: L[KW[b]] || 0, a: L[KA[b]] || 0, o: L[{ inf: 'oInf', spear: 'oSpear', arch: 'oArch', cav: 'oCav', cat: 'kSiege', mage: 'oMage' }[b]] || 0, e: L[{ inf: 'eInf', spear: 'eSpear', arch: 'eArch', cav: 'eCav', cat: 'eCat', mage: 'eMage' }[b]] || 0, k: L[b] || 0, z: typeof szZirh === 'function' ? rgYuv(szZirh(b, true)) : 0, at: rgYuv(mA * tW(b) * (b === 'cat' ? 1.5 : 1) * hv), hp: rgYuv(hA * tA(b)), hv: rgYuv(hv) };
      if (B[b]) e2[b] = { at: rgYuv(mB * hv), hp: rgYuv(hB), hv: rgYuv(hv), z: typeof szZirh === 'function' ? szZirh(b, false) : 0 };
    });
    return { mA: rgYuv(mA), hA: rgYuv(hA), mB: rgYuv(mB), hB: rgYuv(hB), f: f, u: u, e: e2, foc: S.taktik && S.taktik !== 'dengeli' ? S.taktik : null };
  } catch (er) { return null; }
}

const RG_AD = {
  tatk: ['Vuruş eğitimi', 'Attack training'], tdef: ['Savunma eğitimi', 'Defence training'], val: ['Valhalla (krallık değeri)', 'Valhalla (kingdom value)'],
  tac: ['Taçlar', 'Crowns'], war: ['Lord yeteneği: Savaş', 'Lord skill: War'], rel: ['Kalıntılar', 'Relics'], zafer: ['Zafer anıtı', 'Victory monument'],
  crT: ['Taç ağacı: Savaş', 'Crown tree: War'], kom: ['Lider komutan', 'Lead commander'], kart: ['Komutan koleksiyonu', 'Commander collection'], bsw: ['Komutanların saldırısı (baş ve seferdekiler)', 'Commanders’ attack (lead and marching)'], bsa: ['Komutanların savunması (baş ve seferdekiler)', 'Commanders’ defence (lead and marching)'], mut: ['Müttefikler', 'Allies'],
  ars: ['Araştırma', 'Research'], lnc: ['Lonca', 'Guild'], tak: ['Taktik eşleşmesi', 'Tactic match-up'], kah: ['Sefer komutanları', 'March commanders'],
  buf: ['Olay / iksir etkisi', 'Event / potion effect'], han: ['Hanedan', 'Dynasty'], sur: ['Sur ve kale', 'Walls and keep'], cag: ['Çağ bonusu', 'Age bonus'], dig: ['Diğer', 'Other']
};
function rgYuzde(x) { const p = Math.round((x - 1) * 1000) / 10; return (p >= 0 ? '+' : '−') + '%' + String(Math.abs(p)).replace('.', kkL(',', '.')); }
function rgSvMetin(k, sv) {
  if (sv === '' || sv == null) return '';
  if (k === 'kom') { const p = String(sv).split('|'); if (p.length === 3) p.unshift(''); return (p[0] ? p[0] + ' · ' : '') + kkL('Sv ', 'Lv ') + p[1] + (+p[2] || +p[3] ? ' · ' + kkL('kılıç ', 'sword ') + p[2] + ' · ' + kkL('zırh ', 'armour ') + p[3] : ''); }
  if (k === 'bsw') return '⚔️ ' + sv + '/10';
  if (k === 'bsa') return '🛡️ ' + sv + '/10';
  if (k === 'cag') return String(sv);
  if (k === 'val') return kkL('değer ', 'value ') + sv;
  if (k === 'tac') return sv + kkL(' taç', ' crowns');
  if (k === 'kart') return sv + kkL(' kart', ' cards');
  if (k === 'mut') return sv + kkL(' müttefik', ' allies');
  if (k === 'kah') return sv + kkL(' komutan', ' commanders');
  if (k === 'rel') return sv + kkL(' kalıntı', ' relics');
  if (k === 'zafer') return sv + kkL(' anıt', ' monuments');
  return kkL('Sv ', 'Lv ') + sv;
}
function rgOn(x) { return String(Math.round(x * 10) / 10).replace('.', kkL(',', '.')); }
function rgX(x) { return '×' + (Math.round(x * 100) / 100).toFixed(2).replace('.', kkL(',', '.')); }
function rgGuc(r) {
  const g = r.guc; let pa = 0, ta = 0, pe = 0, te = 0;
  for (const k in r.A0) if (U[k] && g.u[k]) { pa += r.A0[k] * AT[k] * g.u[k].at; ta += r.A0[k] * HP[k] * g.u[k].hp; }
  for (const k in r.E0) if (U[k] && g.e[k]) { pe += r.E0[k] * AT[k] * g.e[k].at; te += r.E0[k] * HP[k] * g.e[k].hp; }
  return { pa: pa, ta: ta, pe: pe, te: te, oran: pe && te ? Math.sqrt((pa * ta) / (pe * te)) : 9 };
}
function rgDusmanKaynak(r) {
  const g = r.guc, sat = [], ad = String(r.ad || '');
  const olc = g.mB;
  let kay = kkL('Hedefin seviyesi', 'Target level');
  if (r.kind === 'wave') kay = kkL('Dalga seviyesi (dalga başına +%2)', 'Wave level (+2% per wave)') + (/Boss/.test(ad) ? kkL(' · Boss ×1,3', ' · Boss ×1.3') : '');
  else if (r.kind === 'lord') kay = kkL('Lord kademesi (kademe başına +%2,5)', 'Lord tier (+2.5% per tier)');
  else if (r.yer === 'savunma') kay = kkL('Baskıncıların tehdit düzeyi', 'Raider threat level');
  sat.push([kay, olc, 'b']);
  if (Math.abs(g.hB - g.mB) > .01) sat.push([kkL('Düşman can çarpanı', 'Enemy HP multiplier'), g.hB, 'a']);
  return sat;
}
function rgHtml(r) {
  const g = r.guc; if (!g || !g.f) return '';
  const G = rgGuc(r), sw = kkL('Vuruş', 'Attack'), sa = kkL('Can', 'HP'), sb = kkL('İkisi de', 'Both');
  let h = '<section class="rgs"><p class="rbas">⚖️ ' + kkL('Güç karşılaştırması', 'Strength comparison') + '</p>';
  const ust = function (a, b) { return a > b * 1.05 ? ' class="rgi"' : a < b / 1.05 ? ' class="rgk"' : ''; };
  h += '<div class="rt"><table class="rtab rgt"><tr><th></th><th>🔵 ' + kkL('Sen', 'You') + '</th><th>🔴 ' + kkL('Düşman', 'Enemy') + '</th></tr>' +
    '<tr><td>' + kkL('Asker', 'Soldiers') + '</td><td' + ust(kkTot(r.A0), kkTot(r.E0)) + '>' + fmt(kkTot(r.A0)) + '</td><td>' + fmt(kkTot(r.E0)) + '</td></tr>' +
    '<tr><td>' + kkL('Genel vuruş çarpanı', 'Overall attack mult.') + '</td><td' + ust(g.mA, g.mB) + '>' + rgX(g.mA) + '</td><td>' + rgX(g.mB) + '</td></tr>' +
    '<tr><td>' + kkL('Genel can çarpanı', 'Overall HP mult.') + '</td><td' + ust(g.hA, g.hB) + '>' + rgX(g.hA) + '</td><td>' + rgX(g.hB) + '</td></tr>' +
    '<tr><td>' + kkL('Toplam saldırı gücü', 'Total attack power') + '</td><td' + ust(G.pa, G.pe) + '>' + fmt(Math.round(G.pa)) + '</td><td>' + fmt(Math.round(G.pe)) + '</td></tr>' +
    '<tr><td>' + kkL('Toplam dayanıklılık', 'Total toughness') + '</td><td' + ust(G.ta, G.te) + '>' + fmt(Math.round(G.ta)) + '</td><td>' + fmt(Math.round(G.te)) + '</td></tr>' +
    '<tr class="rtop"><td>' + kkL('Savaş gücü oranı', 'Battle power ratio') + '</td><td colspan="2">' + (G.oran >= 9 ? '—' : (Math.round(G.oran * 100) / 100).toString().replace('.', kkL(',', '.')) + kkL(' : 1 ', ' : 1 ') + (G.oran >= 1 ? kkL('(senin lehine)', '(in your favour)') : kkL('(düşman lehine)', '(in the enemy’s favour)'))) + '</td></tr></table></div>';
  h += '<p class="rgnot">' + kkL('Saldırı gücü = asker sayısı × vuruş × çarpanlar; dayanıklılık = asker × can × çarpanlar. Asker türü karşıtlıkları (×2 / ×½) bu sayılara dahil değil.', 'Attack power = soldiers × unit attack × multipliers; toughness = soldiers × HP × multipliers. Counters (×2 / ×½) are not included.') + '</p>';
  // kaynaklar
  h += '<p class="rbas">🧩 ' + kkL('Güç kaynakları', 'Sources of strength') + '</p><div class="rt"><table class="rtab rgt rgk2"><tr><th>' + kkL('Kaynak', 'Source') + '</th><th>' + kkL('Etki', 'Effect') + '</th><th>' + kkL('Neyi', 'On') + '</th></tr>';
  const aktif = g.f.filter(function (x) { return Math.abs(x[1] - 1) > .0005; }), bos = g.f.filter(function (x) { return Math.abs(x[1] - 1) <= .0005 && x[0] !== 'dig' && x[0] !== 'buf' && x[0] !== 'han' && x[0] !== 'tak'; });
  h += aktif.map(function (x) { const a = RG_AD[x[0]] || [x[0], x[0]], sv = rgSvMetin(x[0], x[3]); return '<tr><td>🔵 ' + kkEsc(kkL(a[0], a[1])) + (sv ? ' <small>' + kkEsc(sv) + '</small>' : '') + '</td><td class="' + (x[1] >= 1 ? 'rgi' : 'rgk') + '">' + rgYuzde(x[1]) + '</td><td>' + (x[2] === 'w' ? sw : x[2] === 'a' ? sa : sb) + '</td></tr>'; }).join('');
  if (!aktif.length) h += '<tr><td colspan="3">🔵 ' + kkL('Hiç güçlendirme yok', 'No boosts') + '</td></tr>';
  h += rgDusmanKaynak(r).map(function (x) { return '<tr class="rgd"><td>🔴 ' + kkEsc(x[0]) + '</td><td class="' + (x[1] >= 1 ? 'rgi' : 'rgk') + '">' + rgYuzde(x[1]) + '</td><td>' + (x[2] === 'a' ? sa : sb) + '</td></tr>'; }).join('');
  h += '</table></div>';
  if (bos.length) h += '<p class="rgnot">' + kkL('Kullanılmayan kaynaklar: ', 'Unused sources: ') + kkEsc(bos.map(function (x) { const a = RG_AD[x[0]] || [x[0], x[0]]; return kkL(a[0], a[1]); }).join(', ')) + '</p>';
  h += '<p class="rgnot">' + kkL('Düşman askerlerinin teçhizatı, araştırması ya da komutanı yoktur; gücü yalnızca seviyesinden (ve hava ile taktikten) gelir.', 'Enemy troops have no equipment, research or commander; their strength comes only from their level (plus weather and tactic).') + '</p>';
  // birlikler
  const bs = Object.keys(U).filter(function (b) { return g.u[b] || g.e[b]; });
  if (bs.length) {
    h += '<p class="rbas">🛡️ ' + kkL('Asker çarpanları', 'Unit multipliers') + '</p><div class="rt"><table class="rtab rgt"><tr><th>' + kkL('Asker', 'Unit') + '</th><th>' + kkL('Teçhizat', 'Gear') + '</th><th>' + sw + ' 🔵/🔴</th><th>' + sa + ' 🔵/🔴</th></tr>';
    h += bs.map(function (b) {
      const u = g.u[b], e = g.e[b];
      const tc = u ? '<small>' + kkL('S', 'W') + u.w + ' · ' + kkL('Z', 'A') + u.a + (u.o ? ' · ' + kkL('U', 'S') + u.o : '') + (u.e ? ' · ' + kkL('Ş', 'E') + u.e : '') + (u.z ? '<br>🛡 ' + kkL('zırh ', 'armour ') + String(Math.round(u.z * 10) / 10).replace('.', kkL(',', '.')) + (e && e.z ? ' / ' + e.z : '') : '') + '</small>' : (e && e.z ? '<small>🛡 ' + kkL('zırh ', 'armour ') + e.z + '</small>' : '–');
      const hv = (u || e).hv !== 1 ? ' <small class="' + ((u || e).hv > 1 ? 'rgi' : 'rgk') + '">' + (typeof HAVA !== 'undefined' && r.hava && HAVA[r.hava] ? HAVA[r.hava].i : '☁') + rgX((u || e).hv) + '</small>' : '';
      return '<tr><td>' + kkEsc(kkT(U[b].n)) + hv + '</td><td>' + tc + '</td><td>' + (u ? '<span' + (e ? ust(u.at, e.at) : '') + '>' + rgX(u.at) + '</span>' : '–') + ' / ' + (e ? rgX(e.at) : '–') + '</td><td>' + (u ? '<span' + (e ? ust(u.hp, e.hp) : '') + '>' + rgX(u.hp) + '</span>' : '–') + ' / ' + (e ? rgX(e.hp) : '–') + '</td></tr>';
    }).join('') + '</table></div><p class="rgnot">' + kkL('S silah · Z zırh · U uzmanlık · Ş seçkinler (Sv). Katapult vuruşu ×1,5 dahil. 🛡 zırh (sen / düşman): gelen hasarı azaltır; ok zırha az işler, katapult deler. Cephe: piyade, mızrakçı ve süvari önde; okçu ve katapult arkada. Ön saf düşmeden piyade ve mızrakçı arkaya vuramaz, süvari 3. turdan sonra kanattan dalar; ilk turda okçular önce vurur.', 'W weapon · A armour · S speciality · E elite (Lv). Catapult ×1.5 included. 🛡 armour (you / enemy): reduces damage taken; arrows barely pierce, catapults pierce well. Formation: infantry, spearmen and cavalry in front; archers and catapults behind. Until the front falls infantry and spearmen cannot reach the back; cavalry flanks from round 3; archers strike first in round 1.') + '</p>';
  }
  h += rgAnaliz(r, G);
  return h + '</section>';
}
function rgAnaliz(r, G) {
  const N = rgNedenler(r, G), neden = N.neden, oneri = N.oneri;
  return rgAnalizHtml(r, neden, oneri);
}
function rgNedenler(r, G) {
  const g = r.guc, neden = [], oneri = [];
  // en çok hasar veren düşman birliği ve karşıtı
  let dusEn = null, dusX = 0, benEn = null, benX = 0;
  if (r.mx) for (const key in r.mx) { const p = key.slice(2).split('>'), a = p[0]; if (!U[a]) continue; if (key[0] === 'B') { if (r.mx[key] > dusX) { dusX = r.mx[key]; dusEn = a; } } else if (r.mx[key] > benX) { benX = r.mx[key]; benEn = a; } }
  const nA = kkTot(r.A0), nE = kkTot(r.E0);
  if (nA && nE) {
    const q = nA / nE;
    if (q < .8) neden.push(kkL('Düşman sayıca ', 'The enemy had ') + rgOn(1 / q) + kkL(' kat kalabalıktı.', '× more soldiers.'));
    else if (q > 1.25) neden.push(kkL('Sayıca ', 'You had ') + rgOn(q) + kkL(' kat üstündün.', '× more soldiers.'));
  }
  const cq = Math.sqrt((g.mA * g.hA) / (g.mB * g.hB));
  if (cq > 1.1) neden.push(kkL('Güçlendirmelerin seni asker başına ', 'Your boosts made each soldier ') + rgYuzde(cq) + kkL(' daha güçlü yaptı.', ' stronger.'));
  else if (cq < .9) neden.push(kkL('Düşmanın seviyesi, asker başına senden ', 'The enemy level made each of their soldiers ') + rgYuzde(1 / cq) + kkL(' güçlüydü.', ' stronger than yours.'));
  if (dusEn) {
    const kars = Object.keys(r.A0).filter(function (k) { return U[k] && r.A0[k] && mul(dusEn, k) > 1; });
    if (kars.length) neden.push(kkL('Düşmanın ', 'The enemy’s ') + '<b>' + kkEsc(kkT(U[dusEn].n)) + '</b>' + kkL(' askerleri ', ' got double damage against your ') + kkEsc(kars.map(function (k) { return kkT(U[k].n); }).join(', ')) + kkL(' askerlerine iki kat vurdu.', '.'));
  }
  if (benEn && r.win) neden.push(kkL('En çok hasarı ', 'Most of your damage came from ') + '<b>' + kkEsc(kkT(U[benEn].n)) + '</b>' + kkL(' verdi.', '.'));
  if (r.tak && r.dtak && typeof takSonuc === 'function') { const s = takSonuc(r.tak, r.dtak); if (s > 0) neden.push(kkL('Taktiğin düşmanınkini yendi.', 'Your tactic beat the enemy’s.')); else if (s < 0) neden.push(kkL('Düşmanın taktiği seninkini yendi.', 'The enemy’s tactic beat yours.')); }
  let hvK = null; for (const b in g.u) if (g.u[b].hv < 1) hvK = b; if (hvK && !r.win) neden.push(kkL('Hava ', 'The weather weakened your ') + kkEsc(kkT(U[hvK].n)) + kkL(' askerlerini zayıflattı.', '.'));
  if (!r.win) {
    // 1) karşıt birlik
    if (dusEn) { let iyi = null; for (const k in U) if (mul(k, dusEn) > 1 && (!iyi || (S.ar[k] || 0) > (S.ar[iyi] || 0))) iyi = k; if (iyi) oneri.push(kkL('En çok hasarı ', 'Most damage came from ') + '<b>' + kkEsc(kkT(U[dusEn].n)) + '</b>' + kkL(' verdi; ona karşı ', '; train more ') + '<b>' + kkEsc(kkT(U[iyi].n)) + '</b>' + kkL(' yetiştir (iki kat hasar).', ' (double damage against them).')); }
    // 2) en çok kayıp veren birliğin en düşük teçhizatı
    let kay = null, kx = 0; for (const b in g.u) { const l = (r.A0[b] || 0) - (r.A1[b] || 0); if (l > kx) { kx = l; kay = b; } }
    if (kay) {
      const u = g.u[kay], ws = [[KW[kay], u.w], [KA[kay], u.a]].sort(function (a, b) { return a[1] - b[1]; })[0];
      if (ws[1] < u.k && D[ws[0]]) oneri.push('<b>' + kkEsc(kkT(U[kay].n)) + '</b>' + kkL(' en çok kaybı verdi. ', ' took the heaviest losses. ') + kkEsc(kkT(D[ws[0]].n)) + kkL(' Sv ' + ws[1] + ' (kışla Sv ' + u.k + ' izin veriyor) — her seviye +%10.', ' is Lv ' + ws[1] + ' (barracks allows ' + u.k + ') — +10% per level.'));
    }
    // 3) genel eğitim / taktik / büyüklük
    const L = S.lv || {};
    if (r.tak && r.dtak && typeof takSonuc === 'function' && takSonuc(r.tak, r.dtak) < 0 && typeof TAK !== 'undefined') { let iy = null; for (const t in TAK) if (TAK[t].yener === r.dtak) iy = t; if (iy) oneri.push(kkL('Düşman ', 'The enemy used ') + kkEsc(takAd(r.dtak)) + kkL(' kullandı; ', '; ') + '<b>' + kkEsc(takAd(iy)) + '</b>' + kkL(' onu yener.', ' beats it.')); }
    if (oneri.length < 3 && G.oran < .75) { const k = Math.ceil((1 / (G.oran * G.oran) - 1) * 10) * 10; oneri.push(kkL('Ordun yaklaşık ', 'Your army needs roughly ') + '<b>%' + Math.min(k, 900) + '</b>' + kkL(' daha güçlü olmalıydı: daha çok asker ya da daha yüksek çarpan.', ' more strength: more soldiers or higher multipliers.')); }
    if (oneri.length < 3 && (L.tatk || 0) <= (L.tdef || 0) && D.tatk) oneri.push(kkEsc(kkT(D.tatk.n)) + kkL(' Sv ' + (L.tatk || 0) + ': her seviye tüm ordunun vuruşunu +%1, her 10 seviye ayrıca +%3 artırır.', ' Lv ' + (L.tatk || 0) + ': each level adds +1% attack to the whole army, +3% more every 10 levels.'));
    else if (oneri.length < 3 && D.tdef) oneri.push(kkEsc(kkT(D.tdef.n)) + kkL(' Sv ' + (L.tdef || 0) + ': her seviye tüm ordunun canını +%1, her 10 seviye ayrıca +%3 artırır.', ' Lv ' + (L.tdef || 0) + ': each level adds +1% HP to the whole army, +3% more every 10 levels.'));
  }
  return { neden: neden, oneri: oneri };
}
function rgAnalizHtml(r, neden, oneri) {
  let h = '<p class="rbas">' + (r.win ? '🏆 ' + kkL('Neden kazandın', 'Why you won') : '🔎 ' + kkL('Neden kaybettin', 'Why you lost')) + '</p>';
  h += '<ul class="rl">' + (neden.length ? neden : [kkL('İki taraf yakın güçteydi; sonucu asker türü karşıtlıkları belirledi.', 'Both sides were close; counters decided it.')]).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
  if (oneri.length) h += '<p class="rbas">💡 ' + kkL('Bir dahaki sefere', 'Next time') + '</p><ul class="rl rone">' + oneri.slice(0, 3).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
  return h;
}
function rgInit() {
  const st = document.createElement('style');
  st.textContent = '.rgs .rgt td,.rgs .rgt th{font-size:12px;vertical-align:top}.rgs .rgt td small{color:var(--mute);font-weight:700}' +
    '.rgs .rgi{color:#3f9a4a;font-weight:800}.rgs .rgk{color:#c0504a;font-weight:800}.rgs .rgd td{background:color-mix(in srgb,#c0504a 8%,transparent)}' +
    '.rgs .rgnot{font-size:11px;color:var(--mute);margin:4px 2px 8px;line-height:1.35}.rgs .rgk2 td:nth-child(2){white-space:nowrap}';
  document.head.appendChild(st);
}
