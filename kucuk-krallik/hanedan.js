/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Hanedan
   Hükümdar yaşlanır (1 yıl ≈ 1,5 saat), çocukları doğar; oyuncu varisini seçer. Hükümdar ölünce ya da
   tahtı devredince varis tahta çıkar. Her hükümdarın bir özelliği vardır; geçmiş her nesil bütün üretime +%1 katar.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const HAN_YIL = 90 * 60 * 1000;
const HAN_OZ = {
  savas: { i: '⚔️', n: 'Cesur', ne: 'Brave', d: 'savaş gücü +%10', de: 'battle power +10%' },
  ciftci: { i: '🌾', n: 'Bereketli', ne: 'Bountiful', d: 'yemek ve su +%15', de: 'food and water +15%' },
  insaat: { i: '🔨', n: 'Kurucu', ne: 'Builder', d: 'yapım süreleri −%12', de: 'construction times −12%' },
  bilge: { i: '📚', n: 'Bilge', ne: 'Wise', d: 'araştırma süresi −%15', de: 'research time −15%' },
  tuccar: { i: '💰', n: 'Tüccar', ne: 'Merchant', d: 'ganimet +%12', de: 'loot +12%' },
  komutan: { i: '🏹', n: 'Komutan', ne: 'Commander', d: 'eğitim süresi −%12', de: 'training time −12%' },
  madenci: { i: '⛏️', n: 'Madenci', ne: 'Miner', d: 'taş ve demir +%15', de: 'stone and iron +15%' },
  ormanci: { i: '🌲', n: 'Ormancı', ne: 'Forester', d: 'odun +%15', de: 'wood +15%' }
};
const HAN_AD = { e: ['Alp', 'Aras', 'Bora', 'Demir', 'Kaan', 'Mete', 'Tolga', 'Oğuz', 'Yiğit', 'Batu', 'Kaya', 'Tuna', 'Arslan', 'Orhan'], k: ['Asena', 'Ayla', 'Defne', 'Elif', 'Nehir', 'Selin', 'Ece', 'Ilgın', 'Tomris', 'Gülce', 'Azra', 'Sena', 'Melis', 'Aybike'] };
const HAN_ROMA = ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];

function hanRast(L) { return L[(Math.random() * L.length) | 0]; }
function hanOzRast() { return hanRast(Object.keys(HAN_OZ)); }
function hanYeniAd(cins) { return hanRast(HAN_AD[cins]); }
function hanNo(ad) { const H = S.han; let n = 1; (H && H.gecmis || []).forEach(function (g) { if (g.ad === ad) n++; }); return n; }
function hanUnvan(h) { return h.cins === 'k' ? kkL('Kraliçe', 'Queen') : kkL('Kral', 'King'); }
function hanTamAd(h) { return hanUnvan(h) + ' ' + h.ad + (h.no > 1 ? (HAN_ROMA[h.no] || ' ' + h.no) : ''); }
function hanCocukUnvan(c) { return c.cins === 'k' ? kkL('Prenses', 'Princess') : kkL('Prens', 'Prince'); }
function hanYas(h, now) { return h.dy + ((now || Date.now()) - h.t0) / HAN_YIL; }

