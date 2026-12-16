/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Mücevher, enerji ve seçmeli parça
   💎 Mücevher: komutan kartı çağrılarının parası. Günlük görevler, lord ve kuşatma zaferleri, çağ atlama verir;
      altınla da alınır ama günde en çok MC_GUNLUK paket ve her paket bir öncekinden pahalı.
   ⚡ Enerji: her sefer enerji harcar (kaynak toplama hariç). Zamanla dolar; günde 3 kez mücevherle (artan fiyat)
      ya da çantadaki enerji iksiriyle doldurulur. Altınla dolmaz.
   ⭐ Seçmeli parça: istediğin komutan kartına yıldız ya da uyanış parçası olarak eklenir.
   Yalnızca tanımlar içerir; mcInit icerikInit içinden çağrılır. */

const MC_PAKET = 20, MC_GUNLUK = 5, MC_CAGRI = 100;
const EN_MAX = 100, EN_DK = 6, EN_DOLUM = [50, 100, 200], EN_SEFER = { wave: 5, obj: 5, ter: 8, npc: 8, lord: 10, boss: 10 };
const SECP_FIYAT = 250;

function mcGun() {
  let d; try { d = dayNo(); } catch (e) { d = Math.floor(Date.now() / 864e5); }
  if (!S.mcg || S.mcg.d !== d) S.mcg = { d: d, al: 0, en: 0, sp: 0 };
  return S.mcg;
}
function mcVer(n, neden, sessiz) {
  n = Math.round(n || 0); if (n <= 0) return;
  S.mc = (S.mc || 0) + n; if (S.st) S.st.mc = (S.st.mc || 0) + n;
  const m = '💎 +' + fmt(n) + (neden ? ' · ' + neden : '');
  try { kkOlay(m); } catch (e) { } if (!sessiz) try { toast(m); } catch (e) { }
}
function kitapVer(n, neden, sessiz) {
  n = Math.round(n || 0); if (n <= 0) return; const K = komk(); K.ep = (K.ep || 0) + n;
  const m = '📜 +' + fmt(n) + kkL(' bilgi kitabı', ' knowledge books') + (neden ? ' · ' + neden : '');
  try { kkOlay(m); } catch (e) { } if (!sessiz) try { toast(m); } catch (e) { }
}
/* altınla mücevher (17.261, Erdal: alınabilsin ama ucuz olmasın): sabit fiyat, ilk paket 5.000, her alımda +2.500 (günde 5 paket = 50.000) */
const MC_ALTIN = 5000, MC_ALTIN_ART = 2500;
function mcAltinFiyat() { const g = mcGun(); return MC_ALTIN + MC_ALTIN_ART * (g.al || 0); }
function mcAl() {
  const g = mcGun(); if (g.al >= MC_GUNLUK) return toast(kkL('Bugünkü mücevher alımı doldu, yarın yenilenir', 'Today’s gem purchases are used up; they renew tomorrow'));
  const f = mcAltinFiyat(); if ((S.g || 0) < f) return toast(kkL(fmt(f) + ' altın gerek', fmt(f) + ' gold needed'));
  S.g -= f; g.al++; mcVer(MC_PAKET, kkL('altınla alındı', 'bought with gold'), true);
  try { sfx('coin'); } catch (e) { } save(); render(); mcPanel();
}
/* ---------- enerji ---------- */
function enDurum() {
  const now = Date.now(); if (!S.en || typeof S.en !== 'object') S.en = { v: EN_MAX, t: now };
  const e = S.en, adim = EN_DK * 60000;
  if (e.v >= EN_MAX) e.t = now;
  else { const k = Math.floor((now - e.t) / adim); if (k > 0) { e.v = Math.min(EN_MAX, e.v + k); e.t = e.v >= EN_MAX ? now : e.t + k * adim; } }
  return e;
}
function enSonraki() { const e = enDurum(); return e.v >= EN_MAX ? 0 : Math.max(0, Math.ceil((e.t + EN_DK * 60000 - Date.now()) / 1000)); }
function enGerek(kind, res) { return res ? 0 : (EN_SEFER[kind] || 5); }
function enHarca(n) {
  if (!n) return true; const e = enDurum();
  if (e.v < n) { toast('⚡ ' + kkL(n + ' enerji gerek (şu an ' + e.v + '). Enerji ' + EN_DK + ' dakikada 1 dolar.', n + ' energy needed (now ' + e.v + '). Energy refills 1 every ' + EN_DK + ' min.')); setTimeout(mcPanel, 200); return false; }
  if (e.v >= EN_MAX) e.t = Date.now();
  e.v -= n; return true;
}
function enEkle(n) { const e = enDurum(); e.v += n; }
function enDoldur() {
  const g = mcGun(); if (g.en >= EN_DOLUM.length) return toast(kkL('Bugün enerjiyi 3 kez doldurdun', 'You refilled energy 3 times today'));
  const f = EN_DOLUM[g.en]; if ((S.mc || 0) < f) return toast(kkL('💎 ' + f + ' mücevher gerek', '💎 ' + f + ' gems needed'));
  S.mc -= f; g.en++; enEkle(EN_MAX); toast('⚡ +' + EN_MAX + kkL(' enerji', ' energy')); try { sfx('win'); } catch (e) { } save(); render(); mcPanel();
}
/* ---------- seçmeli parça ---------- */
function secpSay() { try { return (S.canta && S.canta.secp) || 0; } catch (e) { return 0; } }
function secpAl() {
  const g = mcGun(); if (g.sp >= 1) return toast(kkL('Bugün seçmeli parça aldın, yarın yenilenir', 'You bought a selectable shard today; it renews tomorrow'));
  if ((S.mc || 0) < SECP_FIYAT) return toast(kkL('💎 ' + SECP_FIYAT + ' mücevher gerek', '💎 ' + SECP_FIYAT + ' gems needed'));
  S.mc -= SECP_FIYAT; g.sp++; cantaEkle('secp', 1, kkL('mücevherle alındı', 'bought with gems')); save(); render(); mcPanel();
}
// seçilen karta parça ekle: 5 yıldıza kadar yıldız parçası, sonra uyanış parçası
function secpKullan(id) {
  const K = komk(), c = K.k[id], def = komkDef(id), C = canta(); if (!c || !def || !(C.secp > 0)) return;
  if ((c.y || 1) < KOMK_YMAX) { c.p = (c.p || 0) + 1; if (c.p >= (c.y || 1)) { c.y = (c.y || 1) + 1; c.p = 0; toast('⭐ ' + komkAd(def) + ' ★' + c.y); } else toast('⭐ ' + komkAd(def) + kkL(': yıldız parçası ', ': star shard ') + c.p + '/' + (c.y || 1)); }
  else if ((c.u || 0) < KOMK_UMAX) { c.up = (c.up || 0) + 1; toast('⭐ ' + komkAd(def) + kkL(': uyanış parçası ', ': awakening shard ') + c.up); }
  else return toast(kkL('Bu kart tam ustalaştı', 'This card is fully mastered'));
  C.secp--; if (!C.secp) delete C.secp; try { cantaRozet(); } catch (e) { }
  if (K.ak === id) komkSenk(); try { sfx('win'); } catch (e) { } save(); render();
}
/* ---------- panel ---------- */
function mcPanel() {
  const g = mcGun(), e = enDurum(), mc = S.mc || 0, f = mcAltinFiyat(), sn = enSonraki();
  const sat = function (ust, alt, dg) { return '<div class="mcs"><div><b>' + ust + '</b><small>' + alt + '</small></div>' + dg + '</div>'; };
  let h = '<div class="mcu"><span>💎 <b>' + fmt(mc) + '</b></span><span>⚡ <b>' + e.v + '</b>/' + EN_MAX + '</span><span>📜 <b>' + fmt((S.komk && S.komk.ep) || 0) + '</b></span><span>⭐ <b>' + secpSay() + '</b></span></div>';
  h += sat(kkL('💎 Mücevher paketi (' + MC_PAKET + ')', '💎 Gem pack (' + MC_PAKET + ')'), kkL('Bugün ' + g.al + '/' + MC_GUNLUK + ' · her alımda fiyat artar, yarın sıfırlanır', 'Today ' + g.al + '/' + MC_GUNLUK + ' · price rises with each buy, resets tomorrow'),
    '<button class="sm g" data-mc="al"' + (g.al >= MC_GUNLUK || (S.g || 0) < f ? ' disabled' : '') + '>' + (g.al >= MC_GUNLUK ? kkL('Yarın', 'Tomorrow') : '<i class="ic g"></i> ' + fmt(f)) + '</button>');
  h += sat(kkL('⚡ Enerjiyi doldur (+' + EN_MAX + ')', '⚡ Refill energy (+' + EN_MAX + ')'), (e.v >= EN_MAX ? kkL('Enerji dolu', 'Energy full') : kkL('Sonraki +1: ' + tm(sn), 'Next +1: ' + tm(sn))) + ' · ' + kkL('bugün ' + g.en + '/3', 'today ' + g.en + '/3'),
    '<button class="sm g" data-mc="en"' + (g.en >= EN_DOLUM.length || mc < (EN_DOLUM[g.en] || 1e9) ? ' disabled' : '') + '>' + (g.en >= EN_DOLUM.length ? kkL('Yarın', 'Tomorrow') : '💎 ' + EN_DOLUM[g.en]) + '</button>');
  h += sat(kkL('⭐ Seçmeli parça', '⭐ Selectable shard'), kkL('İstediğin karta yıldız ya da uyanış parçası · günde 1', 'A star or awakening shard for any card · 1 per day'),
    '<button class="sm g" data-mc="sp"' + (g.sp >= 1 || mc < SECP_FIYAT ? ' disabled' : '') + '>' + (g.sp >= 1 ? kkL('Yarın', 'Tomorrow') : '💎 ' + SECP_FIYAT) + '</button>');
  h += '<p class="eff" style="margin:10px 0 0"><small>' + kkL('💎 Mücevher kaynakları: günlük görevler (+5), lord zaferi (+10), Dünya Kuşatması (+30 × kademe), yeni çağ (+100 × çağ). Kart çağrısı ' + MC_CAGRI + ' 💎, 10’lu çağrı ' + (MC_CAGRI * 9) + ' 💎.<br>⚡ Her sefer enerji harcar: dalga ve canavar 5, bölge ve krallık 8, lord ve kuşatma 10. Kaynak toplama ücretsiz.<br>📜 Bilgi kitabı komutan kartlarını yükseltir; çağrılardaki rütbe kartlarından, lord, ejder ve kuşatma zaferlerinden gelir.',
    '💎 Gem sources: daily tasks (+5), lord victory (+10), World Siege (+30 × tier), new age (+100 × age). A card call costs ' + MC_CAGRI + ' 💎, a 10-call ' + (MC_CAGRI * 9) + ' 💎.<br>⚡ Every march costs energy: waves and monsters 5, regions and kingdoms 8, lords and the siege 10. Gathering is free.<br>📜 Knowledge books level up commander cards; they come from rank cards in calls and from lord, dragon and siege victories.') + '</small></p>';
  kkMAc('💎 ' + kkL('Mücevher ve enerji', 'Gems and energy'), h, function (ev, b) {
    if (!b || b.disabled) return; const t = b.dataset.mc; if (t === 'al') mcAl(); else if (t === 'en') enDoldur(); else if (t === 'sp') secpAl();
  });
}
// kaynak kutucukları: 💎 mücevher ve ⚡ enerji (dokununca mücevher penceresi)
function mcCiz() {
  const e = enDurum(); let st = 1; try { st = stg(S.lv); } catch (x) { }
  const m = document.getElementById('chm'), n = document.getElementById('chen');
  if (m) { m.classList.remove('hide'); const v = fmt(S.mc || 0); if (m._v !== v) { m._v = v; document.getElementById('rmc').textContent = v; } }
  if (n) {
    n.classList.remove('hide');
    const v = String(e.v), sn = enSonraki(), alt = '/ ' + EN_MAX + (sn ? ' · +1 ' + tm(sn) : kkL(' · dolu', ' · full'));
    if (n._v !== v) { n._v = v; document.getElementById('ren').textContent = v; }
    const a = document.getElementById('renA'); if (a.textContent !== alt) a.textContent = alt;
    n.classList.toggle('az', e.v < 10);
  }
}
// 17.90: ordu ve keşif ekibi sayıları (üst şerit ve kartlar aynı değeri gösterir)
function kkOrduSay() {
  let ac = 0, as = 0, ord = 0; for (const k in U) { ac += kyAskCap(k); as += kyAskSay(k); ord += (S.ar && S.ar[k]) || 0; }
  (S.sefer || []).forEach(function (x) { if (x && x.A) for (const k in x.A) ord += x.A[k] || 0; });
  const ev = Math.floor((S.ar && S.ar.sc) || 0), yol = (S.ex || []).reduce(function (a, x) { return a + (x.n || 0); }, 0);
  return { ac: ac, as: as, ord: Math.floor(ord), ke: ev + yol, yol: yol };
}
// 17.90: ordu ⚔️ ve keşif 🔭 kartları (köylü kartının ardından, üst şeritle aynı sırada)
function kkOrduKartCiz() {
  const a = document.getElementById('chor'), k = document.getElementById('chke'); if (!a || !k || typeof kyAskCap !== 'function') return;
  const o = kkOrduSay(), set = function (id, t) { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
  const ag = o.ac > 0 || o.ord > 0; a.classList.toggle('hide', !ag);
  if (ag) { set('ror', fmt(o.ord)); set('rorA', o.ac > 0 ? '/ ' + fmt(o.ac) + kkL(' asker yeri', ' troop slots') : kkL('ordu', 'army')); a.classList.toggle('dolu', o.ac > 0 && o.as >= o.ac); }
  k.classList.toggle('hide', !(o.ke > 0));
  if (o.ke > 0) { set('rke', fmt(o.ke)); set('rkeA', o.yol > 0 ? fmt(o.yol) + kkL(' yolda · keşif', ' on the road · scouts') : kkL('keşif ekibi', 'scout team')); }
}
// kaynak kutucukları her zaman simetrik: 3'lü satırlar; son satırda 2 kalırsa yarım yarım, 4 kalırsa dörtlü
function kkResDuzen() {
  const res = document.querySelector('.res'); if (!res) return;
  const L = Array.prototype.filter.call(res.children, function (c) { return c.classList.contains('chip') && !c.classList.contains('hide'); }), n = L.length;
  res.classList.add('kk12');
  const son = n % 3 === 1 && n >= 4 ? 4 : n % 3; // son satırdaki kutu sayısı
  L.forEach(function (c, i) { const sp = son && i >= n - son ? 12 / son : 4, v = 'span ' + sp; if (c.style.gridColumn !== v) c.style.gridColumn = v; });
}
// çağ atlayınca mücevher
function mcCagKontrol() {
  let st = 1; try { st = stg(S.lv); } catch (e) { return; }
  if (S.mcCag == null) { S.mcCag = st; return; }
  while (S.mcCag < st) { S.mcCag++; mcVer(100 * S.mcCag, kkL('yeni çağ', 'new age')); }
}
function mcInit() {
  const st = document.createElement('style');
  st.textContent = '.mcu{display:flex;justify-content:space-around;gap:6px;padding:10px;margin:0 0 8px;border-radius:12px;background:color-mix(in srgb,var(--acc) 10%,var(--card,#fff));font-size:15px}' +
    '.mcs{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.mcs>div{display:flex;flex-direction:column;min-width:0}.mcs small{color:var(--mute);font-size:11.5px}.mcs button{white-space:nowrap;flex:none}' +
    'div.res.kk12{grid-template-columns:repeat(12,minmax(0,1fr));gap:8px}#chh.az b,#chp.az b{color:var(--lack)}#chor.dolu b{color:var(--altin,#9a6a06)}#chh .emo,#chp .emo,#chor .emo,#chke .emo{font-size:.85em;margin-right:4px;vertical-align:1px}#chm,#chen{cursor:pointer}#chm .emo,#chen .emo{font-size:.85em;margin-right:4px;vertical-align:1px}#chen.az b{color:var(--lack)}';
  document.head.appendChild(st);
  const ch = document.getElementById('chg');
  if (ch && !document.getElementById('chm')) {
    (document.getElementById('chi') || ch).insertAdjacentHTML('afterend', '<div class="chip hide" id="chm" data-emo="💎"><b><span class="emo">💎</span><span id="rmc">0</span></b><small>' + kkL('mücevher', 'gems') + '</small></div><div class="chip hide" id="chen" data-emo="⚡"><b><span class="emo">⚡</span><span id="ren">0</span></b><small id="renA"></small></div>');
    ['chm', 'chen'].forEach(function (id) { document.getElementById(id).addEventListener('click', mcPanel); });
  }
  const res = document.querySelector('.res');
  if (res && !document.getElementById('chh')) res.insertAdjacentHTML('beforeend', '<div class="chip" id="chh" data-mini="0"><b><span class="emo">🙂</span><span id="rhp">%0</span></b><small>' + kkL('mutluluk', 'happiness') + '</small></div><div class="chip" id="chp" data-mini="0"><b><span class="emo">👥</span><span id="rpp">0</span></b><small id="rppA"></small></div><div class="chip hide" id="chor" data-mini="0"><b><span class="emo">⚔️</span><span id="ror">0</span></b><small id="rorA"></small></div><div class="chip hide" id="chke" data-mini="0"><b><span class="emo">🔭</span><span id="rke">0</span></b><small id="rkeA"></small></div>');
  enDurum(); mcCagKontrol();
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { mcCiz(); mcCagKontrol(); kkOrduKartCiz(); kkResDuzen(); } catch (e) { } try { kkSlotCiz(); } catch (e) { } try { komkHediyeKontrol(); } catch (e) { } return r; }; }
}
