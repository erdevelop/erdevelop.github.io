/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyun kapalıyken telefona bildirim (Web Push)
   · Ayarlar › Bildirimler kartı: aç/kapat, tür seçimi (inşaat ve araştırma, eğitim, saldırı), gece sessizliği, deneme.
   · Oyun, süren işlerin bitiş anlarını push/{uid}_kk belgesine yazar; .github/push/send.mjs 15 dakikada bir bakar ve zamanı geleni gönderir.
     Oyuncu saldırılarını sunucu kk_saldiri kayıtlarından kendisi görür (oyuncu oyunu açınca o kayıtlar silinir).
   · Belge: on, page:'kk', sub, tz, dil, l (JSON: [{z: bitiş ms, t: 'b'|'a'|'e', m: ad}]), gor (oyuncunun oyunu son gördüğü an; öncesindekiler bildirilmez),
     acik (oyun şu an açık), b/e/s/g (inşaat+araştırma, eğitim, saldırı, gece sessiz). lastZ, lastSal, lastGon, err alanlarını sunucu yazar.
   Durum: kAyar.psh = 1 (bu cihazda açıldı), kAyar.pshA = {b,e,s,g}. Yalnızca tanımlar içerir; blInit icerikInit içinden çağrılır. */

const BL_PUB = 'BGPY6KZFQc8GQbAQQiw-0CBI8X6mrn9VHS7yC8fU8Lbw3Ep5H1OyBLXl6ADn_vGn2fp6F64JL1cMdIFhooZM_BQ';
const BL = { on: false, son: 0, liste: null, mesgul: false, not: '' };
function blAyar() { const a = kAyar.pshA && typeof kAyar.pshA === 'object' ? kAyar.pshA : (kAyar.pshA = {}); ['b', 'e', 's', 'g'].forEach(function (k) { if (typeof a[k] !== 'boolean') a[k] = true; }); return a; }
function blDestek() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }

/* süren işlerin bitiş anları (sıradakiler dahil) */
function blListe() {
  const L = [];
  for (const k in (S.up || {})) {
    if (!D[k]) continue;
    const ars = !!D[k].req || k === 'tatk' || k === 'tdef', ad = kkT(D[k].n); let z = S.up[k], sv = (S.lv[k] || 0) + 1;
    L.push({ z: Math.round(z), t: ars ? 'a' : 'b', m: ad + kkL(' Sv ', ' Lv ') + sv });
    for (let i = 0, n = (S.upq && S.upq[k]) || 0; i < n; i++) {
      z += T(sv) * 1000 * (D[k].req ? Math.pow(.97, S.lv.univ || 0) * kkSureCarp('aras') : 1); sv++;
      L.push({ z: Math.round(z), t: ars ? 'a' : 'b', m: ad + kkL(' Sv ', ' Lv ') + sv });
    }
  }
  for (const k in (S.tr || {})) { const q = S.tr[k]; if (q && q.n > 0) L.push({ z: Math.round(q.e + (q.n - 1) * utime(k) * 1000), t: 'e', m: kkT((U[k] || SC).n) }); }
  return L.filter(function (x) { return isFinite(x.z); }).sort(function (a, b) { return a.z - b.z; }).slice(0, 40);
}
function blAyni(a, b) { return !!a && a.length === b.length && a.every(function (x, i) { return x.m === b[i].m && Math.abs(x.z - b[i].z) < 6e4; }); }
async function blRef() { const h = await kkSureli(bulut(), 15000); return h ? h.db.collection('push').doc(h.uid + '_kk') : null; }
function blVeri(acik) { const a = blAyar(), L = blListe(); BL.liste = L; BL.son = Date.now(); return { l: JSON.stringify(L), gor: Date.now(), acik: !!acik, b: a.b, e: a.e, s: a.s, g: a.g, dil: kkL('tr', 'en'), upd: new Date().toISOString() }; }
async function blYaz() {
  if (!BL.on) return;
  try { const v = blVeri(!document.hidden), r = await blRef(); if (r) await r.set(v, { merge: true }); } catch (e) { }
}
/* açıkken: liste değişince (en sık 45 sn) ya da 8 dakikada bir "buradayım"; gizliyken yalnız liste değişince */
function blTik() {
  if (!BL.on) return; const g = Date.now() - BL.son; if (g < 45000) return;
  if (!blAyni(BL.liste, blListe()) || (!document.hidden && g > 8 * 6e4)) blYaz();
}
// arka plandaki sekme biteni kendisi bildirdi: sunucu aynı işi bir daha göndermesin
function blGoruldu() { if (BL.on) blYaz(); }

