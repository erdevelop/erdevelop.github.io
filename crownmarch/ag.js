// Arkadaşla canlı maç. Üstte iki cihazda aynı savaşı yürüten Mac, altta sitenin Firebase odası. Çizim bilmez; Mac Node'da denenebilir.
// İki taraf da aynı tohumla aynı savaşı oynatır, yalnız hamleler gider. Geç gelen hamlede savaş o âna geri sarılıp yeniden oynatılır.
globalThis.Ag = (() => {
  const ADIM = 1 / 30, ARALIK = 15, SAKLI = 40, SEVIYE = 5; // SEVIYE: arkadaş maçında herkesin birlikleri bu seviyededir
  const esit = () => Object.fromEntries([...Object.keys(Sim.BIRLIK), ...Object.keys(Sim.BUYU), ...Object.keys(Sim.KOMUTAN), 'kale'].map(k => [k, SEVIYE]));
  const BOT = { tepki: 1.5, akil: .75, emir: 1 }; // boş yerde ya da düşen oyuncunun yerinde oynayan bilgisayar
  // p.kisi 4 ise ikiye iki: oyuncu 0 ve 2 bir takım, 1 ve 3 öbür takımdır (sim.js)
  const kurulum = p => {
    const n = p.kisi || 2, H = Array.from({ length: n }, (_, i) => i), s = Sim.kur({ kisi: n, arena: p.arena, tohum: p.tohum, komutan: p.kom, yer: p.yer, hava: p.hava, deste: p.deste, sv: H.map(esit), dal: H.map(i => Object.fromEntries(Object.keys(Sim.DAL).map(k => [k, (p.dal && p.dal[i] || {})[k] === 1 ? 1 : 0]))) });
    s.zeka = H.map(i => p.bot && p.bot[i] ? BOT : null); if (n === 2) for (const T of s.taraf) T.carpan = 1; return s;
  };
  // Hamle: [tik, taraf, sıra, tür, ...]. k: kart indir, y: yetenek, e: emir, t: teslim, b: yerine bilgisayar geçer, d: oyuncu geri döner, i: takıma işaret
  function uygula(s, h) {
    const [, i, , tur, a, b, c] = h; if (s.bitti) return false;
    if (tur === 'k') return Sim.koy(s, i, a, b, c); if (tur === 'y') return Sim.yetenek(s, i); if (tur === 'e') return Sim.emirVer(s, i, a, b);
    if (tur === 'b') { s.zeka[i] = BOT; s.olay.push({ tip: 'dustu', taraf: i & 1, oy: i }); return true; } if (tur === 'd') { s.zeka[i] = null; s.olay.push({ tip: 'dondu', taraf: i & 1, oy: i }); return true; }
    if (tur === 'i') { s.olay.push({ tip: 'isaret', taraf: i & 1, oy: i, n: a, yol: b }); return true; }
    s.bitti = { kazanan: 1 - i, neden: 'teslim' }; return true;
  }
  // Kısa, sabit bir savaşın özeti. İki cihazda aynı çıkmazsa oyun sürümleri farklıdır, maç başlatılmaz
  let imza = null;
  function deneme() {
    if (imza) return imza; const D = Object.keys(Sim.BIRLIK), s = Sim.kur({ tohum: 11, komutan: ['richard', 'sezar'], deste: [D.slice(0, 8), D.slice(-8)], hava: 'firtina', zeka0: Sim.ZORLUK.zor, zorluk: 'zor' });
    for (let i = 0; i < 2400; i++) { Sim.adim(s, ADIM); s.olay.length = 0; }
    const s4 = Sim.kur({ kisi: 4, tohum: 5, komutan: ['jeanne', 'boudica', 'scipio', 'hannibal'], deste: [0, 3, 5, 8].map(i => D.slice(i, i + 8)), sv: [{}, {}, {}, {}] }); s4.zeka = [BOT, BOT, BOT, BOT]; for (let i = 0; i < 1500; i++) { Sim.adim(s4, ADIM); s4.olay.length = 0; }
    const m = JSON.stringify([2, s, s4, Sim.DAL, Sim.UYUM, Sim.BIRLIK, Sim.BUYU, Sim.KOMUTAN]); let h = 2166136261; for (let i = 0; i < m.length; i++) h = Math.imul(h ^ m.charCodeAt(i), 16777619); return imza = h >>> 0;
  }
  function Mac(p, taraf) { // taraf: bu cihazdaki oyuncunun sırası
    let S = kurulum(p), tik = 0, gorulen = 0, sira = 0, anlik = [{ tik: 0, m: JSON.stringify(S) }]; const L = [], bekleyen = [], bilinen = new Set(), gec = new Set();
    const kimlik = h => h[1] + ':' + h[2], ekle = h => { if (bilinen.has(kimlik(h))) return false; bilinen.add(kimlik(h)); L.push(h); L.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); return true; };
    return {
      p, taraf, bekleyen, get S() { return S; }, get tik() { return tik; },
      // Hamle şu anki adımda işlenir. Olamayacak hamle (enerji yetmiyor vb.) hiç eklenmez
      hamle(...x) { const h = [tik, taraf, sira, ...x]; if (!uygula(JSON.parse(JSON.stringify(S)), h)) return false; sira++; ekle(h); bekleyen.push(h); return true; },
      // Bağlantısı kopup dönmeyen rakip teslim sayılır
      dusur() { const h = [tik, 1 - taraf, 9999, 't']; if (!S.bitti && ekle(h)) bekleyen.push(h); },
      // İkiye ikide düşenin yerini bilgisayar alır
      botla(i) { if (S.bitti || S.zeka[i]) return; const h = [tik, i, 9000 + L.filter(q => q[1] === i && q[3] === 'b').length, 'b']; if (ekle(h)) bekleyen.push(h); },
      // Odadaki hamle listesi: yeniler eklenir, geçmişte kalan varsa savaş o âna sarılır
      gelen(C) {
        let geri = tik;
        for (const h of C) {
          if (h[1] === taraf && h[2] < 9000) sira = Math.max(sira, h[2] + 1);
          // Aynı düşme iki cihazdan birden yazılmış olabilir: odadaki geçerlidir
          if (h[2] >= 9000 && bilinen.has(kimlik(h))) { const n = L.findIndex(b => kimlik(b) === kimlik(h)); if (L[n][0] !== h[0]) { geri = Math.min(geri, L[n][0], h[0]); L.splice(n, 1); bilinen.delete(kimlik(h)); } }
          const i = bekleyen.findIndex(b => kimlik(b) === kimlik(h)); if (i >= 0) bekleyen.splice(i, 1); if (ekle(h) && h[0] < tik) { gec.add(kimlik(h)); geri = Math.min(geri, h[0]); } }
        if (geri === tik) return;
        while (anlik.length && anlik[anlik.length - 1].tik > geri) anlik.pop();
        if (!anlik.length) anlik.push({ tik: 0, m: JSON.stringify(kurulum(p)) });
        const a = anlik[anlik.length - 1]; S = JSON.parse(a.m); tik = a.tik;
      },
      // Hedef âna dek yürütür. Yalnız ilk kez görülen olayları döndürür; geç gelen hamlenin kendi olayı da bunlardandır
      yurut(hedef, enCok = 900) {
        const olay = []; let j = L.findIndex(h => h[0] >= tik); if (j < 0) j = L.length; if (tik < gorulen) enCok += gorulen - tik;
        while (tik < hedef && enCok-- > 0) {
          // Kayıttan okunan durumla sürdürülür: geri saran cihaz ile sarmayan aynı sayılardan devam eder
          if (tik % ARALIK === 0 && anlik[anlik.length - 1].tik < tik) { const m = JSON.stringify(S); anlik.push({ tik, m }); if (anlik.length > SAKLI) anlik.shift(); S = JSON.parse(m); }
          for (; j < L.length && L[j][0] <= tik; j++) { const n = S.olay.length; uygula(S, L[j]); if (gec.delete(kimlik(L[j])) && tik < gorulen) olay.push(...S.olay.slice(n)); }
          Sim.adim(S, ADIM); if (++tik > gorulen) { gorulen = tik; olay.push(...S.olay); } S.olay.length = 0;
        }
        return olay;
      }
    };
  }
  // Savaşın bir oyuncudan görünüşü: kendi sıran hep 0, takım arkadaşın 2'dir ve takımın altta durur
  function gorunus(S, ben, olay) {
    if (!ben) return { ...S, olay };
    const H = Sim.H, ust = ben & 1, o4 = i => { const j = i ^ ust; return ben > 1 && !(j & 1) ? 2 - j : j; }, t = i => i < 0 ? i : i ^ ust, y = v => ust ? H - v : v, A = S.sunak, sirala = L => L.map((_, i) => L[L.findIndex((_, q) => o4(q) === i)]);
    const ters = u => ({ ...u, taraf: t(u.taraf), y: y(u.y), ...u.oy === undefined ? {} : { oy: o4(u.oy) } });
    return { ...S, ...A ? { sunak: { ...A, sahip: t(A.sahip), kim: t(A.kim) } } : {}, bitti: S.bitti && { ...S.bitti, kazanan: t(S.bitti.kazanan) }, kule: S.kule.map(ters), birlik: S.birlik.map(ters), alan: S.alan.map(ters), zeka: sirala(S.zeka),
      taraf: sirala(S.taraf).map(T => T.emir && ust ? { ...T, emir: Object.fromEntries(Object.entries(T.emir).map(([yol, E]) => [yol, { ...E, y: y(E.y) }])) } : T),
      mermi: S.mermi.map(o => ({ ...o, taraf: t(o.taraf), y0: ust ? H - o.y0 - 2 * o.boy : o.y0, hy: y(o.hy) })),
      olay: olay.map(o => ({ ...o, ...o.taraf === undefined ? {} : { taraf: t(o.taraf) }, ...o.oy === undefined ? {} : { oy: o4(o.oy) }, ...o.y === undefined ? {} : { y: y(o.y) } })) };
  }

  // ---------- oda ----------
  // Sitedeki çevrim içi masalarla aynı veritabanı ve kurallar (firebase-kurallari-oyunlar.json, "masa"). Yol: masa/crownmarch/oda/<kod>
  // g.s içindeki kayıt: { n: kaçıncı maç, r: [kuranın hazırlığı, katılanın hazırlığı], p: maç bilgisi, c: hamleler }. Hazırlık: { n: istediği maç, kom, deste, dal, d: deneme() }
  // İkiye iki odada k 4'tür; r uid'ye göre dizilir ve n taşımaz, p.uid oyuncuların sırasını tutar. Koltuk 0 ve 2 mavi, 1 ve 3 kırmızı takımdır
  const CONFIG = { apiKey: 'AIzaSyCQly5YyU9TNMfvZNBVA1UPZuglO8Rzogo', authDomain: 'mesaj1-fc2c5.firebaseapp.com', databaseURL: 'https://mesaj1-fc2c5-default-rtdb.firebaseio.com', projectId: 'mesaj1-fc2c5', appId: '1:835014166916:web:f47e7f8ec1641bc44c75d1' };
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/', HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', KOK = 'masa/crownmarch/oda/';
  // Aynı betiği sitenin hesap bileşeni de (seri-kayit.js) yükleyebilir; ikisi __erJs üzerinden tek yüklemeyi paylaşır
  const betik = src => { const c = window.__erJs = window.__erJs || {}; return c[src] || (c[src] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { delete c[src]; e.remove(); no(new Error('Bağlantı kurulamadı.')); }; document.head.append(e); })); };
  let db = null, uid = null, fark = 0, baglanti = null;
  function baglan() {
    if (!baglanti) { baglanti = (async () => {
      const T = globalThis.AG_DENEME; // yalnız denemelerde: yerel sunucu
      for (const n of ['app', 'auth', 'database']) await betik((T ? T.sdk : SDK) + `firebase-${n}-compat.js`);
      const app = firebase.initializeApp(T ? { ...CONFIG, databaseURL: T.db } : CONFIG, 'crownmarch'), auth = firebase.auth(app); if (T) auth.useEmulator(T.auth);
      uid = (await auth.signInAnonymously()).user.uid; db = firebase.database(app); db.ref('.info/serverTimeOffset').on('value', x => fark = x.val() || 0);
    })(); baglanti.catch(() => baglanti = null); }
    return baglanti;
  }
  const simdi = () => Date.now() + fark, duzelt = k => String(k || '').toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const oku = g => { try { return g && g.s ? JSON.parse(g.s) : null; } catch (e) { return null; } };
  function odaAc(kod, taraf) {
    const kok = db.ref(KOK + kod), ben = kok.child('o/' + uid); let veri = null, bitti = false, zincir = Promise.resolve(); const dinle = [];
    const isaret = () => ben.child('x').onDisconnect().set(firebase.database.ServerValue.TIMESTAMP).catch(() => { });
    const O = {
      kod, taraf, get uid() { return uid; }, get dortlu() { return !!veri && veri.k === 4; },
      // İkiye iki: koltuklar { uid, n, x } ya da null. Kuran gittiyse bağlı en küçük koltuk yönetir
      get koltuk() { const o = veri && veri.o || {}, L = [null, null, null, null]; for (const u in o) if (o[u].k >= 0 && o[u].k < 4) L[o[u].k] = { uid: u, n: o[u].n, x: o[u].x }; return L; },
      get yonetir() { const L = O.koltuk.filter(q => q && !q.x), h = L.find(q => q.uid === veri.h) || L[0]; return !!h && h.uid === uid; },
      gec: k => kok.child('o').transaction(o => { if (!o || !o[uid] || Object.keys(o).some(u => u !== uid && o[u].k === k)) return; o[uid].k = k; return o; }, null, false).catch(() => { }),
      get veri() { return veri; }, get kayit() { return oku(veri && veri.g); }, bagli: true,
      get rakipUid() { const o = veri && veri.o || {}; return Object.keys(o).find(k => o[k].k === 1 - taraf) || null; },
      get rakip() { const o = veri && veri.o || {}, u = Object.keys(o).find(k => o[k].k === 1 - taraf); return u ? o[u] : null; },
      dinle: f => { dinle.push(f); if (veri) f(); },
      // Kaydı değiştir: f nesneyi yerinde değiştirir, false dönerse yazılmaz. Yazışlar sırayla gider
      yaz: f => zincir = zincir.catch(() => { }).then(() => kok.child('g').transaction(g => { const s = oku(g) || { n: 0, r: [null, null], c: [] }; if (f(s) === false) return; return { v: (g && g.v || 0) + 1, s: JSON.stringify(s) }; }, null, false)).then(r => r.committed),
      oyunda: d => kok.child('d').set(d).catch(() => { }),
      // Bekleyen odadan çıkan yerini boşaltır; odada kimse kalmayınca oda silinir
      async ayril() {
        if (bitti) return; const L = veri ? O.koltuk.filter(q => q && q.uid !== uid && !q.x) : [], dort = O.dortlu, r = dort ? L[0] : O.rakip, basladi = veri && veri.d; await Promise.race([zincir, new Promise(ok => setTimeout(ok, 2500))]).catch(() => { });
        bitti = true; clearInterval(nabiz); kok.off(); bag.off(); try { await ben.child('x').onDisconnect().cancel(); await (!r || r.x || !dort && !basladi && !taraf ? kok.remove() : basladi ? ben.child('x').set(simdi()) : ben.remove()); } catch (e) { }
      }
    };
    kok.on('value', x => { if (bitti) return; veri = x.val(); dinle.forEach(f => f()); }, () => { });
    const bag = db.ref('.info/connected'); bag.on('value', x => { O.bagli = !!x.val(); if (x.val() && !bitti) { ben.child('x').remove().catch(() => { }); isaret(); } });
    const nabiz = setInterval(() => { if (veri && veri.o && veri.o[uid] && veri.o[uid].x) { ben.child('x').remove().catch(() => { }); isaret(); } }, 5000);
    return O;
  }
  // Gerçek oyuncuların sıralaması: elo/crownmarch/<uid> = { n: ad, r, o: yazış sayısı, t }. Sitenin var olan kuralı: r 1200 civarı başlar, her yazışta en çok 40 değişir,
  // iki yazış arası en az 10 saniyedir. r = 1200 + kupa / 2; geride kalan kayıt birkaç yazışta yetişir
  const SIRA = 'elo/crownmarch', hedefR = kupa => Math.max(1200, Math.min(3000, 1200 + Math.round(kupa / 2)));
  async function siraYaz(ad, kupa) {
    await baglan(); const h = hedefR(kupa); let tamam = false;
    await db.ref(`${SIRA}/${uid}`).transaction(c => { const t = simdi(); if (!c) { const r = Math.min(1240, h); tamam = r === h; return { n: ad, r, o: 1, t }; } if (c.r === h && c.n === ad) { tamam = true; return; } if (t < c.t + 10500) return; const r = Math.max(c.r - 40, Math.min(c.r + 40, h)); tamam = r === h; return { n: ad, r, o: c.o + 1, t }; }, null, false);
    return tamam;
  }
  async function siraAl(n = 50) { await baglan(); const L = []; (await db.ref(SIRA).orderByChild('r').limitToLast(n).once('value')).forEach(x => { const v = x.val(); L.push({ ad: String(v.n), kupa: (v.r - 1200) * 2, ben: x.key === uid }); }); return L.reverse(); }
  const siraSil = async () => { await baglan(); await db.ref(`${SIRA}/${uid}`).remove(); };
  async function kur(ad, kisi = 2) {
    await baglan();
    for (let d = 0; d < 6; d++) { const kod = Array.from({ length: 5 }, () => HARF[Math.random() * HARF.length | 0]).join(''); const r = await db.ref(KOK + kod).transaction(c => c ? undefined : { h: uid, t: simdi(), d: 0, k: kisi, a: 0, o: { [uid]: { n: ad, k: 0 } } }, null, false); if (r.committed) return odaAc(kod, 0); }
    throw new Error('Oda kurulamadı, yeniden dene.');
  }
  async function katil(kod, ad) {
    kod = duzelt(kod); if (kod.length !== 5) throw new Error('Kod beş harf ya da rakamdır.');
    await baglan(); const ref = db.ref(KOK + kod), v = (await ref.once('value')).val(); if (!v) throw new Error('Bu kodla bir oda yok.');
    if (v.o && v.o[uid]) return odaAc(kod, v.o[uid].k);
    if (v.d !== 0) throw new Error('Bu odada maç başlamış.');
    const r = await ref.child('o').transaction(o => { o = o || {}; const n = v.k || 2; let k = [0, 1, 2, 3].slice(0, n).find(i => !Object.values(o).some(q => q.k === i));
      if (k === undefined) { const eski = n > 2 && Object.keys(o).find(u => o[u].x); if (!eski) return; k = o[eski].k; delete o[eski]; } // bağlantısı kopmuş olanın yeri boş sayılır
      o[uid] = { n: ad, k }; return o; }, null, false);
    if (!r.committed) throw new Error('Oda dolu.'); return odaAc(kod, 1);
  }
  return { siraYaz, siraAl, siraSil, ADIM, SEVIYE, Mac, gorunus, deneme, kur, katil, simdi, duzelt };
})();
