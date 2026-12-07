/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Köylüler ve Ev
   · Ev: her seviye köylü sınırını artırır (5 + 10 × Ev seviyesi; Ulu Tapınak da ekler).
   · Köylüler kendiliğinden doğar (mutluluk hızlandırır; yemek ya da su bitince durur) ya da Ana binada yemekle yetiştirilir.
   · Üretim binaları (Oduncu, Taş ocağı, Çiftlik, Kuyu, Demir madeni) seviye başına 2 işçi yeri açar;
     üretim, dolu işçi yeri oranındadır. Köylüler boş yerlere kendiliğinden dağılır; isteyen her binada elle ayarlar.
   · Köylü, askerin dörtte biri kadar yemek ve su tüketir.
   · Asker sınırı: her kışla kendi birliği için 10 + 15 × seviye (seferdeki, eğitimdeki ve yaralılar dahil).
   Ana betikten ÖNCE ya da SONRA yüklenebilir; yalnızca tanımlar içerir. kyInit ana betiğin sonunda çağrılır. */
const KY = { kcTaban: 5, kcSv: 10, yerSv: 2, dogum: 90, egitF: 25, egitSn: 12, yF: .005, yA: .00375, askTaban: 10, askSv: 15, bedava: 10 };
const KY_IS = { wood: 'w', stone: 's', farm: 'f', well: 'a', iron: 'i' };
const KY_IK = { wood: '🪵', stone: '🪨', farm: '🌾', well: '💧', iron: '⛏️' };
function ky() {
  if (!S.ky || typeof S.ky !== 'object') { if (S.lv && S.lv.ev == null) kyGoc(); else S.ky = { v: 5, el: {}, q: 0, e: 0 }; }
  if (!S.ky.el) S.ky.el = {}; return S.ky;
}
function kyLin(l) { return typeof kkLin === 'function' ? kkLin(l) : (l || 0); }
// köylü sınırı
function kyKapasite(L) { L = L || S.lv; return Math.round(KY.kcTaban + KY.kcSv * kyLin(L.ev || 0) + (typeof wonV === 'function' ? wonV('tapinak') : 0)); }
function kySayi() { return Math.floor(ky().v + 1e-9); }
// köylü kafileleri (haritadaki kaynak seferleri) — o sırada işte değiller
function kyKafilede() { let n = 0; (S.sefer || []).forEach(function (m) { if (m && m.ky) n += m.ky; }); return n; }
function kyCalisabilir() { return Math.max(0, kySayi() - kyKafilede()); }
function kyYer(k, L) { L = L || S.lv; return Math.round(KY.yerSv * kyLin(L[k] || 0)); }
function kyYerTop(L) { let n = 0; for (const k in KY_IS) n += kyYer(k, L); return n; }
// köylülerin binalara dağılımı: elle ayarlananlar önce, kalanlar boş yerlere eşit oranda
function kyDagit(L) {
  L = L || S.lv; const K = ky(), out = {}; let kalan = kyCalisabilir();
  const oto = [];
  for (const k in KY_IS) {
    const y = kyYer(k, L); out[k] = 0; if (!y) continue;
    const e = K.el[k];
    if (e != null) { const w = Math.max(0, Math.min(e, y, kalan)); out[k] = w; kalan -= w; } else oto.push(k);
  }
  const A = oto.reduce(function (a, k) { return a + kyYer(k, L); }, 0);
  if (A > 0 && kalan > 0) {
    if (kalan >= A) { oto.forEach(function (k) { out[k] = kyYer(k, L); }); }
    else {
      let ver = 0; const fr = [];
      oto.forEach(function (k) { const x = kalan * kyYer(k, L) / A, w = Math.floor(x); out[k] = w; ver += w; fr.push([x - w, k]); });
      fr.sort(function (a, b) { return b[0] - a[0]; });
      for (let i = 0; i < fr.length && ver < kalan; i++) { out[fr[i][1]]++; ver++; }
    }
  }
  return out;
}
function kyOran(k, L, D0) { const y = kyYer(k, L); if (!y) return 0; const d = D0 || kyDagit(L); return Math.min(1, (d[k] || 0) / y); }
function kyIstihdam(L) { const y = kyYerTop(L); if (!y) return 1; const d = kyDagit(L); let w = 0; for (const k in d) w += d[k]; return w / y; }
// üretimi işçilere bağla (bölge gelirleri köylüye bağlı değil)
function kyUret(p, L) {
  try {
    const d = kyDagit(L);
    for (const k in KY_IS) { const r = KY_IS[k], t = typeof tb === 'function' ? tb(r) : 0; p[r] = Math.max(0, (p[r] || 0) - t) * kyOran(k, L, d) + t; }
  } catch (e) { }
  return p;
}
// ilk 10 köylü kendi bahçesinden beslenir; fazlası askerin dörtte biri kadar yer ve içer
function kyTuketim() { const v = Math.max(0, kySayi() - KY.bedava); return { f: v * KY.yF, a: v * KY.yA }; }
// köylü yetiştirme bedeli (çağa göre artar, askerle aynı çarpan)
function kyBedel() { return Math.round(KY.egitF * (typeof kkAskBedel === 'function' ? kkAskBedel() : 1)); }
function kyDogumSn() { let h = 50; try { h = happy(); } catch (e) { } return KY.dogum / (.5 + h / 100); }
// zaman ilerlerken (advance): doğum ve Ana binadaki yetiştirme sırası
function kyTick(dt, nt) {
  const K = ky(), cp = kyKapasite();
  if (K.v < cp && (S.f || 0) > .5 && (S.a || 0) > .5) K.v = Math.min(cp, K.v + dt / kyDogumSn());
  while (K.q > 0 && K.e && K.e <= nt) {
    if (kySayi() + 1 > cp) { K.e = nt + 1000; break; }
    K.v = Math.floor(K.v) + 1; K.q--; K.e = K.q > 0 ? K.e + KY.egitSn * 1000 : 0;
  }
}
function kyEgit(n) {
  const K = ky(), cp = kyKapasite(), bos = cp - kySayi() - (K.q || 0);
  n = Math.min(n, bos); if (n <= 0) return toast(kkL('Evlerde yer yok: Ev’i yükselt', 'No room in the houses: upgrade the House'));
  const b = kyBedel(); n = Math.min(n, Math.floor((S.f || 0) / b)); if (n <= 0) return toast(kkL('Yemek yetmiyor', 'Not enough food'));
  S.f -= b * n; if (!(K.q > 0)) K.e = Date.now() + KY.egitSn * 1000; K.q = (K.q || 0) + n;
  try { sfx('tap'); } catch (e) { } save(); render();
}
function kyEl(k, d) {
  const K = ky(), y = kyYer(k); if (!y) return;
  if (d === 'oto') { delete K.el[k]; }
  else { const D0 = kyDagit(); let w = K.el[k] != null ? K.el[k] : D0[k] || 0; w = Math.max(0, Math.min(y, w + d)); K.el[k] = w; }
  save(); render();
}
/* ===== asker sınırı: kışla başına ===== */
function kyAskCap(k, L) { L = L || S.lv; const l = L[k] || 0; return l > 0 ? Math.round(KY.askTaban + KY.askSv * kyLin(l)) : 0; }
function kyAskSay(k) {
  let n = (S.ar && S.ar[k]) || 0;
  if (S.tr && S.tr[k]) n += S.tr[k].n || 0;
  (S.sefer || []).forEach(function (m) { if (m && m.A) n += m.A[k] || 0; });
  if (S.revir) n += Math.floor(S.revir[k] || 0);
  return n;
}
function kyAskBos(k) { return U[k] ? Math.max(0, kyAskCap(k) - kyAskSay(k)) : Infinity; }
/* ===== köylü kafileleri: haritadaki kaynak alanlarına askerler değil köylüler gider ===== */
const KY_KAF = 4; // bir köylü, taşıma ve toplamada 4 asker kadar iş görür
function kyKafileMin(lv) { return 2 + 2 * Math.max(1, lv || 1); }
function kyKafileTasi(lv) { return (typeof resTasi === 'function' ? resTasi(lv) : 12) * KY_KAF; }
// gönderilecek köylü: hepsini taşımaya yetecek kadar (en az alt sınır), elindekinden fazla değil
function kyKafileSayi(o) { const gerek = Math.max(kyKafileMin(o.lv), Math.ceil((o.amt || 0) / kyKafileTasi(o.lv))); return Math.min(kyCalisabilir(), gerek); }
function kyKafileKart(o) {
  const mn = kyKafileMin(o.lv), n = kyKafileSayi(o), cv = kyKafileTasi(o.lv), take = Math.min(o.amt, Math.floor(n * cv)), rate = (typeof RESRATE !== 'undefined' && RESRATE[o.r]) || .3, wk = n > 0 ? Math.max(10, take / (n * KY_KAF * rate)) : 0;
  const az = n < mn, rn = typeof RNN !== 'undefined' ? RNN[o.r] : '';
  let body = kkL('Kalan: ', 'Left: ') + '<b>' + fmt(o.amt) + '</b> ' + rn + '.<br>🐫 ' + kkL('Köylü kafilesi gider: en az <b>' + mn + '</b> köylü; her köylü ' + Math.round(cv) + ' birim taşır.', 'A villager caravan goes: at least <b>' + mn + '</b> villagers; each carries ' + Math.round(cv) + '.');
  if (!az) body += '<br>' + kkL('Gidecek <b>' + n + '</b> köylü <b>' + fmt(take) + '</b> ' + rn + ' getirir · toplama ' + tm(wk) + '. Yoldayken işlerinden ayrılırlar (üretim geçici düşer).', '<b>' + n + '</b> villagers will bring <b>' + fmt(take) + '</b> · gathering ' + tm(wk) + '. They leave their jobs while away (production dips for a while).');
  else body += ' <span class="lack">(' + kkL('elinde ' + kyCalisabilir(), 'you have ' + kyCalisabilir()) + ')</span>';
  return { body: body, az: az, why: kkL('Bu alan için en az ' + mn + ' köylü gerekli. Ev’i yükselt ya da kafilelerin dönmesini bekle.', 'This site needs at least ' + mn + ' villagers. Upgrade the House or wait for caravans to return.') };
}
function kyKafileGonder(o) {
  if (!Array.isArray(S.sefer)) S.sefer = [];
  if (S.sefer.length >= sefMax()) return toast(kkL('Aynı anda en fazla ' + sefMax() + ' sefer', 'At most ' + sefMax() + ' marches at once'));
  if (S.sefer.some(function (m) { return m.kind === 'obj' && m.target === o.id && m.ph !== 'back'; })) return toast(kkL('Bu alana zaten kafile var', 'A caravan is already on this site'));
  const n = kyKafileSayi(o); if (n < kyKafileMin(o.lv)) return toast(kkL('Bu alan için en az ' + kyKafileMin(o.lv) + ' köylü gerekli', 'This site needs at least ' + kyKafileMin(o.lv) + ' villagers'));
  const p = seferPos('obj', o.id), dur = Math.round(Math.max(12, Math.hypot(p[0] - WC, p[1] - WC) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000, now = Date.now();
  S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'obj', target: o.id, res: true, ky: n, A: {}, A0: {}, tekrar: !!S.kkTekrar, x: p[0], y: p[1], t0: now, t1: now + dur, ph: 'go' });
  toast('🐫 ' + kkL('Kafile yola çıktı: ' + n + ' köylü · varış ', 'Caravan set off: ' + n + ' villagers · arrives in ') + tm(dur / 1000)); try { sfx('tap'); } catch (e) { } save(); render();
}
/* ===== yükseltme metni (Ev) ===== */
function kyEvMetin(l) { const L2 = Object.assign({}, S.lv, { ev: l + 1 }); return kkL('Köylü sınırı ', 'Villager cap ') + fmt(kyKapasite(S.lv)) + ' → ' + fmt(kyKapasite(L2)); }
function kyYerMetin(k, l) { const L2 = Object.assign({}, S.lv); L2[k] = l + 1; return ' · 👷 ' + kkL('işçi yeri ', 'jobs ') + kyYer(k, S.lv) + ' → ' + kyYer(k, L2); }
/* ===== Binalar sekmesindeki Köylüler kartı ===== */
function kyHtml() {
  const K = ky(), v = kySayi(), cp = kyKapasite(), d = kyDagit(), yt = kyYerTop(), kf = kyKafilede();
  let cal = 0; for (const k in d) cal += d[k];
  const bos = Math.max(0, v - kf - cal), eksik = Math.max(0, yt - cal);
  const dsn = kyDogumSn(), dur = !((S.f || 0) > .5 && (S.a || 0) > .5);
  let h = '<div class="top"><h3>👨‍🌾 ' + kkL('Köylüler', 'Villagers') + ' ' + (typeof bilgiDugme === 'function' ? bilgiDugme('koylu') : '') + '</h3><span class="lv">' + fmt(v) + ' / ' + fmt(cp) + '</span></div>';
  h += '<p class="eff kys">' + kkL('Çalışan ', 'Working ') + '<b>' + fmt(cal) + '</b> / ' + fmt(yt) + kkL(' işçi yeri', ' jobs') +
    (bos ? ' · ' + kkL('boşta ', 'idle ') + fmt(bos) : '') + (kf ? ' · 🐫 ' + kkL('kafilede ', 'on caravans ') + fmt(kf) : '') +
    (eksik ? ' · <span class="lack">' + fmt(eksik) + kkL(' yer boş', ' jobs empty') + '</span>' : '') + '</p>';
  h += '<p class="eff kys">' + (v >= cp ? '🏠 ' + kkL('Evler dolu: köylü sayısını artırmak için Ev’i yükselt.', 'Houses are full: upgrade the House to grow your villagers.')
    : dur ? '<span class="lack">' + kkL('Yemek ya da su bitti: doğum durdu.', 'Food or water ran out: births stopped.') + '</span>'
      : '👶 ' + kkL('Doğum: yaklaşık her ', 'Births: about every ') + (typeof tm === 'function' ? tm(dsn) : Math.round(dsn) + ' sn') + kkL(' bir köylü (mutluluk hızlandırır)', ' (happiness speeds it up)')) + '</p>';
  // yetiştirme
  const b = kyBedel(), yer = Math.max(0, cp - v - (K.q || 0)), dolMax = Math.min(yer, Math.floor((S.f || 0) / b));
  h += '<div class="kyeg"><span>🏰 ' + kkL('Ana binada yetiştir', 'Train at the Town hall') + ' <small>(' + b + ' <i class="ic f"></i> · ' + KY.egitSn + kkL(' sn', ' s') + ')</small></span><span class="btns">' +
    '<button class="sm" data-kye="1"' + (yer >= 1 && S.f >= b ? '' : ' disabled') + '>+1</button>' +
    '<button class="sm" data-kye="5"' + (yer >= 1 && S.f >= b ? '' : ' disabled') + '>+5</button>' +
    '<button class="sm" data-kye="' + Math.max(1, dolMax) + '"' + (dolMax >= 1 ? '' : ' disabled') + '>' + kkL('Doldur', 'Fill') + (dolMax > 0 ? ' ×' + dolMax : '') + '</button></span></div>';
  if (K.q > 0) { const kal = Math.max(0, (K.e - Date.now()) / 1000) + (K.q - 1) * KY.egitSn; h += '<p class="eff kys">⏳ ' + kkL('Yetişiyor: ', 'Training: ') + fmt(K.q) + ' · ' + (typeof tm === 'function' ? tm(kal) : Math.round(kal) + ' sn') + '</p>'; }
  // işçi dağılımı
  const rows = Object.keys(KY_IS).filter(function (k) { return (S.lv[k] || 0) > 0; }).map(function (k) {
    const y = kyYer(k), w = d[k] || 0, el = K.el[k] != null, o = y ? w / y : 0;
    return '<div class="kyr"><span class="kyad">' + KY_IK[k] + ' ' + kkEsc(kkT(D[k].n)) + '</span><span class="kyb"><i style="width:' + Math.round(o * 100) + '%"' + (o < 1 ? ' class="az"' : '') + '></i></span><b>' + w + '/' + y + '</b>' +
      '<span class="btns"><button class="mini" data-kyk="' + k + '" data-kyd="-1" aria-label="−">−</button><button class="mini" data-kyk="' + k + '" data-kyd="1" aria-label="+">+</button><button class="mini' + (el ? '' : ' on') + '" data-kyk="' + k + '" data-kyd="oto">' + kkL('Oto', 'Auto') + '</button></span></div>';
  }).join('');
  h += '<div class="kyl">' + rows + '</div><p class="eff kys" style="font-size:12px">' + kkL('“Oto” açıkken köylüler boş yerlere kendiliğinden dağılır. + / − ile bir binaya sabit sayı verirsin.', 'With “Auto” on, villagers spread to empty jobs by themselves. Use + / − to fix a number for a building.') + '</p>';
  return h;
}
// nüfus kartına dokununca açılan ayrıntı
function kyNufHtml() {
  const L = S.lv, v = kySayi(), cp = kyKapasite(), tap = typeof wonV === 'function' ? wonV('tapinak') : 0, d = kyDagit(), t = kyTuketim();
  let h = '<div class="kdust"><span style="font-size:26px">👨‍🌾</span><b>' + fmt(v) + '</b><small>/ ' + fmt(cp) + kkL(' köylü', ' villagers') + '</small></div>';
  h += '<h4>' + kkL('Köylü sınırı', 'Villager cap') + '</h4>' + kdSatir(kkL('Temel', 'Base'), String(KY.kcTaban));
  h += kdSatir('🏠 ' + kkL('Ev Sv ' + (L.ev || 0) + ' × ' + KY.kcSv, 'House Lv ' + (L.ev || 0) + ' × ' + KY.kcSv), '+' + fmt(Math.round(KY.kcSv * kyLin(L.ev || 0))), 'alt');
  if (tap) h += kdSatir('🛕 ' + kkL('Ulu Tapınak', 'Grand Temple'), '+' + fmt(tap), 'alt');
  h += kdSatir(kkL('Sınır', 'Cap'), fmt(cp), 'top');
  h += '<h4>' + kkL('İşte', 'At work') + '</h4>';
  Object.keys(KY_IS).forEach(function (k) { const y = kyYer(k); if (y) h += kdSatir(KY_IK[k] + ' ' + kkT(D[k].n), '<span class="' + ((d[k] || 0) < y ? 'eks' : 'art') + '">' + (d[k] || 0) + ' / ' + y + '</span>', 'alt'); });
  h += kdSatir(kkL('Tüketim', 'Upkeep') + ' <small>(' + kkL('ilk ' + KY.bedava + ' köylü bedava', 'first ' + KY.bedava + ' free') + ')</small>', '−' + fmtR(t.f) + ' <i class="ic f"></i> · −' + fmtR(t.a) + ' <i class="ic a"></i> /' + kkL('sn', 's'), 'top');
  h += '<h4>' + kkL('Ordu (kışla sınırları)', 'Army (barracks caps)') + '</h4>';
  let var_ = false; Object.keys(U).forEach(function (k) { const c = kyAskCap(k); if (!c && !(S.ar[k] > 0)) return; var_ = true; const n = kyAskSay(k); h += kdSatir((typeof birimIk === 'function' ? birimIk(k) : '') + kkT(U[k].n), '<span class="' + (n >= c ? 'eks' : 'art') + '">' + fmt(n) + ' / ' + fmt(c) + '</span>', 'alt'); });
  if (!var_) h += '<p class="kdnot">' + kkL('Henüz kışlan yok.', 'No barracks yet.') + '</p>';
  h += '<p class="kdnot">' + kkL('Köylü sayısını Ev belirler; Ana binada yemekle de yetiştirebilirsin. Asker sınırını her birliğin kendi kışlası belirler (seferdeki, eğitimdeki ve yaralılar dahil).', 'The House sets how many villagers you can have; you can also train them at the Town hall with food. Each unit’s own barracks sets its cap (marching, training and wounded included).') + '</p>';
  return h;
}
function kyRender() {
  const el = $('kyKart'); if (!el) return;
  const h = kyHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function kyGoc() {
  // eski kayıt (Ev yok): mevcut üretimi aksatmayacak kadar ev ve köylü verilir
  const y = kyYerTop(S.lv); let ev = 1; while (KY.kcTaban + KY.kcSv * kyLin(ev) < y && ev < 200) ev++;
  S.lv.ev = Math.max(S.lv.ev || 0, ev); S.ky = { v: kyKapasite(S.lv), el: {}, q: 0, e: 0 };
}
function kyInit() {
  try { ky(); } catch (e) { }
  const list = $('list');
  if (list && !$('kyKart')) {
    const c = document.createElement('article'); c.className = 'card'; c.id = 'kyKart'; list.parentNode.insertBefore(c, list);
    c.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.kye) kyEgit(+b.dataset.kye);
      else if (b.dataset.kyk) kyEl(b.dataset.kyk, b.dataset.kyd === 'oto' ? 'oto' : +b.dataset.kyd);
    });
  }
  const st = document.createElement('style');
  st.textContent = '#kyKart .kys{margin:4px 0 0}#kyKart .kyeg{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--gold,#C9A145) 8%,transparent)}#kyKart .kyeg small{color:var(--mute)}' +
    '#kyKart .kyl{display:flex;flex-direction:column;gap:6px;margin:10px 0 0}#kyKart .kyr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(30px,.7fr) auto auto;align-items:center;gap:8px}#kyKart .kyad{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}' +
    '#kyKart .kyb{height:8px;border-radius:99px;background:color-mix(in srgb,var(--ink) 10%,transparent);overflow:hidden}#kyKart .kyb i{display:block;height:100%;background:var(--acc,#6b8f3a);border-radius:99px}#kyKart .kyb i.az{background:var(--lack,#b5473a)}#kyKart .kyr b{font-variant-numeric:tabular-nums;min-width:44px;text-align:right}#kyKart .kyr .btns{gap:4px}#kyKart .kyr .mini{min-width:30px;padding:2px 6px}#kyKart .kyr .mini.on{background:var(--acc,#6b8f3a);color:#fff}';
  document.head.appendChild(st);
}