function hanKur() {
  if (S.han && S.han.h) return S.han;
  const cins = Math.random() < .5 ? 'e' : 'k', ad = (kAyar.ad && kAyar.ad.trim().slice(0, 14)) || hanYeniAd(cins);
  S.han = { nes: 1, h: { ad: ad, cins: cins, dy: 22, t0: Date.now(), om: 62 + ((Math.random() * 10) | 0), oz: hanOzRast(), no: 1 }, cocuk: [], varis: 0, gecmis: [] };
  return S.han;
}
// geçmiş nesiller: bütün üretim +%1 / nesil (en çok %20)
function hanMiras() { return Math.min(20, ((S.han && S.han.gecmis) || []).length); }
// hükümdar özelliği ve hanedan mirası: üretim (w,s,f,a,i), loot, insa, aras, egit, guc
function hanCarp(k) {
  const H = S.han; if (!H || !H.h) return 1; const oz = H.h.oz; let x = 1;
  if ('wsfai'.indexOf(k) >= 0 && k.length === 1) x *= 1 + .01 * hanMiras();
  if (oz === 'savas' && k === 'guc') x *= 1.1;
  if (oz === 'ciftci' && (k === 'f' || k === 'a')) x *= 1.15;
  if (oz === 'insaat' && k === 'insa') x *= .88;
  if (oz === 'bilge' && k === 'aras') x *= .85;
  if (oz === 'tuccar' && k === 'loot') x *= 1.12;
  if (oz === 'komutan' && k === 'egit') x *= .88;
  if (oz === 'madenci' && (k === 's' || k === 'i')) x *= 1.15;
  if (oz === 'ormanci' && k === 'w') x *= 1.15;
  return x;
}
// çocuklar belli yaşlarda doğar
function hanDogum(now) {
  const H = S.han, h = H.h, yas = hanYas(h, now); if (H.cocuk.length >= 3) return;
  const sonraki = H.cocuk.length ? H.cocuk[H.cocuk.length - 1].d + 5 + (H.cocuk.length * 1.5) : Math.max(h.dy + 2, 24);
  if (yas < sonraki) return;
  const cins = Math.random() < .5 ? 'e' : 'k', c = { ad: hanYeniAd(cins), cins: cins, oz: hanOzRast(), d: Math.round(sonraki) };
  H.cocuk.push(c);
  const m = '👶 ' + kkL(hanCocukUnvan(c) + ' ' + c.ad + ' doğdu', hanCocukUnvan(c) + ' ' + c.ad + ' was born');
  try { postaEkle('krallik', m, kkL('Özelliği: ', 'Trait: ') + HAN_OZ[c.oz].i + ' ' + kkL(HAN_OZ[c.oz].n + ' (' + HAN_OZ[c.oz].d + ')', HAN_OZ[c.oz].ne + ' (' + HAN_OZ[c.oz].de + ')'), { ik: '👶' }); } catch (e) { }
}
function hanCocukYas(c, now) { return Math.max(0, hanYas(S.han.h, now) - c.d); }
// varis tahta çıkar. sebep: 'olum' | 'devir' | 'dogus'
function hanTahta(sebep, now) {
  const H = S.han, h = H.h; now = now || Date.now();
  let c = H.cocuk[H.varis] || H.cocuk[0];
  if (!c) { const cins = Math.random() < .5 ? 'e' : 'k'; c = { ad: hanYeniAd(cins), cins: cins, oz: hanOzRast(), d: Math.round(hanYas(h, now)) - 18 }; }
  const yil = Math.max(0, Math.round(hanYas(h, now) - h.dy));
  H.gecmis.push({ ad: h.ad, no: h.no, cins: h.cins, oz: h.oz, yil: yil, olum: Math.round(hanYas(h, now)), dalga: Math.max(1, (S.wave || 1) - 1), t: now, s: sebep });
  if (H.gecmis.length > 40) H.gecmis.shift();
  const eski = hanTamAd(h);
  H.h = { ad: c.ad, cins: c.cins, dy: Math.max(16, Math.round(hanCocukYas(c, now))), t0: now, om: 60 + ((Math.random() * 12) | 0), oz: c.oz, no: 1 };
  H.h.no = hanNo(c.ad); H.cocuk = []; H.varis = 0; H.nes = (H.nes || 1) + 1;
  const yeni = hanTamAd(H.h), oz = HAN_OZ[H.h.oz];
  const neden = sebep === 'olum' ? kkL(eski + ' ' + Math.round(hanYas(h, now)) + ' yaşında öldü.', eski + ' died at ' + Math.round(hanYas(h, now)) + '.') : sebep === 'devir' ? kkL(eski + ' tahtı devretti.', eski + ' gave up the throne.') : kkL(eski + ' yeni bir çağ için tahttan indi.', eski + ' stepped down for a new age.');
  const m = '👑 ' + kkL(yeni + ' tahta çıktı', yeni + ' took the throne');
  try { postaEkle('krallik', m, neden + ' ' + kkL('Yeni hükümdarın özelliği: ', 'New ruler’s trait: ') + oz.i + ' ' + kkL(oz.n + ' (' + oz.d + ')', oz.ne + ' (' + oz.de + ')') + kkL('. Hanedan mirası: bütün üretim +%' + hanMiras() + '.', '. Dynasty legacy: all output +' + hanMiras() + '%.'), { ik: '👑' }); } catch (e) { }
  try { kkOlay(m); } catch (e) { }
}
function hanDevret() {
  const H = S.han, c = H && H.cocuk[H.varis]; if (!c || hanCocukYas(c) < 16) return;
  hanTahta('devir'); sfx('win'); save(); render();
}
function hanVarisSec(i) { const H = S.han; if (!H || !H.cocuk[i]) return; H.varis = i; sfx('tap'); save(); render(); }
// ömür uzatma (olaylardan): en çok +12 yıl
function hanOmurEkle(y) { const h = hanKur().h; h.ek = (h.ek || 0); const e = Math.max(0, Math.min(y, 12 - h.ek)); h.ek += e; h.om += e; return e; }
function hanTick() {
  if (!S.han) hanKur();
  const H = S.han, now = Date.now(); let g = 0;
  hanDogum(now);
  while (hanYas(H.h, now) >= H.h.om && g++ < 3) {
    // çevrim dışıyken öldüyse ölüm anında tahta geçir, kalan yılları yeni hükümdara say
    const olumT = H.h.t0 + (H.h.om - H.h.dy) * HAN_YIL;
    hanDogum(olumT); hanTahta('olum', olumT); hanDogum(now);
  }
}
function hanHtml() {
  const H = hanKur(), h = H.h, now = Date.now(), yas = hanYas(h, now), oz = HAN_OZ[h.oz], yasli = yas >= h.om - 8;
  let s = '<div class="hanh"><span class="hanc">' + (h.cins === 'k' ? '👸' : '🤴') + '</span><span class="hanm"><b>' + kkEsc(hanTamAd(h)) + ' <button class="mini kkduz" data-hane="h" title="' + kkL('Düzenle', 'Edit') + '" aria-label="' + kkL('Düzenle', 'Edit') + '">✎</button>' + '</b><small>' + kkL(Math.floor(yas) + ' yaşında · tahtta ' + Math.floor(yas - h.dy) + ' yıl', Math.floor(yas) + ' years old · ' + Math.floor(yas - h.dy) + ' years on the throne') + '</small><small>' + ikEmo(oz.i) + ' ' + kkL(oz.n + ': ' + oz.d, oz.ne + ': ' + oz.de) + '</small></span></div>';
  s += '<div class="hanbar' + (yasli ? ' yasli' : '') + '"><i style="width:' + Math.min(100, Math.round((yas - h.dy) / Math.max(1, h.om - h.dy) * 100)) + '%"></i></div>';
  s += '<p class="eff" style="margin:4px 0 8px"><small>' + (yasli ? '⏳ ' + kkL('Hükümdar yaşlanıyor; varisini seç.', 'The ruler is growing old; choose an heir.') + ' ' : '') + kkL('1 yıl ≈ 1,5 saat. ', '1 year ≈ 1.5 hours. ') + (H.gecmis.length ? kkL('Hanedan mirası: ' + H.gecmis.length + ' nesil, bütün üretim +%' + hanMiras() + '.', 'Dynasty legacy: ' + H.gecmis.length + ' generations, all output +' + hanMiras() + '%.') : kkL('Her yeni nesil bütün üretime kalıcı +%1 katar.', 'Every new generation adds a permanent +1% to all output.')) + '</small></p>';
  if (!h.sec) s += '<div class="hansec"><span>' + kkL('Hükümdarın unvanını ve adını sen seç.', 'Choose your ruler’s title and name.') + '</span><button class="sm" data-hane="h">✎ ' + kkL('Seç', 'Choose') + '</button></div>';
  if (!H.cocuk.length) s += '<p class="eff" style="margin:0 0 6px">' + kkL('Henüz çocuk yok. İlk varis hükümdar ' + Math.max(h.dy + 2, 24) + ' yaşına gelince doğar.', 'No children yet. The first heir is born when the ruler turns ' + Math.max(h.dy + 2, 24) + '.') + '</p>';
  H.cocuk.forEach(function (c, i) {
    const cy = Math.floor(hanCocukYas(c, now)), co = HAN_OZ[c.oz], v = H.varis === i;
    s += '<div class="hanrow' + (v ? ' v' : '') + '"><span class="hanic">' + (c.cins === 'k' ? '👸' : '🤴') + '</span><span class="hanm"><b>' + kkEsc(hanCocukUnvan(c) + ' ' + c.ad) + ' <button class="mini kkduz" data-hane="' + i + '" title="' + kkL('Düzenle', 'Edit') + '" aria-label="' + kkL('Düzenle', 'Edit') + '">✎</button>' + '</b><small>' + kkL(cy + ' yaşında', cy + ' years old') + ' · ' + ikEmo(co.i) + ' ' + kkL(co.n + ': ' + co.d, co.ne + ': ' + co.de) + '</small></span>' +
      (v ? '<small class="hanv">✓ ' + kkL('Varis', 'Heir') + '</small>' : '<button class="sm g" data-hanv="' + i + '">' + kkL('Varis yap', 'Make heir') + '</button>') + '</div>';
  });
  const vc = H.cocuk[H.varis];
  if (vc) s += '<div class="btns" style="margin-top:8px">' + (hanCocukYas(vc, now) >= 16 ? '<button class="sm" data-hand="1">👑 ' + kkL('Tahtı ' + vc.ad + '’a devret', 'Pass the throne to ' + vc.ad) + '</button>' : '<small style="color:var(--mute)">' + kkL('Varis 16 yaşına gelince tahtı devredebilirsin.', 'You can pass the throne once the heir is 16.') + '</small>') + (typeof bilgiDugme === 'function' ? bilgiDugme('devret') : '') + '</div>';
  if (H.gecmis.length) s += '<details class="hand"><summary>' + kkL('Soy ağacı', 'Family tree') + ' <small>' + H.gecmis.length + '</small></summary>' + H.gecmis.slice().reverse().map(function (g) { const o = HAN_OZ[g.oz] || {}; return '<div class="hang"><span>' + ikEmo(o.i || '') + ' <b>' + kkEsc(hanTamAd(g)) + '</b></span><small>' + kkL(g.yil + ' yıl tahtta · dalga ' + g.dalga, g.yil + ' years · wave ' + g.dalga) + '</small></div>'; }).join('') + '</details>';
  return s;
}
function hanedanRender() { const el = $('hanv'); if (!el) return; if (!kkGorunur(el) && el._h) return; const d = el.querySelector('details'), op = d && d.open, h = hanHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; if (op) { const d2 = el.querySelector('details'); if (d2) d2.open = true; } } }
function hanedanInit() {
  hanKur();
  const st = document.createElement('style');
  st.textContent = '.hanh{display:flex;align-items:center;gap:10px}.hanc{font-size:30px;line-height:1}.hanm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.hanm small{color:var(--mute)}' +
    '.hanbar{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:8px 0 0}.hanbar i{display:block;height:100%;background:var(--acc)}.hanbar.yasli i{background:var(--lack)}' +
    '.hanrow{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line)}.hanrow.v .hanm b{color:var(--acc2,var(--acc))}.hanic{font-size:22px;width:28px;text-align:center}.hanv{color:var(--acc2,var(--acc));font-weight:800;white-space:nowrap}' +
    '.hand{margin-top:10px}.hand summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--mute);padding:4px 0}.hang{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid var(--line);font-size:13px}.hang small{color:var(--mute);white-space:nowrap}';
  document.head.appendChild(st);
  const el = $('hanv'); if (el && !el._bag) { el._bag = 1; el.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; if (b.dataset.hanv != null) hanVarisSec(+b.dataset.hanv); if (b.dataset.hand) hanDevret(); if (b.dataset.hane != null && typeof hanDuzenle === 'function') hanDuzenle(b.dataset.hane); }); }
  setInterval(function () { try { hanTick(); } catch (e) { } }, 5000);
  try { hanTick(); } catch (e) { }
}
