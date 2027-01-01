/* Larkmoor: işlerin görünen hareketleri ve eşyaları, okul ile oyun alanındaki çocuklar, oyuncunun kişiyi yürütmesi */
(function () {
'use strict';
const LM = window.LM, T = window.THREE, Y = LM.YER, { Yapi, MAT2, kis, lerp, kiyi, yuk } = LM.cizim, PI = Math.PI, W = LM.Dunya.prototype, AH = '#a87246', AK = '#7b5334', UR = LM.URUN;

/* ---------- eldeki eşyalar: g gövdeye, k sağ kola bağlı ---------- */
const PROP = {
  supurge: ['g', y => y.ekle(new T.CylinderGeometry(.03, .03, 1.75, 6), AK, .12, 1.02, .78, -.28).ekle(new T.CylinderGeometry(.07, .24, .4, 8), '#d9b45a', .12, .2, 1.02, -.28)],
  paspas: ['g', y => y.ekle(new T.CylinderGeometry(.03, .03, 1.75, 6), '#5b7f9a', .12, 1.02, .78, -.28).kutu(.6, .1, .28, '#f1ecdc', .12, .1, 1.04).silindir(.26, .2, .42, '#5b9ab0', -.85, .22, .5, 12)],
  bez: ['k', y => y.kutu(.26, .05, .2, '#f2b632', .04, -.7, .04)], tebesir: ['k', y => y.silindir(.025, .025, .16, '#ffffff', .04, -.72, .05, 6)],
  cekic: ['k', y => y.ekle(new T.CylinderGeometry(.03, .03, .55, 6), AK, .04, -.66, .22, PI / 2).kutu(.13, .28, .13, '#5f666e', .04, -.66, .46)],
  testere: ['k', y => y.kutu(.03, .18, .75, '#b9c1c7', .04, -.66, .42).kutu(.06, .22, .18, AK, .04, -.66, .02)],
  tepsi: ['g', y => y.silindir(.42, .38, .05, '#c9ced3', 0, 1.28, .74, 16).silindir(.09, .07, .16, '#fff', -.15, 1.38, .7, 8).silindir(.09, .07, .16, '#fff', .14, 1.38, .82, 8).kure(.1, '#e3a25a', .1, 1.36, .62, .7, 1)],
  kutu: ['g', y => y.kutu(.62, .42, .45, '#c99a63', 0, 1.22, .68).kutu(.64, .05, .47, '#a87246', 0, 1.3, .68)],
  kitaplar: ['g', y => ['#b5483a', '#3f7f86', '#d9a441', '#6a5a8c'].forEach((r, i) => y.kutu(.44, .09, .34, r, 0, 1.06 + i * .1, .62, 0, i * .12))],
  kitap: ['g', y => { for (const s of [-1, 1]) y.kutu(.3, .03, .4, '#fffdf4', s * .15, 1.5, .62, -.5, 0, s * .25).kutu(.32, .02, .43, '#b5483a', s * .15, 1.47, .61, -.5, 0, s * .25); }],
  sula: ['g', y => y.silindir(.17, .19, .34, '#3f8f8a', .3, 1.12, .62, 10).ekle(new T.CylinderGeometry(.03, .05, .5, 6), '#3f8f8a', .3, 1.18, .95, 1.1).ekle(new T.ConeGeometry(.16, .55, 8, 1, true), '#9fd6e6', .3, .92, 1.32, -.5)],
  kurek: ['g', y => y.ekle(new T.CylinderGeometry(.03, .03, 1.6, 6), AK, .1, 1.15, 1.05, PI / 2).kutu(.5, .04, .5, '#c99a63', .1, 1.15, 1.95).ekle(new T.CapsuleGeometry(.1, .2, 3, 8), '#d9984f', .1, 1.25, 1.95, 0, 0, PI / 2)],
  merdane: ['g', y => y.ekle(new T.CylinderGeometry(.08, .08, .5, 10), '#d9b07a', 0, 1.2, .82, 0, 0, PI / 2).kure(.24, '#f3e6cc', 0, 1.16, .95, .35, 2)],
  kepce: ['k', y => y.ekle(new T.CylinderGeometry(.025, .025, .5, 6), AK, .04, -.62, .22, PI / 2).kure(.08, '#8a6a4c', .04, -.62, .48, .6, 1)],
  tabak: ['g', y => y.silindir(.24, .18, .05, '#ffffff', 0, 1.14, .66, 14).kure(.13, '#e3a25a', 0, 1.19, .66, .5, 1)],
  kase: ['g', y => y.silindir(.18, .11, .15, '#d9486a', -.1, 1.16, .66, 12).silindir(.15, .15, .02, '#f0b45c', -.1, 1.24, .66, 12)],
  kalem: ['k', y => y.ekle(new T.CylinderGeometry(.02, .02, .3, 5), '#24405e', .04, -.66, .06, .5)], dosya: ['g', y => y.kutu(.4, .52, .04, '#a87246', -.1, 1.3, .62, -.5).kutu(.34, .44, .05, '#fffdf4', -.1, 1.3, .635, -.5)],
  buket: ['g', y => { y.ekle(new T.ConeGeometry(.16, .5, 8), '#5f8f4a', .1, 1.15, .62, PI); for (let i = 0; i < 9; i++) y.kure(.1, ['#ef6f8a', '#f2b632', '#9d7bd8', '#fff'][i % 4], .1 + Math.cos(i * 2.4) * .16, 1.46 + (i % 3) * .05, .62 + Math.sin(i * 2.4) * .16, 1, 1); }],
  derece: ['k', y => y.silindir(.02, .02, .22, '#ffffff', .04, -.74, .05, 6).kure(.035, '#d8392f', .04, -.86, .05)], kagit: ['g', y => y.kutu(.42, .55, .02, '#fffdf4', 0, 1.6, .6, -.15).kutu(.32, .04, .03, '#3a3a3a', 0, 1.78, .585, -.15)], havlu: ['g', y => y.kutu(.4, .3, .05, '#9fd6d6', 0, 1.7, .5, -.2)],
  cekme: ['g', y => y.kutu(.5, .55, .06, '#d9793c', 0, 1.25, .58, -.15)]
};
const SEK = { ekmek: (y, x, z) => y.ekle(new T.CapsuleGeometry(.07, .3, 3, 7), '#c98b45', x, 1.25, z, .5), sut: (y, x, z) => y.silindir(.07, .07, .3, '#ffffff', x, 1.2, z, 8).silindir(.04, .05, .08, '#4a90c4', x, 1.38, z, 8), balik: (y, x, z) => y.ekle(new T.ConeGeometry(.08, .38, 6), '#8fb0c0', x, 1.24, z, .4, 0, .3), makarna: (y, x, z) => y.kutu(.14, .3, .08, '#e8b93c', x, 1.2, z), un: (y, x, z) => y.kutu(.2, .28, .14, '#f3ead8', x, 1.18, z), bal: (y, x, z) => y.silindir(.08, .08, .2, '#e39a2b', x, 1.16, z, 8).silindir(.085, .085, .04, '#fff6e3', x, 1.28, z, 8), peynir: (y, x, z) => y.kutu(.2, .13, .16, '#f2cf4a', x, 1.14, z) };
function sepet(l) { return y => { y.kutu(.66, .06, .48, '#a87246', 0, .88, .66); for (const s of [-1, 1]) y.kutu(.05, .26, .48, '#b98a52', s * .32, 1, .66).kutu(.66, .26, .05, '#b98a52', 0, 1, .66 + s * .22); y.ekle(new T.TorusGeometry(.3, .025, 6, 14, PI), '#8a5a3c', 0, 1.1, .66); l.forEach((k, i) => { const x = -.2 + (i % 3) * .2, z = .55 + Math.floor(i / 3) % 2 * .2; (SEK[k] || ((q, a, b) => q.kure(.1, UR[k][2], a, 1.13, b, 1, 1)))(y, x, z); }); }; }
function tak(m, ad) {
  const u = m.userData; if (u.pr === ad) return; u.pr = ad; if (u.prM) { u.prM.parent.remove(u.prM); u.prM.geometry.dispose(); u.prM = null; } if (!ad) return;
  const s = ad.startsWith('sepet'), P = s ? ['g', sepet(ad.slice(6).split(',').filter(Boolean))] : PROP[ad]; if (!P) return; const y = new Yapi(); P[1](y); u.prM = y.ag(MAT2); u.prM.castShadow = true; (P[0] === 'k' ? u.kol[1] : m).add(u.prM);
}
/* hareket: [sol kol, sağ kol, baş, gövde eğimi, gövde dönüşü] */
const s = Math.sin, HAR = {
  supur: t => [-1 + s(t * 4) * .3, -1.1 - s(t * 4) * .3, .25, .08, s(t * 4) * .22], egil: t => [-1.5, -1.5, .25, .55 + s(t * 2.2) * .25, 0], sil: t => [-.2, -2 + s(t * 6) * .35, -.1, 0, s(t * 3) * .12], silA: t => [-.2, -1.15 + s(t * 6) * .25, .3, .18, s(t * 3) * .2],
  yika: t => [-1.15 + s(t * 7) * .2, -1.15 - s(t * 7) * .2, .3, .1, 0], yuz: t => [-2 + s(t * 7) * .2, -2 + s(t * 7) * .2, .35, .16, 0], cekic: t => [-.8, -1.2 - Math.pow(Math.abs(s(t * 4)), .6) * 1, .25, .08, 0], testere: t => [-.8, -.95 + s(t * 7) * .28, .25, .14, 0], uzan: t => [-1.7 + s(t * 1.6) * .5, -2.3 + s(t * 1.6) * .5, -.15, 0, 0], tasi: () => [-1.25, -1.25, 0, 0, 0],
  yogur: t => [-1.1 + s(t * 5) * .22, -1.1 + s(t * 5) * .22, .3, .1 + s(t * 5) * .07, 0], karis: t => [-.5, -1.2 + s(t * 5) * .15, .25, 0, 0], yaz: t => [-.9, -1.15 + s(t * 9) * .07, .32, 0, 0], tahta: t => [0, -2.2 + s(t * 2) * .35, -.12, 0, s(t * .8) * .1], anlat: t => [-.6 + s(t * 2.3) * .5, -1 + s(t * 3) * .5, s(t * 1.3) * .08, 0, s(t * .9) * .25], bak: t => [0, 0, -.05, 0, s(t * .5) * .1], isin: t => [-1.3 + s(t) * .05, -1.3 - s(t) * .05, .08, 0, 0], cevir: t => [-1.1, -1.4 + s(t * 4) * .6, .1, .1, 0], giyin: t => [-1.6 + s(t * 3) * .7, -1.6 - s(t * 3) * .7, .1, 0, s(t * 1.5) * .3], ver: t => [-.3, -1.2 + s(t * 2) * .25, .05, .05, 0], oku: () => [-1.05, -1.05, .35, 0, 0], kurek: t => [-1.15, -1.15, .1, .06 + s(t * 2) * .12, 0]
};
/* yer: {anahtar: [x, z, yön, hareket, eşya, otur, gezinme]} */
const EVI = { topla: [[-1.3, 2.1, 0, 'egil'], [.9, 2.5, .4, 'egil']], supur: [-.4, 2, 0, 'supur', 'supurge', 0, 1.4], toz: [-3.75, .6, -PI / 2, 'sil', 'bez'], cam: [-.6, -2.85, PI, 'sil', 'bez'], bulasik: [4.05, -2.1, PI, 'yika', 'bez'], paspas: [1.1, 2.3, 0, 'supur', 'paspas', 0, 1.3], yatak: [-1.7, -1.6, -PI / 2, 'silA'], yuz: [-1.45, -2.45, PI, 'yuz'], giyin: [-1.6, -.9, 0, 'giyin', 'cekme'], koltuk: 'koltuk', oku: ['koltuk', 'oku', 'kitap'], pencere: [-.6, -2.75, PI, 'bak'], isin: [2.2, -1.75, PI, 'isin'], pisir: [4.05, -2.1, PI, 'karis', 'kepce'], corba: [-1.7, -2, -PI / 2, 'ver', 'kase'] };
const STN = {
  firin: { yogur: [-2.6, -1.95, 0, 'yogur', 'merdane'], kurek: [3.2, -.2, PI, 'kurek', 'kurek'], tezgah: [-.6, -1.95, 0, 'ver', 'tabak'], raf: [-2.6, -2.65, PI, 'uzan'] },
  kafe: { kahve: [-3.1, -1.95, 0, 'karis'], servis: [[1.7, 1.75, PI, 'tasi', 'tepsi'], [-1.8, 3.1, PI, 'tasi', 'tepsi']], sil: [1.7, 1.75, PI, 'silA', 'bez'], tezgah: [-1.3, -1.95, 0, 'yaz', 'kalem'] },
  han: { kahve: [-3.2, -1.95, 0, 'yogur'], servis: [[.9, 2.3, PI, 'tasi', 'tepsi'], [-2.3, 3.1, PI, 'tasi', 'tepsi']], yatak: [2.5, -1.9, PI / 2, 'silA'], tezgah: [-1.3, -1.95, 0, 'ver'] },
  cicekci: { sula: [-2.2, 1.35, PI, 'tasi', 'sula', 0, 1.3], buket: [2.5, -1.75, 0, 'yogur', 'buket'], raf: [-.5, -2.6, PI, 'uzan'] },
  atolye: { cekic: [-2.1, -1.65, 0, 'cekic', 'cekic'], testere: [-.5, .5, PI, 'testere', 'testere'], zimpara: [2.7, 1.5, PI, 'silA', 'bez'], raf: [-1.8, -2.75, PI, 'uzan'] },
  bakkal: { raf: [.3, -2.6, PI, 'uzan'], tezgah: [-1.8, -1.95, 0, 'yaz', 'kalem'], kasa: [2.9, 2.1, PI, 'egil'], ode: [-1.7, -.1, PI, 'ver'] },
  bos: { raf: [-2.6, -2.65, PI, 'uzan'], tezgah: [-1, -1.95, 0, 'yaz', 'kalem'] },
  kutuphane: { raf: [-1.25, -2.65, PI, 'uzan', 'kitaplar'], tezgah: [3, -2.05, 0, 'yaz', 'kalem'], topla: [-1, 2.3, PI, 'tasi', 'kitaplar'], masa: ['otur', 'oku', 'kitap'] },
  klinik: { hastaBak: [-2.15, -1.9, -PI / 2, 'ver', 'derece'], raf: [1, -2.6, PI, 'uzan'], tezgah: [3.2, -1.95, 0, 'yaz', 'kalem'], bekle: 'otur', hasta: 'hasta', ilac: [3.2, -.1, PI, 'ver'] },
  okul: { tahta: [-.9, -2.95, PI, 'tahta', 'tebesir', 0, .9], anlat: [.4, -2.5, 0, 'anlat'], odev: [[-.6, 1.3, PI / 2, 'silA', 'kalem'], [1.6, 1.3, PI / 2, 'silA', 'kalem']], masa: [-3.5, -2.5, 0, 'yaz', 'kalem'] },
  gazete: { yaz: [1.8, -2.35, 0, 'yaz', 'kalem'], baski: [-2.7, -.3, PI, 'cevir'], as: [.6, -2.2, PI, 'uzan', 'kagit'] },
  belediye: { yaz: 'is', raf: [-3.7, -2.6, PI, 'uzan'], kursu: [3.8, 1, PI, 'yaz', 'kalem'], bekle: 'dur', masa: 'otur' }
};
const AL = { ekmek: [.3, -2.55, PI], sut: [3.1, -2.55, PI], yumurta: [3.1, -2.55, PI], peynir: [1.3, -2.55, PI], domates: [1.8, 2.1, PI], havuc: [2.9, 2.1, PI], elma: [4, 2.1, PI], patates: [2.9, 2.1, PI], balik: [3.6, -2.55, PI], makarna: [.3, -2.55, PI], bal: [1.3, -2.55, PI], un: [2.4, -2.55, PI] };
/* ic.js her kare kişi için çağırır: durulacak yer ve duruş */
LM.sahne = function (I, sim, p, al, t) {
  const A = sim.adim(p), b = sim.d.ben; if (b && b.i === p.i && b.icp) return { h: [b.icp[0], b.icp[1], null], poz: 'dur', hz: 6.5 }; if (!A) return null; const ev = Y[I.id].ev !== undefined, S = (ev ? EVI : STN[I.id] || {})[A.k]; const L = I.slot; let q = S;
  if (A.k === 'al' || A.k === 'ode') { const h = A.k === 'al' ? AL[A.ur] : STN.bakkal.ode; return I.id === 'bakkal' ? { h, poz: 'dur', har: A.k === 'al' ? (h[1] > 0 ? 'egil' : 'uzan') : 'ver', pr: 'sepet:' + A.al.join() } : null; }
  if (A.k === 'yeE' || A.k === 'yeD') return { pr: 'tabak' }; if (A.k === 'pisir' && p.ey.tip === 'bakim') q = EVI.pisir; if (!q) return null;
  if (typeof q === 'string' || typeof q[0] === 'string') { const [ad, har, pr] = typeof q === 'string' ? [q] : q, r = ad === 'hasta' ? L.hasta : ad === 'koltuk' ? L.koltuk : ad === 'is' ? L.is : ad === 'dur' ? L.dur : L.otur, h = al(r, ad) || al(L.otur, 'otur') || al(L.dur, 'dur'); return h ? { h, poz: ad === 'hasta' ? 'yat' : ad === 'dur' || ad === 'is' && !h[3] ? 'dur' : 'otur', har: A.k === 'yaz' ? 'yaz' : har, pr: A.k === 'yaz' ? 'kalem' : pr } : null; }
  if (Array.isArray(q[0])) q = q[Math.floor(t / 3.5 + p.i) % q.length]; const ay = al([0, 1, 2], A.k) || 0, g = q[6] ? s(t * .7 + p.i) * q[6] : 0; return { h: [q[0] + g + ay * .9, q[1], q[2]], poz: 'dur', har: q[3], pr: q[4], toz: A.k };
};
/* duruşu uygular */
LM.durus = function (I, o, p, S, yuru, dt, t, W0) {
  const m = o.m, u = m.userData; tak(m, S && S.pr || ''); m.rotation.x = 0; u.govde = u.govde || 0; const H = S && S.har && HAR[S.har]; let eg = 0;
  if (H && (!yuru || S.har === 'tasi' || S.har === 'supur')) { const [a, b, c, d, e] = H(t + p.i); u.kol[0].rotation.x = lerp(u.kol[0].rotation.x, a, .35); u.kol[1].rotation.x = lerp(u.kol[1].rotation.x, b, .35); u.bas.rotation.x = lerp(u.bas.rotation.x, c, .2); eg = d; if (!yuru) m.rotation.y += e * dt * 3; } else if (S && S.pr && S.pr !== 'tabak') u.kol[0].rotation.x = u.kol[1].rotation.x = -1.15;
  u.govde = lerp(u.govde, eg, .2); m.rotation.order = 'YXZ'; m.rotation.x = u.govde;
  if (W0 && S && !yuru && I) { const k = S.toz; if (['supur', 'paspas', 'toz'].includes(k)) W0.puf(I, m, k === 'paspas' ? '#bfe6f2' : '#d8c6a2', k === 'toz' ? 2 : .25, dt * 7); else if (['bulasik', 'yuz'].includes(k)) W0.puf(I, m, '#e6f7ff', 1.25, dt * 7); else if (['pisir', 'kahve'].includes(k)) W0.puf(I, m, '#ffffff', 1.6, dt * 5); }
};
W.puf = function (I, m, renk, y, ol) { I.puf = I.puf || []; if (Math.random() > ol) return; let q = I.puf.find(x => x.v <= 0); if (!q) { if (I.puf.length > 22) return; q = { m: new T.Sprite(new T.SpriteMaterial({ map: this.parTx, transparent: true, depthWrite: false })) }; I.s.add(q.m); I.puf.push(q); } const a = m.rotation.y; q.v = 1; q.m.material.color.set(renk); q.m.position.set(m.position.x + s(a) * .95 + (Math.random() - .5) * .6, y, m.position.z + Math.cos(a) * .95 + (Math.random() - .5) * .5); };

/* ---------- odada eşyaların çevresinden dolaşmak ---------- */
const IG = 40, IH = 30, ik2 = (x, z) => [Math.round((x + 5) / .25), Math.round((z + 3.7) / .25)];
function odaIz(I) { if (I.iz) return I.iz; const d = I.iz = new Uint8Array((IG + 1) * (IH + 1)); for (let i = 0; i <= IG; i++) for (let j = 0; j <= IH; j++) { const x = -5 + i * .25, z = -3.7 + j * .25; if (x < -4.6 || x > 4.65 || z < -3.2 || z > 3.55 || (I.eng || []).some(e => x > e[0] - .28 && x < e[1] + .28 && z > e[2] - .28 && z < e[3] + .28)) d[j * (IG + 1) + i] = 1; } return d; }
function ara(d, gw, gh, a, b) { /* A yıldız: [i, j] listesi */
  const yk = (q) => { if (!d[q[1] * gw + q[0]]) return q; for (let r = 1; r < 14; r++) { let en = 1e9, c = null; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = q[0] + i, y = q[1] + j; if (x < 0 || y < 0 || x >= gw || y >= gh || d[y * gw + x]) continue; const h = i * i + j * j; if (h < en) { en = h; c = [x, y]; } } if (c) return c; } return null; };
  a = yk([kis(a[0], 0, gw - 1), kis(a[1], 0, gh - 1)]); b = yk([kis(b[0], 0, gw - 1), kis(b[1], 0, gh - 1)]); if (!a || !b) return null; const S = a[1] * gw + a[0], E = b[1] * gw + b[0], G = new Map([[S, 0]]), F = new Map(), H = [[0, S]], bt = new Set(), h = n => Math.hypot(n % gw - b[0], Math.floor(n / gw) - b[1]);
  const koy = v => { let i = H.push(v) - 1; while (i) { const q = (i - 1) >> 1; if (H[q][0] <= H[i][0]) break; [H[q], H[i]] = [H[i], H[q]]; i = q; } }, al = () => { const r = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return r; };
  while (H.length) { const [, n] = al(); if (n === E) break; if (bt.has(n)) continue; bt.add(n); const x = n % gw, y = (n - x) / gw, g = G.get(n); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const X = x + i, Z = y + j; if (X < 0 || Z < 0 || X >= gw || Z >= gh) continue; const k = Z * gw + X; if (d[k] || i && j && (d[y * gw + X] || d[Z * gw + x])) continue; const c = g + (i && j ? 1.414 : 1); if (c < (G.get(k) ?? 1e9)) { G.set(k, c); F.set(k, n); koy([c + h(k), k]); } } }
  if (!F.has(E) && E !== S) return null; const l = []; for (let n = E; n !== undefined; n = F.get(n)) l.unshift([n % gw, Math.floor(n / gw)]);
  /* düz görüş varsa aradaki noktaları at */ const gor = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 2); for (let i = 1; i < n; i++) { const x = Math.round(lerp(p[0], q[0], i / n)), y = Math.round(lerp(p[1], q[1], i / n)); if (d[y * gw + x]) return false; } return true; }; const o = [l[0]]; let i = 0; while (i < l.length - 1) { let j = l.length - 1; while (j > i + 1 && !gor(l[i], l[j])) j--; o.push(l[j]); i = j; } return o;
}
LM.odaYol = function (I, o, h, m) { /* sıradaki köşe */
  const an = Math.round(h[0] * 2) + ',' + Math.round(h[1] * 2); if (Math.hypot(h[0] - m.x, h[1] - m.z) < .5) { o.kose = null; o.kosA = an; return h; } if (o.kosA !== an) { o.kosA = an; const l = ara(odaIz(I), IG + 1, IH + 1, ik2(m.x, m.z), ik2(h[0], h[1])); o.kose = l ? l.slice(1, -1).map(q => [-5 + q[0] * .25, -3.7 + q[1] * .25]) : null; }
  while (o.kose && o.kose.length && Math.hypot(o.kose[0][0] - m.x, o.kose[0][1] - m.z) < .14) o.kose.shift(); return o.kose && o.kose.length ? o.kose[0] : h;
};

