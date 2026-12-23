/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Arkadaş listesi ve özel mesaj (17.360)
   · Sohbet penceresinin (sohbet.js #skPan) üçüncü sekmesi: 👥 Arkadaşlar. Liste (istekler, arkadaşlar, bekleyenler), oyuncu adıyla
     arama ve seçilen arkadaşla özel konuşma aynı pencerede açılır. Yazı kutusu listede arama, konuşmada mesaj kutusudur.
   · Firestore kk_ark/{a_b} (iki kimlik sıralı): { uy:[a,b], d:'istek'|'ark', f:isteği gönderen, ad:{kimlik:ad}, t, ta, son:{u,t,m|k} }.
     Tek dinleme (uy array-contains) listeyi, istekleri ve son mesajları getirir. Mesajlar kk_ark/{a_b}/m; yalnız konuşma açıkken
     son ARK_TUT (50) tanesi dinlenir, daha eskiler konuşma açılınca silinir. Yalnız o iki oyuncu okuyabilir (kural).
   · Yalnız arkadaşlar özel mesaj yazabilir. Engelleme kk_engel/{uid}.L'de (yalnız sahibi okur): arkadaşlık ve konuşma silinir,
     engellenen yeni istek gönderemez, dünya ve lonca mesajları da gizlenir (kAyar.sus). Engellenene haber verilmez.
   · Çevrim içi bilgisi kk_durum'dan (cevrimici.js), liste açıkken en sık dakikada bir okunur.
   · data-arkn="ekle|yaz|engel" düğmeleri her yerde çalışır: sohbette ada dokununca, haritada oyuncu ve lonca kalesi kartında. */

const ARK_EN = 50, ARK_TUT = 50, ARK_ARA = 1500;
var ark = { L: [], E: {}, uid: '', dinle: null, bas: 0, hata: 0, hazir: 0, sec: null, M: [], mHazir: 0, mDinle: null, ara: null, araL: null, dur: {}, durT: 0, sonG: 0, no: 0 };

function arkGor() { const A = skAyar(); if (!A.arkGor || typeof A.arkGor !== 'object') A.arkGor = {}; return A.arkGor; }
function arkBul(u) { return ark.L.find(function (x) { return x.u === u; }) || null; }
function arkCift(a, b) { return a < b ? [a, b] : [b, a]; }
function arkRef(h, u) { return h.db.collection('kk_ark').doc(arkCift(h.uid, u).join('_')); }
function arkMs(t) { return t && t.toMillis ? t.toMillis() : Date.now(); }
function arkBenAd() { return String((typeof benimAd === 'function' ? benimAd('') : '') || 'Lord').slice(0, 24); }
function arkAd(x) { const d = ark.dur[x.u]; return skAd((d && d.ad) || x.ad); }
function arkYeniMi(x) { return x.d === 'ark' && x.son && x.son.u === x.u && x.son.t > (arkGor()[x.u] || 0); }
function arkOkunmamis() { return ark.L.filter(function (x) { return !ark.E[x.u] && ((x.d === 'istek' && !x.ben) || arkYeniMi(x)); }).length; }
function arkHataYazi(e) {
  return /permission/i.test(String(e && (e.code || e.message))) ? kkL('Bu işlem şu an yapılamıyor.', 'This cannot be done right now.')
    : kkL('Olmadı. Bağlantını kontrol edip yeniden dene.', 'That did not work. Check your connection and try again.');
}

/* ---------- dinleme ---------- */
async function arkBaslat() {
  if (ark.dinle || ark.bas || typeof bulut !== 'function' || document.hidden) return;
  ark.bas = 1;
  try {
    const h = await bulut(); if (!h) return;
    if (ark.uid !== h.uid) { arkSifirla(); ark.uid = h.uid; }
    if (document.hidden) return;
    try { const e = await kkSureli(h.db.collection('kk_engel').doc(h.uid).get(), 12000); ark.E = (e.exists && (e.data() || {}).L) || {}; } catch (e) { }
    if (ark.uid !== h.uid) return;
    ark.dinle = h.db.collection('kk_ark').where('uy', 'array-contains', h.uid).onSnapshot(function (snap) {
      const L = [], once = {}; ark.L.forEach(function (x) { once[x.u] = x; });
      snap.forEach(function (d) {
        const x = d.data({ serverTimestamps: 'estimate' }) || {}, u = (x.uy || []).find(function (k) { return k !== h.uid; }); if (!u) return;
        const s = x.son; // karşı taraftan gelen alanlar beklenmedik biçimdeyse yok sayılır
        L.push({ u: u, ad: String((x.ad || {})[u] || 'Lord').slice(0, 24), d: x.d, ben: x.f === h.uid ? 1 : 0, t: arkMs(x.ta || x.t), son: s && (typeof s.m === 'string' || typeof s.k === 'string') ? { u: s.u, m: s.m, k: s.k, t: arkMs(s.t) } : null });
      });
      ark.L = L; ark.hata = 0;
      if (ark.hazir) L.forEach(function (x) { arkHaber(x, once[x.u]); });
      ark.hazir = 1;
      if (ark.sec && !L.some(function (x) { return x.u === ark.sec && x.d === 'ark'; })) arkKonusmaKapat();
      skCiz();
    }, function () { ark.hata = 1; ark.dinle = null; skCiz(); });
  } catch (e) { ark.hata = 1; }
  finally { ark.bas = 0; skCiz(); }
}
// yeni istek, kabul ya da mesaj gelince (o konuşma ekranda değilse) kısa bildirim
function arkHaber(x, o) {
  if (ark.E[x.u]) return;
  const ad = arkAd(x);
  if (x.d === 'istek') { if (!o && !x.ben) toast('👥 ' + kkL(ad + ' sana arkadaşlık isteği gönderdi', ad + ' sent you a friend request')); return; }
  if (o && o.d === 'istek' && o.ben) toast('👥 ' + kkL(ad + ' isteğini kabul etti', ad + ' accepted your request'));
  if (arkYeniMi(x) && (!o || !o.son || o.son.t < x.son.t) && !(sk.acik && sk.sek === 'o' && ark.sec === x.u)) { const m = skMetin(x.son); if (m) toast('✉️ ' + ad + ': ' + (m.length > 60 ? m.slice(0, 58) + '…' : m)); }
}
function arkDurdur() { if (ark.dinle) { try { ark.dinle(); } catch (e) { } ark.dinle = null; } arkMDurdur(); }
function arkMDurdur() { if (ark.mDinle) { try { ark.mDinle(); } catch (e) { } ark.mDinle = null; } }
function arkSifirla() { arkDurdur(); ark.L = []; ark.E = {}; ark.uid = ''; ark.hazir = 0; ark.sec = null; ark.M = []; ark.ara = null; ark.araL = null; ark.dur = {}; ark.durT = 0; }
// hesap değişti ya da çıkış yapıldı mı (sohbet.js 2 saniyelik çizimden önce)
function arkTik() {
  if (!ark.uid || !window.firebase || !firebase.apps || !firebase.apps.length) return;
  const u = firebase.auth().currentUser; if (u && u.uid === ark.uid) return;
  arkSifirla(); sk.giris = !!u; if (u) arkBaslat();
}
async function arkDurumOku() {
  const U_ = ark.L.filter(function (x) { return x.d === 'ark'; }).map(function (x) { return x.u; }), now = Date.now();
  if (!U_.length || now - ark.durT < 60000) return; ark.durT = now;
  try {
    const h = await bulut(); if (!h) return;
    for (let i = 0; i < U_.length; i += 30) {
      const s = await kkSureli(h.db.collection('kk_durum').where(firebase.firestore.FieldPath.documentId(), 'in', U_.slice(i, i + 30)).get(), 12000);
      s.forEach(function (d) { const x = d.data() || {}; ark.dur[d.id] = { ad: x.ad ? String(x.ad).slice(0, 24) : '', sv: +x.sv || 0, t: x.t && x.t.toMillis ? x.t.toMillis() : 0 }; });
    }
    skCiz();
  } catch (e) { }
}

/* ---------- işlemler ---------- */
async function arkEkle(u, ad) {
  const h = typeof bulut === 'function' ? await bulut().catch(function () { return null; }) : null;
  if (!h) return toast(kkL('Arkadaş eklemek için Ayarlar’dan giriş yap', 'Sign in from Settings to add friends'));
  if (!u || u === h.uid) return;
  if (ark.E[u]) return toast(kkL('Bu oyuncuyu engelledin. Önce engeli kaldır.', 'You blocked this player. Unblock them first.'));
  if (ark.L.filter(function (x) { return x.d === 'ark' || x.ben; }).length >= ARK_EN && !arkBul(u)) return toast(kkL('En çok ' + ARK_EN + ' arkadaşın olabilir', 'You can have up to ' + ARK_EN + ' friends'));
  const FV = firebase.firestore.FieldValue, ref = arkRef(h, u); ad = String(ad || 'Lord').slice(0, 24);
  try {
    const r = await kkSureli(h.db.runTransaction(async function (tx) {
      const d = await tx.get(ref), x = d.exists ? d.data() : null;
      if (x && x.d === 'ark') return 'var';
      if (x && x.f === h.uid) return 'bekliyor';
      if (x) { tx.update(ref, { d: 'ark', ta: FV.serverTimestamp(), ['ad.' + h.uid]: arkBenAd() }); return 'kabul'; }
      const a = {}; a[h.uid] = arkBenAd(); a[u] = ad;
      tx.set(ref, { uy: arkCift(h.uid, u), d: 'istek', f: h.uid, ad: a, t: FV.serverTimestamp() }); return 'istek';
    }), 15000);
    toast('👥 ' + (r === 'var' ? kkL('Zaten arkadaşsınız', 'You are already friends') : r === 'bekliyor' ? kkL('İsteğin zaten bekliyor', 'Your request is already pending')
      : r === 'kabul' ? kkL(ad + ' artık arkadaşın', ad + ' is now your friend') : kkL(ad + ' oyuncusuna istek gönderildi', 'Request sent to ' + ad)));
    if (!ark.dinle) arkBaslat();
  } catch (e) { toast(arkHataYazi(e)); }
}
// arkadaşlığı, isteği ve konuşmayı sil (iki taraftan da kalkar)
async function arkSil(u) {
  const h = await bulut(); if (!h) return;
  const ref = arkRef(h, u);
  for (let i = 0; i < 10; i++) {
    const s = await kkSureli(ref.collection('m').limit(200).get(), 12000); if (!s.size) break;
    const b = h.db.batch(); s.forEach(function (d) { b.delete(d.ref); }); await kkSureli(b.commit(), 12000);
  }
  await kkSureli(ref.delete(), 12000);
  delete arkGor()[u]; skKaydet();
}
async function arkCikar(u, mesaj) { try { await arkSil(u); if (mesaj) toast(mesaj); } catch (e) { toast(arkHataYazi(e)); } }
async function arkEngelDegis(u, ad, ac) {
  const h = typeof bulut === 'function' ? await bulut().catch(function () { return null; }) : null;
  if (!h) return toast(kkL('Engellemek için Ayarlar’dan giriş yap', 'Sign in from Settings to block players'));
  const ref = h.db.collection('kk_engel').doc(h.uid);
  try {
    const d = await kkSureli(ref.get(), 12000), L = Object.assign({}, (d.exists && (d.data() || {}).L) || {});
    if (ac) { if (Object.keys(L).length >= 200 && !L[u]) return toast(kkL('Engel listen dolu', 'Your block list is full')); L[u] = String(ad || 'Lord').slice(0, 24); } else delete L[u];
    await kkSureli(ref.set({ L: L }), 12000); ark.E = L;
    if (typeof tySus === 'function' && !!tySus()[u] !== !!ac) tySusDegis(u, ad);
    if (ac) await arkSil(u);
    toast(ac ? '🚫 ' + kkL(ad + ' engellendi', ad + ' blocked') : kkL('Engel kaldırıldı', 'Unblocked'));
  } catch (e) { toast(arkHataYazi(e)); }
  skCiz();
}
function arkOnay(baslik, yazi, dugme, yap) {
  kkMAc(baslik, '<p class="eff" style="margin:0 0 12px">' + yazi + '</p><div class="btns" style="justify-content:flex-end"><button class="sm g" data-mx="1">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm" data-aok="1">' + dugme + '</button></div>',
    function (e, b) { if (b && b.dataset.aok) { kkMKapat(); yap(); } });
}
function arkEngelSor(u, ad) {
  arkOnay('🚫 ' + kkL(kkEsc(ad) + ' engellensin mi?', 'Block ' + kkEsc(ad) + '?'),
    kkL('Arkadaşlığınız ve özel konuşmanız silinir, sana istek ya da mesaj gönderemez, dünya ve lonca sohbetindeki mesajlarını görmezsin. Engellendiği ona bildirilmez. Kalene saldırmasını önlemez.',
      'Your friendship and private chat are deleted, they cannot send you requests or messages, and you will not see their world and guild messages. They are not told. This does not stop attacks on your castle.'),
    '🚫 ' + kkL('Engelle', 'Block'), function () { arkEngelDegis(u, ad, true); });
}
function arkEngelPencere() {
  const ids = Object.keys(ark.E);
  kkMAc('🚫 ' + kkL('Engellenenler', 'Blocked players'), ids.length ? ids.map(function (u) { return '<div class="tyr"><span>' + kkEsc(skAd(ark.E[u])) + '</span><button class="sm g" data-aek="' + kkEsc(u) + '">' + kkL('Engeli kaldır', 'Unblock') + '</button></div>'; }).join('')
    : '<p class="eff">' + kkL('Engellediğin kimse yok.', 'You have not blocked anyone.') + '</p>',
    async function (e, b) { if (b && b.dataset.aek) { b.disabled = true; await arkEngelDegis(b.dataset.aek, ark.E[b.dataset.aek], false); arkEngelPencere(); } });
}
function arkKisiMenu(u) {
  const x = arkBul(u); if (!x) return; const ad = arkAd(x), yer = typeof kkYerOf === 'function' ? kkYerOf(u) : null;
  kkMAc('👥 ' + kkEsc(ad), '<div class="btns wrapb">' + (yer ? '<button class="sm g" data-akx="yer">📍 ' + kkL('Haritada göster', 'Show on map') + '</button>' : '') +
    '<button class="sm g" data-akx="sil">👋 ' + kkL('Arkadaşlıktan çıkar', 'Remove friend') + '</button><button class="sm g" data-akx="eng">🚫 ' + kkL('Engelle', 'Block') + '</button></div>',
    function (e, b) {
      const k = b && b.dataset.akx; if (!k) return; kkMKapat();
      if (k === 'yer') kkKoordGit(yer[0], yer[1]);
      else if (k === 'eng') arkEngelSor(u, ad);
      else arkOnay('👋 ' + kkL('Arkadaşlıktan çıkar', 'Remove friend'), kkL('<b>' + kkEsc(ad) + '</b> listenden çıkar ve özel konuşmanız iki taraftan da silinir.', '<b>' + kkEsc(ad) + '</b> leaves your list and your private chat is deleted for both of you.'), kkL('Çıkar', 'Remove'), function () { arkCikar(u, kkL(ad + ' listenden çıktı', ad + ' removed')); });
    });
}

/* ---------- konuşma ---------- */
async function arkKonusmaAc(u) {
  const x = arkBul(u); if (!x || x.d !== 'ark') return;
  arkMDurdur(); ark.sec = u; ark.M = []; ark.mHazir = 0; ark.ara = null; const no = ++ark.no;
  const i = document.querySelector('#skPan input'); if (i) { i.value = sk.taslak || ''; sk.taslak = ''; }
  skUyar(''); skPanCiz(true, true);
  try {
    const h = await bulut(); if (!h || no !== ark.no) return;
    const kol = arkRef(h, u).collection('m'); let ilk = 1;
    ark.mDinle = kol.orderBy('t', 'desc').limit(ARK_TUT).onSnapshot(function (snap) {
      if (no !== ark.no) return;
      const L = []; snap.forEach(function (d) { const m = d.data({ serverTimestamps: 'estimate' }) || {}; if (typeof m.m !== 'string' && !(typeof TY_HM !== 'undefined' && TY_HM[m.k])) return; L.push({ id: d.id, m: m.m, k: m.k, t: arkMs(m.t), ben: m.u === h.uid ? 1 : 0 }); });
      L.sort(function (a, b) { return a.t - b.t; }); ark.M = L; ark.mHazir = 1;
      if (ilk && snap.size === ARK_TUT) kol.orderBy('t', 'desc').startAfter(snap.docs[snap.size - 1]).limit(100).get().then(function (s) { s.forEach(function (d) { d.ref.delete().catch(function () { }); }); }).catch(function () { });
      ilk = 0; skCiz();
    }, function () { if (no === ark.no) { ark.mDinle = null; ark.mHazir = -1; skCiz(); } });
  } catch (e) { ark.mHazir = -1; skCiz(); }
}
function arkKonusmaKapat() {
  arkMDurdur(); ark.no++; ark.sec = null; ark.M = [];
  if (sk.sek === 'o') { const i = document.querySelector('#skPan input'); if (i) i.value = ''; skUyar(''); skPanCiz(true); }
}
async function arkGonder(o) {
  const u = ark.sec, now = Date.now(); if (!u) return '';
  if (now - ark.sonG < ARK_ARA) return kkL('Biraz bekle, sonra yeni mesaj gönderebilirsin.', 'Wait a moment before sending another message.');
  if (o.m) { const kt = typeof skKotu === 'function' ? skKotu(o.m) : ''; if (kt) return skUyari(kt); }
  ark.sonG = now;
  try {
    const h = await bulut(); if (!h) throw new Error('giris');
    const ref = arkRef(h, u), d = { u: h.uid, t: firebase.firestore.FieldValue.serverTimestamp() }; if (o.m) d.m = o.m; else d.k = o.k;
    const b = h.db.batch(); b.set(ref.collection('m').doc(), d); b.update(ref, { son: d });
    await kkSureli(b.commit(), 15000); return '';
  } catch (e) { ark.sonG = 0; return kkL('Mesaj gönderilemedi. Bağlantını kontrol et.', 'Message could not be sent. Check your connection.'); }
}
function arkOkundu() {
  if (!ark.sec || document.hidden) return; const x = arkBul(ark.sec); if (!x || !arkYeniMi(x)) return;
  arkGor()[x.u] = x.son.t; skKaydet();
}

/* ---------- arama ---------- */
async function arkAra(q) {
  q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!q) { ark.ara = null; skPanCiz(true); return; }
  ark.ara = q; ark.araL = null; skPanCiz(true);
  try {
    const h = await bulut(); if (!h) { ark.araL = []; return skPanCiz(true); }
    const V = {}, B = {}; // ad sorgusu büyük/küçük harfe duyarlı: yazıldığı gibi, baş harfi büyük ve küçük hâli denenir
    [q, q.charAt(0).toLocaleUpperCase('tr') + q.slice(1), q.toLocaleLowerCase('tr'), q.toLocaleLowerCase('tr').replace(/(^|\s)(\S)/g, function (t, a, b) { return a + b.toLocaleUpperCase('tr'); })].forEach(function (x) { V[x] = 1; });
    const S_ = await Promise.all(Object.keys(V).map(function (v) { return kkSureli(h.db.collection('kingdoms').orderBy('ad').startAt(v).endAt(v + '\uf8ff').limit(15).get(), 12000); }));
    S_.forEach(function (s) { s.forEach(function (d) { const x = d.data() || {}; if (d.id !== h.uid) B[d.id] = { u: d.id, ad: skAd(x.ad), sv: +x.sv || 1, arma: x.arma || '', t: +x.t || 0 }; }); });
    if (ark.ara !== q) return;
    ark.araL = Object.keys(B).map(function (k) { return B[k]; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 20);
  } catch (e) { if (ark.ara === q) ark.araL = 'hata'; }
  skPanCiz(true);
}

/* ---------- görünüm ---------- */
function arkEtiket(u, ad) { // oyuncuyla ilişkiye göre düğme
  if (!u || u === ark.uid) return '';
  const x = arkBul(u), a = ' data-u="' + kkEsc(u) + '" data-ad="' + kkEsc(ad) + '"';
  if (ark.E[u]) return '';
  if (x && x.d === 'ark') return '<button type="button" class="sm g" data-arkn="yaz"' + a + '>✉️ ' + kkL('Mesaj', 'Message') + '</button>';
  if (x && x.ben) return '<button type="button" class="sm g" disabled>⏳ ' + kkL('İstek gitti', 'Requested') + '</button>';
  return '<button type="button" class="sm g" data-arkn="ekle"' + a + '>👥 ' + (x ? kkL('Kabul et', 'Accept') : kkL('Arkadaş ekle', 'Add friend')) + '</button>';
}
function arkSatir(u, ust, alt, dugme, ek) { return '<div class="arkR' + (ek || '') + '"' + (u ? ' data-arkk="' + kkEsc(u) + '" role="button" tabindex="0"' : '') + '><span class="arkO"><b>' + ust + '</b><small>' + alt + '</small></span>' + (dugme || '') + '</div>'; }
function arkCevrim(u) { const d = ark.dur[u]; return d && d.t && typeof loncaSonHtml === 'function' ? loncaSonHtml(d.t) : ''; }
function arkListeHtml() {
  if (sk.giris === false) return '<p class="skBos">' + kkL('Arkadaş eklemek ve özel mesaj yazmak için Ayarlar’dan giriş yap.', 'Sign in from Settings to add friends and send private messages.') + '</p>';
  if (ark.sec) {
    if (ark.mHazir < 0) return '<p class="skBos">' + kkL('Konuşma açılamadı. Biraz sonra yeniden dene.', 'The chat could not be opened. Try again shortly.') + '</p>';
    if (!ark.M.length) return '<p class="skBos">' + (ark.mHazir ? kkL('Henüz mesaj yok. Bu konuşmayı öteki oyuncular göremez.', 'No messages yet. Other players cannot see this chat.') : kkL('Yükleniyor…', 'Loading…')) + '</p>';
    return ark.M.map(function (x) {
      const m = skMetin(x); if (!m) return '<div class="skM gz">🚩 ' + kkL('Bir mesaj uygun olmayan söz içerdiği için gösterilmedi', 'A message was hidden for inappropriate language') + '</div>';
      return '<div class="arkB' + (x.ben ? ' ben' : '') + '">' + (typeof kkKoordLink === 'function' ? kkKoordLink(kkEsc(m)) : kkEsc(m)) + '<small>' + arkZaman(x.t) + '</small></div>';
    }).join('');
  }
  if (ark.ara) {
    let s = '<button type="button" class="arkGr" data-arkg="1">‹ ' + kkL('Arkadaşlar', 'Friends') + '</button><h4>' + kkL('“' + kkEsc(ark.ara) + '” için sonuçlar', 'Results for “' + kkEsc(ark.ara) + '”') + '</h4>';
    if (ark.araL === null) return s + '<p class="arkN">' + kkL('Aranıyor…', 'Searching…') + '</p>';
    if (ark.araL === 'hata') return s + '<p class="arkN">' + kkL('Arama yapılamadı. Biraz sonra yeniden dene.', 'Search failed. Try again shortly.') + '</p>';
    if (!ark.araL.length) return s + '<p class="arkN">' + kkL('Bu adla başlayan oyuncu yok. Adın ilk harflerini oyunda göründüğü gibi yaz.', 'No player’s name starts with this. Type the first letters as shown in the game.') + '</p>';
    return s + ark.araL.map(function (x) { return arkSatir('', (typeof kkArma === 'function' ? kkArma(x.arma) : '') + kkEsc(x.ad), kkL('Ana bina Sv ', 'Town hall Lv ') + x.sv, ark.E[x.u] ? '<small>🚫</small>' : arkEtiket(x.u, x.ad)); }).join('');
  }
  if (ark.hata && !ark.L.length) return '<p class="arkN">' + kkL('Arkadaş listesi şu an açılamadı. Biraz sonra yeniden dene.', 'Your friend list could not be opened right now. Try again shortly.') + '</p>';
  if (!ark.hazir) return '<p class="arkN">' + kkL('Yükleniyor…', 'Loading…') + '</p>';
  const G = ark.L.filter(function (x) { return !ark.E[x.u]; }), gel = G.filter(function (x) { return x.d === 'istek' && !x.ben; }), git = G.filter(function (x) { return x.d === 'istek' && x.ben; });
  const F = G.filter(function (x) { return x.d === 'ark'; }).sort(function (a, b) { return ((b.son && b.son.t) || b.t) - ((a.son && a.son.t) || a.t); });
  let s = '';
  if (gel.length) s += '<h4>' + kkL('Gelen istekler', 'Requests') + '</h4>' + gel.map(function (x) { const u = kkEsc(x.u), ad = arkAd(x); return arkSatir('', kkEsc(ad), kkL('arkadaş olmak istiyor', 'wants to be friends'), '<span class="arkBt"><button type="button" class="sm" data-arkn="ekle" data-u="' + u + '" data-ad="' + kkEsc(ad) + '">' + kkL('Kabul', 'Accept') + '</button><button type="button" class="sm g" data-arkr="' + u + '">' + kkL('Reddet', 'Decline') + '</button><button type="button" class="sm g" data-arkn="engel" data-u="' + u + '" data-ad="' + kkEsc(ad) + '" aria-label="' + kkL('Engelle', 'Block') + '">🚫</button></span>'); }).join('');
  s += '<h4>' + kkL('Arkadaşlar', 'Friends') + ' ' + F.length + '/' + ARK_EN + '</h4>';
  if (!F.length) s += '<p class="arkN">' + kkL('Henüz arkadaşın yok. Aşağıya oyuncu adını yazıp ara; ya da sohbette bir ada, haritada bir oyuncu kalesine dokunup “Arkadaş ekle”ye bas.', 'No friends yet. Type a player’s name below to search, or tap a name in chat or a player’s castle on the map and press “Add friend”.') + '</p>';
  s += F.map(function (x) { const m = x.son ? skMetin(x.son) : ''; return arkSatir(x.u, kkEsc(arkAd(x)) + ' ' + arkCevrim(x.u), m ? (x.son.u === x.u ? '' : kkL('Sen: ', 'You: ')) + kkEsc(m) : kkL('Yazmak için dokun', 'Tap to write'), arkYeniMi(x) ? '<i class="arkY"></i>' : '', arkYeniMi(x) ? ' yeni' : ''); }).join('');
  if (git.length) s += '<h4>' + kkL('Cevap beklenenler', 'Waiting for a reply') + '</h4>' + git.map(function (x) { return arkSatir('', kkEsc(arkAd(x)), kkL('istek gönderildi', 'request sent'), '<button type="button" class="sm g" data-arkr="' + kkEsc(x.u) + '">' + kkL('Geri al', 'Cancel') + '</button>'); }).join('');
  const ne = Object.keys(ark.E).length; if (ne) s += '<button type="button" class="arkGr" data-arke="1">🚫 ' + kkL('Engellenenler', 'Blocked players') + ' (' + ne + ')</button>';
  return s;
}
function arkZaman(t) { const d = new Date(t); return (d.toDateString() === new Date().toDateString() ? '' : d.toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }) + ' ') + skSaat(t); }
function arkBaslikHtml() {
  const x = sk.sek === 'o' && ark.sec && arkBul(ark.sec); if (!x) return '';
  return '<button type="button" data-arkg="1" aria-label="' + kkL('Arkadaşlara dön', 'Back to friends') + '">‹</button><span><b>' + kkEsc(arkAd(x)) + '</b> ' + arkCevrim(x.u) + '</span><button type="button" data-arkm="1" aria-label="' + kkL('Seçenekler', 'Options') + '">⋯</button>';
}
// sohbet.js pencere tıklamaları buraya da gelir; işlendiyse true
function arkTikla(b) {
  if (b.dataset.arkk) { arkKonusmaAc(b.dataset.arkk); return true; }
  if (b.dataset.arkg) { if (ark.sec) arkKonusmaKapat(); else { ark.ara = null; const i = document.querySelector('#skPan input'); if (i) i.value = ''; skPanCiz(true); } return true; }
  if (b.dataset.arkm) { arkKisiMenu(ark.sec); return true; }
  if (b.dataset.arke) { arkEngelPencere(); return true; }
  if (b.dataset.arkr) { b.disabled = true; arkCikar(b.dataset.arkr, ''); return true; }
  return false;
}
// sohbet şeridi için okunmamış son özel mesaj ya da istek
function arkSeritSon() {
  let s = null; ark.L.forEach(function (x) { if (ark.E[x.u] || !arkYeniMi(x) || !skMetin(x.son)) return; if (!s || x.son.t > s.t) s = { t: x.son.t, ad: arkAd(x), m: skMetin(x.son) }; });
  return s;
}
function arkYaz(u) { // bir arkadaşla konuşmayı doğrudan aç
  skAc('o'); arkKonusmaAc(u);
}

