/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Öneri / Hata bildir (17.336, Erdal: oyuncular öneri ve hata bildirebilsin, ben yönetim panelinden göreyim; oy yok)
   · Krallık menüsünde (hud.js HUD_SOL, hokka simgesi) ve Ayarlar'da "💡 Öneri / Hata bildir" kartı. İkisi de onrAc() ile
     tam ekran pencereyi (#onrM) açar.
   · Form: konu (Yeni özellik, Denge, Hata, Görünüm) + serbest yazı (10–1000 harf). Yasaklı kelime süzgeci (suzgec.js skKotu)
     uygulanır; bağlantı ve telefon numarası da gönderilmez. Hesabına giriş yapmış olmak gerekir.
   · Kendiliğinden eklenenler: krallık adı (benimAd), Ana bina seviyesi, oyun sürümü (kkSurumAd), dil ve cihaz (işletim sistemi,
     tarayıcı, ekran boyu).
   · Günde en çok 3 gönderim (Türkiye saatiyle gün). Sınır sunucu kuralında da var: belge kimliği uid_gün_n (n = 1..3) ve
     yalnız oluşturulabilir; dördüncü gönderim yazılamaz.
   · "Gönderdiklerim" listesi: durum (Gönderildi / Düşünülüyor / Yapıldı / Yapılmayacak) ve yönetici notu. Durum değişince
     oyuncunun postasına mektup düşer (oyun açıkken en çok 6 saatte bir okunur).
   Firestore kk_oneri/{uid_gün_n}: { u, ad, sv, k, m, c, v, dl, n, gn, d:'yeni', t } + yönetici { d, dt, yn }.
   Kural /mnt/project-files/firebase/firestore.rules. Yönetim: /yonetim/ › Küçük Krallık sekmesi.
   Yerel: S.onr = { g: gün, n: o gün gönderilen, L: [{ id, k, m (ilk 120 harf), t, d, yn }] }. onrInit icerikInit listesinden. Önek onr / ONR_. */

const ONR_GUN = 3, ONR_MIN = 10, ONR_MAX = 1000, ONR_BAK = 6 * 36e5;
const ONR_KONU = [
  ['ozellik', '✨', 'Yeni özellik', 'New feature', 'Oyunda görmek istediğin bir şey: yeni bina, birlik, etkinlik, düğme…', 'Something you would like in the game: a new building, unit, event, button…'],
  ['denge', '⚖️', 'Denge', 'Balance', 'Çok kolay ya da çok zor gelen bir şey: bedeller, süreler, ödüller, savaş gücü…', 'Something too easy or too hard: costs, timers, rewards, battle strength…'],
  ['hata', '🐞', 'Hata', 'Bug', 'Ne yaptın, ne bekliyordun, ne oldu? Hangi ekranda olduğunu da yaz.', 'What did you do, what did you expect, what happened? Mention which screen.'],
  ['gorunum', '🎨', 'Görünüm', 'Look', 'Okunmayan yazı, taşan kart, sevmediğin bir resim ya da renk…', 'Unreadable text, an overflowing card, a picture or colour you dislike…']
];
const ONR_DURUM = {
  yeni: ['🕓', 'Gönderildi', 'Sent'],
  dusunuluyor: ['🤔', 'Düşünülüyor', 'Under consideration'],
  yapildi: ['✅', 'Yapıldı', 'Done'],
  reddedildi: ['✖️', 'Yapılmayacak', 'Not planned']
};
var onr = { k: '', mesgul: 0, bakT: 0 };

function onrGun(ms) { return Math.floor(((ms || Date.now()) + 3 * 36e5) / 864e5); } // Türkiye saatiyle gün numarası
function onrS() {
  if (!S.onr || typeof S.onr !== 'object') S.onr = { g: 0, n: 0, L: [] };
  if (!Array.isArray(S.onr.L)) S.onr.L = [];
  const g = onrGun(); if (S.onr.g !== g) { S.onr.g = g; S.onr.n = 0; }
  return S.onr;
}
function onrKalan() { return Math.max(0, ONR_GUN - (onrS().n || 0)); }
function onrKonu(k) { return ONR_KONU.find(function (x) { return x[0] === k; }); }
function onrCihaz() {
  const u = navigator.userAgent || '';
  const os = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iOS' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /CrOS/.test(u) ? 'ChromeOS' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : '?';
  const b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung' : /FxiOS|Firefox\//.test(u) ? 'Firefox' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : '?';
  let pwa = false; try { pwa = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { }
  return (os + ' · ' + b + ' · ' + (screen.width || 0) + '×' + (screen.height || 0) + (pwa ? ' · uygulama' : '')).slice(0, 80);
}
function onrMetin(s) { return String(s || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, ONR_MAX); }
function onrTarih(t) { try { return new Date(t).toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }); } catch (e) { return ''; } }

