/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina iç mekânları (17.236, Erdal: "parmakla yeterince yaklaşınca binanın içine girelim")
   · Kale şehrinde en yakın ölçeğe (KZ_MAX) gelip parmakları açmayı sürdürünce sahne lastik gibi direnir; parmakların altındaki
     binanın iç mekânı varsa "Bırak: içeri gir" yazar, bırakınca kapıdan girer gibi karararak iç mekân açılır.
     Fare tekerinde de aynı (en yakında çevirmeyi sürdürmek). Binaya dokununca açılan kartta "🚪 İçeri gir" düğmesi de var.
   · İç mekân tek resim (IC[k].r) + üstüne yerleşen dokunma noktaları (resim pikseli). Noktalar var olan pencereleri açar.
   · Çıkış: parmakları kısmak, sol alttaki Geri, telefonun geri tuşu ya da Esc. Şehir aynı binanın önünden devam eder.
   · Taht salonunun hazine sandığı 8 saatte bir 3 dakikalık üretim kadar kaynak verir (S.icm.t: sandığın açılacağı zaman).
   Yeni bina eklemek: kucuk-krallik/ic/<ad>.webp (1600×1200) koy, IC'ye resim, ad, ilk bakış noktası ve noktaları yaz.
   koy.js pinch/teker sırasında icCekGoster, icCekBirak, icTeker işlevlerini varsa çağırır. */

