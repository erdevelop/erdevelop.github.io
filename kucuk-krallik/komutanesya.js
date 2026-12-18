/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan eşyaları (17.320, Erdal: eklenebilecekler listesinden 14)
   Her komutan dört eşya kuşanır: Silah, Zırh, Yüzük, Çizme. Eşyalar demircide dövülür (demir + odun + altın),
   nadirliği rastgele çıkar (Sıradan, Nadir, Destansı, Efsane), külçe + altınla Sv 10'a kadar yükseltilir,
   istenmeyen eşya eritilip külçeye çevrilir. Üç takım var (Kartal, Aslan, Kurt): aynı takımdan 2 ve 4 parça ek bonus verir.
   Etkiler yetenek ağacı gibi düz yüzdedir (seviye/yıldızla çarpılmaz) ve aynı yoldan savaşa girer (komkOz sarmalı):
   birlik lideri ve kale komutanı tam, birlikteki yardımcılar %40.
   Kayıt: S.kes = { n: sıra, L: [{ i, s: yer 0–3, t: takım 0–2, r: nadirlik 0–3, v: seviye }], k: { komutanId: [eşya i ×4] }, kl: külçe, p: dövme sayacı }.
   Önek kes / KES_. */

const KES_SVMAX = 10, KES_ENV = 60, KES_YARD = .4, KES_GARANTI = 10;
const KES_YER = [
  { e: '⚔️', ad: ['Silah', 'Weapon'], es: ['kılıcı', 'sword'], tur: 'birlik', w: 'w', x: .01 },
  { e: '🛡️', ad: ['Zırh', 'Armour'], es: ['zırhı', 'armour'], tur: 'birlik', w: 'a', x: .01 },
  { e: '💍', ad: ['Yüzük', 'Ring'], es: ['yüzüğü', 'ring'], tur: 'guc', x: .004 },
  { e: '🥾', ad: ['Çizme', 'Boots'], es: ['çizmesi', 'boots'], tur: 'hiz', x: .006 }
];
const KES_TAKIM = [
  { e: '🦅', ad: ['Kartal', 'Eagle'], b2: [['birlik', .02, '*', 'w']], b4: [['guc', .03]] },
  { e: '🦁', ad: ['Aslan', 'Lion'], b2: [['birlik', .02, '*', 'a']], b4: [['yarali', .08]] },
  { e: '🐺', ad: ['Kurt', 'Wolf'], b2: [['loot', .05]], b4: [['hiz', .05], ['loot', .05]] }
];
const KES_NAD = [
  { ad: ['Sıradan', 'Common'], c: '#8a8f98', m: 1, kl: 1, o: .6 },
  { ad: ['Nadir', 'Rare'], c: '#3f7fd0', m: 1.6, kl: 3, o: .28 },
  { ad: ['Destansı', 'Epic'], c: '#9a55c8', m: 2.3, kl: 8, o: .10 },
  { ad: ['Efsane', 'Legendary'], c: '#d39a1c', m: 3.2, kl: 20, o: .02 }
];

