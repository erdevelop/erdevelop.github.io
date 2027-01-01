/* Larkmoor: mevsimler, çocuklar ve evlerdeki kişisel eşyaların çizimi */
(function () {
'use strict';
const LM = window.LM, T = window.THREE, Y = LM.YER, { Yapi, MAT, MAT2, lerp } = LM.cizim, PI = Math.PI, W = LM.Dunya.prototype, C = new T.Color(), AH = '#a87246', AK = '#7b5334';
const dik = (x, z) => { const s = Math.sin(Math.floor(x / 3.6) * 127.1 + Math.floor(z / 3.6) * 311.7) * 43758.5; return s - Math.floor(s); };
const L = k => { C.set(k); return [C.r, C.g, C.b]; }, GUZ = ['#d98a2b', '#c2542d', '#e3b23c', '#b5602f'].map(L), BAH = ['#f0a9c0', '#f9dbe6'].map(L), KAR = L('#d6e2ec'), KURU = L('#8a7864'), SARI = L('#c9a654'), YAZ = L('#a6c44c');

/* ---------- mevsim boyası: üçgenlerin rengi yaprak mı, zemin mi, çatı mı diye bakılarak değişir ---------- */
W.mevsimBoya = function (m) {
  if (!this.mevL) { this.mevL = []; const dis = new Set([...this.tekne, ...this.ozel, this.vapur, this.senlik, this.bahce]); for (const o of this.s.children) { if (dis.has(o)) continue; if (o.isMesh && (o.material === MAT || o.material === MAT2)) this.mevL.push([o, 0]); } for (const k in this.bina) this.mevL.push([this.bina[k].m, 1]); for (const q of this.mevL) q[2] = q[0].geometry.attributes.color.array.slice(); }
  for (const [o, bina, c0] of this.mevL) {
    const g = o.geometry, c = g.attributes.color.array, p = g.attributes.position.array, n = g.attributes.normal.array;
    let ax = 1e9, az = 1e9, d = 0; /* art arda gelen yakın üçgenler aynı ağaçtır, tek renk alır */
    for (let i = 0; i < c.length; i += 9) {
      if (Math.hypot(p[i] - ax, p[i + 2] - az) > 3.8) { ax = p[i]; az = p[i + 2]; d = dik(ax + o.position.x, az + o.position.z); }
      let r = c0[i], e = c0[i + 1], b = c0[i + 2], h = null, k = 0; const ny = (n[i + 1] + n[i + 4] + n[i + 7]) / 3, yy = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, yes = e > r * 1.02 && e > b * 1.2, yap = yes && e > b * 3.4, iri = Math.hypot(p[i] - p[i + 3], p[i + 2] - p[i + 5]) + Math.hypot(p[i] - p[i + 6], p[i + 2] - p[i + 8]) > 2.3, zem = !bina && (iri || ny > .9 && yy < .6);
      if (m === 0) { if (!bina && yap && !zem && d < .34) { h = BAH[d < .17 ? 0 : 1]; k = .88; } }
      else if (m === 1) { if (!bina && yap && zem) { h = YAZ; k = .35; } }
      else if (m === 2) { if (!bina && yap) { if (zem) { h = SARI; k = .42; } else { h = GUZ[Math.floor(d * 4)]; k = .92; } } }
      else { if (!bina && yap && !zem) { h = KURU; k = .55; } if (ny > (bina ? .4 : .28) && !(bina && yy > .6 && yy < 2.2)) { h = KAR; k = bina ? .9 : zem ? (yes ? .9 : .5) : .82; } }
      for (let j = 0; j < 9; j += 3) { const s0 = c0[i + j], s1 = c0[i + j + 1], s2 = c0[i + j + 2]; if (h) { c[i + j] = s0 + (h[0] - s0) * k; c[i + j + 1] = s1 + (h[1] - s1) * k; c[i + j + 2] = s2 + (h[2] - s2) * k; } else { c[i + j] = s0; c[i + j + 1] = s1; c[i + j + 2] = s2; } }
    }
    g.attributes.color.needsUpdate = true;
  }
};
function karYap(D) { const p = []; for (let i = 0; i < 1100; i++) p.push((Math.random() - .5) * 110, Math.random() * 42, (Math.random() - .5) * 110); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: .34, transparent: true, opacity: .95, depthWrite: false })); m.frustumCulled = false; m.visible = false; D.s.add(m); return m; }
/* taş el ve anma taşları */
function elYap() { const y = new Yapi(), r = '#c9c0b0'; y.kutu(2.2, .5, 2.2, '#a39a8d', 0, .25, 0, 0, 0, 0, .1).kutu(1.5, .4, 1.5, '#b5ab9c', 0, .65, 0, 0, 0, 0, .1).silindir(.34, .42, 1, r, 0, 1.3, 0, 10, .06).kutu(1, 1, .42, r, 0, 2.25, 0, 0, 0, 0, .06); for (let i = 0; i < 4; i++) y.ekle(new T.CapsuleGeometry(.12, [.55, .72, .66, .42][i], 3, 8), r, -.37 + i * .25, [3.05, 3.15, 3.1, 2.95][i], 0, 0, 0, (i - 1.5) * -.09); y.ekle(new T.CapsuleGeometry(.13, .45, 3, 8), r, .68, 2.3, .05, 0, 0, -.75); return y.ag(); }
function tasYap(n) { const y = new Yapi(); y.kutu(.75, .95, .2, '#b9b2a6', 0, .5, 0, -.06, 0, 0, .06).silindir(.375, .375, .2, '#b9b2a6', 0, .97, -.03, 14); y.p.length -= 0; for (let i = 0; i < 9; i++) y.kure(.11, ['#ef6f8a', '#fff', '#f2b632', '#9d7bd8'][(i + n) % 4], -.45 + (i % 5) * .22, .14, .28 + (i > 4 ? .18 : 0), 1, 0); return y.ag(); }

