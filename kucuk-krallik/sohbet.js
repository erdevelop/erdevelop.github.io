/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sohbet şeridi ve penceresi (17.153)
   Erdal serbest yazıyı yasaklı kelime süzgeciyle geri istedi; yerleşim için "A: Alt sohbet şeridi"ni seçti.
   · Ana ekranda (html.hudOn body.kkEv) haber şeridinin hemen üstünde, iki düğme sütununun arasında ince bir şerit (#skSerit):
     son mesaj tek satırda, okunmamış sayısı rozetle. hudbil.js bildirim yığını şeridin üstünden başlar (skYer).
   · Dokununca yarım ekran pencere (#skPan): 🌍 Dünya ve 🛡️ Lonca sekmeleri, hazır mesaj çipleri, yazı kutusu.
   · Dünya sohbeti Firestore kk_sohbet koleksiyonunda: her mesaj ayrı belge { u, ad, m | k, t (sunucu saati) }. Son 40 mesaj
     onSnapshot ile dinlenir (sayfa gizlenince dinleme durur). Kural: herkes yalnız kendi adına, en çok 140 harf yazar; kural
     snippet'i PR açıklamasında, Firebase konsoluna elle eklenir.
   · 17.319: lonca sohbeti gibi her oyuncunun yalnız son SK_TUT (6) dünya mesajı tutulur; mesaj gönderince oyuncunun eskileri
     Firestore'dan silinir (skEskiSil, kural sahibine delete izni veriyordu, yeni kural yok). Bileşik dizin gerekmesin diye
     yalnız u == uid sorgulanır, sıralama istemcide yapılır.
   · Lonca sekmesi topluluk.js'teki lonca akışını kullanır (tyYaziGonder, tyMesajGonder, tyBildir, tySus).
   · Süzgeç suzgec.js skKotu: gönderirken engeller, gösterirken de süzer (kurcalanmış istemciden geleni gizler).
   · 17.360: üçüncü sekme 👥 Arkadaşlar (sek 'o') arkadas.js'te: liste, arama ve özel mesaj. Yazı kutusu listede arama olur;
     Dünya/Lonca kutusuna yazılmış metin (ör. paylaşılan koordinat) sk.taslak'ta bekler, konuşma açılınca geri gelir.
   · Susturma ortak (kAyar.sus), dünya sohbetinde bildirilen mesaj bu cihazda gizlenir (kAyar.skBld). */

const SK_ARA = 5000, SK_N = 40, SK_TUT = 6; // 17.319: lonca gibi her oyuncunun son 6 dünya mesajı tutulur
const SK_CIP = ['selam', 'tesekkur', 'yardim', 'hazir', 'iyiaksam', 'gunaydin'];
var sk = { L: [], dinle: null, giris: null, hata: 0, sonG: 0, son: [], sek: 'd', acik: 0, _bas: 0 };

function skAyar() { try { return kAyar; } catch (e) { return {}; } }
function skKaydet() { try { kSak(); } catch (e) { } }
function skAd(ad) { ad = String(ad || 'Lord').slice(0, 24); return typeof skKotu === 'function' && skKotu(ad) ? 'Lord' : ad; }
function skSaat(t) { try { return new Date(t).toLocaleTimeString(kkL('tr-TR', 'en-GB'), { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function skMetin(x) {
  if (x.m != null) { const m = String(x.m).slice(0, 140); return typeof skKotu === 'function' && skKotu(m) ? '' : m; }
  return typeof tyHazirMetin === 'function' ? tyHazirMetin(x.k) : '';
}

/* ---------- dünya sohbeti: Firestore ---------- */
async function skBaslat() {
  if (sk.dinle || sk._bas || typeof bulut !== 'function') return;
  sk._bas = 1;
  try {
    const h = await bulut(); if (!h) { sk.giris = false; return; }
    sk.giris = true; sk.uid = h.uid;
    if (document.hidden) return;
    sk.dinle = h.db.collection('kk_sohbet').orderBy('t', 'desc').limit(SK_N).onSnapshot(function (snap) {
      const L = [];
      snap.forEach(function (d) {
        const x = d.data({ serverTimestamps: 'estimate' }) || {}, t = x.t && x.t.toMillis ? x.t.toMillis() : Date.now();
        if (typeof x.m !== 'string' && !(typeof TY_HM !== 'undefined' && TY_HM[x.k])) return;
        const ar = snAdAyir(x.ad); L.push({ id: d.id, u: String(x.u || ''), ad: skAd(ar.ad), rz: ar.rz, m: typeof x.m === 'string' ? x.m : null, k: x.k, r: typeof x.r === 'string' && x.r.length <= 3000 ? x.r : undefined, t: t, ben: x.u === h.uid ? 1 : 0 });
      });
      L.sort(function (a, b) { return a.t - b.t; }); sk.L = L; sk.hata = 0; skCiz();
    }, function () { sk.hata = 1; sk.dinle = null; skCiz(); });
  } catch (e) { sk.hata = 1; }
  finally { sk._bas = 0; skCiz(); }
}
function skDurdur() { if (sk.dinle) { try { sk.dinle(); } catch (e) { } sk.dinle = null; } }
function skDunyaGorunur(x) {
  const A = skAyar(), M = (typeof tySus === 'function' ? tySus() : {}), B = A.skBld || [];
  return x.ben || (!M[x.u] && B.indexOf(x.id) < 0);
}
async function skDunyaGonder(o) {
  const now = Date.now();
  if (now - sk.sonG < SK_ARA) return kkL('Biraz bekle, sonra yeni mesaj gönderebilirsin.', 'Wait a moment before sending another message.');
  if (o.m) {
    const kt = typeof skKotu === 'function' ? skKotu(o.m) : ''; if (kt) return skUyari(kt);
    if (sk.son.filter(function (m) { return m === o.m; }).length >= 2) return kkL('Aynı mesajı tekrar tekrar gönderme.', 'Do not send the same message over and over.');
  }
  const h = typeof bulut === 'function' ? await bulut() : null;
  if (!h) return kkL('Dünya sohbetine yazmak için Ayarlar’dan giriş yap.', 'Sign in from Settings to write in world chat.');
  sk.sonG = now; if (o.m) { sk.son.push(o.m); if (sk.son.length > 5) sk.son.shift(); }
  const d = { u: h.uid, ad: snAdYaz((typeof benimAd === 'function' ? benimAd('') : '') || 'Lord'), t: firebase.firestore.FieldValue.serverTimestamp() };
  if (o.m) d.m = o.m; else d.k = o.k;
  if (o.m && typeof o.r === 'string' && o.r.length <= 3000) d.r = o.r; // 17.311: paylaşılan savaş raporu
  try { await h.db.collection('kk_sohbet').add(d); if (!sk.dinle) skBaslat(); skEskiSil(h); }
  catch (e) { sk.sonG = 0; return kkL('Mesaj gönderilemedi. Bağlantını kontrol et.', 'Message could not be sent. Check your connection.'); }
  return '';
}

/* 17.319: oyuncunun son SK_TUT mesajı dışındaki dünya mesajlarını sil (lonca gibi) */
function skEskiSil(h) {
  try {
    h.db.collection('kk_sohbet').where('u', '==', h.uid).get().then(function (snap) {
      const L = snap.docs.map(function (dc) { const t = dc.get('t'); return { r: dc.ref, t: t && t.toMillis ? t.toMillis() : Date.now() }; });
      L.sort(function (a, b) { return b.t - a.t; });
      L.slice(SK_TUT).forEach(function (x) { x.r.delete().catch(function () {}); });
    }).catch(function () {});
  } catch (e) {}
}

/* ---------- okunmamış ---------- */
function skLoncaL() {
  if (typeof ty !== 'function' || typeof tyKod !== 'function' || !tyKod()) return [];
  return (ty().akis || []).filter(typeof tyGorunur === 'function' ? tyGorunur : function () { return true; });
}
function skOkunmamis() {
  const A = skAyar(), gd = A.skGor || 0, T = typeof ty === 'function' ? ty() : {}, gl = T.gor || 0;
  const d = sk.L.filter(function (x) { return !x.ben && x.t > gd && skDunyaGorunur(x) && skMetin(x); }).length;
  const l = skLoncaL().filter(function (x) { return !x.ben && x.t > gl; }).length;
  const o = typeof arkOkunmamis === 'function' ? arkOkunmamis() : 0;
  return { d: d, l: l, o: o, n: d + l + o };
}
function skOkundu() {
  if (!sk.acik) return;
  if (sk.sek === 'd') { const t = sk.L.length ? sk.L[sk.L.length - 1].t : 0, A = skAyar(); if (t > (A.skGor || 0)) { A.skGor = t; skKaydet(); } }
  else if (sk.sek === 'o') arkOkundu();
  else if (typeof ty === 'function') { const T = ty(); T.gor = Date.now(); }
}

/* ---------- şerit ---------- */
function skSeritHtml() {
  const D = sk.L.filter(skDunyaGorunur).filter(skMetin), L = skLoncaL().filter(function (x) { return typeof tyMetin === 'function' ? tyMetin(x) : 1; });
  const sd = D[D.length - 1], sl = L[L.length - 1];
  let x = null, lon = 0;
  if (sd && (!sl || sd.t >= sl.t)) x = sd; else if (sl) { x = sl; lon = 1; }
  const so = typeof arkSeritSon === 'function' ? arkSeritSon() : null, o = skOkunmamis(); // okunmamış özel mesaj öne geçer
  const metin = so ? '<b class="o">✉️ ' + kkEsc(so.ad) + ':</b> ' + kkEsc(so.m) : x ? '<b' + (lon ? ' class="l"' : '') + '>' + (lon ? kkL('[Lonca] ', '[Guild] ') : '') + kkEsc(x.ben ? kkL('Sen', 'You') : x.ad) + ':</b> ' + kkEsc(lon ? tyMetin(x) : skMetin(x))
    : '<span class="sb">' + kkL('Sohbet · dünyaya ve loncana yaz', 'Chat · talk to the world and your guild') + '</span>';
  return '<span class="si">💬</span><span class="st">' + metin + '</span>' + (o.n ? '<span class="sn">' + (o.n > 99 ? '99+' : o.n) + '</span>' : '') + '<span class="so">▴</span>';
}
// hudbil.js hbilCiz çağırır: şeridi tabana yerleştirir, bildirim yığını için yeni tabanı döner
function skYer(on, y) {
  const el = document.getElementById('skSerit'); if (!el) return y;
  const gor = on && !sk.acik && !document.documentElement.classList.contains('hudMkAc');
  if (el.classList.contains('on') !== gor) el.classList.toggle('on', gor);
  if (!gor) return y;
  const b = y + 'px'; if (el.style.bottom !== b) el.style.bottom = b;
  return y + (el.offsetHeight || 30) + 6;
}

/* ---------- pencere ---------- */
function skListeHtml() {
  if (sk.sek === 'o') return arkListeHtml();
  if (sk.sek === 'l') {
    if (typeof tyKod !== 'function' || !tyKod()) return '<p class="skBos">' + kkL('Loncaya katılınca loncandakilerle burada konuşursun. Lonca düğmesinden bir loncaya katılabilir ya da kendi loncanı kurabilirsin.', 'Join a guild to chat with its members here. Use the Guild button to join or found one.') + '</p>';
    const L = skLoncaL().slice(-SK_N); sk.gL = L;
    if (!L.length) return '<p class="skBos">' + kkL('Henüz mesaj yok. İlk selamı sen ver!', 'No messages yet. Say hello first!') + '</p>';
    return L.map(function (x, i) { const mt = tyMetin(x); if (!mt) return '<div class="skM gz">🚩 ' + kkL('Bir mesaj uygun olmayan söz içerdiği için gösterilmedi', 'A message was hidden for inappropriate language') + '</div>'; const rk = skRapKart(x, i); if (rk) return '<div class="skM skRm' + (x.ben ? ' ben' : '') + '"><b' + (x.ben || !x.u ? '' : ' data-skm="' + i + '"') + '>' + kkEsc(x.ben ? kkL('Sen', 'You') : x.ad) + '</b><small>' + skSaat(x.t) + '</small>' + rk + '</div>'; return '<div class="skM' + (x.ben ? ' ben' : '') + '"' + (x.ben || !x.u ? '' : ' data-skm="' + i + '"') + '><b>' + kkEsc(x.ben ? kkL('Sen', 'You') : x.ad) + '</b> ' + (typeof kkKoordLink === 'function' ? kkKoordLink(kkEsc(mt)) : kkEsc(mt)) + '<small>' + skSaat(x.t) + '</small></div>'; }).join('');
  }
  if (sk.giris === false) return '<p class="skBos">' + kkL('Dünya sohbeti için giriş yapman gerekir. Ayarlar’dan Google hesabınla giriş yapınca bütün oyuncularla konuşabilirsin.', 'Sign in to use world chat. Sign in with Google from Settings to talk with every player.') + '</p>';
  if (sk.hata && !sk.L.length) return '<p class="skBos">' + kkL('Dünya sohbeti şu an açılamadı. Biraz sonra yeniden dene.', 'World chat could not be opened right now. Try again shortly.') + '</p>';
  const L = sk.L.filter(skDunyaGorunur); sk.gD = L;
  if (!L.length) return '<p class="skBos">' + (sk.dinle ? kkL('Henüz mesaj yok. İlk selamı sen ver!', 'No messages yet. Say hello first!') : kkL('Yükleniyor…', 'Loading…')) + '</p>';
  return L.map(function (x, i) { const mt = skMetin(x); if (!mt) return '<div class="skM gz">🚩 ' + kkL('Bir mesaj uygun olmayan söz içerdiği için gösterilmedi', 'A message was hidden for inappropriate language') + '</div>'; const rk = skRapKart(x, i); if (rk) return '<div class="skM skRm' + (x.ben ? ' ben' : '') + '"><b' + (x.ben ? '' : ' data-skm="' + i + '"') + '>' + kkEsc(x.ben ? kkL('Sen', 'You') : x.ad) + (x.rz ? '<span class="skRz">' + x.rz + '</span>' : '') + '</b><small>' + skSaat(x.t) + '</small>' + rk + '</div>'; return '<div class="skM' + (x.ben ? ' ben' : '') + '"' + (x.ben ? '' : ' data-skm="' + i + '"') + '><b>' + kkEsc(x.ben ? kkL('Sen', 'You') : x.ad) + (x.rz ? '<span class="skRz">' + x.rz + '</span>' : '') + '</b> ' + (typeof kkKoordLink === 'function' ? kkKoordLink(kkEsc(mt)) : kkEsc(mt)) + '<small>' + skSaat(x.t) + '</small></div>'; }).join('');
}
// 17.311: paylaşılan savaş raporu sohbette kart olarak (rapaylas.js)
function skRapKart(x, i) { return x && x.r && typeof kkRapSohbetKart === 'function' ? kkRapSohbetKart(x, i) : ''; }
function skCipHtml() {
  if (typeof TY_HM === 'undefined' || (sk.sek === 'o' && !ark.sec)) return '';
  return SK_CIP.filter(function (k) { return TY_HM[k]; }).map(function (k) { return '<button type="button" data-skc="' + k + '">' + kkEsc(tyHazirMetin(k)) + '</button>'; }).join('') +
    (sk.sek === 'l' && typeof tyHazirPencere === 'function' ? '<button type="button" data-skh="1">' + kkL('Daha fazla…', 'More…') + '</button>' : '');
}
function skPanKur() {
  if (document.getElementById('skPan')) return;
  const p = document.createElement('div'); p.id = 'skPerde'; p.className = 'hide'; document.body.appendChild(p);
  const m = document.createElement('div'); m.id = 'skPan'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = '<div class="skTab"><button type="button" data-sks="d"></button><button type="button" data-sks="l"></button><button type="button" data-sks="o"></button><button type="button" class="skX" data-skx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
    '<div class="skA"></div><div class="skL"></div><div class="skC"></div><div class="skU hide"></div>' +
    '<form class="skG" autocomplete="off"><input type="text" maxlength="140" enterkeyhint="send" aria-label="' + kkL('Mesaj', 'Message') + '"><button type="submit" aria-label="' + kkL('Gönder', 'Send') + '">➤</button></form>' +
    '<div class="skNot"></div>';
  document.body.appendChild(m);
  p.addEventListener('click', skKapat);
  m.addEventListener('click', function (e) {
    const b = e.target.closest('button,[data-skm],[data-arkk]'); if (!b) return;
    if (b.dataset.skx) return skKapat();
    if (b.dataset.skr != null) { const x = (sk.sek === 'l' ? sk.gL : sk.gD || [])[+b.dataset.skr]; if (x && typeof kkRapPaylasGoster === 'function') kkRapPaylasGoster(x); return; }
    if (arkTikla(b)) return;
    if (b.dataset.sks) { skTaslak(sk.sek, b.dataset.sks); sk.sek = b.dataset.sks; skAyar().skSek = sk.sek; skKaydet(); skUyar(''); skOkundu(); skPanCiz(true); if (sk.sek === 'l' && typeof tySenk === 'function') tySenk(true); if (sk.sek === 'o') { arkBaslat(); arkDurumOku(); } return; }
    if (b.dataset.skh) { if (typeof tyHazirPencere === 'function') tyHazirPencere(); return; }
    if (b.dataset.skc) return skGonder({ k: b.dataset.skc });
    if (b.dataset.skm != null) return skMesajMenu(+b.dataset.skm);
  });
  m.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); const i = m.querySelector('input'); if (sk.sek === 'o' && !ark.sec) return arkAra(i.value); skGonder({ m: i.value }, i); });
  m.querySelector('input').addEventListener('input', function () { skUyar(''); });
  // iPhone klavyesi açılınca pencere klavyenin üstünde kalsın
  if (window.visualViewport) { const vv = window.visualViewport, f = function () { if (!sk.acik) return; const alt = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); m.style.bottom = alt + 'px'; m.style.height = alt > 80 ? Math.max(220, vv.height - 40) + 'px' : ''; }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); }
}
// sekme değişince yazı kutusu: arkadaş listesinde kutu arama olduğundan yazılan mesaj taslakta bekler
function skTaslak(eski, yeni) {
  const i = document.querySelector('#skPan input'), ara = function (s) { return s === 'o' && !ark.sec; }; if (!i || ara(eski) === ara(yeni)) return;
  if (ara(yeni)) { sk.taslak = i.value; i.value = ark.ara || ''; } else { i.value = sk.taslak || ''; sk.taslak = ''; }
}
function skUyar(t) { const u = document.querySelector('#skPan .skU'); if (!u) return; u.textContent = t ? '⚠️ ' + t : ''; u.classList.toggle('hide', !t); const i = document.querySelector('#skPan input'); if (i) i.classList.toggle('bad', !!t); }
async function skGonder(o, inp) {
  if (o.m != null) { o.m = typeof skHazirla === 'function' ? skHazirla(o.m) : String(o.m).trim().slice(0, 140); if (!o.m) return; }
  let r;
  if (sk.sek === 'l') {
    if (o.m) r = tyYaziGonder(o.m);
    else { const T = ty(), s0 = T.sonG; tyMesajGonder(o.k); r = T.sonG === s0 ? kkL('Biraz bekle, sonra yeni mesaj gönderebilirsin.', 'Wait a moment before sending another message.') : ''; }
  } else if (sk.sek === 'o') r = await arkGonder(o);
  else r = await skDunyaGonder(o);
  if (r) { skUyar(r); try { sfx('err'); } catch (e) { } return; }
  skUyar(''); if (inp) inp.value = '';
  skPanCiz(true, true);
}
function skMesajMenu(i) {
  const lon = sk.sek === 'l', x = (lon ? sk.gL : sk.gD || [])[i]; if (!x || x.ben || !x.u) return;
  const M = typeof tySus === 'function' ? tySus() : {}, sus = !!M[x.u];
  kkMAc('💬 ' + kkEsc(x.ad), '<p class="eff" style="margin:0 0 10px">“' + kkEsc(lon ? tyMetin(x) : skMetin(x)) + '”</p>' +
    '<div class="btns wrapb"><button class="sm g" data-tsus="1">' + (sus ? '🔊 ' + kkL('Susturmayı kaldır', 'Unmute') : '🔇 ' + kkL('Sustur', 'Mute')) + '</button><button class="sm g" data-tbil="1">🚩 ' + kkL('Bildir', 'Report') + '</button>' +
    arkEtiket(x.u, x.ad) + '<button class="sm g" data-arkn="engel" data-u="' + kkEsc(x.u) + '" data-ad="' + kkEsc(x.ad) + '">🚫 ' + kkL('Engelle', 'Block') + '</button></div>' +
    '<p class="eff" style="margin:10px 0 0"><small>' + (lon ? kkL('Susturduğun kişinin mesajlarını bir daha görmezsin (yalnız bu cihazda). Bildirdiğin mesaj senden gizlenir; iki üye bildirirse herkesten gizlenir.', 'You will no longer see messages from a muted member (on this device only). A reported message is hidden for you; if two members report it, it is hidden for everyone.')
      : kkL('Susturduğun oyuncunun mesajlarını dünya ve lonca sohbetinde bir daha görmezsin. Bildirdiğin mesaj senden gizlenir.', 'You will no longer see a muted player’s messages in world or guild chat. A reported message is hidden for you.')) + '</small></p>',
    function (e, b) {
      if (!b) return;
      if (b.dataset.tsus) { kkMKapat(); if (typeof tySusDegis === 'function') tySusDegis(x.u, x.ad); toast(sus ? kkL('Susturma kaldırıldı', 'Unmuted') : '🔇 ' + kkL(x.ad + ' susturuldu', x.ad + ' muted')); skPanCiz(true); }
      else if (b.dataset.tbil) {
        kkMKapat();
        if (lon) { if (typeof tyBildir === 'function') tyBildir(x); }
        else { const A = skAyar(); A.skBld = (A.skBld || []).concat([x.id]).slice(-200); skKaydet(); toast('🚩 ' + kkL('Bildirildi. Mesaj senden gizlendi.', 'Reported. The message is hidden for you.')); }
        skPanCiz(true);
      }
    });
}
function skPanCiz(zorla, alta) {
  const m = document.getElementById('skPan'); if (!m || !sk.acik) return;
  const o = skOkunmamis();
  const tb = m.querySelectorAll('[data-sks]');
  const t0 = '🌍 ' + kkL('Dünya', 'World') + (o.d && sk.sek !== 'd' ? ' <i>' + o.d + '</i>' : ''), t1 = '🛡️ ' + kkL('Lonca', 'Guild') + (o.l && sk.sek !== 'l' ? ' <i>' + o.l + '</i>' : ''), t2 = '👥 ' + kkL('Arkadaşlar', 'Friends') + (o.o ? ' <i>' + o.o + '</i>' : '');
  if (tb[0].innerHTML !== t0) tb[0].innerHTML = t0; if (tb[1].innerHTML !== t1) tb[1].innerHTML = t1; if (tb[2].innerHTML !== t2) tb[2].innerHTML = t2;
  tb[0].classList.toggle('on', sk.sek === 'd'); tb[1].classList.toggle('on', sk.sek === 'l'); tb[2].classList.toggle('on', sk.sek === 'o');
  const A = m.querySelector('.skA'), ah = arkBaslikHtml(), liste = sk.sek === 'o' && !ark.sec; if (A._h !== ah) { A._h = ah; A.innerHTML = ah; }
  const L = m.querySelector('.skL'), h = skListeHtml(); L.classList.toggle('ust', liste);
  if (liste) { if (L._h !== h) { L._h = h; L.innerHTML = h; } if (zorla) L.scrollTop = 0; }
  else if (zorla || L._h !== h) {
    const dipte = L.scrollHeight - L.scrollTop - L.clientHeight < 40;
    if (L._h !== h) { L._h = h; L.innerHTML = h; }
    if (dipte || alta || zorla) L.scrollTop = L.scrollHeight;
  }
  const C = m.querySelector('.skC'), c = skCipHtml(); if (C._h !== c) { C._h = c; C.innerHTML = c; }
  const kap = (sk.sek === 'l' && !tyKod()) || (sk.sek !== 'l' && sk.giris === false);
  const inp = m.querySelector('input'); inp.disabled = kap; m.querySelector('form button').disabled = kap;
  const ph = kap ? '' : liste ? kkL('Oyuncu adı ara…', 'Search player name…') : sk.sek === 'o' ? kkL('Özel mesaj yaz… (en çok 140 harf)', 'Private message… (140 max)') : sk.sek === 'l' ? kkL('Loncana yaz… (en çok 140 harf)', 'Message your guild… (140 max)') : kkL('Herkese yaz… (en çok 140 harf)', 'Message everyone… (140 max)');
  if (inp.placeholder !== ph) inp.placeholder = ph;
  const gb = m.querySelector('form button'), gs = liste ? '🔍' : '➤'; if (gb.textContent !== gs) { gb.textContent = gs; gb.setAttribute('aria-label', liste ? kkL('Ara', 'Search') : kkL('Gönder', 'Send')); inp.setAttribute('aria-label', liste ? kkL('Oyuncu adı', 'Player name') : kkL('Mesaj', 'Message')); inp.setAttribute('enterkeyhint', liste ? 'search' : 'send'); }
  const nt = sk.sek === 'o' ? kkL('Özel konuşmayı öteki oyuncular göremez · yalnız arkadaşların yazabilir · son ' + ARK_TUT + ' mesaj saklanır', 'Other players cannot see private chats · only friends can write to you · the last ' + ARK_TUT + ' messages are kept')
    : kkL('Kötü sözler, bağlantılar ve telefon numaraları otomatik engellenir · mesaja dokun: arkadaş ekle, sustur, bildir ya da engelle', 'Bad words, links and phone numbers are blocked · tap a message to add friend, mute, report or block'), ne = m.querySelector('.skNot'); if (ne.textContent !== nt) ne.textContent = nt;
  skOkundu();
}
function skAc(sek) {
  skPanKur();
  const eski = sk.sek; sk.sek = sek || skAyar().skSek || 'd'; skTaslak(eski, sk.sek); if (sek) { skAyar().skSek = sek; skKaydet(); }
  sk.acik = 1; document.getElementById('skPan').classList.remove('hide'); document.getElementById('skPerde').classList.remove('hide');
  document.documentElement.classList.add('skAcik');
  try { history.pushState(Object.assign({}, history.state, { skPan: 1 }), ''); } catch (e) { }
  skUyar(''); skPanCiz(true); skCiz(); skBaslat(); arkBaslat(); if (sk.sek === 'o') arkDurumOku();
  if (typeof tySenk === 'function') tySenk(true);
}
/* 17.246: haritadaki karo/hedef kartından koordinat paylaşma. Sohbet açılır, yazı kutusuna "Çayır 77:89 " yazılır;
   oyuncu Dünya ya da Lonca sekmesini seçip istediğini ekler ve gönderir. Gelen mesajdaki koordinat kkKoordLink ile bağlantıdır. */
function kkKoordPaylas(metin) {
  let sek = skAyar().skSek || 'd';
  if (sek === 'l' && !(typeof tyKod === 'function' && tyKod())) sek = 'd';
  if (sek === 'o' && !ark.sec) sek = 'd';
  skAc(sek);
  const i = document.querySelector('#skPan input'); if (!i) return;
  i.value = (typeof skHazirla === 'function' ? skHazirla(metin) : String(metin)).slice(0, 120) + ' ';
  setTimeout(function () { try { i.focus(); const n = i.value.length; i.setSelectionRange(n, n); } catch (e) { } }, 60);
}
function skKapat(gecmisten) {
  if (!sk.acik) return;
  sk.acik = 0; const m = document.getElementById('skPan'); m.classList.add('hide'); m.style.bottom = ''; m.style.height = '';
  document.getElementById('skPerde').classList.add('hide'); document.documentElement.classList.remove('skAcik');
  const i = m.querySelector('input'); if (i) i.blur();
  if (gecmisten !== true && history.state && history.state.skPan) { window._skPop = Date.now(); try { history.back(); } catch (e) { } }
  skCiz(); try { hbilCiz(); } catch (e) { }
}
function skCiz() {
  const el = document.getElementById('skSerit');
  if (el) { const h = skSeritHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; } }
  if (sk.acik) { skPanCiz(false); if (sk.sek === 'o') arkDurumOku(); }
}

