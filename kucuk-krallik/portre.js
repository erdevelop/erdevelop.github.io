/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyuncu portreleri
   · Oyuncu Arena'daki "Portre" satırından bir portre seçer; arma yerine portresi görünür (arena listeleri, rakip kartı,
     lonca üyeleri, olimpiyat sıralaması). Portre seçmeyen oyuncu emoji armasıyla görünür.
   · Portre, buluttaki 'arma' alanında "p:<id>" olarak saklanır (veritabanı kurallarına yeni alan eklemek gerekmez).
   · Komşu krallıklar (NPC) da aynı havuzdan portre kullanır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. portreInit icerikInit içinden çağrılır. */

const PORTRE = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p13', 'p14', 'p15', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12']; // erkek, kadın, yüzü gizli
// NPC adı → portre (yeni portreler gelince diğerleri de eklenir)
const NPC_PORTRE = { 'Ayaz Bey': 'p1', 'Demirtaş': 'p2', 'Toprak Bey': 'p3', 'Yıldız Hatun': 'p4', 'Gökçe Hatun': 'p5', 'Kaya Han': 'p8', 'Akın Bey': 'p10', 'Bora Han': 'p7' };
function porVar(id) { return PORTRE.indexOf(id) >= 0; }
function porYol(id) { return 'kucuk-krallik/portre/' + id + '.webp'; }
// buluttaki arma değeri → HTML (portre resmi ya da emoji), sonda boşlukla
function kkArma(a, cls) {
  if (!a) return '';
  const m = /^p:(p\d+)(?:\|(.{1,8}))?$/.exec(String(a));
  if (m) {
    if (!porVar(m[1])) return m[2] ? kkEsc(m[2]) + ' ' : '';
    const im = '<img class="' + (cls || 'armp') + '" src="' + porYol(m[1]) + '" alt="" loading="lazy" decoding="async">';
    return (m[2] ? '<span class="armw">' + im + '<span class="armr">' + kkEsc(m[2]) + '</span></span>' : im) + ' ';
  }
  return kkEsc(String(a)) + ' ';
}
// düz metin yerleri için (paylaşım yazısı, rapor başlığı): portre ise boş
function kkArmaMetin(a) { if (!a) return ''; const m = /^p:p\d+\|(.+)$/.exec(String(a)); return m ? m[1] + ' ' : (/^p:/.test(String(a)) ? '' : String(a) + ' '); }
// bu oyuncunun buluta yazılacak arması
// portre + arma birlikte: 'p:p3|🦂' (arma portrenin köşesinde rozet olur)
function kkArmaBen() { if (typeof kAyar === 'undefined') return ''; const ar = kAyar.arma || ''; return (kAyar.por && porVar(kAyar.por)) ? 'p:' + kAyar.por + (ar ? '|' + ar : '') : ar; }
function npcArma(d) { const p = d && (d.por || NPC_PORTRE[d.ad]); return p && porVar(p) ? 'p:' + p + (d.arma ? '|' + d.arma : '') : (d && d.arma) || ''; }

