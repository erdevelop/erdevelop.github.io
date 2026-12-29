/* 17.223: Casusun haritada gidiş-dönüşü
   Casuslar (casus.js: S.casus, NPC/köy/lord/dalga hedefleri; oyuncusaldiri.js: S.oy.cs, gerçek oyuncular)
   sefer sayılmaz, bu yüzden önceden haritada hiç çizilmiyordu. Burada askerlerin ve kervanın yolu gibi
   kesikli akan bir çizgi ve yürüyen pelerinli bir figür çizilir, üstünde kalan süre yazar.
   · Yolun ilk yarısı gidiş (mor çizgi), ikinci yarısı dönüş (yeşil). Yakalanacak casus hedefe varınca yakalanır, dönmez.
   · Resim gelirse harita/casus.webp (SOLA bakar, şeffaf) kullanılır; yoksa çizilmiş tutucu.
   · Sefer hakkı tüketmez; yalnız çizim. */
function cyHedefYer(c) {
  try {
    if (c.uid) { // gerçek oyuncu
      const g = typeof kkYerOf === 'function' && kkYerOf(c.uid); if (g) return g;
      const y = window._oys && typeof window._oys.yer === 'function' && window._oys.yer(c.uid); if (y) return y;
      return null;
    }
    return typeof seferPos === 'function' ? seferPos(c.kind, c.target) : null;
  } catch (e) { return null; }
}
function cyListe() {
  const L = [];
  try { (Array.isArray(S.casus) ? S.casus : []).forEach(function (c) { L.push(c); }); } catch (e) { }
  try { const o = S.oy; if (o && Array.isArray(o.cs)) o.cs.forEach(function (c) { L.push(c); }); } catch (e) { }
  return L;
}
// casus nerede: {git, f (0..1 bacak içinde), kalan sn, bitti}
function cyDurum(c, now) {
  const t0 = +c.t0 || now, t1 = +(c.td || c.t1) || now, ort = t0 + (t1 - t0) / 2;
  if (now < ort) return { git: true, f: (now - t0) / Math.max(1, ort - t0), kalan: (ort - now) / 1000 };
  if (c.yk) return null; // yakalanan casus dönmez
  return { git: false, f: Math.min(1, (now - ort) / Math.max(1, t1 - ort)), kalan: Math.max(0, (Math.max(t1, +c.t1 || 0) - now) / 1000) };
}
function cyTutucu(c, now, yurur) {
  // pelerinli, başlıklı casus (sola bakar); bacaklar adımlar
  const a = yurur ? Math.sin(now / 120) * 3 : 0;
  c.strokeStyle = '#231a2e'; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-1, -6); c.lineTo(-1 + a, 0); c.moveTo(2, -6); c.lineTo(2 - a, 0); c.stroke();
  c.fillStyle = '#3b2d4f'; c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(0, -24, 7, -5); c.closePath(); c.fill(); // pelerin
  c.fillStyle = '#2a2038'; c.beginPath(); c.arc(0, -20, 4.6, 0, 6.3); c.fill(); // başlık
  c.fillStyle = '#e8c9a4'; c.beginPath(); c.ellipse(-2.2, -19.6, 1.9, 2.4, 0, 0, 6.3); c.fill(); // yüz (sola)
  c.fillStyle = '#c9a646'; c.beginPath(); c.arc(1.5, -12, 1.2, 0, 6.3); c.fill(); // pelerin iğnesi
}
function csyCiz(c, now) {
  if (typeof wIso !== 'function' || typeof KXY !== 'function') return;
  const L = cyListe(); if (!L.length) return;
  const t = Date.now(), ev = KXY(), me = wIso(ev[0], ev[1]);
  L.forEach(function (cs) {
    const d = cyDurum(cs, t); if (!d) return;
    const hp = cyHedefYer(cs); if (!hp) return;
    const hd = wIso(hp[0], hp[1]), ff = Math.max(0, Math.min(1, d.f));
    const a = d.git ? me : hd, b = d.git ? hd : me, x = a[0] + (b[0] - a[0]) * ff, y = a[1] + (b[1] - a[1]) * ff + 2, sol = b[0] < a[0];
    c.save();
    // yol: kesikli, akan; gidişte mor, dönüşte yeşil (ordu ve kervandan ince)
    c.lineCap = 'round'; c.lineWidth = 4.2; c.strokeStyle = 'rgba(255,248,230,.45)';
    c.beginPath(); c.moveTo(me[0], me[1]); c.lineTo(hd[0], hd[1]); c.stroke();
    c.setLineDash([4, 5]); c.lineDashOffset = -(now / 40) % 9; c.lineWidth = 2.2;
    c.strokeStyle = d.git ? 'rgba(112,72,160,.9)' : 'rgba(74,133,116,.85)';
    c.beginPath(); c.moveTo(me[0], me[1]); c.lineTo(hd[0], hd[1]); c.stroke(); c.setLineDash([]);
    // gölge + figür
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + 1, 7, 2.4, 0, 0, 6.3); c.fill();
    const im = typeof hbIm === 'function' ? hbIm('harita/casus') : null;
    if (im && typeof hbAdim === 'function') hbAdim(c, im, x, y + 2, 15, !sol, now / 200, 1, .05, .32); // 17.310: resim 228×384, sola bakar; 17.335: 25→15 (kale kadar görünüyordu)
    else { c.save(); c.translate(x, y); c.scale(.95, .95); if (!sol) c.scale(-1, 1); cyTutucu(c, now, true); c.restore(); }
    // kalan süre etiketi
    const yazi = '🕵️ ' + (typeof tm === 'function' ? tm(Math.ceil(d.kalan)) : Math.ceil(d.kalan) + 's');
    c.font = '700 9.5px Inter,system-ui,"Apple Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(yazi).width + 10, yy = y - (im ? 34 : 30);
    c.fillStyle = d.git ? 'rgba(74,46,110,.88)' : 'rgba(46,100,84,.88)';
    c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, yy - 7, w, 14, 7); else c.rect(x - w / 2, yy - 7, w, 14); c.fill();
    c.fillStyle = '#fff'; c.fillText(yazi, x, yy + .5);
    c.restore();
  });
}
/* 17.223: koordinat bağlantısı — casus raporu (posta) ve sohbette "12:34" gibi koordinatlar tıklanınca haritada o kareye gider,
   orada bir hedef varsa kartı açılır (hrGit). */
