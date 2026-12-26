/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.227: Krallıklar haritası (Erdal) — şehir → dünya haritası → krallıklar haritası
   · Dünya haritasında en uzak ölçekten sonra parmaklar kısılmaya devam edilirse bulut gelir, "Bırak: krallıklar haritası" yazar;
     bırakınca bütün 127×127 dünya tek ekranda, sade bir görünümle açılır (gecis.js kzHarCek/kzHarBirak, fare tekeri, − düğmesi).
   · Görünenler: kara/su renkleri, merkezde Saray, lonca bölgeleri renkli alan + lonca adı, her gerçek oyuncunun kalesi
     (kendi kalen altın, lonca arkadaşların mavi, öteki loncalar kendi renginde, loncasızlar mor). Adlar çakışmadan sığdığınca yazılır.
   · Bir kaleye, saraya ya da boş bir yere dokununca kısa kart; "📍 Oraya git" o noktadan normal haritaya yakınlaşır.
     Krallıklar haritasında parmakları açmak da (ya da tekeri yakınlaştırma yönünde çevirmek) parmakların ortasına iner.
   · Okuma: kale yerleri ortak haritanın kk_yer okumasından (ek okuma yok); adlar için kingdoms en sık 10 dakikada bir, yalnız bu
     görünüm açılınca, en çok 150 kayıt. Yeni koleksiyon ya da kural yok. */
