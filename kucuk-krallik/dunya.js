/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Canlı dünya: NPC krallıklar, seviyeli hayvanlar ve haritada hareket
   · NPC krallıklar: haritada kendi kaleleri var, oyuncunun seviyesini geriden izler (çoğu birkaç seviye aşağıda, biri yakın).
     Arena sıralamasında ve sparring listesinde de yer alırlar. Haritada saldırılabilirler; yenilince bir süre toparlanırlar.
   · Hayvanlar: kurt, yaban domuzu, ayı, kaplan, mamut. Seviyeleri vardır; yenince çantaya hediye eşya ve kaynak gelir.
   · Hareket: NPC'ler ara sıra ordu çıkarıp hayvan avlar, haydut kampı dağıtır, kaynak toplar; yürüyüşleri haritada görünür.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. dunyaInit icerikInit içinden çağrılır. */

// isimler uluslararası (fantastik); unvan oyunun diline göre: Leydi/Lady. por: portre dosyası
const NPC_LISTE = [
  { ad: 'Lord Aldren', por: 'p1', arma: '🐺', col: '#7a5bb5', mix: { inf: 4, spear: 2, arch: 3, cav: 1 } },
  { get ad() { return kkL('Leydi Elowen', 'Lady Elowen'); }, por: 'p5', arma: '🌙', col: '#3f7fb5', mix: { inf: 2, spear: 2, arch: 4, cav: 2 } },
  { ad: 'Lord Brannoc', por: 'p2', arma: '⚔️', col: '#8a6a3a', mix: { inf: 5, spear: 3, arch: 1, cav: 1 } },
  { ad: 'Lord Garrick', por: 'p8', arma: '🦅', col: '#a8483a', mix: { inf: 2, spear: 1, arch: 2, cav: 5 } },
  { get ad() { return kkL('Leydi Seraphine', 'Lady Seraphine'); }, por: 'p4', arma: '⭐', col: '#c08a2a', mix: { inf: 3, spear: 3, arch: 3, cav: 1 } },
  { ad: 'Lord Thalor', por: 'p3', arma: '🌾', col: '#5d8a3a', mix: { inf: 4, spear: 4, arch: 1, cav: 1 } },
  { ad: 'Lord Kaelan', por: 'p10', arma: '🏹', col: '#3a8a7a', mix: { inf: 2, spear: 1, arch: 5, cav: 2 } },
  { ad: 'Lord Torvin', por: 'p7', arma: '🐎', col: '#6a6a8a', mix: { inf: 3, spear: 2, arch: 2, cav: 3, cat: 1 } }
];
// oyuncunun Ana bina seviyesine göre fark: çoğu aşağıda, biri aynı seviyede (hırs için)
const NPC_OFF = [-6, -5, -4, -3, -2, -2, -1, 0];
const HAYV = {
  kurt: { i: '🐺', n: ['Kurt sürüsü', 'Wolf pack'], min: 1, u: { cav: 1 }, m: .8, es: ['in15', 'yr25', 'ar60', 'kese'] },
  domuz: { i: '🐗', n: ['Yaban domuzu', 'Wild boar'], min: 1, u: { spear: 1 }, m: .7, es: ['snd30', 'kese', 'ar15'] },
  ayi: { i: '🐻', n: ['Boz ayı', 'Brown bear'], min: 4, u: { inf: 1 }, m: 1.1, es: ['snd120', 'sifa', 'in60'] },
  kaplan: { i: '🐅', n: ['Kaplan', 'Tiger'], min: 8, u: { cav: .6, arch: .4 }, m: 1.3, es: ['boru', 'yagma', 'eg60'] },
  mamut: { i: '🦣', n: ['Mamut', 'Mammoth'], min: 15, u: { inf: .5, cat: .5 }, m: 1.8, es: ['bereket', 'snd120', 'in480'] }
};
const HAY_SAYI = 8;