/* ---------- pencere ---------- */
function onrAc() {
  let m = $('onrM');
  if (!m) {
    m = document.createElement('div'); m.id = 'onrM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="hkh"><b>💡 ' + kkL('Öneri / Hata bildir', 'Suggestion / Bug report') + '</b><button class="mini" data-onrx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="onrB"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.onrx) return onrKapat();
      if (b.dataset.onrk) { onr.k = b.dataset.onrk; onrCiz(); const t = $('onrT'); if (t) t.focus(); return; }
      if (b.dataset.onrgon) return onrGonder();
      if (b.dataset.onrgir) { try { if (typeof girisYok === 'function') girisYok(); } catch (x) { } return; }
    });
    m.addEventListener('input', function (e) { if (e.target.id === 'onrT') onrSayac(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) onrKapat(); });
  }
  onrCiz(true);
  m.classList.remove('hide'); m.querySelector('.onrB').scrollTop = 0;
  try { sfx('tap'); } catch (e) { }
  onrDurumBak(true);
}
function onrKapat() { const m = $('onrM'); if (m) m.classList.add('hide'); }
function onrSayac() {
  const t = $('onrT'), c = $('onrSay'), g = document.querySelector('#onrM [data-onrgon]'); if (!t || !c) return;
  const n = onrMetin(t.value).length; c.textContent = n + ' / ' + ONR_MAX; c.classList.toggle('az', n > 0 && n < ONR_MIN);
  if (g) g.disabled = onr.mesgul || !onr.k || n < ONR_MIN || !onrKalan();
}
function onrCiz(bas) {
  const m = $('onrM'); if (!m) return;
  const B = m.querySelector('.onrB'), t0 = $('onrT'), yazi = bas ? '' : (t0 ? t0.value : '');
  if (bas) onr.k = onr.k || '';
  const P = onrS(), kalan = onrKalan(), K = onrKonu(onr.k);
  let h = '<p class="onrG">' + kkL('Oyunu birlikte geliştirelim. Yazdıkların doğrudan oyunun yapımcısına gider ve tek tek okunur. Yapılan öneriler için postana haber gelir.', 'Let’s improve the game together. What you write goes straight to the game’s maker and is read one by one. You get a letter when a suggestion is done.') + '</p>';
  h += '<h3>' + kkL('Konu', 'Topic') + '</h3><div class="onrK">' + ONR_KONU.map(function (x) {
    return '<button type="button" data-onrk="' + x[0] + '"' + (onr.k === x[0] ? ' class="on"' : '') + '><span>' + x[1] + '</span>' + kkL(x[2], x[3]) + '</button>';
  }).join('') + '</div>';
  h += '<h3>' + kkL('Ne söylemek istersin?', 'What would you like to say?') + '</h3>' +
    '<textarea id="onrT" maxlength="' + ONR_MAX + '" rows="6" placeholder="' + kkEsc(K ? kkL(K[4], K[5]) : kkL('Önce yukarıdan bir konu seç.', 'Pick a topic above first.')) + '"></textarea>' +
    '<div class="onrA"><small id="onrSay"></small><small>' + (kalan ? kkL('Bugün ' + kalan + ' gönderim hakkın var', kalan + ' left today') : kkL('Bugünkü 3 gönderim hakkın doldu, yarın yine yazabilirsin', 'You have used today’s 3 reports, try again tomorrow')) + '</small></div>' +
    '<button type="button" class="onrGon" data-onrgon="1" disabled>📨 ' + kkL('Gönder', 'Send') + '</button>' +
    '<p class="onrBil">' + kkL('Seninle birlikte şunlar da gönderilir: krallık adın, Ana bina seviyen, oyun sürümü ve cihaz türün (' + kkEsc(onrCihaz()) + '). Bağlantı, telefon numarası ve uygun olmayan sözler gönderilmez. Göndermek için hesabına giriş yapmış olmalısın.', 'Also sent with it: your kingdom name, Town hall level, game version and device type (' + kkEsc(onrCihaz()) + '). Links, phone numbers and inappropriate words are not sent. You must be signed in to send.') + '</p>';
  if (P.L.length) {
    h += '<h3>' + kkL('Gönderdiklerim', 'My reports') + '</h3><div class="onrL">' + P.L.slice(0, 20).map(function (x) {
      const k = onrKonu(x.k) || ['', '💬', '', ''], d = ONR_DURUM[x.d] || ONR_DURUM.yeni;
      return '<div class="onrI"><div class="onrU"><span>' + k[1] + ' ' + kkL(k[2], k[3]) + ' · ' + onrTarih(x.t) + '</span><b class="onrD ' + kkEsc(x.d || 'yeni') + '">' + d[0] + ' ' + kkL(d[1], d[2]) + '</b></div>' +
        '<p>' + kkEsc(x.m) + '</p>' + (x.yn ? '<p class="onrYn">💬 ' + kkEsc(x.yn) + '</p>' : '') + '</div>';
    }).join('') + '</div>';
  }
  B.innerHTML = h;
  const t = $('onrT'); if (t) { t.value = yazi; t.disabled = !onr.k; }
  onrSayac();
}

