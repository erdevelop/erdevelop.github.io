/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Vergi dairesi
   Kasaba çağında açılan bina. Krallığın üretiminden vergi toplar: altın binanın kasasında birikir,
   kartındaki "Topla" düğmesiyle alınır. Kasa 8 saatlik geliri alır; dolunca birikim durur.
   · Gelir = üretimin altın değeri (Tüccar oranıyla) × seviye başına %0,5 (en çok %20)
            × mutluluk çarpanı × ustalık yıldızları (+%5/yıldız) × Altın Çağ +%15 × olaylardaki üretim etkileri
   · Durum: S.hzn = { g: kasadaki altın, t: son hesap zamanı }.
   Ana betikte D.vergi, ORDER ve fresh/load kayıtları vardır; bu dosya yalnızca tanımlar içerir, hznInit icerikInit içinden çağrılır. */

const HZN_SAAT = 8;
function hznOran(l) { return Math.min(.2, .005 * (l || 0)); }
function hznSn(l) {
  l = l == null ? (S.lv.vergi || 0) : l; if (l < 1) return 0;
  let p = 0; try { p = olayAltinSn(prod(S.lv)); } catch (e) { p = 0; }
  const mut = typeof mutMul === 'function' ? mutMul() : 1;
  const yl = typeof yldCarp === 'function' ? yldCarp('hzn') : 1;
  const cg = typeof kkCag === 'function' && kkCag() >= 8 ? 1.15 : 1;
  const bf = typeof kkBuf === 'function' ? kkBuf('uretim') : 1;
  return p * hznOran(l) * mut * yl * cg * bf;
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
}
function hznInit() {
  if (typeof EFX !== 'undefined') EFX.vergi = function (l) { const a = (hznOran(l) * 100).toFixed(1), b = (hznOran(l + 1) * 100).toFixed(1); return kkL('Vergi: üretim değerinin %' + a.replace('.', ',').replace(',0', '') + ' → %' + b.replace('.', ',').replace(',0', '') + ' kadarı altın · kasa ' + HZN_SAAT + ' saat', 'Tax: ' + a.replace('.0', '') + '% → ' + b.replace('.0', '') + '% of production value as gold · vault ' + HZN_SAAT + ' h'); };
  if (typeof YLD !== 'undefined' && !YLD.vergi) YLD.vergi = { e: { hzn: .05 }, d: ['vergi geliri +%5', 'tax income +5%'] };
  try { if (typeof BILGI !== 'undefined' && !BILGI.vergi) BILGI.vergi = function () { return [['Vergi dairesi', 'Tax office'], [[['Nasıl çalışır?', 'How does it work?'], ['Krallığının üretiminden vergi toplar. Altın binanın kasasında birikir; kartındaki “Topla” ile alırsın. Kasa ' + HZN_SAAT + ' saatlik geliri alır, dolunca birikim durur.', 'Taxes your kingdom’s production. Gold piles up in the vault; take it with “Collect” on its card. The vault holds ' + HZN_SAAT + ' hours of income and stops when full.']], [['Gelir', 'Income'], ['Üretiminin altın değeri (Tüccar oranıyla) × seviye başına %0,5 (en çok %20). Mutluluk, ustalık yıldızları (+%5/yıldız), Altın Çağ (+%15) ve olaylardaki üretim etkileri artırır.', 'Your production’s gold value (at the Trader’s rate) × 0.5% per level (up to 20%). Raised by happiness, mastery stars (+5% each), the Golden Age (+15%) and production events.']]]]; }; } catch (e) { }
  if (!S.hzn) S.hzn = { g: 0, t: Date.now() };
  const st = document.createElement('style');
  st.textContent = ':root #c-vergi>.hznd{order:3;flex:1 0 100%;margin:4px 0 2px}#c-vergi .hznd small{display:block;font-size:11.5px;color:var(--mute);font-weight:700;margin-top:3px}' +
    '#c-vergi .hznb{height:6px;border-radius:3px;background:color-mix(in srgb,#d6a93a 20%,transparent);overflow:hidden}#c-vergi .hznb i{display:block;height:100%;background:#d6a93a}' +
    '#c-vergi .hznd.dolu .hznb i{background:#e0a020}#c-vergi .hznd.dolu small{color:#b07a10}';
  document.head.appendChild(st);
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { hznCiz(); } catch (e) { } return r; }; }
  hznCiz();
}
