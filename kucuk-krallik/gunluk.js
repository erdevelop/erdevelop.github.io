/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyun günlüğü
   Oyun sırasında olanları bu cihazda kaydeder (son 7 gün): yükseltmeler, bitenler, eğitim, sefer, savaş, çağ,
   uyarılar, pasif düğmeye dokunmalar (takılınan anlar), depo doldu / yemek-su bitti, hatalar ve 5 dakikada bir durum özeti.
   Ayarlar > Oyun günlüğü > "Günlüğü indir" düz metin dosyası verir (sonunda kayıt dosyası da vardır); oyuncu bunu geliştiriciye gönderebilir.
   Günlük buluta yazılmaz, kayda girmez. Ana oyun betiğinden SONRA yüklenir; kkGunlukInit() açılışın sonunda çağrılır. */

const GNL_KEY = 'kucuk-krallik-gunluk', GNL_GUN = 7, GNL_MAX = 15000, GNL_OZET = 5 * 60 * 1000;
let gnlL = null, gnlYazT = 0, gnlOnc = null, gnlOzetT = 0, gnlSonDok = 0;

function gnlYukle() { if (gnlL) return gnlL; try { gnlL = JSON.parse(localStorage.getItem(GNL_KEY) || '[]'); } catch (e) { gnlL = []; } if (!Array.isArray(gnlL)) gnlL = []; return gnlL; }
function gnlKaydet() {
  gnlYazT = 0; const L = gnlYukle(), sinir = Date.now() - GNL_GUN * 864e5;
  let i = 0; while (i < L.length && L[i][0] < sinir) i++; if (i) L.splice(0, i);
  if (L.length > GNL_MAX) L.splice(0, L.length - GNL_MAX);
  try { localStorage.setItem(GNL_KEY, JSON.stringify(L)); } catch (e) { L.splice(0, Math.floor(L.length / 3)); try { localStorage.setItem(GNL_KEY, JSON.stringify(L)); } catch (x) { } }
}
// tip: is (yükseltme/eğitim/sefer), bit (biten), cag, sav, uyr (uyarı), tak (takılma), krn (kaynak), ozt (özet), ses (oturum), hat (hata), sek (gezinme)
function kkGun(tip, metin) {
  try {
    const L = gnlYukle(), m = String(metin).replace(/\s+/g, ' ').trim().slice(0, 400); if (!m) return;
    const son = L[L.length - 1]; if (son && son[1] === tip && son[2] === m && Date.now() - son[0] < 3000) return; // aynı satır art arda
    L.push([Date.now(), tip, m]);
    if (!gnlYazT) gnlYazT = setTimeout(gnlKaydet, 3000);
  } catch (e) { }
}