const IC_ESIK = 1.7;           // 17.244: 1.3 erken giriyordu · KZ_MAX'ın bu katına açılınca "Bırak: içeri gir"
const IC_HAZ_SA = 8, IC_HAZ_DK = 3;
// nokta türleri (t): vergi = biriken vergi altınını topla (vergi.js hznTopla), bina = bina penceresi (Yükselt/Eğit), usta = üstat, harita, sekme (s: sekme harfi), ferman, sandik, sim, mcl.
// l: yazı [tr, en], e: simge. Koordinatlar resim pikseli (1600×1200). 17.238: 16 bina daha (Erdal'ın resimleri).
const IC_EGIT = ['⚔️', 'Eğit', 'Train'], IC_BIR = ['🛡️', 'Birlikler', 'Squads'];
function icN(t, x, y, o) { return Object.assign({ t: t, x: x, y: y }, o || {}); }
function icK(ad, dosya, bak, isik, n) { return { ad: ad, r: 'kucuk-krallik/ic/' + dosya + '.webp?v=1', w: 1600, h: 1200, bak: bak, isik: isik, n: n }; }
function icKisla(ad, dosya, bak, isik, egit, bir, usta) { return icK(ad, dosya, bak, isik, [icN('bina', egit[0], egit[1], { l: IC_EGIT }), icN('sekme', bir[0], bir[1], { s: 'o', l: IC_BIR }), icN('usta', usta[0], usta[1])]); }
const IC = {
  main: icK(['Taht salonu', 'Throne hall'], 'taht', [900, 640], [[392, 760, 120], [715, 205, 95], [905, 330, 60], [1200, 950, 45]],
    [icN('bina', 917, 585), icN('harita', 1255, 745), icN('ferman', 212, 745), icN('sandik', 1405, 1005), icN('usta', 612, 880)]),
  inf: icKisla(['Piyade kışlası', 'Infantry barracks'], 'kisla', [800, 650], [[1575, 690, 90], [1080, 260, 70]], [270, 700], [1300, 780], [1240, 625]),
  spear: icKisla(['Mızrakçı kışlası', 'Spearmen barracks'], 'mizrakci', [800, 650], [[1320, 710, 70], [930, 300, 70]], [270, 690], [1300, 850], [770, 740]),
  arch: icKisla(['Okçu menzili', 'Archery range'], 'okcu', [760, 650], [[440, 470, 50], [310, 400, 45]], [220, 790], [800, 600], [1440, 870]),
  cav: icKisla(['Ahır', 'Stable'], 'ahir', [800, 650], [[1270, 340, 50], [180, 560, 45]], [300, 660], [460, 840], [1290, 660]),
  cat: icKisla(['Kuşatma atölyesi', 'Siege workshop'], 'kusatma', [820, 650], [[1420, 560, 55], [430, 500, 45]], [880, 620], [300, 800], [1280, 820]),
  mage: icKisla(['Büyücü salonu', 'Mage hall'], 'buyucu', [800, 650], [[940, 340, 70], [1420, 640, 90]], [720, 880], [160, 700], [1420, 640]),
  univ: icK(['Üniversite', 'University'], 'universite', [850, 650], [[780, 740, 50], [790, 330, 70]],
    [icN('sekme', 910, 790, { s: 'r', l: ['📜', 'Araştırma', 'Research'] }), icN('bina', 1400, 690), icN('usta', 270, 950)]),
  trader: icK(['Tüccar', 'Merchant'], 'tuccar', [700, 650], [[770, 320, 60], [1160, 660, 50]],
    [icN('sekme', 170, 720, { s: 't', l: ['⚖️', 'Takas', 'Trade'] }), icN('harita', 940, 640, { l: ['🐎', 'Kervan', 'Caravan'] }), icN('bina', 470, 770), icN('usta', 1200, 800)]),
  simya: icK(['Simya kulesi', 'Alchemy tower'], 'simya', [800, 650], [[780, 1000, 120], [1480, 720, 40]],
    [icN('sim', 780, 820, { l: ['🔮', 'Büyüler', 'Spells'] }), icN('sim', 1380, 540, { l: ['⚗️', 'Simya', 'Alchemy'] }), icN('sim', 220, 650, { l: ['🧪', 'Demle', 'Brew'] })]),
  revir: icK(['Revir', 'Infirmary'], 'revir', [800, 650], [[1000, 660, 70], [1520, 870, 40]],
    [icN('sekme', 360, 760, { s: 'o', l: ['🩹', 'Yaralılar', 'Wounded'] }), icN('bina', 1460, 620), icN('usta', 1120, 600)]),
  meclis: icK(['Meclis', 'Council'], 'meclis', [800, 650], [[1180, 230, 70], [980, 830, 40]],
    [icN('mcl', 1180, 880, { l: ['🏛️', 'Kanunname', 'Statute book'] }), icN('bina', 1130, 690), icN('usta', 400, 700)]),
  iron: icK(['Demir dökümhanesi', 'Iron foundry'], 'dokumhane', [760, 650], [[340, 570, 130], [380, 800, 90], [1000, 650, 50]],
    [icN('bina', 340, 560, { l: ['🔥', 'Yükselt', 'Upgrade'] }), icN('sekme', 780, 840, { s: 'o', l: ['🛡️', 'Teçhizat', 'Equipment'] }), icN('usta', 1160, 880)]),
  saw: icK(['Marangozhane', 'Sawmill'], 'marangoz', [800, 650], [[880, 560, 50], [740, 360, 50]],
    [icN('bina', 840, 660), icN('usta', 1400, 840)]),
  store: icK(['Depo', 'Storehouse'], 'depo', [800, 650], [[950, 860, 40], [820, 330, 70]],
    [icN('bina', 1120, 930), icN('usta', 160, 720)]),
  ev: icK(['Ev', 'House'], 'ev', [800, 650], [[350, 640, 110], [740, 330, 60]],
    [icN('bina', 820, 720), icN('usta', 1240, 640)]),
  farm: icK(['Çiftlik', 'Farm'], 'ciftlik', [800, 650], [[460, 320, 50], [1180, 280, 50]],
    [icN('bina', 240, 820), icN('usta', 1440, 920)]),
  wall: icK(['Kapı kulesi', 'Gatehouse'], 'kapi', [800, 650], [[580, 750, 80], [40, 520, 45]],
    [icN('bina', 900, 740), icN('usta', 1440, 760)]),
  mason: icK(['Taşçı atölyesi', 'Masonry'], 'tasci', [800, 650], [[620, 190, 60], [1470, 670, 45]],
    [icN('bina', 820, 760), icN('usta', 260, 560)]),
  tower: icK(['Gözcü kulesi', 'Watchtower'], 'gozcu', [700, 650], [[470, 930, 50], [840, 520, 50]],
    [icN('harita', 360, 560, { l: ['🔭', 'Harita', 'Map'] }), icN('bina', 660, 620), icN('usta', 1300, 880)]),
  vergi: icK(['Vergi dairesi', 'Tax office'], 'vergi', [700, 650], [[920, 300, 70], [600, 640, 40]],
    [icN('vergi', 390, 805), icN('bina', 640, 640, { l: ['💰', 'Vergi', 'Taxes'] }), icN('usta', 320, 560)])
};
// şehirde ayrı çizilen binaların yeri (koy.js KOY_YER dışında) ve "kurulu mu"
function icYer(k) {
  if (k === 'simya' && typeof SIM_ARSA !== 'undefined') return [SIM_ARSA[0] / 2, SIM_ARSA[1] / 2, SIM_EN];
  if (k === 'mage' && typeof BYC_ARSA !== 'undefined') return [BYC_ARSA[0] / 2, BYC_ARSA[1] / 2, BYC_EN];
  return KOY_YER[k] ? [KOY_YER[k][0], KOY_YER[k][1], KOY_EN[k] || 80] : null;
}