/* ---------- NPC krallıklar ---------- */
function npcLer() {
  if (!Array.isArray(S.npc) || S.npc.length !== NPC_LISTE.length) {
    const eski = Array.isArray(S.npc) ? S.npc : [];
    S.npc = NPC_LISTE.map(function (d, i) { return eski[i] || { id: 'n' + i, lv: 0, kupa: 0, ordu: null, tl: 0 }; });
  }
  return S.npc;
}
function npcDef(n) { return NPC_LISTE[+String(n.id).slice(1)] || NPC_LISTE[0]; }
function npcBul(id) { return npcLer().find(function (n) { return n.id === id; }); }
function npcOyuncuOrdu() { let n = 0; const ek = function (A) { for (const k in (A || {})) if (U[k]) n += A[k] || 0; }; ek(S.ar); (S.sefer || []).forEach(function (m) { ek(m.A); }); ek(S.revir); return n; }
function npcGuncelle(zorla) {
  if (!zorla && npcLer().some(function (n) { return !n.lv || n.lv === 1 && !n.ordu; })) zorla = true;
  const L = npcLer(), now = Date.now(), pm = (S.lv && S.lv.main) || 1, ord = npcOyuncuOrdu(), pk = S.kupa || 0;
  L.forEach(function (n, i) {
    const off = NPC_OFF[i] || 0, hedef = Math.max(1, pm + off);
    if (!n.lv || zorla) n.lv = hedef;
    if (n.lv > hedef + 1) n.lv = hedef + 1;
    if (n.lv < hedef && now - (n.tl || 0) > 40 * 60000) { n.lv++; n.tl = now; } // seviyesini yavaşça yakalar
    if (n.lv < hedef - 3) n.lv = hedef - 3;
    // ordu: oyuncunun ordusunun bir kısmı kadar (yakın seviyedekiler daha güçlü)
    const f = Math.min(.95, .3 + .1 * (6 + off)), hedefOrdu = Math.max(12 * n.lv * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1), Math.round(ord * f)); // 17.293: asker ×10
    const mx = npcDef(n).mix, ts = Object.keys(mx).reduce(function (a, k) { return a + mx[k]; }, 0);
    let top = 0; for (const k in (n.ordu || {})) top += n.ordu[k] || 0;
    if (n.yenik && n.yenik < now) n.yenik = 0;
    if (!n.yenik && (zorla || top < hedefOrdu * .98 || top > hedefOrdu * 1.6)) {
      const yeni = zorla || top > hedefOrdu * 1.6 || !top ? hedefOrdu : Math.min(hedefOrdu, top + Math.max(5 * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1), hedefOrdu * .25));
      n.ordu = {}; for (const k in mx) { const v = Math.round(yeni * mx[k] / ts); if (v > 0) n.ordu[k] = v; }
    }
    const kh = Math.max(0, Math.round(pk * Math.min(1.05, .5 + .09 * (6 + off)) + (i * 37) % 60));
    n.kupa = n.kupa && !zorla ? n.kupa + (kh - n.kupa) * .05 : kh;
  });
}
function npcGuc(n) { let s = 0; for (const k in (n.ordu || {})) s += (n.ordu[k] || 0) * ((U[k] && (U[k].a || 1)) || 1); return Math.round(s); }
// arena listesine eklenecek satırlar
function npcSatirlar() {
  try { npcGuncelle(); } catch (e) { return []; }
  return npcLer().map(function (n) { const d = npcDef(n); return { id: 'npc_' + n.id, npc: 1, ad: d.ad, arma: (typeof npcArma === 'function' ? npcArma(d) : d.arma), sv: n.lv, kupa: Math.round(n.kupa || 0), skor: n.lv * 1000 + Math.round(n.kupa || 0), ordu: Object.assign({}, n.ordu) }; });
}
function npcKonum(n) { const i = +String(n.id).slice(1); return (WFIX.npc && WFIX.npc[i]) || [WC, WC]; }

