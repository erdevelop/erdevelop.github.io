/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · oyun kontrolleri: tam ekran düğmesi ve ayarlanabilir ses düzeyi
   Oyun sayfasının <head> bölümüne, oyunun kendi betiklerinden ÖNCE eklenir:
     <script src="/js/oyun-kontrol.js" data-yer=".ust" data-once="[data-dil-btn]" data-sinif="dug"></script>
   Seçenekler (hepsi isteğe bağlı):
     data-yer     düğmelerin ekleneceği kapsayıcı (CSS seçici). Yoksa sağ üstte yüzen küçük bir grup oluşur.
     data-once    kapsayıcının içinde, düğmelerin önüne ekleneceği öğe (yoksa sona eklenir).
     data-sinif   düğmelere verilecek sınıf (sayfanın kendi düğme görünümü için).
     data-sesbtn  sayfada zaten olan ses düğmesi: ona dokununca ses düzeyi penceresi açılır, ayrı ses düğmesi eklenmez.
     data-tam="0" tam ekran düğmesi ekleme.
   Ses düzeyi bütün oyunlar için ortaktır (localStorage: erdevelop-ses). Web Audio ve <audio> sesleri ile sesli okuma bu düzeyle çarpılır. */
(function () {
  'use strict';
  var BET = document.currentScript || {}, ayar = function (k) { return BET.getAttribute ? BET.getAttribute('data-' + k) : null; };
  var DK = 'erdevelop-ses', duzey = 0.8, sessiz = false, gainler = [], medyalar = [];
  try { var o = JSON.parse(localStorage.getItem(DK) || 'null'); if (o) { duzey = Math.min(1, Math.max(0, +o.d)); sessiz = !!o.m; } } catch (e) { }
  var etkin = function () { return sessiz ? 0 : duzey; };

  /* --- Web Audio: her yeni sesin çıkışı ortak bir ses düzeyi düğümünden geçer --- */
  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !AC.__erdevelop) {
    var tani = Object.getOwnPropertyDescriptor((window.BaseAudioContext || AC).prototype, 'destination');
    var Sar = function (a, b) {
      var c = arguments.length > 1 ? new AC(a, b) : arguments.length ? new AC(a) : new AC();
      try {
        var gercek = tani && tani.get ? tani.get.call(c) : c.destination, g = c.createGain();
        g.gain.value = etkin(); g.connect(gercek);
        Object.defineProperty(c, 'destination', { get: function () { return g; }, configurable: true });
        g.maxChannelCount = gercek.maxChannelCount; gainler.push({ g: g, c: c });
      } catch (e) { }
      return c;
    };
    Sar.prototype = AC.prototype; Sar.__erdevelop = true;
    try { Object.getOwnPropertyNames(AC).forEach(function (k) { if (!(k in Sar)) try { Sar[k] = AC[k]; } catch (e) { } }); } catch (e) { }
    if (window.AudioContext) window.AudioContext = Sar;
    if (window.webkitAudioContext) window.webkitAudioContext = Sar;
  }

  /* --- <audio>/<video>: oyunun istediği ses düzeyi × ortak düzey --- */
  var HM = window.HTMLMediaElement && HTMLMediaElement.prototype, vd = HM && Object.getOwnPropertyDescriptor(HM, 'volume');
  if (vd && vd.set && !HM.__erdevelop) {
    HM.__erdevelop = true;
    var kaydet = function (el) { if (medyalar.indexOf(el) < 0) medyalar.push(el); };
    Object.defineProperty(HM, 'volume', { configurable: true, enumerable: true,
      get: function () { return this.__erv != null ? this.__erv : vd.get.call(this); },
      set: function (v) { this.__erv = v; kaydet(this); try { vd.set.call(this, Math.max(0, Math.min(1, v * etkin()))); } catch (e) { } } });
    var oynat = HM.play;
    HM.play = function () { kaydet(this); try { vd.set.call(this, Math.max(0, Math.min(1, (this.__erv != null ? this.__erv : 1) * etkin()))); } catch (e) { } return oynat.apply(this, arguments); };
  }

  /* --- sesli okuma --- */
  try { var ss = window.speechSynthesis, konus = ss && ss.speak;
    if (konus) ss.speak = function (u) { try { if (u.__erv == null) u.__erv = u.volume; u.volume = Math.max(0, Math.min(1, u.__erv * etkin())); } catch (e) { } return konus.call(ss, u); }; } catch (e) { }

  function uygula() {
    var v = etkin();
    gainler.forEach(function (x) { try { x.g.gain.setTargetAtTime(v, x.c.currentTime, 0.02); } catch (e) { try { x.g.gain.value = v; } catch (e2) { } } });
    medyalar.forEach(function (el) { try { vd.set.call(el, Math.max(0, Math.min(1, (el.__erv != null ? el.__erv : 1) * v))); } catch (e) { } });
    try { localStorage.setItem(DK, JSON.stringify({ d: duzey, m: sessiz })); } catch (e) { }
    ikon();
  }
  window.erSes = { duzey: function () { return etkin(); }, ayarla: function (d) { duzey = Math.max(0, Math.min(1, d)); sessiz = false; uygula(); } };
  addEventListener('storage', function (e) { if (e.key === DK) { try { var o = JSON.parse(e.newValue); duzey = +o.d; sessiz = !!o.m; uygula(); } catch (x) { } } });

  /* --- arayüz --- */
  var EN = function () { return (document.documentElement.lang || '').slice(0, 2) === 'en'; };
  var T = function (tr, en) { return EN() ? en : tr; };
  var sesBtn = null, kendiSes = false;
  function ikon() { if (!sesBtn || !kendiSes) return; var v = etkin(); sesBtn.textContent = v <= 0 ? '🔇' : v < 0.5 ? '🔉' : '🔊'; }
  var stil = function () {
    if (document.getElementById('er-ok-stil')) return;
    var s = document.createElement('style'); s.id = 'er-ok-stil';
    s.textContent = '.er-ok-grup{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 8px);z-index:2147483000;display:flex;gap:6px}'
      + '.er-ok-d{width:38px;height:38px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:rgba(20,22,28,.55);color:#fff;font-size:17px;line-height:1;display:grid;place-items:center;cursor:pointer;padding:0;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}'
      + '.er-ok-d:hover{background:rgba(20,22,28,.75)}.er-ok-d svg{width:17px;height:17px}'
      + '.er-ok-y{height:36px;min-width:36px;padding:0 9px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.35));background:var(--card,#fff);color:inherit;font-size:16px;line-height:1;display:inline-grid;place-items:center;cursor:pointer;margin-left:6px}.er-ok-y svg{width:16px;height:16px}'
      + '.er-ok-pen{position:fixed;z-index:2147483001;width:230px;background:#fff;color:#111;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px 14px;font:14px/1.4 system-ui,-apple-system,Segoe UI,sans-serif}'
      + '@media (prefers-color-scheme:dark){.er-ok-pen{background:#1d2128;color:#eef}}'
      + '.er-ok-pen b{display:flex;justify-content:space-between;margin-bottom:6px}.er-ok-pen input{width:100%;accent-color:#3b82f6}'
      + '.er-ok-pen button{margin-top:8px;width:100%;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:10px;padding:7px;font:inherit;cursor:pointer}';
    document.head.appendChild(s);
  };
  var pen = null;
  function pencere(btn) {
    if (pen) { pen.remove(); pen = null; return; }
    pen = document.createElement('div'); pen.className = 'er-ok-pen'; pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-label', T('Ses düzeyi', 'Volume'));
    pen.innerHTML = '<b><span>' + T('Ses düzeyi', 'Volume') + '</span><span class="y"></span></b><input type="range" min="0" max="100" step="5" aria-label="' + T('Ses düzeyi', 'Volume') + '"><button type="button" class="m"></button>';
    var r = pen.querySelector('input'), y = pen.querySelector('.y'), m = pen.querySelector('.m');
    var yaz = function () { r.value = Math.round(duzey * 100); y.textContent = sessiz ? T('kapalı', 'muted') : '%' + Math.round(duzey * 100); m.textContent = sessiz ? T('🔊 Sesi aç', '🔊 Unmute') : T('🔇 Sesi kapat', '🔇 Mute'); };
    r.oninput = function () { duzey = r.value / 100; sessiz = duzey <= 0; uygula(); yaz(); };
    m.onclick = function () { sessiz = !sessiz; if (!sessiz && duzey <= 0) duzey = 0.5; uygula(); yaz(); };
    yaz(); document.body.appendChild(pen);
    var k = btn.getBoundingClientRect(), w = 230;
    pen.style.top = Math.min(innerHeight - pen.offsetHeight - 8, k.bottom + 8) + 'px';
    pen.style.left = Math.max(8, Math.min(innerWidth - w - 8, k.right - w)) + 'px';
    setTimeout(function () { document.addEventListener('pointerdown', function dis(e) { if (pen && !pen.contains(e.target) && e.target !== btn && !btn.contains(e.target)) { pen.remove(); pen = null; document.removeEventListener('pointerdown', dis, true); } }, true); }, 0);
  }
  var IC_AC = '<svg width="1.15em" height="1.15em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>';
  var IC_KAPA = '<svg width="1.15em" height="1.15em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4"/></svg>';
  function kur() {
    var yerSec = ayar('yer'), sinif = ayar('sinif'), yer = yerSec && document.querySelector(yerSec);
    var grup = null, ekle = function (b) {
      if (!grup) { if (yer) grup = yer; else { stil(); grup = document.createElement('div'); grup.className = 'er-ok-grup'; document.body.appendChild(grup); } }
      if (!yer) b.classList.add('er-ok-d'); else { b.style.flex = 'none'; if (!sinif) b.classList.add('er-ok-y'); } if (sinif) sinif.split(' ').forEach(function (c) { if (c) b.classList.add(c); });
      var once = yer && ayar('once') && yer.querySelector(ayar('once')); if (once) once.parentNode.insertBefore(b, once); else grup.appendChild(b);
    };
    stil();
    /* ses */
    var var_ = ayar('sesbtn') && document.querySelector(ayar('sesbtn'));
    if (var_) {
      try { if (/🔇/.test(var_.textContent)) var_.click(); if (window.FX && FX.muted && FX.toggle) FX.toggle(); } catch (e) { }
      var yeni = var_.cloneNode(true); var_.parentNode.replaceChild(yeni, var_); sesBtn = yeni;
      yeni.title = T('Ses düzeyi', 'Volume'); yeni.setAttribute('aria-label', T('Ses düzeyi', 'Volume'));
      yeni.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pencere(yeni); }, true);
    } else if (ayar('ses') !== '0') {
      var b = document.createElement('button'); b.type = 'button'; b.title = T('Ses düzeyi', 'Volume'); b.setAttribute('aria-label', T('Ses düzeyi', 'Volume'));
      b.onclick = function () { pencere(b); }; sesBtn = b; kendiSes = true; ekle(b); ikon();
    }
    /* tam ekran */
    var el = document.documentElement, ac = el.requestFullscreen || el.webkitRequestFullscreen, kapat = document.exitFullscreen || document.webkitExitFullscreen;
    if (ayar('tam') !== '0' && ac && kapat) {
      var t = document.createElement('button'); t.type = 'button'; t.title = T('Tam ekran', 'Full screen'); t.setAttribute('aria-label', T('Tam ekran', 'Full screen')); t.innerHTML = IC_AC;
      var acik = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
      t.onclick = function () { try { var p = acik() ? kapat.call(document) : ac.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function () { }); } catch (e) { } };
      var g = function () { t.innerHTML = acik() ? IC_KAPA : IC_AC; t.title = acik() ? T('Tam ekrandan çık', 'Exit full screen') : T('Tam ekran', 'Full screen'); setTimeout(function () { dispatchEvent(new Event('resize')); }, 80); };
      document.addEventListener('fullscreenchange', g); document.addEventListener('webkitfullscreenchange', g);
      ekle(t);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
