/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina resimleri
   Resmi olan binaların kartında solda küçük bir resim, bina detay penceresinde üstte büyük resim gösterilir.
   Resimler kucuk-krallik/bina/<anahtar>.webp (384×384). Yeni resim gelince BINA_RESIM'e anahtarı eklemek yeter.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. gorselInit icerikInit içinden çağrılır. */
// mevsime göre köy arka planı (Kış, İlkbahar, Yaz, Sonbahar); kompozisyon aynı, binalar yerinde kalır
const KK_SAHNE_ARKA = ['sahne-kis.webp?v=1', 'sahne-ilkbahar.webp?v=1', 'sahne-arka.webp', 'sahne-sonbahar.webp?v=1'];
function kkSahneArka(si) { if (si == null) { try { si = seaIdx(); } catch (e) { si = 2; } } return 'kucuk-krallik/' + (KK_SAHNE_ARKA[si] || KK_SAHNE_ARKA[2]); }
function kkSahneArkaGuncelle(si) { const bg = document.querySelector('svg.scene image.kkarka'); if (bg) { const u = kkSahneArka(si); if (bg.getAttribute('href') !== u) bg.setAttribute('href', u); } }


const BINA_RESIM = { ev: 1, main: 1, wood: 1, stone: 1, iron: 1, farm: 1, well: 1, store: 1, saw: 1, mason: 1, wall: 1, tower: 1, revir: 1, trader: 1, univ: 1, inf: 1, spear: 1, arch: 1, cav: 1, cat: 1, vergi: 1, meclis: 1, mage: 1 };
const BIRIM_RESIM = { inf: 1, spear: 1, arch: 1, cav: 1, cat: 1, mage: 1 }; // 17.243: mage burada; bycInit gorselInit'ten sonra çalıştığı için Ordu kartına resim konmuyordu
// küçük asker simgesi (yakın kırpım): rapor tablosu, arena penceresi
function birimIk(k, cls) { return BIRIM_RESIM[k] ? '<img class="' + (cls || 'uik') + '" src="kucuk-krallik/birim/' + k + '-k.webp" alt="" loading="lazy" decoding="async">' : ''; }
const ESYA_RESIM = { hz5: 1, hz60: 1, hz480: 1, snd30: 1, snd120: 1, kese: 1, bereket: 1, boru: 1, yagma: 1, kalkan: 1, sifa: 1, kartc: 1, secp: 1, enerji: 1, eg15: 1, eg30: 1, eg60: 1, yr25: 1, yr50: 1, adm: 1 };
/* 17.159: resmi henüz gelmemiş öğeler için yedekli yükleme. Dosya sunucuya konduğu an kod değişmeden devreye girer:
   ilk istenişte resim arka planda bir kez denenir; yüklenirse sayfa yeniden çizilir, yoksa emoji kalır (oturumda bir kez denenir).
   Resim geldiğinde anahtarı ESYA_RESIM / KART_IK listesine eklemek, ilk açılıştaki kısa emoji görünümünü de kaldırır. */
