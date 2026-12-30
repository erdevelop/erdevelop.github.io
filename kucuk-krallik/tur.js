/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Parmakla tanıtım
   Yeni oyuncuya adım adım yol gösterir: bir parmak (👆) ve kısa bir not sırayla
   · "Başla" düğmesini,
   · yeni açılan sekmeyi,
   · o sekmenin içinde ilk yapılacak bir-üç şeyi gösterir (ör. Görevler: çarkı çevir → görev ödülünü al → giriş ödülünü al).
   Gösterilen yere dokununca sıradaki adıma geçilir. Her sekmenin tanıtımı bir kez yapılır (S.tur). Güç modu düşükken de görünür
   (parmak durağan kalır). ek.js'ten sonra yüklenir; kkTurInit() açılışın sonunda çağrılır. */

const KK_TUR = {
  g: [['#quests button[data-q]:not([disabled])', 'Biten görevin ödülünü al: yeni sekme açar', 'Claim the finished quest reward: opens a new tab'],
      ['#p-g button[id^="db-"]:not([disabled])', 'Günlük görevin ödülünü al', 'Claim the daily quest reward'],
      ['#whb:not([disabled])', 'Günlük çarkı çevir: her gün bir ödül', 'Spin the daily wheel: a reward every day'],
      ['#p-g button[data-rt="giris"]:not([disabled])', 'Giriş ödülünü al', 'Claim your login reward']],
  c: [['#p-c [data-kutu="cnt:snd30"]', 'Erzak sandığı: dokun', 'Supply crate: tap it'],
      ['#kkM button[data-cnk="snd30"]', 'Aç: kaynak verir', 'Open it: gives resources']],
  k: [['#bt-inf:not([disabled])', 'Piyade kışlasını kur: ilk askerlerin burada yetişir', 'Build the Infantry barracks: your first soldiers train here']],
  h: [['#p-h button[data-kmkhed]', 'İlk komutanın hediye: çağır', 'Your first commander is a gift: call it'],
      ['#p-h button[data-kom]:not([disabled])', 'Komutan çağır: savaşta ordunu güçlendirir', 'Summon a commander: strengthens your army in battle']],
  l: [['#p-l button[data-sk]:not([disabled])', 'Yetenek puanını harca', 'Spend your skill point'],
      ['#p-l h2[data-bk="tacyolu"]', 'Taç yolu: çağ atladıkça taç kazanırsın', 'Crown path: earn crowns as you advance']],
  o: [['#am-a button[data-v="100"]', 'Önce adedi seç: 100', 'First pick the amount: 100', function () { return !turDalgaHazir() && (typeof Q3 === 'undefined' || Q3.a !== 100); }],
      ['#p-o button[data-u="inf"]:not([disabled])', function () { const w = S.wave || 1, n = turDalgaGerek(); return w <= 1 ? kkL('Asker eğit: ilk dalga için en az ' + n + ' piyade gerek', 'Train soldiers: the first wave needs at least ' + n + ' infantry') : kkL('Asker eğit: ' + w + '. dalga için yaklaşık ' + n + ' piyade gerek', 'Train soldiers: wave ' + w + ' needs about ' + n + ' infantry'); }]],
  e: [['#p-e button[id^="bt-t"]:not([disabled])', 'Askeri eğitim: bütün ordunu güçlendirir', 'Military training: strengthens your whole army']],
  v: [['#p-v h2[data-bk="savunma"]', 'Baskınlara karşı savunman burada', 'Your defence against raids is here']],
  u: [['#p-u button[data-uhed]', 'İlk üstatlarını çağır: 3 hediye çağrı', 'Call your first masters: 3 free calls'],
      ['#p-u button[data-uc="1"]:not([disabled])', 'Çağır: gelen üstat, binasının yuvası açıksa oraya yerleşir (yuvalar Araştırma’da açılır)', 'Call: the master settles in their building if its slot is open (slots open in Research)']],
  n: [['#p-n h2[data-bk="lonca"]', 'Lonca: diğer oyuncularla güçlerini birleştir', 'Guild: team up with other players']],
  s: [['#tabs .tab[data-t="o"]', 'Önce ordunu büyüt: bu dalga için askerin yetmiyor', 'Grow your army first: you do not have enough soldiers for this wave', function () { return !turDalgaHazir() && !turSeferde() && !turEgitimde(); }],
      ['#p-s .hrow[data-hk="wave"]', 'İlk dalgayı seç', 'Pick the first wave', function () { return turDalgaHazir(); }],
      ['#p-s button.otkt[data-otksf]:not(.otke):not(.on):not([disabled])', 'Birliğini seç: askerlerin bu birlikle gider', 'Pick your squad: your troops march with it', function () { return turDalgaHazir(); }], // 17.295
      ['#p-s button[data-kw]:not([disabled])', 'Seferi gönder: kazanınca ganimet ve yeni sekme gelir', 'Send the expedition: winning brings loot and a new tab', function () { return turDalgaHazir(); }]],
  a: [['#aYayin', 'Krallığını yayınla: diğer oyuncular seni görsün', 'Publish your kingdom so other players can see you']],
  p: [['#postaAcBtn', 'Posta kutun: raporlar ve hediyeler burada', 'Your mailbox: reports and gifts are here', function () { return (S.posta || []).length > 0; }]],
  // 17.121: araştırma ağacı (17.108): kartlar düğümün alt penceresinde açılıyor
  r: [['#p-r button[data-arsd]', 'Bir araştırma dalı seç', 'Pick a research branch'],
      ['#p-r .arsN[data-dur="ok"]', 'Bir araştırmaya dokun', 'Tap a research'],
      ['#arsPen:not(.hide) button[data-k]:not([disabled])', 'İlk araştırmanı başlat', 'Start your first research']],
  t: [['#p-t button[data-r]', 'Takas: fazla kaynağını altına çevir', 'Trade: turn spare resources into gold']]
};
// rehber adımının binası yoksa (asker eğit, dalgayı kazan…) o sekmede gösterilecek yer; ikinci öğe: iş zaten sürüyorsa gösterme
const KK_TUR_REH = {
  o: ['#p-o button[data-u="inf"]:not([disabled])', function () { return turEgitimde(); }], // eğitim sürerken gösterme
  s: ['#p-s button[data-kw]:not([disabled]), #p-s button.otkt[data-otksf]:not(.otke):not(.on):not([disabled]), #p-s .hrow[data-hk="wave"]', function () { return Array.isArray(S.sefer) && S.sefer.length > 0; }], // ordu yoldayken gösterme
  a: ['#aYayin'], p: ['#aYayin']
};
// 15.32: ilk dalgaya yetecek ordu var mı? (savaş tahmini "kazanırsın" diyorsa). Tek askerle saldırıya yönlendirmemek için.
function turSeferde() { return Array.isArray(S.sefer) && S.sefer.length > 0; }
function turEgitimde() { try { for (const k in (S.tr || {})) if (S.tr[k] && S.tr[k].n > 0) return true; } catch (e) { } return false; }
function turDalgaHazir() {
  if (turEgitimde()) return false; // eğitim bitmeden savaşa yönlendirme
  let n = 0; for (const k in (S.ar || {})) n += S.ar[k] || 0; if (n < 1) return false;
  try { const r = wEst({ k: 'wave' }); return r === 'kolay kazanırsın' || r === 'kazanırsın'; } catch (e) { return n >= turDalgaGerek(); }
}
// 17.295: ilk dalgayı kazanmaya yeten piyade sayısı (17.293'te ordular ×10 oldu; yazılar hâlâ "6 piyade" diyordu). Onluk adımla tahminA'dan bulunur
let _turDG = null;
function turDalgaGerek() {
  const w = S.wave || 1; if (_turDG && _turDG.w === w) return _turDG.n;
  try { const E = wTargetEnemy({ k: 'wave' }); for (let n = 10; n <= 50000; n += (n < 1000 ? 10 : 100)) { const r = tahminA({ inf: n }, E[0], E[1]); if (r === 'kolay kazanırsın' || r === 'kazanırsın') { _turDG = { w: w, n: n }; return n; } } } catch (e) { }
  return 6 * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1);
}
let turAkt = null, turEl = null, turNot = null, turHedef = null, turT = 0; let turSonT = 0;
// sekme tanıtımı sürerken (ve bittikten sonraki birkaç saniye) sıradaki sekme açılmaz: oyun adım adım ilerlesin
function kkTurMesgul() { if (turAkt || Date.now() - turSonT < 6000) return true; try { return turModal() || turKatman(); } catch (e) { return false; } }
// gerçekten dokunulabilir mi: ekranda ve üstü (yapışkan çubuk, pencere) kapalı değil
function turEkranda(e) { e = turGez(e);
  if (!e) return false; const r = e.getBoundingClientRect(); if (r.bottom < 8 || r.top > window.innerHeight - 8 || !r.width) return false;
  const cy = r.top + r.height / 2; if (cy < 4 || cy > window.innerHeight - 4) return false; // ortası ekran dışındaysa (yalnız kenarı görünüyorsa) dokunulabilir sayılmaz
  const x = Math.min(window.innerWidth - 2, Math.max(2, r.left + r.width / 2)), y = Math.min(window.innerHeight - 2, Math.max(2, r.top + r.height / 2)), u = document.elementFromPoint(x, y);
  return !!u && (u === e || e.contains(u));
}
// ekranın ortası büyük bir sabit katmanla (herhangi bir pencere) kaplı mı
function turKatman() {
  try { let u = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2); for (; u && u !== document.body; u = u.parentElement) { const c = getComputedStyle(u); if (c.position === 'fixed' && u.offsetHeight > window.innerHeight * .5) return true; } } catch (e) { }
  return false;
}
// açık pencere (varsa). 15.32: pencereler position:fixed olduğu için offsetParent hep null döner; eski denetim hiçbir pencereyi görmüyordu
function turAcik() {
  try { const L = document.querySelectorAll('#kkM, #cagM, #hkM, #ayarModal, #bdM, #cyM, #kvM, #olayM, #postaKutu, #mapFull, #acilis, #kkSah, #kkByt, #kkSifM, #iseM, #gokM'); for (let i = 0; i < L.length; i++) { const m = L[i]; if (!m.classList.contains('hide') && m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden') return m; } } catch (e) { }
  return null;
}
function turModal() { return !!turAcik(); }

var turHedefGez = false; // gösterilen yer asıl hedefin vekili mi (grup ya da alt sekme düğmesi): dokununca adım ilerlemez
function turGez(e) { try { return typeof kkGezHedef === 'function' ? kkGezHedef(e) : e; } catch (x) { return e; } } // 17.18: gizli gruptaki sekme → alt çubuktaki grup düğmesi
function turGorunur(e) { e = turGez(e); if (!e || !e.getClientRects().length) return false; const m = turAcik(); return !(m && !m.contains(e)); }
function turBul(sel) { if (sel.indexOf(', ') > 0) { const P = sel.split(', '); for (let i = 0; i < P.length; i++) { const e = turBul(P[i]); if (e) return e; } return null; } try { const L = document.querySelectorAll(sel); for (let i = 0; i < L.length; i++) if (turGorunur(L[i])) return L[i]; } catch (e) { } return null; }
function turBitir() { if (turAkt) { S.tur = S.tur || {}; S.tur[turAkt.t] = 1; if (S.sekYeni === turAkt.t) { S.sekYeni = null; try { setTimeout(kkSekmeKilitCiz, 1200); } catch (e) { } } /* 17.295: tanıtımı biten sekme yeniden "Yeni: … dokun" diye gösterilmesin */ try { save(); } catch (e) { } turSonT = Date.now(); } turAkt = null; }
// bir sekmeye ilk girişte o sekmenin tanıtımını başlatır (sekme düğmesine dokunuş ya da alt çubuktan geliş)
function turSekmeAc(tb) {
  try { if (tb && KK_TUR[tb.dataset.t] && !(S.tur && S.tur[tb.dataset.t]) && S.basla !== 0 && S.sekA && S.sekA[tb.dataset.t]) { if (turAkt) turBitir(); turAkt = { t: tb.dataset.t, i: 0, t0: Date.now() }; turT = Date.now(); setTimeout(turCiz, 500); return true; } } catch (e) { }
  return false;
}
function turKur() {
  if (turEl) return;
    turEl = document.createElement('div'); turEl.id = 'kkTurP'; turEl.textContent = '👆'; turEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(turEl);
    turNot = document.createElement('div'); turNot.id = 'kkTurN'; turNot.setAttribute('role', 'status'); document.body.appendChild(turNot);
}
function turGoster(hedef, metin) {
  { const h0 = hedef; hedef = turGez(hedef); turHedefGez = h0 !== hedef; }
  if (turHedef && turHedef !== hedef) turHedef.classList.remove('kkTurH');
  turHedef = hedef;
  if (!hedef) { if (turEl) turEl.style.display = 'none'; if (turNot) turNot.style.display = 'none'; return; }
  turKur();
  hedef.classList.add('kkTurH');
  const r = hedef.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
  if (!turEkranda(hedef)) { turEl.style.display = 'none'; }
  else { turEl.style.display = 'block'; turEl.style.left = Math.min(W - 34, Math.max(4, r.right - 30)) + 'px'; turEl.style.top = Math.min(H - 34, r.bottom - 14) + 'px'; }
  if (metin) {
    if (turNot.textContent !== metin) turNot.textContent = metin;
    turNot.style.display = 'block';
    const nh = turNot.offsetHeight || 34; let y = r.top - nh - 8; if (y < 60) y = r.bottom + 30;
    // 17.17: hedef bir sekme düğmesiyse not öbür sekmelerin üstünü örtmesin; sekme ızgarasının altına (sığmazsa üstüne) konur
    const sk = hedef.closest && hedef.closest('#tabs'); if (sk) { const sr = sk.getBoundingClientRect(); y = sr.bottom + 8 + nh <= H - 8 ? sr.bottom + 8 : sr.top - nh - 8; }
    { const alt = hedef.closest && hedef.closest('#kkGez,#tabs'), tb = document.getElementById('tabs'); if (alt && tb && getComputedStyle(tb).position === 'fixed') y = Math.min(alt.getBoundingClientRect().top, tb.getBoundingClientRect().top) - nh - 8; } // 17.19: alttaki sekme satırı ve bölüm çubuğu örtülmez
    y = turKartY(hedef, y, nh, r, H); // 17.255: kartın içindeki düğmede not kartın bilgilerini örtmesin
    y = Math.min(H - nh - 8, Math.max(8, y));
    y = turNotBosY(hedef, y, nh, r, H);
    y = turNotAcikY(hedef, metin, y, nh, r, H); // 17.397
    if (y == null) turNot.style.display = 'none'; else turNot.style.top = y + 'px';
  } else turNot.style.display = 'none';
}
// 17.255: hedef bir kartın (bina kartı, liste satırı) içindeki düğmeyse not kartın başlığını/bilgi satırlarını kapatmasın:
// kartın hemen üstüne, sığmazsa (yapışkan başlık ya da ekran üstü) hemen altına konur
function turUstteSabit(yy) { // ekranın bu satırında yapışkan/sabit bir çubuk var mı (not pointer-events:none olduğu için görülmez)
  try { let u = document.elementFromPoint(window.innerWidth / 2, yy); for (; u && u !== document.body && u !== document.documentElement; u = u.parentElement) { const c = getComputedStyle(u).position; if (c === 'fixed' || c === 'sticky') return true; } } catch (e) { }
  return false;
}
function turKartY(hedef, y, nh, r, H) {
  if (!hedef.closest || hedef.closest('#tabs,#kkGez,#kkHud')) return y;
  const W = window.innerWidth; let k = null;
  for (let u = hedef.parentElement; u && u !== document.body; u = u.parentElement) {
    const kr = u.getBoundingClientRect();
    if (kr.height > H * .45) break;
    if ((kr.width >= W * .6 || (u.parentElement && (/^list[2A]?$/.test(u.parentElement.id) || u.parentElement.classList.contains('kutg')))) && kr.height > r.height + 16) { k = kr; break; }
  }
  if (!k) return y;
  const bos = function (yy) { return yy >= 8 && yy + nh <= H - 8 && !turUstteSabit(yy + 2) && !turUstteSabit(yy + nh - 2); };
  const ust = k.top - nh - 6, alt = k.bottom + 6;
  if (bos(ust)) return ust;
  if (bos(alt)) return alt;
  return y;
}
// 17.213: not (pointer-events:none) ana ekran düğmelerinin (ör. Krallık menüsünde Etkinlik) üstüne binmesin:
// önerilen y bir HUD düğmesiyle çakışıyorsa hedefin altı/üstü, sonra ekranın boş bir satırı denenir
function turNotBosY(hedef, y, nh, r, H) {
  const hud = document.getElementById('kkHud'); if (!hud) return y;
  const nr = turNot.getBoundingClientRect(), x0 = nr.left, x1 = nr.right;
  const D = Array.prototype.filter.call(hud.querySelectorAll('.hudD,.hudB,.hudSol button,.hudSag button'), function (e) { return e !== hedef && !e.contains(hedef) && !hedef.contains(e) && e.offsetWidth; }).map(function (e) { return e.getBoundingClientRect(); });
  if (!D.length) return y;
  const carp = function (yy) { return D.some(function (d) { return d.right > x0 && d.left < x1 && d.bottom > yy && d.top < yy + nh; }); };
  if (!carp(y)) return y;
  // önce çakışan düğmenin hemen üstü (not hedefe yakın kalsın), sonra hedefin altı
  const A = D.filter(function (d) { return d.right > x0 && d.left < x1 && d.top < r.top; }).map(function (d) { return d.top - nh - 8; }).sort(function (p, q) { return q - p; }).concat([r.bottom + 30, r.top - nh - 8, r.bottom + 8]);
  for (let t = 60; t < H - nh - 8; t += 24) A.push(t);
  for (let i = 0; i < A.length; i++) { const yy = Math.min(H - nh - 8, Math.max(8, A[i])); if (!carp(yy) && !(yy < r.bottom && yy + nh > r.top)) return yy; }
  return y;
}
// 17.397 (Erdal): not, hızlandırma onayında "Bugün tekrar sorma" kutusunu örtüyordu. Hedef bir penceredeyse not pencerenin dışına
// (hedefe yakın kenarına) konur; dışarıda yer yoksa ya da hedef sayfadaysa yakındaki yazı ve düğmeleri en az örten satır seçilir.
// Pencerede bir düğmeyi/kutuyu örtmeden yer bulunamıyorsa not gösterilmez (null), parmak yeter.
let turAY = null;
function turNotAcikY(hedef, metin, y, nh, r, H) {
  const m = turAcik(), pen = m && m.contains(hedef) ? m : null;
  if (pen) {
    let k = hedef; while (k.parentElement && k.parentElement !== pen) k = k.parentElement;
    if (k !== hedef) {
      const q = k.getBoundingClientRect(), A = [];
      if (q.bottom + 8 + nh <= H - 8) A.push([q.bottom + 8, q.bottom - r.bottom]);
      if (q.top - 8 - nh >= 8) A.push([q.top - nh - 8, r.top - q.top]);
      if (A.length) return A.sort(function (a, b) { return a[1] - b[1]; })[0][0];
    }
  }
  // kaydırırken her karede ölçülmez: not hedefle birlikte kayar, yerleşim en çok 400 ms'de bir yeniden aranır
  const now = Date.now(), e = turAY, sinir = function (v) { return Math.min(H - nh - 8, Math.max(8, v)); };
  if (e && e.h === hedef && e.m === metin && e.nh === nh && now - e.t < 400) return e.f == null ? null : sinir(r.top + e.f);
  const nr = turNot.getBoundingClientRect(), D = turDolu(pen || document.body, hedef, nr.left, nr.right, y - 260, y + nh + 260);
  let en = null;
  for (let i = 0; i <= 40; i++) for (let s = i ? -1 : 1; s < 2; s += 2) {
    const yy = y + s * i * 6; if (yy < 8 || yy + nh > H - 8 || (yy < r.bottom + 2 && yy + nh > r.top - 2)) continue;
    let c = i * .06, dg = 0; D.forEach(function (d) { if (d[1] > yy + 1 && d[0] < yy + nh - 1) { c += d[2]; if (d[2] > 1) dg = 1; } });
    if (!en || c < en.c) en = { y: yy, c: c, dg: dg };
  }
  const son = en ? (pen && en.dg ? null : en.y) : y;
  turAY = { h: hedef, m: metin, nh: nh, t: now, f: son == null ? null : son - r.top };
  return son;
}
// x0-x1 sütununda, y0-y1 arasında görünen yazılar (ağırlık 1) ve düğme/kutular (ağırlık 4): [üst, alt, ağırlık]
function turDolu(kok, hedef, x0, x1, y0, y1) {
  const L = [], ust = function (q, e) {
    const a = Math.max(q.left, x0, 0), b = Math.min(q.right, x1, window.innerWidth), c = Math.max(q.top, y0, 0), d = Math.min(q.bottom, y1, window.innerHeight);
    if (b - a < 3 || d - c < 3) return false;
    const u = document.elementFromPoint((a + b) / 2, (c + d) / 2); return !!u && (u === e || e.contains(u) || u.contains(e)); // başka bir şeyin altında kalmışsa sayılmaz
  };
  (function gez(e) {
    if (e === turNot || e === turEl || e === hedef || /^(SCRIPT|STYLE|CANVAS|svg)$/.test(e.tagName)) return;
    if (!e.getClientRects().length && getComputedStyle(e).display !== 'contents') return;
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA|LABEL|A)$/.test(e.tagName)) { const q = e.getBoundingClientRect(); if (ust(q, e)) L.push([q.top, q.bottom, 4]); return; }
    for (let n = e.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1) gez(n);
      else if (n.nodeType === 3 && n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); const R = g.getClientRects(); for (let i = 0; i < R.length; i++) if (ust(R[i], e)) L.push([R[i].top, R[i].bottom, 1]); }
    }
  })(kok);
  return L;
}
function turYon(metin, ust) {
  turGoster(null); turKur();
  if (!turNot) return; turNot.textContent = metin; turNot.style.display = 'block'; turNot.style.top = ust ? '150px' : (window.innerHeight - (turNot.offsetHeight || 34) - 14 - (typeof kkGezBoy === 'function' ? kkGezBoy() : 0)) + 'px';
}
function turCiz() {
  try {
    if (typeof S === 'undefined' || !S || !S.lv) return;
    // 1) Başla
    const bas = document.getElementById('kkBasla');
    if (bas && S.basla === 0 && turGorunur(bas)) { turGoster(bas, kkL('Başlamak için dokun', 'Tap to start')); return; }
    // 1b) karşılama hediyesi penceresi
    const hos = document.querySelector('#kkM:not(.hide) button[data-hos]');
    if (hos && hos.offsetParent) { turGoster(hos, ''); return; }
    // karşılama hediyesi henüz açılmadıysa başka hedef gösterilmez; pencere dışarı dokunup kapatıldıysa yeniden açılır (sandık kaybolmasın)
    if (S.basla === 1 && !S.hosG && (S.lv.main || 1) <= 2) { turGoster(null); if (Date.now() - (window._hosT || 0) > 2500) { window._hosT = Date.now(); try { kkHosgeldin(); } catch (e) { } } return; }
    // 2) süren sekme tanıtımı
    if (turAkt) {
      const on = document.querySelector('#tabs .tab.on'), adimlar = KK_TUR[turAkt.t] || [];
      if (!on || on.dataset.t !== turAkt.t) { turBitir(); turGoster(null); return; } // başka sekmeye geçildiyse tanıtım biter
      while (turAkt.i < adimlar.length) {
        const a = adimlar[turAkt.i], e = (a[3] && !a[3]()) ? null : turBul(a[0]); // a[3]: adımın ön şartı (ör. asker yokken saldırı gösterilmez)
        if (e) {
          if (turAkt.kay !== turAkt.i) { turAkt.kay = turAkt.i; turT = Date.now(); turAkt.kt = 0; }
          if (!turEkranda(e) && Date.now() - (turAkt.kt || 0) > 2500) { turAkt.kt = Date.now(); try { (turGez(e) || e).scrollIntoView({ block: 'center' }); } catch (x) { } } // 17.380: parmağın göstereceği yere kaydırılır; gizli öğeye kaydırmak kutusunu oyuncu dokunmadan açıyordu
          if (Date.now() - turT > 45000) { turAkt.i++; continue; } // dokunulmadıysa sıradaki adım
          turGoster(e, typeof a[1] === 'function' ? a[1]() : kkL(a[1], a[2])); return;
        }
        if (Date.now() - (turAkt.t0 || 0) < 2000 && !(a[3] && !a[3]())) { turGoster(null); return; } // sekme içeriği henüz çizilmemiş olabilir: adımı hemen atlama
        turAkt.i++;
      }
      turBitir(); turGoster(null); return;
    }
    // 3) yeni açılan sekme
    const yeni = document.querySelector('#tabs .tab.kkYeniBek');
    if (yeni && turGorunur(yeni) && !turEkranda(yeni) && !turKatman() && Date.now() - (window._turYeniKay || 0) > 2500) { window._turYeniKay = Date.now(); try { yeni.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } } // yeni sekme düğmesi ekran dışındaysa oraya kaydır
    if (yeni && turGorunur(yeni)) { const sn = document.getElementById('kkSonraki'); if (sn && sn.offsetParent && /^✨/.test(sn.textContent || '') && (turGez(yeni) || yeni).getBoundingClientRect().top > window.innerHeight * .7) { turGoster(yeni, null); return; } /* 17.204: alt şeritte zaten "✨ … sekmesine dokun" yazıyor; içeriğin üstüne binen baloncuk yerine yalnız parmak */ turGoster(yeni, kkL('Yeni: ' + (yeni.textContent || '').trim() + ' · dokun', 'New: ' + (yeni.textContent || '').trim() + ' · tap')); return; }
    // 4) başlangıç rehberinin hedefi. Sıra: hedef başka sekmedeyse o sekme düğmesi → hedefin kendisi → ekran dışındaysa "Sıradaki hedef" kartı ya da yön notu
    const rk = window._kkRehKart, rt = window._kkRehT || ''; let rb = window._kkRehB;
    if (rk && !turModal()) {
      // 17.121: ana ekranda (kkEv) sekme içerikleri gizli: açık sekme yok sayılır, parmak sekmenin ana ekrandaki düğmesini gösterir (kkGezHedef)
      const on = document.body.classList.contains('kkEv') ? null : document.querySelector('#tabs .tab.on'), onT = on ? on.dataset.t : (document.body.classList.contains('kkEv') ? '' : 'b');
      let hT = window._kkRehTab || '';
      if (rb && !rb.offsetParent && turGez(rb) !== rb) rb = turGez(rb); // 17.18: gizli alt sekmede → alt sekme düğmesi
      if (rb && !rb.offsetParent) { const pn = rb.closest('.pane'); if (pn && pn.id) hT = pn.id.slice(2); rb = null; } // düğme gizli bir sekmede
      else if (rb) hT = onT;
      let rtx = rt;
      if (hT === 's' && (S.wave || 1) <= 1 && !turSeferde() && !turDalgaHazir()) { // ilk dalga için ordu yetmiyor: Savaş yerine Ordu'ya yönlendir
        hT = 'o'; rb = null; rtx = kkL('İlk dalga için ordunu büyüt: en az ' + turDalgaGerek() + ' piyade', 'Grow your army for the first wave: at least ' + turDalgaGerek() + ' infantry');
        if (onT === 'o' && typeof Q3 !== 'undefined' && Q3.a < 50 && !(KK_TUR_REH.o[1] && KK_TUR_REH.o[1]())) { const c10 = turBul('#am-a button[data-v="100"]'); if (c10) { if (turEkranda(c10)) turGoster(c10, kkL('Önce adedi seç: 100', 'First pick the amount: 100')); else { try { c10.scrollIntoView({ block: 'center' }); } catch (x) { } turGoster(null); } return; } }
      }
      if (hT && hT !== onT) { // başka sekme: açıksa sekme düğmesini göster, kilitliyse bekle (sekme açılınca kendi parmağı gelir)
        { const bk = KK_TUR_REH[hT] && KK_TUR_REH[hT][1]; if (bk && bk()) { turGoster(null); return; } } // 16.2: o sekmedeki iş zaten sürüyorsa (ordu seferde, eğitim sürüyor) sekmeyi gösterme
        const tb = document.querySelector('#tabs .tab[data-t="' + hT + '"]');
        if (tb && turGorunur(tb)) { if (turEkranda(tb)) turGoster(tb, rtx); else if (turKatman()) turGoster(null); else { const ty = tb.getBoundingClientRect().top < window.innerHeight / 2; turYon((ty ? '⬆ ' : '⬇ ') + rtx, ty); } return; } // 17.17: sekmeler aşağıdaysa ok aşağıyı gösterir
        turGoster(null); return;
      }
      if (!rb && KK_TUR_REH[onT]) { const bek = KK_TUR_REH[onT][1]; if (!(bek && bek())) rb = turBul(KK_TUR_REH[onT][0]); else { turGoster(null); return; } }
      if (rb && turGorunur(rb)) {
        if (rb.disabled) { turYon('⏳ ' + rtx + kkL(' · kaynak birikiyor', ' · gathering resources')); return; } // basılamayan düğmeye parmak gösterilmez
        if (turEkranda(rb)) { turGoster(rb, rtx); return; }
        if (turGez(rk) === rk && turGorunur(rk) && turEkranda(rk)) { turGoster(rk, ''); return; } // 17.121: kart gizli çubuktaysa (bölüm ekranı) onun vekili Kaleye dön düğmesi gösterilmez; hedefe kaydırılır
        if (turKatman()) { turGoster(null); return; }
        // hedef ekran dışında: her hedef için bir kez kendiliğinden kaydır (oyuncu sonra başka yere kaydırırsa yalnız yön notu kalır)
        { const kim = (rb.id || rb.dataset.k || '') + '|' + rtx; if (window._turKayK !== kim) { window._turKayK = kim; window._turKayT = Date.now(); } else if (window._turKayT && Date.now() - window._turKayT > 1500) { window._turKayT = 0; try { rb.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } } }
        const y = rb.getBoundingClientRect().top; turYon((y < window.innerHeight / 2 ? '⬆ ' : '⬇ ') + rtx, y < window.innerHeight / 2); return;
      }
    } else if (rb && turGorunur(rb) && turEkranda(rb)) { turGoster(rb, rt); return; } // onay penceresindeki ⏩ Kullan
    turGoster(null);
  } catch (e) { }
}
/* Karşılama hediyesi: Başla'dan hemen sonra komşu krallıktan bir erzak sandığı gelir; açınca ilk inşaatlar için kaynak beklemek gerekmez. */
// 17.256: hediyenin içeriği (Erdal: ilk çağ kaynak ve hızlandırmayla rahat geçilsin, sonra oyun yavaşlasın)
const KK_HOS_KAY = { w: 3500, s: 1500, f: 1000, a: 1000 };
const KK_HOS_HZ = [['in15', 4], ['hz5', 10]];
function kkHosgeldin() {
  if (typeof S === 'undefined' || !S || S.hosG || S.basla !== 1 || (S.lv.main || 1) > 2) return;
  const m0 = document.getElementById('kkM'); if (m0 && !m0.classList.contains('hide')) { setTimeout(kkHosgeldin, 3000); return; }
  let fis = ''; const R = ['#e9c86a', '#d8584a', '#6fb1d8', '#8fc46a', '#e59a4d'];
  for (let b = 0; b < 3; b++) { fis += '<i class="kkFisB" style="left:' + [18, 50, 82][b] + '%;top:' + [26, 12, 30][b] + '%">'; for (let i = 0; i < 12; i++) fis += '<b style="--a:' + (i * 30) + 'deg;--g:' + (b * .45).toFixed(2) + 's;background:' + R[(i + b) % R.length] + '"></b>'; fis += '</i>'; }
  const res = '<img loading="lazy" src="kucuk-krallik/esya/snd30.webp" alt="" class="kkHosR">';
  kkMAc('🎁 ' + kkL('Komşu krallıktan hediye', 'A gift from a neighbour'),
    '<div class="kkHos"><div class="kkFis" aria-hidden="true">' + fis + '</div>' + res +
    '<p class="kkHosY"><b>' + kkL('Komşu krallık, yeni krallığının şerefine bir erzak sandığı gönderdi!', 'A neighbouring kingdom sent a supply crate in honour of your new realm!') + '</b></p>' +
    '<p class="eff" style="margin:4px 0 12px">' + kkL('İçinde odun, taş, yemek, su ve inşaat hızlandırmaları var: ilk binalarını beklemeden kurup Kasaba çağına rahatça ulaşırsın. Hızlandırmalar çantana konur.', 'Wood, stone, food, water and building speed-ups inside: build your first buildings without waiting and reach the Town age with ease. The speed-ups go into your bag.') + '</p>' +
    '<div class="btns" style="justify-content:center"><button class="g" data-hos="1" style="min-width:60%">📦 ' + kkL('Sandığı aç', 'Open the crate') + '</button></div></div>',
    function (e, b) { if (b && b.dataset.hos) kkHosAc(); });
  try { sfx('win'); } catch (e) { }
}
function kkHosAc() {
  if (S.hosG) return kkMKapat();
  S.hosG = 1;
  const once = { w: S.w || 0, s: S.s || 0, f: S.f || 0, a: S.a || 0 };
  try { cantaEkle('snd30', 1, false, true); cantaKullan('snd30'); } catch (e) { }
  // posta kutusu boş kalmasın: hediyenin mektubu (ödül zaten alındı)
  // 17.123: depoyu doldurmak yerine sabit miktara tamamlar. 17.256: yeni oyun yalnız Ana binayla başlar; hediye Kasaba çağına
  // (6 bina + Oduncu/Taş ocağı/Depo Sv 2 + Ana bina Sv 5 ≈ 3.300 odun, 1.350 taş) yetecek kaynak + çantaya inşaat hızlandırmaları getirir
  try { const H = KK_HOS_KAY; ['w', 's', 'f', 'a'].forEach(function (r) { if ((S[r] || 0) < H[r]) S[r] = H[r]; }); } catch (e) { }
  try { KK_HOS_HZ.forEach(function (x) { cantaEkle(x[0], x[1], false); }); } catch (e) { }
  // 17.122: mektupta gelen miktarlar yazar
  const AD = { w: ['odun', 'wood'], s: ['taş', 'stone'], f: ['yemek', 'food'], a: ['su', 'water'] };
  const mk = Object.keys(AD).map(function (r) { const d = Math.round((S[r] || 0) - once[r]); return d > 0 ? '+' + fmt(d) + ' ' + kkL(AD[r][0], AD[r][1]) : ''; }).filter(Boolean).join(', ');
  let hz = ''; try { hz = KK_HOS_HZ.map(function (x) { return esyaAd(x[0]) + ' ×' + x[1]; }).join(', '); } catch (e) { }
  try { if (typeof postaEkle === 'function') postaEkle('krallik', kkL('Komşu krallıktan hediye', 'A gift from a neighbour'), kkL('Yeni krallığının şerefine bir erzak sandığı gönderdiler. Depolarına kondu: ', 'They sent a supply crate in honour of your new realm. Added to your stores: ') + (mk || kkL('depoların zaten doluydu', 'your stores were already full')) + '.' + (hz ? kkL(' Çantana: ', ' In your bag: ') + hz + kkL('. Süren inşaatın yanındaki ⏩ düğmesi bunları kullanır.', '. The ⏩ button next to a running build uses them.') : ''), { ik: '🎁' }); } catch (e) { }
  kkMKapat(); try { sfx('coin'); } catch (e) { } try { save(); render(); } catch (e) { }
}
function kkTurInit() {
  if (window._turInit) return; window._turInit = 1;
  // bu özellikten önce açılmış sekmeler tanıtılmış sayılır (eski oyunculara baştan gösterilmez)
  try { if (!S.tur) { S.tur = {}; for (const t in (S.sekA || {})) if (t !== S.sekYeni) S.tur[t] = 1; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent = '#kkTurP{position:fixed;z-index:271;font-size:28px;line-height:1;pointer-events:none;display:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));animation:kkTurP 1s ease-in-out infinite}' +
    '@keyframes kkTurP{50%{transform:translate(-5px,-7px)}}' +
    '#kkTurN{position:fixed;left:50%;transform:translateX(-50%);z-index:270;width:max-content;max-width:min(92vw,420px);padding:7px 12px;border-radius:12px;background:#2a2118;color:#fff3d6;font-size:14px;font-weight:700;text-align:center;pointer-events:none;display:none;box-shadow:0 4px 14px rgba(0,0,0,.35);border:1px solid #c9a145}' +
    '.kkHos{position:relative;text-align:center;padding-top:6px}.kkHosR{width:132px;height:132px;object-fit:contain;display:block;margin:0 auto 6px;animation:kkHosZ 1.6s ease-in-out infinite}.kkHosY{margin:0;font-size:15px}@keyframes kkHosZ{50%{transform:translateY(-6px) rotate(-3deg)}}' +
    '.kkFis{position:absolute;inset:0;pointer-events:none;overflow:visible}.kkFisB{position:absolute;width:0;height:0}.kkFisB b{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;opacity:0;animation:kkFisP 1.8s ease-out infinite;animation-delay:var(--g)}@keyframes kkFisP{0%{transform:rotate(var(--a)) translateY(0) scale(.4);opacity:1}70%{opacity:1}100%{transform:rotate(var(--a)) translateY(-58px) scale(1);opacity:0}}' +
        '.kkTurH{box-shadow:0 0 0 3px #e9c86a,0 0 14px rgba(233,200,106,.8)!important;position:relative;z-index:2}';
  document.head.appendChild(st);
  // yakalama: gösterilen yere dokununca sıradaki adım; yeni sekmeye ilk dokunuşta o sekmenin tanıtımı başlar
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    const tb = e.target.closest && e.target.closest('#tabs .tab[data-t]');
    if (turSekmeAc(tb)) return;
    if (turAkt && turHedef && !turHedefGez && (turHedef === e.target || turHedef.contains(e.target))) { turAkt.i++; turAkt.kay = -1; turT = Date.now(); turGoster(null); setTimeout(turCiz, 700); }
  }, true);
  setInterval(turCiz, 500);
  setTimeout(function () { try { kkHosgeldin(); } catch (e) { } }, 2500); // Başla'dan sonra açılmadan kapatıldıysa yeniden
  window.addEventListener('scroll', function () { if (turHedef) turCiz(); }, { passive: true });
}
