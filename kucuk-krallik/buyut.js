// Görsel büyütme: oyundaki resimlere dokununca büyük hali açılır.
// Tek başına duran resim (çanta simgesi, ayrıntı penceresindeki resim, portre…) → dokununca açılır.
// Bir düğmenin/kartın içindeki resim → o düğmenin işi bozulmasın diye basılı tutunca açılır.
(function () {
  const HARIC = ['tik', 'ogti', 'kkbyR'];
  function uygun(t) {
    if (!t || t.tagName !== 'IMG' || !t.closest('body') || t.closest('#hkM,#kkByt,svg')) return false;
    for (let i = 0; i < HARIC.length; i++) if (t.classList.contains(HARIC[i])) return false;
    return !!t.getAttribute('src');
  }
  // resmin bir düğmenin/tıklanır kartın içinde olup olmadığı (çevrilen komutan kartı hariç: orada resim büyür, kenar çevirir)
  function etkilesimli(t) {
    if (t.classList.contains('bimg')) return true;
    if (t.closest('.kmkf')) return false;
    for (let e = t.parentElement; e && e !== document.body; e = e.parentElement) {
      if (e.id === 'kkM' || e.getAttribute('role') === 'dialog') return false;
      if (/^(BUTTON|A|LABEL|SELECT|SUMMARY)$/.test(e.tagName) || e.getAttribute('role') === 'button' || e.hasAttribute('onclick')) return true;
      try { if (getComputedStyle(e).cursor === 'pointer') return true; } catch (x) { }
    }
    return false;
  }
  function buyukYol(src) {
    return src.replace(/(kucuk-krallik\/birim\/[a-z0-9_]+)-k\.webp/i, '$1.webp?v=2');
  }
  function baslik(t) {
    const q = function (sel, ic) { const c = t.closest(sel), b = c && c.querySelector(ic); return b ? b.textContent : ''; };
    let s = q('.cnte', '.cntm>b') || q('.kmk', '.kmka') || q('.kahrow', '.kahmid>b') || q('.ogsf', 'b') || q('.ogrow', 'b') || q('.bdk,.bdt,.bumk,.kmkdt', '.bdh b');
    if (!s) { const m = t.closest('#kkM'), h = m && m.querySelector('h3,.kkMb>b,.mh,b'); if (h && t.closest('.kmkdt,.bdt,.bumk')) s = h.textContent; }
    s = (s || '').replace(/\s+/g, ' ').trim();
    return s.length > 48 ? s.slice(0, 46) + '…' : s;
  }
  function ac(t) {
    let m = document.getElementById('kkByt');
    if (!m) {
      m = document.createElement('div'); m.id = 'kkByt'; m.setAttribute('role', 'dialog');
      m.innerHTML = '<div class="kbyk"><img class="kkbyR" alt=""><b></b></div><button class="kbyx" aria-label="Kapat">✕</button>';
      m.addEventListener('click', function (e) { e.stopPropagation(); kapat(); });
      document.body.appendChild(m);
    }
    const im = m.querySelector('img'), b = m.querySelector('b'), y = buyukYol(t.currentSrc || t.getAttribute('src'));
    im.src = y; im.onerror = function () { im.onerror = null; im.src = t.currentSrc || t.src; };
    const s = baslik(t); b.textContent = s; b.style.display = s ? '' : 'none';
    m.classList.add('on');
    try { if (typeof sfx === 'function') sfx('tik'); } catch (x) { }
  }
  function kapat() { const m = document.getElementById('kkByt'); if (m) m.classList.remove('on'); }
  window.kkBuyutAc = ac;

  let yut = 0;
  // dokunma: tek başına duran resim
  document.addEventListener('click', function (e) {
    if (yut && Date.now() - yut < 700) { e.preventDefault(); e.stopPropagation(); yut = 0; return; }
    const t = e.target; if (!uygun(t) || etkilesimli(t)) return;
    e.preventDefault(); e.stopPropagation(); ac(t);
  }, true);
  // basılı tutma: düğme/kart içindeki resim
  let zm = null, x0 = 0, y0 = 0;
  function iptal() { if (zm) { clearTimeout(zm); zm = null; } }
  document.addEventListener('pointerdown', function (e) {
    iptal(); const t = e.target; if (!uygun(t) || !etkilesimli(t)) return;
    x0 = e.clientX; y0 = e.clientY;
    zm = setTimeout(function () { zm = null; yut = Date.now(); ac(t); }, 450);
  }, true);
  document.addEventListener('pointermove', function (e) { if (zm && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) iptal(); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, iptal, true); });
  document.addEventListener('contextmenu', function (e) { if (uygun(e.target)) e.preventDefault(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });

  const st = document.createElement('style');
  st.textContent = 'body img{-webkit-touch-callout:none;-webkit-user-drag:none}' +
    '#kkByt{position:fixed;inset:0;z-index:500;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(8,10,9,.78);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);cursor:zoom-out}' +
    '#kkByt.on{display:flex;animation:kbyf .18s ease-out}' +
    '#kkByt .kbyk{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:100%}' +
    '#kkByt img{width:min(86vw,62vh,440px);height:auto;aspect-ratio:1/1;object-fit:contain;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 0 2px rgba(233,200,74,.35);background:rgba(0,0,0,.2);animation:kbyz .2s ease-out}' +
    '#kkByt b{color:#f3e6c4;font-size:16px;text-align:center;text-shadow:0 1px 3px #000}' +
    '#kkByt .kbyx{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:40px!important;min-width:0!important;height:40px;min-height:0;padding:0!important;border-radius:50%!important;box-shadow:none;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:18px}' +
    '@keyframes kbyf{from{opacity:0}to{opacity:1}}@keyframes kbyz{from{transform:scale(.85)}to{transform:none}}' +
    '.cnti .eik,.kmkdt img,.kmkf img,.bdimg,.ogpor,.kahic img,#aPorOn img{cursor:zoom-in}';
  document.head.appendChild(st);
})();
