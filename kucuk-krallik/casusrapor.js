/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Görsel casus raporu (17.310)
   Casus raporları savaş raporunun görsel dilini kullanır (Erdal istedi): durum bandı, güç karşılaştırma çubuğu,
   ordun ile düşmanın karşı karşıya (birim resimleri), binalar simgeli, depo ve tahmini yağma kaynak kutuları,
   düşman taktiği ve onu yenen taktik, istihbarat bonusu çipi.
   Mektuba ek.cs olarak yapılı veri yazılır; posta.js mektubu açarken kkCasusRap(m.cs) çağırır.
   Eski (düz metin) casus mektupları olduğu gibi görünür.
   cs = { k:'oy'|'npc', ad, A:{benim ordum}, E:{düşman ordusu}, P:benim gücüm, Q:düşman gücü,
          sv, sur, ku, dep:{w,s,g}, yag:{w,s}, yp, en:durum yazısı, tak, bon, ist:bonus bitişi } */
function kkCsOrdu(o) { const t = {}; for (const k in (o || {})) if (typeof U !== 'undefined' && U[k] && +o[k] >= .5) t[k] = Math.round(+o[k]); return t; }
/* rapor anındaki kendi ordun (evdeki + seferdeki) ve gücün */
function kkCsBen() {
  const A = {};
  try { const ev = window._kkEvAr || S.ar || {}; for (const k in U) if (ev[k] >= .5) A[k] = Math.round(ev[k]); (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) if (U[k]) A[k] = (A[k] || 0) + Math.round(m.A[k] || 0); }); } catch (e) { }
  let P = 0; try { P = typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : 0; } catch (e) { }
  try { if (!(P > 0)) P = kkOrduGuc(A); } catch (e) { }
  return { A: kkCsOrdu(A), P: Math.round(P) };
}
function kkCsResVar(k) { return { main: 1, wall: 1, tower: 1, store: 1 }[k]; }
function kkCsTot(o) { let t = 0; for (const k in (o || {})) t += +o[k] || 0; return t; }
function kkCsBirlik(k, n, dus) {
  return '<div class="rvu"><span class="rvth' + (dus ? ' e' : '') + '"><img src="kucuk-krallik/birim/' + k + '.webp" alt="" loading="lazy"></span><span><b>' + kkEsc(kkT(U[k].n)) + '</b><small>' + fmt(n) + '</small></span></div>';
}
function kkCsKutu(k, n, ad, cls) {
  return '<span class="rvlt' + (cls ? ' ' + cls : '') + '"><img src="kucuk-krallik/ikon/k-' + k + '.webp" alt="" loading="lazy"><span>' + fmt(n) + '<small>' + kkEsc(ad) + '</small></span></span>';
}
function kkCasusRap(cs) {
  if (!cs || typeof cs !== 'object') return '';
  const E = cs.E || {}, A = cs.A || {}, oyn = cs.k === 'oy', acik = !cs.en;
  let h = '<div class="csr">';
  // durum bandı
  const alt = [];
  if (oyn) alt.push(acik ? kkL('Saldırıya açık', 'Open to attack') : String(cs.en));
  if (cs.tak && typeof TAK !== 'undefined' && TAK[cs.tak]) alt.push(kkL('taktik: ', 'tactic: ') + kkL(TAK[cs.tak].n[0], TAK[cs.tak].n[1]));
  h += '<div class="rvband csb' + (oyn && !acik ? ' kot' : '') + '"><span class="rvbi csbi"><img loading="lazy" src="kucuk-krallik/harita/casus.webp" alt="" onerror="this.replaceWith(\'🕵️\')"></span><div><b>' + kkEsc((oyn && !acik ? kkL('Korunuyor', 'Protected') : kkL('İstihbarat tamam', 'Intel gathered')).toLocaleUpperCase(kkL('tr', 'en'))) + '</b>' + (alt.length ? '<small>' + kkEsc(alt.join(' · ')) + '</small>' : '') + '</div></div>';
  // güç karşılaştırması
  const P = +cs.P || 0, Q = +cs.Q || 0;
  if (P > 0 && Q > 0) {
    const o = P / Q, pb = P / (P + Q) * 100, ust = o >= 1.15, alt2 = o < .87;
    const dr = ust ? kkL('Sen güçlüsün', 'You are stronger') : alt2 ? kkL('Düşman güçlü', 'Enemy is stronger') : kkL('Başa baş', 'Even match');
    h += '<div class="csguc"><div class="csgy"><span class="b">🔵 ' + kkL('Gücün', 'Your power') + ' <b>' + fmt(P) + '</b></span><span class="e"><b>' + fmt(Q) + '</b> ' + kkL('Düşman', 'Enemy') + ' 🔴</span></div>' +
      '<div class="csbar"><i style="width:' + pb.toFixed(1) + '%"></i></div>' +
      '<div class="csgd ' + (ust ? 'iyi' : alt2 ? 'kot' : 'orta') + '">' + (ust ? '✅ ' : alt2 ? '⚠️ ' : '⚖️ ') + kkEsc(dr) + ' · ' + String(Math.round(o * 100) / 100).replace('.', kkL(',', '.')) + ' : 1</div>' +
      '<small class="csnot">' + kkL('Tahmini güç: asker sayısı, vuruş ve can ile güçlendirmeler. Taktik, komutan ve istihbarat bonusu savaşta ayrıca etkiler.', 'Estimated power: soldiers, attack and health with boosts. Tactics, commanders and the intel bonus also count in battle.') + '</small></div>';
  }
  // ordular karşı karşıya
  const ka = Object.keys(U).filter(function (k) { return A[k]; }), ke = Object.keys(U).filter(function (k) { return E[k]; });
  const sol = '<div class="rvcol"><p class="rvch">🔵 ' + kkL('ORDUN', 'YOUR ARMY') + '</p>' + (ka.length ? ka.map(function (k) { return kkCsBirlik(k, A[k]); }).join('') : '<p class="eff"><small>' + kkL('askerin yok', 'no soldiers') + '</small></p>') + '<p class="rvtot">' + fmt(kkCsTot(A)) + '</p></div>';
  const sag = '<div class="rvcol e"><p class="rvch">🔴 ' + kkEsc(String(cs.ad || kkL('DÜŞMAN', 'ENEMY')).toLocaleUpperCase(kkL('tr', 'en'))) + '</p>' + (ke.length ? ke.map(function (k) { return kkCsBirlik(k, E[k], 1); }).join('') : '<p class="eff"><small>' + kkL('asker görülmedi', 'no soldiers seen') + '</small></p>') + '<p class="rvtot">' + fmt(kkCsTot(E)) + '</p></div>';
  h += '<p class="rvsec">' + kkL('Ordular', 'Armies') + '</p><div class="rvvs">' + sol + '<span class="rvmid">VS</span>' + sag + '</div>';
  // binalar
  const B = [];
  if (cs.sv) B.push(['main', kkL('Ana bina', 'Town hall'), cs.sv]);
  if (cs.sur != null) B.push(['wall', kkL('Sur', 'Wall'), cs.sur]);
  if (cs.ku != null) B.push(['tower', kkL('Gözcü kulesi', 'Watchtower'), cs.ku]);
  if (B.length) h += '<p class="rvsec">' + kkL('Savunma', 'Defences') + '</p><div class="csbina">' + B.map(function (b) {
    return '<span class="csbn"><img src="kucuk-krallik/bina/' + b[0] + '.webp" alt="" loading="lazy"><span><b>' + kkL('Sv ', 'Lv ') + fmt(b[2]) + '</b><small>' + kkEsc(b[1]) + '</small></span></span>';
  }).join('') + '</div>';
  // depo ve yağma
  const RA = { w: kkL('odun', 'wood'), s: kkL('taş', 'stone'), g: kkL('altın', 'gold') };
  if (cs.dep) {
    const k = ['w', 's', 'g'].filter(function (r) { return cs.dep[r] > 0; });
    h += '<p class="rvsec">' + kkL('Depoda', 'In storage') + '</p><div class="rvloot">' + (k.length ? k.map(function (r) { return kkCsKutu(r, cs.dep[r], RA[r], 'cssoluk'); }).join('') : '<span class="eff"><small>' + kkL('boş', 'empty') + '</small></span>') + '</div>';
  }
  if (cs.yag) {
    const k = ['w', 's'].filter(function (r) { return cs.yag[r] > 0; });
    h += '<p class="rvsec">' + kkL('Kazanırsan yağma', 'Plunder if you win') + (cs.yp ? ' · %' + Math.round(cs.yp * 100) : '') + '</p><div class="rvloot">' + (k.length ? k.map(function (r) { return kkCsKutu(r, cs.yag[r], RA[r]); }).join('') : '<span class="eff"><small>' + kkL('alınacak bir şey yok', 'nothing to take') + '</small></span>') + '</div>' +
      '<p class="eff csnot"><small>' + kkL('En çok sağ kalan askerlerinin taşıyabildiği kadar; altın yağmalanmaz. Sur yükseldikçe oran düşer.', 'At most what your surviving soldiers can carry; gold is never plundered. Higher walls lower the rate.') + '</small></p>';
  }
  // ipuçları
  const C = [];
  if (cs.tak && typeof TAK !== 'undefined' && TAK[cs.tak]) {
    const yen = Object.keys(TAK).find(function (t) { return TAK[t].yener === cs.tak; });
    C.push('<span class="rvchip"><i>' + (typeof takIk === 'function' ? takIk(cs.tak) : TAK[cs.tak].i) + '</i><span>' + kkL('Düşman taktiği kesin: ', 'Enemy tactic is certain: ') + '<b>' + kkEsc(kkL(TAK[cs.tak].n[0], TAK[cs.tak].n[1])) + '</b></span></span>');
    if (yen) C.push('<span class="rvchip csiyi"><i>' + (typeof takIk === 'function' ? takIk(yen) : TAK[yen].i) + '</i><span>' + kkL('Yenmek için seç: ', 'Pick to beat it: ') + '<b>' + kkEsc(kkL(TAK[yen].n[0], TAK[yen].n[1])) + '</b> (+%' + Math.round((typeof TAK_ARTI !== 'undefined' ? TAK_ARTI : .2) * 100) + ')</span></span>');
  }
  if (cs.bon) C.push('<span class="rvchip' + (!cs.ist || cs.ist > Date.now() ? ' csiyi' : '') + '"><i>⚔️</i><span>' + (oyn ? kkL('1 saat içinde bu oyuncuya ilk saldırında güç ', 'First attack on this player within 1 hour: power ') : kkL('1 saat içinde bu hedefe ilk seferinde güç ', 'First march to this target within 1 hour: power ')) + '<b>+%' + Math.round(cs.bon * 100) + '</b>' + (cs.ist ? (cs.ist > Date.now() ? ' · ' + kkL('kalan ', 'left ') + (typeof tm === 'function' ? tm(Math.ceil((cs.ist - Date.now()) / 1000)) : '') : ' · ' + kkL('süresi doldu', 'expired')) : '') + '</span></span>');
  if (C.length) h += '<p class="rvsec">' + kkL('İstihbarat', 'Intel') + '</p><div class="rvchips">' + C.join('') + '</div>';
  return h + '</div>';
}
(function () {
  if (typeof document === 'undefined' || document.getElementById('csrCss')) return;
  const st = document.createElement('style'); st.id = 'csrCss';
  st.textContent = '.rvband.csb{background:linear-gradient(100deg,rgba(112,72,160,.28),rgba(112,72,160,.05));border-color:rgba(112,72,160,.5)}.rvband.csb b{color:#9a6fd6}.rvband.csb.kot{background:linear-gradient(100deg,rgba(200,80,70,.28),rgba(200,80,70,.05));border-color:rgba(200,80,70,.5)}.rvband.csb.kot b{color:var(--lack)}' +
    '.csbi{width:40px;height:44px;display:flex;align-items:flex-end;justify-content:center;flex:none}.csbi img{height:44px;width:auto;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}' +
    '.csguc{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0 0 4px;background:rgba(127,127,127,.06)}.csgy{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--mute)}.csgy b{font-size:14px}.csgy .b b{color:#4f8fd0}.csgy .e b{color:#d0574a}' +
    '.csbar{position:relative;height:10px;border-radius:5px;background:#d0574a;overflow:hidden;margin:5px 0}.csbar i{position:absolute;left:0;top:0;bottom:0;background:#4f8fd0;border-right:2px solid #fff}' +
    '.csgd{font-weight:800;font-size:13px}.csgd.iyi{color:var(--leaf)}.csgd.kot{color:var(--lack)}.csgd.orta{color:#c98a1e}.csnot{display:block;color:var(--mute);font-size:11px;margin-top:3px;line-height:1.3}p.csnot{margin:4px 0 0}' +
    '.csbina{display:flex;flex-wrap:wrap;gap:6px}.csbn{display:flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:12px;border:1px solid var(--line);background:rgba(127,127,127,.08);line-height:1.15}.csbn img{width:34px;height:34px;object-fit:contain;display:block}.csbn b{display:block;font-size:14px}.csbn small{display:block;color:var(--mute);font-size:11px}' +
    '.rvlt.cssoluk{background:rgba(127,127,127,.1);border-color:var(--line);color:inherit}.rvchip.csiyi{background:rgba(76,160,90,.14)}.rvchip b{font-weight:800}.rvchip .kei{width:18px;height:18px;vertical-align:middle}';
  (document.head || document.documentElement).appendChild(st);
})();
