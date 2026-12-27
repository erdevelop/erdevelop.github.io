/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Hayvan savaşı (17.139) ve lonca canavarı (17.141)
   Haritadaki hayvanlar artık asker birliği değil: her birinin canı, vuruşu ve zırhı var.
   · Can ve vuruş, eski asker karşılığından (hayDusmanEski) türetilir; böylece zorluk ve "kolay / kazanırsın" tahmini aynı kalır.
   · Zırh: askerlerin hayvana verdiği hasarı yüzde olarak azaltır (can buna göre ayarlanır, etkin dayanıklılık değişmez).
   · Her hayvanın bir zayıf yanı (bir birlik ×1,5 hasar, mamutta katapult ×2) ve bir yeteneği var.
   · Hayvanın vuruşu ordudaki birliklere sayılarına göre dağılır; ölen asker = hasar / (birlik canı × savunma çarpanları).
   · Av başarısız olursa hayvan yaralı kalır: verdiğin hasar (yüzde olarak) bir sonraki ava taşınır.
   Hedef bilgisi wTargetEnemy'de [B, 1] olarak döner; B boş bir ordu nesnesidir, hayvan bilgisi sayılmayan __hv alanındadır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const HAY_OZ = {
  // vk: vuruş katsayısı (eski ordunun ilk tur vuruşuna göre), z: zırh, zy: zayıf yanı (birlik ve çarpan), yt: yetenek
  kurt: { vk: .75, z: 0, zy: ['arch', 1.5], yt: 'suru' },
  domuz: { vk: .18, z: .15, zy: ['spear', 1.5], yt: 'hucum' },
  ayi: { vk: .5, z: .4, zy: ['inf', 1.5], yt: 'ofke' },
  kaplan: { vk: .8, z: .2, zy: ['cav', 1.5], yt: 'pence' },
  mamut: { vk: .65, z: .35, zy: ['cat', 2], yt: 'ezme' }
};
const HAY_YT = {
  suru: { i: '🐺', n: ['Sürü', 'Pack'], d: ['Kurtlar öldükçe sürünün vuruşu zayıflar; ilk turlar en serti.', 'As wolves fall the pack hits softer; the first rounds are the hardest.'] },
  hucum: { i: '💥', n: ['Hücum', 'Charge'], d: ['İlk turda 3 kat sert vurur.', 'Hits three times as hard in the first round.'] },
  ofke: { i: '😡', n: ['Öfke', 'Rage'], d: ['Canı %30’un altına düşünce vuruşu ×1,6 olur.', 'Below 30% health its hits become ×1.6.'] },
  pence: { i: '🐾', n: ['Pençe', 'Claw'], d: ['Her 3. turda ×2,2 vurur.', 'Every 3rd round it hits ×2.2.'] },
  ezme: { i: '🦶', n: ['Ağır adım', 'Heavy step'], d: ['İki turda bir vurur ama iki kat sert.', 'Strikes every other round, but twice as hard.'] }
};
function hytIk(k) { const Y = HAY_YT[k] || {}; return typeof IK_VAR !== 'undefined' && IK_VAR['hyt-' + k] && typeof ikRes === 'function' ? ikRes('hyt-' + k, Y.i || '✨') : (Y.i || '✨'); }
function hayOz(t) { return HAY_OZ[t] || HAY_OZ.kurt; }
/* hayvanın savaş değerleri */
function hayStat(o) {
  const D = hayDusmanEski(o), R = D[0], mm = D[1], Z = hayOz(o.t), H = HAYV[o.t] || HAYV.kurt;
  let hp = 0, at = 0; for (const k in R) { hp += (R[k] || 0) * HP[k] * mm; at += (R[k] || 0) * AT[k] * mm; }
  const can0 = Math.max(10, Math.round(hp * (1 - Z.z))), yf = Math.max(0, Math.min(.9, o.yf || 0));
  return { t: o.t, i: H.i, n: H.n, lv: o.lv || 1, can0: can0, can: Math.max(1, Math.round(can0 * (1 - yf))), vur: Math.max(1, Math.round(at * Z.vk)), z: Z.z, zy: Z.zy, yt: Z.yt };
}
/* wTargetEnemy için: boş ordu + sayılmayan __hv */
function hayDusman(o) { const B = {}; Object.defineProperty(B, '__hv', { value: hayStat(o), enumerable: false }); return [B, 1]; }
function hayHv(B) { return B && B.__hv ? B.__hv : null; }
function hayAdHv(hv) { return hv.i + ' ' + kkL(hv.n[0], hv.n[1]); }
function hayZyAd(hv) { return U[hv.zy[0]] ? kkT(U[hv.zy[0]].n) : hv.zy[0]; }
function hayYuz(x) { return '%' + Math.round(x * 100); }
/* bu turdaki vuruş çarpanı */
function hayYtCarp(hv, r, fr) {
  if (hv.yt === 'suru') return .35 + .65 * fr;
  if (hv.yt === 'hucum') return r === 0 ? 3 : 1;
  if (hv.yt === 'ofke') return fr < .3 ? 1.6 : 1;
  if (hv.yt === 'pence') return r % 3 === 2 ? 2.2 : 1;
  if (hv.yt === 'ezme') return r % 2 === 0 ? 2 : 0;
  return 1;
}
/* savaş: mA / hA çağıran tarafından kurulur. window.kkCap varsa rapor için kayıt tutar. */
function hayDovus(A0, hv, geri) {
  const A = Object.assign({}, A0), N0 = tot(A0), c0 = hv.can, kc = window.kkCap && !window.kkCap.A0 ? window.kkCap : null;
  let can = c0; const tur = [], vur = {}, sn = [];
  for (let r = 0; r < 60 && tot(A) >= .5 && can > 0; r++) {
    // ordunun vuruşu
    let d = 0;
    for (const a in A) { if (!(A[a] > 0)) continue; const x = A[a] * AT[a] * mA * tW(a) * (a === 'cat' ? 1.5 : 1) * hvU(a) * (hv.zy[0] === a ? hv.zy[1] : 1) * (1 - hv.z); vur[a] = (vur[a] || 0) + x; d += x; }
    // hayvanın vuruşu (tur başındaki cana göre)
    const fr = can / hv.can0, ym = hayYtCarp(hv, r, fr), hd = hv.vur * ym, n = tot(A);
    let olen = 0; const ky = {};
    if (hd > 0 && n > 0) for (const k in A) { if (!(A[k] > 0)) continue; ky[k] = Math.min(A[k], hd * (A[k] / n) / (HP[k] * hA * tA(k))); olen += ky[k]; }
    // geri çekilme (lonca canavarı): toplam kayıp gönderilenin geri payını aşarsa bu tur oranlanır ve savaş biter
    let dur = false;
    if (geri && olen > 0 && N0 - tot(A) + olen > geri * N0) { const f = Math.max(0, Math.min(1, (geri * N0 - (N0 - tot(A))) / olen)); for (const k in ky) ky[k] *= f; olen *= f; d *= f; dur = true; }
    for (const k in ky) A[k] -= ky[k];
    const c1 = can; can = Math.max(0, can - d);
    tur.push([Math.round(c1 - can), Math.round(olen), Math.round(can), ym > 1.05 ? 1 : ym < .05 ? -1 : 0]);
    sn.push([Object.assign({}, A), can > 0 ? { _c: can } : {}]);
    if (dur) break;
  }
  if (kc) {
    kc.A0 = Object.assign({}, A0); kc.A1 = Object.assign({}, A); kc.B0 = {}; kc.B1 = can > 0 ? { _c: can } : {}; kc.sn = sn; kc.guc = null;
    kc.hay = { t: hv.t, i: hv.i, n: hv.n, lv: hv.lv, can0: hv.can0, c1: Math.round(c0), c2: Math.round(can), vur: hv.vur, z: hv.z, zy: hv.zy, yt: hv.yt, tur: tur, h: Object.fromEntries(Object.entries(vur).map(function (e) { return [e[0], Math.round(e[1])]; })) };
  }
  return { A: A, can: can, win: can <= 0 && tot(A) >= .5 };
}
/* tahminA ile aynı sözcükler */
function hayTahmin(A, hv) {
  if (tot(A) < 1) return 'asker seç';
  const oA = mA, oB = mB, oHA = hA, oHB = hB; let r;
  try {
    const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm;
    const s = hayDovus(A, hv), sa = tot(s.A);
    if (s.win) r = sa / tot(A) > .65 ? 'kolay kazanırsın' : 'kazanırsın'; else r = s.can < hv.can * .35 ? 'çok zorlu' : 'kaybedersin';
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; }
  return r;
}
/* takım güç çubuğu için hayvan gücü (otkGucE ile aynı ölçek: √(vuruş × can)) */
function hayGuc(hv) { return Math.sqrt(hv.vur * hv.can / Math.max(.1, 1 - hv.z)); }
/* hedef kartında: can, vuruş, zırh, zayıf yan, yetenek */
function hayStatHtml(hv, uzun) {
  const Y = HAY_YT[hv.yt] || {}, yar = hv.can < hv.can0;
  let h = '<span class="hyst"><span>❤️ ' + kkL('Can ', 'Health ') + '<b>' + fmt(hv.can) + '</b>' + (yar ? ' / ' + fmt(hv.can0) + ' <small>🩸 ' + kkL('yaralı', 'wounded') + '</small>' : '') + '</span><span>⚔️ ' + kkL('Vuruş ', 'Attack ') + '<b>' + fmt(hv.vur) + '</b></span><span>🛡️ ' + kkL('Zırh ', 'Armour ') + '<b>' + hayYuz(hv.z) + '</b></span></span>';
  if (uzun) h += '<br>🎯 ' + kkL('Zayıf yanı: <b>' + kkEsc(hayZyAd(hv)) + '</b> (×' + String(hv.zy[1]).replace('.', ',') + ' hasar)', 'Weak spot: <b>' + kkEsc(hayZyAd(hv)) + '</b> (×' + hv.zy[1] + ' damage)') +
    '<br>' + hytIk(hv.yt) + ' <b>' + kkEsc(kkL(Y.n[0], Y.n[1])) + ':</b> ' + kkEsc(kkL(Y.d[0], Y.d[1]));
  return h;
}
/* av savaşı (seferCamp içinden): çarpanlar kurulmuş, kkCap açık. Ordunun kalanını döner. */
function hayAvSavas(A, o) {
  const hv = hayStat(o), s = hayDovus(A, hv);
  if (!s.win) { o.yf = Math.max(0, Math.min(.9, 1 - s.can / hv.can0)); }
  return [s.A, s.win, hv, s.can];
}
/* ---------- rapor ---------- */
function hayRapSonuc(r) { return r.win ? kkL('avlandı', 'hunted') : kkL('kaçtı', 'escaped'); }
function hayRapKisa(r) { const h = r.hay; return h.i + ' ' + kkL('can ', 'health ') + fmt(h.c1) + ' → ' + fmt(h.c2); }
function hayRapOzet(r) {
  const h = r.hay, Y = HAY_YT[h.yt] || {}, hc = function (x0, x1) { return fmt(x0) + ' → ' + fmt(x1) + (x0 > x1 ? ' <small class="rk">−' + fmt(x0 - x1) + '</small>' : ''); };
  let s = '<p class="eff">' + h.i + ' <b>' + kkEsc(kkL(h.n[0], h.n[1])) + '</b> ' + kkL('Sv ', 'Lv ') + h.lv + ': ❤️ ' + kkL('can ', 'health ') + hc(h.c1, h.c2) + ' · ⚔️ ' + kkL('vuruş ', 'attack ') + fmt(h.vur) + ' · 🛡️ ' + kkL('zırh ', 'armour ') + hayYuz(h.z) + '</p>';
  const ust = h.tur.filter(function (t) { return t[3] > 0; }).length;
  s += '<p class="eff"><small>' + hytIk(h.yt) + ' ' + kkEsc(kkL(Y.n[0], Y.n[1])) + ': ' + kkEsc(kkL(Y.d[0], Y.d[1]).replace(/\.$/, '')) + (ust ? kkL(' · bu savaşta ' + ust + ' kez', ' · ' + ust + ' times in this fight') : '') + ' · 🎯 ' + kkL('zayıf yanı ', 'weak spot ') + kkEsc(hayZyAd(h)) + '</small></p>';
  s += '<p class="eff">🔵 ' + kkL('Ordun ', 'Your army ') + hc(kkTot(r.A0), kkTot(r.A1)) + '</p>';
  if (r.yer === 'canavar') { if (kkTot(r.A0) - kkTot(r.A1) >= kkTot(r.A0) * .14 && h.c2 > 0) s += '<p class="eff">↩️ ' + kkL('Ordun %15 kayıpta geri çekildi.', 'Your army pulled back at 15% losses.') + '</p>'; }
  else if (r.yer === 'gok') { if (!r.win) s += '<p class="eff">↩️ ' + kkL('Ordun %35 kayıpta geri çekildi; koruyucu kendini toparladı.', 'Your army pulled back at 35% losses; the guardian has recovered.') + '</p>'; }
  else if (!r.win) s += '<p class="eff">🩸 ' + kkL('Hayvan yaralı kaçtı; bir dahaki avda canı ' + fmt(h.c2) + ' / ' + fmt(h.can0) + ' olarak başlar (komşular önce avlamazsa).', 'The beast fled wounded; next hunt starts at ' + fmt(h.c2) + ' / ' + fmt(h.can0) + ' health (unless a neighbour gets it first).') + '</p>';
  if (h.es && h.es.length) s += '<p class="eff">🎁 ' + kkL('Çantana: ', 'To your bag: ') + '<b>' + kkEsc(h.es.join(', ')) + '</b></p>';
  return s;
}
function hayRapAyrinti(r) {
  const h = r.hay, ks = Object.keys(U).filter(function (k) { return (r.A0[k] || 0) > 0; });
  let s = '';
  if (ks.length) s += '<div class="rt"><table class="rtab"><tr><th>' + kkL('Asker', 'Unit') + '</th><th>' + kkL('Ordun', 'Yours') + '</th><th>' + (r.yer === 'gok' ? kkL('Koruyucuya hasar', 'Damage dealt') : r.yer === 'canavar' ? kkL('Canavara hasar', 'Damage dealt') : kkL('Hayvana hasar', 'Damage dealt')) + '</th></tr>' + ks.map(function (k) {
    const a0 = r.A0[k] || 0, a1 = r.A1[k] || 0;
    return '<tr><td>' + kkEsc(kkT(U[k].n)) + (h.zy[0] === k ? ' 🎯' : '') + '</td><td>' + fmt(a0) + ' → ' + fmt(a1) + (a0 > a1 ? ' <small class="rk">−' + fmt(a0 - a1) + '</small>' : '') + '</td><td>' + fmt((h.h && h.h[k]) || 0) + '</td></tr>';
  }).join('') + '<tr class="rtop"><td>' + kkL('Toplam', 'Total') + '</td><td>' + fmt(kkTot(r.A0)) + ' → ' + fmt(kkTot(r.A1)) + '</td><td>' + fmt(Math.max(0, h.c1 - h.c2)) + '</td></tr></table></div>';
  // tur tur: en çok 10 satır (ilk 7, son 3)
  const T = h.tur || [], L = T.length > 10 ? T.slice(0, 7).map(function (t, i) { return [i, t]; }).concat([null]).concat(T.slice(-3).map(function (t, i) { return [T.length - 3 + i, t]; })) : T.map(function (t, i) { return [i, t]; });
  const Y = HAY_YT[h.yt] || {};
  if (L.length) s += '<p class="rbas">' + (r.yer === 'gok' ? kkL('Tur tur savaş', 'The fight, round by round') : kkL('Tur tur av', 'The hunt, round by round')) + '</p><ul class="rl">' + L.map(function (x) {
    if (!x) return '<li>…</li>';
    const t = x[1], not = t[3] > 0 ? ' <small class="rk">' + hytIk(h.yt) + ' ' + kkEsc(kkL(Y.n[0], Y.n[1])) + '</small>' : t[3] < 0 ? ' <small>' + kkL('vurmadı', 'no strike') + '</small>' : '';
    return '<li>' + (x[0] + 1) + kkL('. tur: ', '. round: ') + '⚔️ ' + fmt(t[0]) + kkL(' hasar verdin', ' damage dealt') + ' · ' + h.i + ' ' + fmt(t[1]) + kkL(' asker düşürdü', ' soldiers fell') + not + ' · ❤️ ' + fmt(t[2]) + '</li>';
  }).join('') + '</ul>';
  if (!r.win && r.yer !== 'canavar') s += '<p class="eff rone">💡 ' + kkL('Daha çok <b>' + kkEsc(hayZyAd(h)) + '</b> götür (×' + String(h.zy[1]).replace('.', ',') + ' hasar) ya da ordunu büyütüp tekrar dene.', 'Bring more <b>' + kkEsc(hayZyAd(h)) + '</b> (×' + h.zy[1] + ' damage) or grow your army and try again.') + '</p>';
  return s;
}
(function () { try { const st = document.createElement('style'); st.textContent = '.hyst span{display:inline-block;margin:0 10px 2px 0;white-space:nowrap}'; document.head.appendChild(st); } catch (e) { } })();
/* ---------- lonca canavarı (17.141) ----------
   LC_ADLAR sırasıyla: trol, kaya devi, kurt kral, dev örümcek, kara yaban domuzu, çöl akrebi.
   Can ve vuruş evdeki ordunun gerçek gücünden türetilir (lcHv); ordu %15 kayıpta geri çekilir. */
