/* Larkmoor: günlük hayat. Kişiye özel saatler, öğünler, ev işleri, alışveriş, hastalık ve alışkanlıklar */
(function (G) {
'use strict';
const LM = G.LM || require('./derin.js'), ek = LM.ek, Y = LM.YER, GUN = 1440, P = LM.Sim.prototype;
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
LM.GUNAD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
LM.gunAd = g => LM.GUNAD[g % 7];
/* kalkış ve yatış saati, 12 ilk kasabalı */
const SAAT = [[5.2, 21.2], [7, 23.5], [7, 22.5], [6.5, 22], [6.3, 23], [6.2, 22], [6.5, 22.2], [6.8, 23.7], [7.5, 23.4], [5, 21], [6, 22.3], [5.2, 21.3]];
/* alışkanlıklar: s başlama saati, sure dakika, gun boşsa her gün, is durum sözü, esya elindeki */
const A = LM.ALIS = {
  balik: { ad: 'Sabah balığı', s: 5.6, sure: 75, yer: 'iskele', is: 'balık tutuyor', esya: 'olta', yok: 'Kovası iskelede boş kaldı.' },
  kagit: { ad: 'Cuma kâğıdı', s: 20, sure: 90, yer: 'han', gun: [5], is: 'kâğıt oynuyor', cift: 1, yok: 'Masadaki kâğıtlar dağıtılmadan kaldı.' },
  satranc: { ad: 'Pazar satrancı', s: 16, sure: 90, yer: 'fener', gun: [0], is: 'satranç oynuyor', cift: 1, yok: 'Taşlar dizili kaldı.' },
  okuma: { ad: 'Çarşamba okuma gecesi', s: 19, sure: 80, yer: 'kutuphane', gun: [3], is: 'yüksek sesle kitap okuyor', esya: 'kitap', cift: 1, yok: 'Kitap aynı sayfada açık kaldı.' },
  marti: { ad: 'Martılara ekmek', s: 17.8, sure: 30, yer: 'iskele', is: 'bayat ekmekleri martılara atıyor', yok: 'Martılar çatıda bekledi.' },
  gitar: { ad: 'Meydanda gitar', s: 19.5, sure: 60, yer: 'meydan', is: 'gitar çalıyor', esya: 'gitar', yok: 'Meydan sessizdi.' },
  parkkitap: { ad: 'Parkta kitap', s: 18, sure: 50, yer: 'park', is: 'kitap okuyor', esya: 'kitap', yok: 'Her zamanki bankı boştu.' },
  yontma: { ad: 'Öğle arası tahta yontma', s: 12.8, sure: 35, yer: 'park', is: 'tahta yontuyor', yok: 'Yarım kalan at cebinde durdu.' },
  kasa: { ad: 'Dükkânı turlama', s: 7.1, sure: 30, yer: 'meydan', is: 'kafeye uzaktan bakıp masaları sayıyor', yok: 'Masaları bugün kimse saymadı.' },
  gazeteoku: { ad: 'Meydanda sabah gazetesi', s: 7, sure: 35, yer: 'meydan', is: 'gazetesini okuyor', esya: 'gazete', yok: 'Gazetesi kapının önünde kaldı.' },
  cicek: { ad: 'Sabah çiçeği', s: 6.9, sure: 45, yer: 'park', is: 'çiçek topluyor', esya: 'demet', yok: 'Vitrindeki vazo boş kaldı.' },
  kahve: { ad: 'Kafede ilk kahve', s: 7.3, sure: 30, yer: 'kafe', is: 'kahvesini içip yan masayı dinliyor', yok: 'Kahvesi soğudu.' },
  yuruyus: { ad: 'Sabah yürüyüşü', s: 8.6, sure: 45, yer: 'iskele', is: 'denizi izleyerek yürüyor', yok: 'İskelede ayak sesi duyulmadı.' },
  kosu: { ad: 'Fenere koşu', s: 17.8, sure: 35, yer: 'fener', is: 'koşudan sonra soluklanıyor', yok: 'Koşu ayakkabıları kapıda kaldı.' },
  esneme: { ad: 'Gün doğarken esneme', s: 6.4, sure: 35, yer: 'iskele', is: 'esniyor', yok: 'Matı rulo hâlinde kaldı.' },
  kahvalti: { ad: 'Kafede pazar kahvaltısı', s: 9.5, sure: 60, yer: 'kafe', gun: [0], is: 'uzun bir kahvaltı ediyor', yok: 'Cam kenarındaki masa boş kaldı.' },
  yildiz: { ad: 'Yıldız seyri', s: 20.6, sure: 45, yer: 'fener', is: 'yıldızlara bakıyor', yok: 'Yıldızlara bu gece kimse bakmadı.' },
  aksamyuru: { ad: 'Akşam turu', s: 20.3, sure: 35, yer: 'meydan', is: 'akşam turunu atıyor', yok: 'Her akşam selam verdiği lambalar tek kaldı.' },
  kutup: { ad: 'Cumartesi kütüphanesi', s: 15, sure: 70, yer: 'kutuphane', gun: [6], is: 'rafların arasında oyalanıyor', esya: 'kitap', yok: 'Ayırttığı kitap rafta kaldı.' },
  handacay: { ad: 'Handa akşam çayı', s: 20, sure: 45, yer: 'han', is: 'çayını içiyor', yok: 'Çayı ocağın üstünde demlenip durdu.' }
};
const ILK = [['marti', 'kahvalti'], ['gitar'], ['parkkitap', ['okuma', 6]], ['yontma', 'handacay'], ['kasa', 'aksamyuru'], ['gazeteoku', ['kagit', 8]], ['cicek', ['okuma', 2]], ['kahve'], ['yuruyus', ['kagit', 5]], ['kosu', 'kutup'], ['esneme', ['satranc', 11]], ['balik', ['satranc', 10]]];
const HAVUZ = ['gazeteoku', 'yuruyus', 'kosu', 'parkkitap', 'aksamyuru', 'yildiz', 'handacay', 'kahve', 'kahvalti', 'kutup'];
LM.ALISVER = ['yuruyus', 'esneme', 'kahve', 'kosu', 'parkkitap', 'gitar', 'yildiz', 'handacay', 'balik'];
const gunu = (a, g) => !A[a].gun || A[a].gun.includes(g % 7);
LM.alisNe = a => { const x = A[a], g = x.gun ? x.gun.map(i => LM.GUNAD[i].toLocaleLowerCase('tr')).join(', ') : 'her gün'; return `${g} ${LM.saatYaz(x.s)}`; };
LM.saatYaz = s => `${String(Math.floor(s) % 24).padStart(2, '0')}.${String(Math.round(s % 1 * 60)).padStart(2, '0')}`;

const derin0 = P.derin;
P.derin = function () { derin0.call(this); const d = this.d; d.evh = d.evh || {}; for (const p of d.kisi) this.duzen(p); };
P.duzen = function (p) {
  if (p.ru) return p.ru; const h = p.huy, r = k => { const s = Math.sin((p.i + 1) * 91.7 + k * 37.3) * 43758.5; return s - Math.floor(s); };
  const [kal, yat] = SAAT[p.i] || [6.2 + r(1) * 1.3 - h[1] * .5, 21.9 + r(2) * .9 + h[0] * .8]; const l = ILK[p.i] || [HAVUZ[Math.floor(r(3) * 5)], HAVUZ[5 + Math.floor(r(4) * 5)]];
  return p.ru = { kal, yat, ogun: {}, haz: 0, al: l.map(x => typeof x === 'string' ? { a: x } : { a: x[0], k: x[1] }).map(x => ({ ...x, seri: 2 + Math.floor(r(6) * 9), kac: 0, son: 0 })), gunce: [] };
};
P.evHal = function (ev) { const E = this.d.evh; return E[ev] = E[ev] || { kir: 20 + (ev.length * 7 + ev.charCodeAt(ev.length - 1) * 13) % 30, dolap: 5 }; };
/* çalışma saatleri */
LM.mesai = function (p, gun) { const g = gun % 7, k = p.is; if (!k) return null; if (g === 0) return null; if (k === 'okul') return g === 6 ? null : [8, 15.5]; const bas = k === 'han' ? 11 : k === 'firin' ? 6 : 8, son = k === 'han' ? 22 : k === 'firin' ? 16 : 17.5; return g === 6 && k !== 'han' ? [bas, 13] : [bas, son]; };
P.ogun = function (s) { return s >= 5 && s < 10.5 ? 'k' : s >= 11.8 && s < 14.5 ? 'o' : s >= 17.8 && s < 21.5 ? 'a' : null; };

/* karar sırasında günlük düzenin kattığı seçenekler (sim.js karar içinden çağrılır) */
P.gunluk = function (p, ekle, s) {
  const d = this.d, R = this.duzen(p), g = this.gun, hafta = g % 7, H = this.evHal(p.ev), evde = this.evli2(p), yag = d.hava === 'yagmur';
  if (this.hastaMi(p)) { if (s >= 9 && s < 16.5 && !p.ha.mua && this.d.hava !== 'firtina') ekle('muayene', 'klinik', 700, 'Ateşi düşmüyor, doktora görünecek', 45); ekle('uyu', p.ev, 420, 'Hasta, yataktan çıkmak istemiyor', 110, { hasta: 1 }); ekle('ye', p.ev, 60, 'Sıcak bir çorba iyi gelir', 30); return; }
  const uyanik = s >= R.kal - .2 && s < R.yat;
  if (!uyanik) return;
  if (R.haz !== g && s < 11) ekle('hazirlan', p.ev, p.yer === p.ev ? 420 : 0, 'Yüzünü yıkayıp giyinecek', 22);
  /* ev işleri */
  const bos = !LM.mesai(p, g) || s >= LM.mesai(p, g)[1] || s < LM.mesai(p, g)[0] - .8;
  if (bos && s > 8.5 && s < 21) {
    const k = H.kir / evde; if (k > 32) ekle('temizlik', p.ev, (k - 20) * (hafta === 6 || hafta === 0 ? 1.5 : .8) * (.6 + p.huy[1] * .7), hafta === 0 ? 'Pazar temizliği var' : 'Ev dağılmış, toparlayacak', 55);
  }
  if (H.dolap < evde * 2.2 && s > 8 && s < 19.5 && p.para > 12) {
    if (hafta === 6 && s >= 9 && s < 13.5 && !(d.hava === 'firtina')) ekle('pazar', 'meydan', 120, 'Cumartesi pazarından alışveriş yapacak', 35);
    else if (d.yer.bakkal.acik) ekle('market', 'bakkal', (bos ? 95 : 26) * (H.dolap < 1 ? 1.7 : 1), H.dolap < 1 ? 'Dolap bomboş kalmış' : 'Evde yiyecek azalmış', 22);
  }
  /* hasta yatan yakınına bakmak */
  if (s > 8 && s < 21) for (const q of this.burada) if (q !== p && this.hastaMi(q) && !q.ha.bak && (d.A[p.i][q.i] > 25 || p.es === q.i) && !this.kusmu(p.i, q.i)) ekle('bakim', q.ev, (30 + p.huy[6] * 70) * (bos || p.es === q.i ? 1 : .35), `${ek(q.ad, 'e')} çorba götürecek`, 35, { hk: q.i });
  /* alışkanlıklar */
  for (const x of R.al) { const a = A[x.a]; if (!gunu(x.a, g) || x.son === g || x.atla === g || s < a.s - .4 || s > a.s + 1.5) continue; if (Y[a.yer].dukkan && !d.yer[a.yer].acik) continue; if (x.k != null && d.kisi[x.k].gitti) continue;
    ekle('alis', a.yer, 400 * (yag && Y[a.yer].acik ? .3 : 1) * (x.k != null ? this.kusmu(p.i, x.k) ? .1 : 1.5 : 1) * (p.dert ? 1 - p.dert.g / 160 : 1), `${a.ad} saati`, a.sure, { al: x.a, k: x.k }); }
};
P.evli2 = function (p) { return Math.max(1, this.d.kisi.filter(q => q.ev === p.ev && !q.gitti).length); };
P.hastaMi = function (p) { return p.ha && p.ha.son > this.d.t; };
/* bir sonraki sabit iş: uzun uğraşlar buna taşmaz */
P.sonraki = function (p, s) {
  const R = this.duzen(p), g = this.gun, l = [R.yat], m = LM.mesai(p, g); if (m && this.d.yer[p.is].acik) l.push(m[0] - .4, 12.1); if (!m) l.push(12.5); l.push(18.9);
  for (const x of R.al) if (gunu(x.a, g) && x.son !== g && x.atla !== g) l.push(A[x.a].s - .35); let en = 99; for (const v of l) if (v > s + .12 && v < en) en = v; return (en - s) * 60;
};
/* öğün ağırlığı: saati geldiyse ve yemediyse */
P.acMi = function (p, s) { const o = this.ogun(s), R = this.duzen(p); return o && R.ogun[o] !== this.gun ? (o === 'o' ? s > 12 : o === 'a' ? s > 18.3 : 1) ? 85 : 20 : 0; };

/* ---------- bir iş bitince ---------- */
const bitir0 = P.bitir;
P.bitir = function (p) {
  const d = this.d, e = p.ey, R = this.duzen(p), g = this.gun, H = this.evHal(p.ev), s = this.saat;
  if (e.tip === 'ye') {
    const o = this.ogun(s); if (o) R.ogun[o] = g;
    if (p.yer === p.ev) { if (H.dolap >= 1) { H.dolap--; H.kir = Math.min(100, H.kir + 4); p.nes = kis(p.nes + 3, 0, 100); } else { p.nes = kis(p.nes - 4, 0, 100); p.tok = 70; }
      p.tok = Math.max(p.tok, H.dolap >= 0 ? 90 : 70); if (p.es != null) { const q = d.kisi[p.es]; if (q.yer === p.ev && !q.yol && q.ey.tip === 'ye') { this.lo(p.i, q.i, 1.5); this.af(p.i, q.i, 2); } } return; }
  }
  bitir0.call(this, p);
  if (e.tip === 'hazirlan') R.haz = g;
  if (e.tip === 'temizlik') { H.kir = Math.max(4, H.kir - Math.max(0, 55 - (e.kt || 0))); p.nes = kis(p.nes + 4, 0, 100); }
  if (e.tip === 'market' || e.tip === 'pazar') { this.alisverisYap(p); if (e.tip === 'pazar') p.sos = kis(p.sos + 12, 0, 100); }
  if (e.tip === 'bakim' && e.hk != null) { const q = d.kisi[e.hk]; if (this.hastaMi(q) && p.yer === q.yer) { q.ha.bak = 1; q.ha.son -= 600; this.af(q.i, p.i, 14); this.af(p.i, q.i, 6); q.tok = 90; if (this.uygun(q.i, p.i)) this.lo(q.i, p.i, 5); this.olay('corba', [p.i, q.i], this.sec([`${p.ad}, hasta yatan ${ek(q.ad, 'e')} bir tencere çorba götürdü.`, `${p.ad} ${ek(q.ad, 'in')} alnına ıslak bez koyup yanında oturdu.`, `${p.ad} ${ek(q.ad, 'e')} ilaçlarını götürdü, gitmeden perdelerini de açtı.`]), { onem: 2, neden: [q.ha.e, this.huyN(p.i, 6, p.huy[6] < .5)], bas: 'Kapıdan gelen çorba kokusu' }); } }
  if (e.tip === 'alis' && e.al) { const x = R.al.find(z => z.a === e.al); if (x) { x.son = g; x.kac = 0; x.seri++; p.nes = kis(p.nes + 9, 0, 100);
    if (x.a === 'gitar') for (const q of this.burada) if (q !== p && q.yer === p.yer && !q.yol) { this.af(q.i, p.i, 2); q.nes = kis(q.nes + 3, 0, 100); }
    if (x.k != null) { const q = d.kisi[x.k], z = this.duzen(q).al.find(v => v.a === x.a); if (q.yer === p.yer && !q.yol) { this.af(p.i, q.i, 7); this.af(q.i, p.i, 4); if (p.i < q.i && x.seri % 6 === 0) this.olay('alis', [p.i, q.i], `${p.ad} ile ${q.ad} ${A[x.a].ad.toLocaleLowerCase('tr')} sözünü yine bozmadı. Üst üste ${x.seri}. kez.`, { onem: 2, yer: p.yer, bas: 'Kasabanın değişmeyen saati' }); } else if (z && z.atla === g && x.bek !== g) { x.bek = g; } } } }
};

/* ---------- gün dönümü ve alışkanlığın bozulması ---------- */
P.alisDenetle = function (p, sebep) {
  const d = this.d, R = this.duzen(p), g = this.gun, s = this.saat, N = { ...(sebep || {}) };
  for (const x of R.al.slice()) { const a = A[x.a]; if (!gunu(x.a, g) || x.son === g || x.sayil === g || s < a.s + 2 || p.ey.al === x.a) continue; x.sayil = g;
    if (d.hava === 'firtina' || x.k != null && d.kisi[x.k].gitti) continue; x.kac++; const se = x.seri, sen = x.atla === g || p.fisG === g || p.benG === g ? { t: 'sen', m: x.atla === g ? `${ek(p.ad, 'i')} bugün sen vazgeçirdin.` : p.benG === g ? `Bugün ${ek(p.ad, 'in')} yerinde sen vardın.` : `Bugün ${ek(p.ad, 'in')} aklını sen karıştırdın.` } : null;
    const ne = [sen, this.hastaMi(p) ? p.ha.e : p.dert ? p.dert.e : null].filter(Boolean); x.seri = 0; const q = x.k != null ? d.kisi[x.k] : null, bek = q && !q.gitti && (q.ey.al === x.a || this.duzen(q).al.some(z => z.a === x.a && z.son === g));
    if (bek) { const e = this.olay('ekti', [p.i, q.i], `${ek(q.ad, 'in')} ${a.ad.toLocaleLowerCase('tr')} için beklediği ${p.ad} gelmedi. ${a.yok}`, { onem: 3, yer: a.yer, neden: ne.length ? ne : [this.huyN(p.i, 2, p.huy[2] < .5)], bas: `${q.ad} boşuna bekledi` }); this.af(q.i, p.i, -12); if (q.huy[6] > .5) this.uz(q.i, e, 18); x.kirE = e; }
    else if ((se >= 4 || sen) && (sen || this.r() < .16)) x.kirE = this.olay('bozuldu', [p.i], `${p.ad} bugün şaşmaz âdetini bozdu: ${a.ad.toLocaleLowerCase('tr')} yoktu. ${a.yok}`, { onem: sen ? 3 : 2, yer: a.yer, neden: ne, bas: a.yok.replace(/\.$/, '') });
    if (sen) p.nes = kis(p.nes - 10, 0, 100);
    if (x.kac >= (a.gun ? 3 : 6)) { R.al = R.al.filter(z => z !== x); this.olay('birakti', q ? [p.i, q.i] : [p.i], `${p.ad} artık eskisi gibi değil: ${a.ad.toLocaleLowerCase('tr')} alışkanlığını bıraktı.`, { onem: 4, neden: [x.kirE].concat(ne), yer: a.yer, bas: `${ek(p.ad, 'in')} boş kalan yeri` }); p.nes = kis(p.nes - 12, 0, 100); if (q) this.duzen(q).al = this.duzen(q).al.filter(z => z.a !== x.a); } }
};
const tik0 = P.tik;
P.tik = function () {
  tik0.call(this); const d = this.d, dk = d.t % GUN;
  if (dk % 30 === 10) for (const p of this.burada) this.alisDenetle(p);
  if (dk === 300) this.yeniGun();
  if (dk === 9 * 60 + 40) this.gecKalan();
};
P.yeniGun = function () {
  const d = this.d, kis1 = this.mevsim === 3, evler = {};
  for (const p of this.burada) { const R = this.duzen(p); (evler[p.ev] = evler[p.ev] || []).push(p); R.gunce = R.gunce.filter(x => x.t > d.t - GUN); 
    if (p.ha && !this.hastaMi(p)) p.ha = null;
    if (!p.ha && this.burada.filter(q => this.hastaMi(q)).length < 3) { const x = .004 + (p.en < 45 ? .03 : 0) + (kis1 ? .016 : 0) + (p.islak ? .05 : 0); if (this.r() < x) this.hastalan(p, p.islak ? 'yağmurda ıslandı' : p.en < 45 ? 'günlerdir az uyuyor' : kis1 ? 'kışın soğuğunu yedi' : 'üşüttü'); } p.islak = 0; 
    if (R.al.length < 1 && this.r() < .12) { const a = this.sec(HAVUZ); this.alisEkle(p, a); this.olay('yenialis', [p.i], `${p.ad} kendine yeni bir alışkanlık edindi: ${A[a].ad.toLocaleLowerCase('tr')}.`, { onem: 2, neden: [this.huyN(p.i, 1, p.huy[1] < .5)] }); } }
  for (const ev in evler) { const H = this.evHal(ev), n = evler[ev].length + d.cocuk.filter(c => this.cEv(c) === ev).length; H.kir = Math.min(100, H.kir + 7 * n); if (H.kir > 92 && evler[ev].length > 1 && !this.kusmu(evler[ev][0].i, evler[ev][1].i) && this.r() < .25) { const [a, b] = evler[ev]; this.olay('bulasik', [a.i, b.i], `${a.ad} ile ${b.ad} lavaboda biriken bulaşıklar yüzünden tartıştı.`, { onem: 2, neden: [this.huyN(b.i, 1, b.huy[1] < .5)], yer: ev, bas: 'Bulaşık kavgası' }); this.af(a.i, b.i, -8); this.af(b.i, a.i, -8); } }
};
P.hastalan = function (p, ne) { const e = this.olay('ustuttu', [p.i], `${p.ad} ${ne}, ateşi çıktı. Birkaç gün evden çıkmayacak.`, { onem: 2, neden: p.dert ? [p.dert.e] : [], bas: `${ek(p.ad, 'in')} perdeleri kapalı` }); p.ha = { son: this.d.t + Math.round(this.ar(1500, 2900)), e }; p.nes = kis(p.nes - 12, 0, 100); return e; };
/* işe geç kalanlar: dükkân sahibinin gözünden kaçmaz */
P.gecKalan = function () {
  const d = this.d; for (const p of this.burada) { const m = LM.mesai(p, this.gun); if (!m || m[0] > 9 || p.calisma > 0 || p.ey.tip === 'calis' || this.hastaMi(p) || !d.yer[p.is].acik || this.gun - (p.gecG || -9) < 6) continue; p.gecG = this.gun; if (this.r() < .5) continue; const sh = d.yer[p.is].sahip, o = sh != null && sh !== p.i ? d.kisi[sh] : null, uy = p.ey.tip === 'uyu';
    this.olay('gec', o ? [p.i, o.i] : [p.i], uy ? `${p.ad} uyuyakaldı, işe gitmedi.` : `${p.ad} bu sabah işe geç kaldı.`, { onem: 2, yer: p.is, neden: [p.dert ? p.dert.e : p.sirGun === this.gun - 1 && p.sir && !p.sir.acik ? this.sirN(p.i) : p.fisG === this.gun || p.benG === this.gun ? { t: 'sen', m: p.benG === this.gun ? `Bu sabah ${ek(p.ad, 'in')} yerinde sen vardın.` : `Bu sabah ${ek(p.ad, 'in')} aklını sen karıştırdın.` } : this.huyN(p.i, 1, p.huy[1] < .5)], bas: 'Açılmayı bekleyen kapı' }); if (o) this.af(o.i, p.i, -6); }
};
const olay0 = P.olay;
P.olay = function (tip, kim, metin, o) { const id = olay0.call(this, tip, kim, metin, o); if (tip === 'hasta' && kim[0] != null) { const p = this.d.kisi[kim[0]]; if (p) p.ha = { son: this.d.t + 2000, e: id, bak: 1 }; } return id; };
/* yağmurda şemsiyesiz kalmak */
const kt0 = P.kisiTik;
P.kisiTik = function (p) { kt0.call(this, p); if (this.d.t % 15 === 0 && p.yol && this.d.yagis > 0 && !this.semsiye(p)) p.islak = 1; };
P.semsiye = function (p) { return ((p.i * 7 + this.gun * 3) % 10) > 2; };

/* ---------- gün çizelgesi ---------- */
const SINIF = { uyu: 'uyu', calis: 'is', ye: 'ye', hazirlan: 'ev', temizlik: 'ev', market: 'ev', pazar: 'ev', evde: 'ev', surat: 'ev', sigin: 'ev', alis: 'al' };
LM.sinif = t => SINIF[t] || 'gez';
P.gunceYaz = function (p) {
  const R = this.duzen(p), L = R.gunce, e = p.ey, son = L[L.length - 1], yer = p.yol ? p.yol.b : p.yer, x = { t: this.d.t, c: e.tip, y: yer }; if (e.al) x.a = e.al; if (e.hk != null) x.k = e.hk; else if (e.k != null) x.k = e.k; if (p.fis || this.canli && this.d.ben && this.d.ben.i === p.i && e.neden === 'Bunu sen seçtin') x.f = p.fis && !p.fis.ben ? 1 : 2;
  if (son && son.c === x.c && son.y === x.y) return; L.push(x); if (L.length > 30) L.shift();
};
P.gunceNe = function (p, x, coz) {
  const y = Y[x.y], evi = x.y === p.ev, de = y.ev === undefined ? y.de : evi ? 'evinde' : 'bir evde', e = y.ev === undefined ? y.e : 'bir eve', K = x.k != null ? this.ad(x.k) : '';
  if (x.c === 'sir' && !coz) return 'Ortadan kayboldu';
  const m = { uyu: 'uyudu', calis: `${de} çalıştı`, ye: `${de} yemek yedi`, hazirlan: 'kalkıp hazırlandı', temizlik: 'evi temizledi', market: 'bakkaldan evin eksiklerini aldı', pazar: 'cumartesi pazarını gezdi', evde: 'evinde oturdu', surat: 'evine kapandı', sigin: `${de} fırtınadan saklandı`, isara: `${de} iş sordu`, alisveris: `${de} alışveriş yaptı`, senlik: 'şenliğe katıldı', gez: `${de} vakit geçirdi`, hayal: `${de} hayali için çalıştı`, sir: `${de} sırrıyla baş başaydı`, ziyaret: `${ek(K || 'biri', 'i')} görmeye gitti`, yuzles: `${ek(K, 'den')} hesap sormaya gitti`, ozur: `${ek(K, 'le')} barışmaya gitti`, bakim: `${ek(K, 'e')} çorba götürdü`, alis: x.a ? A[x.a].ad.toLocaleLowerCase('tr') + ' vaktiydi' : '', sohbet: `${de} sohbet etti` }[x.c] || `${de} vakit geçirdi`;
  return LM.bb(m);
};
const karar0 = P.karar;
P.karar = function (p) { karar0.call(this, p); this.gunceYaz(p); };
const yuru0 = P.yuru; P.yuru = function (p, ...a) { const r = yuru0.call(this, p, ...a); this.gunceYaz(p); return r; };

const durum0 = P.durum;
P.durum = function (p) {
  if (p.gitti || p.kon || p.yol) return durum0.call(this, p) + (p.yol && !p.gitti && p.ey.al ? `, ${A[p.ey.al].ad.toLocaleLowerCase('tr')} için` : p.yol && !p.gitti && p.posetT > this.d.t ? ', elinde poşetlerle' : '');
  const e = p.ey, kal = e.son - this.d.t; if (this.hastaMi(p) && p.yer === p.ev) return e.tip === 'uyu' ? 'Ateşi var, yatakta yatıyor' : 'Hasta, evinde dinleniyor';
  if (e.tip === 'ye' && p.yer === p.ev) return kal > 20 ? 'Mutfakta yemek hazırlıyor' : 'Evinde yemek yiyor';
  const de = Y[p.yer].ev === undefined ? LM.bb(Y[p.yer].de) : 'Evinde';
  return { hazirlan: 'Yüzünü yıkayıp giyiniyor', temizlik: 'Evini temizliyor', market: 'Bakkalda evin eksiklerini alıyor', pazar: 'Cumartesi pazarında alışverişte', bakim: e.hk != null ? `${ek(this.ad(e.hk), 'in')} başında, çorba içiriyor` : '', alis: e.al ? `${de} ${A[e.al].is}` : '' }[e.tip] || durum0.call(this, p);
};

/* ---------- oyuncunun eli ---------- */
P.alisEkle = function (p, a, k) { const R = this.duzen(p); if (!A[a] || R.al.some(x => x.a === a)) return null; const c = A[a]; R.al = R.al.filter(x => Math.abs(A[x.a].s - c.s) > .9 || A[x.a].gun && !c.gun && 0); R.al.push({ a, k, seri: 0, kac: 0, son: 0 }); if (R.al.length > 3) R.al.shift(); return 1; };
/* bugün vazgeçir: 1 etki. Dinlemezse 'hayir' */
P.alisBoz = function (i, a) {
  const p = this.d.kisi[i], x = p && !p.gitti && this.duzen(p).al.find(z => z.a === a), g = this.gun; if (!x || x.atla === g || x.son === g || !gunu(a, g) || this.saat > A[a].s + 1.5 || !this.ode(1)) return null; this.uyar(p, 9);
  if (this.r() < (p.huy[1] * .2 + (p.uyan >= 60 ? .3 : 0))) { this.olay('direnc', [i], `${p.ad} bir an duraksadı, sonra yine de her zamanki işine gitti: ${A[a].ad.toLocaleLowerCase('tr')}.`, { onem: 1, neden: [{ t: 'sen', m: `${ek(p.ad, 'i')} vazgeçirmeye çalıştın.` }] }); return 'hayir'; }
  x.atla = g; if (p.ey.al === a) { p.ey.al = null; p.ey.son = p.yol ? p.ey.son : this.d.t; p.ey.tip = 'gez'; p.ey.sure = 5; } return true;
};
P.alisVer = function (i, a) { const p = this.d.kisi[i]; if (!p || p.gitti || this.duzen(p).al.some(x => x.a === a) || !this.ode(1)) return null; this.uyar(p, 9); this.alisEkle(p, a); this.olay('yenialis', [i], `${p.ad} sebepsizce yeni bir âdet edindi: ${A[a].ad.toLocaleLowerCase('tr')}.`, { onem: 2, neden: [{ t: 'sen', m: `Bu alışkanlığı ${ek(p.ad, 'e')} sen verdin.` }], bas: `${ek(p.ad, 'in')} yeni merakı` }); return true; };
LM.alisGunu = gunu;
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