// seçimin önizlemesi: büyük portre (yoksa büyük arma, o da yoksa kale) ve sıralamada nasıl görüneceğin
function porOnizCiz() {
  const el = $('aPorOn'); if (!el) return;
  const p = kAyar && kAyar.por && porVar(kAyar.por) ? kAyar.por : '', ar = (kAyar && kAyar.arma) || '';
  const inp = $('aAd'), ad = ((inp && inp.value) || (kAyar && kAyar.ad) || '').trim() || kkL('Lord adın', 'Your lord name');
  let cag = ''; try { cag = SN[stg(S.lv) - 1] + ' · Sv ' + S.lv.main; } catch (e) { }
  let lg = ''; try { lg = '👑 ' + fmt(Math.round(score().t)); } catch (e) { }
  const buyuk = p ? '<img loading="lazy" src="' + porYol(p) + '" alt="">' : '<span>' + kkEsc(ar || '🏰') + '</span>';
  const h = '<div class="poronw"><div class="poronb' + (p ? '' : ' em') + '">' + buyuk + '</div>' + (p && ar ? '<span class="poronz">' + kkEsc(ar) + '</span>' : '') + '</div><div class="poronk"><small>' + kkL('Diğer oyuncular seni böyle görür', 'Other players see you like this') + '</small>' +
    '<div class="poronr">' + (kkArma(kkArmaBen()) || '🏰 ') + '<b>' + kkEsc(ad) + '</b></div><small>' + kkEsc(cag) + (lg ? ' · ' + lg : '') + '</small></div>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function portreCiz() {
  porOnizCiz(); try { kkAdNotCiz(); } catch (e) { }
  const el = $('aPor'); if (!el) return;
  const sec = (kAyar && kAyar.por) || '';
  const h = '<button class="porb' + (sec ? '' : ' on') + '" data-por="" title="' + kkL('Portre yok, arma kullan', 'No portrait, use crest') + '">—</button>' +
    PORTRE.map(function (id) { return '<button class="porb' + (sec === id ? ' on' : '') + '" data-por="' + id + '"><img src="' + porYol(id) + '" alt="" loading="lazy"></button>'; }).join('');
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function portreInit() {
  const st = document.createElement('style');
  st.textContent = '.armw{position:relative;display:inline-block;line-height:0;vertical-align:-8px}.armw>.armp{vertical-align:0}.armr{position:absolute;right:-5px;bottom:-4px;font-size:11px;line-height:1;padding:1.5px;border-radius:50%;background:var(--card);box-shadow:0 0 0 1px var(--gold,#C9A145),0 1px 2px rgba(0,0,0,.3)}h3 .armr,.kkmh .armr{font-size:13px}#albo .armw{vertical-align:-6px}#albo .armr{font-size:9.5px}' +
    '.poronw{position:relative;flex:none}.poronz{position:absolute;right:-8px;bottom:-8px;font-size:30px;line-height:1;padding:5px;border-radius:50%;background:var(--card);box-shadow:0 0 0 2px var(--gold,#C9A145),0 2px 6px rgba(0,0,0,.35)}.poronr .armw{vertical-align:middle}' +
    '.armp{width:26px;height:26px;border-radius:50%;object-fit:cover;vertical-align:-8px;box-shadow:0 0 0 1.5px var(--gold,#C9A145),0 1px 3px rgba(0,0,0,.35)}' +
    'h3 .armp{width:30px;height:30px;vertical-align:-9px}.kkmh .armp{width:34px;height:34px;vertical-align:-11px}#albo .armp{width:22px;height:22px;vertical-align:-6px}' +
    '#aPor{display:flex;flex-wrap:wrap;gap:6px;flex:1}.porb{min-width:0!important;width:46px;height:46px;padding:0!important;border-radius:50%!important;overflow:hidden;background:var(--card)!important;color:var(--ink)!important;box-shadow:0 0 0 1px var(--line)!important;font-size:18px}.porb img{width:100%;height:100%;object-fit:cover;display:block}.porb.on{box-shadow:0 0 0 3px var(--gold,#C9A145),0 0 8px rgba(233,190,70,.6)!important}';
  st.textContent += '#aPorOn{display:flex;align-items:center;gap:14px;margin:10px 0 4px;padding:10px;border:1px solid var(--line);border-radius:14px;background:color-mix(in srgb,var(--gold,#C9A145) 7%,transparent)}.poronb{width:128px;height:128px;flex:none;border-radius:16px;overflow:hidden;box-shadow:0 0 0 2px var(--gold,#C9A145),0 3px 10px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;background:var(--card)}.poronb img{width:100%;height:100%;object-fit:cover}.poronb.em span{font-size:72px;line-height:1}.poronk{display:flex;flex-direction:column;gap:4px;min-width:0}.poronk small{color:var(--mute);font-weight:600}.poronr{font-size:17px;display:flex;align-items:center;gap:6px;min-width:0}.poronr b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.poronr .armp{width:30px;height:30px;vertical-align:middle}@media (max-width:380px){.poronb{width:104px;height:104px}}';
  document.head.appendChild(st);
  // Arena kartında "Arma" satırının üstüne "Portre" satırı
  const ar = $('aArma'), sat = ar && ar.closest('.sl');
  if (sat && !$('aPor')) {
    const d = document.createElement('div'); d.className = 'sl'; d.style.marginTop = '8px'; d.style.alignItems = 'flex-start';
    d.innerHTML = '<span class="sn">' + kkL('Portre', 'Portrait') + '</span><span id="aPor"></span>';
    sat.parentNode.insertBefore(d, sat);
    // önizleme: Portre satırının üstünde
    const on = document.createElement('div'); on.id = 'aPorOn'; d.parentNode.insertBefore(on, d);
    const inp = $('aAd'); if (inp) inp.addEventListener('input', porOnizCiz);
    d.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-por]'); if (!b) return;
      kAyar.por = b.dataset.por; try { kSak(); } catch (x) { } portreCiz(); try { sfx('tap'); } catch (x) { }
      try { if (typeof fbH !== 'undefined' && fbH && typeof yayinla === 'function') yayinla(true); } catch (x) { }
      toast(kAyar.por ? kkL('Portren seçildi: arenada ve lonca listelerinde görünür', 'Portrait chosen: shown in the arena and guild lists') : kkL('Portre kaldırıldı, arman görünecek', 'Portrait removed, your crest will be shown'));
    });
    // arma seçilince portre kalır: arma portrenin sağ altında rozet olarak görünür (portre yoksa büyük arma)
    ar.addEventListener('click', function (e) { if (!e.target.closest('button[data-ar]')) return; setTimeout(portreCiz, 0); });
  }
  portreCiz();
  // Arena sekmesi açılınca çağ ve lord gücü güncellenir
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tab[data-t="a"]')) setTimeout(function () { porOnizCiz(); try { kkAdNotCiz(); } catch (x) { } }, 60); });
}

