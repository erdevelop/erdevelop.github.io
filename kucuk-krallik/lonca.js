/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ortak lonca hedefi
   Her hafta loncadaki herkesin zaferleri ve getirdiği yükler ortak bir çubukta toplanır.
   Katkı, Firestore'daki lonca belgesinde oyuncunun kendi üye satırına yazılır (guilds/{kod}.uyeler.{uid}.hk / .hp),
   yani yeni bir koleksiyon ya da kural gerekmez. Eşik aşılınca ödül, alınmak üzere posta kutusuna gelir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const LH_PUAN = 30;        // üye başına haftalık hedef
const LH_YAZ = 60 * 1000;  // en sık yazma aralığı
const LH_OKU = 3 * 60 * 1000;
function lhHafta() { return typeof etkHafta === 'function' ? etkHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function lh() { const k = lhHafta(); if (!S.lh || S.lh.k !== k) S.lh = { k: k, p: 0, al: [0, 0, 0], top: 0, n: 0, uy: [], tR: 0, tW: 0, pW: -1 }; return S.lh; }
function lhHedef(n) { return LH_PUAN * Math.max(1, Math.min(20, n || 1)); }
function lhEsik(n) { const H = lhHedef(n); return [Math.ceil(H / 3), Math.ceil(H * 2 / 3), H]; }
// katkı: zafer +1, lord +2, ejder +3, dolu dönen birlik +1
function lhEkle(n) { if (!kAyar.lonca) return; const L = lh(); L.p += n; L.top = Math.max(L.top, L.p); lhKontrol(); }
function lhOdul(i) {
  const p = prod(S.lv);
  if (i === 0) return { w: Math.round(p.w * 600), s: Math.round(p.s * 600), f: Math.round(p.f * 600), i: Math.round(p.i * 600) };
  if (i === 1) return { g: Math.max(800, Math.round(p.w * 900)), rel: 2 };
  return { rel: 3, cr: 1 };
}
// eşik geçildiyse ödül mektubu (haftada her eşik bir kez)
function lhKontrol() {
  const L = lh(); if (!(L.n > 0)) return; const es = lhEsik(L.n);
  es.forEach(function (x, i) {
    if (L.al[i] || L.top < x) return; L.al[i] = 1;
    try { postaEkle('krallik', '🛡️ ' + kkL('Lonca hedefi: ' + (i + 1) + '. eşik', 'Guild goal: milestone ' + (i + 1)), kkL('Loncan bu hafta ' + fmt(x) + ' puana ulaştı. Ortak ödülün burada.', 'Your guild reached ' + fmt(x) + ' points this week. Your share of the reward is here.'), { ik: '🛡️', od: lhOdul(i) }); } catch (e) { }
    try { kkOlay('🛡️ ' + kkL('Lonca hedefinde ' + (i + 1) + '. eşik geçildi', 'Guild goal milestone ' + (i + 1) + ' reached')); } catch (e) { }
  });
}
let _lhMesgul = false;
// kendi katkını yaz, loncanın toplamını oku
async function lhSenk(zorla) {
  if (_lhMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const L = lh(), now = Date.now();
  const yaz = (L.p !== L.pW && (zorla || now - L.tW > LH_YAZ)) || now - (L.tW || 0) > 300000 /* 16.11: son görülme için 5 dk'da bir */, oku = zorla || yaz || now - L.tR > LH_OKU;
  if (!yaz && !oku) return;
  _lhMesgul = true;
  try {
    const h = await bulut(); if (!h || !kAyar.lonca) return;
    const ref = h.db.collection('guilds').doc(kAyar.lonca);
    if (yaz) { await ref.set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { hk: L.k, hp: L.p }) } }, { merge: true }); L.pW = L.p; L.tW = now; L.hata = 0; }
    const snap = await ref.get(); if (!snap.exists) return;
    const g = snap.data() || {}, uy = g.uyeler || {}, ids = Object.keys(uy);
    let top = 0; const lst = [];
    ids.forEach(function (id) { const u = uy[id] || {}, p = u.hk === L.k ? (u.hp || 0) : 0; if (id === h.uid) return; top += p; lst.push({ ad: String(u.ad || 'Lord').slice(0, 24), p: p }); });
    top += L.p; lst.push({ ad: benimAd(h.ad), p: L.p, ben: 1 });
    lst.sort(function (a, b) { return b.p - a.p; });
    L.top = top; L.n = ids.length || 1; L.uy = lst.slice(0, 8); L.ad = String(g.ad || '').slice(0, 24); L.tR = now;
    lhKontrol(); save();
  } catch (e) { L.hata = 1; L.tR = now; }
  finally { _lhMesgul = false; try { lhRender(); } catch (e) { } }
}
function lhHtml(kisa) {
  if (!kAyar.lonca) return kisa ? '' : '<p class="eff" style="margin:0">' + kkL('Bir loncaya katılınca her hafta ortak bir hedef açılır: herkesin zaferleri aynı çubukta toplanır, eşikler aşılınca herkese ödül gelir.', 'Join a guild to unlock a shared weekly goal: everyone’s victories fill the same bar and every milestone rewards all members.') + '</p>';
  const L = lh(), es = lhEsik(L.n), H = es[2], kal = typeof etkSure === 'function' && typeof etkBitis === 'function' ? etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000)) : '';
  let s = '<div class="top"><h3>🛡️ ' + kkL('Lonca hedefi', 'Guild goal') + (L.ad ? ' · ' + kkEsc(L.ad) : '') + '</h3><span class="lv">' + kal + '</span></div>' +
    '<div class="etkbar"><i style="width:' + Math.min(100, Math.round(L.top / H * 100)) + '%"></i>' + es.map(function (x) { return '<b style="left:' + (x / H * 100) + '%"></b>'; }).join('') + '</div>' +
    '<p class="eff" style="margin:4px 0 4px"><small>' + kkL(fmt(L.top) + ' / ' + fmt(H) + ' puan · senin katkın ' + fmt(L.p) + ' · ' + (L.n || 1) + ' üye', fmt(L.top) + ' / ' + fmt(H) + ' points · your share ' + fmt(L.p) + ' · ' + (L.n || 1) + ' members') + (L.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small></p>';
  if (kisa) return s;
  s += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Puan: her zafer +1, lord +2, ejder +3, kaynak noktasından dolu dönen birlik +1. Eşikler geçilince ödül posta kutuna gelir.', 'Points: each victory +1, lord +2, dragon +3, a troop returning loaded from a resource site +1. Rewards arrive in your mailbox at each milestone.') + '</small></p>';
  s += es.map(function (x, i) { const ok = L.top >= x; return '<div class="etkod' + (ok ? ' al' : '') + '"><span>' + (ok ? '✓' : '🔒') + ' <b>' + fmt(x) + '</b> · ' + [kkL('10 dk üretim', '10 min output'), kkL('altın + 2 kalıntı', 'gold + 2 relics'), kkL('3 kalıntı + 1 taç', '3 relics + 1 crown')][i] + '</span></div>'; }).join('');
  if (L.uy && L.uy.length > 1) s += '<div class="lhuy">' + L.uy.map(function (u) { return '<span' + (u.ben ? ' class="ben"' : '') + '>' + kkEsc(u.ad) + ' <b>' + fmt(u.p) + '</b></span>'; }).join('') + '</div>';
  return s;
}
function lhRender() {
  const a = $('lhv'); if (a) { const h = lhHtml(false); if (a._h !== h) { a._h = h; a.innerHTML = h; } }
  const b = $('lhKisa'); if (b) { const h = lhHtml(true); if (b._h !== h) { b._h = h; b.innerHTML = h; b.classList.toggle('hide', !h); } }
}
function loncaHedefInit() {
  const st = document.createElement('style'); st.textContent = '.lhuy{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:6px;font-size:12.5px;color:var(--mute)}.lhuy b{color:var(--ink)}.lhuy .ben{color:var(--acc2,var(--acc));font-weight:700}#lhKisa{margin:0 0 10px}'; document.head.appendChild(st);
  // Arena sekmesi: lonca kartının üstünde
  const lv = $('loncav'); if (lv && !$('lhv')) { const a = document.createElement('article'); a.className = 'card'; a.id = 'lhv'; lv.parentNode.insertBefore(a, lv); }
  setInterval(function () { try { lhSenk(false); } catch (e) { } }, 20000);
  setTimeout(function () { try { lhSenk(true); } catch (e) { } }, 4000);
}
