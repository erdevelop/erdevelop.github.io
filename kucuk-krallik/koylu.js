/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Köylüler ve Ev
   · Ev: her seviye köylü sınırını artırır (5 + 10 × Ev seviyesi; Ulu Tapınak da ekler).
   · Köylüler kendiliğinden doğar (mutluluk hızlandırır; yemek ya da su bitince durur) ya da Ana binada yemekle yetiştirilir.
   · Üretim binaları (Oduncu, Taş ocağı, Çiftlik, Kuyu, Demir madeni) seviye başına 2 işçi yeri açar;
     üretim, dolu işçi yeri oranındadır. Köylüler boş yerlere kendiliğinden dağılır; isteyen her binada elle ayarlar.
   · Köylü, askerin dörtte biri kadar yemek ve su tüketir.
   · Asker sınırı: her kışla kendi birliği için 10 + 15 × seviye, Sv 20'den sonra her seviye ×1,10 (seferdeki, eğitimdeki ve yaralılar dahil).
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
// 17.259: köylü başına en az 6 saniyelik (0,1 dk) yemek üretimi (süsler gibi, Erdal seçti)
function kyBedel() { const b = Math.round(KY.egitF * (typeof kkAskBedel === 'function' ? kkAskBedel() : 1)); let u = 0; try { if (typeof kkOdulHiz === 'function') u = Math.round(kkOdulHiz('f') * 6); } catch (e) { } return Math.max(b, u); }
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
// 17.202: Sv 20'ye kadar 10 + 15 × Sv; sonrası her seviye ×1,07 (Erdal seçti: geç oyunda ordu üretimle birlikte büyüsün; Sv 50 ≈ 2.500)
// 17.259: ×1,07 → ×1,10 (Erdal: geç oyunda asker az; Sv 50 ≈ 5.400, Sv 80 ≈ 94.000)
const KY_ASK_KAT = 1.10, KK_YUM_ASK = 20;
function kyAskCap(k, L) { L = L || S.lv; const l = L[k] || 0; if (!(l > 0)) return 0; const t = (KY.askTaban + KY.askSv * Math.min(l, KK_YUM_ASK)) * (typeof KK_OLC !== 'undefined' ? KK_OLC : 1); /* 17.293: asker ×10 */ return Math.round(l > KK_YUM_ASK ? t * Math.pow(KY_ASK_KAT, l - KK_YUM_ASK) : t); }
function kyAskSay(k) {
  let n = (S.ar && S.ar[k]) || 0;
  if (S.tr && S.tr[k]) n += S.tr[k].n || 0;
  (S.sefer || []).forEach(function (m) { if (m && m.A) n += m.A[k] || 0; });
  if (S.revir) n += Math.floor(S.revir[k] || 0);
  return n;
}
function kyAskBos(k) { return U[k] ? Math.max(0, kyAskCap(k) - kyAskSay(k)) : Infinity; }
/* ===== köylü kafileleri: haritadaki kaynak alanlarına askerler değil köylüler gider ===== */
const KY_KAF = 40; // bir köylü, taşıma ve toplamada 40 asker kadar iş görür (17.293: asker ×10; önce 4)
function kyKafileMin(lv) { return 2 + 2 * Math.max(1, lv || 1); }
// 17.326: Sv 1–4 alanlarında köylü başı taşıma alana göre: en az köylü alanın üçte ikisini, bir buçuk katı hepsini taşır
function kyKafileTasi(lv, o) { if (o && o.v === 3 && o.max) return Math.max(1, o.max / (1.5 * kyKafileMin(o.lv))); return (typeof resTasi === 'function' ? resTasi(lv, o) : 12) * KY_KAF; }
// gönderilecek köylü: hepsini taşımaya yetecek kadar (en az alt sınır), elindekinden fazla değil
function kyKafileSayi(o) { const gerek = Math.max(kyKafileMin(o.lv), Math.ceil((o.amt || 0) / kyKafileTasi(o.lv, o))); return Math.min(kyCalisabilir(), gerek); }
function kyKafileKart(o) {
  const mn = kyKafileMin(o.lv), n = kyKafileSayi(o), cv = kyKafileTasi(o.lv, o), take = Math.min(o.amt, Math.floor(n * cv)), wk = n > 0 ? (typeof resSure === 'function' ? resSure(o, take) : 60) : 0;
  const az = n < mn, rn = typeof RNN !== 'undefined' ? RNN[o.r] : '';
  let body = kkL('Kalan: ', 'Left: ') + '<b>' + fmt(o.amt) + '</b> ' + rn + '.<br>🐫 ' + kkL('Köylü kafilesi gider: en az <b>' + mn + '</b> köylü; her köylü ' + fmt(Math.round(cv)) + ' birim taşır.', 'A villager caravan goes: at least <b>' + mn + '</b> villagers; each carries ' + fmt(Math.round(cv)) + '.');
  if (!az) body += '<br>' + kkL('Gidecek <b>' + n + '</b> köylü <b>' + fmt(take) + '</b> ' + rn + ' getirir · toplama ' + tm(wk) + '. Yoldayken işlerinden ayrılırlar (üretim geçici düşer).', '<b>' + n + '</b> villagers will bring <b>' + fmt(take) + '</b> · gathering ' + tm(wk) + '. They leave their jobs while away (production dips for a while).');
  else body += ' <span class="lack">(' + kkL('elinde ' + kyCalisabilir(), 'you have ' + kyCalisabilir()) + ')</span>';
  return { body: body, az: az, why: kkL('Bu alan için en az ' + mn + ' köylü gerekli. Ev’i yükselt ya da kafilelerin dönmesini bekle.', 'This site needs at least ' + mn + ' villagers. Upgrade the House or wait for caravans to return.') };
}
function kyKafileGonder(o) {
  if (!Array.isArray(S.sefer)) S.sefer = [];
  if (sefYanSay() >= sefYanMax()) return toast(kkL('Aynı anda en fazla ' + sefYanMax() + ' yan iş (keşif, köylü kafilesi, kervan)', 'At most ' + sefYanMax() + ' side jobs at once (scouting, villager caravans, guild caravans)'));
  if (S.sefer.some(function (m) { return m.kind === 'obj' && m.target === o.id && m.ph !== 'back'; })) return toast(kkL('Bu alana zaten kafile var', 'A caravan is already on this site'));
  const n = kyKafileSayi(o); if (n < kyKafileMin(o.lv)) return toast(kkL('Bu alan için en az ' + kyKafileMin(o.lv) + ' köylü gerekli', 'This site needs at least ' + kyKafileMin(o.lv) + ' villagers'));
  const p = seferPos('obj', o.id), dur = Math.round(Math.max(12, Math.hypot(p[0] - KXY()[0], p[1] - KXY()[1]) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000, now = Date.now();
  S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'obj', target: o.id, res: true, ky: n, A: {}, A0: {}, tekrar: !!S.kkTekrar, x: p[0], y: p[1], t0: now, t1: now + dur, ph: 'go' });
  toast('🐫 ' + kkL('Kafile yola çıktı: ' + n + ' köylü · varış ', 'Caravan set off: ' + n + ' villagers · arrives in ') + tm(dur / 1000)); try { sfx('tap'); } catch (e) { } save(); render();
}
/* ===== yükseltme metni (Ev) ===== */
function kyEvMetin(l) { const L2 = Object.assign({}, S.lv, { ev: l + 1 }); return kkL('Köylü sınırı ', 'Villager cap ') + fmt(kyKapasite(S.lv)) + ' → ' + fmt(Math.round(kyKapasite(L2) * (typeof ustaCarp === 'function' ? ustaCarp('koylu') : 1))); } // 17.297: üstat payı sonraki seviyeye de katılır (önce 727 → 580 gibi düşüyor görünüyordu)
function kyYerMetin(k, l) { const L2 = Object.assign({}, S.lv); L2[k] = l + 1; return ' · 👷 ' + kkL('işçi yeri ', 'jobs ') + kyYer(k, S.lv) + ' → ' + kyYer(k, L2); }
/* ===== ana ekran: tek satırlık özet; ayrıntılar binaların pencerelerinde ===== */
function kyDurum() {
  const v = kySayi(), cp = kyKapasite(), d = kyDagit(), yt = kyYerTop(), kf = kyKafilede();
  let cal = 0; for (const k in d) cal += d[k];
  return { v: v, cp: cp, d: d, yt: yt, kf: kf, cal: cal, bos: Math.max(0, v - kf - cal), eksik: Math.max(0, yt - cal) };
}
function kyOzetHtml() {
  const s = kyDurum();
  return '<span class="kyoi">👨‍🌾</span><span class="kyom"><b>' + kkL('Köylüler ', 'Villagers ') + fmt(s.v) + ' / ' + fmt(s.cp) + '</b><small>' + kkL('çalışan ', 'working ') + fmt(s.cal) + ' / ' + fmt(s.yt) +
    (s.eksik ? ' · <span class="lack">' + fmt(s.eksik) + kkL(' yer boş', ' jobs empty') + '</span>' : '') + (s.bos ? ' · ' + kkL('boşta ', 'idle ') + fmt(s.bos) : '') + (s.kf ? ' · 🐫 ' + fmt(s.kf) : '') + '</small></span><span class="kyog">⚙️</span>';
}
// Ev kartında uyarı: boş iş yeri varsa (ayrıntılar Ev'in ⚙️ penceresinde)
function kyRender() {
  const top = document.querySelector('#c-ev > .top'); if (!top) return;
  let u = $('kyUy'); if (!u) { u = document.createElement('span'); u.className = 'kyuy'; u.id = 'kyUy'; const h3 = top.querySelector('h3'); (h3 || top).appendChild(u); }
  const s = kyDurum(), t = s.eksik > 0 ? '⚠️ ' + s.eksik + kkL(' iş yeri boş', ' jobs empty') : '';
  if (u.textContent !== t) { u.textContent = t; u.style.display = t ? '' : 'none'; u.title = t ? kkL('Köylüler: ' + s.v + ' / ' + s.cp + ' · Ev’i yükselt ya da Ana binada köylü yetiştir', 'Villagers: ' + s.v + ' / ' + s.cp + ' · upgrade the House or train at the Town hall') : ''; }
}
/* ===== bina pencerelerindeki bölümler ===== */
function kyIsSatir(k, d) {
  const K = ky(), y = kyYer(k), w = (d || kyDagit())[k] || 0, el = K.el[k] != null, o = y ? w / y : 0;
  return '<div class="kyr"><span class="kyad">' + KY_IK[k] + ' ' + kkEsc(kkT(D[k].n)) + '</span><span class="kyb"><i style="width:' + Math.round(o * 100) + '%"' + (o < 1 ? ' class="az"' : '') + '></i></span><b>' + w + '/' + y + '</b>' +
    '<span class="btns"><button class="mini" data-kyk="' + k + '" data-kyd="-1" aria-label="−">−</button><button class="mini" data-kyk="' + k + '" data-kyd="1" aria-label="+">+</button><button class="mini' + (el ? '' : ' on') + '" data-kyk="' + k + '" data-kyd="oto">' + kkL('Oto', 'Auto') + '</button></span></div>';
}
function kyEvIcerik() {
  const s = kyDurum(), dsn = kyDogumSn(), dur = !((S.f || 0) > .5 && (S.a || 0) > .5);
  let h = '<p class="bdh2">👨‍🌾 ' + kkL('Köylüler', 'Villagers') + ' <small>' + fmt(s.v) + ' / ' + fmt(s.cp) + '</small> ' + (typeof bilgiDugme === 'function' ? bilgiDugme('koylu') : '') + '</p><div class="bdt">';
  h += bdSatir(kkL('Çalışan', 'Working'), fmt(s.cal) + ' / ' + fmt(s.yt) + kkL(' iş yeri', ' jobs') + (s.eksik ? ' · <span class="lack">' + fmt(s.eksik) + kkL(' boş', ' empty') + '</span>' : ''));
  if (s.bos || s.kf) h += bdSatir(kkL('Boşta / kafilede', 'Idle / on caravans'), fmt(s.bos) + ' / ' + fmt(s.kf));
  h += bdSatir(kkL('Doğum', 'Births'), s.v >= s.cp ? '🏠 ' + kkL('Evler dolu', 'Houses full') : dur ? '<span class="lack">' + kkL('Yemek ya da su bitti', 'Out of food or water') + '</span>' : kkL('yaklaşık her ', 'about every ') + tm(dsn));
  h += bdSatir(kkL('Tüketim', 'Upkeep'), (function () { const t = kyTuketim(); return '−' + fmtR(t.f) + ' <i class="ic f"></i> −' + fmtR(t.a) + ' <i class="ic a"></i> /' + kkL('sn', 's'); })());
  h += '</div><p class="bdh2">👷 ' + kkL('İşçi dağılımı', 'Jobs') + '</p><div class="kyl">' + Object.keys(KY_IS).filter(function (k) { return (S.lv[k] || 0) > 0; }).map(function (k) { return kyIsSatir(k, s.d); }).join('') + '</div>';
  h += '<p class="eff kys">' + kkL('“Oto” açıkken köylüler boş yerlere kendiliğinden dağılır. + / − ile bir binaya sabit sayı verirsin. Köylü yetiştirmek için Ana binaya bak.', 'With “Auto” on, villagers fill empty jobs by themselves. Use + / − to fix a number for a building. Train villagers at the Town hall.') + '</p>';
  return h + '<div class="btns wrapb" style="margin-top:6px"><button class="sm g" data-kygit="main">🏰 ' + kkL('Ana bina: köylü yetiştir', 'Town hall: train villagers') + '</button></div>';
}
function kyEgitIcerik() {
  const K = ky(), s = kyDurum(), b = kyBedel(), yer = Math.max(0, s.cp - s.v - (K.q || 0)), dolMax = Math.min(yer, Math.floor((S.f || 0) / b));
  let h = '<p class="bdh2">👨‍🌾 ' + kkL('Köylü yetiştir', 'Train villagers') + ' <small>' + fmt(s.v) + ' / ' + fmt(s.cp) + '</small></p>';
  h += '<div class="kyeg"><span>' + b + ' <i class="ic f"></i> · ' + KY.egitSn + kkL(' sn / köylü', ' s each') + '</span><span class="btns">' +
    '<button class="sm" data-kye="1"' + (yer >= 1 && S.f >= b ? '' : ' disabled') + '>+1</button>' +
    '<button class="sm" data-kye="5"' + (yer >= 1 && S.f >= b ? '' : ' disabled') + '>+5</button>' +
    '<button class="sm" data-kye="' + Math.max(1, dolMax) + '"' + (dolMax >= 1 ? '' : ' disabled') + '>' + kkL('Doldur', 'Fill') + (dolMax > 0 ? ' ×' + dolMax : '') + '</button></span></div>';
  if (K.q > 0) { const kal = Math.max(0, (K.e - Date.now()) / 1000) + (K.q - 1) * KY.egitSn; h += '<p class="eff kys">⏳ ' + kkL('Yetişiyor: ', 'Training: ') + fmt(K.q) + ' · ' + tm(kal) + '</p>'; }
  else if (!yer) h += '<p class="eff kys">🏠 ' + kkL('Evlerde yer yok: Ev’i yükselt.', 'No room in the houses: upgrade the House.') + '</p>';
  return h;
}
function kyIsIcerik(k) {
  if (!(S.lv[k] > 0)) return '';
  const d = kyDagit(), y = kyYer(k), w = d[k] || 0, r = KY_IS[k], p = prod(S.lv)[r] || 0, t = typeof tb === 'function' ? tb(r) : 0, o = y ? w / y : 0;
  let h = '<p class="bdh2">👷 ' + kkL('İşçiler', 'Workers') + ' <small>' + w + ' / ' + y + '</small></p><div class="kyl">' + kyIsSatir(k, d) + '</div><div class="bdt">';
  h += bdSatir(kkL('Üretim', 'Output'), fmtR(p) + ' /' + kkL('sn', 's') + (o < 1 && o > 0 ? ' · ' + kkL('tam doluyken ', 'when full ') + fmtR((p - t) / o + t) : ''));
  if (o < 1) h += bdSatir(kkL('Neden eksik?', 'Why short?'), kyCalisabilir() >= kyYerTop() ? kkL('Köylüler başka binalara sabitlendi', 'Villagers are fixed to other buildings') : kkL('Yeterli köylü yok: Ev’i yükselt ya da Ana binada yetiştir', 'Not enough villagers: upgrade the House or train at the Town hall'));
  return h + '</div><div class="btns wrapb" style="margin-top:6px"><button class="sm g" data-kygit="ev">🏠 ' + kkL('Ev: tüm köylüler', 'House: all villagers') + '</button></div>';
}
function kyDepoIcerik() {
  const c = cap(S.lv), p = prod(S.lv), u = upk(); let rows = '';
  const AD = { w: ['Odun', 'Wood'], s: ['Taş', 'Stone'], f: ['Yemek', 'Food'], a: ['Su', 'Water'], i: ['Demir', 'Iron'] };
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) {
    if (r === 'i' && !(S.lv.iron > 0)) return;
    const net = (p[r] || 0) - (r === 'f' ? u.f : r === 'a' ? u.a : 0), v = S[r] || 0;
    const t = v >= c ? '<span class="lack">' + kkL('dolu', 'full') + '</span>' : net > 0 ? tm((c - v) / net) + kkL(' sonra dolar', ' to full') : net < 0 ? '<span class="lack">' + kkL('azalıyor', 'falling') + '</span>' : '—';
    rows += bdSatir('<i class="ic ' + r + '"></i> ' + kkL(AD[r][0], AD[r][1]), fmt(v) + ' / ' + fmt(c) + ' · ' + t);
  });
  return '<p class="bdh2">📦 ' + kkL('Depo durumu', 'Storage') + '</p><div class="bdt">' + rows + '</div>';
}
function kyKislaIcerik(k) {
  if (!U[k] || !(S.lv[k] > 0)) return '';
  const n = kyAskSay(k), c = kyAskCap(k);
  return '<div class="bdt" style="margin-top:6px">' + bdSatir('⚔️ ' + kkL('Asker sınırı', 'Army cap'), '<span class="' + (n >= c ? 'lack' : '') + '">' + fmt(n) + ' / ' + fmt(c) + '</span> <small>(' + kkL('sonraki seviyede ', 'next level ') + fmt(kyAskCap(k, Object.assign({}, S.lv, { [k]: (S.lv[k] || 0) + 1 }))) + ')</small>') + '</div>';
}
// 17.165: kısa görünümde yalnız ana bilgi ve iş; Detay'da hepsi (cag.js bdHtml det)
function kyBdEk(k, det) {
  if (det === undefined) det = true;
  if (k === 'ev') return det ? kyEvIcerik() : kyEvKisa();
  if (k === 'main') return kyEgitIcerik();
  if (KY_IS[k]) return det ? kyIsIcerik(k) : kyIsKisa(k);
  if (k === 'store') return kyDepoIcerik();
  return ''; // kışlanın asker sınırı birimdetay.js buBdEk içinde
}
function kyEvKisa() {
  const s = kyDurum();
  return '<p class="bdh2">👨‍🌾 ' + kkL('Köylüler', 'Villagers') + ' <small>' + fmt(s.v) + ' / ' + fmt(s.cp) + '</small></p><div class="bdt">' +
    bdSatir(kkL('Çalışan', 'Working'), fmt(s.cal) + ' / ' + fmt(s.yt) + kkL(' iş yeri', ' jobs') + (s.eksik ? ' · <span class="lack">' + fmt(s.eksik) + kkL(' boş', ' empty') + '</span>' : '')) + '</div>';
}
function kyIsKisa(k) {
  if (!(S.lv[k] > 0)) return '';
  const d = kyDagit(), y = kyYer(k), w = d[k] || 0, r = KY_IS[k], p = prod(S.lv)[r] || 0;
  return '<p class="bdh2">👷 ' + kkL('İşçiler', 'Workers') + ' <small>' + w + ' / ' + y + '</small></p><div class="kyl">' + kyIsSatir(k, d) + '</div><div class="bdt">' + bdSatir(kkL('Üretim', 'Output'), fmtR(p) + ' /' + kkL('sn', 's')) + '</div>';
}
function kyTik(b) {
  if (b.dataset.kye) { kyEgit(+b.dataset.kye); return true; }
  if (b.dataset.kyk) { kyEl(b.dataset.kyk, b.dataset.kyd === 'oto' ? 'oto' : +b.dataset.kyd); return true; }
  if (b.dataset.kygit) { if (typeof binaDetayAc === 'function') binaDetayAc(b.dataset.kygit); return true; }
  return false;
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
  h += '<p class="kdnot">' + kkL('Köylü sayısını Ev belirler; Ana binada yemekle de yetiştirebilirsin. Asker sınırını her asker türünün kendi kışlası belirler (seferdeki, eğitimdeki ve yaralılar dahil).', 'The House sets how many villagers you can have; you can also train them at the Town hall with food. Each unit’s own barracks sets its cap (marching, training and wounded included).') + '</p>';
  return h;
}
function kyGoc() {
  // eski kayıt (Ev yok): mevcut üretimi aksatmayacak kadar ev ve köylü verilir
  const y = kyYerTop(S.lv); let ev = 1; while (KY.kcTaban + KY.kcSv * kyLin(ev) < y && ev < 200) ev++;
  S.lv.ev = Math.max(S.lv.ev || 0, ev); S.ky = { v: kyKapasite(S.lv), el: {}, q: 0, e: 0 };
}
function kyInit() {
  try { ky(); } catch (e) { }
  // bina pencerelerindeki köylü düğmeleri
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button[data-kye],button[data-kyk],button[data-kygit]'); if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation(); kyTik(b); setTimeout(function () { try { binaDetayCiz(); } catch (x) { } }, 30);
  }, true);
  const st = document.createElement('style');
  st.textContent = '.kyuy{display:inline-block;margin:0 0 0 8px;padding:1px 8px;vertical-align:2px;border-radius:99px;font-size:11.5px;font-weight:700;color:#fff;background:var(--lack,#b5473a);white-space:nowrap;font-family:system-ui,sans-serif;letter-spacing:0;text-transform:none}#kyKart.kyoz{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 14px;margin:0 0 10px;font:inherit;color:var(--ink);cursor:pointer}#kyKart .kyoi{font-size:24px}#kyKart .kyom{flex:1;display:flex;flex-direction:column;min-width:0}#kyKart .kyom b{font-size:15px}#kyKart .kyom small{color:var(--mute);font-weight:600}#kyKart .kyog{opacity:.75}' +
    '.kys{margin:4px 0 0}.kyeg{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:6px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--gold,#C9A145) 8%,transparent)}' +
    '.kyl{display:flex;flex-direction:column;gap:6px;margin:6px 0 4px}.kyr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(30px,.7fr) auto auto;align-items:center;gap:8px}.kyad{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}' +
    '.kyb{height:8px;border-radius:99px;background:color-mix(in srgb,var(--ink) 10%,transparent);overflow:hidden}.kyb i{display:block;height:100%;background:var(--acc,#6b8f3a);border-radius:99px}.kyb i.az{background:var(--lack,#b5473a)}.kyr b{font-variant-numeric:tabular-nums;min-width:44px;text-align:right}.kyr .btns{gap:4px}.kyr .mini{min-width:30px;padding:2px 6px}.kyr .mini.on{background:var(--acc,#6b8f3a);color:#fff}' +
    'article.card[id^="c-"]>.top h3::after{content:" ⚙️"!important;opacity:.75!important;font-size:.7em!important}';
  document.head.appendChild(st);
}