/* ===== İsim değiştirme =====
   İlk isim bedava. İlk değişiklik 100 altın, sonrakiler 1 🔏 İsim mührü. İki değişiklik arası en az 7 gün.
   Mühür: arena sezonu bitince ve Krallık çağına geçerken hediye; Dükkan'da 150 💎. Çantada en çok 2 tane. */
const KK_AD_ALTIN = 100, KK_AD_BEKLE = 7 * 864e5, KK_ADM_TOP = 2;
function kkAdKalan() { const t = (typeof kAyar !== 'undefined' && kAyar.adT) || 0; return Math.max(0, t + KK_AD_BEKLE - Date.now()); }
// 17.9: ilk değişiklik altını üretime bağlı (en az 100; Şehir'den sonra 10 dk altın geliri kadar)
function kkAdAltin() { try { return typeof kkOdul === 'function' ? kkOdul('g', KK_AD_ALTIN, 10) : KK_AD_ALTIN; } catch (e) { return KK_AD_ALTIN; } }
function kkAdBedel() { return (kAyar.adN || 0) > 0 ? { m: 1 } : { g: kkAdAltin() }; }
function kkAdSure(ms) { if (typeof kkSure === 'function') return kkSure(ms); const g = Math.floor(ms / 864e5), h = Math.ceil((ms % 864e5) / 36e5); return g ? g + kkL(' gün ', 'd ') + h + kkL(' sa', 'h') : h + kkL(' sa', 'h'); }
function kkAdMuhurVer() { try { const C = canta(); if ((C.adm || 0) >= KK_ADM_TOP) return false; cantaEkle('adm', 1, false); return true; } catch (e) { return false; } }
function kkAdNot() {
  const k = kkAdKalan(), b = kkAdBedel(), m = (typeof canta === 'function' && canta().adm) || 0;
  if (!(kAyar.ad || '').trim()) return kkL('İlk isim bedava.', 'Your first name is free.');
  if (k) return '⏳ ' + kkL('Yeni isim için ' + kkAdSure(k) + ' bekle.', 'Wait ' + kkAdSure(k) + ' to change your name again.');
  return b.g ? kkL('İsim değiştirmek: <i class="ic g"></i> ' + fmt(b.g) + ' altın (ilk sefer), sonra 🔏 İsim mührü · 7 günde bir', 'Changing your name: <i class="ic g"></i> ' + fmt(b.g) + ' gold (first time), then a 🔏 Name seal · once every 7 days')
    : kkL('İsim değiştirmek: 🔏 1 İsim mührü (sende ' + m + ') · 7 günde bir', 'Changing your name: 🔏 1 Name seal (you have ' + m + ') · once every 7 days');
}
function kkAdNotCiz() {
  const inp = $('aAd'); if (!inp) return; let n = $('aAdNot');
  if (!n) { n = document.createElement('small'); n.id = 'aAdNot'; n.style.cssText = 'display:block;margin:6px 0 0;color:var(--mute);font-weight:600;line-height:1.35'; const sl = inp.closest('.sl'); (sl || inp).insertAdjacentElement('afterend', n); }
  const h = kkAdNot(); if (n._h !== h) { n._h = h; n.innerHTML = h; }
}
function kkAdDegis(yeni, devam) {
  devam = devam || function () { };
  const inp = $('aAd'), eski = (kAyar.ad || '').trim(); yeni = String(yeni || '').trim().slice(0, 24);
  const geri = function () { if (inp) inp.value = eski; try { porOnizCiz(); } catch (e) { } };
  if (!yeni || yeni === eski) { geri(); return devam(); }
  if (!eski) { kAyar.ad = yeni; kSak(); kkAdNotCiz(); return devam(); }
  const k = kkAdKalan(); if (k) { geri(); toast('⏳ ' + kkL('İsmini ' + kkAdSure(k) + ' sonra değiştirebilirsin', 'You can change your name again in ' + kkAdSure(k))); return; }
  const b = kkAdBedel(), m = canta().adm || 0, var_ = b.g ? (S.g || 0) >= b.g : m >= 1;
  const bedel = b.g ? '<i class="ic g"></i> ' + fmt(b.g) + kkL(' altın', ' gold') : '🔏 1 ' + kkL('İsim mührü', 'Name seal') + ' <small>(' + kkL('sende ', 'you have ') + m + ')</small>';
  const eksik = b.g ? kkL('Altın yetmiyor.', 'Not enough gold.') : kkL('İsim mührün yok. Arena sezonu bitince ve Krallık çağına geçerken hediye gelir; Dükkan’da 150 💎.', 'You have no Name seal. One comes when an arena season ends and on reaching the Kingdom age; 150 💎 in the Shop.');
  kkMAc('✏️ ' + kkL('İsim değiştir', 'Change name'),
    '<p style="margin:0 0 8px;font-size:16px"><s style="opacity:.6">' + kkEsc(eski) + '</s> → <b>' + kkEsc(yeni) + '</b></p>' +
    '<p class="eff" style="margin:0 0 6px">' + kkL('Bedeli: ', 'Cost: ') + '<b>' + bedel + '</b></p>' +
    '<p class="eff" style="margin:0 0 10px">' + kkL('Sonraki değişiklik 7 gün sonra ve 🔏 İsim mührüyle yapılabilir.', 'The next change is possible after 7 days, with a 🔏 Name seal.') + '</p>' +
    (var_ ? '' : '<p class="lack" style="margin:0 0 10px;font-weight:700">' + eksik + '</p>') +
    '<div class="btns"><button data-mok="1"' + (var_ ? '' : ' disabled') + '>' + kkL('Değiştir', 'Change') + '</button><button class="g" data-mx="1">' + kkL('Vazgeç', 'Cancel') + '</button></div>',
    function (e, btn) {
      if (!btn || !btn.dataset.mok || btn.disabled) return;
      const b2 = kkAdBedel();
      if (b2.g) { if ((S.g || 0) < b2.g) return toast(kkL('Altın yetmiyor', 'Not enough gold')); S.g -= b2.g; }
      else { const C = canta(); if (!(C.adm > 0)) return toast(kkL('İsim mührün yok', 'You have no Name seal')); C.adm--; if (!C.adm) delete C.adm; }
      kAyar.ad = yeni; kAyar.adT = Date.now(); kAyar.adN = (kAyar.adN || 0) + 1; kSak();
      try { save(); } catch (x) { } kkMKapat(); kkAdNotCiz();
      toast('✏️ ' + kkL('Yeni adın: ', 'Your new name: ') + yeni);
      try { render(); } catch (x) { } devam();
    });
}
