/* Larkmoor: aileler ve çocuklar, okul, hastane, alışveriş listesi, yemekler ve her işin görünen adımları */
(function (G) {
'use strict';
const LM = G.LM || require('./ekonomi.js'), ek = LM.ek, Y = LM.YER, GUN = 1440, P = LM.Sim.prototype, kis = (v, a, b) => Math.max(a, Math.min(b, v));
const ve = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1], kc = s => s.toLocaleLowerCase('tr');

/* ---------- çocuklu iki aile, okul ve hastane çalışanları ---------- */
const AILE = [
  { ev: 'ev12', b: [
    { ad: 'Grace', c: 'k', yas: 36, is: 'okul', k: 1, hayal: 'kitap', huy: [.7, .5, .8, .4, .5, .3, .7], g: { ten: '#8a5a3c', sac: '#1f1a1a', stil: 'topuz', ust: '#3f8f8a', alt: '#2f4858' }, gecmis: { aile: 'Köy okulunun arkasındaki evde büyüdü. Teneffüs zili onun için hep akşam yemeği demekti.', donum: 'İlk dersinde tebeşiri unuttu, bir saat hikâye anlattı. O günden beri dersler hikâyeyle başlıyor.', sever: 'yeni açılmış kalem kokusunu', korkar: 'boş bir sıradan', alis: 'Yürürken basamakları sayar.', esya: ['Küçük pirinç çan', 'İlk okulundan kalma. Evde yemek hazır olunca da çalıyor.'] } },
    { ad: 'Simon', c: 'e', yas: 38, is: 'belediye', k: 1, hayal: 'bahce', huy: [.4, .6, .7, .3, .5, .4, .6], g: { ten: '#eec39d', sac: '#6b4a34', stil: 'kisa', ust: '#5b6f9a', alt: '#2c3038', gozluk: 1 }, gecmis: { aile: 'Üç kuşak postacının oğlu. Kasabadaki her kapı numarasını ezbere bilir.', donum: 'Yanlış adrese giden bir mektubu elden götürdü. Kapıyı Grace açtı.', sever: 'düzgün katlanmış kâğıdı', korkar: 'kaybolan evraktan', alis: 'Her cümleyi başını sallayarak bitirir.', esya: ['Eski posta çantası', 'Dedesinin. İçinde hâlâ teslim edilmemiş bir zarf var.'] } }],
    c: [['k', 9, 'Lily', 'uzun', '#f2b632'], ['e', 6, 'Finn', 'kabarik', '#5bb0a8']] },
  { ev: 'ev13', b: [
    { ad: 'Anna', c: 'k', yas: 33, is: 'klinik', k: 1, hayal: 'bahce', huy: [.6, .6, .6, .5, .6, .4, .8], g: { ten: '#f3d3b8', sac: '#d2a24a', stil: 'kut', ust: '#dff0f2', alt: '#2d7d90' }, gecmis: { aile: 'Altı kardeşin ortancası. Düşen her dize yara bandını o yapıştırırdı.', donum: 'Bir kış gecesi yolda kalan bir vapurda ilk kez nabız saydı.', sever: 'temiz çarşaf sesini', korkar: 'gece çalan telefondan', alis: 'Konuşurken bileğinden nabzını yoklar.', esya: ['Bez bebek', 'Kolunda küçük bir sargı var. Yirmi yıldır iyileşiyor.'] } },
    { ad: 'Marcus', c: 'e', yas: 35, is: 'okul', k: 0, hayal: 'tekne', huy: [.8, .6, .5, .8, .6, .5, .6], g: { ten: '#a8714c', sac: '#26201e', stil: 'kisa', sakal: '#26201e', ust: '#d9793c', alt: '#33405a' }, gecmis: { aile: 'Babası futbol hakemiydi. Evde bile tartışmalar düdükle biterdi.', donum: 'Dizini sakatlayınca koşmayı bıraktı, koşmayı öğretmeye başladı.', sever: 'sabah çimeninde koşan çocukları', korkar: 'bir daha denize girememekten', alis: 'Merdivenleri hep ikişer çıkar.', esya: ['Patlak bir futbol topu', 'Son maçından. Atmaya da yamamaya da kıyamıyor.'] } }],
    c: [['e', 12, 'Milo', 'dalga', '#e8795a'], ['k', 5, 'Hazel', 'kut', '#9d7bd8']] }
];
const AD2 = { k: ['Lily', 'Hazel', 'Ivy', 'Rose', 'Pearl', 'June', 'Wren', 'Dora'], e: ['Finn', 'Milo', 'Toby', 'Owen', 'Jude', 'Otis', 'Ezra', 'Kit'] };
const dogG = (s, y) => { const h = y <= 3 ? y : 3 + (y - 3) * 2; return s.gun - h || -1; };
P.cocukKat = function (a, b, c, y, ad, stil, ust) {
  const d = this.d, dolu = d.kisi.concat(d.cocuk).map(x => x.ad); if (dolu.includes(ad)) ad = AD2[c].find(n => !dolu.includes(n)); if (!ad) return;
  const x = b.g.ten === a.g.ten || this.r() < .5 ? a : b; d.cocuk.push({ id: d.cocNo++, ad, c, anne: a.i, baba: b.i, dog: dogG(this, y), huy: a.huy.map((v, n) => kis((this.r() < .5 ? v : b.huy[n]) + this.ar(-.15, .15), .05, .98)), an: [], g: { ten: x.g.ten, sac: (x === a ? b : a).g.sac, stil, ust, alt: c === 'k' ? '#4a3d66' : '#3d5a80' } });
};
P.aileler = function (eski) {
  const d = this.d; if (d.aileV) return; d.aileV = 1;
  if (eski) for (const c of d.cocuk) { const h = this.gun - c.dog; if (h > 3) c.dog = dogG(this, h); } else { const a = d.kisi.find(p => p.evli && p.cins === 'k' && p.yas < 50); if (a) this.cocukKat(a, d.kisi[a.es], 'e', 7, 'Toby', 'dalga', '#8cc084'); }
  for (const A of AILE) {
    const bos = this.evBos(), ev = bos.includes(A.ev) ? A.ev : bos[0]; if (!ev) continue; const l = [];
    for (const k of A.b) {
      const i = d.kisi.length, p = this.kisiYap(i, k, k.huy.map(h => kis(h + this.ar(-.1, .1), .05, .98)), ev); d.kisi.push(p); d.A.forEach(r => r.push(Math.round(this.ar(0, 24)))); d.L.forEach(r => r.push(0)); d.A.push(d.kisi.map((q, j) => j === i ? 0 : Math.round(this.ar(0, 24)))); d.L.push(d.kisi.map(() => 0));
      p.yerli = 1; p.gecmis = k.gecmis; p.is = k.is; p.km = { [k.is]: { k: k.k, d: k.k ? 4 : 0 } }; p.rol = LM.KADEME[k.is][k.k]; p.para = Math.round(this.ar(140, 260)); p.hayal = { tip: k.hayal, il: 10, bitti: false }; this.duzen(p); if (eski) p.ey = { tip: 'evde', neden: 'Kutuları açıyor', sure: 20, son: d.t + 20 }; l.push(p);
    }
    const [a, b] = l, i = a.i, j = b.i; a.es = j; b.es = i; a.evli = b.evli = true; a.bag = b.bag = this.gun - 20; d.A[i][j] = d.A[j][i] = 55; d.L[i][j] = this.ar(50, 80); d.L[j][i] = this.ar(50, 80);
    for (const c of A.c) this.cocukKat(a.cins === 'k' ? a : b, a.cins === 'k' ? b : a, ...c);
  }
  if (eski) this.olay('geldi', d.kisi.slice(-4).map(p => p.i), 'Sabah vapurundan iki aile indi. Aynı gün okulun zili ilk kez çaldı, klinik de artık koca bir hastane.', { onem: 5, yer: 'okul', bas: 'Kasabada çocuk sesleri' });
};
const derin0 = P.derin;
P.derin = function () {
  derin0.call(this); const d = this.d; for (const k in Y) if (!d.yer[k] && d.kisi.length) d.yer[k] = { id: k, kasa: 0, un: 50, sahip: null, acik: true, hasar: 0, satis: 0 };
  for (const k in Y) if (Y[k].ev !== undefined && !d.konut[k]) d.konut[k] = { sahip: null, deger: 420, sev: 0 }; if (d.kisi.length) this.aileler(true);
};
const kur0 = P.kur;
P.kur = function () { kur0.call(this); const k = this.d.konut; for (const p of this.d.kisi) if (Math.abs(Math.sin((p.i + 1) * 77.1)) > .5) k[p.ev].sahip = p.i; this.aileler(false); };

/* ---------- çocuğun günü: okul, teneffüs, oyun alanı ---------- */
P.cKonum = function (c) {
  const y = this.cYas(c), ev = this.cEv(c), d = this.d, t = d.t % GUN, uyu = t < 420 || t > (y < 12 ? 1230 : 1290); if (y < 3 || d.hava === 'firtina' || c.kayip) return { yer: ev, uyu };
  const ok = this.gun % 7 !== 0 && this.gun % 7 !== 6, dis = d.hava === 'yagmur' ? ev : y < 12 ? ['oyun', 'park', 'oyun', 'meydan'][(c.id + this.gun) % 4] : ['iskele', 'meydan', 'fener'][(c.id + this.gun) % 3];
  const pl = ok ? [[0, ev], [490 + c.id % 5 * 4, 'okul'], [870 + c.id % 3 * 6, dis], [1100, ev]] : [[0, ev], [600, dis], [780, ev], [900, dis], [1100, ev]];
  let n = pl.length - 1; while (pl[n][0] > t) n--; const o = pl[Math.max(0, n - 1)][1], b = pl[n][1];
  if (n && o !== b) { const L = LM.yol(o, b).d / 1.05; if (t - pl[n][0] < L) return { a: o, b, k: (t - pl[n][0]) / L }; }
  return { yer: b, uyu, dis: b === 'okul' && (t >= 630 && t < 660 || t >= 735 && t < 775) && d.hava !== 'yagmur' };
};
LM.cNe = (s, c) => { const k = s.cKonum(c), t = s.d.t % GUN; return k.a ? null : k.dis ? 'Teneffüste, okulun önünde koşturuyor.' : k.yer === 'okul' ? `Okulda, ${['okuma', 'matematik', 'resim', 'harita', 'müzik'][(Math.floor(t / 70) + s.gun) % 5]} dersinde.` : k.yer === 'oyun' ? ['Salıncakta sallanıyor.', 'Kaydıraktan kayıyor.', 'Tahterevallide.'][Math.floor(t / 25 + c.id) % 3] : null; };

/* ---------- bakkal: ne aldı, kaça aldı, dolapta ne var ---------- */
const URUN = LM.URUN = { ekmek: ['ekmek', 4, '#c98b45'], sut: ['süt', 4, '#ffffff'], yumurta: ['yumurta', 5, '#f3dcc0'], peynir: ['peynir', 7, '#f2cf4a'], domates: ['domates', 4, '#d94a3d'], patates: ['patates', 3, '#b98a52'], havuc: ['havuç', 3, '#ee8a33'], elma: ['elma', 4, '#7fae45'], balik: ['balık', 8, '#8fb0c0'], makarna: ['makarna', 5, '#e8b93c'], bal: ['bal', 6, '#e39a2b'], un: ['un', 4, '#f3ead8'] }, UK = Object.keys(URUN);
const TARIF = [['omlet', ['yumurta', 'peynir'], 'k'], ['ballı ekmek', ['ekmek', 'bal'], 'k'], ['krep', ['un', 'sut'], 'k'], ['elmalı süt', ['sut', 'elma'], 'k'], ['peynirli sandviç', ['ekmek', 'peynir'], 'ko'], ['domatesli makarna', ['makarna', 'domates'], 'oa'], ['sebze çorbası', ['havuc', 'patates'], 'oa'], ['fırında balık', ['balik', 'patates'], 'a'], ['domates çorbası', ['domates', 'sut'], 'oa'], ['elmalı turta', ['elma', 'un'], 'a'], ['havuçlu omlet', ['yumurta', 'havuc'], 'oa']];
const MENU = { kafe: ['kahve ve havuçlu kek', 'peynirli tost ve limonata', 'mantar çorbası', 'çilekli pasta ve çay'], firin: ['sıcak poğaça', 'tarçınlı çörek', 'zeytinli ekmek ve peynir'], han: ['balık güveç', 'fırında tavuk ve patates', 'soğan çorbası', 'etli turta'] };
const grup = l => UK.filter(k => l.includes(k)).map(k => { const n = l.filter(x => x === k).length; return n > 1 ? `${n} ${URUN[k][0]}` : URUN[k][0]; });
LM.listeYaz = l => ve(grup(l)); LM.listeTut = l => l.reduce((t, k) => t + URUN[k][1], 0);
/* dolaptaki ürünler her zaman dolap sayısı kadardır */
P.kiler = function (ev) {
  const H = this.evHal(ev), bak = this.d.ortak && !this.icTik, u = bak ? { ...H.ur } : H.ur = H.ur || {}, n = Math.max(0, Math.round(H.dolap)); let t = UK.reduce((a, k) => a + (u[k] || 0), 0), z = ev.length * 5 + ev.charCodeAt(ev.length - 1); while (t < n) { const k = UK[(z += 5) % UK.length]; u[k] = (u[k] || 0) + 1; t++; } while (t > n) { const k = UK.filter(q => u[q]).sort((a, b) => u[b] - u[a])[0]; u[k]--; t--; } return u;
};
P.kilerYaz = function (ev) { const u = this.kiler(ev), l = UK.flatMap(k => Array(u[k] || 0).fill(k)); return l.length ? LM.listeYaz(l) : ''; };
P.listeYap = function (p) { const u = { ...this.kiler(p.ev) }, l = [], n = 5 + Math.round(this.r() * 2); let b = p.para - 4; while (l.length < n) { const k = UK.filter(q => URUN[q][1] <= b).map(q => [(u[q] || 0) * 3 + this.r() * 2.5, q]).sort((x, y) => x[0] - y[0])[0]; if (!k) break; l.push(k[1]); u[k[1]] = (u[k[1]] || 0) + 1; b -= URUN[k[1]][1]; } return l.sort((x, y) => UK.indexOf(x) - UK.indexOf(y)); };
P.alisverisYap = function (p) {
  const d = this.d, u = this.kiler(p.ev), H = this.evHal(p.ev), paz = p.ey.tip === 'pazar', l = []; let f = 0; for (const k of p.ey.lis || this.listeYap(p)) if (f + URUN[k][1] <= p.para) { l.push(k); f += URUN[k][1]; u[k] = (u[k] || 0) + 1; } if (!l.length) return; H.dolap += l.length; p.para -= f; this.yaz(p, 'Bakkal', -f); const b = d.yer.bakkal; if (b.acik && !paz) { b.kasa += f; b.satis += l.length; } p.posetT = d.t + 45;
  p.sonAl = { l, f, t: d.t, paz }; this.gNot(p, p.ey.tip, `${paz ? 'pazardan' : 'bakkaldan'} ${LM.listeYaz(l)} aldı, ${f} altın ödedi`); if (d.ortak ? this.oyb(p.i, 1) : this.canli && d.ben && d.ben.i === p.i) this.benNot(p, `${LM.bb(LM.listeYaz(l))} aldın, ${f} altın ödedin.`);
};
P.gNot = function (p, c, m) { const g = this.duzen(p).gunce, x = g.slice().reverse().find(z => z.c === c); if (x) x.d = m; };
P.yemekSec = function (p) {
  if (p.yer !== p.ev) { const M = MENU[p.yer]; return M ? { ad: this.sec(M), l: [] } : { ad: 'atıştırmalık', l: [] }; }
  const u = this.kiler(p.ev), o = this.ogun(this.saat) || 'o', es = p.es != null && this.d.kisi[p.es].yer === p.ev && this.d.kisi[p.es].ey.yem; if (es) return es; const r = TARIF.filter(t => t[1].every(k => u[k] > 0)), q = r.filter(t => t[2].includes(o)), t = q.length ? this.sec(q) : r[0]; if (t) return { ad: t[0], l: t[1] };
  const k = UK.find(z => u[z] > 0); return k ? { ad: k === 'ekmek' ? 'kızarmış ekmek' : `${URUN[k][0]} ile çabucak bir şeyler`, l: [k] } : { ad: 'bir dilim bayat ekmek', l: [] };
};

/* ---------- işlerin adımları: [yazı, anahtar] ---------- */
const AD = LM.ADIM = {
  temizlik: [['yerdekileri topluyor', 'topla'], ['yerleri süpürüyor', 'supur'], ['rafın tozunu alıyor', 'toz'], ['camı siliyor', 'cam'], ['bulaşıkları yıkıyor', 'bulasik'], ['yerleri paspaslıyor', 'paspas'], ['yatağı düzeltiyor', 'yatak']],
  hazirlan: [['yüzünü yıkıyor', 'yuz'], ['dolabın önünde giyiniyor', 'giyin']],
  evde: [['koltukta dinleniyor', 'koltuk'], ['pencereden dışarı bakıyor', 'pencere'], ['koltukta kitap okuyor', 'oku'], ['şöminede ısınıyor', 'isin']],
  surat: [['koltukta kimseyle konuşmadan oturuyor', 'koltuk'], ['pencereden dışarı bakıyor', 'pencere']],
  muayene: [['sırasını bekliyor', 'bekle'], ['yatakta muayene oluyor', 'hasta'], ['ilacını alıyor', 'ilac']],
  ders: [['raftan kitap seçiyor', 'raf'], ['masada ders çalışıyor', 'masa'], ['not alıyor', 'masa']],
  islem: [['sıra bekliyor', 'bekle'], ['işini hallediyor', 'masa']],
  bakim: [['ocakta çorbayı ısıtıyor', 'pisir'], ['yatağın başında çorba içiriyor', 'corba']],
  calis: {
    firin: [['hamur yoğuruyor', 'yogur'], ['ekmekleri fırına sürüyor', 'kurek'], ['müşteriye ekmek veriyor', 'tezgah'], ['rafa sıcak ekmek diziyor', 'raf']],
    kafe: [['kahve hazırlıyor', 'kahve'], ['masalara servis yapıyor', 'servis'], ['masaları siliyor', 'sil'], ['tezgâhta sipariş alıyor', 'tezgah']],
    han: [['yemek hazırlıyor', 'kahve'], ['masalara tabak taşıyor', 'servis'], ['odadaki yatağı yapıyor', 'yatak'], ['tezgâhta konuk karşılıyor', 'tezgah']],
    cicekci: [['çiçekleri suluyor', 'sula'], ['buket hazırlıyor', 'buket'], ['rafları düzenliyor', 'raf']],
    atolye: [['tahta çakıyor', 'cekic'], ['tahta kesiyor', 'testere'], ['sandalyeyi zımparalıyor', 'zimpara'], ['duvardan alet seçiyor', 'raf']],
    bakkal: [['rafları dolduruyor', 'raf'], ['kasada hesap yapıyor', 'tezgah'], ['sebze kasalarını diziyor', 'kasa']],
    bos: [['rafları dolduruyor', 'raf'], ['kasada hesap yapıyor', 'tezgah']],
    kutuphane: [['kitapları rafa diziyor', 'raf'], ['ödünç defterini yazıyor', 'tezgah'], ['masadaki kitapları topluyor', 'topla']],
    klinik: [['hastaların ateşini ölçüyor', 'hastaBak'], ['ilaç hazırlıyor', 'raf'], ['dosyaları yazıyor', 'tezgah']],
    okul: [['tahtaya yazıyor', 'tahta'], ['ders anlatıyor', 'anlat'], ['sıraların arasında ödevlere bakıyor', 'odev'], ['masasında defter okuyor', 'masa']],
    gazete: [['haber yazıyor', 'yaz'], ['baskı makinesini çeviriyor', 'baski'], ['basılan sayfaları asıyor', 'as']],
    belediye: [['dilekçeleri imzalıyor', 'yaz'], ['dosya arıyor', 'raf'], ['kürsüde not alıyor', 'kursu']]
  }
};
P.adim = function (p) {
  const e = p.ey, d = this.d; if (p.gitti || p.yol || p.kon || e.ser || e.bt == null) return null; const top = Math.max(1, Math.min(e.son, e.bt + 2000) - e.bt), g = d.t - e.bt, u = kis(g / top, 0, .999), ev = p.yer === p.ev;
  const S = (l, n) => ({ n, m: l[n][0], k: l[n][1] });
  if (e.tip === 'market' || e.tip === 'pazar') { const l = e.lis || [], n = Math.min(l.length, Math.floor(u * (l.length + 1))); return n < l.length ? { n, m: `sepete ${URUN[l[n]][0]} koyuyor, ${n + 1}/${l.length}`, k: 'al', ur: l[n], al: l.slice(0, n) } : { n, m: l.length ? `${e.tip === 'market' ? 'kasada' : 'tezgâhta'} ${LM.listeTut(l)} altın ödüyor` : 'parası yetmediği için bakınıyor', k: 'ode', al: l }; }
  if (e.tip === 'ye' && e.yem) { if (!ev) return { n: 0, m: `${e.yem.ad} yiyor`, k: 'yeD' }; return u < .42 && e.yem.l.length ? { n: 0, m: `${e.yem.ad} hazırlıyor: ${LM.listeYaz(e.yem.l)}`, k: 'pisir' } : { n: 1, m: `${e.yem.ad} yiyor`, k: 'yeE' }; }
  if (e.tip === 'calis') { const l = AD.calis[p.yer]; return l ? S(l, (Math.floor(g / 13) + p.i) % l.length) : null; }
  if (e.tip === 'evde' && !ev) return null; const l = AD[e.tip]; if (!l) return null; if (e.tip === 'evde' || e.tip === 'surat') return S(l, (Math.floor(g / 15) + p.i) % l.length);
  return S(l, Math.min(l.length - 1, Math.floor(u * l.length)));
};
const kt0 = P.kisiTik;
P.kisiTik = function (p) {
  kt0.call(this, p); const e = p.ey; if (p.yol || p.kon || e.tip === 'bekle' || p.gitti) return;
  if (e.bt == null) { e.bt = this.d.t; if ((e.tip === 'market' || e.tip === 'pazar') && !e.lis) e.lis = this.listeYap(p); if (e.tip === 'ye' && !e.yem) e.yem = this.yemekSec(p); }
  if (e.tip === 'temizlik' && p.yer === p.ev) { const H = this.evHal(p.ev); H.kir = Math.max(4, H.kir - 1); e.kt = (e.kt || 0) + 1; }
};
const bitir0 = P.bitir;
P.bitir = function (p) {
  const e = p.ey, ev = p.yer === p.ev, u = e.tip === 'ye' && ev ? this.kiler(p.ev) : null; bitir0.call(this, p);
  if (e.tip === 'ye' && e.yem) { if (u) { const k = e.yem.l.slice().sort((a, b) => (u[b] || 0) - (u[a] || 0))[0]; if (k && u[k] > 0) u[k]--; this.kiler(p.ev); } this.gNot(p, 'ye', `${ev ? 'evinde' : Y[p.yer].de} ${e.yem.ad} yedi`); }
  if (e.tip === 'muayene' && p.ha) { const v = this.burada.find(q => q.is === 'klinik' && q !== p && q.yer === 'klinik') || this.burada.find(q => q.is === 'klinik' && q !== p); p.ha.mua = 1; p.ha.son = Math.max(this.d.t + 60, p.ha.son - 700); p.para = Math.max(0, p.para - 6); this.yaz(p, 'Muayene', -6); if (v) this.af(p.i, v.i, 6); this.olay('muayene', v ? [p.i, v.i] : [p.i], `${p.ad} hastaneye gitti. ${v ? `${v.ad} ateşini ölçüp şurup verdi.` : 'Şurubunu alıp döndü.'}`, { onem: 2, yer: 'klinik', neden: [p.ha.e], bas: 'Hastanede bir reçete' }); }
};
const durum0 = P.durum;
P.durum = function (p) { if (p.ey.ser && !p.gitti) return `Yürüyor, ${Y[p.yer].ev !== undefined ? 'evlerin arasında' : Y[p.yer].ad.toLocaleLowerCase('tr') + ' yakınında'}`; const a = this.adim(p); if (!a) return p.gitti || p.kon || p.yol || p.ey.tip !== 'muayene' ? durum0.call(this, p) : 'Hastanede'; const t = p.ey.tip; return t === 'calis' || t === 'market' || t === 'muayene' || t === 'ders' || t === 'islem' || t === 'ye' && p.yer !== p.ev ? `${LM.bb(Y[p.yer].de || 'evde')} ${a.m}` : LM.bb(a.m); };
const gn0 = P.gunceNe; P.gunceNe = function (p, x, z) { return x.d ? LM.bb(x.d) : x.c === 'muayene' ? 'Hastanede muayene oldu' : gn0.call(this, p, x, z); };
const ne0 = P.benNe; P.benNe = function (p, x) { return (x.c || x.tip) === 'muayene' ? 'Hastanede muayene olmak' : ne0.call(this, p, x); };
LM.sinif = (f => t => t === 'muayene' ? 'is' : f(t))(LM.sinif);

/* ---------- oyuncunun seçenekleri ---------- */
const bs0 = P.benSecenek;
P.benSecenek = function () {
  const l = bs0.call(this), p = this.benKisi, s = this.saat; for (const x of l) if (x.o && x.o.tip === 'market') { x.m = 'Listeyi sen yap'; x.g = 'liste'; x.yerL = 'bakkal'; } else if (x.o && x.o.tip === 'ye' && x.o.yer === p.ev) { const k = this.kilerYaz(p.ev); x.m = k ? 'Dolapta: ' + k : 'Dolap bomboş'; }
  if (this.hastaMi(p) && !p.ha.mua && s > 8 && s < 17.5) l.unshift({ a: 'Hastaneye git', m: 'Muayene 6 altın', o: { tip: 'muayene', yer: 'klinik' } }); return l;
};

/* ---------- serbest yürüyüş ---------- */
const UZUN = 1e12;
LM.yakinYer = (x, z) => { let en = 1e9, k = 'meydan'; for (const i in Y) { const y = i === 'meydan' ? { x: 0, z: 0 } : Y[i], q = Math.hypot(y.x - x, y.z - z) - (i === 'meydan' ? 5 : Y[i].acik ? 2 : 0); if (q < en) { en = q; k = i; } } return k; };
P.benSerbest = function (x, z, ic) {
  const b = this.d.ben, p = this.benKisi; if (!b || b.soru || b.kriz || p.gitti) return false;
  if (!p.ey.ser) { if (p.kon) { const q = this.d.kisi[p.kon.k]; if (q.kon && q.kon.k === p.i) q.kon = null; p.kon = null; p.sonKon = this.d.t; } p.fis = null; p.yol = null; b.plan = b.sira = b.son = null; b.sec = 0; p.ey = { tip: 'gez', neden: 'Bunu sen seçtin', sure: 0, son: UZUN, ser: 1, bt: this.d.t }; }
  if (ic) { b.ser = null; b.icp = [x, z]; } else { b.icp = null; b.ser = { x, z }; const k = LM.yakinYer(x, z); if (k !== p.yer) { p.yer = k; p.nok = this.bosNokta(p); } } return true;
};
/* durdu: normalde ne yapacağı yeniden hesaplanır */
P.benDur = function (yer) { const b = this.d.ben, p = this.benKisi; if (!b || !p.ey.ser) return; if (yer) { b.ser = b.icp = null; p.yer = yer; p.nok = this.bosNokta(p); } const g = b.ser, c = b.icp; p.ey.son = this.d.t; b.son = null; this.karar(p); b.ser = g; b.icp = c; if (p.ey.tip !== 'bekle') b.sec = 1; };
for (const f of ['benYap', 'uygula']) { const f0 = P[f]; P[f] = function (...a) { const b = this.d.ben; if (b) b.ser = b.icp = null; return f0.apply(this, a); }; }
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