/* ---------- gönder ---------- */
async function onrGonder() {
  if (onr.mesgul) return;
  const t = $('onrT'), m = onrMetin(t && t.value), K = onrKonu(onr.k);
  if (!K) return toast(kkL('Önce bir konu seç', 'Pick a topic first'));
  if (m.length < ONR_MIN) return toast(kkL('Biraz daha ayrıntı yaz (en az ' + ONR_MIN + ' harf)', 'Add a little more detail (at least ' + ONR_MIN + ' characters)'));
  if (!onrKalan()) return toast(kkL('Bugünkü 3 gönderim hakkın doldu', 'You have used today’s 3 reports'));
  const r = typeof skKotu === 'function' ? skKotu(m) : '';
  if (r) return toast(r === 'link' ? kkL('Öneride bağlantı ve telefon numarası paylaşılamaz.', 'Links and phone numbers cannot be shared.') : kkL('Yazında uygun olmayan bir söz var, gönderilmedi.', 'Your text contains an inappropriate word and was not sent.'));
  onr.mesgul = 1; onrSayac();
  try {
    const h = typeof bulut === 'function' ? await bulut() : null;
    if (!h) { onr.mesgul = 0; onrSayac(); try { if (typeof girisYok === 'function') girisYok(); else toast(kkL('Önce hesabına giriş yap', 'Sign in first')); } catch (x) { } return; }
    let sv = 1; try { sv = Math.max(0, Math.min(500, +S.lv.main || 1)); } catch (e) { }
    const P = onrS(), gn = onrGun(), d = {
      u: h.uid, ad: String((typeof benimAd === 'function' ? benimAd('') : '') || 'Lord').slice(0, 24), sv: sv, k: K[0], m: m,
      c: onrCihaz(), v: String(typeof kkSurumAd === 'function' ? kkSurumAd() : '').slice(0, 20), dl: (window.erDil && erDil.lang) === 'en' ? 'en' : 'tr',
      gn: gn, d: 'yeni', t: firebase.firestore.FieldValue.serverTimestamp()
    };
    if (typeof skKotu === 'function' && skKotu(d.ad)) d.ad = 'Lord';
    // günde 3 sınırı kuralda: belge uid_gün_n, yalnız oluşturulur. Yerel sayaç yanılmışsa (başka cihaz) sıradaki n denenir.
    // Cihaz saati sunucudan bir gün şaşmışsa (gece yarısı, yanlış saat) komşu günler de denenir; kural yalnız sunucunun gününü kabul eder.
    let id = '', son = null, ag = 0;
    for (const g of [gn, gn - 1, gn + 1]) {
      d.gn = g;
      for (let n = g === gn ? Math.max(1, (P.n || 0) + 1) : 1; n <= ONR_GUN && !id && !ag; n++) {
        d.n = n; const did = h.uid + '_' + g + '_' + n;
        try { await h.db.collection('kk_oneri').doc(did).set(d); id = did; } catch (e) { son = e; if (!/permission/i.test(String(e && (e.code || e.message)))) ag = 1; }
      }
      if (id || ag) break;
    }
    if (!id) {
      const c = String((son && (son.code || son.message)) || '');
      if (/permission/i.test(c)) { toast(kkL('Gönderilemedi: bugünkü 3 hakkın başka cihazda dolmuş olabilir ya da öneri kutusu henüz açılmadı', 'Not sent: today’s 3 reports may be used on another device, or the suggestion box is not open yet')); }
      else toast(kkL('Gönderilemedi. Bağlantını kontrol et.', 'Could not send. Check your connection.'));
      onr.mesgul = 0; onrCiz(); return;
    }
    P.n = d.n; P.L.unshift({ id: id, k: d.k, m: m.slice(0, 120) + (m.length > 120 ? '…' : ''), t: Date.now(), d: 'yeni' }); P.L = P.L.slice(0, 20);
    try { save(); } catch (e) { }
    onr.mesgul = 0; if (t) t.value = '';
    onrCiz(); toast('💡 ' + kkL('Teşekkürler! Yazdığın yapımcıya ulaştı.', 'Thank you! Your message reached the maker.'));
    try { if (typeof kkGun === 'function') kkGun('hat', '💡 Öneri gönderildi (' + d.k + ')'); } catch (e) { }
  } catch (e) { onr.mesgul = 0; onrCiz(); toast(kkL('Gönderilemedi. Bağlantını kontrol et.', 'Could not send. Check your connection.')); }
}