/* ---------- çocuklar ---------- */
const olcek = y => y < 3 ? .34 : .5 + y * .022;
function cocukModel(c) { const m = LM.Dunya.model(c.g, c.c); m.userData.bas.scale.setScalar(1.22); return m; }
function yolda(a, b, k) { const y = LM.yol(a, b); let u = k * y.d; for (let i = 0; i + 1 < y.p.length; i++) { const p = y.p[i], q = y.p[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (u <= l) return [lerp(p[0], q[0], u / l), lerp(p[1], q[1], u / l)]; u -= l; } return y.p[y.p.length - 1]; }
function adim(m, x, z, dt, hiz, zip) {
  const u = m.userData, dx = x - m.position.x, dz = z - m.position.z, l = Math.hypot(dx, dz), v = Math.min(l, Math.max(hiz, l * 2.2) * dt); if (l > 9) m.position.set(x, 0, z); else if (l > .02) { m.position.x += dx / l * v; m.position.z += dz / l * v; }
  const yr = l > .05; if (yr) { let f = Math.atan2(dx, dz) - m.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); m.rotation.y += f * Math.min(1, dt * 9); } u.f = (u.f || 0) + dt * (yr ? 12 : 2); const s = Math.sin(u.f) * (yr ? .7 : .05);
  u.bacak[0].rotation.x = s; u.bacak[1].rotation.x = -s; u.kol[0].rotation.x = zip ? -2.3 + s : -s; u.kol[1].rotation.x = zip ? -2.3 - s : s; m.position.y = Math.abs(s) * .12;
}
W.cocukCiz = function (sim, dt, hiz) {
  const M = this.cocuk = this.cocuk || {}, d = sim.d, var1 = {}, z = this.zaman;
  for (const c of d.cocuk) { var1[c.id] = 1; const k = sim.cKonum(c), y = sim.cYas(c); let m = M[c.id]; if (!m) { m = M[c.id] = cocukModel(c); this.s.add(m); m.position.set(0, 0, 900); } m.scale.setScalar(olcek(y)); m.visible = !!k.a || !!Y[k.yer].acik; if (!m.visible) { m.position.z = 900; continue; }
    if (k.a) { const [x, q] = yolda(k.a, k.b, k.k); adim(m, x + .5, q + .4, dt, Math.max(3.2, hiz * 1.3)); }
    else { const o = Y[k.yer], a = z * .55 + c.id * 2.1, r = k.yer === 'meydan' ? 5.4 : k.yer === 'park' ? 4 : 0; if (r) adim(m, o.x * (k.yer === 'meydan' ? 0 : 1) + Math.cos(a) * r, o.z * (k.yer === 'meydan' ? 0 : 1) + Math.sin(a) * r, dt, 3, Math.sin(z * .7 + c.id) > .2); if (k.yer === 'meydan') { const h = Math.hypot(m.position.x, m.position.z); if (h < 3.6 && h > .01) { m.position.x *= 3.6 / h; m.position.z *= 3.6 / h; } } if (!r) { const [x, q] = LM.nokta(k.yer, 8 + c.id % 4); adim(m, x, q, dt, 3); } } }
  for (const i in M) if (!var1[i]) { this.s.remove(M[i]); delete M[i]; }
};
W.cocukEkran = function (id) { const I = this.ic, m = I ? (I.cocuk || {})[id] : (this.cocuk || {})[id]; if (!m || !m.visible || m.position.z > 800) return null; return this.ekran(m.position.x, m.position.y + (m.userData.yat ? 1 : 3.2 * m.scale.y + .1), m.position.z); };