const KK_RES_DURUM = {};
let kkResCizZ = 0;
function kkResVar(yol) {
  const d = KK_RES_DURUM[yol]; if (d === 1) return true; if (d !== undefined) return false;
  KK_RES_DURUM[yol] = 0;
  try {
    const im = new Image();
    im.onload = function () { KK_RES_DURUM[yol] = 1; if (!kkResCizZ) kkResCizZ = setTimeout(function () { kkResCizZ = 0; try { if (typeof render === 'function') render(); } catch (e) { } }, 250); };
    im.onerror = function () { KK_RES_DURUM[yol] = -1; };
    kkSonra(function () { im.src = yol; });
  } catch (e) { KK_RES_DURUM[yol] = -1; }
  return false;
}
// eşya simgesi: resmi varsa resim, yoksa emoji (listede olmayan eşyanın resmi de denenir)
function esyaIk(id) { const E = typeof ESYA !== 'undefined' && ESYA[id], f = (E && E.res) || id; /* 17.186: E.res ortak resim (türlü hızlandırmalar) */ return ESYA_RESIM[id] || (E && kkResVar('kucuk-krallik/esya/' + f + '.webp')) ? '<img class="eik" src="kucuk-krallik/esya/' + f + '.webp" alt="" loading="lazy" decoding="async">' : (E ? E.i : ''); }
// kart başlığı simgesi (Simya atölyesi, Liman, Müze…): kucuk-krallik/ikon/b-<anahtar>.webp, 128×128 saydam; yoksa emoji
const KART_IK = { loncasandik: 1, davet: 1, karo: 1, sis: 1, baskin: 1, sonsuz: 1, fatih: 1, loncayardim: 1, issira: 1, seferler: 1, revir: 1, sonsavas: 1, simya: 1, kazan: 1, liman: 1, muze: 1, kule: 1, ferman: 1, destan: 1, felaket: 1, haydut: 1, kademe: 1, kervanyol: 1, loncakervan: 1, loncabot: 1, loncasavas: 1, rakip: 1, ralli: 1, loncabolge: 1, loncaars: 1, loncahedef: 1, binekyaris: 1, binek: 1, sus: 1, tarihsoru: 1, zorlu: 1, taht: 1, saray: 1, zindan: 1, tuzak: 1, turnuva: 1, kalegorunum: 1, valhalla: 1, pazar: 1 };
// 17.218: emoji yerine ikon/<k>.webp (yoksa emoji). IK_VAR: sunucuda olduğu bilinenler (ilk çizimde de resim). EMO_IK: ortak etki simgeleri.
const IK_VAR = { 'av-yilbasi': 1, 'av-kar': 1, 'av-bahar': 1, 'av-cicek': 1, 'av-yazortasi': 1, 'av-hasat': 1, 'av-fener': 1, 'av-sandik': 1, 'bay-kar': 1, 'bay-fener': 1, 'bay-hasat': 1, 'kl-snyilbasi': 1, 'kl-snkar': 1, 'kl-snbahar': 1, 'kl-sncicek': 1, 'kl-snyazortasi': 1, 'kl-snhasat': 1, 'kl-snfener': 1, 'me-snyilbasi': 1, 'me-snkar': 1, 'me-snbahar': 1, 'me-sncicek': 1, 'me-snyazortasi': 1, 'me-snhasat': 1, 'me-snfener': 1, 'ars-rBasmimar': 1, 'ars-rBolluk': 1, 'ars-rBorsa': 1, 'ars-rDamit': 1, 'ars-rEjder': 1, 'ars-rFelsefe': 1, 'ars-rFirtina': 1, 'ars-rIskele': 1, 'ars-rIstihkam': 1, 'ars-rMahalle': 1, 'ars-rMahzen': 1, 'ars-rManevra': 1, 'ars-rManif': 1, 'ars-rMatbaa': 1, 'ars-rOz': 1, 'ars-rRasat': 1, 'ars-rRotasyon': 1, 'ars-rRun': 1, 'ars-rSancak': 1, 'ars-rSeri': 1, 'ars-rSifa': 1, 'ars-rSigorta': 1, 'ars-rSilo': 1, 'ars-rYenilmez': 1, 'u-ansiklopedi': 1, 'won-tapinak': 1, 'won-cesme': 1, 'won-ambar': 1, 'won-saray': 1, 'won-kale': 1, 'won-zafer': 1, 'won-hazine': 1, 'won-dunya': 1, 'onl-kuyu': 1, 'onl-sifa': 1, 'onl-ambar': 1, 'fel-yangin': 1, 'fel-salgin': 1, 'fel-kitlik': 1, 'e-guc': 1, 'e-uretim': 1, 'e-insa': 1, 'e-aras': 1, 'e-egit': 1, 'e-loot': 1, 'hava-acik': 1, 'hava-yagmur': 1, 'hava-kar': 1, 'hava-sis': 1, 'hava-firtina': 1, 'hava-sicak': 1, 'dal-e': 1, 'dal-o': 1, 'dal-y': 1, 'dal-u': 1, 'dal-m': 1, 'svb-ates': 1, 'svb-buz': 1, 'svb-tas': 1, 'svb-dalga': 1, 'svb-yildirim': 1, 'gun-sabah': 1, 'gun-ogle': 1, 'gun-gece': 1, 'gg-cark': 1, 'gg-dq': 1, 'gg-kill': 1, 'gg-kesif': 1, 'e-depo': 1, 'e-orman': 1, 'e-maden': 1, 'e-savunma': 1, 'b-kalegorunum': 1, 'tkt-kalkan': 1, 'tkt-kanat': 1, 'tkt-ok': 1, 'e-esnaf': 1, 'e-kesif': 1, 'e-baris': 1, 'e-adalet': 1, 'e-senlik': 1, 'e-suvari': 1, 'e-kusatma': 1, 'ars-rDeg': 1, 'yet-hava': 1, 'yet-hekim': 1, 'ars-rSul': 1, 'ars-rtrain': 1, 'yet-mizrak': 1, 'ars-rstone': 1, 'ars-rfarm': 1, 'yet-yuruyus': 1, 'ars-rDem': 1, 'b-kervanyol': 1, 'ars-rLonca': 1, 'ars-rBanka': 1, 'ars-rAltin': 1, 'ars-rDeniz': 1, 'ars-rZincir': 1, 'ars-rCerrah': 1, 'ars-rDuzen': 1, 'ars-rAkad': 1, 'ars-rEfs': 1, 'ars-rKemer': 1, 'ars-rPlan': 1, 'ars-rHarUs': 1, 'ars-rBuyuG': 1, 'ars-rAlan': 1, 'ars-rBozma': 1, 'ars-rMistik': 1, 'ars-rKadim': 1, 'ars-rDemle': 1, 'ars-rUzun': 1, 'ars-rCember': 1, 'ars-rOkul': 1, 'olay-tohum': 1, 'olay-kurak': 1, 'olay-harac': 1, 'olay-ozan': 1, 'olay-demirci': 1, 'olay-salgin': 1, 'olay-kervan': 1, 'olay-bilgin': 1, 'olay-mimar': 1, 'olay-parali': 1, 'olay-ayi': 1, 'olay-harabe': 1, 'olay-hekim': 1, 'olay-evlilik': 1, 'olay-tapinak': 1, 'olay-sel': 1, 'olay-hasat': 1, 'olay-yolcu': 1, 'olay-talim': 1, 'tzk-kazik': 1, 'tzk-kazan': 1, 'tzk-manc': 1, 'gez-yildiz': 1, 'gez-kervan': 1, 'gez-gocebe': 1, 'dst-0': 1, 'dst-1': 1, 'dst-2': 1, 'dst-3': 1, 'dst-4': 1, 'dst-5': 1, 'kvy-0': 1, 'kvy-1': 1, 'kvy-2': 1, 'kvy-3': 1, 'lim-0': 1, 'lim-1': 1, 'lim-2': 1, 'lim-3': 1, 'lim-4': 1, 'lim-5': 1, 'lim-6': 1, 'lim-7': 1, 'muz-roma': 1, 'muz-misir': 1, 'muz-kuzey': 1, 'muz-ipek': 1, 'muz-bilge': 1, 'etk-hasat': 1, 'hyt-suru': 1, 'hyt-hucum': 1, 'hyt-ofke': 1, 'hyt-pence': 1, 'hyt-ezme': 1, 'bay-cicek': 1, 'bay-yilbasi': 1, 'bay-bahar': 1, 'gg-takas': 1, 'gz-kah': 1, 'sbl-dalga': 1, 'sbl-sefer': 1, 'sbl-lord': 1, 'kl-tas': 1, 'kl-orman': 1, 'kl-buz': 1, 'kl-altin': 1, 'kl-kara': 1, 'kl-ejder': 1, 'kl-hasat': 1, 'kl-bilge': 1, 'kl-degirmen': 1, 'kl-kuzey': 1, 'kl-kartal': 1, 'kl-demir': 1, 'kl-deniz': 1, 'kl-gul': 1, 'kl-ay': 1, 'kl-kristal': 1, 'kl-mercan': 1, 'kl-bahce': 1, 'kl-gunes': 1, 'kl-saat': 1, 'kl-zumrut': 1, 'kl-agac': 1, 'kl-firtina': 1, 'kl-aslan': 1, 'kl-lav': 1, 'kl-anka': 1, 'kl-tac': 1, 'kl-ejderha': 1, 'me-kartal': 1, 'me-migfer': 1, 'me-sikke': 1, 'me-bust': 1, 'me-maske': 1, 'me-papirus': 1, 'me-skarabe': 1, 'me-ankh': 1, 'me-run': 1, 'me-boynuz': 1, 'me-pruva': 1, 'me-bilezik': 1, 'me-ipek': 1, 'me-vazo': 1, 'me-pusula': 1, 'me-baharat': 1, 'me-usturlap': 1, 'me-elyazma': 1, 'me-kumsaati': 1, 'me-hokka': 1, 'bay-yazortasi': 1 };
function ikRes(k, emo) { const y = 'kucuk-krallik/ikon/' + k + '.webp'; return k && (IK_VAR[k] || kkResVar(y)) ? '<img loading="lazy" class="kei" src="' + y + '" alt="' + (emo || '') + '" decoding="async">' : (emo || ''); }
const EMO_IK = { '⚔️': 'e-guc', '🌾': 'e-uretim', '🏗️': 'e-insa', '🔨': 'e-insa', '📚': 'e-aras', '🏹': 'e-egit', '💰': 'e-loot', '📦': 'e-depo', '🪵': 'e-orman', '🌲': 'e-orman', '⛏️': 'e-maden', '⛓️': 'e-maden', '🛡️': 'e-savunma', '⚖️': 'e-esnaf', '🧭': 'e-kesif', '🕊️': 'e-baris', '🎉': 'e-senlik', '🐎': 'e-suvari' };
function ikEmo(emo, k) { k = k || EMO_IK[emo]; return k ? ikRes(k, emo) : (emo || ''); }
function kartIk(k, emo) { const y = 'kucuk-krallik/ikon/b-' + k + '.webp'; return KART_IK[k] || kkResVar(y) ? '<img loading="lazy" class="kbi" src="' + y + '" alt="' + (emo || '') + '" decoding="async">' : (emo || ''); }
// kahraman portreleri: tür + cinsiyet (cinsiyet ilk adından bir kez belirlenir, ad değişse de portre değişmez)
const KAH_RESIM = { 'savasci-e': 1, 'savasci-k': 1, 'yagmaci-e': 1, 'yagmaci-k': 1, 'kasif-e': 1, 'kasif-k': 1, 'muhafiz-e': 1, 'muhafiz-k': 1, 'kusatmaci-e': 1, 'kusatmaci-k': 1 };
const KAH_KADIN = ['Defne', 'Elif', 'Asena', 'Nehir', 'Ece', 'Yağmur', 'Tomris', 'Lara', 'Su'];
function kahCins(h) { if (h.cin !== 'e' && h.cin !== 'k') h.cin = KAH_KADIN.indexOf(h.ad) >= 0 ? 'k' : 'e'; return h.cin; }
function kahIk(h, cls) {
  if (!h) return '';
  const key = h.s + '-' + kahCins(h);
  return KAH_RESIM[key] ? '<img class="' + (cls || 'kahp') + '" src="kucuk-krallik/kahraman/' + key + '.webp" alt="" loading="lazy" decoding="async">' : ((KAHS[h.s] || {}).i || '') + ' ';
}
/* ---------- titremesiz güncelleme ----------
   innerHTML her değiştiğinde içindeki resimler yeniden yüklenir ve telefonda bir an boş görünür (titreme).
   kkYama yeni HTML'i eskisiyle karşılaştırıp yalnızca değişen yazıyı/özelliği günceller; aynı adresli resimlere dokunmaz.
   Kullanıcının çevirdiği kart (.dn) gibi geçici sınıflar korunur. */
