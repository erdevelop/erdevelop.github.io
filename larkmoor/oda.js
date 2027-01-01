/* Larkmoor: ortak kasabanın odası. Kasabanın tamamı her cihazda aynı kurallarla yürür; odadan yalnız hamleler, saat ve ara sıra kasabanın sıkıştırılmış hâli geçer.
   Odadaki en küçük koltuklu oyuncu saati tutar ve kasabayı kaydeder. Kimse yokken zaman durur. */
(function (G) {
'use strict';
const LM = G.LM || require('./ortak.js'), HIZ = 3, COK = 40, ARA = 45, KAYDET = 120000, OTUR = 15000, BAYAT = 90000, KOK = 'larkmoor';
const HARF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', rast = (n, h) => { const a = new Uint32Array(n); G.crypto.getRandomValues(a); return Array.from(a, v => h[v % h.length]).join(''); };
/* kasaba bir arkadaşın cihazından gelir: içinde sayfa kodu olabilecek bir şey varsa açılmaz */
const temiz = s => !/[<]|\\u003c|\bon[a-z]+\s*=|javascript:/i.test(s);
const adTemiz = s => String(s || '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
class Oda {
  /* a: { db, uid, zaman(): sunucu saati, TS: sunucu saati damgası, sik, ac, olay(ad, x) } */
  constructor(a) { this.KAYDET = KAYDET; this.OTUR = OTUR; Object.assign(this, a); this.bagli = false; this.h = {}; this.v = {}; this.oy = {}; this.snap = []; this.iz = {}; }
  yol(k, p = '') { return this.db.ref(`${KOK}/${k}/${this.kod}${p ? '/' + p : ''}`); }
  /* ---------- kurma ve katılma ---------- */
  async kur(ad, tohum) {
    this.sir = rast(24, HARF); this.k = '0'; this.ad = adTemiz(ad); let son; for (let n = 0; n < 4; n++) { this.kod = rast(6, HARF); try { await this.yol('gizli', '0').set(this.sir); son = null; break; } catch (e) { son = e; } } if (son) throw son;
    await this.uyeYaz(); const s = LM.ortakKur(tohum), m = s.ortakMetin(), v = await this.sik(m);
    await this.yol('oda', 'k').set({ h: this.uid, t: this.TS }); await this.yol('oda', 'g').set({ t: s.d.t, s: v }); await this.yol('oda', 'gk').set({ t: s.d.t, r: s.ortakIz() }); await this.yol('oda', 'z').set({ t: s.d.t, s: this.TS, h: HIZ }); await this.adYaz(); return this.kimlik();
  }
  async katil(kod, ad) {
    this.kod = String(kod).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z0-9]{6}$/.test(this.kod)) throw new Error('kod'); this.ad = adTemiz(ad); const k = (await this.yol('oda', 'k').once('value')).val(); if (!k) throw new Error('yok'); if (k.kilit) throw new Error('kilit');
    this.sir = rast(24, HARF); for (let n = 1; n < 10; n++) { try { await this.yol('gizli', n).set(this.sir); this.k = String(n); break; } catch (e) { this.k = null; } } if (!this.k) throw new Error('dolu'); await this.uyeYaz(); await this.adYaz(); return this.kimlik();
  }
  kimlik() { return { kod: this.kod, k: this.k, s: this.sir, ad: this.ad }; }
  uyeYaz() { return this.yol('uye', this.uid).set({ k: this.k, s: this.sir }); }
  adYaz() { return this.yol('oda', 'o/' + this.k).set({ n: this.ad || 'Oyuncu' }); }
  /* ---------- girme ---------- */
  async gir(kim) {
    Object.assign(this, { kod: kim.kod, k: kim.k, sir: kim.s, ad: adTemiz(kim.ad) }); this.h = {}; this.snap = []; this.iz = {}; this.don = false; this.geride = true; await this.uyeYaz(); this.acik = true; const O = p => this.yol('oda', p); this.dinle = [];
    const on = (p, t, f) => { const r = O(p); r.on(t, f, e => this.koptu(e)); this.dinle.push([r, t, f]); };
    on('h', 'child_added', s => this.hamleGeldi(s.key, s.val())); on('h', 'child_removed', s => this.hamleGitti(s.key));
    on('v', 'value', s => { this.v = s.val() || {}; this.olay && this.olay('kisiler'); }); on('o', 'value', s => { this.oy = s.val() || {}; this.olay && this.olay('kisiler'); }); on('k', 'value', s => { this.ayar = s.val(); if (!this.ayar && this.bagli) this.koptu(new Error('silindi')); }); on('son', 'value', s => { this.son = s.val() || 0; });
    on('z', 'value', s => { this.z = s.val(); }); on('gk', 'value', s => { this.gk = s.val(); this.izBak(); });
    await O('h').once('value'); const g = (await O('g').once('value')).val(); if (!g) throw new Error('yok'); await this.ackaydet(g); await O('z').once('value');
    /* bağlantı her kurulduğunda burada olduğunu yaz; koparsa sunucu siler */
    const bag = this.db.ref('.info/connected'), fb = s => { this.cev = !!s.val(); if (!s.val() || !this.acik) return; const v = O('v/' + this.uid); v.onDisconnect().remove(); O('son').onDisconnect().set(this.TS); v.set(this.k).catch(e => this.koptu(e)); }; bag.on('value', fb); this.dinle.push([bag, 'value', fb]);
    this.bagli = true; this.girZ = Date.now(); this.sonKay = Date.now(); return this.sim;
  }
  async ackaydet(g) { const m = await this.ac(g.s); if (!temiz(m)) throw new Error('bozuk'); const d = JSON.parse(m); if (!d.ortak || d.v !== 1) throw new Error('bozuk'); if (!this.sim) { this.sim = new LM.Sim(d); this.sim.gonder = h => this.gonder(h); this.sim.ysK = this.k; } else this.yerlestir(m); this.sim.ortakBak(this.k); this.snap = [{ t: this.sim.d.t, m, z: 0 }]; this.iz = {}; }
  yerlestir(m) { const s = this.sim, e = s.d.ben; s.d = JSON.parse(m); s.ortakBak(this.k); if (e && s.d.ben && e.i === s.d.ben.i) s.d.ben.sec = e.sec; s.ysKoy(); }
  async cik() {
    if (!this.acik) return; this.acik = this.bagli = false; for (const [r, t, f] of this.dinle) r.off(t, f); this.dinle = []; clearTimeout(this.yz);
    try { const v = this.yol('oda', 'v/' + this.uid), s = this.yol('oda', 'son'); await Promise.all([v.remove(), s.set(this.TS), v.onDisconnect().cancel(), s.onDisconnect().cancel()]); } catch (e) { }
  }
  koptu(e) { if (!this.acik) return; this.hata = e; this.cik(); this.olay && this.olay('koptu', e); }
  /* koltuğu bırakmak: kişi kasabada kendi başına yaşamayı sürdürür */
  async ayril() { await this.gonder(['birak']); await this.cik(); await this.yol('oda', 'o/' + this.k).remove(); await this.yol('gizli', this.k).remove(); await this.yol('uye', this.uid).remove(); }
  kilitle(v) { return this.yol('oda', 'k/kilit').set(v ? true : null); }
  /* ---------- hamleler ---------- */
  gonder(h) {
    if (!this.bagli || !this.cev) return false; const m = JSON.stringify(h); if (m.length > 390) return false; const t = Math.max(this.sim.d.t, Math.floor(this.hedef())) + (this.z.h > HIZ ? 12 : 3);
    const r = this.yol('oda', 'h').push(); r.set({ k: this.k, t, m, z: this.TS }).catch(() => { }); if (['yap', 'normal', 'cevap'].includes(h[0])) this.sim.bekHam = t + 1; return true;
  }
  hamleGeldi(a, x) { if (!x || this.h[a]) return; let m; try { m = JSON.parse(x.m); } catch (e) { return; } this.h[a] = { k: String(x.k), t: x.t, m, a }; if (this.bagli && x.t < this.sim.d.t) this.gec = Math.min(this.gec ?? 1e15, x.t); }
  /* kaydedilen hamleler odadan silinir; sunucunun geri çevirdiği hamle ise geri alınır */
  hamleGitti(a) { const x = this.h[a]; if (!x) return; if (this.gk && x.t < this.gk.t) return; delete this.h[a]; if (this.bagli && x.t < this.sim.d.t) this.gec = Math.min(this.gec ?? 1e15, x.t); }
  geriAl() {
    const t = this.gec; this.gec = null; let n = this.snap.length - 1; while (n >= 0 && this.snap[n].t > t) n--; if (n < 0) { if (this.sim.d.t - t > 2000) return; return this.bastan(); } const s = this.snap[n]; this.snap.length = n + 1; for (const k in this.iz) if (+k > s.t) delete this.iz[k]; this.yerlestir(s.m); this.don = true;
  }
  /* kasabayı odadaki kayıttan yeniden al */
  async bastan() { if (this.alma) return; this.alma = 1; try { const g = (await this.yol('oda', 'g').once('value')).val(); if (g && this.acik) { await this.ackaydet(g); this.don = true; this.olay && this.olay('bastan'); } } catch (e) { this.koptu(e); } this.alma = 0; }
  izBak() { const g = this.gk; if (!g || !this.bagli) return; const b = this.iz[g.t]; if (b !== undefined && b !== g.r) { this.fark = (this.fark || 0) + 1; this.bastan(); } }
  /* ---------- saat ---------- */
  hedef() { const z = this.z; if (!z) return this.sim.d.t; return z.t + Math.min(BAYAT, Math.max(0, this.zaman() - z.s)) / 1000 * z.h; }
  lider() { const l = Object.entries(this.v).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)); return l.length > 0 && l[0][0] === this.uid; }
  burada() { return new Set(Object.values(this.v).map(String)); }
  saatYaz(t, h) { this.z = { t, s: this.zaman(), h }; return this.yol('oda', 'z').set({ t, s: this.TS, h }).catch(() => { }); }
  liderlik() {
    const n = this.zaman(), z = this.z, s = this.sim; if (!z) return; const yas = n - z.s, hizli = s.ortakHizli(), h = hizli ? COK : HIZ;
    if (yas > BAYAT) { /* kasaba donmuştu: kaldığı dakikadan sürer */ const son = this.son > z.s && this.son < z.s + BAYAT ? this.son : z.s + Math.min(BAYAT, 30000); this.saatYaz(Math.max(s.d.t, Math.floor(z.t + (son - z.s) / 1000 * z.h)), HIZ); return; }
    if (h !== z.h && !this.geride) this.saatYaz(hizli ? Math.floor(this.hedef()) : s.d.t, h); else if (yas > BAYAT * .5) this.saatYaz(Math.floor(this.hedef()), z.h);
    /* gidenleri işaretle */
    const B = this.burada(); this.yokZ = this.yokZ || {}; for (const b of s.ortakOy()) { const k = String(b.k); if (!b.var || B.has(k)) { delete this.yokZ[k]; continue; } if (!this.yokZ[k]) this.yokZ[k] = Date.now(); else if (Date.now() - this.yokZ[k] > 12000) { this.yokZ[k] = Date.now() + 20000; this.gonder(['yok', k]); } }
    if (Date.now() - this.sonKay > this.KAYDET) this.kaydet();
  }
  async kaydet() {
    if (this.kay) return; const l = this.snap.filter(x => x.z && Date.now() - x.z > this.OTUR), x = l[l.length - 1]; if (!x || this.gk && x.t <= this.gk.t) { this.sonKay = Date.now() - this.KAYDET + 10000; return; } this.kay = 1; this.sonKay = Date.now();
    try { const v = await this.sik(x.m); if (v.length >= 400000) throw new Error('buyuk'); if (!this.acik || !this.snap.includes(x)) return; await this.yol('oda', 'g').set({ t: x.t, s: v }); await this.yol('oda', 'gk').set({ t: x.t, r: this.iz[x.t] }); const sil = {}; for (const a in this.h) if (this.h[a].t < x.t) { sil[a] = null; } if (Object.keys(sil).length) await this.yol('oda', 'h').update(sil); for (const a in sil) delete this.h[a]; } catch (e) { } finally { this.kay = 0; }
  }
  /* her karede: kasabayı odanın saatine getirir. Dönüş: işlenen dakika */
  kare(enCok = this.geride ? 1500 : 300) {
    if (!this.bagli || this.alma) return 0; if (this.gec != null) this.geriAl(); if (this.alma) return 0; const s = this.sim, L = Object.values(this.v).length; if (!L) return 0; if (this.lider()) this.liderlik();
    const z = this.z; if (!z || this.zaman() - z.s > BAYAT) return 0; const H = Math.floor(this.hedef()), T = {}; for (const a in this.h) { const x = this.h[a]; if (x.t >= s.d.t && x.t <= H) (T[x.t] = T[x.t] || []).push(x); } let n = 0; const b0 = Date.now();
    while (s.d.t < H && n < enCok) {
      if (z.h > HIZ && s.d.t >= z.t && !s.ortakHizli()) break; /* biri karar verecek: saat yavaşlayana kadar bekle */
      if (s.d.t % ARA === 0 && !(this.snap.length && this.snap[this.snap.length - 1].t === s.d.t)) { this.snap.push({ t: s.d.t, m: s.ortakMetin(), z: Date.now() }); if (this.snap.length > 12) this.snap.shift(); }
      if (s.d.t % ARA === 0) { this.iz[s.d.t] = s.ortakIz(); if (this.gk && this.gk.t === s.d.t) this.izBak(); for (const k in this.iz) if (+k < s.d.t - 20 * ARA) delete this.iz[k]; }
      const l = T[s.d.t]; if (l) { l.sort((a, b) => a.a < b.a ? -1 : 1); for (const x of l) s.hamle(x.k, JSON.parse(JSON.stringify(x.m))); s.ortakBak(this.k); }
      s.tik(); n++; if (n % 20 === 0 && Date.now() - b0 > (this.geride ? 150 : 40)) break;
    }
    if (n) { s.ortakBak(this.k); s.ysKoy(); this.don = false; } this.geride = s.d.t < H - (this.geride ? 3 : 200) && !(z.h > HIZ && !s.ortakHizli()); return n;
  }
}
LM.Oda = Oda; LM.odaAd = adTemiz;
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