/* ---- yardımcılar ---- */
function gnlSav(x, on) { try { kkGun('sav', (on || '') + (x.win ? '🏆 ' : '💀 ') + kkT(x.ad || '') + ' · ' + kkRapSonuc(x) + (x.tur ? ' · ' + x.tur + ' tur' : '') + ' · kayıp ' + fmt(kkRapKayip(x)) + (x.yarali ? ' (' + fmt(x.yarali) + ' yaralı)' : '') + (x.loot ? ' · ' + kkRapLoot(x.loot) : '')); } catch (e) { } }
function gnlBirlik(k) { try { return k === 'sc' ? 'Keşif ekibi' : kkT(U[k] ? U[k].n : k); } catch (e) { return k; } }
function gnlAd(k) { try { return kkT(D[k] ? D[k].n : U[k] ? U[k].n : k); } catch (e) { return k; } }
function gnlSure(sn) { try { return tm(Math.round(sn)); } catch (e) { return Math.round(sn) + ' sn'; } }
const GNL_R = [['w', 'odun'], ['s', 'taş'], ['f', 'yemek'], ['a', 'su'], ['i', 'demir'], ['g', 'altın']];
function gnlBedel(c) { return GNL_R.filter(function (r) { return c && c[r[0]] > 0; }).map(function (r) { return fmt(c[r[0]]) + ' ' + r[1]; }).join(', '); }
function gnlEksik(c) { return GNL_R.filter(function (r) { return c && c[r[0]] > (S[r[0]] || 0); }).map(function (r) { return r[1] + ' ' + fmt(c[r[0]] - (S[r[0]] || 0)); }).join(', '); }
function gnlSira() {
  try { return ['insa', 'ask', 'aras', 'tecz'].map(function (k) { return ({ insa: 'inşaat', ask: 'kışla', aras: 'araştırma', tecz: 'teçhizat' })[k] + ' ' + kkSlotKul(k) + '/' + kkSlotLim(k); }).join(' · '); } catch (e) { return ''; }
}
function gnlAnlik() {
  const o = { lv: Object.assign({}, S.lv), cag: stg(S.lv), tr: {}, sef: (S.sefer || []).length, krn: {} };
  for (const k in (S.tr || {})) o.tr[k] = (S.tr[k] && S.tr[k].n) || 0;
  return o;
}
function gnlOzet(neden) {
  try {
    const c = cap(S.lv), p = prod(S.lv), sa = function (x) { return fmt(Math.round((x || 0) * 3600)); };
    const kay = GNL_R.map(function (r) { const v = Math.floor(S[r[0]] || 0); return r[1] + ' ' + fmt(v) + (r[0] !== 'g' && v >= c * .99 ? ' (DOLU)' : '') + (r[0] !== 'g' && r[0] !== 'i' && v < 1 ? ' (BİTTİ)' : ''); }).join(', ');
    const ur = ['w', 's', 'f', 'a', 'i'].map(function (r) { return sa(p[r]); }).join('/');
    let ky = ''; try { ky = ' · köylü ' + fmt(kySayi()) + '/' + fmt(kyKapasite()); } catch (e) { }
    let ord = 0; for (const k in (S.ar || {})) if (k !== 'sc') ord += S.ar[k] || 0; // 17.128: keşif ekibi ordu sayılmaz, ayrı yazılır
    const kes = Math.round((S.ar && S.ar.sc) || 0);
    const sira = Object.keys(S.upq || {}).reduce(function (a, k) { return a + (S.upq[k] || 0); }, 0);
    kkGun('ozt', (neden ? neden + ' · ' : '') + kkT(SN[stg(S.lv) - 1]) + ' · Ana bina ' + (S.lv.main || 0) + ' · depo ' + fmt(c) + ' · ' + kay + ' · üretim/sa (odun/taş/yemek/su/demir) ' + ur + ky + ' · ordu ' + fmt(Math.round(ord)) + (kes ? ' · keşif ' + fmt(kes) : '') + ' · ' + gnlSira() + (sira ? ' · +sıra ' + sira : '') + ' · 💎 ' + fmt(S.mc || 0) + ' · dalga ' + (S.wave || 1));
  } catch (e) { kkGun('hat', 'özet: ' + e.message); }
}

