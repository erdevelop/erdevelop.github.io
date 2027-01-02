/* Larkmoor: kasabayı erdevelop hesabına kaydetme. Sitenin diğer oyunlarıyla aynı hesap ve aynı belge (users/{uid}.seri), yalnız "lm" alanı yazılır. */
(function () {
'use strict';
const LM = window.LM, AY = { apiKey: 'AIzaSyBtNow8j7AZQO2sWCiXb1WbOT261wJUGRU', authDomain: 'oyun-bahcesi-62633.firebaseapp.com', projectId: 'oyun-bahcesi-62633', storageBucket: 'oyun-bahcesi-62633.firebasestorage.app', messagingSenderId: '591926138614', appId: '1:591926138614:web:24101e1be195ebc04c3ed7' };
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-', ESIT = 'larkmoor-esit', YEDEK = 'larkmoor-yedek', IPUCU = 'seri-giris', ARALIK = 90000;
const al = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, sil = k => { try { localStorage.removeItem(k); } catch (e) { } }, obj = k => { try { return JSON.parse(al(k)) || {}; } catch (e) { return {}; } };

/* kayıt sıkıştırılır: belge bütün oyunlarla ortak ve en çok 1 MB */
async function sik(s) { if (!window.CompressionStream) return s; const a = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let b = ''; for (let i = 0; i < a.length; i += 32768) b += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return 'gz:' + btoa(b); }
async function ac(s) { if (!s.startsWith('gz:')) return s; if (!window.DecompressionStream) throw new Error('eski'); const b = atob(s.slice(3)), a = Uint8Array.from(b, c => c.charCodeAt(0)); return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }

LM.sik = sik; LM.ac = ac;
const betik = src => { const c = window.__erJs = window.__erJs || {}; return c[src] || (c[src] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { delete c[src]; e.remove(); no(new Error('ag')); }; document.head.append(e); })); };
let O = null, soz = null, auth = null, db = null, ref = null, hazir = false, gidiyor = false, bulut = null, sonV = '';
const H = LM.Hesap = { var: /(^|\.)erdevelop\.com$/.test(location.hostname) || !!window.LM_DENEME, kul: null, son: 0, mesgul: false, mesaj: '', bekle: false, bagla, giris, kayit, sifre, cikis, gonder, sec, odalar, odaYaz, odaVt, yedek: () => { const y = obj(YEDEK); return y.v ? y.o : null; }, yedekAc };
const degis = () => O && O.degisti();
function fb() {
  return soz || (soz = (async () => {
    if (window.LM_DENEME) ({ auth, db } = window.LM_DENEME); else { for (const n of ['app', 'auth', 'firestore']) await betik(SDK + n + '-compat.js'); const app = firebase.apps.find(a => a.name === '[DEFAULT]') || firebase.initializeApp(AY); auth = firebase.auth(app); db = firebase.firestore(app); }
    await new Promise(ok => { let ilk = 1; auth.onAuthStateChanged(u => { oturum(u); if (ilk) { ilk = 0; ok(); } }); });
  })().catch(e => { soz = null; throw e; }));
}
function oturum(u) { H.kul = u || null; hazir = false; H.bekle = false; bulut = null; if (!u) { ref = null; sil(IPUCU); degis(); return; } koy(IPUCU, '1'); H.mesaj = ''; ref = db.collection('users').doc(u.uid); degis(); esitle(); }

