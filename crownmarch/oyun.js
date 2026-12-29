{
const $ = id => document.getElementById(id), I = Ilerleme, { W, H, MID, ARENA, BIRLIK, BUYU, BOSS, HAVA, DAL, DAL_SV, UYUM, UYUMU, FRAKLAR, FRAK, FRAK_ESIK, KOMUTAN, ZORLUK, HUY, SURE, UZATMA, kartBilgi } = Sim;
const ANAHTAR = 'crownmarch-v1', sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('saha'), c = cv.getContext('2d');
// Sahadaki boylar (savaş birimi cinsinden)
const BOY = { kilic: 42, mizrak: 44, ok: 42, atli: 50, kurt: 27, mamut: 56, mancinik: 50, buyucu: 44, richard: 54, scipio: 56, hannibal: 62, jeanne: 63, boudica: 54, sezar: 57, kalkan: 49, domuz: 37, sifa: 43, balta: 44, casus: 44, avci: 45, balyoz: 45, ayi: 53, akinci: 37, geyik: 60, buzcu: 43, ruh: 40, ent: 60, sovalye: 48, golem: 57, elaria: 53, gorthak: 58, aldemar: 53 };
const HAYVAN = ['kurt', 'mamut', 'ayi', 'domuz'], IRI = ['atli', 'hannibal', 'jeanne', 'mancinik', 'geyik', 'ent', 'golem', ...HAYVAN];

// ---------- kayıt ----------
let K = { komutan: 'richard', zorluk: 'kolay', arena: 'iki', ses: true, muzik: null, g: 0, m: 0, b: 0, savas: null, ogren: 0, yer: 0, kaz: [], sv: {}, altin: -1, ders: -1, desteler: null, dno: 0, yeniB: 0, gun: null, sandik: 1, sandikG: 0, yil: {}, par: {}, komEk: [], sefer: null, bossz: [], kale: 'main', adim: '', duz: null, eskiD: {}, dal: {}, sunakN: 0, lig: false, kupa: { p: 0, en: 0 }, hafta: null, sandiklar: [0, 0, 0, 0], sandikN: 0, dukkan: null, dost: {}, sonMac: '', seri: 0, ligV: 0, frakV: 0, tecv: {}, tak: ['', '', '', ''], cevher: 0, tecYeni: 0, haftalik: null, sayac: {}, basari: {}, grup: null, siraya: 0, ikili: { g: 0, m: 0 }, yarim: null, defter: [], seriEn: 0, efs: 0, giris: 0 };
// Kayıttan yalnız türü doğru olan alanlar alınır; bozuk bir alan oyunu açılmaz hâle getirmesin
const TUR = x => Array.isArray(x) ? 'dizi' : typeof x, NESNEL = ['savas', 'yarim', 'gun', 'hafta', 'dukkan', 'grup', 'haftalik', 'sefer', 'desteler', 'muzik', 'duz'];
const kayitAl = q => { if (!q || TUR(q) !== 'object') return; for (const k in q) if (!(k in K) || (NESNEL.includes(k) ? q[k] === null || typeof q[k] === 'object' || k === 'muzik' : q[k] !== null && TUR(q[k]) === TUR(K[k]) && !Number.isNaN(q[k]))) K[k] = q[k]; };
try { kayitAl(JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch (e) { }
// Sefer savaşı seferin içinde saklanır ki araya giren başka bir savaş onu silmesin
if (K.savas && !(K.savas.s && K.savas.s.taraf && K.savas.s.birlik)) K.savas = null;
if (K.yarim && !(K.yarim.s && K.yarim.s.taraf && K.yarim.s.birlik)) K.yarim = null; if (K.savas && K.savas.s.lig) { K.yarim = K.savas; K.savas = null; }
K.defter = K.defter.filter(q => q && q.t && KOMUTAN[q.kom]);
if (K.sefer && !(I.YER[K.sefer.yer] && Array.isArray(K.sefer.harita) && Array.isArray(K.sefer.guc))) K.sefer = null;
if (K.savas && K.savas.s.sefer) { if (K.sefer) K.sefer.savas = K.savas; K.savas = null; }
const komlar = () => Object.keys(KOMUTAN).filter(k => I.komutanlar(K.kaz).includes(k) || K.komEk.includes(k)); // arenayla açılanlar ve sandıktan kartı çıkanlar
if (!KOMUTAN[K.komutan] || !komlar().includes(K.komutan)) K.komutan = 'richard'; if (!ZORLUK[K.zorluk]) K.zorluk = 'kolay'; if (!ARENA[K.arena]) K.arena = 'iki';
// Altın kaydı olmayan eski oyuncuya önceki galibiyetleri için de altın verilir
if (K.altin < 0) K.altin = I.BASLANGIC + 60 * Math.min(10, K.g);
// Eski kaydın tek tür sandıkları ahşap sandığa döner
K.sandiklar = I.SANDIKLAR.map((_, i) => Math.max(0, K.sandiklar[i] | 0)); if (K.sandik > 0) { K.sandiklar[0] += K.sandik; } K.sandik = 0;
const sandikVar = () => K.sandiklar.reduce((a, n) => a + n, 0);
// ders: 0 eğitim oynanmadı, 1 bitti ya da geçildi. Önceden oynamış olana kendiliğinden açılmaz
if (K.ders < 0) K.ders = K.g + K.m + K.b || K.ogren ? 1 : 0;
// Üç deste kaydı: bozuk ya da kilitli birlik içeren deste başlangıç destesine döner
if (!Array.isArray(K.desteler)) K.desteler = [];
K.desteler = [0, 1, 2].map(i => { const d = K.desteler[i], a = I.kartlar(K.kaz); return Array.isArray(d) && d.length === 8 && new Set(d).size === 8 && d.every(k => a.includes(k)) ? d : [...I.ILK]; });
if (!K.desteler[K.dno]) K.dno = 0;
// Lig düzeninden önceki kayıt: açılmış arenalar aynı sıradaki lige, eski kupa ligi Elmas'a karşılık gelir
if (!(K.kupa.p >= 0)) K.kupa = { p: 0, en: 0 };
if (K.sayac.kazan === undefined) K.sayac.kazan = K.g; for (const k in K.tecv) if (!I.TEC[k]) delete K.tecv[k]; K.tak = [0, 1, 2, 3].map(i => I.TEC[K.tak[i]] && K.tecv[K.tak[i]] ? K.tak[i] : '');
if (!K.ligV) { let y = 0; while (I.YER[y + 1] && I.acik(K.kaz, y + 1)) y++; const eski = I.acik(K.kaz, I.YER.length), L = I.LIGLER[eski ? 4 : y]; K.kupa.p = L.kupa + (eski ? Math.min(560, Math.round(K.kupa.p / 3 / 5) * 5) : Math.min(2, K.kaz[y] || 0) * 20); K.kupa.en = K.kupa.p; K.ligV = 1; }
if (!K.frakV) { K.frakV = 1; if (K.kaz.length) K.yeniB = 1; } // yeni kartlar geldi: Deste düğmesinde işaret
const ligYer = () => Math.min(I.YER.length - 1, I.lig(K.kupa.en)); K.yer = ligYer();
// Yarım lig savaşı ayrı durur: yeni savaş açarak yenilgiden kaçılamaz
const savasKoy = v => { if (s.lig) K.yarim = v; else if (!s.sefer) K.savas = v; else if (K.sefer) K.sefer.savas = v; }, yarimSavas = () => K.savas || K.sefer && K.sefer.savas;
const sakla = () => { if (ders || canli) return; savasKoy(mod !== 'menu' && !s.bitti ? { s, zorluk: savasZorluk } : null); yaz(); };

// ---------- görseller ----------
const RES = {}, res = ad => RES[ad] || ad.startsWith('anim-boss-') && !ad.endsWith('-1') && res(ad + '-1') || (RES[ad] = Object.assign(new Image(), { src: 'img/' + ad + '.webp', onload: () => zemin = null }));
for (const k in BOSS) res('anim-boss-' + k);
const hazir = im => im.complete && im.naturalWidth > 0;
// Hareket kareleri: 0-7 yürüme (0 duruş), 8-10 vuruşa hazırlık, 11-13 vuruş. Hayvanlar iki tarafta aynı.
const sayfa = (k, t) => res('anim-' + k + '-' + (HAYVAN.includes(k) ? 1 : t));
for (const k in BOY) for (const t of [0, 1]) sayfa(k, t);
const SOLA = ['domuz', 'kalkan', 'casus', 'kurt', 'kilic', 'mizrak', 'richard', 'scipio', 'boudica', 'sezar']; // silahı ya da başı resimde solda olanlar
const kareCiz = (g, k, t, n, boy) => { const boss = k.startsWith('boss-'), im = boss ? res('anim-' + k + '-1') : sayfa(k, t), q = KARE[k], o = boy / q.boy; if (hazir(im)) g.drawImage(im, n * q.w, 0, q.w, q.h, -q.ax * o, -q.ay * o, q.w * o, q.h * o); };
const iz = new Map(); // birim no -> son görülen yol ve zamanı; yürüyor mu buradan anlaşılır
function kareSec(u, B) {
  const z = iz.get(u.no) || { y: u.yuru, t: -1 }; if (u.yuru !== z.y) { z.y = u.yuru; z.t = zaman; } iz.set(u.no, z);
  if (u.vur < .3) return 11 + Math.min(2, u.vur / .1 | 0);
  if (zaman - z.t < .12) return sakin ? 0 : (u.yuru / ((B.boy || BOY[u.k]) * .62) * 8 | 0) % 8;
  if (u.vur < B.ara + .1 && u.bek < .24) return 8 + Math.min(2, (.24 - u.bek) / .08 | 0);
  return 0;
}
['zafer', 'yenilgi', 'vs-zemin', 'sandik-0', 'sandik-1', 'sandik-2', 'sandik-3', 'main', 'kale-altin', 'tower', 'agac-1', 'agac-2', 'kaya-1', 'kaya-2', 'doku-toprak'].forEach(res);
const portre = k => k === 'kale' ? 'img/main.webp' : I.TEC[k] ? `img/${k}.webp` : 'img/' + (KOMUTAN[k] ? 'kom-' : 'kart-') + k + '.webp';

// ---------- ses ----------
// Eski kayıtta ses ve müzik yalnız açık ya da kapalıydı; kapatmış olana açılmaz
if (!K.duz) K.duz = { efekt: K.ses ? 1 : 0, muzik: (K.muzik ?? K.ses) ? 1 : 0 };
for (const k of ['efekt', 'muzik']) { K.duz[k] = Math.max(0, Math.min(1, +K.duz[k] || 0)); Ses[k + 'Duzey'](K.duz[k]); }
 for (const o of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(o, Ses.uyan, { capture: true, passive: true });
// Hangi müzik çalmalı: menüde menü parçası, savaşta savaş parçası (son dakikada hızlanır), bitince sonuca göre tek seferlik parça, ardından yine menü parçası
function muzikSec() {
  let ad = 'menu', d = .5, h = 1;
  if (mod === 'savas' || mod === 'dur') { ad = s.bitti ? null : 'savas'; d = mod === 'dur' ? .14 : .4; if (s.t > 120 && !s.bitti) h = 1.06; }
  else if (mod === 'son' && !sonMuzik && s.bitti && s.bitti.kazanan != null && s.bitti.kazanan !== -1) ad = s.bitti.kazanan === 0 ? 'zafer' : 'yenilgi';
  if (Ses.muzik(ad, d, h) && mod === 'son') sonMuzik = true;
  if (mod !== 'son') sonMuzik = false;
}
// Ses ayarı menüde ve duraklatma ekranında aynıdır: simge açıp kapatır, çubuk kısar. K.duz: düzeyler, K.eskiD: kapatmadan önceki düzeyler
const SESAD = { muzik: ['Müzik', '<path d="M9 17V5l10-2v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="3"/><circle cx="16.5" cy="15.5" r="3"/>'], efekt: ['Efektler', '<path d="M3 9h4l6-5v16l-6-5H3z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'] };
const sesSimge = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SESAD[k][1]}<path class="cizik" d="M3 3l18 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
for (const a of document.querySelectorAll('.sesAyar')) a.innerHTML = Object.keys(SESAD).map(k => `<div data-k="${k}"><button>${sesSimge(k)}</button><label>${SESAD[k][0]}<input type="range" min="0" max="100" step="5" aria-label="${SESAD[k][0]} düzeyi"></label><output></output></div>`).join('');
$('sesMenu').innerHTML = sesSimge('efekt');
function sesYaz() {
  for (const d of document.querySelectorAll('.sesAyar > div')) { const k = d.dataset.k, v = Math.round(K.duz[k] * 100), [b, l, o] = d.children, r = l.lastElementChild; if (+r.value !== v) r.value = v; r.style.setProperty('--v', v + '%'); o.textContent = v ? v + '%' : 'Kapalı'; b.setAttribute('aria-pressed', v > 0); b.setAttribute('aria-label', `${SESAD[k][0]}: ${v ? 'kapat' : 'aç'}`); }
  $('sesMenu').setAttribute('aria-pressed', K.duz.muzik + K.duz.efekt > 0);
}
function sesKoy(k, v) { if (!v && K.duz[k]) K.eskiD[k] = K.duz[k]; K.duz[k] = v; Ses[k + 'Duzey'](v); sesYaz(); }
for (const a of document.querySelectorAll('.sesAyar')) {
  a.oninput = e => sesKoy(e.target.closest('div').dataset.k, e.target.value / 100);
  a.onchange = e => { yaz(); if (e.target.closest('div').dataset.k === 'efekt') Ses.cal('kilic'); }; // bırakınca yeni düzey duyulsun
  a.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.parentElement.dataset.k; sesKoy(k, K.duz[k] ? 0 : K.eskiD[k] || 1); yaz(); if (k === 'efekt') Ses.cal('kilic'); };
}
// ---------- kayıt kodu ----------
// Kod: CM1. + kaydın kendisi + . + sağlaması. Yarım savaş ve ses düzeyi koda girmez
const saglama = m => { let h = 2166136261; for (let i = 0; i < m.length; i++) h = Math.imul(h ^ m.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const kayitKod = () => { const { savas, duz, eskiD, ses, muzik, ...q } = K, m = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ ...q, sefer: q.sefer && { ...q.sefer, savas: null } })))); return `CM1.${m}.${saglama(m)}`; };
function kayitOku(t) { const [a, m, h] = String(t).replace(/\s+/g, '').split('.'); if (a !== 'CM1' || !m || saglama(m) !== h) return null; try { const q = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m), c => c.charCodeAt(0)))); return q && TUR(q) === 'object' && Array.isArray(q.kaz) ? q : null; } catch (e) { return null; } }
const ozet = q => `${q.g || 0} galibiyet, ${(q.altin || 0).toLocaleString('tr')} altın` + (q.ligV && q.kupa ? `, ${I.KADEME[I.kademe(q.kupa.p || 0)].ad}` : '');
let kayitYeni = null, kayitOnay = false;
$('kayitAc').onclick = $('hesapAc').onclick = () => { sesPanel(false); $('kayitOzet').textContent = ozet(K); $('kayitNot').textContent = ''; $('kayitGir').value = ''; kayitYeni = null; $('kayitYukle').disabled = true; $('kayitYukle').textContent = 'Yükle'; $('kayitGonder').hidden = !navigator.share; $('kayit').hidden = false; $('kayit').scrollTop = 0; };
$('kayitKapat').onclick = () => { $('kayit').hidden = true; };
$('kayitKopya').onclick = async () => { const k = kayitKod(); try { await navigator.clipboard.writeText(k); $('kayitNot').textContent = 'Kod kopyalandı. Güvenli bir yere yapıştır.'; } catch (e) { const a = $('kayitGir'); a.value = k; a.focus(); a.select(); $('kayitNot').textContent = 'Kod aşağıdaki kutuda seçili, oradan kopyala.'; } };
$('kayitGonder').onclick = () => navigator.share({ text: kayitKod() }).catch(() => { });
$('kayitGir').oninput = e => { kayitYeni = kayitOku(e.target.value); kayitOnay = false; $('kayitYukle').disabled = !kayitYeni; $('kayitYukle').textContent = 'Yükle'; $('kayitNot').textContent = kayitYeni ? 'Koddaki kayıt: ' + ozet(kayitYeni) + '.' : e.target.value.trim() ? 'Bu kod eksik ya da hatalı. Tamamını kopyaladığından emin ol.' : ''; };
$('kayitYukle').onclick = () => { if (!kayitYeni) return; if (!kayitOnay) { kayitOnay = true; $('kayitYukle').textContent = 'Emin misin? Bu telefondaki kayıt silinir'; return; } try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...kayitYeni, duz: K.duz, savas: null, yarim: null })); pasif = true; location.reload(); } catch (e) { $('kayitNot').textContent = 'Kayıt yazılamadı.'; } };
// ---------- ana ekrana ekleme ----------
// Yalnız sitede vardır: servis çalışanı ve manifest oraya site.py ile konur
let kurIstek = null; const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, elma = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const kurYaz = () => { $('kurAc').hidden = kurulu || !document.querySelector('link[rel=manifest]') || !(kurIstek || elma); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurIstek = e; kurYaz(); }); addEventListener('appinstalled', () => { kurIstek = null; $('kurAc').hidden = true; });
$('kurAc').onclick = () => { if (kurIstek) { kurIstek.prompt(); kurIstek = null; kurYaz(); } else { $('kurNot').hidden = false; $('kurNot').textContent = 'Safari\'de Paylaş düğmesine, sonra "Ana Ekrana Ekle"ye dokun.'; } };
if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('doldur')).catch(() => { }));
const sesPanel = a => { $('sesPanel').hidden = !a; kurYaz(); $('kurNot').hidden = true; $('sesMenu').setAttribute('aria-expanded', a); };
$('sesMenu').onclick = () => sesPanel($('sesPanel').hidden);
$('menu').addEventListener('pointerdown', e => { if (!$('sesPanel').hidden && !e.target.closest('#sesPanel,#sesMenu')) sesPanel(false); });
// Menüdeki gösteri savaşı sessizdir; sesin yeri sahadaki x'ten gelir
const ESSES = { okyag: 'avci', ates: 'buyuin', don: 'sifa', kaplan: 'ayi', ejder: 'mamut', akinci: 'balta', geyik: 'atli', buzcu: 'buyucu', ruh: 'buyuin', ent: 'ayi', sovalye: 'kilic', golem: 'mancinik', elaria: 'jeanne', gorthak: 'boudica', aldemar: 'scipio' }; // kendi kaydı olmayanların sesi
const sahaSes = (ad, x = W / 2, ses = 1) => { if (mod === 'savas') Ses.cal(ESSES[ad] || ad, { ses, x: (x / W - .5) * 1.1 }); };

// ---------- durum ----------
let teslim = 0, direnis = null, pasif = false, canli = null, eskiKopru = '', bakKom = null, ders = null, sonMuzik = false, s, mod = 'menu', savasZorluk = 'orta', sec = null, parmak = null, efekt = [], bakilan = K.yer, kazanc = null, parla = 0, sars = 0, sonVur = 0, sonYaz = 0, bitisT = 0;
const seviye = n => Object.fromEntries([...Object.keys(BIRLIK), ...Object.keys(KOMUTAN), ...Object.keys(BUYU), ...Object.keys(BOSS), 'kale'].map(k => [k, n])), rakipSv = yer => seviye(I.YER[yer].sv);
// Yol ayrımı yalnız yeterli seviyedeki birlikte geçerlidir. Rakip de o seviyedeki arenada rastgele yol seçer
const dalim = () => Object.fromEntries(Object.keys(DAL).filter(k => K.dal[k] !== undefined && (K.sv[k] || 1) >= DAL_SV).map(k => [k, K.dal[k]]));
const rakipDal = sv => sv < DAL_SV ? {} : Object.fromEntries(Object.keys(DAL).map(k => [k, Math.random() * 2 | 0]));
const gosteri = () => { iz.clear(); const a = Object.keys(KOMUTAN); s = Sim.kur({ arena: K.arena, tohum: Date.now() | 0, komutan: [K.komutan, a[(a.indexOf(K.komutan) + 1) % 3]], zeka0: ZORLUK.orta, yer: bakilan, sv: [rakipSv(bakilan), rakipSv(bakilan)], deste: [I.rakipDeste(bakilan), I.rakipDeste(bakilan)] }); for (let i = 0; i < 1650; i++) { Sim.adim(s, 1 / 25); s.olay.length = 0; } efekt = []; };
function goster(m) {
  mod = m; const oyunda = m !== 'menu'; if (!oyunda) vsT = 0; $('vs').hidden = !(vsT > 0 && m === 'savas'); sesPanel(false);
  if (oyunda) $('yerler').hidden = $('lig').hidden = true;
  $('menu').hidden = oyunda; if (!canli || !canli.dort || !oyunda) $('dost').hidden = $('isaret').hidden = $('isaretler').hidden = true; $('ust').hidden = $('alt').hidden = !oyunda; $('ara').hidden = m !== 'dur' && m !== 'son'; $('yardim').hidden = true;
  sec = parmak = null; dersYaz(); if (!oyunda) { menuYaz(); $('ipucu').textContent = ''; } olcule();
}
function basla() {
  if (!K.ders) return dersBasla(); if (K.yarim) return yukle(K.yarim, 'savas'); ligSavas();
}
function antrenman() {
  if (!K.ders) return dersBasla(); const yer = bakilan; if (!I.acik(K.kaz, yer)) return; $('yerler').hidden = true;
  const a = I.rakipKomutan(yer).filter(k => k !== K.komutan); savasZorluk = K.zorluk;
  const hava = I.havaSec(yer);
  s = Sim.kur({ arena: K.arena, tohum: (Math.random() * 2 ** 31) | 0, komutan: [K.komutan, a[Math.random() * a.length | 0]], zorluk: savasZorluk, yer: yer, sv: [{ ...K.sv }, rakipSv(yer)], yil: [{ ...K.yil }, {}], dal: [dalim(), rakipDal(I.YER[yer].sv)], hava, huy: I.huySec(yer), tec: [tecim(), null], deste: [K.desteler[K.dno], I.rakipDeste(yer)] });
  s.antrenman = 1; savasAc();
}
const tecim = () => I.tecEtki(K.tecv, K.tak);
const rastgeleKom = () => { const a = Object.keys(KOMUTAN).filter(k => k !== K.komutan); return a[Math.random() * a.length | 0]; };
// Lig savaşı: rakibin seviyesini ve aklını kademe belirler, arena açılmış arenalardan gelir. Rakip haftanın grubundan bir komutandır
function ligSavas() {
  const Q = I.KADEME[I.kademe(K.kupa.p)], en = ligYer(), yer = Math.random() < .6 ? en : Math.random() * (en + 1) | 0, n = I.ligSv(K.kupa.p), R = grubum().filter(q => !q.ben), k = R[Math.random() * R.length | 0], A = I.rakipKomutan(en).filter(q => q !== K.komutan); savasZorluk = Q.zorluk;
  s = Sim.kur({ arena: 'iki', tohum: (Math.random() * 2 ** 31) | 0, komutan: [K.komutan, A.includes(k.kom) ? k.kom : A[Math.random() * A.length | 0]], zorluk: savasZorluk, yer, sv: [{ ...K.sv }, seviye(n)], yil: [{ ...K.yil }, seviye(I.ligYil(K.kupa.p))], dal: [dalim(), rakipDal(n)], hava: I.havaSec(yer), huy: I.huySec(en), tec: [tecim(), null], deste: [K.desteler[K.dno], I.rakipDeste(en)] });
  s.lig = 1; s.rakip = k.ad; savasAc();
}
// Haftanın grubu: hafta değişince bir önceki haftanın yeri ödüllendirilir
function grubum() {
  const t = I.haftaNo(), G = K.grup; if (!G || G.t !== t || !(G.p >= 0)) { let son = null;
    if (G && G.p > 0 && G.t < t) { const y = I.grupListe(G.t, G.lig, G.p, 1).findIndex(q => q.ben) + 1, o = I.grupOdul(y); son = { y, o }; if (o) { K.altin += o.altin; K.sandiklar[o.sandik]++; } }
    K.grup = { t, p: 0, lig: I.lig(K.kupa.p), son, gor: son ? 0 : 1 }; yaz(); }
  return I.grupListe(K.grup.t, K.grup.lig, K.grup.p, I.haftaOran());
}
// Haftanın savaşı: iki taraf da aynı seviyede ve aynı kurala bağlıdır
const haftam = () => { const t = I.haftaNo(); if (!K.hafta || K.hafta.t !== t) K.hafta = { t, n: 0 }; return I.HAFTALAR[t % I.HAFTALAR.length]; };
function haftaSavas() {
  const h = haftam(), sv = seviye(I.HAFTA_SV), g = h.g || {}, yer = 1 + Math.random() * (I.YER.length - 1) | 0; savasZorluk = 'orta';
  s = Sim.kur({ arena: 'iki', tohum: (Math.random() * 2 ** 31) | 0, komutan: [K.komutan, rastgeleKom()], zorluk: savasZorluk, yer, sv: [sv, sv], dal: [Object.fromEntries(Object.keys(K.dal).map(k => [k, K.dal[k]])), rakipDal(I.HAFTA_SV)], guclu: [g, g], huy: I.huySec(1), deste: h.deste ? [h.deste, h.deste] : [K.desteler[K.dno], I.rakipDeste(I.YER.length - 1)] });
  s.hafta = 1; savasAc();
}
function savasAc() { direnis = null; iz.clear(); efekt = []; bitisT = 0; eskiKopru = ''; goster('savas'); $('ad1').textContent = rakipAd(); if (canli || s.boss || !s.taraf[1].kom) savasDuyur(); else vsAc(); sahaSes(s.boss || 'basla'); sakla(); }
function savasDuyur() { const F = (s.taraf[1].frak || []).indexOf(Math.max(...s.taraf[1].frak || [0])), G = !s.boss && !canli && F >= 0 ? `${FRAKLAR[F].ad} geliyor` : ''; duyur(s.boss ? BOSS[s.boss].ad : HAVA[s.hava].ad && G ? `${HAVA[s.hava].ad}, ${G.toLocaleLowerCase('tr')}` : HAVA[s.hava].ad || G || I.YER[s.yer].ad); }
const rakipAd = () => canli ? canliAd() : s.boss ? 'Boss' : s.rakip || KOMUTAN[s.taraf[1].kom].ad;
let duyuruT;
// Savaştan önce iki komutan karşı karşıya gösterilir; dokununca geçilir. Bu sürede savaş durur
let vsT = 0;
function vsAc() {
  const yan = i => { const T = s.taraf[i], k = T.kom, F = (T.frak || []).indexOf(Math.max(...T.frak || [0])), f = FRAKLAR[T.frak && F >= 0 ? F : FRAK[k]], huy = i && s.zeka[1] && s.zeka[1].huy;
    const d = T.deste.filter(q => BIRLIK[q] || BUYU[q]), sv = Math.round(d.reduce((a, q) => a + ((T.sv || {})[q] || 1), 0) / d.length);
    return `<div class="${i ? 'rakip' : 'ben'}"><img src="${portre(k)}" alt=""><div><b></b><span><img src="img/frak-${f.k}.webp" alt="">${KOMUTAN[k].ad}</span><small>${f.ad}, seviye ${sv}</small>${huy && huy !== 'denge' ? `<small>${HUY[huy].ad}</small>` : ''}</div></div>`; };
  const e = $('vs'); e.innerHTML = yan(1) + `<img class="arma" src="${s.lig ? `img/lig-${I.lig(K.kupa.p)}.webp` : 'img/ik-kupa.webp'}" alt="">` + yan(0);
  e.querySelector('.rakip b').textContent = rakipAd(); e.querySelector('.ben b').textContent = K.adim || 'Sen'; e.hidden = false; vsT = 2.2;
}
function vsKapat() { vsT = 0; $('vs').hidden = true; savasDuyur(); }
$('vs').onclick = () => { if (vsT > 0) vsKapat(); };
 const duyur = m => { $('duyuru').textContent = m; $('duyuru').classList.add('on'); clearTimeout(duyuruT); duyuruT = setTimeout(() => $('duyuru').classList.remove('on'), 1500); };
