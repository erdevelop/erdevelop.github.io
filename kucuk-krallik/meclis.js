/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Meclis ve Kanunname (17.215)
   Hanedanlık çağında açılan bina (ana betikte D.meclis, lock 6, ORDER ve fresh/load kayıtları).
   · Meclis kanun çıkarır: kalıcı devlet politikaları. Kanun yuvaları Meclis Sv 1, 5, 10, 15'te açılır (en çok 4).
   · Her kanunun bir kazancı ve bir bedeli vardır (toplam etki sıfıra yakın: oyun tarzını seçtirir, güç patlatmaz).
   · Boş yuvaya kanun koymak serbest; dolu yuvadaki kanunu değiştirmek ya da kaldırmak o yuvayı bekletir:
     bekleme Sv 1'de 24 saat, her seviye 1 saat kısalır, en az 6 saat (Sv 19 ve üstü).
   · Bir kanun yalnız bir yuvada olabilir. Etkiler kkBufSar ile kalıcı çarpan olarak, mutluluk happy() sarmalıyla eklenir.
   · 17.369 (Erdal): her yuvanın 4 komutanlık bir kurulu vardır (MCL_UYE). Üyelerin her biri yuvanın seviye şartını (MCL_SART) sağlamalı;
     kurul tam değilse kanun çıkmaz, yürürlükteki kanun durur (silinmez), kurul dolunca bekleme olmadan sürer.
     Bir komutan tek kurulda oturur; sefere çıkmaya devam eder. Kanuna uygun puanı (MCL_UZ) yüksek üyeler kanunun bedelini %5'er hafifletir.
     Eski kayıtlar: uygun komutanlar otomatik yerleşir, eksik kurulun kanunu 14 gün daha sürer (mclGoc).
   · Durum: S.mcl = { y: [kanun id | null ×4], t: [yuvanın değişebileceği zaman ×4], k: [[komutan id | null ×4] ×4],
     s: [eksik kurulla sürme bitişi ×4 | 0] }.
   Yalnızca tanımlar; mclInit icerikInit içinden çağrılır. */