/* ---------- şehirde: hangi binanın önündeyiz ---------- */
let _icSon = null, _icMesgul = false, _icAcik = null, _icTek = { t: 0, s: 0 };
function icL(a) { return kkL(a[0], a[1]); }
function icVar(k) { try { if (!IC[k]) return false; if (k === 'simya') return ((S.sim && S.sim.lv) || 0) >= 1; return (S.lv[k] || 0) > 0; } catch (e) { return false; } }
// ekran noktasının (yoksa ekran ortası) altındaki iç mekânlı bina
function icMerkez(px, py) {
  const sv = typeof kzSv === 'function' ? kzSv() : null; if (!sv) return null; const r = sv.getBoundingClientRect(); if (!r.width) return null;
  const fx = px == null ? .5 : (px - r.left) / r.width, fy = py == null ? .5 : (py - r.top) / r.height;
  const wx = KZ.cx + (fx - .5) * KZ.w, wy = KZ.cy + (fy - .5) * KZ.h;
  let en = null, ed = 1e9;
  for (const k in IC) {
    const Y = icVar(k) && icYer(k); if (!Y) continue;
    const W = Y[2], dx = wx - Y[0], dy = wy - Y[1];
    // resim arsa merkezinin üstünde ~0.7, altında ~0.25 genişlik kadar uzanır
    if (Math.abs(dx) > W * .5 || dy < -W * .75 || dy > W * .28) continue;
    const d = Math.hypot(dx, dy + W * .3); if (d < ed) { ed = d; en = k; }
  }
  return en;
}
function icKarEl() {
  let k = document.getElementById('icKar');
  if (!k) { k = document.createElement('div'); k.id = 'icKar'; document.body.appendChild(k); }
  return k;
}
function icKar(o) { icKarEl().style.opacity = Math.max(0, Math.min(1, o)).toFixed(3); }
function icCekGoster(r, px, py) {
  if (_icMesgul || _icAcik) return;
  if (!(r > 1.01)) { if (_icSon) { _icSon = null; try { kzgIp(''); } catch (e) { } icKar(0); } return; }
  const k = icMerkez(px, py); _icSon = k ? { k: k, px: px, py: py } : null;
  if (!k) { try { kzgIp(''); } catch (e) { } icKar(0); return; }
  const haz = r > IC_ESIK;
  icKar(Math.min(1, (r - 1) / (IC_ESIK - 1)) * .35);
  try { kzgIp(haz ? '🚪 ' + kkL('Bırak: içeri gir · ', 'Release: go inside · ') + icL(IC[k].ad) : '🚪 ' + kkL('İçeri girmek için biraz daha', 'A little more to go inside'), haz); } catch (e) { }
}
// en yakının ötesinden en yakına yumuşakça dön
function icYayla() {
  if (KZ.z <= KZ_MAX + .0005) { kzUygula(); return; }
  const z0 = KZ.z; KZ.yay = true;
  kzgAnim(220, function (q) { kzYak(z0 + (KZ_MAX - z0) * q); }, function () { KZ.yay = false; kzUygula(); });
}
function icCekBirak(r) {
  try { kzgIp(''); } catch (e) { }
  const s = _icSon; _icSon = null;
  if (r > IC_ESIK && s && icVar(s.k)) { icGir(s.k); return; }
  icKar(0); icYayla();
}
// masaüstü: en yakında tekeri yakınlaştırma yönünde çevirmeyi sürdürmek
function icTeker(e) {
  if (_icMesgul || _icAcik) return false;
  const k = icMerkez(e.clientX, e.clientY); if (!k) return false;
  e.preventDefault(); const t = performance.now();
  if (t - _icTek.t > 450) _icTek.s = 0; _icTek.t = t;
  _icTek.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
  const r = 1 + Math.min(1, _icTek.s / 700) * (IC_ESIK - 1 + .01);
  icCekGoster(r, e.clientX, e.clientY);
  clearTimeout(_icTek.z); _icTek.z = setTimeout(function () { if (!_icMesgul && !_icAcik) { try { kzgIp(''); } catch (x) { } icKar(0); _icSon = null; } _icTek.s = 0; }, 500);
  if (r > IC_ESIK) { _icTek.s = 0; try { kzgIp(''); } catch (x) { } _icSon = null; icGir(k); }
  return true;
}
function icAzHareket() {
  try { if (document.documentElement.classList.contains('kkGucDusuk')) return true; return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); } catch (e) { return false; }
}

