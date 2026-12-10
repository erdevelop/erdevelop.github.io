/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çağ töreni ve haber şeridi
   · Çağ atlanınca tam ekran tören: yeni çağın adı, kapak manzarası, açtıkları (bina sınırı, yeni binalar, taç).
   · Haber şeridi: köy resminin hemen üstünde (Mutluluk satırının altında) ince bir şerit; dakikada bir haber akar.
     Kaynaklar: krallığın gerçek olayları (posta kutusuna düşen her bildirim: savaş, rapor, olay…), haritadaki
     hayvanlar, komşu lordların yürüyüşleri ve birbirleriyle çarpışmaları (güçlerine göre), haftanın etkinliği ve mevsim.
     Habere dokununca ilgili yere gidilir (posta ya da harita). Ayarlar'dan kapatılabilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. haberInit icerikInit içinden çağrılır. */

/* ---------- çağ töreni ---------- */
const CAG_AD = [['Köy', 'Village'], ['Kasaba', 'Town'], ['Şehir', 'City'], ['Krallık', 'Kingdom'], ['İmparatorluk', 'Empire'], ['Hanedanlık', 'Dynasty'], ['Cihan Devleti', 'World Empire'], ['Altın Çağ', 'Golden Age']];
function cagTorenAc(st) {
  let m = $('cagM');
  if (!m) { m = document.createElement('div'); m.id = 'cagM'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target.closest('[data-cagx]')) m.classList.add('hide'); }); }
  const yeni = Object.keys(D).filter(function (k) { return D[k].lock === st; }).map(function (k) { return kkT(D[k].n); });
  const tac = typeof TY_CAG !== 'undefined' ? (TY_CAG.find(function (c) { return c[0] === st; }) || [])[3] : 0;
  const L = [kkL('Binalar artık Sv ' + (10 * st) + ['’a', '’ye', '’a', '’a', '’ye', '’a', '’e', '’e'][st - 1] + ' kadar yükselebilir', 'Buildings can now reach Lv ' + (10 * st))];
  if (yeni.length) L.push(kkL('Yeni binalar: ', 'New buildings: ') + yeni.join(', '));
  if (tac) L.push(kkL('Taç yolu: +' + tac + ' taç', 'Crown path: +' + tac + ' crowns'));
  if (st === 2 && typeof komkHediyeVer === 'function') { if (!S.komkHediye) L.push(kkL('🎖️ İlk komutanın hediye: Kışlanı kurunca Komutan sekmesinden çağır', '🎖️ Your first commander is a gift: build the Barracks, then call it on the Commander tab')); const kc = typeof komkEsya === 'function' ? komkEsya() : 0; L.push(kkL('🎴 Komutan kartları açıldı: Komutan sekmesinden çağırabilirsin' + (kc ? ' (çantanda ' + kc + ' kart çağrısı var)' : ''), '🎴 Commander cards are open: call them from the Commander tab' + (kc ? ' (' + kc + ' card calls in your bag)' : ''))); }
  if (st === 4 && typeof kkAdMuhurVer === 'function' && !S.admKr) { S.admKr = 1; if (kkAdMuhurVer()) L.push(kkL('🔏 Hediye: İsim mührü (lord adını değiştirmek için)', '🔏 Gift: a Name seal (to change your lord name)')); }
  if (st === 4) { L.push(kkL('Hükümdarına taç takıldı', 'Your ruler is crowned')); L.push(kkL('Binalarda üstatlar çalışır: Üstat sekmesinden çağır, bina kartından ata', 'Masters work in your buildings: call them on the Masters tab and assign them on a building card')); }
  if (st === 6) L.push(kkL('Bir sefere 4 komutan katılabilir', '4 commanders can join a march'));
  if (st === 7) L.push(kkL('Bütün savaş gücü kalıcı olarak +%10', 'All battle power permanently +10%'));
  if (st === 8) L.push(kkL('Bütün üretim kalıcı olarak +%15', 'All production permanently +15%'));
  const ad = CAG_AD[st - 1] || CAG_AD[0];
  let konf = ''; for (let i = 0; i < 26; i++) konf += '<i style="left:' + ((i * 37) % 100) + '%;animation-delay:' + ((i * .13) % 1.6).toFixed(2) + 's;background:' + ['#e9be46', '#f3e3b0', '#c9604f', '#7fb35a'][i % 4] + '"></i>';
  m.innerHTML = '<div class="cagk">' + konf + '<img src="kucuk-krallik/cag/cag' + Math.max(1, Math.min(8, st)) + '.webp" alt="" onerror="this.onerror=null;this.src=\'kucuk-krallik/kapak.webp\'"><div class="cagi"><small>' + kkL('Yeni çağ', 'A new age') + '</small><h2>' + kkEsc(kkL(/Çağ$/.test(ad[0]) ? ad[0] : ad[0] + ' çağı', /Age$/.test(ad[1]) ? ad[1] : ad[1] + ' age')) + '</h2><ul>' + L.map(function (x) { return '<li>' + kkEsc(x) + '</li>'; }).join('') + '</ul><button type="button" data-cagx="1">' + kkL('Devam', 'Continue') + '</button></div></div>';
  m.classList.remove('hide');
  try { sfx('win'); } catch (e) { }
}
function cagKontrol() {
  if (typeof S === 'undefined' || !S || !S.lv) return; const st = stg(S.lv);
  if (S.cagGor == null) { S.cagGor = st; return; }
  // birden çok çağ birden geçildiyse törenler sırayla: önceki kapanınca sıradaki
  if (st > S.cagGor) { const m = $('cagM'); if (m && !m.classList.contains('hide')) return; S.cagGor++; try { save(); } catch (e) { } cagTorenAc(S.cagGor); }
}

