/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · "Oyun hakkında" ekranı
   Sayfanın altındaki tanıtım yazısı (#hakkinda) artık oyun ekranında görünmez; Ayarlar'daki ℹ️ düğmesiyle
   tam ekran bir bilgi sayfasında açılır. Yazı sayfada (gizli) kalır, arama motorları için kaybolmaz.
   Bilgi ekranında: oyunun tanıtımı, sekmelerin ne işe yaradığı (simgeleriyle), ipuçları, gizlilik ve kullanım bağlantıları.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. hakkindaInit icerikInit içinden çağrılır. */

const HK_SEKME = {
  b: ['Kaynak üreten binalar ve Ana bina. Hepsine +1 ve inşaat ustası buradadır.', 'Resource buildings and the Town hall. Upgrade-all and the master builder live here.'],
  k: ['Asker kışlaları ve savunma yapıları: Surlar, Gözcü kulesi, Revir.', 'Barracks and defensive buildings: Walls, Watchtower, Infirmary.'],
  o: ['Asker eğit, keşif ekibi gönder, askeri eğitim ve teçhizat araştır.', 'Train soldiers, send scouts, research training and equipment.'],
  s: ['Dalgalar, haydut kampları, lordlar ve dünya kuşatması. Taktik ve savunma ayarları.', 'Waves, bandit camps, lords and the world siege. Tactics and defense.'],
  h: ['Kale komutanı, komutan kartları ve kahramanlar. Krallık çağından itibaren kahramanları bina kartlarından görevlendirirsin.', 'Commander, commander cards and heroes. From the Kingdom age, assign heroes from building cards.'],
  l: ['Lord gücün, hanedan, yetenekler, harikalar, taç yolu ve taç ağacı.', 'Your lord power, dynasty, skills, wonders, crown path and crown tree.'],
  r: ['Üniversitede araştırmalar: üretim, depo, ticaret ve eğitim hızı.', 'University research: production, storage, trade and training speed.'],
  t: ['Kaynak takası, hazine ve ticaret seferleri.', 'Resource exchange, treasury and trade caravans.'],
  g: ['Günlük görevler, günlük çark, görevler, sezon ödül yolu ve başarımlar.', 'Daily quests, the daily wheel, quests, season path and achievements.'],
  c: ['Eşyaların ve dükkan. Hızlandırma, sandık, tılsım, kalkan ve iksir.', 'Your items and the shop: speed-ups, crates, charms, shields and potions.'],
  a: ['Rakiplerle ordu seçerek simülasyon, sıralamalı maç, komşulara gerçek saldırı, lonca.', 'Simulate against rivals with a chosen army, ranked matches, real attacks on neighbours, guild.'],
  p: ['Posta, skor tablosu, ilerleme grafikleri ve istatistikler.', 'Mail, leaderboard, progress charts and statistics.']
};
function hakkindaAc() {
  let m = $('hkM');
  if (!m) {
    m = document.createElement('div'); m.id = 'hkM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="hkh"><b>ℹ️ ' + kkL('Oyun hakkında', 'About the game') + '</b><button class="mini" data-hkx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="hkb"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target.closest('[data-hkx]')) hakkindaKapat(); else if (e.target.closest('[data-kvac]') && typeof kvzAc === 'function') kvzAc(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) hakkindaKapat(); });
  }
  const tanit = $('hakkinda');
  const sekme = Array.prototype.map.call(document.querySelectorAll('#tabs .tab'), function (b) {
    const t = b.dataset.t, d = HK_SEKME[t]; if (!d) return '';
    const ik = typeof SEKME_IKON !== 'undefined' && SEKME_IKON[t] ? '<img loading="lazy" src="kucuk-krallik/ikon/t-' + t + '.webp" alt="">' : '<span></span>';
    const ad = (b.querySelector('.tyz') || b).textContent.trim();
    return '<li>' + ik + '<span><b>' + kkEsc(ad) + '</b><small>' + kkEsc(kkL(d[0], d[1])) + '</small></span></li>';
  }).join('');
  m.querySelector('.hkb').innerHTML =
    '<img loading="lazy" class="hkkapak" src="kucuk-krallik/kapak.webp" alt="">' +
    (typeof kvzAc === 'function' ? '<p style="text-align:center;margin:0 0 12px"><button class="sm" type="button" data-kvac="1">📖 ' + kkL('Oyun kılavuzu: kurallar, formüller, strateji', 'Game guide: rules, formulas, strategy') + '</button></p>' : '') +
    (tanit ? '<div class="hktan">' + tanit.innerHTML + '</div>' : '') +
    '<h3>' + kkL('Sekmeler', 'Tabs') + '</h3><ul class="hksek">' + sekme + '</ul>' +
    '<h3>' + kkL('Kısayollar', 'Shortcuts') + '</h3><ul><li>' + kkL('Köy resminin altındaki <b>Sıradaki hedef</b> satırı, o an en faydalı işi gösterir; dokununca oraya gider.', 'The <b>Next goal</b> line under the village picture shows the most useful thing to do now; tap it to go there.') + '</li>' +
    '<li>' + kkL('Bina kartının başlığına dokununca binanın bütün seviyeleri ve etkileri açılır.', 'Tap a building card title to see all its levels and effects.') + '</li>' +
    '<li>' + kkL('Kırmızı nokta, o sekmede alınacak bir ödül ya da yeni bir şey olduğunu gösterir.', 'A red dot means there is a reward or something new in that tab.') + '</li>' +
    '<li>' + kkL('Başlıklardaki <b>i</b> işaretleri o bölümü kısaca anlatır.', 'The <b>i</b> marks next to headings briefly explain that section.') + '</li></ul>' +
    '<p class="hkalt"><a href="/gizlilik.html" target="_blank" rel="noopener">' + kkL('Gizlilik politikası', 'Privacy policy') + '</a> · <a href="/kullanim.html" target="_blank" rel="noopener">' + kkL('Kullanım koşulları', 'Terms of use') + '</a><br>© 2022–' + new Date().getFullYear() + ' erdevelop · ' + kkL('Tüm hakları saklıdır', 'All rights reserved') + '</p>';
  m.classList.remove('hide'); m.querySelector('.hkb').scrollTop = 0;
  try { sfx('tap'); } catch (e) { }
}
function hakkindaKapat() { const m = $('hkM'); if (m) m.classList.add('hide'); }
function hakkindaInit() {
  const st = document.createElement('style');
  st.textContent = '#hakkinda{display:none!important}' +
    '#hkM{position:fixed;inset:0;z-index:265;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#hkM.hide{display:none}' +
    '#hkM .hkh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}#hkM .hkh b{flex:1;font-size:17px}' +
    '#hkM .hkb{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 16px calc(24px + env(safe-area-inset-bottom,0px));max-width:720px;width:100%;margin:0 auto;box-sizing:border-box;line-height:1.55;font-size:14.5px}' +
    '#hkM .hkkapak{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;margin:0 0 12px;border-radius:14px;box-shadow:0 3px 12px rgba(0,0,0,.3)}' +
    '#hkM .hktan h2{text-align:center;margin:0 0 8px;font-size:19px}#hkM h3{margin:18px 0 6px;font-size:15.5px}#hkM ul,#hkM ol{margin:0;padding-left:20px}#hkM li{margin:3px 0}' +
    '#hkM .hksek{list-style:none;padding:0;display:grid;gap:6px}#hkM .hksek li{display:flex;gap:10px;align-items:center;margin:0;padding:6px 8px;border-radius:10px;background:var(--card)}#hkM .hksek img,#hkM .hksek li>span:first-child:empty{width:30px;height:30px;flex:none}#hkM .hksek b{display:block;font-size:14px}#hkM .hksek small{display:block;color:var(--mute);font-size:12.5px;line-height:1.35}' +
    '#hkM .hkalt{text-align:center;color:var(--mute);font-size:12.5px;margin-top:22px}' +
    '#hkKart{display:flex;align-items:center;gap:10px;cursor:pointer}#hkKart .i{font-size:22px}#hkKart div{flex:1}#hkKart b{display:block}#hkKart small{color:var(--mute)}';
  document.head.appendChild(st);
  // Ayarlar: en üste "Oyun hakkında" kartı
  const body = document.querySelector('#ayarModal .amodal-body');
  if (body && !$('hkKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'hkKart'; a.setAttribute('role', 'button'); a.tabIndex = 0;
    a.innerHTML = '<span class="i">ℹ️</span><div><b>' + kkL('Oyun hakkında', 'About the game') + '</b><small>' + kkL('Nasıl oynanır, sekmeler, ipuçları', 'How to play, tabs, tips') + '</small></div><span>›</span>';
    body.insertBefore(a, body.firstChild);
    a.addEventListener('click', hakkindaAc); a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hakkindaAc(); } });
  }
  // Dil ve paylaş: eskiden ekranın sol altında sabit duran ve oyunun üstünü kapatan iki düğme artık burada
  if (body && !$('dpKart')) {
    const L = (window.erDil && erDil.lang) || 'tr';
    const a = document.createElement('article'); a.className = 'card'; a.id = 'dpKart';
    a.innerHTML = '<div class="kch" style="justify-content:space-between"><span>🌐 ' + kkL('Dil', 'Language') + ' <small style="color:var(--mute)">' + kkL('Türkçe · yalnız bu oyun', 'English · this game only') + '</small></span><span class="btns"><button class="sm g" type="button" data-dil-btn>' + (L === 'tr' ? 'EN' : 'TR') + '</button></span></div>' +
      '<div class="kch" style="justify-content:space-between"><span>📤 ' + kkL('Arkadaşına gönder', 'Send to a friend') + '</span><span class="btns"><button class="sm g" type="button" id="dpPay">' + kkL('Paylaş', 'Share') + '</button></span></div>';
    const hk = $('hkKart'); if (hk) hk.after(a); else body.insertBefore(a, body.firstChild);
    $('dpPay').addEventListener('click', function () { try { if (typeof window.erPaylas === 'function') window.erPaylas(); } catch (e) { } });
  }
  // başlıktaki ayar çubuğuna da küçük bir ℹ️ (ayarlar penceresinin başlığında)
  const hd = document.querySelector('#ayarModal .amodal-head');
  if (hd && !$('hkBtn')) { const b = document.createElement('button'); b.id = 'hkBtn'; b.className = 'mini'; b.type = 'button'; b.textContent = 'ℹ️'; b.title = kkL('Oyun hakkında', 'About the game'); b.setAttribute('aria-label', b.title); b.style.marginLeft = 'auto'; b.style.marginRight = '6px'; b.addEventListener('click', hakkindaAc); hd.insertBefore(b, $('ayarClose')); }
}
