/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Alttan bilgilendirme çubuğu ve bağlantı yardımcıları
   Bağlantı işlemleri (giriş, bulut, lonca, arena) sürerken altta ne yapıldığını gösterir, bitince sonucu yazar.
   Çubuğa dokununca son işlemlerin listesi açılır; ekranda kaçırılan bildirimler de burada durur.
   Ayrıca Firebase için zaman aşımı ve iPhone ana ekran uygulamalarındaki IndexedDB takılmasına karşı önlem içerir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. Oyun hazır olunca durumInit() çağrılır. */

const DURUM_MAX = 40;
let _dmOrtak = false, _dmL = [], _dmAktif = {}, _dmSay = 0, _dmGizle = 0, _dmSonToast = null;

function dmSaat(t) { const d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2); }
function dmIkon(tur) { return tur === 'is' ? '' : tur === 'ok' ? '✓' : tur === 'hata' ? '⚠️' : tur === 'ag' ? '📶' : 'ℹ️'; }
// günlüğe yaz; goster: alttaki çubukta da göster
function kkDurum(metin, tur, goster) {
  if (window.erBilgi && _dmOrtak) return erBilgi.yaz(metin, tur, goster);
  tur = tur || 'bilgi'; const id = ++_dmSay, now = Date.now();
  _dmL.unshift({ id: id, m: String(metin), tur: tur, t: now }); if (_dmL.length > DURUM_MAX) _dmL.length = DURUM_MAX;
  if (tur === 'is') _dmAktif[id] = { m: String(metin), t: now };
  if (goster !== false) dmCiz(id); else dmListeCiz();
  return id;
}
function kkDurumBitir(id, metin, tur) {
  if (window.erBilgi && _dmOrtak && !_dmAktif[id]) return erBilgi.bitir(id, metin, tur);
  delete _dmAktif[id]; const e = _dmL.find(function (x) { return x.id === id; });
  if (e) { e.m = String(metin || e.m); e.tur = tur || 'ok'; e.t2 = Date.now(); }
  dmCiz(id);
}
function dmCiz(odak) {
  const b = $('kkDm'); if (!b) return;
  const akt = Object.keys(_dmAktif), son = _dmL[0], e = akt.length ? _dmL.find(function (x) { return x.id === +akt[akt.length - 1]; }) : (odak ? _dmL.find(function (x) { return x.id === odak; }) : son);
  if (!e) return;
  const is = !!_dmAktif[e.id], sure = is ? Math.max(0, Math.round((Date.now() - _dmAktif[e.id].t) / 1000)) : 0;
  b.querySelector('.dmi').innerHTML = is ? '<i class="dmsp" aria-hidden="true"></i>' : dmIkon(e.tur);
  b.querySelector('.dmm').textContent = kkT(e.m) + (is && sure >= 3 ? ' · ' + sure + kkL(' sn', ' s') : '');
  b.className = 'on ' + (is ? 'is' : e.tur);
  document.body.classList.add('kkdm');
  clearTimeout(_dmGizle);
  if (!akt.length) _dmGizle = setTimeout(dmKapat, e.tur === 'hata' ? 9000 : 5000);
  dmListeCiz();
}
function dmKapat() { if (Object.keys(_dmAktif).length) return; const p = $('kkDmL'); if (p && !p.classList.contains('hide')) return; const b = $('kkDm'); if (b) b.className = ''; document.body.classList.remove('kkdm'); }
function dmListeCiz() {
  const p = $('kkDmL'); if (!p || p.classList.contains('hide')) return;
  p.querySelector('.dml').innerHTML = _dmL.length ? _dmL.map(function (e) { const is = !!_dmAktif[e.id]; return '<div class="dmr ' + (is ? 'is' : e.tur) + '"><span class="dmt">' + dmSaat(e.t) + '</span><span class="dmri">' + (is ? '⏳' : dmIkon(e.tur)) + '</span><span class="dmrm">' + kkEsc(kkT(e.m)) + '</span></div>'; }).join('') : '<p class="eff" style="margin:6px 0">' + kkL('Henüz bir işlem yok.', 'Nothing yet.') + '</p>';
}
function dmListeAc() {
  if (window.erBilgi && _dmOrtak) return erBilgi.ac();
  const p = $('kkDmL'); if (!p) return; const ac = p.classList.contains('hide');
  p.classList.toggle('hide', !ac);
  if (ac) { dmListeCiz(); const b = $('kkDm'); if (b && !b.classList.contains('on')) { const e = _dmL[0]; if (e) dmCiz(e.id); else { b.className = 'on bilgi'; b.querySelector('.dmi').textContent = 'ℹ️'; b.querySelector('.dmm').textContent = kkL('Son işlemler', 'Recent activity'); document.body.classList.add('kkdm'); } } clearTimeout(_dmGizle); }
  else _dmGizle = setTimeout(dmKapat, 2500);
}

