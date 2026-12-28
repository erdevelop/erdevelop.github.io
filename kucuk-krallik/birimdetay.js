/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Asker ayrıntısı ve kışladan eğitim
   · Ordu kartına (başlık ya da resim) dokununca: asker başına saldırı ve can (temel → tüm bonuslarla), bonusların
     tek tek dökümü, kime üstün / kime zayıf, eğitim süresi, bedel, yemek-su tüketimi, evde / eğitimde / seferde /
     revirde kaç asker olduğu ve buradan doğrudan eğitim.
   · Kışla kartı (bina ayrıntısı) açılınca altında o kışlanın askeri için aynı eğitim bölümü çıkar.
   · Bütün kartlarda resme dokunmak da ayrıntıyı açar.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. bdInit2 icerikInit içinden çağrılır. */

let _buK = null, _buT = 0, _buDet = false; // 17.165: _buDet Detay açık mı
const BU_ADET = [1, 10, 100, 1000];
function buX(x) { return '×' + (Math.round(x * 100) / 100).toFixed(2).replace('.', kkL(',', '.')); }
function buYuz(x) { const p = (x - 1) * 100; return (p >= 0 ? '+' : '−') + '%' + Math.round(Math.abs(p)); }
function buSat(a, b, cls) { return '<div class="bdr' + (cls ? ' ' + cls : '') + '"><span>' + a + '</span><b>' + b + '</b></div>'; }
// ortak savaş çarpanı (komutan, taç, yetenek, kalıntı, harika, taç ağacı, tecrübe)
function buOrtak() {
  const L = [];
  const ek = function (ad, x) { if (x && Math.abs(x - 1) > 1e-6) L.push([ad, x]); };
  ek(kkL('Taçlar', 'Crowns'), 1 + .005 * Math.min(kkTacKaz(), 60));
  ek(kkL('Savaş yeteneği', 'War skill'), 1 + .01 * ((S.sk && S.sk.war) || 0));
  ek(kkL('Kalıntılar', 'Relics'), 1 + .01 * (S.rel || 0));
  ek(kkL('Zafer harikası', 'Victory wonder'), 1 + wonV('zafer'));
  try { ek(kkL('Taç ağacı: Savaş', 'Crown tree: War'), 1 + crB('savas')); } catch (e) { }
  try { ek(kkL('Komutan ve donanım', 'Commander and gear'), komMul()); } catch (e) { }
  try { ek(kkL('Savaş tecrübesi (şehitler)', 'Battle experience (fallen)'), 1 + vb()); } catch (e) { }
  return L;
}
function buFrk(k, t) { return typeof frkBirlik === 'function' ? frkBirlik(k, t) : 1; }
function buSaldiri(k) {
  const L = [];
  const ek = function (ad, x) { if (x && Math.abs(x - 1) > 1e-6) L.push([ad, x]); };
  if (D[KW[k]]) ek(kkT(D[KW[k]].n) + ' ' + kkL('Sv ', 'Lv ') + (S.lv[KW[k]] || 0), 1 + .1 * (S.lv[KW[k]] || 0));
  try { const kc = typeof kdmCarpan === 'function' ? kdmCarpan(k) : 1; ek(kkL('Yetenek ve komutan kartları', 'Skills and commander cards'), kkYetW(k) / kc / buFrk(k, 'w')); if (buFrk(k, 'w') > 1) ek('🚩 ' + frkAd(frkK()), buFrk(k, 'w')); ek('⬆️ ' + kkL('Kademe', 'Tier'), kc); } catch (e) { }
  ek(kkT(D.tatk.n) + ' ' + kkL('Sv ', 'Lv ') + (S.lv.tatk || 0), 1 + .08 * (S.lv.tatk || 0));
  if (k === 'cat') ek(kkL('Katapult saldırı payı', 'Catapult siege bonus'), 1.5);
  try { const h = HAVA[havaNow()]; ek(kkL('Hava: ', 'Weather: ') + kkL(h.n, h.ne), hvU(k)); } catch (e) { }
  return L.concat(buOrtak());
}
function buCan(k) {
  const L = [];
  const ek = function (ad, x) { if (x && Math.abs(x - 1) > 1e-6) L.push([ad, x]); };
  if (D[KA[k]]) ek(kkT(D[KA[k]].n) + ' ' + kkL('Sv ', 'Lv ') + (S.lv[KA[k]] || 0), 1 + .1 * (S.lv[KA[k]] || 0));
  try { const kc = typeof kdmCarpan === 'function' ? kdmCarpan(k) : 1; ek(kkL('Yetenek ve komutan kartları', 'Skills and commander cards'), kkYetA(k) / kc / buFrk(k, 'a')); if (buFrk(k, 'a') > 1) ek('🚩 ' + frkAd(frkK()), buFrk(k, 'a')); ek('⬆️ ' + kkL('Kademe', 'Tier'), kc); } catch (e) { }
  ek(kkT(D.tdef.n) + ' ' + kkL('Sv ', 'Lv ') + (S.lv.tdef || 0), 1 + .08 * (S.lv.tdef || 0));
  return L.concat(buOrtak());
}
// 17.204: kısa görünümde kademe satırı (K2+ asker varsa); dokununca Terfi penceresi
function buKdm(k) {
  try { if (typeof kdmDag !== 'function' || !(kdmAcikEn(k) > 0 || kdmSay(k).some(function (x) { return x > 0; }))) return ''; const say = kdmDag(k), y = kdmYuz(kdmOrtSay(say)), en = kdmAcikEn(k);
    const u = say[1] + say[2] + say[3], t = u > 0 ? 'K2+ ' + fmt(u) : kkL('Terfi', 'Promote');
    return buSat('⬆️ ' + kkL('Kademe', 'Tier'), '<button class="mini kdmBu" data-kdmp="' + k + '">' + kkEsc(t) + (y > 0 ? ' · <span class="art">+%' + y + '</span>' : '') + ' ›</button>'); } catch (e) { return ''; }
}
function buCarp(L) { let x = 1; L.forEach(function (a) { x *= a[1]; }); return x; }
function buDokum(L) { return L.map(function (a) { return buSat(kkEsc(a[0]), '<span class="' + (a[1] >= 1 ? 'art' : 'eks') + '">' + buYuz(a[1]) + '</span>', 'alt'); }).join(''); }
function buYerler(k) {
  let sef = 0; (S.sefer || []).forEach(function (m) { sef += (m.A && m.A[k]) || 0; });
  return { ev: S.ar[k] || 0, egit: (S.tr[k] && S.tr[k].n) || 0, sefer: sef, revir: (S.revir && S.revir[k]) || 0 };
}
// eğitim bölümü (hem asker ayrıntısında hem kışla ayrıntısında)
// 17.165 kısa (kisa=true): asker başı bedel/süre tek satır, eğitimdeki tek satır, düğmeler tek sıra (×1 ×10 ×100 Maks);
// hızlandırmalar yalnız eğitim sürerken, aynı sırada. Uzun: eski tablo ve ×1.000.
function buEgitHtml(k, kisa) {
  const u = U[k], now = Date.now();
  if ((S.lv[k] || 0) < 1) return '<p class="kdnot">' + kkL('Önce ', 'First build the ') + kkEsc(kkT(D[k].n)) + kkL(' kur.', '.') + '</p>';
  const h = need(), kt = typeof kdmSecT === 'function' ? kdmSecT(k) : 0, kx = kt > 0 ? kdmEgitX(kt) : 1, mx = egitMaks(k, kt), q = S.tr[k];
  const bedel = ['w', 's', 'f', 'i'].filter(function (r) { return u.c[r]; }).map(function (r) { return '<span class="' + ((S[r] || 0) >= u.c[r] * kx ? '' : 'lack') + '"><i class="ic ' + r + '"></i>' + fmt(u.c[r] * kx) + '</span>'; }).join(' ');
  const egitimde = q ? fmt(q.n) + ' · ' + kkL('sıradaki ', 'next in ') + tm(Math.max(0, (q.e - now) / 1000)) + ' · ' + kkL('hepsi ', 'all in ') + bdSureYaz((q.e - now) / 1000 + (q.n - 1) * utime(k)) : '';
  let s;
  if (kisa) {
    s = '<div class="bdt">' + buSat(kkL('Asker başı', 'Per soldier'), bedel + ' · ⏱ ' + tm(utime(k)));
    if (q) s += buSat('🏋️ ' + kkL('Eğitimde', 'Training'), egitimde);
    s += '</div>';
  } else {
    s = '<div class="bdt">' + buSat(kkL('Asker başı bedel', 'Cost per soldier'), bedel);
    s += buSat(kkL('Asker başı süre', 'Time per soldier'), tm(utime(k)));
    if (q) s += buSat('🏋️ ' + kkL('Eğitimde', 'Training'), egitimde);
    s += '</div>';
  }
  if (h.f || h.a) s += '<p class="kdnot kdu">' + (h.f ? kkL('Yemek bitti', 'Food ran out') : kkL('Su bitti', 'Water ran out')) + kkL(', eğitim durdu.', ', training is paused.') + '</p>';
  // 17.374: hangi kademede eğitileceği (Askerler sayfasıyla aynı seçim)
  if (typeof kdmAcikEn === 'function' && kdmAcikEn(k) > 0) s += '<div class="btns buKt"><span class="buel">' + kkL('Kademe', 'Tier') + '</span>' + KDM_AD.map(function (ad, i) { return '<button class="sm' + (i === kt ? '' : ' g') + '" data-bukt="' + k + '" data-t="' + i + '" aria-pressed="' + (i === kt) + '"' + (i > kdmAcikEn(k) ? ' disabled' : '') + '>' + (i > kdmAcikEn(k) ? '🔒 ' : '<i style="background:' + KDM_RENK[i] + '"></i>') + ad + '</button>'; }).join('') + '</div>';
  const adet = kisa ? [1, 10, 100] : BU_ADET;
  s += '<div class="btns wrapb bueg' + (kisa ? ' buk' : '') + '">' + (kisa ? '<span class="buel">' + kkL('Eğit', 'Train') + '</span>' : '') + adet.map(function (n) { return '<button class="sm' + (n === 1 ? '' : ' g') + '" data-bue="' + k + '" data-n="' + n + '"' + (mx < n || h.f || h.a ? ' disabled' : '') + '>' + (kisa ? '×' : kkL('Eğit ×', 'Train ×')) + fmt(n) + '</button>'; }).join('') +
    '<button class="sm" data-bue="' + k + '" data-n="' + mx + '"' + (mx < 1 || h.f || h.a ? ' disabled' : '') + '>' + kkL('Maks ', 'Max ') + fmt(mx) + '</button>';
  if (q) {
    const hz = typeof hzcBtnHtml === 'function' ? hzcBtnHtml('t:' + k) : '';
    if (kisa) { if (egSay() || hz) s += '</div><div class="btns bueg buk buh">' + (egSay() ? '<button class="sm g" data-bus="' + k + '">' + egDugmeYaz(k) + '</button>' : '') + hz; }
    else s += '<button class="sm g" data-bus="' + k + '"' + (egSay() ? '' : ' disabled') + '>' + egDugmeYaz(k) + '</button>' + hz;
  }
  return s + '</div>';
}
// bina penceresindeki kışla bölümü (cag.js bdHtml çağırır)
function buBdEk(k, det) {
  if (!U[k] || !((S.lv[k] || 0) >= 1)) return '';
  const y = buYerler(k);
  let cap = '';
  try { const n = kyAskSay(k), c = kyAskCap(k); cap = ' · ' + kkL('sınır ', 'cap ') + '<span class="' + (n >= c ? 'lack' : '') + '">' + fmt(n) + ' / ' + fmt(c) + '</span>'; } catch (e) { }
  let h = '<p class="bdh2">🏋️ ' + kkEsc(kkT(U[k].n)) + kkL(' eğit', ' training') + ' <small>' + kkL('evde ', 'home ') + fmt(y.ev) + cap + '</small></p>' + buEgitHtml(k, !det);
  if (det) {
    try { if (typeof kyKislaIcerik === 'function') h += kyKislaIcerik(k); } catch (e) { }
    h += '<div class="btns wrapb" style="margin-top:6px"><button class="sm g" data-bua="' + k + '">ⓘ ' + kkEsc(kkT(U[k].n)) + kkL(' ayrıntısı', ' details') + '</button></div>';
  }
  return h;
}
function buHtml(k) {
  const u = U[k], y = buYerler(k), at = buSaldiri(k), cn = buCan(k), xa = buCarp(at), xc = buCarp(cn), det = _buDet;
  const sa = AT[k] * xa, ca = HP[k] * xc;
  let h = '<div class="buUst"><img loading="lazy" class="bdimg" src="kucuk-krallik/birim/' + k + '.webp?v=2" alt=""><div class="bdt">' + buSat(kkL('Evde', 'At home'), fmt(y.ev)) + (y.egit && det ? buSat(kkL('Eğitimde', 'Training'), fmt(y.egit)) : '') + (y.sefer ? buSat(kkL('Seferde', 'On a march'), fmt(y.sefer)) : '') + (y.revir ? buSat(kkL('Revirde (yaralı)', 'In the infirmary'), fmt(y.revir)) : '') +
    (det ? '' : buSat('⚔️ ' + kkL('Saldırı', 'Attack'), fmtR(sa)) + buSat('🛡️ ' + kkL('Can', 'Health'), fmtR(ca)) + buKdm(k)) + '</div></div>';
  if (!det) {
    const g = (u.g || []).map(function (n) { return kkT(n); }), z = (u.z || []).map(function (n) { return kkT(n); });
    h += '<div class="bdt">' + buSat('🎯 ' + kkL('Üstün / zayıf', 'Strong / weak'), kkEsc((g.join(', ') || '—') + ' / ' + (z.join(', ') || '—'))) + '</div>';
  } else {
    h += '<p class="bdh2">⚔️ ' + kkL('Saldırı', 'Attack') + ' <small>' + kkL('asker başı', 'per soldier') + '</small></p><div class="bdt">' + buSat(kkL('Temel', 'Base'), String(AT[k]).replace('.', kkL(',', '.'))) + buDokum(at) + buSat(kkL('Toplam', 'Total'), fmtR(sa) + ' <small>' + buX(xa) + '</small>', 'top') + '</div>';
    h += '<p class="bdh2">🛡️ ' + kkL('Can ve zırh', 'Health and armour') + ' <small>' + kkL('asker başı', 'per soldier') + '</small></p><div class="bdt">' + buSat(kkL('Temel can', 'Base health'), String(HP[k])) + buDokum(cn) + buSat(kkL('Toplam', 'Total'), fmtR(ca) + ' <small>' + buX(xc) + '</small>', 'top') + '</div>';
    const g = (u.g || []).map(function (n) { return kkT(n); }), z = (u.z || []).map(function (n) { return kkT(n); });
    h += '<p class="bdh2">🎯 ' + kkL('Eşleşmeler', 'Match-ups') + '</p><div class="bdt">' +
      buSat(kkL('Üstün olduğu (×2 hasar)', 'Strong against (×2 damage)'), g.length ? kkEsc(g.join(', ')) : '—') +
      buSat(kkL('Zayıf olduğu (×0,5 hasar)', 'Weak against (×0.5 damage)'), z.length ? kkEsc(z.join(', ')) : '—') +
      (k === 'cat' ? buSat(kkL('Uzmanlık', 'Speciality'), kkL('Dünya Kuşatması surları', 'World Siege walls')) : '') + '</div>';
    let e = 1; try { e = sm('eat'); } catch (x) { }
    e /= (typeof KK_OLC !== 'undefined' ? KK_OLC : 1); // 17.293: asker ×10, asker başı tüketim ÷10
    h += '<p class="bdh2">🍞 ' + kkL('Tüketim', 'Upkeep') + '</p><div class="bdt">' +
      buSat(kkL('Asker başı', 'Per soldier'), '<i class="ic f"></i>' + fmtR(u.f * e) + ' · <i class="ic a"></i>' + fmtR(u.a * e) + ' /' + kkL('sn', 's')) +
      (y.ev ? buSat(kkL('Evdeki ' + fmt(y.ev) + ' asker', 'Your ' + fmt(y.ev) + ' at home'), '<i class="ic f"></i>' + fmtR(u.f * e * y.ev) + ' · <i class="ic a"></i>' + fmtR(u.a * e * y.ev) + ' /' + kkL('sn', 's')) : '') + '</div>';
    if (y.ev) h += '<p class="kdnot">' + kkL('Evdeki asker gücü (saldırı × can): ', 'Unit strength at home (attack × health): ') + '<b>' + fmt(Math.round(sa * ca * y.ev)) + '</b></p>';
  }
  h += '<p class="bdh2">🏋️ ' + kkL('Eğit', 'Train') + ' <small>' + kkEsc(kkT(D[k].n)) + ' ' + kkL('Sv ', 'Lv ') + (S.lv[k] || 0) + '</small></p>' + buEgitHtml(k, !det);
  h += '<div class="btns wrapb bdb"><button class="sm g" data-budet="1">' + (det ? '‹ ' + kkL('Kısa', 'Short') : 'ⓘ ' + kkL('Detay', 'Details')) + '</button><button class="sm g" data-buk="' + k + '">🏰 ' + kkEsc(kkT(D[k].n)) + '</button><button class="sm g" data-mx="1">' + kkL('Kapat', 'Close') + '</button></div>';
  return h;
}
function birimDetayAc(k) {
  if (!U[k]) return; _buK = k; _buDet = false;
  const m = kkMAc(kkEsc(kkT(U[k].n)), '<div id="buP">' + buHtml(k) + '</div>');
  if (m) m.querySelector('.kkmk').classList.add('bumk');
  clearInterval(_buT); _buT = setInterval(birimDetayCiz, 1000);
}
function birimDetayCiz() {
  const p = $('buP'), m = $('kkM'); if (!p || !_buK || !m || m.classList.contains('hide')) { _buK = null; clearInterval(_buT); return; }
  const h = buHtml(_buK); if (p._h !== h) { kkYaz(p, h); }
}
function bdInit2() {
  const st = document.createElement('style');
  st.textContent = '.card.bres>.bimg{pointer-events:auto!important;cursor:pointer}.bueg{gap:6px;margin-top:8px}.bueg button{flex:1 1 28%}.bueg.buk{flex-wrap:nowrap;align-items:center}.bueg.buk button{flex:1 1 0;min-width:0;padding-left:4px;padding-right:4px;white-space:nowrap}.bueg.buk:not(.buh) button:last-child{flex:2.4 1 0;font-size:12.5px}.bueg.buk .buel{font-weight:800;font-size:13px;color:var(--mute);flex:0 0 auto}.bueg.buh{margin-top:6px}.bueg.buh button{flex:1 1 0}'+'.buUst{display:flex;align-items:center;gap:12px}.buUst .bdt{flex:1;min-width:0}.bumk .bdimg{width:96px;height:96px;margin:0;flex:0 0 96px}.bumk .bdb{margin-top:12px}.bdt .lack{color:var(--lack)}';
  st.textContent += '.kdmBu{font-size:12.5px;padding:2px 8px}.buKt{gap:6px;margin-top:8px;flex-wrap:nowrap;align-items:center}.buKt button{flex:1 1 0;min-width:0;padding-left:3px;padding-right:3px;white-space:nowrap}.buKt i{display:inline-block;width:8px;height:8px;border-radius:3px;margin-right:4px}.buKt .buel{font-weight:800;font-size:13px;color:var(--mute);flex:0 0 auto}';
  document.head.appendChild(st);
  // dokunma: bina kartı resmi → bina ayrıntısı
  document.addEventListener('click', function (e) {
    const t = e.target; if (!t || !t.closest) return;
    const b = t.closest('button[data-bukt],button[data-bue],button[data-bus],button[data-buk],button[data-budet],#buP button[data-kdmp]');
    if (b) {
      if (b.disabled) return;
      if (b.dataset.bukt) { kdmSecYaz(b.dataset.bukt, +b.dataset.t); try { sfx('tap'); } catch (x) { } birimDetayCiz(); try { binaDetayCiz(); } catch (x) { } }
      else if (b.dataset.bue) { train(b.dataset.bue, +b.dataset.n, typeof kdmSecT === 'function' ? kdmSecT(b.dataset.bue) : 0); try { sfx('tap'); } catch (x) { } setTimeout(function () { birimDetayCiz(); try { binaDetayCiz(); } catch (x) { } }, 30); }
      else if (b.dataset.bus) { speedTrain(b.dataset.bus); try { sfx('coin'); } catch (x) { } setTimeout(function () { birimDetayCiz(); try { binaDetayCiz(); } catch (x) { } }, 30); }
      else if (b.dataset.buk) { kkMKapat(); binaDetayAc(b.dataset.buk); }
      else if (b.dataset.kdmp) { _buK = null; clearInterval(_buT); kdmPAc(b.dataset.kdmp); }
      else if (b.dataset.budet) { _buDet = !_buDet; try { sfx('tap'); } catch (x) { } birimDetayCiz(); }
      return;
    }
    if (t.closest('button,a,input')) return;
    const og = t.closest('.ogrow[data-ogu]'); if (og) { try { _ogAcik = false; } catch (x) { } birimDetayAc(og.dataset.ogu); return; }
    if (t.classList.contains('bimg')) { const bc = t.closest('article.card[id^="c-"]'); if (bc && D[bc.id.slice(2)]) binaDetayAc(bc.id.slice(2)); }
  });
  // kışla bölümü artık cag.js bdHtml içinden buBdEk ile gelir (17.165); ayrıntı düğmesi:
  {
    document.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button[data-bua]'); if (b) { binaDetayKapat(); birimDetayAc(b.dataset.bua); } });
  }
}
