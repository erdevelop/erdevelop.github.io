/* Larkmoor: karakterlerin zihni ve kasabanın hayatı. Çizimden bağımsız çalışır. */
(function (G) {
'use strict';
const LM = G.LM || require('./veri.js'), ek = LM.ek, Y = LM.YER;
LM.bb = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const S0 = 360, GUN = 1440;
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const DUKKAN = Object.keys(Y).filter(k => Y[k].dukkan);

class Sim {
  constructor(d) { this.d = d; if (this.derin) this.derin(); }
  static yeni(tohum) {
    const s = new Sim({ v: 1, tohum, rs: tohum >>> 0 || 1, t: S0, kisi: [], yer: {}, A: [], L: [], kus: {}, ev: [], evNo: 1, etki: 6, okuma: 3, arama: 1, bilinen: {}, cozulen: {}, gazete: [], hava: 'gunes', yagis: 0, mektup: [], sayac: {}, gecmis: {} });
    s.kur(); return s;
  }
  /* ---------- rastgele ---------- */
  r() { let t = this.d.rs = (this.d.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  sec(a) { return a[Math.floor(this.r() * a.length)]; }
  ar(a, b) { return a + this.r() * (b - a); }
  kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  agir(l, f) { let t = 0; const w = l.map(x => { const v = Math.max(0, f(x)); t += v; return v; }); let q = this.r() * t; for (let i = 0; i < l.length; i++) { q -= w[i]; if (q <= 0) return l[i]; } return l[l.length - 1]; }
  get gun() { return Math.floor(this.d.t / GUN) + 1; }
  get saat() { return (this.d.t % GUN) / 60; }
  ad(i) { return this.d.kisi[i].ad; }
  get burada() { return this.d.kisi.filter(p => !p.gitti); }
  an(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  kusmu(a, b) { return this.d.kus[this.an(a, b)]; }

  /* ---------- kuruluş ---------- */
  kur() {
    const d = this.d, K = LM.KISI, n = K.length;
    for (const k in Y) d.yer[k] = { id: k, kasa: 0, un: 50, sahip: null, acik: true, hasar: 0, satis: 0 };
    const sirlar = this.kar(Object.keys(LM.SIR)).slice(0, n);
    if (!sirlar.includes('ask')) sirlar[0] = 'ask';
    const hy = Object.keys(LM.HAYAL), hayaller = this.kar(hy.concat(['ask', 'dukkan', 'kitap', 'tekne']));
    K.forEach((k, i) => {
      const huy = k.huy.map(h => kis(h + this.ar(-.15, .15), .05, .98));
      d.kisi.push(this.kisiYap(i, k, huy, 'ev' + i));
      const p = d.kisi[i]; p.is = k.is; if (k.s) { d.yer[k.is].sahip = i; d.yer[k.is].kasa = Math.round(this.ar(120, 320)); }
      p.sir = { tip: sirlar[i], h: null, ip: [0, 0, 0], acik: false, bilen: [], yanlis: 0, seed: this.r() };
      p.hayal = { tip: hayaller[i], il: Math.round(this.ar(5, 30)), bitti: false };
      if (d.yer[k.is].sahip === i && p.hayal.tip === 'dukkan') p.hayal.tip = 'zengin';
    });
    for (let a = 0; a < n; a++) { d.A.push([]); d.L.push([]); for (let b = 0; b < n; b++) { d.A[a].push(a === b ? 0 : Math.round(this.ar(-8, 34))); d.L[a].push(0); } }
    /* evli çift */
    const cift = this.kar([[3, 10], [5, 8], [1, 2], [9, 0], [7, 6], [1, 4], [7, 4], [3, 8]])[0];
    this.evlendir(cift[0], cift[1], true);
    d.L[cift[0]][cift[1]] = this.ar(45, 85); d.L[cift[1]][cift[0]] = this.ar(45, 85); d.A[cift[0]][cift[1]] = d.A[cift[1]][cift[0]] = 50;
    /* sır hedefleri */
    d.kisi.forEach(p => {
      const ta = LM.SIR[p.sir.tip].hedefli; if (!ta) return;
      let ad = d.kisi.filter(q => q.i !== p.i && q.i !== p.es && (ta !== 'sevgi' || this.uygun(p.i, q.i)) && (ta !== 'kan' || (q.cins !== p.cins || this.r() < .5) && Math.abs(q.yas - p.yas) < 18));
      if (!ad.length) ad = d.kisi.filter(q => q.i !== p.i && q.i !== p.es);
      p.sir.h = this.sec(ad).i;
      if (ta === 'sevgi') { d.L[p.i][p.sir.h] = 70; d.A[p.i][p.sir.h] = 55; }
      if (ta === 'kan') { d.A[p.i][p.sir.h] = 45; }
    });
    d.kisi.forEach(p => { if (p.sir.tip === 'borc') p.para = 15; if (p.sir.tip === 'piyango') p.para = 700; });
    /* eski defterler: kasaba başlamadan önce olanlar */
    const serbest = this.kar(d.kisi.map(p => p.i));
    const ciftSec = f => { for (const a of serbest) for (const b of serbest) if (a !== b && d.kisi[a].es !== b && !this.kusmu(a, b) && f(a, b)) return [a, b]; return null; };
    const NE = [
      (a, b) => `${ek(this.ad(a), 'in')} ödünç aldığı parayı ${ek(this.ad(b), 'e')} hiç geri vermediği`,
      (a, b) => `${ek(this.ad(a), 'in')} bir konuşmada ${ek(this.ad(b), 'in')} emeğini kendi işi gibi anlattığı`,
      (a, b) => `${ek(this.ad(a), 'in')} en zor gününde ${ek(this.ad(b), 'i')} yalnız bıraktığı`,
      (a, b) => `${ek(this.ad(a), 'in')} ${ek(this.ad(b), 'in')} köpeğini kaybedip bunu aylarca sakladığı`];
    this.kar(NE).slice(0, 2).forEach(f => {
      const c = ciftSec((a, b) => d.kisi[b].huy[6] + d.kisi[b].huy[5] > .8); if (!c) return;
      const [a, b] = c, eski = this.olay('eski', [a, b], `Yıllar önce olan bir şey: ${f(a, b)} ortaya çıkmış.`, { onem: 2, ozel: 1, t: 0 });
      d.A[a][b] = -35; d.A[b][a] = -60; this.kustur(b, a, [eski]);
    });
    const e = ciftSec((a, b) => this.uygun(a, b) && d.kisi[a].es == null && d.kisi[b].es == null && d.kisi[a].cins === 'e');
    if (e) { const [a, b] = e; d.L[a][b] = 48; d.L[b][a] = 30; d.A[a][b] = 20; d.A[b][a] = -5; this.olay('eski', [a, b], `${this.ad(a)} ile ${this.ad(b)} eskiden sevgiliymiş. Ayrılığı ${this.ad(b)} istemiş.`, { onem: 2, ozel: 1, t: 0 }); }
    d.yer.bos.acik = false; d.yer.bos.kasa = 0;
    d.secim = { gun: 6, baskan: null };
    this.hava(); this.gazeteBas();
  }
  kisiYap(i, k, huy, ev) {
    return { i, ad: k.ad, yas: k.yas, cins: k.c, rol: k.rol, huy, g: k.g, ev, is: null, para: Math.round(this.ar(60, 220)), en: 95, tok: 60, sos: this.ar(40, 80), nes: this.ar(45, 80), es: null, evli: false, bag: 0, yer: ev, nok: 0, ey: { tip: 'uyu', son: S0 + Math.round(this.ar(5, 70)) }, yol: null, kon: null, dert: null, ani: [], inanc: [], gunluk: [], akil: [], suphe: 0, sonKon: 0, calisma: 0, misafir: null, gitti: false, sir: null, hayal: null, okundu: 0 };
  }
  uygun(a, b) { const p = this.d.kisi[a], q = this.d.kisi[b]; return p.cins !== q.cins && Math.abs(p.yas - q.yas) <= 16 && !this.kan(a, b); }
  kan(a, b) { const s = this.d.kisi[a].sir, q = this.d.kisi[b].sir; return (s && s.tip === 'kardes' && s.h === b) || (q && q.tip === 'kardes' && q.h === a); }
  evlendir(a, b, ilk) { const d = this.d, p = d.kisi[a], q = d.kisi[b]; p.es = b; q.es = a; p.evli = q.evli = true; p.bag = q.bag = ilk ? -60 : this.gun; q.eskiEv = q.ev; q.ev = p.ev; if (ilk) { q.yer = p.ev; } }

  /* ---------- olaylar ---------- */
  olay(tip, kim, metin, o = {}) {
    const d = this.d, e = { id: d.evNo++, t: o.t !== undefined ? o.t : d.t, tip, kim, metin, onem: o.onem || 1, ozel: o.ozel || 0, neden: (this.zor ? [this.zor] : []).concat(o.neden || []).filter(Boolean), yer: o.yer, bas: o.bas };
    d.ev.push(e); if (!e.ozel) d.bilinen[e.id] = 1;
    kim.forEach((i, k) => { const p = d.kisi[i]; if (p && o.ani !== 0) { p.ani.push({ e: e.id, t: e.t }); if (p.ani.length > 24) p.ani.shift(); } });
    if (d.ev.length > 520) this.buda();
    return e.id;
  }
  buda() {
    const d = this.d, gerek = {}, sinir = d.t - 6 * GUN;
    const kal = d.ev.filter(e => e.t > sinir || e.onem >= 3 || e.t === 0);
    kal.forEach(e => e.neden.forEach(n => { if (typeof n === 'number') gerek[n] = 1; }));
    let l = d.ev.filter(e => e.t > sinir || e.onem >= 3 || e.t === 0 || gerek[e.id]);
    if (l.length > 480) l = l.filter(e => e.t === 0 || e.t > d.t - 40 * GUN || e.onem >= 4);
    d.ev = l; const v = {}; l.forEach(e => v[e.id] = 1);
    for (const k in d.bilinen) if (!v[k]) delete d.bilinen[k];
    d.kisi.forEach(p => { p.ani = p.ani.filter(a => v[a.e]); });
  }
  bul(id) { return this.d.ev.find(e => e.id === id); }
  sonOlay(a, b, tips, gun = 12) { const d = this.d; for (let i = d.ev.length - 1; i >= 0; i--) { const e = d.ev[i]; if (e.t && d.t - e.t > gun * GUN) break; if (tips.includes(e.tip) && e.kim.includes(a) && (b == null || e.kim.includes(b))) return e.id; } return null; }
  uz(i, e, g) { const p = this.d.kisi[i]; if (!p.dert || p.dert.g < g) p.dert = { e, g }; p.nes = kis(p.nes - g * .5, 0, 100); }
  huyN(i, h, ters) { return { t: 'huy', k: i, m: `${this.ad(i)} ${ters ? LM.HUYTERS[h] : LM.HUYAD[h]} biri.` }; }
  sirN(i) { return { t: 'sir', k: i }; }
  af(a, b, n) { const A = this.d.A; A[a][b] = kis(A[a][b] + n, -100, 100); }
  lo(a, b, n) { const L = this.d.L; L[a][b] = kis(L[a][b] + n, 0, 100); }
  kustur(a, b, neden) {
    const d = this.d, k = this.an(a, b); if (d.kus[k]) return d.kus[k];
    const id = this.olay('kus', [a, b], `${this.ad(a)} ile ${this.ad(b)} ${(['karşılaşınca yolunu değiştiriyor', 'birbirine selam vermiyor', 'aynı sokaktan yürümüyor', 'aynı odada bile göz göze gelmiyor'])[(a * 5 + b * 3 + this.gun) % 4]}.`, { onem: 3, neden, bas: `${ek(this.ad(a), 'le')} ${this.ad(b)} konuşmuyor` });
    d.kus[k] = id; d.A[a][b] = Math.min(d.A[a][b], -45); d.A[b][a] = Math.min(d.A[b][a], -30); return id;
  }
  baris(a, b, neden, m) { const d = this.d; delete d.kus[this.an(a, b)]; d.A[a][b] = Math.max(d.A[a][b], 22); d.A[b][a] = Math.max(d.A[b][a], 22); d.kisi[a].nes = kis(d.kisi[a].nes + 15, 0, 100); d.kisi[b].nes = kis(d.kisi[b].nes + 15, 0, 100); return this.olay('baris', [a, b], m || `${this.ad(a)} ile ${this.ad(b)} barıştı.`, { onem: 3, neden, bas: 'Küslük bitti' }); }

  /* ---------- zaman ---------- */
  tik() {
    const d = this.d; d.t++;
    const dk = d.t % GUN;
    for (const p of d.kisi) { if (!p.gitti) this.kisiTik(p); }
    if (d.t % 4 === 0) this.karsilas();
    if (d.t % 30 === 0) this.posta();
    if (dk === 21 * 60) this.hesap();
    if (dk === 22 * 60 + 30) this.gunlukYaz();
    if (dk === 5 * 60) this.geceSonu();
    if (dk === 9 * 60) this.vapur();
    if (dk === 11 * 60 + 20 && this.r() < .8) this.gununOlayi();
    if (dk === 18 * 60 && d.secim.gun === this.gun) this.secimYap();
    if (d.yagis > 0 && --d.yagis === 0) { if (d.hava === 'firtina') this.firtinaBitti(); d.hava = 'bulut'; }
    if (d.senlik && d.t > d.senlik.son) { d.senlik = null; }
  }
  ilerle(n) { for (let i = 0; i < n; i++) this.tik(); }

  kisiTik(p) {
    const uy = p.ey.tip === 'uyu' && !p.yol;
    p.en = kis(p.en + (uy ? .2 : -.075), 0, 100); p.tok = kis(p.tok - (uy ? .03 : .11), 0, 100);
    if (!uy) { p.sos = kis(p.sos - .05 * (.5 + p.huy[0]), 0, 100); p.nes = kis(p.nes + (46 - p.nes) * .0016, 0, 100); }
    if (p.kon) { if (this.d.t >= p.kon.son) { const q = this.d.kisi[p.kon.k]; p.kon = null; p.sonKon = this.d.t; if (p.ey.son < this.d.t + 5) p.ey.son = this.d.t + Math.round(this.ar(2, 12)); if (q && q.kon && q.kon.k === p.i) q.kon = null; } return; }
    if (p.fis && !p.yol) { this.fisTik(p); return; }
    if (p.yol) { if (--p.yol.kalan <= 0) { p.yer = p.yol.b; p.yol = null; p.nok = this.bosNokta(p); p.ey.son = this.d.t + p.ey.sure; if (p.ey.hed) p.ey.son = Math.min(p.ey.son, Math.max(this.d.t + 8, p.ey.hed)); } return; }
    const e = p.ey.tip;
    if (e === 'calis') { p.calisma += this.gun % 7 === 6 ? 1.7 : 1; p.nes = kis(p.nes - .01, 0, 100); }
    else if (e === 'gez' || e === 'senlik') p.nes = kis(p.nes + .05, 0, 100);
    else if (e === 'hayal') { p.nes = kis(p.nes + .05, 0, 100); }
    if (this.d.t >= p.ey.son) { this.bitir(p); this.karar(p); }
  }
  bosNokta(p) { const dolu = {}; for (const q of this.d.kisi) if (q !== p && !q.gitti && q.yer === p.yer && !q.yol) dolu[q.nok] = 1; let i = 0; while (dolu[i]) i++; return i; }
  bitir(p) {
    const d = this.d, e = p.ey;
    if (e.tip === 'ye') {
      p.tok = 100; const y = d.yer[p.yer];
      if (Y[p.yer].fiyat && y.acik) { const f = Y[p.yer].fiyat; if (p.para >= f) { p.para -= f; y.kasa += f; y.satis++; } p.nes = kis(p.nes + 6, 0, 100); }
      else if (p.yer.startsWith('ev') && p.para > 5) { p.para -= 5; if (d.yer.bakkal.acik) { d.yer.bakkal.kasa += 5; d.yer.bakkal.satis++; } }
    }
    if (e.tip === 'hayal') this.hayalIlerle(p, .6 + p.huy[1] * 1.3);
    if (e.tip === 'isara') this.isBul(p);
  }

  /* ---------- zihin: seçenekleri tart, birini seç ---------- */
  karar(p) {
    const d = this.d, s = this.saat, h = p.huy, o = [], R = this.duzen ? this.duzen(p) : { kal: 5.5, yat: 21.5 }, tatil = this.gun % 7 === 0, kal = R.kal + (tatil ? .8 : 0), gece = s >= R.yat || s < kal - .1, i = p.i;
    const firt = d.hava === 'firtina';
    const ekle = (tip, yer, w, neden, sure, x) => { if (w > 0 && (!Y[yer].acik || !firt)) o.push(Object.assign({ tip, yer, w, neden, sure }, x)); };
    const dusman = yer => this.burada.reduce((t, q) => t + (q !== p && q.yer === yer && !q.yol && this.kusmu(i, q.i) ? 1 : 0), 0);
    const kac = yer => dusman(yer) ? .25 : 1;
    /* uyku */
    let wu = Math.max(0, 62 - p.en) * 2; if (gece) wu += 90 + (100 - p.en); else if (s < 20) wu *= s < kal + 3 ? .12 : .2;
    const kalk = ((s >= 20 ? 24 : 0) + (s >= 20 && this.gun % 7 === 6 ? R.kal + .8 : kal) - s) * 60 + this.ar(-8, 14) + Math.max(0, 40 - p.en) * .5;
    ekle('uyu', p.ev, wu, gece ? 'Vakit geç oldu' : 'Çok yorgun', gece ? Math.max(20, Math.round(kalk)) : 80);
    /* yemek */
    const ac = Math.max(0, 75 - p.tok) * 1.5 + (this.acMi ? this.acMi(p, s) : 0), on = this.ogun && this.ogun(s), ON = on ? { k: 'Kahvaltı', o: 'Öğle yemeği', a: 'Akşam yemeği' }[on] : 'Karnı aç', dl = this.evHal ? this.evHal(p.ev).dolap : 5;
    ekle('ye', p.ev, ac * (on === 'o' && p.yer !== p.ev ? .5 : p.es != null && on === 'a' ? 1.5 : .95) * (dl < 1 ? .25 : 1), ON + ', evde yiyecek', on === 'k' ? 25 : 40);
    if (s > 6 && s < 23) for (const k of ['kafe', 'firin', 'han']) if (d.yer[k].acik && p.para > Y[k].fiyat + 4) {
      if (k === 'han' && s < 11 || k === 'firin' && s > 18) continue;
      ekle('ye', k, ac * (on === 'o' ? .8 : on === 'k' ? .3 : .5) * (d.yer[k].un / 50) * kac(k), ON + ', ' + Y[k].de + ' yiyecek', on === 'k' ? 25 : 40);
    }
    /* iş */
    const izin = tatil, M = LM.mesai ? LM.mesai(p, this.gun) : [8, 17.5];
    if (p.is) {
      if (M && s >= M[0] - .1 && s < M[1] - .1 && !(this.hastaMi && this.hastaMi(p)) && d.yer[p.is].acik) {
        const uz = p.dert ? p.dert.g : 0; ekle('calis', p.is, (120 + h[1] * 60) * (1 - uz / 130) * (p.calisma < 1 ? 2.4 : 1) * (on === 'o' && R.ogun && R.ogun.o !== this.gun && s > 12 ? .3 : 1), 'İş saati', Math.round(Math.min(this.ar(70, 130), (M[1] - s) * 60 + 4)));
        if (uz > 40) ekle('surat', p.ev, uz * 1.1, 'Canı kimseyi görmek istemiyor', 90, { ev: p.dert.e });
      }
    } else if (!p.misafir && s >= 9 && s < 17) ekle('isara', this.acikIs(p) || 'meydan', 70 + h[1] * 30, 'İşsiz, iş arıyor', 50);
    if (!gece) {
      /* gezinti */
      const hv = d.hava === 'yagmur' ? .35 : 1, ney = (105 - p.nes) * .45 * hv;
      ekle('gez', 'park', ney * kac('park'), p.nes < 45 ? 'Keyfi yok, hava almak istiyor' : 'Parkta biraz dolaşacak', 50);
      ekle('gez', 'iskele', ney * .7 * kac('iskele'), 'Denize bakmak istiyor', 45);
      ekle('gez', 'meydan', (ney * .5 + h[0] * 28 + (100 - p.sos) * .5) * hv * kac('meydan'), 'Meydanda kim var diye bakacak', 50);
      if (p.para > 30) ekle('alisveris', 'cicekci', d.yer.cicekci.acik && s > 9 && s < 18 ? 8 + h[4] * 16 : 0, 'Çiçek almak istiyor', 25);
      if (d.yer.bos.acik && s > 9 && s < 19) ekle('alisveris', 'bos', 20, 'Yeni dükkânı merak ediyor', 25);
      /* insanlar */
      for (const q of this.burada) {
        if (q === p || q.ey.tip === 'uyu' || q.yol || (q.yer.startsWith('ev') && q.yer !== p.ev && d.A[i][q.i] < 35)) continue;
        const a = d.A[i][q.i], l = d.L[i][q.i], k = this.kusmu(i, q.i), ina = p.inanc.find(x => x.k === q.i && !x.bitti);
        if (!k && a > 20) ekle('ziyaret', q.yer, (100 - p.sos) * .009 * a * (.4 + h[0]), `${ek(q.ad, 'i')} görmek istiyor`, 45, { k: q.i });
        if (l > 30) ekle('ziyaret', q.yer, l * .55 * (.4 + h[4]) * (p.es === q.i ? 1 : p.es != null ? (1 - h[2]) : .6 + h[3] * .5), p.es === q.i ? `${ek(q.ad, 'i')} özledi` : `Aklı ${ek(q.ad, 'de')}`, 45, { k: q.i, giz: p.es !== q.i });
        if (ina && ina.tip === 'kotu') ekle('yuzles', q.yer, 50 + h[3] * 90, `${ek(q.ad, 'den')} hesap soracak`, 30, { k: q.i, ev: ina.e });
        if (k && (ina && ina.tip === 'ozur' || h[6] > .55 && d.A[i][q.i] > -40)) ekle('ozur', q.yer, (ina ? 90 : 16) * (.5 + h[6]), `${ek(q.ad, 'le')} barışmak istiyor`, 30, { k: q.i, ev: ina && ina.e });
      }
      /* hayal */
      if (p.hayal && !p.hayal.bitti) { const H = LM.HAYAL[p.hayal.tip]; ekle('hayal', H.yer, (14 + h[1] * 44 + (p.coskun > d.t ? 60 : 0)) * (s > 16 || izin ? 1.3 : .5), `Hayali için: ${H.is}`, 70); }
    }
    if (this.gunluk) this.gunluk(p, ekle, s);
    if (d.senlik && d.t >= d.senlik.bas) ekle('senlik', 'meydan', 260 - (p.dert ? p.dert.g : 0), 'Meydanda şenlik var', 60);
    /* sır */
    if (p.sir && !p.sir.acik) {
      const Z = LM.SIR[p.sir.tip], yr = Z.yer || (p.sir.h != null && !d.kisi[p.sir.h].gitti ? d.kisi[p.sir.h].ev : null), g = s < 3 ? s + 24 : s;
      if (yr && g >= Z.saat[0] && g < Z.saat[1] && yr !== p.ev && p.en > 22 && !firt && p.sirGun !== this.gun) ekle('sir', yr, 70, 'Bunu kimseye söylemiyor', 60);
    }
    if (firt) { ekle('sigin', p.ev, 60, 'Fırtınadan saklanıyor', 90); for (const k of ['kafe', 'han', 'kutuphane']) ekle('sigin', k, 25 + h[0] * 30, 'Fırtınada yalnız kalmak istemiyor', 90); }
    ekle('evde', p.ev, 16 + (1 - h[0]) * 16, 'Evde kalacak', 50);
    /* seç */
    let top = 0; o.forEach(x => top += x.w = Math.pow(x.w, 1.45));
    let q = this.r() * top, c = o[0]; for (const x of o) { q -= x.w; if (q <= 0) { c = x; break; } }
    const gor = {}; for (const x of o) { const n = x.tip === 'sir' ? 'sir' : x.neden; gor[n] = gor[n] || { n: x.neden, y: 0, tip: x.tip, giz: x.giz }; gor[n].y += x.w / top; }
    p.akil = Object.values(gor).sort((a, b) => b.y - a.y).slice(0, 4).map(x => ({ n: x.n, tip: x.tip, giz: x.giz ? 1 : 0, y: Math.round(x.y * 100), s: x.n === c.neden })); 
    if (!p.akil.some(x => x.s)) p.akil[p.akil.length - 1] = { n: c.neden, tip: c.tip, giz: c.giz ? 1 : 0, y: Math.max(1, Math.round(gor[c.tip === 'sir' ? 'sir' : c.neden].y * 100)), s: true };
    if (c.tip === 'sir') p.sirGun = this.gun;
    p.ey = { tip: c.tip, neden: c.neden, sure: c.sure, son: d.t + c.sure, k: c.k, ev: c.ev };
    if (c.al) p.ey.al = c.al; if (c.hk != null) p.ey.hk = c.hk;
    if (this.sonraki && !['uyu', 'alis', 'hazirlan', 'ye', 'sir'].includes(c.tip)) { const v = Math.max(12, Math.round(this.sonraki(p, s))); p.ey.hed = d.t + v; if (v < c.sure) { p.ey.sure = v; p.ey.son = d.t + v; } }
    if (c.yer !== p.yer) { const y = LM.yol(p.yer, c.yer); p.yol = { a: p.yer, b: c.yer, top: y.d / 1.05, kalan: y.d / 1.05 }; p.ey.son = 1e12; }
  }
  acikIs(p) { const d = this.d, l = DUKKAN.filter(k => d.yer[k].acik && d.yer[k].sahip != null && d.yer[k].sahip !== p.i && !this.kusmu(p.i, d.yer[k].sahip) && d.kisi.filter(q => q.is === k && !q.gitti).length < 3); return l.length ? this.sec(l) : null; }
  isBul(p) {
    const d = this.d, y = d.yer[p.yer]; if (!y || y.sahip == null || y.sahip === p.i || p.is) return;
    if (d.A[y.sahip][p.i] < -10 || this.r() > .55) { p.nes -= 6; return; }
    p.is = p.yer; p.rol = Y[p.yer].de + ' çalışan';
    this.olay('is', [p.i, y.sahip], `${this.ad(y.sahip)} ${ek(p.ad, 'i')} işe aldı.`, { onem: 2, neden: [this.sonOlay(p.i, null, ['iflas', 'kovul', 'istifa'])], bas: `${p.ad} iş buldu` }); this.af(p.i, y.sahip, 15);
  }

  /* ---------- karşılaşma ve konuşma ---------- */
  karsilas() {
    const d = this.d, yer = {};
    for (const p of d.kisi) if (!p.gitti && !p.yol && !p.kon && !p.fis && p.ey.tip !== 'uyu' && d.t - p.sonKon > 14) (yer[p.yer] = yer[p.yer] || []).push(p);
    for (const k in yer) {
      const l = this.kar(yer[k]);
      while (l.length > 1) {
        const a = l.pop(); let b = l.find(q => a.ey.k === q.i) || l.find(q => q.ey.k === a.i) || l[l.length - 1];
        const ist = a.ey.k === b.i || b.ey.k === a.i, is = a.ey.tip === 'calis' && b.ey.tip === 'calis';
        if (this.r() < (ist ? .7 : is ? .05 : .1 + .12 * (a.huy[0] + b.huy[0]))) {
          l.splice(l.indexOf(b), 1);
          if (!ist && this.kusmu(a.i, b.i) && this.r() < .8) continue;
          if (b.ey.k === a.i && a.ey.k !== b.i) this.konus(b, a); else this.konus(a, b);
        }
      }
    }
  }
  konus(a, b) {
    const d = this.d, i = a.i, j = b.i, A = d.A, L = d.L, h = a.huy, af = A[i][j], lv = L[i][j], kus = this.kusmu(i, j), s = [];
    const w = (t, v, x) => { if (v > 0) s.push({ t, v, x }); };
    const ina = t => a.inanc.find(x => x.tip === t && x.k === j && !x.bitti);
    const uy = this.uygun(i, j), bosA = a.es == null, bosB = b.es == null, cift = a.es === j;
    if (kus) { w('ozur', ina('ozur') || a.ey.tip === 'ozur' ? 80 : 12 * h[6]); w('tartis', 20 * h[3]); w('soguk', 30); }
    else {
      w('sohbet', 46); w('saka', 14 * h[0]);
      if (ina('kotu')) w('yuzles', 120 * (.3 + h[3]), ina('kotu'));
      if (af < -8) w('tartis', 34 * (1 - af / 50)); else if (a.nes < 38) w('tartis', 10 + 12 * h[3]);
      if (a.dert && a.dert.g > 20 && af > 18) w('dert', 50);
      if (uy && !cift) w('flort', (bosA ? 20 : (1 - h[2]) * 15) * h[4] * (lv > 10 ? 2.2 : .7) * (af > 5 ? 1 : .2));
      if (uy && !cift && bosA && lv > 42) w('ilan', (lv - 30) * (.25 + h[3]) * (a.sir && a.sir.tip === 'ask' && a.sir.h === j ? .35 : 1) * (ina('sever') ? 3 : 1) * (d.t - (a.redT || -1e9) > 5 * GUN ? 1 : .05));
      if (cift) { w('sevgi', 26); if (!a.evli && lv > 62 && this.gun - a.bag > 3) w('evlen', 22); if (lv < 24 || af < -5) w('ayril', (40 - lv) * .8); }
      const giz = a.sir && !a.sir.acik && !a.sir.bilen.includes(j); if (giz && af > 52) w('sirac', 5 * h[2] + (a.korku ? 14 : 0));
      const soz = a.inanc.find(x => x.tip === 'soylenti' && x.k !== j && !x.yay && !(x.sir && d.kisi[x.k].sir.bilen.includes(j))); if (soz) w('soylenti', 26 * h[0] * (1.2 - h[2]), soz);
      if (a.para < 25 && af > 15 && b.para > 90) w('borc', 40);
      if (a.borc && a.borc.k === j && a.para > a.borc.n + 40) w('iade', 70 * h[2]);
      const kv = this.burada.find(q => q.i !== i && q.i !== j && this.kusmu(j, q.i) && A[i][q.i] > 25 && af > 25); if (kv) w('arabul', 10 * h[2], kv);
      if (d.yer[b.is] && d.yer[b.is].sahip === j && a.is && a.is !== b.is && d.yer[a.is].sahip !== i && af > 40) w('ortak', 3 * h[1]);
    }
    const c = this.agir(s, x => x.v), sure = Math.round(this.ar(12, 26));
    a.kon = { k: j, son: d.t + sure, t: c.t, b: 1 }; b.kon = { k: i, son: d.t + sure, t: c.t };
    if (a.ey.tip === 'yuzles' || a.ey.tip === 'ozur') a.ey.tip = 'sohbet';
    a.sos = kis(a.sos + 14, 0, 100); b.sos = kis(b.sos + 14, 0, 100);
    this['k_' + c.t](a, b, c.x);
    a.kon.e = b.kon.e = this.sonEv || null; this.sonEv = null;
  }
  tanik(a, b, f) { for (const q of this.d.kisi) if (!q.gitti && q !== a && q !== b && q.yer === a.yer && !q.yol && q.ey.tip !== 'uyu') f(q); }
  k_sohbet(a, b) { const u = 1 - Math.abs(a.huy[0] - b.huy[0]) - Math.abs(a.huy[2] - b.huy[2]) * .6, n = this.ar(-2.6, 3.1) + u * 1.5; this.af(a.i, b.i, n); this.af(b.i, a.i, n * this.ar(.5, 1.2)); a.nes = kis(a.nes + 2, 0, 100); b.nes = kis(b.nes + 2, 0, 100); if (this.uygun(a.i, b.i) && this.d.A[a.i][b.i] > 20) { this.lo(a.i, b.i, a.huy[4] * 1.3); this.lo(b.i, a.i, b.huy[4] * 1.3); } }
  k_saka(a, b) { if (this.r() < .82) { this.af(b.i, a.i, 4); this.af(a.i, b.i, 2); b.nes = kis(b.nes + 6, 0, 100); } else { this.af(b.i, a.i, -6 - 8 * b.huy[6]); if (b.huy[6] > .5) this.sonEv = this.olay('saka', [a.i, b.i], `${ek(a.ad, 'in')} şakası ${ek(b.ad, 'i')} kırdı.`, { ozel: 1, yer: a.yer, neden: [this.huyN(b.i, 6)] }); } }
  k_soguk(a, b) { this.af(a.i, b.i, .6); this.af(b.i, a.i, .6); }
  k_sevgi(a, b) { this.lo(a.i, b.i, 2 + a.huy[4] * 2); this.lo(b.i, a.i, 2 + b.huy[4] * 2); a.nes = kis(a.nes + 5, 0, 100); b.nes = kis(b.nes + 5, 0, 100); }
  k_dert(a, b) { const e = a.dert.e; a.dert.g *= .55; this.af(a.i, b.i, 7); this.af(b.i, a.i, 4); a.nes += 6; this.sonEv = this.olay('dert', [a.i, b.i], `${a.ad} içini ${ek(b.ad, 'e')} döktü.`, { ozel: 1, yer: a.yer, neden: [e] }); if (this.uygun(a.i, b.i)) this.lo(a.i, b.i, 7 * a.huy[4]); }
  k_flort(a, b) {
    const d = this.d, kabul = d.A[b.i][a.i] + d.L[b.i][a.i] * .6 + b.huy[4] * 25 - (b.es != null ? 55 * b.huy[2] + 15 : 0) > this.ar(5, 45);
    if (kabul) {
      this.lo(a.i, b.i, 9); this.lo(b.i, a.i, 8); a.nes += 6; b.nes += 6;
      const e = this.sonOlay(a.i, b.i, ['flort'], 4) && this.r() < .85 ? this.sonOlay(a.i, b.i, ['flort'], 4) : this.olay('flort', [a.i, b.i], `${a.ad} ile ${b.ad} ${Y[a.yer].ev !== undefined ? 'bir evde' : Y[a.yer].de} uzun uzun bakıştı.`, { ozel: 1, onem: 2, yer: a.yer, neden: [this.huyN(a.i, 4)], bas: `${Y[a.yer].ev !== undefined ? 'Bir pencerede' : Y[a.yer].de[0].toLocaleUpperCase('tr') + Y[a.yer].de.slice(1)} iki gölge` }); this.sonEv = e;
      this.tanik(a, b, q => {
        if (q.es === a.i || q.es === b.i) this.kiskan(q, q.es === a.i ? a : b, q.es === a.i ? b : a, e);
        else if (d.L[q.i][a.i] > 45 || d.L[q.i][b.i] > 45) this.kiskan(q, d.L[q.i][a.i] > d.L[q.i][b.i] ? a : b, d.L[q.i][a.i] > d.L[q.i][b.i] ? b : a, e);
        else if (q.huy[0] > .6 && (a.es != null || b.es != null) && !q.inanc.some(x => x.e === e)) q.inanc.push({ tip: 'soylenti', k: a.i, k2: b.i, e, t: d.t });
      });
    } else { this.lo(a.i, b.i, -5); this.af(b.i, a.i, -4); a.nes -= 5; }
  }
  kiskan(q, sev, rakip, e) {
    if (this.d.t - (q.kisT || -1e9) < 2 * GUN) return; q.kisT = this.d.t;
    const g = 18 + q.huy[5] * 45, id = this.olay('kiskan', [q.i, sev.i, rakip.i], `${q.ad}, ${ek(sev.ad, 'i')} ${ek(rakip.ad, 'le')} görünce kıskandı.`, { onem: 2, ozel: 1, yer: q.yer, neden: [e, this.huyN(q.i, 5), q.sir && q.sir.tip === 'ask' && q.sir.h === sev.i && !q.sir.acik ? this.sirN(q.i) : null], bas: `${ek(q.ad, 'in')} yüzü asıldı` });
    this.uz(q.i, id, g); this.af(q.i, rakip.i, -g * .6); this.af(q.i, sev.i, -g * .25);
    q.inanc.push({ tip: 'kotu', k: rakip.i, e: id, t: this.d.t, kisk: 1 });
  }
  k_ilan(a, b) {
    const d = this.d, ina = a.inanc.find(x => x.tip === 'sever' && x.k === b.i && !x.bitti), sirli = a.sir && a.sir.tip === 'ask' && a.sir.h === b.i && !a.sir.acik;
    const n = [ina && ina.e, this.sonOlay(a.i, b.i, ['flort', 'dert', 'kurtar', 'dans'])]; if (sirli) n.push(this.sirN(a.i)); if (!n[0] && !n[1]) n.push(this.huyN(a.i, 4)); if (ina) ina.bitti = 1;
    const kabul = b.es == null && d.L[b.i][a.i] + d.A[b.i][a.i] * .35 > this.ar(28, 62);
    if (kabul) {
      a.es = b.i; b.es = a.i; a.bag = b.bag = this.gun; this.lo(a.i, b.i, 15); this.lo(b.i, a.i, 18); a.nes = 92; b.nes = 90;
      const e = this.sonEv = this.olay('sevgili', [a.i, b.i], `${a.ad} duygularını açtı. ${b.ad} "Ben de" dedi.`, { onem: 4, neden: n, yer: a.yer, bas: `${a.ad} ve ${b.ad} artık sevgili` });
      for (const q of this.burada) if (q !== a && q !== b && (d.L[q.i][a.i] > 50 || d.L[q.i][b.i] > 50)) { const s = d.L[q.i][a.i] > d.L[q.i][b.i] ? a : b; this.kalpKir(q, s, e); }
      if (a.hayal && a.hayal.tip === 'ask') this.hayalIlerle(a, 45); if (b.hayal && b.hayal.tip === 'ask') this.hayalIlerle(b, 45);
    } else {
      a.redT = d.t; const e = this.sonEv = this.olay('red', [a.i, b.i], `${a.ad} ${ek(b.ad, 'e')} aşkını söyledi, ama karşılık bulamadı.`, { onem: 3, ozel: 1, neden: n.concat(b.es != null ? [{ t: 'huy', k: b.i, m: `${ek(b.ad, 'in')} hayatında zaten biri var.` }] : []), yer: a.yer, bas: `${a.ad} birinden ayrılıp yalnız yürüdü` });
      this.uz(a.i, e, 55 + a.huy[6] * 35); this.lo(a.i, b.i, -18); this.af(b.i, a.i, ina ? -6 : -2); if (ina) { a.suphe += .35; }
    }
    if (sirli) { a.sir.bilen.push(b.i); }
  }
  kalpKir(q, s, e) { const id = this.olay('kalp', [q.i, s.i], `${ek(s.ad, 'in')} haberini duyan ${q.ad} eve kapandı.`, { onem: 2, ozel: 1, neden: [e, q.sir && q.sir.tip === 'ask' && q.sir.h === s.i && !q.sir.acik ? this.sirN(q.i) : this.huyN(q.i, 6)], bas: `${ek(q.ad, 'in')} perdeleri kapalı` }); this.uz(q.i, id, 50 + q.huy[6] * 35); this.lo(q.i, s.i, -20); }
  k_evlen(a, b) {
    const d = this.d; if (d.L[b.i][a.i] > 52) {
      const e = this.sonEv = this.olay('dugun', [a.i, b.i], `${a.ad} evlenme teklif etti, ${b.ad} kabul etti. Akşam meydanda düğün var.`, { onem: 5, neden: [this.sonOlay(a.i, b.i, ['sevgili'], 60)], yer: a.yer, bas: `${a.ad} ile ${b.ad} evleniyor` });
      this.evlendir(a.i, b.i); a.nes = b.nes = 98; d.senlik = { bas: Math.max(d.t, (this.gun - 1) * GUN + 17 * 60), son: this.gun * GUN - 90, e, tip: 'dugun' }; if (this.saat > 20) { d.senlik.bas += GUN; d.senlik.son += GUN; }
      if (a.hayal && a.hayal.tip === 'ask') this.hayalIlerle(a, 100); if (b.hayal && b.hayal.tip === 'ask') this.hayalIlerle(b, 100);
      if (a.misafir) this.yerles(a, e); if (b.misafir) this.yerles(b, e);
    } else { const e = this.sonEv = this.olay('teklifred', [a.i, b.i], `${ek(a.ad, 'in')} evlenme teklifine ${b.ad} "Daha erken" dedi.`, { onem: 3, neden: [this.huyN(b.i, 4, 1)], ozel: 1, yer: a.yer, bas: `Meydanda yarım kalan bir teklif` }); this.uz(a.i, e, 35); this.lo(a.i, b.i, -14); }
  }
  k_ayril(a, b) {
    const ev = a.evli, n = [this.sonOlay(a.i, null, ['kiskan', 'tartis', 'yuzles', 'flort'], 8), this.sonOlay(a.i, b.i, ['tartis', 'kiskan', 'teklifred'], 15)].filter((x, i, l) => x && l.indexOf(x) === i);
    if (!n.length) n.push(this.huyN(a.i, 4, a.huy[4] < .5));
    a.es = b.es = null; a.evli = b.evli = false; if (b.eskiEv && b.eskiEv !== b.ev) { b.ev = b.eskiEv; } else if (a.eskiEv && a.ev === b.ev) a.ev = a.eskiEv;
    if (a.ev === b.ev) { const bos = Object.keys(Y).find(k => Y[k].ev !== undefined && !this.d.kisi.some(z => z.ev === k && !z.gitti)); b.ev = bos || 'ev' + (b.i < 12 ? b.i : a.i % 12); }
    const e = this.sonEv = this.olay('ayrilik', [a.i, b.i], ev ? `${a.ad} ile ${b.ad} boşandı.` : `${a.ad} ile ${b.ad} ayrıldı.`, { onem: ev ? 5 : 4, neden: n, yer: a.yer, bas: ev ? `${a.ad} ile ${ek(b.ad, 'in')} evliliği bitti` : `${a.ad} ve ${b.ad} ayrıldı` });
    this.uz(b.i, e, 65 + b.huy[6] * 30); this.uz(a.i, e, 35); this.lo(a.i, b.i, -40); this.lo(b.i, a.i, -12); this.af(b.i, a.i, -30); this.af(a.i, b.i, -8);
  }
  k_tartis(a, b) {
    const d = this.d, g = 8 + 14 * a.huy[3], dn = a.dert ? a.dert.e : null;
    const ins = this.sec(['para yüzünden', 'eski bir meseleden', 'küçük bir söz yüzünden', 'sıra yüzünden']);
    const bag = this.sonOlay(a.i, b.i, ['kiskan', 'yuzles', 'tartis', 'saka', 'eski', 'soylenti'], 20);
    this.af(a.i, b.i, -g); this.af(b.i, a.i, -g * (.6 + b.huy[6] * .6)); a.nes -= 6; b.nes -= 9; if (a.es === b.i) { this.lo(a.i, b.i, -8); this.lo(b.i, a.i, -8); }
    const e = this.sonEv = this.olay('tartis', [a.i, b.i], `${a.ad} ile ${b.ad} ${bag ? '' : ins + ' '}tartıştı.`, { onem: 2, yer: a.yer, neden: [bag, dn, !bag && !dn ? this.huyN(a.i, 3) : null], bas: `${Y[a.yer].ev !== undefined ? 'Bir evden' : Y[a.yer].ad + ' önünden'} sesler yükseldi` });
    if (!this.kusmu(a.i, b.i) && d.A[b.i][a.i] < -38 && a.es !== b.i) this.kustur(b.i, a.i, [e]);
  }
  k_yuzles(a, b, x) {
    const d = this.d; x.bitti = 1; const yalan = x.yalan, kabulEt = !yalan && this.r() < b.huy[2];
    const e0 = x.e;
    if (x.kisk) { const e = this.sonEv = this.olay('yuzles', [a.i, b.i], `${a.ad} ${ek(b.ad, 'e')} herkesin içinde bağırdı.`, { onem: 3, yer: a.yer, neden: [e0, this.huyN(a.i, 5)], bas: `${a.ad} ${ek(b.ad, 'in')} üstüne yürüdü` }); this.af(b.i, a.i, -25); this.af(a.i, b.i, -12); if (d.A[b.i][a.i] < -18) this.kustur(a.i, b.i, [e]); return; }
    if (yalan && this.r() < .3 + b.huy[2] * .5) { a.suphe += .4; this.af(a.i, b.i, 8); this.sonEv = this.olay('asilsiz', [a.i, b.i], `${a.ad} ${ek(b.ad, 'e')} sordu. Söylenenin yalan olduğu ortaya çıktı.`, { onem: 2, ozel: 1, yer: a.yer, neden: [e0, this.huyN(b.i, 2)], bas: 'Yanlış bir söz ikiliyi yakınlaştırdı' }); return; }
    if (kabulEt && b.huy[6] > .4) { this.af(a.i, b.i, -4); this.sonEv = this.olay('itirafk', [b.i, a.i], `${b.ad} söylediklerini kabul edip ${ek(a.ad, 'den')} özür diledi.`, { onem: 2, ozel: 1, yer: a.yer, neden: [e0, this.huyN(b.i, 2)] }); return; }
    const e = this.sonEv = this.olay('yuzles', [a.i, b.i], `${a.ad} ${ek(b.ad, 'den')} hesap sordu. İş kavgaya döndü.`, { onem: 3, yer: a.yer, neden: [e0], bas: `${a.ad} ile ${b.ad} herkesin önünde kavga etti` });
    this.af(a.i, b.i, -26); this.af(b.i, a.i, -30); this.uz(b.i, e, 25); if (d.A[a.i][b.i] < -12) this.kustur(a.i, b.i, [e]);
  }
  k_ozur(a, b) {
    const d = this.d, x = a.inanc.find(q => q.tip === 'ozur' && q.k === b.i && !q.bitti); if (x) x.bitti = 1;
    if (this.r() < .35 + b.huy[6] * .35 + (100 + d.A[b.i][a.i]) / 300) { this.sonEv = this.baris(a.i, b.i, [x && x.e, this.huyN(a.i, 6)], `${a.ad} ilk adımı attı, ${b.ad} elini geri çevirmedi. Barıştılar.`); this.d.ev[this.d.ev.length - 1].yer = a.yer; }
    else { this.af(b.i, a.i, 9); this.af(a.i, b.i, -5); this.sonEv = this.olay('ozurred', [a.i, b.i], `${a.ad} özür diledi, ${b.ad} arkasını döndü.`, { onem: 2, ozel: 1, yer: a.yer, neden: [x && x.e, this.kusmu(a.i, b.i)], bas: `${b.ad} arkasını döndü` }); }
  }
  k_soylenti(a, b, x) {
    x.yay = 1; const d = this.d, ko = d.kisi[x.k]; if (!ko || x.k === b.i) return;
    const e = this.sonEv = this.olay('soylenti', [a.i, b.i, x.k], x.sir ? `${a.ad} ${ek(ko.ad, 'in')} sırrını ${ek(b.ad, 'e')} fısıldadı.` : `${a.ad} ${ko.ad} hakkında duyduğunu ${ek(b.ad, 'e')} anlattı.`, { onem: 2, ozel: 1, yer: a.yer, ani: 1, neden: [x.e, this.huyN(a.i, 0)], bas: this.sonOlay(a.i, x.k, ['soylenti'], 6) ? undefined : `Kasabada ${ko.ad} konuşuluyor` });
    if (x.sir) { if (!ko.sir.bilen.includes(b.i)) ko.sir.bilen.push(b.i); if (this.r() < .5) b.inanc.push({ tip: 'soylenti', k: x.k, e, t: d.t, sir: 1 }); if (ko.sir.bilen.length > 3 && !ko.sir.acik) this.ifsa(ko, [e]); }
    else if (x.k2 === b.i) { }
    else if (x.k2 == null) { }
    else if (b.es === x.k) this.kiskan(b, ko, d.kisi[x.k2], e);
    else if (b.es === x.k2) this.kiskan(b, d.kisi[x.k2], ko, e);
    else if (this.r() < .45) b.inanc.push({ tip: 'soylenti', k: x.k, k2: x.k2, e, t: d.t });
    if (this.r() < .3) ko.inanc.push({ tip: 'kotu', k: a.i, e, t: d.t });
  }
  k_sirac(a, b) { a.sir.bilen.push(b.i); this.af(a.i, b.i, 12); this.af(b.i, a.i, 10); a.nes += 12; const e = this.sonEv = this.olay('sirac', [a.i, b.i], `${a.ad} ${ek(b.ad, 'e')} bir sır verdi.`, { onem: 2, ozel: 1, yer: a.yer, neden: [this.sirN(a.i), a.korku || null] }); a.korku = null; if (b.huy[2] < .5) b.inanc.push({ tip: 'soylenti', k: a.i, e, t: this.d.t, sir: 1 }); if (a.sir.tip === 'kardes' && a.sir.h === b.i) this.ifsa(a, [e]); }
  k_borc(a, b) { const n = 50; b.para -= n; a.para += n; a.borc = { k: b.i, n: n + (a.borc && a.borc.k === b.i ? a.borc.n : 0), t: this.d.t }; this.af(a.i, b.i, 6); this.sonEv = this.olay('borc', [a.i, b.i], `${a.ad} ${ek(b.ad, 'den')} ${n} altın borç aldı.`, { onem: 1, ozel: 1, yer: a.yer, neden: [a.sir && a.sir.tip === 'borc' && !a.sir.acik ? this.sirN(a.i) : this.sonOlay(a.i, null, ['iflas', 'kovul'])] }); }
  k_iade(a, b) { a.para -= a.borc.n; b.para += a.borc.n; this.af(b.i, a.i, 12); this.sonEv = this.olay('iade', [a.i, b.i], `${a.ad} ${ek(b.ad, 'e')} borcunu ödedi.`, { ozel: 1, yer: a.yer }); a.borc = null; }
  k_arabul(a, b, q) { this.d.A[b.i][q.i] += 12; b.inanc.push({ tip: 'ozur', k: q.i, t: this.d.t, e: this.sonEv = this.olay('arabul', [a.i, b.i, q.i], `${a.ad}, ${ek(b.ad, 'den')} ${ek(q.ad, 'le')} barışmasını istedi.`, { onem: 1, ozel: 1, yer: a.yer, neden: [this.huyN(a.i, 2)] }) }); }
  k_ortak(a, b) { const es = a.is, sah = this.d.yer[es].sahip; a.is = b.is; a.rol = Y[b.is].de + ' çalışan'; this.sonEv = this.olay('istifa', [a.i, b.i].concat(sah != null ? [sah] : []), `${a.ad} ${Y[es].de}ki işini bırakıp ${ek(b.ad, 'in')} yanında çalışmaya başladı.`, { onem: 3, yer: a.yer, neden: [this.huyN(a.i, 1), sah != null && this.d.A[a.i][sah] < 0 ? this.sonOlay(a.i, sah, ['tartis', 'kus', 'yuzles']) : null], bas: `${a.ad} saf değiştirdi` }); if (sah != null) this.af(sah, a.i, -28), this.d.yer[es].un -= 6; }

  /* ---------- sırların açığa çıkması ---------- */
  ifsa(p, neden) {
    const d = this.d, s = p.sir; if (s.acik) return; s.acik = true; s.ip = [1, 1, 1];
    const T = s.h != null ? d.kisi[s.h] : null, tx = LM.SIR[s.tip].ad(T ? T.ad : '');
    const e = this.olay('ifsa', T ? [p.i, T.i] : [p.i], `Kasaba öğrendi: ${p.ad}, ${T ? tx : tx[0].toLocaleLowerCase('tr') + tx.slice(1)}.`, { onem: 5, neden, bas: `${ek(p.ad, 'in')} sırrı ortaya çıktı` });
    d.cozulen[p.i] = d.cozulen[p.i] || 'ifsa';
    const kotu = { hirsiz: -30, yangin: -18, mektup: -8, kimlik: -8, borc: -3, piyango: -12 }[s.tip] || 4;
    for (const q of this.burada) if (q !== p) this.af(q.i, p.i, kotu);
    if (kotu < 0) this.uz(p.i, e, 45); else p.nes = kis(p.nes + 18, 0, 100);
    if (s.tip === 'ask' && T) { this.af(T.i, p.i, 8); this.lo(T.i, p.i, 16); T.inanc.push({ tip: 'sever', k: p.i, e, t: d.t }); }
    if (s.tip === 'kardes' && T) { d.A[T.i][p.i] = 70; d.A[p.i][T.i] = 80; d.L[T.i][p.i] = d.L[p.i][T.i] = 0; T.nes = p.nes = 92; delete d.kus[this.an(p.i, T.i)]; }
    if (s.tip === 'mektup' && T) { this.af(T.i, p.i, -35); if (d.A[T.i][p.i] < -25) this.kustur(T.i, p.i, [e]); }
    if (s.tip === 'sahne' && p.hayal) p.hayal = { tip: 'konser', il: 60, bitti: false };
    if (s.tip === 'hirsiz') p.para = Math.max(0, p.para - 80);
    return e;
  }

  /* ---------- hayaller ---------- */
  hayalIlerle(p, n) {
    const H = p.hayal, d = this.d; if (!H || H.bitti) return;
    H.il = Math.min(100, H.il + n * (p.coskun > d.t ? 1.8 : 1)); if (H.il < 100) return;
    const n0 = [p.coskun > d.t && p.coskunE ? p.coskunE : null, this.huyN(p.i, 1, p.huy[1] < .5)];
    const tam = (tip, m, bas, f) => { H.bitti = true; p.nes = 96; const e = this.olay(tip, [p.i], m, { onem: 5, neden: n0, bas }); if (f) f(e); setTimeoutHayal(this, p); return e; };
    if (H.tip === 'dukkan') {
      const k = DUKKAN.find(k => !d.yer[k].acik && !d.yer[k].hasar); if (!k || p.para < 160) { H.il = 92; return; }
      p.para -= 150; const eski = p.is; p.is = k; d.yer[k].sahip = p.i; d.yer[k].acik = true; d.yer[k].kasa = 180; d.yer[k].un = 62; p.rol = Y[k].in + ' sahibi'; if (k === 'bos') d.yer.bos.tabela = p.ad;
      tam('acilis', `${p.ad} yıllardır biriktirdiği parayla ${k === 'bos' ? 'boş dükkânı açtı' : Y[k].in + ' kepengini yeniden kaldırdı'}.`, `${p.ad} kendi dükkânını açtı`);
    } else if (H.tip === 'baskan') { H.il = 90; p.aday = true; }
    else if (H.tip === 'ask') { if (p.es == null) { H.il = 70; return; } tam('mutlu', `${p.ad} aradığı aşkı ${ek(this.ad(p.es), 'de')} bulduğunu söylüyor.`, `${ek(p.ad, 'in')} arayışı bitti`); }
    else if (H.tip === 'tekne') tam('tekne', `${p.ad} kendi elleriyle yaptığı tekneyi denize indirdi.`, `${ek(p.ad, 'in')} teknesi yüzüyor`, () => { d.tekne = (d.tekne || 0) + 1; });
    else if (H.tip === 'kitap') tam('kitap', `${ek(p.ad, 'in')} kitabı basıldı. Kütüphanenin önünde kuyruk oldu.`, `${ek(p.ad, 'in')} kitabı çıktı`, e => { p.para += 180; for (const q of this.burada) if (q !== p && this.kusmu(p.i, q.i) && this.r() < .5) q.inanc.push({ tip: 'kotu', k: p.i, e, t: d.t }); });
    else if (H.tip === 'zengin') { if (p.para < 750) { H.il = 93; return; } tam('zengin', `${p.ad} artık kasabanın en varlıklısı.`, `${ek(p.ad, 'in')} kasası doldu`, () => { for (const q of this.burada) if (q.huy[5] > .6) this.af(q.i, p.i, -10); }); }
    else if (H.tip === 'konser') tam('konser', `${p.ad} bu akşam meydanda konser veriyor.`, `${p.ad} sahnede`, e => { const b = (this.gun - 1) * GUN + 18 * 60; d.senlik = { bas: b < d.t - 120 ? b + GUN : b, son: b < d.t - 120 ? b + GUN + 270 : b + 270, e, tip: 'konser' }; });
    else if (H.tip === 'bahce') tam('bahce', `${ek(p.ad, 'in')} bahçesi açıldı. Park artık çiçek içinde.`, 'Park bir gecede çiçek açtı', () => { d.bahce = 1; });
  }

  /* ---------- akşam hesabı ---------- */
  hesap() {
    const d = this.d;
    for (const k of DUKKAN) {
      const y = d.yer[k]; if (!y.acik || y.sahip == null) { y.satis = 0; continue; }
      const sh = d.kisi[y.sahip], cal = d.kisi.filter(q => q.is === k && q.i !== y.sahip && !q.gitti);
      const emek = sh.calisma + cal.reduce((t, q) => t + q.calisma * .6, 0);
      y.un = kis(y.un + (emek > 300 ? 1.6 : emek > 120 ? -.5 : -5) + (this.r() - .5) * 4 + (52 - y.un) * .04, 5, 100);
      const gelir = Math.round(emek / 480 * y.un * 1.06 * this.ar(.7, 1.3)) * (this.gun % 7 === 0 ? .2 : 1);
      y.kasa += Math.round(gelir); y.kasa -= 34;
      for (const q of cal) { const u = Math.round(6 + q.calisma / 480 * 20); y.kasa -= u; q.para += u; }
      if (y.kasa > 90) { const c = Math.round((y.kasa - 90) * .22 + 12); y.kasa -= c; sh.para += c; } else if (y.kasa < 0 && sh.para > 60) { const c = Math.min(40, sh.para - 40); sh.para -= c; y.kasa += c; }
      const dr = sh.dert && sh.dert.g > 25 ? sh.dert.e : null;
      if (y.kasa < -60 && !y.zor) { y.zor = this.olay('zor', [sh.i], `${LM.bb(Y[k].in)} kasası boşalıyor. ${sh.ad} bunu kimseye söylemedi.`, { onem: 2, ozel: 1, neden: [dr || y.dert, y.hasarE], yer: k, bas: `${Y[k].ad} erken kapanmaya başladı` }); this.uz(sh.i, y.zor, 25); }
      if (y.kasa > 20) y.zor = 0;
      if (dr) y.dert = dr;
      if (y.kasa < -170) this.iflas(k);
      y.satis = 0;
    }
    for (const p of d.kisi) { if (p.gitti) continue; if (p.is && !Y[p.is].dukkan) p.para += Math.round(8 + Math.min(1, p.calisma / 400) * 16); if (p.misafir) p.para += 15; p.para = Math.max(0, p.para - 7); if (p.sir && p.sir.tip === 'borc' && !p.sir.acik) p.para = Math.max(0, p.para - 7); p.calisma = 0;
      if (p.borc && d.t - p.borc.t > 8 * GUN) { const b = p.borc.k; p.borc.t = d.t; this.af(b, p.i, -22); const e = this.olay('odemedi', [p.i, b], `${p.ad} ${ek(this.ad(b), 'e')} olan borcunu hâlâ ödemedi.`, { onem: 2, ozel: 1, neden: [this.sonOlay(p.i, b, ['borc'], 20)] }); d.kisi[b].inanc.push({ tip: 'kotu', k: p.i, e, t: d.t }); } }
  }
  iflas(k) {
    const d = this.d, y = d.yer[k], sh = d.kisi[y.sahip], cal = d.kisi.filter(q => q.is === k && q.i !== sh.i);
    const e = this.olay('iflas', [sh.i].concat(cal.map(q => q.i)), `${sh.ad} ${Y[k].in} kepengini indirdi.${cal.length ? ' ' + cal.map(q => q.ad).join(' ve ') + ' işsiz kaldı.' : ''}`, { onem: 5, neden: [y.zor, y.hasarE], yer: k, bas: `${Y[k].ad} iflas etti` });
    y.acik = false; y.sahip = null; y.kasa = 0; y.zor = 0; y.dert = null; y.iflasG = this.gun; sh.is = null; sh.rol = 'işsiz'; this.uz(sh.i, e, 75);
    if (sh.hayal && sh.hayal.bitti) sh.hayal = { tip: 'dukkan', il: 20, bitti: false };
    for (const q of cal) { q.is = null; q.rol = 'işsiz'; this.uz(q.i, e, 35); this.af(q.i, sh.i, -10); }
  }

  /* ---------- gece, sabah ---------- */
  geceSonu() {
    const d = this.d;
    for (const p of d.kisi) {
      if (p.uyan) p.uyan = Math.max(0, p.uyan - 7);
      if (p.dert) { p.dert.g -= 9 + (1 - p.huy[6]) * 8; if (p.dert.g < 8) p.dert = null; }
      p.inanc = p.inanc.filter(x => !x.bitti && d.t - x.t < 6 * GUN);
      for (let j = 0; j < d.kisi.length; j++) { if (p.i !== j && d.A[p.i][j] > 0) d.A[p.i][j] *= p.es === j ? .99 : .955; if (d.L[p.i][j] > 0 && p.es !== j) d.L[p.i][j] *= (p.sir && p.sir.tip === 'ask' && p.sir.h === j) ? 1 : .975; if (p.es === j) d.L[p.i][j] = kis(d.L[p.i][j] - (p.evli ? 1.7 : 1) + p.huy[4] * .8, 0, 100); }
      /* korkup gitmek */
      if (!p.gitti && p.i < 12 && !d.gidenVar && (p.sir && p.sir.tip === 'gidis' && !p.sir.acik && p.nes < 32 && this.r() < .25 || p.nes < 14 && p.dert && p.dert.g > 50 && this.r() < .12)) {
        const n = [p.dert && p.dert.e, p.sir.tip === 'gidis' && !p.sir.acik ? this.sirN(p.i) : null]; p.gitti = true; p.don = this.gun + 4 + Math.floor(this.r() * 5); p.kon = p.yol = null; d.gidenVar = p.i;
        const e = this.olay('gidis', [p.i], `${p.ad} sabah vapuruyla kasabadan ayrıldı. Masada kısa bir not bırakmış.`, { onem: 5, neden: n, bas: `${p.ad} gitti` });
        if (p.es != null) this.uz(p.es, e, 70);
      }
    }
    for (const k in d.yer) { const y = d.yer[k]; if (y.hasar > 0) { y.hasar -= 1; if (y.hasar <= 0) { y.hasar = 0; y.hasarE = null; } }
      /* kapalı dükkânı alan çıkar */
      if (Y[k].dukkan && k !== 'bos' && !y.acik && this.gun - y.iflasG > 2) { const al = this.agir(this.burada.filter(p => p.para > 130 && !(p.is && d.yer[p.is].sahip === p.i)).concat([null]), p => p ? p.huy[1] * 2 : 1.2); if (al) { const mis = al.misafir; al.para -= 110; al.is = k; al.rol = Y[k].in + ' yeni sahibi'; y.sahip = al.i; y.acik = true; y.kasa = 150; y.un = 50; const e = this.olay('devir', [al.i], `${al.ad} kapanan ${Y[k].i} devraldı.`, { onem: 4, neden: [this.sonOlay(d.kisi.findIndex(p => this.sonOlay(p.i, null, ['iflas'], 20)), null, ['iflas'], 20), this.huyN(al.i, 1)], yer: k, bas: `${Y[k].ad} yeniden açılıyor` }); if (mis) this.yerles(al, e); if (al.hayal && al.hayal.tip === 'dukkan') al.hayal.bitti = true; } } }
    if (d.secim.gun - this.gun === 2) this.olay('aday', [], 'Başkanlık seçimi iki gün sonra. Adaylar belli oluyor.', { onem: 2, bas: 'Seçim yaklaşıyor' });
    this.hava(); d.etki = Math.min(10, d.etki + 4); d.okuma = 3; d.arama = 1; this.gazeteBas();
  }
  hava() { const d = this.d; if (d.yagis > 0) return; const x = this.r(); d.hava = x < .5 ? 'gunes' : x < .72 ? 'bulut' : x < .86 ? 'sis' : 'yagmur'; if (d.hava === 'yagmur') d.yagis = Math.round(this.ar(300, 700)); }
  vapur() {
    const d = this.d;
    for (const p of d.kisi) {
      if (p.gitti && p.don === this.gun) { p.gitti = false; d.gidenVar = null; p.yer = 'iskele'; p.nok = 0; p.yol = p.kon = null; p.ey = { tip: 'gez', neden: 'Döndü', son: d.t + 20, sure: 20 }; p.nes = 65; p.dert = null; p.en = 80; p.tok = 60; this.olay('donus', [p.i], `${p.ad} elinde küçük bir bavulla geri döndü.`, { onem: 4, neden: [this.sonOlay(p.i, null, ['gidis'], 15), this.huyN(p.i, 6, p.huy[6] < .5)], bas: `${p.ad} geri döndü` }); }
      if (p.misafir && !p.gitti) {
        const as = d.kisi.find(q => !q.gitti && q !== p && q.es === p.i);
        if (p.misafir.tip === 'mufettis' && this.r() < .5) { const l = this.burada.filter(q => q.sir && !q.sir.acik); if (l.length) { const q = this.sec(l); this.ifsa(q, [p.misafir.e, this.huyN(p.i, 2)]); } }
        if (p.misafir.tip === 'tuccar' && this.r() < .5) { const ks = DUKKAN.filter(k => d.yer[k].acik && d.yer[k].sahip != null && d.yer[k].sahip !== p.i && (d.yer[k].kasa < 40 || d.kisi[d.yer[k].sahip].para < 60)); if (ks.length) { const k = this.sec(ks), y = d.yer[k], sh = d.kisi[y.sahip]; sh.para += 260; y.sahip = p.i; y.kasa = 220; p.is = k; p.rol = Y[k].in + ' yeni sahibi'; sh.rol = Y[k].de + ' çalışan'; const e = this.olay('satis', [sh.i, p.i], `${sh.ad} ${Y[k].i} ${ek(p.ad, 'e')} sattı.`, { onem: 5, neden: [p.misafir.e, y.zor || this.sonOlay(sh.i, null, ['zor'], 10) || { t: 'huy', k: sh.i, m: `${ek(sh.ad, 'in')} paraya ihtiyacı vardı.` }], yer: k, bas: `${sh.ad} ${Y[k].i} sattı` }); if (sh.huy[6] > .5) this.uz(sh.i, e, 35); this.yerles(p, e); } }
        if (p.misafir && this.gun >= p.misafir.son) { if (as) this.yerles(p, this.sonOlay(p.i, as.i, ['sevgili'])); else { p.gitti = true; p.kon = p.yol = null; this.olay('veda', [p.i], `${p.ad} kasabadan ayrıldı.`, { onem: 2, bas: `${ek(p.ad, 'in')} vapuru kalktı` }); } }
      }
    }
  }
  yerles(p, e) { if (!p.misafir) return; p.misafir = null; p.yerli = 1; if (p.rol.startsWith('gezgin') || p.rol === 'müfettiş') p.rol = 'yeni kasabalı'; this.olay('yerles', [p.i], `${p.ad} kasabada kalmaya karar verdi.`, { onem: 4, neden: [e], bas: `${p.ad} artık bizden biri` }); p.hayal = { tip: 'bahce', il: 20, bitti: false }; }
  /* her gün kasabanın başına gelen küçük işler: sonucu yine huylar belirler */
  gununOlayi() {
    const d = this.d, l = this.kar(this.burada.filter(p => p.i < 12 || p.yerli)), a = l.find(p => !(d.sonOne || []).includes(p.i)) || l[0], A = d.A, o = [], don = d.gunOlay || []; if (l.length < 5) return; l.splice(l.indexOf(a), 1); l.unshift(a);
    const ek2 = (t, f) => { if (!don.includes(t)) o.push([t, f]); };
    if (!(d.dogdu || []).includes(a.i)) ek2('dogum', () => { const u = this.burada.filter(q => q !== a && !this.kusmu(a.i, q.i)).sort((x, y) => (a.es === y.i ? 99 : A[a.i][y.i]) - (a.es === x.i ? 99 : A[a.i][x.i]))[0]; if (!u) return;
      if (this.r() < .3 + u.huy[6] * .45) { a.nes = 95; this.af(a.i, u.i, 16); if (this.uygun(a.i, u.i)) this.lo(a.i, u.i, 10); this.olay('dogum', [a.i, u.i], `${ek(a.ad, 'in')} doğum gününü yalnız ${u.ad} hatırladı. Kapıda bir pasta vardı.`, { onem: 3, neden: [this.huyN(u.i, 6)], bas: `${ek(a.ad, 'in')} doğum günü` }); }
      else { const e = this.olay('dogum', [a.i, u.i], `${u.ad} bugün ${ek(a.ad, 'in')} doğum günü olduğunu unuttu.`, { onem: 3, ozel: 1, neden: [this.huyN(u.i, 6, 1)], bas: `${a.ad} bir mumu tek başına üfledi` }); this.uz(a.i, e, 24 + a.huy[6] * 30); this.af(a.i, u.i, -22); if (a.es === u.i) this.lo(a.i, u.i, -12); if (a.huy[3] > .5) a.inanc.push({ tip: 'kotu', k: u.i, e, t: d.t }); } });
    ek2('yaris', () => { const b = l[1], k = l[2], ne = this.sec(['pasta yarışmasını', 'balık tutma yarışmasını', 'satranç turnuvasını', 'sandal yarışını']), hile = a.huy[2] < .42; const e = this.olay('yaris', [a.i, b.i], `${a.ad} ${ne} ${ek(b.ad, 'in')} önünde kazandı.`, { onem: 3, neden: [hile ? this.huyN(a.i, 2, 1) : this.huyN(a.i, 1, a.huy[1] < .5)], bas: `Kupa ${ek(a.ad, 'in')}` }); a.nes = 90; if (b.huy[1] + b.huy[5] > .9 || hile) { this.af(b.i, a.i, -24); const f = this.olay('yariskus', [b.i, a.i], hile ? `${b.ad} ${ek(a.ad, 'in')} hile yaptığını gördü.` : `${b.ad} yenilgiyi hazmedemedi.`, { onem: 2, ozel: 1, neden: [e, this.huyN(b.i, b.huy[5] > b.huy[1] ? 5 : 1)] }); b.inanc.push({ tip: 'kotu', k: a.i, e: f, t: d.t }); } this.af(k.i, a.i, 4); });
    ek2('yuzuk', () => { const b = l[1]; if (b.huy[2] > .5) { this.af(a.i, b.i, 24); a.nes += 15; this.olay('yuzuk', [b.i, a.i], `${b.ad} kumda bulduğu yüzüğün ${ek(a.ad, 'in')} olduğunu anlayıp geri verdi.`, { onem: 3, neden: [this.huyN(b.i, 2)], bas: 'Kumdaki yüzük sahibini buldu' }); if (this.uygun(a.i, b.i)) this.lo(a.i, b.i, 14); } else { b.para += 90; const e = this.olay('yuzuk', [b.i, a.i], `${b.ad} ${ek(a.ad, 'in')} kaybettiği yüzüğü bulup sattı.`, { onem: 3, ozel: 1, neden: [this.huyN(b.i, 2, 1), b.sir && b.sir.tip === 'borc' && !b.sir.acik ? this.sirN(b.i) : null], bas: `${ek(a.ad, 'in')} yüzüğü hâlâ kayıp` }); this.uz(a.i, e, 30); const c = l[2]; c.inanc.push({ tip: 'soylenti', k: b.i, e, t: d.t }); if (this.r() < .5) a.inanc.push({ tip: 'kotu', k: b.i, e, t: d.t }); } });
    ek2('hasta', () => { const v = d.kisi[10], e = this.olay('hasta', [a.i], `${a.ad} ateşlendi, iki gün yatacak.`, { onem: 2, neden: [a.dert ? a.dert.e : { t: 'huy', k: a.i, m: `${a.ad} ıslanmış ve yorgundu.` }], bas: `${a.ad} yataktan kalkamadı` }); a.en = 20; this.uz(a.i, e, 45); const b = this.burada.filter(q => q !== a && A[q.i][a.i] > 10).sort((x, y) => y.huy[6] * 40 + A[y.i][a.i] - x.huy[6] * 40 - A[x.i][a.i])[0] || (v !== a && !v.gitti ? v : null); if (b) { this.af(a.i, b.i, 26); if (this.uygun(a.i, b.i)) { this.lo(a.i, b.i, 18); this.lo(b.i, a.i, 10); } this.olay('bakim', [b.i, a.i], `${b.ad} ${ek(a.ad, 'in')} başından bir an bile ayrılmıyor.`, { onem: 3, neden: [e, d.L[b.i][a.i] > 45 && b.sir && b.sir.tip === 'ask' && b.sir.h === a.i && !b.sir.acik ? this.sirN(b.i) : this.huyN(b.i, 6, b.huy[6] < .5)], bas: 'Sabaha kadar yanan lamba' }); } });
    ek2('siparis', () => { const k = DUKKAN.filter(k => d.yer[k].acik && d.yer[k].sahip != null); if (k.length < 2) return; const [x, y] = this.kar(k), p = d.kisi[d.yer[x].sahip], q = d.kisi[d.yer[y].sahip]; d.yer[x].kasa += 120; d.yer[x].un += 8; d.yer[y].kasa -= 70; d.yer[y].un -= 8; this.af(q.i, p.i, -18); const e = this.olay('siparis', [p.i, q.i], `Anakaranın büyük siparişi ${ek(q.ad, 'e')} değil, ${ek(p.ad, 'e')} gitti.`, { onem: 3, neden: [this.huyN(p.i, 1, p.huy[1] < .5)], bas: 'Büyük sipariş el değiştirdi' }); if (q.huy[5] > .45) q.inanc.push({ tip: 'kotu', k: p.i, e, t: d.t }); this.uz(q.i, e, 16); });
    ek2('hirsizlik', () => { const k = DUKKAN.filter(k => d.yer[k].acik && d.yer[k].sahip != null); if (!k.length) return; const x = this.sec(k), sh = d.kisi[d.yer[x].sahip], c = this.burada.filter(q => q !== sh).sort((x, y) => x.huy[2] * 100 + x.para * .1 - y.huy[2] * 100 - y.para * .1)[0]; if (!c) return; d.yer[x].kasa -= 80; c.para += 80; const e = this.olay('hirsizlik', [c.i, sh.i], `${c.ad} gece ${Y[x].in} kasasından para aldı.`, { onem: 4, ozel: 1, ani: 0, neden: [c.para < 120 ? { t: 'huy', k: c.i, m: `${ek(c.ad, 'in')} parası bitmişti.` } : this.huyN(c.i, 2, 1)] }); c.ani.push({ e, t: d.t });
      const z = this.burada.filter(q => q !== sh && q !== c).sort((x, y) => A[sh.i][x.i] - A[sh.i][y.i])[0]; if (z) { const f = this.olay('supheli', [sh.i, z.i], `${Y[x].ad} soyuldu. ${sh.ad} ${ek(z.ad, 'den')} şüpheleniyor.`, { onem: 4, yer: x, neden: [e, this.sonOlay(sh.i, z.i, ['tartis', 'kus', 'yuzles', 'eski'], 30)], bas: `${Y[x].ad} soyuldu` }); this.af(z.i, sh.i, -25); sh.inanc.push({ tip: 'kotu', k: z.i, e: f, t: d.t, yalan: 1 }); } });
    ek2('balik', () => { for (const p of this.burada) p.nes += 8; const j = l.find(p => p.huy[6] > .5) || a; j.para += 60; this.olay('balik', [j.i], `Sahile balık vurdu. ${j.ad} sepetleri bütün sokağa dağıttı.`, { onem: 2, neden: [this.huyN(j.i, j.huy[6] > .5 ? 6 : 0, j.huy[6] <= .5 && j.huy[0] < .5)], bas: 'Her evde balık kokusu' }); for (const p of this.burada) if (p !== j) this.af(p.i, j.i, 7); });
    ek2('elestiri', () => { const b = l.find(q => q !== a && q.is && Y[q.is].dukkan && d.yer[q.is].sahip === q.i); if (!b) return; d.yer[b.is].un -= 14; const e = this.olay('elestiri', [a.i, b.i], `${a.ad} herkesin önünde ${ek(b.ad, 'in')} işini beğenmediğini söyledi.`, { onem: 3, yer: b.is, neden: [this.huyN(a.i, a.huy[2] > .6 ? 2 : 3)], bas: `${Y[b.is].ad} için ağır sözler` }); this.af(b.i, a.i, -20); this.uz(b.i, e, 14 + b.huy[6] * 20); b.inanc.push({ tip: 'kotu', k: a.i, e, t: d.t }); });
    const s = this.sec(o); d.gunOlay = don.concat(s[0]).slice(-5); d.sonOne = (d.sonOne || []).concat(a.i).slice(-6); if (s[0] === 'dogum') d.dogdu = (d.dogdu || []).concat(a.i); s[1]();
  }
  secimYap() {
    const d = this.d, ad = this.burada.filter(p => (p.i < 12 || p.yerli) && !p.misafir).map(p => ({ p, w: (p.hayal && p.hayal.tip === 'baskan' ? 60 : 0) + p.huy[1] * 40 + (d.secim.baskan === p.i ? 18 : 0) + this.r() * 15 })).sort((a, b) => b.w - a.w).slice(0, 2).map(x => x.p);
    if (ad.length < 2) return; let o = [0, 0], kim = null;
    for (const q of this.burada) { const f = (q === ad[0] ? 300 : d.A[q.i][ad[0].i]) - (q === ad[1] ? 300 : d.A[q.i][ad[1].i]); o[f >= 0 ? 0 : 1]++; if (q !== ad[0] && q !== ad[1]) kim = kim || q; }
    const k = o[0] >= o[1] ? 0 : 1, kz = ad[k], kb = ad[1 - k], eski = d.secim.baskan; d.secim = { gun: this.gun + 14, baskan: kz.i };
    const dusman = this.burada.find(q => q !== kb && this.kusmu(q.i, kb.i));
    const e = this.olay('secim', [kz.i, kb.i], `${kz.ad} ${Math.max(...o)}-${Math.min(...o)} oyla belediye başkanı seçildi. ${kb.ad} kaybetti.`, { onem: 5, neden: [dusman ? this.kusmu(dusman.i, kb.i) : null, this.huyN(kz.i, kz.huy[0] > .55 ? 0 : 1)], yer: 'belediye', bas: eski === kz.i ? `${kz.ad} yeniden başkan` : `Yeni başkan ${kz.ad}` });
    this.uz(kb.i, e, 35); this.af(kb.i, kz.i, -16); kz.nes = 95; if (kz.hayal && kz.hayal.tip === 'baskan') { kz.hayal.bitti = true; kz.hayal.il = 100; setTimeoutHayal(this, kz); }
  }

  /* ---------- günlük ---------- */
  gunlukYaz() {
    for (const p of this.burada) {
      if (!p.sir) continue;
      const bu = p.ani.filter(a => this.d.t - a.t < GUN).map(a => this.bul(a.e)).filter(Boolean).sort((a, b) => b.onem - a.onem).slice(0, 2);
      const c = bu.map(e => LM.gunlukCumle(this, p, e)).filter(Boolean);
      if (!c.length) { const on = p.gunluk.flatMap(g => g.m); let m, n = 0; do m = LM.gunlukBos(this, p); while (on.includes(m) && n++ < 6); c.push(m); }
      else if (this.r() < .4) c.push(LM.gunlukDuygu(this, p));
      if (p.benG === this.gun) c.push(this.sec(['Bugün yaptıklarımı uzaktan izledim sanki. Ellerim benimdi, kararlar değildi.', 'Akşam olunca düşündüm: bunların hiçbirini yapacak değildim bugün.', 'Bugün başka biri gibiydim. Fena da değildi.']));
      else if (p.fisG === this.gun) c.push(this.sec(['Bugün içimden bir ses konuştu. Benim sesim değildi.', 'O an neden öyle yaptım, hâlâ bilmiyorum.', 'Sanki birisi elimden tutup beni götürdü.']));
      let ip = null; if (!p.sir.acik && this.r() < .6) { const l = [0, 1, 2].filter(i => !p.sir.ip[i] && !p.gunluk.some(g => g.ip === i)); if (l.length) { ip = l[0]; } }
      p.gunluk.push({ g: this.gun, m: c, ip, ev: bu.map(e => e.id) }); if (p.gunluk.length > 6) p.gunluk.shift();
    }
  }
  /* oyuncu günlüğü okur: o kişinin bildikleri açılır, ipucu düşer */
  oku(i) {
    const d = this.d, p = d.kisi[i], yeni = { ipucu: null, acilan: 0 };
    if (p.okundu !== this.gun) { if (!d.serbest) { if (d.okuma <= 0) return null; d.okuma--; } p.okundu = this.gun; }
    p.ani.forEach(a => { if (!d.bilinen[a.e]) { d.bilinen[a.e] = 1; yeni.acilan++; } });
    d.ev.forEach(e => { if (e.t === 0 && e.kim.includes(i) && !d.bilinen[e.id]) { d.bilinen[e.id] = 1; yeni.acilan++; } });
    if (p.sir && !p.sir.acik) for (const g of p.gunluk) if (g.ip != null && !p.sir.ip[g.ip] && yeni.ipucu === null && p.ipG !== this.gun) { p.ipG = this.gun; p.sir.ip[g.ip] = 1; yeni.ipucu = g.ip; }
    if (p.sir && !p.gunluk.length && !p.sir.ip[0]) { p.sir.ip[0] = 1; yeni.ipucu = 0; }
    return yeni;
  }
  /* gece birini yakalamak da ipucudur */
  gozle(i) { const p = this.d.kisi[i]; if (p.ey.tip !== 'sir' || p.yol || !p.sir || p.sir.acik) return null; const k = [0, 1, 2].find(x => !p.sir.ip[x]); if (k === undefined || p.gozG === this.gun) return null; p.gozG = this.gun; p.sir.ip[k] = 1; return k; }
  ipSay(i) { const s = this.d.kisi[i].sir; return s ? s.ip.reduce((a, b) => a + b, 0) : 0; }
  secenekler(i) {
    const p = this.d.kisi[i], s = p.sir, l = Object.keys(LM.SIR).filter(k => k !== s.tip), q = []; let x = s.seed;
    while (q.length < 3) { x = (x * 9301 + 0.49297) % 1; const k = l.splice(Math.floor(x * l.length), 1)[0]; q.push(k); }
    q.splice(Math.floor(((x * 9301 + .1) % 1) * 4), 0, s.tip);
    return q.map((k, n) => { let h = s.h; if (k !== s.tip) { const u = this.d.kisi.filter(z => z.i !== i && z.i < 12 && z.i !== p.es); h = u[(Math.floor(s.seed * 97) + n * 3) % u.length].i; } return { k, ad: LM.SIR[k].ad(h != null ? this.ad(h) : '') }; });
  }
  tahmin(i, k) {
    const d = this.d, s = d.kisi[i].sir; if (s.yanlis === this.gun || d.cozulen[i]) return null;
    if (s.tip === k) { d.cozulen[i] = 'sen'; d.etki = Math.min(10, d.etki + 1); return true; } s.yanlis = this.gun; return false;
  }

  /* ---------- "Neden?" zinciri ---------- */
  nedenZinciri(id, der = 0, gor = {}) {
    const d = this.d, e = this.bul(id); if (!e || gor[id]) return null; gor[id] = 1;
    const n = { tip: 'olay', e, acik: !!d.bilinen[id], alt: [] };
    if (!n.acik) return n;
    if (der < 6) for (const x of e.neden) {
      if (typeof x === 'number') { const c = this.nedenZinciri(x, der + 1, gor); if (c) n.alt.push(c); }
      else if (x.t === 'sir') { if (this.d.kisi[x.k].sir) n.alt.push({ tip: 'sir', k: x.k, acik: !!d.cozulen[x.k], alt: [] }); }
      else n.alt.push({ tip: x.t, k: x.k, m: x.m, acik: true, alt: [] });
    }
    return n;
  }
  kilit(n) { return n ? (n.acik ? 0 : 1) + n.alt.reduce((t, c) => t + this.kilit(c), 0) : 0; }
  dosyaKontrol(id) { const d = this.d, k = 'd' + id; if (d.cozulen[k]) return false; const z = this.nedenZinciri(id); if (!z || this.kilit(z)) return false; d.cozulen[k] = 1; d.etki = Math.min(10, d.etki + 1); d.sayac.dosya = (d.sayac.dosya || 0) + 1; return true; }

  /* ---------- gazete ---------- */
  gazeteBas() {
    const d = this.d, bu = d.ev.filter(e => d.t - e.t < GUN && e.t > 0 || this.gun === 1 && e.tip === 'kus');
    const agir = e => e.onem * 10 + e.neden.length * 2 - (e.tip === 'kus' && this.gun > 1 ? 4 : 0) - (d.gazete.slice(-2).some(g => g.man && this.bul(g.man) && this.bul(g.man).tip === e.tip) ? 9 : 0);
    const l = bu.filter(e => e.bas && e.onem >= 2).sort((a, b) => agir(b) - agir(a));
    const man = l[0], yan = l.slice(1).filter(e => !e.kim.length || !man || e.tip !== 'kus' || !e.kim.every(k => man.kim.includes(k))).slice(0, 3);
    const mutlu = this.burada.filter(p => p.i < 12 || p.yerli).sort((a, b) => b.nes - a.nes);
    /* soru: cevabı kilitli olan en önemli olay */
    const acik = [man].concat(yan).filter(Boolean).find(e => this.nedenZinciri(e.id, 0, {}) && this.kilit(this.nedenZinciri(e.id)) > 0);
    const ks = d.kisi.find(p => p.sir && p.sir.tip === 'kose' && !p.gitti);
    const ilan = []; for (const k of DUKKAN) if (!d.yer[k].acik) ilan.push(k === 'bos' ? 'Liman sokağında boş dükkân. Sahibini arıyor.' : `${Y[k].ad} devren satılık.`);
    const iss = this.burada.filter(p => !p.is && !p.misafir); if (iss.length) ilan.push(`${iss.map(p => p.ad).join(', ')} iş arıyor.`);
    if (d.secim.gun >= this.gun && d.secim.gun - this.gun < 3) ilan.push(d.secim.gun === this.gun ? 'Seçim bugün, saat 18.00.' : `Seçime ${d.secim.gun - this.gun} gün.`);
    d.gazete.push({ g: this.gun, man: man && man.id, yan: yan.map(e => e.id), soru: acik && acik.id, hava: d.hava, mutlu: mutlu[0] && mutlu[0].i, uzgun: mutlu.length && mutlu[mutlu.length - 1].i, ilan: ilan.slice(0, 3), kose: ks ? LM.kose(this, ks) : null });
    if (d.gazete.length > 30) d.gazete.shift();
  }

  /* ---------- görünmez güç ---------- */
  mektupGonder(kime, tip, kim) {
    const d = this.d; if (!this.ode(1)) return null;
    d.mektup.push({ kime, tip, kim, t: d.t + Math.round(this.ar(25, 60)) }); d.sayac.mektup = (d.sayac.mektup || 0) + 1; return true;
  }
  posta() {
    const d = this.d; if (this.saat < 7 || this.saat > 21.5) return;
    d.mektup = d.mektup.filter(m => {
      if (m.t > d.t) return true; const p = d.kisi[m.kime], q = m.kim != null ? d.kisi[m.kim] : null; if (p.gitti) return true;
      const sen = { t: 'sen', m: { sever: `Mektubunda "${q && q.ad} seni seviyor" yazdın.`, kotu: `Mektubunda "${q && q.ad} arkandan konuşuyor" yazdın.`, ozur: `Mektubunda "${q && q.ad} barışmak istiyor" yazdın.`, sir: 'Mektubunda "Sırrını biliyorum" yazdın.', hayal: 'Mektubunda "Hayalinin peşinden git" yazdın.' }[m.tip] };
      const okuyamaz = p.sir && p.sir.tip === 'okuma' && !p.sir.acik;
      if (okuyamaz) { const y = this.burada.filter(z => z !== p && !this.kusmu(p.i, z.i)).sort((a, b) => d.A[p.i][b.i] - d.A[p.i][a.i])[0]; this.olay('mektup', [p.i, y.i], `${p.ad} gelen mektubu açmadan ${ek(y.ad, 'e')} götürdü, "Gözlüğüm yok, sen oku" dedi.`, { onem: 2, neden: [sen, this.sirN(p.i)], bas: 'Açılmayan mektup' }); }
      const inan = this.r() > p.suphe * .6 - (m.tip === 'hayal' || m.tip === 'sir' ? .5 : 0);
      if (!inan) { this.olay('mektup', [p.i], `${p.ad} isimsiz mektubu okuyup sobaya attı.`, { onem: 1, neden: [sen, { t: 'huy', k: p.i, m: `${p.ad} artık isimsiz mektuplara güvenmiyor.` }], bas: 'Bir mektup küle döndü' }); return false; }
      const e = this.olay('mektup', [p.i], { sever: `${p.ad} isimsiz bir mektup buldu ve kızardı.`, kotu: `${p.ad} isimsiz bir mektup buldu. Yüzü düştü.`, ozur: `${p.ad} isimsiz mektubu üç kez okudu.`, sir: `${p.ad} isimsiz mektubu okuyunca kapıyı kilitledi.`, hayal: `${p.ad} isimsiz mektubu katlayıp cebine koydu.` }[m.tip], { onem: 2, neden: [sen], bas: `${ek(p.ad, 'e')} isimsiz mektup` });
      if (m.tip === 'sever') { p.inanc.push({ tip: 'sever', k: q.i, e, t: d.t }); this.af(p.i, q.i, 8); if (this.uygun(p.i, q.i)) { this.lo(p.i, q.i, 22 + p.huy[4] * 22); if (p.es != null) this.lo(p.i, p.es, -10 * (1 - p.huy[2])); } }
      if (m.tip === 'kotu') { p.inanc.push({ tip: 'kotu', k: q.i, e, t: d.t, yalan: !(d.A[q.i][p.i] < -5) }); this.af(p.i, q.i, -14); p.nes -= 8; }
      if (m.tip === 'ozur') { p.inanc.push({ tip: 'ozur', k: q.i, e, t: d.t }); this.af(p.i, q.i, 14); }
      if (m.tip === 'hayal') { p.coskun = d.t + 3 * GUN; p.coskunE = e; p.nes = kis(p.nes + 15, 0, 100); if (p.hayal) p.hayal.il = Math.min(99, p.hayal.il + 10); if (p.is && Y[p.is].dukkan && d.yer[p.is].sahip !== p.i && p.huy[3] > .55 && this.r() < .3) { const k = p.is, sh = d.yer[k].sahip; p.is = null; p.rol = 'hayalinin peşinde'; this.olay('istifa', [p.i].concat(sh != null ? [sh] : []), `${p.ad} ${Y[k].de}ki işinden ayrıldı. "Artık kendi yolum" dedi.`, { onem: 3, neden: [e, this.huyN(p.i, 3)], bas: `${p.ad} işi bıraktı` }); } }
      if (m.tip === 'sir' && p.sir && !p.sir.acik) {
        p.korku = e; if (this.r() < p.huy[2] * .45 * (p.huy[3] + .4)) { const f = this.ifsa(p, [e, this.huyN(p.i, 2)]); const o = this.bul(f); o.metin = `${p.ad} meydana çıkıp her şeyi anlattı. ` + o.metin; }
        else { this.uz(p.i, e, 40); if (q && q.i !== p.i) p.inanc.push({ tip: 'kotu', k: q.i, e, t: d.t, yalan: 1 }); else { const z = this.burada.filter(z => z !== p).sort((a, b) => d.A[p.i][a.i] - d.A[p.i][b.i])[0]; p.inanc.push({ tip: 'kotu', k: z.i, e, t: d.t, yalan: 1 }); } }
      }
      return false;
    });
  }
  firtina() {
    const d = this.d; if (d.hava === 'firtina' || !this.ode(2)) return null; d.hava = 'firtina'; d.yagis = 420; d.firtE = this.olay('firtina', [], 'Ufuk karardı, ada üzerine fırtına çöktü.', { onem: 4, neden: [{ t: 'sen', m: 'Fırtınayı sen gönderdin.' }], bas: 'Fırtına adayı vurdu' });
    for (const p of this.burada) if (!p.kon && (p.ey.tip !== 'uyu')) { if (p.yol) { p.yer = p.yol.kalan < p.yol.top / 2 ? p.yol.b : p.yol.a; p.yol = null; p.nok = this.bosNokta(p); } this.karar(p); }
    return true;
  }
  firtinaBitti() {
    const d = this.d, e = d.firtE, ac = this.kar(DUKKAN.filter(k => d.yer[k].acik)), k = ac[0];
    if (k) { const y = d.yer[k]; y.hasar = 3; y.kasa -= 95; y.un -= 8; y.hasarE = this.olay('hasar', y.sahip != null ? [y.sahip] : [], `Fırtına ${Y[k].in} çatısını söktü.`, { onem: 4, neden: [e], yer: k, bas: `${Y[k].ad} çatısız kaldı` }); }
    const g = this.burada.filter(p => p.ey.tip !== 'uyu'), c = this.kar(g).sort((a, b) => b.huy[3] - a.huy[3])[0], z = this.kar(g.filter(p => p !== c))[0];
    if (c && z) { const k2 = this.kusmu(c.i, z.i), f = this.olay('kurtar', [c.i, z.i], `${c.ad} dalgaların arasından ${ek(z.ad, 'i')} çekip çıkardı.`, { onem: 5, neden: [e, this.huyN(c.i, 3)], yer: 'iskele', bas: `${c.ad} bir can kurtardı` }); this.af(z.i, c.i, 45); this.af(c.i, z.i, 20); if (this.uygun(z.i, c.i)) this.lo(z.i, c.i, 28); if (k2) this.baris(z.i, c.i, [f]); }
    const yr = {}; g.forEach(p => { if (!p.yol && !p.yer.startsWith('ev')) (yr[p.yer] = yr[p.yer] || []).push(p); });
    for (const y in yr) for (const a of yr[y]) for (const b of yr[y]) if (a !== b) this.af(a.i, b.i, 7);
    d.kisi.forEach(p => { if (p.hayal && p.hayal.tip === 'tekne' && !p.hayal.bitti) { p.hayal.il = Math.max(0, p.hayal.il - 25); } });
  }
  yabanci(tip) {
    const d = this.d, T = LM.MISAFIR[tip]; const var0 = d.kisi.find(p => p.ad === T.ad); if (d.kisi.some(p => p.misafir && !p.gitti) || var0 && !var0.gitti || !this.ode(3)) return null;
    let p = var0; const i = p ? p.i : d.kisi.length;
    if (!p) { p = this.kisiYap(i, T, T.huy.slice(), 'han'); d.kisi.push(p); d.A.forEach(r => r.push(Math.round(this.ar(-5, 12)))); d.L.forEach(r => r.push(0)); d.A.push(d.kisi.map(() => 8)); d.L.push(d.kisi.map(() => 0)); }
    p.gitti = false; p.rol = T.rol; p.para = tip === 'tuccar' ? 900 : 120; p.yer = 'iskele'; p.nok = 0; p.yol = p.kon = null; p.en = 80; p.tok = 50; p.nes = 75; p.dert = null; p.ey = { tip: 'gez', neden: 'Vapurdan yeni indi', son: d.t + 15, sure: 15 };
    const e = this.olay('yabanci', [i], { tuccar: `${p.ad} adında zengin bir tüccar vapurdan indi.`, sair: `${p.ad} adında bir şair vapurdan indi.`, ozan: `${p.ad} adında bir ozan vapurdan indi.`, mufettis: `${p.ad} adında bir müfettiş vapurdan indi. Herkese soru soruyor.` }[tip], { onem: 4, neden: [{ t: 'sen', m: 'Bu yabancıyı kasabaya sen çağırdın.' }], yer: 'iskele', bas: 'Kasabada bir yabancı' });
    p.misafir = { tip, son: this.gun + 6, e }; d.vapurT = d.t;
    if (tip === 'sair' || tip === 'ozan') for (const q of this.burada) if (q !== p && this.uygun(q.i, i)) this.lo(q.i, i, 10 + q.huy[4] * 30);
    return true;
  }
  senlikYap() { const d = this.d; if (d.senlik || !this.ode(2)) return null; let b = (this.gun - 1) * GUN + 17 * 60; if (this.saat > 19) b += GUN; const e = this.olay('senlik', [], 'Meydana fenerler asıldı. Bu akşam şenlik var.', { onem: 3, neden: [{ t: 'sen', m: 'Şenliği sen başlattın.' }], yer: 'meydan', bas: 'Meydanda şenlik' }); d.senlik = { bas: Math.max(b, d.t), son: b + 330, e, tip: 'senlik' }; return true; }
  kese(i) {
    const d = this.d, p = d.kisi[i]; if (!this.ode(1)) return null; const sen = { t: 'sen', m: `${ek(p.ad, 'in')} kapısına para kesesini sen bıraktın.` };
    if (p.huy[2] > .72 && p.para > 50 && this.r() < .6) { const z = this.burada.filter(q => q !== p).sort((a, b) => a.para - b.para)[0]; z.para += 120; this.af(z.i, i, 30); for (const q of this.burada) if (q !== p) this.af(q.i, i, 6); this.olay('kese', [i, z.i], `${p.ad} kapısında bulduğu keseyi en çok ihtiyacı olana, ${ek(z.ad, 'e')} verdi.`, { onem: 3, neden: [sen, this.huyN(i, 2)], bas: `${ek(p.ad, 'den')} beklenmedik iyilik` }); }
    else { p.para += 120; p.nes = kis(p.nes + 18, 0, 100); if (p.is && d.yer[p.is].sahip === i && d.yer[p.is].kasa < 30) { d.yer[p.is].kasa += 110; p.para -= 110; this.olay('kese', [i], `${p.ad} kapısında bir kese buldu, parayı dükkânın borcuna yatırdı.`, { onem: 2, ozel: 1, neden: [sen], bas: `${Y[p.is].ad} nefes aldı` }); } else this.olay('kese', [i], `${p.ad} kapısında bir kese para buldu ve kimseye söylemedi.`, { onem: 2, ozel: 1, neden: [sen, this.huyN(i, 2, 1)], bas: `${p.ad} bugün cömertti` }); }
    return true;
  }
  /* ---------- yönlendirme ---------- */
  ode(n) { const d = this.d; if (d.serbest) return true; if (d.etki < n) return false; d.etki -= n; return true; }
  uyar(p, n) {
    const o = p.uyan || 0; p.uyan = Math.min(100, o + n); p.fisG = this.gun;
    if (o < 60 && p.uyan >= 60) this.olay('uyanis', [p.i], `${p.ad} meydanda durup göğe baktı: "Beni biri yönetiyor."`, { onem: 4, neden: [{ t: 'sen', m: `${ek(p.ad, 'e')} çok sık dokundun.` }], bas: `${p.ad}: "Bu düşünceler benim değil"` });
  }
  /* fısıltının dinlenme ihtimali, yüzde */
  fisSans(i, tip, k) {
    const d = this.d, p = d.kisi[i], h = p.huy; let x = .97; const a = k != null ? d.A[i][k] : 0;
    if (tip === 'cal') x -= h[2] * .55; if (tip === 'ilan') x -= (1 - h[3]) * .25; if (tip === 'flort' && p.es != null && p.es !== k) x -= h[2] * .45; if (tip === 'tartis') x -= Math.max(0, a) / 250; if (tip === 'ozur') x -= Math.max(0, -a) / 300; if (tip === 'ayril') x -= d.L[i][k] / 220; if (tip === 'sirac') x -= .15 + (a < 10 ? .15 : 0); if (tip === 'istifa') x -= (1 - h[3]) * .3;
    if ((p.uyan || 0) >= 60) x -= .3; return Math.round(kis(x, .1, .97) * 100);
  }
  /* kime ne fısıldanabilir */
  fisKim(i, tip) {
    const d = this.d, p = d.kisi[i], l = this.burada.filter(q => q !== p);
    return { sohbet: l, tartis: l, ozur: l.filter(q => this.kusmu(i, q.i) || d.A[i][q.i] < 5), flort: l.filter(q => this.uygun(i, q.i)), ilan: p.es != null ? [] : l.filter(q => this.uygun(i, q.i)), sirac: p.sir && !p.sir.acik ? l.filter(q => !p.sir.bilen.includes(q.i)) : [], evlen: p.es != null && !p.evli ? l.filter(q => q.i === p.es) : [], ayril: p.es != null ? l.filter(q => q.i === p.es) : [] }[tip] || [];
  }
  fisilda(i, tip, k) {
    const d = this.d, p = d.kisi[i]; if (!p || p.gitti) return null; const ks = typeof k === 'number'; if (ks && !this.fisKim(i, tip).some(q => q.i === k)) return null;
    if (tip === 'istifa' && (!p.is || d.yer[p.is].sahip === i)) return null; if (!this.ode(1)) return null;
    const AD = { sohbet: q => `${ek(q, 'le')} konuş`, tartis: q => `${ek(q, 'le')} kavga et`, ozur: q => `${ek(q, 'den')} özür dile`, flort: q => `${ek(q, 'e')} kur yap`, ilan: q => `${ek(q, 'e')} aşkını söyle`, sirac: q => `${ek(q, 'e')} sırrını anlat`, evlen: q => `${ek(q, 'e')} evlenme teklif et`, ayril: q => `${ek(q, 'den')} ayrıl`, git: y => `${Y[y].e} git`, cal: y => `${Y[y].in} kasasından para al`, istifa: () => 'İşi bırak', hayal: () => 'Hayalin için çalış', uyu: () => 'Eve gidip uyu', cocuk: q => `${ek(q, 'le')} bir aile kur` };
    const soz = AD[tip](ks ? this.ad(k) : k); this.uyar(p, 11); d.sayac.fis = (d.sayac.fis || 0) + 1;
    if (this.r() * 100 > this.fisSans(i, tip, ks ? k : null)) { this.olay('direnc', [i], `${p.ad} içindeki sesi duydu ama dinlemedi: "${soz}"`, { onem: 1, neden: [{ t: 'sen', m: `"${soz}" diye fısıldadın.` }, (p.uyan || 0) >= 60 ? { t: 'huy', k: i, m: `${p.ad} birinin onu yönettiğini düşünüyor.` } : this.huyN(i, tip === 'cal' || tip === 'flort' ? 2 : 3, !(tip === 'cal' || tip === 'flort') && p.huy[3] < .5)] }); return 'hayir'; }
    p.fis = { tip, k: ks ? k : null, yer: ks ? null : k || null, soz, t: d.t, sen: { t: 'sen', m: `${ek(p.ad, 'e')} "${soz}" diye fısıldadın.` } };
    p.akil = [{ n: `İçinden bir ses: "${soz}"`, tip: 'fis', y: 94, s: true }].concat(p.akil.slice(0, 2).map(x => ({ ...x, s: false, y: Math.max(1, Math.round(x.y * .06)) })));
    if (p.kon) { p.kon.son = Math.min(p.kon.son, d.t + 2); const q = d.kisi[p.kon.k]; if (q.kon) q.kon.son = Math.min(q.kon.son, d.t + 2); }
    if (p.yol && p.yol.kalan > 3) { const a = p.yol; if (a.kalan > a.top / 2) { p.yol = { a: a.b, b: a.a, top: a.top, kalan: a.top - a.kalan + 1 }; } }
    return true;
  }
  yuru(p, yer, tip, neden, sure, x) { if (p.yer !== yer) { const y = LM.yol(p.yer, yer); p.yol = { a: p.yer, b: yer, top: y.d / 1.4, kalan: y.d / 1.4 }; } p.ey = { tip, neden, sure, son: p.yol ? 1e12 : this.d.t + sure, ...x }; }
  fisTik(p) {
    const d = this.d, f = p.fis, bit = () => { p.fis = null; }; if (d.t - f.t > 420) { bit(); p.ey.son = d.t; return; }
    const N = f.ben ? f.soz : `İçinden bir ses: "${f.soz}"`, zorla = g => { this.zor = f.sen; try { g(); } finally { this.zor = null; } };
    if (f.k != null) {
      const q = d.kisi[f.k]; if (q.gitti) { bit(); p.ey.son = d.t; return; } const he = q.yol ? q.yol.b : q.yer;
      if (p.yer !== he) return this.yuru(p, he, 'ziyaret', N, 30, { k: q.i }); p.ey.tip = 'ziyaret'; p.ey.neden = N; if (q.yol || q.kon) return;
      if (q.ey.tip === 'uyu') { q.ey = { tip: 'evde', neden: 'Kapısı çalındı', sure: 30, son: d.t + 30 }; q.en = Math.max(q.en, 25); }
      bit(); const sure = 22, i = p.i, j = q.i; if (!this.fisKim(i, f.tip).includes(q)) { p.ey.son = d.t; return; } p.kon = { k: j, son: d.t + sure, t: f.tip, b: 1 }; q.kon = { k: i, son: d.t + sure, t: f.tip }; p.ey.son = d.t + sure; this.sonEv = null;
      zorla(() => {
        if (f.tip === 'ozur' && !this.kusmu(i, j)) { this.af(j, i, 16); this.af(i, j, 8); this.sonEv = this.olay('fisozur', [i, j], `${p.ad} ${ek(q.ad, 'in')} gönlünü aldı.`, { onem: 2, yer: p.yer, bas: `${p.ad} ilk adımı attı` }); }
        else { if (f.tip === 'flort') { this.lo(i, j, 10); } this['k_' + f.tip](p, q); }
        if (!this.sonEv && !f.ben) this.sonEv = this.olay('fis', [i, j], { sohbet: `${p.ad} durup dururken ${ek(q.ad, 'in')} yanına gitti, uzun uzun konuştular.`, flort: `${p.ad} ${ek(q.ad, 'e')} kur yaptı, ${q.ad} konuyu değiştirdi.` }[f.tip] || `${p.ad} ile ${q.ad} uzun uzun konuştu.`, { onem: 2, yer: p.yer });
      }); p.kon.e = q.kon.e = this.sonEv || null; this.sonEv = null; return;
    }
    if (f.tip === 'hayal') { bit(); p.coskun = Math.max(p.coskun || 0, d.t + 600); return this.yuru(p, p.hayal ? LM.HAYAL[p.hayal.tip].yer : 'park', 'hayal', N, 120); }
    if (f.tip === 'uyu') { bit(); p.en = Math.min(p.en, 30); return this.yuru(p, p.ev, 'uyu', N, 360); }
    if (f.tip === 'istifa') { bit(); const k = p.is; p.ey.son = d.t; if (!k) return; const sh = d.yer[k].sahip; p.is = null; p.rol = 'işsiz'; zorla(() => this.olay('istifa', sh != null ? [p.i, sh] : [p.i], `${p.ad} önlüğünü masaya bırakıp ${Y[k].de}ki işinden ayrıldı.`, { onem: 4, yer: k, bas: `${p.ad} işi bıraktı` })); if (sh != null) this.af(sh, p.i, -25); return; }
    if (p.yer !== f.yer) return this.yuru(p, f.yer, f.tip === 'cal' ? 'sir' : 'gez', N, 60); bit(); p.ey.son = d.t + 60;
    if (f.tip === 'cal') { const y = d.yer[f.yer], n = 90; y.kasa -= n; p.para += n; p.nes -= 10; const g = this.burada.filter(q => q !== p && q.yer === f.yer && !q.yol && q.ey.tip !== 'uyu')[0], sh = y.sahip != null && y.sahip !== p.i ? d.kisi[y.sahip] : null;
      zorla(() => { const e = this.olay('hirsizlik', sh ? [p.i, sh.i] : [p.i], `${p.ad} ${Y[f.yer].in} kasasından para aldı.${g ? ` ${g.ad} gördü.` : ' Kimse görmedi.'}`, { onem: 4, ozel: g ? 0 : 1, yer: f.yer, bas: g ? `${p.ad} suçüstü yakalandı` : `${LM.bb(Y[f.yer].in)} kasası eksik çıktı` }); if (g) { for (const q of this.burada) if (q !== p) this.af(q.i, p.i, -14); if (sh) { this.af(sh.i, p.i, -25); sh.inanc.push({ tip: 'kotu', k: p.i, e, t: d.t }); } this.uz(p.i, e, 30); } }); }
  }
  duygu(i, tip, k) {
    const d = this.d, p = d.kisi[i]; if (!p || p.gitti || !this.ode(1)) return null; this.uyar(p, 9);
    const AD = { nese: 'neşe', ofke: 'öfke', keder: 'keder', huzur: 'huzur', korku: 'korku', ask: 'aşk' }, sen = { t: 'sen', m: `${ek(p.ad, 'in')} içine ${AD[tip]} bıraktın.` };
    const M = { nese: `${p.ad} sebepsiz yere gülmeye başladı.`, ofke: `${ek(p.ad, 'in')} içinde birden bir öfke kabardı.`, keder: `${p.ad} birden ağlamaklı oldu.`, huzur: `${p.ad} uzun zamandır ilk kez derin bir nefes aldı.`, korku: `${p.ad} arkasına bakıp eve doğru hızlandı.`, ask: k != null ? `${p.ad} bir anda ${ek(this.ad(k), 'i')} başka gözle görmeye başladı.` : '' };
    const e = this.olay('duygu', tip === 'ask' ? [i, k] : [i], M[tip], { onem: 2, neden: [sen], bas: `${p.ad} bugün bir tuhaf` });
    if (tip === 'nese') { p.nes = 98; p.dert = null; } if (tip === 'huzur') { p.dert = null; p.nes = Math.max(p.nes, 65); p.inanc = p.inanc.filter(x => x.tip !== 'kotu'); } if (tip === 'keder') { this.uz(i, e, 70); p.nes = Math.min(p.nes, 15); } if (tip === 'korku') this.uz(i, e, 60);
    if (tip === 'ofke') { p.nes = Math.min(p.nes, 25); const z = this.burada.filter(q => q !== p).sort((a, b) => d.A[i][a.i] - d.A[i][b.i])[0]; this.af(i, z.i, -20); p.inanc.push({ tip: 'kotu', k: z.i, e, t: d.t }); } if (tip === 'ask' && k != null) { this.lo(i, k, 60); this.af(i, k, 20); if (p.es != null && p.es !== k) this.lo(i, p.es, -25); }
    if (!p.yol && !p.kon && !p.fis) p.ey.son = Math.min(p.ey.son, d.t + 2); return true;
  }
  huyDegis(i, n, yon) { const p = this.d.kisi[i]; if (!p || p.gitti || !this.ode(2)) return null; this.uyar(p, 16); p.huy[n] = kis(p.huy[n] + yon * .4, .05, .98); const a = yon > 0 ? LM.HUYAD[n] : LM.HUYTERS[n]; this.olay('huydeg', [i], `${p.ad} bir sabah ${a} biri olarak uyandı.`, { onem: 3, neden: [{ t: 'sen', m: `${ek(p.ad, 'in')} huyunu sen değiştirdin.` }], bas: `${ek(p.ad, 'i')} tanıyan kalmadı` }); return true; }
  unuttur(i, j) {
    const d = this.d, p = d.kisi[i], q = d.kisi[j]; if (!p || !q || p.gitti || !this.ode(2)) return null; this.uyar(p, 16); const kus = this.kusmu(i, j), es = p.es === j; delete d.kus[this.an(i, j)]; d.A[i][j] = 4; d.L[i][j] = 0; if (kus) d.A[j][i] = Math.max(d.A[j][i], -10); p.inanc = p.inanc.filter(x => x.k !== j); p.ani = p.ani.filter(a => { const e = this.bul(a.e); return e && !e.kim.includes(j); }); if (p.dert) { const e = this.bul(p.dert.e); if (e && e.kim.includes(j)) p.dert = null; }
    const e = this.olay('unutma', [i, j], es ? `${p.ad} sabah ${ek(q.ad, 'e')} baktı ve "Siz kimsiniz?" dedi.` : `${p.ad} ${ek(q.ad, 'le')} yaşadığı her şeyi unuttu.`, { onem: es ? 5 : 3, neden: [{ t: 'sen', m: `${ek(p.ad, 'in')} aklından ${ek(q.ad, 'i')} sen sildin.` }], bas: es ? `${p.ad} ${ek(q.ad, 'i')} tanımadı` : `${p.ad} bir şey unuttu ama ne?` }); if (es) this.uz(j, e, 70); return true;
  }
  haber(tip, k, k2) {
    const d = this.d, p = typeof k === 'number' ? d.kisi[k] : null, F = d.kisi[7]; if (!p && tip !== 'iflas' || tip === 'dugun' && (k2 == null || k2 === k) || !this.ode(2)) return null;
    const sen = { t: 'sen', m: 'Bu haberi gazeteye sen yazdırdın.' }, B = { hirsiz: () => `${ek(p.ad, 'in')} evinde çalıntı mal bulundu`, kahraman: () => `${p.ad} gizlice herkese yardım ediyormuş`, zengin: () => `${ek(p.ad, 'e')} büyük miras kaldı`, dugun: () => `${p.ad} ile ${this.ad(k2)} gizlice nişanlandı`, iflas: () => `${Y[k].de[0].toLocaleUpperCase('tr') + Y[k].de.slice(1)} fare görüldü` }[tip]();
    const e = this.olay('haber', p ? (k2 != null ? [k, k2] : [k]) : d.yer[k].sahip != null ? [d.yer[k].sahip] : [], `Gazete ek baskı yaptı: ${B}.`, { onem: 5, neden: [sen], bas: B, yer: p ? undefined : k }); d.sayac.haber = (d.sayac.haber || 0) + 1;
    const A = { hirsiz: -20, kahraman: 22, zengin: 8 }[tip] || 0; if (p && A) for (const q of this.burada) if (q !== p) this.af(q.i, k, A * (q.huy[5] > .6 && tip === 'zengin' ? -1 : 1));
    if (tip === 'hirsiz') this.uz(k, e, 55); if (tip === 'kahraman') p.nes = 92; if (tip === 'zengin') for (const q of this.burada) if (q !== p && q.huy[1] > .6 && this.uygun(q.i, k)) this.lo(q.i, k, 18);
    if (tip === 'dugun') { const q = d.kisi[k2]; if (this.uygun(k, k2)) { this.lo(k, k2, 18); this.lo(k2, k, 18); } for (const [a, b] of [[p, q], [q, p]]) { if (a.es != null && a.es !== b.i) { const es = d.kisi[a.es]; es.kisT = -1e9; this.kiskan(es, a, b, e); } for (const z of this.burada) if (z !== a && z !== b && d.L[z.i][a.i] > 50 && z.es !== a.i) this.kalpKir(z, a, e); } }
    if (tip === 'iflas') { const y = d.yer[k]; y.un = Math.max(5, y.un - 28); y.kasa -= 50; if (y.sahip != null) this.uz(y.sahip, e, 30); }
    const kz = p || (d.yer[k] && d.yer[k].sahip != null ? d.kisi[d.yer[k].sahip] : null); if (['hirsiz', 'iflas', 'dugun'].includes(tip) && kz && kz !== F && !F.gitti && F.is === 'gazete') kz.inanc.push({ tip: 'kotu', k: F.i, e, t: d.t }); return true;
  }
  herkes(tip) {
    const d = this.d, l = this.burada; if (!this.ode(4)) return null; const sen = m => [{ t: 'sen', m }], O = (m, n, b) => this.olay('herkes', [], m, { onem: 5, neden: sen(n), bas: b }); l.forEach(p => this.uyar(p, 5));
    if (tip === 'meydan') { O('Herkes aynı anda işini bırakıp meydana yürüdü. Kimse nedenini bilmiyor.', 'Herkese "Meydana git" diye fısıldadın.', 'Bütün kasaba meydanda'); l.forEach(p => { p.fis = { tip: 'git', k: null, yer: 'meydan', soz: 'Meydana git', t: d.t, sen: sen('Herkesi meydana sen çağırdın.')[0] }; }); }
    if (tip === 'uyku') { O('Kasaba gün ortasında uykuya daldı.', 'Herkese "Uyu" diye fısıldadın.', 'Uyuyan kasaba'); l.forEach(p => { p.fis = { tip: 'uyu', k: null, soz: 'Uyu', t: d.t, sen: null }; }); }
    if (tip === 'ask') { O('Kasabada herkes birine başka türlü bakıyor.', 'Herkesin kalbini hızlandırdın.', 'Havada bir şey var'); l.forEach(p => { const a = l.filter(q => this.uygun(p.i, q.i) && q.i !== p.es).sort((x, y) => d.A[p.i][y.i] - d.A[p.i][x.i])[0]; if (a) this.lo(p.i, a.i, 45); if (p.es != null) this.lo(p.i, p.es, 20); }); }
    if (tip === 'ofke') { const e = O('Kasabada bugün kimse kimseye katlanamıyor.', 'Herkesin içine öfke bıraktın.', 'Kasabanın sinirleri gergin'); l.forEach(p => { p.nes = Math.min(p.nes, 28); const z = l.filter(q => q !== p && q.i !== p.es).sort((x, y) => d.A[p.i][x.i] - d.A[p.i][y.i])[0]; if (z) { this.af(p.i, z.i, -22); p.inanc.push({ tip: 'kotu', k: z.i, e, t: d.t }); } }); }
    if (tip === 'baris') { O('Kasabada bütün küsler aynı gün barıştı.', 'Bütün küslükleri sen sildin.', 'Küsler barıştı'); for (const k in d.kus) { const [a, b] = k.split('-').map(Number); delete d.kus[k]; d.A[a][b] = Math.max(25, d.A[a][b]); d.A[b][a] = Math.max(25, d.A[b][a]); } l.forEach(p => { p.nes = Math.max(p.nes, 70); p.inanc = p.inanc.filter(x => x.tip !== 'kotu'); }); }
    if (tip === 'dogru') { const e = O('Bir gün boyunca kimse yalan söyleyemedi.', 'Herkesin dilini çözdün.', 'Kimsenin yalan söyleyemediği gün'); this.kar(l.filter(p => p.sir && !p.sir.acik)).slice(0, 2).forEach(p => this.ifsa(p, [e])); }
    return true;
  }
  karanlik() {
    const d = this.d; if (d.karSon > d.t || !this.ode(1)) return null; let b = this.saat > 19 || this.saat < 4 ? d.t : (this.gun - 1) * GUN + 20 * 60; d.karBas = b; d.karSon = b + 200; const e = this.olay('karanlik', [], b > d.t ? 'Elektrik santralinden duman çıktı. Bu gece ışıklar yanmayacak.' : 'Bütün ışıklar bir anda söndü.', { onem: 4, neden: [{ t: 'sen', m: 'Elektriği sen kestin.' }], bas: 'Kasaba karanlıkta kaldı' });
    const l = this.kar(this.burada.filter(p => p.ey.tip !== 'uyu')), c = l.sort((a, b) => a.huy[2] - b.huy[2])[0], k = this.sec(DUKKAN.filter(k => d.yer[k].acik)); if (c && k && c.huy[2] < .55) { d.yer[k].kasa -= 90; c.para += 90; this.olay('hirsizlik', d.yer[k].sahip != null && d.yer[k].sahip !== c.i ? [c.i, d.yer[k].sahip] : [c.i], `${c.ad} karanlıktan yararlanıp ${Y[k].in} kasasını boşalttı.`, { onem: 4, ozel: 1, neden: [e, this.huyN(c.i, 2, 1)], yer: k, bas: `Karanlıkta ${Y[k].in} kasası boşaldı` }); }
    const a = l.find(p => p !== c), z = a && l.find(q => q !== a && q !== c && this.uygun(a.i, q.i)); if (z) { this.lo(a.i, z.i, 22); this.lo(z.i, a.i, 22); this.olay('mum', [a.i, z.i], `${a.ad} ile ${z.ad} tek bir mumun başında sabahı bekledi.`, { onem: 3, neden: [e], bas: 'Tek mum, iki kişi' }); } return true;
  }
  /* oyuncu evi arar: sandıktan çıkan eşya bir ipucudur */
  ara(ev) { const d = this.d, l = d.kisi.filter(p => p.ev === ev && p.sir && !p.sir.acik && !d.cozulen[p.i]), p = l.find(x => x.sir.ip.includes(0)); if (!p) return 'yok'; if (!d.serbest && !(d.arama > 0)) return null; if (!d.serbest) d.arama--; p.sir.ip[p.sir.ip.indexOf(0)] = 1; p.aranan = 1; return p.i; }

  /* kişinin şu an ne yaptığı */
  durum(p) {
    if (p.gitti) return 'Kasabada değil'; const E = p.ey, yr = id => { const y = Y[id]; if (y.ev === undefined) return id === 'bos' && this.d.yer.bos.tabela ? { e: `${ek(this.d.yer.bos.tabela, 'in')} dükkânına`, de: `${ek(this.d.yer.bos.tabela, 'in')} dükkânında` } : y; const s = this.d.kisi.filter(q => q.ev === id); return id === p.ev ? { e: 'evine', de: 'evinde' } : s.length ? { e: `${ek(s[0].ad, 'in')} evine`, de: `${ek(s[0].ad, 'in')} evinde` } : { e: 'boş bir eve', de: 'boş bir evde' }; };
    if (p.kon) { const q = this.ad(p.kon.k); return `${ek(q, 'le')} ${{ tartis: 'tartışıyor', yuzles: 'kavga ediyor', flort: 'bakışıyor', ilan: 'çok özel bir şey konuşuyor', evlen: 'el ele', ayril: 'ağır bir şey konuşuyor', dert: 'dertleşiyor', soylenti: 'fısıldaşıyor', sirac: 'fısıldaşıyor', ozur: 'bir şey çözmeye çalışıyor', soguk: 'göz göze gelmemeye çalışıyor', sevgi: 'sarılıyor', saka: 'gülüşüyor' }[p.kon.t] || 'sohbet ediyor'}`; }
    if (p.yol) return `${yr(p.yol.b).e} gidiyor${p.fis && !p.fis.ben ? ', nedenini bilmeden' : ''}`;
    const y = yr(p.yer).de; const Yb = y[0].toLocaleUpperCase('tr') + y.slice(1);
    return { uyu: 'Uyuyor', ye: `${Yb} yemek yiyor`, calis: `${Yb} çalışıyor`, hayal: p.hayal ? `${Yb} ${LM.HAYAL[p.hayal.tip].is}` : Yb, sir: `${Yb}, tek başına`, surat: 'Evine kapandı', sigin: `${Yb} fırtınadan saklanıyor`, isara: `${Yb} iş soruyor`, alisveris: `${Yb} alışverişte`, senlik: 'Şenlikte', evde: 'Evinde' }[E.tip] || `${Yb} vakit geçiriyor`;
  }
}
function setTimeoutHayal(s, p) { const l = Object.keys(LM.HAYAL).filter(k => k !== p.hayal.tip && k !== 'baskan' && !(k === 'ask' && (p.es != null || p.dogan)) && !(k === 'dukkan' && p.is && s.d.yer[p.is].sahip === p.i) && !(k === 'bahce' && s.d.bahce)); p.gecmisHayal = (p.gecmisHayal || []).concat(p.hayal.tip); p.hayal = { tip: s.sec(l), il: 0, bitti: false }; }

/* ---------- günlük dili ---------- */
LM.gunlukCumle = function (s, p, e) {
  const o = e.kim.find(k => k !== p.i), q = o != null ? s.ad(o) : '', ilk = e.kim[0] === p.i, E = ek, r = l => s.sec(l);
  const f = {
    tartis: () => r([`${E(q, 'le')} yine birbirimize girdik. Haklıydım, ama neden bu kadar yorgunum?`, `${q} öyle baktı ki söyleyeceklerimi unuttum, sadece bağırdım.`]),
    kus: () => r([`${E(q, 'le')} konuşmuyorum. O başlatana kadar da konuşmayacağım.`, `${E(q, 'in')} selamını almadım. Eve gelince kendime kızdım.`]),
    baris: () => r([`${E(q, 'le')} barıştık. Omzumdan bir taş kalktı.`, `${E(q, 'in')} elini sıkarken ikimiz de güldük. Ne kadar saçmaymış.`]),
    flort: () => r([`${q} bugün gülümsedi. Belki herkese öyle gülümsüyordur.`, `${E(q, 'le')} konuşurken saatin kaç olduğunu unuttum.`]),
    sevgili: () => r([`Söyledik. İkimiz de. ${q} şimdi benim için başka bir kelime.`, `Bugünü hiç unutmayacağım. ${q}.`]),
    red: () => ilk ? r([`${E(q, 'e')} her şeyi anlattım. Keşke anlatmasaydım.`, `Olmadı. ${q} nazikti, bu daha çok acıttı.`]) : `${q} bana duygularını açtı. Kırmadan anlatmaya çalıştım, sanırım yapamadım.`,
    kalp: () => `${E(q, 'in')} mutlu olduğunu duydum. Sevinmem gerekirdi.`,
    kiskan: () => ilk ? `${E(q, 'i')} onunla gördüm. Hiçbir şey demedim. Her şeyi düşündüm.` : `${E(s.ad(e.kim[0]), 'in')} bakışı sırtıma saplandı.`,
    dugun: () => `Evleniyoruz. Bu cümleyi üç kez yazdım, hâlâ gerçek gibi gelmiyor.`,
    teklifred: () => ilk ? '"Daha erken" dedi. Yüzük cebimde, saat gibi ağır.' : `${q} sordu, ben korktum.`,
    ayrilik: () => r([`Evin sesi değişti. ${q} yok.`, `${E(q, 'le')} bitti. Yazınca daha da bitti.`]),
    yuzles: () => ilk ? `${E(q, 'e')} her şeyi yüzüne söyledim. Ellerim hâlâ titriyor.` : `${q} herkesin önünde bana bağırdı. Yerin dibine girdim.`,
    asilsiz: () => `${E(q, 'le')} ilgili söylenen yalanmış. Kim, neden yazdı bunu?`,
    itirafk: () => ilk ? `${E(q, 'den')} özür diledim. Haklıydı.` : `${q} kabul etti ve özür diledi. Beklemiyordum.`,
    ozurred: () => ilk ? `${E(q, 'e')} gittim. Arkasını döndü.` : `${q} geldi. Hazır değildim.`,
    dert: () => ilk ? `${E(q, 'e')} anlattım. Dinledi, hiçbir şey söylemedi, en iyisi buydu.` : `${q} bana derdini anlattı. Onu hiç böyle görmemiştim.`,
    soylenti: () => ilk ? `${E(q, 'e')} söylememeliydim. Ağzımdan kaçtı.` : e.kim[2] === p.i ? 'Hakkımda konuşuyorlar, hissediyorum.' : `${s.ad(e.kim[0])} bugün bana öyle bir şey anlattı ki...`,
    sirac: () => ilk ? `İlk defa birine söyledim: ${E(q, 'e')}. Umarım pişman olmam.` : `${q} bana bir sır verdi. Ağır.`,
    saka: () => ilk ? `${E(q, 'e')} şaka yaptım, yüzü düştü. Özür mü dilesem?` : `${E(q, 'in')} şakası güldürmedi. Kimse fark etmedi.`,
    borc: () => ilk ? `${E(q, 'den')} para istedim. İsterken sesim çıkmadı.` : `${E(q, 'e')} borç verdim. Geri gelir mi bilmem.`,
    odemedi: () => ilk ? `${E(q, 'i')} görünce yolumu değiştirdim. Param yok.` : `${q} hâlâ ödemedi. Mesele para değil.`,
    zor: () => 'Defteri üç kez topladım. Üçünde de eksi çıktı.', iflas: () => ilk ? 'Kepengi indirdim. Anahtarı cebime koydum, alışkanlık.' : 'Artık işim yok. Sabah nereye gideceğim?',
    is: () => ilk ? 'Yeni iş! Yarın erken kalkmam lazım.' : `${E(s.ad(e.kim[0]), 'i')} işe aldım. Umarım doğru yaptım.`, istifa: () => ilk ? 'İşi bıraktım. Korkuyorum ama iyi bir korku.' : `${s.ad(e.kim[0])} gitti. Böyle olacağını biliyordum.`,
    ifsa: () => ilk ? 'Herkes biliyor artık. Garip, biraz hafifledim.' : `${E(q, 'in')} söylediği doğruysa, hiçbir şey eskisi gibi olmaz.`,
    mektup: () => r(['Kapının altında bir mektup vardı. İmza yok.', 'Mektubu yastığın altına koydum. Kim yazmış olabilir?']),
    kurtar: () => ilk ? `Düşünmedim, atladım. ${q} nefes alınca ben de nefes aldım.` : `${q} olmasaydı bu satırları yazamazdım.`,
    acilis: () => 'Kendi tabelam. Kendi kapım. Kendi anahtarım.', kitap: () => 'Kitabımı bir yabancının elinde gördüm.', tekne: () => 'Yüzüyor! Gerçekten yüzüyor!', konser: () => 'Alkış bitince sessizlik bile güzeldi.', zengin: () => 'Param var. Sofrada bir tabak.', bahce: () => 'Bugün parkta herkes eğilip çiçekleri kokladı.', mutlu: () => 'Aradığım buymuş.',
    dogum: () => ilk ? (e.ozel ? `${q} unuttu. Ben de hatırlatmadım.` : `${q} hatırladı. Mumu üflerken ağlamamaya çalıştım.`) : (e.ozel ? `Dün ${E(s.ad(e.kim[0]), 'in')} doğum günüymüş. Ah.` : `${E(s.ad(e.kim[0]), 'e')} pasta yaptım, biraz yandı.`), yaris: () => ilk ? 'Kazandım! Kupa çok çirkin ve çok güzel.' : 'İkinci olmak sonuncu olmaktan kötüymüş.', yariskus: () => ilk ? `${E(q, 'in')} gülüşü gözümün önünden gitmiyor.` : 'Kazandım ama biri bana iyi bakmadı.', yuzuk: () => ilk ? (e.ozel ? 'Yüzüğü sattım. Kimindi, biliyordum.' : 'Bulduğumu geri verdim. Gözlerinin içi güldü.') : (e.ozel ? 'Yüzüğüm yok. Her yere baktım.' : `${E(s.ad(e.kim[0]), 'in')} avucunda yüzüğümü görünce sarıldım.`), hasta: () => 'Tavan dönüyor. Yazı bu kadar.', bakim: () => ilk ? `${E(q, 'in')} ateşi sabaha karşı düştü.` : `Gözümü açtım, ${q} sandalyede uyuyakalmıştı.`, siparis: () => ilk ? 'Büyük siparişi aldık! Uykusuz bir hafta.' : `Siparişi ${q} kaptı. Yine.`, hirsizlik: () => 'Para cebimde. Ağırlığı paradan değil.', supheli: () => ilk ? `Kasa boş. ${E(q, 'i')} düşünmeden edemiyorum.` : `${q} bana hırsız gibi baktı. Ben bir şey almadım!`, balik: () => 'Ellerim hâlâ balık kokuyor. Herkes güldü bugün.', elestiri: () => ilk ? 'Söyledim işte. Belki biraz yüksek sesle.' : `${E(q, 'in')} söylediğini herkes duydu.`,
    secim: () => ilk ? 'Başkan oldum. Koltuk sandığımdan sert.' : 'Kaybettim. Kimin oy vermediğini biliyorum.', satis: () => ilk ? 'Sattım. Anahtarı verirken elim açılmadı.' : 'İyi bir alışverişti.', devir: () => 'Yeni bir başlangıç. Duvarları ben boyayacağım.', hasar: () => 'Çatı gitti. Gökyüzü dükkânın içinde.', kese: () => 'Kapımda bir kese. Rüya değil.', eski: () => null, donus: () => 'Ada uzaktan küçük görünüyordu. Yaklaşınca büyüdü.', arabul: () => ilk ? `${E(q, 'e')} "barışın artık" dedim.` : `${s.ad(e.kim[0])} haklı olabilir. İnat neye yaradı?`, iade: () => 'Borç kapandı. Hafifledim.'
  }[e.tip];
  return f ? f() : null;
};
LM.gunlukDuygu = (s, p) => p.nes > 70 ? s.sec(['Uyumak istemiyorum, gün bitmesin.', 'İyi bir gündü.']) : p.nes < 35 ? s.sec(['Lambayı söndürdüm, uyku gelmedi.', 'Yarın da böyleyse bilmiyorum.']) : s.sec(['Yarın bakarız.', 'Deniz bu gece çok sesli.', 'Kimseye söylemeyeceğim ama yoruldum.']);
LM.gunlukBos = (s, p) => s.sec(['Sıradan bir gün. Martılar bile sıkılmış gibiydi.', `Bugün sadece ${p.is ? 'çalıştım' : 'yürüdüm'}. Bazen bu yeter.`, `${LM.HAYAL[p.hayal.tip].ad}... Bir gün.`, 'Meydandaki saatin altında biraz oturdum.', 'Pencereden bütün kasaba bir oyuncak gibi görünüyor. Sanki biri bizi izliyor.']);
LM.kose = function (s, ks) { const l = s.burada.filter(p => p !== ks && (p.i < 12 || p.yerli)), p = s.sec(l), m = s.burada.find(q => s.d.L[p.i][q.i] > 45 && p.es !== q.i); return m && s.r() < .5 ? `${p.ad} son günlerde çok çiçek alıyor. Vazosu var mı ki?` : s.sec([`${p.ad} dün aynı sokaktan dört kez geçti. Ben beşincide saymayı bıraktım.`, `Bu kasabada herkes ${ek(p.ad, 'i')} tanır. Kimse ${ek(p.ad, 'i')} bilmez.`, `Birinin ışığı gece ikide yanıyordu. Ev numarası vermem, ${p.ad} alınmasın.`, 'Bu kasabada en çok konuşan, en az bilendir. Ben çok yazarım, o ayrı.']); };

/* ---------- kulak verilen konuşmalar ---------- */
LM.replik = function (s, a, b) {
  const t = a.kon ? a.kon.t : 'sohbet', A = a.ad, B = b.ad, n = (a.i * 7 + b.i * 3 + Math.floor(a.kon ? a.kon.son : 0)) % 3;
  return ({
    sohbet: [[`Bugün ekmek erken bitmiş.`, `Sen de mi geç kaldın?`], [`Rüzgâr döndü, fark ettin mi?`, `Dizlerim benden önce fark etti.`], [`Hiç buradan gitmeyi düşündün mü?`, `Her pazartesi.`]],
    saka: [[`Martı ekmeğini mi aldı, sen mi verdin?`, `Resmî açıklama: ben verdim.`], [`Saçın rüzgârda güzel durmuş.`, `Bu sabah taramıştım...`], [`Seni görünce saat durdu.`, `O saat üç yıldır duruyor.`]],
    tartis: [[`Her seferinde aynı şey!`, `Çünkü her seferinde haklıyım!`], [`Bunu bana yapmayacaktın.`, `Sen önce kendine bak.`], [`Sesini yükseltme.`, `Yükseltmesem duymuyorsun!`]],
    yuzles: [[`Arkamdan ne dediğini biliyorum.`, `Kim söyledi bunu sana?`], [`Yüzüme söyle o zaman!`, `Söyleyeceğim bir şey yok.`], [`Bana doğruyu söyle.`, `Hangi doğruyu?`]],
    flort: [[`Bu ışıkta gözlerin başka renk.`, `Sen her ışıkta aynısın.`], [`Yine karşılaştık.`, `Tesadüf sayılmaz artık.`], [`Yarın da burada olur musun?`, `Olmamı ister misin?`]],
    ilan: [[`Sana bir şey söylemem lazım.`, `Söyleme... Ya da söyle.`], [`Uzun zamandır taşıyorum bunu.`, `Neyi?`], [`Gülme ama...`, `Gülmüyorum.`]],
    evlen: [[`Benimle...`, `Cümleni bitir!`], [`Bu yüzük anneanneminidi.`, `Ellerin titriyor.`], [`Hep yan yana?`, `Hep.`]],
    ayril: [[`Biz ne zaman sustuk?`, `Sen fark etmeden önce.`], [`Anahtarı masaya bıraktım.`, `Gördüm.`], [`Kızgın değilim.`, `Keşke olsaydın.`]],
    dert: [[`Kimseye anlatamıyorum.`, `Bana anlatıyorsun işte.`], [`Geceleri uyuyamıyorum.`, `Çay koyayım mı?`], [`Yanlış bir şey mi yaptım?`, `Hayır. Sadece zor bir şey yaptın.`]],
    soylenti: [[`Benden duymuş olma ama...`, `Senden duymadım.`], [`Gözümle gördüm.`, `Hadi canım!`], [`Kimseye söyleme.`, `Kime söyleyebilirim ki?`]],
    sirac: [[`Bunu ilk kez söylüyorum.`, `Dinliyorum.`], [`Kapıyı kapat.`, `Ne oldu?`], [`Bana farklı bakma ama.`, `Bakmam.`]],
    ozur: [[`Ben yanlış yaptım.`, `Bunu duymak iki yıl sürdü.`], [`Yeniden başlasak?`, `Nereden?`], [`İçim rahat etmedi.`, `Benim de.`]],
    soguk: [[`...`, `...`], [`Günaydın.`, `Hava soğuk.`], [`Geçebilir miyim?`, `Yol geniş.`]],
    sevgi: [[`Erken gel.`, `Hep erken geliyorum.`], [`Sana kurabiye ayırdım.`, `Yarısını yedin mi?`], [`İyi ki varsın.`, `Ne istedin yine?`]],
    borc: [[`Ay başında veririm.`, `Hangi ayın?`], [`Başka kimseye soramadım.`, `Tamam, al.`], [`Sadece bu seferlik.`, `Geçen sefer de öyleydi.`]],
    iade: [[`Al, tamamı burada.`, `Unutmuştum bile.`], [`Sözümü tuttum.`, `Biliyordum.`], [`Artık rahat uyurum.`, `Ben de.`]],
    arabul: [[`Barışın artık.`, `Önce o gelsin.`], [`O da üzgün, biliyorsun.`, `Söyledi mi?`], [`İnat kime yaradı?`, `Bana yaramadı.`]],
    ortak: [[`Yanımda yerin var.`, `Ciddi misin?`], [`Orada mutlu değilim.`, `Gel o zaman.`], [`Ne zaman başlarım?`, `Dün.`]]
  }[t] || [[`...`, `...`], [`...`, `...`], [`...`, `...`]])[n];
};
LM.Sim = Sim; LM.GUN = GUN;
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