/* ---- bağlantı yardımcıları ---- */
// süre sınırı: takılan bir istek sonsuza kadar beklemesin
function kkSureli(p, ms, kod) { let t; return Promise.race([p, new Promise(function (_, j) { t = setTimeout(function () { const e = new Error(kod || 'zaman-asimi'); e.code = kod || 'zaman-asimi'; j(e); }, ms); })]).finally(function () { clearTimeout(t); }); }
// iPhone ana ekran uygulamalarında IndexedDB ilk açılışta bazen hiç yanıt vermez; ikinci bir açılış onu uyandırır
let _dmIdb = null;
function kkIdbUyandir() {
  if (_dmIdb) return _dmIdb;
  _dmIdb = new Promise(function (r) {
    if (!window.indexedDB) return r(false);
    let bitti = false; const son = function (x) { if (!bitti) { bitti = true; r(x); } };
    const ac = function () { try { const q = indexedDB.open('kk-uyandir'); q.onsuccess = function () { try { q.result.close(); } catch (e) { } son(true); }; q.onerror = function () { son(false); }; } catch (e) { son(false); } };
    ac(); setTimeout(function () { if (!bitti) ac(); }, 700); setTimeout(function () { son(false); }, 3000);
  });
  return _dmIdb;
}
// hata kodundan okunur metin
function kkHataMetin(e) {
  const c = String((e && (e.code || (e.type === 'error' && 'yukleme'))) || ''), m = String((e && e.message) || '');
  if (c === 'zaman-asimi' || /zaman-asimi/.test(m)) return kkL('sunucu yanıt vermedi; internet bağlantını kontrol edip tekrar dene', 'the server did not answer; check your connection and try again');
  if (c === 'yukleme' || (e && e.type === 'error')) return kkL('giriş servisi yüklenemedi (internet ya da içerik engelleyici)', 'the sign-in service could not load (network or content blocker)');
  if (/network-request-failed/.test(c)) return kkL('internet bağlantısı yok ya da zayıf', 'no or weak internet connection');
  if (/wrong-password|invalid-credential|invalid-login/.test(c)) return kkL('e-posta veya şifre hatalı', 'wrong e-mail or password');
  if (/user-not-found/.test(c)) return kkL('bu e-postayla kayıtlı hesap yok', 'no account with this e-mail');
  if (/email-already/.test(c)) return kkL('bu e-posta zaten kayıtlı', 'this e-mail is already registered');
  if (/weak-password/.test(c)) return kkL('şifre çok zayıf (en az 6 karakter)', 'password too weak (at least 6 characters)');
  if (/invalid-email/.test(c)) return kkL('geçersiz e-posta', 'invalid e-mail');
  if (/too-many-requests/.test(c)) return kkL('çok fazla deneme; biraz bekleyip tekrar dene', 'too many attempts; wait a bit and try again');
  if (/user-disabled/.test(c)) return kkL('bu hesap kapatılmış', 'this account is disabled');
  if (/requests-from-referer|unauthorized-domain|api-key/.test(c + m)) return kkL('bu adresten girişe izin verilmiyor (Firebase ayarı)', 'sign-in is not allowed from this address (Firebase setting)');
  if (/permission-denied/.test(c)) return kkL('sunucu izin vermedi (veritabanı kuralı)', 'the server refused (database rule)');
  if (/unavailable/.test(c)) return kkL('sunucuya ulaşılamıyor', 'the server is unreachable');
  return (c || m || kkL('bilinmeyen hata', 'unknown error')) + '';
}
function kkUygulamaMi() { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }

