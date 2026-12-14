/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bulut yedekleri
   Hesaptaki kayıt belgesinde (users/{uid}.krallikYedek) en çok 5 sıkıştırılmış yedek tutulur:
   · son 3 günün birer yedeği (günün ilk bulut kaydında alınır)
   · riskli işlemlerden önceki son 2 kopya: başka kayıt yüklemeden (bulut, dosya, başka cihaz), baştan başlamadan,
     yedekten geri dönmeden önce, ve "buradakiyle devam et" seçilince üstüne yazılacak öbür cihazın kaydı.
   Ayarlar → Kayıt ve bildirim → "☁ Bulut yedekleri" listesinden geri yüklenir. Firebase kurallarında değişiklik gerekmez
   (aynı belgeye yazılır). Yedekler gzip + base64 ile sıkıştırılır; tarayıcı desteklemiyorsa yedek alınmaz. */

const KY_GUN_MAX = 3, KY_DIG_MAX = 2, KY_SINIR = 880000; // belge sınırı 1 MiB: ana kayıt + yedekler bunun altında kalsın
const KY_AD = { gun: ['Günlük yedek', 'Daily backup'], yukle: ['Kayıt yüklemeden önce', 'Before loading a save'], sifir: ['Baştan başlamadan önce', 'Before starting over'], geri: ['Yedekten dönmeden önce', 'Before restoring'], ezme: ['Öbür cihazın kaydı (üstüne yazılmadan önce)', 'Other device’s save (before it was overwritten)'] };
let kyL = null, kyGunT = '', kyOnay = 0, kyYuk = false;

