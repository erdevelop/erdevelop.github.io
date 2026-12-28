/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ambar şenlikleri (17.394)
   Depo dolunca boşa akan yemek, su, demir ve odunu harcamak için üç şenlik. Lord sekmesi, Hanedan altında (Kasaba çağından).
   · Bedel depo sınırının yüzdesidir; krallık büyüdükçe kendiliğinden büyür. Her şenlik 8 saat sürer, bitince yeniden yapılabilir.
   · Etkiler süreli çarpandır (kkBufEkle); mutluluk happy() sarmalanarak eklenir.
   · Her şenlik 1 cömertlik puanı verir. Cömertlik seviyesi kalıcıdır: seviye başına savaş gücü ve ganimet +%1 (en çok 10).
   Durum: S.asn = { p: toplam puan, e: {şenlik: bitiş} }. Yalnızca tanımlar; asnInit icerikInit içinden çağrılır. */

const ASN = {
  halk: { i: '🍲', n: ['Halk ziyafeti', 'Feast for the people'], d: ['Meydana sofralar kurulur, herkes doyar.', 'Tables fill the square and everyone eats well.'], od: { f: .3, a: .2 }, b: [['insa', .92]], h: 8, es: 'kese' },
  asker: { i: '🎖️', n: ['Asker şenliği', 'Soldiers’ festival'], d: ['Güreş, okçuluk ve bolca et: ordunun yüzü güler.', 'Wrestling, archery and plenty of meat: the army is in high spirits.'], od: { f: .25, i: .15 }, b: [['guc', 1.08], ['egit', .9]], yr: .3, es: 'eg30' },
  demir: { i: '⚒️', n: ['Demirciler günü', 'Smiths’ day'], d: ['Bütün ocaklar yanar, ustalar hünerini gösterir.', 'Every forge is lit and the masters show their craft.'], od: { i: .3, w: .15 }, b: [['aras', .92]], es: 'ar60' }
};
const ASN_DK = 480, ASN_CAG = 2, ASN_ENC = 10;
function asn() { if (!S.asn || typeof S.asn !== 'object') S.asn = { p: 0, e: {} }; if (!S.asn.e) S.asn.e = {}; S.asn.p = Math.max(0, S.asn.p | 0); return S.asn; }
function asnAcik() { try { return stg(S.lv) >= ASN_CAG; } catch (e) { return false; } }
/* seviye n için toplam puan: 3, 8, 15, 24, … (n × (n + 2)) */
function asnEsik(n) { return n * (n + 2); }
function asnLv() { const p = asn().p; let n = 0; while (n < ASN_ENC && p >= asnEsik(n + 1)) n++; return n; }
function asnBedel(k) { const c = cap(S.lv), o = {}; for (const r in ASN[k].od) o[r] = Math.round(c * ASN[k].od[r]); return o; }
function asnSure(k) { return Math.max(0, (asn().e[k] || 0) - Date.now()); }
function asnYeter(k) { const o = asnBedel(k); for (const r in o) if ((S[r] || 0) < o[r]) return false; return true; }
/* bedeli depoda rahatça duran, yapılabilecek ilk şenlik (sıradaki hedef önerisi için) */
function asnHazir() { if (!asnAcik()) return null; const c = cap(S.lv); return Object.keys(ASN).find(function (k) { return !asnSure(k) && Object.keys(ASN[k].od).every(function (r) { return (S[r] || 0) >= c * .85; }); }) || null; }
function asnYap(k) {
  const x = ASN[k]; if (!x || !asnAcik() || asnSure(k)) return;
  if (!asnYeter(k)) return toast(kkL('Depoda yeterince kaynak yok', 'Not enough resources in storage'));
  const o = asnBedel(k), A = asn(), l0 = asnLv(), ad = kkL(x.n[0], x.n[1]); for (const r in o) S[r] -= o[r];
  A.e[k] = Date.now() + ASN_DK * 60000; A.p++;
  x.b.forEach(function (b) { kkBufEkle(b[0], b[1], ASN_DK, [x.i, x.n[0], x.n[1]]); });
  let iy = 0; if (x.yr) for (const u in S.revir || {}) { const v = Math.floor((S.revir[u] || 0) * x.yr); if (v > 0) { S.revir[u] -= v; S.ar[u] = (S.ar[u] || 0) + v; iy += v; } }
  if (typeof cantaEkle === 'function') cantaEkle(x.es, 1, ad);
  const l1 = asnLv();
  if (l1 > l0) { if (typeof cantaEkle === 'function') cantaEkle('kartc', 1, kkL('Cömertlik ' + l1, 'Generosity ' + l1)); try { postaEkle('krallik', '🍲 ' + kkL('Cömertlik seviyesi ' + l1, 'Generosity level ' + l1), kkL('Halkın cömertliğini konuşuyor: savaş gücü ve ganimet kalıcı +%' + l1 + '.', 'Your people speak of your generosity: battle power and loot +' + l1 + '% for good.'), { ik: '🍲' }); } catch (e) { } }
  try { kkOlay(x.i + ' ' + ad + kkL(' başladı', ' has begun') + (iy ? ' · ' + fmt(iy) + kkL(' yaralı iyileşti', ' wounded healed') : '')); } catch (e) { }
  toast(x.i + ' ' + ad + kkL(' başladı', ' has begun') + (iy ? ' · ' + fmt(iy) + kkL(' yaralı iyileşti', ' wounded healed') : ''));
  if (typeof sfx === 'function') sfx('tap');
  save(); render(); asnCiz(true);
}
function asnSar() {
  if (typeof kkBufSar === 'function') kkBufSar('asn', function (k) { return k === 'guc' || k === 'loot' ? 1 + asnLv() * .01 : 1; });
  if (typeof happy !== 'function' || happy._asn) return;
  const o = happy, w = function () { const h = o.apply(this, arguments); return asnSure('halk') ? Math.min(100, Math.round(h + ASN.halk.h)) : h; };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p];
  w._asn = 1; try { happy = w; } catch (e) { window.happy = w; }
}
function asnHtml() {
  let h = '<div class="top"><h3>' + '<img class="kbi" src="kucuk-krallik/ikon/e-senlik.webp" alt="" decoding="async" loading="lazy">' + ' ' + kkL('Ambar şenlikleri', 'Storehouse feasts') + '</h3>';
  if (!asnAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Kasaba çağında açılır.', 'Opens in the Town age.') + '</p>';
  const A = asn(), l = asnLv(), IK = { w: 'w', s: 's', f: 'f', a: 'a', i: 'i' }, a0 = asnEsik(l), a1 = asnEsik(l + 1);
  h += '<span class="lv">' + kkL('Cömertlik ', 'Generosity ') + l + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px">' + (l >= ASN_ENC ? kkL('En yüksek seviye. Savaş gücü ve ganimet kalıcı +%' + l + '.', 'Top level. Battle power and loot +' + l + '% for good.') : (l ? kkL('Savaş gücü ve ganimet kalıcı +%' + l + '. ', 'Battle power and loot +' + l + '% for good. ') : '') + kkL('Sonraki seviyeye ' + (a1 - A.p) + ' şenlik.', (a1 - A.p) + ' more feasts to the next level.')) + '</p>';
  if (l < ASN_ENC) h += '<div class="asnb"><i style="width:' + Math.round((A.p - a0) / (a1 - a0) * 100) + '%"></i></div>';
  h += '<div class="asnl">' + Object.keys(ASN).map(function (k) {
    const x = ASN[k], o = asnBedel(k), kal = asnSure(k), et = x.b.map(function (b) { return kkBufMetin(b[0], b[1]); });
    if (x.h) et.push('🙂 +' + x.h); if (x.yr) et.push(kkL('yaralıların %' + Math.round(x.yr * 100) + '’u iyileşir', Math.round(x.yr * 100) + '% of the wounded heal'));
    return '<div class="asnr' + (kal ? ' on' : '') + '"><span class="asni">' + x.i + '</span><span class="asnm"><b>' + kkL(x.n[0], x.n[1]) + '</b><small class="asnd">' + kkL(x.d[0], x.d[1]) + '</small><small class="art">' + et.join(' · ') + '</small><small>' + kkL('Hediye: ', 'Gift: ') + esyaAd(x.es) + '</small><small>' + Object.keys(o).map(function (r) { return '<span class="' + ((S[r] || 0) < o[r] && !kal ? 'eks' : '') + '"><i class="ic ' + IK[r] + '"></i> ' + fmt(o[r]) + '</span>'; }).join(' · ') + '</small></span>' +
      (kal ? '<span class="asnok">' + tm(kal / 1000) + '</span>' : '<button class="sm" data-asn="' + k + '"' + (asnYeter(k) ? '' : ' disabled') + '>' + kkL('Başlat', 'Start') + '</button>') + '</div>';
  }).join('') + '</div>';
  return h + '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Her şenlik 8 saat sürer; üçü aynı anda yapılabilir.', 'Each feast lasts 8 hours; all three can run at once.') + '</small></p>';
}
function asnCiz(zorla) { if (typeof kkKartYaz === 'function' && $('asnv')) { const p = $('asnv').closest('.pane'); if (zorla || !p || !p.classList.contains('hide')) kkKartYaz('asnv', asnHtml(), true); } }
function asnInit() {
  const st = document.createElement('style');
  st.textContent = '#asnv .asnl{display:grid;gap:5px}#asnv .asnr{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:10px}#asnv .asnr.on{border-color:var(--acc)}#asnv .asni{font-size:24px}#asnv .asnm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}#asnv .asnm small{font-size:12px}#asnv .asnd{color:var(--mute)}#asnv .art{color:#3C8A5A}#asnv .eks{color:#B5543C;font-weight:700}#asnv .asnok{color:var(--acc);font-weight:700;font-size:13px}#asnv .asnb{height:7px;border-radius:5px;background:rgba(90,66,40,.18);overflow:hidden;margin:0 0 8px}#asnv .asnb i{display:block;height:100%;background:linear-gradient(90deg,#d9a441,#e8c25a)}';
  document.head.appendChild(st);
  asnSar();
  setTimeout(function () { kkKartKur('asnv', function () { return $('p-l') && ($('ferv') || $('hanv')) || null; }, function (y, a) { y.after(a); }, function (b) { if (b.dataset.asn) asnYap(b.dataset.asn); }, asnCiz, 0); }, 900);
  setInterval(function () { try { asnCiz(false); } catch (e) { } }, 5000);
}