/* ---- değişiklikleri izle (2 sn'de bir): biten seviyeler, çağ, eğitim, sefer, kaynak durumları ---- */
function gnlIzle() {
  try {
    if (!S || !S.lv) return;
    const y = gnlAnlik(), o = gnlOnc;
    if (o) {
      for (const k in y.lv) if ((y.lv[k] || 0) > (o.lv[k] || 0)) kkGun('bit', '✅ ' + gnlAd(k) + ' Sv ' + y.lv[k] + ' tamamlandı');
      if (y.cag > o.cag) kkGun('cag', '🏛️ Yeni çağ: ' + kkT(SN[y.cag - 1]));
      for (const k in y.tr) if (y.tr[k] < (o.tr[k] || 0)) { /* eğitim ilerliyor; bitişi aşağıda */ }
      for (const k in o.tr) if ((o.tr[k] || 0) > 0 && !(y.tr[k] > 0)) kkGun('bit', '✅ ' + gnlBirlik(k) + ' eğitimi bitti');
      if (y.sef < o.sef) kkGun('bit', '🏠 Bir sefer döndü · yolda kalan: ' + y.sef);
    }
    // kaynak durumları: depo doldu, yemek/su bitti (geçişte bir kez)
    const c = cap(S.lv), K = (gnlOnc && gnlOnc.krn) || {};
    ['w', 's', 'f', 'a', 'i'].forEach(function (r) {
      const v = S[r] || 0, ad = GNL_R.find(function (x) { return x[0] === r; })[1];
      const dolu = v >= c * .99, bos = (r === 'f' || r === 'a') && v < 1;
      if (dolu && !K[r + 'd']) kkGun('krn', '📦 Depo doldu: ' + ad + ' (' + fmt(c) + ')');
      if (bos && !K[r + 'b']) kkGun('krn', (r === 'f' ? '🍞 Yemek' : '💧 Su') + ' bitti');
      y.krn[r + 'd'] = dolu; y.krn[r + 'b'] = bos;
    });
    gnlOnc = y;
    if (!document.hidden && Date.now() - gnlOzetT >= GNL_OZET) { gnlOzetT = Date.now(); gnlOzet(); }
  } catch (e) { }
}

/* ---- işlevleri sar: ne yapıldı, neden olmadı ---- */
function gnlSar(ad, fn) { const o = window[ad]; if (typeof o !== 'function' || o._gnl) return; const w = function () { return fn.call(this, o, arguments); }; w._gnl = 1; window[ad] = w; }
function gnlBagla() {
  gnlSar('upgrade', function (o, a) {
    const k = a[0], l = S.lv[k] || 0, vardi = !!S.up[k], q0 = (S.upq && S.upq[k]) || 0;
    let neden = '';
    try {
      if (!vardi) {
        if (typeof kkSlotDolu === 'function' && kkSlotDolu(k)) neden = 'sıra dolu (' + gnlSira() + ')';
        else { const c = cost(k, l), e = gnlEksik(c); if (e) neden = 'kaynak yetmedi, eksik: ' + e; }
      }
    } catch (e) { }
    const r = o.apply(this, a);
    try {
      if (!vardi && S.up[k]) kkGun('is', '🔨 ' + gnlAd(k) + ' Sv ' + l + '→' + (l + 1) + ' başladı · ' + gnlSure((S.up[k] - Date.now()) / 1000) + ' · ' + gnlBedel(cost(k, l)) + ' · ' + gnlSira());
      else if (vardi && ((S.upq && S.upq[k]) || 0) > q0) kkGun('is', '➕ ' + gnlAd(k) + ' sıraya eklendi (+' + S.upq[k] + ')');
      else if (neden) kkGun('tak', '⛔ ' + gnlAd(k) + ' yükseltilemedi: ' + neden);
    } catch (e) { }
    return r;
  });
  // altınla hızlandırma (⚡): günlükte görünmüyordu, hız analizini yanıltıyordu
  gnlSar('speedUp', function (o, a) { const k = a[0], g0 = S.g || 0, kal = S.up && S.up[k] ? Math.round((S.up[k] - Date.now()) / 1000) : 0; const r = o.apply(this, a); const h = g0 - (S.g || 0); if (h > 0) kkGun('is', '⚡ ' + gnlAd(k) + ' altınla bitirildi · ' + tm(kal) + ' kısaldı · −' + fmt(h) + ' altın'); return r; });
  gnlSar('kkSiraIptal', function (o, a) { const r = o.apply(this, a); kkGun('is', '↩️ ' + gnlAd(a[0]) + ' sıradan bir seviye iptal'); return r; });
  gnlSar('train', function (o, a) {
    const k = a[0], n0 = (S.tr[k] && S.tr[k].n) || 0; const r = o.apply(this, a); const n1 = (S.tr[k] && S.tr[k].n) || 0;
    if (n1 > n0) kkGun('is', '⚔️ Eğitim: ' + fmt(n1 - n0) + ' ' + gnlBirlik(k) + (a[2] > 0 ? ' K' + (a[2] + 1) : '') + ' (sırada ' + fmt(n1) + ')'); else kkGun('tak', '⛔ Eğitilemedi: ' + fmt(a[1] || 0) + ' ' + gnlBirlik(k));
    return r;
  });
  gnlSar('seferGonder', function (o, a) {
    const n0 = (S.sefer || []).length; const r = o.apply(this, a);
    if ((S.sefer || []).length > n0) { const m = S.sefer[S.sefer.length - 1]; let ad = ''; try { ad = seferAd(m); } catch (e) { } let n = 0; for (const k in (m.A || {})) n += m.A[k] || 0; kkGun('is', '🗺️ Sefer: ' + (ad || a[0]) + (n ? ' · ' + fmt(n) + ' asker' : '') + (m.ky ? ' · ' + m.ky + ' köylü' : '')); }
    return r;
  });
  gnlSar('kkRaporKaydet', function (o, a) {
    const r = o.apply(this, a);
    gnlSav(a[0]);
    return r;
  });
  gnlSar('toast', function (o, a) { try { if (!/ sıraya eklendi \(\+\d+\)$| Sv \d+ tamamlandı$| eğitimi tamamlandı$/.test(String(a[0]))) kkGun('uyr', '💬 ' + a[0]); } catch (e) { } return o.apply(this, a); }); // 15.26: 'is'/'bit' satırı zaten yazılanlar ikinci kez yazılmaz
  gnlSar('binaDetayAc', function (o, a) { kkGun('sek', '⚙️ Pencere: ' + gnlAd(a[0])); return o.apply(this, a); });
}

