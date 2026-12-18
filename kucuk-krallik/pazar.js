/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyuncu pazarı (17.322, Erdal: eklenebilecekler listesinden 17)
   Tüccar sekmesinde, takasın altında "Oyuncu pazarı" kartı (Tüccar Sv 1). Oyuncular birbirleriyle kaynak takas eder:
   · İlan: verdiğin kaynak (odun, taş, demir, yemek) ve miktarı ile karşılığında istediğin kaynak. İlan verince verdiğin
     kaynak depodan düşer (emanet). Karşılık üç fiyattan biri: Ucuz (×0,8), Adil (×1), Pahalı (×1,25), tüccarın değer
     tablosuna göre (odun 1, taş 1,4, demir 2, yemek 1). Altın pazarda yoktur (sabit altın ekonomisi, 17.261).
   · Alım: başka oyuncunun ilanını alınca istediği kaynak senden düşer, verdiği sana gelir. İlan sahibinin payı, oyunu
     açtığında postasına düşer. Bir ilanı yalnız bir oyuncu alabilir (Firestore işlemiyle).
   · En çok 3 açık ilan; ilan 48 saat sonra kendiliğinden kapanır ve kaynak geri gelir. İptal de kaynağı geri verir.
   Firestore kk_pazar/{id}: { u, ad, v, vn, i, im, t } (im = istenen miktar; "in" kural dilinde ayrılmış sözcük) + alınınca { al, alAd, ta }. Kural /mnt/project-files/firebase/firestore.rules.
   Yerel: S.pzr = { a: [{ id, v, vn, i, in, t }] } (emanetteki ilanlar). pzrInit icerikInit içinden çağrılır. Önek pzr / PZR_. */

const PZR_EN = 3, PZR_SURE = 48 * 36e5, PZR_N = 50, PZR_MIN = 100, PZR_ARA = 60e3;
const PZR_VAL = { w: 1, s: 1.4, i: 2, f: 1 };
const PZR_AD = { w: ['odun', 'wood'], s: ['taş', 'stone'], i: ['demir', 'iron'], f: ['yemek', 'food'] };
const PZR_FIYAT = [[.8, 'Ucuz', 'Cheap'], [1, 'Adil', 'Fair'], [1.25, 'Pahalı', 'Dear']];
var pzr = { L: [], t: 0, hata: '', giris: null, uid: '', mesgul: 0, f: { v: 'w', i: 's', p: .25, k: 1 } };

function pzrS() { if (!S.pzr || typeof S.pzr !== 'object') S.pzr = { a: [] }; if (!Array.isArray(S.pzr.a)) S.pzr.a = []; return S.pzr; }
function pzrAcik() { try { return (S.lv.trader || 0) >= 1; } catch (e) { return false; } }
function pzrRAd(r) { const a = PZR_AD[r]; return a ? kkL(a[0], a[1]) : r; }
function pzrR(r, n) { return '<i class="ic ' + r + '"></i> ' + fmt(n) + ' ' + pzrRAd(r); }
function pzrGecerli(x) { return x && PZR_VAL[x.v] && PZR_VAL[x.i] && x.v !== x.i && x.vn >= 1 && x.in >= 1 && isFinite(x.vn) && isFinite(x.in); }
// adil mi? değer oranı 0,5–2 arası olmalı (kaynak aktarma kapısı olmasın)
function pzrOran(x) { return (x.vn * PZR_VAL[x.v]) / Math.max(1, x.in * PZR_VAL[x.i]); }
function pzrAdil(x) { const q = pzrOran(x); return q >= .5 && q <= 2; }
function pzrFormHesap() {
  const F = pzr.f, vn = Math.floor((S[F.v] || 0) * F.p), k = PZR_FIYAT[F.k] || PZR_FIYAT[1];
  return { v: F.v, vn: vn, i: F.i, in: Math.max(1, Math.round(vn * PZR_VAL[F.v] / PZR_VAL[F.i] * k[0])) };
}
function pzrHataMetin(e) {
  const c = String((e && (e.code || e.message)) || '');
  if (/permission/i.test(c)) return kkL('Pazar henüz açılmadı (sunucu kuralı bekleniyor).', 'The market is not open yet (waiting for the server rule).');
  return kkL('Pazara ulaşılamadı. Bağlantını kontrol et.', 'Could not reach the market. Check your connection.');
}
async function pzrH() { const h = typeof bulut === 'function' ? await bulut() : null; pzr.giris = !!h; if (h) pzr.uid = h.uid; return h; }