/* ---------- hayvanlar ---------- */
function hayDusmanEski(o) { // 17.139: yalnız can/vuruş türetmek için (hayvansavas.js hayStat); savaşta asker birliği yok
  // 17.10: taban (oyuncu gücünün %20'si) seviye başına +%2 büyür; tabana takılan hayvanın gücü sayıyla artar (çarpan 1),
  // böylece yüksek seviye hem daha güçlü hem daha kalabalık görünür. Tabanı aşan doğal düşman eskisi gibi seviye çarpanıyla.
  const H = HAYV[o.t] || HAYV.kurt, mlt = 1 + .02 * (o.lv - 1), E0 = enemy(o.lv), E = kkSeferTaban(E0, 1, .2 * mlt);
  const taban = E !== E0, mm = taban ? 1 : mlt; let N = 0; for (const k in (taban ? E : E0)) N += (taban ? E : E0)[k] || 0;
  const R = {}, ws = Object.keys(H.u).reduce(function (a, k) { return a + H.u[k]; }, 0);
  for (const k in H.u) R[k] = Math.max(1, Math.round(Math.max(3, N * H.m) * H.u[k] / ws));
  return [R, mm];
}
function hayAd(o) { const H = HAYV[o.t] || HAYV.kurt; return H.i + ' ' + kkL(H.n[0], H.n[1]); }
function hayOdul(o) {
  const H = HAYV[o.t] || HAYV.kurt, lv = o.lv || 1, bm = (typeof sm === 'function' ? sm('loot') : 1) * (typeof komLoot === 'function' ? komLoot() : 1), c = cap(S.lv);
  const ko = typeof kkOdul === 'function' ? kkOdul : function (r, s) { return Math.round(s); };
  const g = Math.round(ko('g', 25 + 12 * lv, 3 + lv * .4) * bm), f = Math.round(ko('res', 60 * lv, 4 + lv * .3) * bm);
  S.g = (S.g || 0) + g; S.st.g = (S.st.g || 0) + g; S.f = kkTas(c, (S.f || 0) + f);
  const adet = 1 + (lv >= 10 ? 1 : 0) + (o.t === 'mamut' ? 1 : 0), es = [];
  for (let k = 0; k < adet; k++) { const id = H.es[Math.min(H.es.length - 1, Math.floor(Math.random() * Math.random() * H.es.length + (lv >= 12 && Math.random() < .35 ? 1 : 0)))]; try { cantaEkle(id, 1, false); es.push(esyaAd(id)); } catch (e) { } }
  if (window.kkCap && window.kkCap.hay) window.kkCap.hay.es = es.slice(); // 17.139: rapora çanta eşyaları
  return '🎁 ' + hayAd(o) + kkL(' avlandı! ', ' hunted! ') + es.join(', ') + ' · +' + fmt(g) + kkL(' altın, +', ' gold, +') + fmt(f) + kkL(' yemek', ' food');
}
function hayEnsure() {
  if (!Array.isArray(S.mobj)) S.mobj = [];
  const now = Date.now(); S.mobj = S.mobj.filter(function (o) { return o.k !== 'hay' || o.e > now || (S.sefer || []).some(function (m) { return m.target === o.id; }); });
  const n = S.mobj.filter(function (o) { return o.k === 'hay'; }).length;
  if (n >= HAY_SAYI || now < (S.hayT || 0)) return;
  const w = S.wave || 1, lv = Math.max(1, Math.round(w * (.35 + Math.random() * .8))), tip = Object.keys(HAYV).filter(function (k) { return HAYV[k].min <= lv; }), t = tip[(Math.random() * tip.length) | 0];
  S.mobj.push({ id: 'h' + now.toString(36) + ((Math.random() * 999) | 0), k: 'hay', t: t, lv: lv, e: now + (2 + Math.random() * 3) * 36e5, sd: Math.random() * 100 });
  S.hayT = now + (n < 4 ? 4000 : 45000);
}

