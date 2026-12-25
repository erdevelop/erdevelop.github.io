/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.158: Harita hedef kartlarında ⓘ bilgi düğmesi
   - Erdal: "saray yazısının yanına i butonu koyalım, detaylı kural ve bilgileri yeni pencerede versin; bu tarz tüm durumlar için".
   - Dünya haritasında alttaki seçili hedef kartının başlığının (h3) sonuna ⓘ düğmesi eklenir. Basınca kkMAc penceresinde o hedefin
     ayrıntılı kuralları açılır (saray, oyuncu kalesi, lonca üyesi, bölge, lord, kuşatma, dalga, komşu krallık, hayvan, kamp, ejder,
     kaynak/kafile, gezici olay, yürüyen ordu, boş karo, kendi kalen). Kart kısa kalır; uzun açıklamalar pencereye taşındı.
   - Kart lonca bölgesindeyse (🚩 satırı) pencereye lonca bölgesi kuralları da eklenir.
   - Alttaki yuvarlak Geri düğmesi kartın son satırını örtmesin diye kartın altına Geri'nin boyunda boşluk bırakılır (CSS).
   Yalnızca renderKBig ve w2Card'ı sarar; öteki dosyalara dokunmaz. Saray ayrıntısı saray.js içindeki kkSarayBilgi'den gelir. */