/* ---------- durum takibi: gönderdiklerinin durumu değişince postaya mektup ---------- */
async function onrDurumBak(zorla) {
  const P = onrS();
  if (!P.L.some(function (x) { return x.d !== 'yapildi' && x.d !== 'reddedildi'; })) return;
  if (onr.bakT && Date.now() - onr.bakT < (zorla ? 60e3 : ONR_BAK)) return;
  onr.bakT = Date.now();
  try {
    const h = typeof bulut === 'function' ? await bulut() : null; if (!h) return;
    const snap = await h.db.collection('kk_oneri').where('u', '==', h.uid).limit(60).get();
    let deg = 0;
    snap.forEach(function (doc) {
      const x = doc.data() || {}, y = P.L.find(function (a) { return a.id === doc.id; }); if (!y) return;
      const d = ONR_DURUM[x.d] ? x.d : 'yeni', yn = typeof x.yn === 'string' ? x.yn.slice(0, 300) : '';
      if (y.d === d && (y.yn || '') === yn) return;
      const eski = y.d; y.d = d; y.yn = yn; deg = 1;
      if (d === 'yeni' || (eski === d && !yn)) return;
      const D = ONR_DURUM[d], K = onrKonu(y.k) || ['', '💡', 'Öneri', 'Suggestion'];
      const bas = '💡 ' + kkL('Önerin: ' + D[1], 'Your suggestion: ' + D[2]);
      try { postaEkle('krallik', bas, '“' + y.m + '”' + (yn ? '\n💬 ' + yn : ''), { ik: D[0] }); } catch (e) { }
      try { if (kkOlay(bas) === 'live') toast(bas); } catch (e) { }
    });
    if (deg) { try { save(); } catch (e) { } if ($('onrM') && !$('onrM').classList.contains('hide')) onrCiz(); }
  } catch (e) { }
}

