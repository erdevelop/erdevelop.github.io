/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Binek yarışı (17.15)
   Lord sekmesinde Binekler kartının altında "Binek yarışı". En az bir binek evcilleştirilince açılır.
   · Günde 3 yarış. Yarışacak hayvanı seçersin; hız = hayvanın temel hızı + 0,8 × seviye + şans.
     İstersen yarıştan önce yemle besleyip (+2 hız) yarışırsın.
   · 5 rakip, senin hayvanına yakın güçte. Sıra puanı: 1. 5, 2. 3, 3. 2, 4. 1. Her yarışta altın (sıraya göre).
   · Haftalık puan: hafta bitince puan / 5 kadar 💎 (en çok 20) ve 15 puandan sonra "Altın nal" kupası postayla gelir.
   Durum: S.byr2 = { k: hafta, p: puan, g: {d, n}, son: [sonuç] }. Yalnızca tanımlar; byrsInit icerikInit içinden çağrılır. */

const BYRS_HIZ = { at: 10, kurt: 9.5, ayi: 7.5, kartal: 10.5, mamut: 6.5 };
const BYRS_RAKIP = [['Rüzgâr', 'Gale', '🐎'], ['Yıldırım', 'Thunder', '🐎'], ['Gölge', 'Shadow', '🐺'], ['Boz Kaya', 'Greystone', '🐻'], ['Kar Tanesi', 'Snowflake', '🦌'], ['Kızıl Yele', 'Red Mane', '🐎'], ['Demir Toynak', 'Iron Hoof', '🐗'], ['Fırtına', 'Storm', '🦅']];
const BYRS_GUN = 3, BYRS_PUAN = [5, 3, 2, 1, 0, 0];
function byrs() {
  const k = typeof etkHafta === 'function' ? etkHafta() : 0;
  if (!S.byr2 || typeof S.byr2 !== 'object') S.byr2 = { k: k, p: 0 };
  const B = S.byr2;
  if (B.k !== k) {
    if (B.p > 0) { const mc = Math.min(20, Math.floor(B.p / 5)); try { if (mc && typeof mcVer === 'function') mcVer(mc, kkL('Binek yarışı', 'Mount race'), true); postaEkle('krallik', '🏇 ' + kkL('Yarış haftası bitti', 'Race week over'), kkL('Bu hafta ' + B.p + ' yarış puanı topladın' + (mc ? ': 💎 ' + mc : '.') + (B.p >= 15 ? ' Altın nal kupası senin!' : ''), 'You scored ' + B.p + ' race points this week' + (mc ? ': 💎 ' + mc : '.') + (B.p >= 15 ? ' The Golden Horseshoe is yours!' : '')), { ik: '🏇' }); } catch (e) { } if (B.p >= 15) S.nal = (S.nal || 0) + 1; }
    S.byr2 = { k: k, p: 0 };
  }
  const d = new Date().toDateString(); if (!S.byr2.g || S.byr2.g.d !== d) S.byr2.g = { d: d, n: 0 };
  return S.byr2;
}
function byrsHayvan() { try { const H = bnk().h || {}; return Object.keys(BNK).filter(function (id) { return H[id] > 0; }); } catch (e) { return []; } }
function byrsHiz(id) { const lv = (bnk().h || {})[id] || 1; return (BYRS_HIZ[id] || 8) + .8 * lv; }
function byrsYemBedel() { return typeof kkOdul === 'function' ? kkOdul('f', 200, 8) : 200; }
var byrsSec = null, byrsYem = false, _byrsAnim = false;
function byrsKos() {
  const B = byrs(), L = byrsHayvan(); if (!L.length || _byrsAnim) return;
  if (B.g.n >= BYRS_GUN) return toast(kkL('Bugünkü 3 yarışını koştun', 'You ran today’s 3 races'));
  const id = L.indexOf(byrsSec) >= 0 ? byrsSec : (bnk().b && L.indexOf(bnk().b) >= 0 ? bnk().b : L[0]);
  let hz = byrsHiz(id);
  if (byrsYem) { const c = byrsYemBedel(); if ((S.f || 0) < c) return toast(kkL('Yem için yemek yetmiyor', 'Not enough food for feed')); S.f -= c; hz += 2; }
  const R = [{ ben: 1, ad: kkL(BNK[id].n[0], BNK[id].n[1]), i: BNK[id].i, v: hz * (.85 + Math.random() * .3) }];
  const ofs = Math.floor(Math.random() * BYRS_RAKIP.length);
  for (let j = 0; j < 5; j++) { const r = BYRS_RAKIP[(ofs + j) % BYRS_RAKIP.length], base = byrsHiz(id) + (j - 2) * .9 + 1; R.push({ ad: kkL(r[0], r[1]), i: r[2], v: base * (.85 + Math.random() * .3) }); }
  const sira = R.slice().sort(function (a, b) { return b.v - a.v; }), yer = sira.findIndex(function (x) { return x.ben; });
  const p = BYRS_PUAN[yer] || 0, g = Math.round((typeof kkOdul === 'function' ? kkOdul('g', 60, 4) : 60) * [3, 2, 1.5, 1, .6, .4][yer]);
  B.g.n++; B.p += p; if (yer === 0) S.st.byrs1 = (S.st.byrs1 || 0) + 1; S.g = (S.g || 0) + g; S.st.g = (S.st.g || 0) + g;
  B.son = { R: R, yer: yer, p: p, g: g, t: Date.now() }; byrsYem = false;
  save(); render(); byrsCiz(true); byrsAnim();
}
function byrsAnim() {
  const B = S.byr2, el = $('byrsv'); if (!B || !B.son || !el) return; const pist = el.querySelector('.byrsp'); if (!pist) return;
  _byrsAnim = true;
  const mx = Math.max.apply(null, B.son.R.map(function (x) { return x.v; }));
  pist.querySelectorAll('.byrsl i').forEach(function (s, j) { s.style.transition = 'none'; s.style.left = '0%'; }); pist.querySelectorAll('.byrsl span b').forEach(function (b) { b.style.visibility = 'hidden'; });
  void pist.offsetWidth;
  pist.querySelectorAll('.byrsl i').forEach(function (s, j) { const v = B.son.R[j].v, sure = 3.2 * mx / v; s.style.transition = 'left ' + sure.toFixed(2) + 's cubic-bezier(.3,.1,.5,1)'; s.style.left = '86%'; });
  setTimeout(function () { _byrsAnim = false; const y = B.son.yer; toast('🏇 ' + kkL((y + 1) + '. oldun · +' + B.son.p + ' puan · +' + fmt(B.son.g) + ' altın', 'Finished ' + (y + 1) + kkL('', ['st', 'nd', 'rd'][y] || 'th') + ' · +' + B.son.p + ' points · +' + fmt(B.son.g) + ' gold')); el._h = ''; byrsCiz(true); }, 3400 * mx / Math.min.apply(null, B.son.R.map(function (x) { return x.v; })));
}
function byrsHtml(anim) {
  const L = byrsHayvan();
  let h = '<div class="top"><h3>' + kartIk('binekyaris', '🏇') + ' ' + kkL('Binek yarışı', 'Mount race') + '</h3>';
  if (!L.length) return h + '</div><p class="eff" style="margin:0">' + kkL('Bir binek evcilleştirince açılır: her gün 3 yarış, haftalık puanla mücevher.', 'Opens once you tame a mount: 3 races a day, gems for weekly points.') + '</p>';
  const B = byrs(), hak = Math.max(0, BYRS_GUN - B.g.n), id = L.indexOf(byrsSec) >= 0 ? byrsSec : (bnk().b && L.indexOf(bnk().b) >= 0 ? bnk().b : L[0]);
  h += '<span class="lv">' + kkL('Hafta: ', 'Week: ') + B.p + kkL(' puan', ' pts') + (S.nal ? ' · 🥇×' + S.nal : '') + '</span></div>';
  if (B.son && (anim || Date.now() - B.son.t < 6e4)) {
    const sira = B.son.R.slice().sort(function (a, b) { return b.v - a.v; });
    h += '<div class="byrsp">' + B.son.R.map(function (x) { const yer = sira.indexOf(x) + 1; return '<div class="byrsl' + (x.ben ? ' ben' : '') + '"><span>' + (anim ? '' : '<b>' + yer + '.</b> ') + kkEsc(x.ad) + '</span><div class="byrst"><i style="left:' + (anim ? 0 : 86) + '%">' + x.i + '</i></div></div>'; }).join('') + '</div>';
  }
  if (L.length > 1) h += '<div class="byrsh">' + L.map(function (x) { return '<button class="sm' + (x === id ? '' : ' g') + '" data-bys="' + x + '">' + BNK[x].i + ' ' + byrsHiz(x).toFixed(1) + '</button>'; }).join('') + '</div>';
  h += '<p class="eff" style="margin:4px 0 6px"><small>' + BNK[id].i + ' ' + kkL(BNK[id].n[0], BNK[id].n[1]) + kkL(' · hız ', ' · speed ') + byrsHiz(id).toFixed(1) + kkL(' · 1. 5 puan, 2. 3, 3. 2, 4. 1 · hafta sonunda her 5 puana 💎 1', ' · 1st 5 pts, 2nd 3, 3rd 2, 4th 1 · 💎 1 per 5 points at week end') + '</small></p>';
  h += '<div class="foot" style="gap:6px;align-items:center"><label class="byrsy"><input type="checkbox" data-byy="1"' + (byrsYem ? ' checked' : '') + '> ' + kkL('Yem ver (+2 hız) · ', 'Feed (+2 speed) · ') + '<i class="ic f"></i> ' + fmt(byrsYemBedel()) + '</label><button class="sm" data-byk="1"' + (hak < 1 ? ' disabled data-kilit="' + kkEsc(kkL('Bugünkü ' + BYRS_GUN + ' yarış bitti; yarın yenilenir', 'Today\'s ' + BYRS_GUN + ' races are done; they reset tomorrow')) + '"' : '') + '>🏁 ' + kkL('Koş', 'Race') + ' (' + hak + '/' + BYRS_GUN + ')</button></div>';
  return h;
}
function byrsCiz(zorla, anim) {
  const el = $('byrsv'); if (!el || _byrsAnim) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('byrsv', byrsHtml(anim), true);
}
function byrsInit() {
  const st = document.createElement('style');
  st.textContent = '#byrsv .byrsp{display:grid;gap:3px;margin:4px 0 8px;padding:6px;border-radius:10px;background:#8a6a3e18}#byrsv .byrsl{display:flex;align-items:center;height:24px;border-bottom:1px dashed var(--line)}#byrsv .byrst{position:relative;flex:1;height:100%;background:linear-gradient(90deg,transparent 93%,#c9a22766 93%,#c9a22766 95%,transparent 95%)}#byrsv .byrsl i{position:absolute;top:1px;font-style:normal;font-size:18px;transform:scaleX(-1)}#byrsv .byrsl span{width:32%;font-size:11.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#byrsv .byrsl.ben span{color:var(--ink);font-weight:700}#byrsv .byrsh{display:flex;gap:5px;flex-wrap:wrap}#byrsv .byrsy{font-size:12.5px;display:flex;align-items:center;gap:4px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('byrsv', function () { return $('bnv'); }, function (y, a) { y.after(a); }, function (b) {
      if (b.dataset.bys) { byrsSec = b.dataset.bys; byrsCiz(true); }
      else if (b.dataset.byk) { byrsKos(); }
    }, byrsCiz, 0);
  }, 1100);
  document.addEventListener('change', function (e) { const t = e.target; if (t && t.dataset && t.dataset.byy && t.closest('#byrsv')) byrsYem = t.checked; });
  setInterval(function () { try { byrsCiz(false); } catch (e) { } }, 6000);
}
