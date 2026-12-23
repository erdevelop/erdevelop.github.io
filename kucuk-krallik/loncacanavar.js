/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca canavarı (17.2)
   Her hafta loncaya bir canavar gelir (Mağara trolü, Kaya devi …). Üyeler evdeki ordularıyla saldırır; her saldırının
   hasarı loncanın ortak can çubuğundan düşer. Can, üye sayısıyla büyür (üye başına LC_CAN).
   · Saldırı: günde 3 hak, her biri 5 enerji. Savaş anında çözülür (misilleme gibi); ordu gönderilenin %15'ini yitirince geri çekilir,
     düşenlerin en az %85'i yaralı olarak revire gider. Canavar evdeki ordunun gücüyle büyür (hayvansavas.js lcHv); az asker gönderen az hasar verir.
   · Hasar: canavar ordusundan öldürülen payın 4 katı yüzde olarak (en çok 100). Her saldırı lonca hedefine +2 puan.
   · Ortak eşikler (can çubuğunun 1/3, 2/3 ve tamamı): ödül posta kutusuna gelir (haftada her eşik bir kez).
   Katkı Firestore'da lonca belgesindeki kendi üye satırına yazılır (guilds/{kod}.uyeler.{uid}.lck / .lcd); yeni koleksiyon yok.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. lcInit icerikInit içinden çağrılır. */

