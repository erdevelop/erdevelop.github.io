/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.35: Kaleyi taşı
   Haritada açık (sissiz), boş bir kara karosuna dokununca kartta "Kaleyi buraya taşı" düğmesi çıkar.
   İlk taşıma ücretsiz, sonrakiler 💎 50; iki taşıma arasında 24 saat beklenir; yolda ordu varken taşınamaz.
   17.135: her gün (yerel gece yarısı yenilenir) 1 taşıma ücretsiz (S.kxyG = son ücretsiz taşımanın günü), sonrakiler 💎 50;
   iki taşıma arası bekleme 1 dakika. Kartta bekleme ve ücretsiz hakkın yenilenmesine canlı geri sayım (data-kxys).
   Kalenin karosu S.kxy'de tutulur; bütün yol süreleri ve mesafeler KXY()'den hesaplanır (harita.js). */
(function () {
  const BEDEL = 50, BEKLE = 60e3, ENUZAK = WC - 5;

  function kalan() { return Math.max(0, (S.kxyT || 0) + BEKLE - Date.now()); }
  function gun(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function bedel() { return S.kxyG === gun() ? BEDEL : 0; }
  function yarin() { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); } // ücretsiz hakkın yenileneceği an
  function sa(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
  function sayac(son, yen) { return '<b data-kxys="' + son + '"' + (yen ? ' data-kxyy="1"' : '') + '>' + sa(son - Date.now()) + '</b>'; }
  // karo uygun mu? uygunsa '' döner, değilse nedeni
  function engel(i, j) {
    wEnsure();
    if (i < 3 || j < 3 || i > WN - 4 || j > WN - 4) return kkL('Harita kenarına çok yakın.', 'Too close to the edge of the map.');
    const k = KXY(); if (i === k[0] && j === k[1]) return kkL('Kalen zaten burada.', 'Your castle is already here.');
    const t = WTILE[i] && WTILE[i][j]; if (t !== 'grass' && t !== 'forest' && t !== 'sand') return kkL('Kale yalnız çayır, orman ya da kumsala kurulur.', 'A castle can only stand on meadow, forest or sand.');
    if (typeof sisAcik === 'function' && !sisAcik(i, j)) return kkL('Önce burayı keşfet.', 'Explore this place first.');
    if (Math.hypot(i - WC, j - WC) > ENUZAK) return kkL('Dünyanın ortasından en çok ' + ENUZAK + ' karo uzağa taşınabilir.', 'You can move at most ' + ENUZAK + ' tiles from the centre of the world.');
    let E = []; try { E = wEnts(); } catch (e) { }
    if (E.some(function (e) { return e.k !== 'me' && Math.abs(e.i - i) <= 2 && Math.abs(e.j - j) <= 2; })) return kkL('Çok yakında başka bir yer var (kamp, kaynak, kale…).', 'Something else stands too close (camp, resource, castle…).');
    try { if ((WTERP || []).some(function (p) { return Math.abs(p[0] - i) <= 1 && Math.abs(p[1] - j) <= 1; })) return kkL('Bir bölgenin üstüne kurulamaz.', 'Cannot be built on a region.'); } catch (e) { }
    // 17.148: ortak harita; başka oyuncunun kalesine 2 karodan yakın olamaz
    if (typeof kkYerDolu === 'function' && kkYerDolu(i, j)) return kkL('Yakında başka bir oyuncunun kalesi var.', 'Another player’s castle is too close.');
    return '';
  }
  window.kkKaleEngel = engel;
  let _bekliyor = false;
  function yerdeSefer() { return (S.sefer || []).some(function (m) { return m.kind !== 'gok'; }); } // gökteki birlik kalenin yerine bağlı değil
  function tasi(i, j, bulutOk) {
    const ne = engel(i, j); if (ne) return toast(ne);
    if (yerdeSefer()) return toast(kkL('Yolda ordu varken kale taşınamaz', 'You can’t move while armies are marching'));
    const kl = kalan(); if (kl > 0) return toast(kkL('Yeniden taşımak için ' + sa(kl) + ' bekle', 'Wait ' + sa(kl) + ' to move again'));
    const b = bedel(); if (b && (S.mc || 0) < b) return toast('💎 ' + kkL(b + ' mücevher gerekli', b + ' gems needed'));
    // 17.148: girişliyse karo önce ortak haritada (bulutta) alınır
    if (!bulutOk && typeof kkKaleTasiOnce === 'function') {
      if (_bekliyor) return; _bekliyor = true; toast('🌍 ' + kkL('Ortak haritada yer ayrılıyor…', 'Reserving the tile on the shared map…'));
      kkKaleTasiOnce(i, j).then(function (ok) { _bekliyor = false; if (ok) tasi(i, j, true); }, function () { _bekliyor = false; });
      return;
    }
    if (b) S.mc -= b; else S.kxyG = gun();
    const eski = KXY().slice();
    S.kxy = [i, j]; S.kxyN = (S.kxyN || 0) + 1; S.kxyT = Date.now();
    try { if (typeof sisAc === 'function') sisAc(i, j, 8); } catch (e) { }
    WTERC = null; // arazi resmi yeniden çizilir (kalenin çevresinde ağaç olmasın)
    window.selKind = 'me'; try { wPanTo(i, j); } catch (e) { }
    const msg = '🏰 ' + kkL('Kale taşındı: ', 'Castle moved: ') + eski[0] + ':' + eski[1] + ' → ' + i + ':' + j;
    toast(msg + ' · ' + kkL('yarınki ücretsiz taşımaya ', 'next free move in ') + sa(yarin() - Date.now())); try { sfx('win'); } catch (e) { } try { postaEkle('krallik', msg, '', { ik: '🏰' }); } catch (e) { }
    save(); const el = $('kmselBig'); if (el) el._h = ''; render();
  }
  window.kkKaleTasi = tasi;

  // kartta düğme
  if (typeof hrKaroKart === 'function') {
    const eski = hrKaroKart;
    hrKaroKart = function () {
      const h = eski.apply(this, arguments), t = window.selTile; if (!t) return h;
      if (typeof sisAcik === 'function' && !sisAcik(t[0], t[1])) return h;
      const ne = engel(t[0], t[1]); if (ne === kkL('Kalen zaten burada.', 'Your castle is already here.')) return h;
      const b = bedel(), kl = kalan(), yolda = yerdeSefer();
      const son = (S.kxyT || 0) + BEKLE, not = ne || (yolda ? kkL('Yolda ordu varken taşınamaz.', 'Can’t move while armies are marching.') : kl > 0 ? kkL('Yeniden taşımak için ', 'You can move again in ') + sayac(son, 1) + kkL(' bekle.', '.') : '');
      const ucr = b ? '💎 ' + b + ' · ' + kkL('günlük ücretsiz taşıma ', 'daily free move in ') + sayac(yarin()) + kkL(' sonra yenilenir', '') : kkL('bugünkü ücretsiz taşıma hazır', 'today’s free move is ready');
      const k = window._kxyOnay, onay = k && k.i === t[0] && k.j === t[1] && Date.now() - k.t < 5000;
      const blok = '<div class="foot kxyb" style="margin:8px 0 0;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:8px"><small style="color:var(--mute);flex:1;min-width:150px">🏰 ' + kkL('Kaleni buraya taşıyabilirsin', 'You can move your castle here') + '<br>' + ucr + (not ? '<br><span class="lack">' + not + '</span>' : '') + '</small><button class="sm' + (onay ? '' : ' g') + '" data-kxy="' + t[0] + ':' + t[1] + '"' + (not ? ' disabled' : '') + '>' + (onay ? '🏰 ' + kkL('Emin misin? Taşı', 'Sure? Move') : '🏰 ' + kkL('Kaleyi buraya taşı', 'Move castle here')) + '</button></div>';
      return h.replace(/<\/article>((?:\s*<\/div>)*)\s*$/, function (m0, d) { return blok + '</article>' + d; }); // 17.253: birlik sarmalı (.otkskt) sonda </div> bırakır
    };
  }
  // kalenin çevresine ağaç çizilmesin
  if (typeof wTerDeco === 'function') {
    const eskiD = wTerDeco;
    wTerDeco = function () { try { if (Array.isArray(S.kxy) && window._wUsed) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) window._wUsed[(S.kxy[0] + a) + ',' + (S.kxy[1] + b)] = 1; } catch (e) { } return eskiD.apply(this, arguments); };
  }
  // canlı geri sayım: saniyede bir yazıyı güncelle; bekleme bitince (ya da gün dönünce) kartı yeniden çiz
  setInterval(function () {
    const L = document.querySelectorAll('[data-kxys]'); if (!L.length) return;
    let yeni = false;
    L.forEach(function (x) { const k = +x.dataset.kxys - Date.now(); x.textContent = sa(k); if (k <= 0) yeni = true; });
    if (yeni) { const el = $('kmselBig'); if (el) el._h = ''; try { render(); } catch (e) { } }
  }, 1000);
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kxy]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const p = b.dataset.kxy.split(':').map(Number), k = window._kxyOnay;
    if (k && k.i === p[0] && k.j === p[1] && Date.now() - k.t < 5000) { window._kxyOnay = null; return tasi(p[0], p[1]); }
    window._kxyOnay = { i: p[0], j: p[1], t: Date.now() }; try { sfx('tap'); } catch (x) { }
    const el = $('kmselBig'); if (el) el._h = ''; render();
  }, true);
})();