const ciz0 = W.ciz;
W.ciz = function (sim, dt, kesir, hiz) {
  const d = sim.d, m = sim.mevsim; if (this.mev !== m) { this.mev = m; this.mevsimBoya(m); }
  if (d.heykel && !this.elM) { this.elM = elYap(); this.elM.position.set(0, 0, -8.2); this.s.add(this.elM); } if (this.elM) this.elM.visible = !!d.heykel;
  const A = this.anitM = this.anitM || []; while (A.length < d.anit.length) { const n = A.length, t = tasYap(n), a = (176 + (n % 8) * 3.2) * PI / 180, r = 36.4 + Math.floor(n / 8) * 1.8; t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); t.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); this.s.add(t); A.push(t); } A.forEach((t, n) => { t.visible = n < d.anit.length; });
  if (!this.ic) this.cocukCiz(sim, dt, hiz);
  const K = this.karP = this.karP || karYap(this), kar = m === 3 && d.yagis > 0; K.visible = kar; if (kar) { const a = K.geometry.attributes.position, f = d.hava === 'firtina' ? 15 : 5; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * f * (1 + (i % 5) * .12); if (y < 0) y += 42; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(this.zaman + i) * dt * .5); } a.needsUpdate = true; K.position.set(this.cam.x, 0, this.cam.z); }
  this.yag.material.visible = !kar; ciz0.call(this, sim, dt, kesir, hiz);
};