/* ---------- çocuklar: sınıfta ve oyun alanında ---------- */
const olcek = y => y < 3 ? .34 : .5 + y * .022, SIRA = [[-1.5, .75], [.6, .75], [2.7, .75], [-1.5, 2.75], [.6, 2.75], [2.7, 2.75], [-3.4, .75], [-3.4, 2.75]];
const icz0 = W.icCiz;
W.icCiz = function (sim, dt, ...a) {
  const I = this.ic; if (I.id === 'okul') { let n = 0; for (const c of sim.d.cocuk) { const k = sim.cKonum(c), var1 = !k.a && k.yer === 'okul' && !k.dis; let m = I.cocuk[c.id]; if (!var1) { if (m) m.visible = false; continue; } if (!m) { m = I.cocuk[c.id] = LM.Dunya.model(c.g, c.c); m.userData.bas.scale.setScalar(1.08); m.scale.setScalar(olcek(sim.cYas(c))); I.s.add(m); } const q = SIRA[n++ % SIRA.length], u = m.userData, t = this.zaman + c.id * 1.7, soz = s(t * .45) > .93; m.visible = true; m.position.set(q[0], .12, q[1]); m.rotation.set(0, PI + s(t * .4) * .12, 0); u.bacak[0].rotation.x = u.bacak[1].rotation.x = -1.45; u.kol[0].rotation.x = -.8; u.kol[1].rotation.x = lerp(u.kol[1].rotation.x, soz ? -3 : -.95 + s(t * 8) * .08, .15); u.bas.rotation.x = soz ? -.1 : .2; } }
  icz0.call(this, sim, dt, ...a); for (const q of this.ic && this.ic.puf || []) if (q.v > 0) { q.v -= dt * 1.1; q.m.position.y += dt * .7; q.m.scale.setScalar(.35 + (1 - q.v) * .7); q.m.material.opacity = Math.max(0, q.v) * .55; } else q.m.material.opacity = 0;
};
const oy = (x, z) => { const o = Y.oyun, c = Math.cos(o.yon), n = s(o.yon); return [o.x + x * c + z * n, o.z - x * n + z * c]; };
W.oyunKur = function () {
  const o = Y.oyun, g = this.oyunM = new T.Group(), y = new Yapi(); g.position.set(o.x, 0, o.z); g.rotation.y = o.yon; y.silindir(3.5, 3.5, .08, '#dcc692', 0, .05, 0, 28);
  for (const x of [-3, -.2]) for (const q of [-1, 1]) y.ekle(new T.CylinderGeometry(.06, .06, 2.9, 7), '#c8553d', x, 1.4, -1.6 + q * .5, q * -.36); y.ekle(new T.CylinderGeometry(.06, .06, 3, 7), '#c8553d', -1.6, 2.75, -1.6, 0, 0, PI / 2);
  y.kutu(.8, .08, .8, '#f2b632', 1.9, 1.7, -1.9); for (const a of [-.35, .35]) for (const b of [-.35, .35]) y.silindir(.045, .045, 1.7, '#3f7f86', 1.9 + a, .85, -1.9 + b, 6); for (let i = 0; i < 5; i++) y.kutu(.55, .05, .08, '#3f7f86', 1.9, .3 + i * .33, -2.42 + i * .03); y.kutu(.62, .06, 2.5, '#e8795a', 1.9, .95, -.55, .62).kutu(.06, .24, 2.5, '#d9633f', 1.6, 1.05, -.55, .62).kutu(.06, .24, 2.5, '#d9633f', 2.2, 1.05, -.55, .62).ekle(new T.ConeGeometry(.75, .6, 4), '#c8553d', 1.9, 3.05, -1.9, 0, PI / 4); for (const a of [-.35, .35]) y.silindir(.04, .04, 1.1, '#3f7f86', 1.9 + a, 2.25, -1.9, 6);
  y.ekle(new T.ConeGeometry(.3, .6, 4), '#3f7f86', -1.4, .3, 1.5); y.kutu(1.7, .1, .5, AH, 1.7, .5, 2.3).kutu(.12, .5, .4, '#5a4a42', 1.1, .25, 2.3).kutu(.12, .5, .4, '#5a4a42', 2.3, .25, 2.3); g.add(y.ag());
  this.salin = [-2.3, -.95].map(x => { const q = new T.Group(), k = new Yapi(); q.position.set(x, 2.72, -1.6); for (const a of [-.22, .22]) k.silindir(.018, .018, 2.05, '#4a4f58', a, -1.02, 0, 5); k.kutu(.55, .06, .28, '#3f7f86', 0, -2.06, 0); q.add(k.ag()); g.add(q); return q; });
  const t = this.tahter = new T.Group(), k = new Yapi(); t.position.set(-1.4, .62, 1.5); k.kutu(3, .1, .34, '#f2b632', 0, 0, 0).silindir(.03, .03, .35, '#3a3a3a', -1.1, .2, 0, 6).silindir(.03, .03, .35, '#3a3a3a', 1.1, .2, 0, 6); t.add(k.ag()); g.add(t); this.s.add(g);
};
const otur = (m, k) => { const u = m.userData; u.bacak[0].rotation.x = u.bacak[1].rotation.x = -1.35; u.kol[0].rotation.x = u.kol[1].rotation.x = k; };
W.oyunCiz = function (sim, c, m, sira) {
  const z = this.zaman, o = Y.oyun, sc = m.scale.y, n = (Math.floor(sim.d.t % 1440 / 25 + 0) + sira) % 5; let L, h = 0, yon = o.yon, rx = 0;
  if (n < 2) { const a = s(z * 2.2 + n) * .6; this.salin[n].rotation.x = a; L = [[-2.3, -.95][n], -1.6 - s(a) * 2.02]; h = 2.72 - Math.cos(a) * 2.02 - .62 * sc; rx = a; otur(m, -2.2); }
  else if (n === 2) { const u = (z / 5 + c.id * .3) % 1; if (u < .45) { const k = u / .45; L = [1.9, -2.6 + k * .5]; h = k * 1.7; m.userData.bacak[0].rotation.x = s(z * 9) * .6; m.userData.bacak[1].rotation.x = -s(z * 9) * .6; m.userData.kol[0].rotation.x = m.userData.kol[1].rotation.x = -2.2; } else if (u < .75) { const k = (u - .45) / .3; L = [1.9, -1.55 + k * k * 2.2]; h = 1.55 - k * k * 1.5 - .5 * sc; otur(m, -2.9); } else { const k = (u - .75) / .25; L = [1.9 + s(k * PI) * 1.2, .7 - k * 3.3]; yon += PI; m.userData.bacak[0].rotation.x = s(z * 12) * .7; m.userData.bacak[1].rotation.x = -s(z * 12) * .7; m.userData.kol[0].rotation.x = m.userData.kol[1].rotation.x = 0; } }
  else { const a = s(z * 1.7) * .28, q = n === 3 ? -1 : 1; this.tahter.rotation.z = a; L = [-1.4 + q * 1.3, 1.5]; h = .68 + s(a) * q * 1.3 - .62 * sc; yon += q > 0 ? -PI / 2 : PI / 2; otur(m, -1.1); }
  const [x, w] = oy(...L); m.position.set(x, Math.max(0, h), w); m.rotation.set(rx, yon, 0); m.rotation.order = 'YXZ';
};

