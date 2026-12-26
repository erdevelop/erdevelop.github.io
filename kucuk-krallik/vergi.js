/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Vergi dairesi
   Kasaba çağında açılan bina. Krallığın üretiminden vergi toplar: altın binanın kasasında birikir,
   kartındaki "Topla" düğmesiyle alınır. Kasa 8 saatlik geliri alır; dolunca birikim durur.
   · 17.261 (Erdal: altının değeri oyun boyunca sabit): gelir üretime bağlı değil, saatte 800 + Sv × 10 altın
            × mutluluk çarpanı × ustalık yıldızları (+%5/yıldız) × Altın Çağ +%15 × olaylardaki üretim etkileri
   · Durum: S.hzn = { g: kasadaki altın, t: son hesap zamanı }.
   Ana betikte D.vergi, ORDER ve fresh/load kayıtları vardır; bu dosya yalnızca tanımlar içerir, hznInit icerikInit içinden çağrılır. */

const HZN_SAAT = 8;
function hznSaat(l) { l = l || 0; return l < 1 ? 0 : 800 + 10 * l; }
function hznOran(l) { return 1; } // üstat çarpanı buraya sarılır (usta.js)
function hznSn(l) {
  l = l == null ? (S.lv.vergi || 0) : l; if (l < 1) return 0;
  const mut = typeof mutMul === 'function' ? mutMul() : 1;
  const yl = typeof yldCarp === 'function' ? yldCarp('hzn') : 1;
  const cg = typeof kkCag === 'function' && kkCag() >= 8 ? 1.15 : 1;
  const bf = typeof kkBuf === 'function' ? kkBuf('uretim') : 1;
  const hz = typeof wonV === 'function' ? 1 + wonV('hazine') : 1; // Merkez Banka harikası (17.261: faiz yerine)
  return hznSaat(l) / 3600 * hznOran(l) * mut * yl * cg * bf * hz;
}
function hznKasa() { return hznSn() * HZN_SAAT * 3600; }
function hznGuncel() {
  if (!S.hzn || typeof S.hzn !== 'object') S.hzn = { g: 0, t: Date.now() };
  const now = Date.now(), dt = Math.max(0, Math.min(HZN_SAAT * 3600, (now - (S.hzn.t || now)) / 1000));
  const k = hznKasa(), g = S.hzn.g || 0; if (g < k) S.hzn.g = Math.min(k, g + hznSn() * dt); S.hzn.t = now;
  return S.hzn.g;
}
function hznTopla() {
  const g = Math.floor(hznGuncel()); if (g < 1) return toast(kkL('Kasa boş', 'The vault is empty'));
  S.g = (S.g || 0) + g; S.st.g = (S.st.g || 0) + g; S.hzn.g -= g;
  toast('🏛️ ' + kkL('Vergi dairesinden ', 'Collected ') + fmt(g) + kkL(' altın toplandı', ' gold in taxes'));
  try { sfx('coin'); } catch (e) { } try { save(); render(); } catch (e) { }
}
// 17.387: liste kutuya döndü; kasanın çubuğu ve Topla bina penceresinde
function hznBdHtml() {
  const d = $('hznD'), b = $('hznT'); if (!d || !b || !(S.lv.vergi > 0)) return '';
  return '<div class="hznd hznw' + (d.classList.contains('dolu') ? ' dolu' : '') + '">' + d.innerHTML + '</div><button type="button" class="sm hznwT" data-hznt="1"' + (b.disabled ? ' disabled' : '') + '>' + kkEsc(b.textContent) + '</button>';
}
function hznCiz() {
  const c = $('c-vergi'); if (!c) return;
  let b = $('hznT');
  if (!b) { const bs = c.querySelector('.btns'); if (!bs) return; b = document.createElement('button'); b.type = 'button'; b.id = 'hznT'; b.className = 'sm g'; bs.insertBefore(b, bs.firstChild); b.addEventListener('click', function (e) { e.stopPropagation(); hznTopla(); }); }
  let d = $('hznD'); if (!d) { d = document.createElement('div'); d.id = 'hznD'; d.className = 'hznd'; const ef = $('ef-vergi'); if (ef) ef.after(d); else c.appendChild(d); }
  const ef0 = $('ef-vergi'); if (ef0 && ef0.nextElementSibling !== d) ef0.after(d); // kart sonradan yeniden düzenlenirse yerine taşı
  const l = S.lv.vergi || 0; b.hidden = l < 1; d.hidden = l < 1; if (l < 1) return;
  const g = hznGuncel(), k = hznKasa(), dolu = k > 0 && g >= k - .5, yuz = k > 0 ? Math.min(100, g / k * 100) : 0;
  const t = '🪙 ' + kkL('Topla ', 'Collect ') + fmt(Math.floor(g)); if (b.textContent !== t) b.textContent = t; b.disabled = g < 1;
  const kal = dolu ? kkL('Kasa dolu, birikim durdu', 'Vault full, income stopped') : kkL('dolmasına ', 'full in ') + (typeof kkSure === 'function' ? kkSure((k - g) / Math.max(1e-9, hznSn()) * 1000) : Math.ceil((k - g) / Math.max(1e-9, hznSn()) / 60) + ' dk');
  const h = '<div class="hznb"><i style="width:' + yuz.toFixed(1) + '%"></i></div><small>' + kkL('Kasa ', 'Vault ') + fmt(Math.floor(g)) + ' / ' + fmt(Math.floor(k)) + ' · ' + fmt(Math.round(hznSn() * 3600)) + kkL(' altın/saat · ', ' gold/h · ') + kal + '</small>';
  if (d._h !== h) { d.innerHTML = h; d._h = h; } d.classList.toggle('dolu', dolu);
  c.classList.toggle('bkTop', yuz >= 25); // kutuda 🪙 düğmesi kasa çeyrek dolunca görünür
}
function hznInit() {
  if (typeof EFX !== 'undefined') EFX.vergi = function (l) { const a = fmt(hznSaat(Math.max(1, l))), b = fmt(hznSaat(l + 1)); return kkL('Vergi: saatte ' + a + ' → ' + b + ' altın · kasa ' + HZN_SAAT + ' saat', 'Tax: ' + a + ' → ' + b + ' gold per hour · vault ' + HZN_SAAT + ' h'); };
  if (typeof YLD !== 'undefined' && !YLD.vergi) YLD.vergi = { e: { hzn: .05 }, d: ['vergi geliri +%5', 'tax income +5%'] };
  try { if (typeof BILGI !== 'undefined' && !BILGI.vergi) BILGI.vergi = function () { return [['Vergi dairesi', 'Tax office'], [[['Nasıl çalışır?', 'How does it work?'], ['Krallığının üretiminden vergi toplar. Altın binanın kasasında birikir; binanın penceresindeki “Topla” ile alırsın. Kasa ' + HZN_SAAT + ' saatlik geliri alır, dolunca birikim durur.', 'Taxes your kingdom’s production. Gold piles up in the vault; take it with “Collect” in its window. The vault holds ' + HZN_SAAT + ' hours of income and stops when full.']], [['Gelir', 'Income'], ['Saatte 800 + seviye × 10 altın (Sv 1: 810, Sv 20: 1.000, Sv 40: 1.200). Altının değeri oyun boyunca sabittir: gelir üretimle katlanmaz. Mutluluk, ustalık yıldızları (+%5/yıldız), Altın Çağ (+%15) ve olaylardaki üretim etkileri artırır.', '800 + level × 10 gold per hour (Lv 1: 810, Lv 20: 1,000, Lv 40: 1,200). Gold keeps the same value all game: income does not multiply with production. Raised by happiness, mastery stars (+5% each), the Golden Age (+15%) and production events.']]]]; }; } catch (e) { }
  if (!S.hzn) S.hzn = { g: 0, t: Date.now() };
  const st = document.createElement('style');
  st.textContent = '.hznw{margin:8px 0 6px}.hznwT{width:100%;margin:0 0 6px}.hznd small{display:block;font-size:11.5px;color:var(--mute);font-weight:700;margin-top:3px}' +
    '.hznb{height:6px;border-radius:3px;background:color-mix(in srgb,#d6a93a 20%,transparent);overflow:hidden}.hznb i{display:block;height:100%;background:#d6a93a}' +
    '.hznd.dolu .hznb i{background:#e0a020}.hznd.dolu small{color:#b07a10}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button[data-hznt]'); if (b && !b.disabled) hznTopla(); });
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { hznCiz(); } catch (e) { } return r; }; }
  hznCiz();
  // 17.341: lonca eşiği mektuplarında alınmamış, üretimle hesaplanmış altın sabit değere iner
  try { (S.posta || []).forEach(function (m) { if (m && !m.al && m.od && m.od.g > 1e5 && /Lonca (hedefi|canavarı)|Guild (goal|monster)/.test(m.b || '')) m.od.g = /canavar|monster/.test(m.b) ? kkOdul('g', 1000, 120) : kkOdul('g', 800, 90); }); } catch (e) { }
  // 17.342: hatalı ödüllerden biriken altın küçültüldüyse bir kez haber ver
  if (window._kkAltin342) { const a = window._kkAltin342.map(function (x) { return fmt(Math.round(x)); }); window._kkAltin342 = null;
    const m = '🪙 ' + kkL('Altın stoğu düzeltildi: ' + a[0] + ' altın ' + a[1] + ' altın oldu', 'Gold stock corrected: ' + a[0] + ' gold became ' + a[1]);
    try { postaEkle('krallik', m, kkL('Lonca hedefi, Lonca canavarı, toplu saldırı ve bazı olaylar bir hata yüzünden milyonlarca altın veriyordu. Ödüller düzeldi; 100 binin üstünde birikmiş altın da bir kez küçültüldü.', 'Because of a bug the Guild goal, Guild monster, rallies and some events gave millions of gold. The rewards are fixed, and gold stocks above 100k were reduced once.'), { ik: '🪙' }); } catch (e) { }
    setTimeout(function () { try { toast(m); } catch (e) { } }, 2000); }
  // 17.261: eski kayıttaki büyük altın stoğu küçültüldüyse bir kez haber ver
  if (window._kkAltin261) { const a = window._kkAltin261; window._kkAltin261 = null;
    const m = '🪙 ' + kkL('Altın artık sabit değerde: ' + fmt(Math.round(a[0])) + ' altının ' + fmt(Math.round(a[1])) + ' altına çevrildi', 'Gold now keeps a fixed value: your ' + fmt(Math.round(a[0])) + ' gold became ' + fmt(Math.round(a[1])));
    try { postaEkle('krallik', m, kkL('Vergi geliri artık üretimle katlanmıyor (saatte 800 + Sv × 10). Ödüller, bedeller ve hızlandırma da bu ölçüye göre yeniden ayarlandı; hazine faizi kalktı. Ayrıntı: Kılavuz › Altın.', 'Tax income no longer multiplies with production (800 + Lv × 10 per hour). Rewards, prices and speed-ups were rescaled to match; treasury interest was removed. Details: Guide › Gold.'), { ik: '🪙' }); } catch (e) { }
    setTimeout(function () { try { toast(m); } catch (e) { } }, 2000); }
}