/* ---------- evlerin içi ---------- */
const kaide = y => y.kutu(1, .42, .7, AH, 0, .21, 0).kutu(1.1, .06, .8, AK, 0, .44, 0);
const ESYA = [
  y => y.ekle(new T.CylinderGeometry(.13, .13, .62, 12), '#d9b07a', 0, .62, 0, 0, .3, PI / 2).ekle(new T.CylinderGeometry(.05, .05, .95, 8), AK, 0, .62, 0, 0, .3, PI / 2).kure(.2, '#efe3cc', .28, .58, .2, .6, 1),
  y => y.ekle(new T.SphereGeometry(.3, 14, 10), '#b5502e', 0, .78, 0, -.2, 0, 0, 1, 1.1, .35).ekle(new T.SphereGeometry(.23, 14, 10), '#b5502e', 0, 1.1, -.07, -.2, 0, 0, 1, 1, .4).kutu(.08, .85, .06, '#3b2a20', 0, 1.62, -.17, -.2),
  y => y.silindir(.26, .3, .14, AK, 0, .54, 0, 14).ekle(new T.SphereGeometry(.3, 16, 12), '#bfe3f2', 0, .86, 0).kutu(.3, .08, .12, '#b5483a', 0, .8, .2).kutu(.02, .22, .1, '#fff', 0, .93, .22),
  y => y.ekle(new T.CapsuleGeometry(.16, .42, 4, 10), '#c99a63', 0, .95, 0, 0, 0, PI / 2).kutu(.14, .42, .16, '#c99a63', .34, 1.2, 0, 0, 0, -.35).kutu(.3, .15, .15, '#b98a52', .5, 1.38, 0, 0, 0, -.3).kutu(.07, .42, .07, AK, -.22, .68, .08).kutu(.07, .42, .07, AK, .22, .68, .08).kutu(.07, .42, .07, AK, -.22, .68, -.08),
  y => y.kutu(.62, .3, .55, '#b5302f', 0, .62, 0).silindir(.24, .24, .03, '#1d1d22', 0, .79, 0, 18).ekle(new T.ConeGeometry(.3, .5, 14, 1, true), '#f2c14e', -.16, 1.22, -.1, -2, 0, .5).silindir(.03, .03, .4, '#f2c14e', -.2, .95, -.15, 6),
  y => y.silindir(.06, .16, .3, AK, 0, .6, 0, 10).ekle(new T.CylinderGeometry(.3, .3, .08, 20), '#f2c14e', 0, 1.02, 0, PI / 2).ekle(new T.CylinderGeometry(.25, .25, .1, 20), '#fffaf0', 0, 1.02, 0, PI / 2).kutu(.03, .18, .03, '#12324a', .04, 1.08, .06, 0, 0, -.5).kutu(.03, .14, .03, '#12324a', .05, .97, .06, 0, 0, 2.2),
  y => { y.kutu(.9, .08, .7, '#5f8f6a', 0, .6, 0, -.3).kutu(.8, .05, .6, '#fffaf0', 0, .65, .01, -.3); for (let i = 0; i < 5; i++) y.kure(.08, ['#ef6f8a', '#f2b632', '#9d7bd8', '#e8504a', '#fff'][i], -.3 + i * .15, .74 - (i % 2) * .05, (i % 2) * .2 - .05, .5, 0); },
  y => { y.kutu(.75, .22, .6, '#24405e', 0, .6, 0).kutu(.65, .1, .35, '#39526e', 0, .72, .1, .25).kutu(.5, .4, .03, '#fffdf4', 0, .98, -.18, -.15).silindir(.06, .06, .8, '#2b2f38', 0, .78, -.17, 8); for (let i = 0; i < 10; i++) y.kure(.035, '#fff6e3', -.25 + (i % 5) * .12, .8, .08 + (i > 4 ? .12 : 0), 1, 0); },
  y => { y.ekle(new T.TorusGeometry(.38, .05, 8, 22), AK, 0, 1.08, 0).silindir(.05, .09, .5, AK, 0, .6, -.1, 8).ekle(new T.CylinderGeometry(.1, .1, .12, 12), '#f2c14e', 0, 1.08, 0, PI / 2); for (let i = 0; i < 8; i++) y.kutu(.05, .55, .05, AH, Math.sin(i * PI / 4) * .27, 1.08 + Math.cos(i * PI / 4) * .27, 0, 0, 0, -i * PI / 4); },
  y => { for (const s of [-.42, .42]) y.ekle(new T.TorusGeometry(.3, .035, 6, 20), '#2b2f38', s, .8, 0); y.kutu(.55, .05, .05, '#d8392f', 0, .98, 0, 0, 0, .15).kutu(.5, .05, .05, '#d8392f', -.1, .87, 0, 0, 0, -.5).kutu(.05, .45, .05, '#d8392f', .36, .98, 0, 0, 0, .2).kutu(.07, .05, .4, '#3b2a20', .3, 1.2, 0).kutu(.22, .06, .12, '#3b2a20', -.25, 1.15, 0); },
  y => y.silindir(.22, .26, .08, '#2b2f38', 0, .51, 0, 12).kutu(.08, .55, .1, '#f2c14e', -.14, .8, 0, 0, 0, .1).silindir(.07, .07, .5, '#f2c14e', .02, 1.02, 0, 10).kutu(.34, .04, .28, '#2b2f38', .04, .72, 0).silindir(.09, .07, .1, '#2b2f38', .02, 1.3, 0, 10),
  y => { for (const a of [0, 2.1, 4.2]) y.ekle(new T.CylinderGeometry(.03, .03, .75, 6), AK, Math.cos(a) * .18, .8, Math.sin(a) * .18, Math.sin(a) * .35, 0, -Math.cos(a) * .35); y.ekle(new T.CylinderGeometry(.09, .13, .95, 12), '#d9a441', 0, 1.28, .05, 1.1, .4, 0).ekle(new T.CylinderGeometry(.15, .15, .1, 12), '#b98a2f', .17, 1.5, .43, 1.1, .4, 0); }
];
const AYI = y => y.kure(.26, '#b98a52', 0, .72, 0, 1.1, 2).kure(.2, '#c99a63', 0, 1.08, 0, 1, 2).kure(.07, '#b98a52', -.15, 1.24, 0, 1, 1).kure(.07, '#b98a52', .15, 1.24, 0, 1, 1).kure(.03, '#2a2224', -.07, 1.12, .18).kure(.03, '#2a2224', .07, 1.12, .18).kure(.05, '#f2d9b8', 0, 1.04, .19, .8, 1), BAVUL = y => y.kutu(.85, .55, .32, '#7a4a2e', 0, .75, 0).kutu(.28, .1, .08, '#3b2a20', 0, 1.07, 0).kutu(.06, .57, .34, '#f2c14e', -.25, .75, 0).kutu(.06, .57, .34, '#f2c14e', .25, .75, 0);
const gir0 = W.icGir;
W.icGir = function (id, sim) {
  gir0.call(this, id, sim); const I = this.ic; if (!I) return; I.nesne = []; I.cocuk = {}; const ev = Y[id].ev; if (ev === undefined) return;
  const d = sim.d, otur = d.kisi.filter(p => p.ev === id && !p.gitti), y = new Yapi(), A = -3.7, N = (x, yy, z, tip, i) => I.nesne.push({ x, y: yy, z, tip, i }), ekle = (x, z, ry, f) => { const q = new Yapi(); kaide(q); f(q); const c = Math.cos(ry), n = Math.sin(ry); for (let i = 0; i < q.p.length; i += 3) y.p.push(x + q.p[i] * c + q.p[i + 2] * n, q.p[i + 1], z - q.p[i] * n + q.p[i + 2] * c); for (const k of q.c) y.c.push(k); };
  otur.slice(0, 2).forEach((p, n) => { const x = n ? 1.5 : -1.75, z = 3.05; ekle(x, z, n ? -.3 : .3, p.dogan ? AYI : ESYA[p.i] || BAVUL); N(x, 1.75, z, 'esya', p.i); });
  /* şömine üstü: aile fotoğrafları */
  const foto = (x, r) => y.kutu(.42, .52, .05, '#f2c14e', x, 2.32, A + .78, -.12).kutu(.34, .44, .06, '#fffaf0', x, 2.32, A + .79, -.12).kure(.09, '#e8b993', x, 2.38, A + .82, 1, 1).kutu(.2, .13, .05, r, x, 2.22, A + .81, -.12);
  if (otur.length) { otur.slice(0, 2).forEach((p, n) => foto(1.6 + n * .55, p.g.ust)); d.cocuk.filter(c => sim.cEv(c) === id).slice(0, 2).forEach((c, n) => foto(2.7 + n * .5, c.g.ust)); N(2.2, 2.85, A + .9, 'aile', otur[0].i); N(-4.5, 2.75, .6, 'ani', otur[0].i); }
  /* çocuk köşesi */
  d.cocuk.filter(c => sim.cEv(c) === id).slice(0, 3).forEach((c, n) => { const bb = sim.cYas(c) < 3, x = [-.15, 2.95, .25][n], z = [3, 2.75, A + .75][n], r = c.g.ust;
    if (bb) { y.kutu(1, .1, .75, '#fff6e3', x, .5, z).kutu(.9, .12, .65, r, x, .6, z); for (const a of [-.36, .36]) for (let i = 0; i < 6; i++) y.kutu(.05, .5, .05, '#fff6e3', x - .47 + i * .19, .75, z + a); for (const a of [-.48, .48]) y.kutu(.06, .9, .78, '#fff6e3', x + a, .6, z); } else y.kutu(.85, .3, 1.25, AH, x, .25, z + .1).kutu(.78, .18, 1.15, '#fffaf0', x, .46, z + .1).kutu(.8, .12, .7, r, x, .53, z + .35).kutu(.9, .8, .1, AH, x, .5, z - .5);
    const m = cocukModel(c); m.scale.setScalar(olcek(sim.cYas(c))); I.s.add(m); I.cocuk[c.id] = m; m.userData.yatak = [x, z, bb]; m.position.set(-.3, 0, 1.6); });
  if (Object.keys(I.cocuk).length) { [['#d94a3d', 0], ['#f2b632', .32], ['#3f8f8a', .15]].forEach(([r, a], n) => y.kutu(.26, .26, .26, r, -.9 + a, n === 2 ? .45 : .19, 1.35, 0, n * .4)); y.kure(.2, '#e8795a', .5, .24, 1.5, 1, 2); }
  const m = y.ag(MAT2); if (y.p.length) I.s.add(m);
};
const icz0 = W.icCiz;
const evImza = (sim, id) => sim.d.kisi.filter(p => p.ev === id && !p.gitti).map(p => p.i).join() + '|' + sim.d.cocuk.filter(c => sim.cEv(c) === id).map(c => c.id + (sim.cYas(c) < 3 ? 'b' : '')).join();
W.icCiz = function (sim, dt, ...a) {
  if (Y[this.ic.id].ev !== undefined) { const e = this.ic, im = evImza(sim, e.id); if (e.evI === undefined) e.evI = im; else if (e.evI !== im) { this.icGir(e.id, sim); if (!this.ic) return; for (const k of ['a', 'ha', 'p', 'hp', 'z', 'hz']) this.ic[k] = e[k]; this.ic.evI = im; } }
  const I = this.ic, z = this.zaman; for (const c of sim.d.cocuk) { const m = I.cocuk && I.cocuk[c.id]; if (!m) continue; const k = sim.cKonum(c), u = m.userData; m.visible = !k.a && k.yer === I.id; if (!m.visible) { u.yat = 0; continue; }
    if (k.uyu || u.yatak[2]) { u.yat = 1; m.rotation.set(-PI / 2, 0, 0); if (u.yatak[2]) m.rotation.z = PI / 2; m.position.set(u.yatak[0] + (u.yatak[2] ? .42 : 0), u.yatak[2] ? .78 : .72, u.yatak[1] + (u.yatak[2] ? 0 : .7)); u.bacak.concat(u.kol).forEach((q, i) => { q.rotation.x = u.yatak[2] && !k.uyu ? Math.sin(z * 5 + i * 2) * .5 : 0; }); } else { if (u.yat) { u.yat = 0; m.rotation.set(0, 0, 0); m.position.y = 0; } const t = Math.floor(z / 4 + c.id) % 3; adim(m, [-1.4, .5, -.3][t], [1.5, 1.7, 1.2][t], dt, 1.5, t === 1); } }
  icz0.call(this, sim, dt, ...a);
};
W.nesneEkran = function (n) { return this.ekran(n.x, n.y, n.z); };
})();