/* ---------- iç mekân katmanı ---------- */
const IC_P = { s: 1, ox: 0, oy: 0, p: {}, d0: 0, kis: 1, drag: null, yut: 0, ip: 0 };
function icKur() {
  let m = document.getElementById('icM'); if (m) return m;
  const st = document.createElement('style');
  st.textContent =
    '#icKar{position:fixed;inset:0;z-index:166;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 55%,rgba(40,22,8,.55) 0%,#120a04 70%)}' +
    '#icM{position:fixed;inset:0;z-index:160;overflow:hidden;background:#1b120a;touch-action:none;-webkit-user-select:none;user-select:none}#icM.hide{display:none}' +
    '#icM .icSah{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}' +
    '#icM .icSah>img{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}' +
    '#icM .icIs{position:absolute;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,170,70,.32) 0%,rgba(255,140,40,.12) 45%,rgba(255,120,30,0) 70%);animation:icIs 2.6s ease-in-out infinite alternate}' +
    '#icM .icIs:nth-child(odd){animation-duration:1.9s;animation-delay:-.7s}@keyframes icIs{0%{opacity:.55}35%{opacity:.85}60%{opacity:.6}100%{opacity:1}}' +
    '#icM.icGece .icSah>img{filter:brightness(.72) saturate(.85)}#icM.icGece .icIs{background:radial-gradient(circle,rgba(255,170,70,.5) 0%,rgba(255,140,40,.2) 45%,rgba(255,120,30,0) 70%)}' +
    '#icM .icN{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;padding:0;margin:0;cursor:pointer;color:#f6ead0;font:800 12px/1.1 Nunito,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}' +
    '#icM .icN i{display:block;width:44px;height:44px;border-radius:50%;border:2px solid rgba(242,212,138,.85);background:radial-gradient(circle,rgba(255,228,150,.28),rgba(255,210,120,.06) 65%);box-shadow:0 0 0 3px rgba(40,24,10,.35),0 0 16px rgba(255,214,120,.55);animation:icN 2.2s ease-in-out infinite}' +
    '#icM .icN.haz i{border-color:#ffe08a;box-shadow:0 0 0 3px rgba(40,24,10,.35),0 0 26px 6px rgba(255,214,120,.85);animation-duration:1.1s}' +
    '#icM .icN.us i{background-size:cover;background-position:center;border-width:3px}' +
    '#icM .icN span{padding:4px 9px;border-radius:999px;background:rgba(30,19,10,.84);border:1px solid rgba(217,178,92,.7);white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.45)}' +
    '#icM .icN:active i{transform:scale(.9)}@keyframes icN{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.1);opacity:1}}' +
    '#icM .icBas{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);padding:7px 16px;border-radius:999px;background:rgba(30,19,10,.84);border:1px solid rgba(217,178,92,.75);color:#f6ead0;font:800 15px/1.2 Nunito,system-ui,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 3px 12px rgba(0,0,0,.4)}' +
    '#icM .icBas small{font-weight:700;color:#e9c97a;margin-left:6px}' +
    '#icM .icOk{position:absolute;top:50%;width:26px;height:52px;margin-top:-26px;display:flex;align-items:center;justify-content:center;color:#f5d27a;font:900 30px/1 system-ui;text-shadow:0 1px 4px #000;pointer-events:none;opacity:0;transition:opacity .3s}#icM .icOk.on{opacity:.75}#icM .icOk.sol{left:4px}#icM .icOk.sag{right:4px}' +
    '#icGeri{position:absolute;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));width:58px;height:58px;padding:0;margin:0;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 35%,#5a4330,#2a1d13 75%);border:2.5px solid #d9b25c;box-shadow:0 0 0 2px #3b2a17,0 4px 10px rgba(0,0,0,.55),inset 0 2px 4px rgba(255,255,255,.2);color:#f6ead0;text-shadow:0 1px 2px #000;font:800 10px/1 system-ui,sans-serif;cursor:pointer}' +
    '#icGeri b{font-size:30px;line-height:.8;margin:-4px 0 2px;font-weight:900;color:#f5d27a}#icGeri:active{transform:scale(.93)}' +
    '#icM .icPar{position:absolute;pointer-events:none;font:900 15px Nunito,system-ui,sans-serif;color:#ffe08a;text-shadow:0 1px 3px #000;transform:translate(-50%,-50%);animation:icPar 1.4s ease-out forwards}@keyframes icPar{from{opacity:1;transform:translate(-50%,-50%)}to{opacity:0;transform:translate(-50%,-160%)}}' +
    '#icM .icFer .ferl{display:grid;gap:5px}' +
    'html.icAcik #toast{z-index:300}html.icAcik,html.icAcik body{overflow:hidden}' +
    'svg.scene.icGiz{visibility:hidden}svg.scene.icAc #kiHay *,svg.scene.icAc #kiUc *{animation-play-state:paused}' +
    '#kkM .icFer .ferl{display:grid;gap:5px}#kkM .icFer .ferr{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--line);border-radius:10px}#kkM .icFer .ferr.on{border-color:var(--acc)}#kkM .icFer .feri{font-size:20px}#kkM .icFer .ferm{flex:1;display:flex;flex-direction:column}#kkM .icFer .ferm small{font-size:12px}#kkM .icFer .art{color:#3C8A5A}#kkM .icFer .eks{color:#B5543C}#kkM .icFer .top{display:none}' +
    '@media (prefers-reduced-motion:reduce){#icM .icIs,#icM .icN i{animation:none}}html.kkGucDusuk #icM .icIs{animation:none}';
  document.head.appendChild(st);
  m = document.createElement('div'); m.id = 'icM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = '<div class="icSah"><img alt="" decoding="async"></div><div class="icBas"></div><div class="icOk sol">‹</div><div class="icOk sag">›</div><button type="button" id="icGeri"><b>‹</b><span></span></button>';
  document.body.appendChild(m);
  icOlaylar(m);
  return m;
}
function icUstaVar(k) { return typeof kahBinaPencere === 'function' && typeof KAHG !== 'undefined' && !!KAHG[k] && typeof D !== 'undefined' && !!D[k]; }
function icNoktaYazi(k, n) {
  const ek = function (d) { const l = n.l || d; return l[0] + ' ' + kkL(l[1], l[2]); };
  if (n.t === 'bina') return S.up && S.up[k] ? '🔨 ' + kkL('İnşaat', 'Building') : ek(['👑', 'Yükselt', 'Upgrade']);
  if (n.t === 'harita') return typeof kkHaritaAcik === 'function' && !kkHaritaAcik() ? '🔒 ' + kkL('Harita', 'Map') : ek(['🗺️', 'Harita', 'Map']);
  if (n.t === 'ferman') { const ac = typeof ferAcik === 'function' && ferAcik(); return (ac ? '📜 ' : '🔒 ') + kkL('Fermanlar', 'Edicts'); }
  if (n.t === 'sandik') { const kal = icHazKalan(); return kal > 0 ? '🗝️ ' + tm(kal / 1000) : '🎁 ' + kkL('Hazine', 'Treasury'); }
  if (n.t === 'vergi') { const g = typeof hznGuncel === 'function' ? Math.floor(hznGuncel()) : 0; return '🪙 ' + kkL('Topla ', 'Collect ') + fmt(g); }
  if (n.t === 'usta') { const u = typeof ustaBina === 'function' ? ustaBina(k) : null; return u ? ustaAd(u) : kkL('Üstat ata', 'Assign master'); }
  return ek(['✨', '', '']);
}
function icNoktaHazir(k, n) {
  if (n.t === 'sandik') return icHazKalan() <= 0;
  if (n.t === 'vergi') { try { const k0 = hznKasa(); return k0 > 0 && hznGuncel() >= Math.max(1, k0 * .25); } catch (e) { return false; } }
  if (n.t === 'ferman') { try { return ferAcik() && !fer().k; } catch (e) { return false; } }
  if (n.t === 'bina') { try { const bt = $('bt-' + k); return !S.up[k] && bt && !bt.disabled; } catch (e) { return false; } }
  if (n.t === 'usta') { try { return !ustaBina(k) && ustaBinaL(k).some(function (u) { return ustaVar(u) && !ustaNerede(u); }); } catch (e) { return false; } }
  return false;
}
function icCiz(k) {
  const m = icKur(), D0 = IC[k], sah = m.querySelector('.icSah');
  let h = '<img alt="" decoding="async" src="' + D0.r + '">';
  (D0.isik || []).forEach(function (q) { h += '<i class="icIs" style="left:' + (q[0] / D0.w * 100).toFixed(2) + '%;top:' + (q[1] / D0.h * 100).toFixed(2) + '%;width:' + (q[2] * 2 / D0.w * 100).toFixed(2) + '%;height:' + (q[2] * 2 / D0.h * 100).toFixed(2) + '%"></i>'; });
  D0.n.forEach(function (n, i) { if (n.t === 'usta' && !icUstaVar(k)) return; h += '<button type="button" class="icN" data-n="' + i + '" style="left:' + (n.x / D0.w * 100).toFixed(2) + '%;top:' + (n.y / D0.h * 100).toFixed(2) + '%"><i></i><span></span></button>'; });
  sah.innerHTML = h;
  try { if (typeof iceCiz === 'function') iceCiz(k, sah, D0); } catch (e) { } // 17.291: canlı oda, görevli, iş kartı, toplanacak eşya (icetkin.js)
  const gb = m.querySelector('#icGeri span'); gb.textContent = kkL('Geri', 'Back'); m.querySelector('#icGeri').setAttribute('aria-label', kkL('Şehre dön', 'Back to the city'));
  m.setAttribute('aria-label', icL(D0.ad));
  icYaz();
}
// noktaların yazısı, parlaması, başlık (açıkken saniyede bir)
function icYaz() {
  const k = _icAcik, m = document.getElementById('icM'); if (!k || !m) return; const D0 = IC[k];
  const bas = m.querySelector('.icBas'), bh = kkEsc(icL(D0.ad)) + '<small>' + kkL('Sv ', 'Lv ') + (k === 'simya' ? ((S.sim && S.sim.lv) || 0) : (S.lv[k] || 0)) + '</small>';
  if (bas._h !== bh) { bas.innerHTML = bh; bas._h = bh; }
  D0.n.forEach(function (n, i) {
    const b = m.querySelector('.icN[data-n="' + i + '"]'); if (!b) return;
    const t = icNoktaYazi(k, n), sp = b.querySelector('span'); if (sp.textContent !== t) sp.textContent = t;
    b.setAttribute('aria-label', t); b.classList.toggle('haz', !!icNoktaHazir(k, n));
    if (n.t === 'usta') {
      const u = typeof ustaBina === 'function' ? ustaBina(k) : null, i = b.querySelector('i'), res = u && typeof USTA_RESIM !== 'undefined' && USTA_RESIM[u.id] ? 'url("kucuk-krallik/usta/' + u.id + '.webp")' : '';
      b.classList.toggle('us', !!res); if (i.style.backgroundImage !== res) i.style.backgroundImage = res;
    }
  });
  try { const sv = kzSv(); m.classList.toggle('icGece', !!(sv && sv.classList.contains('kkgeceV'))); } catch (e) { }
  try { if (typeof iceYaz === 'function') iceYaz(k, m); } catch (e) { }
}
// ekrana göre ölçek (resim ekranı kaplar) ve kaydırma sınırları
function icBoyut(odak) {
  const m = document.getElementById('icM'), k = _icAcik; if (!m || !k) return; const D0 = IC[k];
  const W = m.clientWidth || window.innerWidth, H = m.clientHeight || window.innerHeight;
  IC_P.s = Math.max(W / D0.w, H / D0.h); IC_P.W = W; IC_P.H = H;
  const sah = m.querySelector('.icSah'); sah.style.width = (D0.w * IC_P.s) + 'px'; sah.style.height = (D0.h * IC_P.s) + 'px';
  if (odak) { IC_P.ox = W / 2 - odak[0] * IC_P.s; IC_P.oy = H / 2 - odak[1] * IC_P.s; }
  icUygula();
}
function icSinirla() {
  const k = _icAcik; if (!k) return; const D0 = IC[k];
  IC_P.ox = Math.min(0, Math.max(IC_P.W - D0.w * IC_P.s, IC_P.ox)); IC_P.oy = Math.min(0, Math.max(IC_P.H - D0.h * IC_P.s, IC_P.oy));
}
function icUygula() {
  const m = document.getElementById('icM'), k = _icAcik; if (!m || !k) return; const D0 = IC[k];
  icSinirla();
  const ks = IC_P.kis, cx = IC_P.W / 2, cy = IC_P.H / 2;
  // parmaklar kısılırken sahne ortadan küçülür (lastik)
  const tx = IC_P.ox * ks + cx * (1 - ks), ty = IC_P.oy * ks + cy * (1 - ks);
  m.querySelector('.icSah').style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + ks.toFixed(4) + ')';
  m.querySelector('.icOk.sol').classList.toggle('on', IC_P.ox < -8);
  m.querySelector('.icOk.sag').classList.toggle('on', IC_P.ox > IC_P.W - D0.w * IC_P.s + 8);
}
function icOlaylar(m) {
  const sah = function () { return m.querySelector('.icSah'); };
  m.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#icGeri')) return;
    IC_P.p[e.pointerId] = [e.clientX, e.clientY];
    const ids = Object.keys(IC_P.p);
    if (ids.length === 2) { const a = IC_P.p[ids[0]], b = IC_P.p[ids[1]]; IC_P.d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; IC_P.drag = null; IC_P.yut = 1; }
    else if (ids.length === 1) IC_P.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: IC_P.ox, oy: IC_P.oy, on: false };
  });
  m.addEventListener('pointermove', function (e) {
    if (!IC_P.p[e.pointerId]) return; IC_P.p[e.pointerId] = [e.clientX, e.clientY];
    const ids = Object.keys(IC_P.p);
    if (ids.length >= 2 && IC_P.d0) {
      const a = IC_P.p[ids[0]], b = IC_P.p[ids[1]], r = Math.hypot(a[0] - b[0], a[1] - b[1]) / IC_P.d0;
      IC_P.kis = r < 1 ? Math.pow(r, .45) : 1; IC_P.kr = r; icUygula();
      const haz = r < .72;
      icKar(r < 1 ? Math.min(1, (1 - r) / .28) * .4 : 0);
      try { kzgIp(r < .97 ? (haz ? '🏰 ' + kkL('Bırak: şehre dön', 'Release: back to the city') : '🏰 ' + kkL('Şehre dönmek için biraz daha', 'A little more for the city')) : '', haz); } catch (x) { }
      e.preventDefault(); return;
    }
    const dr = IC_P.drag; if (!dr || dr.id !== e.pointerId) return;
    const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    if (!dr.on) { if (Math.hypot(dx, dy) < 6) return; dr.on = true; IC_P.yut = 1; try { m.setPointerCapture(e.pointerId); } catch (x) { } }
    IC_P.ox = dr.ox + dx; IC_P.oy = dr.oy + dy; icUygula(); e.preventDefault();
  });
  const bitir = function (e) {
    delete IC_P.p[e.pointerId];
    if (IC_P.d0 && Object.keys(IC_P.p).length < 2) {
      const r = IC_P.kr || 1; IC_P.d0 = 0; IC_P.kr = 1; IC_P.drag = null;
      try { kzgIp(''); } catch (x) { }
      if (r < .72) { icCik(); return; }
      const k0 = IC_P.kis; icKar(0);
      if (k0 < 1) kzgAnim(200, function (q) { IC_P.kis = k0 + (1 - k0) * q; icUygula(); }, function () { IC_P.kis = 1; icUygula(); });
    }
    if (IC_P.drag && IC_P.drag.id === e.pointerId) IC_P.drag = null;
    if (IC_P.yut) setTimeout(function () { if (!Object.keys(IC_P.p).length) IC_P.yut = 0; }, 60);
  };
  m.addEventListener('pointerup', bitir); m.addEventListener('pointercancel', bitir);
  m.addEventListener('click', function (e) {
    if (e.target.closest('#icGeri')) { icCik(); return; }
    if (IC_P.yut) { IC_P.yut = 0; return; }
    if (typeof iceTik === 'function' && iceTik(e)) { setTimeout(icYaz, 50); return; }
    const b = e.target.closest('.icN'); if (b) icNokta(b.dataset.n, b);
  });
  // masaüstü: teker uzaklaştırınca şehre, yatay teker/shift ile kaydırma
  let tek = { t: 0, s: 0 };
  m.addEventListener('wheel', function (e) {
    e.preventDefault();
    const yatay = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (yatay) { IC_P.ox -= (e.shiftKey ? e.deltaY : e.deltaX); icUygula(); return; }
    if (e.deltaY < 0) return;
    const t = performance.now(); if (t - tek.t > 450) tek.s = 0; tek.t = t; tek.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
    if (tek.s > 500) { tek.s = 0; icCik(); }
  }, { passive: false });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && _icAcik && !document.querySelector('#kkM:not(.hide),#bdM:not(.hide)')) icCik(); });
  window.addEventListener('resize', function () { if (_icAcik) icBoyut(); });
  window.addEventListener('popstate', function () { if (_icSonra) { const f = _icSonra; _icSonra = null; setTimeout(f, 0); return; } if (_icAcik && !_icMesgul && !(history.state && history.state.kkIc)) icCik(true); });
}