const YAMA_KORU = ['dn', 'atKisa', 'atUzun']; // atKisa / atUzun: altsekme.js'in kısalttığı uzun yazılar
function kkYama(el, html) {
  if (!el) return;
  const t = document.createElement('template'); t.innerHTML = html;
  // yeni içerik de canlı sayfadaki gibi hazırlanır (emoji → resim, altın rengi); yoksa bu öğeler her yenilemede silinip yeniden eklenir
  const y = document.createElement('div'); y.appendChild(t.content);
  try { if (kkEmoIzle._on && !el.closest('svg,.kemoYok')) kkEmoSar(y); if (kkAltinIzle._on && !el.closest('svg,.kkAltinYok,#kkHud,#kkBas')) kkAltinSar(y); } catch (e) { }
  yamaCocuk(el, y);
}
function yamaAyni(x, y) {
  if (x.nodeType !== y.nodeType) return false;
  if (x.nodeType !== 1) return true;
  if (x.tagName !== y.tagName) return false;
  if (x.tagName === 'IMG' && x.getAttribute('src') !== y.getAttribute('src')) return false;
  if (x.tagName === 'INPUT' && x.type !== y.getAttribute('type') && y.getAttribute('type')) return false;
  return true;
}
function yamaDugum(x, y) {
  if (x.nodeType === 3 || x.nodeType === 8) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
  if (x.hasAttribute && x.hasAttribute('data-yamasiz') && y.hasAttribute && y.hasAttribute('data-yamasiz')) return;
  const ya = y.attributes;
  for (let i = x.attributes.length - 1; i >= 0; i--) { const n = x.attributes[i].name; if (!y.hasAttribute(n)) x.removeAttribute(n); }
  for (let i = 0; i < ya.length; i++) {
    const n = ya[i].name; let v = ya[i].value;
    if (n === 'class') { const kor = YAMA_KORU.filter(function (c) { return x.classList.contains(c); }); if (kor.length) v = (v + ' ' + kor.join(' ')).trim(); }
    if (x.getAttribute(n) !== v) x.setAttribute(n, v);
  }
  if (x.tagName === 'INPUT' || x.tagName === 'TEXTAREA' || x.tagName === 'SELECT') {
    if (document.activeElement !== x && y.hasAttribute('value') && x.value !== y.getAttribute('value')) x.value = y.getAttribute('value');
    if ('checked' in x) x.checked = y.hasAttribute('checked');
    if (x.tagName !== 'SELECT') return;
  }
  if (x.tagName === 'IMG') return;
  yamaCocuk(x, y);
}
function yamaAnahtar(n) { if (n.nodeType !== 1) return null; if (n.id) return '#' + n.id; const hk = n.getAttribute('data-hk'); if (hk != null) return hk + ':' + (n.getAttribute('data-hid') || ''); const k = n.getAttribute('data-key'); return k != null ? '@' + k : null; }
function yamaCocuk(a, b) {
  const bn = Array.prototype.slice.call(b.childNodes);
  // anahtarlı eski düğümler (satır sırası değişse de aynı satır korunur)
  const harita = {}; Array.prototype.forEach.call(a.childNodes, function (n) { const k = yamaAnahtar(n); if (k) harita[k] = n; });
  for (let i = 0; i < bn.length; i++) {
    const y = bn[i], ky = yamaAnahtar(y);
    let x = a.childNodes[i];
    if (ky && harita[ky] && harita[ky] !== x && yamaAyni(harita[ky], y)) { a.insertBefore(harita[ky], x || null); x = harita[ky]; }
    if (!x) a.appendChild(y);
    else if (yamaAyni(x, y) && (!ky || yamaAnahtar(x) === ky)) yamaDugum(x, y);
    else a.replaceChild(y, x);
  }
  while (a.childNodes.length > bn.length) a.removeChild(a.lastChild);
}
// innerHTML yerine: yama varsa yama, yoksa düz yaz
function kkYaz(el, html) { if (!el) return; if (el._h === html) return; el._h = html; if (el.firstChild) kkYama(el, html); else el.innerHTML = html; }

