// Görsel büyütme: oyundaki resimlere dokununca büyük hali açılır.
// Tek başına duran resim (çanta simgesi, ayrıntı penceresindeki resim, portre…) → dokununca açılır.
// Bir düğmenin/kartın içindeki resim → o düğmenin işi bozulmasın diye basılı tutunca açılır.
(function () {
  const HARIC = ['tik', 'ogti', 'kkbyR', 'kemo'];
  function uygun(t) {
    if (!t || t.tagName !== 'IMG' || !t.closest('body') || t.closest('#hkM,#kkByt,svg,#otkpv .otkc,#otkpv .otks')) return false;
    for (let i = 0; i < HARIC.length; i++) if (t.classList.contains(HARIC[i])) return false;
    const sr = t.getAttribute('src'); if (!sr) return false;
    if (/ikon\/[tu]-/.test(sr) && t.closest('button,[role=button],.tab')) return false; // sekme/üst çubuk düğmesi simgesi: büyütmeye gerek yok
    return true;
  }
  // resmin bir düğmenin/tıklanır kartın içinde olup olmadığı (çevrilen komutan kartı hariç: orada resim büyür, kenar çevirir)
  function etkilesimli(t) {
    if (t.classList.contains('bimg')) return true;
    if (t.closest('.kmkf')) return false;
    for (let e = t.parentElement; e && e !== document.body; e = e.parentElement) {
      if (e.id === 'kkM' || e.getAttribute('role') === 'dialog') return false;
      if (/^(BUTTON|A|LABEL|SELECT|SUMMARY)$/.test(e.tagName) || e.getAttribute('role') === 'button' || e.hasAttribute('onclick')) return true;
      try { if (getComputedStyle(e).cursor === 'pointer') return true; } catch (x) { }
    }
    return false;
  }
  function buyukYol(src) {
    if (/\/ic\/k\/taht-/.test(src)) return src.replace('/ic/k/', '/ic/') + '?v=1'; // 17.408: Ansiklopedi'deki küçük kale içi resmi
    return src.replace(/(kucuk-krallik\/birim\/[a-z0-9_]+)-k\.webp/i, '$1.webp?v=2');
  }
  function baslik(t) {
    const q = function (sel, ic) { const c = t.closest(sel), b = c && c.querySelector(ic); return b ? b.textContent : ''; };
    let s = q('.kut', '.kuta') || q('.kmk', '.kmka') || q('.ogsf', 'b') || q('.ogrow', 'b') || q('.bdk,.bdt,.bumk,.kmkdt', '.bdh b');
    if (!s) { const m = t.closest('#kkM'), h = m && m.querySelector('h3,.kkMb>b,.mh,b'); if (h && t.closest('.kmkdt,.bdt,.bumk')) s = h.textContent; }
    s = (s || '').replace(/\s+/g, ' ').trim();
    return s.length > 60 ? s.slice(0, 58) + '…' : s;
  }
  function L(a, b) { return typeof kkL === 'function' ? kkL(a, b) : a; }
  function T(x) { return typeof kkT === 'function' ? kkT(x) : x; }
  function duz(h) { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function sayi(n) { return typeof fmt === 'function' ? fmt(n) : String(n); }

  // 17.259: resim yolu ESYA anahtarı değilse (ortak resim, ör. hz-insaat) o resmi kullanan eşyayı bul (sende olan önce)
  function esyaAnahtar(f) {
    if (typeof ESYA === 'undefined' || ESYA[f]) return f;
    const c = typeof canta === 'function' ? canta() : {}; let b = '';
    for (const k in ESYA) if (ESYA[k].res === f) { if ((c[k] || 0) > 0) return k; if (!b) b = k; }
    return b || f;
  }
  function A2(a) { return a ? L(a[0], a[1]) : ''; }
  // D'deki bina/araştırma/teçhizat anahtarı: ad, seviye, sonraki seviyenin etkisi
  function dBilgi(k, B, tur) {
    if (typeof D === 'undefined' || !D[k]) return false;
    const l = (S.lv && S.lv[k]) || 0;
    B.ad = typeof arsAd === 'function' && tur === 'ars' ? arsAd(k) : typeof tczAd === 'function' && tur === 'tcz' ? tczAd(k) : T(D[k].n);
    B.satir = (tur === 'ars' ? L('Araştırma · ', 'Research · ') : tur === 'tcz' ? L('Teçhizat · ', 'Equipment · ') : '') + (l ? L('Seviye ', 'Level ') + l : L('Henüz açılmadı', 'Not unlocked yet'));
    if (typeof effText === 'function') B.ack = (l ? L('Sonraki seviyede: ', 'Next level: ') : L('Açılınca: ', 'Once unlocked: ')) + duz(effText(k, l));
    return true;
  }
  const BIR_AD = { inf: ['Piyade', 'Infantry'], spear: ['Mızrakçı', 'Spearman'], arch: ['Okçu', 'Archer'], cav: ['Süvari', 'Cavalry'], cat: ['Katapult', 'Catapult'], mage: ['Büyücü', 'Mage'] };
  const KAY_ACK = {
    w: ['Bina yapımında ve yükseltmede en çok harcanan malzeme. Oduncu üretir.', 'The material used most for building and upgrading. Made by the woodcutter.'],
    s: ['Sağlam binalar, sur ve kuleler için gerekir. Taş ocağı üretir.', 'Needed for sturdy buildings, walls and towers. Made by the quarry.'],
    f: ['Köylüleri ve askerleri besler; asker eğitiminde de harcanır. Çiftlik üretir.', 'Feeds villagers and soldiers and is spent on training. Made by the farm.'],
    a: ['Köylülerin ve askerlerin ihtiyacı; eğitimde ve bazı binalarda harcanır. Kuyu üretir.', 'Needed by villagers and soldiers; spent on training and some buildings. Made by the well.'],
    g: ['Dükkan, hızlandırma, takas ve yükseltmelerde kullanılan para. Vergi ve görevlerden gelir.', 'Money for the shop, speed-ups, trades and upgrades. Comes from taxes and quests.'],
    i: ['Silah, teçhizat ve ileri binalar için gerekir. Demir madeni üretir.', 'Needed for weapons, equipment and advanced buildings. Made by the iron mine.']
  };
  const DAL_ACK = { e: ['Üretim, ticaret ve altın araştırmaları.', 'Research for production, trade and gold.'], o: ['Ordunun gücü, eğitim ve sefer araştırmaları.', 'Research for army strength, training and marches.'], y: ['Bina, depo ve inşaat araştırmaları.', 'Research for buildings, storage and construction.'], u: ['Üstat yuvalarını açan araştırmalar.', 'Research that opens master slots.'], m: ['Savaş büyüleri ve simya araştırmaları.', 'Research for battle spells and alchemy.'] };
  const E_AD = { guc: ['Savaş gücü', 'Battle power'], uretim: ['Üretim', 'Production'], insa: ['İnşaat', 'Construction'], aras: ['Araştırma', 'Research'], egit: ['Eğitim', 'Training'], loot: ['Ganimet', 'Loot'], depo: ['Depo', 'Storage'], orman: ['Odun', 'Wood'], maden: ['Maden', 'Mining'], savunma: ['Savunma', 'Defence'], esnaf: ['Ticaret', 'Trade'], kesif: ['Keşif', 'Scouting'], baris: ['Barış', 'Peace'], adalet: ['Adalet', 'Justice'], senlik: ['Şenlik', 'Festival'], suvari: ['Süvari', 'Cavalry'], kusatma: ['Kuşatma', 'Siege'] };
  function ek(src, B) {
    let m;
    if ((m = /esya\/(ustac|icazet)\.webp/i.exec(src))) {
      if (m[1] === 'ustac') { B.ad = L('Üstat çağrısı', 'Master call'); B.satir = L('Sende: ', 'You have: ') + sayi(S.ustaC || 0); B.ack = L('Üstatlar sekmesinde yeni bir tarihî üstat çağırır. Üstatlar binalarda çalışıp o binanın işini hızlandırır.', 'Calls a new historical master in the Masters tab. Masters work in buildings and boost that building.'); }
      else { B.ad = L('İcazet', 'Licence'); B.satir = L('Sende: ', 'You have: ') + sayi(S.icz || 0); B.ack = L('Üstatların seviyesini yükseltmek için harcanır. Yükseltme, görev ödülü ve zaferlerden gelir.', 'Spent to level up masters. Comes from upgrades, quest rewards and victories.'); }
    } else if ((m = /sahne\/([a-z]+)(-\d+)?\.webp/i.exec(src)) && typeof D !== 'undefined' && D[m[1]]) {
      dBilgi(m[1], B, '');
    } else if ((m = /sus\/([a-z]+)\.webp/i.exec(src)) && typeof SUS !== 'undefined') {
      const X = SUS.filter(function (x) { return x.id === m[1]; })[0]; if (!X) return;
      const var_ = S.sus && S.sus.v && S.sus.v[X.id];
      B.ad = A2(X.n); B.satir = L('Köy süsü · 🙂 +', 'Decoration · 🙂 +') + X.h + L(' mutluluk', ' happiness') + (var_ ? ' · ' + L('sende var', 'owned') : '');
      if (X.sn) { B.ack = L('Yalnız kendi şenliğinde 250 ⭐ toplayınca kazanılır. Şenlik süslerinden aynı anda biri köyde durur, mutluluğu hepsi artırır.', 'Earned only by collecting 250 ⭐ in its own festival. One festival decoration stands in the village at a time; all of them raise happiness.'); return; }
      B.ack = L('Bir kez alınır, kale şehrinde kendi yerinde durur. Mutluluk köylülerin daha hızlı çoğalmasını sağlar; süsü gizlesen de etkisi sürer.', 'Bought once and placed in your castle town. Happiness makes villagers grow faster; the effect stays even if you hide it.');
    } else if (/portre\/p\d+\.webp/i.test(src)) {
      if (!B.ad) B.ad = L('Portre', 'Portrait');
      B.ack = L('Lordun portresi. Oyuncular kendi portresini Arena’daki “Portre” satırından seçer; arena, lonca ve sıralama listelerinde armanın yerine görünür.', 'A lord’s portrait. Players pick theirs in the Arena “Portrait” row; it shows instead of the crest in arena, guild and ranking lists.');
    } else if ((m = /ikon\/fel-([a-z]+)\.webp/i.exec(src))) {
      const F = { yangin: [['Yangın', 'Fire'], ['Odunun bir kısmı yanar ve odun üretimi bir süre düşer. Kuyular önlemi riski azaltır.', 'Some wood burns and wood output drops for a while. The Wells precaution lowers the risk.']], salgin: [['Salgın', 'Plague'], ['Hasta köylüler işe gidemez, üretim bir süre düşer. Şifahane önlemi riski azaltır.', 'Sick villagers can’t work and output drops for a while. The House of healing lowers the risk.']], kitlik: [['Kıtlık', 'Famine'], ['Ambardaki yemeğin bir kısmı bozulur, yemek üretimi bir süre düşer. Ambar önlemi riski azaltır.', 'Some stored food spoils and food output drops for a while. The Granary lowers the risk.']] }[m[1]];
      if (F) { B.ad = A2(F[0]); B.satir = L('Felaket', 'Disaster'); B.ack = A2(F[1]); }
    } else if ((m = /ikon\/onl-([a-z]+)\.webp/i.exec(src))) {
      const F = { kuyu: [['Kuyular', 'Wells'], ['Yangın']], sifa: [['Şifahane', 'House of healing'], ['Salgın']], ambar: [['Ambar', 'Granary'], ['Kıtlık']] }[m[1]];
      if (F) { B.ad = A2(F[0]); B.satir = L('Felaket önlemi', 'Disaster precaution'); B.ack = L(F[1][0] + ' felaketine karşı önlem. Her seviye: %10 önleme şansı, zarar −%15, süre −%10 (en çok Sv 5).', 'Precaution against ' + ({ 'Yangın': 'fire', 'Salgın': 'plague', 'Kıtlık': 'famine' })[F[1][0]] + '. Each level: 10% chance to prevent it, −15% damage, −10% duration (up to Lv 5).'); }
    } else if ((m = /usta\/([a-z0-9_]+)\.webp/i.exec(src)) && typeof ustaDef === 'function') {
      const u = ustaDef(m[1]); if (!u) return;
      B.ad = typeof ustaAd === 'function' ? ustaAd(u) : u.ad;
      const var_ = typeof ustaVar === 'function' && ustaVar(u), bn = typeof D !== 'undefined' && D[u.b] ? T(D[u.b].n) : '';
      B.satir = (var_ ? ustaYildizYaz(u) + ' · ' + L('Sv ', 'Lv ') + ustaSv(u) : L('Henüz sende değil', 'Not yours yet')) + ' · ' + L(u.d, u.de);
      const et = typeof ustaEtki === 'function' ? ustaEtki(u, u.b) : '';
      B.simdi = et ? L('Çalıştığı binada (' + bn + '): ', 'In its building (' + bn + '): ') + et : '';
      const bio = typeof USTA_BIO !== 'undefined' && USTA_BIO[u.id];
      B.ack = bio ? L(bio[1], bio[2] || bio[1]) : '';
    } else if ((m = /binek\/([a-z0-9_]+)\.webp/i.exec(src)) && typeof BNK !== 'undefined' && BNK[m[1]]) {
      const id = m[1], X = BNK[id], h = (typeof bnk === 'function' && bnk().h) || {}, lv = h[id] || 0;
      B.ad = A2(X.n);
      B.satir = lv ? L('Seviye ', 'Level ') + lv + (bnk().b === id ? ' · ' + L('binilen', 'ridden') : '') : L('Henüz evcilleştirilmedi', 'Not tamed yet');
      B.ack = L('Bindiğin binek ', 'Your ridden mount boosts ') + A2(X.d) + L(' etkisi verir (en yüksek seviyede ', ' (up to ') + bnYuzde(X.m) + L('). ', ' at top level). ') + A2(X.b);
    } else if ((m = /esya\/tc-([a-z0-9_-]+)\.webp/i.exec(src)) && typeof TCZ_RES !== 'undefined') {
      for (const k in TCZ_RES) if (TCZ_RES[k] === m[1]) { dBilgi(k, B, 'tcz'); break; }
    } else if ((m = /hedef\/([a-z0-9_]+)\.webp/i.exec(src))) {
      const k = m[1];
      if (typeof HAYV !== 'undefined' && HAYV[k]) {
        const H = HAYV[k], O = typeof HAY_OZ !== 'undefined' && HAY_OZ[k], Y = O && typeof HAY_YT !== 'undefined' && HAY_YT[O.yt];
        B.ad = A2(H.n); B.satir = L('Haritadaki av hayvanı', 'Wild animal on the map') + (H.min > 1 ? ' · ' + L('en az Sv ', 'from Lv ') + H.min : '');
        B.ack = (O && BIR_AD[O.zy[0]] ? L('Zayıf yanı: ', 'Weak against: ') + A2(BIR_AD[O.zy[0]]) + ' (×' + String(O.zy[1]).replace('.', ',') + '). ' : '') + (Y ? A2(Y.n) + ': ' + A2(Y.d) + ' ' : '') + L('Avlarsan çantana hediye eşya, yemek ve altın gelir.', 'Hunt it for a gift item, food and gold.');
      } else if (k === 'kamp') { B.ad = L('Haydut kampı', 'Bandit camp'); B.ack = L('Haritadaki haydut yuvası. Yenersen kaynak ve ganimet alırsın; kamp ne kadar büyükse savunması o kadar güçlüdür.', 'A bandit den on the map. Beat it for resources and loot; bigger camps defend harder.'); }
      else if (k === 'ejder') { B.ad = L('Ejderha', 'Dragon'); B.ack = L('Haritanın en güçlü canavarı. Büyük bir orduyla saldır; yenersen nadir ödüller verir.', 'The strongest monster on the map. Attack with a large army; it drops rare rewards.'); }
    } else if ((m = /birim\/([a-z0-9_]+)-k([1-4])\.webp/i.exec(src)) && typeof U !== 'undefined' && U[m[1]]) {
      const k = m[1], i = +m[2] - 1;
      B.ad = T(U[k].n) + ' · ' + L('Kademe ', 'Tier ') + (i + 1);
      if (typeof kdmSay === 'function') { const sy = i === 0 ? null : kdmSay(k)[i - 1]; if (sy != null) B.satir = L('Bu kademede: ', 'At this tier: ') + sayi(sy); }
      if (typeof KDM_GUC !== 'undefined') B.ack = L('Kademe yükseldikçe asker güçlenir: bu kademede gücü ×', 'Soldiers get stronger with each tier: power at this tier ×') + String(KDM_GUC[i]).replace('.', ',') + (i ? L('. Bu kademeye terfi için eğitim binası Sv ', '. Promotion to this tier needs training building Lv ') + KDM_ESIK[i] + L(' ve kaynak gerekir (Ordu › asker kartı › Terfi).', ' and resources (Army › soldier card › Promote).') : L('. Yeni eğitilen asker bu kademeden başlar.', '. Newly trained soldiers start at this tier.'));
    } else if ((m = /ikon\/([a-z]+)-([A-Za-z0-9_]+)\.webp/i.exec(src))) {
      const tp = m[1], k = m[2];
      if (tp === 'hava' && typeof HAVA !== 'undefined' && HAVA[k]) { const H = HAVA[k]; B.ad = L(H.n, H.ne); B.satir = L('Hava durumu · 3 saat sürer', 'Weather · lasts 3 hours'); B.ack = L(H.d, H.de); }
      else if (tp === 'svb' && typeof SVB !== 'undefined') { const X = SVB.filter(function (x) { return x.id === k; })[0]; if (X) { B.ad = A2(X.n); B.satir = L('Savaş büyüsü · Simya kulesi Sv ', 'Battle spell · Alchemy tower Lv ') + X.lv; B.ack = A2(X.d); } }
      else if (tp === 'tkt' && typeof TAK !== 'undefined' && TAK[k]) { const X = TAK[k], Y = TAK[X.yener]; B.ad = A2(X.n); B.satir = L('Savaş taktiği', 'Battle tactic'); B.ack = (Y ? A2(Y.n) + L(' taktiğini yener (+%20). ', ' beats it (+20%). ') : '') + L('Yenildiği taktiğe karşı −%15.', '−15% against the tactic that beats it.'); if (typeof YET !== 'undefined' && YET[k]) B.simdi = L('Komutan yeteneği ', 'Commander skill ') + L(YET[k].n, YET[k].ne) + ': ' + L(YET[k].d, YET[k].de); }
      else if (tp === 'dal' && typeof ARS_DAL !== 'undefined' && ARS_DAL[k]) { B.ad = A2(ARS_DAL[k].ad); B.satir = L('Araştırma dalı', 'Research branch'); B.ack = A2(DAL_ACK[k]); }
      else if (tp === 'ars') dBilgi(k, B, 'ars');
      else if (tp === 'tip' && typeof KOMK_TIP !== 'undefined' && KOMK_TIP[k]) { const X = KOMK_TIP[k]; B.ad = L(X[1], X[2]); B.satir = L('Komutanın birlik tipi', 'Commander troop type'); B.ack = k === 'genel' ? L('Bu komutan tek bir asker türüne bağlı değil; bütün orduya yarar.', 'This commander is not tied to one troop type; helps the whole army.') : L('Bu komutanın yeteneği en çok ' + X[1].toLowerCase() + ' birliklerine güç verir. Onu ' + X[1].toLowerCase() + ' ağırlıklı takımın başına koy.', 'This commander mostly boosts ' + X[2].toLowerCase() + '. Lead a ' + X[2].toLowerCase() + '-heavy team with them.'); }
      else if (tp === 'k' && KAY_ACK[k]) { const N = typeof KK_KAYNAK_AD !== 'undefined' && KK_KAYNAK_AD[k]; B.ad = A2(N); B.satir = L('Elinde: ', 'You have: ') + sayi(Math.floor((S && S[k]) || 0)); B.ack = A2(KAY_ACK[k]); }
      else if (tp === 'b' && k === 'valhalla') { B.ad = 'Valhalla'; B.satir = L('Ruhlar: ', 'Souls: ') + sayi((S && S.val) || 0); B.ack = L('Savaşta ve keşifte düşen her asker Valhalla’ya ruh olarak katılır; ruhlar bütün ordunun vuruşunu ve canını kalıcı artırır.', 'Every soldier who falls in battle or on an expedition joins Valhalla as a soul; souls permanently raise the whole army’s attack and health.'); if (typeof vb === 'function') B.simdi = L('Şimdiki bonus: +%', 'Current bonus: +') + (vb() * 100).toFixed(1) + L('', '%'); }
      else if (tp === 'ach' && typeof achBilgi === 'function') achBilgi(k, B);
      else if (tp === 'e' && E_AD[k]) { B.ad = B.ad || A2(E_AD[k]); }
      else if (tp === 'yet' && typeof YET !== 'undefined') { for (const y in YET_IK) if (YET_IK[y] === 'yet-' + k) { B.ad = L(YET[y].n, YET[y].ne); B.satir = L('Komutan yeteneği', 'Commander skill'); B.ack = L(YET[y].d, YET[y].de); } }
    }
  }
  // düğme yazıları (Al, Kur, ⓘ) hariç görünen yazı; öğeler arasına boşluk
  function metin(e) {
    const p = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.parentElement && n.parentElement.closest('button,.kbI,script,style')) continue; const x = n.nodeValue.trim(); if (x) p.push(x); }
    return p.join(' ').replace(/\s+/g, ' ').trim();
  }
  // genel yedek: resmin yanındaki satırdan/karttan ad ve açıklama al
  function baglam(t, B) {
    let e = t.parentElement;
    for (let n = 0; e && n < 5 && e !== document.body; n++, e = e.parentElement) {
      if (e.id === 'kkByt') return;
      const tx = metin(e);
      if (tx.length > 600) return;
      if (tx.length < 3) continue;
      const h = e.querySelector('b,strong,h3,h4,.kmka');
      const ad = h ? metin(h) : '';
      let r = tx; if (ad && r.indexOf(ad) === 0) r = r.slice(ad.length);
      r = r.replace(/^[\s·:–-]+/, '').trim();
      if (!B.ad && ad) B.ad = ad.length > 60 ? ad.slice(0, 58) + '…' : ad;
      if (!B.ad && !r) continue;
      if (r && r !== B.ad && r.length > 2) { B.ack = r.length > 260 ? r.slice(0, 258) + '…' : r; return; }
    }
  }
  // resmin yolundan ne olduğunu bul: { ad, satir, ack }
  function bilgi(t) {
    const src = t.getAttribute('src') || '', B = { ad: baslik(t), satir: '', ack: '' };
    let m;
    try {
      if ((m = /esya\/([a-z0-9_-]+)\.webp/i.exec(src)) && !/^(tc-|ustac$|icazet$)/.test(m[1])) {
        const id = esyaAnahtar(m[1]);
        if (typeof ESYA !== 'undefined' && ESYA[id]) { const E = ESYA[id], n = (typeof canta === 'function' ? canta()[id] : 0) || 0; B.ad = L(E.n[0], E.n[1]); B.satir = L('Sende: ', 'You have: ') + sayi(n); B.ack = L(E.d[0], E.d[1]); const z = typeof esyaSimdi === 'function' ? esyaSimdi(id) : ''; if (z) B.simdi = L('Şimdi kullanırsan: ', 'If you use it now: ') + z; }
        else if (typeof CANTA_SANAL !== 'undefined') { const o = CANTA_SANAL.find(function (x) { return x.r === id; }); if (o) { const ek = o.ek ? o.ek() : ''; B.ad = L(o.n[0], o.n[1]); B.satir = L('Sende: ', 'You have: ') + sayi(o.say() || 0) + (ek ? ' · ' + ek : ''); B.ack = L(o.d[0], o.d[1]); } }
      } else if ((m = /komutan\/([a-z0-9_]+)\.webp/i.exec(src)) && typeof komkDef === 'function') {
        const def = komkDef(m[1]); if (def) {
          const K = komk(), c = K.k[def.id], bio = (typeof KOMK_BIO !== 'undefined' && KOMK_BIO[def.id]) || {};
          B.ad = komkAd(def);
          const nad = (typeof KOMK_NAD !== 'undefined' && KOMK_NAD[def.r]) || null;
          B.satir = (c ? '★'.repeat(c.y || 1) + ' · ' + L('Sv ', 'Lv ') + c.sv + '/' + komkCap(c) + (K.ak === def.id ? ' · ' + L('Kale komutanı', 'Castle commander') : '') : L('Henüz sende değil', 'Not yours yet')) + ' · ' + (nad ? L(nad[0], nad[1]) + ' · ' : '') + L(def.d, def.de);
          B.ack = bio.b ? L(bio.b[0], bio.b[1]) : '';
        }
      } else if ((m = /rutbe\/r(\d)\.webp/i.exec(src)) && typeof KOMK_RUTBE !== 'undefined') {
        const i = +m[1], R = KOMK_RUTBE[i]; if (R) { B.ad = L(R.ad[0], R.ad[1]); B.satir = L('Rütbe kartı · 📜 ' + R.ep + ' bilgi kitabı', 'Rank card · 📜 ' + R.ep + ' knowledge books'); const bb = KOMK_RUTBE_BIO && KOMK_RUTBE_BIO[i]; B.ack = bb ? L(bb[0], bb[1]) : ''; }
      } else if ((m = /birim\/([a-z0-9_]+?)(-k)?\.webp/i.exec(src)) && typeof U !== 'undefined' && U[m[1]]) {
        const k = m[1], u = U[k]; B.ad = T(u.n);
        if (typeof buYerler === 'function') { const y = buYerler(k); B.satir = L('Ordunda: ', 'In your army: ') + sayi(y.ev + y.egit + y.sefer + y.revir) + (y.sefer ? ' · ' + L('seferde ', 'marching ') + sayi(y.sefer) : '') + (y.revir ? ' · ' + L('yaralı ', 'wounded ') + sayi(y.revir) : ''); }
        const g = (u.g || []).map(T).join(', '), z = (u.z || []).map(T).join(', ');
        B.ack = (g ? L('Üstün olduğu: ', 'Strong against: ') + g + '. ' : '') + (z ? L('Zayıf olduğu: ', 'Weak against: ') + z + '.' : '');
        if (k === 'cat') B.ack = L('Kuşatma birimi: surları ve kale savunmasını yıkar, kalelere saldırıda güçlüdür. Açık savaşta kırılgandır, önünde piyade olmalı. ', 'Siege unit: breaks walls and castle defences, strong when attacking castles. Fragile in open battle; keep infantry in front. ') + B.ack;
      } else if ((m = /bina\/(?:(?:elf|ork|buyucu)-)?([a-z0-9_]+)\.webp/i.exec(src)) && typeof D !== 'undefined' && D[m[1]]) {
        const k = m[1], l = (S.lv && S.lv[k]) || 0; B.ad = T(D[k].n);
        B.satir = l ? L('Seviye ', 'Level ') + l : L('Henüz kurulmadı', 'Not built yet');
        if (typeof effText === 'function') B.ack = (l ? L('Sonraki seviyede: ', 'Next level: ') : L('Kurulunca: ', 'Once built: ')) + duz(effText(k, l));
      } else if ((m = /kahraman\/([a-z]+)-[ek]\.webp/i.exec(src)) && typeof KAHS !== 'undefined' && KAHS[m[1]]) {
        const K = KAHS[m[1]]; B.satir = (K.i || '') + ' ' + L(K.n, K.ne); if (!B.ad) B.ad = L(K.n, K.ne); B.ack = L(K.d, K.de);
      } else ek(src, B);
    } catch (x) { }
    if (!B.ack && typeof ansBilgi === 'function') try { ansBilgi(src, B); } catch (x) { } // 17.287: kale görünümü, müze eseri, olay, destan, liman, tuzak, çağ
    if (!B.ack) try { baglam(t, B); } catch (x) { }
    return B;
  }
  function ac(t) {
    let m = document.getElementById('kkByt');
    if (!m) {
      m = document.createElement('div'); m.id = 'kkByt'; m.setAttribute('role', 'dialog');
      m.innerHTML = '<div class="kbyk card"><img class="kkbyR" alt=""><div class="kbyb"><b class="kbya"></b><small class="kbys"></small><p class="kbyd"></p><p class="kbyz"></p></div></div><button class="kbyx" aria-label="Kapat">✕</button>';
      m.addEventListener('click', function (e) { e.stopPropagation(); kapat(); });
      document.body.appendChild(m);
    }
    const im = m.querySelector('img'), b = m.querySelector('.kbya'), y = buyukYol(t.currentSrc || t.getAttribute('src'));
    im.src = y; im.onerror = function () { im.onerror = null; im.src = t.currentSrc || t.src; };
    const B = bilgi(t), ad = (B.ad || '').trim();
    b.textContent = ad; b.style.display = ad ? '' : 'none';
    const sa = m.querySelector('.kbys'), dk = m.querySelector('.kbyd');
    sa.textContent = B.satir || ''; sa.style.display = B.satir ? '' : 'none';
    dk.textContent = B.ack || ''; dk.style.display = B.ack ? '' : 'none';
    const zz = m.querySelector('.kbyz'); if (zz) { zz.textContent = B.simdi || ''; zz.style.display = B.simdi ? '' : 'none'; }
    m.querySelector('.kbyb').style.display = (ad || B.satir || B.ack) ? '' : 'none';
    m.classList.add('on');
    try { if (typeof sfx === 'function') sfx('tik'); } catch (x) { }
  }
  function kapat() { const m = document.getElementById('kkByt'); if (m) m.classList.remove('on'); }
  window.kkBuyutAc = ac; window.kkBuyutBilgi = bilgi;

  let yut = 0;
  // dokunma: tek başına duran resim
  document.addEventListener('click', function (e) {
    if (yut && Date.now() - yut < 700) { e.preventDefault(); e.stopPropagation(); yut = 0; return; }
    const t = e.target; if (!uygun(t) || etkilesimli(t)) return;
    e.preventDefault(); e.stopPropagation(); ac(t);
  }, true);
  // basılı tutma: düğme/kart içindeki resim
  let zm = null, x0 = 0, y0 = 0;
  function iptal() { if (zm) { clearTimeout(zm); zm = null; } }
  document.addEventListener('pointerdown', function (e) {
    iptal(); const t = e.target; if (!uygun(t) || !etkilesimli(t)) return;
    x0 = e.clientX; y0 = e.clientY;
    zm = setTimeout(function () { zm = null; yut = Date.now(); ac(t); }, 450);
  }, true);
  document.addEventListener('pointermove', function (e) { if (zm && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) iptal(); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, iptal, true); });
  document.addEventListener('contextmenu', function (e) { if (uygun(e.target)) e.preventDefault(); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });

  const st = document.createElement('style');
  st.textContent = 'body img{-webkit-touch-callout:none;-webkit-user-drag:none}' +
    '#kkByt{position:fixed;inset:0;z-index:500;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(8,10,9,.78);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);cursor:zoom-out}' +
    '#kkByt.on{display:flex;animation:kbyf .18s ease-out}' +
    '#kkByt .kbyk{display:flex;flex-direction:column;align-items:stretch;gap:0;width:min(88vw,62vh,440px);max-height:calc(100vh - 40px);overflow:auto;padding:0!important;margin:0!important;border-radius:16px!important;box-shadow:0 10px 40px rgba(0,0,0,.6),0 0 0 2px rgba(233,200,74,.35)!important;cursor:default}' +
    '#kkByt img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;border-radius:16px 16px 0 0;background:rgba(0,0,0,.2);animation:kbyz .2s ease-out}' +
    '#kkByt .kbyb{display:flex;flex-direction:column;gap:3px;padding:11px 14px 13px;text-align:left}#kkByt .kbya{font-size:17px;color:var(--ink)}#kkByt .kbys{font-size:12.5px;font-weight:700;color:var(--gold,#9a6a06)}#kkByt .kbyz{margin:4px 0 0;padding:7px 10px;border-radius:9px;font-size:13.5px;font-weight:700;line-height:1.4;color:var(--ink);background:color-mix(in srgb,var(--gold,#C9A145) 16%,transparent)}#kkByt .kbyd{margin:3px 0 0;font-size:13.5px;line-height:1.45;color:var(--ink)}' +
    '#kkByt .kbyx{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:40px!important;min-width:0!important;height:40px;min-height:0;padding:0!important;border-radius:50%!important;box-shadow:none;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:18px}' +
    '@keyframes kbyf{from{opacity:0}to{opacity:1}}@keyframes kbyz{from{transform:scale(.85)}to{transform:none}}' +
    '.cnti .eik,.kmkdt img,.kmkf img,.bdimg,.ogpor,.kahic img,#aPorOn img{cursor:zoom-in}';
  document.head.appendChild(st);
})();