/* ---------- noktalar ---------- */
function icNokta(i, b) {
  const k = _icAcik; if (!k) return; const n = IC[k].n[+i]; if (!n) return;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  if (n.t === 'bina') { if (typeof binaDetayAc === 'function') binaDetayAc(k); }
  else if (n.t === 'harita' && typeof kkHaritaKilit === 'function' && kkHaritaKilit()) return; // 17.384: Köy çağında harita kapalı, odada kalınır
  else if (n.t === 'harita') icCik(false, function () { try { if (typeof mapAc === 'function') mapAc(); } catch (e) { } });
  else if (n.t === 'sekme') icCik(false, function () { const tb = document.querySelector('#tabs .tab[data-t="' + n.s + '"]') || document.querySelector('.tab[data-t="' + n.s + '"]'); if (tb && !tb.classList.contains('kkGizli')) tb.click(); else try { toast(kkL('Bu bölüm henüz açılmadı', 'This section is not open yet')); } catch (e) { } });
  else if (n.t === 'ferman') icFerman();
  else if (n.t === 'sandik') icHazine(b);
  else if (n.t === 'vergi') icVergi(b);
  else if (n.t === 'sim') { if (typeof simAc === 'function') simAc(); }
  else if (n.t === 'mcl') { try { if (mclAcik() && mclLv() >= 1) { const M = mcl(); let y = M.y.indexOf(null); if (y < 0 || y >= mclYuvaSay()) y = 0; mclSecAc(y); } else binaDetayAc(k); } catch (e) { } }
  else if (n.t === 'usta') { if (icUstaVar(k)) kahBinaPencere(k); }
  setTimeout(icYaz, 50);
}
function icFerman() {
  if (typeof ferHtml !== 'function' || typeof kkMAc !== 'function') return;
  const ciz = function () { kkMAc('📜 ' + kkL('Kraliyet fermanları', 'Royal edicts'), '<div class="icFer">' + ferHtml() + '</div>', function (e, b) { if (b && b.dataset.fer) { ferSec(b.dataset.fer); ciz(); icYaz(); } }); };
  ciz();
}
function icHaz() { if (!S.icm || typeof S.icm !== 'object') S.icm = { t: 0 }; return S.icm; }
function icHazKalan() { return Math.max(0, (icHaz().t || 0) - Date.now()); }
function icHazOdul() {
  const p = prod(S.lv), o = {};
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { o[r] = Math.max(30, Math.round(Math.max(0, p[r] || 0) * 60 * IC_HAZ_DK)); });
  return o;
}
// Vergi dairesi: paraların üstündeki nokta kasadaki altını toplar
function icVergi(b) {
  if (typeof hznTopla !== 'function') return;
  const g = Math.floor(hznGuncel()); hznTopla();
  if (b && g >= 1) {
    const sah = document.querySelector('#icM .icSah'), p = document.createElement('div');
    p.className = 'icPar'; p.style.left = b.style.left; p.style.top = b.style.top; p.textContent = '+' + fmt(g) + ' 🪙'; sah.appendChild(p);
    setTimeout(function () { p.remove(); }, 1500);
  }
  try { hznCiz(); } catch (e) { } icYaz();
}
function icHazine(b) {
  const kal = icHazKalan();
  if (kal > 0) return toast('🗝️ ' + kkL('Hazine sandığı ' + tm(kal / 1000) + ' sonra yeniden dolar', 'The treasury chest refills in ' + tm(kal / 1000)));
  const o = icHazOdul(), ad = [['w', '🪵'], ['s', '🪨'], ['f', '🍞'], ['a', '💧'], ['i', '⛓️']];
  ad.forEach(function (x) { S[x[0]] = (S[x[0]] || 0) + o[x[0]]; });
  icHaz().t = Date.now() + IC_HAZ_SA * 3600e3;
  const metin = ad.map(function (x) { return x[1] + ' +' + fmt(o[x[0]]); }).join(' ');
  toast('🎁 ' + kkL('Hazine sandığı: ', 'Treasury chest: ') + metin);
  try { sfx('coin'); } catch (e) { }
  try { kkOlay('🎁 ' + kkL('Taht salonunda hazine sandığı açıldı', 'Opened the treasury chest in the throne hall')); } catch (e) { }
  if (b) {
    const sah = document.querySelector('#icM .icSah'), p = document.createElement('div');
    p.className = 'icPar'; p.style.left = b.style.left; p.style.top = b.style.top; p.textContent = '+' + fmt(o.w) + ' 🪵'; sah.appendChild(p);
    setTimeout(function () { p.remove(); }, 1500);
  }
  save(); render(); icYaz();
}