function ara(tur) {
  goster(tur); $('duyuru').classList.remove('on'); $('araMenu').hidden = false;
  $('araOrdu').hidden = !!canli; $('araMenu').textContent = canli ? (tur === 'dur' ? (canli.dort ? 'Savaştan çık' : 'Teslim ol') : 'Odadan çık') : 'Ana menü'; $('araAna').disabled = false; $('ara').scrollTop = 0; $('araRapor').innerHTML = ''; $('araArma').hidden = true; teslim = 0; $('araTeslim').hidden = !(tur === 'dur' && s.lig && !canli); $('araTeslim').textContent = 'Teslim ol'; document.querySelector('#ara .sesAyar').hidden = tur === 'son';
  if (canli) canliAra(tur); else
  if (tur === 'son' && ders) {
    const ilk = !K.ders; ders = null; if (ilk) { K.altin += 50; K.ders = 1; } K.ogren = 5; yaz();
    $('araBas').textContent = 'Hazırsın'; $('araNot').textContent = 'Kart indirmeyi, emir vermeyi ve komutanını kullanmayı öğrendin. Birlikleri çekmek istersen yolu aşağı kaydır.';
    $('araOdul').textContent = ilk ? '+50 altın' : ''; $('araYeni').textContent = ''; $('araAna').textContent = 'Savaşa gir';
  } else
  if (tur === 'dur') { $('araBas').textContent = 'Duraklatıldı'; $('araNot').textContent = huyNot(); $('araAna').textContent = 'Savaşa dön'; $('araOdul').textContent = $('araYeni').textContent = ''; }
  else {
    const k = s.bitti.kazanan, n = s.bitti.neden;
    $('araBas').textContent = k === 0 ? 'Zafer' : k === 1 ? 'Yenilgi' : 'Berabere';
    $('araNot').textContent = (s.boss ? (k === 0 ? `${BOSS[s.boss].ad} yenildi.` : n === 'sure' ? 'Süre bitti, boss ayakta kaldı.' : 'Kalen yıkıldı.') : n === 'teslim' ? 'Savaşı bıraktın.' : n === 'kale' ? (k === 0 ? 'Rakibin kalesi yıkıldı.' : 'Kalen yıkıldı.') : n === 'kule' ? (k === 0 ? 'Süre bitti, daha çok kule yıktın.' : 'Süre bitti, rakip daha çok kule yıktı.') : 'Uzatmada da kule farkı çıkmadı.') + (s.boss ? ` Süre ${saat(s.t)}.` : ` Skor ${Sim.skor(s, 0)} : ${Sim.skor(s, 1)}, süre ${saat(s.t)}.`);
    $('araOdul').innerHTML = `+${kazanc.altin} altın` + kartSonuc(kazanc.kart);
    $('araYeni').textContent = kazanc.yeni ? `${I.YER[kazanc.yeni].ad} açıldı. Orduna katılanlar: ${[...I.YENI[kazanc.yeni - 1].map(k => BIRLIK[k].ad), ...Object.keys(BUYU).filter(k => I.BUYUYER[k] === kazanc.yeni).map(k => BUYU[k].ad + ' büyüsü'), ...Object.keys(KOMUTAN).filter(k => I.KOMYER[k] === kazanc.yeni).map(k => 'komutan ' + KOMUTAN[k].ad)].join(', ')}.` : '';
    const sandikNot = o => kazanc.sandik ? `${o ? ' ' : ''}${I.SANDIKLAR[kazanc.sandik - 1].ad} kazandın.` : '';
    if (kazanc.sandik) { $('araYeni').textContent += sandikNot($('araYeni').textContent); $('araOdul').insertAdjacentHTML('beforeend', `<img class="odulSandik" src="img/sandik-${kazanc.sandik - 1}.webp" alt="">`); }
    if (kazanc.not && !s.sefer) $('araYeni').textContent = kazanc.not + (kazanc.yeni ? ' ' + $('araYeni').textContent : sandikNot(kazanc.not));
    if (s.lig) $('araOdul').insertAdjacentHTML('afterbegin', ligCik(kazanc));
    if (s.sefer) { $('araYeni').textContent = kazanc.not; $('araAna').textContent = K.sefer ? 'Haritaya dön' : 'Yeni sefere çık'; } else $('araAna').textContent = 'Yeniden savaş';
    if (k >= 0) { $('araArma').hidden = false; $('araArma').src = `img/${k ? 'yenilgi' : 'zafer'}.webp`; } $('araRapor').innerHTML = raporHtml(k);
  }
  $('araIki').hidden = tur === 'dur' || !!s.sefer; $('araDeste').classList.toggle('yeni', !!K.yeniB);
  sesYaz();
}
// Savaş raporu: en çok hasar veren üç kart, yenilgide de rakibin en etkili kartına karşı öneri
const enIyi = i => Object.entries((s.rapor || {})[i] || {}).filter(([k]) => kartBilgi(k) || KOMUTAN[k]).sort((a, b) => b[1][0] - a[1][0]);
function raporHtml(k) {
  const L = enIyi(0).slice(0, 3); if (!L.length) return ''; let h = `<h2>En çok vuranlar</h2><div class="rapor">${L.map(([q, [v, n]]) => `<div><img src="${portre(q)}" alt=""><b>${adi(q)}</b><small>${Math.round(v).toLocaleString('tr')} hasar${n ? `, ${n} devirdi` : ''}</small><span class="cizgi"><i style="width:${v / L[0][1][0] * 100}%"></i></span></div>`).join('')}</div>`;
  if (k === 1 && !s.boss) {
    const r = enIyi(1).map(q => q[0]).find(q => BIRLIK[q]), D = K.desteler[K.dno], A = r ? I.kartlar(K.kaz).filter(q => BIRLIK[q] && BIRLIK[q].iyi[r] > 1).sort((a, b) => D.includes(b) - D.includes(a)).slice(0, 2) : [], O = D.reduce((a, q) => a + (K.sv[q] || 1), 0) / 8, n = (s.taraf[1].sv || {})[r || 'kilic'] || 1;
    const ip = []; if (A.length) ip.push(`Rakip en çok ${adi(r)} ile vurdu. ${A.map(adi).join(' ve ')} ona karşı güçlü${A.some(q => D.includes(q)) ? '' : ', destene alabilirsin'}.`); if (!s.hafta && n - O >= 1) ip.push(`Rakibin ordusu seviye ${n}, desten ortalama ${O.toFixed(1).replace('.', ',')}. Ordum ekranında geliştirebilirsin.`);
    if (ip.length) h += `<p class="oneri">${ip.join(' ')}</p>`;
  }
  return h;
}
// Savaş defteri: son yirmi savaş, Sıralama ekranında görünür
function deftereYaz(k) { const e = enIyi(0)[0]; K.defter.unshift({ t: Date.now(), tur: s.sefer ? 'Sefer' : s.lig ? 'Lig' : s.hafta ? 'Haftanın savaşı' : 'Antrenman', k, ad: s.boss ? BOSS[s.boss].ad : rakipAd(), kom: s.taraf[1].kom || K.komutan, boss: s.boss || '', sk: [Sim.skor(s, 0), Sim.skor(s, 1)], sure: Math.round(s.t), fark: s.lig ? kazanc.fark : 0, iyi: e ? e[0] : '' }); K.defter.length = Math.min(20, K.defter.length); K.seriEn = Math.max(K.seriEn, K.seri); }
const saat = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// ---------- menü ----------
$('komutanlar').innerHTML = Object.entries(KOMUTAN).map(([k, v]) => `<button data-k="${k}" aria-label="${v.ad}"><img src="${portre(k)}" alt=""></button>`).join('');
$('zorluklar').innerHTML = Object.entries(ZORLUK).map(([k, v]) => `<button data-z="${k}">${v.ad}</button>`).join('');
$('arenalar').innerHTML = Object.entries(ARENA).map(([k, v]) => `<button data-a="${k}" aria-label="${v.ad}">${v.yol.length}</button>`).join('');
$('rehber').innerHTML = [...Object.entries(BIRLIK), ...Object.entries(BUYU)].map(([k, v]) => `<div><img src="${portre(k)}" alt=""><span><b>${v.ad}, ${v.bedel} enerji</b>${v.not}</span></div>`).join('');
function menuYaz() {
  for (const b of $('komutanlar').children) { b.classList.toggle('on', b.dataset.k === K.komutan); b.setAttribute('aria-pressed', b.dataset.k === K.komutan); }
  const kk = bakKom || K.komutan, o = KOMUTAN[kk], kAcik = komlar(); $('komNot').innerHTML = `<b>${o.ad}</b> <i>${FRAKLAR[FRAK[kk]].ad}</i> ${kAcik.includes(kk) ? '' : `${I.YER[I.KOMYER[kk]].ad} arenası açılınca ya da sandıktan kartı çıkınca gelir. `}${o.yetenek}: ${o.not}`;
  for (const b of $('komutanlar').children) { b.classList.toggle('kilit', !kAcik.includes(b.dataset.k)); b.classList.toggle('bak', b.dataset.k === bakKom); }
  $('karne').textContent = K.g + K.m + K.b ? `${K.g} galibiyet, ${K.m} yenilgi${K.b ? `, ${K.b} beraberlik` : ''}` : '';
  gunBak(); $('dukkanAc').classList.toggle('yeni', sandikVar() > 0 || !dukkanim().bed); $('gorevAc').classList.toggle('yeni', gorevVar()); const se = $('komutanlar').querySelector('.on'), ko = $('komutanlar'); if (se && !bakKom) ko.scrollLeft = se.offsetLeft - ko.offsetLeft - (ko.clientWidth - se.offsetWidth) / 2; $('devam').hidden = !yarimSavas(); koyT($('basla'), K.yarim ? 'Savaşa dön' : 'Savaşa gir'); koyT($('devam'), K.savas ? 'Yarım savaşa dön' : 'Sefer savaşına dön'); $('desteAc').classList.toggle('yeni', !!K.yeniB); $('orduAc').classList.toggle('yeni', !!K.tecYeni || I.birlikler(K.kaz).some(k => (K.sv[k] || 1) >= DAL_SV && K.dal[k] === undefined) || [...K.desteler[K.dno], K.komutan, 'kale'].some(k => (K.sv[k] || 1) < I.SON_SV && K.altin >= I.bedel(K.sv[k] || 1)));
  grubum(); $('siraAc').classList.toggle('yeni', !K.grup.gor); const p = K.kupa.p, Q = I.KADEME[I.kademe(p)], suren = K.sefer && K.sefer.guc.length;
  $('ligArma').src = `img/lig-${Q.lig}.webp`; $('ligAd').textContent = Q.ad; $('ligAc').querySelector('i').style.width = (Q.son ? (p - Q.kupa) / (Q.son - Q.kupa) * 100 : Math.max(0, p - I.efsOdul(K.efs).kupa)) + '%'; $('ligNot').textContent = `${p} kupa${Q.son ? `, sonraki kademe ${Q.son}` : `, sonraki ödül ${I.efsOdul(K.efs + 1).kupa}`}. Rakip seviyesi ${I.ligSv(p)}`;
  $('yerlerAc').firstElementChild.src = `img/boss-${I.BOSSLAR[suren ? K.sefer.yer : ligYer()]}.webp`; $('yerlerAc').lastElementChild.textContent = suren ? `${I.YER[K.sefer.yer].ad}, durak ${K.sefer.kat + 1}` : 'Boss\'lara karşı yedi durak';
  altinYaz(); sesYaz();
}
function yerlerYaz() {
  for (const b of $('zorluklar').children) { b.classList.toggle('on', b.dataset.z === K.zorluk); b.setAttribute('aria-pressed', b.dataset.z === K.zorluk); }
  for (const b of $('arenalar').children) { b.classList.toggle('on', b.dataset.a === K.arena); b.setAttribute('aria-pressed', b.dataset.a === K.arena); }
  $('seferAc').disabled = !I.acik(K.kaz, bakilan) && !K.sefer; $('seferAc').classList.toggle('suren', !!K.sefer && K.sefer.guc.length > 0); $('seferAc').lastElementChild.textContent = K.sefer && K.sefer.guc.length ? `${I.YER[K.sefer.yer].ad}, durak ${K.sefer.kat + 1}` : `Sonunda ${BOSS[I.BOSSLAR[bakilan]].ad}`; $('seferAc').firstElementChild.src = `img/boss-${I.BOSSLAR[K.sefer && K.sefer.guc.length ? K.sefer.yer : bakilan]}.webp`;
  const Y = I.YER[bakilan], acik = I.acik(K.kaz, bakilan);
  $('yerAd').textContent = Y.ad; $('yerGeri').disabled = !bakilan; $('yerIleri').disabled = !I.YER[bakilan + 1];
  $('yerNot').textContent = acik ? `Rakip seviyesi ${Y.sv}` + (K.bossz[bakilan] ? ', boss yenildi' : '') : `${I.LIGLER[bakilan].ad} lige çıkınca açılır`; $('antrenman').disabled = !acik;
}
const altinYaz = () => { for (const e of document.querySelectorAll('.altin')) e.textContent = K.altin.toLocaleString('tr'); };
const yerSec = d => { bakilan = Math.max(0, Math.min(I.YER.length - 1, bakilan + d)); yerlerYaz(); };
$('yerlerAc').onclick = () => { bakilan = ligYer(); yerlerYaz(); $('yerler').hidden = false; $('yerler').scrollTop = 0; }; $('yerlerKapat').onclick = () => { $('yerler').hidden = true; bakilan = K.yer; menuYaz(); }; $('antrenman').onclick = antrenman;
$('yerGeri').onclick = () => yerSec(-1); $('yerIleri').onclick = () => yerSec(1);

// ---------- teçhizat ----------
let orduSek = 'birlik', tecSec = '';
function tecYaz() {
  const tec = orduSek === 'tec'; for (const b of $('orduSek').children) { b.classList.toggle('on', b.dataset.s === orduSek); b.setAttribute('aria-pressed', b.dataset.s === orduSek); b.classList.toggle('yeni', b.dataset.s === 'tec' && !!K.tecYeni); }
  $('orduList').hidden = tec; $('tecIc').hidden = !tec; if (!tec) return;
  const yuva = i => { const k = K.tak[i]; return `<button data-y="${i}" class="yuva ${k ? nad(k) : 'bos'}" aria-label="${I.YUVA[i]}: ${k ? adi(k) : 'boş'}">${k ? `<img src="${portre(k)}" alt=""><u>${K.tecv[k]}</u>` : ''}<span>${I.YUVA[i]}</span></button>`; };
  const V = Object.keys(I.TEC); let h = `<div class="kusam">${yuva(0)}${yuva(1)}<img class="kim" src="${portre(K.komutan)}" alt="${KOMUTAN[K.komutan].ad}">${yuva(2)}${yuva(3)}</div><p class="cevher"><img src="img/ik-cevher.webp" alt="">${K.cevher.toLocaleString('tr')} cevher</p><p>Takılı parçalar lig, sefer ve antrenman savaşlarında işler. Arkadaş maçında ve haftanın savaşında herkes eşittir.</p>`;
  h += I.YUVA.map((ad, y) => `<h2 id="yuva${y}">${ad}</h2>` + V.filter(k => I.TEC[k].yuva === y).map(k => { const sv = K.tecv[k], tak = K.tak[y] === k, p = sv ? I.tecBedel(k, sv) : I.tecYap(k);
    return `<div class="birim tec ${nad(k)}${sv ? '' : ' yok'}${tak ? ' takili' : ''}"><img src="${portre(k)}" alt=""><div><b>${I.TEC[k].ad}${sv ? `, seviye ${sv}` : ''}</b><small>${I.tecNot(k, sv || 1)}${sv && p ? ` <i>Sonra: ${I.tecNot(k, sv + 1).match(/%?[\d,]+/)[0]}</i>` : ''}</small></div><div class="iki">${sv ? `<button class="tak" data-tak="${k}"${tak ? ' disabled' : ''}>${tak ? 'Takılı' : 'Tak'}</button>` : ''}<button class="cev" data-gel="${k}"${!p || K.cevher < p ? ' disabled' : ''} aria-label="${sv ? p ? `Güçlendir, ${p} cevher` : 'En yüksek seviye' : `Yap, ${p} cevher`}">${p ? `${sv ? '' : 'Yap '}<span class="cevN">${p}</span>` : 'Tam'}</button></div></div>`; }).join('')).join('');
  $('tecIc').innerHTML = h;
}
$('orduSek').onclick = e => { const b = e.target.closest('button'); if (!b) return; orduSek = b.dataset.s; if (orduSek === 'tec') { K.tecYeni = 0; yaz(); } tecYaz(); $('ordu').scrollTop = 0; };
$('tecIc').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.y) return $('yuva' + b.dataset.y).scrollIntoView({ block: 'start', behavior: sakin ? 'auto' : 'smooth' });
  if (b.dataset.tak) { const k = b.dataset.tak; K.tak[I.TEC[k].yuva] = k; Ses.cal('sec'); }
  else { const k = b.dataset.gel, sv = K.tecv[k], p = sv ? I.tecBedel(k, sv) : I.tecYap(k); if (!p || K.cevher < p) return; K.cevher -= p; if (sv) K.tecv[k] = sv + 1; else I.tecEkle(K, k); say('gelistir', 1, 1); Ses.cal('vur'); }
  yaz(); tecYaz();
};

// ---------- lig ekranı ----------
let ligSek = 'yol';
const satir = (i, q) => { const d = document.createElement('div'); d.className = 'sira' + (q.ben ? ' ben' : ''); const y = document.createElement('u'), im = document.createElement('img'), a = document.createElement('b'), p = document.createElement('span'); y.textContent = i; im.alt = ''; im.src = q.kom ? portre(q.kom) : `img/lig-${I.lig(q.kupa || 0)}.webp`; if (!q.kom) im.className = 'arma'; a.textContent = q.ad; p.textContent = (q.kupa ?? q.puan).toLocaleString('tr'); d.append(y, im, a, p); return d; };
async function ligYaz() {
  for (const b of $('ligSek').children) { b.classList.toggle('on', b.dataset.s === ligSek); b.setAttribute('aria-pressed', b.dataset.s === ligSek); }
  const e = $('ligIc'), p = K.kupa.p; e.textContent = '';
  if (ligSek === 'yol') {
    const n = I.kademe(p), en = I.kademe(K.kupa.en); $('ligBilgi').textContent = `${p} kupan var, en yükseği ${K.kupa.en}. Yeni kademenin ödülü çıkınca kendiliğinden gelir.`;
    const E1 = K.efs + 1, efs = I.lig(K.kupa.en) > 4 ? [E1 + 2, E1 + 1, E1].map(n => { const o = I.efsOdul(n); return `<div class="kdm"><img src="img/lig-5.webp" alt=""><div><b>Efsane yolu ${n}</b><small>${o.kupa.toLocaleString('tr')} kupa</small></div><span><img src="img/sandik-${o.sandik}.webp" alt="${I.SANDIKLAR[o.sandik].ad}"><em class="altinN">${o.altin}</em></span></div>`; }).join('') : '';
    e.innerHTML = efs + [...I.KADEME].map((Q, i) => { const l = Q.lig, ac = i % 3 === 0 && l && I.YER[l] ? `<small>${I.YER[l].ad} ve yeni kartlar açılır</small>` : ''; return `<div class="kdm${i === n ? ' simdi' : ''}${i <= en ? ' gecti' : ''}"><img src="img/lig-${l}.webp" alt=""><div><b>${Q.ad}</b><small>${Q.kupa.toLocaleString('tr')} kupa, rakip seviyesi ${Q.sv}</small>${ac}</div>${i ? `<span>${i <= en ? '<em>Alındı</em>' : `<img src="img/sandik-${Q.sandik}.webp" alt="${I.SANDIKLAR[Q.sandik].ad}"><em class="altinN">${Q.altin}</em>`}</span>` : ''}</div>`; }).reverse().join('');
    const s_ = e.querySelector('.simdi'); if (s_) s_.scrollIntoView({ block: 'center' });
  } else if (ligSek === 'grup') {
    const L = grubum(), G = K.grup; $('ligBilgi').textContent = (G.son && !G.gor ? `Geçen haftayı ${G.son.y}. bitirdin${G.son.o ? `, ${G.son.o.altin} altın ve ${I.SANDIKLAR[G.son.o.sandik].ad.toLocaleLowerCase('tr')} kazandın` : ''}. ` : '') + 'Bu hafta kazandığın kupalar sayılır. Rakiplerin bilgisayardır. Birinci kraliyet sandığı, ilk üç altın, ilk on gümüş sandık alır.';
    G.gor = 1; yaz(); L.forEach((q, i) => { const d = satir(i + 1, q.ben ? { ...q, ad: K.adim || 'Sen', kom: K.komutan } : q); if (i < 3) d.classList.add('ilk' + (i + 1)); if (i === 9) d.classList.add('cizgili'); e.append(d); });
  } else if (ligSek === 'defter') {
    const n = K.g + K.m + K.b; $('ligBilgi').textContent = K.defter.length ? 'Son yirmi savaşın.' : 'Oynadığın savaşlar burada birikir.';
    e.innerHTML = `<div class="ozet">${[[n, 'savaş'], [n ? '%' + Math.round(100 * K.g / n) : '0', 'galibiyet'], [K.seriEn, 'en uzun seri'], [K.kupa.en, 'en yüksek kupa']].map(([a, b]) => `<div><b>${a.toLocaleString('tr')}</b><span>${b}</span></div>`).join('')}</div>` + K.defter.map(q => `<div class="def ${q.k === 0 ? 'kazan' : q.k === 1 ? 'kayip' : ''}"><img src="${q.boss ? `img/boss-${q.boss}.webp` : portre(q.kom)}" alt=""><div><b></b><small>${q.tur}, ${saat(q.sure)}${adiVar(q.iyi) ? `. En iyi: ${adi(q.iyi)}` : ''}</small></div><span><b>${q.k === 0 ? 'Zafer' : q.k === 1 ? 'Yenilgi' : 'Berabere'}</b><small>${q.sk[0]} : ${q.sk[1]}${q.fark ? `, ${q.fark > 0 ? '+' : '−'}${Math.abs(q.fark)} kupa` : ''}</small></span></div>`).join('');
    [...e.querySelectorAll('.def')].forEach((x, i) => x.querySelector('b').textContent = K.defter[i].ad);
  } else {
    if (!sitede) { $('ligBilgi').textContent = 'Gerçek oyuncuların sıralaması yalnız erdevelop.com/crownmarch/ adresinde çalışır.'; return; }
    if (!K.siraya) { $('ligBilgi').textContent = 'Katılınca seçtiğin ad ve kupan, oyunu oynayan herkese görünür. İstediğin zaman çıkabilirsin.'; const L = document.createElement('label'), a = document.createElement('input'), b = document.createElement('button'); L.textContent = 'Sıralamadaki adın'; L.htmlFor = 'siraAd'; a.id = 'siraAd'; a.maxLength = 14; a.value = K.adim; a.autocomplete = 'nickname'; b.className = 'yan'; b.textContent = 'Sıralamaya katıl'; b.onclick = () => { K.adim = a.value.trim().slice(0, 14) || 'Oyuncu'; K.siraya = 1; yaz(); siraGonder(); ligYaz(); }; e.append(L, a, b); }
    else $('ligBilgi').textContent = 'Yükleniyor';
    const nerede = ligSek; try { const L = await Ag.siraAl(); if (ligSek !== nerede || $('lig').hidden) return; for (const x of e.querySelectorAll('.sira,.cik')) x.remove(); if (K.siraya) $('ligBilgi').textContent = L.length ? 'Kupa sıralaması. Kupan birkaç savaşta tam olarak işlenir.' : 'Henüz kimse yok, ilk sen ol.'; L.forEach((q, i) => { const d = satir(i + 1, q); if (i < 3) d.classList.add('ilk' + (i + 1)); e.append(d); });
      if (K.siraya) { const b = document.createElement('button'); b.className = 'yan cik'; b.textContent = 'Sıralamadan çık'; b.onclick = async () => { K.siraya = 0; yaz(); clearTimeout(siraT); try { await Ag.siraSil(); } catch (x) { } ligYaz(); }; e.append(b); }
    } catch (x) { if (ligSek === nerede) $('ligBilgi').textContent = 'Sıralamaya ulaşılamadı. İnternetini denetleyip yeniden dene.'; }
  }
}
// Kupayı sıralamaya işler; sunucu her yazışta az değişime izin verdiği için yetişene dek aralıklı sürer
let siraT = 0; function siraGonder() { clearTimeout(siraT); if (!K.siraya || !sitede || pasif) return; Ag.siraYaz(K.adim || 'Oyuncu', K.kupa.p).then(t => { if (!t) siraT = setTimeout(siraGonder, 11000); if (!$('lig').hidden && ligSek === 'oyuncu') ligYaz(); }).catch(() => { }); }
$('ligSek').onclick = e => { const b = e.target.closest('button'); if (b) { ligSek = b.dataset.s; ligYaz(); if (ligSek !== 'yol') $('lig').scrollTop = 0; } };
const ligGir = q => { ligSek = q; $('lig').hidden = false; $('lig').scrollTop = 0; ligYaz(); };
$('ligAc').onclick = () => ligGir('yol'); $('siraAc').onclick = () => ligGir('grup'); $('ligKapat').onclick = () => { $('lig').hidden = true; menuYaz(); };

