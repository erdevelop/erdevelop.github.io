/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çok cihaz eşitleme
   Aynı hesapla telefon ve bilgisayardan oynanınca tek krallık gibi çalışsın:
   · Ezme koruması: buluta yazmadan önce buluttaki kayda bakılır. Başka cihaz bu cihazın son eşitlemesinden sonra
     kaydetmişse bu cihaz yazmaz, otomatik kaydı durdurur ve ne yapılacağını sorar.
   · Açılışta eşitleme: oyun açılınca ya da sekmeye dönünce bulutta başka cihazdan daha yeni kayıt varsa tek dokunuşla yüklenir.
   kAyar.cid: bu cihazın kimliği · kAyar.bulutT: bu cihazın buluttaki kayıtla son eşitlendiği an (kaydettiği ya da yüklediği) */
var kkCakisma = null; // { k } — çözülene kadar otomatik kayıt durur
function kkCid() { if (!kAyar.cid) { kAyar.cid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); try { kSak(); } catch (e) { } } return kAyar.cid; }
function kkBulutTaban() { return kAyar.bulutT || kAyar.son || 0; }
// bulut kaydı başka bir cihazdan, bu cihazın son eşitlemesinden sonra mı yazılmış?
function kkBulutYeni(k) { return !!(k && k.v && k.t && k.cid !== kkCid() && k.t > kkBulutTaban() + 1000); }
function kkZaman(t) { try { return new Date(t).toLocaleString(kkL('tr-TR', 'en-GB'), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function kkOzet(x) { try { const o = ozet(x); return kkL(o, typeof erDil !== 'undefined' ? erDil.tr(o) : o); } catch (e) { return ''; } }
function kkCakismaNot() {
  const b = $('kBd'); if (!b) return;
  if (kkCakisma) b.innerHTML = '⚠️ ' + kkL('Başka cihazda daha yeni kayıt var; otomatik kayıt durdu.', 'A newer save exists on another device; auto-save is paused.') + ' <button class="mini" id="kCak">' + kkL('Çöz', 'Resolve') + '</button>';
}
function kkCakismaAc(k, neden) {
  kkCakisma = { k: k }; kkCakismaNot();
  let x = null; try { x = JSON.parse(k.v); } catch (e) { }
  if (!x) return;
  const ac = neden === 'acilis';
  kkMAc('🔄 ' + kkL('Başka cihazda daha yeni kayıt', 'Newer save on another device'),
    '<p class="eff" style="margin:0 0 10px">' + (ac
      ? kkL('Bu hesapla başka bir cihazda oynamışsın. Kaldığın yerden devam etmek için buluttaki kaydı yükle.', 'You have played on another device with this account. Load the cloud save to continue where you left off.')
      : kkL('Bu hesap başka bir cihazda daha ileride. Bu cihazdaki eski kayıt onun üstüne yazılmasın diye otomatik kayıt durduruldu.', 'This account is further ahead on another device. Auto-save was paused so this device’s older save doesn’t overwrite it.')) + '</p>' +
    '<div class="kkck"><div><small>☁️ ' + kkL('Bulut', 'Cloud') + ' · ' + kkZaman(k.t) + '</small><b>' + kkEsc(kkOzet(x)) + '</b></div><div><small>📱 ' + kkL('Bu cihaz', 'This device') + '</small><b>' + kkEsc(kkOzet(S)) + '</b></div></div>' +
    '<div class="btns" style="margin-top:10px"><button data-ck="y">⬇️ ' + kkL('Buluttakini yükle', 'Load cloud save') + '</button><button class="kkIk" data-ck="b">' + kkL('Buradakiyle devam et', 'Keep this device’s') + '</button></div>' +
    '<p class="eff" style="margin:8px 0 0;font-size:12.5px">' + kkL('“Buradakiyle devam et” bu cihazın kaydını buluta yazar; öbür cihazdaki ilerleme kaybolur. Kapatırsan otomatik kayıt durmuş kalır.', '“Keep this device’s” writes this device’s save to the cloud; the other device’s progress is lost. If you close this, auto-save stays paused.') + '</p>',
    function (e, btn) {
      if (!btn || !btn.dataset.ck) return;
      if (btn.dataset.ck === 'y') {
        kAyar.bulutT = k.t; kkCakisma = null; try { kSak(); } catch (er) { } kkMKapat();
        kAc(x, kkL('Bulut kaydı', 'Cloud save'));
        try { $('kBd').textContent = kkL('Buluttan yüklendi: ', 'Loaded from cloud: ') + kkZaman(k.t); } catch (er) { }
      } else if (btn.dataset.ck === 'b') {
        if (!btn.dataset.emin) { btn.dataset.emin = '1'; btn.textContent = kkL('Emin misin? Öbür cihazın ilerlemesi silinir', 'Sure? The other device’s progress is lost'); btn.classList.remove('kkIk'); btn.classList.add('kirmizi'); return; }
        kAyar.bulutT = k.t; kkCakisma = null; try { kSak(); } catch (er) { } kkMKapat();
        bulutaKaydet(false, true);
      }
    });
}
// buluttaki kaydı yokla (açılışta, sekmeye dönünce); yalnızca bulutu kullanan oyuncular için
var _kkKontrolT = 0;
async function kkBulutKontrol(neden, deneme) {
  if (typeof kAyar === 'undefined' || !(kAyar.oto || kAyar.son)) return;
  if (kkCakisma) return;
  const m = $('kkM'); if (m && !m.classList.contains('hide')) { if ((deneme || 0) < 6) setTimeout(function () { kkBulutKontrol(neden, (deneme || 0) + 1); }, 5000); return; }
  if (Date.now() - _kkKontrolT < 45000) return; _kkKontrolT = Date.now();
  try {
    const h = await bulut(); if (!h) return;
    const d = await kkSureli(h.ref.get(), 25000), k = d.exists && d.data().krallik;
    if (kkBulutYeni(k)) kkCakismaAc(k, neden);
  } catch (e) { }
}
function kkEsitleInit() {
  setTimeout(function () { kkBulutKontrol('acilis'); }, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kkBulutKontrol('acilis'); });
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'kCak' && kkCakisma) kkCakismaAc(kkCakisma.k, 'kayit'); });
  const st = document.createElement('style');
  st.textContent = '.kkck{display:grid;grid-template-columns:1fr 1fr;gap:8px}.kkck>div{display:flex;flex-direction:column;gap:3px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:color-mix(in srgb,var(--gold,#C9A145) 6%,transparent)}.kkck small{color:var(--mute);font-weight:700;font-size:12px}.kkck b{font-size:13.5px;line-height:1.35}button.kkIk{background:transparent!important;color:var(--ink)!important;border:1px solid var(--line)!important;box-shadow:none!important;text-shadow:none!important}button.kirmizi{background:var(--lack,#b5473a)!important;color:#fff!important;border-color:transparent!important}';
  document.head.appendChild(st);
}
