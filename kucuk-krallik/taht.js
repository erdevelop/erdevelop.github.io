/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Taht kalesi ve unvanlar (17.4)
   İmparatorluk çağında açılır. Her hafta (pazartesi) Taht kalesini komşu krallıklardan biri tutar; garnizonun bir gücü vardır.
   · Saldırı: günde 3 hak, her biri 10 enerji, evdeki ordunun yarısı ya da tamamı. Ordu %25 kayıpta geri çekilir
     (düşenlerin en az %75'i revire). Öldürülen düşman garnizondan düşer; garnizon kale elindeyken saatte %4 toparlanır.
   · Garnizon sıfırlanınca hafta sonuna kadar KRAL sensin: savaş gücü +%5 ve kendine bir unvan seçersin (günde bir kez değişir).
     Loncan varsa bir lonca üyesine de bir unvan verebilirsin; o üyenin oyununda hafta sonuna kadar etkilidir.
   · Unvanlar: Vezir üretim +%10 · Mareşal savaş gücü +%8 · Fatih ganimet +%15 · Mimar yapım süresi −%10 · Bilge araştırma süresi −%10.
   Etkiler kkBuf kancasına eklenir (üretim, güç, ganimet, süre). Verilen unvan Firestore'da kralın üye satırına yazılır
   (guilds/{kod}.uyeler.{uid}.unv = {k, to, t}); alıcı lonca belgesini okurken görür.
   Durum: S.taht = {k, hp, max, sah, kral, unv, ud, g:{d,n}, tH, ver, alUnv}. Yalnızca tanımlar; thInit icerikInit içinden çağrılır. */

const TH_UNV = {
  vezir: { i: '📜', n: ['Vezir', 'Vizier'], d: ['üretim +%10', 'output +10%'] },
  maresal: { i: '⚔️', n: ['Mareşal', 'Marshal'], d: ['savaş gücü +%8', 'battle power +8%'] },
  fatih: { i: '💰', n: ['Fatih', 'Conqueror'], d: ['ganimet +%15', 'loot +15%'] },
  mimar: { i: '🏛️', n: ['Mimar', 'Architect'], d: ['yapım süresi −%10', 'build time −10%'] },
  bilge: { i: '🦉', n: ['Bilge', 'Sage'], d: ['araştırma süresi −%10', 'research time −10%'] }
};
const TH_HAK = 3, TH_EN = 10, TH_GERI = .25, TH_YENI = .04, TH_CAG = 5;
function thHafta() { return typeof etkHafta === 'function' ? etkHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function thAcik() { try { return stg(S.lv) >= TH_CAG; } catch (e) { return false; } }
function thEv() { const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; } return A; }
function th() {
  const k = thHafta();
  if (!S.taht || S.taht.k !== k) {
    const ev = kkTot(thEv()), ns = typeof npcLer === 'function' ? npcLer() : [];
    let sah = 0, en = -1; ns.forEach(function (n, i) { const g = typeof npcGuc === 'function' ? npcGuc(n) : 0; if (g > en) { en = g; sah = i; } });
    const mx = Math.max(300, Math.round(ev * 4));
    S.taht = { k: k, hp: mx, max: mx, sah: sah, kral: 0, unv: null, ud: '', g: null, tH: Date.now(), ver: null, alUnv: null };
  }
  return S.taht;
}
function thGun() { const T = th(), d = new Date().toDateString(); if (!T.g || T.g.d !== d) T.g = { d: d, n: 0 }; return T.g; }
function thSahAd() { const T = th(); try { const n = npcLer()[T.sah]; return n ? npcDef(n).ad : kkL('Komşu krallık', 'A neighbour'); } catch (e) { return kkL('Komşu krallık', 'A neighbour'); } }
function thSahMix() { const T = th(); try { const n = npcLer()[T.sah]; return npcDef(n).mix; } catch (e) { return { inf: 3, spear: 3, arch: 3, cav: 2, cat: 1 }; } }
function thYenile() { const T = th(); if (T.kral || T.hp >= T.max) { T.tH = Date.now(); return; } const sa = (Date.now() - (T.tH || Date.now())) / 3600e3; if (sa > 0) { T.hp = Math.min(T.max, T.hp + T.max * TH_YENI * sa); T.tH = Date.now(); } }
// etkin unvanlar: kendi seçtiğin (kralsan) ve loncadan verilen
function thEtkin() {
  if (typeof S === 'undefined' || !S || !S.taht) return [];
  const T = S.taht; if (T.k !== thHafta()) return [];
  const L = []; if (T.kral && T.unv && TH_UNV[T.unv]) L.push(T.unv);
  if (T.alUnv && T.alUnv.k === T.k && TH_UNV[T.alUnv.t] && L.indexOf(T.alUnv.t) < 0) L.push(T.alUnv.t);
  return L;
}
function thBuf(k) {
  const L = thEtkin(); let x = 1; const tek = k && k.length === 1 && 'wsfai'.indexOf(k) >= 0;
  if (L.indexOf('vezir') >= 0 && (k === 'uretim' || tek)) x *= 1.1;
  if (L.indexOf('maresal') >= 0 && k === 'guc') x *= 1.08;
  if (L.indexOf('fatih') >= 0 && k === 'loot') x *= 1.15;
  if (L.indexOf('mimar') >= 0 && k === 'insa') x *= .9;
  if (L.indexOf('bilge') >= 0 && k === 'aras') x *= .9;
  if (k === 'guc' && S.taht && S.taht.kral && S.taht.k === thHafta()) x *= 1.05;
  return x;
}
function thSar() { const o = window.kkBuf; if (typeof o !== 'function' || o._th) return; const w = function (k) { return o.apply(this, arguments) * thBuf(k); }; for (const f in o) w[f] = o[f]; w._th = 1; window.kkBuf = w; }
function thSaldir(oran) {
  if (!thAcik()) return toast(kkL('Taht kalesi İmparatorluk çağında açılır', 'The Throne Keep opens in the Empire age'));
  const T = th(); thYenile(); if (T.kral) return toast(kkL('Taht zaten senin', 'The throne is already yours'));
  if (thGun().n >= TH_HAK) return toast(kkL('Bugünkü 3 saldırı hakkını kullandın', 'You used today’s 3 attacks'));
  const ev = thEv(), A = {}; for (const k in ev) { const n = Math.floor(ev[k] * oran); if (n > 0) A[k] = n; }
  if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(TH_EN)) return;
  const mix = thSahMix(), mt = Object.keys(mix).reduce(function (s, k) { return s + mix[k]; }, 0), n = Math.max(10, Math.min(Math.ceil(T.hp), Math.round(kkTot(ev) * 1.3))), B = {};
  for (const k in mix) if (U[k]) B[k] = Math.max(1, Math.round(n * mix[k] / mt));
  const r0 = typeof kkRap0 === 'function' ? kkRap0() : null, w = Math.max(1, S.wave || 1);
  const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {}; let a, b, c;
  try {
    const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = 1 + .02 * (w - 1);
    const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1];
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; }
  const at = kkTot(A), lf = at > 0 ? Math.max(0, at - kkTot(a)) / at : 0, olc = lf > TH_GERI ? TH_GERI / lf : 1;
  if (olc < 1) { for (const k in A) a[k] = A[k] - (A[k] - (a[k] || 0)) * olc; for (const k in B) b[k] = B[k] - (B[k] - (b[k] || 0)) * olc; if (c && c.A1) { c.A1 = Object.assign({}, a); c.B1 = Object.assign({}, b); } }
  let dd = 0;
  for (const k in A) { const nn = A[k], m = a[k] >= .5 ? Math.round(a[k]) : 0; if (nn > m) { const ls = nn - m, wd = revirAl(k, Math.floor(ls * Math.max(.75, woundFrac()))); dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } } S.ar[k] = (S.ar[k] || 0) - nn + m; }
  S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
  const olen = Math.max(0, kkTot(B) - kkTot(b)); S.st.kill = (S.st.kill || 0) + Math.round(olen);
  T.hp = Math.max(0, T.hp - olen); thGun().n++;
  if (c && c.A0) try { kkSavasBitti(null, c, '👑 ' + kkL('Taht kalesi', 'Throne Keep'), { r0: r0, yer: 'taht' }); } catch (e) { console.error('taht', e); }
  if (T.hp < 1) {
    T.kral = 1; T.hp = 0; S.st.taht = (S.st.taht || 0) + 1;
    try { postaEkle('krallik', '👑 ' + kkL('Taht senin!', 'The throne is yours!'), kkL('Taht kalesinin garnizonunu dağıttın. Hafta sonuna kadar kralsın: savaş gücü +%5. Savaş sekmesindeki Taht kartından kendine bir unvan seç' + (kAyar.lonca ? ', bir lonca üyesine de unvan ver.' : '.'), 'You broke the Throne Keep’s garrison. You are king until the week ends: battle power +5%. Pick a title for yourself on the Throne card in the War tab' + (kAyar.lonca ? ' and grant one to a guild member.' : '.')), { ik: '👑' }); } catch (e) { }
    try { kkOlay('👑 ' + kkL('Taht kalesi senin!', 'The Throne Keep is yours!')); } catch (e) { }
  }
  toast('👑 ' + kkL('Garnizondan ' + fmt(Math.round(olen)) + ' asker düştü', fmt(Math.round(olen)) + ' of the garrison fell') + (T.kral ? kkL(' · taht senin!', ' · the throne is yours!') : ''));
  save(); render(); thCiz(true);
}
function thUnvanSec(k) {
  const T = th(); if (!T.kral || !TH_UNV[k]) return; const d = new Date().toDateString();
  if (T.unv && T.ud === d && T.unv !== k) return toast(kkL('Unvanını günde bir kez değiştirebilirsin', 'You can change your title once a day'));
  T.unv = k; T.ud = d; save(); render(); thCiz(true);
  toast(TH_UNV[k].i + ' ' + kkL(TH_UNV[k].n[0] + ': ' + TH_UNV[k].d[0], TH_UNV[k].n[1] + ': ' + TH_UNV[k].d[1]));
}
var thVerU = null, thVerT = 'vezir', _thMesgul = false;
async function thUnvanVer() {
  const T = th(); if (!T.kral || !kAyar.lonca || !thVerU || !TH_UNV[thVerT]) return;
  if (_thMesgul) return; _thMesgul = true;
  try {
    const h = typeof bulut === 'function' ? await bulut() : null; if (!h) throw 0;
    const v = { k: T.k, to: thVerU, t: thVerT };
    await h.db.collection('guilds').doc(kAyar.lonca).set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { unv: v }) } }, { merge: true });
    T.ver = v; save(); toast(TH_UNV[thVerT].i + ' ' + kkL('Unvan verildi', 'Title granted'));
  } catch (e) { toast(kkL('Unvan verilemedi (bağlantı yok)', 'Could not grant the title (offline)')); }
  finally { _thMesgul = false; thCiz(true); }
}
// loncadan gelen unvan
async function thSenk() {
  if (_thMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const T = th(); if (Date.now() - (T.tS || 0) < 3 * 60 * 1000) return; T.tS = Date.now();
  _thMesgul = true;
  try {
    const h = await bulut(); if (!h) return;
    const snap = await h.db.collection('guilds').doc(kAyar.lonca).get(); if (!snap.exists) return;
    const uy = (snap.data() || {}).uyeler || {}; let bul = null;
    Object.keys(uy).forEach(function (id) { if (id === h.uid) return; const u = uy[id] || {}, v = u.unv; if (v && v.k === T.k && v.to === h.uid && TH_UNV[v.t]) bul = { k: v.k, t: v.t, ad: String(u.ad || 'Lord').slice(0, 24) }; });
    const eski = T.alUnv && T.alUnv.t;
    T.alUnv = bul;
    if (bul && bul.t !== eski) { try { postaEkle('krallik', TH_UNV[bul.t].i + ' ' + kkL('Unvan: ' + TH_UNV[bul.t].n[0], 'Title: ' + TH_UNV[bul.t].n[1]), kkL('Kral ' + bul.ad + ' sana ' + TH_UNV[bul.t].n[0] + ' unvanını verdi: ' + TH_UNV[bul.t].d[0] + ' (hafta sonuna kadar).', 'King ' + bul.ad + ' granted you the title ' + TH_UNV[bul.t].n[1] + ': ' + TH_UNV[bul.t].d[1] + ' (until the week ends).'), { ik: TH_UNV[bul.t].i }); } catch (e) { } }
    save();
  } catch (e) { } finally { _thMesgul = false; thCiz(true); }
}
function thHtml() {
  let h = '<div class="top"><h3>' + kartIk('taht', '👑') + ' ' + kkL('Taht kalesi', 'Throne Keep') + '</h3>';
  if (!thAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('İmparatorluk çağında açılır. Her hafta komşu krallıklarla taht için yarışırsın; tahtı alan kral olur ve unvan dağıtır.', 'Opens in the Empire age. Every week you contend with neighbouring kingdoms for the throne; whoever takes it becomes king and grants titles.') + '</p>';
  const T = th(); thYenile();
  const bitis = typeof etkSure === 'function' && typeof etkBitis === 'function' ? etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000)) : '';
  h += '<span class="lv">' + (T.kral ? kkL('Kral: sen', 'King: you') : kkL('Elinde: ', 'Held by: ') + kkEsc(thSahAd())) + '</span></div>';
  if (!T.kral) {
    const hak = Math.max(0, TH_HAK - thGun().n), dis = hak < 1 || kkTot(thEv()) < 1;
    h += '<div class="thcan"><i style="width:' + Math.max(0, Math.min(100, T.hp / T.max * 100)).toFixed(1) + '%"></i></div>';
    h += '<p class="eff" style="margin:4px 0 6px"><small>' + kkL('Garnizon ' + fmt(Math.ceil(T.hp)) + ' / ' + fmt(T.max) + ' · saatte %4 toparlanır · hafta ' + bitis + ' sonra biter', 'Garrison ' + fmt(Math.ceil(T.hp)) + ' / ' + fmt(T.max) + ' · recovers 4% an hour · week ends in ' + bitis) + '</small></p>';
    h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Bugün ' + hak + '/' + TH_HAK + ' · ⚡ ' + TH_EN, hak + '/' + TH_HAK + ' today · ⚡ ' + TH_EN) + '</small><span class="btns" style="gap:6px"><button class="sm g" data-ths="0.5"' + (dis ? ' disabled' : '') + '>' + kkL('Yarısıyla', 'Half army') + '</button><button class="sm" data-ths="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Kuşat', 'Besiege') + '</button></span></div>';
    h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Ordun %25 kayıpta geri çekilir, düşenlerin en az %75’i revire gider. Garnizonu sıfırlayan hafta sonuna kadar kral olur: güç +%5 ve unvanlar.', 'Your army retreats at 25% losses; at least 75% of the fallen go to the infirmary. Whoever breaks the garrison is king until the week ends: +5% power and titles.') + '</small></p>';
  } else {
    h += '<p class="eff" style="margin:0 0 6px">' + kkL('Hafta sonuna kadar kralsın (' + bitis + '): savaş gücü +%5. Kendi unvanın:', 'You are king until the week ends (' + bitis + '): +5% battle power. Your title:') + '</p>';
    h += '<div class="thu">' + Object.keys(TH_UNV).map(function (k) { const u = TH_UNV[k]; return '<button class="sm' + (T.unv === k ? '' : ' g') + '" data-thu="' + k + '" title="' + kkEsc(kkL(u.d[0], u.d[1])) + '">' + ikEmo(u.i) + ' ' + kkL(u.n[0], u.n[1]) + '</button>'; }).join('') + '</div>';
    if (T.unv) h += '<p class="eff" style="margin:4px 0 0"><small>' + ikEmo(TH_UNV[T.unv].i) + ' ' + kkL(TH_UNV[T.unv].d[0], TH_UNV[T.unv].d[1]) + '</small></p>';
    if (kAyar.lonca) {
      const uy = (S.kv && Array.isArray(S.kv.uy)) ? S.kv.uy : [];
      h += '<p class="eff" style="margin:8px 0 4px">' + kkL('Lonca üyesine unvan ver:', 'Grant a title to a guild member:') + (T.ver ? ' <b>' + TH_UNV[T.ver.t].i + ' ' + kkEsc((uy.find(function (u) { return u.uid === T.ver.to; }) || {}).ad || '') + '</b>' : '') + '</p>';
      if (uy.length) h += '<div class="thu">' + uy.map(function (u) { return '<button class="sm' + (thVerU === u.uid ? '' : ' g') + '" data-thv="' + kkEsc(u.uid) + '">' + kkEsc(u.ad) + '</button>'; }).join('') + '</div><div class="thu" style="margin-top:4px">' + Object.keys(TH_UNV).map(function (k) { return '<button class="sm' + (thVerT === k ? '' : ' g') + '" data-tht="' + k + '">' + TH_UNV[k].i + '</button>'; }).join('') + '<button class="sm" data-thg="1"' + (thVerU && !_thMesgul ? '' : ' disabled') + '>' + kkL('Ver', 'Grant') + '</button></div>';
      else h += '<p class="eff" style="margin:0"><small>' + kkL('Loncada başka üye yok.', 'No other members in your guild.') + '</small></p>';
    }
  }
  if (T.alUnv && TH_UNV[T.alUnv.t]) h += '<p class="eff" style="margin:8px 0 0">' + TH_UNV[T.alUnv.t].i + ' ' + kkL('Kral ' + kkEsc(T.alUnv.ad) + ' sana ' + TH_UNV[T.alUnv.t].n[0] + ' unvanını verdi: ' + TH_UNV[T.alUnv.t].d[0], 'King ' + kkEsc(T.alUnv.ad) + ' made you ' + TH_UNV[T.alUnv.t].n[1] + ': ' + TH_UNV[T.alUnv.t].d[1]) + '</p>';
  return h;
}
function thCiz(zorla) {
  const el = $('thv'); if (!el) return;
  const gizle = (function () { try { return stg(S.lv) < TH_CAG - 1; } catch (e) { return true; } })() && !(S.taht && S.taht.alUnv);
  el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = thHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function thKur(deneme) {
  const hv = $('hedefv'); if (!hv) { if ((deneme || 0) < 30) setTimeout(function () { thKur((deneme || 0) + 1); }, 500); return; }
  if ($('thv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'thv'; hv.before(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.ths) return thSaldir(+b.dataset.ths);
    if (b.dataset.thu) return thUnvanSec(b.dataset.thu);
    if (b.dataset.thv) thVerU = b.dataset.thv; else if (b.dataset.tht) thVerT = b.dataset.tht; else if (b.dataset.thg) return thUnvanVer();
    thCiz(true);
  });
  thCiz(true);
}
function thInit() {
  const st = document.createElement('style');
  st.textContent = '#thv .thcan{position:relative;height:12px;border-radius:7px;background:var(--line);overflow:hidden;margin:6px 0 2px}#thv .thcan i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#7a5a1a,#c9a227);transition:width .6s}#thv .thu{display:flex;flex-wrap:wrap;gap:5px}';
  document.head.appendChild(st);
  thSar(); setTimeout(function () { thKur(0); }, 400);
  setInterval(function () { try { thCiz(false); thSenk(); } catch (e) { } }, 5000);
}