/* ---- dokunuşlar: sekmeler ve pasif (basılamayan) düğmeler ---- */
function gnlDokun(e) {
  try {
    const t = e.target && e.target.closest && e.target.closest('button,.tab,[data-t]'); if (!t) return;
    if (t.classList && t.classList.contains('tab') && t.dataset.t) { kkGun('sek', '📑 Sekme: ' + (t.textContent || '').trim()); return; }
    if (t.tagName === 'BUTTON' && t.disabled) {
      const now = Date.now(); if (now - gnlSonDok < 600) return; gnlSonDok = now;
      const kart = t.closest('article,.card,.bdk,[data-k]'), bas = kart && kart.querySelector('h3,b'), ad = kart && (kart.dataset.k ? gnlAd(kart.dataset.k) : bas ? [].map.call(bas.childNodes, function (n) { return n.nodeType === 3 || (n.tagName !== 'BUTTON' && !(n.classList && n.classList.contains('kbil'))) ? n.textContent : ''; }).join('') : ''); // 17.317: başlıktaki ⓘ düğmesinin "i"si ada eklenmesin
      kkGun('tak', '🚫 Basılamayan düğme: "' + (t.textContent || '').trim().slice(0, 50) + '"' + (ad ? ' · ' + ad.trim().slice(0, 50) : '') + (t.title ? ' · ' + t.title.slice(0, 160) : ''));
      if (t.dataset.kilit && typeof toast === 'function') toast('🔒 ' + t.dataset.kilit); // 17.292: kilitli düğmeye dokununca nedenini söyle
    }
  } catch (x) { }
}

