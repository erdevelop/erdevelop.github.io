/* Larkmoor: para, meslek, konut, borç, dükkân işletme ve bir hayatın hedefleri */
(function (G) {
'use strict';
const LM = G.LM || require('./yerine.js'), ek = LM.ek, Y = LM.YER, GUN = 1440, P = LM.Sim.prototype, kis = (v, a, b) => Math.max(a, Math.min(b, v));
const DUKKAN = LM.DUKKAN = Object.keys(Y).filter(k => Y[k].dukkan), EVLER = Object.keys(Y).filter(k => Y[k].ev !== undefined), YEMEK = ['kafe', 'han', 'firin'];
const KAD = LM.KADEME = { firin: ['fırın çırağı', 'kalfa', 'fırın ustası', 'baş fırıncı'], kafe: ['garson', 'barista', 'salon şefi', 'kafe müdürü'], han: ['hancı yardımcısı', 'aşçı', 'şef', 'han müdürü'], cicekci: ['çiçekçi çırağı', 'çiçekçi', 'buket ustası', 'baş tasarımcı'], atolye: ['atölye çırağı', 'marangoz', 'usta marangoz', 'atölye şefi'], bakkal: ['tezgâhtar', 'kasiyer', 'depo sorumlusu', 'mağaza müdürü'], okul: ['yardımcı öğretmen', 'öğretmen', 'kıdemli öğretmen', 'okul müdürü'], bos: ['tezgâhtar', 'satıcı', 'kıdemli satıcı', 'mağaza müdürü'], kutuphane: ['kütüphane görevlisi', 'kütüphaneci', 'arşiv uzmanı', 'kütüphane müdürü'], klinik: ['hasta bakıcı', 'hemşire', 'doktor', 'başhekim'], gazete: ['stajyer muhabir', 'muhabir', 'editör', 'yayın yönetmeni'], fener: ['fener çırağı', 'fener bekçisi', 'başfenerci', 'liman reisi'], belediye: ['belediye memuru', 'şef', 'müdür', 'genel sekreter'] };
const BILGI = LM.BILGI = { kutuphane: 20, gazete: 30, belediye: 40, klinik: 60, okul: 50 }, ESIK = [4, 11, 22], CARP = [1, 1.25, 1.55, 1.9], FYT = LM.FYT = ['Ucuz', 'Normal', 'Pahalı'];
const hs = (i, k) => { const s = Math.sin((i + 1) * 57.3 + k * 19.7) * 43758.5; return s - Math.floor(s); }, sen = (s, p) => s.d.ortak ? !!s.oyb(p.i, 1) : s.canli && s.d.ben && s.d.ben.i === p.i;

const derin0 = P.derin;
P.derin = function () { derin0.call(this); this.konut(); };
/* evlerin sahibi, değeri ve kirası. sahip null ise belediyenindir */
P.konut = function () {
  const d = this.d; if (d.konut) return d.konut; d.konut = {};
  EVLER.forEach((k, n) => { const o = d.kisi.filter(p => p.ev === k && !p.gitti); d.konut[k] = { sahip: o.length && hs(n, 1) > .4 ? o[0].i : null, deger: 300 + Math.round(hs(n, 2) * 30) * 10, sev: 0 }; }); return d.konut;
};
LM.kira = e => Math.max(3, Math.round(e.deger / 90));
/* meslek kademesi ve deneyimi */
P.meslek = function (p, k = p.is) { if (!k) return null; p.km = p.km || {}; return p.km[k] = p.km[k] || (p.is === k && !p.dogan && this.gun < 3 ? { k: p.yas > 52 ? 2 : p.yas > 34 ? 1 : 0, d: p.yas > 52 ? 11 : p.yas > 34 ? 4 : 0 } : { k: 0, d: 0 }); };
P.yaz = function (p, ad, n) { if ((this.d.ortak ? this.oyb(p.i) : this.d.ben && this.d.ben.i === p.i) && n) { const h = p.hes && p.hes.g === this.gun ? p.hes : (p.hes = { g: this.gun, l: [], eski: p.hes && p.hes.l }); h.l.push([ad, Math.round(n)]); } };
P.sahibi = function (i) { return DUKKAN.filter(k => this.d.yer[k].sahip === i && this.d.yer[k].acik); };
P.evleri = function (i) { return EVLER.filter(k => this.d.konut[k].sahip === i); };
P.dukkanDeger = function (k) { const y = this.d.yer[k]; return y.acik ? Math.round((220 + y.un * 5 + Math.max(0, y.kasa)) / 10) * 10 : 150; };
P.varlik = function (p) { return Math.round(p.para + this.evleri(p.i).reduce((t, k) => t + this.d.konut[k].deger, 0) + this.sahibi(p.i).reduce((t, k) => t + this.dukkanDeger(k), 0) - (p.kredi ? p.kredi.n : 0)); };
P.kadro = function (k) { return this.d.kisi.filter(q => q.is === k && !q.gitti && q.i !== this.d.yer[k].sahip); };
P.yeni = function (p, k) { p.is = k; p.calisma = 0; p.kacti = 0; p.rol = KAD[k][this.meslek(p, k).k]; };

/* ---------- akşam hesabı ---------- */
P.hesap = function () {
  const d = this.d, paz = this.gun % 7 === 0;
  for (const k of DUKKAN) {
    const y = d.yer[k]; if (!y.acik || y.sahip == null) { y.satis = 0; continue; }
    const sh = d.kisi[y.sahip], cal = this.kadro(k), ver = q => CARP[this.meslek(q, k).k], f = y.fyt || 0;
    const emek = (sh.is === k ? sh.calisma * (sh.calisma > 0 ? .95 + this.meslek(sh, k).k * .07 : 1) : 0) + cal.reduce((t, q) => t + q.calisma * .6 * ver(q), 0);
    /* aynı müşteriyi paylaşan dükkânlar: biri parlarsa öteki boş kalır */
    const rk = YEMEK.includes(k) ? YEMEK.filter(z => z !== k && d.yer[z].acik) : [], rek = rk.length ? kis(Math.pow(y.un / (rk.reduce((t, z) => t + d.yer[z].un, 0) / rk.length), .5), .65, 1.45) : YEMEK.includes(k) ? 1.45 : 1;
    y.un = kis(y.un + (paz ? 0 : emek > 300 ? 1.6 : emek > 120 ? -.5 : -5) + (this.r() - .5) * 4 + (52 - y.un) * .04 - f * 1.7, 5, 100);
    const gelir = Math.round(emek / 480 * y.un * 1.06 * this.ar(.7, 1.3) * rek * (1 + f * .17) * (paz ? .2 : 1)); y.kasa += gelir - 34; y.gel = gelir; let gid = 34;
    for (const q of cal) { const u = Math.round(9 + q.calisma / 480 * 20 * ver(q)); y.kasa -= u; q.para += u; gid += u; this.yaz(q, 'Maaş', u); } y.gid = gid;
    if (y.kasa > 90) { const c = Math.round((y.kasa - 90) * .22 + 12); y.kasa -= c; sh.para += c; this.yaz(sh, `${LM.bb(Y[k].in)} kârı`, c); } else if (y.kasa < 0 && sh.para > 60) { const c = Math.min(40, Math.round(sh.para) - 40); sh.para -= c; y.kasa += c; this.yaz(sh, `${LM.bb(Y[k].in)} zararı`, -c); }
    const dr = sh.dert && sh.dert.g > 25 ? sh.dert.e : null;
    if (y.kasa < -60 && !y.zor) { y.zor = this.olay('zor', [sh.i], `${LM.bb(Y[k].in)} kasası boşalıyor. ${sh.ad} bunu kimseye söylemedi.`, { onem: 2, ozel: 1, neden: [dr || y.dert, y.hasarE], yer: k, bas: `${Y[k].ad} erken kapanmaya başladı` }); this.uz(sh.i, y.zor, 25); if (sen(this, sh)) this.benNot(sh, `${LM.bb(Y[k].in)} kasası eksiye düştü. Böyle giderse batar.`); }
    if (y.kasa > 20) y.zor = 0; if (dr) y.dert = dr;
    if (y.kasa < -110 && !sh.kredi && !sen(this, sh) && this.r() < .5) { this.krediVer(sh, 150); sh.para -= 150; y.kasa += 150; this.olay('kredi', [sh.i], `${sh.ad} ${Y[k].i} kurtarmak için bankadan borç aldı.`, { onem: 2, ozel: 1, yer: k, neden: [y.zor] }); }
    if (y.kasa < -170) this.iflas(k); y.satis = 0;
  }
  const odeyen = {}; for (const p of this.burada) if (!p.misafir) { const o = odeyen[p.ev]; if (!o || p.para > o.para) odeyen[p.ev] = p; }
  for (const p of d.kisi) {
    if (p.gitti) continue;
    if (p.is) { const m = this.meslek(p), o = d.yer[p.is].sahip === p.i; if (!Y[p.is].dukkan) { const u = Math.round(8 + Math.min(1, p.calisma / 400) * 16 * CARP[m.k]); p.para += u; this.yaz(p, 'Maaş', u); } if (p.calisma > 230) { m.d += 1 + (p.bil || 0) / 250; if (m.k < 3 && m.d >= ESIK[m.k]) { if (o) m.k++; else if (sen(this, p)) { if (!m.hb) this.benNot(p, 'Terfi isteyecek kadar deneyimin oldu.'); m.hb = 1; } else if (this.r() < .3) this.terfi(p); } } }
    if (p.misafir) p.para += 15; const g = Math.min(p.para, 7); p.para -= g; this.yaz(p, 'Günlük masraf', -g); if (p.sir && p.sir.tip === 'borc' && !p.sir.acik) { const z = Math.min(p.para, 7); p.para -= z; this.yaz(p, 'Gizli borcun taksiti', -z); } p.calisma = 0;
    /* kira */
    const E = d.konut[p.ev]; if (E && odeyen[p.ev] === p && !(E.sahip != null && d.kisi[E.sahip].ev === p.ev && !d.kisi[E.sahip].gitti) && E.sahip !== p.i && !(E.sahip != null && p.es === E.sahip)) { const n = LM.kira(E), sh = E.sahip != null ? d.kisi[E.sahip] : null; if (p.para >= n) { p.para -= n; p.kb = Math.max(0, (p.kb || 0) - .5); this.yaz(p, 'Kira', -n); if (sh && !sh.gitti) { sh.para += n; this.yaz(sh, `${ek(p.ad, 'den')} kira`, n); } } else { p.kb = (p.kb || 0) + 1; if (sh) this.af(sh.i, p.i, -5); if (sen(this, p)) this.benNot(p, `Kirayı ödeyemedin. ${Math.max(1, Math.ceil(5 - p.kb))} gün daha idare edersin.`); if (p.kb >= (sen(this, p) ? 5 : 9)) this.evsiz(p); } } else p.kb = 0;
    /* banka taksiti */
    if (p.kredi) { const K = p.kredi, n = Math.min(K.tak, K.n); if (p.para >= n) { p.para -= n; K.n -= n; K.kac = 0; this.yaz(p, 'Banka taksiti', -n); if (K.n <= 0) { p.kredi = null; if (sen(this, p)) this.benNot(p, 'Banka borcun bitti.'); } } else { K.kac++; if (sen(this, p)) this.benNot(p, `Taksidi ödeyemedin. ${4 - K.kac} kez daha olursa haciz gelir.`); if (K.kac >= 4) this.haciz(p); } }
    if (p.borc && d.t - p.borc.t > 8 * GUN) { const b = p.borc.k; p.borc.t = d.t; this.af(b, p.i, -22); const e = this.olay('odemedi', [p.i, b], `${p.ad} ${ek(this.ad(b), 'e')} olan borcunu hâlâ ödemedi.`, { onem: 2, ozel: 1, neden: [this.sonOlay(p.i, b, ['borc'], 20)] }); d.kisi[b].inanc.push({ tip: 'kotu', k: p.i, e, t: d.t }); }
  }
  for (const p of this.burada) this.ekoGece(p);
};
const iflas0 = P.iflas;
P.iflas = function (k) { const sh = this.d.kisi[this.d.yer[k].sahip], is = sh.is, rol = sh.rol; iflas0.call(this, k); this.d.yer[k].fyt = 0; const l = this.sahibi(sh.i); if (is && is !== k) { sh.is = is; sh.rol = rol; } else if (l.length) { sh.is = l[0]; sh.rol = Y[l[0]].in + ' sahibi'; } };
/* kasabalıların kendi para kararları */
P.ekoGece = function (p) {
  const d = this.d, E = d.konut[p.ev]; if (sen(this, p) || p.misafir) return;
  if (E && E.sahip == null && p.para > E.deger + 90 && this.r() < .2) { p.para -= E.deger; E.sahip = p.i; this.olay('evaldi', [p.i], `${p.ad} yıllardır kirada oturduğu evi satın aldı.`, { onem: 3, neden: [this.huyN(p.i, 1, p.huy[1] < .5)], bas: 'Kapıda yeni bir isim' }); }
  for (const k of this.sahibi(p.i)) { const y = d.yer[k]; if (this.r() < .12) y.fyt = y.un < 38 ? -1 : y.un > 68 && p.huy[2] < .7 ? 1 : 0; if (p.is !== k && !this.kadro(k).length) { const w = this.burada.find(q => !q.is && !q.misafir && q !== p); if (w) { this.yeni(w, k); this.olay('is', [w.i, p.i], `${p.ad} ${ek(w.ad, 'i')} işe aldı.`, { onem: 2, yer: k, bas: `${w.ad} iş buldu` }); } } }
};
P.krediVer = function (p, n) { p.para += n; p.kredi = { n: Math.round(n * 1.15), tak: Math.ceil(n * 1.15 / 15), kac: 0, al: n }; };
P.krediSinir = function (p) { const m = p.is ? 120 + this.meslek(p).k * 90 : 40; return p.kredi ? 0 : Math.round((m + this.evleri(p.i).reduce((t, k) => t + d2(this, k) * .5, 0) + this.sahibi(p.i).length * 140) / 50) * 50; };
const d2 = (s, k) => s.d.konut[k].deger;
P.evBos = function () { return EVLER.filter(k => !this.d.kisi.some(p => p.ev === k && !p.gitti)); };
P.tasi = function (p, ev) { const d = this.d, es = p.es != null && d.kisi[p.es].ev === p.ev ? d.kisi[p.es] : null; for (const q of [p, es]) if (q) { q.ev = ev; q.eskiEv = ev; if (q.ey.tip === 'uyu' && q !== p) q.ey.son = d.t; } };
P.evsiz = function (p) { const d = this.d, E = d.konut[p.ev], l = this.evBos().filter(k => d.konut[k].sahip == null).sort((a, b) => d2(this, a) - d2(this, b)); p.kb = 0; if (!l.length) return; this.olay('evsiz', [p.i].concat(E.sahip != null ? [E.sahip] : []), `${p.ad} kirasını ödeyemediği evden çıkarıldı. Eşyaları iki kutuya sığdı.`, { onem: 4, neden: [this.sonOlay(p.i, null, ['kovul', 'iflas', 'istifa', 'haciz'], 20) || this.huyN(p.i, 1, 1)], bas: 'Kaldırımda iki kutu' }); this.uz(p.i, d.evNo - 1, 45); this.tasi(p, l[0]); };
P.haciz = function (p) {
  const d = this.d, K = p.kredi, ev = this.evleri(p.i).sort((a, b) => d2(this, b) - d2(this, a))[0], dk = this.sahibi(p.i)[0]; let m; p.kredi = null;
  if (ev) { p.para += Math.max(0, Math.round(d2(this, ev) * .8 - K.n)); d.konut[ev].sahip = null; m = `Banka ${ek(p.ad, 'in')} evine el koydu. Artık kirada oturacak.`; } else if (dk) { const y = d.yer[dk]; y.acik = false; y.sahip = null; y.kasa = 0; y.iflasG = this.gun; for (const q of this.kadro(dk)) { q.is = null; q.rol = 'işsiz'; } if (p.is === dk) { p.is = null; p.rol = 'işsiz'; } m = `Banka ${ek(p.ad, 'in')} borcuna karşılık ${Y[dk].i} kapattı.`; } else { p.para = 0; for (const q of this.burada) if (q !== p) this.af(q.i, p.i, -4); m = `${p.ad} banka borcunu ödeyemedi. Nesi varsa satıldı.`; }
  const e = this.olay('haciz', [p.i], m, { onem: 4, neden: [this.sonOlay(p.i, null, ['kredi', 'kovul', 'iflas'], 30)], bas: 'Bankanın kapıyı çaldığı sabah' }); this.uz(p.i, e, 50);
};
P.terfi = function (p) { const m = this.meslek(p), sh = this.d.yer[p.is].sahip; m.k = Math.min(3, m.k + 1); m.hb = 0; p.rol = KAD[p.is][m.k]; p.nes = kis(p.nes + 18, 0, 100); this.olay('terfi', [p.i].concat(sh != null && sh !== p.i ? [sh] : []), `${p.ad} terfi etti, artık ${p.rol}.`, { onem: 3, yer: p.is, neden: [this.huyN(p.i, 1, p.huy[1] < .5)], bas: `${ek(p.ad, 'in')} yeni kartviziti` }); };

/* ---------- belediyede, dükkânda, iş yerinde bitirilen işler ---------- */
P.islem = function (p, x) {
  const d = this.d, B = d.ortak ? this.oyb(p.i) : d.ben && d.ben.i === p.i ? d.ben : null, N = m => { if (B) B.not.push(m); return false; }, sebep = this.zor; this.zor = { t: 'sen', m: `${ek(p.ad, 'in')} yerindeydin, bunu sen seçtin.` };
  try {
    if (x.n === 'basvur') { const k = x.k, y = d.yer[k], sh = y.sahip; if (this.kadro(k).length >= 3) return N('Kadro dolmuş.'); if ((p.bil || 0) < (BILGI[k] || 0)) return N('Bilgin henüz yetmiyor.'); if (sh != null && (d.A[sh][p.i] < -12 || this.kusmu(sh, p.i) || this.r() > .78 + d.A[sh][p.i] / 200)) { p.nes -= 5; return N(`${this.ad(sh)} "Seni ararız" dedi.`); } const esk = p.is; if (esk && d.yer[esk].sahip != null && d.yer[esk].sahip !== p.i) this.af(d.yer[esk].sahip, p.i, -15); this.yeni(p, k); this.olay('is', sh != null ? [p.i, sh] : [p.i], `${p.ad} ${Y[k].de} işe başladı: ${p.rol}.`, { onem: 3, yer: k, bas: `${p.ad} yeni işinde` }); }
    else if (x.n === 'terfi') { const m = this.meslek(p), sh = d.yer[p.is].sahip; if (!p.is || m.d < ESIK[m.k]) return; if (sh != null && this.r() > .6 + d.A[sh][p.i] / 110) { p.trf = this.gun; this.af(p.i, sh, -4); return N(`${this.ad(sh)} "Biraz daha bekle" dedi.`); } if (sh == null && this.r() > .75) { p.trf = this.gun; return N('"Dosyanız inceleniyor" dediler.'); } this.terfi(p); }
    else if (x.n === 'kredi') { if (p.kredi || x.v > this.krediSinir(p)) return N('Banka onay vermedi.'); this.krediVer(p, x.v); this.yaz(p, 'Bankadan borç', x.v); this.olay('kredi', [p.i], `${p.ad} bankadan ${x.v} altın borç aldı.`, { onem: 2, ozel: 1 }); N(`${x.v} altın aldın. Günde ${p.kredi.tak} altın ödeyeceksin.`); }
    else if (x.n === 'kapat') { if (p.kredi && p.para >= p.kredi.n) { p.para -= p.kredi.n; this.yaz(p, 'Borcun tamamı', -p.kredi.n); p.kredi = null; N('Borcunu kapattın.'); } }
    else if (x.n === 'evAl') { const E = d.konut[x.k]; if (E.sahip === p.i || p.para < E.deger) return N('Paran yetmedi.'); p.para -= E.deger; this.yaz(p, 'Ev', -E.deger); if (E.sahip != null) d.kisi[E.sahip].para += E.deger; E.sahip = p.i; if (x.k !== p.ev && !this.evBos().includes(x.k)) { /* kiracısıyla alındı */ } else if (x.k !== p.ev) this.tasi(p, x.k); p.nes = kis(p.nes + 20, 0, 100); this.olay('evaldi', [p.i], `${p.ad} kendi evini satın aldı.`, { onem: 4, bas: `${ek(p.ad, 'in')} kapısında yeni anahtar` }); }
    else if (x.n === 'evSat') { const E = d.konut[x.k]; if (E.sahip !== p.i) return; const n = Math.round(E.deger * .9); E.sahip = null; p.para += n; this.yaz(p, 'Satılan ev', n); this.olay('evsatti', [p.i], `${p.ad} ${x.k === p.ev ? 'oturduğu evi sattı, artık kiracı' : 'bir evini sattı'}.`, { onem: 3, bas: 'Satılık tabelası indi' }); }
    else if (x.n === 'tasin') { this.tasi(p, x.k); N('Yeni evine yerleştin.'); }
    else if (x.n === 'guzel') { const E = d.konut[p.ev], n = 90 + E.sev * 70; if (E.sev >= 3 || p.para < n) return N('Paran yetmedi.'); p.para -= n; this.yaz(p, 'Ev yenileme', -n); E.sev++; E.deger += 80; this.evHal(p.ev).kir = 5; p.nes = kis(p.nes + 14, 0, 100); this.olay('evyeni', [p.i], `${p.ad} evini baştan yeniledi.`, { onem: 2, bas: 'Açık pencereden boya kokusu' }); }
    else if (x.n === 'dukAl') { const y = d.yer[x.k], sh = y.sahip, n = Math.round(this.dukkanDeger(x.k) * (x.cok ? 1.35 : 1)); if (p.para < n) return N('Paran yetmedi.'); if (y.acik && sh != null) { const q = d.kisi[sh], ist = (y.kasa < 0 ? .45 : 0) + (x.cok ? .45 : .05) + d.A[sh][p.i] / 220 + (q.yas > 60 ? .15 : 0) - q.huy[1] * .15; if (this.kusmu(sh, p.i) || this.r() > ist) return N(`${q.ad} "Burası satılık değil" dedi.`); q.para += n; if (q.is === x.k) { q.rol = KAD[x.k][this.meslek(q, x.k).k]; const l = this.sahibi(sh).filter(z => z !== x.k); if (l.length) { q.is = l[0]; q.rol = Y[l[0]].in + ' sahibi'; } } this.olay('satis', [sh, p.i], `${q.ad} ${Y[x.k].i} ${ek(p.ad, 'e')} sattı.`, { onem: 5, yer: x.k, neden: [y.zor], bas: `${q.ad} ${Y[x.k].i} sattı` }); } else { y.acik = true; y.kasa = 80; y.un = 50; if (x.k === 'bos') y.tabela = p.ad; this.olay('acilis', [p.i], `${p.ad} ${Y[x.k].i} devralıp kepengini kaldırdı.`, { onem: 5, yer: x.k, bas: `${p.ad} kendi dükkânını açtı` }); } p.para -= n; this.yaz(p, Y[x.k].ad, -n); y.sahip = p.i; y.zor = 0; if (!this.sahibi(p.i).includes(p.is)) { p.is = x.k; p.rol = Y[x.k].in + ' sahibi'; p.calisma = 0; } if (p.hayal && p.hayal.tip === 'dukkan') p.hayal.bitti = true; if (DUKKAN.every(k => d.yer[k].sahip === p.i)) this.olay('kral', [p.i], `Kasabada ${ek(p.ad, 'in')} olmayan dükkân kalmadı.`, { onem: 5, bas: `Bütün tabelalarda aynı ad: ${p.ad}` }); }
    else if (x.n === 'dukSat') { const y = d.yer[x.k], n = Math.round(this.dukkanDeger(x.k) * .85), al = this.burada.filter(q => q !== p && !q.misafir && q.para >= n * .6 && !this.kusmu(q.i, p.i)).sort((a, b) => b.para - a.para)[0]; if (!al) return N('Bu fiyata alacak kimse çıkmadı.'); const v = Math.min(n, Math.round(al.para)); al.para -= v; p.para += v; this.yaz(p, `${Y[x.k].ad} satışı`, v); y.sahip = al.i; if (!this.sahibi(al.i).includes(al.is)) { al.is = x.k; al.rol = Y[x.k].in + ' sahibi'; } const l = this.sahibi(p.i); if (p.is === x.k) { if (l.length) { p.is = l[0]; p.rol = Y[l[0]].in + ' sahibi'; } else { p.is = null; p.rol = 'işsiz'; } } this.olay('satis', [p.i, al.i], `${p.ad} ${Y[x.k].i} ${ek(al.ad, 'e')} sattı.`, { onem: 5, yer: x.k, bas: `${Y[x.k].ad} el değiştirdi` }); }
    else if (x.n === 'reklam') { const y = d.yer[x.k]; if (p.para < 60) return N('Paran yetmedi.'); p.para -= 60; this.yaz(p, 'Gazete ilanı', -60); y.un = kis(y.un + 11, 0, 100); this.olay('reklam', [p.i], `Gazetede yarım sayfa: ${LM.bb(Y[x.k].de)} bu hafta herkese yer var.`, { onem: 2, yer: x.k, bas: `${LM.bb(Y[x.k].de)} indirim` }); }
    else if (x.n === 'al') { const q = d.kisi[x.i]; if (this.kadro(x.k).length >= 3 || q.gitti) return N('Kadro dolu.'); if (q.is && (d.A[x.i][p.i] < 15 || this.r() < .5)) return N(`${q.ad} şimdiki işinden memnun.`); if (d.A[x.i][p.i] < -25) return N(`${q.ad} seninle çalışmak istemiyor.`); const o = q.is && d.yer[q.is].sahip; if (q.is && o != null) this.af(o, p.i, -15); this.yeni(q, x.k); this.af(x.i, p.i, 15); this.olay('is', [q.i, p.i], `${p.ad} ${ek(q.ad, 'i')} işe aldı.`, { onem: 2, yer: x.k, bas: `${q.ad} iş buldu` }); }
    else if (x.n === 'kov') { const q = d.kisi[x.i]; q.is = null; q.rol = 'işsiz'; this.af(x.i, p.i, -35); const e = this.olay('kovul', [q.i, p.i], `${p.ad} ${ek(q.ad, 'i')} işten çıkardı.`, { onem: 4, yer: x.k, bas: `${q.ad} önlüğünü katlayıp çıktı` }); this.uz(x.i, e, 40); }
  } finally { this.zor = sebep; }
  return true;
};
const bitir0 = P.bitir;
P.bitir = function (p) {
  const e = p.ey, d = this.d; bitir0.call(this, p);
  if (e.tip === 'islem' && e.ism) this.islem(p, e.ism);
  else if (e.tip === 'ders') { const o = p.bil || 0; p.bil = Math.min(100, o + 9 + p.huy[1] * 4); if (sen(this, p)) for (const k in BILGI) if (o < BILGI[k] && p.bil >= BILGI[k]) this.benNot(p, `Artık ${Y[k].de} iş bulacak kadar bilgilisin.`); }
  else if (e.tip === 'cocukla') { const c = d.cocuk.find(z => z.id === e.coc); if (c) { p.nes = kis(p.nes + 12, 0, 100); c.yak = (c.yak || 0) + 1; if (e.nas === 'isogret' && p.is) { c.den = c.den || {}; c.den[p.is] = (c.den[p.is] || 0) + 1.5; this.cAn(c, `${p.ad} ona ${Y[p.is].de} iş öğretti.`); } else if (e.nas === 'oku') { c.bil = Math.min(60, (c.bil || 0) + 6); this.cAn(c, `${ek(p.ad, 'le')} birlikte kitap okudu.`); } else { c.huy[0] = kis(c.huy[0] + .04, .05, .98); c.huy[6] = kis(c.huy[6] + .02, .05, .98); this.cAn(c, this.sec([`${ek(p.ad, 'le')} sahilde taş sektirdi.`, `${p.ad} onu omzunda meydanda gezdirdi.`, `${ek(p.ad, 'le')} uçurtma uçurdu, ip ağaca takıldı.`])); } if (p.es != null) this.lo(p.es, p.i, 3); } }
  else if ((e.tip === 'evde' || e.tip === 'uyu') && d.konut[p.ev] && d.konut[p.ev].sev) p.nes = kis(p.nes + d.konut[p.ev].sev * 2.5, 0, 100);
};
const resit0 = P.resit; P.resit = function (c) { resit0.call(this, c); const p = this.d.kisi[this.d.kisi.length - 1]; if (c.bil) p.bil = c.bil; if (c.den) { p.km = {}; for (const k in c.den) { const n = c.den[k]; p.km[k] = { d: n, k: n >= ESIK[1] ? 2 : n >= ESIK[0] ? 1 : 0 }; } } };
const vefat0 = P.vefat; P.vefat = function (p) { const es = p.es, g = this.yetiskinCocuk(p.i).filter(q => !q.gitti); vefat0.call(this, p); if (!p.oldu) return; const m = es != null ? es : g.length ? g[0].i : null; for (const k of this.evleri(p.i)) this.d.konut[k].sahip = m; p.kredi = null; };

/* ---------- yerine geçilen kişinin iş ve ev seçenekleri ---------- */
const is = (a, m, yer, x, t, ek2) => ({ a, m, o: { tip: 'islem', yer, ism: x }, kap: t, ...ek2 });
P.benIsler = function () {
  const d = this.d, p = this.benKisi, s = this.saat, l = [], ac = s >= 8 && s < 18, B = this.sahibi(p.i), sahip = p.is && d.yer[p.is].sahip === p.i, m = p.is ? this.meslek(p) : null;
  if (m && !sahip && m.k < 3 && m.d >= ESIK[m.k] && p.trf !== this.gun) l.push(is('Terfi iste', KAD[p.is][m.k + 1] + ' ol', p.is, { n: 'terfi' }));
  if (ac) l.push({ a: 'İş ara', m: 'Bütün açık işler', g: 'ilan' }); l.push({ a: 'Dükkânlar', m: B.length ? `${B.length} dükkânın var` : 'Satın al, işlet', g: 'duk' });
  if (ac && !p.kredi && this.krediSinir(p) >= 50) l.push({ a: 'Bankadan borç al', m: `En çok ${this.krediSinir(p)} altın`, g: 'kredi' }); if (p.kredi && ac) l.push(is('Borcu kapat', `${p.kredi.n} altın`, 'belediye', { n: 'kapat' }, p.para < p.kredi.n));
  if (d.yer.kutuphane.acik && s >= 8 && s < 20 && (p.bil || 0) < 100) l.push({ a: 'Ders çalış', m: `Bilgin ${Math.round(p.bil || 0)}/100`, o: { tip: 'ders', yer: 'kutuphane' } }); return l;
};
P.benIlan = function () { const d = this.d, p = this.benKisi; return Object.keys(KAD).filter(k => k !== p.is && d.yer[k] && d.yer[k].acik !== false && (Y[k].dukkan ? d.yer[k].sahip != null && d.yer[k].sahip !== p.i : 1) && this.kadro(k).length < 3).map(k => { const b = BILGI[k] || 0, m = (p.km || {})[k] || { k: 0 }; return is(`${Y[k].ad}: ${KAD[k][m.k]}`, (p.bil || 0) < b ? `Bilgi ${b} gerekiyor, sende ${Math.round(p.bil || 0)}` : `Günde ${Math.round(Y[k].dukkan ? 9 + 20 * CARP[m.k] : 8 + 16 * CARP[m.k])} altın`, k, { n: 'basvur', k }, (p.bil || 0) < b); }); };
P.benKredi = function () { const n = this.krediSinir(this.benKisi); return [50, 100, 200, 300, 500, 800].filter(v => v <= n).map(v => is(`${v} altın al`, `15 gün, günde ${Math.ceil(v * 1.15 / 15)} altın`, 'belediye', { n: 'kredi', v })); };
P.benDukkanlar = function () { const d = this.d, p = this.benKisi; return DUKKAN.map(k => { const y = d.yer[k], o = y.sahip === p.i, n = this.dukkanDeger(k); return { a: k === 'bos' && y.tabela ? ek(y.tabela, 'in') + ' dükkânı' : Y[k].ad, m: o ? `Senin. Kasada ${Math.round(y.kasa)} altın` : y.acik ? `${ek(this.ad(y.sahip), 'in')}. Değeri ${n} altın` : `Kapalı. ${n} altın`, g: 'duk1', k, o1: o }; }); };
P.benDukkan = function (k) {
  const d = this.d, p = this.benKisi, y = d.yer[k], n = this.dukkanDeger(k), ac = this.saat >= 8 && this.saat < 18.5, l = []; if (y.hasar && !y.acik) return l;
  if (y.sahip !== p.i) { if (!ac) return l; if (!y.acik) l.push(is('Devral ve aç', `${n} altın`, k, { n: 'dukAl', k }, p.para < n)); else { l.push(is('Satın almayı teklif et', `${n} altın`, k, { n: 'dukAl', k }, p.para < n)); l.push(is('Reddedemeyeceği bir teklif yap', `${Math.round(n * 1.35)} altın`, k, { n: 'dukAl', k, cok: 1 }, p.para < n * 1.35)); } return l; }
  [-1, 0, 1].filter(f => f !== (y.fyt || 0)).forEach(f => l.push({ a: `Fiyatları ${['düşür', 'normale çek', 'yükselt'][f + 1]}`, m: ['Ünü artar, kâr azalır', 'Dengeli', 'Kâr artar, müşteri kaçar'][f + 1], f }));
  if (ac) l.push(is('Gazeteye ilan ver', '60 altın, ünü artar', 'gazete', { n: 'reklam', k }, p.para < 60)); if (this.kadro(k).length < 3) l.push({ a: 'Eleman al', m: `${this.kadro(k).length} çalışanın var`, g: 'al', k }); this.kadro(k).forEach(q => l.push(is(`${ek(q.ad, 'i')} işten çıkar`, KAD[k][this.meslek(q, k).k], k, { n: 'kov', i: q.i, k }))); if (p.is !== k) l.push({ a: 'Burada kendin çalış', m: 'Diğer işini elemana bırak', isY: k }); if (ac) l.push(is('Dükkânı sat', `Yaklaşık ${Math.round(n * .85)} altın`, 'belediye', { n: 'dukSat', k })); return l;
};
P.benEleman = function (k) { const d = this.d, p = this.benKisi; return this.burada.filter(q => q !== p && !q.misafir && q.is !== k && !(q.is && d.yer[q.is].sahip === q.i)).sort((a, b) => !!a.is - !!b.is || d.A[b.i][p.i] - d.A[a.i][p.i]).slice(0, 8).map(q => ({ ...is(q.ad, q.is ? q.rol + ', ikna etmen gerek' : 'işsiz', q.yer === 'bos' ? 'meydan' : q.yer, { n: 'al', i: q.i, k }), i: q.i })); };
P.benEv = function () {
  const d = this.d, p = this.benKisi, E = d.konut[p.ev], l = [], ac = this.saat >= 8 && this.saat < 18, kk = EVLER.filter(k => d.konut[k].sahip === p.i && k !== p.ev);
  for (const c of this.cocuklari(p.i)) if (this.cYas(c) >= 3 && !c.kayip && this.saat > 7 && this.saat < 20.5) { const K = this.cKonum(c), yer = K.a ? K.b : K.yer; if (yer === 'okul') continue; const z = nas => ({ tip: 'cocukla', yer, coc: c.id, nas }); l.push({ a: `${ek(c.ad, 'le')} oyna`, m: `${this.cYas(c)} yaşında`, o: z('oyna') }, { a: `${ek(c.ad, 'e')} kitap oku`, m: 'Bilgili büyür', o: z('oku') }); if (p.is && this.cYas(c) >= 8) l.push({ a: `${ek(c.ad, 'e')} mesleğini öğret`, m: 'Büyüyünce usta başlar', o: z('isogret') }); }
  if (E.sahip == null && ac) l.push(is('Oturduğun evi satın al', `${E.deger} altın`, 'belediye', { n: 'evAl', k: p.ev }, p.para < E.deger)); if (ac) l.push({ a: 'Satılık evler', m: `${this.evBos().filter(k => d.konut[k].sahip == null).length} ev var`, g: 'evler' });
  if (E.sahip === p.i || p.es != null && E.sahip === p.es) { if (E.sev < 3) l.push(is('Evi yenile', `${90 + E.sev * 70} altın, evde keyif artar`, p.ev, { n: 'guzel' }, p.para < 90 + E.sev * 70)); } if (E.sahip === p.i && ac) l.push(is('Evini sat', `${Math.round(E.deger * .9)} altın`, 'belediye', { n: 'evSat', k: p.ev }));
  for (const k of kk) { if (this.evBos().includes(k)) l.push(is('Öteki evine taşın', `Değeri ${d2(this, k)} altın`, k, { n: 'tasin', k })); if (ac) l.push(is('Öteki evini sat', `${Math.round(d2(this, k) * .9)} altın`, 'belediye', { n: 'evSat', k })); } return l;
};
P.benEvler = function () { const d = this.d, p = this.benKisi; return this.evBos().filter(k => d.konut[k].sahip !== p.i).sort((a, b) => d2(this, a) - d2(this, b)).map((k, n) => is(this.evTarif(k), `${d2(this, k)} altın, alınca taşınırsın`, 'belediye', { n: 'evAl', k }, p.para < d2(this, k), { ev: k })); };
P.evTarif = function (k) { const u = z => Math.hypot(Y[z].x - Y[k].x, Y[z].z - Y[k].z), y = this.burada.filter(q => q.ev !== k && Y[q.ev]).sort((a, b) => u(a.ev) - u(b.ev))[0]; return y ? `${ek(y.ad, 'in')} yanındaki ev` : 'Boş ev'; };
P.benAninda = function (o) { const d = this.d, p = this.benKisi; if (o.f !== undefined) { d.yer[o.k].fyt = o.f; return `${LM.bb(Y[o.k].de)} fiyatlar artık ${FYT[o.f + 1].toLocaleLowerCase('tr')}`; } if (o.isY) { p.is = o.isY; p.rol = Y[o.isY].in + ' sahibi'; p.calisma = 0; return `Artık ${Y[o.isY].de} çalışıyorsun`; } return null; };

/* ---------- bir hayatın hedefleri ve kuşaklar ---------- */
LM.HEDEF = [['usta', 'Mesleğinde ustalaş', (s, p) => p.is && s.meslek(p).k >= 2], ['ev', 'Kendi evini al', (s, p) => s.evleri(p.i).length > 0], ['es', 'Evlen', (s, p) => p.evli], ['cocuk', 'Bir çocuğun olsun', (s, p) => s.cocuklari(p.i).length + s.yetiskinCocuk(p.i).length > 0], ['dukkan', 'Kendi dükkânını işlet', (s, p) => s.sahibi(p.i).length > 0], ['bin', '1000 altının olsun', (s, p) => p.para >= 1000], ['uc', 'Üç dükkânın olsun', (s, p) => s.sahibi(p.i).length >= 3], ['buyut', 'Çocuğunu yetişkin gör', (s, p) => s.yetiskinCocuk(p.i).length > 0], ['hepsi', 'Bütün dükkânlar senin olsun', (s, p) => DUKKAN.every(k => s.d.yer[k].sahip === p.i)]];
P.hedefBak = function (p, sessiz) { p.hed = p.hed || {}; for (const [k, a, f] of LM.HEDEF) if (!p.hed[k] && f(this, p)) { p.hed[k] = this.gun; if (!sessiz) { this.benNot(p, `Hayat hedefi tamam: ${a}`); p.nes = kis(p.nes + 10, 0, 100); } } };
/* ortak kasabada her oyuncunun kendi kaydı vardır (ortak.js) */
P.oyb = P.oyb || (() => null); P.benNot = function (p, m) { const b = this.d.ortak ? this.oyb(p.i) : this.d.ben; if (b) { b.not.push(m); if (b.not.length > 12) b.not.shift(); } };
const gec0 = P.gec; P.gec = function (i) { const r = gec0.call(this, i); if (r) { const p = this.benKisi; if (!p.hed) this.hedefBak(p, 1); } return r; };
P.varisler = function (p) { const d = this.d, l = this.yetiskinCocuk(p.i).filter(q => !q.gitti).map(q => ({ i: q.i, ne: q.cins === 'k' ? 'kızın' : 'oğlun' })); const k = this.cocuklari(p.i).map(c => ({ c: c.id, ad: c.ad, ne: c.c === 'k' ? 'kızın' : 'oğlun', yas: this.cYas(c) })); return { l, k }; };
P.ozetHayat = function (p) { const D = this.sahibi(p.i).length; return { ad: p.ad, yas: p.yas, g: this.gun, rol: p.rol, hed: Object.keys(p.hed || {}).length, coc: this.cocuklari(p.i).length + this.yetiskinCocuk(p.i).length, duk: D }; };
/* hayatı çocuğuna devretmek */
P.devret = function (i) { const d = this.d, e = this.benKisi, s = d.soy = d.soy || []; if (e) { s.push(this.ozetHayat(e)); this.birak(); } return this.gec(i); };

/* ---------- ters giden anlar: günü geri sarma ---------- */
const KRIZ = LM.KRIZ = { iflas: 'Dükkânın battı', haciz: 'Haciz geldi', evsiz: 'Evinden çıkarıldın', kovul: 'İşinden kovuldun', ayrilik: 'Ayrıldınız', vefat: 'Birini kaybettin' };
const SURE = 6; P.geriHak = function () { return this.d.geriG == null || this.gun - this.d.geriG >= SURE; };
const tik0 = P.tik;
P.tik = function () {
  const b = this.d.ben, no = this.d.evNo, p = this.benKisi; if (b && p && this.canli && !p.gitti) b.oz = b.oz || 0; const oz = b && this.canli ? null : null;
  if (b && this.d.t % GUN === 299) this.sonOzet = this.ozetHayat(p);
  tik0.call(this); const d = this.d; if (!b) return; if (this.benBitti) { if (!this.benBitti.oz) this.benBitti.oz = this.sonOzet && this.sonOzet.ad === p.ad ? this.sonOzet : this.ozetHayat(p); this.benBitti.p = this.sonBen = p.i; return; }
  if (!d.ben) return; if (this.canli && !d.ortak && d.t % GUN === 330) { this.sabah = [{ g: this.gun, s: JSON.stringify(d) }].concat((this.sabah || []).filter(x => x.g !== this.gun)).slice(0, 2); this.sabahYeni = 1; }
  if (d.t % 60 === 0 && this.canli) this.hedefBak(p);
  if (this.canli && d.evNo > no && !b.kriz) { for (let k = d.ev.length - 1; k >= 0 && d.ev[k].id >= no; k--) { const e = d.ev[k]; if (KRIZ[e.tip] && e.kim[0] === b.i || e.tip === 'ayrilik' && e.kim.includes(b.i) || e.tip === 'vefat' && e.kim[1] === b.i) { if (e.tip === 'kovul' && e.kim[0] !== b.i) continue; b.kriz = { e: e.id, tip: e.tip, m: e.metin }; break; } } }
};
const sorar0 = P.sorar; P.sorar = function () { const b = this.d.ben; if (b && this.d.kisi[b.i].gitti) return false; return !!(b && this.canli && b.kriz) || sorar0.call(this); };
/* dönülebilecek sabahlar */
P.geriler = function () { return this.geriHak() ? (this.sabah || []).filter(x => this.gun - x.g < 3) : []; };
P.geriSar = function (n) {
  const x = this.geriler()[n]; if (!x) return null; const b = this.d.ben, kr = b ? b.kriz : null, p = this.d.kisi[b ? b.i : this.benBitti ? this.benBitti.p : this.sonBen], g = this.gun, sil = this.duzen(p).gunce.filter(z => z.t >= (x.g - 1) * GUN + 300).map(z => ({ t: z.t, c: z.c, y: z.y, a: z.a, k: z.k }));
  const z = new LM.Sim(JSON.parse(x.s)); z.d.geriG = x.g; z.d.sayac.geri = (z.d.sayac.geri || 0) + 1; z.canli = true; z.sabah = this.sabah.filter(q => q.g <= x.g); if (z.d.ben) { z.d.ben.silinen = { g: x.g, l: sil, m: kr ? kr.m : `${p.ad} o sabah uyanmadı.` }; z.d.ben.kriz = null; } return z;
};

/* ---------- anlatım ---------- */
LM.sinif = (f => t => ({ islem: 'is', ders: 'is', cocukla: 'ev' })[t] || f(t))(LM.sinif);
const ISAD = { basvur: 'iş başvurusu yapmak', terfi: 'terfi istemek', kredi: 'bankadan borç istemek', kapat: 'borcunu kapatmak', evAl: 'ev satın almak', evSat: 'evi satmak', tasin: 'taşınmak', guzel: 'evi yenilemek', dukAl: 'dükkân için pazarlık etmek', dukSat: 'dükkânı satmak', reklam: 'gazeteye ilan vermek', al: 'eleman aramak', kov: 'birini işten çıkarmak' };
const ne0 = P.benNe; P.benNe = function (p, x) { const c = x.c || x.tip; return c === 'islem' ? LM.bb(ISAD[x.a] || 'işini halletmek') : c === 'ders' ? 'Kütüphanede ders çalışmak' : c === 'cocukla' ? 'Çocuğuyla vakit geçirmek' : ne0.call(this, p, x); };
const gn0 = P.gunceNe; P.gunceNe = function (p, x, z) { return x.c === 'islem' ? `${LM.bb(Y[x.y].de || 'evde')} bir işini halletti` : x.c === 'ders' ? 'Kütüphanede ders çalıştı' : x.c === 'cocukla' ? 'Çocuğuyla vakit geçirdi' : gn0.call(this, p, x, z); };
const dr0 = P.durum; P.durum = function (p) { const t = p.ey.tip; return p.gitti || p.kon || p.yol || !['islem', 'ders', 'cocukla'].includes(t) ? dr0.call(this, p) : t === 'ders' ? 'Kütüphanede ders çalışıyor' : t === 'cocukla' ? 'Çocuğuyla vakit geçiriyor' : LM.bb(ISAD[p.ey.ism.n].replace(/m[ae]k$/, m => m === 'mak' ? 'mak üzere' : 'mek üzere')); };
const gy0 = P.gunceYaz; P.gunceYaz = function (p) { const n = this.duzen(p).gunce.length; gy0.call(this, p); const L = this.duzen(p).gunce; if (p.ey.ism && L.length && L[L.length - 1].t === this.d.t) L[L.length - 1].a = p.ey.ism.n; };
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
