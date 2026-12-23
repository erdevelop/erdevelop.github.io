/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca kervanı: üyeye kaynak gönderme (17.3)
   Lonca sekmesinde "Lonca kervanı" kartı: bir üye, bir kaynak (odun, taş, demir, yemek) ve miktar seçilip gönderilir.
   · Tüccar Sv 1 gerekir. Yol vergisi %10, Tüccar'ın her 5 seviyesi −1 (en az %2). Vergi yolda kalır.
   · Günlük sınır: deponun %30'u kadar kaynak (bütün kaynaklar birlikte, vergi dahil). Gece yarısı yenilenir.
   · Gönderilen, alıcının posta kutusuna ödül mektubu olarak gelir (depo sınırına kadar alınır).
   Firestore'da gönderen kendi üye satırına yazar (guilds/{kod}.uyeler.{uid}.kv = son 3 günün gönderileri);
   alıcı lonca belgesini okurken kendisine gelenleri bir kez alır (S.kv.al). Yeni koleksiyon ya da kural gerekmez.
   17.182: kervan haritada yola çıkar. Yol süresi takviye seferiyle aynı (mesafe × 7 sn, en az 12 sn, yürüyüş hızlandırma çarpanı);
   gönderide x.v = varış anı yazılır, alıcı x.v gelmeden almaz (varış anında bir okuma kurulur: K.sv). Gönderen tarafta
   S.kv.yol = [{id, to, ad, i, j, t0, t1 varış, t2 dönüş, r, n}]: varınca "bıraktı" bildirimi, sonra boş döner. Sefer yeri tutmaz.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kvInit icerikInit içinden çağrılır. */

