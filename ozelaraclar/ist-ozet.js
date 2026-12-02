/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Site istatistiği · günlük özet ve saklama süresi
   Ham sayfa kayıtları (ist_olay) her gün için tek bir özete (ist_gun/YYYY-AA-GG, İstanbul günü) çevrilir;
   özetlenmiş günlerin 90 günden eski ham kayıtları silinir. Sunucu gerekmez: özetleme ve temizlik,
   yönetici istatistik sayfasını ya da yönetim panelini açtığında yapılır. Her ham kayıt en fazla bir kez okunur.
   Kullanım: IstOzet.guncelle(db, { kaynak }), IstOzet.temizle(db), IstOzet.oku(db, 'YYYY-AA-GG', 'YYYY-AA-GG') */
(function () {
  'use strict';
  const GUN = 864e5, TR = 3 * 36e5; // Türkiye yaz saati uygulamıyor: UTC+3
  const gunAd = ms => new Date(ms + TR).toISOString().slice(0, 10);
  const gunBas = ad => Date.parse(ad + 'T00:00:00Z') - TR;
  const sonraki = ad => gunAd(gunBas(ad) + GUN + 36e5);
  const ms = x => x && x.toMillis ? x.toMillis() : (+x || 0);
  const anahtar = x => String(x || '?').replace(/[.\/~*\[\]`]/g, '_').slice(0, 30) || '?';
  const duz = x => ({ t: ms(x.t), v: x.v || '', s: x.s || '', p: x.p || '/', ti: x.ti || '', r: x.r || '', d: x.d || '', b: x.b || '', os: x.os || '', sn: +x.sn || 0, yeni: !!x.yeni });

  function ozetle(g, E) {
    E = E.slice().sort((a, b) => a.t - b.t);
    const Z = new Set(), O = new Map(), S = new Map(), R = new Map(), D = {}, B = {}, OS = {}, H = Array(24).fill(0);
    let sn = 0, y = 0;
    const say = (o, k) => { k = anahtar(k); o[k] = (o[k] || 0) + 1; };
    for (const e of E) {
      Z.add(e.v); sn += e.sn; if (e.yeni) y++;
      if (!O.has(e.s)) O.set(e.s, []); O.get(e.s).push(e);
      let p = S.get(e.p); if (!p) S.set(e.p, p = { p: e.p, ti: '', n: 0, z: new Set(), sn: 0, g: 0, c: 0, r: new Map() });
      p.n++; p.z.add(e.v); p.sn += e.sn; if (e.ti) p.ti = e.ti;
      if (e.r) { R.set(e.r, (R.get(e.r) || 0) + 1); p.r.set(e.r, (p.r.get(e.r) || 0) + 1); }
      say(D, e.d); say(B, e.b); say(OS, e.os);
      H[new Date(e.t + TR).getUTCHours()]++;
    }
    for (const L of O.values()) { S.get(L[0].p).g++; S.get(L[L.length - 1].p).c++; }
    const ust = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, n]) => ({ k: String(k).slice(0, 160), n }));
    return {
      g, n: E.length, z: Z.size, o: O.size, y, sn: Math.round(sn), h: H, d: D, b: B, os: OS, r: ust(R, 50),
      s: [...S.values()].sort((a, b) => b.n - a.n).slice(0, 400).map(p => ({ p: p.p.slice(0, 160), ti: p.ti.slice(0, 100), n: p.n, z: p.z.size, sn: Math.round(p.sn), g: p.g, c: p.c, r: ust(p.r, 5) })),
    };
  }

  /* Özetlenmemiş tamamlanmış günleri özetler. kaynak(bas, son) → kayıt dizisi ya da null (null ise Firestore'dan okunur). */
  async function guncelle(db, opt) {
    opt = opt || {};
    const TS = firebase.firestore.Timestamp, col = db.collection('ist_gun'), sinir = opt.sinir || 15000;
    const dr = await col.doc('_durum').get(), son = dr.exists ? dr.data().son : null;
    let g;
    if (son) g = sonraki(son);
    else { const q = await db.collection('ist_olay').orderBy('t').limit(1).get(); if (q.empty) return { yeni: 0, okunan: 0 }; g = gunAd(ms(q.docs[0].data().t)); }
    const dun = gunAd(Date.now() - GUN);
    let okunan = 0, yeni = 0;
    for (; g <= dun; g = sonraki(g)) {
      const a = gunBas(g), b = a + GUN;
      let E = opt.kaynak ? await opt.kaynak(a, b) : null;
      if (!E) { const sn = await db.collection('ist_olay').where('t', '>=', TS.fromMillis(a)).where('t', '<', TS.fromMillis(b)).get(); okunan += sn.size; E = sn.docs.map(d => duz(d.data())); }
      await col.doc(g).set(ozetle(g, E));
      await col.doc('_durum').set({ son: g });
      yeni++; if (opt.ilerleme) opt.ilerleme(g);
      if (okunan > sinir) break;
    }
    return { yeni, okunan };
  }

  /* Özetlenmiş günlerin `gun` günden eski ham kayıtlarını siler. */
  async function temizle(db, gun) {
    const TS = firebase.firestore.Timestamp, dr = await db.collection('ist_gun').doc('_durum').get();
    if (!dr.exists) return 0;
    const kesim = Math.min(Date.now() - (gun || 90) * GUN, gunBas(dr.data().son) + GUN);
    let silinen = 0;
    for (let i = 0; i < 12; i++) {
      const q = await db.collection('ist_olay').where('t', '<', TS.fromMillis(kesim)).limit(400).get();
      if (q.empty) break;
      const b = db.batch(); q.docs.forEach(d => b.delete(d.ref)); await b.commit();
      silinen += q.size; if (q.size < 400) break;
    }
    return silinen;
  }

  async function oku(db, bas, son) {
    const id = firebase.firestore.FieldPath.documentId();
    const q = await db.collection('ist_gun').where(id, '>=', bas).where(id, '<=', son).get();
    return q.docs.map(d => d.data()).filter(x => x && x.g).sort((a, b) => a.g < b.g ? -1 : 1);
  }

  window.IstOzet = { guncelle, temizle, oku, ozetle, gunAd, gunBas, GUN, TR };
})();