// sekme simgeleri: kucuk-krallik/ikon/t-<sekme>.webp (şeffaf, 96px)
const SEKME_IKON = { b: 1, k: 1, o: 1, s: 1, h: 1, l: 1, r: 1, t: 1, g: 1, c: 1, a: 1, p: 1, v: 1, e: 1, u: 1, n: 1 };
function sekmeIkonKoy() {
  document.querySelectorAll('#tabs .tab').forEach(function (b) {
    const t = b.dataset.t; if (!SEKME_IKON[t] || b.querySelector('.tik')) return;
    let yz = b.querySelector('.tyz');
    if (!yz) { yz = document.createElement('span'); yz.className = 'tyz'; Array.prototype.slice.call(b.childNodes).forEach(function (n) { if (n.nodeType === 3) yz.appendChild(n); }); b.appendChild(yz); }
    b.insertAdjacentHTML('afterbegin', '<img loading="lazy" class="tik" src="kucuk-krallik/ikon/t-' + t + '.webp" alt="" decoding="async">'); b.classList.add('tikli');
  });
}
// üst çubuk düğmeleri: düğme yazısı (emoji) gizlenir, simge arka plan olarak çizilir; rozetler (.prz, .kkd) yerinde kalır
const UST_IKON = { thBtn: 'tema', sfxBtn: 'ses', fsBtn: 'tam', mapBtn: 'harita', kayitBtn: 'kayit', tkBtn: 'etkinlik', postaBtn: 'posta', ayarBtn: 'ayar' };
// kaynak simgeleri (.ic.w, .ic.s …): resmi gelenler eski çizimin yerine geçer
const KAYNAK_IKON = ['w', 's', 'f', 'a', 'g', 'i'];
function ustIkonKoy() {
  Object.keys(UST_IKON).forEach(function (id) {
    const b = $(id); if (!b) return;
    if (!b.classList.contains('uik2')) { b.classList.add('uik2'); b.style.setProperty('--uik', 'url("kucuk-krallik/ikon/u-' + UST_IKON[id] + '.webp")'); }
    if (id === 'sfxBtn') b.classList.toggle('sessiz', /🔇/.test(b.textContent));
  });
}
// savaş hedef listesi: emoji yerine resim (hayvanlar, haydut kampı, ejder)
const HEDEF_RESIM = { '🐺': 'kurt', '🐗': 'domuz', '🐻': 'ayi', '🐅': 'kaplan', '🦣': 'mamut', '⛺': 'kamp', '🐉': 'ejder' };
function hedefIk(ic) { const k = HEDEF_RESIM[ic]; return k ? '<img class="hik2" src="kucuk-krallik/hedef/' + k + '.webp" alt="" loading="lazy" decoding="async">' : ''; }
const BINA_YENI = { wall: 1, revir: 1, cat: 1, vergi: 1, meclis: 1 }; // 17.52: şehir tarzında yeniden çizilen kart resimleri
function binaResimYol(k) { if (k === 'mage') return 'kucuk-krallik/sahne/buyucu.webp?v=1'; /* 17.389: Büyücü salonunun resmi şehirdekiyle aynı */ if (k === 'main' && typeof klKadYol === 'function') return klKadYol('bina', klKadBen()); /* 17.397 */ const hb = typeof bnHalkYol === 'function' && bnHalkYol('bina', k); if (hb) return hb; /* 17.409 */ return BINA_RESIM[k] ? 'kucuk-krallik/bina/' + k + '.webp?v=' + ((typeof KI_YENI !== 'undefined' && KI_YENI[k]) || BINA_YENI[k] ? 4 : 3) : ''; } // v=2: arka planı saydam
function binaResim(k, cls) { const y = binaResimYol(k); return y ? '<img loading="lazy" class="' + (cls || 'bimg') + '" src="' + y + '" alt="" decoding="async">' : ''; }
/* ---------- köy sahnesi: çizgi film binalar yerine yağlı boya bina resimleri ----------
   Sahnedeki her bina grubunun (g-<bina>) eski çizimi gizlenir (silinmez: oyun bazı parçalara hâlâ erişir),
   yerine aynı noktaya saydam bina resmi konur. Seviye büyütmesi, inşaat iskelesi, "henüz yok" soluk hali ve
   dokununca açılan bina penceresi aynen çalışır. Binalar ekranda aşağıda olan önde olacak şekilde sıralanır. */