// mevcut bir bağlantı işlemini izle: sürerken çubukta gösterir, bitince o sırada çıkan bildirimi sonucu olarak yazar
function dmIzle(ad, metin, sessizArg) {
  const o = window[ad]; if (typeof o !== 'function' || o._dm) return;
  const w = async function () {
    const sessiz = sessizArg != null && arguments[sessizArg] === true;
    const id = kkDurum(metin, 'is', !sessiz), t0 = Date.now();
    try {
      const r = await o.apply(this, arguments);
      const ts = _dmSonToast && _dmSonToast.t >= t0 ? _dmSonToast.m : '';
      kkDurumBitir(id, ts || (sessiz ? kkL(metin.replace(/…$/, '') + ' · tamam', metin.replace(/…$/, '') + ' · done') : kkL(metin.replace(/…$/, '') + ' · bitti', metin.replace(/…$/, '') + ' · finished')), /başarısız|kurulamad|alınamad|yapılamad|kaydedilemed|yayınlanamad|bulunamad|katılınamad|gir$|giriş yap|hata|failed|could not/i.test(ts) ? 'hata' : 'ok');
      return r;
    } catch (e) { kkDurumBitir(id, metin.replace(/…$/, '') + ': ' + kkHataMetin(e), 'hata'); throw e; }
  };
  w._dm = 1; window[ad] = w;
}