const KV_RES = ['w', 's', 'i', 'f'], KV_PAY = .3, KV_TUT = 3 * 864e5, KV_OKU = 2 * 60 * 1000;
function kv() { if (!S.kv || typeof S.kv !== 'object') S.kv = { gon: [], al: {}, uy: [], tR: 0 }; const K = S.kv; if (!Array.isArray(K.gon)) K.gon = []; if (!K.al) K.al = {}; if (!Array.isArray(K.uy)) K.uy = []; return K; }
function kvGun() { const d = new Date().toDateString(), K = kv(); if (!K.g || K.g.d !== d) K.g = { d: d, n: 0 }; return K.g; }
function kvSinir() { try { return Math.round(cap(S.lv) * KV_PAY * (typeof iseCarp==='function'?iseCarp('kervan'):1)); } catch (e) { return 0; } }
function kvKalan() { return Math.max(0, kvSinir() - kvGun().n); }
function kvVergi() { return Math.max(2, 10 - Math.floor(((S.lv && S.lv.trader) || 0) / 5)) / 100; }
function kvAd(r) { return kkT(({ w: 'odun', s: 'taş', i: 'demir', f: 'yemek' })[r] || r); }
var kvSecU = null, kvSecR = 'w', kvSecP = .25, _kvMesgul = false;
function kvMiktar() { return Math.floor(Math.min(kvKalan(), S[kvSecR] || 0) * kvSecP); }
async function kvGonder() {
  if (!kAyar.lonca) return toast(kkL('Önce bir loncaya katıl', 'Join a guild first'));
  if (((S.lv && S.lv.trader) || 0) < 1) return toast(kkL('Kervan için Tüccar gerekir', 'The caravan needs a Merchant'));
  const K = kv(), u = K.uy.find(function (x) { return x.uid === kvSecU; }); if (!u) return toast(kkL('Önce bir üye seç', 'Pick a member first'));
  const n = kvMiktar(); if (n < 1) return toast(kkL('Gönderilecek kaynak yok ya da günlük sınır doldu', 'Nothing to send or the daily limit is reached'));
  if (_kvMesgul) return; _kvMesgul = true;
  const net = Math.floor(n * (1 - kvVergi())), now = Date.now(), yer = kvYer(u.uid), dur = kvYolSure(yer), x = { id: 'k' + now.toString(36) + ((Math.random() * 999) | 0), to: u.uid, r: kvSecR, n: net, t: now, v: now + dur };
  S[kvSecR] = Math.max(0, (S[kvSecR] || 0) - n); kvGun().n += n;
  K.gon = K.gon.filter(function (y) { return now - y.t < KV_TUT; }); K.gon.push(x); save(); render();
  try {
    const h = typeof bulut === 'function' ? await bulut() : null; if (!h) throw new Error('bulut');
    await h.db.collection('guilds').doc(kAyar.lonca).set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { kv: K.gon }) } }, { merge: true });
    x.ok = 1;
    K.yol = (K.yol || []).concat([{ id: x.id, to: u.uid, ad: u.ad, i: yer ? yer[0] : null, j: yer ? yer[1] : null, t0: now, t1: x.v, t2: x.v + dur, r: x.r, n: net }]);
    save();
    toast('🐎 ' + kkL('Kervan yola çıktı: ' + fmt(net) + ' ' + kvAd(x.r) + ' → ' + u.ad + ' · varış ' + tm(dur / 1000), 'Caravan set off: ' + fmt(net) + ' ' + kvAd(x.r) + ' → ' + u.ad + ' · arrives in ' + tm(dur / 1000)));
    if (typeof sfx === 'function') sfx('coin');
  } catch (e) {
    // gönderilemedi: geri al
    K.gon = K.gon.filter(function (y) { return y.id !== x.id; }); S[x.r] = (S[x.r] || 0) + n; kvGun().n = Math.max(0, kvGun().n - n); save(); render();
    toast(kkL('Kervan gönderilemedi (bağlantı yok)', 'Caravan could not be sent (offline)'));
  } finally { _kvMesgul = false; kvCiz(true); }
}
// üyeleri ve gelen kervanları oku
async function kvSenk(zorla) {
  if (_kvMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const K = kv(), now = Date.now(); if (!zorla && now - (K.tR || 0) < KV_OKU) return;
  _kvMesgul = true;
  try {
    const h = await bulut(); if (!h || !kAyar.lonca) return;
    const snap = await h.db.collection('guilds').doc(kAyar.lonca).get(); if (!snap.exists) return;
    const uy = (snap.data() || {}).uyeler || {}, L = []; let sv = 0;
    Object.keys(uy).forEach(function (id) {
      const u = uy[id] || {}, ad = String(u.ad || 'Lord').slice(0, 24);
      if (id === h.uid) return; L.push({ uid: id, ad: ad });
      (Array.isArray(u.kv) ? u.kv : []).forEach(function (x) {
        if (!x || x.to !== h.uid || K.al[x.id] || !(x.n > 0) || KV_RES.indexOf(x.r) < 0 || now - (+x.t || 0) > KV_TUT) return;
        if ((+x.v || 0) > now) { if (!sv || x.v < sv) sv = +x.v; return; } // 17.182: kervan henüz yolda; varınca okunur
        K.al[x.id] = +x.t || now;
        const n = Math.min(Math.floor(+x.n), 1e12), od = {}; od[x.r] = n;
        try { postaEkle('krallik', '🐎 ' + kkL(ad + ' kervan gönderdi', ad + ' sent a caravan'), kkL(ad + ' loncadan sana ' + fmt(n) + ' ' + kvAd(x.r) + ' gönderdi.', ad + ' from your guild sent you ' + fmt(n) + ' ' + kvAd(x.r) + '.'), { ik: '🐎', od: od }); } catch (e) { }
        try { kkOlay('🐎 ' + kkL(ad + ' kervan gönderdi: ' + fmt(n) + ' ' + kvAd(x.r), ad + ' sent a caravan: ' + fmt(n) + ' ' + kvAd(x.r))); } catch (e) { }
      });
    });
    for (const id in K.al) if (now - K.al[id] > KV_TUT + 864e5) delete K.al[id];
    L.sort(function (a, b) { return a.ad.localeCompare(b.ad); });
    K.uy = L; K.tR = now; K.hata = 0; K.sv = sv; if (kvSecU && !L.some(function (x) { return x.uid === kvSecU; })) kvSecU = null;
    save();
  } catch (e) { K.hata = 1; K.tR = now; }
  finally { _kvMesgul = false; kvCiz(true); }
}
function kvHtml() {
  let h = '<div class="top"><h3>' + kartIk('loncakervan', '🐎') + ' ' + kkL('Lonca kervanı', 'Guild caravan') + '</h3><span class="lv">' + kkL('vergi %', 'tax ') + Math.round(kvVergi() * 100) + kkL('', '%') + '</span></div>';
  if (!kAyar.lonca) return h + '<p class="eff" style="margin:0">' + kkL('Bir loncaya katılınca üyelere odun, taş, demir ve yemek gönderebilirsin.', 'Join a guild to send wood, stone, iron and food to its members.') + '</p>';
  if (((S.lv && S.lv.trader) || 0) < 1) return h + '<p class="eff" style="margin:0">' + kkL('Kervan için önce Tüccar kur.', 'Build a Merchant first to send caravans.') + '</p>';
  const K = kv(), kal = kvKalan(), sin = kvSinir();
  if (!K.uy.length) return h + '<p class="eff" style="margin:0">' + (K.hata ? '⚠️ ' + kkL('Lonca bilgisi okunamadı.', 'Could not load the guild.') : kkL('Loncada senden başka üye yok. Arkadaşların katılınca burada görünür.', 'No other members in your guild yet. Friends appear here once they join.')) + '</p>';
  h += '<p class="kvl">' + kkL('Kime', 'To') + '</p><div class="kvs">' + K.uy.map(function (u) { return '<button class="sm' + (kvSecU === u.uid ? '' : ' g') + '" data-kvu="' + kkEsc(u.uid) + '">' + kkEsc(u.ad) + '</button>'; }).join('') + '</div>';
  h += '<p class="kvl">' + kkL('Ne', 'What') + '</p><div class="kvs">' + KV_RES.map(function (r) { return '<button class="sm' + (kvSecR === r ? '' : ' g') + '" data-kvr="' + r + '"><i class="ic ' + r + '"></i> ' + fmt(Math.floor(S[r] || 0)) + '</button>'; }).join('') + '</div>';
  h += '<p class="kvl">' + kkL('Ne kadar', 'How much') + '</p><div class="kvs">' + [.1, .25, .5, 1].map(function (p) { return '<button class="sm' + (kvSecP === p ? '' : ' g') + '" data-kvp="' + p + '">%' + Math.round(p * 100) + '</button>'; }).join('') + '</div>';
  const n = kvMiktar(), net = Math.floor(n * (1 - kvVergi())), u = K.uy.find(function (x) { return x.uid === kvSecU; });
  h += '<div class="foot" style="gap:6px;align-items:center;margin-top:6px"><small style="color:var(--mute)">' + kkL('Bugün kalan: ', 'Left today: ') + fmt(kal) + ' / ' + fmt(sin) + (K.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small><button class="sm" data-kvg="1"' + (u && n >= 1 && !_kvMesgul ? '' : ' disabled') + '>🐎 ' + (u ? kkL(fmt(net) + ' ' + kvAd(kvSecR) + ' gönder', 'Send ' + fmt(net) + ' ' + kvAd(kvSecR)) : kkL('Üye seç', 'Pick a member')) + '</button></div>';
  h += kvYolHtml();
  h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Seçilen kaynağın, günlük sınırın kalanıyla sınırlı payı gider; vergi yolda kalır. Gönderilen, alıcının posta kutusuna gelir.', 'The chosen share of the resource (capped by what is left of the daily limit) is sent; the tax is lost on the road. It arrives in the recipient’s mailbox.') + '</small></p>';
  return h;
}
function kvCiz(zorla) {
  const el = $('kvv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = kvHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function kvKur(deneme) {
  const yer = $('lcv') || $('lhv') || $('loncav'); if (!yer || !yer.closest('#p-n')) { if ((deneme || 0) < 30) setTimeout(function () { kvKur((deneme || 0) + 1); }, 500); else if (yer && !$('kvv')) kvKur2(yer); return; }
  kvKur2(yer);
}
function kvKur2(yer) {
  if ($('kvv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'kvv';
  if (yer.id === 'loncav') yer.before(a); else yer.after(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.kvu) kvSecU = b.dataset.kvu; else if (b.dataset.kvr) kvSecR = b.dataset.kvr; else if (b.dataset.kvp) kvSecP = +b.dataset.kvp; else if (b.dataset.kvg) { kvGonder(); return; }
    if (typeof sfx === 'function') sfx('tap'); kvCiz(true);
  });
  kvCiz(true);
}
/* ---------- 17.182: kervan yolu ---------- */
function kvYer(uid) { try { return typeof window.lhrUyeYer === 'function' ? window.lhrUyeYer(uid) : null; } catch (e) { return null; } }
function kvYolSure(yer) {
  let d = 20; try { if (yer && typeof KXY === 'function') { const k = KXY(); d = Math.hypot(yer[0] - k[0], yer[1] - k[1]); } } catch (e) { }
  return Math.round(Math.max(12, d * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000;
}
function kvYolTick() {
  const K = kv(); if (!Array.isArray(K.yol) || !K.yol.length) return;
  const now = Date.now(); let ch = false;
  K.yol = K.yol.filter(function (y) {
    if (!y.var && now >= y.t1) {
      y.var = 1; ch = true; const m = '🐎 ' + kkL('Kervan ' + y.ad + ' kalesine vardı: ' + fmt(y.n) + ' ' + kvAd(y.r) + ' bıraktı, dönüyor', 'Caravan reached ' + y.ad + ': dropped ' + fmt(y.n) + ' ' + kvAd(y.r) + ', heading back');
      try { if (kkOlay(m) === 'live') toast(m); } catch (e) { }
    }
    if (now >= y.t2) { ch = true; try { kkOlay('🐎 ' + kkL('Kervan döndü', 'Caravan returned') + ' (' + y.ad + ')'); } catch (e) { } return false; }
    return true;
  });
  if (ch) { save(); kvCiz(false); }
}
function kvYolHtml() {
  const L = (kv().yol || []); if (!L.length) return '';
  const now = Date.now();
  return '<p class="kvl">' + kkL('Yoldaki kervanlar', 'Caravans on the road') + '</p>' + L.map(function (y) {
    const git = now < y.t1;
    return '<p class="eff" style="margin:2px 0"><small>🐎 ' + fmt(y.n) + ' ' + kvAd(y.r) + ' · ' + kkEsc(y.ad) + ' · ' + (git ? kkL('varışa ', 'arrives in ') + tm(Math.max(0, (y.t1 - now) / 1000)) : kkL('bıraktı, dönüşe ', 'delivered, back in ') + tm(Math.max(0, (y.t2 - now) / 1000))) + '</small></p>';
  }).join('');
}
// haritada kervan: atlı yük arabası, yükle gider, boş döner
// 17.190: atlı yük arabası (harita/kervan-araba.webp, sağa bakar; yoksa çizilmiş tutucu) + askerler gibi kesikli yol çizgisi
function kvArabaTutucu(c, now) {
  // at: gövde, boyun, bacaklar (sola bakar); araba: kasa, yük, iki tekerlek
  const ad = Math.sin(now / 150) * 2.2;
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.2; c.lineCap = 'round';
  c.strokeStyle = '#5a4026'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -8); c.lineTo(4, -6); c.stroke(); // ok (araba kolu)
  c.strokeStyle = '#4a3220'; c.lineWidth = 1.8;
  [[-17, 1], [-14, -1], [-8, 1], [-5, -1]].forEach(function (b, k) { c.beginPath(); c.moveTo(b[0], -6); c.lineTo(b[0] + (k % 2 ? ad : -ad), b[1] + 0); c.stroke(); });
  c.fillStyle = '#7a5232'; c.beginPath(); c.ellipse(-11, -9, 8, 4, 0, 0, 6.3); c.fill();
  c.beginPath(); c.moveTo(-17, -11); c.lineTo(-21, -18); c.lineTo(-18, -19); c.lineTo(-14, -12); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(-21.5, -18.5, 3.2, 2, -.5, 0, 6.3); c.fill();
  c.fillStyle = '#2e1f14'; c.beginPath(); c.moveTo(-18, -19); c.lineTo(-14, -13); c.lineTo(-15.5, -12); c.lineTo(-19, -18); c.closePath(); c.fill(); // yele
  c.fillStyle = '#8a6a44'; c.fillRect(2, -15, 18, 8); c.strokeStyle = '#4a3220'; c.lineWidth = 1; c.strokeRect(2, -15, 18, 8);
  c.fillStyle = '#d9c9a3'; c.beginPath(); c.ellipse(11, -16, 8, 4.5, 0, Math.PI, 0); c.fill(); c.stroke(); // branda
  const don = now / 260;
  [[6, -5], [16, -5]].forEach(function (w) { c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(w[0], w[1], 4, 0, 6.3); c.fill(); c.strokeStyle = '#b08a5a'; c.lineWidth = .9; c.beginPath(); c.moveTo(w[0] + Math.cos(don) * 3.4, w[1] + Math.sin(don) * 3.4); c.lineTo(w[0] - Math.cos(don) * 3.4, w[1] - Math.sin(don) * 3.4); c.moveTo(w[0] - Math.sin(don) * 3.4, w[1] + Math.cos(don) * 3.4); c.lineTo(w[0] + Math.sin(don) * 3.4, w[1] - Math.cos(don) * 3.4); c.stroke(); });
}
function kvYolCiz(c, now) {
  const L = kv().yol; if (!Array.isArray(L) || !L.length || typeof wIso !== 'function') return;
  const ev = KXY(), me = wIso(ev[0], ev[1]);
  L.forEach(function (y) {
    if (y.i == null) return;
    const hd = wIso(y.i, y.j), git = now < y.t1, f = git ? (now - y.t0) / Math.max(1, y.t1 - y.t0) : (now - y.t1) / Math.max(1, y.t2 - y.t1), ff = Math.max(0, Math.min(1, f));
    const a = git ? me : hd, b = git ? hd : me, x = a[0] + (b[0] - a[0]) * ff, yy = a[1] + (b[1] - a[1]) * ff - 6, sol = b[0] < a[0];
    c.save();
    // yol çizgisi: askerlerin sefer çizgisi gibi kesikli ve akan; gidişte altın, dönüşte yeşil
    c.setLineDash([6, 5]); c.lineDashOffset = -(now / 45) % 11; c.lineWidth = 2.2; c.lineCap = 'round';
    c.strokeStyle = git ? 'rgba(201,150,46,.9)' : 'rgba(74,133,116,.85)';
    c.beginPath(); c.moveTo(me[0], me[1]); c.lineTo(hd[0], hd[1]); c.stroke(); c.setLineDash([]);
    for (let k = 0; k < 3; k++) { const t = ((now / 700 + k * .33) % 1); c.fillStyle = 'rgba(196,170,128,' + (.3 * (1 - t)).toFixed(3) + ')'; c.beginPath(); c.arc(x + (sol ? 1 : -1) * (16 + t * 12), yy + 6 - t * 4, 2 + t * 3, 0, 6.3); c.fill(); }
    const bob = Math.abs(Math.sin(now / 220)) * 1.2, im = typeof hbIm === 'function' ? hbIm('harita/kervan-araba') : null;
    if (!im) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, yy + 8, 20, 5, 0, 0, 6.3); c.fill(); }
    // resim sağa bakar (kendi zemin gölgesi var); sola giderken aynala
    if (im) { const w = 56, h = w * im.naturalHeight / im.naturalWidth; c.translate(x, yy + 10 - bob); if (sol) c.scale(-1, 1); c.drawImage(im, -w / 2, -h * .9, w, h); }
    else { c.translate(x, yy + 8 - bob); if (!sol) c.scale(-1, 1); kvArabaTutucu(c, now); }
    c.restore();
  });
}
// 17.181: haritadaki lonca üyesi kartından "Kaynak gönder": haritayı kapat, Lonca sekmesinde kervanı bu üye seçili aç
function kvUyeAc(uid, ad) {
  if (!uid) return;
  const K = kv(); if (!K.uy.some(function (x) { return x.uid === uid; })) K.uy.push({ uid: uid, ad: String(ad || 'Lord').slice(0, 24) });
  kvSecU = uid;
  try { if (typeof mapKapa === 'function') mapKapa(); } catch (e) { }
  const tb = document.querySelector('#tabs .tab[data-t="n"]'); if (tb && !tb.classList.contains('on')) tb.click();
  setTimeout(function () {
    if (!$('kvv')) { const yer = $('lcv') || $('lhv') || $('loncav'); if (yer) kvKur2(yer); }
    kvCiz(true); const el = $('kvv');
    if (el) { el.style.scrollMarginTop = 'calc(var(--kmH, 60px) + 10px)'; try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1500); }
  }, 350);
}
function kvInit() {
  const st = document.createElement('style');
  st.textContent = '#kvv .kvl{margin:6px 0 3px;font-size:12.5px;color:var(--mute)}#kvv .kvs{display:flex;flex-wrap:wrap;gap:5px}';
  document.head.appendChild(st);
  setTimeout(function () { kvKur(0); }, 600);
  setTimeout(function () { try { kvSenk(true); } catch (e) { } }, 6000);
  setInterval(function () { try { const K = kv(); kvSenk(!!(K.sv && Date.now() >= K.sv)); kvCiz(false); } catch (e) { } }, 20000);
  // 17.182: kervan yolu (varış/dönüş, kart sayacı) ve alıcı tarafında varış anı okuması
  setInterval(function () { try { kvYolTick(); const K = kv(); if (K.sv && Date.now() >= K.sv && !_kvMesgul) { K.sv = 0; kvSenk(true); } if ((K.yol || []).length) kvCiz(false); } catch (e) { } }, 1000);
  if (typeof window.hrDunyaCiz === 'function') { const eskiD = window.hrDunyaCiz; window.hrDunyaCiz = function (c, now) { try { kvYolCiz(c, now); } catch (e) { } return eskiD.apply(this, arguments); }; }
}