/* ---- indir ---- */
// 17.121: son "Baştan başla"dan (ya da oyunun başladığı andan) beri olan kayıtlar
function gnlSonOyunT() {
  const L = gnlYukle(); let t = 0;
  for (let i = L.length - 1; i >= 0; i--) if (L[i][1] === 'ses' && /Baştan başlamadan önce/.test(L[i][2])) { t = L[i][0]; break; }
  try { if (S && S.t0) t = Math.max(t, S.t0 - 60000); } catch (e) { }
  return t;
}
function gnlMetin(son) {
  const T0 = son ? gnlSonOyunT() : 0, L = gnlYukle().filter(function (x) { return x[0] >= T0; }), iki = function (n) { return (n < 10 ? '0' : '') + n; };
  const zm = function (t) { const d = new Date(t); return d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate()) + ' ' + iki(d.getHours()) + ':' + iki(d.getMinutes()) + ':' + iki(d.getSeconds()); };
  let yeni = ''; try { yeni = typeof kkSurumAd === 'function' ? kkSurumAd() : ''; } catch (e) { }
  let h = 'KÜÇÜK KRALLIK · OYUN GÜNLÜĞÜ' + (son ? ' · YALNIZ SON OYUN' : '') + '\n';
  h += 'İndirildi: ' + zm(Date.now()) + ' · Sürüm ' + (typeof KK_SURUM !== 'undefined' ? KK_SURUM : '?') + (yeni ? ' (' + yeni + ')' : '') + '\n';
  h += 'Cihaz: ' + navigator.userAgent + ' · ekran ' + window.innerWidth + '×' + window.innerHeight + ' · dil ' + (navigator.language || '') + '\n';
  h += 'Kayıt sayısı: ' + L.length + (L.length ? ' · ' + zm(L[0][0]) + ' → ' + zm(L[L.length - 1][0]) : '') + '\n\n';
  h += 'Tipler: is=iş başladı, bit=bitti, tak=takıldı (yapılamadı / basılamayan düğme), uyr=oyunun uyarısı, krn=kaynak, ozt=5 dk özet, sav=savaş, cag=çağ, ses=oturum, sek=gezinme, hat=hata\n\n';
  L.forEach(function (x) { h += zm(x[0]) + '  ' + x[1] + '  ' + x[2] + '\n'; });
  h += '\n--- KAYIT DOSYASI (JSON) ---\n';
  try { h += JSON.stringify({ oyun: 'kucuk-krallik', surum: 1, t: Date.now(), S: S }); } catch (e) { h += '(alınamadı)'; }
  return h;
}
function kkGunlukIndir(son) {
  son = son === true; gnlOzet('indirildi'); gnlKaydet();
  const a = document.createElement('a'), d = new Date();
  a.href = URL.createObjectURL(new Blob([gnlMetin(son)], { type: 'text/plain;charset=utf-8' }));
  a.download = 'kucuk-krallik-gunluk-' + (son ? 'son-oyun-' : '') + d.toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.txt';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  toast(kkL('Günlük indirildi', 'Log downloaded'));
}
function gnlKart() {
  const rst = $('rst'); if (!rst || $('gnlKart')) return;
  const h2 = document.createElement('h2'); h2.textContent = kkL('Oyun günlüğü', 'Game log');
  const k = document.createElement('article'); k.className = 'card'; k.id = 'gnlKart';
  k.innerHTML = '<p class="eff" style="margin:0 0 10px">' + kkL('Oyunda yaptıkların, bitenler, takıldığın anlar (sıra dolu, kaynak yetmedi, basılamayan düğmeler) ve 5 dakikada bir durum özeti bu cihazda kaydedilir (son ' + GNL_GUN + ' gün, en çok ' + fmt(GNL_MAX) + ' satır). “Yalnız son oyun” son Baştan başla’dan beri olanları indirir. Bir sorun ya da öneri için indirip geliştiriciye gönderebilirsin; dosyada kayıt dosyan da vardır. Günlük buluta gönderilmez.', 'What you do, what finishes, where you get stuck (full queues, missing resources, buttons you could not press) and a status summary every 5 minutes are kept on this device (last ' + GNL_GUN + ' days). Download it to send to the developer with a bug or idea; your save file is included. The log is never uploaded.') + '</p>' +
    '<div class="kbt"><button id="gnlInd" type="button">📋 ' + kkL('Günlüğü indir', 'Download log') + '</button><button id="gnlSon" type="button">🆕 ' + kkL('Yalnız son oyun', 'Current game only') + '</button><button id="gnlSil" type="button">🗑️ ' + kkL('Temizle', 'Clear') + '</button></div><p class="eff" id="gnlBil" style="margin:8px 0 0"><small></small></p>';
  rst.parentNode.insertBefore(h2, rst); rst.parentNode.insertBefore(k, rst);
  $('gnlInd').onclick = function () { kkGunlukIndir(false); }; $('gnlSon').onclick = function () { kkGunlukIndir(true); };
  $('gnlSil').onclick = function () { gnlL = []; gnlKaydet(); kkGun('ses', '🗑️ Günlük temizlendi'); gnlBilCiz(); toast(kkL('Günlük temizlendi', 'Log cleared')); };
  gnlBilCiz();
  const ab = $('ayarBtn'); if (ab) ab.addEventListener('click', function () { setTimeout(gnlBilCiz, 50); });
}
function gnlBilCiz() { const e = $('gnlBil'); if (!e) return; const L = gnlYukle(); const sn = L.length ? L.filter(function (x) { return x[0] >= gnlSonOyunT(); }).length : 0; e.firstChild.textContent = L.length ? kkL(fmt(L.length) + ' kayıt · ' + Math.max(1, Math.ceil((Date.now() - L[0][0]) / 864e5)) + ' gündür · son oyunda ' + fmt(sn), fmt(L.length) + ' entries · ' + Math.max(1, Math.ceil((Date.now() - L[0][0]) / 864e5)) + ' days · ' + fmt(sn) + ' this game') : kkL('Henüz kayıt yok', 'No entries yet'); }

