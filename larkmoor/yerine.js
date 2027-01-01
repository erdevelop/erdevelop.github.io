/* Larkmoor: birinin yerine geçmek. Kişinin normalde yapacağı hesaplanır, kararı oyuncu verir */
(function (G) {
'use strict';
const LM = G.LM || require('./rutin.js'), ek = LM.ek, Y = LM.YER, GUN = 1440, P = LM.Sim.prototype;
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), UZUN = 1e12, KUCUK = ['sohbet', 'saka', 'soguk', 'sevgi', 'arabul', 'iade', 'ortak'];
/* canli: ekran açık ve oyuncu seçebiliyor. Kapalıyken kişi kendi bildiği gibi yaşar */
const ben = s => s.d.ben, benMi = (s, p) => s.canli && s.d.ben && s.d.ben.i === p.i;
Object.defineProperty(P, 'benKisi', { get() { return this.d.ben ? this.d.kisi[this.d.ben.i] : null; } });

P.gec = function (i) {
  const p = this.d.kisi[i]; if (!p || p.gitti || this.d.ben) return null;
  this.d.ben = { i, bas: this.d.t, ev0: this.d.evNo, sec: 0, uy: 0, sap: 0, not: [] }; this.canli = true; this.d.sayac.ben = (this.d.sayac.ben || 0) + 1; this.benNormal();
  if (!p.yol && !p.kon && !p.fis && p.ey.tip !== 'uyu') this.d.ben.sec = 1; return true;
};
P.birak = function () {
  const b = ben(this), p = this.benKisi; if (!b) return null; if (b.soru) this.cevap('normal'); this.canli = false;
  if (p.ey.tip === 'bekle') this.uygula(p); if (p.ey.son >= UZUN && !p.yol) p.ey.son = this.d.t; this.d.ben = null; return b;
};
/* oyuncudan bir cevap bekleniyor mu */
P.sorar = function () { const b = ben(this), p = this.benKisi; return !!b && !!this.canli && (!!b.soru || !!b.sec || p.ey.tip === 'bekle' && !p.kon && !p.yol); };

/* ---------- karar anı: normalde ne yapacağını bul, ama yapma ---------- */
const karar0 = P.karar;
P.karar = function (p) {
  if (!benMi(this, p)) return karar0.call(this, p);
  const b = ben(this), R = this.duzen(p), gun = R.gunce.slice(), sg = p.sirGun;
  if (b.sira) { const o = b.sira; b.sira = null; return this.benYap(o); }
  karar0.call(this, p);
  b.plan = { t: this.d.t, ey: p.ey, yol: p.yol, akil: p.akil, sg: p.sirGun }; R.gunce = gun; p.sirGun = sg; p.yol = null;
  if (b.son && ['calis', 'uyu'].includes(b.son) && p.ey.tip === b.son) return this.uygula(p);
  p.ey = { tip: 'bekle', neden: 'Ne yapacağını düşünüyor', sure: 0, son: UZUN };
};
P.uygula = function (p) {
  const b = ben(this), c = b.plan; if (!c) { p.ey.son = this.d.t; p.ey.tip = 'evde'; return; } const f = this.d.t - c.t;
  p.ey = c.ey; if (p.ey.son < UZUN) p.ey.son += f; if (p.ey.hed) p.ey.hed += f; p.yol = c.yol; p.akil = c.akil; p.sirGun = c.sg; b.plan = null; b.sec = 0; this.gunceYaz(p);
};
P.benNormalSec = function () { const b = ben(this), p = this.benKisi; if (!b.plan || p.ey.tip !== 'bekle') return null; b.uy++; b.son = b.plan.ey.tip; this.uygula(p); return true; };

const kt0 = P.kisiTik;
P.kisiTik = function (p) {
  const b = ben(this); if (b && b.i === p.i) {
    if (!this.canli && p.ey.tip === 'bekle' && !p.kon) this.uygula(p);
    if (this.canli && p.tok < 6 && p.ey.tip !== 'uyu') p.nes = kis(p.nes - .06, 0, 100);
    if (this.canli && p.en < 1.5 && p.ey.tip !== 'uyu' && !p.yol && !p.kon && !p.fis) { b.not.push(`${p.ad} ayakta duramıyor, eve gidip yattı.`); p.en = 2; this.benYap({ tip: 'uyu' }); }
  }
  kt0.call(this, p);
};
const ft0 = P.fisTik; P.fisTik = function (p) { this.dog = 1; try { return ft0.call(this, p); } finally { this.dog = 0; } };
const tik0 = P.tik;
P.tik = function () {
  const b = ben(this); if (b && b.soru && !this.canli) this.cevap('normal'); tik0.call(this); if (!b || !this.d.ben) return; this.benTik(b);
};
P.benTik = function (b) {
  const d = this.d, p = this.benKisi, dk = d.t % GUN;
  if (p.gitti) { d.ben = null; this.canli = false; this.benBitti = { b, ad: p.ad }; return; }
  for (let k = d.ev.length - 1; k >= 0 && d.ev[k].id >= (b.gor || b.ev0); k--) if (d.ev[k].kim.includes(b.i) && d.ev[k].tip !== 'vefat') d.bilinen[d.ev[k].id] = 1; b.gor = d.evNo;
  if (this.canli && p.ey.tip === 'sir' && !p.yol && p.sir && !d.cozulen[p.i]) { const k = this.gozle(p.i); if (k !== null) b.not.push(`${ek(p.ad, 'in')} sırrına dair yeni bir ipucu yakaladın.`); }
  if (this.canli && dk === 312) this.benNormal();
  if (dk === 20 * 60 + 50 && p.benG === this.gun) this.isAksadi(p);
};
/* oyuncu işe gitmezse patronu ya da müşterisi fark eder */
P.isAksadi = function (p) {
  const d = this.d, k = p.is; if (!k || !LM.mesai(p, this.gun) || this.hastaMi(p) || !d.yer[k].acik || p.calisma > 60 || k === 'han') { if (p.calisma > 60) p.kacti = 0; return; }
  const sh = d.yer[k].sahip, sen = { t: 'sen', m: `O gün ${ek(p.ad, 'in')} yerinde sen vardın.` };
  if (sh === p.i || sh == null) { if (Y[k].dukkan) d.yer[k].un = Math.max(5, d.yer[k].un - 7); this.olay('kapali', [p.i], Y[k].dukkan ? `${LM.bb(Y[k].in)} kapısı bütün gün kapalı kaldı.` : `${p.ad} bugün işe uğramadı.`, { onem: 3, yer: k, neden: [sen], bas: Y[k].dukkan ? 'Camda not bile yok' : 'Boş kalan masa' }); return; }
  p.kacti = (p.kacti || 0) + 1; this.af(sh, p.i, -14);
  if (p.kacti < 2) { this.olay('kapali', [p.i, sh], `${p.ad} bütün gün işe gitmedi. ${this.ad(sh)} bir daha olmasın dedi.`, { onem: 3, yer: k, neden: [sen], bas: 'Beklenen çırak gelmedi' }); return; }
  p.kacti = 0; p.is = null; p.rol = 'işsiz'; const e = this.olay('kovul', [p.i, sh], `${this.ad(sh)}, günlerdir işe gelmeyen ${ek(p.ad, 'i')} kovdu.`, { onem: 4, yer: k, neden: [sen], bas: `${p.ad} işini kaybetti` }); this.uz(p.i, e, 35);
};

/* ---------- oyuncunun seçtiği iş ---------- */
const SURE = { ye: 30, evde: 50, temizlik: 55, market: 22, pazar: 35, gez: 45, hayal: 80, bakim: 35, senlik: 60, isara: 50, alisveris: 25, hazirlan: 22, islem: 25, muayene: 45, ders: 100, cocukla: 50 };
P.benYap = function (o) {
  const d = this.d, b = ben(this), p = this.benKisi, s = this.saat; if (!b || b.soru) return null; const pl = b.plan, yer = o.yer || p.ev;
  b.sec = 0; const sen = { t: 'sen', m: `${ek(p.ad, 'in')} yerindeydin, bunu sen seçtin.` };
  if (p.kon) { const q = d.kisi[p.kon.k]; if (q.kon && q.kon.k === p.i) q.kon = null; p.kon = null; p.sonKon = d.t; }
  p.fis = null;
  if (p.yol) { /* en yakın köşeye varınca yeni işe başlar */ const a = p.yol; b.sira = o; if (a.kalan > a.top / 2) p.yol = { a: a.b, b: a.a, top: a.top, kalan: Math.max(1, a.top - a.kalan) }; p.ey = { tip: 'gez', neden: 'Fikrini değiştirdi', sure: 0, son: UZUN }; b.plan = null; return true; }
  const ayni = pl && pl.ey.tip === o.tip && (pl.yol ? pl.yol.b : p.yer) === yer; if (ayni) b.uy++; else { b.sap++; if (pl) p.benG = this.gun; } b.plan = null; b.son = o.tip;
  const N = 'Bunu sen seçtin'; p.akil = [{ n: N, tip: 'ben', y: 100, s: true }];
  if (o.tip === 'konus' || o.tip === 'cal' || o.tip === 'istifa') {
    p.fis = { tip: o.tip === 'konus' ? o.ne : o.tip, k: o.tip === 'konus' ? o.k : null, yer: o.yer || null, soz: N, t: d.t, sen, ben: 1 }; p.ey = { tip: 'gez', neden: N, sure: 1, son: UZUN }; if (o.tip === 'konus') p.ey.k = o.k; return true;
  }
  let sure = SURE[o.tip] || 45; const M = LM.mesai(p, this.gun), R = this.duzen(p);
  if (o.tip === 'calis' && M) sure = Math.max(20, Math.round((s < 11.7 && M[1] > 13 ? 12.1 - s : M[1] - s) * 60)); if (o.tip === 'uyu') { const g = s >= 20 || s < R.kal - .5; sure = g ? Math.max(30, Math.round((R.kal + (s >= 20 ? 24 : 0) - s) * 60)) : 90; } if (o.tip === 'alis') sure = LM.ALIS[o.al].sure;
  const x = {}; if (o.al) { x.al = o.al; const z = R.al.find(v => v.a === o.al); if (z && z.k != null) x.k = z.k; } if (o.hk != null) x.hk = o.hk; for (const z of ['ism', 'coc', 'nas', 'lis']) if (o[z] !== undefined) x[z] = o[z];
  this.yuru(p, yer, o.tip, N, sure, x); return true;
};
P.benSecenek = function () {
  const d = this.d, p = this.benKisi, s = this.saat, g = this.gun, M = LM.mesai(p, g), H = this.evHal(p.ev), R = this.duzen(p), firt = d.hava === 'firtina', l = [], e = (a, m, o) => l.push({ a, m, o });
  for (const x of R.al) { const a = LM.ALIS[x.a]; if (LM.alisGunu(x.a, g) && x.son !== g && s > a.s - .6 && s < a.s + 1.5 && d.yer[a.yer] ? d.yer[a.yer].acik !== false : LM.alisGunu(x.a, g) && x.son !== g && s > a.s - .6 && s < a.s + 1.5) e(a.ad, x.k != null ? `${this.ad(x.k)} bekliyor` : 'Alışkanlığı', { tip: 'alis', yer: a.yer, al: x.a }); }
  if (p.is && M && s >= M[0] - 1 && s < M[1] - .3 && d.yer[p.is].acik !== false) e(p.yer === p.is ? 'Çalış' : 'İşe git', LM.bb(Y[p.is].de), { tip: 'calis', yer: p.is });
  if (!p.is && s >= 8 && s < 18) { const k = this.benIs(); if (k) e('İş ara', LM.bb(Y[k].de), { tip: 'isara', yer: k }); }
  if (d.senlik && d.t >= d.senlik.bas && !firt) e('Şenliğe katıl', 'Meydanda', { tip: 'senlik', yer: 'meydan' });
  e('Evde ye', H.dolap < 1 ? 'Dolap bomboş' : 'Ucuz ve sakin', { tip: 'ye', yer: p.ev });
  if (s > 6 && s < 23) for (const k of ['kafe', 'firin', 'han']) if (d.yer[k].acik && p.para >= Y[k].fiyat && !(k === 'han' && s < 11) && !(k === 'firin' && s > 18)) e(`${LM.bb(Y[k].de)} ye`, Y[k].fiyat + ' altın', { tip: 'ye', yer: k });
  if (p.hayal && !p.hayal.bitti) { const h = LM.HAYAL[p.hayal.tip]; if (!(firt && Y[h.yer].acik)) e('Hayalin için çalış', h.ad, { tip: 'hayal', yer: h.yer }); }
  e(s >= 20 || s < 5 ? 'Uyu' : 'Biraz uzan', p.en < 35 ? 'Çok yorgun' : 'Evinde', { tip: 'uyu', yer: p.ev }); e('Evde dinlen', '', { tip: 'evde', yer: p.ev });
  if (H.kir > 22) e('Evi temizle', H.kir > 60 ? 'Ev çok dağınık' : '', { tip: 'temizlik', yer: p.ev });
  if (s > 8 && s < 19.5 && p.para > 12) { if (g % 7 === 6 && s >= 9 && s < 13.5 && !firt) e('Pazara çık', 'Meydanda', { tip: 'pazar', yer: 'meydan' }); else if (d.yer.bakkal.acik) e('Evin eksiklerini al', 'Bakkaldan', { tip: 'market', yer: 'bakkal' }); }
  for (const q of this.burada) if (q !== p && this.hastaMi(q) && !q.ha.bak) e(`${ek(q.ad, 'e')} çorba götür`, 'Hasta yatıyor', { tip: 'bakim', yer: q.ev, hk: q.i });
  return l;
};
P.benIs = function () { const d = this.d, p = this.benKisi; return Object.keys(Y).filter(k => Y[k].dukkan && d.yer[k].acik && d.yer[k].sahip != null && d.yer[k].sahip !== p.i && !this.kusmu(p.i, d.yer[k].sahip)).sort((a, b) => d.A[d.yer[b].sahip][p.i] - d.A[d.yer[a].sahip][p.i])[0] || null; };
P.benYerler = function () { const f = this.d.hava === 'firtina'; return Object.keys(Y).filter(k => Y[k].ev === undefined && !(f && Y[k].acik)); };
P.benKasa = function () { return Object.keys(Y).filter(k => Y[k].dukkan && this.d.yer[k].acik); };

/* ---------- konuşma: söz sırası oyuncuda ---------- */
LM.SOZ = { sohbet: q => 'Sohbet et', saka: q => 'Şaka yap', dert: q => 'Derdini anlat', sevgi: q => 'Sarıl', flort: q => 'Kur yap', ilan: q => 'Aşkını söyle', evlen: q => 'Evlenme teklif et', cocuk: q => 'Çocuk isteğini aç', ozur: q => 'Özür dile', borc: q => '50 altın borç iste', sirac: q => 'Sırrını anlat', tartis: q => 'Kavga et', ayril: q => 'Ayrıl', soylenti: q => 'Duyduğun dedikoduyu anlat', yuzles: q => 'Hesap sor', soguk: q => 'Soğuk davran', iade: q => 'Borcunu öde', arabul: q => 'Barışmasını iste', ortak: q => 'Yanında iş iste' };
const fk0 = P.fisKim;
P.fisKim = function (i, tip) {
  const p = this.d.kisi[i], l = () => this.burada.filter(q => q !== p);
  if (tip === 'saka' || tip === 'soguk') return l(); if (tip === 'dert') return p.dert && p.dert.g > 8 ? l() : []; if (tip === 'sevgi') return l().filter(q => q.i === p.es); if (tip === 'borc') return p.para < 90 && !p.borc ? l().filter(q => q.para > 90 && !this.kusmu(i, q.i)) : []; if (tip === 'iade') return p.borc && p.para > p.borc.n ? l().filter(q => q.i === p.borc.k) : [];
  return fk0.call(this, i, tip);
};
P.benSoz = function (k) { const i = ben(this).i, q = this.d.kisi[k], kus = this.kusmu(i, k); return ['sohbet', 'saka', 'sevgi', 'dert', 'ozur', 'flort', 'ilan', 'evlen', 'cocuk', 'iade', 'borc', 'sirac', 'tartis', 'ayril'].filter(t => !(kus && !['ozur', 'tartis'].includes(t)) && !(t === 'flort' && this.d.kisi[i].es === k) && this.fisKim(i, t).includes(q)); };
/* karşı taraf başlattıysa verilebilecek cevaplar: [anahtar, yazı] */
const CEVAP = {
  flort: [['evet', 'Karşılık ver'], ['hayir', 'Konuyu değiştir']], ilan: [['evet', '"Ben de" de'], ['hayir', 'Kırmadan reddet']], evlen: [['evet', 'Kabul et'], ['hayir', '"Daha erken" de']], cocuk: [['evet', 'Sen de iste'], ['hayir', 'Sus']],
  ozur: [['evet', 'Affet'], ['hayir', 'Arkanı dön']], tartis: [['evet', 'Karşılık ver'], ['hayir', 'Alttan al']], yuzles: [['evet', 'Kabul edip özür dile'], ['hayir', 'Sen de bağır']], borc: [['evet', '50 altın ver'], ['hayir', 'Verme']], soylenti: [['evet', 'Dinle'], ['hayir', 'Sustur']]
};
LM.CEVAP = CEVAP; LM.BASLA = { flort: 'sana kur yapıyor', ilan: 'sana aşkını söylüyor', evlen: 'sana evlenme teklif ediyor', cocuk: 'çocuk istediğini söylüyor', ozur: 'senden özür diliyor', tartis: 'sana çatıyor', yuzles: 'senden hesap soruyor', borc: 'senden 50 altın borç istiyor', soylenti: 'sana bir dedikodu anlatmak istiyor' };
P.dogal = function (t, a, b, x) { const d = this.d, A = d.A[b.i][a.i], L = d.L[b.i][a.i];
  return { flort: () => A + L * .6 + b.huy[4] * 25 - (b.es != null ? 55 * b.huy[2] + 15 : 0) > 25, ilan: () => b.es == null && L + A * .35 > 45, evlen: () => L > 52, cocuk: () => L > 30, ozur: () => .35 + b.huy[6] * .35 + (100 + A) / 300 > .5, tartis: () => true, yuzles: () => b.huy[2] > .5, borc: () => true, soylenti: () => true }[t]() ? 'evet' : 'hayir'; };
for (const t of Object.keys(LM.SOZ)) {
  const f0 = P['k_' + t]; if (!f0) continue;
  P['k_' + t] = function (a, b, x) {
    const B = ben(this), ic = !this.dog && this.canli && B && !B.soru && a.kon && b.kon && a.kon.k === b.i; if (!ic || a.i !== B.i && b.i !== B.i) return f0.call(this, a, b, x);
    const bas = a.i === B.i, git = bas && a.ey.k === b.i; if (bas ? KUCUK.includes(t) && !git : !CEVAP[t]) return f0.call(this, a, b, x);
    const kx = x && x.huy ? x.i : undefined; B.soru = { k: bas ? b.i : a.i, bas: bas ? 1 : 0, tip: t, x: kx === undefined ? x : undefined, kx, nat: bas ? t : this.dogal(t, a, b, x) }; this._x = this.d.ortak ? null : x; if (this.d.ortak && B.soru.x) B.soru.x = JSON.parse(JSON.stringify(x)); B.soru.t = this.d.t; a.kon.son = b.kon.son = UZUN; this.sonEv = null;
  };
  P['k_' + t].as = f0;
}
/* soru ekranı için seçenekler */
P.benSoru = function () {
  const q = ben(this).soru, p = this.benKisi, o = this.d.kisi[q.k]; if (!q.bas) return CEVAP[q.tip].filter(([k]) => !(k === 'evet' && (q.tip === 'ilan' && p.es != null || q.tip === 'borc' && p.para < 50))).map(([k, a]) => ({ k, a }));
  return [q.tip].concat(this.benSoz(q.k).filter(t => t !== q.tip), q.tip === 'soguk' ? [] : ['soguk']).map(t => ({ k: t, a: LM.SOZ[t](o) }));
};
P.cevap = function (c) {
  const d = this.d, B = ben(this), q = B.soru, p = this.benKisi, o = d.kisi[q.k]; if (!q) return null; if (c === 'normal') c = q.nat; B.soru = null; let t = q.tip; const a = q.bas ? p : o, b = q.bas ? o : p, x = this._x && d.kisi.includes(a) && (q.x !== undefined || q.kx !== undefined) ? this._x : q.kx !== undefined ? d.kisi[q.kx] : q.x; this._x = null;
  const ayni = c === q.nat, r0 = Object.prototype.hasOwnProperty.call(this, 'r') ? this.r : null, zor0 = this.zor; if (ayni) B.uy++; else { B.sap++; this.zor = { t: 'sen', m: `${ek(p.ad, 'in')} yerindeydin, bunu sen seçtin.` }; }
  const calis = (t, x) => P['k_' + t].as.call(this, a, b, x), L = d.L, A = d.A, i = a.i, j = b.i; this.sonEv = null;
  /* verilen cevap tutsun diye duygular bir anlığına ayarlanır, sonra yalnız farkı kalır */
  const ile = (l, af, r, f) => { const l0 = L[j][i], a0 = A[j][i]; if (l != null) L[j][i] = l; if (af != null) A[j][i] = af; const l1 = L[j][i], a1 = A[j][i]; this.r = () => r; try { f(); } finally { if (r0) this.r = r0; else delete this.r; } if (l != null) L[j][i] = kis(l0 + L[j][i] - l1, 0, 100); if (af != null) A[j][i] = kis(a0 + A[j][i] - a1, -100, 100); };
  try {
    if (q.bas) { t = c; if (c !== q.tip && c === 'ozur' && !this.kusmu(i, j)) { this.af(j, i, 16); this.af(i, j, 8); t = 'dert'; } else { if (this.oyaSor && this.oyaSor(a, b, c)) { B.cev = { k: q.k, t: c, e: null }; return true; } calis(c, c === q.tip ? x : undefined); } }
    else if (t === 'flort') c === 'evet' ? ile(70, 70, 0, () => calis(t)) : ile(5, -60, .999, () => calis(t));
    else if (t === 'ilan') c === 'evet' && p.es == null ? ile(70, 40, 0, () => calis(t)) : ile(10, -30, .999, () => calis(t));
    else if (t === 'evlen') c === 'evet' ? ile(75, null, .5, () => calis(t)) : ile(30, null, .5, () => calis(t));
    else if (t === 'cocuk') { const l = L[i][j]; if (c === 'evet') L[i][j] = Math.max(l, 25); ile(c === 'evet' ? 60 : 20, null, .5, () => calis(t)); }
    else if (t === 'ozur') c === 'evet' ? ile(null, null, 0, () => calis(t)) : ile(null, -60, .999, () => calis(t));
    else if (t === 'tartis') { if (c === 'evet') calis(t); else { t = 'soguk'; this.af(i, j, 5); p.nes = kis(p.nes - 3, 0, 100); this.sonEv = this.olay('alttan', [j, i], `${a.ad} bağırdı, ${b.ad} alttan aldı.`, { onem: 1, ozel: 1, yer: a.yer, neden: [this.huyN(i, 3)] }); } }
    else if (t === 'yuzles') { if (c === 'evet' && !x.yalan && !x.kisk) { x.bitti = 1; this.af(i, j, 6); t = 'ozur'; this.sonEv = this.olay('itirafk', [j, i], `${b.ad} söylediklerini kabul edip ${ek(a.ad, 'den')} özür diledi.`, { onem: 2, ozel: 1, yer: a.yer, neden: [x.e] }); } else if (c === 'evet') { x.bitti = 1; this.af(i, j, 14); t = 'ozur'; this.sonEv = this.olay('asilsiz', [i, j], `${a.ad} hesap sormaya geldi, ${b.ad} sakince konuştu. Öfkesi dindi.`, { onem: 2, ozel: 1, yer: a.yer, neden: [x.e] }); } else ile(null, null, .999, () => calis(t, x)); }
    else if (t === 'borc') { if (c === 'evet') calis(t); else { t = 'soguk'; this.af(i, j, -8); this.sonEv = this.olay('borcred', [i, j], `${a.ad} ${ek(b.ad, 'den')} borç istedi, eli boş döndü.`, { onem: 1, ozel: 1, yer: a.yer }); } }
    else if (t === 'soylenti') { if (c === 'evet') calis(t, x); else { t = 'soguk'; x.yay = 1; this.af(i, j, -3); const ko = d.kisi[x.k]; this.sonEv = this.olay('sustur', [j, i], `${b.ad}, ${ek(ko.ad, 'in')} arkasından konuşan ${ek(a.ad, 'i')} susturdu.`, { onem: 2, ozel: 1, yer: a.yer, neden: [x.e] }); } }
  } finally { this.zor = zor0; }
  const son = d.t + 14 + ((i + j) % 6); for (const [u, v, bb] of [[a, b, 1], [b, a, 0]]) { u.kon = { k: v.i, son, t, e: this.sonEv }; if (bb) u.kon.b = 1; } B.cev = { k: q.k, t, e: this.sonEv }; this.sonEv = null; return true;
};

/* ---------- karışmasaydın: kasabanın kopyasında aynı gün ---------- */
P.benKopya = function (en) {
  const b = ben(this); if (!b) return []; const z = new LM.Sim(JSON.parse(JSON.stringify(this.d.ortak ? { ...this.d, ortak: null } : this.d))), p = z.benKisi, t0 = z.d.t, ev = z.d.evNo, R = z.duzen(p); z.canli = false; R.gunce = [];
  if (p.ey.tip !== 'bekle' && !b.soru) z.gunceYaz(p); for (let n = 0; n < en && !p.gitti; n++) { z.tik(); if (n > 30 && p.ey.tip === 'uyu' && !p.yol && (z.saat > 20.5 || z.saat < 4)) break; }
  return { l: R.gunce.map(x => ({ t: x.t, c: x.c, y: x.y, a: x.a, k: x.k })), e: z.d.ev.filter(e => e.id >= ev && e.kim[0] === p.i && e.onem >= 2 && !['yenialis'].includes(e.tip)).slice(-5).map(e => ({ t: e.t, m: e.metin })), t0 };
};
P.benNormal = function () { const b = ben(this); if (this.d.ortak) { b.bas0 = this.d.t; return; } b.nor = this.benKopya(1380); b.nor.g = this.gun; b.bas0 = this.d.t; };
/* mastarla anlatım: "Fırında çalışmak" */
P.benNe = function (p, x) {
  const c = x.c || x.tip, y = Y[x.y || x.yer || p.ev], evi = (x.y || x.yer || p.ev) === p.ev, de = y.ev === undefined ? y.de : evi ? 'evde' : 'bir evde', e = y.ev === undefined ? y.e : 'bir eve', k = x.k != null ? this.ad(x.k) : x.hk != null ? this.ad(x.hk) : 'biri', al = x.a || x.al;
  return LM.bb({ uyu: 'uyumak', calis: `${de} çalışmak`, ye: `${de} yemek yemek`, hazirlan: 'yüzünü yıkayıp giyinmek', temizlik: 'evi temizlemek', market: 'bakkaldan evin eksiklerini almak', pazar: 'cumartesi pazarını gezmek', evde: 'evde oturmak', surat: 'eve kapanmak', sigin: `${de} fırtınadan saklanmak`, isara: `${e} gidip iş sormak`, alisveris: `${de} alışveriş yapmak`, senlik: 'şenliğe katılmak', gez: `${de} vakit geçirmek`, hayal: `${de} hayali için çalışmak`, sir: 'sana söylemediği bir yere gitmek', ziyaret: `${ek(k, 'i')} görmeye gitmek`, sohbet: `${de} sohbet etmek`, yuzles: `${ek(k, 'den')} hesap sormaya gitmek`, ozur: `${ek(k, 'le')} barışmaya gitmek`, bakim: `${ek(k, 'e')} çorba götürmek`, alis: al ? LM.ALIS[al].ad : '' }[c] || `${de} vakit geçirmek`);
};
P.benPlan = function () { const b = ben(this), c = b && b.plan; return c ? { c: c.ey.tip, y: c.yol ? c.yol.b : this.benKisi.yer, a: c.ey.al, k: c.ey.hk != null ? c.ey.hk : c.ey.k, neden: c.ey.tip === 'sir' ? 'Nedenini sana da söylemiyor' : c.ey.neden } : null; };
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
