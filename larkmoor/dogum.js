/* Larkmoor: kasabada doğmak, kısa sahnelerle büyümek ve on sekizinde hayata başlamak */
(function (G) {
'use strict';
const LM = G.LM || require('./kasaba.js'), ek = LM.ek, Y = LM.YER, GUN = 1440, P = LM.Sim.prototype, kis = (v, a, b) => Math.max(a, Math.min(b, v));
const dogG = (s, y) => { const h = y <= 3 ? y : 3 + (y - 3) * 2; return s.gun - h || -1; };
LM.DOGAD = { k: ['Ella', 'Ivy', 'Rose', 'June', 'Wren', 'Dora', 'Maya', 'Iris'], e: ['Owen', 'Jude', 'Ezra', 'Kit', 'Max', 'Noah', 'Eli', 'Sam'] };
LM.DOGSTIL = { k: ['uzun', 'kut', 'dalga', 'topuz', 'kabarik'], e: ['kisa', 'dalga', 'kabarik'] };
LM.DOGRENK = { sac: ['#1f1a1a', '#6b4a34', '#d2a24a', '#a8452e', '#3a2a22'], ust: ['#d9486a', '#3f8f8a', '#f2b632', '#5b6f9a', '#8a5fb0', '#5d9a4e'] };

/* y: yaş, t: günün dakikası, yer: sahnenin yeri, o: seçenekler [yazı, sonuç, etki] ; h: huy, b: bilgi, s: anne/baba yakınlığı */
const S = LM.DOGSAHNE = [
  { y: 0, t: 1275, yer: 'ev', m: x => `${x.a} ile ${x.b} bu gece hiç uyumadı. Beşikte gözlerini açan sensin.`, q: 'Dünyaya ilk ne yaptın?', o: x => [
    ['Avazın çıktığı kadar bağır', `Sesin iskeleden duyuldu. ${x.b} güldü: "Bu çocuk kimseden korkmaz."`, { h: { 3: .2 } }],
    ['Gülümse', `${x.a} o gülüşü bütün kasabaya anlattı. Ertesi gün kapı hiç susmadı.`, { h: { 0: .2 } }],
    ['Sessizce etrafa bak', `Gözlerin lambayı, pencereyi, yüzleri tek tek dolaştı. ${x.b} "Bizi inceliyor" dedi.`, { h: { 6: -.15 }, b: 5 }]] },
  { y: 1, t: 600, yer: 'ev', m: () => 'Koltuğa tutunup ayağa kalktın. Elini bırakırsan ilk adımın olacak.', q: 'Kime doğru yürüyorsun?', o: x => [
    [`${ek(x.a, 'e')} yürü`, `Üç adım attın, dördüncüde kucağındaydın. ${x.a} o günü hiç unutmadı.`, { s: 'a', h: { 6: .12 }, hd: [-2.6, .9] }],
    [`${ek(x.b, 'e')} yürü`, `${x.b} kollarını açtı. Düşmeden yetiştin.`, { s: 'b', h: { 0: .1 }, hd: [1.9, 1.1] }],
    ['Açık kapıya yürü', 'Eşiğe kadar gittin. Dışarıdaki dünya çok büyüktü, sen yine de bir adım daha attın.', { h: { 3: .18 }, hd: [3.7, 2.2] }]] },
  { y: 5, t: 950, yer: 'oyun', m: () => 'Oyun alanında kumdan bir kale yaptın. Hiç tanımadığın bir çocuk durmuş ona bakıyor.', q: 'Ne yaparsın?', o: () => [
    ['"Gel, birlikte yapalım"', 'Akşama kadar üç kule daha diktiniz. Eve yeni bir arkadaşla döndün.', { h: { 0: .2 } }],
    ['Kalenin önüne geç', 'Kimse dokunamadı. Kale ertesi sabah da yerindeydi.', { h: { 5: .15, 1: .12 } }],
    ['En güzel kuleyi ona ver', 'Çocuk kuleyi iki avucunda taşıdı. Annesi akşam kapınıza kurabiye bıraktı.', { h: { 2: .1, 6: .12 } }]] },
  { y: 8, t: 600, yer: 'okul', m: x => `${x.o} tahtaya bir soru yazdı: "Deniz feneri neden hiç uyumaz?"`, q: 'Sınıf sessiz. Sen ne yaparsın?', o: x => [
    ['Parmak kaldır, doğrusunu söyle', `"Gemiler yolunu kaybetmesin diye." ${x.o} başını salladı ve sana bir kitap verdi.`, { b: 25, h: { 1: .1 }, og: 20 }],
    ['Bir hikâye uydur', 'Fenerin denize âşık olduğunu anlattın. Zil çaldı, kimse yerinden kalkmadı.', { b: 12, h: { 4: .2 }, og: 12 }],
    ['Cevabı arkadaşına fısılda', `Arkadaşın alkışlandı, sen gülümsedin. ${x.o} her şeyi görmüştü ama bir şey demedi.`, { b: 12, h: { 0: .15, 2: -.08 } }]] },
  { y: 12, t: 690, yer: 'meydan', m: () => 'Yaz tatili başladı. Kasabada üç kişi sana iş öğretebileceğini söyledi.', q: 'Yazı kimin yanında geçirirsin?', o: x => x.d.map(z => [
    `${ek(z.ad, 'in')} yanında`, `Yaz boyunca ${ek(z.ad, 'e')} yardım ettin. Elin işe alıştı, cebine ilk paran girdi.`, { den: z.k, us: z.i }, Y[z.k].ad]) },
  { y: 15, t: 1145, yer: 'iskele', m: () => 'Gün batıyor. Arkadaşların iskeleden karanlık suya atlıyor, sıra sende.', q: 'Herkes sana bakıyor.', o: () => [
    ['Gözünü kapat ve atla', 'Su buz gibiydi. Yüzeye çıktığında hepsi adını bağırıyordu.', { h: { 3: .2 } }],
    ['"Ben atlamıyorum" de', 'Önce güldüler. Sonra biri daha vazgeçti, sonra biri daha.', { h: { 2: .2 } }],
    ['Kıyıda kal, şarkı söyle', 'Atlayanlar tek tek yanına oturdu. Gece uzadı, kimse eve gitmek istemedi.', { h: { 4: .15, 0: .08 } }]] },
  { y: 17, t: 1170, yer: 'ev', m: x => `Akşam sofrasında ${x.a} soruyu sordu: "Peki sen ne olmak istiyorsun?"`, q: 'İçinden geçen ne?', o: () => [
    ['Kendi dükkânım olsun', 'Masada bir sessizlik oldu. Sonra babandan bir kumbara geldi.', { ha: 'dukkan', p: 60 }], ['Bir kitap yazmak', 'Annen çekmeceden boş bir defter çıkardı. Yıllardır seni bekliyormuş.', { ha: 'kitap', b: 8 }],
    ['Bir tekneyle açılmak', 'Baban pencereden denize baktı. "Ben de isterdim" dedi.', { ha: 'tekne', h: { 3: .08 } }], ['Sahnede şarkı söylemek', 'O gece sofradan kimse kalkmadı, hepiniz şarkı söylediniz.', { ha: 'konser', h: { 4: .08 } }],
    ['Kasabayı yönetmek', 'İkisi de güldü. Sen gülmedin.', { ha: 'baskan', h: { 1: .1 } }], ['Büyük bir aşk', 'Annen babana baktı. Kimse başka bir şey sormadı.', { ha: 'ask', h: { 4: .15 } }]] }
];

/* doğulabilecek aileler */
P.dogumAile = function () { const d = this.d; return d.kisi.filter(p => !p.gitti && p.evli && p.cins === 'k' && p.es != null && !d.kisi[p.es].gitti && !p.misafir && p.yas < 45).map(p => [p, d.kisi[p.es]]); };
P.dogumAd = function (ad) { const d = this.d; ad = String(ad || '').replace(/[^\p{L} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12); if (!ad) return { h: 'Bir ad yaz.' }; ad = LM.bb(ad); return d.kisi.concat(d.cocuk).some(x => x.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr')) || Object.values(LM.MISAFIR || {}).some(x => x.ad === ad) ? { h: `Kasabada zaten bir ${ad} var, başka bir ad seç.` } : { ad }; };
P.dogumBas = function (o) {
  const d = this.d, a = d.kisi[o.anne], b = d.kisi[a.es]; a.yas = Math.max(a.yas, 39); b.yas = Math.max(b.yas, 40);
  const c = { id: d.cocNo++, ad: o.ad, c: o.c, anne: a.i, baba: b.i, dog: -1, huy: a.huy.map((v, n) => kis((v + b.huy[n]) / 2 * .5 + .25, .05, .98)), an: [], bil: 0, g: o.g }, kr = this.cocuklari(a.i).map(x => ({ x, y: this.cYas(x) }));
  const D = d.dogum = { n: 0, c: c.id, t0: d.t, hava: d.hava, yag: d.yagis, kr, A: {}, p: 0, cv: null, es: d.kisi.map(p => [p.yer, p.ey, p.yol, p.kon, p.nok, p.fis]) };
  const ds = Object.keys(Y).filter(k => Y[k].dukkan && d.yer[k].acik && d.yer[k].sahip != null && ![a.i, b.i].includes(d.yer[k].sahip)); while (ds.length > 3) ds.splice(Math.floor(this.r() * ds.length), 1); D.d = ds; d.cocuk.push(c); this.dogumKur(0); return c;
};
P.dogumC = function () { const D = this.d.dogum; return D && this.d.cocuk.find(c => c.id === D.c); };
/* sahneye göre saat, yaş, kardeşler ve kimin nerede olduğu */
P.dogumKur = function (n) {
  const d = this.d, D = d.dogum, c = this.dogumC(), s = S[n], ev = d.kisi[c.anne].ev; D.n = n; D.cv = null; D.hd = n === 1 ? [-.9, 1.9] : null; D.yer = s.yer === 'ev' ? ev : s.yer; d.hava = 'gunes'; d.yagis = 0; d.t = D.t0 - D.t0 % GUN + s.t; c.dog = dogG(this, s.y);
  for (const { x, y } of D.kr) { const v = y - 18 + s.y, var1 = d.cocuk.includes(x); if (v < 0) { if (var1) d.cocuk.splice(d.cocuk.indexOf(x), 1); } else { if (!var1) d.cocuk.push(x); x.dog = dogG(this, v); } }
  const ogr = d.kisi.filter(p => p.is === 'okul' && !p.gitti), koy = (p, yer, tip, i) => { p.yer = yer; p.yol = p.kon = p.fis = null; p.nok = i || 0; p.ey = { tip, neden: '', sure: 1e9, son: 1e12 }; }; let m = 0;
  for (const p of d.kisi) { if (p.gitti) continue; const an = p.i === c.anne || p.i === c.baba; if (an) koy(p, s.yer === 'ev' ? ev : p.is === 'okul' && s.yer === 'okul' ? 'okul' : ev, s.y === 17 ? 'ye' : s.yer === 'okul' && p.is === 'okul' ? 'calis' : 'evde'); else if (s.yer === 'okul' && ogr.includes(p)) koy(p, 'okul', 'calis'); else if (Object.values(D.d).some(k => d.yer[k].sahip === p.i) && s.yer === 'meydan') koy(p, p.is, 'calis'); else if (Y[s.yer] && Y[s.yer].acik && m < 6) koy(p, s.yer, 'gez', m++); else koy(p, p.ev, s.t > 1260 ? 'uyu' : 'evde'); }
};
P.dogumSahne = function () {
  const d = this.d, D = d.dogum, c = this.dogumC(), s = S[D.n], og = d.kisi.find(p => p.is === 'okul' && !p.gitti), x = { a: d.kisi[c.anne].ad, b: d.kisi[c.baba].ad, o: og ? og.ad : 'Öğretmen', oi: og ? og.i : null, d: D.d.map(k => ({ k, i: d.yer[k].sahip, ad: this.ad(d.yer[k].sahip) })) }, yeni = D.n ? D.kr.filter(z => { const v = z.y - 18 + s.y, e = z.y - 18 + S[D.n - 1].y; return v >= 0 && e < 0; }).map(z => z.x) : [];
  return { y: s.y, n: D.n, top: S.length, m: (yeni.length > 1 ? `Artık iki kardeşin var: ${yeni[0].ad} ile ${yeni[1].ad}. ` : yeni.length ? `Artık ${yeni[0].c === 'k' ? 'kız' : 'erkek'} kardeşin ${yeni[0].ad} de var. ` : '') + s.m(x), q: s.q, o: s.o(x), x, cv: D.cv };
};
P.dogumSec = function (k) {
  const d = this.d, D = d.dogum, c = this.dogumC(), z = this.dogumSahne(), o = z.o[k]; if (!o || D.cv) return; const e = o[2], ek1 = (i, v) => { D.A[i] = (D.A[i] || 0) + v; };
  for (const h in e.h || {}) c.huy[h] = kis(c.huy[h] + e.h[h], .05, .98); c.bil += e.b || 0; D.p += e.p || 0; if (e.s) ek1(e.s === 'a' ? c.anne : c.baba, 20); if (e.og && z.x.oi != null) ek1(z.x.oi, e.og); if (e.ha) c.hayal = e.ha; if (e.hd) D.hd = e.hd;
  if (e.den) { c.den = { [e.den]: 5 }; ek1(e.us, 32); D.p += 40; D.yer = e.den; d.cocuk.includes(c); } D.cv = o[1]; this.cAn(c, `${z.y ? z.y + ' yaşında: ' : 'Doğduğu gece: '}${o[1]}`, null); return o[1];
};
P.dogumIleri = function () { const D = this.d.dogum; if (D.n + 1 >= S.length) return false; this.dogumKur(D.n + 1); return true; };
/* geçilen sahnelerde rastgele seçilir, kişi yetişkin olarak kasabaya katılır */
P.dogumBitir = function () {
  const d = this.d, D = d.dogum, c = this.dogumC(); for (let n = D.n; n < S.length; n++) { if (n !== D.n) this.dogumKur(n); if (!D.cv) this.dogumSec(Math.floor(this.r() * this.dogumSahne().o.length)); }
  d.t = D.t0; d.hava = D.hava; d.yagis = D.yag; d.kisi.forEach((p, i) => { const e = D.es[i]; if (e) [p.yer, p.ey, p.yol, p.kon, p.nok, p.fis] = e; }); for (const { x, y } of D.kr) { if (!d.cocuk.includes(x)) d.cocuk.push(x); x.dog = dogG(this, y); } c.dog = dogG(this, 18);
  d.dogum = null; this.resit(c); const p = d.kisi[d.kisi.length - 1]; p.para += D.p; p.dogdu = 1; for (const i in D.A) { d.A[p.i][i] = kis(d.A[p.i][i] + D.A[i], -100, 100); d.A[i][p.i] = kis(d.A[i][p.i] + D.A[i], -100, 100); } this.duzen(p); d.dogan = p.i; return p.i;
};
const kon0 = P.cKonum; P.cKonum = function (c) { const D = this.d.dogum; return D && D.c === c.id ? { yer: D.yer, uyu: false, hd: D.hd } : kon0.call(this, c); };
/* yeni kasabalarda yetişkinler de çocuklarla aynı hızda yaşlanır: iki günde bir yaş */
const kur0 = P.kur; P.kur = function () { kur0.call(this); this.d.yilG = 2; this.d.acilis = 1; };

/* kuşaklar değişirken kasaba boşalmasın: yer açıldıkça vapurla genç çiftler gelir */
const GOC = { k: ['Sylvie', 'Martha', 'Tessa', 'Greta', 'Olive', 'Faye', 'Lena', 'Hannah', 'Poppy', 'Edith', 'Nell', 'Cora', 'Bella', 'Amy', 'Joan', 'Wendy', 'Paula', 'Irene', 'Molly', 'Kate'], e: ['Arthur', 'Henry', 'Louis', 'Walter', 'Ned', 'Ralph', 'Paul', 'Martin', 'George', 'Victor', 'Frank', 'Harvey', 'Colin', 'Peter', 'Ian', 'Dean', 'Roy', 'Tom', 'Alec', 'Glen'] };
P.gocGel = function () {
  const d = this.d, ev = this.evBos()[0]; if (!ev) return; const dolu = d.kisi.concat(d.cocuk).map(x => x.ad), l = [], ten = ['#f3d3b8', '#eec39d', '#a8714c', '#8a5a3c', '#d9a77f'];
  for (const c of ['k', 'e']) { const ad = this.sec(GOC[c].filter(n => !dolu.includes(n))); if (!ad) return; l.push({ ad, c, yas: Math.round(this.ar(22, 30)), rol: 'yeni kasabalı', g: { ten: this.sec(ten), sac: this.sec(LM.DOGRENK.sac), stil: this.sec(LM.DOGSTIL[c]), ust: this.sec(LM.DOGRENK.ust), alt: this.sec(['#2f4858', '#4a3d66', '#33405a']) } }); }
  const [a, b] = l.map(k => { const i = d.kisi.length, p = this.kisiYap(i, k, Array.from({ length: 7 }, () => this.ar(.1, .9)), ev); d.kisi.push(p); d.A.forEach(r => r.push(Math.round(this.ar(-4, 14)))); d.L.forEach(r => r.push(0)); d.A.push(d.kisi.map((q, j) => j === i ? 0 : Math.round(this.ar(-4, 14)))); d.L.push(d.kisi.map(() => 0)); p.yerli = 1; p.para = Math.round(this.ar(120, 220)); p.hayal = { tip: this.sec(Object.keys(LM.HAYAL).filter(h => h !== 'ask')), il: 5, bitti: false }; this.duzen(p); p.ey = { tip: 'evde', neden: 'Kutuları açıyor', sure: 20, son: d.t + 20 }; return p; });
  a.es = b.i; b.es = a.i; a.evli = b.evli = true; a.bag = b.bag = this.gun; d.A[a.i][b.i] = d.A[b.i][a.i] = 60; d.L[a.i][b.i] = this.ar(60, 85); d.L[b.i][a.i] = this.ar(60, 85);
  this.olay('geldi', [a.i, b.i], `${a.ad} ile ${b.ad} sabah vapurundan iki bavulla indi. Boş evlerden birinin ışığı yandı.`, { onem: 4, yer: ev, bas: 'Kasabada yeni komşular' });
};
const tik0 = P.tik; P.tik = function () { tik0.call(this); const d = this.d; if (d.yilG && d.t % GUN === 590 && this.gun > 20 && this.burada.filter(p => !p.misafir).length + d.cocuk.length < 20 && this.gun - (d.gocG || 0) > 3) { d.gocG = this.gun; this.gocGel(); } };

/* ---------- çizim: çırak olduğu dükkânda görünsün ---------- */
if (LM.Dunya) {
  const W = LM.Dunya.prototype, icz = W.icCiz;
  W.icCiz = function (sim, ...a) {
    const I = this.ic, D = sim.d.dogum; if (D && I.id === D.yer && Y[I.id].ev === undefined && I.id !== 'okul') { const c = sim.dogumC(); let m = I.cocuk[c.id]; if (!m) { m = I.cocuk[c.id] = LM.Dunya.model(c.g, c.c); m.userData.bas.scale.setScalar(1.08); m.scale.setScalar(.5 + 12 * .022); I.s.add(m); } const u = m.userData, t = this.zaman; m.position.set(.9, Math.abs(Math.sin(t * 2)) * .05, 1.9); m.rotation.y = .25 + Math.sin(t * .6) * .3; u.kol[1].rotation.x = -2.4 + Math.sin(t * 7) * .35; u.kol[0].rotation.x = -.5; }
    return icz.call(this, sim, ...a);
  };
}
G.LM = LM; if (typeof module !== 'undefined') module.exports = LM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