/* ---------- haber şeridi ---------- */
let _hbKuyruk = [], _hbSon = 0, _hbGen = 0;
function haberEkle(ik, t, git, oncelik) { const h = { ik: ik || '📰', t: String(t || ''), git: git || null }; if (oncelik) _hbKuyruk.unshift(h); else _hbKuyruk.push(h); if (_hbKuyruk.length > 12) _hbKuyruk.length = 12; }
// Türkçe ilgi eki: Bey’in, Hatun’un, Demirtaş’ın, Han’ın
function haberIn(ad) {
  const sesli = 'aıoueiöü', k = ad.toLocaleLowerCase('tr'); let v = 'e';
  for (let i = k.length - 1; i >= 0; i--) if (sesli.indexOf(k[i]) >= 0) { v = k[i]; break; }
  const e = { a: 'ın', ı: 'ın', o: 'un', u: 'un', e: 'in', i: 'in', ö: 'ün', ü: 'ün' }[v];
  return ad + '’' + (sesli.indexOf(k[k.length - 1]) >= 0 ? 'n' : '') + e;
}
function haberNpcAd(id) { const i = +String(id || '').replace('n', ''); return NPC_LISTE && NPC_LISTE[i] ? NPC_LISTE[i] : null; }
function haberUret() {
  const G = [];
  // komşu lordlar birbiriyle çarpışır: güçleri oranında kazanır
  try {
    const L = npcLer().filter(function (n) { return !n.yenik; });
    if (L.length >= 2) G.push(function () {
      const a = L[(Math.random() * L.length) | 0]; let b = a; while (b === a) b = L[(Math.random() * L.length) | 0];
      const A = haberNpcAd(a.id), B = haberNpcAd(b.id); if (!A || !B) return null;
      const ga = Math.max(1, npcGuc(a)), gb = Math.max(1, npcGuc(b)), kaz = Math.random() < ga / (ga + gb);
      const K = kaz ? A : B, Y = kaz ? B : A;
      const fiil = [['sınır köyünü yağmaladı', 'raided the border village of'], ['ordusunu vadide bozguna uğrattı', 'routed the army of'], ['kervanını ele geçirdi', 'seized the caravan of']][(Math.random() * 3) | 0];
      return { ik: K.arma, t: kkL(K.ad + ', ' + haberIn(Y.ad) + ' ' + fiil[0], K.ad + ' ' + fiil[1] + ' ' + Y.ad), git: 'harita' };
    });
  } catch (e) { }
  // yoldaki komşu orduları
  if ((S.npcY || []).length) G.push(function () { const y = S.npcY[(Math.random() * S.npcY.length) | 0], A = haberNpcAd(y.n); if (!A) return null; return { ik: A.arma, t: kkL(haberIn(A.ad) + ' ordusu yola çıktı; gözcüler hareketi izliyor', A.ad + '’s army is on the march; scouts are watching'), git: 'harita' }; });
  // haritadaki hayvanlar
  const H = (S.mobj || []).filter(function (o) { return o.k === 'hay' && o.e > Date.now() && HAYV[o.t]; });
  if (H.length) G.push(function () { const o = H[(Math.random() * H.length) | 0], d = HAYV[o.t]; return { ik: d.i, t: kkL('Yakınlarda Sv ' + o.lv + ' ' + d.n[0].toLocaleLowerCase('tr') + ' görüldü; avlanırsa ganimet bırakır', 'A Lv ' + o.lv + ' ' + d.n[1].toLowerCase() + ' was seen nearby; hunting it drops loot'), git: 'harita' }; });
  // haftanın etkinliği ve mevsim
  try { const w = WKS[wkIdx() % 5]; G.push(function () { return { ik: '🎪', t: kkL(w.n + ' sürüyor: ' + w.d, w.n + ' is on: ' + w.d), git: null }; }); } catch (e) { }
  try { const s = SEA[seaIdx()]; G.push(function () { return { ik: '🍂', t: kkL(s.n + ' mevsimi: ' + s.d, 'Season ' + kkT(s.n) + ': ' + (s.de || s.d)), git: null }; }); } catch (e) { }
  if (!G.length) return null;
  for (let i = 0; i < 4; i++) { const h = G[(_hbGen++ + ((Math.random() * G.length) | 0)) % G.length](); if (h) return h; }
  return null;
}
function haberGoster() {
  const el = $('haberv'); if (!el || (typeof kAyar !== 'undefined' && kAyar.haberYok)) return;
  const h = _hbKuyruk.shift() || haberUret(); if (!h) return;
  const s = el.querySelector('.hbs'); s.dataset.git = h.git || ''; s.classList.toggle('git', !!h.git);
  s.innerHTML = '<span class="hbi">' + h.ik + '</span>' + kkEsc(h.t);
  s.classList.remove('ak'); void s.offsetWidth;
  const dur = Math.max(9, (s.scrollWidth + el.clientWidth) / 60); s.style.animationDuration = dur.toFixed(1) + 's'; s.classList.add('ak');
  _hbSon = Date.now();
}
function haberKur() {
  const pop = $('pop'); if (!pop || $('haberv')) return;
  const el = document.createElement('div'); el.id = 'haberv'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<span class="hbe">' + kkL('HABER', 'NEWS') + '</span><div class="hbk"><button type="button" class="hbs"></button></div>';
  // yerleşim: hafta/hava satırının hemen altında haber şeridi, onun altında köy görseli
  const sr = $('kkSerit'), gt = $('g-tower'), koy = gt && gt.closest('svg');
  if (sr) { const sn = sr.nextElementSibling; (sn && sn.classList.contains('res') ? sn : sr).after(el); el.style.marginTop = '2px'; if (koy && koy.parentNode === sr.parentNode) el.after(koy); } else pop.after(el);
  el.addEventListener('click', function (e) {
    const b = e.target.closest('.hbs'); if (!b || !b.dataset.git) return;
    if (b.dataset.git === 'posta' && typeof postaAc === 'function') postaAc(); else if (b.dataset.git === 'harita' && typeof mapAc === 'function') mapAc();
  });
  haberGorunum(); window.addEventListener('resize', haberGorunum);
  // yalnızca gerçekten üste yapıştığında arka plan ve dolgu verilir (yoksa üstteki hafta/hava satırını örtüyordu)
  const yap = function () { const y = document.documentElement.classList.contains('hbSabit') && el.getBoundingClientRect().top <= (parseFloat(getComputedStyle(el).top) || 0) + 1 && window.scrollY > 0; if (el.classList.contains('yap') !== y) el.classList.toggle('yap', y); };
  window.addEventListener('scroll', yap, { passive: true }); yap();
}
function haberGorunum() {
  const yok = !!(typeof kAyar !== 'undefined' && kAyar.haberYok), sabit = !yok && !(typeof kAyar !== 'undefined' && kAyar.haberSabitYok);
  const el = $('haberv'); if (el) el.classList.toggle('hide', yok);
  document.documentElement.classList.toggle('hbSabit', sabit && !!el);
  if (sabit && el) document.documentElement.style.setProperty('--hbH', (el.offsetHeight + 8) + 'px');
  const b = $('hbAyar'); if (b) { b.textContent = !yok ? kkL('Açık', 'On') : kkL('Kapalı', 'Off'); b.classList.toggle('g', yok); }
  const c = $('hbSabit'); if (c) { c.textContent = sabit ? kkL('Açık', 'On') : kkL('Kapalı', 'Off'); c.classList.toggle('g', !sabit); c.disabled = yok; }
}
/* geliştirme sürecinde kayıt sürümü değişince (KK_SURUM) kayıt sıfırlanır; açılış ekranından sonra tam ekran bilgi */
/* Kayıt sıfırlama ekranında gösterilen yenilikler (kayıt sürümüne göre) */
const KK_YENI = {
  2: [['⏳ Yeni tempo: Kasaba ~30 dk, Şehir ~2 saat, Krallık 2. gün, Altın Çağ ~13. hafta', '⏳ New pace: Town ~30 min, City ~2 hours, Kingdom day 2, Golden Age ~week 13'],
    ['📉 Yükseltme yüzdeleri küçüldü (seviye başına ~%1), her 10 seviyede kilometre taşı bonusu', '📉 Smaller upgrade percentages (~1% per level), a milestone bonus every 10 levels'],
    ['🔓 Araştırma ve teçhizat kademeleri çağla açılıyor', '🔓 Research and equipment tiers open with the ages'],
    ['⚔️ Asker bedeli ve eğitim süresi çağla artıyor (sınır yok)', '⚔️ Soldier cost and training time grow with the age (no cap)']],
  3: [['💎 Mücevher: kart çağrısı sabit 100 💎, günde 5 paket altınla alınır', '💎 Gems: a card call is a fixed 100 💎, 5 packs a day can be bought with gold'],
    ['📜 Komutan kartları bilgi kitabıyla yükselir', '📜 Commander cards level up with knowledge books'],
    ['⚡ Seferler enerji harcar; zamanla, mücevherle ya da iksirle dolar', '⚡ Marches cost energy; it refills over time, with gems or potions'],
    ['⭐ Seçmeli parça: istediğin karta yıldız parçası', '⭐ Selectable shard: a star shard for any card you like'],
    ['🎁 Günlük ritim: 7 günlük giriş ödülü, günün hedefi, haftalık görevler, dönüş hediyesi', '🎁 Daily rhythm: 7-day login reward, daily goal, weekly tasks, welcome-back gift'],
    ['🏅 Çevrim içi sezon sıralaması: gün, hafta, ay, yıl', '🏅 Online season ranking: day, week, month, year']],
  4: [['🏛️ Harikalar çağlara yayıldı: en çok Sv 10, süreli inşa, yeni Dünya Harikası', '🏛️ Wonders spread across the ages: up to Lv 10, timed builds, a new World Wonder'],
    ['📖 Kılavuzda yeni "Yeni sistemler" bölümü', '📖 A new "New systems" chapter in the guide'],
    ['📜 Giriş hikâyesi: hükümdarına ve krallığına ad ver', '📜 An opening story: name your ruler and your kingdom']],
  5: [['🔨 Sıralar: binalar, araştırma ve kışla ayrı sıralarda; her biri Köy’de 1, her çağda +1, en çok 4', '🔨 Slots: buildings, research and barracks run separately; 1 each in the Village, +1 per age, up to 4'],
    ['✅ Binada son 5 dakika kalınca Yükselt düğmesi ücretsiz Bitir olur', '✅ In a building’s last 5 minutes the Upgrade button becomes a free Finish'],
    ['🌱 Acemi desteği: ilk 24 saat inşaat süreleri yarı; başlangıçta çantada hızlandırma hediyesi', '🌱 Beginner boost: half build times for the first 24 hours; a speed-up gift in your bag at the start'],
    ['🏘️ Kasaba için Ana bina Sv 5 gerekir', '🏘️ Town now needs Town hall Lv 5'],
    ['💎 ⚡ Mücevher ve enerji kaynak kutucuklarında', '💎 ⚡ Gems and energy in the resource boxes']],
  6: [['🔨 Binalar, araştırma ve kışla ayrı sıralarda: her biri Köy’de 1, her çağda +1, en çok 4', '🔨 Buildings, research and barracks in separate slots: 1 each in the Village, +1 per age, up to 4'],
    ['✅ Binanın son 5 dakikasında Yükselt düğmesi ücretsiz Bitir olur', '✅ In a building’s last 5 minutes the Upgrade button becomes a free Finish'],
    ['👆 Başlangıç rehberinde sıradaki hedef ve basılacak düğme parmakla gösterilir; düğmelerde süre yazar', '👆 The starter guide points at the next goal and the button to press; buttons show the time'],
    ['🙂 👥 Mutluluk ve nüfus kartları, basınca neyin ne kattığını gösterir', '🙂 👥 Happiness and population cards show what makes them up'],
    ['🏰 Yeni açılış ve hikâye görselleri', '🏰 New splash and story pictures'],
    ['⚔️ Savaş sekmesinde gizlenen lord, kamp, kuşatma ve taktik bölümleri düzeldi; rapordan İzle her zaman çalışır', '⚔️ Lords, camps, siege and tactics are back in the War tab; Watch from a report always works']],
  7: [['🎴 Ücretsiz günlük çağrıdan her zaman komutan çıkar', '🎴 The free daily call always gives a commander'],
    ['🎖️ Piyade kışlasını kurunca ilk komutan hediye; rehber ve giriş ödüllerinde kart çağrısı', '🎖️ Your first commander is a gift when you build the infantry barracks; card calls in the guide and login rewards'],
    ['🚪 Beğenmediğin komutanı kov: üçte biri kaybolur, kalanı mücevher ve kitap olarak döner', '🚪 Dismiss a commander you don’t like: a third is lost, the rest returns as gems and books']],
  8: [['🪖 Rütbe kartlarına görsel (Er → Teğmen)', '🪖 Pictures for the rank cards (Private → Lieutenant)'],
    ['🔘 Kullanılamayan düğmeler artık açıkça soluk görünür', '🔘 Buttons you can’t use now look clearly faded']],
  9: [['🏠 Komutanları binalara görevlendirme Krallık çağında (Ana bina Sv 10) açılır', '🏠 Posting commanders to buildings opens in the Kingdom age (Town hall Lv 10)'],
    ['⚡ Ayarlarda güç modu: Otomatik, İyi, Orta, Düşük. Otomatik cihaza göre seçer, telefon zorlanınca ya da pil azalınca kendiliğinden düşürür', '⚡ Power mode in Settings: Automatic, High, Medium, Low. Automatic picks by device and steps down when the phone struggles or the battery is low']],
  10: [['🎓 Başlangıç rehberi önce Kasaba çağına götürür; kışla, asker ve ilk dalga Kasaba’da', '🎓 The starter guide leads to the Town age first; barracks, troops and the first wave come in Town'],
    ['🎖️ İlk komutan Kasaba çağında hediye: Komutan sekmesinden çağırılır', '🎖️ Your first commander arrives when you reach the Town age'],
    ['🛡️ Baskınlar ilk dalgayı kazandıktan sonra başlar', '🛡️ Raids start after you win the first wave'],
    ['🪖 Rütbe kartlarına dokun: arka yüzünde özellikleri ve ne işe yaradığı', '🪖 Tap a rank card: its back shows its details and what it is for']],
  11: [['🏙️ Şehir çağı için Ana bina Sv 8 gerekir (Kasaba Sv 5’te kalır)', '🏙️ The City age now needs Town hall Lv 8 (Town stays at Lv 5)']],
  12: [['🏰 Çağ atlamak için Ana binanın yanında her çağın 3 şartı var (ör. Şehir: Piyade kışlası Sv 3, Demir madeni Sv 2, ilk dalga)', '🏰 Each age now has 3 requirements besides the Town hall (e.g. City: Infantry barracks Lv 3, Iron mine Lv 2, first wave)'],
    ['👆 Köy sahnesinin altındaki çağ satırına dokun: şart listesi açılır, şarta dokununca ilgili yere gidersin', '👆 Tap the age line under the village: the requirement list opens, tap one to go there'],
    ['🛡️ Ulaştığın çağdan geri düşmezsin', '🛡️ You never drop back from an age you have reached']],
  13: [['⏱️ Kasaba ve Şehir’de bina süreleri kısaldı (Sv 6–12): Şehir’e ~2 saatte varılır', '⏱️ Building times in Town and City are shorter (Lv 6–12): the City is ~2 hours in'],
    ['🔨 İnşaat sırası: Köy’de 2, Kasaba’da 3, Şehir’den sonra 4', '🔨 Build queue: 2 in the Village, 3 in the Town, 4 from the City on'],
    ['✅ Ücretsiz “Bitir” süresi çağla büyür: Köy 5 dk, Kasaba 10, Şehir 15, Krallık ve sonrası 20 dk', '✅ The free “Finish” window grows with the age: Village 5 min, Town 10, City 15, Kingdom and later 20']],
  14: [['📉 Kışlalar seviye başına eğitimi %5 hızlandırır (her 10 seviyede ek %10); önce %12’ydi', '📉 Barracks speed up training by 5% per level (plus 10% every 10 levels); it was 12%'],
    ['📉 Marangozhane, Taşçı atölyesi ve Surlar seviye başına %8 (önce %20)', '📉 Sawmill, Mason’s workshop and Walls give 8% per level (was 20%)']],
  15: [['👨‍🌾 Köylüler geldi: kaynakları artık köylüler üretir. Oduncu, Taş ocağı, Çiftlik, Kuyu ve Demir madeni seviye başına 2 işçi yeri açar; üretim dolu yer oranındadır', '👨‍🌾 Villagers are here: they now produce your resources. The Woodcutter, Quarry, Farm, Well and Iron mine open 2 jobs per level; output follows the filled jobs'],
    ['🏠 Yeni bina Ev: köylü sınırı 5 + 10 × seviye. Köylüler kendiliğinden doğar ya da Ana binada yemekle yetiştirilir', '🏠 New building, the House: villager cap 5 + 10 × level. Villagers are born by themselves or trained at the Town hall with food'],
    ['⚙️ Binalar sekmesinde Köylüler kartı: köylüler boş yerlere kendiliğinden dağılır, isteyen her binada + / − ile ayarlar', '⚙️ Villagers card in Buildings: villagers fill empty jobs by themselves; use + / − to set a building by hand'],
    ['⚔️ Asker sınırı artık kışlalardan: her birlik için 10 + 15 × kışla seviyesi', '⚔️ The army cap now comes from the barracks: 10 + 15 × barracks level per unit'],
    ['🐫 Haritadaki kaynak alanlarına askerler değil köylü kafileleri gider', '🐫 Villager caravans, not soldiers, now go to resource sites on the map'],
    ['🍞 İlk 10 köylü kendi bahçesinden beslenir; fazlası askerin dörtte biri kadar yer ve içer', '🍞 The first 10 villagers feed themselves; the rest eat and drink a quarter of what a soldier does']],
  16: [['🧑‍🎨 Üstat yuvaları artık araştırmayla açılır: Araştırma sekmesinde yeni Üstatlar dalı. Her binanın yuvası ayrı bir araştırmadır (ör. “Oduncu üstadı”); bitince o binada üstat çalışabilir', '🧑‍🎨 Master slots now open through research: a new Masters branch on the Research tab. Each building’s slot is its own research (e.g. “Woodcutter master”); once done, a master can work there'],
    ['🔓 Sıra: Kasaba’da Oduncu, Taş ocağı, Çiftlik · Şehir’de Kuyu, Demir madeni, Depo, Ev, Üniversite · Krallık’ta Marangozhane, Taşçı, Surlar, Gözcü kulesi, Piyade, Mızrakçı · İmparatorluk’ta Okçu, Ahır, Kuşatma, Tüccar, Revir · Hanedanlık’ta Vergi dairesi. Ana bina yuvası baştan açıktır', '🔓 Order: Town: Woodcutter, Quarry, Farm · City: Well, Iron mine, Storehouse, House, University · Kingdom: Sawmill, Mason, Walls, Watchtower, Infantry, Spearmen · Empire: Archers, Stable, Siege, Trader, Infirmary · Dynasty: Tax office. The Town hall slot is open from the start'],
    ['💤 Yuvası kapalı binanın üstadı çağrıyla yine gelir, seviye ve yıldız alır; yuva açılana kadar boşta bekler ya da yuvası açık başka bir binada yarım etkiyle çalışır', '💤 A master whose home slot is locked still arrives from calls and gains levels and stars; they wait idle until the slot opens, or work at half effect in another building with an open slot']],
  17: [['🪙 Yeni ekonomi dengesi: bina, araştırma ve teçhizat bedelleri seviyeyle artar. Sv 0’da 2 kat, Sv 12 ve üstünde 20 kata kadar; altın bedelleri aynı. Artık bir yükseltme saniyeler değil dakikalarca üretim tutar', '🪙 New economy balance: building, research and equipment costs now rise with level, from ×2 at Lv 0 up to ×20 at Lv 12 and above; gold costs are unchanged. An upgrade now takes minutes of production, not seconds'],
    ['📦 Depolar 5 kat büyüdü: kaynaklar artık yarım saatte değil birkaç saatte dolar', '📦 Storehouses are 5× larger: they now fill in a few hours instead of half an hour'],
    ['🎒 Başlangıç kaynakları arttı (150 odun, 50 taş, 200 yemek, 200 su)', '🎒 More starting resources (150 wood, 50 stone, 200 food, 200 water)']]
};
// kayıt sıfırlatmayan ara sürümler (yalnız Sürüm notlarında görünür)
const KK_YENI_EK = {
 "11.1": [
  [
   "🔴 Kırmızı noktalı sekmeye dokununca ilgili düğme ya da kart parlar",
   "🔴 Tapping a tab with a red dot highlights the right button or card"
  ],
  [
   "🎲 Olaylar yalnız karşılayabileceğin ve anlamlı olduklarında gelir",
   "🎲 Events only come when you can afford them and they make sense"
  ],
  [
   "🍂 Mevsime göre köy arka planı; kar ve yaprak efekti az, donup kalmaz",
   "🍂 Seasonal village backgrounds; fewer snow and leaf particles that never freeze"
  ],
  [
   "📜 Savaş raporu önce özet, Detaylar ile bütün ayrıntılar; komutanların katkısı raporda",
   "📜 Battle reports open as a summary with a Details button; commander contributions are shown"
  ]
 ],
 "12.1": [
  [
   "👑 Lord gücü sıralaması: sezon kartında sekme, Arena skor tablosunda Kupa | Lord gücü seçici",
   "👑 Lord power ranking: a tab on the season card and a Trophies | Lord power switch in the Arena"
  ]
 ],
 "13.1": [
  [
   "⏩ Çantadan hızlandırmada onay penceresi (bugün tekrar sorma seçeneği)",
   "⏩ Confirmation before using bag speed-ups (with don’t ask again today)"
  ],
  [
   "🎁 Başlangıç hediyesi: 5 × 5 dk ve 1 × 1 saat hızlandırma",
   "🎁 Starter gift: 5 × 5 min and 1 × 1 hour speed-ups"
  ]
 ],
 "13.2": [
  [
   "🎴 Komutanlar Kasaba çağında açılır; Köy’de kazanılan kart çağrıları çantada bekler",
   "🎴 Commanders open in the Town age; card calls earned in the Village wait in the bag"
  ]
 ],
 "13.3": [
  [
   "🎒 Sahip olduğun her şey çantada: mücevher, enerji, taç, kalıntı, bilgi kitabı, komutan kartları, sancak, kupa",
   "🎒 Everything you own is in the bag: gems, energy, crowns, relics, books, commander cards, banners, trophies"
  ]
 ],
 "13.4": [
  [
   "🌍 Bilgisayar karakterlerinin isimleri uluslararası (fantastik); unvanlar dile göre",
   "🌍 Computer characters have international fantasy names; titles follow the language"
  ]
 ],
 "13.5": [
  [
   "🖼️ Arena’da seçilen portrenin büyük önizlemesi",
   "🖼️ Large preview of the chosen portrait in the Arena"
  ],
  [
   "🎯 Sıradaki hedef sonraki çağın ilk eksik şartını gösterir",
   "🎯 The next goal shows the first missing requirement of the next age"
  ]
 ],
 "13.6": [
  [
   "🪙 Altın her yerde altın rengi, kaynak kartında metalik; bedellerde oyunun altın simgesi",
   "🪙 Gold is gold-coloured everywhere and metallic on the resource card; costs use the game’s coin icon"
  ]
 ],
 "13.7": [
  [
   "✅ Ücretsiz Bitir her çağda son 5 dakika",
   "✅ Free Finish is the last 5 minutes in every age"
  ],
  [
   "📋 Ayarlar’da Sürüm notları",
   "📋 Release notes in Settings"
  ]
 ],
 "14.1": [["🎒 Çanta sekmesine dokununca her zaman çanta açılır (dükkân değil)", "🎒 Tapping the Bag tab always opens the bag (not the shop)"]],
 "14.2": [["⛓️ Demir dökümü araştırması Kasaba’da açılır (Ekonomi · Temeller, Üniversite Sv 1)", "⛓️ The Iron casting research opens in the Town (Economy · Foundations, University Lv 1)"]],
 "14.3": [["👆 Üstteki küçük kaynak satırında bir sayıya dokun: adı ve ayrıntısı görünür (ör. Taş: 72 / 819 · +4,4 /sn)", "👆 Tap a number in the small resource row at the top to see its name and details"]],
 "14.4": [["🧱 Yeni taş simgesi: kum rengi kesme taş (demirle karışmaz)", "🧱 New stone icon: sandstone blocks (no longer looks like iron)"]],
 "14.5": [["🎒 Çantadaki 11 eşyanın kendi resmi var (kart çağrısı ile Komutan kartları artık ayrı görünür)", "🎒 11 bag items got their own pictures (card call and Commander cards now look different)"], ["🔍 Resme dokun → büyük hali açılır (eşya, komutan, kahraman, portre, birlik, bina). Düğme ya da kart içindeki resimlerde basılı tut", "🔍 Tap a picture to see it large (items, commanders, heroes, portraits, units, buildings). For pictures inside buttons or cards, press and hold"], ["🃏 Henüz elde etmediğin komutanlar ? yerine soluk resimleriyle görünür", "🃏 Commanders you don’t have yet show as faded portraits instead of ?"], ["📝 Büyütülen resmin altında adı, kısa bilgisi (kaç tane, seviye, yıldız…) ve açıklaması yazar", "📝 An enlarged picture now shows its name, a short info line (count, level, stars…) and a description"], ["🌊 Olaylarda her seçeneğin ne getirip ne götüreceği yazar (şanslı seçeneklerde iki ihtimal ayrı satırda); sonuç penceresi ne olduğunu da anlatır", "🌊 Events now say what each choice brings or costs (chance choices list both outcomes); the result window also tells what happened"], ["🦂 Arman artık portrenin köşesinde rozet olarak görünür (ikisi birlikte)", "🦂 Your crest now shows as a badge on your portrait (both together)"], ["✏️ İsim değiştirme: ilk isim bedava, ilk değişiklik 100 altın, sonrakiler 🔏 İsim mührüyle; 7 günde bir", "✏️ Name changes: your first name is free, the first change costs 100 gold, later ones a 🔏 Name seal; once every 7 days"], ["🔏 Yeni eşya İsim mührü: arena sezonu bitince ve Krallık çağında hediye, Dükkan’da 150 💎 (en çok 2 tane)", "🔏 New item Name seal: given when an arena season ends and on reaching the Kingdom age, 150 💎 in the Shop (hold up to 2)"], ["📊 Kaynak şeridi artık hep en üstte: oyuna girince de, kaydırırken de odun, taş, yemek, su, altın, demir, mücevher ve enerji görünür (sayıya dokun → ayrıntı)", "📊 The resource strip is now always at the very top: wood, stone, food, water, gold, iron, gems and energy are visible from the start and while scrolling (tap a number for details)"], ["🔄 Telefon ve bilgisayardan aynı hesapla oynayınca: eski kalmış cihaz yeni kaydı ezemez (otomatik kayıt durur ve sorar); oyunu açınca başka cihazda daha yeni kayıt varsa tek dokunuşla yüklenir", "🔄 Playing on phone and computer with one account: an out-of-date device can no longer overwrite the newer save (auto-save pauses and asks); when you open the game, a newer save from another device loads with one tap"], ["⬆️ Kaynak kartları sayfanın en üstünde; üst şeride dokununca en üste kayar ve dokunduğun kaynağın kartı parlar", "⬆️ Resource cards are at the very top; tapping the top strip scrolls up and highlights that resource’s card"], ["⚠️ Buluta kayıt başarısız olursa açıkça söyler: elle kayıtta “Kayıt buluta yapılamadı · Tekrar dene” penceresi, otomatik kayıtta uyarı ve Ayarlar → Hesap’ta kalıcı not; yazma 25 sn’de onaylanmazsa başarısız sayılır", "⚠️ A failed cloud save is now clearly reported: a “Could not save · Try again” window for manual saves, a warning and a lasting note in Settings → Account for auto-saves; a write not confirmed within 25 s counts as failed"], ["🧭 Üst düzen: kaynak şeridi → tarih ve simgeler → mevsim satırı → kaynak kartları → haber → köy", "🧭 Top layout: resource strip → date and icons → season row → resource cards → news → village"]],
 "15.1": [["⚙️ Her binanın ayar penceresi: binanın adına (⚙️) ya da resmine dokun. Ev’de köylüler ve işçi dağılımı, Ana binada köylü yetiştirme, üretim binalarında kendi işçileri, Depoda dolma süreleri, kışlalarda asker sınırı ve eğitim", "⚙️ Every building has a settings window: tap its name (⚙️) or picture. The House has villagers and jobs, the Town hall trains villagers, production buildings show their workers, the Storehouse shows fill times, barracks show the army cap and training"], ["🧹 Binalar sekmesi sadeleşti: köylüler artık tek satırlık özet; dokununca Ev’in penceresi açılır", "🧹 Buildings tab tidied up: villagers are now a one-line summary; tap it to open the House window"]],
 "15.2": [["↩️ Sıraya yanlışlıkla eklenen seviye geri alınabilir: binanın ⚙️ penceresinde “Sırada” satırındaki “−1 iptal”, bedeli tam iade eder", "↩️ A level queued by mistake can be undone: “Cancel 1” on the “Queued” row in the building’s ⚙️ window refunds it in full"], ["🧹 Binalar listesindeki köylü satırı kalktı; iş yeri boşsa Ev kartında kırmızı uyarı çıkar", "🧹 The villager row in the Buildings list is gone; when jobs are empty the House card shows a red warning"], ["🧮 Kaynak ayrıntısı düzeltildi: işçi oranı (👷) artık listede; Marangozhane, Taşçı atölyesi ve araştırma yüzdeleri gerçek değerleriyle gösteriliyor (toplam üretimle birebir tutar)", "🧮 Resource details fixed: the worker ratio (👷) is now listed, and Sawmill, Mason’s workshop and research percentages show their real values (they add up to actual output)"]],
 "15.3": [["🎰 Kaynak kartına dokununca açılan pencerede sayı makaralı sayaç gibi döner (artınca yukarı, harcayınca aşağı); üst şerit ve kartlar sabit kalır", "🎰 In the window that opens when you tap a resource card, the number rolls like an old counter (up as it grows, down when you spend); the top strip and cards stay still"], ["🎁 Sandık, kese, iksir gibi eşyalar şu an kullanılırsa ne getireceğini gösterir (çantada, dükkânda ve resmine dokununca)", "🎁 Crates, pouches and potions show what they would give if used right now (in the bag, the shop and when you tap their picture)"], ["🎁 Etkinlik çubuğundaki hediyeler basınca artık yerinden kaymıyor; tek dokunuşta alınıyor (dokunma alanı da büyüdü)", "🎁 Gifts on the event bar no longer shift when pressed; one tap claims them (bigger touch area too)"], ["👑 Baş komutan sefer kadrosunda “Baş komutan” olarak görünür ama seçilemez: yeteneği zaten her savaşta etkin", "👑 Your commander-in-chief shows as “Commander” in the march line-up but can’t be picked: its skill is already active in every battle"], ["👑 Baş komutan her sefere kendiliğinden katılır: sınıf etkisi (savaşçı, kâşif…) her savaşta işler ve zaferlerden deneyim kazanır (kaynak kafileleri hariç)", "👑 Your commander-in-chief joins every march by itself: its class effect (warrior, pathfinder…) works in every battle and it earns experience from victories (resource caravans excluded)"], ["🖼️ Sefer komutanları listesinde portreler yazının üstüne binmiyor", "🖼️ Portraits no longer overlap the text in the march commanders list"]],
 "15.4": [["⚔️ Savaş raporunda Detaylar’ın altında “Tur tur savaş”: her turda ne olduğu (ok yağmuru, ön safların çarpışması, süvarinin kanattan dalması, ön safın çökmesi, tükenen birlikler) ve o turun kaybı; olaysız turlar tek satırda birleşir, satıra dokununca birlik birlik sayılar açılır", "⚔️ “Round by round” under Details in battle reports: what happened each round (arrow volley, front lines clashing, cavalry flanking, a front collapsing, units wiped out) and that round’s losses; quiet rounds merge into one line, tap a line for unit-by-unit numbers"], ["⭐ Posta kutusunda en çok 5 savaş raporu yıldızlanabilir; bunlar tur kaydı ve bütün ayrıntılarıyla hiç silinmez. Diğer raporların tur kaydı son 15 savaşta tutulur (yalnız bundan sonraki savaşlarda)", "⭐ Up to 5 battle reports can be starred in the mailbox; they are kept for good with their round log and all details. Other reports keep their round log for the last 15 battles (new battles only)"]],
 "15.5": [["🏰 Kışlalar artık inşaatçıları meşgul etmiyor: kendi ustaları var (Köy’de 1, her çağda +1, en çok 4). Binalar yapılırken kışla da yükseltebilirsin", "🏰 Barracks no longer take your builders: they have their own (1 in the Village, +1 per age, up to 4). You can upgrade barracks while buildings are in progress"], ["⏳ Tempo yeniden ayarlandı: erken oyun hızlı, orta ölçülü, geç yavaş. Krallık ~12 saatte, İmparatorluk ~5. günde; Sv 10–20 seviyeleri artık 6–10 saat", "⏳ Pace retuned: fast early game, measured mid game, slow late game. Kingdom in ~12 hours, Empire around day 5; levels 10–20 now take 6–10 hours"], ["🌱 Acemi desteği yerine çağ desteği: Köy ve Kasaba’da süreler yarı, Şehir’de %30, Krallık’ta %15 kısa", "🌱 The beginner boost became an age boost: half times in the Village and Town, 30% shorter in the City, 15% in the Kingdom"], ["📋 Ayarlar’da Oyun günlüğü: oyunda olanlar ve takıldığın anlar bu cihazda tutulur (son 7 gün); “Günlüğü indir” ile geliştiriciye gönderebilirsin", "📋 Game log in Settings: what happens and where you get stuck is kept on this device (last 7 days); “Download log” to send it to the developer"]],
 "15.6": [["🌐 İlk açılışta dil seçimi: Türkçe ya da English. Oyunun dili artık sitenin geri kalanından ayrı; Ayarlar’dan değiştirilebilir", "🌐 Language choice on first launch: Türkçe or English. The game’s language is now separate from the rest of the site; change it in Settings"]],
 "15.7": [["🔒 Binaya ya da çağa bağlı sekmeler şartı sağlanana kadar kilitli: Ordu (ilk kışla), Komutan ve Lord (Kasaba), Araştırma (Üniversite), Tüccar (Tüccar binası). Dokununca ne gerektiği yazar ve o binaya götürür", "🔒 Tabs tied to a building or age stay locked until it is met: Army (first barracks), Commander and Lord (Town), Research (University), Merchant (Merchant building). Tap one to see what it needs and jump to that building"], ["👥 Üst çubukta köylü ve ordu sayısı; sınıra gelen sayı sarı olur", "👥 Villager and army counts on the top bar; a number at its cap turns yellow"], ["🦁 Profilde arma seçince portre kaybolmuyor; arma portrenin sağ altında rozet olur", "🦁 Picking a crest in your profile keeps your portrait; the crest becomes a badge at its bottom right"]],
 "15.8": [["▶ Oyun sade başlıyor: yeni oyunda yalnız “Başla” düğmesi var. Sekmeler oyun ilerledikçe birbirinden bölünerek çoğalıyor: Binalar → Görevler, Çanta → Kasaba’da Kışla, Komutan, Lord, Profil → ilk kışlayla Ordu ve Savaş → ilk zaferle Arena → Üniversite ve Tüccar ile Araştırma ve Tüccar. Henüz açılmayan sekmeler gizli", "▶ The game starts simple: a new game shows only a “Start” button. Tabs split off one another as you progress: Buildings → Quests, Bag → in the Town age Barracks, Commander, Lord, Profile → with the first barracks Army and War → with the first victory Arena → with the University and Merchant, Research and Merchant. Tabs not yet open are hidden"]],
 "15.9": [["☁ Bulut yedekleri: hesabında son 3 günün birer yedeği ve kayıt yüklemeden, baştan başlamadan, yedekten dönmeden ya da öbür cihazın kaydının üstüne yazmadan önceki son 2 kopya saklanır. Ayarlar → Kayıt ve bildirim → Bulut yedekleri’nden geri dönebilirsin", "☁ Cloud backups: your account keeps one backup for each of the last 3 days plus the last 2 copies from before loading a save, starting over, restoring or overwriting another device’s save. Restore from Settings → Save and notifications → Cloud backups"]],
 "15.10": [["🏰 Kışlalar sırayla açılıyor: Kasaba’da Piyade kışlası, Şehir’de Mızrakçı kışlası ve Okçu menzili, Krallık’ta Ahır ve Kuşatma atölyesi. Sıradaki soluk görünür, sonrakiler gizli. Revir ilk savaşından sonra açılır", "🏰 Barracks unlock in order: Infantry barracks in the Town, Spearmen barracks and Archery range in the City, Stable and Siege workshop in the Kingdom. The next one shows faded, later ones are hidden. The Infirmary opens after your first battle"]],
 "15.11": [["✨ Sekmeler tek tek açılıyor: yeni açılan sekme parlar; ona dokununca şartı sağlanmış sıradaki gelir. Sıra: Binalar → Görevler (ilk inşaat) → Çanta (ilk görev ödülü) → Kışla (Kasaba) → Komutan (ilk komutan) → Ordu (ilk kışla) → Savaş (ilk asker) → Arena (ilk zafer) → Profil (krallığını yayınlayınca ya da Şehir) → Lord (Şehir) → Araştırma (Üniversite) → Tüccar (Tüccar binası)", "✨ Tabs open one at a time: a newly opened tab glows; tap it and the next one whose condition is met appears. Order: Buildings → Quests (first building) → Bag (first quest reward) → Barracks (Town) → Commander (first commander) → Army (first barracks) → War (first soldier) → Arena (first victory) → Profile (publish your kingdom, or City) → Lord (City) → Research (University) → Merchant (Merchant building)"]],
 "15.12": [["🔒 Sekmelerin altında “Sıradaki” satırı: hangi sekmenin hangi şartla açılacağını gösterir", "🔒 A “Next” line under the tabs shows which tab opens next and what it needs"], ["🎴 Rehberin kart çağrısı ödülü artık Kasaba’ya geçince veriliyor (Komutan sekmesiyle birlikte); Çanta en geç Kasaba’da, Lord sekmesi Kasaba’da ilk taç ödülüyle açılıyor; dünya haritası düğmesi Savaş sekmesiyle geliyor", "🎴 The guide’s card call reward now comes on reaching the Town (with the Commander tab); the Bag opens by the Town at the latest, the Lord tab in the Town with your first crown reward; the world map button arrives with the War tab"]],
 "15.13": [["⏳ Her iş en az 5 dakika sürer; ücretsiz Bitir artık sürenin son %10’u (en çok 5 dakika). Böylece sıralar gerçekten doluyor", "⏳ Every job takes at least 5 minutes; free Finish is now the last 10% of the time (up to 5 minutes), so queues actually fill"], ["🛡️ Yeni oyuncu koruması: oyunun ilk 24 saatinde baskın gelmez (Savaş → Savunma başlığında kalan süre)", "🛡️ New player protection: no raids in the first 24 hours (time left shown at War → Defence)"]],
 "15.14": [["👆 Parmakla tanıtım: Başla düğmesi, yeni açılan her sekme ve içinde ilk yapılacak işler sırayla parmakla gösterilir (düşük ve orta güç modunda da)", "👆 Finger guide: the Start button, each newly opened tab and the first things to do inside it are pointed out in turn (in low and medium power mode too)"], ["👆 Parmak, inşaatı süren binanın düğmesini artık göstermiyor (ikinci dokunuş yanlışlıkla sıraya ekliyordu)", "👆 The finger no longer points at a building that is already under construction (a second tap queued it by mistake)"], ["👆 İnşaat sürerken parmak hızlandırmayı gösterir: ⏩ Çantadan (yoksa ⚡ altın), her iş için bir kez", "👆 While a build runs the finger points at speeding it up: ⏩ From bag (or ⚡ gold), once per job"], ["☝️ Ekranda artık tek parmak var ve sırayla ilerler: önce yeni sekmenin tanıtımı, sonra rehber hedefi. Bir sekmenin tanıtımı bitmeden sıradaki sekme açılmaz; hedef başka sekmedeyse parmak o sekmeyi, ekran dışındaysa ⬆/⬇ notu yönü gösterir", "☝️ Only one finger on screen now, one step at a time: first the new tab’s intro, then the guide goal. The next tab waits until the current intro ends; if the goal is in another tab the finger points at that tab, and a ⬆/⬇ note shows the direction when it is off screen"]],
 "15.15": [["🎁 Başla’dan sonra komşu krallıktan bir erzak sandığı gelir: açınca ilk binalar için kaynak beklemek gerekmez", "🎁 After Start a neighbouring kingdom sends a supply crate: open it and your first buildings need no waiting"], ["🎖️ İlk komutan artık Kasaba’ya geçince kendiliğinden gelmez: kışlanı kurunca Komutan sekmesi açılır, parmak hediye düğmesini gösterir. Köy rehberinin kart çağrısı ödülü de o anda çantaya girer", "🎖️ The first commander no longer arrives by itself in the Town age: build the barracks, the Commander tab opens and the finger points at the gift button. The village guide’s card-call reward lands in your bag then too"]],
 "15.16": [["🪙 Kahraman görev zincirinin ödülü düzeltildi: komutanı Sv 20 yapınca milyonlarca altın veriyordu; artık kademe başına 250 altın (Şehir’den sonra üretime göre artar)", "🪙 Hero quest-chain reward fixed: it paid millions of gold once a commander reached Lv 20; now 250 gold per tier (scaling with production from the City age)"]],
 "15.17": [["🧑‍🎨 Üstatlar: komutanlar savaşta, üstatlar şehirde. 21 binanın her birinin tarihten iki üstadı var (Mimar Sinan, El-Cezeri, İbn-i Sina, Leonidas…); bina Sv 5 ve Sv 10 olunca kendiliğinden gelir. Üstat kendi binasında tam, başka binada yarım etki verir; seviyesi binasının seviyesinin yarısıdır", "🧑‍🎨 Masters: commanders at war, masters in the city. Each of the 21 buildings has two masters from history (Sinan, Al-Jazari, Avicenna, Leonidas…), arriving on their own at building Lv 5 and Lv 10. Full effect at home, half elsewhere; level is half the home building’s level"], ["🏠 Üstat artık her binaya atanır: Ev (köylü sınırı), Marangozhane, Taşçı atölyesi, Surlar (depo), Gözcü kulesi (ganimet), Tüccar (takas), Vergi dairesi, Revir (iyileşme). Komutan kartlarının bina görevi kalktı", "🏠 Masters can work in every building: House (villager cap), Sawmill, Mason, Walls (storage), Watchtower (loot), Trader (rate), Tax office, Infirmary (healing). Commander cards no longer take building posts"]],
 "15.18": [["🗂️ 16 sekme: Savunma (savunma yapıları, baskın savunması, misilleme), Teçhizat (askeri eğitim ve teçhizat), Lonca ve Üstat ayrı sekmeler oldu; Kışla, Ordu, Savaş ve Arena kısaldı", "🗂️ 16 tabs: Defence (defence buildings, raid defence, retaliation), Gear (military training and gear), Guild and Masters are now separate tabs; Barracks, Army, War and Arena are shorter"], ["🧑‍🎨 Üstat sekmesi: üstatlar artık 🎟️ üstat çağrısıyla gelir (ilk 3 çağrı hediye, sonra her binanın her 5 seviyesi +1, ya da 💎 60). Aynı üstat yeniden gelirse yıldızı artar (en çok 5); 📃 icazetle seviye atlar, sınır 5 + 5 × yıldız. İcazet: biten yükseltme +1, görev ödülü +3, zafer +1. Eski üstatların kartlarıyla korunur", "🧑‍🎨 Masters tab: masters now come from 🎟️ master calls (first 3 free, then +1 per 5 levels of each building, or 💎 60). A repeat raises the star (max 5); they level up with 📃 licences, cap 5 + 5 × stars. Licences: +1 per finished upgrade, +3 per quest reward, +1 per victory. Masters you already had are kept as cards"]],
 "15.19": [["🏛️ Ana bina Sv 8 / Sv 10 olunca çağın diğer şartları eksikse artık “Şehir açıldı” demez; kalan şartları söyler (ör. Piyade kışlası Sv 3, Demir madeni Sv 2)", "🏛️ When the Town hall hits Lv 8 / Lv 10 but the age’s other requirements are missing, it no longer says “City opened”; it lists what is still needed"], ["🧑‍🎨 Üstat sekmesi açılmadan üstat çağrısı bildirimi çıkmaz; icazet ilk üstatlar çağrıldıktan sonra birikir", "🧑‍🎨 No master-call notices before the Masters tab opens; licences start accumulating after the first masters are called"]],
 "15.20": [["🏛️ Ana bina artık bir sonraki çağın diğer şartları tamamlanmadan o çağın seviyesine çıkamaz (Kasaba’da en çok Sv 7, Şehir’de Sv 9). Düğme kalan şartları gösterir; dokununca şart listesi açılır", "🏛️ The Town hall can no longer reach the next age’s level until that age’s other requirements are met (max Lv 7 in the Town age, Lv 9 in the City). The button shows what is left; tap it for the list"], ["🧑‍🎨 Üstat etkileri iki katına çıktı (Sv 1’de kendi binasında üretim +%3)", "🧑‍🎨 Master effects doubled (+3% output at Lv 1 in their own building)"]],
 "15.21": [["🎖️ On yeni komutan kartı (toplam 30): Halid bin Velid, Scipio Africanus, Yi Sun-sin, Belisarius, Şarlman, Oda Nobunaga, El Cid, Boudica, Zenobia, Shaka Zulu", "🎖️ Ten new commander cards (30 in total): Khalid ibn al-Walid, Scipio Africanus, Yi Sun-sin, Belisarius, Charlemagne, Oda Nobunaga, El Cid, Boudica, Zenobia, Shaka Zulu"], ["🗂️ Savunma, Teçhizat, Üstat ve Lonca sekmelerinin simgeleri geldi", "🗂️ Icons for the Defence, Gear, Masters and Guild tabs"]],
 "15.22": [["🖼️ On yeni komutanın portreleri ile üstat çağrısı ve icazet simgeleri geldi", "🖼️ Portraits for the ten new commanders, plus master-call and licence icons"]],
 "15.23": [["🖼️ İlk 20 üstadın portresi geldi (Mimar Sinan, İmhotep, El-Cezeri, Masamune…): Üstat sekmesinde, çağrı penceresinde ve bina kartlarında görünür", "🖼️ Portraits for the first 20 masters (Mimar Sinan, Imhotep, Al-Jazari, Masamune…): shown on the Masters tab, in the call window and on building cards"]],
 "15.24": [["🖼️ Dokuz üstat portresi daha: Marco Polo, Fugger, Colbert, Uluğ Bey, Aristoteles, İbn-i Sina, Hipokrat, Leonidas, Marius", "🖼️ Nine more master portraits: Marco Polo, Fugger, Colbert, Ulugh Beg, Aristotle, Avicenna, Hippocrates, Leonidas, Marius"]],
 "15.25": [["✉️ Komşu krallığın hediyesi artık posta kutusuna da mektup olarak düşer; posta boşken parmak posta kutusunu göstermez", "✉️ The neighbour’s gift now also arrives as a letter in the mailbox; the finger no longer points at an empty mailbox"]],
 "15.26": [["⚡ Altınla bitirme bedeli artık işin kendi maliyetine bağlı: bedel = yükseltmenin kaynak bedelinin altın karşılığı × kalan sürenin oranı (eski 30 sn = 1 altın bedeli alt sınır olarak kaldı). Hızlandırma eşyaları ve son dakikalardaki ücretsiz Bitir değişmedi", "⚡ Finishing with gold now costs in proportion to the job itself: the gold value of the upgrade’s resource cost × the share of time left (the old 30 s = 1 gold price remains as a floor). Speed-up items and the free Finish in the last minutes are unchanged"], ["📋 Oyun günlüğü 15.000 satır tutar; aynı olay iki kez yazılmaz", "📋 The game log keeps 15,000 lines; the same event is no longer written twice"]],
 "15.27": [["🖼️ On iki üstat portresi daha: II. Filip, Epaminondas, Tozkoparan, Tametomo, Subutay, Sobieski, Arşimet, Urban, Anthemios, Qin Shi Huang, Hadrianus, Piri Reis", "🖼️ Twelve more master portraits: Philip II, Epaminondas, Tozkoparan, Tametomo, Subutai, Sobieski, Archimedes, Urban, Anthemius, Qin Shi Huang, Hadrian, Piri Reis"]],
 "15.28": [["🖼️ Nizamülmülk’ün portresi geldi: 42 üstadın hepsi artık portreli", "🖼️ Nizam al-Mulk’s portrait is in: all 42 masters now have portraits"]],
 "15.29": [["🧑‍🎨 Üstat sekmesinde bir üstadın portresine ya da adına dokun: yaşadığı yıllar, kısa biyografisi, binası ve etkisi açılır; ‹ › oklarıyla sıradaki üstada geç", "🧑‍🎨 Tap a master’s portrait or name on the Masters tab for their dates, a short biography, building and effect; use ‹ › to step through"], ["🎖️ Komutan kartı penceresine ‹ › okları geldi: pencereyi kapatmadan sıradaki komutana bak", "🎖️ The commander card window has ‹ › arrows: look at the next commander without closing it"], ["🧭 Keşif seferleri artık süresinde biter: altınla ya da hızlandırma eşyasıyla kısaltılamaz", "🧭 Scouting trips now always take their full time: they can no longer be shortened with gold or speed-up items"]],
 "15.30": [["🏋️ Yeni eşya: Eğitim hızlandırma. Her zaferden gelir (dalga 15 dk, lord ve kamp 30 dk, boss ve ejder 1 saat); eğitim satırındaki 🏋️ düğmesiyle ya da çantadan kullanılır", "🏋️ New item: Training speed-up. Every victory gives one (wave 15 min, lord and camp 30 min, boss and dragon 1 hour); use it with the 🏋️ button on the training row or from the bag"], ["⚔️ Asker eğitimi artık altınla bitirilemez; hızlandırma eşyaları eskisi gibi çalışır", "⚔️ Training can no longer be finished with gold; speed-up items work as before"]],
 "15.31": [["🖼️ Eğitim hızlandırma eşyasının simgesi geldi", "🖼️ The Training speed-up item has its icon"]],
 "15.32": [["👆 Rehber düzeltmeleri: parmak artık tek askerle ilk dalgaya göndermez (önce 10 piyade eğittirir); komşu hediyesi penceresi dışarı dokununca kaybolmaz; kaynağın yetmediği düğmeyi göstermez; ekran dışındaki hedefe kendiliğinden kaydırır", "👆 Guide fixes: the finger no longer sends you to the first wave with a single soldier (it has you train 10 infantry first); the neighbour’s gift window is not lost when you tap outside; it does not point at a button you cannot afford; it scrolls to off-screen targets"], ["🗂️ Çağ töreni, savaş sahnesi ya da başka bir pencere açıkken yeni sekme açılmaz; Üstat sekmesinin ilk tanıtımı (hediye çağrılar) artık atlanmaz", "🗂️ No new tab opens while an age ceremony, battle scene or other window is up; the first Masters tab tour (free calls) is no longer skipped"]],
 "16.1": [["⚙️ Bina penceresi sadeleşti: artık sonraki seviyenin etkisi, bedeli ve binada çalışan üstat ile verdiği değer görünür. Çağ sınırı, sınıra kadar toplam bedel, ustalık yıldızları ve üstat ayrıntısı yeni “Detay” düğmesinde", "⚙️ The building window is simpler: it now shows the next level’s effect and cost, plus the master working there and what they give. Age limit, total cost to the limit, mastery stars and master details moved behind the new “Details” button"]],
 "16.2": [["👆 Ordu seferdeyken ya da asker eğitimi sürerken parmak artık Savaş sekmesini göstermez; iş bitince yeniden gelir", "👆 While the army is away or training is still running, the finger no longer points at the War tab; it comes back when the job is done"]],
 "16.3": [["🤝 Lonca sekmesinde lonca sohbetinin yerinde Taç yolu kartı görünüyordu; sohbet geri geldi", "🤝 The Guild tab showed the Crown path card where the guild chat should be; the chat is back"]],
 "16.4": [["🤝 Lonca kurmak artık 💎 200, bir loncaya katılmak 100 altın ister (bedel, işlem başarıyla bitince düşer)", "🤝 Founding a guild now costs 💎 200 and joining one costs 100 gold (charged only when it succeeds)"], ["⏳ Loncadan ayrılınca 24 saat boyunca başka loncaya katılamaz, yeni lonca kuramazsın; ayrılmadan önce onay sorulur", "⏳ After leaving a guild you cannot join another or found a new one for 24 hours; leaving now asks for confirmation"]],
 "16.5": [["🎖️ Komutan kartlarında desteklediği asker tipinin rozeti var (🗡️ piyade, 🔱 mızrakçı, 🏹 okçu, 🐎 süvari, 🪨 katapult, ⭐ genel); Komutan sekmesinde asker tipine göre süzgeç", "🎖️ Commander cards carry a badge for the troop type they support (🗡️ infantry, 🔱 spearman, 🏹 archer, 🐎 cavalry, 🪨 catapult, ⭐ general); the Commander tab has a filter by troop type"], ["⚔️ Sefere katılan komutan kartlarının saldırı ve savunma puanı da artık savaşta işler (eskiden yalnız baş komutanınki işlerdi); yetenekleri zaten işliyordu", "⚔️ The attack and defence scores of commander cards added to a march now count in battle too (previously only the lead commander’s did); their abilities already worked"]],
 "16.6": [["🎴 Komutan ve üstat çağrısında kartlar artık kapalı gelir: nadirliğin renginde parlayıp titrer, sonra dönerek açılır. Çoklu çağrıda sırayla açılır; dokununca hepsi hemen açılır", "🎴 Commander and master calls now arrive face down: the card glows in its rarity colour, shakes, then flips open. Multi-calls open one by one; tap to reveal them all at once"]],
 "16.7": [["🏘️ Köy sahnesinde binalar yeniden dizildi: artık üst üste binmiyor, seviye rozetleri başka binanın arkasında kalmıyor", "🏘️ Buildings in the village scene were rearranged: they no longer overlap and level badges are not hidden behind other buildings"]],
 "16.8": [["🤝 Lonca sekmesi açılınca lonca kartı ve sıralama hemen yüklenir (önce Arena’yı açmak gerekiyordu); başlıkta ↻ Yenile düğmesi", "🤝 Opening the Guild tab now loads the guild card and ranking right away (it used to need the Arena tab first); a ↻ Refresh button sits in the heading"]],
 "16.9": [["🧪 Açılış ekranında “Erken erişim · Test sunucusu” etiketi: oyun hâlâ geliştiriliyor", "🧪 The opening screen now shows an “Early access · Test server” badge: the game is still in development"]],
 "16.10": [["🧪 Ayarlar’ın en üstünde “Erken erişim · Test sunucusu” kartı: dokununca oyunun geliştirme aşamasında olduğunu ve nelerin değişebileceğini anlatır", "🧪 An “Early access · Test server” card at the top of Settings: tap it to read what may change while the game is in development"]],
 "16.11": [["🟢 Lonca üye listesinde son görülme: çevrim içi olanlar yeşil, diğerlerinde ne kadar önce oynadığı yazar", "🟢 Last seen in the guild member list: online members in green, others show how long ago they played"]],
 "16.12": [["🟢 Son görülme artık ayrı bir çevrim içi sinyalinden gelir: otomatik bulut kaydı kapalı olsa da oyun açıkken 5 dakikada bir yenilenir", "🟢 Last seen now comes from a separate online signal: refreshed every 5 minutes while the game is open, even with cloud auto-save off"]],
 "16.13": [["🏰 Açılıştan sonra krallık seçim ekranı: şimdilik Test sunucusu açık, Krallık 1 yakında. “Açılışta gösterme” kutusu ve Ayarlar’da Krallık seçimi düğmesi", "🏰 A realm selection screen after the opening: the Test server is open for now, Kingdom 1 is coming. A “Don’t show at start-up” box and a Choose realm button in Settings"]],
 "16.14": [["🎴 Ücretsiz komutan çağrısı artık günde bir değil 8 saatte bir; düğmede bir sonrakine canlı geri sayım (ör. Ücretsiz çağrı 05:42:10)", "🎴 The free commander call now comes every 8 hours instead of once a day; the button shows a live countdown to the next one (e.g. Free call in 05:42:10)"]],
 "16.15": [["🔭 “Ordunun tamamı” penceresinde keşif ekibi artık asker, eğitimde ve revirde sayılarına katılmıyor; kendi “Keşif” bölümünde gösteriliyor", "🔭 In the “Whole army” window the scout team no longer counts toward the soldier, training and wounded totals; it has its own “Scouting” section"]],
 "16.16": [["🔭 Keşif ekibi “Ordunun tamamı” penceresinin en üstünde, başlığın yanında gösteriliyor", "🔭 The scout team is now shown at the top of the “Whole army” window, next to the title"]],
 "16.17": [["📈 Profil’deki İlerleme ve Kaynak grafiklerine dokununca tam ekran detay penceresi açılıyor: saat ve değer eksenleri, parmakla gezilen imleç, başlangıç/şimdi/değişim/en düşük/en yüksek özeti; kaynak grafiğinde odun, taş, altın ayrı ayrı gerçek ölçeğinde", "📈 Tapping the Progress and Resource charts in Profile opens a full-screen detail view: time and value axes, a finger-driven cursor, start/now/change/lowest/highest summary; in the resource chart wood, stone and gold can be viewed one by one at real scale"]],
 "16.18": [["🔭 Keşif ekibi sayısı artık en üstteki kaynak çubuğunda, ordunun (⚔️) yanında; “Ordunun tamamı” penceresinde yine listedeki kendi Keşif bölümünde", "🔭 The scout team count now sits in the top resource bar next to the army (⚔️); in the “Whole army” window it is back in its own Scouting section of the list"]],
 "16.19": [["💬 Lonca sohbetinde artık yazı yazılmıyor: “Mesaj seç ve gönder” düğmesi selamlaşma, cevaplar, savaş, yardım, kaynak ve bağış, lonca başlıklarında 55 hazır mesaj açar; dokunduğun mesaj gider. Mesajlar herkese kendi dilinde görünür, eski serbest yazılar gösterilmez", "💬 Guild chat no longer allows typing: the “Pick a message to send” button opens 55 ready messages under greetings, replies, battle, help, resources and donations, and guild; the one you tap is sent. Messages appear in each player’s own language; old free-text messages are no longer shown"]],
 "16.20": [["🔥 Dalga hatası düzeltildi: sefer savaşa vardığında gönderilen birlik iki kez sayılıyor, düşman ekranda görünenin iki katı çıkıyordu; her yenilgiden sonra asker ekledikçe dalga da büyüyordu. Artık savaştaki düşman, Savaş sekmesinde gösterilenle aynı", "🔥 Wave bug fixed: when a march reached battle the troops sent were counted twice, so the enemy came out twice what the screen showed, and the wave grew every time you added troops. The enemy in battle now matches what the War tab shows"], ["⚔️ Düşman gücü hesabı vuruş ve savunma eğitimini artık savaşla aynı oranda sayar (eskiden fazla sayıyordu)", "⚔️ Enemy strength now counts attack and defence training at the same rate as the battle (it used to overcount)"]],
 "16.21": [["🪖 Kışla sınırına yakınken Ordu sekmesindeki eğitim düğmesi ve bedeli artık gerçekten eğitilecek asker kadarını gösterir (ör. ×100 seçip 30 yer varsa ×30 ve 30 askerin bedeli). Kışla doluysa düğmede “Kışla dolu” yazar. Kaynak zaten yalnız eğitilen asker kadar düşülüyordu", "🪖 Near the barracks cap, the train button and cost in the Army tab now show only the troops that will actually be trained (e.g. ×100 chosen with 30 free slots shows ×30 and the cost of 30). A full barracks shows “Barracks full”. Resources were already only deducted for the troops trained"]],
 "16.22": [["⏳ İş sırası kartında her satırın sağında küçük bir düğme var: boşta duran inşaatçı, araştırma, teçhizat, eğitim ya da sefer yeri varsa “Boşta” diye parlar, dokununca ilgili sekmeye götürür. Boş başlıklar da listede görünür", "⏳ The Work queue card now has a small button on each row: if a builder, research, equipment, training or march slot is idle it glows “Idle” and takes you to the right tab. Empty rows stay in the list too"]],
 "16.23": [["📦 Erzak sandıkları küçüldü: Erzak sandığı artık 10 dakikalık, Büyük erzak sandığı 30 dakikalık üretimin kadar kaynak verir (önce 30 dakika ve 2 saatti). Açınca çıkan mesaj da kaç dakikalık üretim eklendiğini yazar", "📦 Supply crates are smaller: a Supply crate now gives 10 minutes of your production and a Large supply crate 30 minutes (was 30 minutes and 2 hours). The message on opening now says how many minutes were added"]],
 "17.1": [["☁️ Bulut kaydı zaman aşımları azaldı: iPhone'da oyun arka plana alınınca yarım kalan otomatik kayıt artık “yazılamadı” sayılmıyor, oyuna dönünce kendiliğinden yeniden yazılıyor. Oyun açıkken bağlantı takılırsa bir kez tazelenip kayıt yeniden deneniyor; uyarı yalnız o da olmazsa çıkıyor", "☁️ Fewer cloud save timeouts: on iPhone, an auto-save cut short by sending the game to the background no longer counts as failed and is written again when you return. If the connection stalls while you play, it is refreshed once and the save retried; you are only warned if that fails too"]],
 "17.2": [["🕵️ Casus: hedef kartından altınla casus gönder (Gözcü kulesi gerekir). Dönen casus düşmanın taktiğini kesinleştirir ve o hedefe 1 saat içindeki ilk seferinde savaş gücünü +%5–10 artırır; yakalanabilir", "🕵️ Spies: send a spy for gold from the target card (needs a Watchtower). A returning spy reveals the enemy tactic for certain and gives +5–10% battle power to your first march on that target within 1 hour; spies can get caught"], ["🪤 Tuzaklar: Savunma sekmesinde kazık çukuru (süvariye), yağ kazanı (piyade ve mızrakçıya) ve taş mancınığı (okçu ve katapulta) yapılır. Baskında savaştan önce düşmanın bir kısmını durdurur; sığa Surlar seviyesiyle artar", "🪤 Traps: build spike pits (vs cavalry), boiling oil (vs infantry and spearmen) and stone throwers (vs archers and catapults) in the Defence tab. They stop part of a raid before the battle; room grows with the Walls"], ["👹 Lonca canavarı: her hafta loncaya bir canavar gelir. Günde 3 kez ordunla saldır, ortak can çubuğunu erit; eşiklerde herkese ödül gelir", "👹 Guild monster: a monster comes to the guild every week. Attack it with your army 3 times a day and wear down the shared health bar; every milestone rewards everyone"]],
 "17.3": [["📜 Destan seferleri: Savaş sekmesinin başında 4 hikâyeli bölüm (Kara Bataklık, Buzul Geçidi, Kül Dağları, Gölge Ormanı), her biri 5 durak. Her durağın sabit düşman dizilişi var; az kayıpla kazanırsan 3 yıldız. Yıldızlar altın, bilgi kitabı, mücevher ve seçmeli parça verir", "📜 Saga campaigns: 4 story chapters at the top of the War tab (Blackmire, Frost Pass, Ashen Peaks, Shadow Wood), 5 stages each. Every stage has a fixed enemy line-up; win with few losses for 3 stars. Stars give gold, knowledge books, gems and selectable shards"], ["⛓️ Esir ve fidye: yenilen lordların %30’u esir düşer. Zindan kartından 24 saat içinde fidye iste (altın + mücevher) ya da serbest bırak (lordlar yeniden güvenir, sıradaki anlaşma yarı fiyatına)", "⛓️ Prisoners and ransom: 30% of defeated lords are taken prisoner. From the Dungeon card, within 24 hours, demand a ransom (gold + gems) or set them free (the lords trust you again and your next pact costs half)"], ["🐫 Lonca kervanı: Lonca sekmesinden üyelere odun, taş, demir ve yemek gönder. Tüccar gerekir; yol vergisi %10’dan başlar, günlük sınır deponun %30’u", "🐫 Guild caravan: send wood, stone, iron and food to members from the Guild tab. Needs a Merchant; road tax starts at 10%, daily limit is 30% of your storage"]],
 "17.4": [["👑 Taht kalesi: İmparatorluk çağında her hafta komşu krallıklarla taht için yarış. Garnizonu dağıtan hafta sonuna kadar kral olur: savaş gücü +%5, kendine bir unvan (Vezir, Mareşal, Fatih, Mimar, Bilge) ve bir lonca üyesine de unvan verir", "👑 Throne Keep: from the Empire age, contend with neighbouring kingdoms for the throne every week. Whoever breaks the garrison is king until the week ends: +5% battle power, a title for themselves (Vizier, Marshal, Conqueror, Architect, Sage) and one to grant to a guild member"], ["🏆 Haftalık turnuva: Arena sekmesinde sen ve en güçlü 7 komşu krallıkla 8 kişilik eleme ağacı. Maçlar simülasyon, asker kaybetmezsin; şampiyona mücevher, kalıntı ve kupa", "🏆 Weekly tournament: an 8-way knockout bracket in the Arena tab with you and the 7 strongest neighbouring kingdoms. Matches are simulated, you lose no soldiers; the champion gets gems, relics and a trophy"], ["🚩 Lonca bölgesi: Lonca sekmesinden bayrak dik (7 gün). Dalgalanan her bayrak loncadaki herkesin kaynak toplama hızını +%3 artırır (en çok +%30)", "🚩 Guild territory: plant a banner from the Guild tab (7 days). Every banner flying gives everyone in the guild +3% gathering speed (up to +30%)"]],
 "17.5": [["🪄 Üstatları otomatik yerleştir: Üstat sekmesindeki yeni düğme, boşta bekleyen üstatları yuvası açık ve boş binalara tek dokunuşla dağıtır (önce kendi binasına, tam etkiyle). Çalışan üstatlar yerinde kalır; istersen yine elle değiştirebilirsin", "🪄 Auto-place masters: a new button on the Masters tab spreads idle masters across buildings with an open, empty slot in one tap (home building first, at full effect). Masters already at work stay put; you can still change them by hand"]],
 "17.6": [["🐎 Binekler: Lord sekmesinde her çağda yeni bir hayvan evcilleştir (savaş atı, ak kurt, boz ayı, dev kartal, kar mamutu). Yemekle besleyip Sv 10'a çıkar; lordun bindiği hayvan ganimet, güç, üretim ya da süre etkisi verir", "🐎 Mounts: tame a new animal in each age from the Lord tab (warhorse, white wolf, brown bear, giant eagle, snow mammoth). Feed it up to Lv 10; the mount your lord rides gives a loot, power, output or time bonus"], ["🏰 Kale görünümleri: köydeki ana kalenin görünümünü değiştir (Orman, Buz, Altın, Kara, Ejder kalesi). Her görünüm çağla, kupayla, krallıkla ya da mücevherle açılır ve küçük bir etki verir", "🏰 Castle looks: change how the castle in your village looks (Forest, Frost, Golden, Black, Dragon). Each look unlocks with an age, a trophy, the throne or gems and gives a small bonus"]],
 "17.7": [["🛠️ Genel denetim düzeltmeleri: Teçhizat sekmesindeki birlik düğmeleri ekrandan taşıp sayfayı yana kaydırıyordu; Düşük güç modunda köydeki baca dumanı siyah kare gibi görünüyordu; İngilizcede çağ adları, mevsim, vergi, revir, hazine, Valhalla ve lig satırı Türkçe kalıyordu", "🛠️ Audit fixes: the unit buttons in the Gear tab spilled off screen and scrolled the page sideways; chimney smoke in the village showed as black squares in Low power mode; age names, season, tax, infirmary, treasury, Valhalla and league texts stayed in Turkish in English"]],
 "17.8": [["⚖️ Harikalar ve rastgele olaylar yeni ekonomiye uyduruldu: harika bedeli artık üretimine bağlı (en ucuz harika Sv 1 = yaklaşık 10 dakikalık odun üretimi, depo sınırını geçmez); kervan, demirci, hasat, hazine haritası gibi olayların miktarları da üretiminle büyür", "⚖️ Wonders and random events now match the new economy: wonder costs follow your production (the cheapest wonder at Lv 1 ≈ 10 minutes of wood output, never above storage); caravan, blacksmith, harvest and treasure map events also scale with your output"]],
 "17.9": [["✏️ İsim değiştirmenin ilk bedeli artık 10 dakikalık altın gelirin kadar (en az 100 altın); sonraki değişiklikler yine İsim mührüyle", "✏️ Your first name change now costs 10 minutes of gold income (at least 100 gold); later changes still use a Name seal"]],
 "17.10": [["🐗 Av hayvanları artık seviyeyle güçleniyor: her seviye düşman gücüne %2 ekler, yüksek seviyeli hayvan daha kalabalık ve daha zor (Sv 33 ≈ Sv 1'in 1,6 katı); ödülü de seviyeyle büyür", "🐗 Hunting animals now grow stronger with level: each level adds 2% enemy power, so higher-level animals are bigger packs and harder (Lv 33 ≈ 1.6× Lv 1); rewards still grow with level"]],
 "17.11": [["🤝 Baştan başla artık loncadan da çıkarır: lonca katkıların, bayrağın, kervan ve sohbet kayıtların silinir, 24 saat bekleme olmadan yeni bir loncaya katılabilirsin. Kurucu ayrılırsa kuruculuk en yüksek skorlu üyeye geçer; üyesi kalmayan lonca silinir ve sıralamada boş loncalar görünmez", "🤝 Start over now also leaves your guild: your guild contributions, flag, caravan and chat entries are removed and you can join a new guild without the 24-hour wait. If the founder leaves, the top-scoring member becomes founder; a guild with no members left is deleted and empty guilds no longer show in the ranking"]],
 "17.12": [["⚓ Liman ve donanma: Şehir çağında Savaş sekmesinde liman kur, kadırga yap ve 8 korsan adasını yağmala. Her gemi asker taşır ve sefere +%2 güç katar; her ada günde bir kez yağmalanır, ganimet donanma dönünce gelir", "⚓ Harbour and fleet: from the City age, build a harbour on the War tab, launch galleys and raid 8 pirate isles. Each ship carries troops and adds +2% power to the raid; each island can be raided once a day and the spoils arrive when the fleet returns"], ["📜 Kraliyet fermanları: Lord sekmesinde her gün üç fermandan birini yayımla. 8 saat geçerli, her birinin bir kazancı ve bir bedeli var (ör. Seferberlik: güç +%10, üretim −%5)", "📜 Royal edicts: on the Lord tab, issue one of three edicts each day. Each lasts 8 hours and has a gain and a price (e.g. Mobilisation: power +10%, output −5%)"], ["🎯 Aranıyor: dalga 5'ten itibaren her hafta 5 haydut reisi. İzini sür, bulunca 3 saat içinde yakala, başlık parasını al; beşini de yakalayana 💎 15", "🎯 Wanted: from wave 5, five bandit chiefs every week. Track them down, capture them within 3 hours of finding the trail and collect the bounty; catch all five for 💎 15"]],
 "17.13": [["🏛️ Krallık müzesi: kazandığın savaşlarda tarihi eserler bulunur (günde en çok 3). Lord sekmesindeki müzede 5 koleksiyonu tamamla; her biri kalıcı bonus verir (ör. Roma: güç +%2, Kuzey: ganimet +%5). Tekrar bulunan eser kalıntıya döner", "🏛️ Royal museum: artefacts turn up after victories (at most 3 a day). Complete the 5 collections in the museum on the Lord tab; each gives a permanent bonus (e.g. Roman: power +2%, Norse: loot +5%). Duplicates become relics"], ["🗼 Sonsuz kule: dalga 8'den Savaş sekmesinde kat kat tırman. Kule savaşları alıştırmadır, asker ölmez; her yeni kat altın, her 5. kat mücevher, her 10. kat seçmeli parça verir. Pazartesi sıfırlanır, loncadaki sıralaman görünür", "🗼 Endless tower: from wave 8, climb floor by floor on the War tab. Tower battles are practice and no troops die; each new floor gives gold, every 5th gems and every 10th a selectable shard. Resets on Monday and shows your guild ranking"], ["⚗️ Simya atölyesi: Kasaba çağından Çanta sekmesinde kur. Şifa ve enerji iksiri, bereket tılsımı, savaş borusu, yağma haritası ve 1 saatlik hızlandırmayı kaynakla kendin demle; Sv 5'te ikinci kazan", "⚗️ Alchemy workshop: from the Town age, build it on the Bag tab. Brew healing and energy potions, charms of plenty, war horns, plunder maps and 1-hour speed-ups from resources; a second cauldron at Lv 5"]],
 "17.14": [["🌷 Köy süsleri: Binalar sekmesinin sonunda çiçek tarhı, fener, sancak direği, çeşme, heykel, bahçe, taş kemer ve anıt taşı. Her süs köy sahnesinde görünür ve mutluluğu kalıcı artırır (toplam en çok +14)", "🌷 Village decorations: at the end of the Buildings tab, a flower bed, lantern, banner pole, fountain, statue, garden, stone arch and memorial stone. Each one shows in the village scene and permanently raises happiness (up to +14 in total)"], ["🛤️ Kervan yolu: Kasaba çağından Savaş sekmesinde, her 2 saatte bir geçen yabancı kervana baskın yap ve yükünü al. Tüccar'dan gönderdiğin kervana muhafız verirsen +%20 altınla döner", "🛤️ Caravan road: from the Town age, raid the foreign caravan that passes every 2 hours on the War tab and take its cargo. Give your own caravan from the Merchant an escort and it returns with +20% gold"], ["⚔️ Lonca savaşı: Lonca sekmesinde haftalık puan yarışı. Kazandığın her savaş 20, her 5 düşman 1 puan; hafta sonunda ilk üç loncaya mücevher, puanı olan herkese altın kesesi", "⚔️ Guild war: a weekly points race on the Guild tab. Each battle you win is 20 points and every 5 enemies 1 point; at week end the top three guilds get gems and everyone with points a gold pouch"]],
 "17.15": [["❓ Günün sorusu: Görevler sekmesinde her gün komutan ve üstat biyografilerinden bir soru. Doğru cevap altın ve bilgi kitabı verir; 7 günlük seride 💎 10", "❓ Question of the day: each day on the Quests tab, a question drawn from commander and master biographies. A right answer gives gold and a knowledge book; 💎 10 for every 7-day streak"], ["🏇 Binek yarışı: Lord sekmesinde bineklerinle günde 3 yarış. Hız hayvana ve seviyesine bağlı, yemle +2 hız. Haftalık puanla mücevher ve Altın nal kupası", "🏇 Mount race: 3 races a day with your mounts on the Lord tab. Speed depends on the animal and its level; feed gives +2 speed. Weekly points earn gems and the Golden Horseshoe"], ["🌙 Gece ve gündüz: yerel saatle 21:00–06:00 gece. Gece saldırılarında ganimet +%25 ama güç −%8, krallığa gelen baskınlar %15 kalabalık. Köy kararır, pencerelerde ışık yanar", "🌙 Night and day: night is 21:00–06:00 local time. Night attacks get +25% loot but −8% power, and raids on your kingdom are 15% larger. The village darkens and windows light up"]],
 "17.16": [["🧭 Yeni sistemler oyuna bağlandı: bu akşam gelen bütün kartların başlığında ⓘ bilgi düğmesi var, Kılavuz'da yeni \"Seferler ve etkinlikler\" bölümü açıldı. \"Sıradaki hedef\" satırı, yapılacak inşaat yokken hazır bekleyen işleri (ferman, günün sorusu, bulunan haydut, geçen kervan, kule, binek yarışı…) gösterir", "🧭 New systems are now wired in: every card added this evening has an ⓘ info button, and the Guide has a new \"Expeditions and events\" chapter. When no build is waiting, the \"Next goal\" line points to ready activities (edict, question of the day, a tracked bandit, a passing caravan, the tower, mount races…)"], ["🏅 6 yeni görev zinciri (korsan adası, haydut, kule, destan yıldızı, müze, köy süsü) ve 12 yeni başarım", "🏅 6 new quest chains (pirate isles, bandits, tower, saga stars, museum, decorations) and 12 new achievements"]],
 "17.17": [["🧹 Küçük düzeltmeler: rehber notu artık sekme düğmelerinin üstünü örtmüyor; \"Tücar\" yazımı \"Tüccar\" olarak düzeltildi", "🧹 Small fixes: the guide note no longer covers the tab buttons; a Turkish spelling fix (\"Tüccar\")"]]
};
function kkSurumListe() {
  const L = [];
  Object.keys(KK_YENI).forEach(function (v) { L.push([String(v), KK_YENI[v]]); });
  Object.keys(KK_YENI_EK).forEach(function (v) { L.push([v, KK_YENI_EK[v]]); });
  L.sort(function (a, b) { const x = a[0].split('.').map(Number), y = b[0].split('.').map(Number); return (y[0] - x[0]) || ((y[1] || 0) - (x[1] || 0)); });
  return L;
}
function kkSurumAd() { const L = kkSurumListe(); return L.length ? L[0][0] : String(typeof KK_SURUM !== 'undefined' ? KK_SURUM : ''); }
function kkSurumNotlari() {
  const L = kkSurumListe();
  const h = '<p class="eff" style="margin:0 0 8px">' + kkL('Şu anki sürüm: <b>' + kkSurumAd() + '</b>. Tam sayılı sürümlerde (ör. 13) kayıt sıfırlama seçeneği sunuldu; ara sürümler (ör. 13.2) kaydını etkilemez.', 'Current version: <b>' + kkSurumAd() + '</b>. Whole versions (e.g. 13) offered a save reset; point versions (e.g. 13.2) keep your save.') + '</p>' +
    L.map(function (x) { return '<div class="ksn"><b>' + kkL('Sürüm ', 'Version ') + x[0] + (x[0].indexOf('.') < 0 ? ' <small>' + kkL('· kayıt sürümü', '· save version') + '</small>' : '') + '</b><ul>' + x[1].map(function (y) { return '<li>' + kkEsc(kkL(y[0], y[1])) + '</li>'; }).join('') + '</ul></div>'; }).join('');
  kkMAc('📋 ' + kkL('Sürüm notları', 'Release notes'), h, function () { });
}
function kkSurumDugme() {
  const r = $('rst'); if (!r || $('kLog')) return;
  r.insertAdjacentHTML('beforebegin', '<div class="btns" style="justify-content:center;margin:10px 0 8px"><button class="sm g" id="kLog">📋 ' + kkL('Sürüm notları', 'Release notes') + ' · v' + kkSurumAd() + '</button></div>');
  $('kLog').addEventListener('click', kkSurumNotlari);
  const st = document.createElement('style'); st.textContent = '.ksn{border-top:1px solid var(--line);padding:8px 0 4px}.ksn:first-of-type{border-top:0}.ksn b small{color:var(--mute);font-weight:600}.ksn ul{margin:4px 0 0;padding-left:18px;font-size:13.5px;line-height:1.45}';
  document.head.appendChild(st);
}
function kkSifirUyari() {
  if ($('kkSifM')) return;
  const eski = (window._kkSifir && window._kkSifir.eski) || 0, L = [];
  Object.keys(KK_YENI).map(Number).sort(function (a, b) { return a - b; }).forEach(function (v) { if (v > eski) KK_YENI[v].forEach(function (x) { L.push(x); }); });
  let yedek = null; try { yedek = localStorage.getItem(KEY + '-yedek'); } catch (e) { }
  const m = document.createElement('div'); m.id = 'kkSifM';
  m.innerHTML = '<div class="kksk"><img src="kucuk-krallik/cag/cag1.webp" alt=""><div class="kksi"><small>' + kkL('Güncelleme', 'Update') + '</small><h2>' + kkL('Oyun geliştirildi', 'The game has been improved') + '</h2>' +
    (L.length ? '<ul class="kksl">' + L.map(function (x) { return '<li>' + kkEsc(kkL(x[0], x[1])) + '</li>'; }).join('') + '</ul>' : '') +
    '<p>' + kkL('Yeni dengeyle sıfırdan başlamanı öneririz. İstersen eski kaydınla da devam edebilirsin; ilerlemen korunur ama bazı değerler yeni dengeye göre fazla güçlü kalabilir.', 'We suggest starting fresh with the new balance. You can also continue with your old save; your progress is kept but some values may stay too strong for the new balance.') + '</p>' +
    '<div class="kksbs"><button type="button" class="kksb" data-s="yeni">' + kkL('Sıfırdan başla', 'Start fresh') + '</button>' + (yedek ? '<button type="button" class="kksb ikinci" data-s="devam">' + kkL('Mevcut kayıtla devam', 'Continue my save') + '</button>' : '') + '</div>' +
    '<p class="kksn"><a href="#" data-s="kvz">📖 ' + kkL('Yeni sistemleri kılavuzda oku', 'Read about the new systems in the guide') + '</a> · ' + kkL('Ayarların korundu.', 'Your settings were kept.') + '</p></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click', function (e) {
    const b = e.target.closest('[data-s]'); if (!b) return; e.preventDefault();
    if (b.dataset.s === 'yeni') { m.remove(); }
    else if (b.dataset.s === 'kvz') { // kılavuz kapanınca seçim ekranı geri gelsin
      m.style.display = 'none'; try { kvzAc('yeni'); } catch (x) { }
      const bekle = function () { const k = $('kvM'); if (k && !k.classList.contains('hide')) return setTimeout(bekle, 300); m.style.display = ''; }; setTimeout(bekle, 400);
    }
    else if (b.dataset.s === 'devam') {
      try { const j = JSON.parse(localStorage.getItem(KEY + '-yedek')); j.surum = KK_SURUM; window._kkSaveDur = 1; localStorage.setItem(KEY, JSON.stringify(j)); sessionStorage.setItem('kkAcilis', '1'); } catch (x) { window._kkSaveDur = 0; toast(kkL('Eski kayıt açılamadı', 'Could not open the old save')); return; }
      location.reload();
    }
  });
}
function haberInit() {
  try { kkSurumDugme(); } catch (e) { }
  if (window._kkSifir) { const bekle = function () { if ($('acilis')) return setTimeout(bekle, 300); kkSifirUyari(); }; setTimeout(bekle, 300); }
  // yeni çağların kalıcı bonusları (cag.js cagCarp) lonca çarpanı kancasına eklenir: üretim (kkCarp) ve savaş gücü (kkIcGuc) buradan geçer
  if (typeof cagCarp === 'function' && typeof lncCarp === 'function' && !lncCarp._cag) { const o = lncCarp; lncCarp = function (r) { return o.apply(this, arguments) * cagCarp(r); }; lncCarp._cag = 1; }
  const st = document.createElement('style');
  st.textContent =
    '#kkSifM{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(10,7,3,.85)}#kkSifM .kksk{width:min(440px,100%);border-radius:20px;overflow:hidden;background:#241c14;color:#f6ead0;box-shadow:0 0 0 2px #c9a145,0 0 60px rgba(233,190,70,.4)}#kkSifM img{display:block;width:100%;aspect-ratio:1.9/1;object-fit:cover}#kkSifM .kksi{padding:16px 20px 20px;text-align:center}#kkSifM small{letter-spacing:3px;text-transform:uppercase;color:#e3c46f;font-weight:800;font-size:12px}#kkSifM h2{all:unset;display:block;font-family:Cinzel,serif;font-size:24px;font-weight:700;color:#f3dc95;margin:6px 0}#kkSifM p{margin:6px 0;font-size:15px;line-height:1.45}#kkSifM .kksn{font-size:12.5px;color:#c4b396}#kkSifM .kksb{all:unset;cursor:pointer;margin-top:12px;display:inline-block;padding:10px 34px;border-radius:12px;background:linear-gradient(180deg,#f0d78a,#c9a145);color:#2a2016;font-weight:800;font-size:16px}#kkSifM .kksk{max-height:calc(100vh - 36px);overflow:auto}#kkSifM .kksl{text-align:left;margin:8px 0;padding:10px 12px 10px 14px;list-style:none;display:grid;gap:6px;font-size:13.5px;line-height:1.35;background:rgba(255,255,255,.05);border-radius:12px}#kkSifM .kksbs{display:flex;flex-direction:column;gap:8px;align-items:center;margin-top:4px}#kkSifM .kksbs .kksb{margin-top:0}#kkSifM .kksb.ikinci{background:none;box-shadow:inset 0 0 0 2px #c9a145;color:#f3dc95;font-size:14.5px;padding:8px 22px}#kkSifM .kksn a{color:#e3c46f}' +
    // sabit haber şeridi: kaydırınca en üstte, sekmeler hemen altında
    'html.hbSabit #haberv{position:sticky;top:0;z-index:61}html.hbSabit #haberv.yap{background:color-mix(in srgb,var(--card) 88%,var(--bg));box-shadow:0 -10px 0 14px var(--bg)}html.hbSabit #tabs{top:var(--hbH,38px)}' +
    '#cagM{position:fixed;inset:0;z-index:280;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,7,3,.78);animation:cagG .4s ease-out}#cagM.hide{display:none}' +
    '@keyframes cagG{from{opacity:0}to{opacity:1}}.cagk{position:relative;width:min(420px,100%);border-radius:20px;overflow:hidden;background:#241c14;color:#f6ead0;box-shadow:0 0 0 2px #c9a145,0 0 60px rgba(233,190,70,.45);animation:cagB .6s cubic-bezier(.2,1.4,.4,1)}@keyframes cagB{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}' +
    '.cagk>img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;filter:brightness(.8)}.cagi{padding:14px 18px 18px;text-align:center}.cagi small{letter-spacing:3px;text-transform:uppercase;color:#e3c46f;font-weight:800;font-size:12px}' +
    '#cagM .cagi h2{all:unset;display:block;margin:4px 0 12px;filter:none;opacity:1;font-family:Cinzel,Georgia,serif;font-size:30px;letter-spacing:2px;color:#f3d58a;text-shadow:0 2px 12px rgba(233,190,70,.5)}.cagi ul{list-style:none;padding:0;margin:0 0 14px;display:grid;gap:6px;font-size:14.5px}.cagi li{background:rgba(255,255,255,.07);border-radius:10px;padding:7px 10px}' +
    '#cagM .cagi button{box-shadow:0 3px 0 #7a5a18;text-shadow:none;min-height:46px;padding:0 34px;border-radius:12px;border:0;background:linear-gradient(#e3c46f,#b98a2a);color:#2a1a06;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer}' +
    '.cagk>i{position:absolute;top:-10px;width:7px;height:12px;border-radius:2px;opacity:0;animation:cagK 2.6s ease-in forwards;z-index:2}@keyframes cagK{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(420px) rotate(540deg)}}' +
    '@media (prefers-reduced-motion:reduce){.cagk,#cagM,.cagk>i{animation:none}.cagk>i{display:none}}' +
    '#haberv{display:flex;align-items:center;gap:8px;margin:-4px 2px 8px;height:30px;border-radius:10px;background:color-mix(in srgb,var(--card) 80%,transparent);border:1px solid var(--line);overflow:hidden}#haberv.hide{display:none}' +
    '#haberv .hbe{flex:none;align-self:stretch;display:flex;align-items:center;padding:0 8px;background:#a8332a;color:#fff;font:800 10.5px Nunito,system-ui,sans-serif;letter-spacing:1px}' +
    '#haberv .hbk{flex:1;min-width:0;overflow:hidden;position:relative;height:100%}#haberv .hbs{position:absolute;left:0;top:0;height:100%;display:flex;align-items:center;gap:6px;white-space:nowrap;border:0;background:none;padding:0;margin:0;min-height:0;box-shadow:none;color:var(--ink);font:600 13px Nunito,system-ui,sans-serif;text-transform:none;letter-spacing:0;transform:translateX(100vw);cursor:default}' +
    '#haberv .hbs.git{cursor:pointer;text-decoration:underline dotted 1px;text-underline-offset:3px}#haberv .hbs.ak{animation:hbAk linear forwards}@keyframes hbAk{from{transform:translateX(min(100vw,720px))}to{transform:translateX(-100%)}}#haberv .hbi{font-size:14px}' +
    '@media (prefers-reduced-motion:reduce){#haberv .hbs.ak{animation:none;transform:none}}';
  document.head.appendChild(st);
  // krallığın gerçek olayları: posta kutusuna düşen her bildirim şeritte de görünür
  if (typeof postaEkle === 'function' && !postaEkle._hb) { const e = postaEkle; postaEkle = function (tur, baslik) { const r = e.apply(this, arguments); try { haberEkle(r && r.ik, String(baslik || '').replace(/^[^\wÇĞİÖŞÜçğıöşü]+\s*/, ''), 'posta', true); } catch (er) { } return r; }; postaEkle._hb = 1; }
  // Ayarlar: aç / kapat
  const body = document.querySelector('#ayarModal .amodal-body');
  if (body && !$('hbKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'hbKart';
    a.innerHTML = '<div class="kch" style="justify-content:space-between"><span>📰 ' + kkL('Haber şeridi', 'News ticker') + ' <small style="color:var(--mute)">' + kkL('köy resminin üstünde', 'above the village picture') + '</small></span><span class="btns"><button class="sm" type="button" id="hbAyar"></button></span></div>' +
      '<div class="kch" style="justify-content:space-between;margin-top:6px"><span>📌 ' + kkL('Kaydırınca üstte sabit kalsın', 'Stay pinned on top while scrolling') + '</span><span class="btns"><button class="sm" type="button" id="hbSabit"></button></span></div>';
    const dp = $('dpKart'); if (dp) dp.after(a); else body.appendChild(a);
    $('hbSabit').addEventListener('click', function () { kAyar.haberSabitYok = !kAyar.haberSabitYok; try { kSak(); } catch (e) { } haberGorunum(); });
    $('hbAyar').addEventListener('click', function () { kAyar.haberYok = !kAyar.haberYok; try { kSak(); } catch (e) { } haberGorunum(); if (!kAyar.haberYok) haberGoster(); });
  }
  haberKur();
  setTimeout(function () { try { haberGoster(); } catch (e) { } }, 3000);
  setInterval(function () { try { cagKontrol(); if (Date.now() - _hbSon > 60000 || (_hbKuyruk.length && Date.now() - _hbSon > 15000)) haberGoster(); } catch (e) { } }, 2000);
}

/* 16.10: Ayarlar'ın en üstünde “Erken erişim · Test sunucusu” kartı; dokununca açıklama açılır. */
function eeKart() {
  const body = document.querySelector('#ayarModal .amodal-body'); if (!body || $('eeKart')) return !!$('eeKart');
  const m = [
    ['⚖️', kkL('Kurallar, denge, süreler ve ödüller haber verilmeden değişebilir.', 'Rules, balance, timers and rewards may change without notice.')],
    ['♻️', kkL('Köklü değişikliklerde ilerlemen kısmen ya da tamamen sıfırlanabilir. Böyle olursa açılışta bilgi verilir ve eski kaydın cihazında yedeklenir.', 'Major changes may reset your progress in part or in full. If that happens you are told at start-up and your old save is backed up on your device.')],
    ['🐞', kkL('Hatalar, eksik çeviriler ve yarım kalmış bölümler olabilir.', 'Expect bugs, missing translations and unfinished parts.')],
    ['☁️', kkL('Hesabınla giriş yapıp ilerlemeni buluta yedeklemen önerilir.', 'Signing in and backing up your progress to the cloud is recommended.')],
    ['🏆', kkL('Sıralamalar ve loncalar da deneme amaçlıdır; sıfırlanabilir.', 'Rankings and guilds are also for testing and may be reset.')],
    ['🏰', kkL('Oyun resmen çıktığında yeni sunucular açılacak. Test sunucusundaki ilerlemenin oraya taşınıp taşınmayacağı henüz kararlaştırılmadı.', 'New servers will open at the official launch. Whether progress from the test server carries over has not been decided yet.')],
    ['✉️', kkL('Bir sorun görürsen ya da önerin varsa bu penceredeki oyun günlüğünü indirip gönderebilirsin; çok yardımcı olur.', 'If you spot a problem or have a suggestion, download the game log in this window and send it over; it helps a lot.')]
  ];
  const a = document.createElement('article'); a.className = 'card'; a.id = 'eeKart';
  a.innerHTML = '<details><summary><span class="eeb">🧪 ' + kkL('Erken erişim', 'Early access') + '</span><span class="eet">' + kkL('Test sunucusu', 'Test server') + (typeof KK_SURUM !== 'undefined' ? ' · ' + kkL('sürüm ', 'version ') + KK_SURUM : '') + '</span><i>›</i></summary>' +
    '<p class="eff" style="margin:10px 0 8px">' + kkL('Küçük Krallık hâlâ geliştirilme aşamasında ve şu an bir test sunucusunda oynuyorsun. Oyunu erkenden denediğin için teşekkürler. Bilmen gerekenler:', 'Little Kingdom is still in development and you are playing on a test server. Thank you for trying it early. What you should know:') + '</p>' +
    '<ul class="eel">' + m.map(function (x) { return '<li><span>' + x[0] + '</span>' + kkEsc(x[1]) + '</li>'; }).join('') + '</ul></details>' +
    '<div class="kch" style="justify-content:space-between;margin-top:10px"><span>🏰 ' + kkL('Krallık', 'Realm') + ' <small>' + kkL('Test sunucusu', 'Test server') + '</small></span><span class="btns"><button class="sm" type="button" id="krlSecB">' + kkL('Değiştir', 'Change') + '</button></span></div>' +
    '<div class="kch" style="justify-content:space-between;margin-top:6px"><span>' + kkL('Açılışta krallık seçimini göster', 'Show realm selection at start-up') + '</span><span class="btns"><button class="sm" type="button" id="krlGosB"></button></span></div>';
  a.addEventListener('click', function (e) { const b = e.target.closest('#krlSecB,#krlGosB'); if (!b) return; if (b.id === 'krlSecB') { if (typeof kkKrlAc === 'function') kkKrlAc(); } else { if (typeof kkKrlYokYaz === 'function') kkKrlYokYaz(!kkKrlYok()); kkKrlAyarYaz(); } });
  setTimeout(kkKrlAyarYaz, 0);
  body.insertBefore(a, body.firstChild);
  const st = document.createElement('style');
  st.textContent = '#eeKart{border-color:var(--acc2,var(--acc));margin-bottom:12px}#eeKart summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none}#eeKart summary::-webkit-details-marker{display:none}#eeKart .eeb{font-weight:800;letter-spacing:.04em;text-transform:uppercase;font-size:13.5px;color:var(--acc2,var(--acc))}#eeKart .eet{flex:1;min-width:0;color:var(--mute);font-size:13px}#eeKart summary i{font-style:normal;font-size:18px;color:var(--mute);transition:transform .2s}#eeKart details[open] summary i{transform:rotate(90deg)}.eel{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}.eel li{display:flex;gap:8px;font-size:14px;line-height:1.4}.eel li span{flex:none;width:20px;text-align:center}';
  document.head.appendChild(st); return true;
}
function kkKrlAyarYaz() { const b = $('krlGosB'); if (!b || typeof kkKrlYok !== 'function') return; const ac = !kkKrlYok(); b.textContent = ac ? kkL('Açık', 'On') : kkL('Kapalı', 'Off'); b.classList.toggle('g', !ac); }
(function () { let n = 0; const d = function () { try { if (eeKart()) return; } catch (e) { } if (++n < 40) setTimeout(d, 500); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', d); else setTimeout(d, 0); })();