function skInit() {
  if (document.getElementById('skSerit')) return;
  const st = document.createElement('style');
  const P = '#skPan';
  st.textContent =
    '#skSerit{display:none;position:fixed;z-index:59;left:calc(max(10px,env(safe-area-inset-left,0px)) + 66px);right:calc(max(10px,env(safe-area-inset-right,0px)) + 64px);align-items:center;gap:7px;padding:5px 10px;min-height:30px;border-radius:14px;background:rgba(36,24,14,.95);border:1px solid rgba(217,178,92,.6);box-shadow:0 3px 10px rgba(0,0,0,.4);color:#f6ead0;font-size:12.5px;line-height:1.3;cursor:pointer;text-align:left;font-family:inherit;-webkit-tap-highlight-color:transparent}' +
    'html.hudOn body.kkEv #skSerit.on{display:flex}' +
    '#skSerit .si{font-size:15px;line-height:1}#skSerit .st{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#skSerit b{color:#f5d27a;font-weight:700}#skSerit b.l{color:#8fd0ff}#skSerit .sb{opacity:.85}' +
    '#skSerit .sn{background:#d8392f;color:#fff;border-radius:9px;font-size:11px;font-weight:800;padding:1px 6px;line-height:1.3}#skSerit .so{color:#f5d27a;font-size:11px}' +
    '@media (max-height:560px){#skSerit{left:calc(max(10px,env(safe-area-inset-left,0px)) + 132px);right:calc(50% + 40px)}}' +
    '#skPerde{position:fixed;inset:0;z-index:179;background:rgba(0,0,0,.38)}#skPerde.hide,' + P + '.hide{display:none!important}' +
    P + '{position:fixed;z-index:180;left:0;right:0;bottom:0;height:min(58vh,560px);max-width:640px;margin:0 auto;display:flex;flex-direction:column;background:rgba(30,21,12,.96);border:1.5px solid rgba(217,178,92,.75);border-bottom:0;border-radius:18px 18px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.5);color:#f6ead0;padding-bottom:env(safe-area-inset-bottom,0px)}' +
    P + ' button{font-family:inherit;min-width:0;min-height:0;width:auto;box-shadow:none;text-shadow:none;margin:0}' +
    P + ' .skTab{display:flex;gap:6px;padding:10px 10px 6px;align-items:center}' +
    P + ' .skTab [data-sks]{flex:1 1 auto;white-space:nowrap;padding:7px 2px!important;border-radius:10px!important;border:0!important;background:rgba(255,255,255,.08)!important;color:#d8c69c!important;font-size:14px;font-weight:700}' +
    P + ' .skTab [data-sks].on{background:linear-gradient(#e6c262,#b98a2c)!important;color:#2a1b08!important}' +
    P + ' .skTab i{font-style:normal;background:#d8392f;color:#fff;border-radius:8px;padding:0 5px;font-size:11px;margin-left:3px}' +
    P + ' .skX{width:32px!important;height:32px;border-radius:50%!important;border:0!important;background:rgba(255,255,255,.1)!important;color:#f6ead0!important;font-size:15px;padding:0!important}' +
    P + ' .skL{flex:1;min-height:0;overflow:auto;padding:4px 12px 6px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}' +
    P + ' .skL>:first-child{margin-top:auto}' +
    P + ' .skM{font-size:13.5px;line-height:1.38;word-break:break-word;cursor:pointer}' + P + ' .skM.ben{cursor:default}' +
    P + ' .skM b{color:#f5d27a;margin-right:3px}' + P + ' .skM.ben b{color:#9be39b}' + P + ' .skM small{color:#a8977a;font-size:11px;margin-left:6px}' +
    P + ' .skM.gz{color:#a8977a;font-style:italic;font-size:12.5px;cursor:default}' + P + ' .skBos{margin:auto 0 0;color:#cdbb92;font-size:13px;line-height:1.45}' +
    P + ' .skC{display:flex;gap:6px;overflow-x:auto;padding:6px 10px 0;scrollbar-width:none}' + P + ' .skC::-webkit-scrollbar{display:none}' +
    P + ' .skC button{white-space:nowrap;flex:none;font-size:12.5px;padding:5px 10px!important;border-radius:14px!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(217,178,92,.45)!important;color:#f6ead0!important}' +
    P + ' .skU{margin:6px 10px 0;padding:6px 9px;border-radius:9px;background:rgba(226,87,76,.2);color:#ffb9ae;font-size:12.5px}' +
    P + ' .skG{display:flex;gap:8px;padding:8px 10px 6px;margin:0}' +
    P + ' .skG input{flex:1;min-width:0;background:#f6ecd3;color:#2f220f;border:2px solid transparent;border-radius:12px;padding:9px 12px;font-size:16px;font-family:inherit;outline:none}' +
    P + ' .skG input.bad{border-color:#e2574c}' + P + ' .skG input:disabled{opacity:.5}' +
    P + ' .skG button{width:46px!important;border:0!important;border-radius:12px!important;background:linear-gradient(#e6c262,#b98a2c)!important;color:#2a1b08!important;font-size:18px;padding:0!important}' + P + ' .skG button:disabled{opacity:.45}' +
    P + ' .skNot{font-size:11px;color:#a8977a;padding:0 12px 8px}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'skSerit'; b.setAttribute('aria-label', kkL('Sohbeti aç', 'Open chat'));
  b.addEventListener('click', function () { const o = skOkunmamis(); skAc(o.o ? 'o' : o.l && !o.d ? 'l' : o.d && !o.l ? 'd' : undefined); });
  document.body.appendChild(b);
  // lonca akışı pencere açıkken de hızlı eşitlensin
  if (typeof tyAcik === 'function' && !tyAcik._sk) { const o = tyAcik; tyAcik = function () { return o() || (sk.acik && sk.sek === 'l'); }; tyAcik._sk = 1; }
  if (typeof tyRender === 'function' && !tyRender._sk) { const o = tyRender; tyRender = function () { const r = o.apply(this, arguments); try { skCiz(); } catch (e) { } return r; }; tyRender._sk = 1; }
  window.addEventListener('popstate', function () {
    if (sk.acik && sk.sek === 'o' && ark.sec) { window._skPop = Date.now(); arkKonusmaKapat(); try { history.pushState(Object.assign({}, history.state, { skPan: 1 }), ''); } catch (e) { } return; } // konuşmadan listeye
    if (sk.acik) { window._skPop = Date.now(); skKapat(true); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sk.acik) skKapat(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { skDurdur(); arkDurdur(); } else if (sk.giris) { skBaslat(); arkBaslat(); if (ark.sec) arkKonusmaAc(ark.sec); } });
  arkInit();
  skCiz();
  // daha önce buluta kaydetmiş ya da loncası olan oyuncu için dünya sohbeti açılışta dinlenir; diğerleri pencereyi açınca
  setTimeout(function () { const A = skAyar(); if (A.bulutT || A.oto || (typeof tyKod === 'function' && tyKod())) { skBaslat(); arkBaslat(); } }, 7000);
  setInterval(function () { try { arkTik(); skCiz(); } catch (e) { } }, 2000);
}
