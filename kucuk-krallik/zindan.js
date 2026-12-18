/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Zindan (17.321, Erdal: eklenebilecekler listesinden 19)
   Savaş sekmesinde "Zindan" kartı (dalga 10'dan). Sonsuz kule ve Destan seferlerinden farkı: her katta üç kapıdan birini
   seçersin, yolda kutsama toplarsın ve ordun tükenirse iniş biter (baştan başlarsın).
   · İniş: evdeki ordunun bir kopyasıyla girilir; zindan savaşları alıştırmadır, gerçek asker ölmez ve yaralanmaz.
     Ama inişteki kayıplar kat kat taşınır: zindandaki ordun azaldıkça sonraki katlar zorlaşır.
   · 12 kat. 4. ve 8. kat bekçi, 12. kat zindan efendisi (tek kapı). Diğer katlarda üç kapı:
     ⚔️ Savaş, 💀 Seçkin (×1,4 güçlü, daha iyi ödül), ⛲ Pınar (kayıpların %35'i geri gelir), 🎁 Sandık (savaşsız ödül), ✨ Sunak (3 kutsamadan biri).
   · Kutsamalar inişin sonuna kadar sürer ve üst üste biner: 💪 Güç (+%8), 🩹 Şifa (her savaştan sonra kayıpların %10'u döner), 💰 Ganimet (+%25 ödül).
   · Ödüller: her savaş altın; seçkin kapı mücevher + külçe; bekçiler ve efendi komutan eşyası (komutanesya.js kesVer).
   · Giriş 5 enerji, günde 2 iniş. İstediğin an çıkabilirsin; kazandıkların zaten senindir.
   Durum: S.znd = { rek, g: {d, n}, r: null | { f: sıradaki kat, A0, A, k: {guc, sifa, gan}, d: [kapı], sun: [kutsama]|null, t: {g, mc, kl, es} } }.
   zndInit icerikInit içinden çağrılır. Önek znd / ZND_. */

const ZND_DALGA = 10, ZND_EN = 5, ZND_GUN = 2, ZND_KAT = 12, ZND_PAY0 = .14, ZND_PAY1 = .5;
const ZND_MIX = [{ inf: 3, spear: 2, arch: 1 }, { arch: 3, inf: 2 }, { cav: 3, spear: 1, arch: 1 }, { spear: 3, arch: 2, cat: 1 }, { inf: 2, arch: 2, cav: 2 }];
const ZND_KAPI = {
  sav: { e: '⚔️', ad: ['Savaş', 'Battle'], a: ['Zindan muhafızları. Kazanırsan altın.', 'Dungeon guards. Win for gold.'] },
  seck: { e: '💀', ad: ['Seçkin', 'Elite'], a: ['Daha güçlü bir düşman. Altın, mücevher ve külçe.', 'A stronger enemy. Gold, gems and ingots.'] },
  pinar: { e: '⛲', ad: ['Pınar', 'Spring'], a: ['Savaş yok. İnişteki kayıplarının %35’i geri gelir.', 'No fight. 35% of your losses in this run return.'] },
  sandik: { e: '🎁', ad: ['Sandık', 'Chest'], a: ['Savaş yok. Küçük bir ödül.', 'No fight. A small reward.'] },
  sunak: { e: '✨', ad: ['Sunak', 'Altar'], a: ['Savaş yok. Üç kutsamadan birini seç.', 'No fight. Pick one of three blessings.'] },
  bekci: { e: '👹', ad: ['Bekçi', 'Warden'], a: ['Katın bekçisi. Yenersen komutan eşyası.', 'The floor’s warden. Beat it for commander gear.'] },
  efendi: { e: '🐲', ad: ['Zindan efendisi', 'Dungeon lord'], a: ['Son kat. Yenersen en iyi ödüller.', 'The last floor. Beat it for the best rewards.'] }
};
const ZND_KUT = {
  guc: { e: '💪', ad: ['Güç', 'Might'], a: ['Zindanda ordunun gücü +%8', 'Army power +8% in the dungeon'] },
  sifa: { e: '🩹', ad: ['Şifa', 'Mending'], a: ['Her savaştan sonra o savaştaki kayıpların %10’u geri gelir', '10% of each battle’s losses return afterwards'] },
  gan: { e: '💰', ad: ['Ganimet', 'Spoils'], a: ['Bu inişteki altın ve mücevher ödülleri +%25', 'Gold and gem rewards +25% this run'] }
};

function znd() {
  if (!S.znd || typeof S.znd !== 'object') S.znd = { rek: 0, r: null };
  const Z = S.znd, d = new Date().toDateString(); if (!Z.g || Z.g.d !== d) Z.g = { d: d, n: 0 };
  return Z;
}
function zndAcik() { return (S.wave || 1) >= ZND_DALGA; }
function zndLv(f) { return Math.max(4, Math.round((S.wave || 1) * .55)) + Math.round(f * 1.3); }
function zndKat(tip) { return tip === 'efendi' ? 1.9 : tip === 'bekci' ? 1.5 : tip === 'seck' ? 1.4 : 1; }
// düşman gücü inişe girerkenki ordunun gücüne göre ölçeklenir (r.p): 1. katta %14, 12. katta %50; seçkin/bekçi/efendi çarpanı ayrıca
function zndPay(f) { return ZND_PAY0 + (ZND_PAY1 - ZND_PAY0) * (f - 1) / (ZND_KAT - 1); }
function zndDusman(f, tip) {
  const T = kkMiniDusman(zndLv(f), ZND_MIX[(f + (tip === 'seck' ? 2 : 0)) % ZND_MIX.length], 1, 0), E = T[0], m = T[1];
  let P = 0; try { P = (S.znd && S.znd.r && S.znd.r.p) || 0; } catch (e) { }
  const e = kkOrduGuc(E) * m, hedef = P * zndPay(f) * zndKat(tip), s = e > 0 && hedef > e ? hedef / e : zndKat(tip), o = {};
  for (const k in E) o[k] = Math.max(1, Math.round(E[k] * s));
  return [o, m];
}
function zndGirisGuc(A) {
  try { const T = Object.assign({}, S.ar); (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) T[k] = (T[k] || 0) + m.A[k]; }); return kkOyuncuGuc() * kkOrduGuc(A) / Math.max(1, kkOrduGuc(T)); } catch (e) { return 0; }
}
function zndGanCarp(r) { return 1 + .25 * ((r.k && r.k.gan) || 0); }
function zndOdul(f, tip, r, gercek) {
  const L = zndLv(f), c = zndGanCarp(r), alt = function (x, dk) { return Math.round((typeof kkOdul === 'function' ? kkOdul('g', x, dk) : x) * c); }, o = {};
  if (tip === 'sav') o.g = alt(18 * L, 2 + L / 6);
  else if (tip === 'seck') { o.g = alt(30 * L, 3 + L / 5); o.mc = Math.round((2 + Math.floor(f / 4)) * c); o.kl = 2 + Math.floor(f / 4); }
  else if (tip === 'sandik') { o.g = alt(12 * L, 1 + L / 8); if (gercek && Math.random() < .35) o.kl = 1; }
  else if (tip === 'bekci') { o.g = alt(40 * L, 4 + L / 4); o.mc = Math.round(5 * c); o.es = 1; }
  else if (tip === 'efendi') { o.g = alt(80 * L, 8 + L / 3); o.mc = Math.round(20 * c); o.es = gercek && Math.random() < .12 ? 3 : 2; o.e = { secp: 1 }; }
  return o;
}
function zndOdulYaz(o) {
  const L = []; if (o.g) L.push('<i class="ic g"></i> ' + fmt(o.g)); if (o.mc) L.push('💎 ' + o.mc); if (o.kl) L.push('🧱 ' + o.kl);
  if (o.es != null) L.push('🗡️ ' + (typeof KES_NAD !== 'undefined' ? kkL(KES_NAD[o.es].ad[0], KES_NAD[o.es].ad[1]) + kkL('+ eşya', '+ item') : kkL('eşya', 'item')));
  if (o.e) for (const id in o.e) L.push(typeof esyaAd === 'function' ? esyaAd(id) : id);
  return L.join(' · ');
}
function zndOdulVer(o, r, neden) {
  const m = []; kkMiniOdulVer({ g: o.g, mc: o.mc, e: o.e }, neden);
  if (o.g) { m.push('💰 ' + fmt(o.g)); r.t.g = (r.t.g || 0) + o.g; } if (o.mc) { m.push('💎 ' + o.mc); r.t.mc = (r.t.mc || 0) + o.mc; }
  if (o.kl && typeof kes === 'function') { kes().kl = (kes().kl || 0) + o.kl; m.push('🧱 ' + o.kl); r.t.kl = (r.t.kl || 0) + o.kl; }
  if (o.es != null && typeof kesVer === 'function') { const e = kesVer(o.es); r.t.es = (r.t.es || 0) + 1; m.push('🗡️ ' + (e ? kesAd(e) + ' (' + kkL(KES_NAD[e.r].ad[0], KES_NAD[e.r].ad[1]) + ')' : kkL('sandık dolu: külçe', 'chest full: ingots'))); }
  if (o.e) for (const id in o.e) m.push(typeof esyaAd === 'function' ? esyaAd(id) : id);
  return m.join(' · ');
}
// katın kapıları: bekçi katlarında tek kapı; diğerlerinde en az biri savaş olan üç farklı kapı
function zndKapilar(f) {
  if (f >= ZND_KAT) return ['efendi']; if (f % 4 === 0) return ['bekci'];
  const hv = [['sav', 3], ['seck', 2], ['pinar', f > 1 ? 1.6 : 0], ['sandik', 1.4], ['sunak', 1.6]], D = [Math.random() < .6 ? 'sav' : 'seck'];
  while (D.length < 3) {
    const L = hv.filter(function (x) { return D.indexOf(x[0]) < 0 && x[1] > 0; }), top = L.reduce(function (s, x) { return s + x[1]; }, 0); let x = Math.random() * top, sec = L[0][0];
    for (let i = 0; i < L.length; i++) { x -= L[i][1]; if (x <= 0) { sec = L[i][0]; break; } }
    D.push(sec);
  }
  return D.sort(function () { return Math.random() - .5; });
}
function zndKalanOran(r) { return kkTot(r.A) / Math.max(1, kkTot(r.A0)); }
function zndGir() {
  if (!zndAcik()) return; const Z = znd(); if (Z.r) return;
  if (Z.g.n >= ZND_GUN) return toast(kkL('Bugünkü ' + ZND_GUN + ' inişini kullandın', 'You used today’s ' + ZND_GUN + ' runs'));
  const A = kkEvPay(1); if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
  if (typeof enHarca === 'function' && !enHarca(ZND_EN)) return;
  Z.g.n++; Z.r = { f: 1, A0: A, A: Object.assign({}, A), p: zndGirisGuc(A), k: {}, d: zndKapilar(1), sun: null, t: {} };
  try { sfx('tap'); } catch (e) { } toast('🕳️ ' + kkL('Zindana indin: bir kapı seç', 'You entered the dungeon: pick a door'));
  save(); zndCiz(true);
}
function zndBitir(neden) {
  const Z = znd(), r = Z.r; if (!r) return; const kat = r.f - 1, t = r.t || {};
  if (kat > (Z.rek || 0)) Z.rek = kat; try { S.st.znd = Math.max(S.st.znd || 0, Z.rek || 0); } catch (e) { }
  const oz = [t.g ? '💰 ' + fmt(t.g) : '', t.mc ? '💎 ' + t.mc : '', t.kl ? '🧱 ' + t.kl : '', t.es ? '🗡️ ' + t.es : ''].filter(Boolean).join(' · ');
  const bas = (neden === 'zafer' ? '🏆 ' + kkL('Zindan efendisi yenildi!', 'The dungeon lord is beaten!') : neden === 'yenik' ? '💀 ' + kkL('Zindanda ordun tükendi', 'Your army gave out in the dungeon') : '🚪 ' + kkL('Zindandan çıktın', 'You left the dungeon')) + ' · ' + kkL(kat + ' kat geçildi', kat + ' floors cleared');
  toast(bas); try { postaEkle('savas', bas, oz ? kkL('Bu inişte kazandıkların: ', 'Earned this run: ') + oz : '', { ik: '🕳️' }); } catch (e) { }
  try { sfx(neden === 'zafer' ? 'win' : 'tap'); } catch (e) { }
  Z.r = null; save(); try { render(); } catch (e) { } zndCiz(true);
}
function zndIlerle(r) {
  r.f++; if (r.f > ZND_KAT) return zndBitir('zafer');
  r.d = zndKapilar(r.f); save(); try { render(); } catch (e) { } zndCiz(true);
}
function zndKapiSec(i) {
  const Z = znd(), r = Z.r; if (!r || r.sun) return; const tip = r.d[i]; if (!tip) return; const f = r.f, K = ZND_KAPI[tip];
  if (tip === 'pinar') {
    let n = 0; for (const k in r.A0) { const ek = Math.floor((r.A0[k] - (r.A[k] || 0)) * .35); if (ek > 0) { r.A[k] = (r.A[k] || 0) + ek; n += ek; } }
    toast('⛲ ' + kkL(fmt(n) + ' asker zindandaki orduna geri döndü', fmt(n) + ' soldiers rejoined your dungeon army')); return zndIlerle(r);
  }
  if (tip === 'sandik') { toast('🎁 ' + zndOdulVer(zndOdul(f, tip, r, true), r, kkL('Zindan sandığı', 'Dungeon chest'))); return zndIlerle(r); }
  if (tip === 'sunak') { r.sun = Object.keys(ZND_KUT).sort(function () { return Math.random() - .5; }); save(); return zndCiz(true); }
  // savaş kapıları
  const T = zndDusman(f, tip), once = Object.assign({}, r.A);
  const R = kkMiniSavas(Object.assign({}, r.A), T[0], T[1], { ad: '🕳️ ' + kkL('Zindan katı ' + f, 'Dungeon floor ' + f) + ' · ' + kkL(K.ad[0], K.ad[1]), yer: 'zindan', kayipsiz: true, guc: 1 + .08 * (r.k.guc || 0) });
  const A = {}; for (const k in once) { let n = R.kalan[k] || 0; if (r.k.sifa) n += Math.floor((once[k] - n) * Math.min(.5, .1 * r.k.sifa)); if (n > 0) A[k] = n; }
  r.A = A;
  if (R.win) { toast(K.e + ' ' + kkL('Kat ' + f + ' geçildi', 'Floor ' + f + ' cleared') + ' · ' + zndOdulVer(zndOdul(f, tip, r, true), r, kkL('Zindan katı ' + f, 'Dungeon floor ' + f))); try { sfx('win'); } catch (e) { } return zndIlerle(r); }
  try { sfx('lose'); } catch (e) { }
  if (kkTot(r.A) < Math.max(1, kkTot(r.A0) * .02)) return zndBitir('yenik');
  toast('💀 ' + kkL('Kat ' + f + ' geçilemedi: ordun geri çekildi. Başka kapı dene ya da çık.', 'Floor ' + f + ' held: your army fell back. Try another door or leave.'));
  save(); try { render(); } catch (e) { } zndCiz(true);
}
function zndKutSec(k) {
  const Z = znd(), r = Z.r; if (!r || !r.sun || !ZND_KUT[k]) return;
  r.k[k] = (r.k[k] || 0) + 1; r.sun = null; const Q = ZND_KUT[k];
  toast('✨ ' + kkL(Q.ad[0], Q.ad[1]) + ': ' + kkL(Q.a[0], Q.a[1])); try { sfx('tap'); } catch (e) { }
  zndIlerle(r);
}
function zndHtml() {
  let h = '<div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('zindan', '🕳️') : '🕳️') + ' ' + kkL('Zindan', 'Dungeon') + '</h3>';
  if (!zndAcik()) return h + '</div><p class="eff" style="margin:0">🔒 ' + kkL('Dalga ' + ZND_DALGA + '’da açılır: her katta bir kapı seç, kutsama topla, zindan efendisine kadar in.', 'Opens at wave ' + ZND_DALGA + ': pick a door on every floor, gather blessings and descend to the dungeon lord.') + '</p>';
  const Z = znd(), r = Z.r, hak = Math.max(0, ZND_GUN - Z.g.n);
  if (!r) {
    h += '<span class="lv">' + kkL('rekor ', 'best ') + (Z.rek || 0) + '/' + ZND_KAT + '</span></div>';
    h += '<p class="eff" style="margin:0 0 6px">' + kkL(ZND_KAT + ' katlı zindana evdeki ordunla in. Her katta <b>üç kapıdan birini</b> seç: savaş, seçkin düşman, pınar, sandık ya da sunak. 4. ve 8. katta bekçi, son katta zindan efendisi bekler.', 'Descend the ' + ZND_KAT + '-floor dungeon with your home army. On every floor pick <b>one of three doors</b>: battle, elite, spring, chest or altar. Wardens wait on floors 4 and 8, the dungeon lord on the last.') + '</p>';
    h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Alıştırmadır: gerçek askerin ölmez. Ama inişteki kayıpların kat kat taşınır; ordun tükenirse iniş biter. Bekçiler ve efendi komutan eşyası verir.', 'It is practice: your real soldiers don’t die. But losses carry over from floor to floor; if your army gives out, the run ends. Wardens and the lord drop commander gear.') + '</small></p>';
    return h + '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">⚡ ' + ZND_EN + ' · ' + kkL('bugün ' + hak + '/' + ZND_GUN, hak + '/' + ZND_GUN + ' today') + '</small><button class="sm g" data-zndg="1"' + (hak < 1 ? ' disabled' : '') + '>🕳️ ' + kkL('Zindana in', 'Enter') + '</button></div>';
  }
  const oran = zndKalanOran(r), kt = Object.keys(r.k).filter(function (k) { return r.k[k] > 0; });
  h += '<span class="lv">' + kkL('Kat ', 'Floor ') + r.f + '/' + ZND_KAT + '</span></div>';
  h += '<div class="zndiz">' + Array.from({ length: ZND_KAT }, function (_, i) { const f = i + 1; return '<span class="' + (f < r.f ? 'ok' : f === r.f ? 'on' : '') + (f === ZND_KAT ? ' son' : f % 4 === 0 ? ' bk' : '') + '">' + (f === ZND_KAT ? '🐲' : f % 4 === 0 ? '👹' : f) + '</span>'; }).join('') + '</div>';
  h += '<div class="zndor"><div class="zndbar"><i style="width:' + Math.round(oran * 100) + '%"></i></div><small>🪖 ' + kkL('Zindandaki ordun: ', 'Dungeon army: ') + '<b>' + fmt(kkTot(r.A)) + '</b> / ' + fmt(kkTot(r.A0)) + ' (%' + Math.round(oran * 100) + ')</small></div>';
  if (kt.length) h += '<p class="eff zndkt"><small>' + kt.map(function (k) { const Q = ZND_KUT[k]; return '<span title="' + kkEsc(kkL(Q.a[0], Q.a[1])) + '">' + Q.e + ' ' + kkL(Q.ad[0], Q.ad[1]) + (r.k[k] > 1 ? ' ×' + r.k[k] : '') + '</span>'; }).join(' ') + '</small></p>';
  if (r.sun) {
    h += '<p class="eff" style="margin:6px 0 4px"><b>✨ ' + kkL('Sunak: bir kutsama seç', 'Altar: pick a blessing') + '</b></p><div class="zndkp">' + r.sun.map(function (k) { const Q = ZND_KUT[k]; return '<button class="zndk" data-zndq="' + k + '"><b>' + Q.e + ' ' + kkL(Q.ad[0], Q.ad[1]) + '</b><small>' + kkL(Q.a[0], Q.a[1]) + '</small></button>'; }).join('') + '</div>';
    return h;
  }
  h += '<div class="zndkp">' + r.d.map(function (tip, i) {
    const K = ZND_KAPI[tip]; let alt = kkL(K.a[0], K.a[1]);
    if (tip === 'sav' || tip === 'seck' || tip === 'bekci' || tip === 'efendi') {
      const T = zndDusman(r.f, tip); let tah = ''; try { tah = tahminA(r.A, T[0], T[1]); } catch (e) { }
      alt = fmt(kkTot(T[0])) + kkL(' düşman', ' enemies') + (tah ? ' <span class="w2est" style="background:' + wEstCol(tah) + '">' + kkEsc(kkT(tah)) + '</span>' : '') + '<br>' + kkL('Ödül: ', 'Reward: ') + zndOdulYaz(zndOdul(r.f, tip, r));
    }
    return '<button class="zndk ' + tip + '" data-zndk="' + i + '"><b>' + K.e + ' ' + kkL(K.ad[0], K.ad[1]) + '</b><small>' + alt + '</small></button>';
  }).join('') + '</div>';
  const ck = window._zndCik && Date.now() - window._zndCik < 4000;
  h += '<div class="foot" style="gap:6px;align-items:center;margin-top:8px"><small style="color:var(--mute)">' + kkL('Kazandıkların senin; çıkarsan iniş biter.', 'What you earned is yours; leaving ends the run.') + '</small><button class="sm' + (ck ? ' zndOn' : '') + '" data-zndc="1">🚪 ' + (ck ? kkL('Emin misin?', 'Sure?') : kkL('Çık', 'Leave')) + '</button></div>';
  return h;
}
function zndCiz(zorla) {
  const el = $('zndv'); if (!el) return;
  const gizle = (S.wave || 1) < ZND_DALGA - 2; el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('zndv', zndHtml(), true);
}
function zndInit() {
  const st = document.createElement('style');
  st.textContent = '#zndv .zndiz{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:2px 0 8px}#zndv .zndiz span{text-align:center;font-size:11px;font-weight:700;line-height:22px;height:22px;border:1px solid var(--line);border-radius:6px;color:var(--mute);overflow:hidden}#zndv .zndiz span.ok{background:rgba(111,148,70,.3);color:inherit}#zndv .zndiz span.on{border-color:var(--gold,#c9a145);outline:2px solid var(--gold,#c9a145);color:inherit}#zndv .zndiz span.bk,#zndv .zndiz span.son{font-size:12px}' +
    '#zndv .zndor{margin:0 0 6px}#zndv .zndbar{height:8px;border-radius:5px;background:rgba(0,0,0,.18);overflow:hidden;margin-bottom:3px}#zndv .zndbar i{display:block;height:100%;background:linear-gradient(90deg,#b5523a,#c9a145 45%,#6f9446)}#zndv .zndkt{margin:0 0 6px}#zndv .zndkt span{display:inline-block;border:1px solid var(--gold,#c9a145);border-radius:9px;padding:0 7px;margin:0 3px 3px 0}' +
    '#zndv .zndkp{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#zndv .zndk{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:4px;padding:9px 7px;border:1px solid var(--line);border-radius:12px;background:rgba(0,0,0,.06);cursor:pointer;min-width:0;text-align:center;align-items:center}#zndv .zndk b{font-size:13px}#zndv .zndk small{font-size:11px;line-height:1.3;color:var(--mute);overflow-wrap:anywhere}#zndv .zndk.seck,#zndv .zndk.bekci,#zndv .zndk.efendi{border-color:#b5523a}#zndv .zndk.sunak{border-color:var(--gold,#c9a145)}#zndv .zndk.pinar{border-color:#3f7fd0}#zndv .zndk:active{transform:scale(.97)}' +
    '#zndv .zndkp:has(.zndk:only-child){grid-template-columns:1fr}#zndv .zndOn{outline:2px solid var(--lack,#b5523a)}#zndv .zndk .w2est{display:inline-block;margin-top:2px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('zndv', function () { return $('kulv') || $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.zndg) zndGir();
      else if (b.dataset.zndk) zndKapiSec(+b.dataset.zndk);
      else if (b.dataset.zndq) zndKutSec(b.dataset.zndq);
      else if (b.dataset.zndc) { if (window._zndCik && Date.now() - window._zndCik < 4000) { window._zndCik = 0; zndBitir('cik'); } else { window._zndCik = Date.now(); zndCiz(true); } }
    }, zndCiz, 0);
  }, 700);
  setInterval(function () { try { zndCiz(false); } catch (e) { } }, 5000);
}