// ---------- ordu ----------
const ORDU = [...FRAKLAR.map((F, i) => [F.ad, [...Object.keys(BIRLIK), ...Object.keys(BUYU), ...Object.keys(KOMUTAN)].filter(k => FRAK[k] === i)]), ['Kale', ['kale']]];
const orduBilgi = k => k === 'kale' ? { ad: 'Kale ve kuleler', can: 1900, guc: 23 } : kartBilgi(k) || KOMUTAN[k];
// Yıldızlar: 1 yıldız gösterilmez, kartta fazlası görünür
const yildiz = k => K.yil[k] || 1, yz = k => yildiz(k) > 1 ? `<i class="yz" aria-label="${yildiz(k)} yıldız">${'★'.repeat(yildiz(k))}</i>` : '';
$('orduList').innerHTML = ORDU.map(([ad, L], n) => `<h2>${FRAKLAR[n] ? `<img src="img/frak-${FRAKLAR[n].k}.webp" alt="">` : ''}${ad}</h2><section>${L.map(k => `<div class="birim${k === 'kale' ? '' : ' ' + I.NADIR[I.nadir(k)]}" data-k="${k}"><img src="${portre(k)}" alt=""${k === 'kale' ? ' class="bina"' : ''}>${k === 'kale' ? '' : '<em class="mana" role="img"></em>'}<div><b></b><small></small></div><button class="para"></button>${DAL[k] ? `<div class="dal" hidden><p></p>${DAL[k].map((d, i) => `<button data-d="${i}">${d.ad}<span>${d.not}</span></button>`).join('')}</div>` : ''}</div>`).join('')}</section>`).join('');
function orduYaz() {
  altinYaz();
  for (const d of $('orduList').querySelectorAll('.birim')) {
    const k = d.dataset.k; d.hidden = k !== 'kale' && ![...I.kartlar(K.kaz), ...komlar()].includes(k); if (d.hidden) continue; const B = K.dal[k] !== undefined && (K.sv[k] || 1) >= DAL_SV ? Sim.dalli(k, K.dal[k]) : orduBilgi(k), sv = K.sv[k] || 1, tam = sv >= I.SON_SV, p = I.bedel(sv), D = d.querySelector('.dal'), Y = Sim.yildizKat(yildiz(k)), a = q => Math.round(q * Y * Sim.kat(sv)), f = q => tam ? '' : ` <i>+${Math.round(q * Y * Sim.kat(sv + 1)) - a(q)}</i>`, y = yildiz(k), b = d.querySelector('button');
    const M = d.querySelector('.mana'), m = KOMUTAN[k] ? Sim.KOM_BEDEL : B.bedel;
    if (M) { M.textContent = m; M.setAttribute('aria-label', `${m} enerji`); }
    d.querySelector('b').textContent = `${B.ad}, seviye ${sv}`;
    d.querySelector('small').innerHTML = (B.can ? `Can ${a(B.can)}${f(B.can)}<br>` : '') + `${B.sifa ? 'İyileştirme' : 'Vuruş'} ${a(B.guc)}${f(B.guc)}` + (k === 'kale' ? '' : `<br><span class="yildizlar" aria-label="${y} yıldız"><b>${'★'.repeat(y)}</b>${'★'.repeat(5 - y)}</span>${y < I.EN_YILDIZ ? ` ${K.par[k] || 0}/${I.YILDIZ[y - 1]} kart` : ''}`);
    if (D) { D.hidden = sv < DAL_SV; D.classList.toggle('secilmedi', K.dal[k] === undefined); koyT(D.firstElementChild, K.dal[k] === undefined ? 'Yolunu seç' : 'Yolu'); for (const q of D.querySelectorAll('button')) { q.classList.toggle('on', +q.dataset.d === K.dal[k]); q.setAttribute('aria-pressed', +q.dataset.d === K.dal[k]); } }
    b.textContent = tam ? 'En üst' : p; b.classList.toggle('tam', tam); b.disabled = tam || K.altin < p; b.setAttribute('aria-label', tam ? `${B.ad} en üst seviyede` : `${B.ad} geliştir, ${p} altın`);
  }
}
$('orduList').onclick = e => {
  const b = e.target.closest('.birim button'); if (!b || b.disabled) return;
  if (b.dataset.d) { K.dal[b.closest('.birim').dataset.k] = +b.dataset.d; yaz(); orduYaz(); Ses.cal('sec'); return; }
  const k = b.closest('.birim').dataset.k, sv = K.sv[k] || 1; if (!gelistir(k)) return;
  orduYaz(); if (DAL[k] && sv + 1 === DAL_SV) b.closest('.birim').scrollIntoView({ block: 'center', behavior: sakin ? 'auto' : 'smooth' }); Ses.cal('altin');
};
function gelistir(k) { const sv = K.sv[k] || 1, p = I.bedel(sv); if (sv >= I.SON_SV || K.altin < p) return false; K.altin -= p; K.sv[k] = sv + 1; say('gelistir', 1, 1); yaz(); return true; }
$('orduList').addEventListener('click', e => { const b = e.target.closest('.birim'); if (b && !e.target.closest('button,.dal') && b.dataset.k !== 'kale') kartAc(b.dataset.k); });
// ---------- kart sayfası ----------
let kartK = '';
const HIZ = h => h >= 45 ? 'Çok hızlı' : h >= 35 ? 'Hızlı' : h >= 24 ? 'Normal' : 'Yavaş', MENZIL = m => m < 30 ? 'Yakın' : m < 90 ? 'Orta' : m < 110 ? 'Uzak' : 'Çok uzak';
function kartAc(k) { kartK = k; kartYaz(); $('kartSayfa').hidden = false; $('kartSayfa').scrollTop = 0; }
function kartYaz() {
  const k = kartK, kom = !!KOMUTAN[k], buyu = BUYU[k], sv = K.sv[k] || 1, var_ = [...I.kartlar(K.kaz), ...komlar()].includes(k), y = yildiz(k), F = FRAKLAR[FRAK[k]];
  const B = kom ? KOMUTAN[k] : K.dal[k] !== undefined && sv >= DAL_SV ? Sim.dalli(k, K.dal[k]) : kartBilgi(k), a = q => Math.round(q * Sim.yildizKat(y) * Sim.kat(sv)), son = sv >= I.SON_SV, p = I.bedel(sv);
  const sat = [['Enerji', kom ? Sim.KOM_BEDEL : B.bedel], B.can && ['Can', a(B.can)], [B.sifa ? 'İyileştirme' : 'Vuruş', a(B.guc)], B.saniye && ['Saniyede', a(B.saniye)], B.ara && !buyu && !B.sifa && ['Saniyede hasar', Math.round(a(B.guc) / B.ara * (B.adet || 1))], B.adet > 1 && ['Asker', B.adet], B.hiz && ['Hız', HIZ(B.hiz)], B.menzil && ['Menzil', MENZIL(B.menzil)], buyu && ['Alan', B.r > 60 ? 'Geniş' : B.r > 50 ? 'Orta' : 'Dar']].filter(Boolean);
  const iyi = Object.keys(B.iyi || {}).filter(q => q && B.iyi[q] > 1), kotu = Object.keys(BIRLIK).filter(q => (BIRLIK[q].iyi || {})[k] > 1), dizi = (ad, L) => L.length ? `<h2>${ad}</h2><div class="karsi">${L.map(q => q === 'bina' ? '<div><img src="img/main.webp" alt="" class="bina"><span>Kuleler</span></div>' : `<button data-kart="${q}"><img src="${portre(q)}" alt=""><span>${adi(q)}</span></button>`).join('')}</div>` : '';
  $('kartIc').innerHTML = `<div class="kartBas ${nad(k)}"><img src="${portre(k)}" alt=""><div><h1 id="kartAd">${adi(k)}</h1><p><img src="img/frak-${F.k}.webp" alt="">${F.ad}, ${I.NADIRAD[I.nadir(k)].toLocaleLowerCase('tr')}</p><p class="yildizlar" aria-label="${y} yıldız"><b>${'★'.repeat(y)}</b>${'★'.repeat(5 - y)}</p><p>${var_ ? `Seviye ${sv}${y < I.EN_YILDIZ ? `, yıldız için ${K.par[k] || 0}/${I.YILDIZ[y - 1]} kart` : ''}` : `${I.YER[kom ? I.KOMYER[k] : I.kartYeri(k)].ad} açılınca gelir`}</p></div></div>`
    + `<p>${kom ? `<b>${B.yetenek}:</b> ` : ''}${B.not}${UYUMU[k] ? ` ${adi(UYUMU[k].es)} ile uyumlu.` : ''}</p><div class="ozellik">${sat.map(([n, v]) => `<div><span>${n}</span><b>${typeof v === 'number' ? v.toLocaleString('tr') : v}</b></div>`).join('')}</div>`
    + dizi('Güçlü olduğu', iyi) + dizi('Zayıf olduğu', kotu)
    + (DAL[k] ? `<h2>${DAL_SV}. seviye yolları</h2><div class="yollar">${DAL[k].map((d, i) => `<div class="${K.dal[k] === i && sv >= DAL_SV ? 'on' : ''}"><b>${d.ad}</b>${d.not}</div>`).join('')}</div>` : '')
    + (var_ ? `<button id="kartGel" class="para genis"${son || K.altin < p ? ' disabled' : ''} aria-label="${son ? 'En üst seviye' : `Geliştir, ${p} altın`}">${son ? 'En üst seviye' : p.toLocaleString('tr')}</button>` : '');
}
$('kartIc').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.kart) { kartAc(b.dataset.kart); Ses.cal('sec'); } else if (b.id === 'kartGel' && gelistir(kartK)) { Ses.cal('altin'); kartYaz(); } };
$('kartKapat').onclick = () => { $('kartSayfa').hidden = true; if (!$('ordu').hidden) orduYaz(); if (!$('deste').hidden) desteIsaret(); };
// Kale görünümü: her boss ilk yenilişinde bir tane verir
$('orduList').insertAdjacentHTML('beforeend', '<h2>Kale görünümü</h2><div id="kaleler"></div>');
function kaleYaz() {
  $('kaleler').innerHTML = ['main', ...I.KALELER].map((k, i) => { const var_ = !i || K.bossz[i - 1], ad = i ? `${BOSS[I.BOSSLAR[i - 1]].ad} yenilince gelir` : 'İlk kale'; return `<button data-kale="${k}" class="${K.kale === k ? 'on' : ''}${var_ ? '' : ' kilit'}"${var_ ? '' : ' disabled'} aria-pressed="${K.kale === k}" aria-label="${ad}"><img src="img/${k}.webp" alt=""><span>${var_ ? (K.kale === k ? 'Seçili' : 'Seç') : BOSS[I.BOSSLAR[i - 1]].ad}</span></button>`; }).join('');
}
$('orduList').addEventListener('click', e => { const b = e.target.closest('[data-kale]'); if (b && !b.disabled) { K.kale = b.dataset.kale; yaz(); kaleYaz(); Ses.cal('sec'); } });
const orduAc = () => { orduYaz(); tecYaz(); kaleYaz(); $('ordu').hidden = false; $('ordu').scrollTop = 0; };
$('orduAc').onclick = $('araOrdu').onclick = orduAc;
$('orduKapat').onclick = () => { $('ordu').hidden = true; altinYaz(); };
// ---------- günlük görevler ve sandık ----------
const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function gorevAl(g) { if (g.al || g.n < I.GOREVLER[g.i].n) return 0; g.al = 1; const a = I.gorevOdul(K.yer); K.altin += a; K.cevher += I.GOREV_CEVHER; if (!K.gun.hepsi && K.gun.g.every(x => x.al)) { K.gun.hepsi = 1; K.sandiklar[1]++; } return a; }
// Gün değişince yeni görevler gelir; bitip de alınmamış ödüller kaybolmaz
function gunBak() { const t = bugun(); if (K.gun && K.gun.t === t) return; if (K.gun) K.gun.g.forEach(gorevAl); K.gun = I.gunluk(t); yaz(); }
// Görev sayaçları. Savaş dışındaki işlerde (sandık, geliştirme) dis verilir
const haftaligim = () => { const t = I.haftaNo(); if (!K.haftalik || K.haftalik.t !== t || !Array.isArray(K.haftalik.g)) { if (K.haftalik && Array.isArray(K.haftalik.g)) K.haftalik.g.forEach(haftalikAl); K.haftalik = I.haftalikKur(t); yaz(); } return K.haftalik; };
function say(ad, n = 1, dis = 0) {
  if (!dis && (ders || mod !== 'savas')) return; gunBak(); K.sayac[ad] = (K.sayac[ad] || 0) + n;
  for (const [L, T] of [[K.gun.g, I.GOREVLER], [haftaligim().g, I.HAFTALIK]]) for (const g of L) { const G = T[g.i]; if (G.say !== ad || g.n >= G.n) continue; g.n = Math.min(G.n, g.n + n); if (g.n >= G.n && !dis && !s.bitti) duyur('Görev tamam'); }
}
function haftalikAl(g) { if (g.al || g.n < I.HAFTALIK[g.i].n) return 0; g.al = 1; const o = I.haftalikOdul(K.yer); K.altin += o.altin; K.cevher += o.cevher; if (!K.haftalik.hepsi && K.haftalik.g.every(x => x.al)) { K.haftalik.hepsi = 1; K.sandiklar[2]++; } return 1; }
// Başarı: her çağrıda sıradaki basamağın ödülünü verir
const basariHazir = B => { const n = K.basari[B.say] || 0; return n < B.n.length && (K.sayac[B.say] || 0) >= B.n[n]; };
function basariAl(B) { if (!basariHazir(B)) return 0; const n = K.basari[B.say] || 0, o = I.BASARI_ODUL[n]; K.basari[B.say] = n + 1; K.altin += o.altin; K.cevher += o.cevher; if (o.sandik !== undefined) K.sandiklar[o.sandik]++; return 1; }
const gorevVar = () => K.gun.g.some(g => !g.al && g.n >= I.GOREVLER[g.i].n) || haftaligim().g.some(g => !g.al && g.n >= I.HAFTALIK[g.i].n) || I.BASARI.some(basariHazir);
const adi = k => (kartBilgi(k) || KOMUTAN[k] || I.TEC[k]).ad;
const adiVar = k => !!(kartBilgi(k) || KOMUTAN[k]);
const kartVer = k => I.kartEkle(K, k, !!KOMUTAN[k] && !komlar().includes(k));
const kartYazi = x => x.tec ? 'Yeni teçhizat' : x.cevher ? `+${x.cevher} cevher` : x.yeni ? 'Orduna katıldı' : x.yildiz ? `${x.y} yıldız oldu` : x.altin ? `+${x.altin} altın` : `${x.n}/${x.g} kart`;
const nad = k => I.NADIR[I.nadir(k)];
const kartKutu = (x, i = 0) => `<div class="${nad(x.k)}${x.yeni || x.yildiz ? ' parlak' : ''}" style="animation-delay:${.25 + i * .12}s">${x.kac > 1 ? `<u>×${x.kac}</u>` : ''}<img src="${portre(x.k)}" alt=""${I.TEC[x.k] ? ' class="esya"' : ''}><b>${adi(x.k)}</b><span>${kartYazi(x)}</span></div>`;
const kartSonuc = L => L && L.length ? `<div class="cikan">${L.map(kartKutu).join('')}</div>` : '';
let gorSek = 'gun';
const gorevHtml = (ad, n, N, al, dugme, i, ek = '') => `<div class="gorev${!al && n >= N ? ' hazir' : ''}"><div><b>${ad}</b><span class="cizgi"><i style="width:${Math.min(100, n / N * 100)}%"></i></span><small>${Math.min(n, N).toLocaleString('tr')} / ${N.toLocaleString('tr')}</small></div><button class="odul${al ? ' tam' : ''}" data-i="${i}"${al || n < N ? ' disabled' : ''} aria-label="${al ? 'Ödül alındı' : ad + ' ödülü'}">${al ? 'Alındı' : dugme}</button></div>`;
const odulHtml = o => `<span class="altinN">${o.altin}</span>${o.cevher ? `<span class="cevN">${o.cevher}</span>` : ''}${o.sandik !== undefined ? `<img src="img/sandik-${o.sandik}.webp" alt="${I.SANDIKLAR[o.sandik].ad}">` : ''}`;
function gorevYaz() {
  gunBak(); altinYaz(); const H7 = haftaligim();
  for (const b of $('gorSek').children) { const z = b.dataset.s; b.classList.toggle('on', z === gorSek); b.setAttribute('aria-pressed', z === gorSek); b.classList.toggle('yeni', z === 'gun' ? K.gun.g.some(g => !g.al && g.n >= I.GOREVLER[g.i].n) : z === 'hafta' ? H7.g.some(g => !g.al && g.n >= I.HAFTALIK[g.i].n) : I.BASARI.some(basariHazir)); }
  $('hafta').hidden = $('haftaBas').hidden = gorSek !== 'hafta';
  if (gorSek === 'gun') {
    $('gorevList').innerHTML = K.gun.g.map((g, i) => gorevHtml(I.GOREVLER[g.i].ad, g.n, I.GOREVLER[g.i].n, g.al, odulHtml({ altin: I.gorevOdul(K.yer), cevher: I.GOREV_CEVHER }), i)).join('');
    $('gorevNot').textContent = K.gun.hepsi ? 'Bugünün görevleri bitti. Yenileri gece yarısı gelir.' : 'Hepsinin ödülünü alınca gümüş sandık kazanırsın.';
  } else if (gorSek === 'hafta') {
    $('gorevList').innerHTML = H7.g.map((g, i) => gorevHtml(I.HAFTALIK[g.i].ad, g.n, I.HAFTALIK[g.i].n, g.al, odulHtml(I.haftalikOdul(K.yer)), i)).join('');
    $('gorevNot').textContent = H7.hepsi ? 'Bu haftanın görevleri bitti. Yenileri pazartesi gelir.' : 'Üçünün de ödülünü alınca altın sandık kazanırsın.';
    const h = haftam(), H = K.hafta, [ad, not, cz, say_] = $('hafta').firstElementChild.children; ad.textContent = h.ad; not.textContent = h.not; cz.firstElementChild.style.width = H.n / I.HAFTA_GEREK * 100 + '%'; say_.textContent = H.n < I.HAFTA_GEREK ? `${H.n} / ${I.HAFTA_GEREK} galibiyet. Ödül ${I.HAFTA_ALTIN} altın ve altın sandık` : 'Ödülünü aldın. Yeni kural pazartesi gelir.';
  } else {
    // Ödülü hazır olanlar önde, bitenler sonda
    const L = I.BASARI.map((B, i) => [B, i, K.basari[B.say] || 0]).sort((a, b) => basariHazir(b[0]) - basariHazir(a[0]) || (a[2] >= 4) - (b[2] >= 4));
    $('gorevList').innerHTML = L.map(([B, i, n]) => { const z = Math.min(n, 3), bit = n >= 4; return gorevHtml(`${B.ad} <em>${['I', 'II', 'III', 'IV'][z]}</em>`, K.sayac[B.say] || 0, B.n[z], bit, odulHtml(I.BASARI_ODUL[z]), i); }).join('');
    $('gorevNot').textContent = 'Başarılar sıfırlanmaz. Her birinin dört basamağı var, ödülü gittikçe büyür.';
  }
}
$('gorevList').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const i = +b.dataset.i; if (gorSek === 'gun' ? gorevAl(K.gun.g[i]) : gorSek === 'hafta' ? haftalikAl(K.haftalik.g[i]) : basariAl(I.BASARI[i])) { Ses.cal('altin'); yaz(); gorevYaz(); } };
$('gorSek').onclick = e => { const b = e.target.closest('button'); if (b) { gorSek = b.dataset.s; gorevYaz(); } };
// ---------- dükkân ve sandıklar ----------
const dukkanim = () => { const t = bugun(); if (!K.dukkan || K.dukkan.t !== t || !Array.isArray(K.dukkan.al)) K.dukkan = { t, yer: K.yer, kart: I.gunKart(t, K.yer, I.kartlar(K.kaz)), al: [0, 0, 0], bed: 0 }; return K.dukkan; };
const icerik = t => { const S = I.SANDIKLAR[t]; return `${S.kart} kart` + (S.en.length ? `, ${S.en.filter(n => n === S.en[0]).length} ${I.NADIRAD[S.en[0]].toLocaleLowerCase('tr')} kesin` : '') + (S.kom === 1 ? ', 1 komutan kesin' : '') + (S.tec === 1 ? ', 1 teçhizat kesin' : `, %${Math.round(S.tec * 100)} teçhizat`); };
function dukkanYaz() {
  const D = dukkanim(); altinYaz();
  $('sandikVar').innerHTML = I.SANDIKLAR.map((S, t) => `<button data-t="${t}"${K.sandiklar[t] ? '' : ' disabled'} aria-label="${S.ad}, ${K.sandiklar[t]} tane"><img src="img/sandik-${t}.webp" alt=""><b>${S.ad.split(' ')[0]}</b><u>${K.sandiklar[t]}</u></button>`).join('');
  const k = I.GEREK_SANDIK - K.sandikG; $('sandikNot').textContent = `${sandikVar() ? 'Açmak için sandığa dokun. ' : ''}${k} galibiyet sonra ${I.SANDIKLAR[I.siradaki(K.sandikN)].ad.toLocaleLowerCase('tr')} gelir.`;
  const gi = K.giris % 7; $('giris').innerHTML = I.GIRIS.map((o, i) => `<div class="${i < gi || !gi && D.bed && K.giris ? 'al' : i === gi && !D.bed ? 'on' : ''}"><span>${i + 1}. gün</span><img src="img/sandik-${o.sandik}.webp" alt="${I.SANDIKLAR[o.sandik].ad}"><b>${o.altin ? `+${o.altin}` : o.cevher ? `<i>+${o.cevher}</i>` : ''}</b></div>`).join(''); const go = I.GIRIS[gi]; $('girisNot').textContent = `${gi + 1}. gün: ${I.SANDIKLAR[go.sandik].ad.toLocaleLowerCase('tr')}${go.altin ? ` ve ${go.altin} altın` : go.cevher ? ` ve ${go.cevher} cevher` : ''}`;
  $('bedava').disabled = !!D.bed; $('bedava').textContent = D.bed ? 'Yarın yenisi gelir' : 'Bedava al';
  $('gunKart').innerHTML = D.kart.map((x, i) => `<div class="${nad(x.k)}"><img src="${portre(x.k)}" alt=""><b>${adi(x.k)}</b><span>${I.NADIRAD[I.nadir(x.k)]}</span><button class="para${D.al[i] ? ' tam' : ''}" data-i="${i}"${D.al[i] || K.altin < x.fiyat ? ' disabled' : ''} aria-label="${adi(x.k)} kartı, ${D.al[i] ? 'alındı' : x.fiyat + ' altın'}">${D.al[i] ? 'Alındı' : x.fiyat}</button></div>`).join('');
  $('sandikSat').innerHTML = I.SANDIKLAR.map((S, t) => { const p = I.sandikFiyat(t, K.yer); return `<div class="satis s${t}"><img src="img/sandik-${t}.webp" alt=""><div><b>${S.ad}</b><small>${icerik(t)}</small></div><button class="para" data-t="${t}"${K.altin < p ? ' disabled' : ''} aria-label="${S.ad}, ${p} altın">${p.toLocaleString('tr')}</button></div>`; }).join('');
}
$('dukkanAc').onclick = () => { dukkanYaz(); $('dukkan').hidden = false; $('dukkan').scrollTop = 0; };
$('dukkanKapat').onclick = () => { $('dukkan').hidden = true; menuYaz(); };
$('bedava').onclick = () => { const D = dukkanim(); if (D.bed) return; D.bed = 1; const o = I.GIRIS[K.giris++ % 7]; K.altin += o.altin || 0; K.cevher += o.cevher || 0; K.sandiklar[o.sandik]++; sandikGir(o.sandik, o); };
$('gunKart').onclick = e => { const b = e.target.closest('button'), D = dukkanim(); if (!b || b.disabled) return; const x = D.kart[+b.dataset.i]; if (D.al[+b.dataset.i] || K.altin < x.fiyat) return; K.altin -= x.fiyat; D.al[+b.dataset.i] = 1; const o = kartVer(x.k); yaz(); dukkanYaz(); sahneAc(null, [o], 0); };
$('sandikSat').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const t = +b.dataset.t, p = I.sandikFiyat(t, K.yer); if (K.altin < p) return; K.altin -= p; K.sandiklar[t]++; sandikGir(t); };
$('sandikVar').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) sandikGir(+b.dataset.t); };
// Açılan sandığın içi hemen kayda geçer; sahne yalnız gösterir, yarıda kapansa da ödül durur
function sandikGir(t, ek = {}) {
  if (!K.sandiklar[t]) return; const o = I.sandikAc(t, K.yer, I.kartlar(K.kaz)); K.sandiklar[t]--; K.altin += o.altin; K.cevher += o.cevher; say('sandik', 1, 1); const L = [];
  for (const k of o.kartlar) { const x = kartVer(k), v = L.find(q => q.k === k); if (!v) L.push({ ...x, kac: 1 }); else Object.assign(v, x, { kac: v.kac + 1, yildiz: x.yildiz || v.yildiz, yeni: v.yeni }); }
  if (o.tec) { const x = I.tecEkle(K, o.tec); if (x.yeni) K.tecYeni = 1; L.push({ ...x, kac: 1 }); }
  yaz(); dukkanYaz(); sahneAc(t, L, o.altin + (ek.altin || 0), o.cevher + (ek.cevher || 0));
}
// Sahne: kapalı sandık → dokununca açılır → kartlar tek tek → hepsi bir arada
let S_ = null;
const sahnePara = S => `<div class="altinCik">+${S.altin} altın${S.cevher ? `<i>+${S.cevher} cevher</i>` : ''}</div>`;
function sahneAc(t, L, altin, cevher = 0) { S_ = { t, L, altin, cevher, n: -1, bek: 0 }; const e = $('sandikSahne'); e.className = 'kat s' + (t ?? 0); $('sahneRes').hidden = t === null; if (t !== null) $('sahneRes').src = `img/sandik-${t}.webp`; $('sahneKart').innerHTML = ''; $('sahneAd').textContent = t === null ? 'Yeni kart' : I.SANDIKLAR[t].ad; $('sahneNot').textContent = 'Açmak için dokun'; $('sahneGec').hidden = true; $('sahneKapat').hidden = true; e.hidden = false; if (t === null) sahneSon(); }
function sahneIler() {
  const S = S_; if (!S || S.bek || S.n > S.L.length) return; const e = $('sandikSahne');
  if (S.n < 0) { S.bek = 1; e.classList.add('sars'); Ses.cal('sec'); setTimeout(() => { if (S_ !== S) return; S.bek = 0; S.n = 0; e.classList.remove('sars'); e.classList.add('acik'); $('sahneRes').src = `img/sandik-${S.t}-ac.webp`; Ses.cal('altin'); $('sahneKart').innerHTML = sahnePara(S); $('sahneNot').textContent = `${S.L.length} çeşit kart, dokun`; $('sahneGec').hidden = false; }, sakin ? 0 : 520); return; }
  if (S.n >= S.L.length) return sahneSon();
  const x = S.L[S.n++]; $('sahneKart').innerHTML = `<div class="buyuk ${nad(x.k)}">${x.kac > 1 ? `<u>×${x.kac}</u>` : ''}<img src="${portre(x.k)}" alt=""${I.TEC[x.k] ? ' class="esya"' : ''}><b>${adi(x.k)}</b><em>${I.NADIRAD[I.nadir(x.k)]}</em><span>${kartYazi(x)}</span></div>`;
  $('sahneNot').textContent = S.n < S.L.length ? `Kalan ${S.L.length - S.n}` : 'Devam etmek için dokun'; Ses.cal(x.yeni || x.yildiz || I.nadir(x.k) > 1 ? 'yetenek' : 'sec');
}
function sahneSon() { const S = S_; S.n = S.L.length + 1; $('sandikSahne').classList.add('bitti'); $('sahneKart').innerHTML = (S.altin ? sahnePara(S) : '') + `<div class="cikan">${S.L.map(kartKutu).join('')}</div>`; $('sahneNot').textContent = ''; $('sahneGec').hidden = true; $('sahneKapat').hidden = false; if (S.t === null) Ses.cal('altin'); }
$('sandikSahne').onclick = e => { if (!e.target.closest('button')) sahneIler(); };
$('sahneGec').onclick = sahneSon; $('sahneKapat').onclick = () => { if (S_ && S_.n < 0) return sahneIler(); S_ = null; $('sandikSahne').hidden = true; dukkanYaz(); };
$('haftaGir').onclick = () => { $('gorev').hidden = true; K.ders ? haftaSavas() : dersBasla(); };
$('gorevAc').onclick = () => { if (!K.gun || !K.gun.g.some(g => !g.al && g.n >= I.GOREVLER[g.i].n)) gorSek = haftaligim().g.some(g => !g.al && g.n >= I.HAFTALIK[g.i].n) ? 'hafta' : I.BASARI.some(basariHazir) ? 'basari' : 'gun'; else gorSek = 'gun'; gorevYaz(); $('gorev').hidden = false; $('gorev').scrollTop = 0; };
$('gorevKapat').onclick = () => { $('gorev').hidden = true; menuYaz(); };
// ---------- deste ----------
// Desteden bir, dışarıdan bir karta dokununca yer değiştirirler; değişiklik hemen kaydedilir
let dSec = [null, null], frakSuz = -1; // frakSuz: diğer kartlardan yalnız bu fraksiyon gösterilir
const kartHtml = (k, kilit) => `<button data-k="${k}" class="${nad(k)}${kilit ? ' kilit' : ''}"><img src="${portre(k)}" alt=""><b>${kartBilgi(k).bedel}</b>${yz(k)}<img class="frk" src="img/frak-${FRAKLAR[FRAK[k]].k}.webp" alt="${FRAKLAR[FRAK[k]].ad}"><span>${adi(k)}</span></button>`;
function desteYaz() {
  const D = K.desteler[K.dno], A = I.kartlar(K.kaz), DIS = [...Object.keys(BIRLIK), ...Object.keys(BUYU)].filter(k => !D.includes(k) && (frakSuz < 0 || FRAK[k] === frakSuz)).sort((a, b) => A.includes(b) - A.includes(a) || FRAK[a] - FRAK[b]);
  $('desteNo').innerHTML = [0, 1, 2].map(i => `<button data-i="${i}" class="${i === K.dno ? 'on' : ''}" aria-pressed="${i === K.dno}">${i + 1}. deste</button>`).join('');
  $('desteIc').innerHTML = D.map(k => kartHtml(k)).join(''); $('desteDis').innerHTML = DIS.map(k => kartHtml(k, !A.includes(k))).join('');
  $('desteOrt').textContent = 'Ortalama enerji ' + (D.reduce((a, k) => a + kartBilgi(k).bedel, 0) / 8).toFixed(1).replace('.', ',');
  const say = Sim.frakSay(D, K.komutan);
  $('frakSec').innerHTML = FRAKLAR.map((F, i) => { const z = Sim.frakDuzey(say[i]); return `<button data-f="${i}" class="${i === frakSuz ? 'on' : ''}${z ? ' var' : ''}" aria-pressed="${i === frakSuz}"><img src="img/frak-${F.k}.webp" alt=""><b>${F.ad}</b><small>${say[i]} / ${FRAK_ESIK[z] || FRAK_ESIK[1]}</small></button>`; }).join('');
  const et = FRAKLAR.map((F, i) => [F, Sim.frakDuzey(say[i])]).filter(q => q[1]); $('frakNot').textContent = (et.length ? et.map(([F, z]) => `${F.ad}: ${F.not[z - 1]}`).join(' ') : `Komutanınla birlikte aynı fraksiyondan ${FRAK_ESIK[0]} kart olunca o fraksiyonun kartları güçlenir.`) + (et.some(q => q[1] > 1) ? '' : et.length ? ` ${FRAK_ESIK[1]} kartta etkisi iki katına çıkar.` : '');
  // Bu destede ikisi de bulunan uyumlar önde ve parlak
  $('uyumlar').innerHTML = UYUM.map(U => [U.k.filter(k => D.includes(k)).length, U]).sort((a, b) => b[0] - a[0]).map(([n, U]) => `<div class="${n > 1 ? 'on' : ''}">${U.k.map(k => `<img src="${portre(k)}" alt="${adi(k)}"${D.includes(k) ? '' : ' class="yok"'}>`).join('')}<span><b>${U.ad}</b>${U.not}</span></div>`).join('');
  desteIsaret();
}
// Kartın o anki seviye, yıldız ve yolla gerçek değerleri
function kartDeger(k) {
  const sv = K.sv[k] || 1, B = K.dal[k] !== undefined && sv >= DAL_SV ? Sim.dalli(k, K.dal[k]) : orduBilgi(k), a = q => Math.round(q * Sim.yildizKat(yildiz(k)) * Sim.kat(sv));
  return [`Seviye ${sv}`, B.can && `Can ${a(B.can)}`, B.guc && `${B.sifa ? 'İyileştirme' : 'Vuruş'} ${a(B.guc)}`, B.saniye && `Saniyede ${a(B.saniye)}`, B.adet > 1 && `${B.adet} asker`].filter(Boolean).map(q => `<span>${q}</span>`).join('');
}
function desteIsaret() {
  ['desteIc', 'desteDis'].forEach((id, i) => { for (const b of $(id).children) { b.classList.toggle('on', b.dataset.k === dSec[i]); b.setAttribute('aria-pressed', b.dataset.k === dSec[i]); } });
  const k = dSec[1] || dSec[0]; $('desteBilgi').hidden = !k; const kilit = k && !I.kartlar(K.kaz).includes(k);
  $('desteNot').innerHTML = k ? `<b>${adi(k)}</b> ${FRAKLAR[FRAK[k]].ad}<span class="deger">${kartDeger(k)}</span>${kartBilgi(k).not} ${UYUMU[k] ? `${adi(UYUMU[k].es)} ile uyumlu. ` : ''}` + (kilit ? `${I.YER[I.kartYeri(k)].ad} açılınca gelir.` : dSec[0] ? 'Yerine geçecek karta dokun.' : 'Desteden çıkacak karta dokun.') : 'Değiştirmek için desteden bir, aşağıdan bir karta dokun.';
}
const desteDokun = n => e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, kilit = b.classList.contains('kilit');
  dSec[n] = dSec[n] === k ? null : k; if (kilit) dSec[0] = null; else if (n === 0 && dSec[1] && !I.kartlar(K.kaz).includes(dSec[1])) dSec[1] = null; Ses.cal(kilit ? 'olmaz' : 'sec');
  const DS = K.desteler[K.dno]; if (dSec[0] && dSec[1] && BUYU[dSec[1]] && !BUYU[dSec[0]] && DS.filter(q => BUYU[q]).length >= I.EN_BUYU) { dSec = [null, null]; desteIsaret(); Ses.cal('olmaz'); $('desteNot').textContent = `Bir destede en çok ${I.EN_BUYU} büyü olur. Çıkaracağın kartı büyülerden seç.`; return; }
  if (dSec[0] && dSec[1]) { const D = DS; D[D.indexOf(dSec[0])] = dSec[1]; const yeni = dSec[1]; dSec = [null, null]; yaz(); desteYaz(); Ses.cal(ESSES[yeni] || yeni); $('desteNot').innerHTML = `<b>${adi(yeni)}</b> desteye girdi.`; } else desteIsaret();
};
$('desteBilgi').onclick = () => { const k = dSec[1] || dSec[0]; if (k) kartAc(k); };
$('desteIc').onclick = desteDokun(0); $('desteDis').onclick = desteDokun(1);
$('frakSec').onclick = e => { const b = e.target.closest('button'); if (!b) return; frakSuz = frakSuz === +b.dataset.f ? -1 : +b.dataset.f; dSec = [null, null]; desteYaz(); };
$('desteNo').onclick = e => { const b = e.target.closest('button'); if (b) { K.dno = +b.dataset.i; dSec = [null, null]; yaz(); desteYaz(); } };
const desteAc = () => { dSec = [null, null]; frakSuz = -1; K.yeniB = 0; yaz(); desteYaz(); $('deste').hidden = false; $('deste').scrollTop = 0; };
$('desteAc').onclick = $('araDeste').onclick = desteAc; $('desteKapat').onclick = () => { $('deste').hidden = true; menuYaz(); };
$('komutanlar').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (komlar().includes(k)) { K.komutan = k; bakKom = null; yaz(); Ses.cal('sec'); } else { bakKom = k; Ses.cal('olmaz'); } menuYaz(); };
$('arenalar').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.a !== K.arena) { K.arena = b.dataset.a; yaz(); yerlerYaz(); } };
$('zorluklar').onclick = e => { const b = e.target.closest('button'); if (b) { K.zorluk = b.dataset.z; yaz(); yerlerYaz(); } };
const yaz = () => { if (!pasif && !window.__seriYukleniyor) try { localStorage.setItem(ANAHTAR, JSON.stringify(K)); } catch (e) { } };
// Aynı anda yalnız bir sekme kaydeder: yenisi açılınca eskisi durur, yoksa eski kayıt yenisini ezer
const SEKME = 'crownmarch-sekme';
try { localStorage.setItem(SEKME, Date.now() + ':' + Math.random()); } catch (e) { }
addEventListener('storage', e => { if (e.key !== SEKME || pasif) return; pasif = true; if (mod === 'savas' && !canli) ara('dur'); Ses.efektDuzey(0); Ses.muzikDuzey(0); $('sekme').hidden = false; });
$('sekmeAl').onclick = () => location.reload();
// Telefonun geri tuşu: açık ekranı kapatır, savaşta duraklatır. Kapatacak bir şey kalmayınca sayfadan çıkar
const geriIs = () => {
  if (pasif) return null; if (!$('sesPanel').hidden) return () => sesPanel(false);
  if (!$('sandikSahne').hidden) return () => { if (S_.n <= S_.L.length) sahneSon(); else $('sahneKapat').click(); };
  for (const k of ['kartKapat', 'kayitKapat', 'dukkanKapat', 'orduKapat', 'desteKapat', 'gorevKapat', 'yardimKapat', 'seferKapat', 'yerlerKapat', 'ligKapat', 'odaGeri']) if (!$(k).closest('.kat').hidden) return () => $(k).click();
  return mod === 'savas' ? () => { if (ders) $('araMenu').click(); else if (!s.bitti) $('dur').click(); } : mod === 'dur' ? () => $('araAna').click() : mod === 'son' ? () => $('araMenu').click() : null;
};
const geriKur = () => { try { if (geriIs() && !(history.state && history.state.cm)) history.pushState({ cm: 1 }, ''); } catch (e) { } };
addEventListener('click', () => setTimeout(geriKur));
addEventListener('popstate', () => { const f = geriIs(); if (f) { f(); geriKur(); } else if (!history.state) try { history.back(); } catch (e) { } });
$('basla').onclick = basla;
$('devam').onclick = () => { const v = yarimSavas(); if (v) yukle(v, 'savas'); };
$('yardimAc').onclick = () => $('yardim').hidden = false; $('yardimKapat').onclick = () => $('yardim').hidden = true;
$('dur').onclick = () => { if (mod === 'savas' && !s.bitti) { ara('dur'); sakla(); } };
$('araAna').onclick = () => { if (mod === 'dur') goster('savas'); else if (canli) canliYine(); else if (s.sefer) { $('araMenu').click(); seferAc(); } else if (s.hafta) haftaSavas(); else if (s.antrenman) antrenman(); else basla(); };
$('araTeslim').onclick = () => { if (!teslim) { teslim = 1; $('araTeslim').textContent = 'Emin misin? Yenilgi sayılır'; return; } vsT = 0; s.bitti = { kazanan: 1, neden: 'teslim' }; goster('savas'); };
$('araMenu').onclick = () => { if (canli) return canliCik(); sakla(); ders = null; bakilan = K.yer; gosteri(); goster('menu'); };
document.addEventListener('visibilitychange', () => { if (document.hidden && mod === 'savas' && !s.bitti && !canli) { ara('dur'); sakla(); } });
addEventListener('pagehide', () => { if (mod !== 'menu') sakla(); });
function yukle(v, m) { ders = null; s = v.s; if (!s.arena) { s.arena = 'iki'; s.yol = ARENA.iki.yol; } s.yer = s.yer || 0; savasZorluk = v.zorluk; iz.clear(); efekt = []; bitisT = 0; s.hava = s.hava || 'acik'; $('ad1').textContent = rakipAd(); m === 'dur' ? ara('dur') : goster(m); }

