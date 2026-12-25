/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Not Defteri · ortak yapılacaklar listeleri
   todo/{liste}: { ad, r, sahip, uyeler: [uid], adlar: { uid: ad }, kod, kanit, t } · todo/{liste}/is/{id}: { ad, g, ok, kim, ekle, okk, c, z }
   Davet bağlantısı gizli kodu taşır; giriş yapan kişi kodu bilerek kendini üye yapar. Yalnızca üyeler okur ve yazar.
   Son görülen hâl cihazda da durur (çevrimdışıyken okunur); değişiklik için bağlantı gerekir. */
'use strict';
const ORT = {
  L: new Map(), I: new Map(), hata: '', uid: '', birak: null, isB: new Map(), dinliyor: false, degis: () => { }, sz: 0,
  hazir() { return !!(this.birak && BU.user); },
  ben() { return BU.user ? BU.user.uid : this.uid; },
  adim() { const u = BU.user; return yazi(u.displayName || (u.email || '').split('@')[0] || T('Üye', 'Member'), 40); },
  kod() { return [...crypto.getRandomValues(new Uint8Array(18))].map(b => (b % 36).toString(36)).join(''); },
  kol() { return BU.db.collection('todo'); },
  /* açılışta: son görülen kopya, yalnızca aynı hesap açıksa */
  onbellek(u) { const m = ND.meta.ortak; if (!m || !u || m.uid !== u.uid || this.L.size) return; this.uid = m.uid; for (const l of m.L) this.L.set(l.id, l); for (const k in m.I) this.I.set(k, new Map(m.I[k].map(x => [x.id, x]))); this.degis(); },
  sakla() { clearTimeout(this.sz); this.sz = setTimeout(() => { if (this.uid) ND.metaYaz({ ortak: { uid: this.uid, L: [...this.L.values()], I: Object.fromEntries([...this.I].map(([k, m]) => [k, [...m.values()]])) } }).catch(() => { }); }, 800); },
  dur(sil) { if (this.birak) this.birak(); this.birak = null; this.isB.forEach(f => f()); this.isB.clear(); if (sil) { clearTimeout(this.sz); this.L.clear(); this.I.clear(); this.uid = ''; ND.metaYaz({ ortak: null }).catch(() => { }); LS.set('notlar-cache-ortak', ''); } },
  basla() { return this.basSoz || (this.basSoz = this.basla1().finally(() => { this.basSoz = null; })); },
  async basla1() {
    if (this.birak) return true;
    try { await BU.baglan(); } catch (e) { this.hata = 'ag'; this.degis(); return false; }
    if (!this.dinliyor) { this.dinliyor = true; firebase.auth().onAuthStateChanged(u => { if (this.uid && (!u || u.uid !== this.uid)) { this.dur(true); this.degis(); } if (u && !this.birak && this.uid !== u.uid) this.basla(); }); }
    if (!BU.user) return false; if (this.birak) return true;
    if (this.uid && this.uid !== BU.user.uid) this.dur(true);
    this.uid = BU.user.uid; this.hata = '';
    return new Promise(ok => {
      this.birak = this.kol().where('uyeler', 'array-contains', this.uid).onSnapshot({ includeMetadataChanges: true }, s => {
        if (s.metadata.fromCache && !s.size) return;
        const var_ = new Set(); s.forEach(d => { var_.add(d.id); const x = d.data(); this.L.set(d.id, { id: d.id, ad: yazi(x.ad, 60), r: renkMi(x.r), sahip: String(x.sahip), uyeler: (x.uyeler || []).map(String), adlar: Object.fromEntries(Object.entries(x.adlar || {}).map(([k, v]) => [k, yazi(v, 40)])), kod: String(x.kod || ''), t: sayi(x.t) }); if (!d.metadata.hasPendingWrites) this.isDinle(d.id, 0); });
        if (!s.metadata.fromCache) for (const id of [...this.L.keys()]) if (!var_.has(id)) { this.L.delete(id); this.I.delete(id); if (this.isB.has(id)) this.isB.get(id)(); this.isB.delete(id); }
        LS.set('notlar-cache-ortak', this.L.size ? '1' : ''); this.sakla(); this.degis(); ok(true);
      }, e => { console.warn('[ortak]', e.code); this.dur(); this.hata = /permission/.test(e.code) ? 'izin' : 'ag'; this.degis(); ok(false); });
    });
  },
  isDinle(id, n) {
    if (this.isB.has(id)) return;
    this.isB.set(id, this.kol().doc(id).collection('is').limit(500).onSnapshot(s => { const m = new Map(); s.forEach(d => { const x = d.data(); m.set(d.id, { id: d.id, ad: yazi(x.ad, 140), g: /^\d{4}-\d\d-\d\d$/.test(x.g) ? x.g : '', ok: x.ok ? 1 : 0, kim: String(x.kim || ''), ekle: String(x.ekle || ''), okk: String(x.okk || ''), c: sayi(x.c) }); }); this.I.set(id, m); this.sakla(); this.degis(id); },
      () => { this.isB.delete(id); if (n < 5) setTimeout(() => { if (this.birak && this.L.has(id)) this.isDinle(id, n + 1); }, 1500 * (n + 1)); }));
  },
  /* değişiklikten önce: bağlı mı */
  async bagli() { if (!navigator.onLine) throw new Error('ag'); if (!await this.basla()) throw new Error(BU.user ? this.hata || 'ag' : 'giris'); },
  z() { return firebase.firestore.FieldValue.serverTimestamp(); },
  async yeni(ad, r, isler) {
    await this.bagli(); const ref = this.kol().doc(), u = this.uid;
    await ref.set({ ad: yazi(ad, 60), r: r || '', sahip: u, uyeler: [u], adlar: { [u]: this.adim() }, kod: this.kod(), kanit: '', t: Date.now() });
    for (let i = 0; i < isler.length; i += 200) { const w = BU.db.batch(); for (const x of isler.slice(i, i + 200)) w.set(ref.collection('is').doc(x.id), { ad: x.ad, g: x.g, ok: x.ok, kim: '', ekle: u, okk: x.ok ? u : '', c: Date.now(), z: this.z() }); await w.commit(); }
    return ref.id;
  },
  async isEkle(l, ad, g, kim) { await this.bagli(); return this.kol().doc(l).collection('is').add({ ad: yazi(ad, 140), g, ok: 0, kim: kim || '', ekle: this.uid, okk: '', c: Date.now(), z: this.z() }); },
  async isYaz(l, id, o) { await this.bagli(); if ('ok' in o) o = { ...o, okk: o.ok ? this.uid : '' }; return this.kol().doc(l).collection('is').doc(id).update({ ...o, z: this.z() }); },
  async isSil(l, L) { await this.bagli(); for (let i = 0; i < L.length; i += 200) { const w = BU.db.batch(); L.slice(i, i + 200).forEach(id => w.delete(this.kol().doc(l).collection('is').doc(id))); await w.commit(); } },
  async yaz(l, o) { await this.bagli(); return this.kol().doc(l).update(o); },
  bag(l) { const x = this.L.get(l); return location.origin + '/araclar/notlar.html#davet=' + l + '.' + x.kod + '.' + encodeURIComponent(x.ad); },
  async katil(l, kod) {
    await this.bagli(); if (this.L.has(l)) return;
    const FP = firebase.firestore.FieldPath, u = this.uid;
    await this.kol().doc(l).update('uyeler', firebase.firestore.FieldValue.arrayUnion(u), new FP('adlar', u), this.adim(), 'kanit', kod + ':' + u);
  },
  /* üyeyi çıkarınca kod da yenilenir: eski bağlantıyla geri dönemez */
  async cikar(l, u) { await this.bagli(); const FP = firebase.firestore.FieldPath, F = firebase.firestore.FieldValue, r = this.kol().doc(l); return u === this.uid ? r.update('uyeler', F.arrayRemove(u), new FP('adlar', u), F.delete()) : r.update('uyeler', F.arrayRemove(u), new FP('adlar', u), F.delete(), 'kod', this.kod()); },
  async sil(l) { await this.bagli(); for (; ;) { const s = await this.kol().doc(l).collection('is').limit(200).get({ source: 'server' }); if (!s.size) break; const w = BU.db.batch(); s.forEach(d => w.delete(d.ref)); await w.commit(); } await this.kol().doc(l).delete(); }
};