const SAHNE_EN = { cat: 54, revir: 54, vergi: 54, meclis: 54, ev: 52, main: 74, wall: 70, tower: 54, store: 60, saw: 54, mason: 52, wood: 58, stone: 54, farm: 58, well: 40, iron: 52, trader: 56, univ: 58, inf: 50, spear: 50, arch: 50, cav: 50 };
function sahneResimKur() {
  const sv = document.querySelector('svg.scene'); if (!sv || sv._res) return; sv._res = 1;
  const NS = 'http://www.w3.org/2000/svg', gs = [];
  Object.keys(SAHNE_EN).forEach(function (k) {
    let g = $('g-' + k);
    // 17.54: eski köyde çizimi olmayan binalar (kuşatma atölyesi, revir, vergi dairesi) için boş grup
    if (!g && BINA_YENI[k] && typeof POS !== 'undefined') { g = document.createElementNS(NS, 'g'); g.id = 'g-' + k; g.setAttribute('transform', 'translate(0 0)'); sv.appendChild(g); if (!POS[k]) POS[k] = [0, 0]; }
    if (!g || !BINA_RESIM[k]) return;
    Array.prototype.forEach.call(g.children, function (c) { if (!c.classList.contains('kkscaf')) c.classList.add('kkesk'); });
    const w = SAHNE_EN[k], im = document.createElementNS(NS, 'image');
    im.setAttribute('href', binaResimYol(k)); im.setAttribute('x', -w / 2); im.setAttribute('y', -w * .86); im.setAttribute('width', w); im.setAttribute('height', w);
    im.setAttribute('class', 'kkres'); im.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    g.insertBefore(im, g.firstChild); gs.push(g);
  });
  // derinlik: aşağıdaki bina önde
  const ref = $('workers') || null;
  gs.sort(function (a, b) { return ((POS[a.id.slice(2)] || [0, 0])[1]) - ((POS[b.id.slice(2)] || [0, 0])[1]); }).forEach(function (g) { sv.insertBefore(g, ref); });
  // yağlı boya arka plan: eski gökyüzü, tepeler, ağaçlar, yol ve bulutlar gizlenir (kuşlar, işçiler, kar efekti kalır)
  Array.prototype.forEach.call(sv.children, function (c) {
    if (c.tagName === 'defs' || /^g-/.test(c.id) || c.id === 'workers' || c.id === 'fx' || (c.classList && c.classList.contains('bird'))) return;
    c.classList.add('kkesk');
  });
  const df = sv.querySelector('defs'), bg = document.createElementNS(NS, 'image');
  bg.setAttribute('href', kkSahneArka()); bg.setAttribute('x', 0); bg.setAttribute('y', 0); bg.setAttribute('width', 460); bg.setAttribute('height', 330);
  bg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); bg.setAttribute('class', 'kkarka');
  const gc = document.createElementNS(NS, 'rect'); gc.setAttribute('x', 0); gc.setAttribute('y', 0); gc.setAttribute('width', 460); gc.setAttribute('height', 330); gc.setAttribute('class', 'kkgece'); gc.setAttribute('pointer-events', 'none');
  sv.insertBefore(gc, df ? df.nextSibling : sv.firstChild); sv.insertBefore(bg, gc);
  sv.classList.add('kkboya');
}
function gorselInit() {
  try { sahneResimKur(); } catch (e) { console.error('sahne', e); }
  const st = document.createElement('style');
  st.textContent = 'article.card.bres[id^="c-"]:not(.kilit){position:relative;padding-left:90px;min-height:88px}.card.bres>.bimg{position:absolute;left:6px;top:6px;width:76px;height:76px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));pointer-events:none}.card.bres.kilit>.bimg{display:none}' +
    '@media (max-width:360px){article.card.bres[id^="c-"]:not(.kilit){padding-left:78px}.card.bres>.bimg{width:58px;height:58px}}' +
    '.kei{width:1.3em;height:1.3em;object-fit:contain;vertical-align:-.3em}.kemo{width:1.15em;height:1.15em;vertical-align:-.22em}h3 .kei{width:1.4em;height:1.4em}' +
    '.vhK{display:flex;align-items:center;gap:12px}.vhK .vhR{width:96px;height:96px;flex:none;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(120,190,255,.35))}@media(max-width:360px){.vhK .vhR{width:72px;height:72px}}' +
    'h3 .kbi{width:1.55em;height:1.55em;object-fit:contain;vertical-align:-.42em;margin:-.2em .1em -.2em 0}' +
    '.cnti{width:46px!important;height:46px!important}.cnti .eik{width:100%;height:100%;object-fit:cover;border-radius:10px;display:block}.kahp{width:44px;height:44px;border-radius:50%;object-fit:cover;display:block;box-shadow:0 1px 4px rgba(0,0,0,.3)}.kahic{width:auto!important;min-width:28px;flex:none}.kahbn .kahp{width:36px;height:36px}.uik{width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-7px;margin-right:5px;box-shadow:0 0 0 1px rgba(0,0,0,.15)}#tabs .tab.tikli{display:flex;align-items:center;justify-content:center;gap:2px;padding-left:2px;padding-right:2px}#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:12px}#tabs .tab .tik{width:18px;height:18px;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}@media (max-width:340px){#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:10.5px;gap:1px}#tabs .tab .tik{width:14px!important;height:14px!important}}@media (max-width:375px){#tabs .tab.tikli,:root:not([data-ui=sade]) #tabs .tab.tikli{font-size:11px}#tabs .tab .tik{width:16px;height:16px}}#tabs .tab[data-t=o] .tik{transform:scale(1.25)}#tabs .tab .tyz{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.clk .hdr .mini.uik2{position:relative;font-size:0!important;color:transparent;width:32px;height:28px;padding:0!important;min-width:0}.clk .hdr .mini.uik2::before{content:"";position:absolute;inset:2px 3px;background:var(--uik) center/contain no-repeat;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}.clk .hdr .mini.uik2.sessiz::before{opacity:.45;filter:grayscale(1)}.clk .hdr .mini.uik2.sessiz::after{content:"";position:absolute;left:6px;right:6px;top:50%;height:3px;border-radius:2px;background:#C0392B;transform:rotate(-40deg)}@media (max-width:370px){.clk .hdr .mini.uik2{width:29px;height:26px}}' + KAYNAK_IKON.map(function (k) { return ':root:not([data-ui=sade]) i.ic.' + k + ',:root i.ic.' + k + ',:root span.ic.' + k + '{background-image:url(kucuk-krallik/ikon/k-' + k + '.webp' + (k === 's' ? '?v=2' : k === 'g' ? '?v=3' : '') + ')!important}'; }).join('') + '.hic .hik2{width:40px;height:40px;border-radius:9px;object-fit:cover;display:block;box-shadow:0 1px 4px rgba(0,0,0,.3)}.hrow .hic:has(.hik2){width:40px}svg.scene .kkesk{display:none}svg.scene .kkgece{fill:transparent}:root[data-theme=dark] svg.scene .kkgece{fill:rgba(12,22,48,.5)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) svg.scene .kkgece{fill:rgba(12,22,48,.5)}}:root[data-theme=dark] svg.scene image.kkres{filter:drop-shadow(0 2px 2px rgba(0,0,0,.5)) brightness(.78) saturate(.85)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) svg.scene image.kkres{filter:drop-shadow(0 2px 2px rgba(0,0,0,.5)) brightness(.78) saturate(.85)}}svg.scene.kkboya g[id^="g-"],svg.scene.kkboya g.t1,svg.scene.kkboya g.t2{filter:none}svg.scene.kkboya g.t3 image.kkres{filter:drop-shadow(0 2px 2px rgba(0,0,0,.35)) drop-shadow(0 0 3px rgba(233,200,74,.55))}svg.scene image.kkres{filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}svg.scene g.ghost image.kkres{opacity:.35;filter:grayscale(.6)}.bdimg{display:block;width:190px;height:190px;margin:0 auto 6px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.35))}';
  // altın: miktarlar altın rengi (açık temada koyu altın, koyu temada parlak altın); kaynak kartındaki büyük sayı metalik
  st.textContent += ':root{--altin:#f0b414;--altinG:0 0 1px #6b4300,0 0 1px #6b4300,0 1px 1px rgba(80,48,0,.6);--altinD:drop-shadow(0 0 .6px #6b4300) drop-shadow(0 1px .5px rgba(80,48,0,.6));--altinM:linear-gradient(180deg,#fff0a8 0%,#f7cc45 38%,#e0a10c 60%,#f9d66a 85%)}:root[data-theme="dark"]{--altin:#ffd23f;--altinG:0 1px 2px rgba(0,0,0,.55);--altinD:none;--altinM:linear-gradient(180deg,#fff3b5 0%,#f2cd5c 40%,#c9971c 62%,#f7dc84 85%)}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]):not([data-theme="dark"]){--altin:#ffd23f;--altinG:0 1px 2px rgba(0,0,0,.55);--altinD:none;--altinM:linear-gradient(180deg,#fff3b5 0%,#f2cd5c 40%,#c9971c 62%,#f7dc84 85%)}}' +
    '#rg{background:var(--altinM);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent;filter:var(--altinD)}' +
    '.kkAltin,:not(button)>span:not(.lack):has(>i.ic.g),:not(button)>b:has(>i.ic.g),td:has(>i.ic.g),.dkust .kkAltin{color:var(--altin)!important;font-weight:700;text-shadow:var(--altinG)}' +
    'button .kkAltin,button span:has(>i.ic.g){color:inherit!important;text-shadow:none}' +
    // 17.266 (17.288 daha parlak): koyu zeminli üst şeritte (HUD) altın sayısı parlak altın; metin içindeki altın miktarları da sarılır (kkAltinSar)
    ':root{--altinP:#ffd84a}#kkHud #hudKay .hudK[data-i="4"]>b,#kkBas .bsK>span[data-i="4"]>b{color:var(--altinP)!important;text-shadow:0 1px 2px #000,0 0 4px rgba(0,0,0,.85)}' +
    '.lack .kkAltin,.lack.kkAltin,.az .kkAltin,span.lack:has(>i.ic.g){color:inherit!important;text-shadow:none}' +
    '#kkHud .kkAltin,#kkBas .kkAltin,#toast .kkAltin,#kkSerit .kkAltin{color:var(--altinP)!important;text-shadow:0 1px 2px rgba(0,0,0,.7)}';
  document.head.appendChild(st);
  try { kkAltinIzle(); } catch (e) { console.error('altin', e); }
  try { kkEmoIzle(); } catch (e) { console.error('emo', e); }
  try { sekmeIkonKoy(); } catch (e) { }
  try { ustIkonKoy(); setInterval(function () { try { ustIkonKoy(); } catch (e) { } }, 1000); } catch (e) { }
  Object.keys(BINA_RESIM).forEach(function (k) {
    const c = $('c-' + k); if (!c || c.querySelector('.bimg')) return;
    c.insertAdjacentHTML('afterbegin', binaResim(k, 'bimg')); c.classList.add('bres');
  });
}

