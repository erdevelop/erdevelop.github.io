// Görsel büyütme: oyundaki resimlere dokununca büyük hali açılır.
// Tek başına duran resim (çanta simgesi, ayrıntı penceresindeki resim, portre…) → dokununca açılır.
// Bir düğmenin/kartın içindeki resim → o düğmenin işi bozulmasın diye basılı tutunca açılır.
(function () {
  const HARIC = ['tik', 'ogti', 'kkbyR'];
  function uygun(t) {
    if (!t || t.tagName !== 'IMG' || !t.closest('body') || t.closest('#hkM,#kkByt,svg,#otkpv .otkc,#otkpv .otks')) return false;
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
    return s.length > 60 ? s.slice(0, 58) + '…' : s;
  }
  function L(a, b) { return typeof kkL === 'function' ? kkL(a, b) : a; }
  function T(x) { return typeof kkT === 'function' ? kkT(x) : x; }
  function duz(h) { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function sayi(n) { return typeof fmt === 'function' ? fmt(n) : String(n); }
  // resmin yolundan ne olduğunu bul: { ad, satir, ack }
  function bilgi(t) {
    const src = t.getAttribute('src') || '', B = { ad: baslik(t), satir: '', ack: '' };
    let m;
    try {
      if ((m = /esya\/([a-z0-9_]+)\.webp/i.exec(src))) {
        const id = m[1];
        if (typeof ESYA !== 'undefined' && ESYA[id]) { const E = ESYA[id], n = (typeof canta === 'function' ? canta()[id] : 0) || 0; B.ad = L(E.n[0], E.n[1]); B.satir = L('Sende: ', 'You have: ') + sayi(n); B.ack = L(E.d[0], E.d[1]); const z = typeof esyaSimdi === 'function' ? esyaSimdi(id) : ''; if (z) B.simdi = L('Şimdi kullanırsan: ', 'If you use it now: ') + z; }
        else if (typeof CANTA_SANAL !== 'undefined') { const o = CANTA_SANAL.find(function (x) { return x.r === id; }); if (o) { const ek = o.ek ? o.ek() : ''; B.ad = L(o.n[0], o.n[1]); B.satir = L('Sende: ', 'You have: ') + sayi(o.say() || 0) + (ek ? ' · ' + ek : ''); B.ack = L(o.d[0], o.d[1]); } }
      } else if ((m = /komutan\/([a-z0-9_]+)\.webp/i.exec(src)) && typeof komkDef === 'function') {
        const def = komkDef(m[1]); if (def) {
          const K = komk(), c = K.k[def.id], bio = (typeof KOMK_BIO !== 'undefined' && KOMK_BIO[def.id]) || {};
          B.ad = komkAd(def);
          const nad = (typeof KOMK_NAD !== 'undefined' && KOMK_NAD[def.r]) || null;
          B.satir = (c ? '★'.repeat(c.y || 1) + ' · ' + L('Sv ', 'Lv ') + c.sv + '/' + komkCap(c) + (K.ak === def.id ? ' · ' + L('Baş komutan', 'Commander') : '') : L('Henüz sende değil', 'Not yours yet')) + ' · ' + (nad ? L(nad[0], nad[1]) + ' · ' : '') + L(def.d, def.de);
          B.ack = bio.b ? L(bio.b[0], bio.b[1]) : '';
        }
      } else if ((m = /rutbe\/r(\d)\.webp/i.exec(src)) && typeof KOMK_RUTBE !== 'undefined') {
        const i = +m[1], R = KOMK_RUTBE[i]; if (R) { B.ad = L(R.ad[0], R.ad[1]); B.satir = L('Rütbe kartı · 📜 ' + R.ep + ' bilgi kitabı', 'Rank card · 📜 ' + R.ep + ' knowledge books'); const bb = KOMK_RUTBE_BIO && KOMK_RUTBE_BIO[i]; B.ack = bb ? L(bb[0], bb[1]) : ''; }
      } else if ((m = /birim\/([a-z0-9_]+?)(-k)?\.webp/i.exec(src)) && typeof U !== 'undefined' && U[m[1]]) {
        const k = m[1], u = U[k]; B.ad = T(u.n);
        if (typeof buYerler === 'function') { const y = buYerler(k); B.satir = L('Ordunda: ', 'In your army: ') + sayi(y.ev + y.egit + y.sefer + y.revir) + (y.sefer ? ' · ' + L('seferde ', 'marching ') + sayi(y.sefer) : '') + (y.revir ? ' · ' + L('yaralı ', 'wounded ') + sayi(y.revir) : ''); }
        const g = (u.g || []).map(T).join(', '), z = (u.z || []).map(T).join(', ');
        B.ack = (g ? L('Üstün olduğu: ', 'Strong against: ') + g + '. ' : '') + (z ? L('Zayıf olduğu: ', 'Weak against: ') + z + '.' : '');
      } else if ((m = /bina\/([a-z0-9_]+)\.webp/i.exec(src)) && typeof D !== 'undefined' && D[m[1]]) {
        const k = m[1], l = (S.lv && S.lv[k]) || 0; B.ad = T(D[k].n);
        B.satir = l ? L('Seviye ', 'Level ') + l : L('Henüz kurulmadı', 'Not built yet');
        if (typeof effText === 'function') B.ack = (l ? L('Sonraki seviyede: ', 'Next level: ') : L('Kurulunca: ', 'Once built: ')) + duz(effText(k, l));
      } else if ((m = /kahraman\/([a-z]+)-[ek]\.webp/i.exec(src)) && typeof KAHS !== 'undefined' && KAHS[m[1]]) {
        const K = KAHS[m[1]]; B.satir = (K.i || '') + ' ' + L(K.n, K.ne); if (!B.ad) B.ad = L(K.n, K.ne); B.ack = L(K.d, K.de);
      }
    } catch (x) { }
    return B;
  }
  function ac(t) {
    let m = document.getElementById('kkByt');
    if (!m) {
      m = document.createElement('div'); m.id = 'kkByt'; m.setAttribute('role', 'dialog');
      m.innerHTML = '<div class="kbyk card"><img class="kkbyR" alt=""><div class="kbyb"><b class="kbya"></b><small class="kbys"></small><p class="kbyd"></p><p class="kbyz"></p></div></div><button class="kbyx" aria-label="Kapat">✕</button>';
      m.addEventListener('click', function (e) { e.stopPropagation(); kapat(); });
      document.body.appendChild(m);
    }
    const im = m.querySelector('img'), b = m.querySelector('.kbya'), y = buyukYol(t.currentSrc || t.getAttribute('src'));
    im.src = y; im.onerror = function () { im.onerror = null; im.src = t.currentSrc || t.src; };
    const B = bilgi(t), ad = (B.ad || '').trim();
    b.textContent = ad; b.style.display = ad ? '' : 'none';
    const sa = m.querySelector('.kbys'), dk = m.querySelector('.kbyd');
    sa.textContent = B.satir || ''; sa.style.display = B.satir ? '' : 'none';
    dk.textContent = B.ack || ''; dk.style.display = B.ack ? '' : 'none';
    const zz = m.querySelector('.kbyz'); if (zz) { zz.textContent = B.simdi || ''; zz.style.display = B.simdi ? '' : 'none'; }
    m.querySelector('.kbyb').style.display = (ad || B.satir || B.ack) ? '' : 'none';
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
    '#kkByt .kbyk{display:flex;flex-direction:column;align-items:stretch;gap:0;width:min(88vw,62vh,440px);max-height:calc(100vh - 40px);overflow:auto;padding:0!important;margin:0!important;border-radius:16px!important;box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 0 2px rgba(233,200,74,.35)!important;cursor:default}' +
    '#kkByt img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;border-radius:16px 16px 0 0;background:rgba(0,0,0,.2);animation:kbyz .2s ease-out}' +
    '#kkByt .kbyb{display:flex;flex-direction:column;gap:3px;padding:11px 14px 13px;text-align:left}#kkByt .kbya{font-size:17px;color:var(--ink)}#kkByt .kbys{font-size:12.5px;font-weight:700;color:var(--gold,#9a6a06)}#kkByt .kbyz{margin:4px 0 0;padding:7px 10px;border-radius:9px;font-size:13.5px;font-weight:700;line-height:1.4;color:var(--ink);background:color-mix(in srgb,var(--gold,#C9A145) 16%,transparent)}#kkByt .kbyd{margin:3px 0 0;font-size:13.5px;line-height:1.45;color:var(--ink)}' +
    '#kkByt .kbyx{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:40px!important;min-width:0!important;height:40px;min-height:0;padding:0!important;border-radius:50%!important;box-shadow:none;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:18px}' +
    '@keyframes kbyf{from{opacity:0}to{opacity:1}}@keyframes kbyz{from{transform:scale(.85)}to{transform:none}}' +
    '.cnti .eik,.kmkdt img,.kmkf img,.bdimg,.ogpor,.kahic img,#aPorOn img{cursor:zoom-in}';
  document.head.appendChild(st);
})();