function kes() {
  if (!S.kes || typeof S.kes !== 'object') S.kes = { n: 0, L: [], k: {}, kl: 0, p: 0 };
  const K = S.kes; if (!Array.isArray(K.L)) K.L = []; if (!K.k || typeof K.k !== 'object') K.k = {};
  return K;
}
function kesAcik() { try { return Object.keys(komk().k || {}).length > 0 && stg(S.lv) >= 2; } catch (e) { return false; } }
function kesBul(i) { return i ? kes().L.find(function (x) { return x.i === i; }) || null : null; }
function kesKusam(id) { const K = kes(); if (!Array.isArray(K.k[id])) K.k[id] = [0, 0, 0, 0]; return K.k[id]; }
// eşya kimde? (komutan id ya da '')
function kesKimde(i) { const K = kes(); for (const id in K.k) if ((K.k[id] || []).indexOf(i) >= 0) return id; return ''; }
// kovulan / artık olmayan komutanların eşyaları boşa çıkar
function kesTemizle() {
  const K = kes(); let kk = {}; try { kk = komk().k || {}; } catch (e) { return; }
  for (const id in K.k) { if (!kk[id]) { delete K.k[id]; continue; } K.k[id] = (K.k[id] || []).map(function (i) { return kesBul(i) ? i : 0; }); }
}
function kesAd(o) { const T = KES_TAKIM[o.t] || KES_TAKIM[0], Y = KES_YER[o.s] || KES_YER[0]; return kkL(T.ad[0] + ' ' + Y.es[0], T.ad[1] + ' ' + Y.es[1]); }
function kesSimge(o) { return (KES_YER[o.s] || KES_YER[0]).e; }
function kesDeger(o, v) { const Y = KES_YER[o.s] || KES_YER[0], N = KES_NAD[o.r] || KES_NAD[0]; return Y.x * N.m * (1 + .2 * (v == null ? (o.v || 0) : v)); }
function kesYz(x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); }
function kesTurMetin(tur, x, w) {
  if (tur === 'birlik') return kkL('Tüm birliklerin ' + (w === 'a' ? 'canı' : 'vuruşu') + ' +%' + kesYz(x), 'All troops’ ' + (w === 'a' ? 'health' : 'attack') + ' +' + kesYz(x) + '%');
  if (tur === 'guc') return kkL('Savaş gücü +%' + kesYz(x), 'Battle power +' + kesYz(x) + '%');
  if (tur === 'hiz') return kkL('Sefer süresi −%' + kesYz(x), 'March time −' + kesYz(x) + '%');
  if (tur === 'loot') return kkL('Ganimet +%' + kesYz(x), 'Loot +' + kesYz(x) + '%');
  if (tur === 'yarali') return kkL('Ölenlerin yaralı dönüşü +%' + kesYz(x), 'Fallen returning wounded +' + kesYz(x) + '%');
  return '';
}
function kesMetin(o, v) { const Y = KES_YER[o.s] || KES_YER[0]; return kesTurMetin(Y.tur, kesDeger(o, v), Y.w); }
function kesTakimSay(id) { const n = [0, 0, 0]; kesKusam(id).forEach(function (i) { const o = kesBul(i); if (o) n[o.t]++; }); return n; }
// komutanın eşya etkileri: [[tür, oran, birlik, w|a]] · k: ağırlık
function kesEtki(id, k) {
  const L = [], ks = k == null ? 1 : k; let kus; try { kus = kes().k[id]; } catch (e) { return L; } if (!Array.isArray(kus)) return L;
  const ek = function (tur, x, b, w) { if (tur === 'birlik') Object.keys(U).forEach(function (u) { L.push(['birlik', x * ks, u, w]); }); else L.push([tur, x * ks]); };
  kus.forEach(function (i) { const o = kesBul(i); if (!o) return; const Y = KES_YER[o.s]; if (Y) ek(Y.tur, kesDeger(o), '*', Y.w); });
  kesTakimSay(id).forEach(function (n, t) { const T = KES_TAKIM[t]; if (n >= 2) T.b2.forEach(function (b) { ek(b[0], b[1], b[2], b[3]); }); if (n >= 4) T.b4.forEach(function (b) { ek(b[0], b[1], b[2], b[3]); }); });
  return L;
}
function kesOzet(id) {
  const T = {}; kesEtki(id, 1).forEach(function (o) { const k = o[0] === 'birlik' ? 'birlik:' + o[3] : o[0]; if (o[0] === 'birlik') { if (o[2] === Object.keys(U)[0]) T[k] = (T[k] || 0) + o[1]; } else T[k] = (T[k] || 0) + o[1]; });
  return Object.keys(T).map(function (k) { const p = k.split(':'); return kesTurMetin(p[0], T[k], p[1]); });
}