// 17.266: oyunun her yerinde altın miktarı altın rengi. Altın simgesinden (i.ic.g, k-g resmi, 🪙) hemen sonra gelen sayıyı
// <span class="kkAltin"> içine alır; yeni eklenen içerik MutationObserver ile izlenir. Metin (textContent) değişmez.
const KK_ALTIN_SAYI = /^(\s*)([+\-\u2212]?\d[\d.,]*(?:\s?(?:Mn|Mr|Tn|Kd|Kn|Sk|Qa|Qi|Sx|[KMBT]))?(?![A-Za-z\u00c0-\u024f])(?:\s?\/\s?(?:sa|saat|h|hr|gün|day))?)/;
function kkAltinMetin(tn, ofs) {
  // tn metninin ofs konumundan başlayan sayıyı sarar; sarılan parçadan sonraki metin düğümünü döndürür
  if (!tn || tn.nodeType !== 3) return null;
  const pe = tn.parentNode; if (!pe || pe.nodeType !== 1) return null;
  if (pe.classList && pe.classList.contains('kkAltin')) return null;
  if (pe.closest && pe.closest('svg,textarea,input,script,style,.kkAltinYok')) return null;
  ofs = ofs || 0;
  const m = KK_ALTIN_SAYI.exec(tn.nodeValue.slice(ofs)); if (!m) return null;
  const bas = ofs + m[1].length, uz = m[2].length;
  const hedef = bas ? tn.splitText(bas) : tn;
  const geri = hedef.nodeValue.length > uz ? hedef.splitText(uz) : null;
  const sp = document.createElement('span'); sp.className = 'kkAltin';
  pe.insertBefore(sp, hedef); sp.appendChild(hedef);
  return geri;
}
function kkAltinSonraki(el) {
  // simgeden sonraki ilk anlamlı kardeş: metin ya da <b>/<span> içindeki metin
  let n = el.nextSibling;
  while (n && n.nodeType === 3 && !n.nodeValue.trim()) n = n.nextSibling;
  if (!n) return;
  if (n.nodeType === 3) { kkAltinMetin(n); return; }
  if (n.nodeType === 1 && /^(B|SPAN|STRONG|EM|SMALL)$/.test(n.tagName) && !n.classList.contains('kkAltin') && !n.querySelector('i,img') && n.firstChild && n.firstChild.nodeType === 3 && KK_ALTIN_SAYI.test(n.textContent)) n.classList.add('kkAltin');
}
function kkAltinEmoji(tn) {
  let n = 0;
  while (tn && n++ < 20) {
    const v = tn.nodeValue; let i = v.indexOf('\ud83e\ude99'), yeni = null;
    while (i >= 0) { if (KK_ALTIN_SAYI.test(v.slice(i + 2))) { yeni = kkAltinMetin(tn, i + 2); break; } i = v.indexOf('\ud83e\ude99', i + 2); }
    tn = yeni;
  }
}
function kkAltinSar(kok) {
  if (!kok || kok.nodeType !== 1) { if (kok && kok.nodeType === 3 && kok.nodeValue.indexOf('\ud83e\ude99') >= 0) kkAltinEmoji(kok); return; }
  if (kok.closest && kok.closest('svg')) return;
  const ikon = kok.querySelectorAll('i.ic.g,span.ic.g,img[src*="ikon/k-g."]');
  for (let i = 0; i < ikon.length; i++) { if (!ikon[i].closest('#kkHud,#kkBas')) kkAltinSonraki(ikon[i]); }
  if (kok.matches && kok.matches('i.ic.g,span.ic.g')) kkAltinSonraki(kok);
  if (kok.textContent.indexOf('\ud83e\ude99') < 0) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, null); const tl = []; let t;
  while ((t = w.nextNode())) if (t.nodeValue.indexOf('\ud83e\ude99') >= 0) tl.push(t);
  tl.forEach(kkAltinEmoji);
}
/* 17.285: yazının içindeki değer ve durum emojileri (💎 ⚔️ ⭐ 📜 …) küçük resim olur. Bütün sayfadaki metin düğümleri izlenir;
   resmin alt'ı emojidir (kopyalanınca emoji çıkar). Giriş kutuları, seçim listeleri, svg ve canvas'a dokunulmaz; .kemoYok içinde de yapılmaz. */