function kyDestek() { return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function'; }
async function kySikistir(str) {
  const s = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
  const b = new Uint8Array(await new Response(s).arrayBuffer()); let h = '';
  for (let i = 0; i < b.length; i += 0x8000) h += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(h);
}
async function kyAc(z) {
  const h = atob(z), b = new Uint8Array(h.length); for (let i = 0; i < h.length; i++) b[i] = h.charCodeAt(i);
  const s = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(s).text();
}
function kyGun(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function kyOz(x) {
  let lg = 0; try { const s0 = S; S = x; try { lg = Math.round(score().t); } finally { S = s0; } } catch (e) { }
  let o = 0; try { for (const k in (x.ar || {})) o += x.ar[k] || 0; } catch (e) { }
  let c = 1; try { c = stg(x.lv); } catch (e) { }
  return { c: c, sv: (x.lv && x.lv.main) || 1, lg: lg, o: Math.round(o) };
}
// giriş yapılmış (ya da bulut kullanılmış) mı: kullanmayan oyuncu için Firebase hiç yüklenmesin
function kyHesapVar() { try { return !!(fbH || kAyar.son || kAyar.bulutT || kAyar.oto); } catch (e) { return false; } }
function kyListe(d) { const L = d && Array.isArray(d.krallikYedek) ? d.krallikYedek : []; return L.filter(function (y) { return y && typeof y.z === 'string' && y.t && KY_AD[y.tur]; }); }

/* yedek al: str = kaydın JSON metni (o anki durum alındıktan sonra iş arka planda yürür) */
/* 17.128: zaman aşımında (oyun açıkken) bağlantı tazelenip bir kez yeniden denenir; günlük yedek alınamazsa 5 dk sonra yeniden denenir */
let kyHataT = 0;
async function kkYedekAl(tur, str, cid) {
  try { return await _kkYedekAl(tur, str, cid); }
  catch (e) {
    let e2 = e;
    if (typeof kkZamanAsimiMi === 'function' && kkZamanAsimiMi(e) && !document.hidden && typeof kkFsCanlandir === 'function') {
      try { if (typeof kkGun === 'function') kkGun('hat', '☁ Bulut yedeği gecikti (' + String(e.code || e.message).slice(0, 40) + '); bağlantı tazelenip yeniden deneniyor'); } catch (x) { }
      try { await kkFsCanlandir(true); return await _kkYedekAl(tur, str, cid); } catch (e1) { e2 = e1; }
    }
    if (tur === 'gun') { kyGunT = ''; kyHataT = Date.now(); }
    try { if (typeof kkGun === 'function') kkGun('hat', '☁ Bulut yedeği alınamadı: ' + (e2 && (e2.code || e2.message))); } catch (x) { }
    return false;
  }
}
async function _kkYedekAl(tur, str, cid) {
  {
    if (!kyDestek() || !kyHesapVar() || !str) return false;
    const x = JSON.parse(str); if (!x || !x.lv) return false;
    if ((x.lv.main || 1) <= 1 && !((x.st && x.st.bu) || 0)) return false; // boş krallık yedeklenmez
    const h = await bulut(); if (!h) return false;
    const d = await kkSureli(h.ref.get(), 20000), veri = d.exists ? d.data() : {};
    let L = kyListe(veri); const g = kyGun();
    if (tur === 'gun' && L.some(function (y) { return y.tur === 'gun' && y.g === g; })) { kyGunT = g; kyL = L; return false; }
    const z = await kySikistir(str);
    if (L.length && L[0].z === z) return false;
    L.unshift({ t: Date.now(), tur: tur, g: g, cid: cid || kkCid(), oz: kyOz(x), z: z, n: str.length });
    const gun = L.filter(function (y) { return y.tur === 'gun'; }).slice(0, KY_GUN_MAX), dig = L.filter(function (y) { return y.tur !== 'gun'; }).slice(0, KY_DIG_MAX);
    L = gun.concat(dig).sort(function (a, b) { return b.t - a.t; });
    // belge sınırı: ana kayıt + yedekler; sığmazsa en eskiler düşer
    const ana = (veri.krallik && veri.krallik.v ? veri.krallik.v.length : str.length) + 20000;
    while (L.length > 1 && ana + L.reduce(function (a, y) { return a + y.z.length + 200; }, 0) > KY_SINIR) L.pop();
    await kkSureli(h.ref.set({ krallikYedek: L }, { merge: true }), 25000);
    kyL = L; if (tur === 'gun') kyGunT = g;
    try { if (typeof kkGun === 'function') kkGun('ses', '☁ Bulut yedeği alındı: ' + kkL(KY_AD[tur][0], KY_AD[tur][1])); } catch (e) { }
    kyCiz();
    return true;
  }
}
// baştan başlamadan önce: en çok 8 sn beklenir
async function kkYedekAlBekle(tur) { try { await Promise.race([kkYedekAl(tur, JSON.stringify(S)), new Promise(function (r) { setTimeout(r, 8000); })]); } catch (e) { } }
// günlük yedek: günün ilk başarılı bulut kaydından sonra
function kyGunluk() { const g = kyGun(); if (kyGunT === g || Date.now() - kyHataT < 300000) return; kyGunT = g; kkYedekAl('gun', JSON.stringify(S)); }

/* ---- liste ve geri yükleme (Ayarlar → Kayıt ve bildirim) ---- */
function kyZaman(t) { try { return new Date(t).toLocaleString(kkL('tr-TR', 'en-GB'), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function kyCiz() {
  const ic = $('kyIc'); if (!ic) return;
  if (!kyDestek()) { ic.innerHTML = '<p class="eff" style="margin:6px 0 0">' + kkL('Bu tarayıcı yedekleri sıkıştıramıyor; bulut yedeği alınamıyor. Tarayıcını güncellersen çalışır.', 'This browser cannot compress backups, so cloud backups are off. Updating your browser fixes it.') + '</p>'; return; }
  if (!kyHesapVar()) { ic.innerHTML = '<p class="eff" style="margin:6px 0 0">' + kkL('Bulut yedekleri için yukarıdaki Hesap bölümünden giriş yap.', 'Sign in above (Account) to use cloud backups.') + '</p>'; return; }
  if (kyL == null) { ic.innerHTML = '<p class="eff" style="margin:6px 0 0">' + (kyYuk ? kkL('Yükleniyor…', 'Loading…') : '') + '</p>'; return; }
  const ben = kkCid();
  let h = '<p class="eff" style="margin:6px 0 8px"><small>' + kkL('Hesabında saklanır: son 3 günün birer yedeği ve başka kayıt yüklemeden, baştan başlamadan ya da yedekten dönmeden önceki son 2 kopya. Bir şey ters giderse buradan geri dönebilirsin.', 'Kept in your account: one backup for each of the last 3 days and the last 2 copies from before loading another save, starting over or restoring. If something goes wrong, come back from here.') + '</small></p>';
  if (!kyL.length) h += '<p class="eff" style="margin:0">' + kkL('Henüz yedek yok. İlk yedek bugünkü ilk bulut kaydında alınır.', 'No backups yet. The first one is taken with today’s first cloud save.') + '</p>';
  h += kyL.map(function (y, i) {
    const o = y.oz || {}, cg = SN[(o.c || 1) - 1] || '';
    return '<div class="kyr"><div><b>' + kkEsc(kyZaman(y.t)) + '</b> · ' + kkEsc(kkL(KY_AD[y.tur][0], KY_AD[y.tur][1])) + (y.cid && y.cid !== ben ? ' · <small>' + kkL('başka cihaz', 'other device') + '</small>' : '') +
      '<small>' + kkEsc(kkT(cg)) + ' · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + (o.sv || 1) + ' · 👑 ' + fmt(o.lg || 0) + (o.o ? ' · ⚔️ ' + fmt(o.o) : '') + '</small></div>' +
      '<button class="sm' + (kyOnay === y.t ? ' kirmizi' : ' g') + '" type="button" data-ky="' + y.t + '">' + (kyOnay === y.t ? kkL('Emin misin?', 'Sure?') : kkL('Geri yükle', 'Restore')) + '</button></div>';
  }).join('');
  ic.innerHTML = h;
}
async function kyYukle() {
  if (!kyHesapVar() || kyYuk) return; kyYuk = true; kyCiz();
  try { const h = await bulut(); if (h) { const d = await kkSureli(h.ref.get(), 20000); kyL = kyListe(d.exists ? d.data() : {}); } }
  catch (e) { const ic = $('kyIc'); if (ic) ic.innerHTML = '<p class="eff" style="margin:6px 0 0">⚠️ ' + kkL('Yedekler alınamadı: ', 'Could not load backups: ') + kkEsc(typeof kkHataMetin === 'function' ? kkHataMetin(e) : String(e && e.message)) + '</p>'; kyYuk = false; return; }
  kyYuk = false; kyCiz();
}
async function kyGeriYukle(t) {
  const y = (kyL || []).find(function (x) { return x.t === t; }); if (!y) return;
  let x = null; try { x = JSON.parse(await kyAc(y.z)); } catch (e) { toast(kkL('Yedek açılamadı', 'Could not open the backup')); return; }
  if (!x || !x.lv) { toast(kkL('Yedek açılamadı', 'Could not open the backup')); return; }
  await kkYedekAl('geri', JSON.stringify(S));
  window._kyGeri = 1; try { kAc(x, kkL('Yedek', 'Backup')); } finally { window._kyGeri = 0; }
  // geri dönülen kayıt bulutta da geçerli olsun (öbür cihazlar bunu görür)
  try { kAyar.bulutT = Date.now(); if (typeof kkCakisma !== 'undefined') kkCakisma = null; kSak(); } catch (e) { }
  try { await bulutaKaydet(true, true); } catch (e) { }
  kyOnay = 0; kyCiz();
  try { if (typeof kkGun === 'function') kkGun('ses', '☁ Yedekten geri dönüldü: ' + kyZaman(y.t)); } catch (e) { }
}

function kkYedekInit() {
  if (window._kyInit) return; window._kyInit = 1;
  // her kayıt yüklemesinden önce o anki durum yedeklenir (dosya, bulut, başka cihaz)
  if (typeof kAc === 'function' && !kAc._ky) { const o = kAc; const w = function (j) { if (!window._kyGeri) { try { kkYedekAl('yukle', JSON.stringify(S)); } catch (e) { } } return o.apply(this, arguments); }; w._ky = 1; window.kAc = w; }
  // günün ilk başarılı bulut kaydından sonra günlük yedek
  if (typeof bulutaKaydet === 'function' && !bulutaKaydet._ky) { const o = bulutaKaydet; const w = async function () { const r = await o.apply(this, arguments); try { if (!kAyar.bulutHata && !kkCakisma) kyGunluk(); } catch (e) { } return r; }; w._ky = 1; window.bulutaKaydet = w; }
  // Ayarlar → Kayıt ve bildirim kartına liste
  const bd = $('kBd'), kart = bd && bd.closest('article');
  if (kart && !$('kyDet')) {
    const d = document.createElement('details'); d.id = 'kyDet'; d.style.margin = '10px 0 0';
    d.innerHTML = '<summary style="cursor:pointer;font-weight:800">☁ ' + kkL('Bulut yedekleri', 'Cloud backups') + '</summary><div id="kyIc"></div>';
    bd.after(d);
    d.addEventListener('toggle', function () { if (d.open) { kyOnay = 0; if (kyL == null) kyYukle(); else kyCiz(); } });
    d.addEventListener('click', function (e) {
      const b = e.target.closest('button[data-ky]'); if (!b) return; const t = +b.dataset.ky;
      if (kyOnay !== t) { kyOnay = t; kyCiz(); setTimeout(function () { if (kyOnay === t) { kyOnay = 0; kyCiz(); } }, 4000); return; }
      b.disabled = true; b.textContent = kkL('Yükleniyor…', 'Loading…'); kyGeriYukle(t);
    });
    const st = document.createElement('style');
    st.textContent = '#kyIc .kyr{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line)}#kyIc .kyr>div{flex:1;min-width:0;font-size:13px}#kyIc .kyr small{display:block;color:var(--mute)}#kyIc .kyr button{flex:none;min-width:0}';
    document.head.appendChild(st);
  }
}