/* ---------- savaşa bağlantı (yetenek ağacıyla aynı yol) ---------- */
(function () {
  if (typeof komkOz !== 'function' || komkOz._kes) return;
  const o = komkOz;
  komkOz = function (tur) {
    const L = o.apply(this, arguments).slice();
    try {
      if (!S.kes) return L;
      const ek = function (id, k) { kesEtki(id, k).forEach(function (x) { if (x[0] === tur) L.push({ x: x[1], b: x[2], w: x[3] }); }); };
      const A0 = komkAktif(); if (A0) ek(A0.id, 1);
      const A = window._kahAktif; let j = 0;
      (Array.isArray(A) ? A : A ? [A] : []).forEach(function (h) { if (!h || !h.kart || (A0 && h.kart === A0.id)) return; ek(h.kart, A0 ? KES_YARD : (j ? KES_YARD : 1)); j++; });
    } catch (e) { }
    return L;
  };
  komkOz._kes = 1; if (o._kya) komkOz._kya = 1;
})();

/* ---------- bedeller ---------- */
function kesDovBedel() {
  let hi = 0, hw = 0, hg = 0; try { hi = kkOdulHiz('i'); hw = kkOdulHiz('w'); hg = kkOdulHiz('g'); } catch (e) { }
  let dp = Infinity; try { dp = cap(S.lv) || Infinity; } catch (e) { } // depo küçükse bedel deponun payını aşmaz
  return { i: Math.max(200, Math.round(Math.min(hi * 10 * 60, dp * .08))), w: Math.max(300, Math.round(Math.min(hw * 5 * 60, dp * .05))), g: Math.max(120, Math.round(hg * 10 * 60)) };
}
function kesYukBedel(o) { const v = (o.v || 0) + 1, r = (o.r || 0) + 1; let hg = .23; try { hg = kkOdulHiz('g'); } catch (e) { } return { kl: v * r, g: Math.max(60, Math.round(hg * 3 * 60 * v * r)) }; }
function kesHarcanan(o) { let n = 0; for (let v = 1; v <= (o.v || 0); v++) n += v * ((o.r || 0) + 1); return n; }
function kesEritKl(o) { return (KES_NAD[o.r] || KES_NAD[0]).kl + Math.floor(kesHarcanan(o) / 2); }
function kesYeter(B) { for (const r in B) { if (r === 'kl') { if ((kes().kl || 0) < B.kl) return false; } else if ((S[r] || 0) < B[r]) return false; } return true; }
function kesOde(B) { for (const r in B) { if (r === 'kl') kes().kl -= B.kl; else S[r] -= B[r]; } }
function kesBedelHtml(B) { return Object.keys(B).map(function (r) { const az = r === 'kl' ? (kes().kl || 0) < B.kl : (S[r] || 0) < B[r]; return '<span' + (az ? ' class="lack"' : '') + '>' + (r === 'kl' ? '🧱' : '<i class="ic ' + r + '"></i>') + ' ' + fmt(B[r]) + '</span>'; }).join(' '); }