/* ---------- okuma ve kendi ilanlarını işleme ---------- */
async function pzrYukle(zorla) {
  if (pzr.mesgul || (!zorla && Date.now() - pzr.t < PZR_ARA)) return;
  pzr.mesgul = 1;
  try {
    const h = await pzrH(); if (!h) return;
    const now = Date.now(), ms = function (t) { return t && t.toMillis ? t.toMillis() : now; };
    // kendi ilanların: satılanın bedelini al, süresi dolanı kapat
    const ben = await h.db.collection('kk_pazar').where('u', '==', h.uid).get(), P = pzrS(), var_ = {};
    for (const d of ben.docs) {
      const x = d.data() || {}, y = { id: d.id, v: x.v, vn: +x.vn, i: x.i, in: +x.im, t: ms(x.t) }; var_[d.id] = 1;
      if (!pzrGecerli(y)) { try { await d.ref.delete(); } catch (e) { } continue; }
      if (x.al) { try { await d.ref.delete(); } catch (e) { continue; } pzrSatildi(y, String(x.alAd || 'Lord').slice(0, 24)); continue; }
      if (now - y.t > PZR_SURE) { try { await d.ref.delete(); } catch (e) { continue; } pzrIade(y, kkL('Pazar ilanının süresi doldu', 'Your market listing expired')); continue; }
      if (!P.a.some(function (a) { return a.id === d.id; })) P.a.push(y); // başka cihazdan verilmiş ilan
    }
    // yerelde olup sunucuda olmayan ilan (yazılamamış ya da silinmiş): emanet geri gelir
    P.a.slice().forEach(function (a) { if (!var_[a.id]) pzrIade(a, kkL('Pazar ilanın kapandı', 'Your market listing closed')); });
    const snap = await h.db.collection('kk_pazar').orderBy('t', 'desc').limit(PZR_N).get(), L = [];
    snap.forEach(function (d) {
      const x = d.data() || {}, y = { id: d.id, u: String(x.u || ''), ad: String(x.ad || 'Lord').slice(0, 24), v: x.v, vn: +x.vn, i: x.i, in: +x.im, t: ms(x.t) };
      if (x.al || !pzrGecerli(y) || !pzrAdil(y) || now - y.t > PZR_SURE) return;
      if (typeof skKotu === 'function' && skKotu(y.ad)) y.ad = 'Lord';
      L.push(y);
    });
    pzr.L = L; pzr.t = now; pzr.hata = '';
    try { save(); } catch (e) { }
  } catch (e) { pzr.hata = pzrHataMetin(e); pzr.t = Date.now(); }
  finally { pzr.mesgul = 0; pzrCiz(true); }
}
function pzrYerelSil(id) { const P = pzrS(); P.a = P.a.filter(function (a) { return a.id !== id; }); }
function pzrSatildi(y, alan) {
  pzrYerelSil(y.id); S[y.i] = (S[y.i] || 0) + y.in;
  const m = '🤝 ' + kkL(alan + ' pazar ilanını aldı: +' + fmt(y.in) + ' ' + pzrRAd(y.i), alan + ' bought your market listing: +' + fmt(y.in) + ' ' + pzrRAd(y.i));
  try { if (kkOlay(m) === 'live') toast(m); } catch (e) { try { toast(m); } catch (x) { } }
  try { postaEkle('krallik', m, kkL('Verdiğin: ', 'You gave: ') + fmt(y.vn) + ' ' + pzrRAd(y.v), { ik: '🤝' }); } catch (e) { }
  try { S.st.pzr = (S.st.pzr || 0) + 1; } catch (e) { }
}
function pzrIade(y, neden) {
  pzrYerelSil(y.id); S[y.v] = (S[y.v] || 0) + y.vn;
  const m = '↩️ ' + neden + ': +' + fmt(y.vn) + ' ' + pzrRAd(y.v); try { toast(m); } catch (e) { }
}