function kkGunlukInit() {
  if (window._gnlInit) return; window._gnlInit = 1;
  gnlYukle(); gnlBagla(); gnlKart();
  let cev = ''; try { const L = gnlYukle(), son = L[L.length - 1]; if (son) { const g = (Date.now() - son[0]) / 1000; if (g > 120) cev = ' · son günlük satırından ' + gnlSure(g) + ' sonra'; } } catch (e) { }
  kkGun('ses', '▶️ Oyun açıldı' + cev + ' · ' + window.innerWidth + '×' + window.innerHeight);
  gnlOnc = gnlAnlik(); gnlOzetT = Date.now(); gnlOzet('açılış');
  // 17.318: oyun kapalıyken biten işler açılış hesabında biter; günlükte görünmüyordu, bitenler 'bit' satırı olarak yazılır
  try { const o = window.offSummary; if (o && o.done && o.done.length) kkGun('bit', '🌙 Sen yokken bitti: ' + o.done.join(', ')); } catch (e) { }
  // 17.332: kapalıyken gelen baskınlar açılış hesabında savaşılır (günlük kancası henüz kurulmamıştı); her biri 'sav' satırı olarak yazılır
  try { const o = window.offSummary; if (o && o.raidR && o.raidR.length) o.raidR.forEach(function (x) { gnlSav(x, '🌙 '); }); } catch (e) { }
  setInterval(gnlIzle, 2000);
  document.addEventListener('pointerdown', gnlDokun, true);
  let gizT = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { gizT = Date.now(); kkGun('ses', '⏸ Oyun arka planda'); gnlKaydet(); }
    else { kkGun('ses', '▶️ Oyuna dönüldü' + (gizT ? ' · ' + gnlSure((Date.now() - gizT) / 1000) + ' sonra' : '')); gnlOzetT = Date.now(); setTimeout(function () { gnlOzet('dönüş'); }, 1500); } // 17.317: dönüşte 5 dk özeti ayrıca yazılmaz (aynı saniyede iki özet satırı)
  });
  window.addEventListener('pagehide', gnlKaydet);
  window.addEventListener('error', function (e) { if (/ResizeObserver loop/.test(e.message || '')) return; /* 17.120: tarayıcının zararsız uyarısı, günlüğü dolduruyordu */ kkGun('hat', '❗ ' + (e.message || 'hata') + (e.filename ? ' @ ' + String(e.filename).split('/').pop() + ':' + e.lineno : '')); });
  window.addEventListener('unhandledrejection', function (e) { const r = e.reason; kkGun('hat', '❗ ' + (r && r.message ? r.message : String(r)).slice(0, 200)); });
}