// ---------- el ----------
// Oyuncunun hamleleri: tek başına savaşta doğrudan sahaya, arkadaşla savaşta iki cihaza birden gider
const yap = {
  koy: (k, yol, y) => canli ? canliHamle('k', k, yol, Math.round(canli.ben & 1 ? H - y : y)) : Sim.koy(s, 0, k, yol, y),
  yetenek: () => canli ? canliHamle('y') : Sim.yetenek(s, 0),
  emir: (yol, tip) => canli ? canliHamle('e', yol, tip) : Sim.emirVer(s, 0, yol, tip)
};
$('el').innerHTML = [0, 1, 2, 3, 4].map(i => `<button class="kart${i ? '' : ' kom'}" data-i="${i}"><img alt=""><b></b><span></span><em></em></button>`).join('');
const KART = [...$('el').children].map(d => ({ d, im: d.children[0], b: d.children[1], ad: d.children[2], em: d.children[3] }));
const koyT = (el, v) => { if (el.textContent !== v) el.textContent = v; };
const kartAd = i => i ? Sim.el(s, 0)[i - 1] : 'kom';
const bedel = k => k === 'kom' ? Sim.komBedel(s, 0) : kartBilgi(k).bedel;
const komSahada = () => !!Sim.komutan(s, 0);
function kartKullan(k) { return k === 'kom' ? !komSahada() && s.taraf[0].komBekle <= 0 && s.taraf[0].enerji >= bedel(k) : s.taraf[0].enerji >= bedel(k); }
function arayuz() {
  const T = s.taraf[0], kalan = s.t < SURE ? SURE - s.t : SURE + UZATMA - s.t;
  koyT($('saat'), saat(Math.max(0, Math.ceil(kalan)))); $('saat').classList.toggle('son', s.t > SURE - 60); $('enerji').classList.toggle('hizli', s.t > SURE - 60); $('enerji').classList.toggle('sunakli', !!s.sunak && s.sunak.sahip === 0);
  koyT($('skor'), s.boss ? '' : Sim.skor(s, 0) + ' : ' + Sim.skor(s, 1));
  const bu = s.boss && s.birlik.find(u => u.boss); $('boss').hidden = !bu; if (bu) { koyT($('boss').firstElementChild, BOSS[bu.k].ad); $('boss').querySelector('i').style.transform = `scaleX(${Math.max(0, bu.can / bu.tam)})`; }
  $('dolu').style.transform = `scaleX(${T.enerji / 10})`; koyT($('say'), String(Math.floor(T.enerji)));
  KART.forEach((x, i) => {
    const k = kartAd(i), kom = !i, src = portre(kom ? T.kom : k), saha = kom && komSahada();
    if (x.src !== src) { x.src = src; x.im.src = src; x.d.setAttribute('aria-label', kom ? KOMUTAN[T.kom].ad : adi(k)); }
    koyT(x.b, saha ? '★' : String(bedel(k))); koyT(x.ad, saha ? 'Yetenek' : kom ? KOMUTAN[T.kom].ad : adi(k));
    const bekle = kom ? (saha ? T.yetBekle : T.komBekle) : 0; koyT(x.em, bekle > 0 ? String(Math.ceil(bekle)) : '');
    x.d.classList.toggle('yok', saha ? T.yetBekle > 0 : !kartKullan(k)); x.d.classList.toggle('hazir', saha && T.yetBekle <= 0); x.d.classList.toggle('sec', sec === k);
  });
  const S4 = T.deste[4]; $('siraKart').hidden = !S4; if (S4 && sonraki !== S4) { sonraki = S4; $('siraKart').lastElementChild.src = portre(S4); $('siraKart').setAttribute('aria-label', 'Sonraki kart ' + adi(S4)); }
  // İlk savaşta sırayla üç kısa ipucu
  const D = ders && ders.bekle && !s.bitti ? DERS[ders.i] : null;
  KART.forEach((x, i) => { const k = kartAd(i), hedef = D && (D.kart === k || D.yetenek && !i); x.d.classList.toggle('isaret', !!hedef && sec !== k); x.d.classList.toggle('uzak', !!D && !D.son && !hedef); });
  $('ipucu').classList.toggle('alt', !!sunakNot());
  koyT($('ipucu'), canli ? canliNot() || direnNot() || sunakNot() : ders || mod !== 'savas' || s.bitti ? '' : s.t < 7 && (s.boss || s.hava !== 'acik') && !sec ? (s.boss ? BOSS[s.boss].not + ' Parlayan yerden birliklerini çek.' : HAVA[s.hava].not) : !sec && K.ogren > 2 && s.t < (s.hava !== 'acik' ? 13 : 7) && huyNot() ? huyNot() : direnNot() ? direnNot() : sec && BUYU[sec] ? 'Büyüyü atacağın yere dokun' : sec ? (K.ogren < 3 ? 'Şimdi kendi yarında bir yola dokun' : '') : K.ogren === 0 ? 'Bir kart seç' : K.ogren === 1 && kartKullan('kom') ? 'Komutanını da sahaya çıkar' : K.ogren === 2 && komSahada() && T.yetBekle <= 0 ? 'Yetenek için portreye dokun' : K.ogren === 3 && emirIpucu() ? 'Birliklerin olduğu yola dokun: tut' : K.ogren === 4 && emirIpucu() ? 'Yukarı kaydır: ilerle, aşağı kaydır: çekil' : sunakNot());
}
// Oyuncu sunağı üç kez ele geçirene dek, uyandığında ne işe yaradığını söyler
const sunakNot = () => s.sunak && K.sunakN < 3 && s.sunak.sahip !== 0 && !sec && !s.bitti && s.t > Sim.SUNAK.bas + 1.5 && s.t < Sim.SUNAK.bas + 9 ? 'Sunağı tut, enerjin %20 hızlı dolsun' : '';
// Rakibin huyu savaşın başında ve duraklatınca söylenir
const huyNot = () => { const h = !canli && !ders && !s.boss && s.zeka[1] && s.zeka[1].huy; return h && h !== 'denge' ? `Rakip ${HUY[h].ad}. ${HUY[h].not}` : ''; };
const direnNot = () => direnis && s.t >= direnis.t && s.t < direnis.t + 5 && !sec && !s.bitti ? (direnis.taraf ? 'Rakip son direnişte, enerjisi hızlandı' : 'Son direniş: enerjin hızlandı') : '';
// Emir ipucu ısrar etmez: savaşın ilk dakikasında ve ilk on beş savaşta görünür
const emirIpucu = () => s.t < 60 && K.g + K.m < 15 && s.birlik.some(u => !Sim.oyn(u) && u.k !== 'duvar' && u.dog <= 0) && !s.boss;
const sahaNokta = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / olcek, y: (e.clientY - r.top - oy) / olcek, ic: e.clientY < r.bottom && e.clientY > r.top }; };
// Dokunulan yere en yakın açık yol
const yolBul = x => Sim.acikYol(s).reduce((a, b) => Math.abs(s.yol[b] - x) < Math.abs(s.yol[a] - x) ? b : a);
function birak(p) {
  if (!sec || !p.ic) return false;
  const yol = yolBul(p.x), k = sec;
  if (ders && !dersIzin('kart', k, yol)) return false;
  if (yap.koy(k, yol, p.y)) { sec = null; sonKoy = zaman; dersOldu(); if (K.ogren === 0) K.ogren = 1; if (k === 'kom' && K.ogren < 2) K.ogren = 2; return true; }
  duyur(canli && !canliAcik() ? 'Bağlantı bekleniyor' : 'Enerji yetmiyor'); Ses.cal('olmaz'); return false;
}
$('el').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b || mod !== 'savas' || s.bitti) return;
  const k = kartAd(+b.dataset.i);
  if (ders && !dersIzin(k === 'kom' && komSahada() ? 'yetenek' : 'kart', k)) return;
  if (k === 'kom' && komSahada()) { if (yap.yetenek()) { dersOldu(); K.ogren = Math.max(3, K.ogren); duyur(KOMUTAN[s.taraf[0].kom].yetenek); } return; }
  if (k === 'kom' && s.taraf[0].komBekle > 0) return;
  parmak = { id: e.pointerId, x0: e.clientX, y0: e.clientY, eski: sec === k, p: null }; if (sec !== k) Ses.cal('sec'); sec = k;
});
addEventListener('pointermove', e => { if (parmak && e.pointerId === parmak.id && Math.hypot(e.clientX - parmak.x0, e.clientY - parmak.y0) > 14) parmak.p = sahaNokta(e); });
addEventListener('pointerup', e => {
  if (!parmak || e.pointerId !== parmak.id) return;
  const P = parmak; parmak = null;
  if (P.emir) { emirHareketi(P, e); return; }
  if (P.p) { if (P.p.ic) birak(sahaNokta(e)); sec = null; } else if (P.saha) birak(sahaNokta(e)); else if (P.eski) sec = null;
});
addEventListener('pointercancel', () => { parmak = null; });
cv.addEventListener('pointerdown', e => { if (mod === 'savas' && sec) parmak = { id: e.pointerId, x0: e.clientX, y0: e.clientY, saha: true, p: null }; else if (mod === 'savas' && !s.bitti && zaman - sonKoy > .5) parmak = { id: e.pointerId, x0: e.clientX, y0: e.clientY, emir: true, p: null }; });
// Kart seçili değilken sahaya dokunuş emirdir: dokun = tut ya da bırak, yukarı kaydır = ilerle, aşağı kaydır = çekil
let sonKoy = -9, sonraki = '';
function emirHareketi(P, e) {
  const dx = e.clientX - P.x0, dy = e.clientY - P.y0, r = cv.getBoundingClientRect(), yol = yolBul((P.x0 - r.left - ox) / olcek), E = Sim.emirAl(s, 0, yol);
  const tip = Math.abs(dy) > 22 && Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'ilerle' : 'cekil') : Math.hypot(dx, dy) < 14 ? (E && E.tip === 'tut' ? 'ilerle' : 'tut') : null;
  if (mod !== 'savas' || !tip || ders && !dersIzin('emir', tip, yol)) return;
  if (yap.emir(yol, tip)) { dersOldu(); if (K.ogren === 3 && tip === 'tut') K.ogren = 4; else if (K.ogren === 4 && tip !== 'tut') K.ogren = 5; }
}
$('el').addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = e.target.closest('button'); if (b && mod === 'savas') { e.preventDefault(); const k = kartAd(+b.dataset.i); if (ders && !dersIzin(k === 'kom' && komSahada() ? 'yetenek' : 'kart', k)) return; if (k === 'kom' && komSahada()) { if (yap.yetenek()) dersOldu(); } else sec = k; } });
addEventListener('keydown', e => { if (mod !== 'savas') return; if (e.key === 'Escape') $('dur').click(); if (sec && ['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.key)) birak({ x: { ArrowLeft: 0, ArrowRight: W, ArrowUp: W / 2 }[e.key], y: MID + 60, ic: true }); });

// ---------- eğitim ----------
// Yönetilen kısa bir savaş: her adımda oyun durur, istenen hareket yapılınca sürer. hazir: adımın gösterileceği an
const DERS = [
  { m: 'Kılıçlı kartını soldaki yola sürükle. Karta, sonra yola da dokunabilirsin.', kart: 'kilic', yol: 0, hazir: t => t > .6 },
  { m: 'Rakip süvari gönderdi. Mızraklı süvariyi yener, onu da sola indir.', kart: 'mizrak', yol: 0, hazir: t => t > 1.6, bas: () => { s.taraf[1].enerji = 10; s.taraf[1].deste.sort((a, b) => (b === 'atli') - (a === 'atli')); Sim.koy(s, 1, 'atli', 0, 190); } },
  { m: 'Güzel. Şimdi sol yola dokun, birliklerin yerini tutsun.', emir: 'tut', yol: 0, hazir: t => t > 1 && !s.birlik.some(u => u.taraf) },
  { m: 'Onlar beklerken okçuyu da sola indir. Birlikte daha güçlü olurlar.', kart: 'ok', yol: 0, hazir: t => t > .9 },
  { m: 'Komutanını da aynı yola çıkar.', kart: 'kom', yol: 0, hazir: t => t > 1.2 },
  { m: 'Sol yolda yukarı kaydır, hepsi birden saldırsın.', emir: 'ilerle', yol: 0, hazir: t => t > 3 },
  { m: 'Komutanının portresine dokun, yeteneğini kullan.', yetenek: 1, hazir: t => t > 2.2, bas: () => s.taraf[0].yetBekle = 0 },
  { m: 'Kuleyi, sonra kaleyi yık. Enerjin doldukça istediğin kartı indir.', son: 1, hazir: t => t > .8 }
];
function dersBasla() {
  const a = Object.keys(KOMUTAN).find(k => k !== K.komutan && k !== 'hannibal');
  s = Sim.kur({ sunak: false, arena: 'iki', tohum: 7, komutan: [K.komutan, a], zorluk: 'kolay' }); s.zeka = [null, null];
  const sira = ['kilic', 'mizrak', 'ok', 'mamut', 'atli', 'buyucu', 'kurt', 'mancinik']; s.taraf[0].deste.sort((x, y) => sira.indexOf(x) - sira.indexOf(y)); s.taraf[0].enerji = 10;
  for (const k of s.kule) if (k.taraf) k.can = k.tam = k.yol < 0 ? 520 : 300;
  ders = { i: -1, t: 0, bekle: false }; iz.clear(); efekt = []; bitisT = 0; goster('savas'); $('ad1').textContent = KOMUTAN[a].ad; duyur('Eğitim'); sahaSes('basla'); dersYaz();
}
function dersYaz() { const D = ders && mod === 'savas' && (ders.bekle || ders.i === DERS.length - 1) && !s.bitti ? DERS[ders.i] : null; $('ders').hidden = !D; if (D) { koyT($('ders').firstChild, D.m); koyT($('ders').querySelector('span'), `${ders.i + 1} / ${DERS.length}`); } }
// İstenen hareket mi? Son adımda her şey serbesttir
function dersIzin(tur, ne, yol) { const D = DERS[ders.i]; if (D && D.son) return true; return !!(D && ders.bekle && (tur === 'yetenek' ? D.yetenek : D[tur] === ne) && (yol === undefined || D.yol === yol)); }
function dersOldu() { if (ders && ders.bekle) { ders.bekle = false; ders.t = 0; dersYaz(); } }
function dersIlerle(dt) {
  if (ders.bekle || s.bitti) return; ders.t += dt; const D = DERS[ders.i + 1]; if (!D && ders.t > 5) $('ders').hidden = true; // son adımda savaşı kapatmasın
  if (!D || !D.hazir(ders.t)) return;
  ders.i++; ders.t = 0; ders.bekle = !D.son; if (D.bas) D.bas(); s.taraf[0].enerji = 10; dersYaz();
}
$('dersGec').onclick = () => { K.ders = 1; yaz(); ders = null; basla(); dersYaz(); };
$('dersAc').onclick = () => dersBasla();
// Yolda ışık ve yapılacak hareketi gösteren parmak izi
function dersCiz() {
  const D = ders && ders.bekle && DERS[ders.i]; if (!D || D.yol === undefined || D.kart && sec !== D.kart) return;
  const x = s.yol[D.yol], L = s.birlik.filter(u => !u.taraf && u.yol === D.yol), y0 = D.emir && L.length ? L.reduce((a, u) => a + u.y, 0) / L.length : 380, p = sakin ? .5 : zaman * .9 % 1;
  c.fillStyle = `rgba(255,214,110,${sakin ? .22 : .16 + .1 * Math.sin(zaman * 5)})`; c.fillRect(x - 30, MID + 18, 60, H - 74 - MID - 18);
  const y = D.emir === 'ilerle' ? y0 + 50 - p * 90 : y0, r = D.emir === 'ilerle' ? 13 : 10 + p * 20;
  if (D.emir === 'ilerle') { c.strokeStyle = 'rgba(255,240,190,.75)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0 + 50); c.lineTo(x, y); c.stroke(); }
  c.globalAlpha = D.emir === 'ilerle' ? 1 : 1 - p * .7; c.fillStyle = 'rgba(255,240,190,.45)'; c.strokeStyle = '#fff3cf'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1;
}

// ---------- sefer ----------
const DURAK = { savas: ['Savaş', 'kamp'], zorlu: ['Zorlu savaş', 'zorlu'], hazine: ['Hazine', 'hazine'], kamp: ['Kamp', 'dinlen'], boss: ['Boss', ''] };
let durakSec = null;
const seferSuruyor = () => K.sefer && K.sefer.guc.length > 0;
function seferAc() {
  if (!seferSuruyor() || !I.YER[K.sefer.yer]) { if (!I.acik(K.kaz, bakilan)) return; K.sefer = I.seferKur(bakilan, K.zorluk, K.desteler[K.dno], K.komutan); }
  durakSec = null; yaz(); seferYaz(); $('sefer').hidden = false;
}
const durakYeri = (kat, i, n) => [50 + (i - (n - 1) / 2) * (n > 2 ? 31 : 36) + (n === 1 && kat && kat < 6 ? 0 : (kat % 2 ? 4 : -4) * (n > 1)), 93 - kat * 13.6];
function seferYaz() {
  const R = K.sefer, B = BOSS[I.BOSSLAR[R.yer]], kis = R.yer === 3, savasta = R.savas; gunBak();
  $('seferAd').textContent = I.YER[R.yer].ad; $('seferCan').innerHTML = [0, 1, 2].map(i => `<img src="img/guc-can.webp" alt="" class="${i < R.can ? '' : 'yok'}">`).join(''); $('seferCan').setAttribute('aria-label', `${R.can} can`);
  const M = $('seferHarita'); M.style.backgroundImage = `linear-gradient(rgba(20,30,20,.12),rgba(20,30,20,.12)),url(img/${TEMA[R.yer].zemin}.webp)`; M.style.backgroundColor = TEMA[R.yer].ton || '#fff'; M.style.backgroundBlendMode = TEMA[R.yer].ton ? 'normal,multiply' : '';
  // Yollar: gidilen kalın, açık olan altın, ötekiler soluk
  let yol = ''; for (let k = 0; k < R.harita.length - 1; k++) R.harita[k].forEach((_, i) => R.harita[k + 1].forEach((_, j) => { const [x, y] = durakYeri(k, i, R.harita[k].length), [a, b] = durakYeri(k + 1, j, R.harita[k + 1].length), git = R.yol[k] === i && R.yol[k + 1] === j, acik = k === R.kat - 1 && R.yol[k] === i; yol += `<path class="${git ? 'git' : acik ? 'acik' : ''}" d="M${x} ${y}C${x} ${y - 6} ${a} ${b + 6} ${a} ${b}" vector-effect="non-scaling-stroke"/>`; }));
  M.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${yol}</svg>` + R.harita.map((L, k) => L.map((d, i) => {
    const [x, y] = durakYeri(k, i, L.length), gecti = R.yol[k] === i, acik = k === R.kat && !R.teklif, im = d.tur === 'boss' ? 'boss-' + I.BOSSLAR[R.yer] : 'durak-' + DURAK[d.tur][1] + (d.tur === 'savas' && kis ? '-kis' : '');
    return `<button data-k="${k}" data-i="${i}" class="durak ${d.tur}${gecti ? ' gecti' : ''}${acik ? ' acik' : ''}${acik && durakSec === i ? ' on' : ''}" style="left:${x}%;top:${y}%"${acik ? '' : ' disabled'} aria-label="${DURAK[d.tur][0]}, ${k + 1}. durak"><img src="img/${im}.webp" alt=""></button>`;
  }).join('')).join('');
  $('seferDeste').innerHTML = R.deste.map(k => `<span><img src="${portre(k)}" alt="${adi(k)}">${R.ek[k] ? `<b>+${R.ek[k]}</b>` : ''}</span>`).join(''); $('seferGuc').innerHTML = R.guc.map(k => `<img src="img/guc-${k}.webp" alt="${I.GUCLER[k].ad}">`).join('');
  const P = $('seferBilgi');
  if (R.teklif) {
    P.innerHTML = `<b>${!R.guc.length ? 'Yola çıkarken bir güç seç' : R.kampta ? 'Kampta ne yapalım?' : 'Zaferin ödülünü seç'}</b>` + R.teklif.map((o, i) => { const [im, ad, not] = o.tur === 'guc' ? [`img/guc-${o.k}.webp`, I.GUCLER[o.k].ad, I.GUCLER[o.k].not] : o.tur === 'can' ? ['img/guc-can.webp', 'Dinlen', 'Kaybettiğin bir canı geri al.'] : o.tur === 'talim' ? [portre(o.k), `${adi(o.k)} talimi`, `Bu seferde ${I.EK} seviye fazla olur.`] : [portre(o.k), `${adi(o.k)} saflarına katılsın`, `${I.EK} seviye fazla gelir. ${adi(o.giden)} ayrılır.`]; return `<button class="teklif" data-t="${i}"><img src="${im}" alt="" class="${o.tur === 'guc' || o.tur === 'can' ? 'nesne' : ''}"><span><b>${ad}</b>${not}</span></button>`; }).join('');
  } else {
    const d = durakSec == null ? null : R.harita[R.kat][durakSec]; let not, dugme = null;
    if (!d) not = `<b>${R.kat ? 'Sıradaki durağını seç' : 'İlk durağına dokun'}</b>${R.kat < 6 ? `Yolun sonunda ${B.ad} bekliyor. ${B.not}` : `${B.ad} karşında.`}`;
    else if (d.tur === 'kamp') { not = '<b>Kamp</b>Bir can geri al ya da bir birliği talim ettir.'; dugme = 'Kampa gir'; }
    else if (d.tur === 'hazine') { not = '<b>Hazine</b>Savaşmadan altın ve iki kart alırsın.'; dugme = 'Sandığı aç'; }
    else { not = d.tur === 'boss' ? `<b>${B.ad}</b>${B.not} Süre dolmadan yenmelisin.` : `<b>${DURAK[d.tur][0]}, seviye ${d.sv}</b>Rakip komutan ${KOMUTAN[d.kom].ad}. ${d.huy && d.huy !== 'denge' ? `${HUY[d.huy].ad}: ${HUY[d.huy].not} ` : ''}${d.tur === 'zorlu' ? 'Ordusu daha güçlü, ödülü daha çok.' : ''}`; if (d.hava !== 'acik') not += ` <em>${HAVA[d.hava].ad}: ${HAVA[d.hava].not}</em>`; dugme = savasta ? 'Savaşa dön' : 'Savaşa gir'; }
    P.innerHTML = `<p>${not}</p>${dugme ? `<button class="ana" data-gir="1">${dugme}</button>` : ''}`;
  }
  $('seferBirak').hidden = !seferSuruyor(); $('seferBirak').textContent = 'Seferi bırak'; birakOnay = false;
}
let birakOnay = false;
$('seferHarita').onclick = e => { const b = e.target.closest('.durak'); if (!b || b.disabled) return; durakSec = +b.dataset.i; Ses.cal('sec'); seferYaz(); };
$('seferBilgi').onclick = e => {
  const R = K.sefer, b = e.target.closest('button'); if (!b) return;
  if (b.dataset.t !== undefined) { const o = R.teklif[+b.dataset.t]; I.teklifAl(R, o); R.kampta = 0; yaz(); Ses.cal(o.tur === 'esir' ? ESSES[o.k] || o.k : 'yetenek'); durakSec = R.harita[R.kat].length === 1 ? 0 : null; seferYaz(); return; }
  const d = R.harita[R.kat][durakSec]; if (!d) return;
  if (d.tur === 'kamp') { R.yol[R.kat] = durakSec; R.kat++; R.teklif = I.teklif(R, 'kamp'); R.kampta = 1; durakSec = null; yaz(); seferYaz(); }
  else if (d.tur === 'hazine') { R.yol[R.kat] = durakSec; R.kat++; const a = I.seferAltin(R.yer, 'hazine', R.zorluk); K.altin += a; const L = [0, 1].map(() => kartVer(rastgeleKart())); durakSec = null; yaz(); seferYaz(); Ses.cal('altin'); $('seferBilgi').innerHTML = `<div class="hazineCik"><b>+${a} altın</b>${kartSonuc(L)}</div>`; }
  else if (R.savas) { $('sefer').hidden = true; yukle(R.savas, 'savas'); }
  else seferSavas(d);
};
function seferSavas(d) {
  const R = K.sefer, boss = d.tur === 'boss' ? I.BOSSLAR[R.yer] : null, rs = Object.fromEntries(Object.entries(rakipSv(R.yer)).map(([k]) => [k, d.sv])); savasZorluk = R.zorluk;
  s = Sim.kur({ arena: boss ? 'iki' : K.arena, tohum: (Math.random() * 2 ** 31) | 0, komutan: [R.komutan, d.kom], tec: [tecim(), null], zorluk: R.zorluk, yer: R.yer, sv: [I.seferSv(R, K.sv), rs], yil: [{ ...K.yil }, {}], dal: [dalim(), rakipDal(d.sv)], guclu: [I.guclu(R), { can: d.guc, guc: d.guc }], hava: d.hava, boss, huy: boss ? null : d.huy, deste: [R.deste, d.deste] });
  s.sefer = 1; s.durak = durakSec; $('sefer').hidden = true; savasAc();
}
function seferSonuc(k) {
  const R = K.sefer, d = R && R.harita[R.kat] && R.harita[R.kat][s.durak]; kazanc = { altin: 0, kart: [], not: '' }; if (!d) return;
  const boss = d.tur === 'boss';
  if (k === 0) {
    kazanc.altin = I.seferAltin(R.yer, d.tur, R.zorluk); kazanc.kart = Array.from({ length: d.tur === 'zorlu' ? 2 : 1 }, () => kartVer(rastgeleKart())); say('sefer'); R.yol[R.kat] = s.durak; R.kat++;
    if (boss) { const ilk = !K.bossz[R.yer]; K.bossz[R.yer] = (K.bossz[R.yer] || 0) + 1; K.sandiklar[2]++; if (ilk) K.kale = I.KALELER[R.yer]; kazanc.not = `Sefer tamam. Altın sandık${ilk ? ' ve yeni bir kale görünümü' : ''} kazandın.`; K.sefer = null; }
    else { R.teklif = I.teklif(R, d.tur, d.deste); kazanc.not = 'Haritada zaferinin ödülünü seç.'; sandikSay(0); if (kazanc.sandik) kazanc.not = `${I.SANDIKLAR[kazanc.sandik - 1].ad} kazandın. ` + kazanc.not; }
  } else {
    kazanc.altin = Math.round(I.seferAltin(R.yer, d.tur, R.zorluk) * .2 / 5) * 5; R.can--;
    if (R.can > 0) kazanc.not = `Bir canın gitti, ${R.can} kaldı. Aynı durağı yeniden deneyebilirsin.`; else { kazanc.not = 'Canların bitti, sefer sona erdi. Kazandığın altın ve kartlar senin.'; K.sefer = null; }
  }
  K.altin += kazanc.altin;
}
$('seferAc').onclick = seferAc; $('seferKapat').onclick = () => { $('sefer').hidden = true; menuYaz(); };
$('seferBirak').onclick = () => { if (!birakOnay) { birakOnay = true; $('seferBirak').textContent = 'Emin misin? Bırak'; return; } K.sefer = null; yaz(); $('sefer').hidden = true; menuYaz(); };

// ---------- çizim ----------
let olcek = 1, ox = 0, oy = 0, zemin = null, zeminAd = () => s.arena + s.yer + (s.hava === 'kopru' ? 'k' : ''), zeminArena = '', dpr = 1;
function olcule() {
  dpr = Math.min(2, devicePixelRatio || 1); const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  olcek = Math.min(w / W, h / H); ox = (w - W * olcek) / 2; oy = (h - H * olcek) / 2; zemin = null;
}
new ResizeObserver(olcule).observe(cv);
const resim = (g, im, x, y, boy, ters) => { if (!hazir(im)) return; const w = im.naturalWidth / im.naturalHeight * boy; g.save(); g.translate(x, y); if (ters) g.scale(-1, 1); g.drawImage(im, -w / 2, -boy, w, boy); g.restore(); };
const golge = (g, x, y, rx, ry, a = .3) => { g.fillStyle = `rgba(20,30,12,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
// Her arenanın zemini ve ağaçları. ton: zeminin üstüne çarpılan renk, hava: yağan şey
const TEMA = [
  { zemin: 'doku-cimen', duz: '#6d8f3a', kenar: '#4d5f28', agac: ['agac-1', 'cam-1', 'agac-2', 'cam-2'] },
  { zemin: 'doku-cimen', duz: '#8f8a3a', ton: '#ffd08a', kenar: '#6b5426', agac: ['agac-1-sonbahar', 'agac-2-sonbahar', 'cam-1', 'agac-1-sonbahar'], hava: '#d9742b' },
  { zemin: 'doku-kum', duz: '#dfbf83', kenar: '#a87f45', yolTon: '#f3d3a0', agac: ['dag-3', 'kaya-1', 'kaya-2', 'dag-3'], ol: .72 },
  { zemin: 'doku-kar', duz: '#e6eef5', kenar: '#9fb2c4', yolTon: '#c9cfd8', agac: ['cam-1-kis', 'cam-2-kis', 'agac-1-kis', 'cam-1-kis', 'agac-2-kis'], hava: '#ffffff' },
  { zemin: 'doku-kaya', duz: '#6f7064', kenar: '#3d3b36', yolTon: '#c4b8b0', agac: ['dag-1', 'agac-2-kis', 'dag-2', 'kaya-1'], ol: .84 }
];
const KAYALAR = [['kaya-1', 180, 292, 40], ['kaya-2', 160, 268, 26], ['kaya-2', 204, 268, 24]];
// Zemin bir kez çizilir, her karede kopyalanır
function zeminCiz() {
  zeminArena = zeminAd(); const M = TEMA[s.yer], uc = s.arena === 'uc'; zemin = document.createElement('canvas'); zemin.width = cv.width; zemin.height = cv.height;
  const g = zemin.getContext('2d'), x0 = -ox / olcek - 2, y0 = -oy / olcek - 2, gw = cv.width / dpr / olcek + 4, gh = cv.height / dpr / olcek + 4;
  g.scale(dpr, dpr); g.translate(ox, oy); g.scale(olcek, olcek);
  const doku = (im, renk) => { if (!hazir(im)) return renk; const p = g.createPattern(im, 'repeat'); p.setTransform(new DOMMatrix().scale(.5)); return p; };
  g.fillStyle = doku(res(M.zemin), M.duz); g.fillRect(x0, y0, gw, gh);
  const carp = (renk, f) => { if (!renk) return; g.globalCompositeOperation = 'multiply'; f(renk); g.globalCompositeOperation = 'source-over'; };
  carp(M.ton, r => { g.fillStyle = r; g.fillRect(x0, y0, gw, gh); });
  // Yollar: iki koridor ve kaleler önünde birleşen geçit
  const yol = (kal, stil, a) => { g.globalAlpha = a; g.strokeStyle = stil; g.lineWidth = kal; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (uc) { g.moveTo(W / 2, 62); g.lineTo(W / 2, 505); } for (const x of [s.yol[0], s.yol[1]]) { g.moveTo(W / 2, 62); g.lineTo(x, 122); g.bezierCurveTo(x - 7, 200, x + 8, 240, x, MID); g.bezierCurveTo(x - 8, 330, x + 7, 380, x, 438); g.lineTo(W / 2, 505); } g.stroke(); g.globalAlpha = 1; };
  yol(uc ? 60 : 66, M.kenar, .35); yol(uc ? 52 : 58, doku(res('doku-toprak'), '#a5835a'), 1); carp(M.yolTon, r => yol(uc ? 52 : 58, r, 1)); yol(30, '#e8cf9f', .13);
  if (s.hava === 'kopru') nehirCiz(g, x0, gw); else {
  // Orta sınır
  g.setLineDash([7, 7]); g.strokeStyle = 'rgba(255,248,225,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, MID); g.lineTo(x0 + gw, MID); g.stroke(); g.setLineDash([]); }
  const S = uc || s.hava === 'kopru' ? [] : KAYALAR.map(k => [...k]);
  let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647, AG = M.agac, sec = () => AG[r() * AG.length | 0], ol = M.ol || 1;
  for (const [x, y] of uc ? [[121, 172], [240, 180], [118, 214], [243, 226], [124, 256], [237, 268], [119, 306], [242, 318], [123, 352], [238, 366], [121, 396], [241, 404]] : [[180, 180], [160, 212], [202, 226], [178, 246], [158, 332], [200, 345], [180, 376], [163, 402], [199, 410]]) S.push([sec(), x + r() * 10 - 5, y + 14, 38 + r() * 16]);
  for (let y = y0 + 20; y < y0 + gh + 30; y += 26) { for (let x = -14; x > x0 - 20; x -= 30) S.push([sec(), x + r() * 10, y + r() * 12, 44 + r() * 20]); for (let x = W + 14; x < x0 + gw + 20; x += 30) S.push([sec(), x - r() * 10, y + r() * 12, 44 + r() * 20]); }
  for (let y = 60; y < H - 20; y += 47) { S.push([sec(), 10 + r() * 14, y + r() * 14, 40 + r() * 14]); S.push([sec(), W - 10 - r() * 14, y + r() * 14, 40 + r() * 14]); }
  S.filter(k => s.hava !== 'kopru' || k[2] < MID - 14 || k[2] - k[3] * .8 > MID + 4).sort((a, b) => a[2] - b[2]).forEach(([k, x, y, b]) => { const d = AG.includes(k) ? ol : 1; golge(g, x + 3, y - 1, b * d * .32, b * d * .1); resim(g, res(k), x, y, b * d); });
}
const RENK = ['#3f86d9', '#c8402f'], DOST = '#39b58a', renkli = u => Sim.oyn(u) === 2 ? DOST : RENK[u.taraf]; // takım arkadaşının birlikleri yeşil halkalıdır
function cubuk(x, y, w, h, oran, renk) { c.fillStyle = 'rgba(15,25,20,.85)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); c.fillStyle = renk; c.fillRect(x - w / 2, y, w * Math.max(0, oran), h); }
function kuleCiz(k) {
  const ana = k.yol < 0, im = res(ana ? (k.taraf ? 'kale-altin' : mod === 'menu' || !I.KALELER.includes(K.kale) ? 'main' : K.kale) : 'tower'), boy = ana ? 92 : 72, alt = k.y + (ana ? 34 : 25);
  if (k.can <= 0) { golge(c, k.x, k.y + 8, k.r * 1.5, k.r * .6, .4); resim(c, res('kaya-1'), k.x, k.y + 18, ana ? 40 : 30); return; }
  golge(c, k.x + 4, alt - boy * .22, k.r * 1.9, k.r * .8, .3);
  c.filter = 'none'; if (k.isabet > 0) c.globalAlpha = .75; resim(c, im, k.x, alt, boy); c.globalAlpha = 1;
  if (k.don > 0) buzCiz(k.x, alt - 4, ana ? 44 : 27, boy * .8);
  // Bayrak
  const bx = k.x, by = alt - boy + (ana ? 5 : 3), d = sakin ? 0 : Math.sin(zaman * 3 + k.x) * 2; c.strokeStyle = '#3b2c1c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, by + 6); c.lineTo(bx, by - 13); c.stroke();
  c.fillStyle = RENK[k.taraf]; c.beginPath(); c.moveTo(bx, by - 13); c.quadraticCurveTo(bx + 8, by - 15 + d, bx + 17, by - 9 + d); c.quadraticCurveTo(bx + 8, by - 6 + d, bx, by - 4); c.fill();
}
function kuleCan(k) { // birliklerin üstüne çizilir, hep okunur
  if (k.can <= 0) return;
  const ana = k.yol < 0, y = k.y + (ana ? 30 : 21); cubuk(k.x, y, ana ? 62 : 44, 6, k.can / k.tam, RENK[k.taraf]);
  c.font = '800 11px Nunito,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,25,20,.9)'; c.strokeText(Math.ceil(k.can), k.x, y + 7.5); c.fillStyle = '#fff'; c.fillText(Math.ceil(k.can), k.x, y + 7.5);
}
// Sezar'ın duvarı: sivri kazıklar, ömrü bitmeye yakın titrer
function duvarCiz(u) {
  const p = Math.min(1, 1 - u.dog / .7), y = u.y + 6, t = u.omur < 2 && !sakin ? Math.sin(zaman * 40) * 1.2 : 0; golge(c, u.x, y, 33, 8, .36);
  for (let i = 0; i < 9; i++) {
    const x = u.x - 28 + i * 7 + t, b = (30 + (i * 7 % 5)) * p, g = c.createLinearGradient(x - 4, 0, x + 4, 0); g.addColorStop(0, '#8a5c33'); g.addColorStop(.45, '#b98550'); g.addColorStop(1, '#5a391d');
    c.fillStyle = g; c.strokeStyle = '#2e1d0f'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 3.6, y + i % 2 * 2); c.lineTo(x - 3.6, y - b + 7); c.lineTo(x, y - b); c.lineTo(x + 3.6, y - b + 7); c.lineTo(x + 3.6, y + i % 2 * 2); c.closePath(); c.fill(); c.stroke();
  }
  c.fillStyle = RENK[u.taraf]; c.strokeStyle = '#2e1d0f'; for (const q of [20, 9]) { c.fillRect(u.x - 32 + t, y - q * p, 64, 3.4); c.strokeRect(u.x - 32 + t, y - q * p, 64, 3.4); }
  if (u.can < u.tam) cubuk(u.x, y - 44, 34, 3, u.can / u.tam, u.taraf ? '#e0533f' : '#58a6ff');
}
function birlikCiz(u) {
  if (u.k === 'duvar') return duvarCiz(u); if (s.hava === 'sis' && mod !== 'menu' && !gorunur(u)) return;
  const T = s.taraf[Sim.oyn(u)], boy = u.boss ? BOSS[u.k].boy : BOY[u.k], gen = boy * (u.boss || IRI.includes(u.k) ? .4 : .27), dog = Math.max(0, u.dog / .7);
  const B = Sim.bilgi(u), kr = u.boss ? 'boss-' + u.k : u.k, n = u.hazir ? 8 + Math.min(2, (zaman * 6 | 0) % 3) : kareSec(u, B), it = u.vur < .22 && !B.mermi && !B.sifa ? Math.sin(u.vur / .22 * Math.PI) * 4 : 0, y = u.y + 6;
  // Gizli casus: kendi casusun yarı saydam, rakibinki yalnız belli belirsiz bir kıpırtı
  const gor = u.gizli ? (u.taraf && mod !== 'menu' ? .07 + .05 * Math.sin(zaman * 4 + u.no) : .55) : 1;
  c.globalAlpha = (1 - dog * .6) * gor; golge(c, u.x, y - 1, gen, gen * .38, .34);
  c.strokeStyle = u.kom ? '#e2b84f' : renkli(u); c.lineWidth = u.kom ? 2.6 : 1.8; c.beginPath(); c.ellipse(u.x, y - 1, gen + 1, gen * .42 + 1, 0, 0, 7); c.stroke();
  if (!u.kom && !u.boss && ((T.yil || {})[u.k] || 1) >= 3) { c.strokeStyle = '#ffd873'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(u.x, y - 1, gen + 3.5, gen * .42 + 3, 0, 0, 7); c.stroke(); } // 3 yıldızdan sonra altın halka
  if (u.kom) { c.strokeStyle = renkli(u); c.lineWidth = 1.6; c.beginPath(); c.ellipse(u.x, y - 1, gen + 4, gen * .42 + 3.5, 0, 0, 7); c.stroke(); }
  if (T.etki > 0) { c.strokeStyle = T.kom === 'scipio' ? 'rgba(170,215,255,.9)' : 'rgba(255,205,90,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(u.x, y - boy * .42, gen * 1.15, boy * .56, 0, 0, 7); c.stroke(); }
  if (B.ofke && u.can < u.tam / 2) { c.strokeStyle = `rgba(255,90,50,${sakin ? .7 : .5 + .3 * Math.sin(zaman * 9)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(u.x, y - 1, gen + 5, gen * .42 + 4, 0, 0, 7); c.stroke(); }
  c.save(); c.translate(u.x + u.yanX * it * .5, y - dog * 22 + (u.taraf ? 1 : -1) * it * .4);
  if ((u.yanX < 0) !== (SOLA.includes(u.k) || u.k === 'kaplan') && !(u.boss && B.sabit)) c.scale(-1, 1);
  kareCiz(c, kr, u.taraf, n, boy);
  if (u.isabet > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha *= u.boss ? .22 : .4; kareCiz(c, kr, u.taraf, n, boy); }
  c.restore(); c.globalAlpha = 1;
  if (u.don > 0) buzCiz(u.x, y + 2, gen * .95, boy * .8); else if (u.yavas > 0) { c.strokeStyle = 'rgba(150,220,255,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(u.x, y, gen + 3, gen * .42 + 3, 0, 0, 7); c.stroke(); }
  if (u.yanik > 0) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const f = sakin ? .4 : (zaman * 1.8 + i * .27 + u.no * .1) % 1; c.fillStyle = `rgba(255,${170 - f * 90 | 0},50,${.75 * (1 - f)})`; c.beginPath(); c.arc(u.x + (i - 1.5) * gen * .5, y - 6 - f * boy * .6, 4.5 * (1 - f * .6), 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; }
  if (u.boss) return;
  if (u.sersem > 0 && !(u.don > 0)) { c.fillStyle = '#ffe07a'; for (let i = 0; i < 3; i++) { const a = (sakin ? 0 : zaman * 4) + i * 2.09; c.beginPath(); c.arc(u.x + Math.cos(a) * 10, y - boy - 1 + Math.sin(a) * 3.5, 2.2, 0, 7); c.fill(); } }
  if ((u.can < u.tam || u.kom) && !(u.gizli && u.taraf)) cubuk(u.x, y - boy - 6, u.kom ? 34 : B.can > 400 ? 30 : 18, u.kom ? 4 : 3, u.can / u.tam, u.taraf ? '#e0533f' : Sim.oyn(u) === 2 ? '#4fd3a4' : '#58a6ff');
}
// Uyumlu birlikleri ayaklarının dibinden birbirine bağlayan altın çizgi
function uyumCiz() {
  if (mod === 'menu') return; const L = new Map(s.birlik.map(u => [u.no, u])); c.lineCap = 'round';
  for (const u of s.birlik) {
    const e = u.uyum && L.get(u.es); if (!e || u.taraf && s.hava === 'sis' && !gorunur(u) || UYUM[u.uyum - 1].k[0] !== u.k && e.es === u.no) continue;
    c.strokeStyle = 'rgba(60,40,8,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(u.x, u.y + 6); c.lineTo(e.x, e.y + 6); c.stroke(); c.strokeStyle = u.taraf ? '#ffb48a' : '#ffe08a'; c.lineWidth = 2.2; c.stroke();
  }
  c.lineCap = 'butt';
}
// Sunak: yerdeki halka etki alanını ve sahibini, dolan yay ele geçirmeyi gösterir
const SUNAKRENK = ['120,185,255', '255,120,90'];
function sunakAlt(A) {
  const acik = s.t >= Sim.SUNAK.bas, R = A.sahip < 0 ? '225,245,255' : SUNAKRENK[A.sahip], r = Sim.SUNAK.r, k = .62; if (mod === 'menu') return;
  c.fillStyle = `rgba(${R},${acik ? .16 : .06})`; c.strokeStyle = `rgba(${R},${acik ? .8 : .3})`; c.lineWidth = 2; c.beginPath(); c.ellipse(A.x, A.y, r, r * k, 0, 0, 7); c.fill(); c.stroke();
  if (A.p > 0 && A.kim >= 0) { c.strokeStyle = `rgb(${SUNAKRENK[A.kim]})`; c.lineWidth = 5; c.beginPath(); c.ellipse(A.x, A.y, r, r * k, 0, -Math.PI / 2, -Math.PI / 2 + A.p * Math.PI * 2); c.stroke(); }
}
function sunakCiz(A) {
  const acik = s.t >= Sim.SUNAK.bas; golge(c, A.x, A.y + 5, 17, 6, .4); resim(c, res('sunak'), A.x, A.y + 10, 50); if (!acik) return;
  const R = A.sahip < 0 ? '225,245,255' : SUNAKRENK[A.sahip], y = A.y - 52 + (sakin ? 0 : Math.sin(zaman * 2.2) * 2.5), g = c.createRadialGradient(A.x, y, 1, A.x, y, 20); g.addColorStop(0, `rgba(${R},.9)`); g.addColorStop(1, `rgba(${R},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(A.x, y, 20, 0, 7); c.fill(); c.fillStyle = `rgb(${R})`; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(A.x, y - 9); c.lineTo(A.x + 6, y); c.lineTo(A.x, y + 9); c.lineTo(A.x - 6, y); c.closePath(); c.fill(); c.stroke();
}
function mermiCiz(o) {
  const t = Math.min(1, o.t / o.sure), kav = o.tur === 'tas' ? 46 : o.tur === 'ok' ? 14 : 4, hy = o.hy - 12, f = q => [o.x0 + (o.hx - o.x0) * q, o.y0 + (hy - o.y0) * q - Math.sin(q * Math.PI) * kav], [x, y] = f(t), [a, b] = f(Math.max(0, t - .06));
  if (o.tur === 'ok') { const d = Math.atan2(y - b, x - a), ux = Math.cos(d), uy = Math.sin(d); c.strokeStyle = '#3a2814'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - ux * 13, y - uy * 13); c.lineTo(x, y); c.stroke(); c.fillStyle = '#e9edf0'; c.beginPath(); c.moveTo(x + ux * 3, y + uy * 3); c.lineTo(x - uy * 2.2 - ux * 3, y + ux * 2.2 - uy * 3); c.lineTo(x + uy * 2.2 - ux * 3, y - ux * 2.2 - uy * 3); c.fill(); c.strokeStyle = RENK[o.taraf]; c.lineWidth = 3; c.beginPath(); c.moveTo(x - ux * 13, y - uy * 13); c.lineTo(x - ux * 9, y - uy * 9); c.stroke(); }
  else if (o.tur === 'alev') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const [p, q] = f(Math.max(0, t - i * .05)); c.fillStyle = `rgba(255,${150 - i * 22},40,${.5 - i * .08})`; c.beginPath(); c.arc(p, q, 9 - i * 1.2, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; }
  else if (o.tur === 'tas') { golge(c, x, o.y0 + (o.hy - o.y0) * t, 5, 2.4); c.fillStyle = '#7d7a72'; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.fillStyle = '#a9a599'; c.beginPath(); c.arc(x - 1.5, y - 1.8, 2.6, 0, 7); c.fill(); }
  else { c.fillStyle = 'rgba(178,92,255,.35)'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = '#e6c6ff'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
}
function olaylar() {
  for (const o of s.olay) {
    const ben = !(o.oy === undefined ? o.taraf : o.oy); // benim yaptığım; ikiye ikide takım arkadaşımınki sayılmaz
    if (o.tip === 'isaret' && !o.taraf) isaretGoster(o); if (o.tip === 'dustu' || o.tip === 'dondu') duyur(`${oyuncuAd(o.oy)} ${o.tip === 'dustu' ? 'koptu, yerine bilgisayar geçti' : 'geri döndü'}`);
    if (o.tip === 'olum') { efekt.push({ tur: 'toz', x: o.x, y: o.y, t: 0, sure: .55, r: 13 }); sahaSes('olum', o.x); }
    if (o.tip === 'alan') alanOlay(o);
    if (o.tip === 'uyum' && !o.taraf && mod === 'savas') { efekt.push({ tur: 'yazi', x: Math.max(80, Math.min(W - 80, o.x)), y: o.y - 44, t: 0, sure: 1.6, metin: UYUM[o.n].ad }); sahaSes('iyiles', o.x); }
    if (o.tip === 'sunakac' && mod === 'savas') { duyur('Sunak uyandı'); sahaSes('orta', o.x, .5); efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure: .9, r: 80, renk: '#e6fbff' }); }
    if (o.tip === 'sunak') { efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure: .8, r: 100, renk: RENK[o.taraf] }); sahaSes(o.taraf ? 'olmaz' : 'yetenek', o.x, .7); if (mod === 'savas') duyur(o.taraf ? 'Sunak rakipte' : 'Sunak senin'); if (!o.taraf && mod === 'savas' && K.sunakN < 3) K.sunakN++; }
    if (o.tip === 'hazir') { efekt.push({ tur: 'yazi', x: Math.max(80, Math.min(W - 80, o.x)), y: Math.max(40, o.y - 70), t: 0, sure: 1.4, metin: o.ad }); sahaSes(o.k, o.x); }
    if (o.tip === 'evre') { sars = .4; efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure: .7, r: 90, renk: '#ff7a4a' }); sahaSes(o.k, o.x); if (mod === 'savas') duyur(`${BOSS[o.k].ad} öfkelendi`); }
    if (o.tip === 'ofke' && mod === 'savas') duyur('Boss çılgına döndü');
    if (o.tip === 'bossoldu') { sars = .6; for (let i = 0; i < 9; i++) efekt.push({ tur: 'toz', x: o.x + (i % 3 - 1) * 26, y: o.y - (i / 3 | 0) * 22, t: -i * .05, sure: 1, r: 34 }); sahaSes('yikim', o.x); }
    if (o.tip === 'koy' && o.buyu) { sahaSes(o.k, o.x, ben ? 1 : .6); if (ben) { say('kart'); say('buyu'); say('f' + FRAK[o.k]); } else if (mod === 'savas' && o.taraf) duyur(BUYU[o.k].ad); }
    else if (o.tip === 'koy') { efekt.push({ tur: 'halka', x: o.x, y: o.y + 6, t: 0, sure: .5, r: o.kom ? 42 : 30, renk: renkli(o) }); sahaSes(o.k, o.x, ben ? 1 : .5); if (ben && !o.kom) { say('kart'); say('f' + FRAK[o.k]); } }
    if (o.tip === 'emir' && ben && mod === 'savas') {
      say('emir');
      efekt.push({ tur: 'yazi', x: s.yol[o.yol], y: Math.min(H - 110, s.birlik.filter(u => !Sim.oyn(u) && u.yol === o.yol).reduce((a, u) => Math.max(a, u.y), 0) + 38), t: 0, sure: 1.1, metin: { ilerle: 'İlerle', tut: 'Tut', cekil: 'Çekil' }[o.emir] }); sahaSes('emir-' + o.emir, o.x);
      for (const u of s.birlik) if (!Sim.oyn(u) && u.yol === o.yol) efekt.push({ tur: 'halka', x: u.x, y: u.y + 5, t: 0, sure: .45, r: 22, renk: '#ffe9a6' });
    }
    if (o.tip === 'at') sahaSes({ ok: 'okat', tas: 'tasat', buyu: 'buyuat', alev: 'buyuat' }[o.tur], o.x);
    if (o.tip === 'isabet' && o.tur === 'ok') sahaSes('oksap', o.x);
    if (o.tip === 'kirik') { efekt.push({ tur: 'toz', x: o.x - 12, y: o.y, t: 0, sure: .6, r: 18 }, { tur: 'toz', x: o.x + 12, y: o.y, t: 0, sure: .6, r: 18 }); sahaSes('kirik', o.x); }
    if (o.tip === 'sifa') { efekt.push({ tur: 'arti', x: o.x, y: o.y - 34, t: 0, sure: .8 }); sahaSes('iyiles', o.x, o.taraf ? .6 : 1); }
    if (o.tip === 'hucum') { efekt.push({ tur: 'toz', x: o.x, y: o.y, t: 0, sure: .5, r: 18 }, { tur: 'kiv', x: o.x, y: o.y - 10, t: 0, sure: .25, r: 16 }); sahaSes('hucum', o.x); }
    if (o.tip === 'hizlan') { parla = 1; if (mod === 'savas') { duyur('Enerji 2 kat hızlı'); sahaSes('hizlan'); } }
    if (o.tip === 'vur' && zaman - sonVur > .09) { sonVur = zaman; efekt.push({ tur: 'kiv', x: o.x, y: o.y, t: 0, sure: .16, r: 7 }); sahaSes(o.metal ? 'vur' : 'kes', o.x); }
    if (o.tip === 'isabet' && o.tur !== 'ok') { efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure: .4, r: o.tur === 'tas' ? 30 : 26, renk: o.tur === 'tas' ? '#f0dcae' : o.tur === 'alev' ? '#ff8a3c' : '#b25cff' }); if (o.tur === 'tas') { efekt.push({ tur: 'toz', x: o.x, y: o.y, t: 0, sure: .6, r: 20 }); sahaSes('tasin', o.x); } else sahaSes('buyuin', o.x); }
    if (o.tip === 'yikim') { if (o.taraf) say('kule'); sars = .5; for (let i = 0; i < 6; i++) efekt.push({ tur: 'toz', x: o.x + (i % 3 - 1) * 16, y: o.y + (i > 2 ? 10 : -12), t: -i * .05, sure: .9, r: 26 }); sahaSes('yikim', o.x); if (mod === 'savas' && !o.ana) duyur(o.taraf ? 'Kule yıkıldı' : 'Kuleni kaybettin'); }
    if (o.tip === 'yetenek') { if (ben) say('yetenek'); efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure: .8, r: 110, renk: '#e2b84f' }); sahaSes('yetenek', o.x, o.taraf ? .7 : 1); if (mod === 'savas' && o.taraf) duyur(KOMUTAN[s.taraf[o.oy === undefined ? 1 : o.oy].kom].yetenek); }
    if (o.tip === 'orta') { sars = .4; for (let i = 0; i < 6; i++) efekt.push({ tur: 'toz', x: o.x + (i % 3 - 1) * 20, y: o.y + (i > 2 ? 8 : -10), t: -i * .04, sure: .9, r: 24 }); sahaSes('orta'); if (mod === 'savas') duyur('Orta yol açıldı'); }
    if (o.tip === 'direnis' && mod === 'savas') { direnis = { t: s.t, taraf: o.taraf }; if (!o.taraf) { parla = 1; sahaSes('hizlan'); } }
    if (o.tip === 'uzatma' && mod === 'savas') duyur('Uzatma');
  }
  s.olay.length = 0;
}
function efektCiz(e) {
  const p = e.t / e.sure; if (p < 0) return; c.globalAlpha = 1 - p;
  if (e.tur === 'yazi') { c.globalAlpha = Math.min(1, (1 - p) * 2.5); c.font = '800 20px Cinzel,serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(15,37,32,.92)'; c.strokeText(e.metin, e.x, e.y - p * 14); c.fillStyle = '#ffe9a6'; c.fillText(e.metin, e.x, e.y - p * 14); }
  else if (e.tur === 'arti') { const y = e.y - p * 16; c.globalAlpha = Math.min(1, (1 - p) * 2); for (const [r, b] of [['rgba(15,50,30,.85)', 5], ['#9ff08a', 2.6]]) { c.strokeStyle = r; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.x - 5, y); c.lineTo(e.x + 5, y); c.moveTo(e.x, y - 5); c.lineTo(e.x, y + 5); c.stroke(); } c.lineCap = 'butt'; }
  else if (e.tur === 'halka') { c.strokeStyle = e.renk; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, e.r * (.3 + .7 * p), e.r * .5 * (.3 + .7 * p), 0, 0, 7); c.stroke(); }
  else if (e.tur === 'kiv') { c.strokeStyle = '#fff3c4'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.26 + e.x; c.moveTo(e.x + Math.cos(a) * 2, e.y + Math.sin(a) * 2); c.lineTo(e.x + Math.cos(a) * e.r * (.4 + p), e.y + Math.sin(a) * e.r * (.4 + p)); } c.stroke(); }
  else { c.fillStyle = '#d9c39a'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 1; c.beginPath(); c.arc(e.x + Math.cos(a) * e.r * p, e.y - 5 + Math.sin(a) * e.r * .5 * p - p * 7, e.r * (.34 - .2 * p), 0, 7); c.fill(); } }
  c.globalAlpha = 1;
}
// Yağan kar ya da dökülen yaprak: konum zamandan hesaplanır, durum tutmaz
function havaCiz() {
  const renk = TEMA[s.yer].hava; if (!renk || sakin) return;
  const kar = s.yer === 3, n = kar ? 34 : 12, boy = H + 40; c.fillStyle = renk; c.globalAlpha = kar ? .85 : .8;
  for (let i = 0; i < n; i++) {
    const y = (i * 97.3 + zaman * (kar ? 26 + i % 5 * 7 : 20 + i % 4 * 6)) % boy - 20, x = (i * 61.7 + Math.sin(zaman * .8 + i) * 14 + zaman * 5) % (W + 20) - 10;
    c.beginPath(); if (kar) c.arc(x, y, 1 + i % 3 * .5, 0, 7); else c.ellipse(x, y, 3.2, 1.6, zaman * 1.5 + i, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
// Tutulan hat ve çekilme yönü yolun üstünde görünür; rakibin emri gösterilmez
function emirCiz() {
  for (const yol of s.yol.keys()) {
    const E = Sim.emirAl(s, 0, yol); if (!E) continue; const x = s.yol[yol], g = 27, y = E.y - 16, tut = E.tip === 'tut';
    c.strokeStyle = 'rgba(15,37,32,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - g, y); c.lineTo(x + g, y); c.stroke(); c.strokeStyle = tut ? '#8cc4ff' : '#ffe9a6'; c.lineWidth = 2.5; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(x - g, y); c.lineTo(x + g, y); c.stroke(); c.setLineDash([]);
    const kx = x + (x < W / 2 || yol === 2 ? -1 : 1) * (g + 13); c.fillStyle = '#14312b'; c.strokeStyle = tut ? '#8cc4ff' : '#ffe9a6'; c.lineWidth = 2; c.beginPath(); c.arc(kx, y, 12, 0, 7); c.fill(); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath();
    if (tut) { c.moveTo(kx - 6, y - 6); c.lineTo(kx, y - 8); c.lineTo(kx + 6, y - 6); c.quadraticCurveTo(kx + 6, y + 4, kx, y + 8); c.quadraticCurveTo(kx - 6, y + 4, kx - 6, y - 6); } else { const d = sakin ? 0 : (zaman * 6 % 4) - 2; c.moveTo(kx - 6, y - 1 + d); c.lineTo(kx + 6, y - 1 + d); c.lineTo(kx, y + 7 + d); c.closePath(); c.rect(kx - 2, y - 7 + d, 4, 7); }
    c.fill();
  }
}
function ciz() {
  if (!zemin || zeminArena !== zeminAd()) zeminCiz();
  c.setTransform(1, 0, 0, 1, 0, 0); const sx = sars > 0 && !sakin ? Math.sin(zaman * 70) * sars * 7 * dpr : 0; c.drawImage(zemin, sx, 0);
  c.setTransform(dpr * olcek, 0, 0, dpr * olcek, ox * dpr + sx, oy * dpr);
  if (sec && mod === 'savas' && !BUYU[sec]) { // konabilecek yer açık kalır, gerisi kararır
    const Y = Sim.acikYol(s).sort((a, b) => s.yol[a] - s.yol[b]), sol = -ox / olcek, sag = W + ox / olcek;
    Y.forEach((yol, i) => {
      const [a] = Sim.sinir(s, 0, yol), x = i ? (s.yol[Y[i - 1]] + s.yol[yol]) / 2 : sol, w = (i < Y.length - 1 ? (s.yol[yol] + s.yol[Y[i + 1]]) / 2 : sag) - x;
      c.fillStyle = 'rgba(120,20,10,.3)'; c.fillRect(x, -oy / olcek, w, a - 14 + oy / olcek); c.fillStyle = 'rgba(120,190,255,.14)'; c.fillRect(x, a - 14, w, H - 60 - a);
    });
  }
  if (s.sunak) sunakAlt(s.sunak); if (s.hava === 'kopru') kopruCiz(); (s.alan || []).forEach(alanCiz);
  const kapali = s.arena === 'uc' && !Sim.acikYol(s).includes(2);
  if (kapali) { // kayalar açılana dek orta yolu kapatır
    for (const [k, x, y, b] of KAYALAR) { golge(c, x + 3, y - 1, b * .7, b * .2); resim(c, res(k), x, y, b); }
    const m = saat(Math.ceil(ARENA.uc.orta - s.t)); c.font = '800 15px Nunito,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(15,25,20,.9)'; c.strokeText(m, W / 2, 240); c.fillStyle = '#fff'; c.fillText(m, W / 2, 240);
  }
  const L = [...s.kule.map(k => [k.y + (k.can > 0 ? (k.yol < 0 ? 16 : 8) : -20), kuleCiz, k]), ...s.birlik.map(u => [u.y, birlikCiz, u]), ...s.sunak ? [[MID + 4, sunakCiz, s.sunak]] : []].sort((a, b) => a[0] - b[0]);
  uyumCiz(); for (const [, f, o] of L) f(o);
  if (iz.size > 300) { const canli = new Set(s.birlik.map(u => u.no)); for (const n of iz.keys()) if (!canli.has(n)) iz.delete(n); }
  if (mod !== 'menu') { emirCiz(); if (s.hava !== 'gece') s.kule.forEach(kuleCan); }
  dersCiz();
  s.mermi.forEach(mermiCiz); efekt.forEach(efektCiz); alanUst(); havaCiz(); ortamCiz();
  // Enerji hızlanınca sahanın alt kenarından altın ışık yükselir
  if (parla > 0 && mod === 'savas') {
    const alt = H + oy / olcek, sol = -ox / olcek, gen = W - 2 * sol, g = c.createLinearGradient(0, alt, 0, alt - 330); g.addColorStop(0, `rgba(255,196,70,${.75 * parla})`); g.addColorStop(1, 'rgba(255,196,70,0)');
    c.fillStyle = g; c.fillRect(sol, alt - 330, gen, 330);
    if (!sakin) { c.fillStyle = '#ffe9a6'; for (let i = 0; i < 26; i++) { const p = 1 - parla, x = sol + (i * 47.3) % gen, y = alt - p * (150 + i * 53 % 260); c.globalAlpha = parla; c.beginPath(); c.arc(x + Math.sin(p * 9 + i) * 6, y, 1.5 + i % 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  if (sec && parmak && parmak.p && parmak.p.ic) {
    const p = parmak.p, yol = yolBul(p.x), y = Sim.yer(s, 0, yol, p.y), kom = sec === 'kom'; if (BUYU[sec]) { const q = Math.max(40, Math.min(H - 40, p.y)); c.fillStyle = 'rgba(150,205,255,.28)'; c.strokeStyle = kartKullan(sec) ? '#dff0ff' : '#c9c9c9'; c.lineWidth = 2.5; c.beginPath(); c.arc(s.yol[yol], q, BUYU[sec].r, 0, 7); c.fill(); c.stroke(); return; }
    const k = kom ? s.taraf[0].kom : sec, n = kom ? 1 : Sim.dalli(k, (s.taraf[0].dal || {})[k]).adet;
    c.globalAlpha = kartKullan(sec) ? .75 : .35; for (let i = 0; i < n; i++) { const x = s.yol[yol] + (i - (n - 1) / 2) * 23; golge(c, x, y + 5, 11, 4); c.save(); c.translate(x, y + 6); if (SOLA.includes(k)) c.scale(-1, 1); kareCiz(c, k, 0, 0, BOY[k]); c.restore(); } c.globalAlpha = 1;
  }
}

// ---------- arkadaşla savaş ----------
// canli: { oda, mac, no: oynanan maçın sırası, son: sonuç verildi, bit: bitişten beri geçen süre, skor }. Kurallar ve oda ag.js'te
const ODAKEY = 'crownmarch-oda', SITE = 'https://erdevelop.com/crownmarch/', sitede = /(^|\.)erdevelop\.com$|^localhost$/.test(location.hostname);
// Görünüşteki sıraya göre ad: 0 ben, 2 takım arkadaşım, 1 ve 3 rakipler
const oyuncuAd = i => { const p = canli && canli.mac && canli.mac.p; if (!p || !p.ad) return canli ? canliAd() : ''; const b = canli.ben, j = i === 0 ? b : i === 2 ? b ^ 2 : [0, 1, 2, 3].filter(q => (q ^ b) & 1)[i >> 1]; return p.ad[j]; };
const canliAd = () => { if (canli.dort) return canli.mac ? `${oyuncuAd(1)}, ${oyuncuAd(3)}` : ''; const r = canli.oda.rakip; return r && r.n || 'Arkadaşın'; };
const canliAcik = () => canli.oda.bagli && !(canli.takili > 3) && Ag.simdi() >= canli.mac.p.t0;
const odaYaz = (m = '') => { koyT($('odaNot'), m); };
function odaEkran(kod) {
  $('odaGiris').hidden = !!kod; $('odaBekle').hidden = !kod; const dort = !!(canli && canli.dort); $('odaTakim').hidden = $('odaBasla').hidden = !dort; $('odaIpucu').hidden = dort; $('odaKod').textContent = kod || ''; $('odaGeri').textContent = kod ? 'Odadan çık' : 'Ana menü'; dostYaz();
  $('odaBen').innerHTML = `<img src="${portre(K.komutan)}" alt=""><span><b>${KOMUTAN[K.komutan].ad}</b>${K.dno + 1}. desten ile. Komutanını ve desteni ana menüden değiştirebilirsin.</span>`;
}
function odaAc(kod) { odaEkran(); odaYaz(); $('odaAd').value = K.adim; $('odaGir').value = kod || ''; $('arkadas').hidden = false; $('arkadas').scrollTop = 0; if (!sitede) odaYaz('Arkadaşla savaş yalnız erdevelop.com/crownmarch/ adresinde çalışır.'); $('odaKur').disabled = $('odaKatil').disabled = !sitede; }
async function odaBaglan(is) {
  K.adim = $('odaAd').value.replace(/\s+/g, ' ').trim().slice(0, 14); yaz(); for (const b of ['odaKur', 'odaKatil']) $(b).disabled = true; odaYaz('Bağlanılıyor');
  try {
    const oda = await is(K.adim || 'Oyuncu'); if ($('arkadas').hidden) return void oda.ayril(); // beklerken vazgeçti
    if (!oda.veri) await new Promise(ok => { oda.dinle(ok); setTimeout(ok, 6000); }); canli = { oda, dort: oda.dortlu, ben: oda.taraf, mac: null, no: 0, skor: [0, 0], istek: false }; try { sessionStorage.setItem(ODAKEY, oda.kod); } catch (e) { }
    odaEkran(oda.kod); odaYaz('Arkadaşın bekleniyor'); oda.dinle(odaBak);
  } catch (e) { try { sessionStorage.removeItem(ODAKEY); } catch (_) { } odaYaz(/^(Bu |Oda |Kod )/.test(e.message) ? e.message : 'Bağlantı kurulamadı. İnternetini denetleyip yeniden dene.'); }
  for (const b of ['odaKur', 'odaKatil']) $(b).disabled = false;
}
const hazirlik = n => ({ n, kom: K.komutan, deste: K.desteler[K.dno], dal: K.dal, d: Ag.deneme() });
// Odadaki her değişiklikte: hazırlığını yaz, ikisi de hazırsa kuran maçı başlatır, başlayan maça gir, gelen hamleleri işle
function odaBak() {
  const C = canli; if (!C) return; if (C.dort) return odaBak4(); const o = C.oda, g = o.kayit, t = o.taraf;
  if (!o.veri) { if (C.mac && !C.son) return; canliBirak(); if (mod !== 'menu') { bakilan = K.yer; gosteri(); goster('menu'); } odaAc(); odaYaz('Arkadaşın odadan çıktı.'); return; }
  if (!o.rakip) { if (!C.mac) odaYaz('Arkadaşın bekleniyor'); return; }
  const n = g ? g.n : 0, r = g ? g.r : [null, null];
  if (n > C.no && g.p) return canliBasla(g);
  if (C.mac && n === C.no) C.mac.gelen(g.c);
  if (C.mac && !C.istek) return;
  if (!(r[t] && r[t].n === n + 1) && !C.yaziyor) { C.yaziyor = true; o.yaz(q => { if (q.r[t] && q.r[t].n === q.n + 1) return false; q.r[t] = hazirlik(q.n + 1); }).catch(() => { }).then(() => { C.yaziyor = false; if (canli === C) odaBak(); }); }
  if (r[0] && r[1] && r[0].d !== r[1].d) return odaYaz('Oyun sürümleriniz farklı. İkiniz de sayfayı yenileyip yeniden deneyin.');
  if (!t && r[0] && r[1] && r[0].n === n + 1 && r[1].n === n + 1 && !C.kuruyor) {
    C.kuruyor = true; const p = { tohum: Math.random() * 2 ** 31 | 0, arena: 'iki', yer: K.yer, hava: I.havaSec(K.yer), kom: [r[0].kom, r[1].kom], deste: [r[0].deste, r[1].deste], dal: [r[0].dal || {}, r[1].dal || {}], t0: 0 };
    o.yaz(q => { if (q.n !== n) return false; p.t0 = Math.round(Ag.simdi()) + 4000; q.n = n + 1; q.p = p; q.c = []; }).then(() => o.oyunda(1)).catch(() => { }).then(() => { C.kuruyor = false; });
  }
}
// İkiye iki oda: herkes hazırlığını yazar, takımını seçer, yöneten başlatır. Boş koltuğa bilgisayar oturur
function odaBak4() {
  const C = canli, o = C.oda, g = o.kayit, uid = o.uid; if (!o.veri) { if (C.mac && !C.son) return; canliBirak(); bakilan = K.yer; gosteri(); goster('menu'); odaAc(); odaYaz('Oda kapandı.'); return; }
  if (g && g.n > C.no) { if (g.p && g.p.uid.includes(uid) && (o.veri.d === 1 || g.p.t0 > Ag.simdi())) { C.ben = g.p.uid.indexOf(uid); return canliBasla(g); } C.no = g.n; }
  if (C.mac) { if (g && g.n === C.no) C.mac.gelen(g.c); return; }
  const { n: _, ...h } = hazirlik(0), ayni = q => q && q.r && !Array.isArray(q.r) && JSON.stringify(q.r[uid]) === JSON.stringify(h);
  if (!ayni(g) && !C.yaziyor) { C.yaziyor = true; o.yaz(q => { if (ayni(q)) return false; if (Array.isArray(q.r)) q.r = {}; q.r[uid] = h; }).catch(() => { }).then(() => { C.yaziyor = false; if (canli === C) odaBak(); }); }
  if (o.yonetir && o.veri.d === 1 && !C.kuruyor) o.oyunda(0); // maç bitti, odaya yeniden girilebilir
  const L = o.koltuk, yer = i => { const q = L[i]; return `<button data-k="${i}"${q ? ' disabled' : ''} class="${q && q.uid === uid ? 'ben' : ''}"></button>`; };
  $('odaTakim').innerHTML = [0, 1].map(t => `<div><b>${t ? 'Kırmızı' : 'Mavi'} takım</b>${yer(t)}${yer(t + 2)}</div>`).join('');
  for (const b of $('odaTakim').querySelectorAll('button')) { const q = L[+b.dataset.k]; b.textContent = q ? q.n + (q.x ? ' (koptu)' : '') : 'Boş, buraya geç'; }
  const B = L.filter(q => q && !q.x), hazir = B.every(q => g && g.r && g.r[q.uid]), farkli = hazir && new Set(B.map(q => g.r[q.uid].d)).size > 1;
  $('odaBasla').hidden = !o.yonetir; $('odaBasla').disabled = !hazir || farkli || B.length < 2;
  odaYaz(farkli ? 'Oyun sürümleriniz farklı. Hepiniz sayfayı yenileyin.' : B.length < 2 ? 'Arkadaşların bekleniyor' : o.yonetir ? 'Boş yerlere bilgisayar oturur.' : 'Odayı yöneten başlatınca savaş başlar.');
}
$('odaTakim').onclick = e => { const b = e.target.closest('button'); if (b && canli) { canli.oda.gec(+b.dataset.k); Ses.cal('sec'); } };
$('odaBasla').onclick = async () => {
  const C = canli, o = C && C.oda, g = o && o.kayit; if (!g || C.kuruyor) return; C.kuruyor = true; $('odaBasla').disabled = true;
  const L = o.koltuk.map(q => q && !q.x && g.r[q.uid] ? q : null), R = L.map(q => q && g.r[q.uid]), D = Object.keys(KOMUTAN), sec1 = A => A[Math.random() * A.length | 0];
  const p = { kisi: 4, tohum: Math.random() * 2 ** 31 | 0, arena: 'iki', yer: K.yer, hava: I.havaSec(K.yer), uid: L.map(q => q ? q.uid : ''), ad: L.map(q => q ? q.n : 'Bilgisayar'), bot: L.map(q => q ? 0 : 1), kom: R.map(q => q ? q.kom : sec1(D)), deste: R.map(q => q ? q.deste : I.rakipDeste(I.YER.length - 1)), dal: R.map(q => q ? q.dal : {}), t0: 0 };
  try { await o.oyunda(1); await o.yaz(q => { if (q.n !== g.n) return false; p.t0 = Math.round(Ag.simdi()) + 4000; q.n = g.n + 1; q.p = p; q.c = []; }); } catch (e) { odaYaz('Başlatılamadı, yeniden dene.'); } C.kuruyor = false; if (canli === C && !C.mac) odaBak();
};
function canliBasla(g) {
  const C = canli; ders = null; Object.assign(C, { gitti: {}, mac: Ag.Mac(g.p, C.ben), no: g.n, son: false, odul: false, bit: 0, istek: false, takili: 0, kopma: 0, say: 9 }); C.mac.gelen(g.c);
  $('arkadas').hidden = true; for (const k of ['kartSayfa', 'kayit', 'dukkan', 'sandikSahne', 'yerler', 'lig', 'deste', 'ordu', 'gorev', 'yardim', 'sefer']) $(k).hidden = true;
  s = Ag.gorunus(C.mac.S, C.ben, []); direnis = null; iz.clear(); efekt = []; bitisT = 0; eskiKopru = ''; goster('savas'); $('ad1').textContent = rakipAd(); $('dost').hidden = $('isaret').hidden = !C.dort; $('isaretler').hidden = true;
  if (C.dort) { $('dost').firstElementChild.src = portre(s.taraf[2].kom); $('dost').querySelector('b').textContent = oyuncuAd(2); }
}
function canliHamle(...x) { if (!canliAcik() || s.bitti || !canli.mac.hamle(...x)) return false; canliGonder(); return true; }
function canliGonder() {
  const C = canli, M = C && C.mac; if (!M || C.giden || !M.bekleyen.length) return; C.giden = true;
  C.oda.yaz(q => { if (q.n !== C.no) return false; const yeni = M.bekleyen.filter(h => !q.c.some(o => o[1] === h[1] && o[2] === h[2])); if (!yeni.length) return false; q.c.push(...yeni); }).catch(() => { }).then(() => setTimeout(() => { C.giden = false; if (canli === C) canliGonder(); }, 60));
}
function canliIlerle(dt) {
  const C = canli, M = C.mac, bas = M.p.t0 - Ag.simdi(), r = C.oda.rakip, kopuk = !C.dort && r && r.x && !C.son;
  zaman += dt; sars = Math.max(0, sars - dt); parla = Math.max(0, parla - dt / 1.6);
  if (bas > 0) { const n = Math.ceil(bas / 1000); if (n < C.say && n < 4) { C.say = n; duyur(String(n)); if (mod === 'savas') Ses.cal('sec'); } }
  else if (C.say) { C.say = 0; if (M.tik < 60) { duyur(HAVA[s.hava].ad || I.YER[s.yer].ad); sahaSes('basla'); } }
  C.takili = M.bekleyen.length ? C.takili + dt : 0; C.kopma = kopuk ? C.kopma + dt : 0; if (C.kopma > 30 && C.oda.bagli) { M.dusur(); canliGonder(); }
  if (C.dort && bas < 0 && !C.son) canliDusen(dt);
  const olay = M.yurut(Math.floor(-bas / 1000 * 30)); s = Ag.gorunus(M.S, C.ben, olay); olaylar();
  if (C.dort) { koyT($('dost').querySelector('span'), M.S.zeka[C.ben ^ 2] ? 'Bilgisayar' : 'Enerji ' + Math.floor(s.taraf[2].enerji)); C.isBek = Math.max(0, (C.isBek || 0) - dt); }
  if (s.hava === 'kopru') kopruBak(); for (const e of efekt) e.t += dt; efekt = efekt.filter(e => e.t < e.sure);
  if (sec && sec !== 'kom' && !Sim.el(s, 0).includes(sec)) sec = null;
  // Bitiş hemen kesin sayılmaz: rakibin yoldaki bir hamlesi sonucu değiştirebilir
  C.bit = s.bitti ? C.bit + dt : 0;
  if (C.bit > 2 && !C.son && mod !== 'son') {
    const k = s.bitti.kazanan; if (!C.odul) { C.odul = true; if (k >= 0) C.skor[k]++; const no = macNo(), yeni = K.sonMac !== no; K.sonMac = no; if (yeni) { if (k >= 0) canliSay(k); say('oyna'); if (k === 0) say('kazan'); } C.altin = !yeni || s.t < 60 ? 0 : I.odul(Math.min(s.yer, K.yer), 'kolay', k, Sim.skor(s, 0)); K.altin += C.altin; yaz(); }
    C.son = true; sec = null; sahaSes(k === 0 ? 'zafer' : 'yenilgi'); ara('son');
  }
  duyurKimT = Math.max(0, duyurKimT - dt); if (mod === 'son') canliSonYaz();
}
// Kopan 10 saniye dönmezse yerine bilgisayar geçer; bunu bağlı olan en küçük koltuk yazar. Dönen oyuncu yerini geri alır
function canliDusen(dt) {
  const C = canli, M = C.mac, o = C.oda, V = o.veri && o.veri.o; if (!o.bagli || !V) return;
  const varMi = i => { const u = M.p.uid[i]; return !!u && !!V[u] && !V[u].x; }; C.donBek = Math.max(0, (C.donBek || 0) - dt);
  if (M.S.zeka[C.ben]) { if (!C.donBek && !(C.takili > 3)) { C.donBek = 3; if (M.hamle('d')) canliGonder(); } return; }
  const ilk = [0, 1, 2, 3].find(varMi); for (let i = 0; i < 4; i++) { C.gitti[i] = M.p.uid[i] && !varMi(i) ? (C.gitti[i] || 0) + dt : 0; if (C.gitti[i] > 10 && ilk === C.ben && !M.S.zeka[i]) { M.botla(i); C.gitti[i] = 0; canliGonder(); } }
}
// Takıma hazır işaretler: yola göre saldır, savun, yardım et
const ISARET = ['Saldır', 'Savun', 'Yardım et'];
$('isaretler').innerHTML = '<b>Sol yol</b><b>Sağ yol</b>' + ISARET.map((a, n) => [0, 1].map(y => `<button data-n="${n}" data-y="${y}">${a}</button>`).join('')).join('');
$('isaret').onclick = () => { $('isaretler').hidden = !$('isaretler').hidden; };
$('isaretler').onclick = e => { const b = e.target.closest('button'); if (!b || !canli) return; $('isaretler').hidden = true; if (canli.isBek > 0) return; canli.isBek = 2; canliHamle('i', +b.dataset.n, +b.dataset.y); };
function isaretGoster(o) {
  const x = s.yol[o.yol] ?? W / 2, y = o.n ? MID + 90 : MID - 60, renk = renkli({ ...o }); sahaSes('emir-' + ['ilerle', 'tut', 'cekil'][o.n], x);
  efekt.push({ tur: 'halka', x, y, t: 0, sure: .9, r: 60, renk }, { tur: 'halka', x, y, t: -.4, sure: .9, r: 60, renk }, { tur: 'yazi', x: Math.max(92, Math.min(W - 92, x)), y: y - 8, t: 0, sure: 2.6, metin: ISARET[o.n] }); if (o.oy === 2) duyurKim = `${oyuncuAd(2)}: ${ISARET[o.n]}`, duyurKimT = 3;
}
let duyurKim = '', duyurKimT = 0;
const canliNot = () => { const C = canli, r = C.oda.rakip; return s.bitti || mod !== 'savas' ? '' : !C.oda.bagli || C.takili > 3 ? 'Bağlantın koptu, yeniden bağlanılıyor' : !C.dort && r && r.x ? `${canliAd()} koptu, ${Math.max(0, Math.ceil(30 - C.kopma))} saniye bekleniyor` : duyurKimT > 0 ? duyurKim : sec && BUYU[sec] ? 'Büyüyü atacağın yere dokun' : ''; };
function canliAra(tur) {
  $('araYeni').textContent = '';
  if (tur === 'dur') { $('araBas').textContent = 'Savaş sürüyor'; $('araNot').textContent = canli.dort ? 'Çıkarsan yerine bilgisayar geçer.' : 'Arkadaşla savaş duraklamaz.'; $('araOdul').textContent = ''; $('araAna').textContent = 'Savaşa dön'; return; }
  const k = s.bitti.kazanan, n = s.bitti.neden, C = canli;
  $('araBas').textContent = k === 0 ? 'Zafer' : k === 1 ? 'Yenilgi' : 'Berabere';
  $('araNot').textContent = (n === 'teslim' ? (k === 0 ? `${canliAd()} savaşı bıraktı.` : 'Savaşı bıraktın.') : n === 'kale' ? (k === 0 ? 'Rakibin kalesi yıkıldı.' : 'Kalen yıkıldı.') : n === 'kule' ? 'Süre bitti, kule farkı sonucu belirledi.' : 'Uzatmada da kule farkı çıkmadı.') + ` Süre ${saat(s.t)}.`;
  $('araOdul').textContent = C.altin ? `+${C.altin} altın` : ''; canliSonYaz();
}
function canliSonYaz() { if (canli.dort) { koyT($('araYeni'), `Takım arkadaşın ${oyuncuAd(2)}. Rakipler ${canliAd()}.`); koyT($('araAna'), 'Odaya dön'); return; } const C = canli, r = C.oda.rakip, g = C.oda.kayit, yok = !r || r.x, ister = g && g.n === C.no && g.r[1 - C.oda.taraf] && g.r[1 - C.oda.taraf].n === C.no + 1; koyT($('araYeni'), `Sen ${C.skor[0]} : ${C.skor[1]} ${canliAd()}.${toplamSkor()} ` + (yok ? 'Arkadaşın odadan çıktı.' : C.istek ? 'Arkadaşın bekleniyor.' : ister ? 'Arkadaşın rövanş istiyor.' : '')); $('araAna').disabled = C.istek || yok; koyT($('araAna'), C.istek ? 'Bekleniyor' : 'Rövanş'); }
function canliYine() {
  if (canli.dort) { canli.mac = null; bakilan = K.yer; gosteri(); goster('menu'); odaAc(); odaEkran(canli.oda.kod); odaBak(); return; }
  canli.istek = true; canliSonYaz(); odaBak(); }
// Aynı arkadaşla oynanan maçların toplamı; en çok 12 arkadaş saklanır
const macNo = () => { const p = canli.mac.p; return p.tohum + ':' + p.t0; }; // sayfa yenilenince aynı maç ikinci kez sayılmasın
function canliSay(k) {
  const a = k ? 'm' : 'g'; if (canli.dort) { K.ikili[a] = (K.ikili[a] || 0) + 1; return; }
  const u = canli.oda.rakipUid; if (!u) return; const d = K.dost[u] = { g: 0, m: 0, ...K.dost[u], ad: canliAd(), t: Date.now() }; d[a]++;
  for (const q of Object.keys(K.dost).sort((a, b) => K.dost[b].t - K.dost[a].t).slice(12)) delete K.dost[q];
}
function dostYaz() {
  const L = Object.values(K.dost).sort((a, b) => b.t - a.t).slice(0, 5), k = K.ikili, e = $('dostlar'); e.textContent = ''; e.hidden = !L.length && !(k.g + k.m); if (e.hidden) return;
  const sat = (ad, g, m) => { const d = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = ad; b.textContent = `${g} : ${m}`; d.append(a, b); e.append(d); };
  for (const d of L) sat(`Sen ve ${d.ad}`, d.g, d.m); if (k.g + k.m) sat('İkiye iki', k.g, k.m);
}
const toplamSkor = () => { const d = !canli.dort && K.dost[canli.oda.rakipUid]; return d && d.g + d.m > canli.skor[0] + canli.skor[1] ? ` Bugüne dek ${d.g} : ${d.m}.` : ''; };
function canliBirak() { const C = canli; canli = null; try { sessionStorage.removeItem(ODAKEY); } catch (e) { } if (C) return C.oda.ayril(); }
// Savaş sürerken çıkmak teslim olmaktır
function canliCik() { const M = canli.mac; if (M && !M.S.bitti && (canli.dort ? (M.botla(canli.ben), 1) : M.hamle('t'))) { canliGonder(); if (!canli.dort && !canli.odul) { canliSay(1); K.sonMac = macNo(); yaz(); } } canliBirak(); bakilan = K.yer; gosteri(); goster('menu'); }
$('arkadasAc').onclick = () => odaAc(); let odaKisi = 2; $('odaTur').onclick = e => { const b = e.target.closest('button'); if (!b) return; odaKisi = +b.dataset.n; for (const q of $('odaTur').children) { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); } };
$('odaKur').onclick = () => odaBaglan(ad => Ag.kur(ad, odaKisi)); $('odaKatil').onclick = () => odaBaglan(ad => Ag.katil($('odaGir').value, ad));
$('odaGir').oninput = e => { e.target.value = Ag.duzelt(e.target.value); }; $('odaGir').onkeydown = e => { if (e.key === 'Enter') $('odaKatil').click(); };
$('odaGeri').onclick = () => { if (canli) { canliBirak(); odaEkran(); odaYaz(); } else { $('arkadas').hidden = true; menuYaz(); } };
$('odaDavet').onclick = async () => {
  const url = SITE + '?oda=' + canli.oda.kod, text = `Crownmarch'ta savaşalım. Oda kodu: ${canli.oda.kod}`;
  try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); odaYaz('Davet kopyalandı, arkadaşına yapıştır.'); } } catch (e) { if (e.name !== 'AbortError') odaYaz(`Kodu arkadaşına söyle: ${canli.oda.kod}`); }
};
// Davet bağlantısıyla gelen katılma ekranını görür; savaş sırasında sayfası yenilenen odaya geri döner
function odaDon() {
  let eski = null; try { eski = sessionStorage.getItem(ODAKEY); } catch (e) { } const kod = Ag.duzelt(new URLSearchParams(location.search).get('oda'));
  if (kod) history.replaceState(null, '', location.pathname); if (eski && sitede) { odaAc(eski); $('odaKatil').click(); } else if (kod.length === 5) { odaAc(kod); if (sitede) odaYaz('Arkadaşın seni savaşa çağırıyor. Adını yaz ve katıl.'); }
}

// ---------- büyü, boss vuruşu ve savaş alanı hâli ----------
const ALANRENK = { okyag: '233,214,170', ates: '255,140,50', don: '140,215,255', sarsinti: '255,120,60', atilis: '255,80,50', hucum: '255,120,60', uluma: '150,215,255', alev: '255,120,40' };
// Vuruş yeri önceden belli olur: dış çizgi sabit, iç dolgu vuruş anına dek büyür
function alanCiz(a) {
  const R = ALANRENK[a.tur], p = a.t > 0 ? 1 - a.t / a.tam : 1;
  if (a.kal > 0) { const g = c.createRadialGradient(a.x, a.y, 4, a.x, a.y, a.r), k = Math.min(1, a.kal); g.addColorStop(0, `rgba(255,170,60,${.55 * k})`); g.addColorStop(.7, `rgba(220,70,20,${.4 * k})`); g.addColorStop(1, 'rgba(60,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(a.x, a.y, a.r, 0, 7); c.fill(); return; }
  c.strokeStyle = `rgba(${R},.95)`; c.lineWidth = 2.5; c.fillStyle = `rgba(${R},.16)`; c.beginPath(); if (a.boy) c.rect(a.x - a.r, a.y, a.r * 2, a.boy); else c.arc(a.x, a.y, a.r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = `rgba(${R},.34)`; c.beginPath(); if (a.boy) c.rect(a.x - a.r, a.y, a.r * 2, a.boy * p); else c.arc(a.x, a.y, a.r * p, 0, 7); c.fill();
}
// Birliklerin üstünde kalan kısım: düşen oklar, alevler
function alanUst() {
  for (const a of s.alan || []) {
    if (a.tur === 'okyag' && a.t < .45) for (let i = 0; i < 26; i++) { const q = i * 2.4, u = Math.sqrt((i + .5) / 26) * a.r * .95, x = a.x + Math.cos(q) * u, y = a.y + Math.sin(q) * u, d = Math.max(0, a.t / .45 - i % 5 * .05) * 190; c.strokeStyle = '#3a2814'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 5 - d * .22, y - 17 - d); c.lineTo(x - d * .22, y - d); c.stroke(); c.fillStyle = '#eef1f3'; c.fillRect(x - 1.4 - d * .22, y - 3 - d, 2.8, 4); }
    if (a.kal > 0) { c.globalCompositeOperation = 'lighter'; const k = Math.min(1, a.kal * 1.5); for (let i = 0; i < 22; i++) { const q = i * 2.4, u = Math.sqrt((i + .5) / 22) * a.r * .86, f = sakin ? .5 : (zaman * 1.5 + i * .37) % 1, x = a.x + Math.cos(q) * u + Math.sin(zaman * 5 + i) * 1.5, y = a.y + Math.sin(q) * u - f * 20, b = (1 - f * .8) * 7.5 * k, sw = Math.sin(zaman * 9 + i * 2) * b * .5; for (const [q, renk] of [[1, `rgba(235,${95 - f * 60 | 0},20,${.75 * (1 - f)})`], [.55, `rgba(255,${200 - f * 90 | 0},80,${.8 * (1 - f)})`]]) { const e = b * q; c.fillStyle = renk; c.beginPath(); c.moveTo(x + sw * q, y - e * 2.6); c.bezierCurveTo(x + e * .5, y - e * 1.3, x + e * 1.15, y - e * .5, x, y + e * .7); c.bezierCurveTo(x - e * 1.15, y - e * .5, x - e * .5, y - e * 1.1, x + sw * q, y - e * 2.6); c.fill(); } } c.globalCompositeOperation = 'source-over'; }
  }
}
function buzCiz(x, alt, gen, boy) {
  const g = c.createLinearGradient(x - gen, 0, x + gen, 0); g.addColorStop(0, 'rgba(210,242,255,.62)'); g.addColorStop(.5, 'rgba(130,200,245,.34)'); g.addColorStop(1, 'rgba(190,230,255,.6)');
  c.fillStyle = g; c.strokeStyle = 'rgba(235,250,255,.95)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - gen, alt); [[-1.05, .45], [-.72, .86], [-.3, .72], [.05, 1.02], [.42, .78], [.8, .92], [1.05, .4], [.95, 0]].forEach(([a, b]) => c.lineTo(x + a * gen, alt - b * boy)); c.closePath(); c.fill(); c.stroke();
}
function alanOlay(o) {
  const halka = (r, renk, sure = .5) => efekt.push({ tur: 'halka', x: o.x, y: o.y, t: 0, sure, r, renk }), toz = (n, r) => { for (let i = 0; i < n; i++) efekt.push({ tur: 'toz', x: o.x + Math.cos(i * 2.1) * o.r * .6, y: o.y + Math.sin(i * 2.1) * o.r * .5, t: -i * .03, sure: .7, r }); };
  if (o.tur === 'okyag') { for (let i = 0; i < 9; i++) efekt.push({ tur: 'kiv', x: o.x + Math.cos(i * 2.4) * o.r * Math.sqrt(i / 9), y: o.y + Math.sin(i * 2.4) * o.r * Math.sqrt(i / 9), t: -i * .015, sure: .25, r: 8 }); sahaSes('oksap', o.x, 3); sahaSes('okat', o.x, 2); }
  else if (o.tur === 'ates' || o.tur === 'alev') { sars = .2; halka(o.r * 1.3, '#ffb04a'); sahaSes('tasin', o.x); }
  else if (o.tur === 'don') { halka(o.r * 1.3, '#d6f3ff', .7); halka(o.r * .8, '#8fd6ff'); sahaSes('kirik', o.x); }
  else if (o.tur === 'uluma') { halka(o.r * 1.4, '#bfe8ff', .9); halka(o.r, '#e8f8ff', .6); }
  else { sars = .5; toz(7, 24); halka(o.r * 1.4, '#ffcf8a'); sahaSes(o.tur === 'atilis' ? 'hucum' : 'tasin', o.x); }
}
// Nehir zemine çizilir, köprüler hâline göre her karede
function nehirCiz(g, x0, gw) {
  const kiyi = (k, renk) => { g.fillStyle = renk; g.beginPath(); g.moveTo(x0, MID - k); for (let x = x0; x <= x0 + gw; x += 12) g.lineTo(x, MID - k + Math.sin(x * .06) * 2.5); for (let x = x0 + gw; x >= x0; x -= 12) g.lineTo(x, MID + k + Math.sin(x * .05 + 2) * 2.5); g.closePath(); g.fill(); }, kis = s.yer === 3;
  kiyi(20, 'rgba(60,44,24,.55)'); kiyi(16, kis ? '#7fb0cc' : '#2f6f8f'); kiyi(11, kis ? '#98c6de' : '#3b86a6');
}
function kopruCiz() {
  const D = Sim.kopru(s); if (!sakin) { c.strokeStyle = 'rgba(225,245,255,.4)'; c.lineWidth = 1.4; const sol = -ox / olcek, gen = W - 2 * sol; for (let i = 0; i < 16; i++) { const x = sol + (i * 61 + zaman * 16) % gen, y = MID - 9 + i * 7 % 19; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y - 2, x + 14, y); c.stroke(); } }
  s.yol.forEach((x, i) => {
    const E = D && D.yol === i ? D : null, yikik = E && E.durum === 'yikik', t = E && !yikik && !sakin ? Math.sin(zaman * 38) * 1.4 : 0;
    for (let k = 0; k < 7; k++) { if (yikik && k > 0 && k < 6) continue; const y = MID - 21 + k * 6.2; c.fillStyle = k % 2 ? '#8d6236' : '#a07243'; c.strokeStyle = '#3c2713'; c.lineWidth = 1; c.beginPath(); c.rect(x - 27 + t, y, 54, 5.6); c.fill(); c.stroke(); }
    c.fillStyle = '#5a3c1e'; for (const q of [-28, 24]) for (const w of yikik ? [-23, 17] : [-23, -3, 17]) c.fillRect(x + q + t, MID + w - 5, 4, 11);
    if (yikik) { c.fillStyle = '#8d6236'; for (const [a, b, q] of [[-14, -5, .5], [6, 3, -.6], [16, -7, .2]]) { c.save(); c.translate(x + a, MID + b + (sakin ? 0 : Math.sin(zaman * 2 + a))); c.rotate(q); c.fillRect(-9, -2, 18, 4); c.restore(); } }
    if (E && mod !== 'menu') { const m = String(Math.ceil(E.kalan)); c.font = '800 16px Nunito,sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(15,25,20,.9)'; c.strokeText(m, x, MID + 6); c.fillStyle = yikik ? '#fff' : '#ffd873'; c.fillText(m, x, MID + 6); }
  });
}
function kopruBak() {
  const D = Sim.kopru(s), h = D ? D.yol + D.durum : ''; if (h === eskiKopru) return; const once = eskiKopru; eskiKopru = h; const yon = y => y ? 'Sağ' : 'Sol';
  if (!D) { if (once.endsWith('yikik')) { duyur(`${yon(+once[0])} köprü onarıldı`); sahaSes('emir-tut', s.yol[+once[0]]); } }
  else if (D.durum === 'uyari') duyur(`${yon(D.yol)} köprü çatırdıyor`);
  else { duyur(`${yon(D.yol)} köprü yıkıldı`); sars = .3; for (let i = 0; i < 5; i++) efekt.push({ tur: 'toz', x: s.yol[D.yol] - 20 + i * 10, y: MID, t: -i * .04, sure: .8, r: 20 }); sahaSes('kirik', s.yol[D.yol]); sahaSes('yikim', s.yol[D.yol], .5); }
}
// Siste rakip ancak birliklerine ya da kulelerine yaklaşınca görünür
const gorunur = u => !u.taraf || u.boss || s.birlik.some(e => !e.taraf && Math.hypot(e.x - u.x, e.y - u.y) < 112) || s.kule.some(k => !k.taraf && k.can > 0 && Math.hypot(k.x - u.x, k.y - u.y) < 135);
let karanlik = null, pus = null;
function ortamCiz() {
  const sol = -ox / olcek, ust = -oy / olcek, gw = W - 2 * sol, gh = H - 2 * ust;
  if (s.hava === 'gece') { // çeyrek boyda karanlık katman, ışık kaynaklarında delinir
    const q = .25, w = Math.ceil(gw * q), h = Math.ceil(gh * q); if (!karanlik) karanlik = document.createElement('canvas'); if (karanlik.width !== w || karanlik.height !== h) { karanlik.width = w; karanlik.height = h; }
    const g = karanlik.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,14,44,.66)'; g.fillRect(0, 0, w, h); g.setTransform(q, 0, 0, q, -sol * q, -ust * q); g.globalCompositeOperation = 'destination-out';
    const isik = (x, y, r, a) => { const d = g.createRadialGradient(x, y, r * .15, x, y, r); d.addColorStop(0, `rgba(0,0,0,${a})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }, tit = sakin ? 0 : Math.sin(zaman * 7) * 3;
    for (const k of s.kule) if (k.can > 0) isik(k.x, k.y - 14, (k.yol < 0 ? 96 : 80) + tit, .95); for (const u of s.birlik) if (!(u.gizli && u.taraf)) isik(u.x, u.y - 16, u.boss ? 110 : u.kom ? 62 : 40, u.boss || u.kom ? .85 : .6); for (const a of s.alan || []) isik(a.x, a.y, a.r * 1.8, .9); if (s.sunak && s.t >= Sim.SUNAK.bas) isik(s.sunak.x, s.sunak.y - 30, 62, .85); for (const o of s.mermi) if (o.tur !== 'ok') isik(o.x0 + (o.hx - o.x0) * Math.min(1, o.t / o.sure), o.y0 + (o.hy - o.y0) * Math.min(1, o.t / o.sure), 40, .7);
    c.drawImage(karanlik, sol, ust, gw, gh); if (mod !== 'menu') s.kule.forEach(kuleCan);
  }
  const firtina = Sim.firtina(s); if (s.hava !== 'sis' && s.hava !== 'firtina') return;
  if (!pus) { pus = document.createElement('canvas'); pus.width = pus.height = 64; const g = pus.getContext('2d'), d = g.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(226,234,238,.85)'); d.addColorStop(.5, 'rgba(222,231,236,.45)'); d.addColorStop(1, 'rgba(220,230,235,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  if (s.hava === 'sis') { c.globalAlpha = .62; for (let i = 0; i < 16; i++) { const r = 120 + i % 4 * 26, x = sol - r + (i * 97 + (sakin ? 0 : zaman * (5 + i % 3 * 3))) % (gw + 2 * r), y = 28 + i * 53 % 212; c.drawImage(pus, x - r, y - r * .55, r * 2, r * 1.1); } c.globalAlpha = 1; return; }
  if (!firtina) return; const kum = s.yer === 2, p = (s.t - 20) % 30, a = Math.min(1, p, 10 - p);
  c.fillStyle = kum ? `rgba(214,168,96,${.34 * a})` : s.yer === 3 ? `rgba(236,244,252,${.36 * a})` : `rgba(120,140,160,${.32 * a})`; c.fillRect(sol, ust, gw, gh);
  if (!sakin) { c.strokeStyle = kum ? `rgba(255,232,180,${.6 * a})` : `rgba(255,255,255,${.75 * a})`; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 70; i++) { const x = sol + (i * 83.7 + zaman * (320 + i % 5 * 60)) % (gw + 60) - 30, y = ust + (i * 47.9 + zaman * (90 + i % 3 * 30)) % gh; c.moveTo(x, y); c.lineTo(x + 17, y + 5); } c.stroke(); }
}

// ---------- döngü ----------
function odulVer(k) {
  say('oyna'); if (k === 0) { say('kazan'); if (s.bitti.neden === 'kale') say('kale'); }
  if (s.sefer) return seferSonuc(k);
  if (s.lig || s.hafta) return s.lig ? ligSonuc(k) : haftaSonuc(k);
  kazanc = { altin: Math.round(I.odul(s.yer, savasZorluk, k, Sim.skor(s, 0)) / 10) * 5, sandik: 0, kart: [], not: '' }; K.altin += kazanc.altin; // antrenman
}
function ligSonuc(k) {
  const once = K.kupa.p, eskiK = I.kademe(once), eskiEn = I.kademe(K.kupa.en), eskiL = I.lig(K.kupa.en); K.seri = k === 0 ? Math.max(0, K.seri) + 1 : k === 1 ? 0 : K.seri;
  const p = K.kupa.p = I.kupaEkle(once, k, K.seri); if (k === 0) { grubum(); K.grup.p += p - once; }
  kazanc = { altin: I.ligAltin(once, k, Sim.skor(s, 0)), sandik: 0, kart: k === 0 ? [kartVer(rastgeleKart())] : [], fark: p - once, eskiK, not: K.seri > 1 ? `${K.seri} galibiyet üst üste.` : '' };
  K.kupa.en = Math.max(K.kupa.en, p); const E = I.kademe(K.kupa.en);
  for (let i = eskiEn + 1; i <= E; i++) { const Q = I.KADEME[i]; kazanc.altin += Q.altin; K.sandiklar[Q.sandik]++; kazanc.not = `${Q.ad} kademesine çıktın! ${Q.altin} altın ve ${I.SANDIKLAR[Q.sandik].ad.toLocaleLowerCase('tr')} senin.`; }
  for (const son = I.efsBasamak(K.kupa.en); K.efs < son;) { const o = I.efsOdul(++K.efs); kazanc.altin += o.altin; K.sandiklar[o.sandik]++; kazanc.not = `${o.kupa.toLocaleString('tr')} kupa! ${o.altin} altın ve ${I.SANDIKLAR[o.sandik].ad.toLocaleLowerCase('tr')} senin.`; }
  // Yeni lig, arenasını ve o arenanın kartlarını açar
  const l = Math.min(I.YER.length - 1, I.lig(K.kupa.en)); if (l > eskiL) { for (let j = 0; j < l; j++) K.kaz[j] = Math.max(I.GEREK, K.kaz[j] || 0); K.yer = l; K.yeniB = 1; kazanc.yeni = l; }
  K.altin += kazanc.altin; if (k === 0) say('lig'); sandikSay(k); siraGonder();
}
const ligCik = z => { const p = K.kupa.p, Q = I.KADEME[I.kademe(p)], g = Q.son ? (p - Q.kupa) / (Q.son - Q.kupa) * 100 : 100; return `<div class="ligCik${I.kademe(p) > z.eskiK ? ' cik' : ''}"><img src="img/lig-${Q.lig}.webp" alt=""><div><b>${Q.ad}</b><span class="cizgi"><i style="width:${g}%"></i></span><small>${p} kupa <em class="${z.fark < 0 ? 'eksi' : ''}">${z.fark > 0 ? '+' + z.fark : z.fark < 0 ? '−' + -z.fark : 'değişmedi'}</em></small></div></div>`; };
function haftaSonuc(k) {
  haftam(); const H = K.hafta; kazanc = { altin: k === 0 ? 120 : 30, sandik: 0, kart: k === 0 ? [kartVer(rastgeleKart())] : [], not: '' };
  if (k === 0 && H.n < I.HAFTA_GEREK) { H.n++; if (H.n === I.HAFTA_GEREK) { kazanc.altin += I.HAFTA_ALTIN; K.sandiklar[2]++; kazanc.not = `Haftanın savaşını tamamladın. ${I.HAFTA_ALTIN} altın ve altın sandık senin.`; } else kazanc.not = `Haftanın ödülüne ${I.HAFTA_GEREK - H.n} galibiyet kaldı.`; }
  K.altin += kazanc.altin; if (!kazanc.not) sandikSay(k); else if (k === 0 && H.n < I.HAFTA_GEREK) sandikSay(k);
}
const rastgeleKart = (L = I.kartlar(K.kaz)) => L[Math.random() * L.length | 0];
function sandikSay(k) { if (k === 0 && ++K.sandikG >= I.GEREK_SANDIK) { K.sandikG = 0; const t = I.siradaki(K.sandikN++); K.sandiklar[t]++; kazanc.sandik = t + 1; } }
let son = 0, birikim = 0, zaman = 0;
function kare(ms) {
  requestAnimationFrame(kare);
  const dt = Math.min(.1, (ms - son) / 1000); son = ms; ilerlet(dt); muzikSec();
}
function ilerlet(dt) {
  if (canli && canli.mac) { canliIlerle(dt); ciz(); arayuz(); return; }
  if (vsT > 0 && mod === 'savas') { zaman += dt; if ((vsT -= dt) <= 0) vsKapat(); ciz(); arayuz(); return; }
  const oynar = mod === 'savas' || mod === 'menu';
  if (oynar) {
    if (ders && mod === 'savas') dersIlerle(dt); const donuk = ders && ders.bekle;
    zaman += dt; sars = Math.max(0, sars - dt); parla = Math.max(0, parla - dt / 1.6); birikim += dt;
    while (birikim >= 1 / 30) { birikim -= 1 / 30; if (!donuk) Sim.adim(s, 1 / 30); olaylar(); }
    if (s.hava === 'kopru' && mod === 'savas') kopruBak();
    for (const e of efekt) e.t += dt; efekt = efekt.filter(e => e.t < e.sure);
    if (sec && mod === 'savas' && sec !== 'kom' && !Sim.el(s, 0).includes(sec)) sec = null;
    if (s.bitti && mod === 'menu') gosteri();
    if (s.bitti && mod === 'savas') {
      if (!bitisT && ders) { dersYaz(); sahaSes('zafer'); }
      else if (!bitisT) { const k = s.bitti.kazanan; K[k === 0 ? 'g' : k === 1 ? 'm' : 'b']++; savasKoy(null); odulVer(k); deftereYaz(k); yaz(); sec = null; sahaSes(k === 0 ? 'zafer' : 'yenilgi'); }
      bitisT += dt; if (bitisT > 1.6) ara('son');
    } else if (mod === 'savas' && zaman - sonYaz > 4) { sonYaz = zaman; sakla(); }
  }
  ciz(); if (mod !== 'menu') arayuz();
}
globalThis.Oyun = { get canli() { return canli; }, get s() { return s; }, get mod() { return mod; }, ilerlet };

function ac0(d) {
  if (d && d.K) Object.assign(K, d.K);
  gosteri(); goster('menu');
  if (d && d.savas) yukle(d.savas, 'dur');
  odaDon();
  requestAnimationFrame(t => { son = t; kare(t); });
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ K: { ...K, savas: null }, savas: mod !== 'menu' && !ders && !s.bitti ? { s, zorluk: savasZorluk } : null }));
if (hot && hot.ready) hot.ready(ac0); else ac0(hot && hot.data);
}
