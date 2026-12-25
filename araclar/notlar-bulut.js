/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Not Defteri · hesapla eşitleme (isteğe bağlı, bu cihazda bir kez açılır)
   Her kayıt users/{uid}/notlar/{id} altında tek belge: { k, t, v: JSON, z: sunucu saati }. Açık cihazlar değişikliği canlı alır.
   Aynı sayfa iki cihazda birden değiştiyse yenisi kalır, eskisi "çakışan kopya" sayfası olur; hiçbir yazı kaybolmaz. */
'use strict';
const BU = {
  durum: 'kapali', hata: '', user: null, db: null, son: 0, birak: null, zaman: 0, isliyor: null, degis: () => { }, once: async () => { }, nesil: 0,
  FB: { apiKey: 'AIzaSyBtNow8j7AZQO2sWCiXb1WbOT261wJUGRU', authDomain: 'oyun-bahcesi-62633.firebaseapp.com', projectId: 'oyun-bahcesi-62633', storageBucket: 'oyun-bahcesi-62633.firebasestorage.app', messagingSenderId: '591926138614', appId: '1:591926138614:web:24101e1be195ebc04c3ed7' },
  koy(d, h) { this.durum = d; this.hata = h || ''; this.degis(); },
  /* aynı anda çağıranlar tek bağlantıyı bekler (oturum bilgisi gelmeden kimse devam etmesin) */
  baglan() { return this.bagSoz || (this.bagSoz = this.baglan1().catch(e => { this.bagSoz = null; this.db = null; throw e; })); },
  async baglan1() {
    const V = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    if (!window.firebase) await loadScript(V + 'app-compat.js');
    if (!firebase.auth) await loadScript(V + 'auth-compat.js');
    if (!firebase.firestore) await loadScript(V + 'firestore-compat.js');
    if (!firebase.apps.some(a => a.name === '[DEFAULT]')) firebase.initializeApp(this.FB);
    const auth = firebase.auth(); this.db = firebase.firestore();
    await new Promise(ok => { let ilk = true; auth.onAuthStateChanged(u => { this.user = u; this.belli = true; this.degis(); if (ilk) { ilk = false; ok(); } else if (!u) { this.dur(); this.koy(ND.meta.acik ? 'giris' : 'kapali'); } }); });
  },
  /* giriş yapılmış mı: Firebase kitaplığını indirmeden, tarayıcıda sakladığı oturum kaydından okunur */
  async oturum() {
    if (this.belli) return this.user;
    try {
      const db = await new Promise((ok, no) => { const r = indexedDB.open('firebaseLocalStorageDb'); r.onupgradeneeded = () => r.transaction.abort(); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
      try { const x = await new Promise((ok, no) => { const q = db.transaction('firebaseLocalStorage').objectStore('firebaseLocalStorage').get('firebase:authUser:' + this.FB.apiKey + ':[DEFAULT]'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); return (x && x.value) || null; } finally { db.close(); }
    } catch (e) { return null; }
  },
  kol() { return this.db.collection('users').doc(this.user.uid).collection('notlar'); },
  hataMi(e) { const c = String(e && (e.code || e.message) || e); console.warn('[defter bulut]', c); if (/permission/.test(c)) { this.dur(); this.koy('hata', 'izin'); } else if (/unavailable|network|offline|yüklenemedi|deadline/i.test(c)) this.koy('cevrimdisi'); else this.koy('hata', c.slice(0, 120)); },
  dur() { this.nesil++; clearTimeout(this.zaman); if (this.birak) this.birak(); this.birak = null; },
  /* sayfa açılışında ve "aç" düğmesinde */
  async basla() {
    this.dur(); const nesil = this.nesil; this.koy('esit');
    try {
      await this.baglan(); if (nesil !== this.nesil) return;
      if (!this.user) return this.koy('giris');
      const kr = this.kol().doc('_kimlik'), k = await kr.get({ source: 'server' }); let kim = k.exists ? k.data().v : '';
      if (!kim) { kim = yid(); await kr.set({ k: 'm', t: Date.now(), v: kim, z: firebase.firestore.FieldValue.serverTimestamp() }); }
      if (nesil !== this.nesil) return;
      if (ND.meta.kimlik !== kim) {
        /* bu cihaz bu bulut kopyasıyla ilk kez buluşuyor: her şey karşılaştırılır */
        for (const x of [...ND.K.values()]) await ND.koy({ ...x, u: 0 }, true);
        for (const id of await ND.resimAdlari()) { const r = await ND.resim(id); await ND.koy({ ...r, u: 0 }, true); }
        await ND.metaYaz({ kimlik: kim, son: 0 });
      }
      await ND.metaYaz({ uid: this.user.uid, acik: 1 });
      this.dinleBaslat(nesil);
    } catch (e) { if (nesil === this.nesil) this.hataMi(e); }
  },
  dinleBaslat(nesil) {
    /* sunucu saatleri birbirine çok yakın yazmalarda sıra atlanmasın diye 2 dakika geriden dinlenir */
    const TS = firebase.firestore.Timestamp, bas = TS.fromMillis(Math.max(0, (ND.meta.son || 0) - 120000)); let sira = Promise.resolve();
    this.birak = this.kol().where('z', '>', bas).onSnapshot({ includeMetadataChanges: true }, s => {
      if (s.metadata.fromCache) return;
      const D = s.docChanges().filter(c => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites).map(c => [c.doc.id, c.doc.data()]);
      sira = sira.then(async () => {
        if (nesil !== this.nesil) return; let son = ND.meta.son || 0;
        for (const [id, d] of D) { if (id !== '_kimlik') await this.al(id, d); if (d.z && d.z.toMillis) son = Math.max(son, d.z.toMillis()); }
        if (son !== ND.meta.son) await ND.metaYaz({ son });
        await this.gonder();
      }).catch(e => { if (nesil === this.nesil) this.hataMi(e); });
    }, e => { if (nesil === this.nesil) this.hataMi(e); });
  },
  /* kayıtlar tek tek işlenir; dinleyici ile gönderici aynı çakışmayı iki kez kopyalamasın */
  al(id, d) { const p = (this.alSira || Promise.resolve()).then(() => this.alTek(id, d)); this.alSira = p.catch(() => { }); return p; },
  async alTek(id, d) {
    await this.once(id);   /* açık sayfada henüz yazılmamış harf varsa önce onu kaydet */
    let R; try { R = duzelt({ ...JSON.parse(d.v), id, k: d.k, t: d.t }); } catch (e) { R = null; } if (!R) return;
    const L = await ND.oku(id), bek = ND.kuyruk.has(id); R.u = R.t;
    const kabul = async () => { await ND.koy(R, false); ND.duyur(R, 'bulut'); };
    if (!L) return kabul();
    if (L.t === R.t) { if (bek || L.u !== R.t) await ND.koy({ ...L, u: R.t }, false); return; }
    if (!bek) return L.u > R.t ? undefined : kabul();
    if (L.u === R.t) return;
    if (L.x && R.x) return kabul();
    if (R.x) { await ND.koy({ ...L, u: R.t }, true); return; }      /* orada silindi, burada düzenlendi: yazı kalır */
    if (L.x) return kabul();
    const farkli = L.k === 's' && L.h !== R.h && duzMetin(L.h) !== '' && duzMetin(R.h) !== '', yerel = L.t > R.t, kayip = yerel ? R : L;
    if (farkli) { const c = { ...kayip, id: yid(), ad: yazi((kayip.ad || T('Başlıksız sayfa', 'Untitled page')) + T(' (çakışan kopya)', ' (conflicting copy)'), 160), o: kayip.o + .001 }; delete c.u; await ND.yaz(c); ND.duyur(c, 'bulut'); }
    if (yerel) await ND.koy({ ...L, u: R.t }, true); else await kabul();
  },
  planla(ms = 2500) { if (!this.birak) return; clearTimeout(this.zaman); if (this.durum === 'tamam') this.koy('esit'); this.zaman = setTimeout(() => this.gonder(), ms); },
  async gonder() {
    if (this.isliyor) { this.tekrar = true; return this.isliyor; }
    this.isliyor = (async () => {
      const nesil = this.nesil; do { this.tekrar = false; const L = [...ND.kuyruk]; if (L.length) this.koy('esit');
        const isci = async () => { for (let id; (id = L.shift()) && nesil === this.nesil;) await this.tekGonder(id); };
        await Promise.all([1, 2, 3, 4, 5, 6].map(isci));
      } while (this.tekrar && nesil === this.nesil);
      if (nesil === this.nesil) { ND.meta.zaman = Date.now(); this.koy(this.buyuk ? 'hata' : 'tamam', this.buyuk ? 'buyuk' : ''); }
    })();
    try { await this.isliyor; } catch (e) { this.hataMi(e); if (this.birak) { clearTimeout(this.zaman); this.zaman = setTimeout(() => this.gonder(), 60000); } } finally { this.isliyor = null; }
  },
  async tekGonder(id) {
    const x = await ND.oku(id); if (!x) { ND.kuyruk.delete(id); return; }
    const { id: _, k, t, u, ...v } = x, m = JSON.stringify(v); if (new Blob([m]).size > 900000) { this.buyuk = id; return; } if (this.buyuk === id) this.buyuk = null;
    const ref = this.kol().doc(id); let cak = null;
    await this.db.runTransaction(async tx => { cak = null; const d = await tx.get(ref); if (d.exists) { const r = d.data(); if (r.t === t) return; if (r.t !== (u || 0)) { cak = r; return; } } tx.set(ref, { k, t, v: m, z: firebase.firestore.FieldValue.serverTimestamp() }); });
    if (cak) { await this.al(id, cak); if (ND.kuyruk.has(id)) this.tekrar = true; return; }
    const y = await ND.oku(id); await ND.koy({ ...y, u: t }, y.t !== t);
  },
  async kapat() { this.dur(); await ND.metaYaz({ acik: 0 }); this.koy('kapali'); },
  async bulutuSil() {
    this.dur(); for (;;) { const s = await this.kol().limit(100).get({ source: 'server' }); if (!s.size) break; const w = this.db.batch(); s.forEach(d => w.delete(d.ref)); await w.commit(); }
    await ND.metaYaz({ acik: 0, kimlik: '', son: 0 }); this.koy('kapali');
  }
};
addEventListener('online', () => { if (ND.meta.acik) BU.birak ? BU.gonder() : BU.basla(); });