/* ---------- işlemler ---------- */
function kesNadirCek(enAz) {
  let r = 0; const x = Math.random(); let t = 0;
  for (let i = 0; i < KES_NAD.length; i++) { t += KES_NAD[i].o; if (x < t) { r = i; break; } r = i; }
  return Math.max(enAz || 0, r);
}
// dışarıdan eşya verir (zindan ödülü vb.): yer/takım verilmezse rastgele
function kesVer(r, s, t) {
  const K = kes(); if (K.L.length >= KES_ENV) { K.kl = (K.kl || 0) + (KES_NAD[r] || KES_NAD[0]).kl; return null; }
  const o = { i: ++K.n, s: s == null ? Math.floor(Math.random() * 4) : s, t: t == null ? Math.floor(Math.random() * 3) : t, r: Math.max(0, Math.min(3, r || 0)), v: 0 };
  K.L.push(o); return o;
}
function kesDov(s) {
  const K = kes(); if (K.L.length >= KES_ENV) return toast(kkL('Eşya sandığı dolu (' + KES_ENV + '): önce birkaç eşyayı erit', 'Item chest is full (' + KES_ENV + '): smelt a few items first'));
  const B = kesDovBedel(); if (!kesYeter(B)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  kesOde(B); K.p = (K.p || 0) + 1; let enAz = 0; if (K.p >= KES_GARANTI) enAz = 2;
  const o = kesVer(kesNadirCek(enAz), s); if (o && o.r >= 2) K.p = 0;
  try { sfx(o && o.r >= 2 ? 'win' : 'tap'); } catch (e) { }
  if (o) toast('🔨 ' + kesAd(o) + ' · ' + kkL(KES_NAD[o.r].ad[0], KES_NAD[o.r].ad[1]));
  try { save(); } catch (e) { } return o;
}
function kesKusan(id, i) {
  const o = kesBul(i); if (!o) return; const K = kes(), eski = kesKimde(i);
  if (eski) { const E = kesKusam(eski); E[E.indexOf(i)] = 0; }
  kesKusam(id)[o.s] = i; try { sfx('tap'); } catch (e) { } try { save(); } catch (e) { }
}
function kesCikar(id, s) { kesKusam(id)[s] = 0; try { save(); } catch (e) { } }
function kesYukselt(i) {
  const o = kesBul(i); if (!o) return; if ((o.v || 0) >= KES_SVMAX) return toast(kkL('En yüksek seviyede', 'At max level'));
  const B = kesYukBedel(o); if (!kesYeter(B)) return toast(kkL('Külçe ya da altın yetmiyor', 'Not enough ingots or gold'));
  kesOde(B); o.v = (o.v || 0) + 1; try { sfx('tap'); } catch (e) { } try { save(); } catch (e) { }
}
function kesErit(i) {
  const K = kes(), o = kesBul(i); if (!o) return; const kl = kesEritKl(o), kim = kesKimde(i);
  if (kim) { const E = kesKusam(kim); E[E.indexOf(i)] = 0; }
  K.L.splice(K.L.indexOf(o), 1); K.kl = (K.kl || 0) + kl;
  toast('🔥 ' + kkL('Eritildi: +' + kl + ' külçe', 'Smelted: +' + kl + ' ingots')); try { save(); } catch (e) { }
}
// en iyi eşyaları kuşat: her yer için boşta olan en değerli eşya
function kesOto(id) {
  const K = kes(), kus = kesKusam(id); let d = 0;
  for (let s = 0; s < 4; s++) {
    const sim = kesBul(kus[s]); let en = sim, env = sim ? kesDeger(sim) : 0;
    K.L.forEach(function (o) { if (o.s !== s) return; const kim = kesKimde(o.i); if (kim && kim !== id) return; const v = kesDeger(o); if (v > env + 1e-9) { en = o; env = v; } });
    if (en && en !== sim) { kus[s] = en.i; d++; }
  }
  toast(d ? '✨ ' + kkL(d + ' eşya kuşanıldı', d + ' items equipped') : kkL('Daha iyi boşta eşya yok', 'No better free item')); try { save(); } catch (e) { }
}

/* ---------- arayüz ---------- */
let _kesSec = { id: '', s: 0, i: 0, er: 0 };
function kesKutu(o, ek) { const N = o ? KES_NAD[o.r] : null; return '<span class="kesk' + (ek || '') + '"' + (N ? ' style="border-color:' + N.c + ';box-shadow:inset 0 0 0 2px ' + N.c + '33"' : '') + '>' + (o ? '<b>' + kesSimge(o) + '</b><i>' + KES_TAKIM[o.t].e + '</i>' + ((o.v || 0) ? '<u>+' + o.v + '</u>' : '') : '') + '</span>'; }
function kesDetayHtml(def, c, id) {
  if (!def || !c || def.eski || !kesAcik()) return '';
  kesTemizle(); const kus = kesKusam(id), oz = kesOzet(id), n = kus.filter(function (i) { return kesBul(i); }).length;
  return '<div class="keskut"><b>🗡️ ' + kkL('Eşyalar', 'Gear') + ' · ' + n + '/4</b><span class="kessat">' + kus.map(function (i, s) { const o = kesBul(i); return o ? kesKutu(o) : '<span class="kesk bos">' + KES_YER[s].e + '</span>'; }).join('') + '</span>' +
    '<small>' + (oz.length ? kkEsc(oz.join(' · ')) : kkL('Silah, zırh, yüzük ve çizme kuşat: demircide dövülür, külçeyle güçlenir.', 'Equip a weapon, armour, ring and boots: forged at the smithy, strengthened with ingots.')) + '</small>' +
    '<button class="sm' + (n < 4 ? ' g' : '') + '" data-kes="1">🗡️ ' + kkL('Eşyaları aç', 'Open gear') + '</button></div>';
}
function kesPencereHtml(id) {
  const K = kes(), def = komkDef(id), c = komk().k[id]; if (!def || !c) return '';
  const kus = kesKusam(id), s = _kesSec.s, Y = KES_YER[s], tk = kesTakimSay(id), oz = kesOzet(id);
  let h = '<div class="kesbas">' + (typeof komkSimge === 'function' ? komkSimge(def, 1) : def.i) + '<div><b>' + kkEsc(komkAd(def)) + '</b><small>' + (oz.length ? kkEsc(oz.join(' · ')) : kkL('Henüz eşya yok', 'No gear yet')) + '</small></div><div class="keskl"><b>🧱 ' + fmt(K.kl || 0) + '</b><small>' + kkL('külçe', 'ingots') + '</small></div></div>';
  h += '<div class="kesyer">' + KES_YER.map(function (y, j) { const o = kesBul(kus[j]); return '<button class="kesy' + (j === s ? ' on' : '') + '" data-kesy="' + j + '">' + (o ? kesKutu(o) : '<span class="kesk bos">' + y.e + '</span>') + '<small>' + kkL(y.ad[0], y.ad[1]) + '</small></button>'; }).join('') + '</div>';
  h += '<p class="eff kestk"><small>' + KES_TAKIM.map(function (T, t) { return '<span' + (tk[t] >= 2 ? ' class="on"' : '') + '>' + T.e + ' ' + kkL(T.ad[0], T.ad[1]) + ' ' + tk[t] + '/4</span>'; }).join(' · ') + '</small></p>';
  // seçili yerin eşyaları: kuşanılan en üstte, sonra nadirlik ve seviye
  const L = K.L.filter(function (o) { return o.s === s; }).sort(function (a, b) { return (b.i === kus[s]) - (a.i === kus[s]) || kesDeger(b) - kesDeger(a); });
  h += '<div class="kesl">' + (L.length ? L.map(function (o) {
    const N = KES_NAD[o.r], kim = kesKimde(o.i), bende = kim === id, ac = _kesSec.i === o.i; let sat = '';
    if (ac) {
      const mx = (o.v || 0) >= KES_SVMAX, B = kesYukBedel(o), er = _kesSec.er === o.i;
      sat = '<div class="kesi2"><small>' + (mx ? '✅ ' + kkL('En yüksek seviyede', 'At max level') : kkL('Sonraki seviye: ', 'Next level: ') + kkEsc(kesMetin(o, (o.v || 0) + 1)) + ' · ' + kesBedelHtml(B)) + '</small><span class="btns">' +
        '<button class="sm' + (er ? ' kesOn' : '') + '" data-keser="' + o.i + '">🔥 ' + (er ? kkL('Emin misin? +', 'Sure? +') + kesEritKl(o) + ' 🧱' : kkL('Erit', 'Smelt') + ' +' + kesEritKl(o) + ' 🧱') + '</button>' +
        (mx ? '' : '<button class="sm" data-kesup="' + o.i + '"' + (kesYeter(B) ? '' : ' disabled') + '>⬆️ ' + kkL('Yükselt', 'Upgrade') + '</button>') +
        (bende ? '<button class="sm" data-kescik="' + s + '">' + kkL('Çıkar', 'Remove') + '</button>' : '<button class="sm g" data-keskus="' + o.i + '">' + kkL('Kuşan', 'Equip') + '</button>') + '</span></div>';
    }
    let kimAd = ''; if (kim && !bende) { try { kimAd = komkAd(komkDef(kim)); } catch (e) { } }
    return '<div class="kesi' + (ac ? ' ac' : '') + '"><button class="kesib" data-kesi="' + o.i + '">' + kesKutu(o) + '<span><b style="color:' + N.c + '">' + kkEsc(kesAd(o)) + ((o.v || 0) ? ' +' + o.v : '') + '</b><small>' + kkL(N.ad[0], N.ad[1]) + ' · ' + kkEsc(kesMetin(o)) + '</small>' + (bende ? '<small class="kesku">✔ ' + kkL('Kuşanıldı', 'Equipped') + '</small>' : kimAd ? '<small class="kesku">👤 ' + kkEsc(kimAd) + '</small>' : '') + '</span></button>' + sat + '</div>';
  }).join('') : '<p class="eff"><small>' + kkL('Bu yer için eşyan yok. Aşağıdaki Döv düğmesiyle bir tane yap.', 'No item for this slot. Forge one with the button below.') + '</small></p>') + '</div>';
  const B = kesDovBedel(), kalan = Math.max(1, KES_GARANTI - (K.p || 0));
  h += '<p class="eff" style="margin:8px 0 0"><small>🔨 ' + kkL('Dövme: nadirlik rastgele çıkar (Sıradan %60, Nadir %28, Destansı %10, Efsane %2). ' + kalan + ' dövme içinde en az Destansı garanti. Sandık: ', 'Forging: rarity is random (Common 60%, Rare 28%, Epic 10%, Legendary 2%). At least an Epic is guaranteed within ' + kalan + ' forges. Chest: ') + K.L.length + '/' + KES_ENV + '</small></p>';
  h += '<div class="btns kesbt"><button class="sm" data-kesg="1">‹ ' + kkL('Komutan', 'Commander') + '</button><button class="sm" data-kesoto="1">✨ ' + kkL('En iyiyi kuşan', 'Equip best') + '</button><button class="sm g" data-kesdov="' + s + '"' + (kesYeter(B) ? '' : ' disabled') + '>🔨 ' + kkL(Y.ad[0] + ' döv', 'Forge ' + Y.ad[1].toLowerCase()) + ' · ' + kesBedelHtml(B) + '</button></div>';
  return '<div class="kesp">' + h + '</div>';
}
function kesAc(id) {
  if (typeof kkMAc !== 'function') return; const def = komkDef(id); if (!def || !komk().k[id]) return;
  kesTemizle(); if (_kesSec.id !== id) _kesSec = { id: id, s: 0, i: 0, er: 0 };
  const sc = document.querySelector('#kkM .kkmk'), y = sc && document.querySelector('#kkM .kesp') ? sc.scrollTop : 0;
  kkMAc('🗡️ ' + kkEsc(komkAd(def)) + ' · ' + kkL('Eşyalar', 'Gear'), kesPencereHtml(id), function (e, b) {
    if (!b) return; const d = b.dataset; let er = 0;
    if (d.kesg) { return komkDetay(id); }
    if (d.kesy) { _kesSec.s = +d.kesy; _kesSec.i = 0; }
    else if (d.kesi) { _kesSec.i = _kesSec.i === +d.kesi ? 0 : +d.kesi; }
    else if (d.keskus) kesKusan(id, +d.keskus);
    else if (d.kescik) kesCikar(id, +d.kescik);
    else if (d.kesup) { if (b.disabled) return; kesYukselt(+d.kesup); }
    else if (d.keser) { if (_kesSec.er === +d.keser) { kesErit(+d.keser); _kesSec.i = 0; } else er = +d.keser; }
    else if (d.kesoto) kesOto(id);
    else if (d.kesdov) { if (b.disabled) return; const o = kesDov(+d.kesdov); if (o) _kesSec.i = o.i; }
    else return;
    _kesSec.er = er; try { render(); } catch (x) { } kesAc(id);
  });
  if (y) { const s2 = document.querySelector('#kkM .kkmk'); if (s2) s2.scrollTop = y; }
}
// kılavuz tablosu
function kesTablo() {
  if (typeof kvTablo !== 'function') return '';
  const R = KES_TAKIM.map(function (T) { const m = function (B) { return B.map(function (b) { return kesTurMetin(b[0], b[1], b[3]); }).join(', '); }; return [T.e + ' ' + kkL(T.ad[0], T.ad[1]), m(T.b2), m(T.b4)]; });
  return kvTablo([kkL('Takım', 'Set'), kkL('2 parça', '2 pieces'), kkL('4 parça', '4 pieces')], R);
}
(function () {
  try {
    const st = document.createElement('style');
    st.textContent = '.keskut{display:flex;flex-direction:column;gap:4px;margin:8px 0 0;padding:8px 10px;border-radius:10px;border:1px solid #8a6d3b;background:rgba(138,109,59,.09);font-size:13px}.keskut small{color:var(--mute)}.keskut button{align-self:flex-end;margin-top:2px}.kessat{display:flex;gap:6px}' +
      '.kesk{position:relative;display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;border:2px solid #8a8f98;background:var(--paper,#f3ead8);font-size:22px;line-height:1;flex:none}.kesk b{font-weight:400}.kesk.bos{border-style:dashed;opacity:.45;filter:grayscale(1)}.kesk i{position:absolute;left:-5px;top:-7px;font-size:13px;font-style:normal}.kesk u{position:absolute;right:-5px;bottom:-6px;font-size:10px;font-weight:800;text-decoration:none;color:#fff;background:#4a3a28;border-radius:7px;padding:0 4px;line-height:1.4}' +
      '.kesbas{display:flex;align-items:center;gap:10px;margin:0 0 8px}.kesbas .kmkp,.kesbas .kmki{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid var(--gold,#c9a145);flex:none;font-size:30px;display:grid;place-items:center}.kesbas>div:nth-child(2){min-width:0;flex:1}.kesbas b{display:block}.kesbas small{color:var(--mute);font-size:12px;display:block}' +
      '.keskl{text-align:center;border:1px solid var(--gold,#c9a145);border-radius:10px;padding:3px 10px;flex:none}.keskl b{font-size:15px;white-space:nowrap}.keskl small{font-size:10px}' +
      '.kesyer{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#kkM .kesy{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:5px;padding:9px 2px 5px;border:1px solid var(--line);border-radius:12px;cursor:pointer;min-width:0}#kkM .kesy.on{outline:2px solid var(--gold,#c9a145);background:rgba(201,161,69,.18)}.kesy small{font-size:11px;color:var(--mute)}' +
      '.kestk{margin:6px 0}.kestk span.on{color:var(--gold,#c9a145);font-weight:700}' +
      '.kesl{display:flex;flex-direction:column;gap:6px;margin-top:4px}.kesi{border:1px solid var(--line);border-radius:12px;padding:8px}.kesi.ac{outline:2px solid #6f9446}#kkM .kesib{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;cursor:pointer}.kesib>span:last-child{min-width:0;display:flex;flex-direction:column;font-size:13px}.kesib small{color:var(--mute);font-size:12px}.kesib .kesku{color:#6f9446}' +
      '.kesi2{margin-top:8px;display:flex;flex-direction:column;gap:6px}.kesi2 small{font-size:12px;color:var(--mute)}.kesi2 .btns{justify-content:flex-end;gap:6px;flex-wrap:wrap}.kesOn{outline:2px solid var(--lack,#b5523a)}.kesbt{justify-content:flex-end;gap:6px;margin-top:8px;flex-wrap:wrap}.kesp .lack{color:var(--lack,#b5523a)}';
    document.head.appendChild(st);
  } catch (e) { }
})();