(function () {
  const AD_OKU = 10 * 6e4, AD_EN = 150, GUN30 = 30 * 864e5;
  const BEN = '#F2C14E', LON = '#4F8FD6', OTE = '#9A6FD0', RENK = ['#B4472F', '#8B4FA8', '#C98A1E', '#2F8F6B', '#A8436F', '#6A7A2A', '#3F8FA8', '#9C5A2E'];
  const A = { t: 0, m: {}, mesgul: false };   // uid → kingdoms kaydı (ad, sv, skor, kupa, t)
  let Z = null, IMG = null, IMGK = '', SEC = null, PUAN = [], acik = false;

  function L(tr, en) { return typeof kkL === 'function' ? kkL(tr, en) : tr; }
  function esc(s) { return typeof kkEsc === 'function' ? kkEsc(s) : String(s == null ? '' : s).replace(/[&<>"]/g, ''); }
  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0); }

  /* ---------- veri ---------- */
  async function adOku(zorla) {
    if (A.mesgul || typeof bulut !== 'function') return;
    if (!zorla && Date.now() - A.t < AD_OKU) return;
    A.mesgul = true;
    try {
      const h = await kkSureli(bulut(), 12000); if (!h) { A.t = Date.now(); return; }
      const snap = await kkSureli(h.db.collection('kingdoms').orderBy('t', 'desc').limit(AD_EN).get(), 12000);
      const m = {}; snap.forEach(function (d) { m[d.id] = d.data() || {}; });
      A.m = m; A.t = Date.now(); A.uid = h.uid;
      if (acik) ciz();
    } catch (e) { A.t = Date.now() - AD_OKU + 6e4; }
    finally { A.mesgul = false; }
  }
  function kayit(uid) {
    if (A.m[uid]) return A.m[uid];
    try { const c = typeof _oyhC === 'function' && _oyhC(); const x = c && (c.L || []).find(function (y) { return y.id === uid; }); if (x) return x; } catch (e) { }
    return null;
  }
  // uid → { ad (lonca), renk, ben }
  function loncalar() {
    const M = {}, kod = (typeof kAyar !== 'undefined' && kAyar.lonca) || '';
    try {
      const b = typeof _lbgC === 'function' && _lbgC();
      if (b) (b.C.L || []).forEach(function (l) {
        const o = { id: l.id, ad: l.ad, renk: l.id === kod ? LON : RENK[hash(l.id) % RENK.length], ben: l.id === kod };
        (l.uy || []).forEach(function (u) { M[u] = o; });
      });
    } catch (e) { }
    try {
      const c = typeof _lhrC === 'function' && _lhrC();
      if (c && kod) { const o = { id: kod, ad: c.ad || kod, renk: LON, ben: true }; Object.keys(c.uy || {}).forEach(function (u) { M[u] = o; }); }
    } catch (e) { }
    return M;
  }
  // bütün krallıklar: { uid, i, j, ad, lon, ben, k (kayıt) }
  function krallar() {
    const out = [], ben = (typeof kkOrtakHarita !== 'undefined' && kkOrtakHarita.R.uid) || A.uid || '', LM = loncalar(), now = Date.now(), gor = {};
    const me = KXY();
    out.push({ uid: ben || '_ben', i: me[0], j: me[1], ad: (typeof kAyar !== 'undefined' && kAyar.ad) || L('Kalen', 'Your castle'), lon: ben && LM[ben], ben: true, k: null });
    gor[ben] = 1;
    function ekle(uid, p) {
      if (!uid || gor[uid] || !p) return; gor[uid] = 1;
      const k = kayit(uid); if (k && +k.t && now - k.t > GUN30 * 3) return; // 90 günden eski kayıtlar görünmez
      out.push({ uid: uid, i: p[0], j: p[1], ad: (k && k.ad) || '', lon: LM[uid] || null, ben: false, k: k });
    }
    try { const R = kkOrtakHarita.R; if (R.ok === true) for (const u in R.m) ekle(u, R.m[u]); } catch (e) { }
    // kk_yer okunamıyorsa: harita kartlarındaki göreli yerler
    try { const c = typeof _oyhC === 'function' && _oyhC(); if (c) (c.L || []).forEach(function (x) { ekle(x.id, (typeof kkYerOf === 'function' && kkYerOf(x.id)) || c.yer[x.id]); }); } catch (e) { }
    try { const c = typeof _lhrC === 'function' && _lhrC(); if (c) Object.keys(c.uy || {}).forEach(function (u) { ekle(u, (typeof kkYerOf === 'function' && kkYerOf(u)) || (c.yer && c.yer[u])); }); } catch (e) { }
    return out;
  }

  /* ---------- görünüm: iso yönü korunur, dikey basıklık yok (elmas) ---------- */
  const N = 254; // resim: (i-j+127, i+j) → 254×254
  function resim() {
    let G = null; try { G = typeof _lbgC === 'function' ? _lbgC().G : null; } catch (e) { }
    const key = (typeof WMEV !== 'undefined' ? WMEV : '') + '|' + (G ? G.imza : '');
    if (IMG && IMGK === key) return IMG;
    wEnsure();
    const cv = IMG || document.createElement('canvas'); cv.width = N; cv.height = N;
    const c = cv.getContext('2d'), im = c.createImageData(N, N), d = im.data;
    const own = G && G.own, lon = (G && G.lon) || [];
    const rgb = lon.map(function (o) { const h = o.renk.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; });
    function sah(i, j) { if (!own || i < 0 || j < 0 || i >= WN || j >= WN) return 0; return own[i * WN + j]; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + y - (WN - 1)) / 2 + .25, v = (y - x + (WN - 1)) / 2 + .25, p = (y * N + x) * 4;
      if (u < -.5 || v < -.5 || u > WN - .5 || v > WN - .5) { d[p + 3] = 0; continue; }
      let col; try { col = wTerColor(u, v); } catch (e) { col = [150, 190, 130]; }
      // sade: renk biraz soluk, açık
      let r = col[0] * .8 + 40, g = col[1] * .8 + 40, b = col[2] * .8 + 40;
      const i = Math.round(u), j = Math.round(v), s = sah(i, j);
      if (s && rgb[s - 1]) {
        const q = rgb[s - 1], sinir = sah(i + 1, j) !== s || sah(i - 1, j) !== s || sah(i, j + 1) !== s || sah(i, j - 1) !== s, a = sinir ? .8 : .38;
        r = r + (q[0] - r) * a; g = g + (q[1] - g) * a; b = b + (q[2] - b) * a;
      }
      d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0); IMG = cv; IMGK = key; return cv;
  }
  // karo → ekran (Z: canvas css boyutu ve ölçek)
  function ekr(i, j) { return [Z.ox + (i - j + WN - 1 + 1) * Z.s, Z.oy + (i + j + 1) * Z.s]; }
  function karo(x, y) { const a = (x - Z.ox) / Z.s - 1, b = (y - Z.oy) / Z.s - 1; return [(a + b - (WN - 1)) / 2, (b - a + (WN - 1)) / 2]; }

  /* ---------- pencere ---------- */
  function kur() {
    let m = document.getElementById('krhM'); if (m) return m;
    const st = document.createElement('style');
    st.textContent = '#krhM{position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 45%,#35586f 0%,#1d3242 60%,#152331 100%);color:#f6ead0;padding-top:env(safe-area-inset-top,0px);touch-action:none;transform-origin:50% 50%}' +
      '#krhM.hide{display:none}#krhM .krhB{display:flex;align-items:center;gap:8px;padding:8px 12px;font:800 15px Nunito,system-ui,sans-serif}#krhM .krhB b{flex:1}' +
      '#krhM .krhB small{font-weight:700;opacity:.75}#krhM .krhB button{width:44px;height:44px;min-width:0;min-height:0;padding:0;margin:0;border-radius:50%;border:1px solid rgba(255,236,200,.2);background:rgba(24,20,17,.84);box-shadow:0 2px 10px rgba(0,0,0,.28);color:#f8efdd;font:800 15px Nunito,system-ui,sans-serif}' +
      '#krhC{flex:1;min-height:0;width:100%;display:block}' +
      '#krhK{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(360px,calc(100% - 24px));background:rgba(36,24,14,.92);border:1px solid rgba(217,178,92,.75);border-radius:14px;padding:10px 12px;font:600 13px Nunito,system-ui,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.4)}' +
      '#krhK.hide{display:none}#krhK h4{margin:0 0 4px;font-size:15px;font-weight:800;color:#f5d27a;padding-right:26px}#krhK .krhS{opacity:.85;line-height:1.45}' +
      '#krhK .krhD{display:flex;gap:8px;margin-top:8px}#krhK .krhD button{flex:1;min-height:40px;border-radius:10px;border:1px solid #f2d48a;background:#a8332a;color:#fff;font:800 14px Nunito,system-ui,sans-serif}' +
      '#krhK button.krhX{position:absolute;right:6px;top:6px;width:30px!important;height:30px!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f6ead0;font-weight:800}' +
      '#krhIp{position:absolute;left:12px;right:12px;bottom:calc(20px + env(safe-area-inset-bottom,0px));text-align:center;font:700 12px Nunito,system-ui,sans-serif;opacity:.7;pointer-events:none;padding-left:64px}';
    document.head.appendChild(st);
    m = document.createElement('div'); m.id = 'krhM'; m.className = 'hide'; m.setAttribute('role', 'dialog');
    m.innerHTML = '<div class="krhB"><b>👑 ' + L('Krallıklar haritası', 'Kingdoms map') + ' <small id="krhSay"></small></b><button type="button" id="krhEv" aria-label="' + L('Kalene git', 'Go to your castle') + '">🏠</button><button type="button" id="krhX" aria-label="' + L('Kapat', 'Close') + '">✕</button></div>' +
      '<canvas id="krhC"></canvas><div id="krhK" class="hide"></div><div id="krhIp"></div>';
    document.body.appendChild(m);
    document.getElementById('krhX').onclick = function () { krhKapat(); };
    document.getElementById('krhEv').onclick = function () { const k = KXY(); git(k[0], k[1], true); };
    bagla(document.getElementById('krhC'));
    document.getElementById('krhK').addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('krhX')) { SEC = null; kartYaz(); ciz(); return; }
      if (b.hasAttribute('data-krg') && SEC) git(SEC.i, SEC.j, SEC.t !== 'yer');
    });
    window.addEventListener('resize', function () { if (acik) ciz(); });
    return m;
  }

  function ciz() {
    const cv = document.getElementById('krhC'); if (!cv || !acik) return;
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const s = Math.min(W - 12, H - 12) / ((N + 2) * .74); // kara yuvarlak: elmasın köşeleri (deniz) ekrandan taşabilir
    Z = { s: s, ox: (W - (N + 2) * s) / 2, oy: (H - (N + 2) * s) / 2, W: W, H: H };
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // kara
    c.save(); c.imageSmoothingEnabled = true; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18;
    c.drawImage(resim(), Z.ox + Z.s, Z.oy + Z.s, N * s, N * s); c.restore();
    // lonca adları (bölgenin ortası)
    const etiket = [];
    function yer(x, y, w, h) { for (let k = 0; k < etiket.length; k++) { const e = etiket[k]; if (x < e[0] + e[2] && x + w > e[0] && y < e[1] + e[3] && y + h > e[1]) return false; } etiket.push([x, y, w, h]); return true; }
    function yaz(t, x, y, font, renk, zorla) {
      c.font = font; const w = c.measureText(t).width + 8, h = 15;
      x = Math.max(w / 2 + 2, Math.min(Z.W - w / 2 - 2, x));
      if (!yer(x - w / 2, y, w, h) && !zorla) return false;
      c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = 'rgba(20,14,8,.85)'; c.strokeText(t, x, y + 1); c.fillStyle = renk; c.fillText(t, x, y + 1); return true;
    }
    const K = krallar(); PUAN = [];
    // saray
    const sp = ekr(WC, WC);
    try { wCastle(c, sp[0], sp[1] + 4, '#C9A23A', Math.max(.32, s * .2), false, 3); }
    catch (e) { c.beginPath(); c.arc(sp[0], sp[1], 7, 0, 6.3); c.fillStyle = '#C9A23A'; c.fill(); }
    PUAN.push({ t: 'saray', i: WC, j: WC, x: sp[0], y: sp[1] });
    // kaleler: önce ötekiler, en son sen
    const sira = K.slice().sort(function (a, b) { return (a.ben ? 2 : a.lon && a.lon.ben ? 1 : 0) - (b.ben ? 2 : b.lon && b.lon.ben ? 1 : 0); });
    sira.forEach(function (k) {
      const p = ekr(k.i, k.j), col = k.ben ? BEN : k.lon ? k.lon.renk : OTE, r = k.ben ? 6.5 : 4.2, sel = SEC && SEC.uid === k.uid;
      c.beginPath(); c.arc(p[0], p[1], r + (sel ? 3 : 0), 0, 6.3); c.fillStyle = col; c.fill();
      c.lineWidth = sel ? 2.5 : 1.5; c.strokeStyle = sel ? '#fff' : 'rgba(20,14,8,.8)'; c.stroke();
      if (k.ben) { c.beginPath(); c.arc(p[0], p[1], r + 5 + Math.sin(Date.now() / 300) * 1.5, 0, 6.3); c.strokeStyle = 'rgba(242,193,78,.7)'; c.lineWidth = 1.5; c.stroke(); }
      PUAN.push({ t: 'kale', k: k, uid: k.uid, i: k.i, j: k.j, x: p[0], y: p[1] });
    });
    // adlar: sen, saray, loncalar, lonca arkadaşların, sonra kupaya göre ötekiler
    const me = sira[sira.length - 1], mp = ekr(me.i, me.j);
    yaz('★ ' + me.ad, mp[0], mp[1] + 9, '800 12px Nunito,system-ui,sans-serif', BEN, true);
    yaz('👑 ' + L('Saray', 'Palace'), sp[0], sp[1] + 8, '800 11px Nunito,system-ui,sans-serif', '#f5d27a') || yaz('👑 ' + L('Saray', 'Palace'), sp[0], sp[1] - 34, '800 11px Nunito,system-ui,sans-serif', '#f5d27a', true);

    try {
      const G = typeof _lbgC === 'function' && _lbgC().G;
      if (G) G.lon.forEach(function (o) {
        if (!o.m.length) return; let x = 0, y = 0; o.m.forEach(function (q) { const p = ekr(q[0], q[1]); x += p[0]; y += p[1]; });
        yaz('⚑ ' + o.ad, x / o.m.length, y / o.m.length - 22, '800 12px Nunito,system-ui,sans-serif', '#fff');
      });
    } catch (e) { }
    const adli = sira.filter(function (k) { return !k.ben && k.ad; }).sort(function (a, b) {
      const la = a.lon && a.lon.ben ? 1 : 0, lb = b.lon && b.lon.ben ? 1 : 0; if (la !== lb) return lb - la;
      return ((b.k && (+b.k.kupa || +b.k.skor)) || 0) - ((a.k && (+a.k.kupa || +a.k.skor)) || 0);
    });
    adli.forEach(function (k) { const p = ekr(k.i, k.j), t = String(k.ad).slice(0, 16), f = '700 10.5px Nunito,system-ui,sans-serif', r = k.lon && k.lon.ben ? '#cfe2ff' : '#f6ead0'; yaz(t, p[0], p[1] + 6, f, r) || yaz(t, p[0], p[1] - 21, f, r); });
    if (SEC && SEC.t === 'yer') { const p = ekr(SEC.i, SEC.j); c.beginPath(); c.arc(p[0], p[1], 7, 0, 6.3); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    const say = document.getElementById('krhSay'); if (say) say.textContent = '· ' + K.length + ' ' + L('krallık', K.length === 1 ? 'kingdom' : 'kingdoms');
    const ip = document.getElementById('krhIp');
    if (ip) {
      const R = typeof kkOrtakHarita !== 'undefined' ? kkOrtakHarita.R : null;
      ip.textContent = (R && R.ok !== true && K.length < 2) ? L('Hesabınla giriş yapınca öteki oyuncuların krallıkları da görünür.', 'Sign in to see the other players’ kingdoms.')
        : L('Bir yere dokun ya da parmaklarını aç: haritaya inersin.', 'Tap a spot or spread your fingers to zoom back to the map.');
    }
  }

  function kartYaz() {
    const k = document.getElementById('krhK'); if (!k) return;
    if (!SEC) { k.classList.add('hide'); return; }
    let h = '<button type="button" class="krhX" aria-label="' + L('Kapat', 'Close') + '">✕</button>';
    if (SEC.t === 'saray') h += '<h4>👑 ' + L('Saray', 'Palace') + '</h4><div class="krhS">' + L('Dünyanın ortasındaki ortak saray', 'The shared palace at the centre of the world') + ' · 📍 ' + WC + ':' + WC + '</div>';
    else if (SEC.t === 'kale') {
      const x = SEC.k, r = x.k || {}, sat = [];
      if (x.lon) sat.push('⚑ ' + esc(x.lon.ad));
      if (+r.sv) sat.push(L('Ana bina Sv ', 'Main hall Lv ') + r.sv);
      if (+r.kupa) sat.push('🏆 ' + (typeof fmtR === 'function' ? fmtR(+r.kupa) : r.kupa));
      if (+r.t) { const dk = Math.max(0, Math.round((Date.now() - r.t) / 6e4)); sat.push(dk < 15 ? L('🟢 çevrimiçi', '🟢 online') : dk < 60 ? dk + L(' dk önce', ' min ago') : dk < 1440 ? Math.round(dk / 60) + L(' sa önce', ' h ago') : Math.round(dk / 1440) + L(' gün önce', ' d ago')); }
      sat.push('📍 ' + x.i + ':' + x.j);
      h += '<h4>' + (x.ben ? '★ ' : '🏰 ') + esc(x.ad || L('Krallık', 'Kingdom')) + '</h4><div class="krhS">' + sat.join(' · ') + '</div>';
    } else h += '<h4>📍 ' + SEC.i + ':' + SEC.j + '</h4><div class="krhS">' + L('Haritada bu noktaya inersin.', 'Zoom down to this spot on the map.') + '</div>';
    h += '<div class="krhD"><button type="button" data-krg="1">📍 ' + L('Oraya git', 'Go there') + '</button></div>';
    k.innerHTML = h; k.classList.remove('hide');
  }
  function dokun(x, y) {
    let best = null, bd = 22;
    PUAN.forEach(function (p) { const d = Math.hypot(p.x - x, p.y - y) - (p.t === 'saray' ? 6 : 0); if (d < bd) { bd = d; best = p; } });
    if (best) SEC = best.t === 'saray' ? { t: 'saray', i: WC, j: WC } : { t: 'kale', k: best.k, uid: best.uid, i: best.i, j: best.j };
    else {
      const q = karo(x, y), i = Math.round(q[0]), j = Math.round(q[1]);
      if (i < 0 || j < 0 || i >= WN || j >= WN) { SEC = null; }
      else SEC = { t: 'yer', i: i, j: j };
    }
    try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
    kartYaz(); ciz();
  }

  /* ---------- dokunma: tek dokunuş seçer; iki parmağı açmak haritaya iner ---------- */
  function bagla(cv) {
    const P = {}; let d0 = 0, r = 1, st = null;
    cv.addEventListener('pointerdown', function (e) {
      P[e.pointerId] = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      const ids = Object.keys(P);
      if (ids.length === 1) st = { x: e.clientX, y: e.clientY, t: Date.now() };
      if (ids.length === 2) { const a = P[ids[0]], b = P[ids[1]]; d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; r = 1; st = null; }
    });
    cv.addEventListener('pointermove', function (e) {
      const p = P[e.pointerId]; if (!p) return; p.x = e.clientX; p.y = e.clientY;
      const ids = Object.keys(P);
      if (ids.length === 2 && d0) {
        const a = P[ids[0]], b = P[ids[1]]; r = Math.hypot(a.x - b.x, a.y - b.y) / d0;
        const haz = r > 1.45, m = document.getElementById('krhM');
        if (m) m.style.transform = r > 1 ? 'scale(' + (1 + Math.min(.25, (r - 1) * .3)).toFixed(3) + ')' : '';
        if (typeof kzgIp === 'function') kzgIp(r > 1.08 ? (haz ? L('🗺️ Bırak: dünya haritası', '🗺️ Release: world map') : L('🗺️ Haritaya inmek için biraz daha', '🗺️ A little more for the map')) : '', haz);
      }
    });
    const up = function (e, iptal) {
      const had = P[e.pointerId], ids = Object.keys(P);
      if (ids.length === 2 && d0) {
        const a = P[ids[0]], b = P[ids[1]], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        d0 = 0; if (typeof kzgIp === 'function') kzgIp('');
        const m = document.getElementById('krhM'); if (m) m.style.transform = '';
        if (!iptal && r > 1.45) { const rc = cv.getBoundingClientRect(), q = karo(mx - rc.left, my - rc.top); git(q[0], q[1], false); }
      }
      delete P[e.pointerId];
      if (had && st && !iptal && Object.keys(P).length === 0 && Date.now() - st.t < 600 && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 10) {
        const rc = cv.getBoundingClientRect(); dokun(e.clientX - rc.left, e.clientY - rc.top);
      }
      if (!Object.keys(P).length) st = null;
    };
    cv.addEventListener('pointerup', function (e) { up(e, false); });
    cv.addEventListener('pointercancel', function (e) { up(e, true); });
    let tk = { t: 0, s: 0 };
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); if (e.deltaY >= 0) return;
      const t = performance.now(); if (t - tk.t > 450) tk.s = 0; tk.t = t; tk.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
      if (tk.s > 240) { tk.s = 0; const rc = cv.getBoundingClientRect(), q = karo(e.clientX - rc.left, e.clientY - rc.top); git(q[0], q[1], false); }
    }, { passive: false });
  }

  /* ---------- aç / kapat / haritaya in ---------- */
  let anim = 0;
  function dongu() { if (!acik) { anim = 0; return; } ciz(); anim = setTimeout(dongu, 120); }
  window.krhAc = function () {
    if (acik) return;
    const m = kur(); acik = true; SEC = null; kartYaz();
    m.classList.remove('hide'); document.documentElement.classList.add('krhAcik');
    try { if (typeof kkOrtakHarita !== 'undefined') kkOrtakHarita.oku().then(function () { if (acik) ciz(); }); } catch (e) { }
    try { if (typeof lbgOku === 'function') lbgOku(); } catch (e) { }
    try { if (typeof lhrOku === 'function') lhrOku(); } catch (e) { }
    adOku();
    ciz(); if (!anim) dongu();
  };
  window.krhKapat = function () {
    const m = document.getElementById('krhM'); acik = false; SEC = null;
    if (m) { m.classList.add('hide'); m.style.transform = ''; }
    document.documentElement.classList.remove('krhAcik');
    if (typeof kzgIp === 'function') kzgIp('');
  };
  window.krhAcikMi = function () { return acik; };
  // krallıklar haritasından (i, j) çevresine yakınlaşarak normal haritaya in; kart = oradaki hedefin kartını aç
  function git(i, j, kart) {
    i = Math.max(0, Math.min(WN - 1, i)); j = Math.max(0, Math.min(WN - 1, j));
    const ri = Math.round(i), rj = Math.round(j);
    const bitir = function () {
      try { if (typeof mapZoom === 'function') mapZoom(.2); const p = wIso(i, j); wcam.x = p[0]; wcam.y = p[1]; wClamp(); } catch (e) { }
      const zh = window.innerWidth < 700 ? .9 : 1.15;
      const son = function () { if (typeof kzgBulut === 'function') kzgBulut(0); if (kart && typeof window.hrGit === 'function') try { window.hrGit(ri, rj); } catch (e) { } };
      if (typeof kzgAnim === 'function') kzgAnim(650, function (q) { try { mapZoom(.2 + (zh - .2) * q); } catch (e) { } if (typeof kzgBulut === 'function') kzgBulut(1 - q); }, son);
      else { try { mapZoom(zh); } catch (e) { } son(); }
    };
    if (typeof kzgAnim === 'function' && typeof kzgBulut === 'function') {
      const m = document.getElementById('krhM');
      kzgAnim(240, function (q) { kzgBulut(q); if (m) m.style.transform = 'scale(' + (1 + q * .35).toFixed(3) + ')'; }, function () { krhKapat(); bitir(); });
    } else { krhKapat(); bitir(); }
  }
  window.krhGit = git;

  // − düğmesi en uzak ölçekte krallıklar haritasını açar
  function dugme() {
    const zo = document.getElementById('mapZo'); if (!zo || zo._krh) return; zo._krh = 1;
    zo.onclick = function () { if (typeof wcam !== 'undefined' && wcam.z <= .201 && typeof kzHarKrallik === 'function') { kzHarKrallik(); return; } mapZoom(wcam.z / 1.3); };
  }
  try { dugme(); } catch (e) { }
  // harita kapanınca krallıklar haritası da kapansın
  if (typeof mapKapa === 'function') { const eskiK = mapKapa; window.mapKapa = mapKapa = function () { if (acik) krhKapat(); return eskiK.apply(this, arguments); }; }
  window._krhC = function () { return { A: A, krallar: krallar }; };
})();