async function blAbone() {
  const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
  let s = await reg.pushManager.getSubscription();
  if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(BL_PUB.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }) });
  const j = s.toJSON(); return { endpoint: j.endpoint, keys: j.keys };
}
function blHata(e) {
  if (e && e.code === 'permission-denied') return kkL('Sunucu kaydı kabul etmedi (veritabanı kuralı eksik). Biraz sonra yeniden dene.', 'The server refused the record (database rule missing). Try again later.');
  return (e && e.message) || String(e);
}
async function blAc() {
  if (UYG.ios && !uygKuruluMu()) { uygAnlat(); BL.not = kkL('iPhone’da bildirim yalnız ana ekrana eklenen oyunda çalışır. Ekledikten sonra oyunu oradaki simgeden aç, hesabınla giriş yap ve bu düğmeye yeniden bas.', 'On iPhone, notifications only work in the game added to your home screen. Add it, open the game from that icon, sign in and tap this button again.'); return blKartCiz(); }
  if (!blDestek()) { BL.not = kkL('Bu tarayıcı bildirim desteklemiyor.', 'This browser doesn’t support notifications.'); return blKartCiz(); }
  BL.mesgul = true; blKartCiz();
  try {
    // izin penceresi dokunuşun hemen ardından istenmeli (iPhone)
    if (await Notification.requestPermission() !== 'granted') throw new Error(kkL('Bildirim izni verilmedi. Telefonun ayarlarından bu uygulamaya bildirim izni ver.', 'Notification permission was not granted. Allow it for this app in your phone settings.'));
    kAyar.bil = true; kSak(); // sekme arka plandayken anında bildirim (eski ayar)
    const r = await blRef();
    if (!r) { BL.not = kkL('Oyun kapalıyken bildirim gelmesi için önce yukarıdaki Hesap bölümünden giriş yap. Şimdilik yalnız sekme arka planda açıkken bildirim gelir.', 'To get notifications while the game is closed, first sign in under Account above. For now you only get them while the tab is open in the background.'); return; }
    const sub = await blAbone();
    await kkSureli(r.set(Object.assign({ on: true, page: 'kk', sub: sub, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul', err: '' }, blVeri(true)), { merge: true }), 20000);
    BL.on = true; BL.not = ''; kAyar.psh = 1; kSak(); toast('🔔 ' + kkL('Bildirimler açıldı', 'Notifications are on'));
  } catch (e) { BL.not = '⚠️ ' + blHata(e); }
  finally { BL.mesgul = false; blKartCiz(); }
}
async function blKapat() {
  BL.mesgul = true; blKartCiz();
  try {
    if (BL.on) { const r = await blRef(); if (r) await kkSureli(r.set({ on: false }, { merge: true }), 20000); }
    BL.on = false; BL.not = ''; kAyar.psh = 0; kAyar.bil = false; kSak(); toast('🔕 ' + kkL('Bildirimler kapandı', 'Notifications are off'));
  } catch (e) { BL.not = '⚠️ ' + blHata(e); }
  finally { BL.mesgul = false; blKartCiz(); }
}
async function blDene() {
  BL.mesgul = true; blKartCiz();
  try { const r = await blRef(); if (!r) throw new Error(kkL('Önce hesabına giriş yap.', 'Sign in first.')); await kkSureli(r.set({ test: true }, { merge: true }), 20000); BL.not = '📡 ' + kkL('Deneme bildirimi en geç 15–20 dakika içinde gelir. Oyunu kapatabilirsin.', 'The test notification arrives within 15–20 minutes. You can close the game.'); }
  catch (e) { BL.not = '⚠️ ' + blHata(e); }
  finally { BL.mesgul = false; blKartCiz(); }
}

function blKartCiz() {
  const k = $('blKart'); if (!k) return; const a = blAyar(), acik = BL.on || !!kAyar.bil, d = BL.mesgul ? ' disabled' : '';
  const sec = function (id, ik, tr, en) { return '<label class="kch" style="flex-wrap:nowrap"><input type="checkbox" style="flex:none" data-bl="' + id + '"' + (a[id] ? ' checked' : '') + '><span style="min-width:0">' + ik + ' ' + kkL(tr, en) + '</span></label>'; };
  k.innerHTML = '<div class="kch" style="justify-content:space-between"><span>🔔 ' + kkL('Bildirimler', 'Notifications') + '</span><button class="sm' + (acik ? ' g' : '') + '" type="button" data-blb="' + (acik ? 'kapat' : 'ac') + '"' + d + '>' + (BL.mesgul ? kkL('Bekle…', 'Wait…') : acik ? kkL('Kapat', 'Turn off') : kkL('Aç', 'Turn on')) + '</button></div>' +
    '<p class="eff" style="margin:4px 0 0">' + (BL.on ? kkL('Açık. Oyun kapalıyken de telefonuna haber gelir, en çok 15–20 dakika gecikebilir.', 'On. You get notified even when the game is closed, with a delay of up to 15–20 minutes.')
      : kkL('Oyun kapalıyken inşaat, araştırma ya da eğitim bitince ve bir oyuncu sana saldırınca telefonuna haber gelsin. Ücretsizdir, hesabınla giriş yapman gerekir.', 'Get a notification when building, research or training finishes, or a player attacks you, while the game is closed. Free; you need to be signed in.')) + '</p>' +
    (BL.on ? sec('b', '🏗️', 'İnşaat ve araştırma bitince', 'When building or research finishes') + sec('e', '🪖', 'Asker eğitimi bitince', 'When training finishes') + sec('s', '⚔️', 'Oyuncu saldırınca', 'When a player attacks') + sec('g', '🌙', 'Gece sessiz (23.00–08.00); sabah toplu gelir', 'Quiet at night (23:00–08:00); sent together in the morning') +
      '<div class="btns" style="margin-top:8px"><button class="sm g" type="button" data-blb="dene"' + d + '>📡 ' + kkL('Deneme gönder', 'Send a test') + '</button></div>' : '') +
    (BL.not ? '<p class="eff" role="status" style="margin:8px 0 0">' + kkEsc(BL.not) + '</p>' : '');
}
/* açılış: bildirim herhangi bir cihazda açıksa liste bu cihazdan da güncellenir (abonelik yalnız açılan cihazda durur) */
async function blBasla() {
  if (!(kAyar.psh || kAyar.oto || kAyar.son)) return;
  try {
    const r = await blRef(); if (!r) return; const s = await kkSureli(r.get(), 20000), d = s.exists ? s.data() : null;
    if (!d || !d.on) { if (kAyar.psh) { kAyar.psh = 0; kSak(); if (d && d.err) BL.not = '⚠️ ' + d.err; blKartCiz(); } return; }
    kAyar.pshA = { b: d.b !== false, e: d.e !== false, s: d.s !== false, g: d.g !== false }; kSak(); BL.on = true;
    if (kAyar.psh && blDestek() && Notification.permission === 'granted') try { const y = await blAbone(); if (!d.sub || y.endpoint !== d.sub.endpoint) await r.set({ sub: y }, { merge: true }); } catch (e) { }
    await blYaz(); blKartCiz();
  } catch (e) { }
}
function blInit() {
  const eski = $('kBil'), lab = eski && eski.closest('label'); if (lab) lab.style.display = 'none'; // yerini bu kart aldı
  const yer = $('uygKart') || $('ayarc');
  if (yer && !$('blKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'blKart'; yer.after(a);
    a.addEventListener('click', function (e) { const b = e.target.closest('[data-blb]'); if (!b) return; ({ ac: blAc, kapat: blKapat, dene: blDene })[b.dataset.blb](); });
    a.addEventListener('change', function (e) { const i = e.target.closest('[data-bl]'); if (!i) return; blAyar()[i.dataset.bl] = i.checked; kSak(); blYaz(); });
  }
  blKartCiz();
  document.addEventListener('visibilitychange', function () { if (BL.on) blYaz(); });
  setInterval(function () { try { blTik(); } catch (e) { } }, 15000);
  setTimeout(blBasla, 9000);
}