const MCL_CAG = 6, MCL_YUVA = [1, 5, 10, 15];
const MCL_UYE = 4, MCL_SART = [10, 15, 20, 25], MCL_GECIS = 14 * 864e5, MCL_UZ_PAY = .05;
// kanunun aradığı puan: 0 Saldırı, 1 Savunma, 2 Liderlik (komkSt); Savunma'sı yüksek komutan az olduğu için sınırı 8
const MCL_UZ = { seferberlik: 0, akinci: 0, timar: 0, talim: 0, bayindirlik: 1, toprak: 1, orman: 1, maden: 1, ilim: 2, esnaf: 2, sulh: 2, adalet: 2 }, MCL_UZ_EN = [9, 8, 9];
// b: kazançlar, m: bedeller ([kkBuf anahtarı, çarpan]); h: mutluluk
const MCL = {
  seferberlik: { i: '⚔️', n: ['Seferberlik kanunu', 'Mobilisation law'], b: [['guc', 1.08]], m: [['uretim', .95]] },
  timar: { i: '🐎', n: ['Tımar kanunu', 'Fief law'], b: [['egit', .88], ['guc', 1.03]], m: [['uretim', .94]] },
  akinci: { i: '💰', n: ['Akıncı kanunu', 'Raider law'], b: [['loot', 1.2]], m: [], h: -5 },
  bayindirlik: { i: '🏗️', n: ['Bayındırlık kanunu', 'Public works law'], b: [['insa', .9]], m: [['loot', .9]] },
  ilim: { i: '📚', n: ['İlim kanunu', 'Law of learning'], b: [['aras', .9]], m: [['guc', .96]] },
  toprak: { i: '🌾', n: ['Toprak kanunu', 'Land law'], b: [['f', 1.15], ['a', 1.15]], m: [['egit', 1.08]] },
  orman: { i: '🪵', n: ['Orman nizamnamesi', 'Forest code'], b: [['w', 1.15]], m: [['f', .93]] },
  maden: { i: '⛓️', n: ['Maden nizamnamesi', 'Mining code'], b: [['i', 1.15], ['s', 1.08]], m: [], h: -4 },
  esnaf: { i: '⚖️', n: ['Esnaf kanunu', 'Guild law'], b: [['uretim', 1.05]], m: [['guc', .96]] },
  sulh: { i: '🕊️', n: ['Sulh kanunu', 'Law of peace'], b: [['uretim', 1.06]], m: [['guc', .94]], h: 4 },
  adalet: { i: '🏛️', k: 'e-adalet', n: ['Adalet kanunu', 'Law of justice'], b: [], m: [['loot', .92]], h: 8 },
  talim: { i: '🛡️', n: ['Talim nizamı', 'Drill code'], b: [['egit', .85]], m: [['aras', 1.06]] }
};
function mcl() {
  if (!S.mcl || typeof S.mcl !== 'object') S.mcl = {};
  const M = S.mcl; if (!Array.isArray(M.y)) M.y = [null, null, null, null]; if (!Array.isArray(M.t)) M.t = [0, 0, 0, 0];
  if (!Array.isArray(M.k)) mclGoc(M);
  return M;
}
function mclLv() { try { return S.lv.meclis || 0; } catch (e) { return 0; } }
function mclAcik() { try { return stg(S.lv) >= MCL_CAG; } catch (e) { return false; } }
function mclYuvaSay(l) { l = l == null ? mclLv() : l; return MCL_YUVA.filter(function (x) { return l >= x; }).length; }
function mclBekleSa(l) { l = l == null ? mclLv() : l; return Math.max(6, 25 - Math.max(1, l)); }
/* ---------- kurullar (17.369) ---------- */
function mclKom(id) { try { const c = id && S.komk && S.komk.k && S.komk.k[id]; return c && komkDef(id) ? c : null; } catch (e) { return null; } }
function mclUygun(i, id) { const c = mclKom(id); return !!c && (c.sv || 1) >= MCL_SART[i]; }
// i. yuvanın geçerli üyeleri (kovulan ya da şartı sağlamayan sayılmaz)
function mclUyeler(i) { const K = S.mcl && S.mcl.k; return ((K && K[i]) || []).filter(function (id) { return mclUygun(i, id); }); }
function mclEksik(i) { return Math.max(0, MCL_UYE - mclUyeler(i).length); }
function mclGecisKalan(i) { const s = S.mcl && S.mcl.s; return Math.max(0, ((s && s[i]) || 0) - Date.now()); }
// kanun işliyor mu: kurul tam ya da geçiş süresi sürüyor (kurul kaydı henüz yoksa eski kayıttır, sürer)
function mclIsler(i) { return !S.mcl.k || !mclEksik(i) || mclGecisKalan(i) > 0; }
function mclKurulu(id) { const K = mcl().k; for (let i = 0; i < K.length; i++) if (K[i].indexOf(id) >= 0) return i; return -1; }
function mclUzman(kid, id) {
  if (!kid || !(kid in MCL_UZ) || typeof komkSt !== 'function') return false;
  const def = mclKom(id) && komkDef(id); return !!def && !def.eski && (komkSt(def)[MCL_UZ[kid]] || 0) >= MCL_UZ_EN[MCL_UZ[kid]];
}
function mclUzSay(i, kid) { return mclUyeler(i).filter(function (id) { return mclUzman(kid, id); }).length; }
// bedel uzman başına %5 hafifler
function mclBedel(x, n) { return 1 + (x - 1) * (1 - MCL_UZ_PAY * (n || 0)); }
function mclMut(K, n) { const h = K.h || 0; return h < 0 ? h * (1 - MCL_UZ_PAY * (n || 0)) : h; }
/* Boş koltuklar için aday sırası: önce yalnız bu yuvaya yetenler (yüksek şartlı yuvalara güçlüler kalsın), aynı grupta uzman, sonra düşük seviye. */
function mclAday(M, i) {
  let K = {}; try { K = (S.komk && S.komk.k) || {}; } catch (e) { }
  const dolu = [].concat.apply([], M.k), kid = M.y[i];
  const grup = function (id) { return MCL_SART.filter(function (x) { return (K[id].sv || 1) >= x; }).length; };
  return Object.keys(K).filter(function (id) { return mclUygun(i, id) && dolu.indexOf(id) < 0; }).sort(function (a, b) {
    return grup(a) - grup(b) || (mclUzman(kid, b) ? 1 : 0) - (mclUzman(kid, a) ? 1 : 0) || (K[a].sv || 1) - (K[b].sv || 1);
  });
}
function mclDoldur(M, i) {
  let n = 0; for (let j = 0; j < MCL_UYE; j++) { if (mclUygun(i, M.k[i][j])) continue; M.k[i][j] = null; const id = mclAday(M, i)[0]; if (id) { M.k[i][j] = id; n++; } }
  return n;
}
// eski kayıt: yürürlükteki kanunların kurulları otomatik dolar, eksik kalana 14 gün süre
function mclGoc(M) {
  M.k = [0, 1, 2, 3].map(function () { return [null, null, null, null]; }); M.s = [0, 0, 0, 0];
  let v = 0, eks = 0;
  for (let i = 0; i < 4; i++) { if (!M.y[i] || !MCL[M.y[i]]) continue; v++; mclDoldur(M, i); if (M.k[i].indexOf(null) >= 0) { eks++; M.s[i] = Date.now() + MCL_GECIS; } }
  if (v) M.h = eks ? 2 : 1; // haber: ilk çizimde postaya
}
function mclPosta() {
  const M = mcl(); if (typeof postaEkle !== 'function') return;
  if (M.h) {
    const e = M.h === 2; delete M.h;
    try { postaEkle('krallik', '🏛️ ' + kkL('Kanunların artık bir kurulu var', 'Your laws now have a committee'), kkL('Her kanunun 4 komutanlık bir kurulu oldu. Uygun komutanların koltuklara yerleştirildi; seferlere çıkmaya devam ederler.', 'Each law now has a committee of 4 commanders. Your suitable commanders were seated; they can still go on marches.') + (e ? ' ' + kkL('Eksik kurulların kanunu 14 gün daha sürer. Bu sürede Meclis kartından koltukları doldur.', 'Laws with an incomplete committee stay in force for 14 more days. Fill the chairs from the Council card in that time.') : ''), { ik: '🏛️' }); } catch (x) { }
    save();
  }
  for (let i = 0; i < 4; i++) {
    if (!M.s[i]) continue;
    if (!mclEksik(i) || !M.y[i]) { M.s[i] = 0; save(); }
    else if (mclGecisKalan(i) <= 0) { M.s[i] = 0; const K = MCL[M.y[i]]; if (K) try { postaEkle('krallik', '⏸️ ' + kkL(K.n[0] + ' durdu', K.n[1] + ' is paused'), kkL('Kurulunda ' + mclEksik(i) + ' koltuk boş. Koltuklar dolunca kanun kendiliğinden yeniden işler.', 'Its committee has ' + mclEksik(i) + ' empty chair(s). The law resumes by itself once they are filled.'), { ik: '🏛️' }); } catch (x) { } save(); }
  }
}
function mclTazele() { _mclC = null; try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; } catch (e) { } }
// yürürlükteki kanunlar: [[kanun id, uzman sayısı]] (yuvası açık ve kurulu işleyenler; kısa önbellek, kkBuf çok sık çağrılır)
let _mclC = null;
function mclEtkin() {
  if (typeof S === 'undefined' || !S || !S.mcl || !Array.isArray(S.mcl.y)) return [];
  const now = Date.now(), n = mclYuvaSay(); if (_mclC && _mclC.m === S.mcl && _mclC.n === n && now >= _mclC.t && now - _mclC.t < 1000) return _mclC.L;
  const L = []; for (let i = 0; i < n; i++) { const k = S.mcl.y[i]; if (k && MCL[k] && mclIsler(i)) L.push([k, mclUzSay(i, k)]); }
  _mclC = { m: S.mcl, n: n, t: now, L: L }; return L;
}
function mclBuf(k) {
  const L = mclEtkin(); if (!L.length) return 1; let x = 1;
  const uy = function (t) { return t === k || (t === 'uretim' && k && k.length === 1 && 'wsfai'.indexOf(k) >= 0); };
  L.forEach(function (a) { const K = MCL[a[0]]; K.b.forEach(function (e) { if (uy(e[0])) x *= e[1]; }); K.m.forEach(function (e) { if (uy(e[0])) x *= mclBedel(e[1], a[1]); }); });
  return x;
}
function mclHappy(h) { let d = 0; mclEtkin().forEach(function (a) { d += mclMut(MCL[a[0]], a[1]); }); return h + d; }
function mclSar() {
  if (typeof happy !== 'function' || happy._mcl) return;
  const o = happy; const w = function () { const h = o.apply(this, arguments); const L = mclEtkin(); return L.length ? Math.max(0, Math.min(100, Math.round(mclHappy(h)))) : h; };
  for (const p in o) if (p.charAt(0) === '_') w[p] = o[p];
  w._mcl = 1; try { happy = w; } catch (e) { window.happy = w; }
}
// n: uzman üye sayısı (bedel hafifler; yüzde bir basamak ondalıkla yazılır)
function mclMetin(K, n) {
  const L = [], ond = function (x) { return String(Math.round(x * 10) / 10).replace('.', kkL(',', '.')); };
  K.b.forEach(function (x) { L.push('<span class="art">' + kkBufMetin(x[0], x[1]) + '</span>'); });
  if (K.h > 0) L.push('<span class="art">🙂 +' + K.h + '</span>');
  K.m.forEach(function (x) { let t = kkBufMetin(x[0], x[1]); if (n) t = t.replace(/%\d+$/, '%' + ond(Math.abs(mclBedel(x[1], n) - 1) * 100)); L.push('<span class="eks">' + t + '</span>'); });
  if (K.h < 0) L.push('<span class="eks">🙂 −' + ond(-mclMut(K, n)) + '</span>');
  return L.join(' · ');
}
function mclKalan(i) { const t = mcl().t[i] || 0; return Math.max(0, t - Date.now()); }
function mclSure(ms) { return typeof kkSure === 'function' ? kkSure(ms) : Math.ceil(ms / 60000) + kkL(' dk', ' min'); }
function mclKoy(i, id) {
  const M = mcl(); if (!mclAcik() || i >= mclYuvaSay()) return;
  if (id && !MCL[id]) return;
  const eski = M.y[i]; if (eski === id) return;
  if (eski && mclKalan(i) > 0) return toast(kkL('Bu yuva ', 'This seat can change in ') + mclSure(mclKalan(i)) + kkL(' sonra değişebilir', ''));
  if (id && M.y.indexOf(id) >= 0) return toast(kkL('Bu kanun zaten yürürlükte', 'This law is already in force'));
  if (id && mclEksik(i)) return toast('🏛️ ' + mclEksikMetin(i));
  M.y[i] = id || null; M.s[i] = 0; mclTazele();
  if (eski) M.t[i] = Date.now() + mclBekleSa() * 3600000; // yürürlükteki kanunu değiştirmek/kaldırmak yuvayı bekletir
  if (id) try { kkOlay(MCL[id].i + ' ' + kkL('Meclis kanun çıkardı: ' + MCL[id].n[0], 'The council passed a law: ' + MCL[id].n[1])); } catch (e) { }
  try { sfx('tap'); } catch (e) { }
  save(); render(); mclCiz();
}
function mclEksikMetin(i) { const n = mclEksik(i); return kkL(n + ' üye eksik (en az Sv ' + MCL_SART[i] + ')', n + (n > 1 ? ' members' : ' member') + ' missing (Lv ' + MCL_SART[i] + '+)'); }
function mclGunMetin(ms) { const g = Math.ceil(ms / 864e5); return ms > 864e5 ? kkL(g + ' gün daha sürer', g + ' days left') : mclSure(ms); }
function mclKucuk(i) { const K = mcl().k[i]; return K.map(function (id) { return mclUygun(i, id) ? '<i class="mclp">' + komkSimge(komkDef(id)) + '</i>' : '<i class="mclp bos"></i>'; }).join(''); }
// kart içindeki yuva satırları
function mclKartHtml() {
  const l = mclLv(), n = mclYuvaSay(l), M = mcl();
  let h = '';
  for (let i = 0; i < MCL_YUVA.length; i++) {
    if (i >= n) { h += '<div class="mcly kap">🔒 <small>' + kkL('Meclis Sv ' + kkDe(MCL_YUVA[i]) + ' açılır', 'Opens at Council Lv ' + MCL_YUVA[i]) + '</small></div>'; continue; }
    const id = M.y[i], K = id && MCL[id], kal = mclKalan(i);
    const eks = mclEksik(i), gk = K ? mclGecisKalan(i) : 0, dur = K && eks && !gk;
    h += '<div class="mcly' + (dur ? ' dur' : '') + '" role="button" tabindex="0" data-mcy="' + i + '">' + (K ? '<span class="mcli">' + ikEmo(K.i, K.k) + '</span><span class="mclm"><b>' + kkL(K.n[0], K.n[1]) + '</b><small>' + mclMetin(K, mclUzSay(i, id)) + '</small>' : '<span class="mcli">➕</span><span class="mclm"><b>' + kkL('Boş yuva', 'Empty seat') + '</b><small>' + (eks ? kkL('Önce kurulu tamamla', 'Complete the committee first') : kkL('Kanun seç', 'Choose a law')) + '</small>') +
      '<span class="mclkk">' + mclKucuk(i) + '<small>' + (dur ? '⏸️ ' + kkL('Durdu: ', 'Paused: ') + mclEksikMetin(i) : gk && eks ? '⏳ ' + mclGunMetin(gk) + ' · ' + mclEksikMetin(i) : kkL('Kurul ', 'Committee ') + (MCL_UYE - eks) + '/' + MCL_UYE) + '</small></span></span>' + (K && kal > 0 ? '<small class="mclt">⏳ ' + mclSure(kal) + '</small>' : '') + '</div>';
  }
  return h;
}
// 17.387: liste kutuya döndü; yuvalar bina penceresinde
function mclBdHtml() { return mclLv() < 1 ? '' : '<p class="bdh2">🏛️ ' + kkL('Kanun yuvaları', 'Law seats') + '</p><div class="mcld mclw">' + mclKartHtml() + '</div>'; }
function mclDurdu() { const M = mcl(), n = mclYuvaSay(mclLv()); for (let i = 0; i < n; i++) if (M.y[i] && MCL[M.y[i]] && mclEksik(i) && !mclGecisKalan(i)) return true; return false; }
function mclYuvaTik(e) { const r = e.target.closest && e.target.closest('.mclw [data-mcy]'); if (!r || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); mclSecAc(+r.dataset.mcy); }
function mclCiz() {
  const c = $('c-meclis'); if (!c) return;
  let d = $('mclD'); if (!d) { d = document.createElement('div'); d.id = 'mclD'; d.className = 'mcld'; d.addEventListener('click', function (e) { const r = e.target.closest('[data-mcy]'); if (r) { e.stopPropagation(); mclSecAc(+r.dataset.mcy); } }); d.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; const r = e.target.closest('[data-mcy]'); if (r) { e.preventDefault(); e.stopPropagation(); mclSecAc(+r.dataset.mcy); } }); }
  const ef = $('ef-meclis'); if (ef && ef.nextElementSibling !== d) ef.after(d); else if (!ef && d.parentNode !== c) c.appendChild(d);
  const l = mclLv(); d.hidden = l < 1; if (l < 1) return;
  try { mclPosta(); } catch (e) { }
  const h = mclKartHtml(); if (d._h !== h) { d._h = h; d.innerHTML = h; }
}
// yuva penceresi: üstte kurul, altta kanunlar
let _mclI = -1;
function mclKurulHtml(i) {
  const M = mcl(), kid = M.y[i], eks = mclEksik(i), gk = kid ? mclGecisKalan(i) : 0;
  let h = '<div class="mclkb"><b>' + kkL('Kurul ', 'Committee ') + (MCL_UYE - eks) + '/' + MCL_UYE + '</b><small>' + kkL('her üye en az Sv ' + MCL_SART[i], 'each member Lv ' + MCL_SART[i] + ' or higher') + '</small></div><div class="mclks">';
  for (let j = 0; j < MCL_UYE; j++) {
    const id = M.k[i][j], ok = mclUygun(i, id), def = ok && komkDef(id);
    h += '<button type="button" class="mclk' + (ok ? '' : ' bos') + '" data-mcu="' + j + '">' + (ok ? komkSimge(def) + '<b>' + kkEsc(komkAd(def)) + '</b><small>' + (mclUzman(kid, id) ? '🎓 ' : '') + kkL('Sv ', 'Lv ') + (mclKom(id).sv || 1) + '</small>' : '<span class="mcla">➕</span><b>' + kkL('Boş', 'Empty') + '</b><small>' + kkL('Seç', 'Choose') + '</small>') + '</button>';
  }
  h += '</div>';
  if (eks) {
    const n = mclAday(M, i).length;
    h += '<p class="eff mclbek">' + (kid ? (gk ? '⏳ ' + kkL('Kanun ' + mclGunMetin(gk) + ', sonra kurul dolana kadar durur.', 'The law stays in force (' + mclGunMetin(gk) + '), then pauses until the committee is full.') : '⏸️ ' + kkL('Kanun durdu. Kurul dolunca kendiliğinden yeniden işler.', 'The law is paused. It resumes by itself once the committee is full.')) : '🏛️ ' + kkL('Kanun çıkarmak için ', 'To pass a law: ') + mclEksikMetin(i) + '.') + '</p>' +
      '<div class="btns" style="margin:0 0 8px"><button class="sm" data-mcd="1"' + (n ? '' : ' disabled') + '>🏛️ ' + (n ? kkL('Uygun olanları yerleştir', 'Seat suitable commanders') : kkL('Sv ' + MCL_SART[i] + ' boşta komutanın yok', 'No free Lv ' + MCL_SART[i] + ' commander')) + '</button></div>';
  }
  return h;
}
function mclSecHtml(i) {
  const M = mcl(), su = M.y[i], kal = su ? mclKalan(i) : 0, eks = mclEksik(i);
  let h = mclKurulHtml(i) + '<p class="eff" style="margin:4px 0 8px"><small>' + kkL('Her kanunun bir kazancı, bir bedeli var. Kanunun aradığı puanı yüksek üyeler (🎓 uzman) bedeli %5’er hafifletir. Yürürlükteki kanunu değiştirince ya da kaldırınca bu yuva ' + mclBekleSa() + ' saat bekler; üye değiştirmek serbest.', 'Every law has a gain and a price. Members strong in the stat a law looks for (🎓 experts) each ease the price by 5%. Changing or repealing a law in force locks this seat for ' + mclBekleSa() + ' hours; swapping members is free.') + '</small></p>';
  if (kal > 0) h += '<p class="eff mclbek" style="margin:0 0 8px">⏳ ' + kkL('Bu yuva ', 'This seat can change in ') + mclSure(kal) + kkL(' sonra değişebilir.', '.') + '</p>';
  h += '<div class="mcll">' + Object.keys(MCL).map(function (id) {
    const K = MCL[id], on = su === id, baska = !on && M.y.indexOf(id) >= 0 && M.y.indexOf(id) < mclYuvaSay(), uz = mclUzSay(i, id), P = KOMK_ST_AD[MCL_UZ[id]];
    const dis = on || baska || kal > 0 || eks > 0;
    return '<div class="mclr' + (on ? ' on' : '') + '"><span class="mcli">' + ikEmo(K.i, K.k) + '</span><span class="mclm"><b>' + kkL(K.n[0], K.n[1]) + '</b><small>' + mclMetin(K, uz) + '</small><small class="mcluz">' + P[2] + ' ' + kkL(P[0], P[1]) + ' ' + MCL_UZ_EN[MCL_UZ[id]] + '+ · 🎓 ' + uz + '/' + MCL_UYE + '</small></span>' + (on ? '<span class="mclok">✓</span>' : '<button class="sm" data-mck="' + id + '"' + (dis ? ' disabled' : '') + '>' + (baska ? kkL('Yürürlükte', 'In force') : eks ? kkL(eks + ' üye eksik', eks + ' missing') : su ? kkL('Değiştir', 'Replace') : kkL('Çıkar', 'Pass')) + '</button>') + '</div>';
  }).join('') + '</div>';
  if (su) h += '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-mck="-"' + (kal > 0 ? ' disabled' : '') + '>' + kkL('Kanunu kaldır', 'Repeal the law') + '</button></div>';
  return h;
}
function mclSecAc(i) {
  if (!mclAcik() || i >= mclYuvaSay() || typeof kkMAc !== 'function') return;
  _mclI = i;
  kkMAc('🏛️ ' + kkL('Kanunname · ' + (i + 1) + '. yuva', 'Statute book · seat ' + (i + 1)), '<div id="mclv">' + mclSecHtml(i) + '</div>', function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.mcu) return mclUyeAc(i, +b.dataset.mcu);
    if (b.dataset.mcd) { const M = mcl(); if (mclDoldur(M, i)) mclKurulDegisti(i); return mclSecAc(i); }
    if (!b.dataset.mck) return;
    const id = b.dataset.mck === '-' ? null : b.dataset.mck;
    mclKoy(_mclI, id); try { kkMKapat(); } catch (x) { }
  });
}
function mclKurulDegisti(i) {
  const M = mcl(); if (!mclEksik(i)) M.s[i] = 0;
  mclTazele(); try { sfx('tap'); } catch (e) { } save(); render(); mclCiz();
}
// koltuk için komutan seçimi
function mclUyeAc(i, j) {
  const M = mcl(), kid = M.y[i], su = mclUygun(i, M.k[i][j]) ? M.k[i][j] : null; let K = {}; try { K = komk().k; } catch (e) { }
  const yer = function (id) { return mclKurulu(id); };
  const sira = function (id) { return id === su ? 0 : !mclUygun(i, id) ? 3 : yer(id) >= 0 ? 2 : 1; };
  const L = Object.keys(K).filter(function (id) { return komkDef(id); }).sort(function (a, b) { return sira(a) - sira(b) || (mclUzman(kid, b) ? 1 : 0) - (mclUzman(kid, a) ? 1 : 0) || (K[b].sv || 1) - (K[a].sv || 1); });
  const h = '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Bu kurulun üyesi en az <b>Sv ' + MCL_SART[i] + '</b> olmalı. Bir komutan tek kurulda oturur; üye olsa da seferlere çıkar.', 'Members of this committee must be at least <b>Lv ' + MCL_SART[i] + '</b>. A commander sits on one committee only and can still go on marches.') + (kid ? ' ' + kkL('🎓 uzman, ' + MCL[kid].n[0] + ' için bedeli %5 hafifletir.', '🎓 An expert eases the price of the ' + MCL[kid].n[1] + ' by 5%.') : '') + '</small></p>' +
    (L.length ? '<div class="mclul">' + L.map(function (id) {
      const d = komkDef(id), y = yer(id), uy = mclUygun(i, id), on = id === su, st = d.eski ? null : komkSt(d);
      return '<button type="button" class="mclk' + (on ? ' on' : '') + (uy && y < 0 ? '' : on ? '' : ' sol') + '" data-mcs="' + id + '"' + (on || (uy && y < 0) ? '' : ' disabled') + '>' + komkSimge(d, 1) + '<b>' + kkEsc(komkAd(d)) + '</b><small>' + (mclUzman(kid, id) ? '🎓 ' : '') + kkL('Sv ', 'Lv ') + (K[id].sv || 1) + (uy ? '' : ' / ' + MCL_SART[i]) + '</small>' + (st ? '<small class="mclst">⚔️' + st[0] + ' 🛡️' + st[1] + ' 👑' + st[2] + '</small>' : '') + (y >= 0 ? '<small class="mcle">' + (on ? '✓ ' + kkL('Bu koltukta', 'In this chair') : kkL((y + 1) + '. kurulda', 'Committee ' + (y + 1))) + '</small>' : uy ? '' : '<small class="mcle">' + kkL('Seviye yetmiyor', 'Level too low') + '</small>') + '</button>';
    }).join('') + '</div>' : '<p class="eff">' + kkL('Henüz komutanın yok.', 'You have no commanders yet.') + '</p>') +
    '<div class="btns" style="margin-top:10px;justify-content:space-between"><button class="sm" data-mcg="1">‹ ' + kkL('Kurul', 'Committee') + '</button>' + (su && !kid ? '<button class="sm" data-mcx="1">' + kkL('Koltuktan al', 'Remove') + '</button>' : '') + '</div>';
  kkMAc('🏛️ ' + kkL((i + 1) + '. kurul · ' + (j + 1) + '. koltuk', 'Committee ' + (i + 1) + ' · chair ' + (j + 1)), '<div id="mclu">' + h + '</div>', function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.mcg) return mclSecAc(i);
    if (b.dataset.mcx) { mcl().k[i][j] = null; mclKurulDegisti(i); return mclSecAc(i); }
    const id = b.dataset.mcs; if (!id) return;
    if (id !== su) { if (!mclUygun(i, id) || mclKurulu(id) >= 0) return; mcl().k[i][j] = id; mclKurulDegisti(i); }
    mclSecAc(i);
  });
}
/* komutan kartındaki not (komkDetay) ve kovma / toza dönüştürme uyarısı */
function mclUyeNot(id) {
  if (!S.mcl || !S.mcl.k) return ''; const i = mclKurulu(id); if (i < 0) return ''; const K = MCL[mcl().y[i]];
  return '<p class="eff" style="margin:8px 0 0"><small>🏛️ ' + kkL('<b>Meclis üyesi:</b> ' + (i + 1) + '. kurul', '<b>Council member:</b> committee ' + (i + 1)) + (K ? ' (' + kkL(K.n[0], K.n[1]) + ')' : '') + '</small></p>';
}
function mclAyrilNot(id) {
  if (!S.mcl || !S.mcl.k) return ''; const i = mclKurulu(id); if (i < 0) return ''; const K = i < mclYuvaSay() && MCL[mcl().y[i]];
  return '<p class="eff mclbek" style="margin:8px 0 0">🏛️ ' + (K ? kkL('Meclis üyesi: giderse koltuğu dolana kadar <b>' + K.n[0] + '</b> durur.', 'Council member: if they leave, the <b>' + K.n[1] + '</b> pauses until the chair is filled.') : kkL('Meclis’teki koltuğu boşalır.', 'Their Council chair becomes empty.')) + '</p>';
}
function mclAyril(id) { if (!S.mcl || !S.mcl.k) return; S.mcl.k.forEach(function (L) { const j = L.indexOf(id); if (j >= 0) L[j] = null; }); mclTazele(); }
function mclInit() {
  if (typeof D === 'undefined' || !D.meclis) return;
  mcl();
  if (typeof EFX !== 'undefined') EFX.meclis = function (l) {
    const a = mclYuvaSay(l), b = mclYuvaSay(l + 1);
    return kkL('Kanun yuvası ' + a + (b > a ? ' → ' + b : '') + ' · değiştirme beklemesi ' + mclBekleSa(l) + ' sa' + (mclBekleSa(l + 1) < mclBekleSa(l) ? ' → ' + mclBekleSa(l + 1) + ' sa' : ''), 'Law seats ' + a + (b > a ? ' → ' + b : '') + ' · change cooldown ' + mclBekleSa(l) + ' h' + (mclBekleSa(l + 1) < mclBekleSa(l) ? ' → ' + mclBekleSa(l + 1) + ' h' : ''));
  };
  try { if (typeof BILGI !== 'undefined' && !BILGI.meclis) BILGI.meclis = function () { return [['Meclis', 'Council'], [[['Nasıl çalışır?', 'How does it work?'], ['Hanedanlık çağında açılır. Meclis kanun çıkarır: her kanun kalıcıdır, bir kazancı ve bir bedeli vardır (ör. Seferberlik: güç +%8, üretim −%5). Kartındaki yuvaya dokunup kurulu doldurur, sonra kanun seçersin.', 'Opens in the Dynasty age. The Council passes laws: each is permanent and has a gain and a price (e.g. Mobilisation: power +8%, output −5%). Tap a seat on its card, fill its committee, then choose a law.']], [['Kurullar', 'Committees'], ['Her yuvanın 4 komutanlık bir kurulu var. Üyelerin her biri 1. yuvada en az Sv 10, 2. yuvada 15, 3. yuvada 20, 4. yuvada 25 olmalı. Kurul eksikse kanun çıkmaz; yürürlükteki kanun durur, koltuk dolunca sürer. Üyeler seferlere çıkmaya devam eder.', 'Every seat has a committee of 4 commanders. Each member must be at least Lv 10 in seat 1, 15 in seat 2, 20 in seat 3 and 25 in seat 4. With an empty chair no law can pass; a law in force pauses and resumes when the chair is filled. Members can still go on marches.']], [['Uzman üyeler', 'Expert members'], ['Askerî kanunlar Saldırı 9+, toprak ve yapı kanunları Savunma 8+, bilim, ticaret ve düzen kanunları Liderlik 9+ arar. Bu puanı tutan her üye kanunun bedelini %5 hafifletir (en çok %20).', 'Military laws look for Attack 9+, land and building laws Defence 8+, learning, trade and order laws Leadership 9+. Each matching member eases the law’s price by 5% (up to 20%).']], [['Yuvalar', 'Seats'], ['Meclis Sv 1, 5, 10 ve 15’te birer kanun yuvası açılır (en çok 4). Bir kanun yalnız bir yuvada olabilir.', 'A law seat opens at Council Lv 1, 5, 10 and 15 (up to 4). A law can sit in one seat only.']], [['Değiştirme', 'Changing'], ['Boş yuvaya kanun koymak serbest. Yürürlükteki kanunu değiştirince ya da kaldırınca o yuva bekler: Sv 1’de 24 saat, her seviye 1 saat kısalır, en az 6 saat.', 'Filling an empty seat is free. Changing or repealing a law in force locks that seat: 24 hours at Lv 1, 1 hour shorter per level, at least 6 hours.']]]]; }; } catch (e) { }
  try { if (window.erDil && erDil.dict) { const d = { 'Meclis': 'Council' }; erDil.dict(d); } } catch (e) { }
  if (typeof kkBufSar === 'function') kkBufSar('mcl', mclBuf);
  mclSar();
  const st = document.createElement('style');
  document.addEventListener('click', mclYuvaTik); document.addEventListener('keydown', mclYuvaTik);
  st.textContent = '.mclw{display:grid;gap:5px;margin:4px 0 6px}' +
    '.mcld .mcly,#mclv .mclr{display:flex;align-items:center;gap:9px;padding:6px 9px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--card,#fff) 85%,#c9a145 15%)}' +
    '.mcld .mcly{cursor:pointer}.mcld .mcly.kap{cursor:default;opacity:.65;background:none;border-style:dashed}.mcld .mcly:focus-visible{outline:2px solid var(--acc)}' +
    '.mcld .mcli,#mclv .mcli{font-size:19px;line-height:1}.mcld .mclm,#mclv .mclm{flex:1;min-width:0;display:flex;flex-direction:column}.mcld .mclm b,#mclv .mclm b{font-size:13.5px}' +
    '.mcld .mclm small,#mclv .mclm small{font-size:11.5px}.mcld .art,#mclv .art{color:#3C8A5A}.mcld .eks,#mclv .eks{color:#B5543C}.mcld .mclt{font-size:11px;color:var(--mute);white-space:nowrap}' +
    '#mclv .mcll{display:grid;gap:5px}#mclv .mclr.on{border-color:var(--acc)}#mclv .mclok{color:#3C8A5A;font-weight:800}#mclv .mclbek,#kkM .mclbek{color:#b07a10;margin:6px 0}' +
    '.mcld .mcly.dur{border-color:#B5543C;border-style:dashed}.mcld .mclkk{display:flex;align-items:center;flex-wrap:wrap;gap:3px;margin-top:3px}.mcld .mclkk small{margin-left:3px;color:var(--mute)}.mcld .mclp{width:24px;height:24px;border-radius:50%;overflow:hidden;border:1px solid var(--line);display:inline-grid;place-items:center;font-style:normal;font-size:14px;flex:none}.mcld .mclp.bos{border-style:dashed;opacity:.6}.mcld .mclp .kmkp{width:100%;height:100%;object-fit:cover;object-position:top}' +
    '#mclv .mclkb{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}#mclv .mclkb small,#mclv .mcluz{color:var(--mute)}#mclv .mclks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:6px}@media(max-width:350px){#mclv .mclr .sm{padding-left:8px;padding-right:8px;font-size:12px}}#mclu .mclul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:54vh;overflow-y:auto}' +
    '#kkM .mclk{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding:6px 3px;min-width:0;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:none}#kkM .mclk.bos{border-style:dashed}#kkM .mclk.on{border-color:var(--acc)}#kkM .mclk.sol{opacity:.55}#kkM .mclk .kmkp,#kkM .mclk .kmki,#kkM .mclk .mcla{width:52px;height:52px;object-fit:cover;object-position:top;border-radius:10px;display:grid;place-items:center;font-size:22px}#kkM .mclk b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#kkM .mclk small{font-size:11px;color:var(--mute);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}#kkM .mclk .mcle{color:#b07a10;font-weight:700}';
  document.head.appendChild(st);
  if (typeof renderQ === 'function' && !renderQ._mcl) { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { mclCiz(); } catch (e) { } return r; }; renderQ._mcl = 1; }
  mclCiz();
  setInterval(function () { try { mclCiz(); } catch (e) { } }, 30000);
}