function arkInit() {
  if (window._arkOk) return; window._arkOk = 1;
  const P = '#skPan', st = document.createElement('style');
  st.textContent =
    P + ' .skA{display:flex;align-items:center;gap:8px;padding:2px 10px 6px;border-bottom:1px solid rgba(217,178,92,.25)}' + P + ' .skA:empty{display:none}' +
    P + ' .skA span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14.5px}' + P + ' .skA b{color:#f5d27a}' +
    P + ' .skA button{width:36px!important;height:34px;border:0!important;border-radius:10px!important;background:rgba(255,255,255,.1)!important;color:#f6ead0!important;font-size:19px;line-height:1;padding:0!important}' +
    P + ' .skL.ust>:first-child{margin-top:0}' +
    P + ' h4{margin:6px 0 0;font-size:12px;font-weight:700;color:#cdbb92}' +
    P + ' .arkR{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.06);flex:none}' + P + ' .arkR[data-arkk]{cursor:pointer}' +
    P + ' .arkR.yeni{background:rgba(230,194,98,.18)}' + P + ' .arkO{flex:1;min-width:0}' +
    P + ' .arkO b{display:block;font-size:14px;color:#f5d27a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + P + ' .arkO>small{display:block;font-size:12.5px;color:#cdbb92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    P + ' .arkO b small,' + P + ' .skA span small{font-size:11.5px;font-weight:600;color:#b9e0a5!important}' + P + ' .arkR.yeni .arkO>small{color:#f6ead0;font-weight:700}' +
    P + ' .arkY{width:10px;height:10px;border-radius:50%;background:#d8392f;flex:none}' + P + ' .arkBt{display:flex;gap:6px;flex:none}' +
    P + ' .arkR button{flex:none;font-size:12.5px;font-weight:700;padding:7px 10px!important;border-radius:10px!important;border:0!important;background:linear-gradient(#e6c262,#b98a2c)!important;color:#2a1b08!important}' +
    P + ' .arkR button.g{background:rgba(255,255,255,.12)!important;color:#f6ead0!important}' + P + ' .arkR button:disabled{opacity:.55}' +
    P + ' .arkN{margin:2px 0;color:#cdbb92;font-size:13px;line-height:1.45}' +
    P + ' .arkGr{align-self:flex-start;border:0!important;background:none!important;color:#f5d27a!important;font-size:13px;font-weight:700;padding:6px 0!important}' +
    P + ' .arkB{align-self:flex-start;max-width:82%;padding:6px 10px;border-radius:12px 12px 12px 4px;background:rgba(255,255,255,.1);font-size:14px;line-height:1.38;word-break:break-word;flex:none}' +
    P + ' .arkB.ben{align-self:flex-end;border-radius:12px 12px 4px 12px;background:rgba(110,170,95,.32)}' + P + ' .arkB small{color:#cdbb92;font-size:11px;margin-left:8px;white-space:nowrap}' +
    '#skSerit b.o{color:#9be39b}#kmselBig .arkK{padding:3px 9px;min-height:28px;line-height:1.3;font-size:12.5px;margin:2px 0 2px 4px;white-space:nowrap}';
  document.head.appendChild(st);
  // kendi penceresi dışındaki düğmeler (harita kartı, mesaj menüsü)
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-arkn]') : null; if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation(); const n = b.dataset.arkn, u = b.dataset.u, ad = b.dataset.ad;
    if (b.closest('#kkM')) kkMKapat();
    if (n === 'yaz') return arkYaz(u);
    if (n === 'engel') return arkEngelSor(u, ad);
    b.disabled = true; arkEkle(u, ad).then(function () { b.disabled = false; try { const el = $('kmselBig'); if (el) el._h = ''; } catch (x) { } skCiz(); });
  }, true);
  // oyuncu/lonca kalesi kartları (oyuncuharita.js, loncaharita.js) bu çağrıdan sonra yüklenir: sarmal en dışta kalsın diye yükleme bitince
  const kart = function () {
    if (typeof w2Card !== 'function') return;
    const eski = w2Card;
    w2Card = function () {
      const h = eski.apply(this, arguments);
      try {
        const k = window.selKind, u = k === 'oyn' ? window.selOyn : k === 'uye' ? window.selUye : ''; if (!u || typeof h !== 'string' || !ark.uid) return h;
        const kay = k === 'oyn' ? (window._oyhC().L.find(function (x) { return x.id === u; }) || {}) : ((window._lhrC().uy || {})[u] || {});
        // kartın ilk satırının (oyuncu · çevrim içi) sonuna küçük düğme; alttaki savaş düğmeleri dar ekranda sığsın
        const d = arkEtiket(u, skAd(kay.ad)), at = h.indexOf('<br>'); if (!d || at < 0) return h;
        return h.slice(0, at) + ' ' + d.replace('class="sm g"', 'class="mini arkK"') + h.slice(at);
      } catch (e) { return h; }
    };
  };
  if (document.readyState === 'complete') kart(); else window.addEventListener('load', kart);
}
