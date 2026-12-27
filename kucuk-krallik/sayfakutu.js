/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Uzun sayfalar için kutucuk düzeni (17.362; Savaş › Hedefler'deki "B: Kutucuklar"ın öbür sayfalara yayılması)
   SKT'deki her sayfada kartlar yerine kutular durur; kutuya dokununca yalnız o kart(lar) açılır, üstte "‹ ad" satırı çıkar.
   Hiçbir kart taşınmaz: öbür görünümlerin öğeleri sktGizli sınıfıyla gizlenir, kimlikler ve çizim işlevleri aynen durur.
   · Sayfa anahtarı "sekme" ya da "sekme/bölüm" (altsekme.js > ALTS bölümü). kutu: { k: görünüm, id: kart kimlikleri, bk: başlık adı
     (başlık + altındaki içerik), emo | res, ad, alt: durum yazısı, pil: rozet, odul: altın çerçeve, var: kutu çıksın mı }.
   · ad / alt verilmezse kartın kendi başlığından (.top h3, .lv) okunur. Listede olmayan öğe yalnız kutuların yanında (ana görünüm) durur.
   · Yeni kart eklenince: o sayfanın kutu listesine ekle; eklenmezse ana görünümde kart olarak görünür.
   · Geri: üstteki satır, sol alttaki Geri ve telefonun geri tuşu kutulara döner (geritus.js 'skt'). Gizli bir karta gidilirse (atAc)
     sktBul doğru kutuyu açar. Ana ekrandan / sekmelerden gelince hep kutular görünür. */

var sktV = {}, sktKul = false; // sktV: sayfa anahtarı → açık görünüm; sktKul: görünüme dokunarak girildi (geri tuşu adımı var)

function sktHak(n, g) { return kkL('bugün ' + n + '/' + g + ' hak', n + '/' + g + ' left today'); }
function sktLonca() { return !!kAyar.lonca; }
const SKT = {
  n: {
    yer: function (p) { return sktLonca() ? p.querySelector(':scope>h2[data-bk="lonca"]') : $('loncav'); }, // loncasızken önce kur/katıl kartı, kutular onun altında
    kutu: [
      { k: 'uye', id: ['loncav'], var: sktLonca, res: 'ikon/t-n', emo: '🏰', ad: ['Üyeler', 'Members'], alt: function () { const n = lh().n || 1; return kkL(n + ' üye · davet et', n + (n > 1 ? ' members' : ' member') + ' · invite'); } },
      { k: 'soh', id: ['tyv'], var: sktLonca, ad: ['Yardım ve sohbet', 'Help and chat'], bek: function () { return (ty().ist || []).filter(function (r) { return !r.ettim; }).length; },
        alt: function () { const n = this.bek(); return n ? kkL(n + ' üye yardım bekliyor', n + ' waiting for help') : kkL('yardım bekleyen yok', 'no one is waiting'); }, pil: function () { return this.bek() || ''; }, odul: function () { return this.bek() > 0; } },
      { k: 'san', id: ['lsdv'], var: sktLonca, ad: ['Lonca sandığı', 'Guild chest'], n: function () { return (lsdHazir(false) ? 1 : 0) + (lsdHazir(true) ? 1 : 0); },
        alt: function () { const n = this.n(); return n ? kkL(n + ' sandık açılmayı bekliyor', n + (n > 1 ? ' chests' : ' chest') + ' to open') : kkL('yenisi ' + lsdKalan(false) + ' sonra', 'next in ' + lsdKalan(false)); }, pil: function () { return this.n() ? kkL('hazır', 'ready') : ''; }, odul: function () { return this.n() > 0; } },
      { k: 'hed', id: ['lhv'], var: sktLonca, ad: ['Haftalık hedef', 'Weekly goal'], alt: function () { const L = lh(); return kkL(fmt(L.top) + ' / ' + fmt(lhHedef(L.n)) + ' puan', fmt(L.top) + ' / ' + fmt(lhHedef(L.n)) + ' points'); } },
      { k: 'can', id: ['lcv'], var: sktLonca, ad: ['Lonca canavarı', 'Guild monster'], alt: function () { const L = lc(), H = lcCan(L.n), y = L.top >= H; return y ? kkL('yıkıldı', 'slain') : kkL('can %' + Math.ceil((1 - L.top / H) * 100), 'health ' + Math.ceil((1 - L.top / H) * 100) + '%') + ' · ' + sktHak(lcKalanHak(), LC_HAK); } },
      { k: 'ral', id: ['rlv'], ad: ['Toplu saldırı', 'Rally'], n: function () { return rlAcik() ? rlListe().length : 0; }, alt: function () { if (!rlAcik()) return '🔒 ' + kkL('Ana bina Sv 3', 'Town hall Lv 3'); const n = this.n(); return n ? kkL(n + ' toplanma açık', n + (n > 1 ? ' rallies' : ' rally') + ' open') : sktHak(Math.max(0, RL_GUN - rl().g.n), RL_GUN); }, pil: function () { return this.n() || ''; } },
      { k: 'sav', id: ['lsvv'], var: sktLonca, ad: ['Lonca savaşı', 'Guild war'], alt: function () { const L = lsv(); return (L.sira ? L.sira + kkL('. sıra · ', ' place · ') : '') + kkL('puanın ' + fmt(lsvPuan()), 'your points ' + fmt(lsvPuan())); } },
      { k: 'ars', id: ['lav'], var: sktLonca, ad: ['Lonca araştırmaları', 'Guild research'], alt: function () { return kkL('Lonca Sv ', 'Guild Lv ') + laGSv() + kkL(' · bağış yap', ' · donate'); } },
      { k: 'ker', id: ['kvv'], var: sktLonca, ad: ['Lonca kervanı', 'Guild caravan'], alt: function () { return kkL('üyelere kaynak gönder', 'send resources to members'); } },
      { k: 'bol', id: ['byrv'], var: sktLonca, ad: ['Lonca bölgesi', 'Guild territory'], alt: function () { const n = byrSay(); return kkL(n + ' bayrak · toplama +%' + Math.round(BYR_ART * n * 100), n + (n === 1 ? ' banner' : ' banners') + ' · gathering +' + Math.round(BYR_ART * n * 100) + '%'); } },
      { k: 'yol', id: ['lbv'], ad: ['Lonca yoldaşları', 'Guild companions'], alt: function () { const n = lbUyeler().length; return n ? kkL(n + ' yoldaş yardım ediyor', n + (n > 1 ? ' companions help' : ' companion helps') + ' you') : ''; } },
      { k: 'sir', bk: 'loncasira', id: ['loncaSira'], res: 'ikon/t-a', emo: '🏆', ad: ['Lonca sıralaması', 'Guild rankings'], alt: function () { return kkL('bütün loncalar', 'all guilds'); } }
    ]
  },
  's/sefer': {
    kutu: [
      { k: 'dst', id: ['dstv'] },
      { k: 'dc', id: ['dcv'], ad: ['Dünya canavarı', 'World monster'], alt: function () { return sktHak(dcKalanHak(), DC_HAK); } },
      { k: 'th', id: ['thv'], alt: function () { return thAcik() ? th().kral ? kkL('kral sensin', 'you are king') : sktHak(Math.max(0, TH_HAK - thGun().n), TH_HAK) : null; } },
      { k: 'hyd', id: ['hydv'] },
      { k: 'znd', id: ['zndv'], alt: function () { return !zndAcik() ? null : znd().r ? kkL('iniş sürüyor · kat ', 'run in progress · floor ') + znd().r.f : sktHak(Math.max(0, ZND_GUN - znd().g.n), ZND_GUN); }, pil: function () { return zndAcik() && znd().r ? kkL('sürüyor', 'active') : ''; } },
      { k: 'kul', id: ['kulv'], alt: function () { return kuleAcik() ? kkL('kat ', 'floor ') + kule().f + ' · ' + sktHak(Math.max(0, KULE_GUN - kule().g.n), KULE_GUN) : null; } },
      { k: 'lmn', id: ['lmnv'] },
      { k: 'kyol', id: ['kyolv'], alt: function () { if (!kyolAcik()) return null; const N = kyolSimdi(); return N.var_ ? kkL('kervan geçiyor · ', 'caravan passing · ') + tm(N.kalan / 1000) : kkL('sonraki ', 'next in ') + tm(N.sonraki / 1000); }, pil: function () { return kyolAcik() && kyolSimdi().var_ ? kkL('şimdi', 'now') : ''; } },
      { k: 'esr', id: ['esv'], ad: ['Esirler', 'Prisoners'] }
    ]
  },
  'l/kale': {
    kutu: [
      { k: 'gor', id: ['klv'] },
      { k: 'muz', id: ['muzv'] },
      { k: 'har', bk: 'harika', res: 'ikon/won-kale', emo: '🏛️', ad: ['Harikalar', 'Wonders'], alt: function () { const W = S.won || {}, n = Object.keys(W).reduce(function (a, x) { return a + (+W[x] || 0); }, 0); return S.wonQ && S.wonQ.k ? kkL('inşa ediliyor', 'under construction') : kkL('toplam Sv ', 'total Lv ') + n; } }
    ]
  },
  'l/tac': {
    kutu: [
      { k: 'yol', bk: 'tacyolu', res: 'ikon/d-yildiz', emo: '👑', ad: ['Taç yolu', 'Crown path'], alt: function () { return kkL('kazanılan ', 'earned ') + fmt(kkTacKaz()) + ' 👑'; } },
      { k: 'aga', bk: 'tacagaci', res: 'ikon/t-l', emo: '🌳', ad: ['Taç ağacı', 'Crown tree'], alt: function () { return kkL('kalıcı bonuslar', 'permanent bonuses'); } },
      { k: 'val', bk: 'valhalla', res: 'ikon/b-valhalla', emo: '⚔️', ad: ['Valhalla', 'Valhalla'], alt: function () { return kkL('düşen askerlerin anısı', 'in memory of the fallen'); } }
    ]
  },
  'h/kom': {
    yer: function () { return $('komv'); }, // komutan kartı üstte kalır, kutular altında
    kutu: [
      { k: 'ust', id: ['#kkYet'], var: function () { return !!$('kkYet') && !!S.komutan; }, res: 'ikon/d-yildiz', emo: '⭐', ad: ['Ustalıklar', 'Masteries'], bos: function () { const k = S.komutan, y = Array.isArray(k.yet) ? k.yet : []; return YET_SV.filter(function (sv, i) { return (k.sv || 1) >= sv && !y[i]; }).length; },
        alt: function () { const n = this.bos(), y = (S.komutan.yet || []).filter(Boolean).length; return n ? kkL(n + ' yuva seçim bekliyor', n + (n > 1 ? ' slots' : ' slot') + ' to fill') : y + ' / ' + YET_SV.length + kkL(' yuva dolu', ' slots filled'); }, pil: function () { return this.bos() || ''; }, odul: function () { return this.bos() > 0; } },
      { k: 'sef', bk: 'kahraman', id: ['kahv'], res: 'ikon/t-h', emo: '🦸', ad: ['Sefer komutanları', 'March commanders'], alt: function () { const n = kahListe().length; return n ? kkL(n + ' komutan', n + (n > 1 ? ' commanders' : ' commander')) : kkL('henüz yok', 'none yet'); } }
    ]
  },
  t: { // 17.390
    kutu: [
      { k: 'tak', bk: 'tuccar', res: 'ikon/b-takas', emo: '⚖️', ad: ['Takas', 'Trade'], alt: function () { const l = S.lv.trader || 0; return l ? kkL('oran %' + Math.round(trate(l) * 100), 'rate ' + Math.round(trate(l) * 100) + '%') : '🔒 ' + kkL('önce Tüccar inşa et', 'build the Merchant first'); } },
      { k: 'sef', bk: 'kervan', res: 'ikon/b-kervanyol', emo: '🐎', ad: ['Ticaret seferi', 'Trade run'], hazir: function () { return !!S.caravan && Date.now() >= S.caravan.e; },
        alt: function () { return this.hazir() ? kkL('kervan döndü, ganimeti al', 'the caravan is back, collect') : S.caravan ? kkL('yolda · dönüş ', 'on the road · back in ') + tm((S.caravan.e - Date.now()) / 1000) : (S.lv.trader || 0) ? kkL('kervan yola çıkmaya hazır', 'the caravan is ready to go') : '🔒 ' + kkL('önce Tüccar inşa et', 'build the Merchant first'); }, pil: function () { return this.hazir() ? kkL('hazır', 'ready') : ''; }, odul: function () { return this.hazir(); } },
      { k: 'paz', id: ['pzrv'], res: 'ikon/b-pazar', emo: '🤝', ad: ['Oyuncu pazarı', 'Player market'], alt: function () { return kkL('oyuncularla kaynak takası', 'swap resources with players'); } },
      { k: 'haz', bk: 'hazine', res: 'ikon/b-hazine', emo: '🏦', ad: ['Hazine', 'Treasury'], alt: function () { return fmt((S.bank && S.bank.g) || 0) + kkL(' altın güvende', ' gold kept safe'); } }
    ]
  },
  b: {
    son: true, // kutular bina listesinin altında
    kutu: [
      { k: 'sus', id: ['susv'] },
      { k: 'fel', id: ['felv'] }
    ]
  }
};

function sktTek(t) { return typeof ALTS !== 'undefined' && !!ALTS[t]; }
function sktAnahtar(t) { return sktTek(t) ? t + '/' + ((typeof atSecili !== 'undefined' && atSecili[t]) || ALTS[t].ad[0][0]) : t; }
function sktAktif() { const on = document.querySelector('#tabs .tab.on'); return on ? on.dataset.t : null; }
// sayfanın öğeleri: bölmenin çocukları (düz açılmış bölümün içindekiler tek tek)
function sktOgeler(p, sec) {
  const L = [];
  Array.prototype.forEach.call(p.children, function (e) {
    if (e.classList.contains('atSek') || e.classList.contains('sktB')) return;
    if (e.classList.contains('atDuzW')) { Array.prototype.forEach.call(e.children, function (c) { if (!sec || c.dataset.at === sec) L.push(c); }); return; }
    if (!sec || e.dataset.at === sec) L.push(e);
  });
  return L;
}
// öğe → kutu: önce kimlik, sonra üstündeki başlığın adı
function sktEsle(K, L) {
  const O = {}; let bas = null;
  L.forEach(function (e) {
    let k = K.kutu.find(function (x) { return e.id && x.id && x.id.indexOf(e.id) >= 0; });
    if (e.tagName === 'H2') { bas = K.kutu.find(function (x) { return x.bk && x.bk === (e.dataset.bk || (e.nextElementSibling && e.nextElementSibling.id === 'loncaSira' ? 'loncasira' : '')); }) || null; if (!k) k = bas; }
    else if (!k && bas && bas.bk) k = bas;
    if (k && k.var && !k.var()) k = null;
    if (k) (O[k.k] = O[k.k] || []).push(e); else (O.ana = O.ana || []).push(e);
  });
  return O;
}
function sktDolu(e) { return e.tagName !== 'H2' && !e.classList.contains('hide') && !!(e.children.length || e.textContent.trim()); }
function sktResim(x, e) {
  if (x.res) return '<img loading="lazy" src="kucuk-krallik/' + x.res + '.webp" alt="" width="42" height="42" decoding="async">';
  const h = e && e.querySelector('.top h3'), i = h && h.querySelector('img'); if (i) return '<img loading="lazy" src="' + i.getAttribute('src') + '" alt="" width="42" height="42" decoding="async">';
  const m = h && h.textContent.trim().match(/^\p{Extended_Pictographic}\uFE0F?/u); return m ? m[0] : x.emo || '▪️';
}
function sktAd(x, e) {
  if (x.ad) return kkL(x.ad[0], x.ad[1]);
  const h = e && e.querySelector('.top h3'); if (!h) return '';
  const c = h.cloneNode(true); c.querySelectorAll('button,img').forEach(function (b) { b.remove(); });
  return kkEsc(c.textContent.replace(/^[\s\p{Extended_Pictographic}\uFE0F]+/u, '').trim());
}
function sktCagir(x, a) { try { return x[a] ? x[a]() : null; } catch (e) { return null; } }
function sktKutuHtml(x, L) {
  const e = L.find(sktDolu), lv = e && e.querySelector('.top .lv'); let alt = sktCagir(x, 'alt');
  if (alt == null) alt = lv && lv.textContent.trim() ? kkEsc(lv.textContent.trim()) : e && /🔒/.test(e.textContent) ? '🔒 ' + kkL('henüz kilitli', 'locked for now') : '';
  const pil = sktCagir(x, 'pil'), od = sktCagir(x, 'odul');
  return '<button type="button" class="hrow sktk' + (od ? ' odul' : '') + '" data-skt="' + x.k + '"><span class="sktu"><span class="skti">' + sktResim(x, e) + '</span>' + (pil ? '<span class="hpill hpn">' + pil + '</span>' : '') + '</span><b>' + sktAd(x, e) + '</b><small>' + alt + '</small></button>';
}
function sktSinif(e, c, v) { if (e.classList.contains(c) !== v) e.classList.toggle(c, v); }
function sktCiz(t) {
  const p = $('p-' + t); if (!p) return;
  const key = sktAnahtar(t), K = SKT[key], sec = sktTek(t) ? key.split('/')[1] : null;
  // bölmenin öbür bölümlerinin kutu alanlarını gizle
  p.querySelectorAll(':scope>.sktB').forEach(function (b) { sktSinif(b, 'sktGizli', b.dataset.sktKey !== key); });
  if (!K) { if (p.dataset.skt) delete p.dataset.skt; return; }
  let b = p.querySelector(':scope>.sktB[data-skt-key="' + key + '"]');
  if (!b) {
    b = document.createElement('div'); b.className = 'sktB'; b.dataset.sktKey = key; p.appendChild(b);
    if (sec) { b.id = 'skt-' + t + '-' + sec; (ALTS[t].id = ALTS[t].id || {})[b.id] = sec; b.dataset.at = sec; }
    b.addEventListener('click', function (e) { const d = e.target.closest('button'); if (!d) return; e.stopPropagation(); try { sfx('tap'); } catch (x) { } if (d.dataset.sktg) sktGeri(); else if (d.dataset.skt) sktAc(t, d.dataset.skt, true); });
  }
  const O = sktEsle(K, sktOgeler(p, sec)); let v = sktV[key] || null;
  const kap = K.kutu.filter(function (x) { return (x.id && x.id[0].charAt(0) === '#') ? (!x.var || x.var()) : (O[x.k] || []).some(sktDolu); });
  if (v && !kap.some(function (x) { return x.k === v; }) && !(O[v] || []).some(function (e) { return e.tagName !== 'H2' && !e.classList.contains('hide'); })) { v = null; sktV[key] = null; sktBitti(); } // kart artık yok (ör. esir kalmadı)
  const ic = v && K.kutu.find(function (x) { return x.k === v; });
  if (p.dataset.skt !== (v || 'ana')) p.dataset.skt = v || 'ana';
  // yer: açık görünümde en üstte, ana görünümde sayfanın istediği yerde
  const ref = !v && K.yer ? K.yer(p) : null, atS = p.querySelector(':scope>.atSek');
  if (!v && K.son) { if (p.lastElementChild !== b) p.appendChild(b); }
  else if (ref) { if (ref.nextElementSibling !== b) ref.after(b); }
  else { const o = atS || null; if (o ? o.nextElementSibling !== b : p.firstElementChild !== b) { if (o) o.after(b); else p.insertBefore(b, p.firstChild); } }
  for (const k in O) O[k].forEach(function (e) {
    const parca = ic && ic.id && ic.id[0].charAt(0) === '#' && e.contains(document.querySelector(ic.id[0])); // kartın yalnız bir parçası (CSS öbür parçaları gizler)
    sktSinif(e, 'sktGizli', !((k === (v || 'ana') && !(v && e.tagName === 'H2')) || parca));
    if (e.classList.contains('accw')) sktSinif(e, 'sktAc', k === v);
  });
  const h = v ? '<button type="button" class="sktg" data-sktg="1"><b aria-hidden="true">‹</b> ' + sktAd(ic, (O[v] || []).find(sktDolu)) + '</button>'
    : '<div class="sktgr">' + kap.map(function (x) { return sktKutuHtml(x, O[x.k] || []); }).join('') + '</div>';
  if (b._h !== h) { if (typeof kkYaz === 'function') kkYaz(b, h); else b.innerHTML = h; b._h = h; }
}
function sktTazele() { // görünmezken çizilmeyen kartlar açılınca hemen dolsun
  ['laRender', 'tyRender', 'renderWonders', 'renderKomutan'].forEach(function (f) { try { if (typeof window[f] === 'function') window[f](); } catch (e) { } });
}
function sktUst(t) { const p = $('p-' + t), y = typeof gezUstBoy === 'function' ? gezUstBoy() : 0; if (p) window.scrollTo(0, Math.max(0, p.getBoundingClientRect().top + window.scrollY - y - 10)); }
var sktKod = 0; // bir düğme gizli kartı açtırdıysa zamanı: kırmızı nokta kaydırması (nokta.js nkVurgu) o kartı kapatmasın
let sktY = 0; // kutulara dönünce aynı yere
function sktAc(t, k, kul) { // k: görünüm ya da null (kutular)
  const key = sktAnahtar(t); if (!SKT[key]) return;
  if (kul) { sktY = window.scrollY; sktKul = true; if (typeof kkGtIt === 'function') kkGtIt('skt'); }
  if (k && !kul) sktKod = Date.now();
  sktV[key] = k || null; if (!k) sktBitti();
  sktCiz(t); if (k) sktTazele(); if (typeof atKisalt === 'function') try { atKisalt(); } catch (e) { }
  if (k && kul) sktUst(t);
}
function sktBitti() { if (!sktKul) return; sktKul = false; if (typeof kkGtCek === 'function') kkGtCek('skt'); }
function sktAcik() { const t = sktAktif(); return !!t && !window.mapOpen && !document.body.classList.contains('kkEv') && !!SKT[sktAnahtar(t)] && !!sktV[sktAnahtar(t)]; }
// kutulara dön; açık görünüm yoksa false
function sktGeri() { if (!sktAcik()) return false; sktAc(sktAktif(), null); const y = sktY; window.scrollTo(0, y); return true; }
function sktSifirla() { let a = false; for (const k in sktV) if (sktV[k]) { sktV[k] = null; a = true; } sktBitti(); if (a) { const t = sktAktif(); if (t) sktCiz(t); } }
// geritus.js atlama yığını: ekranın açık görünümü
function sktGor(t) { return t ? sktV[sktAnahtar(t)] || null : null; }
// gizli karta gidilecekse kutusunu aç (altsekme.js > atAc)
function sktBul(el) {
  const p = el && el.closest && el.closest('.pane'); if (!p || el.closest('.sktB')) return;
  const t = p.id.slice(2), key = sktAnahtar(t), K = SKT[key]; if (!K) return;
  const parca = K.kutu.find(function (x) { return x.id && x.id[0].charAt(0) === '#' && el.closest(x.id[0]); });
  if (parca) { if (sktV[key] !== parca.k) sktAc(t, parca.k); return; }
  sktCiz(t); const O = sktEsle(K, sktOgeler(p, sktTek(t) ? key.split('/')[1] : null));
  for (const k in O) if (O[k].some(function (e) { return e === el || e.contains(el); })) { const v = k === 'ana' ? null : k; if ((sktV[key] || null) !== v) sktAc(t, v); return; }
}
// rehber parmağı: kutunun içindeki öğe yerine kutusu (altsekme.js > atHedef)
function sktHedef(el) {
  try {
    const u = el && el.closest && el.closest('.sktGizli'), p = u && u.closest('.pane'); if (!p || p.classList.contains('hide')) return el;
    const t = p.id.slice(2), key = sktAnahtar(t), K = SKT[key]; if (!K) return el;
    const b = p.querySelector(':scope>.sktB[data-skt-key="' + key + '"]'), O = sktEsle(K, sktOgeler(p, sktTek(t) ? key.split('/')[1] : null));
    if (sktV[key]) return (O[sktV[key]] || []).indexOf(u) >= 0 ? el : (b && b.querySelector('.sktg')) || el; // 17.380: kutusu zaten açıksa (gizli olan yalnız başlığı) geri satırı gösterilmez; yoksa parmak kutu ile geri arasında dönüp duruyordu
    for (const k in O) if (O[k].indexOf(u) >= 0) return (b && b.querySelector('[data-skt="' + k + '"]')) || el;
  } catch (e) { }
  return el;
}
function sktInit() {
  if (window._sktKur) return; window._sktKur = 1;
  const st = document.createElement('style'), g = 'html body .sktB ';
  st.textContent = '.sktGizli{display:none!important}.pane .accw.sktAc{display:block!important}.sktB{margin:0 0 12px}#p-b>.sktB{margin-top:12px}' +
    // komutan sayfası: ustalıklar komutan kartının içinde durur
    '#p-h:not([data-skt="ust"]) #kkYet{display:none}#p-h[data-skt="ust"] #komv>*:not(#kkYet){display:none!important}' +
    g + '.sktgr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}@media (min-width:640px){' + g + '.sktgr{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}}' +
    g + 'button.sktk{display:flex;flex-direction:column;align-items:stretch;gap:4px;margin:0;padding:10px;min-height:104px;min-width:0;border-radius:14px;text-align:left}' +
    '.sktk .sktu{display:flex;justify-content:space-between;align-items:flex-start;gap:6px;min-height:44px}.sktk .skti{width:42px;height:42px;flex:none;display:flex;align-items:center;justify-content:center;font-size:30px}.sktk .skti img{width:42px;height:42px;border-radius:9px;object-fit:cover}' +
    '.sktk>b{font-size:14px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}.sktk>small{font-size:12px;color:var(--mute);line-height:1.3;font-weight:500}.sktk.odul{border-color:#D9A93C!important;box-shadow:0 0 0 1px #D9A93C!important}.sktk.odul .hpill{background:#D9A93C;color:#3a2a08}' +
    '.kahz{flex:none;color:var(--mute);font-size:11.5px;white-space:nowrap}' +
    g + '.sktg{min-height:44px;width:100%;display:flex;align-items:center;gap:8px;padding:0 12px;text-align:left;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:15px;font-weight:800;text-shadow:none;box-shadow:none}' + g + '.sktg b{font-size:24px;line-height:1;margin-top:-3px;color:var(--acc)}';
  document.head.appendChild(st);
  // oyuncu bölümü ana ekrandan, sekmeden ya da bölüm düğmesinden açınca hep kutular gelsin
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.target.closest || !e.target.closest('#kkHud,#kkGez,#kkBas,#tabs,.atSek')) return;
    setTimeout(function () { sktSifirla(); const t = sktAktif(); if (t) sktCiz(t); }, 0);
  });
  const tb = $('tabs'); if (tb) tb.addEventListener('click', function () { setTimeout(function () { const t = sktAktif(); if (t) sktCiz(t); }, 0); });
  const tur = function () { try { const t = sktAktif(); if (t && !document.hidden) sktCiz(t); } catch (e) { } };
  setInterval(tur, 1500); tur();
}