/* o anki kasabanın kısa özeti */
const ozet = k => { const d = k.d, b = d.ben ? d.kisi[d.ben.i] : d.dogum ? d.cocuk.find(c => c.id === d.dogum.c) : null; return { g: Math.floor(d.t / 1440) + 1, ad: b ? b.ad : '', st: d.t, kid: d.kid, z: k.z }; };
/* hesaptaki kayıt başka cihazdan geldiyse: aynı kasabanın devamıysa sessizce açılır, farklıysa oyuncuya sorulur */
async function esitle() {
  const r = ref; try {
    const s = await r.get(); if (r !== ref) return; const v = s.exists ? s.data() : null, b = v && v.seri && v.seri.lm; let m = obj(ESIT); if (m.uid !== H.kul.uid) m = { uid: H.kul.uid };
    const y = O.al(); if (!b || typeof b.v !== 'string') { hazir = true; koy(ESIT, JSON.stringify(m)); degis(); return gonder(); }
    if (!y) return indir(b); if (b.t === m.t || b.t === m.p) { m.t = b.t; koy(ESIT, JSON.stringify(m)); hazir = true; degis(); return gonder(); }
    const o = ozet(y), b0 = O.ilkT != null ? O.ilkT : o.st; if (b.o && b.o.kid === o.kid && m.st != null && m.kid === o.kid && b0 - m.st <= 1440 && b.o.st >= b0) return indir(b);
    bulut = b; H.bekle = true; degis(); O.sor(o, b.o || {});
  } catch (e) { if (r === ref) { H.mesaj = 'Hesaba ulaşılamadı, kasaban bu cihazda kayıtlı kalıyor.'; degis(); setTimeout(() => { if (r === ref && ref && !hazir && !H.bekle) esitle(); }, 60000); } }
}
async function indir(b) {
  let k; try { const s = await ac(b.v); k = JSON.parse(s); if (!k.d || k.d.v !== 1) throw 0; if (!O.yaz(s)) throw 0; } catch (e) { H.mesaj = e && e.message === 'eski' ? 'Hesabındaki kasaba bu tarayıcıda açılamıyor, tarayıcını güncelle.' : 'Hesabındaki kasaba açılamadı.'; bulut = null; H.bekle = false; degis(); return false; }
  koy(ESIT, JSON.stringify({ uid: H.kul ? H.kul.uid : obj(ESIT).uid, t: b.t, st: k.d.t, kid: k.d.kid })); location.reload(); return true;
}
/* seçilmeyen kasaba silinmez, bu cihazda bir yedek olarak durur */
async function sec(n) {
  const b = bulut; if (!b) return; if (n === 'bulut') { const y = O.al(); if (y) koy(YEDEK, JSON.stringify({ v: await sik(JSON.stringify(y)), o: ozet(y) })); if (!await indir(b)) O.bildir(H.mesaj); return; }
  koy(YEDEK, JSON.stringify({ v: b.v, o: b.o || {} })); koy(ESIT, JSON.stringify({ uid: H.kul.uid, t: b.t })); bulut = null; H.bekle = false; hazir = true; sonV = ''; degis(); gonder();
}
async function yedekAc() { const y = obj(YEDEK), s = O.al(); if (!y.v) return; const k = await ac(y.v).catch(() => null); if (!k) return O.bildir('Yedek açılamadı.'); const es = s ? JSON.stringify({ v: await sik(JSON.stringify(s)), o: ozet(s) }) : null; if (!O.yaz(k)) return O.bildir('Yedek açılamadı.'); if (es) koy(YEDEK, es); else sil(YEDEK); location.reload(); }
async function gonder(elle) {
  if (!ref || !hazir || gidiyor) return false; const y = O.al(); if (!y) return false; const r = ref, uid = H.kul.uid, o = ozet(y), iz = o.kid + ':' + o.st + ':' + y.d.evNo + ':' + (y.d.dogum ? y.d.dogum.n + '' + !!y.d.dogum.cv : ''); if (iz === sonV) { if (elle) { H.son = Date.now(); degis(); } return true; }
  gidiyor = true; try {
    const v = await sik(JSON.stringify(y)); if (v.length > 400000) throw new Error('buyuk'); const t = Date.now(); let m = obj(ESIT); m.p = t; koy(ESIT, JSON.stringify(m));
    const tamam = await db.runTransaction(async T => { const s = await T.get(r), b = s.exists && s.data().seri && s.data().seri.lm; if (b && b.t !== m.t && b.t !== t) return false; T.set(r, { seri: { lm: { v, t, o: JSON.parse(JSON.stringify(o)) } } }, { merge: true }); return true; });
    if (r !== ref) return false; if (!tamam) { hazir = false; delete m.p; koy(ESIT, JSON.stringify(m)); O.ilkT = null; gidiyor = false; esitle(); return false; }
    koy(ESIT, JSON.stringify({ uid, t, st: o.st, kid: o.kid })); sonV = iz; H.son = t; H.mesaj = ''; degis(); return true;
  } catch (e) { H.mesaj = e && e.message === 'buyuk' ? 'Kasaban hesaba sığmadı, bu cihazda kayıtlı.' : 'Hesaba kaydedilemedi, birazdan yeniden denenecek.'; degis(); return false; } finally { gidiyor = false; }
}
const HATA = [[/wrong-password|invalid-credential|invalid-login|user-not-found/, 'E-posta ya da şifre yanlış.'], [/email-already/, 'Bu e-postayla bir hesap var, "Giriş yap"a dokun.'], [/weak-password/, 'Şifre en az 6 karakter olmalı.'], [/invalid-email/, 'E-posta adresi geçersiz.'], [/too-many/, 'Çok fazla deneme oldu, biraz sonra yeniden dene.']];
async function is(f) { H.mesgul = true; H.mesaj = ''; degis(); let ok = false; try { await fb(); await f(); ok = true; } catch (e) { const c = (e && e.code) || ''; H.mesaj = (HATA.find(x => x[0].test(c)) || [0, 'Bağlantı kurulamadı, internetini kontrol et.'])[1]; } H.mesgul = false; degis(); return ok; }
function giris(e, p) { return is(() => auth.signInWithEmailAndPassword(e, p)); }
function kayit(e, p) { return is(async () => { const c = await auth.createUserWithEmailAndPassword(e, p); try { await db.collection('users').doc(c.user.uid).set({ email: c.user.email }, { merge: true }); } catch (x) { } }); }
async function sifre(e) { if (await is(() => auth.sendPasswordResetEmail(e))) { H.mesaj = 'Bu adrese ait bir hesap varsa şifre yenileme bağlantısı gönderildi.'; degis(); } }
/* ---------- ortak kasabalar: hangi kasabada hangi koltuktasın, hesapta durur ---------- */
const OD = { apiKey: 'AIzaSyCQly5YyU9TNMfvZNBVA1UPZuglO8Rzogo', authDomain: 'mesaj1-fc2c5.firebaseapp.com', databaseURL: 'https://mesaj1-fc2c5-default-rtdb.firebaseio.com', projectId: 'mesaj1-fc2c5', appId: '1:835014166916:web:f47e7f8ec1641bc44c75d1' };
async function odalar() { if (!ref) return []; const s = await ref.get(), v = s.exists ? s.data() : null, l = v && v.seri && v.seri.lmo && v.seri.lmo.l; return Array.isArray(l) ? l.filter(x => x && x.kod && x.s) : []; }
async function odaYaz(l) { if (!ref) throw new Error('hesap'); await ref.set({ seri: { lmo: { l: JSON.parse(JSON.stringify(l)), t: Date.now() } } }, { merge: true }); }
let vt = null;
function odaVt() { return vt || (vt = (async () => { if (window.LM_DENEME) return window.LM_DENEME.oda(); await betik(SDK + 'database-compat.js'); const app = firebase.apps.find(a => a.name === 'larkmoor') || firebase.initializeApp(OD, 'larkmoor'), c = await app.auth().signInAnonymously(), db = app.database(); let f = 0; db.ref('.info/serverTimeOffset').on('value', s => { f = s.val() || 0; }); return { db, uid: c.user.uid, zaman: () => Date.now() + f, TS: firebase.database.ServerValue.TIMESTAMP }; })().catch(e => { vt = null; throw e; })); }
async function cikis() { await gonder(); await is(() => auth.signOut()); }
function giriste() {
  if (window.LM_DENEME || al(IPUCU) === '1') return Promise.resolve(true);
  return new Promise(ok => { try { const q = indexedDB.open('firebaseLocalStorageDb'); let yeni = false; q.onupgradeneeded = () => { yeni = true; }; q.onerror = () => ok(false); q.onsuccess = () => { const d = q.result; if (yeni || !d.objectStoreNames.contains('firebaseLocalStorage')) { d.close(); if (yeni) indexedDB.deleteDatabase('firebaseLocalStorageDb'); return ok(false); } const r = d.transaction('firebaseLocalStorage').objectStore('firebaseLocalStorage').getAllKeys(); r.onsuccess = () => { d.close(); ok((r.result || []).some(k => String(k).startsWith('firebase:authUser:' + AY.apiKey))); }; r.onerror = () => { d.close(); ok(false); }; }; } catch (e) { ok(false); } });
}
/* o: { al(): son kayıt ya da null, yaz(metin), sor(buradaki, hesaptaki), degisti(), bildir(metin), ilkT } */
function bagla(o) { O = o; if (!H.var) return; giriste().then(v => v && fb().catch(() => { })); setInterval(() => { if (!document.hidden) gonder(); }, ARALIK); document.addEventListener('visibilitychange', () => { if (document.hidden) gonder(); }); }
})();
