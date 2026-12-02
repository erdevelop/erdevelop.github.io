/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Organizma serisi · haftalık "en hızlılar" tablosu ve sonuç paylaşma (Yaratık, Yuva, Kabile, Şehir).
   Kayıt: Firebase RTDB organizma/r/<oyun><yılHafta>/<uid> = { n: ad, s: 86400 - süre(sn), m: ek sayı }.
   Bu yol Organizma'nın rekor kuralını kullanır (s ≤ 86400, m ≤ 4000, yalnızca daha iyi puan yazılabilir); yeni kural gerekmez.
   Kullanım: erSeriTablo.kart(kapsayıcı, 'yaratik', süreSn, ekSayı) — sonuç ekranına tablo + paylaş düğmesi koyar.
   erSeriTablo.liste(kapsayıcı, 'yaratik') — yalnızca tablo (Yolculuk sayfası). */
(function () {
  'use strict';
  var AD = {
    yaratik: ['🐟 Yaratık', '🐟 Creature', 'karşı kıyıya ulaştım', 'reached the far shore', '🧬 nesil', '🧬 gen.'],
    yuva: ['🦎 Yuva', '🦎 Nest', 'türümü yaylaya taşıdım', 'brought my species to the plateau', '🦴 av', '🦴 kills'],
    kabile: ['🔥 Kabile', '🔥 Tribe', 'köyümü kurdum', 'founded my village', '👥 kişi', '👥 people'],
    sehir: ['🏛 Şehir', '🏛 City', 'şehir devletimi kurdum', 'founded my city-state', '👥 nüfus', '👥 pop.']
  };
  var en = function () { return window.erDil ? window.erDil.lang === 'en' : /^en/i.test(document.documentElement.lang || ''); };
  var T = function (a, b) { return en() ? b : a; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var sure = function (s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, n = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(n).padStart(2, '0'); };
  function hafta() {   // İstanbul saatine göre ISO hafta: YYYYWW
    var d = new Date(Date.now() + 3 * 3600e3); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    var g = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - g); var y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return d.getUTCFullYear() * 100 + Math.ceil(((d - y0) / 864e5 + 1) / 7);
  }
  function nick() { try { var k = JSON.parse(localStorage.getItem('organizma-kayit') || '{}') || {}; return String(k.nick || '').trim().slice(0, 16) || T('Oyuncu', 'Player'); } catch (e) { return T('Oyuncu', 'Player'); } }
  var yukle = function (src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  var FB = null;
  function fb() {
    if (FB) return FB;
    return FB = (async function () {
      var V = '10.12.2'; if (!window.firebase || !firebase.database) for (var n of ['app', 'auth', 'database']) await yukle('https://www.gstatic.com/firebasejs/' + V + '/firebase-' + n + '-compat.js');
      var app = firebase.apps.find(function (a) { return a.name === 'seri'; }) || firebase.initializeApp({ apiKey: 'AIzaSyCQly5YyU9TNMfvZNBVA1UPZuglO8Rzogo', authDomain: 'mesaj1-fc2c5.firebaseapp.com', databaseURL: 'https://mesaj1-fc2c5-default-rtdb.firebaseio.com', projectId: 'mesaj1-fc2c5', appId: '1:835014166916:web:f47e7f8ec1641bc44c75d1' }, 'seri');
      var u = (await firebase.auth(app).signInAnonymously()).user; return { db: firebase.database(app), uid: u.uid };
    })().catch(function (e) { FB = null; throw e; });
  }
  var stil = document.createElement('style');
  stil.textContent = '.stb{margin:12px 0 4px;padding:10px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.22);text-align:left;font-size:13.5px}'
    + '.stb h4{margin:0 0 6px;font-size:13px;letter-spacing:.03em;opacity:.9}.stb ol{margin:0;padding:0;list-style:none;counter-reset:s}.stb li{display:flex;gap:8px;padding:3px 0;counter-increment:s}'
    + '.stb li::before{content:counter(s);width:18px;opacity:.6;text-align:right}.stb li b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.stb li.sen{color:#9FF0C8}.stb li.bos{counter-increment:none}.stb li.bos::before{content:none}.stb li span{opacity:.75}'
    + '.stb .stbP{display:flex;gap:8px;margin-top:8px}.stb .stbP button{flex:1;padding:8px 10px;border-radius:11px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:inherit;font:inherit;font-weight:800;cursor:pointer}.stb small{opacity:.7}';
  (document.head || document.documentElement).appendChild(stil);
  function listeCiz(el, oyun, L, uid) {
    var A = AD[oyun], ol = el.querySelector('ol'); if (!ol) return;
    if (!L || !L.length) { ol.innerHTML = '<li class="bos"><small>' + T('Bu hafta henüz kimse bitirmedi. İlk sen ol!', 'Nobody has finished this week yet. Be the first!') + '</small></li>'; return; }
    ol.innerHTML = L.map(function (r) { return '<li class="' + (r.u === uid ? 'sen' : '') + '"><b>' + esc(r.n) + '</b><span>' + (r.m ? (r.m + ' ' + T(A[4], A[5]).split(' ').pop() + ' · ') : '') + '⏱ ' + sure(86400 - r.s) + '</span></li>'; }).join('');
  }
  async function oku(oyun, n) {
    var f = await fb(), s = await f.db.ref('organizma/r/' + oyun + hafta()).orderByChild('s').limitToLast(n || 10).once('value'), L = [];
    s.forEach(function (c) { var v = c.val() || {}; L.push({ u: c.key, n: String(v.n || '?').slice(0, 16), s: +v.s || 0, m: v.m | 0 }); }); L.reverse(); return { L: L, uid: f.uid };
  }
  function iskelet(el, oyun, kisa) {
    el.classList.add('stb'); el.innerHTML = '<h4>' + (kisa ? '' : '🏆 ' + T('Bu haftanın en hızlıları', 'Fastest this week') + ' · ') + T(AD[oyun][0], AD[oyun][1]) + '</h4><ol><li class="bos"><small>⏳ ' + T('Tablo yükleniyor…', 'Loading the table…') + '</small></li></ol>';
  }
  window.erSeriTablo = {
    liste: function (el, oyun) {
      if (!el || !AD[oyun]) return; iskelet(el, oyun, true);
      oku(oyun).then(function (r) { listeCiz(el, oyun, r.L, r.uid); }).catch(function () { var ol = el.querySelector('ol'); if (ol) ol.innerHTML = '<li class="bos"><small>' + T('Tablo şu an açılamadı.', 'The table could not be loaded right now.') + '</small></li>'; });
    },
    kart: function (el, oyun, sureSn, ek, hizli) {   // hizli: hızlı oyun modu, tabloya yazılmaz
      if (!el || !AD[oyun]) return; var A = AD[oyun], s = Math.max(1, Math.min(86399, 86400 - Math.round(sureSn))), m = Math.max(0, Math.min(4000, ek | 0)), ad = nick();
      iskelet(el, oyun);
      var p = document.createElement('div'); p.className = 'stbP'; p.innerHTML = '<button type="button">📤 ' + T('Sonucu paylaş', 'Share your result') + '</button>'; el.appendChild(p);
      p.firstChild.onclick = function () {
        var metin = T(A[0] + "'da " + A[2] + ': ⏱ ' + sure(sureSn) + '! Sen kaç dakikada yaparsın?', 'In ' + A[1] + ' I ' + A[3] + ' in ⏱ ' + sure(sureSn) + '! How fast can you do it?'), url = location.origin + '/' + oyun + '.html' + (en() ? '?lang=en' : ''), b = p.firstChild;
        try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'seri-paylas/' + oyun, title: 'Seri paylaş: ' + oyun, event: true }); } catch (e) { }
        if (navigator.share) navigator.share({ title: T(A[0], A[1]), text: metin, url: url }).catch(function () { });
        else if (navigator.clipboard) navigator.clipboard.writeText(metin + ' ' + url).then(function () { b.textContent = '✅ ' + T('Kopyalandı', 'Copied'); setTimeout(function () { b.textContent = '📤 ' + T('Sonucu paylaş', 'Share your result'); }, 2000); });
      };
      (async function () {
        var f = await fb(), r = f.db.ref('organizma/r/' + oyun + hafta() + '/' + f.uid), e = (await r.once('value')).val();
        if (!hizli && sureSn >= 60 && (!e || +e.s < s)) await r.set({ n: ad, s: s, m: m }).catch(function () { });
        var o = await oku(oyun); listeCiz(el, oyun, o.L, o.uid);
        if (hizli) { var li0 = document.createElement('li'); li0.className = 'bos'; li0.innerHTML = '<small>⚡ ' + T('Hızlı oyun süreleri tabloya girmez.', 'Quick game times are not added to the table.') + '</small>'; el.querySelector('ol').appendChild(li0); return; }
        if (!o.L.some(function (x) { return x.u === o.uid; })) { var li = document.createElement('li'); li.className = 'sen'; li.classList.add('bos'); li.innerHTML = '<b>' + esc(ad) + ' · ' + T('sen', 'you') + '</b><span>⏱ ' + sure(86400 - Math.max(s, e ? +e.s : 0)) + '</span>'; el.querySelector('ol').appendChild(li); }
      })().catch(function () { var ol = el.querySelector('ol'); if (ol) ol.innerHTML = '<li class="bos"><small>' + T('Tablo şu an açılamadı; sonucunu yine de paylaşabilirsin.', 'The table could not be loaded; you can still share your result.') + '</small></li>'; });
    },
    hafta: hafta
  };
})();
