/* Larkmoor: ortak kasabanın kuralları. Her oyuncunun kararı ayrı tutulur; aynı durum ve aynı hamleler her cihazda aynı kasabayı verir.
   d.ortak = { oy: { koltuk: oyuncu kaydı } }. Oyuncu kaydı tek kişilik oyundaki d.ben ile aynıdır, ek olarak k (koltuk), ad ve var (şu an kasabada mı) taşır. */
(function (G) {
'use strict';
const LM = G.LM || require('./dogum.js'), P = LM.Sim.prototype, GUN = 1440, UZUN = 1e12, BEKLE = 90, SORU = 90;
const oylar = s => s.d.ortak ? Object.keys(s.d.ortak.oy).sort((a, b) => a - b).map(k => s.d.ortak.oy[k]) : [];
LM.oyuncu = (d, i) => { if (d.ortak) for (const k in d.ortak.oy) if (d.ortak.oy[k].i === i) return d.ortak.oy[k]; return null; };
P.oyb = function (i, var1) { for (const b of oylar(this)) if (b.i === i && (!var1 || b.var)) return b; return null; };
/* f, b oyuncusunun gözünden çalışır; sonra eski bakışa dönülür */
P.bakis = function (b, f) { const d = this.d, o = d.ben, c = this.canli; d.ben = b; this.canli = !!(b && b.var); try { return f(); } finally { d.ben = o; this.canli = c; } };

for (const ad of ['karar', 'kisiTik', 'bitir']) { const f0 = P[ad]; if (!f0) continue; P[ad] = function (p, ...a) { if (!this.d.ortak) return f0.call(this, p, ...a); return this.bakis(this.oyb(p.i), () => f0.call(this, p, ...a)); }; }
for (const t of Object.keys(LM.SOZ)) {
  const f0 = P['k_' + t]; if (!f0) continue; const as = f0.as || f0;
  P['k_' + t] = function (a, b, x) { if (!this.d.ortak) return f0.call(this, a, b, x); if (this.dog && this.oyb(a.i, 1) && this.oyaSor(a, b, t)) { this.sonEv = null; return; } const B = this.oyb(b.i, 1), A = this.oyb(a.i, 1), q = A && !A.soru && a.ey.k === b.i ? A : B && !B.soru ? B : A && !A.soru ? A : null; return this.bakis(q, () => f0.call(this, a, b, x)); };
  P['k_' + t].as = as;
}
/* bir oyuncu öbür oyuncuya bir şey söyledi: karşılığı o verir */
P.oyaSor = function (a, b, t) {
  const B = this.d.ortak && this.oyb(b.i, 1); if (!B || B.soru || !LM.CEVAP[t] || t === 'yuzles' || t === 'soylenti') return false;
  B.soru = { k: a.i, bas: 0, tip: t, nat: this.dogal(t, a, b), t: this.d.t }; a.kon = { k: b.i, son: UZUN, t, b: 1 }; b.kon = { k: a.i, son: UZUN, t }; return true;
};
const tik0 = P.tik;
P.tik = function () {
  const d = this.d; if (!d.ortak) return tik0.call(this); const g = d.ben, c = this.canli, no = d.evNo; d.ben = null; this.canli = false; this.icTik = 1;
  try {
    for (const b of oylar(this)) { const p = d.kisi[b.i]; if (!p) continue;
      /* kasaba kimseyi beklemez: cevapsız soru ve karar kendi bildiği gibi sonuçlanır */
      if (b.soru && (!b.var || d.t - (b.soru.t || 0) > SORU)) { const s = b.soru; this.bakis(b, () => this.cevap('normal')); if (b.var && s.bas !== 1) b.not.push(`${this.ad(s.k)} cevap beklemekten vazgeçti.`); }
      if (p.ey.tip === 'bekle' && !p.kon && !p.yol) { b.bk = (b.bk || 0) + 1; if (!b.var || b.bk > BEKLE) { b.bk = 0; this.bakis(b, () => this.uygula(p)); } } else b.bk = 0; }
    tik0.call(this);
    for (const b of oylar(this)) this.bakis(b, () => { const p = d.kisi[b.i];
      if (p.gitti) { b.bitti = { p: b.i, oldu: !!p.oldu, oz: this.ozetHayat(p) }; delete d.ortak.oy[b.k]; d.ortak.giden = d.ortak.giden || {}; d.ortak.giden[b.k] = b.bitti; return; }
      this.benTik(b); if (b.not.length) { b.nl = (b.nl || []).concat(b.not.map(m => [d.t, m])).slice(-8); b.not = []; } if (d.t % 60 === 0) { if (!p.hed) this.hedefBak(p, 1); else this.hedefBak(p); } b.kriz = null; });
  } finally { this.icTik = 0; if (g && d.ortak.oy[g.k] === g) { d.ben = g; this.canli = true; } else { d.ben = null; this.canli = false; if (g) this.benGitti = g.k; } }
};

/* ---------- hamleler: [ad, ...değerler]. Her cihazda aynı dakikada, aynı sırayla işlenir ---------- */
const H = {
  /* kasabaya ilk giriş ya da yeni kişi seçme */
  sec(s, k, i, ad) { i = Math.floor(+i); const d = s.d, p = d.kisi[i], O = d.ortak; if (!p || p.gitti || p.misafir || O.oy[k] || s.oyb(i)) return; if (O.giden) delete O.giden[k]; const b = O.oy[k] = { i, k, ad: String(ad || '').slice(0, 16), var: 1, bas: d.t, bas0: d.t, ev0: d.evNo, sec: 0, uy: 0, sap: 0, not: [] }; s.bakis(b, () => { if (!p.hed) s.hedefBak(p, 1); }); },
  var(s, k, v) { const d = s.d, b = d.ortak.oy[k]; if (!b || !!b.var === !!v) return; const p = d.kisi[b.i]; b.var = v ? 1 : 0; if (!v) { b.ayr = { t: d.t, no: d.evNo, para: Math.round(p.para), rol: p.rol }; b.ser = b.icp = null; if (p.ey.ser) { p.ey = { tip: 'gez', neden: '', sure: 0, son: d.t }; } s.bakis(b, () => { if (b.soru) s.cevap('normal'); if (p.ey.tip === 'bekle') s.uygula(p); if (p.ey.son >= UZUN && !p.yol) p.ey.son = d.t; }); } else b.don = b.ayr || null; },
  yok(s, k, q) { if (s.d.ortak.oy[q]) H.var(s, q, 0); },
  birak(s, k) { H.var(s, k, 0); if (!s.d.ortak.oy[k]) return; delete s.d.ortak.oy[k]; },
  yap(s, k, o) { ic(s, k, () => s.benYap(o)); },
  normal(s, k) { ic(s, k, () => s.benNormalSec()); },
  cevap(s, k, c) { ic(s, k, b => b.soru && s.cevap(c)); },
  aninda(s, k, o) { ic(s, k, b => { const m = s.benAninda(o); if (typeof m === 'string') b.not.push(m); }); },
  hiz(s, k, v) { ic(s, k, b => { b.hz = v ? 1 : 0; }); },
  ser(s, k, x, z, i) { ic(s, k, () => s.benSerbest(+x || 0, +z || 0, i)); },
  /* yürüyüş bitti: son yer hamlenin içinde gelir */
  dur(s, k, yer, x, z, i) { ic(s, k, b => { if (x != null && !s.benSerbest(+x || 0, +z || 0, i)) return; s.benDur(yer || undefined); if (s.ysK === k) s.ys = null; }); }
};
function ic(s, k, f) { const b = s.d.ortak.oy[k]; if (!b || !b.var || s.d.kisi[b.i].gitti) return; b.bk = 0; s.bakis(b, () => f(b)); }
/* hatalı bir hamle kasabayı durdurmasın; hata her cihazda aynı yerde olur */
P.hamle = function (k, h) { const f = Object.prototype.hasOwnProperty.call(H, h[0]) && H[h[0]], g = this.d.ben, c = this.canli; if (!f) return; this.icTik = 1; try { f(this, k, ...h.slice(1)); } catch (e) { if (G.console) console.warn('hamle', h[0], e.message); } this.icTik = 0; this.d.ben = g && this.d.ortak.oy[g.k] === g ? g : null; this.canli = !!this.d.ben && c; };
LM.ortakKur = function (tohum) { const s = LM.Sim.yeni(tohum); s.d.ortak = { oy: {} }; delete s.d.acilis; s.d.hayalet = 1; return new LM.Sim(JSON.parse(JSON.stringify(s.d))); };
/* kayıt: kimin baktığına bağlı olmayan durum */
P.ortakMetin = function () { const d = this.d, b = d.ben; d.ben = null; try { return JSON.stringify(d); } finally { d.ben = b; } };
LM.ortakAc = function (m, k) { const s = new LM.Sim(JSON.parse(m)); s.ortakBak(k); return s; };
P.ortakBak = function (k) { const b = this.d.ortak.oy[k] || null; this.d.ben = b && b.var ? b : null; this.canli = !!this.d.ben; };
/* sen yokken olanlar */
P.ortakYokken = function (k) { const b = this.d.ortak.oy[k], a = b && b.don; if (!a || this.d.t - a.t < 60) return null; const p = this.d.kisi[b.i]; return { dk: this.d.t - a.t, para: Math.round(p.para) - a.para, rol: p.rol !== a.rol ? p.rol : null, l: this.d.ev.filter(e => e.id >= a.no && e.kim.includes(b.i) && e.onem >= 2 && e.metin).slice(-6).map(e => e.metin) }; };
/* kasabadaki bütün oyuncular uyuyorsa ya da hızlı geçmek istiyorsa zaman hızlanır; biri karar verecekken yavaşlar */
P.ortakHizli = function () { const l = oylar(this).filter(b => b.var); return l.length > 0 && l.every(b => { const p = this.d.kisi[b.i]; return !b.soru && !p.ey.ser && (p.ey.tip !== 'bekle' || p.kon || p.yol) && (b.hz || p.ey.tip === 'uyu' && !p.yol); }); };
P.ortakOy = function () { return oylar(this); };
/* iki cihaz aynı kasabada mı: aynı dakikada aynı sayı çıkmalı */
P.ortakIz = function () { const d = this.d; let h = d.rs >>> 0; for (const p of d.kisi) h = (Math.imul(h, 31) + Math.round(p.para) + Math.round(p.nes) * 7 + p.yer.length * 131) >>> 0; return (h ^ d.evNo * 7919) >>> 0; };

/* ---------- ekranın hamleleri: kendi kişine yaptırdığın her şey önce odaya gider, herkeste aynı dakikada olur ---------- */
const yolla = (ad, h) => { const f0 = P[ad]; P[ad] = function (...a) { return this.gonder && !this.icTik ? this.gonder(h(...a)) : f0.apply(this, a); }; };
yolla('benYap', o => ['yap', o]); yolla('benNormalSec', () => ['normal']); yolla('cevap', c => ['cevap', c]); yolla('benAninda', o => ['aninda', o]);
const ser0 = P.benSerbest, dur0 = P.benDur, sorar0 = P.sorar, y2 = v => Math.round(v * 100) / 100;
P.benSerbest = function (x, z, i) {
  if (!this.gonder || this.icTik) return ser0.call(this, x, z, i); const b = this.d.ben, n = Date.now(); if (!b || b.soru) return false; i = i ? 1 : 0;
  if (!this.ys || this.ys.i !== i || n - this.ysZ > 1400) { this.ysZ = n; if (!this.gonder(['ser', y2(x), y2(z), i])) return false; this.ysT = this.d.t; } this.ys = { x, z, i }; this.ysKoy(); return true;
};
P.benDur = function (yer) { if (!this.gonder || this.icTik) return dur0.call(this, yer); const y = this.ys; if (!y) return; this.gonder(['dur', yer || 0, y2(y.x), y2(y.z), y.i]); this.ysT = this.d.t; if (yer) this.ys = null; };
/* yürürken kendi ekranında gecikme olmasın */
P.ysKoy = function () { const b = this.d.ben, y = this.ys; if (!y) return; if (!b || b.soru) { this.ys = null; return; } if (!this.d.kisi[b.i].ey.ser && this.d.t - this.ysT > 25) { this.ys = null; return; } b.ser = y.i ? null : { x: y.x, z: y.z }; b.icp = y.i ? [y.x, y.z] : null; };
P.sorar = function () { return !(this.bekHam >= this.d.t && this.d.ortak) && sorar0.call(this); };
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