/* ---------- giriş / çıkış ---------- */
let _icTik = 0, _icSonra = null;
function icGir(k) {
  if (_icMesgul || _icAcik || !icVar(k)) return; _icMesgul = true;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  try { if (typeof kkPopKapat === 'function') kkPopKapat(); } catch (e) { }
  const D0 = IC[k], im = new Image(); im.decoding = 'async'; im.src = D0.r;
  const sv = kzSv(), Y = icYer(k) || [500, 200, 80], W = Y[2], bx = Y[0], by = Y[1] - W * .25;
  const z0 = KZ.z, x0 = KZ.cx, y0 = KZ.cy, k0 = parseFloat(icKarEl().style.opacity) || 0, az = icAzHareket();
  const ac = function () {
    KZ.yay = false; KZ.z = KZ_MAX; KZ.ilk = false; KZ.cx = bx; KZ.cy = by; try { kzUygula(); } catch (e) { }
    _icAcik = k; icCiz(k); const m = document.getElementById('icM');
    m.classList.remove('hide'); document.documentElement.classList.add('icAcik');
    if (sv) { sv.classList.add('icAc'); try { sv.pauseAnimations(); } catch (e) { } }
    IC_P.kis = 1; IC_P.p = {}; IC_P.d0 = 0; icBoyut(D0.bak);
    try { if (!(history.state && history.state.kkIc)) history.pushState({ kkIc: 1 }, ''); } catch (e) { }
    clearInterval(_icTik); _icTik = setInterval(icYaz, 1000);
    const sah = m.querySelector('.icSah');
    const bitti = function () {
      sah.style.opacity = ''; icKar(0); if (sv) sv.classList.add('icGiz'); _icMesgul = false;
      try { if (typeof iceAcildi === 'function') iceAcildi(k); } catch (e) { }
      try { if (!localStorage.getItem('kkIcIp')) { localStorage.setItem('kkIcIp', '1'); toast(kkL('Parlayan yerlere dokun. Çıkmak için parmaklarını kıs ya da Geri’ye bas.', 'Tap the glowing spots. Pinch or press Back to leave.')); } } catch (e) { }
    };
    if (az) { bitti(); return; }
    kzgAnim(420, function (q) { IC_P.kis = 1.15 - .15 * q; icUygula(); icKar(1 - q); }, function () { IC_P.kis = 1; icUygula(); bitti(); });
  };
  if (az) { icKar(1); ac(); return; }
  KZ.yay = true;
  kzgAnim(300, function (q) {
    KZ.z = z0 + (KZ_MAX * 1.6 - z0) * q; KZ.cx = x0 + (bx - x0) * q; KZ.cy = y0 + (by - y0) * q; try { kzUygula(); } catch (e) { }
    icKar(k0 + (1 - k0) * q);
  }, function () { if (im.complete) ac(); else { let b = false; const go = function () { if (!b) { b = true; ac(); } }; im.onload = go; im.onerror = go; setTimeout(go, 1500); } });
}
function icCik(geriden, son) {
  const k = _icAcik; if (!k || (_icMesgul && !geriden)) return; _icMesgul = true;
  // 17.237: geri adımı eşzamansız gelir; sonra açılacak katman (harita) o adıma kadar bekler, yoksa geritus.js onu geri tuşu sanıp kapatıyordu
  let geri = false; if (!geriden && history.state && history.state.kkIc) { try { history.back(); geri = true; } catch (e) { } }
  const m = document.getElementById('icM'), sv = kzSv(), Y = icYer(k) || [500, 200, 80], W = Y[2], bx = Y[0], by = Y[1] - W * .25, az = icAzHareket() || !!son;
  const k0 = IC_P.kis || 1;
  const kapa = function () {
    clearInterval(_icTik); _icAcik = null; m.classList.add('hide'); try { if (typeof iceKapandi === 'function') iceKapandi(); } catch (e) { } document.documentElement.classList.remove('icAcik');
    if (sv) { sv.classList.remove('icAc', 'icGiz'); if (!sv.classList.contains('kkDur')) try { sv.unpauseAnimations(); } catch (e) { } }
    IC_P.kis = 1; KZ.ilk = false; KZ.z = KZ_MAX; KZ.cx = bx; KZ.cy = by; try { kzUygula(); } catch (e) { }
    if (son) { icKar(0); _icMesgul = false; const f = function () { try { son(); } catch (e) { } }; if (geri) { _icSonra = f; setTimeout(function () { if (_icSonra === f) { _icSonra = null; f(); } }, 450); } else f(); return; }
    if (az) { icKar(0); _icMesgul = false; return; }
    KZ.yay = true; const zh = Math.max(kzMin(), 2.6);
    kzgAnim(480, function (q) { KZ.z = KZ_MAX + (zh - KZ_MAX) * q; kzUygula(); icKar(1 - q); }, function () { KZ.yay = false; kzUygula(); icKar(0); _icMesgul = false; });
  };
  if (sv) sv.classList.remove('icGiz');
  if (az) { kapa(); return; }
  kzgAnim(240, function (q) { IC_P.kis = k0 + (.88 - k0) * q; icUygula(); icKar(q); }, kapa);
}
function icAcikMi() { return !!_icAcik; }

/* ---------- bina kartında "İçeri gir" ---------- */
(function () {
  const sar = function () {
    if (typeof kkPopYaz !== 'function' || kkPopYaz._ic) return;
    const o = kkPopYaz;
    kkPopYaz = function () {
      o.apply(this, arguments);
      const p = document.getElementById('kkPop'), k = kkPopK; if (!p || !k || !icVar(k)) return;
      if (p.querySelector('[data-pa=ic]')) return;
      const br = p.querySelector('.btns'); if (!br) return;
      const b = document.createElement('button'); b.className = 'sm g'; b.dataset.pa = 'ic'; b.textContent = '🚪 ' + kkL('İçeri gir', 'Go inside'); br.appendChild(b);
    };
    kkPopYaz._ic = 1;
  };
  sar(); setTimeout(sar, 0);
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('#kkPop [data-pa=ic]'); if (!b) return;
    e.stopImmediatePropagation(); const k = kkPopK; try { kkPopKapat(); } catch (x) { }
    try { if (KZ.tam) kzTam(false); } catch (x) { }
    if (k) icGir(k);
  }, true);
})();