/* ---------- oyuncunun yürüttüğü kişi ---------- */
const tus = {}, YN = LM.Yuru = { yol: null, kapi: null, dur: 0, kime: null };
const GZ = .75, GN = 188, dz = v => Math.round((v + 70) / GZ), dw = n => n * GZ - 70;
W.disIz = function () {
  if (this.dIz) return this.dIz; const d = this.dIz = new Uint8Array(GN * GN); for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { const x = dw(i), z = dw(j), r = Math.hypot(x, z), a = (Math.atan2(z, x) * 180 / PI + 360) % 360, isk = Math.abs(x) < 1.5 && z > 30 && z < 50; if (!isk && (kiyi(a) - r < 2.6 || yuk(x, z) > 4) || r < 3.3 || Math.hypot(x - Y.fener.x, z - Y.fener.z) < 3.7 && !isk) { d[j * GN + i] = 1; continue; }
    for (const id in this.bina) { const b = this.bina[id], q = b.g, c = Math.cos(q.rotation.y), n = s(q.rotation.y), X = x - q.position.x, Z = z - q.position.z; if (Math.abs(X * c - Z * n) < b.olcu[0] / 2 + .5 && Math.abs(X * n + Z * c) < b.olcu[1] / 2 + .5) { d[j * GN + i] = 1; break; } } }
  for (const [x, , z, w] of this.golgeL) if (w > 1) d[dz(z) * GN + dz(x)] = 1; return d;
};
W.kapiOnu = function (k) { const y = Y[k], b = this.bina[k]; return b ? [y.x + y.dx * (b.olcu[1] / 2 + 1.1), y.z + y.dz * (b.olcu[1] / 2 + 1.1)] : LM.nokta(k, 0); };
const yerim = (sim, D) => { const p = sim.benKisi, o = (D.ic ? D.ic.kisi : D.kisi)[p.i], b = sim.d.ben; return b.icp && D.ic ? b.icp : b.ser ? [b.ser.x, b.ser.z] : o ? [o.m.position.x, o.m.position.z] : D.ic ? [3.6, 2.4] : D.kapiOnu(p.yer); };
/* hedefe yürü: içeride ya da dışarıda. kapi: varınca girilecek bina */
YN.git = function (sim, D, x, z, kapi) {
  const b = sim.d.ben; if (!b || b.soru || b.kriz) return false; const ic = !!D.ic; if (ic) { if (x > 4.75 || z > 4.2 || kapi) { YN.cikis = kapi || !(x > 4.75 && z > .8) && !kapi && z <= 4.2 ? kapi : 1; x = 4.5; z = 2.5; } else YN.cikis = null; x = kis(x, -4.6, 4.6); z = kis(z, -3, 3.5); } else YN.cikis = null;
  const a = yerim(sim, D), l = ic ? ara(odaIz(D.ic), IG + 1, IH + 1, ik2(...a), ik2(x, z)) : ara(D.disIz(), GN, GN, [dz(a[0]), dz(a[1])], [dz(x), dz(z)]); if (!l || !sim.benSerbest(a[0], a[1], ic)) return false;
  YN.yol = l.slice(1).map(q => ic ? [-5 + q[0] * .25, -3.7 + q[1] * .25] : [dw(q[0]), dw(q[1])]); if (!ic && !D.disIz()[dz(z) * GN + dz(x)]) { if (YN.yol.length) YN.yol[YN.yol.length - 1] = [x, z]; else YN.yol = [[x, z]]; } YN.kapi = ic ? null : kapi || null; YN.tuslu = 0; D.izle = sim.d.ben.i; if (!ic) D.hedefKoy(x, z); return true;
};
/* binadan çık: kapının önünde dur */
YN.cik = function (sim, D, sonra) { const p = sim.benKisi, k = p.yer, [x, z] = D.kapiOnu(k); YN.yol = null; D.icCik(); sim.benSerbest(x, z); const o = D.kisi[p.i]; if (o) o.m.position.set(x, 0, z); D.cam.hx = D.cam.x = x; D.cam.hz = D.cam.z = z; D.izle = p.i; YN.cikis = null; YN.dur = 0; YN.ciktim = k; if (sonra && sonra !== 1) { const y = D.kapiOnu(sonra); return YN.git(sim, D, ...y, sonra); } YN.tuslu = 1; YN.dur = .01; return true; };
W.hedefKoy = function (x, z) { if (!this.hedM) { this.hedM = new T.Mesh(new T.RingGeometry(.35, .5, 24).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#f25a3c', transparent: true, depthWrite: false })); this.s.add(this.hedM); } this.hedM.position.set(x, yuk(x, z) + .14, z); this.hedM.userData.v = 1; };
const yonTus = () => [(tus.d || tus.arrowright ? 1 : 0) - (tus.a || tus.arrowleft ? 1 : 0), (tus.w || tus.arrowup ? 1 : 0) - (tus.s || tus.arrowdown ? 1 : 0)];
YN.tus = (k, v) => { k = k.toLowerCase(); if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return false; tus[k] = v; return true; }; YN.birak = () => { for (const k in tus) tus[k] = 0; };
/* her kare: 'dur' dönerse oyuncu durdu, 'gir' dönerse binaya girdi */
YN.kare = function (sim, D, dt) {
  if (D.hedM) { const h = D.hedM, v = h.userData.v = Math.max(0, h.userData.v - dt * (YN.yol ? .15 : 3)); h.material.opacity = v; h.scale.setScalar(1 + s(D.zaman * 5) * .12); } const b = sim.d.ben, p = b && sim.benKisi; if (!b || b.soru || b.kriz || p.gitti) { YN.yol = null; return null; }
  const [sg, il] = yonTus(), ic = !!D.ic; if (sg || il) {
    YN.yol = null; YN.kapi = YN.cikis = null; const a = ic ? D.ic.a : D.cam.a, l = Math.hypot(sg, il), dx = (Math.cos(a) * sg - s(a) * il) / l, dy = (-s(a) * sg - Math.cos(a) * il) / l, q = yerim(sim, D), v = (ic ? 4.4 : 6.5) * dt;
    const iz = ic ? odaIz(D.ic) : D.disIz(), dolu = (x, z) => ic ? iz[ik2(0, z)[1] * (IG + 1) + ik2(x, 0)[0]] || x < -4.7 || x > 4.8 || z > 3.6 || z < -3.3 : iz[dz(z) * GN + dz(x)]; let [x, z] = q;
    if (ic && dolu(x, z) || !ic && dolu(x, z)) { const w = ic ? ara(iz, IG + 1, IH + 1, ik2(x, z), ik2(x, z)) : ara(iz, GN, GN, [dz(x), dz(z)], [dz(x), dz(z)]); if (w) { [x, z] = ic ? [-5 + w[0][0] * .25, -3.7 + w[0][1] * .25] : [dw(w[0][0]), dw(w[0][1])]; } } else { if (!dolu(x + dx * v, z)) x += dx * v; if (!dolu(x, z + dy * v)) z += dy * v; }
    sim.benSerbest(x, z, ic); D.izle = p.i; YN.dur = .25; YN.tuslu = 1; if (ic && x > 4.05 && z > 1.3 && dx > .3) { YN.cik(sim, D); return 'cik'; }
    if (!ic) { for (const k in D.bina) { const [kx, kz] = D.kapiOnu(k); const uz = Math.hypot(kx - x, kz - z); if (YN.ciktim === k) { if (uz > 2) YN.ciktim = null; else continue; } if (uz < .9 && dx * Y[k].dx + dy * Y[k].dz < -.75) { YN.dur = 0; sim.benDur(k); return 'gir'; } } } return 'yuru';
  }
  if (YN.yol) { if (!p.ey.ser && !sim.ys) { YN.yol = null; return null; } let v = (ic ? 4.4 : 6.5) * dt, [x, z] = yerim(sim, D); while (v > 0 && YN.yol.length) { const [a, c] = YN.yol[0], l = Math.hypot(a - x, c - z); if (l <= v) { x = a; z = c; v -= l; YN.yol.shift(); } else { x += (a - x) / l * v; z += (c - z) / l * v; v = 0; } } sim.benSerbest(x, z, ic); if (YN.yol.length) return 'yuru'; YN.yol = null; if (YN.cikis) { const k = YN.cikis; YN.cik(sim, D, k); return 'cik'; } const k = YN.kapi; YN.kapi = null; sim.benDur(k); return k ? 'gir' : 'dur'; }
  if (YN.dur > 0 && (YN.dur -= dt) <= 0) { YN.dur = 0; if (p.ey.ser || sim.ys) { sim.benDur(); return 'dur'; } } return null;
};
/* oyuncunun kişisini örten bina saydamlaşır */
const ray = new T.Raycaster(), vk = new T.Vector3();
W.ortenler = function (sim) {
  const b = sim.d.ben, o = b && !this.ic && this.kisi[b.i], ac = o && o.gor; if (!ac && !this.ortV) return; this.ortN = (this.ortN || 0) + 1; if (ac && this.ortN % 5) return; this.ortV = ac;
  if (ac) { vk.copy(o.m.position); vk.y += 1.5; vk.sub(this.k.position); ray.far = vk.length() - .5; ray.set(this.k.position, vk.normalize()); }
  for (const id in this.bina) { const q = this.bina[id], m = q.m, v = !!ac && ray.intersectObject(m, false).length > 0; if (q.say === v) continue; q.say = v; if (v && !q.sayM) { const M = q.asil = m.material; q.sayM = M.clone(); q.sayM.onBeforeCompile = M.onBeforeCompile; q.sayM.customProgramCacheKey = () => M.customProgramCacheKey() + 's'; q.sayM.transparent = true; q.sayM.opacity = .22; q.sayM.depthWrite = false; } if (q.sayM) m.material = v ? q.sayM : q.asil; for (const c of q.g.children) if (c !== m && c !== q.kapali && c !== q.hasar) c.visible = !v; }
};
const ciz1 = W.ciz; W.ciz = function (sim, ...a) { this.ortenler(sim); ciz1.call(this, sim, ...a); };
/* dışarıda çalışanların eşyaları */
const kc0 = W.kisiCiz;
W.kisiCiz = function (d, p, dt, ...a) { if (!this.oyunM) this.oyunKur(); kc0.call(this, d, p, dt, ...a); const o = this.kisi[p.i], sim = this.simS; if (!o || !o.gor || !sim) return; const A = !p.yol && !p.kon && sim.adim(p), S = A && (p.ey.tip === 'market' || p.ey.tip === 'pazar' ? { pr: 'sepet:' + A.al.join(), har: 'tasi' } : p.ey.tip === 'calis' && STN[p.yer] ? (q => Array.isArray(q) ? (q = Array.isArray(q[0]) ? q[0] : q, typeof q[0] === 'number' ? { har: q[3], pr: q[4] } : null) : null)(STN[p.yer][A.k]) : null); if (S || o.m.userData.pr || o.m.userData.govde > .01) LM.durus(null, o, p, S, o.h > .2, dt, this.zaman); };
})();