(function () {
  function li(a, b) { return '<li>' + kkL(a, b) + '</li>'; }
  function bas(a, b) { return '<h4>' + kkL(a, b) + '</h4>'; }
  function p(a, b) { return '<p class="eff" style="margin:0 0 8px">' + kkL(a, b) + '</p>'; }
  function f(x) { try { return fmt(x); } catch (e) { return String(x); } }
  function secili() { try { wEnsure(); return wEnts().find(wSelIs) || null; } catch (e) { return null; } }

  /* saldırılabilir hedeflerde ortak savaş kuralları */
  function savas(sefer) {
    let h = bas('Savaş ipuçları', 'Battle tips') + '<ul>' +
      li('Kartın altındaki renkli kutu, seçtiğin orduyla tahmini sonucu gösterir: <b>kolay</b>, <b>kazanırsın</b>, <b>zorlu</b>, <b>güçlü</b>.', 'The coloured box on the card estimates the result with the army you picked: <b>easy</b>, <b>you win</b>, <b>tough</b>, <b>strong</b>.') +
      li('Taktikler taş-kâğıt-makas gibidir: 🛡️ Kalkan duvarı → 🏹 Ok yağmurunu, 🏹 Ok yağmuru → 🐎 Kanat saldırısını, 🐎 Kanat saldırısı → 🛡️ Kalkan duvarını yener. Yenen taraf güç +%20, yenilen −%15. Düşmanın taktiğini Gözcü kulesi gösterir (Sv 10 “muhtemelen”, Sv 25 kesin).', 'Tactics work like rock-paper-scissors: 🛡️ Shield wall beats 🏹 Arrow storm, 🏹 Arrow storm beats 🐎 Flank attack, 🐎 Flank attack beats 🛡️ Shield wall. The winner gets +20% power, the loser −15%. The Watchtower reveals the enemy tactic (Lv 10 “probably”, Lv 25 certain).') +
      li('🕵️ Casus (Gözcü kulesi gerekir) düşmanın taktiğini kesin gösterir ve 1 saat o hedefe ilk seferde güç +%5–10 verir. Yakalanma olasılığı %30 − kule seviyesi (en az %5).', '🕵️ A spy (needs a Watchtower) reveals the enemy tactic for sure and gives +5–10% power on your first march there within 1 hour. Capture chance is 30% − tower level (at least 5%).') +
      li('Kahraman ve ordu birliği seçmek savaş gücünü artırır. Ölen askerlerin bir kısmı yaralı olarak revire gider.', 'Choosing a hero and an army squad raises battle power. Some fallen soldiers go to the infirmary wounded.');
    if (sefer !== false) h += li('Aynı anda en fazla ' + (typeof sefMax === 'function' ? sefMax() : 3) + ' sefer olabilir; doluysa ➕ Sıraya ile ekle, yer açılınca ordu kendiliğinden çıkar.', 'At most ' + (typeof sefMax === 'function' ? sefMax() : 3) + ' marches at once; when full, use ➕ Queue and the army leaves by itself when a slot opens.');
    return h + '</ul>';
  }
  function bolge() {
    return bas('🚩 Lonca bölgesi', '🚩 Guild territory') + '<ul>' +
      li('Bayrak dikilen her lonca kalesi çevresinde 8 karoluk toprak açar; loncanın bütün toprakları birleşir. İki lonca çakışırsa karo en yakın bayrağa düşer.', 'Every guild castle with a flag claims 8 tiles around it; a guild’s lands join together. Where two guilds overlap, a tile goes to the nearest flag.') +
      li('Kendi loncanın bölgesindeki kaynak alanlarında toplama hızı bayrak başına +%3 (en çok +%30). Başka loncanın bölgesinde bu bonus işlemez.', 'In your own guild’s territory gathering is +3% per flag (up to +30%). The bonus does not apply in another guild’s land.') +
      li('Kalesi kendi loncasının bölgesinde olan üye, baskınlarda savunma +%10 alır.', 'A member whose castle is in their own guild’s territory gets +10% defence in raids.') + '</ul>';
  }

  function icerik() {
    const k = window.selKind, e = secili();
    if (k === 'saray') return { t: '👑 ' + kkL('Saray', 'Palace'), h: typeof window.kkSarayBilgi === 'function' ? window.kkSarayBilgi() : '' };
    if (k === 'oyn') return {
      t: '🏰 ' + kkL('Oyuncu kalesi', 'Player castle'),
      h: p('Bu, gerçek bir oyuncunun kalesi. Haritadaki yeri ortak dünya haritasındaki gerçek yeridir; yeşil nokta son 15 dakikada oyunda olduğunu gösterir.', 'This is a real player’s castle, at its real place on the shared world map; a green dot means they played in the last 15 minutes.') +
        bas('⚔️ Dostça düello', '⚔️ Friendly duel') + '<ul>' + li('Bir simülasyondur: kimse asker ya da kaynak kaybetmez. Kazanırsan kupa ve biraz altın alırsın.', 'It is a simulation: nobody loses soldiers or resources. Win and you gain trophies and a little gold.') + '</ul>' +
        bas('⚔️ Gerçek saldırı', '⚔️ Real attack') + '<ul>' +
        li('Ana bina Sv 10 gerekir. Her saldırı 8 enerji; günde en çok 5 saldırı, aynı oyuncuya günde 1.', 'Needs Town hall Lv 10. Each attack costs 8 energy; at most 5 a day, and 1 a day against the same player.') +
        li('Kayıplar gerçektir. Kazanırsan depodaki kaynağın %25 − sur seviyesi × 4’ünü (en az %5) yağmalarsın.', 'Losses are real. Win and you plunder 25% − wall level × 4 (at least 5%) of their stored resources.') +
        li('Korunan oyuncular: Ana binası Sv 10 altında olan, ilk 3 gününde olan, ya da kalkanı açık olan (Barış kalkanı, Koruma kubbesi). Günlük saldırı sınırı yoktur.', 'Protected players: Town hall below Lv 10, in their first 3 days, or with an active shield (Peace shield, Warding dome). There is no daily attack limit.') +
        li('Saldırmak kendi Barış kalkanını ve yeni oyuncu korumanı bitirir.', 'Attacking ends your own Peace shield and new-player protection.') +
        li('Saldırıya uğramak kalkan vermez; yenildiyse 6 saat ↩️ Misilleme hakkı olur. Misilleme kalkanı yok sayar.', 'Being attacked gives no shield; if they lost, they get 6 hours to ↩️ Retaliate. Retaliation ignores shields.') + '</ul>' +
        bas('🕵️ Casus', '🕵️ Spy') + '<ul>' + li('Gözcü kulesi gerekir, bedeli altın, yolu seferin yarısı kadar sürer. Dönünce ordu, sur, kule, kaynak, tahmini yağma ve kalkanı getirir; 1 saat ilk saldırına güç +%5–10. Yakalanırsa hedefe haber gider.', 'Needs a Watchtower, costs gold, travels half as long as a march. It brings back army, wall, tower, resources, estimated plunder and shield; +5–10% power on your first attack within 1 hour. If caught, the target is told.') + '</ul>'
    };
    if (k === 'uye') return {
      t: '🛡️ ' + kkL('Lonca arkadaşının kalesi', 'Guildmate’s castle'),
      h: '<ul>' + li('Lonca arkadaşlarının kaleleri haritada lonca sancağıyla görünür.', 'Guildmates’ castles appear on the map with the guild banner.') +
        li('🛡️ Takviye: en az 10 askerini 8 saat onun kalesinde nöbete gönderirsin. Bu sürede askerler senin evinde değildir, sonra kendiliğinden döner.', '🛡️ Reinforce: send at least 10 soldiers to guard their castle for 8 hours. They are away from your home meanwhile, then return by themselves.') +
        li('Gelen takviye baskınlarda savunma gücüne eklenir (en çok +%50).', 'Incoming reinforcements add to defence in raids (up to +50%).') + '</ul>'
    };
    if (k === 'gez') return {
      t: kkL('Gezici olay', 'Roaming event'),
      h: p('Haritada birkaç saatliğine beliren olaylar. Komşu krallıkların orduları da yola çıkar; önce ulaşan alır.', 'Events that appear on the map for a few hours. Neighbouring kingdoms send troops too; whoever arrives first takes it.') +
        '<ul>' + li('☄️ <b>Kayan yıldız</b>: herhangi bir ordu yeter; mücevher ve yıldız taşı verir.', '☄️ <b>Falling star</b>: any troop will do; gives gems and a star stone.') +
        li('🐪 <b>Kayıp kervan</b>: haydutlar korur, savaşılır; bol kaynak ve altın.', '🐪 <b>Lost caravan</b>: guarded by bandits, you must fight; lots of resources and gold.') +
        li('🏕️ <b>Göçebe tüccar</b>: en az 20 askerle eşlik et; tüccar çantana nadir bir eşya bırakır.', '🏕️ <b>Nomad trader</b>: escort with at least 20 soldiers; the trader leaves a rare item in your bag.') +
        li('Kartta komşunun ne zaman varacağı yazar; ondan önce varmalısın.', 'The card shows when the neighbour will arrive; you must get there first.') + '</ul>'
    };
    if (k === 'av') return {
      t: '🗺️ ' + kkL('Harita avı', 'Map hunt'),
      h: '<ul>' + li('Etkinlik sürerken kalenin çevresinde belirir: 4 saatte bir ' + AV_ADET + ' yeni, haritada en çok ' + AV_EN + ' tane.', 'They appear around your castle during the event: ' + AV_ADET + ' new ones every 4 hours, at most ' + AV_EN + ' on the map.') +
        li('🐎 Ulak ordu değildir: asker ve sefer yeri gerekmez. Aynı anda ' + AV_ULAK + ' ulak yola çıkabilir.', '🐎 A courier is not an army: no soldiers or march slot needed. ' + AV_ULAK + ' couriers can be out at once.') +
        li('Topladıkların birikir; ödüller 📅 Etkinlikler penceresinden alınır.', 'What you collect adds up; claim rewards in the 📅 Events window.') + '</ul>'
    };
    if (k === 'sefer') return {
      t: '🥾 ' + kkL('Yürüyen ordu', 'Marching army'),
      h: '<ul>' + li('🥾 %25 / %50 hızlandırma, ordunun o yoldaki <b>kalan</b> süresini kısaltır. Üst üste kullanılabilir.', '🥾 25% / 50% speed-ups cut the <b>remaining</b> time on that leg. They stack.') +
        li('Gidişte kullanılırsa yalnız gidiş kısalır; dönüş için ayrıca kullanabilirsin. Kaynak toplarken (⛏️) kullanılmaz.', 'Used on the way out it only shortens the outward leg; use another on the way home. Not usable while gathering (⛏️).') +
        li('Hızlandırmalar Dükkan’dan, etkinliklerden, haydut kampı, kurt ve lord ganimetinden gelir.', 'Speed-ups come from the Shop, events, bandit camps, wolves and lord loot.') +
        li('Geri çağrılan ordu hemen eve döner; dönüşü de hızlandırabilirsin.', 'A recalled army heads straight home; you can speed up the way back too.') + '</ul>'
    };
    if (k === 'tile') return {
      t: '📍 ' + kkL('Karo', 'Tile'),
      h: '<ul>' + li('Boş bir karoya dokununca arazisi, kalene uzaklığı ve yol süresi görünür.', 'Tap an empty tile to see its terrain, distance from your castle and travel time.') +
        li('⭐ ile yer imi eklersin (en çok 20); 🔍 aramasından koordinata gidebilirsin.', 'Add a bookmark with ⭐ (up to 20); use 🔍 search to jump to coordinates.') +
        li('Yol süresi mesafeyle artar; uzak hedeflere sefer daha uzun sürer.', 'Travel time grows with distance; far targets take longer.') + '</ul>'
    };
    if (!e) return null;
    if (e.k === 'me') return {
      t: '🏰 ' + kkL('Senin kalen', 'Your castle'),
      h: '<ul>' + li('Bütün seferler buradan çıkar ve buraya döner.', 'All marches leave from here and come back here.') +
        li('Aynı anda en fazla ' + (typeof sefMax === 'function' ? sefMax() : 3) + ' sefer olabilir (Lejyon araştırmasıyla artar).', 'At most ' + (typeof sefMax === 'function' ? sefMax() : 3) + ' marches at once (more with the Legion research).') +
        li('Yürüyen ordunun yanındaki 🥾 ile hızlandırır, ↩️ ile geri çağırırsın.', 'Use 🥾 next to a marching army to speed it up, ↩️ to recall it.') +
        li('Karttaki düğmeler: 🏘️ Şehir, 🛡️ Kalkan (Barış kalkanı ya da Koruma kubbesi seç), 🎨 Görünüm (sahip olduğun kale görünümlerinden seç), 🤝 Takviye (kalendeki ve saraydaki takviyeler); ⋯ Daha ile ⚔️ Birlikler, 🏰 Taşı, 🎒 Çanta.', 'Card buttons: 🏘️ City, 🛡️ Shield (pick a Peace shield or the Warding dome), 🎨 Look (pick from the castle looks you own), 🤝 Reinforcements (at your castle and the palace); ⋯ More adds ⚔️ Squads, 🏰 Move, 🎒 Bag.') +
        li('Kaleni taşımak için haritada açık, boş bir çayıra dokun (günde 1 ücretsiz).', 'To move your castle, tap an open, empty meadow on the map (1 free move a day).') + '</ul>'
    };
    if (e.k === 'ter') return {
      t: '🏘️ ' + kkL('Bölge', 'Region'),
      h: '<ul>' + li('Bölgeler sırayla fethedilir; yeşil halkalı olan sıradakidir, 🔒 kilitliler öncekiler alınınca açılır.', 'Regions are conquered in order; the green-ringed one is next, 🔒 locked ones open as earlier ones fall.') +
        li('Fethedince bir kerelik ganimet (odun, taş, yemek, altın) ve bölgenin kaynağından <b>kalıcı</b> üretim alırsın.', 'Conquering gives one-off loot (wood, stone, food, gold) and <b>permanent</b> production of the region’s resource.') +
        li('Bölgenin seviyesi arttıkça düşman güçlenir, ganimet ve üretim de büyür.', 'Higher-level regions have stronger enemies, and bigger loot and production.') + '</ul>' + savas()
    };
    if (e.k === 'lord') return {
      t: '🚩 ' + kkL('Rakip lord', 'Rival lord'),
      h: '<ul>' + li('Rakip lordlar kademe kademe güçlenir. Yenince odun, taş, yemek ve altın ganimeti alırsın.', 'Rival lords grow stronger tier by tier. Beat one for wood, stone, food and gold.') +
        li('Yenilen lord bir süre sonra bir kademe daha güçlü döner.', 'A beaten lord returns one tier stronger after a while.') +
        li('Lordla anlaşma (ticaret, ittifak) yapabilirsin; anlaşma varken saldırmak onu bozar.', 'You can make deals (trade, alliance) with a lord; attacking breaks an active deal.') + '</ul>' + savas()
    };
    if (e.k === 'boss') return {
      t: '🏯 ' + kkL('Kuşatma', 'Siege'),
      h: '<ul>' + li('Büyük bir kale; tek seferde düşmez. Her sefer surun gücünü azaltır, ordun yaklaşık %12 kayıp verir.', 'A great fortress that does not fall in one march. Each march wears down the walls; your army loses about 12%.') +
        li('Sur sıfırlanınca kuşatma kırılır ve ödülü alırsın; yenisi bir kademe daha güçlü gelir.', 'When the walls reach zero the siege breaks and you get the reward; the next one is a tier stronger.') + '</ul>' + savas()
    };
    if (e.k === 'wave') return {
      t: '🔥 ' + kkL('Dalga ordugâhı', 'Wave camp'),
      h: '<ul>' + li('Sıradaki düşman dalgası. Kazanınca bir sonraki dalgaya geçersin, düşman her dalgada güçlenir.', 'The next enemy wave. Win to move on; the enemy grows each wave.') +
        li('Her 5. dalga bir Boss dalgasıdır: ödüller ×3 ve ilk kez yenince kalıntı.', 'Every 5th wave is a Boss wave: rewards ×3 and a relic the first time.') + '</ul>' + savas()
    };
    if (e.k === 'npc') return {
      t: '🏰 ' + kkL('Komşu krallık', 'Neighbouring kingdom'),
      h: '<ul>' + li('Haritadaki yapay komşu krallıklar. Kazanırsan odun, taş, yemek, altın ve +8 kupa alırsın.', 'Computer-run neighbouring kingdoms. Win for wood, stone, food, gold and +8 trophies.') +
        li('Yenilen krallık 3 saat toparlanır, bu sürede saldırılamaz.', 'A defeated kingdom recovers for 3 hours and can’t be attacked meanwhile.') +
        li('Seviyeleri ve kupaları zamanla artar; ordularını kartta görürsün.', 'Their levels and trophies grow over time; the card shows their army.') + '</ul>' + savas()
    };
    if (e.k === 'obj' && e.o) {
      const o = e.o;
      if (o.k === 'hay') {
        let st = ''; try { const T = wTargetEnemy(e); if (T && T[0] && T[0].__hv) st = '<p class="eff" style="margin:0 0 8px">' + hayStatHtml(T[0].__hv, true) + '</p>'; } catch (x) { }
        const H = (typeof HAYV !== 'undefined' && (HAYV[o.t] || HAYV.kurt)) || null;
        let es = ''; try { es = H.es.map(function (x) { return ESYA[x] ? ESYA[x].i + ' ' + kkEsc(kkL(ESYA[x].n[0], ESYA[x].n[1])) : ''; }).filter(Boolean).join(', '); } catch (x) { }
        return {
          t: (H ? H.i + ' ' + kkL(H.n[0], H.n[1]) : kkL('Av', 'Hunt')),
          h: st + '<ul>' + li('Hayvanların canı, vuruşu ve zırhı var. Zırh, askerlerinin verdiği hasarı yüzde olarak azaltır.', 'Animals have health, attack and armour. Armour cuts the damage your soldiers deal by a percentage.') +
            li('Her hayvanın bir zayıf yanı (o asker türü ×1,5 hasar, mamutta katapult ×2) ve bir yeteneği var.', 'Each animal has a weak spot (that unit deals ×1.5, catapults ×2 against mammoths) and a special ability.') +
            li('Av başarısız olursa hayvan yaralı kalır: verdiğin hasar bir sonraki ava taşınır.', 'If a hunt fails the animal stays wounded: your damage carries over to the next hunt.') +
            li('Yenersen çantana hediye eşya' + (es ? ' (' + es + ')' : '') + ', yemek ve altın. Komşu krallıklar da avlıyor; geç kalma.', 'Win a gift item' + (es ? ' (' + es + ')' : '') + ', food and gold. Neighbouring kingdoms hunt too; don’t be late.') + '</ul>' + savas()
        };
      }
      if (o.k === 'camp' && o.ej) return {
        t: '🐉 ' + kkL('Ejder İni', 'Dragon’s Lair'),
        h: '<ul>' + li('Haftalık etkinlik: ejderi yen, büyük ganimet al.', 'Weekly event: defeat the dragon for big loot.') + li('Her zaferden sonra ejder daha güçlü döner.', 'It returns stronger after every victory.') + '</ul>' + savas()
      };
      if (o.k === 'camp') return {
        t: '⛺ ' + kkL('Haydut kampı', 'Bandit camp'),
        h: '<ul>' + li('Haydut kampları odun, taş ve altın ganimeti verir; bazen hızlandırma eşyası da düşer.', 'Bandit camps give wood, stone and gold; sometimes a speed-up item too.') +
          li('Kamp bir süre sonra dağılır; kartta kalan süre yazar.', 'A camp disperses after a while; the card shows the time left.') +
          li('Haritanın üstündeki 🔍 ile istediğin seviyede kamp arayabilirsin; yoksa kalenin yakınına yenisi çıkar.', 'Use 🔍 at the top of the map to look for a camp of any level; if none exists, a new one appears near your castle.') + '</ul>' + savas()
      };
      return {
        t: '⛏️ ' + kkL('Kaynak noktası', 'Resource site'),
        h: '<ul>' + li('Askerler (ya da köylü kafilesi) gidip kaynağı toplar ve yükünü alıp döner; savaş yoktur.', 'Soldiers (or a villager caravan) go, gather and bring the load home; there is no fight.') +
          li('Her seviyenin en az asker sayısı vardır. Her asker belli bir miktar taşır; seviye arttıkça taşıma da artar.', 'Each level needs a minimum number of soldiers. Each soldier carries a set amount, more on higher levels.') +
          li('🔁 işaretlersen ordu dönünce kaynak bitene kadar yeniden gider.', 'Tick 🔁 and the troop goes again on return until the site runs out.') +
          li('Kendi loncanın bölgesinde toplama daha hızlıdır.', 'Gathering is faster inside your own guild’s territory.') + '</ul>'
      };
    }
    return null;
  }

  function ac() {
    const c = icerik(); if (!c || typeof kkMAc !== 'function') return;
    let h = c.h || '';
    try { const el = $('kmselBig'); if (el && /🚩/.test(el.textContent || '') && /(lonca|guild)/i.test(el.textContent || '')) h += bolge(); } catch (e) { }
    const m = kkMAc(c.t + ' · ' + kkL('Bilgi', 'Info'), '<div class="kbiG">' + h + '</div><div class="btns" style="margin-top:10px"><button class="sm g" data-mx="1">' + kkL('Tamam', 'OK') + '</button></div>');
    try { m.classList.add('kbiM'); m.querySelector('.kkmk').scrollTop = 0; } catch (e) { }
  }
  window.kkKartBilgi = ac;
  // başka bir pencere açılınca bilgi penceresi biçimi kalksın
  if (typeof kkMAc === 'function') { const eskiM = kkMAc; kkMAc = function () { const m = eskiM.apply(this, arguments); try { m.classList.remove('kbiM'); } catch (e) { } return m; }; }

  /* kartın başlığına ⓘ */
  function ekle() {
    const el = $('kmselBig'); if (!el) return;
    const h = el.querySelector('.card>.top>h3'); if (!h || h.querySelector('.kbI')) return;
    if (!icerik()) return;
    const b = document.createElement('button'); b.className = 'kbI'; b.type = 'button'; b.dataset.kbi = '1';
    b.setAttribute('aria-label', kkL('Ayrıntılı bilgi ve kurallar', 'Details and rules')); b.title = kkL('Bilgi', 'Info'); b.textContent = 'i';
    h.appendChild(b);
  }
  if (typeof renderKBig === 'function') {
    const eskiR = renderKBig;
    renderKBig = function () { const r = eskiR.apply(this, arguments); try { ekle(); } catch (e) { } return r; };
  }
  /* kartta kalan uzun açıklamalar pencereye taşındı */
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      let h = eskiC.apply(this, arguments);
      try {
        if (window.selKind === 'oyn' && typeof h === 'string') h = h.replace(/<br><small style="color:var\(--mute\)">[^<]*(düello|duel)[^<]*<\/small>/i, '');
      } catch (e) { }
      return h;
    };
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kbi]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); try { sfx('tap'); } catch (x) { } ac();
  }, true);

  const st = document.createElement('style');
  st.textContent =
    '#kmselBig .card>.top>h3 .kbI{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:24px!important;height:24px!important;min-width:0!important;min-height:0!important;margin:-3px 0 0 8px!important;padding:0!important;border-radius:50%!important;font:italic 800 14px/1 Georgia,"Times New Roman",serif!important;letter-spacing:0;text-transform:none;background:rgba(40,28,16,.85)!important;color:#f5d27a!important;border:1.5px solid #c9a227!important;box-shadow:0 1px 3px rgba(0,0,0,.4)!important;cursor:pointer}' +
    '#kmselBig .card>.top>h3 .kbI:active{transform:scale(.9)}' +
    // Geri düğmesi (sol altta 58px yuvarlak) kartın son satırını örtmesin
    '#kmselBig .card>.foot{padding-left:64px;min-height:44px}' +
    '#kmselBig{padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}' +
    '#kkM.kbiM .kkmk{max-height:min(80vh,640px);overflow:auto}' +
    '#kkM.kbiM .kbiG h4{margin:10px 0 4px;font-size:14px}#kkM.kbiM .kbiG ul{margin:0;padding-left:18px}#kkM.kbiM .kbiG li{margin:0 0 5px;font-size:13.5px;line-height:1.4}';
  document.head.appendChild(st);
})();