function durumInit() {
  const st = document.createElement('style');
  st.textContent = '#kkDm{position:fixed;left:0;right:0;bottom:0;z-index:390;display:flex;align-items:center;gap:8px;min-height:30px;padding:5px 12px calc(5px + env(safe-area-inset-bottom,0px));background:rgba(28,22,15,.94);color:#F3E7CF;font-size:13px;font-weight:600;border:0;border-top:1px solid rgba(201,161,74,.5);width:100%;text-align:left;font-family:inherit;cursor:pointer;transform:translateY(110%);transition:transform .25s ease;box-sizing:border-box}' +
    '#kkDm.on{transform:none}#kkDm.hata{background:rgba(92,30,24,.95)}#kkDm.ok .dmi{color:#9fd49a}#kkDm .dmm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kkDm .dmg{opacity:.7;font-size:12px;white-space:nowrap}' +
    '.dmsp{display:inline-block;width:13px;height:13px;border:2px solid rgba(243,231,207,.35);border-top-color:#F3E7CF;border-radius:50%;animation:dmsp .8s linear infinite;vertical-align:-2px}@keyframes dmsp{to{transform:rotate(360deg)}}' +
    'body.er-durumlu #kkDm{bottom:22px}body.kkdm #toast{bottom:calc(46px + env(safe-area-inset-bottom,0px))!important}body.er-durumlu.kkdm #toast{bottom:calc(68px + env(safe-area-inset-bottom,0px))!important}' +
    '#kkDmL{position:fixed;left:8px;right:8px;bottom:calc(38px + env(safe-area-inset-bottom,0px));z-index:391;max-width:520px;margin:0 auto;max-height:55vh;overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 36px rgba(0,0,0,.35);padding:8px 12px}#kkDmL.hide{display:none}body.er-durumlu #kkDmL{bottom:60px}' +
    '#kkDmL .dmh{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:4px}.dmr{display:flex;gap:8px;padding:5px 0;border-top:1px solid var(--line);font-size:13px;line-height:1.35}.dmr.hata .dmrm{color:var(--lack)}.dmt{color:var(--mute);font-variant-numeric:tabular-nums;white-space:nowrap}.dmri{width:18px;text-align:center}.dmrm{flex:1;min-width:0}' +
    'body.er-bilgili #toast{bottom:calc(46px + env(safe-area-inset-bottom,0px))!important}body.er-durumlu.er-bilgili #toast{bottom:calc(68px + env(safe-area-inset-bottom,0px))!important}' +
    '#hesDurum{margin:8px 0 0;font-size:13px;font-weight:600;min-height:1em}#hesDurum.hata{color:var(--lack)}#hesDurum.ok{color:var(--acc2,var(--acc))}@media (prefers-reduced-motion:reduce){#kkDm{transition:none}.dmsp{animation-duration:2s}}';
  document.head.appendChild(st);
  const kurBar = function () {
  if (window.erBilgi) { _dmOrtak = true; _dmL.slice().reverse().forEach(function (e) { erBilgi.yaz(e.m, _dmAktif[e.id] ? 'bilgi' : e.tur, false); }); _dmL = []; _dmAktif = {}; return; }
  const b = document.createElement('button'); b.id = 'kkDm'; b.type = 'button'; b.setAttribute('aria-live', 'polite'); b.innerHTML = '<span class="dmi"></span><span class="dmm"></span><span class="dmg">' + kkL('Geçmiş ▴', 'History ▴') + '</span>'; document.body.appendChild(b);
  const p = document.createElement('div'); p.id = 'kkDmL'; p.className = 'hide'; p.setAttribute('role', 'dialog'); p.innerHTML = '<div class="dmh"><span>📋 ' + kkL('Son işlemler', 'Recent activity') + '</span><button class="mini" data-dmx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="dml"></div>'; document.body.appendChild(p);
  b.addEventListener('click', dmListeAc);
  p.addEventListener('click', function (e) { if (e.target.closest('[data-dmx]')) dmListeAc(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kurBar); else kurBar();
  // ekranda çıkan her bildirim geçmişe de yazılsın
  const t0 = window.toast; if (typeof t0 === 'function' && !t0._dm) { const tw = function (m) { try { _dmSonToast = { m: String(m), t: Date.now() }; kkDurum(String(m), /başarısız|kurulamad|alınamad|yapılamad|kaydedilemed|failed/i.test(String(m)) ? 'hata' : 'bilgi', false); } catch (e) { } return t0.apply(this, arguments); }; tw._dm = 1; window.toast = tw; }
  // internet bağlantısı
  if (!document.querySelector('script[src*="/js/site.js"]')) window.addEventListener('offline', function () { kkDurum(kkL('İnternet bağlantısı koptu; oyun çevrim dışı devam ediyor', 'Internet connection lost; the game carries on offline'), 'hata'); });
  if (!document.querySelector('script[src*="/js/site.js"]')) window.addEventListener('online', function () { kkDurum(kkL('İnternet bağlantısı geri geldi', 'Internet connection is back'), 'ag'); });
  // bağlantı işlemlerini izle
  dmIzle('bulutaKaydet', kkL('Buluta kaydediliyor…', 'Saving to the cloud…'), 0);
  dmIzle('yayinla', kkL('Krallık yayınlanıyor…', 'Publishing your kingdom…'), 0);
  dmIzle('loncaKur', kkL('Lonca kuruluyor…', 'Founding the guild…'));
  dmIzle('loncaKatil', kkL('Loncaya katılınıyor…', 'Joining the guild…'));
  dmIzle('loncaAyril', kkL('Loncadan ayrılınıyor…', 'Leaving the guild…'));
  dmIzle('arenaYenile', kkL('Arena listesi alınıyor…', 'Loading the arena list…'));
  // "Son işlemler" düğmesi: Ayarlar > Kayıt kartında
  const kbd = $('kBd'); if (kbd && !$('dmAcBtn')) { const x = document.createElement('button'); x.id = 'dmAcBtn'; x.className = 'sm g'; x.style.marginTop = '8px'; x.textContent = '📋 ' + kkL('Son işlemleri göster', 'Show recent activity'); x.onclick = dmListeAc; kbd.parentNode.insertBefore(x, kbd.nextSibling); }
  if (kkUygulamaMi() && !window.erBilgi && !document.querySelector('script[src*="/js/site.js"]')) kkDurum(kkL('Ana ekran uygulaması olarak açıldı. Bu uygulamanın kaydı ve hesap girişi Safari’den ve diğer ana ekran simgelerinden ayrı tutulur.', 'Opened as a Home Screen app. Its save and sign-in are kept separate from Safari and other Home Screen icons.'), 'bilgi', false);
  if (navigator.onLine === false) kkDurum(kkL('İnternet bağlantısı yok; oyun çevrim dışı çalışıyor', 'No internet connection; the game runs offline'), 'hata');
  setInterval(function () { if (!_dmOrtak && Object.keys(_dmAktif).length) dmCiz(); }, 1000);
}