/* ---------- NPC yürüyüşleri ---------- */
function npcHedefSec(n) {
  if (typeof ksNpcSaldiriHedef === 'function') { const h = ksNpcSaldiriHedef(n); if (h) return h; } // 17.329: toplayan oyuncunun birliğine saldırı
  const p = npcKonum(n), mesgul = {};
  (S.sefer || []).forEach(function (m) { mesgul[m.target] = 1; }); (S.npcY || []).forEach(function (y) { mesgul[y.o] = 1; });
  const L = (S.mobj || []).filter(function (o) { return !mesgul[o.id] && !o.ej && (o.k === 'hay' || o.k === 'camp' || (o.k === 'res' && o.amt > 0)) && (o.lv || 1) <= n.lv + 3; });
  if (!L.length) return null;
  L.sort(function (a, b) { const pa = wObjPos(a), pb = wObjPos(b); return Math.hypot(pa[0] - p[0], pa[1] - p[1]) - Math.hypot(pb[0] - p[0], pb[1] - p[1]); });
  return L[Math.min(L.length - 1, (Math.random() * 3) | 0)];
}
function npcYurut() {
  const now = Date.now(); S.npcY = Array.isArray(S.npcY) ? S.npcY : [];
  S.npcY.slice().forEach(function (y) {
    // 17.344: alanı kalkmış toplama birliği beklemeden döner (dokunulamayan birlik kalmasın)
    const bos = y.ph === 'work' && !(S.mobj || []).some(function (x) { return x.id === y.o; });
    if (now < y.t1 && !bos) return;
    if (y.ph === 'go') {
      const o = (S.mobj || []).find(function (x) { return x.id === y.o; }), n = npcBul(y.n), d = n ? npcDef(n) : null;
      if (o && n) {
        let msg = '';
        if (o.k === 'res' && typeof ksNpcVaris === 'function') { msg = ksNpcVaris(y, o, n, d, now); if (y.ph === 'work' || !S.npcY.includes(y)) { if (msg) { if (window.mapOpen) { try { toast(msg); } catch (e) { } } S.npcLog = (S.npcLog || []).concat([{ t: now, m: msg }]).slice(-12); } return; } } // 17.329: alanda kalıp toplar ya da toplayan oyuncuya saldırır
        else if (o.k === 'res') { const al = Math.round(o.amt * .5); o.amt -= al; y.yuk = al; msg = d.arma + ' ' + d.ad + kkL(': ' + (RESAD_DE[o.r] || 'Kaynak alanında') + ' ' + fmt(al) + ' topladı', ' gathered ' + fmt(al) + ' at a ' + (RESAD[o.r] || 'resource site')); }
        else { S.mobj = S.mobj.filter(function (x) { return x.id !== o.id; }); msg = d.arma + ' ' + d.ad + ': ' + (o.k === 'hay' ? hayAd(o) + kkL(' Sv ' + o.lv + ' avladı', ' Lv ' + o.lv + ' hunted') : kkL('Haydut kampı Sv ' + o.lv + ' dağıttı', 'cleared a bandit camp Lv ' + o.lv)); n.kupa = (n.kupa || 0) + 2; }
        if (window.mapOpen) { try { toast(msg); } catch (e) { } }
        S.npcLog = (S.npcLog || []).concat([{ t: now, m: msg }]).slice(-12);
      }
      y.ph = 'back'; const d0 = y.d || (y.t1 - y.t0); y.t0 = now; y.t1 = now + d0;
    } else if (y.ph === 'work') { y.yuk = y.al || 0; y.ph = 'back'; y.t0 = now; y.t1 = now + (y.d || 60000); // 17.329: toplama bitti, yükle döner
    } else S.npcY = S.npcY.filter(function (x) { return x !== y; });
  });
  if (S.npcY.length < 3 && now > (S.npcYT || 0)) {
    const L = npcLer().filter(function (n) { return !n.yenik && !S.npcY.some(function (y) { return y.n === n.id; }); });
    S.npcYT = now + (35 + Math.random() * 70) * 1000;
    if (!L.length) return;
    const n = L[(Math.random() * L.length) | 0], o = npcHedefSec(n); if (!o) return;
    const a = npcKonum(n), b = wObjPos(o), dur = Math.max(25, Math.hypot(a[0] - b[0], a[1] - b[1]) * 5) * 1000;
    S.npcY.push({ id: 'y' + now.toString(36), n: n.id, o: o.id, ax: a[0], ay: a[1], bx: b[0], by: b[1], t0: now, t1: now + dur, d: dur, ph: 'go' });
  }
}
function npcTick() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  const now = Date.now();
  try { if (now - (npcTick._g || 0) > 60000) { npcTick._g = now; npcGuncelle(); } } catch (e) { }
  try { wEnsure(); hayEnsure(); npcYurut(); } catch (e) { }
}