/* ---------- ilan ver, al, iptal ---------- */
async function pzrIlanVer() {
  if (pzr.mesgul) return; const x = pzrFormHesap(), P = pzrS();
  if (!pzrAcik()) return toast(kkL('Önce Tüccar inşa et', 'Build the Trader first'));
  if (P.a.length >= PZR_EN) return toast(kkL('En çok ' + PZR_EN + ' açık ilan', 'At most ' + PZR_EN + ' open listings'));
  if (x.v === x.i) return toast(kkL('Aynı kaynağı seçtin', 'You picked the same resource'));
  if (x.vn < PZR_MIN) return toast(kkL('En az ' + PZR_MIN + ' ' + pzrRAd(x.v) + ' ver', 'Offer at least ' + PZR_MIN + ' ' + pzrRAd(x.v)));
  if ((S[x.v] || 0) < x.vn) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  pzr.mesgul = 1; pzrCiz(true);
  let h = null; try { h = await pzrH(); } catch (e) { }
  if (!h) { pzr.mesgul = 0; pzrCiz(true); return toast(kkL('Pazar için Ayarlar’dan giriş yap', 'Sign in from Settings to use the market')); }
  S[x.v] -= x.vn; // emanet
  try {
    const ref = await h.db.collection('kk_pazar').add({ u: h.uid, ad: String((typeof benimAd === 'function' ? benimAd('') : '') || 'Lord').slice(0, 24), v: x.v, vn: x.vn, i: x.i, im: x.in, t: firebase.firestore.FieldValue.serverTimestamp() });
    P.a.push({ id: ref.id, v: x.v, vn: x.vn, i: x.i, in: x.in, t: Date.now() });
    toast('📜 ' + kkL('İlan verildi: ', 'Listed: ') + fmt(x.vn) + ' ' + pzrRAd(x.v) + ' → ' + fmt(x.in) + ' ' + pzrRAd(x.i)); try { sfx('tap'); } catch (e) { }
  } catch (e) { S[x.v] += x.vn; toast(pzrHataMetin(e)); }
  try { save(); } catch (e) { }
  pzr.mesgul = 0; try { render(); } catch (e) { } pzrCiz(true);
}
async function pzrAl(id) {
  if (pzr.mesgul) return; const y = pzr.L.find(function (a) { return a.id === id; }); if (!y) return;
  if ((S[y.i] || 0) < y.in) return toast(kkL('Yeterli ' + pzrRAd(y.i) + ' yok', 'Not enough ' + pzrRAd(y.i)));
  pzr.mesgul = 1; pzrCiz(true);
  try {
    const h = await pzrH(); if (!h) { toast(kkL('Pazar için Ayarlar’dan giriş yap', 'Sign in from Settings to use the market')); return; }
    if (y.u === h.uid) return;
    const ref = h.db.collection('kk_pazar').doc(id), ad = String((typeof benimAd === 'function' ? benimAd('') : '') || 'Lord').slice(0, 24);
    const ok = await h.db.runTransaction(async function (tx) {
      const d = await tx.get(ref); if (!d.exists) return false; const x = d.data() || {};
      if (x.al || x.u === h.uid || x.v !== y.v || x.i !== y.i || +x.vn !== y.vn || +x.im !== y.in) return false;
      tx.update(ref, { al: h.uid, alAd: ad, ta: firebase.firestore.FieldValue.serverTimestamp() }); return true;
    });
    pzr.L = pzr.L.filter(function (a) { return a.id !== id; });
    if (!ok) { toast(kkL('Bu ilan az önce satıldı ya da kapandı', 'This listing was just sold or closed')); return; }
    if ((S[y.i] || 0) < y.in) y.in = Math.max(0, S[y.i] || 0); // araya giren harcama: elde kalan kadar
    S[y.i] -= y.in; S[y.v] = (S[y.v] || 0) + y.vn;
    toast('🤝 ' + kkL('Alındı: +', 'Bought: +') + fmt(y.vn) + ' ' + pzrRAd(y.v) + ' · −' + fmt(y.in) + ' ' + pzrRAd(y.i)); try { sfx('win'); } catch (e) { }
    try { S.st.pzr = (S.st.pzr || 0) + 1; } catch (e) { }
    try { save(); } catch (e) { }
  } catch (e) { toast(pzrHataMetin(e)); }
  finally { pzr.mesgul = 0; try { render(); } catch (e) { } pzrCiz(true); }
}
async function pzrIptal(id) {
  if (pzr.mesgul) return; const a = pzrS().a.find(function (q) { return q.id === id; }); if (!a) return;
  pzr.mesgul = 1; pzrCiz(true);
  try {
    const h = await pzrH(); if (!h) { toast(kkL('Pazar için Ayarlar’dan giriş yap', 'Sign in from Settings to use the market')); return; }
    const ref = h.db.collection('kk_pazar').doc(id);
    const r = await h.db.runTransaction(async function (tx) {
      const d = await tx.get(ref); if (!d.exists) return { yok: 1 }; const x = d.data() || {};
      tx.delete(ref); return x.al ? { alan: String(x.alAd || 'Lord').slice(0, 24) } : {};
    });
    if (r.alan) pzrSatildi(a, r.alan); else pzrIade(a, kkL('İlan iptal edildi', 'Listing cancelled'));
    try { save(); } catch (e) { }
  } catch (e) { toast(pzrHataMetin(e)); }
  finally { pzr.mesgul = 0; try { render(); } catch (e) { } pzrCiz(true); }
}