const EMO_GENEL = { '💎': 'd-elmas', '⚔': 'd-guc', '⭐': 'd-yildiz', '📜': 'd-bilgi', '🎴': 'd-kart', '🪙': 'k-g', '🥉': 'lig-bronz', '🥈': 'lig-gumus', '🥇': 'lig-altin', '💠': 'lig-platin',
  '🐉': 'hr-ejder', '📍': 'hr-pin', '⛺': 'hr-kamp', '🤝': 'hr-dost', '😠': 'hr-kin', '⛏': 'hr-topla', '🛒': 'hr-kervan', '🏯': 'rp-kusatma', '🏘': 'rp-koy', '👹': 'rp-canavar', '🏚': 'rp-siginma', '💀': 'rp-yenilgi', '🏆': 'rp-kupa', '📬': 'ps-hepsi', '🧪': 'sv-test' };
const EMO_GENEL_RE = new RegExp('(' + Object.keys(EMO_GENEL).join('|') + ')\ufe0f?', 'g'), EMO_GENEL_T = new RegExp('(' + Object.keys(EMO_GENEL).join('|') + ')');
function kkEmoMetin(tn) {
  const v = tn.nodeValue; if (!v || !EMO_GENEL_T.test(v)) return;
  const pe = tn.parentNode; if (!pe || pe.nodeType !== 1 || pe.closest('svg,textarea,input,select,option,script,style,title,canvas,[contenteditable],.kemoYok')) return;
  const fr = document.createDocumentFragment(); let son = 0; EMO_GENEL_RE.lastIndex = 0; let m;
  while ((m = EMO_GENEL_RE.exec(v))) {
    if (m.index > son) fr.appendChild(document.createTextNode(v.slice(son, m.index)));
    const im = document.createElement('img'); im.className = 'kei kemo'; im.alt = m[0]; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false; im.src = 'kucuk-krallik/ikon/' + EMO_GENEL[m[1]] + '.webp';
    fr.appendChild(im); son = m.index + m[0].length;
  }
  if (son < v.length) fr.appendChild(document.createTextNode(v.slice(son)));
  pe.replaceChild(fr, tn);
}
function kkEmoSar(kok) {
  if (!kok) return; if (kok.nodeType === 3) { kkEmoMetin(kok); return; } if (kok.nodeType !== 1) return;
  if (!EMO_GENEL_T.test(kok.textContent || '')) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, null), tl = []; let t;
  while ((t = w.nextNode())) if (EMO_GENEL_T.test(t.nodeValue)) tl.push(t);
  tl.forEach(kkEmoMetin);
}
function kkEmoIzle() {
  if (kkEmoIzle._on || typeof MutationObserver === 'undefined') return; kkEmoIzle._on = 1;
  kkEmoSar(document.body);
  let bek = [], zam = 0;
  const isle = function () { zam = 0; const l = bek; bek = []; for (let i = 0; i < l.length; i++) if (l[i].isConnected) try { kkEmoSar(l[i]); } catch (e) { } };
  new MutationObserver(function (ml) {
    for (let i = 0; i < ml.length; i++) {
      const m = ml[i];
      if (m.type === 'characterData') { if (EMO_GENEL_T.test(m.target.nodeValue || '')) bek.push(m.target); continue; }
      const an = m.addedNodes; for (let j = 0; j < an.length; j++) { const n = an[j]; if (n.nodeType === 3 ? EMO_GENEL_T.test(n.nodeValue) : n.nodeType === 1 && n.tagName !== 'IMG') bek.push(n); }
    }
    if (bek.length && !zam) zam = (window.requestAnimationFrame || setTimeout)(isle);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
function kkAltinIzle() {
  if (kkAltinIzle._on || typeof MutationObserver === 'undefined') return; kkAltinIzle._on = 1;
  kkAltinSar(document.body);
  let bek = [], zam = 0;
  const isle = function () { zam = 0; const l = bek; bek = []; for (let i = 0; i < l.length; i++) { const n = l[i]; if (n.isConnected) try { kkAltinSar(n); } catch (e) { } } };
  new MutationObserver(function (ml) {
    for (let i = 0; i < ml.length; i++) {
      const m = ml[i];
      if (m.type === 'characterData') { const tn = m.target; const ps = tn.previousSibling; if (tn.nodeValue.indexOf('\ud83e\ude99') >= 0 || (ps && ps.nodeType === 1 && ps.matches && ps.matches('i.ic.g,img[src*="ikon/k-g."]'))) bek.push(tn.parentNode || tn); continue; }
      if (m.target && m.target.classList && m.target.classList.contains('kkAltin')) continue;
      const an = m.addedNodes; for (let j = 0; j < an.length; j++) { const n = an[j]; if (n.nodeType === 1 && n.classList.contains('kkAltin')) continue; bek.push(n.nodeType === 3 ? (n.parentNode || n) : n); }
    }
    if (bek.length && !zam) zam = (window.requestAnimationFrame || setTimeout)(isle);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