/* ---------- haritaya saldırı: NPC kalesi ---------- */
function npcSavas(m) {
  const n = npcBul(m.target); if (!n || n.yenik) { toast(kkL('Bu krallık şu an toparlanıyor', 'This kingdom is recovering')); return; }
  const d = npcDef(n), A = Object.assign({}, m.A), E = Object.assign({}, n.ordu), oA = mA, oB = mB, oHA = hA, oHB = hB;
  const cm = (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul();
  mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = 1 + .02 * (n.lv - 1);
  const lg = {}, fr = fight(Object.assign({}, A), Object.assign({}, E), lg), a = fr[0], b = fr[1], win = tot(b) < .5 && tot(a) >= .5; mA = oA; mB = oB; hA = oHA; hB = oHB;
  let dd = 0; const surv = {};
  for (const k in U) { const c = A[k] || 0; if (!c) continue; const r = a[k] >= .5 ? Math.round(a[k]) : 0; if (c > r) { const ls = c - r, wd = revirAl(k, Math.floor(ls * woundFrac())); dd += ls - wd; if (wd > 0) { S.revir = S.revir || {}; S.revir[k] = (S.revir[k] || 0) + wd; } } if (r > 0) surv[k] = r; }
  S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.max(0, tot(E) - tot(b));
  const kalan = {}; for (const k in E) { const v = b[k] >= .5 ? Math.round(b[k]) : 0; if (v > 0) kalan[k] = v; } n.ordu = kalan;
  if (win) {
    S.st.bw = (S.st.bw || 0) + 1;
    const ko = typeof kkOdul === 'function' ? kkOdul : function (r, s) { return Math.round(s); }, bm = sm('loot') * komLoot(), c = cap(S.lv);
    const gw = Math.round(ko('w', 90 * n.lv, 6) * bm), gs = Math.round(ko('s', 70 * n.lv, 6) * bm), gf = Math.round(ko('f', 50 * n.lv, 5) * bm), gg = Math.round(ko('g', 30 + 15 * n.lv, 5) * bm * (1 + .1 * S.lv.rgold));
    S.w = kkTas(c, (S.w || 0) + gw); S.s = kkTas(c, (S.s || 0) + gs); S.f = kkTas(c, (S.f || 0) + gf); S.g = (S.g || 0) + gg; S.st.g = (S.st.g || 0) + gg;
    n.yenik = Date.now() + 3 * 36e5; n.kupa = Math.max(0, (n.kupa || 0) - 15); S.kupa = (S.kupa || 0) + 8;
    if (typeof syAdd === 'function') syAdd(15);
    toast('🏰 ' + d.ad + kkL(' yenildi! +', ' defeated! +') + fmt(gw) + kkL(' odun, +', ' wood, +') + fmt(gs) + kkL(' taş, +', ' stone, +') + fmt(gg) + kkL(' altın · +8 kupa', ' gold · +8 trophies')); sfx('win');
  } else { S.st.bl = (S.st.bl || 0) + 1; n.kupa = (n.kupa || 0) + 6; toast('🏰 ' + d.ad + kkL(' saldırını püskürttü', ' drove off your attack')); sfx('lose'); }
  m.A = surv;
}

/* ---------- harita çizimi ---------- */
function npcCizKale(c, e, x, y, z) {
  const n = e.n, d = npcDef(n), tier = Math.min(3, 1 + Math.floor(n.lv / 8));
  wCastle(c, x, y - 6, d.col, .78, !!n.yenik, tier);
  c.font = '14px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillText(n.yenik ? '⏳' : d.arma, x, y - (tier >= 2 ? 64 : 52));
  if (z > .5) wLabel(c, x, y + 10, d.ad, n.yenik ? kkL('toparlanıyor', 'recovering') : 'Sv ' + n.lv);
}
function hayCiz(c, e, x, y, z, now) {
  const o = e.o, sd = o.sd || 0, dx = Math.sin(now / 2300 + sd) * 9, dy = Math.cos(now / 3100 + sd * 1.7) * 4, yon = Math.cos(now / 2300 + sd) > 0 ? 1 : -1, zip = (1 - Math.cos(now / 90 + sd)) * .3 * Math.min(1, Math.abs(Math.cos(now / 2300 + sd)) * 1.6); // 17.131: zıplama yerine hafif adım
  const H = HAYV[o.t] || HAYV.kurt, s = 20 + Math.min(10, (o.lv || 1) * .4);
  c.fillStyle = 'rgba(40,60,40,.22)'; c.beginPath(); c.ellipse(x + dx, y + dy + 1, s * .45, s * .16, 0, 0, 6.3); c.fill();
  c.fillStyle = '#3a3a2a'; c.save(); c.translate(x + dx, y + dy - zip); c.scale(-yon, 1); c.font = s + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(H.i, 0, 0); c.restore();
  if (o.t === 'kurt' || o.t === 'domuz') { c.save(); c.translate(x + dx - 12, y + dy + 4 - zip * .6); c.scale(-yon, 1); c.font = (s * .7) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText(H.i, 0, 0); c.restore(); }
  if (z > .7) wLabel(c, x, y + 12, kkL(H.n[0], H.n[1]) + ' Sv ' + o.lv);
}
function npcCizYuruyus(c, now) {
  (S.npcY || []).forEach(function (y) {
    const n = npcBul(y.n); if (!n) return; const d = npcDef(n), A = wIso(y.ax, y.ay), B = wIso(y.bx, y.by);
    if (y.ph === 'work') { if (typeof ksCizIsgal === 'function') ksCizIsgal(c, y, n, d, B, now); return; } // 17.329: alanda toplayan NPC birliği
    const f = Math.max(0, Math.min(1, (now - y.t0) / Math.max(1, y.t1 - y.t0))), a = y.ph === 'back' ? B : A, b = y.ph === 'back' ? A : B;
    c.save(); c.setLineDash([4, 6]); c.lineDashOffset = -(now / 60) % 10; c.lineWidth = 1.6; c.strokeStyle = d.col + '99'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.restore();
    const x = a[0] + (b[0] - a[0]) * f, yy = a[1] + (b[1] - a[1]) * f - 6;
    if (typeof hbYuruyus === 'function' && hbYuruyus(c, x, yy, a, b, d.col, now, y.ph, y.yuk)) return; // resimli yürüyüş (haritaboya.js)
    c.beginPath(); c.arc(x, yy, 9, 0, 6.3); c.fillStyle = '#FAFCF8'; c.fill(); c.lineWidth = 2; c.strokeStyle = d.col; c.stroke();
    c.font = '10px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(y.ph === 'back' ? (y.yuk ? '📦' : '🚩') : d.arma, x, yy + 1);
  });
}
function npcKart(e) {
  const n = e.n, d = npcDef(n);
  const ol = function (X) { return Object.keys(X).map(function (k) { return fmt(X[k]) + ' ' + U[k].n; }).join(', '); };
  if (n.yenik) return { title: (typeof kkArma === 'function' ? kkArma(npcArma(d)) : d.arma + ' ') + kkEsc(d.ad), lv: 'Sv ' + n.lv, body: kkL('Yenildi, toparlanıyor: ', 'Defeated, recovering: ') + tm(Math.max(0, (n.yenik - Date.now()) / 1000)), btn: '', can: false };
  return { title: (typeof kkArma === 'function' ? kkArma(npcArma(d)) : d.arma + ' ') + kkEsc(d.ad), lv: 'Sv ' + n.lv + ' · ' + fmt(Math.round(n.kupa || 0)) + ' 🏆', body: kkL('Komşu krallık. Ordu: ', 'Neighbouring kingdom. Army: ') + ol(n.ordu || {}) + '<br>' + kkL('Kazanırsan odun, taş, yemek, altın ve +8 kupa. Yenilen krallık 3 saat toparlanır.', 'Win for wood, stone, food, gold and +8 trophies. A defeated kingdom recovers for 3 hours.'), btn: '<button data-npc="' + n.id + '">⚔️ ' + kkL('Saldırmaya git', 'March to attack') + '</button>', can: true };
}
function dunyaInit() { setInterval(npcTick, 2000); setTimeout(npcTick, 500); }