/* ---------- arayüz ---------- */
function pzrKalan(t) { const k = Math.max(0, PZR_SURE - (Date.now() - t)); return typeof tm === 'function' ? tm(k / 1000) : Math.round(k / 36e5) + ' sa'; }
function pzrHtml() {
  let h = '<div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('pazar', '🤝') : '🤝') + ' ' + kkL('Oyuncu pazarı', 'Player market') + '</h3>';
  if (!pzrAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Tüccar binasını kurunca açılır: diğer oyuncularla kaynak takas et.', 'Opens once you build the Trader: swap resources with other players.') + '</p>';
  const P = pzrS(), F = pzr.f, x = pzrFormHesap();
  h += '<span class="lv">' + kkL('ilanların ', 'your listings ') + P.a.length + '/' + PZR_EN + '</span></div>';
  if (pzr.giris === false) return h + '<p class="eff" style="margin:0">' + kkL('Pazar için <b>Ayarlar</b>’dan hesabına giriş yap. Takaslar diğer oyuncularla yapıldığı için giriş gerekir.', 'Sign in from <b>Settings</b> to use the market. Trades are with other players, so an account is needed.') + '</p>';
  if (pzr.hata) h += '<p class="eff lack" style="margin:0 0 6px">' + kkEsc(pzr.hata) + '</p>';
  // kendi ilanların
  if (P.a.length) h += '<div class="pzrl">' + P.a.map(function (a) { return '<div class="pzri ben"><span><b>' + pzrR(a.v, a.vn) + '</b> → ' + pzrR(a.i, a.in) + '<small>' + kkL('senin ilanın · kalan ', 'your listing · left ') + pzrKalan(a.t) + '</small></span><button class="sm" data-pzrx="' + a.id + '"' + (pzr.mesgul ? ' disabled' : '') + '>' + kkL('İptal', 'Cancel') + '</button></div>'; }).join('') + '</div>';
  // ilan formu
  const cip = function (ad, sec, L) { return '<div class="pzrc"><small>' + ad + '</small>' + L.map(function (o) { return '<button class="sm' + (o[0] === sec ? ' on' : '') + '" data-' + o[2] + '="' + o[0] + '"' + (o[3] ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; };
  const R = Object.keys(PZR_VAL);
  h += '<div class="pzrf">' +
    cip(kkL('Ver', 'Give'), F.v, R.map(function (r) { return [r, '<i class="ic ' + r + '"></i>', 'pzrv']; })) +
    cip(kkL('Miktar', 'Amount'), F.p, [[.1, '%10', 'pzrp'], [.25, '%25', 'pzrp'], [.5, '%50', 'pzrp']]) +
    cip(kkL('İste', 'Want'), F.i, R.map(function (r) { return [r, '<i class="ic ' + r + '"></i>', 'pzri', r === F.v]; })) +
    cip(kkL('Fiyat', 'Price'), F.k, PZR_FIYAT.map(function (k, n) { return [n, kkL(k[1], k[2]), 'pzrk']; })) +
    '<div class="foot" style="gap:6px;align-items:center;margin-top:6px"><small style="flex:1;min-width:0">' + (F.v === F.i ? kkL('Farklı bir kaynak iste.', 'Ask for a different resource.') : '<b>' + pzrR(x.v, x.vn) + '</b> ' + kkL('ver', 'give') + ' → <b>' + pzrR(x.i, x.in) + '</b> ' + kkL('iste', 'want')) + '</small>' +
    '<button class="sm g" data-pzrver="1"' + (pzr.mesgul || F.v === F.i || x.vn < PZR_MIN || P.a.length >= PZR_EN ? ' disabled' : '') + '>📜 ' + kkL('İlan ver', 'List') + '</button></div></div>';
  // pazardaki ilanlar
  const L = pzr.L.filter(function (y) { return y.u !== pzr.uid; });
  h += '<div class="foot" style="gap:6px;align-items:center;margin:10px 0 4px"><b style="flex:1">' + kkL('Pazardaki ilanlar', 'Listings') + ' · ' + L.length + '</b><button class="sm" data-pzryen="1"' + (pzr.mesgul ? ' disabled' : '') + '>🔄 ' + kkL('Yenile', 'Refresh') + '</button></div>';
  if (!pzr.t && !pzr.hata) h += '<p class="eff" style="margin:0"><small>' + kkL('İlanlar yükleniyor…', 'Loading listings…') + '</small></p>';
  else if (!L.length) h += '<p class="eff" style="margin:0"><small>' + kkL('Şu an açık ilan yok. İlk ilanı sen ver.', 'No open listings right now. Be the first to list.') + '</small></p>';
  else h += '<div class="pzrl">' + L.map(function (y) {
    const yeter = (S[y.i] || 0) >= y.in, q = pzrOran(y), et = q >= 1.1 ? ['iyi', kkL('ucuz', 'cheap')] : q <= .9 ? ['kotu', kkL('pahalı', 'dear')] : ['', kkL('adil', 'fair')];
    return '<div class="pzri"><span><b>' + pzrR(y.v, y.vn) + '</b> ' + kkL('alırsın', 'you get') + '<br>' + pzrR(y.i, y.in) + ' ' + kkL('verirsin', 'you pay') + '<small>' + kkEsc(y.ad) + ' · <em class="' + et[0] + '">' + et[1] + '</em></small></span><button class="sm g" data-pzral="' + y.id + '"' + (yeter && !pzr.mesgul ? '' : ' disabled') + '>' + (yeter ? kkL('Al', 'Buy') : kkL('Yetmiyor', 'Too dear')) + '</button></div>';
  }).join('') + '</div>';
  return h + '<p class="eff" style="margin:8px 0 0"><small>' + kkL('İlan verince kaynak emanete alınır; iptal edersen ya da 48 saatte satılmazsa geri gelir. Altın pazarda takas edilmez.', 'Listing puts the resource in escrow; it returns if you cancel or it does not sell in 48 hours. Gold is not traded here.') + '</small></p>';
}
function pzrGorunur() { const el = $('pzrv'); if (!el) return false; const pane = el.closest('.pane'); return !(pane && pane.classList.contains('hide')) && !document.hidden; }
function pzrCiz(zorla) {
  const el = $('pzrv'); if (!el) return;
  if (!zorla && !pzrGorunur()) return;
  kkKartYaz('pzrv', pzrHtml(), true);
}
function pzrInit() {
  const st = document.createElement('style');
  st.textContent = '#pzrv .pzrl{display:flex;flex-direction:column;gap:6px}#pzrv .pzri{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-size:13px}#pzrv .pzri.ben{border-style:dashed}#pzrv .pzri>span{flex:1;min-width:0;line-height:1.45}#pzrv .pzri small{display:block;color:var(--mute);font-size:11px}#pzrv .pzri em{font-style:normal}#pzrv .pzri em.iyi{color:#4f7d2c;font-weight:700}#pzrv .pzri em.kotu{color:var(--lack,#b5523a)}' +
    '#pzrv .pzrf{margin-top:8px;padding:8px;border:1px solid var(--line);border-radius:10px;background:rgba(0,0,0,.04)}#pzrv .pzrc{display:flex;align-items:center;gap:5px;margin:0 0 5px;flex-wrap:wrap}#pzrv .pzrc small{width:52px;flex:none;color:var(--mute)}#pzrv .pzrc button{min-width:44px;padding-left:8px;padding-right:8px}#pzrv .pzrc button.on{outline:2px solid var(--gold,#c9a145);background:rgba(201,161,69,.22)}#pzrv .lack{color:var(--lack,#b5523a)}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('pzrv', function () { return $('trade'); }, function (y, a) { y.after(a); }, function (b) {
      const d = b.dataset, F = pzr.f;
      if (d.pzrv) { F.v = d.pzrv; if (F.i === F.v) F.i = Object.keys(PZR_VAL).find(function (r) { return r !== F.v; }); }
      else if (d.pzri) F.i = d.pzri;
      else if (d.pzrp) F.p = +d.pzrp;
      else if (d.pzrk) F.k = +d.pzrk;
      else if (d.pzrver) return pzrIlanVer();
      else if (d.pzral) return pzrAl(d.pzral);
      else if (d.pzrx) return pzrIptal(d.pzrx);
      else if (d.pzryen) return pzrYukle(true);
      pzrCiz(true);
    }, pzrCiz, 0);
  }, 800);
  // sekme görünürken dakikada bir tazele; açık ilanın varsa (satış bedeli için) 10 dakikada bir arka planda da bak
  setInterval(function () {
    try {
      if (!pzrAcik()) return;
      if (pzrGorunur()) { pzrCiz(false); pzrYukle(false); }
      else if (pzrS().a.length && !document.hidden && Date.now() - pzr.t > 10 * 60e3) pzrYukle(true);
    } catch (e) { }
  }, 5000);
}