function onrInit() {
  const st = document.createElement('style');
  st.textContent = '#onrM{position:fixed;inset:0;z-index:268;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#onrM.hide{display:none!important}' +
    '#onrM .hkh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}#onrM .hkh b{flex:1;font-size:17px}' +
    '#onrM .onrB{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 16px calc(70px + env(safe-area-inset-bottom,0px));max-width:640px;width:100%;margin:0 auto;box-sizing:border-box;line-height:1.5;font-size:14.5px}' +
    '#onrM h3{margin:16px 0 8px;font-size:15px}#onrM .onrG{margin:0;color:var(--mute);font-size:13.5px}' +
    '#onrM .onrK{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#onrM .onrK button{display:flex;align-items:center;gap:7px;justify-content:flex-start;padding:9px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:700 14px/1.2 Nunito,system-ui,sans-serif;text-transform:none;letter-spacing:0;min-height:0;box-shadow:none}' +
    '#onrM .onrK button span{font-size:19px}#onrM .onrK button.on{border-color:var(--acc);background:var(--acc);color:#fff}' +
    '#onrM textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:15px/1.45 Nunito,system-ui,sans-serif;resize:vertical;min-height:120px}#onrM textarea:disabled{opacity:.55}' +
    '#onrM .onrA{display:flex;justify-content:space-between;gap:8px;margin:4px 2px 10px;color:var(--mute);font-size:12px}#onrM .onrA .az{color:var(--bad,#c0392b)}' +
    '#onrM .onrGon{width:100%;padding:11px;font-size:15px}#onrM .onrBil{color:var(--mute);font-size:12px;margin:10px 0 0;line-height:1.45}' +
    '#onrM .onrL{display:flex;flex-direction:column;gap:7px}#onrM .onrI{background:var(--card);border-radius:12px;padding:8px 11px}#onrM .onrU{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--mute);flex-wrap:wrap}' +
    '#onrM .onrD{font-size:12px;color:var(--mute)}#onrM .onrD.yapildi{color:var(--good,#2e9e6a)}#onrM .onrD.dusunuluyor{color:var(--gold,#b8860b)}#onrM .onrI p{margin:4px 0 0;font-size:13.5px;white-space:pre-wrap;word-break:break-word}#onrM .onrYn{font-style:italic;color:var(--mute)}' +
    '#onrKart{display:flex;align-items:center;gap:10px;cursor:pointer}#onrKart .i{font-size:22px}#onrKart div{flex:1}#onrKart b{display:block}#onrKart small{color:var(--mute)}';
  document.head.appendChild(st);
  // Ayarlar: Ansiklopedi / Kılavuz kartının altına
  setTimeout(function () {
    const body = document.querySelector('#ayarModal .amodal-body');
    if (!body || $('onrKart')) return;
    const a = document.createElement('article'); a.className = 'card'; a.id = 'onrKart'; a.setAttribute('role', 'button'); a.tabIndex = 0;
    a.innerHTML = '<span class="i">💡</span><div><b>' + kkL('Öneri / Hata bildir', 'Suggestion / Bug report') + '</b><small>' + kkL('Fikrini ya da bulduğun hatayı yapımcıya yaz', 'Send your idea or a bug you found to the maker') + '</small></div><span>›</span>';
    const o = $('ansKart') || $('kvKart') || $('hkKart'); if (o) o.after(a); else body.insertBefore(a, body.firstChild);
    a.addEventListener('click', function () { onrAc(); }); a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onrAc(); } });
  }, 300);
  // gönderdiklerinin durumu: açılıştan biraz sonra, sonra en çok 6 saatte bir
  setTimeout(function () { onrDurumBak(false); }, 40e3);
  setInterval(function () { if (!document.hidden) onrDurumBak(false); }, 30 * 60e3);
}