function kkKoordGit(i, j) {
  i = +i; j = +j; if (!isFinite(i) || !isFinite(j)) return;
  if (!window.mapOpen && typeof kkHaritaKilit === 'function' && kkHaritaKilit()) return; // 17.384
  try { if (typeof postaKapat === 'function') { const pk = $('postaKutu'); if (pk && !pk.classList.contains('hide')) postaKapat(); } } catch (e) { }
  try { const sp = $('skPan'); if (sp && !sp.classList.contains('hide') && typeof skKapat === 'function') skKapat(); } catch (e) { }
  try { if (typeof kkMKapat === 'function') kkMKapat(); } catch (e) { }
  if (!window.mapOpen && typeof mapAc === 'function') mapAc();
  setTimeout(function () { try { if (typeof window.hrGit === 'function') window.hrGit(i, j); } catch (e) { } }, 80);
}
function kkKoordDugme(xy) {
  if (!Array.isArray(xy) || xy.length < 2) return '';
  return '<button type="button" class="sm" data-kxyg="' + (+xy[0]) + ':' + (+xy[1]) + '">📍 ' + (+xy[0]) + ':' + (+xy[1]) + ' · ' + kkL('Haritada aç', 'Open on map') + '</button>';
}
// kaçışlı (kkEsc'ten geçmiş) metindeki 0..WN-1 aralığındaki "x:y" koordinatlarını bağlantı yap
function kkKoordLink(h) {
  const N = typeof WN === 'number' ? WN : 127;
  return String(h).replace(/(^|[^\d:])(\d{1,3}):(\d{1,3})(?![\d:])/g, function (t, on, a, b) {
    if (+a >= N || +b >= N) return t;
    return on + '<a href="#" class="kxyL" data-kxyg="' + (+a) + ':' + (+b) + '">📍' + a + ':' + b + '</a>';
  });
}
function csyInit() {
  if (!window._kxyDinle) {
    window._kxyDinle = 1;
    // yakalama evresinde: sohbet satırının kendi tıklamasından (sustur/bildir) önce çalışsın
    document.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('[data-kxyg]') : null; if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const p = String(b.dataset.kxyg).split(':'); kkKoordGit(p[0], p[1]);
    }, true);
    const st = document.createElement('style');
    st.textContent = 'a.kxyL{color:#7fc4ff;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer;white-space:nowrap}';
    document.head.appendChild(st);
  }
  if (typeof window.hrDunyaCiz === 'function' && !window.hrDunyaCiz._cy) {
    const eskiD = window.hrDunyaCiz;
    const w = function (c, now) { const r = eskiD.apply(this, arguments); try { csyCiz(c, now); } catch (e) { } return r; };
    w._cy = 1; window.hrDunyaCiz = w;
  }
}
csyInit();