const LC_OZ = [
  { vk: 1, z: .3, zy: ['inf', 1.5], yt: 'ofke' },
  { vk: .75, z: .45, zy: ['cat', 2], yt: 'ezme' },
  { vk: 1, z: .1, zy: ['arch', 2.5], yt: 'suru' },
  { vk: .8, z: .15, zy: ['cav', 1.5], yt: 'pence' },
  { vk: .7, z: .2, zy: ['spear', 1.5], yt: 'hucum' },
  { vk: .75, z: .35, zy: ['inf', 1.5], yt: 'pence' }
];
/* 17.357: canavar evdeki ordunun gerçek gücüyle (eğitim, kademe, büyü, sancak) ölçeklenir; önce yalnız asker sayısıyla
   büyüdüğü için 3. günden sonra her vuruş en üst hasarı veriyordu. LC_ORTA: karışık tam ordunun vuruş hasarı (test-bot/lco.js). */
const LC_ORTA = 50, LC_TUR = 7;
function lcHv() {
  const ix = lcHafta() % LC_ADLAR.length, a = LC_ADLAR[ix], Z = LC_OZ[ix] || LC_OZ[0], T = ['inf', 'spear', 'arch', 'cav'];
  const o = Math.max(10 * KK_OLC, kkTot(lcEv())), v = 1 + vb(), sc = typeof savCarpan === 'function' ? savCarpan() : komMul(), eA = 1 + kkEgitBon(S.lv.tatk), eH = 1 + kkEgitBon(S.lv.tdef);
  let at = 0, hp = 0; T.forEach(function (k) { at += AT[k] * tW(k) / T.length; hp += HP[k] * tA(k) / T.length; });
  at *= o * eA * v * sc * (1 - Z.z); hp *= o * eH * v * sc;
  const can0 = Math.max(10, Math.round(at * LC_TUR * LC_HASAR / LC_ORTA));
  return { t: 'lc', i: a[0], n: [a[1], a[2]], lv: Math.max(1, S.wave || 1), can0: can0, can: can0, vur: Math.max(1, Math.round(hp * LC_GERI / LC_TUR * Z.vk)), z: Z.z, zy: Z.zy, yt: Z.yt };
}