const LC_CAN = 400, LC_HAK = 3, LC_EN = 5, LC_YAZ = 30 * 1000, LC_OKU = 3 * 60 * 1000;
const LC_KAT = 1.5, LC_GUC = 1, LC_GERI = .15, LC_HASAR = 400; // canavar ordusu × evdeki ordu, canavar gücü, geri çekilme eşiği (gönderilenin payı)
const LC_ADLAR = [
  ['🧌', 'Mağara trolü', 'Cave troll'], ['🗿', 'Kaya devi', 'Stone giant'], ['🐺', 'Kurt kral', 'Wolf king'],
  ['🕷️', 'Dev örümcek', 'Giant spider'], ['🐗', 'Kara yaban domuzu', 'Black boar'], ['🦂', 'Çöl akrebi', 'Desert scorpion']
];
function lcHafta() { return typeof lhHafta === 'function' ? lhHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function lc() { const k = lcHafta(); if (!S.lc || S.lc.k !== k) S.lc = { k: k, d: 0, al: [0, 0, 0], top: 0, n: 1, uy: [], tR: 0, tW: 0, dW: -1, g: S.lc && S.lc.g }; return S.lc; }
function lcAd() { const a = LC_ADLAR[lcHafta() % LC_ADLAR.length]; return { i: a[0], ad: kkL(a[1], a[2]) }; }
function lcCan(n) { return LC_CAN * Math.max(1, Math.min(20, n || 1)); }
function lcEsik(n) { const H = lcCan(n); return [Math.ceil(H / 3), Math.ceil(H * 2 / 3), H]; }
function lcGun() { const d = new Date().toDateString(), L = lc(); if (!L.g || L.g.d !== d) L.g = { d: d, n: 0 }; return L.g; }
function lcKalanHak() { return Math.max(0, LC_HAK - lcGun().n); }
function lcEv() { const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; } return A; }
// canavarın ordusu: dalga dağılımında, evdeki ordunun 1,5 katı
function lcDusman() {
  const P = kkTot(lcEv()), base = enemy(Math.max(1, S.wave || 1)), bt = kkTot(base) || 1, hedef = Math.max(10 * KK_OLC, Math.round(P * LC_KAT)), E = {};
  for (const k in base) E[k] = Math.max(1, Math.round(base[k] * hedef / bt));
  return E;
}
function lcOdul(i) {
  const p = prod(S.lv);
  if (i === 0) return { w: Math.round(p.w * 1200), s: Math.round(p.s * 1200), f: Math.round(p.f * 1200), i: Math.round(p.i * 1200) };
  if (i === 1) return { g: kkOdul('g', 1000, 120), rel: 2 }; // 17.341: altın üretimden değil sabit gelirden (önce 25 dk odun üretimi kadardı: 27,9 Mn)
  return { rel: 4, cr: 1 };
}
function lcOdulMetin(i) { try { if (typeof postaOdMetin === 'function') return postaOdMetin({ od: lcOdul(i) }); } catch (e) { } return [kkL('20 dk üretim', '20 min output'), kkL('altın + 2 kalıntı', 'gold + 2 relics'), kkL('4 kalıntı + 1 taç', '4 relics + 1 crown')][i]; }
function lcKontrol() {
  const L = lc(), es = lcEsik(L.n), A = lcAd();
  es.forEach(function (x, i) {
    if (L.al[i] || L.top < x) return; L.al[i] = 1;
    const ba = i === 2 ? A.i + ' ' + kkL(A.ad + ' yıkıldı!', A.ad + ' slain!') : A.i + ' ' + kkL('Lonca canavarı: ' + (i + 1) + '. eşik', 'Guild monster: milestone ' + (i + 1));
    try { postaEkle('krallik', ba, kkL('Loncan bu hafta canavara ' + fmt(x) + ' hasar verdi. Ortak ödülün burada.', 'Your guild dealt ' + fmt(x) + ' damage to the monster this week. Your share of the reward is here.'), { ik: A.i, od: lcOdul(i) }); } catch (e) { }
    try { kkOlay(ba); } catch (e) { }
  });
}
function lcSaldir(oran) {
  if (!kAyar.lonca) return toast(kkL('Önce bir loncaya katıl', 'Join a guild first'));
  const L = lc(); if (L.top >= lcCan(L.n)) return toast(kkL('Canavar bu hafta yıkıldı; yenisi pazartesi gelir', 'The monster fell this week; a new one comes on Monday'));
  if (lcKalanHak() < 1) return toast(kkL('Bugünkü 3 saldırı hakkını kullandın', 'You used today’s 3 attacks'));
  const ev = lcEv(), A = {}; for (const k in ev) { const n = Math.floor(ev[k] * oran); if (n > 0) A[k] = n; }
  if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(LC_EN)) return;
  const B = lcDusman(), r0 = typeof kkRap0 === 'function' ? kkRap0() : null, w = Math.max(1, S.wave || 1), Ad = lcAd();
  const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {};
  let a, b, c, hv = null, hc = 0;
  try {
    const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = LC_GUC;
    if (typeof lcHv === 'function') { hv = lcHv(); const s = hayDovus(Object.assign({}, A), hv, LC_GERI); a = s.A; hc = hv.can - s.can; } // 17.140: can / vuruş / zırh
    else { const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1]; }
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; }
  // ordu, gönderilenin %15'i düşünce geri çekilir: kayıplar ve öldürülenler o ana göre ölçeklenir
  const at = kkTot(A), lf = at > 0 ? Math.max(0, at - kkTot(a)) / at : 0, olc = lf > LC_GERI ? LC_GERI / lf : 1;
  if (!hv && olc < 1) { for (const k in A) a[k] = A[k] - (A[k] - (a[k] || 0)) * olc; for (const k in B) b[k] = B[k] - (B[k] - (b[k] || 0)) * olc; if (c && c.A1) { c.A1 = Object.assign({}, a); c.B1 = Object.assign({}, b); } }
  // kayıplar: düşenlerin en az %85'i yaralı
  let dd = 0;
  for (const k in A) {
    const n = A[k], m = a[k] >= .5 ? Math.round(a[k]) : 0;
    if (n > m) { const ls = n - m, wd = revirAl(k, Math.floor(ls * Math.max(.85, woundFrac()))); dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } }
    S.ar[k] = (S.ar[k] || 0) - n + m;
  }
  S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
  const bt = kkTot(B), kalan = hv ? bt * (1 - hc / hv.can0) : kkTot(b), olen = Math.max(0, bt - kalan), tam = hv ? hc >= hv.can0 - .5 : kalan < .5;
  S.st.kill = (S.st.kill || 0) + Math.round(olen);
  const kal = Math.max(0, lcCan(L.n) - L.top), hasar = Math.min(kal, tam ? 100 : Math.min(100, Math.round(olen / bt * LC_HASAR)));
  L.d += hasar; L.top += hasar; lcGun().n++;
  const yik = L.top >= lcCan(L.n);
  if (typeof lhEkle === 'function') try { lhEkle(2); } catch (e) { }
  const ad = Ad.ad;
  if (c && c.A0) {
    try { kkSavasBitti(null, c, kkL('Lonca canavarı: ', 'Guild monster: ') + ad, { r0: r0, yer: 'canavar', hasar: hasar, yikildi: yik }); } catch (e) { console.error('canavar', e); }
    try { const r = (S.raporlar || [])[0]; if (r && r.yer === 'canavar') { r.hasar = hasar; r.yikildi = yik; } } catch (e) { }
  }
  toast(Ad.i + ' ' + kkL(ad + ' · ' + fmt(hasar) + ' hasar', ad + ' · ' + fmt(hasar) + ' damage') + (yik ? kkL(' · yıkıldı!', ' · slain!') : ''));
  lcKontrol(); save(); render(); lcCiz(true);
  try { lcSenk(true); } catch (e) { }
}
let _lcMesgul = false;
async function lcSenk(zorla) {
  if (_lcMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const L = lc(), now = Date.now();
  const yaz = L.d !== L.dW && (zorla || now - L.tW > LC_YAZ), oku = zorla || yaz || now - L.tR > LC_OKU;
  if (!yaz && !oku) return;
  _lcMesgul = true;
  try {
    const h = await bulut(); if (!h || !kAyar.lonca) return;
    const ref = h.db.collection('guilds').doc(kAyar.lonca);
    if (yaz) { await ref.set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { lck: L.k, lcd: L.d }) } }, { merge: true }); L.dW = L.d; L.tW = now; L.hata = 0; }
    const snap = await ref.get(); if (!snap.exists) return;
    const g = snap.data() || {}, uy = g.uyeler || {}, ids = Object.keys(uy);
    let top = 0; const lst = [];
    ids.forEach(function (id) { if (id === h.uid) return; const u = uy[id] || {}, d = u.lck === L.k ? (u.lcd || 0) : 0; top += d; if (d > 0) lst.push({ ad: String(u.ad || 'Lord').slice(0, 24), d: d }); });
    top += L.d; lst.push({ ad: benimAd(h.ad), d: L.d, ben: 1 });
    lst.sort(function (a, b) { return b.d - a.d; });
    L.n = ids.length || 1; L.top = Math.max(L.top, Math.min(lcCan(L.n), top)); L.uy = lst.slice(0, 8); L.tR = now;
    lcKontrol(); save();
  } catch (e) { L.hata = 1; L.tR = now; }
  finally { _lcMesgul = false; try { lcCiz(true); } catch (e) { } }
}
function lcHtml() {
  const A = lcAd();
  let s = '<div class="top"><h3>' + A.i + ' ' + kkL('Lonca canavarı', 'Guild monster') + '</h3><span class="lv">' + kkEsc(A.ad) + '</span></div>';
  if (!kAyar.lonca) return s + '<p class="eff" style="margin:0">' + kkL('Her hafta loncaya bir canavar gelir; üyeler ordularıyla saldırıp ortak can çubuğunu eritir. Eşikler geçilince herkese ödül gelir. Bir loncaya katılınca açılır.', 'Every week a monster comes to the guild; members attack it with their armies and wear down one shared health bar. Every milestone rewards all members. Join a guild to unlock it.') + '</p>';
  const L = lc(), H = lcCan(L.n), es = lcEsik(L.n), kal = Math.max(0, H - L.top), yik = kal <= 0, hak = lcKalanHak(), ev = kkTot(lcEv());
  const bitis = typeof etkSure === 'function' && typeof etkBitis === 'function' ? etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000)) : '';
  s += '<div class="lccan"><i style="width:' + Math.max(0, Math.min(100, kal / H * 100)).toFixed(1) + '%"></i>' + es.slice(0, 2).map(function (x) { return '<b style="right:' + (x / H * 100) + '%"></b>'; }).join('') + '</div>';
  s += '<p class="eff" style="margin:4px 0 6px"><small>' + (yik ? kkL('Yıkıldı! Yenisi ' + bitis + ' sonra.', 'Slain! A new one in ' + bitis + '.') : kkL('Can ' + fmt(kal) + ' / ' + fmt(H) + ' · ' + bitis + ' sonra kaçar', 'Health ' + fmt(kal) + ' / ' + fmt(H) + ' · escapes in ' + bitis)) + ' · ' + kkL('senin hasarın ' + fmt(L.d) + ' · ' + (L.n || 1) + ' üye', 'your damage ' + fmt(L.d) + ' · ' + (L.n || 1) + ' members') + (L.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small></p>';
  if (!yik) {
    const dis = hak < 1 || ev < 1;
    s += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Bugün ' + hak + '/' + LC_HAK + ' hak · ⚡ ' + LC_EN + ' enerji', hak + '/' + LC_HAK + ' attacks today · ⚡ ' + LC_EN + ' energy') + '</small><span class="btns" style="gap:6px"><button class="sm g" data-lcs="0.5"' + (dis ? ' disabled' : '') + '>' + kkL('Yarısıyla', 'Half army') + '</button><button class="sm" data-lcs="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Tüm orduyla', 'Full army') + '</button></span></div>';
  }
  if (typeof lcHv === 'function' && !yik) try { s += '<p class="eff" style="margin:6px 0 4px"><small>' + kkL('Her saldırıda karşına çıkan (evdeki orduna göre):', 'What you face in each attack (scaled to your home army):') + '</small><br>' + hayStatHtml(lcHv(), true) + '</p>'; } catch (e) { }
  s += '<p class="eff" style="margin:6px 0 4px"><small>' + kkL('Canavarın canı ve vuruşu evdeki ordunun gücüyle büyür; tüm orduyla vuruş yaklaşık 50 hasardır, zayıf yanına uygun asker daha çok vurur. Erittiğin can payının 4 katı hasar verirsin (en çok 100). Ordun %15 kayıpta geri çekilir; düşenlerin en az %85’i revire gider.', 'The monster’s health and attack grow with the strength of your home army; a full-army hit deals about 50 damage, and troops that hit its weak spot deal more. Damage is 4× the share of its health you wear down (up to 100). Your army retreats at 15% losses; at least 85% of the fallen go to the infirmary.') + '</small></p>';
  s += es.map(function (x, i) { const ok = L.top >= x; return '<div class="etkod' + (ok ? ' al' : '') + '"><span>' + (ok ? '✓' : '🔒') + ' <b>' + fmt(x) + '</b> · ' + lcOdulMetin(i) + '</span></div>'; }).join('');
  if (L.uy && L.uy.length > 1) s += '<div class="lhuy">' + L.uy.map(function (u) { return '<span' + (u.ben ? ' class="ben"' : '') + '>' + kkEsc(u.ad) + ' <b>' + fmt(u.d) + '</b></span>'; }).join('') + '</div>';
  return s;
}
function lcCiz(zorla) {
  const el = $('lcv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = lcHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function lcKur(deneme) {
  const yer = $('lhv') || $('loncav'); if (!yer) { if ((deneme || 0) < 30) setTimeout(function () { lcKur((deneme || 0) + 1); }, 500); return; }
  if ($('lcv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'lcv';
  if (yer.id === 'lhv') yer.after(a); else yer.before(a);
  a.addEventListener('click', function (e) { const b = e.target.closest('button[data-lcs]'); if (!b || b.disabled) return; e.stopPropagation(); lcSaldir(+b.dataset.lcs); });
  lcCiz(true);
}
function lcInit() {
  const st = document.createElement('style');
  st.textContent = '#lcv .lccan{position:relative;height:12px;border-radius:7px;background:var(--line);overflow:hidden;margin:6px 0 2px}#lcv .lccan i{position:absolute;right:0;top:0;bottom:0;background:linear-gradient(90deg,#8e2b22,#c8553d);transition:width .6s}#lcv .lccan b{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.55)}';
  document.head.appendChild(st);
  setTimeout(function () { lcKur(0); }, 300);
  setInterval(function () { try { lcSenk(false); lcCiz(false); } catch (e) { } }, 15000);
  setTimeout(function () { try { lcSenk(true); } catch (e) { } }, 5000);
}
