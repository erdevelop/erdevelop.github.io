/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · oyun sistemleri (2)
   Beklenen kayıp ve cesur sefer, baskın şeridi ve sığınma, üst bilgi şeridi, ilk adımlar vurgusu.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. Oyun hazır olunca sistemInit() çağrılır. */

/* ================= BEKLENEN KAYIP VE CESUR SEFER ================= */
const CESUR_CARPAN = 1.25; // kolay olmayan savaşı kazanınca ganimet çarpanı
/* tahmin + beklenen kayıp: savaş motorunu bir kez çalıştırıp başlangıç ve bitiş ordusunu yakalar */
function tahminD(A, B, def) {
  const eski = window.kkCap, c = window.kkCap = {}; let r;
  try { r = tahminA(A, B, def); } finally { window.kkCap = eski; }
  const sent = kkTot(A), lost = c.A0 ? Math.max(0, kkTot(c.A0) - kkTot(c.A1)) : 0;
  return { r: r, lost: Math.round(lost), sent: sent };
}
function cesurMu(r) { return r === 'kazanırsın' || r === 'çok zorlu' || r === 'kaybedersin'; }
/* hedef kartındaki "beklenen kayıp" satırı */
function w2EkHtml(A, T) {
  if (!T || kkTot(A) < 1) return '';
  const d = tahminD(A, T[0], T[1]), kazan = d.r === 'kolay kazanırsın' || d.r === 'kazanırsın';
  const yarali = Math.floor(d.lost * Math.min(.6, woundFrac()));
  let h = kazan
    ? kkL('Beklenen kayıp: yaklaşık <b>' + fmt(d.lost) + '</b> / ' + fmt(d.sent) + ' asker', 'Expected losses: about <b>' + fmt(d.lost) + '</b> / ' + fmt(d.sent) + ' soldiers')
    : kkL('Bu orduyla büyük olasılıkla <b>kaybedersin</b>: yaklaşık ' + fmt(d.lost) + ' / ' + fmt(d.sent) + ' asker gider', 'With this army you will most likely <b>lose</b>: about ' + fmt(d.lost) + ' / ' + fmt(d.sent) + ' soldiers fall');
  if (d.lost > 0 && yarali > 0) h += kkL(' (' + fmt(yarali) + ' kadarı yaralı olarak revire döner)', ' (about ' + fmt(yarali) + ' return wounded to the infirmary)');
  h += '.';
  if (d.r === 'kazanırsın') h += '<br>🎲 ' + kkL('<b>Cesur sefer:</b> savaş kolay değil; kazanırsan ganimet +%25.', '<b>Bold march:</b> this fight is not easy; win it for +25% loot.');
  return h;
}

/* ================= BASKIN: ŞERİT, SIĞINMA, SAVUNMA EMRİ ================= */
function savCarpan() { return (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul(); }
/* savunma tahmini: defend() ile aynı çarpanlar (sur, gözcü kulesi) */
function savTahmin(E) {
  const A = {}; for (const k in U) { const n = S.ar[k] || 0; if (n > 0) A[k] = n; }
  if (kkTot(A) < 1) return { win: false, lost: 0, sent: 0, bos: true };
  const tv = Math.min(.4, (S.lv.tower || 0) * .05), E2 = {}; for (const k in E) E2[k] = E[k] * (1 - tv);
  const oA = mA, oB = mB, oHA = hA, oHB = hB, cm = savCarpan(), w = raidThreat(); let a, b;
  const eski = window.kkCap; window.kkCap = null;
  try { mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm * (1 + (S.lv.wall || 0) * .12) * (1 + wonV('kale')) * (1 + .03 * kkLin(S.lv.rTahk || 0)) * (typeof arsYv === 'function' ? 1 + arsYv('rIstihkam') : 1); mB = hB = (1 + .02 * (w - 1)) * raidQ(); const fr = fight(Object.assign({}, A), E2, {}); a = fr[0]; b = fr[1]; }
  finally { mA = oA; mB = oB; hA = oHA; hB = oHB; window.kkCap = eski; }
  return { win: kkTot(b) < .5, lost: Math.round(Math.max(0, kkTot(A) - kkTot(a))), sent: kkTot(A) };
}
/* sığın: askerler savaşmaz (kayıp yok), köy yağmalanır */
function kkSigin(auto, E0) {
  const R = S.draid || { E: E0 || {} }; if (!S.draid && !E0) return; const r0 = kkRap0(), ad = kkL('Baskın: ', 'Raid: ') + kkT(raidName());
  const w = raidThreat(), pct = Math.max(5, 25 - (S.lv.wall || 0) * 4) / 100, st = [], pl = {};
  ['w', 's', 'g'].forEach(function (r) { const amt = Math.floor((S[r] || 0) * pct); if (amt > 0) { S[r] -= amt; pl[r] = amt; st.push(fmt(amt) + ' ' + ({ w: kkL('odun', 'wood'), s: kkL('taş', 'stone'), g: kkL('altın', 'gold') }[r])); } });
  if (!auto || S.draid) raidSonuc(false, 0); // 17.393
  S.st.rl = (S.st.rl || 0) + 1;
  S.misilleme = { nm: raidName(), w: w, pl: pl, plt: (st.join(', ') || 'yok'), force: Object.assign({}, R.E), q: R.q || 1, e: Date.now() + 1800000 };
  S.lr2 = kkL('Sığındın, asker kaybı yok. Köy yağmalandı: ', 'You took shelter, no soldiers lost. The village was plundered: ') + (st.join(', ') || kkL('yok', 'none')) + kkL('. Peşlerine düş: Savaş sekmesinde Misilleme yap.', '. Go after them: Retaliate on the War tab.');
  S.draidRep = null; S.draid = null; S.raidT = Date.now() + raidInterval();
  try { kkRaporKaydet({ yer: 'siginma', kind: 'raid', xy: kkRapSavasYeri(null, 'siginma') || undefined, ad: ad, win: false, A0: {}, A1: {}, E0: kkRapTam(R.E), E1: {}, loot: kkRapFark(r0), yarali: 0 }); } catch (e) { }
  if (!auto) { toast(kkL('🏚️ Sığındın: asker kaybı yok, köy yağmalandı', '🏚️ You took shelter: no soldiers lost, the village was plundered')); if (typeof sfx === 'function') sfx('lose'); save(); render(); }
  else kkOlay(kkL('🏚️ Baskında sığındın: asker kaybı yok, köy yağmalandı', '🏚️ You sheltered during a raid: no soldiers lost, village plundered'));
}
/* defend() sarmalayıcısı: emir "akıllı" ise kaybedilecek savaşta sığınır; görünürken savaş sahnesi oynatır */
function kkSavun(E, auto) {
  if (S.savEmir === 'akil' && !(S.draid && S.draid.zor)) { // zor: oyuncu Savun'a kendisi bastı
    let t = null; try { t = savTahmin(E); } catch (e) { } if (t && !t.win) { kkSigin(auto, E); return false; } }
  const r0 = kkRap0(), ad = kkL('Baskın: ', 'Raid: ') + kkT(raidName());
  const eski = window.kkCap; window.kkCap = {}; let win;
  try { win = defend0(E, auto); } finally { const c = window.kkCap; window.kkCap = eski; if (c && c.A0) { try { if (auto) kkRaporSavas(null, c, ad, { r0: r0, yer: 'savunma' }); else kkSavasBitti(null, c, ad, { r0: r0, yer: 'savunma' }); } catch (e) { } } }
  return win;
}
function baskinSerit() {
  const el = $('kkBaskin'); if (!el) return;
  const R = S.draid; if (!R || window.kkDraidGor) { if (!el.classList.contains('hide')) { el.classList.add('hide'); el._k = ''; } return; } // üstteki baskın kartı görünürken şerit gizli
  const rem = Math.max(0, (R.dl - Date.now()) / 1000);
  if (el._k !== String(R.id)) {
    el._k = String(R.id); let t = null; try { t = savTahmin(R.E); } catch (e) { }
    const dus = fmt(Math.round(kkTot(R.E)));
    const th = !t ? '' : t.bos ? kkL('evde asker yok', 'no soldiers at home') : t.win ? kkL('savunursan <b>kazanırsın</b>, kayıp ~' + fmt(t.lost), 'defend and you <b>win</b>, losses ~' + fmt(t.lost)) : kkL('savunursan <b>kaybedersin</b>, kayıp ~' + fmt(t.lost), 'defend and you <b>lose</b>, losses ~' + fmt(t.lost));
    el.innerHTML = '<span class="bt"><b>⚔️ ' + (R.by ? kkL('Büyük baskın!', 'Great raid!') : kkL('Baskın geliyor!', 'Raid incoming!')) + '</b> <span id="kkBaskinT"></span> · ' + dus + kkL(' düşman', ' enemies') + (th ? ' · ' + th : '') + '</span><span class="btns"><button class="sm" data-bs="savun">' + kkL('Savun', 'Defend') + '</button><button class="sm g" data-bs="sigin" title="' + kkL('Askerler savaşmaz, kayıp olmaz; köy yağmalanır', 'Soldiers do not fight, none are lost; the village is plundered') + '">' + kkL('Sığın', 'Shelter') + '</button></span>';
    el.classList.remove('hide');
  }
  const tt = $('kkBaskinT'); if (tt) tt.textContent = tm(rem);
}
function savEmirHtml() {
  const e = S.savEmir === 'akil' ? 'akil' : 'savas';
  return '<div class="kch" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:8px"><span>' + kkL('Savunma emri', 'Defense order') + '</span><span class="btns" style="gap:4px"><button class="sm' + (e === 'savas' ? '' : ' g') + '" data-emir="savas">' + kkL('Her zaman savaş', 'Always fight') + '</button><button class="sm' + (e === 'akil' ? '' : ' g') + '" data-emir="akil">' + kkL('Kaybedeceksem sığın', 'Shelter if losing') + '</button></span></div><p class="eff" style="margin:6px 0 0"><small>' + kkL('Sığınınca askerler savaşmaz ve ölmez, ama köy yağmalanır. Süre dolunca ya da sen yokken bu emir uygulanır.', 'When sheltering, soldiers do not fight or die, but the village is plundered. This order applies when the timer runs out or while you are away.') + '</small></p>';
}

/* ================= ÜST BİLGİ ŞERİDİ: mevsim, hava, giriş serisi ================= */
var kkSeritAcik = '';
function seritRender() {
  const el = $('kkSerit'); if (!el) return;
  const si = seaIdx(), w = WKS[wkIdx() % 5], hk = havaNow(), H = HAVA[hk], n = typeof rtDonguGun === 'function' ? rtDonguGun() : 0;
  const ik = ['❄️', '🌱', '☀️', '🍂'][kkSeason()] || '🍃';
  const ms = typeof kkMevSecili === 'function' ? kkMevSecili() : null;
  const c = function (id, ic, yazi) { return '<button class="schip' + (kkSeritAcik === id ? ' on' : '') + '" data-sc="' + id + '" aria-expanded="' + (kkSeritAcik === id) + '">' + ic + ' ' + yazi + '</button>'; };
  const h = c('sea', ik, kkEsc(kkT(SEA[si].n)) + ' · ' + kkEsc(kkT(w.n)) + (ms == null ? '' : ' · 👁 ' + ['❄️', '🌱', '☀️', '🍂'][ms])) + c('hava', ikRes('hava-' + hk, H.i), kkL(H.n, H.ne)) + (n > 0 ? c('seri', '🔥', kkL(n + '. gün', 'Day ' + n) + (typeof rtGirisAlabilir === 'function' && rtGirisAlabilir() ? ' 🎁' : '')) : '') + seritEtk() + (kkSeritAcik === 'sea' ? kkMevSecHtml(si, w, ms) : '');
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
  const sea = $('sea'), hv = $('kkHava'), sk = $('strk');
  if (sea) sea.classList.add('hide'); // 17.137: metin artık çipin altındaki pencerede (kkMevSecHtml)
  if (hv) hv.classList.toggle('hide', kkSeritAcik !== 'hava');
  if (sk) { sk.classList.toggle('hide', kkSeritAcik !== 'seri'); if (kkSeritAcik === 'seri' && !window.strkAcik) { window.strkAcik = true; renderStreak(); } }
}

// 17.137: mevsim çipine dokununca şeridin altında açılan pencere: mevsimin etkisi + görünüm önizlemesi seçimi
// (#sea ana ekranda gizli kaldığı için pencere şeridin içinde; oyun etkileri gerçek mevsimle sürer)
function kkMevSecHtml(si, w, ms) {
  if (typeof kkMevSec !== 'function') return '';
  const N = [['❄️', 'Kış', 'Winter'], ['🌱', 'İlkbahar', 'Spring'], ['☀️', 'Yaz', 'Summer'], ['🍂', 'Sonbahar', 'Autumn']];
  const bt = function (v, t, on) { return '<button type="button" class="kmsB' + (on ? ' on' : '') + '" data-mev="' + v + '" aria-pressed="' + on + '">' + t + '</button>'; };
  let h = '<div class="kmsP" id="kkMevSec"><div>' + kkEsc(kkT(SEA[si].n)) + ': ' + kkEsc(kkL(SEA[si].d, SEA[si].de || SEA[si].d)) + ' · ' + kkEsc(kkT(w.n)) + ': ' + kkEsc(kkT(w.d)) + '</div>' +
    '<div class="kmsT">' + kkL('Görünüm önizlemesi: kale şehri ve harita seçtiğin mevsimle çizilir. Üretim ve hava gerçek mevsimle sürer.', 'View preview: the castle town and map are drawn in the season you pick. Production and weather follow the real season.') + '</div><div class="kmsR">' + bt('oto', '🔄 ' + kkL('Otomatik', 'Auto'), ms == null);
  for (let i = 0; i < 4; i++) h += bt(i, N[i][0] + ' ' + kkL(N[i][1], N[i][2]), ms === i);
  return h + '</div></div>';
}

// 17.38: etkinlikler (takvim) Ayarlar'dan çıkıp şeridin sağına geldi; hazır ödül / açık pencere sayısı rozette
function seritEtk() {
  if (typeof tkAc !== 'function') return '';
  let n = 0; try { n = (typeof tkHazir === 'function' ? tkHazir() : 0) + (typeof tkAcikPencere === 'function' && tkAcikPencere() ? 1 : 0); } catch (e) { }
  return '<button class="schip setk" data-sc="etk" title="' + kkL('Etkinlikler', 'Events') + '">📅 <span class="setkY">' + kkL('Etkinlik', 'Events') + '</span>' + (n ? '<i class="setkN">' + n + '</i>' : '') + '</button>';
}

/* ================= İLK ADIMLAR: sıradaki adımı parlat ================= */
function rbSira() { const d = (S.rehber && S.rehber.d) || {}; let i = 0; while (i < REHBER.length && d[i]) i++; return i; }
// adımın binası: 'kaynak' → Oduncu/Taş ocağından düşük olanı
function rbBina(i) { const k = REHBER[i] && REHBER[i][4]; if (k === 'kaynak') return (S.lv.wood || 0) <= (S.lv.stone || 0) ? 'wood' : 'stone';
  // 17.295: Ana bina çağ kapısında kilitliyse (ör. Kasaba için Depo Sv 2 eksik) parmak kilitli Ana binayı değil eksik binayı gösterir
  if (k === 'main') { try { const n = typeof kkAnaKapi === 'function' ? kkAnaKapi() : 0; if (n) { const e = kkCagSartListe(n).find(function (o) { return !o.ok && o.x[0] === 'b' && o.x[1] !== 'main' && D[o.x[1]]; }); if (e) return e.x[1]; } } catch (e) { } }
  return k || null; }
function ilkAdimHedef() {
  if (!S.rehber || S.rehber.fin || S.rehber.hide || S.rehber.v !== 4) return null;
  const i = rbSira(); if (i >= REHBER.length) return null;
  let tab = REHBER[i][2]; { const kb = rbBina(i), kc = kb && $('c-' + kb), pn = kc && kc.closest('.pane'); if (pn) tab = pn.id.slice(2); } const akt = (document.querySelector('.tab.on') || {}).dataset; const acik = akt && akt.t === tab;
  if (!acik) return { el: document.querySelector('.tab[data-t="' + tab + '"]'), i: i };
  let el = null; const k = rbBina(i);
  if (k) el = $('bt-' + k);
  else if (tab === 'o') el = document.querySelector('#p-o #mil button:not([disabled])') || document.querySelector('#p-o button[data-u]:not([disabled])') || document.querySelector('#p-o button[data-k]:not([disabled])');
  else if (tab === 's') el = document.querySelector('#hedefv .hsel button[data-kw]:not([disabled])') || document.querySelector('#hedefv .hsel button.otkt[data-otksf]:not(.otke):not(.on):not([disabled])') || document.querySelector('#hedefv .hrow[data-hk="wave"]'); // 17.295: önce ☆ yer imi düğmesi parlıyordu; birlik seçilmediyse birlik kartı
  else if (tab === 'a') el = document.querySelector('#p-a input, #p-a button:not([disabled])');
  return { el: el, i: i };
}
function ilkAdimRender() {
  const h = ilkAdimHedef(), eski = document.querySelector('.kkparla');
  const yeni = h && h.el && kkGorunur(h.el) ? h.el : null;
  if (eski && eski !== yeni) eski.classList.remove('kkparla');
  if (yeni && !yeni.classList.contains('kkparla')) yeni.classList.add('kkparla');
}

/* ================= SIRADAKİ HEDEF: kaynak çubuğunun altında tek satır ================= */
// Öncelik: aç/susuz ordu → başlangıç rehberi → alınmayı bekleyen görev → boşta inşaatçı → kazanılabilir dalga → sonraki aşama.
let _hdfT = 0, _hdfDalga = { w: 0, t: 0, ok: false };
function kkHedefSec() {
  const L = S.lv, st = stg(L), now = Date.now();
  try { const h = need(); if (h.f) return { ic: '🍞', t: kkL('Yemek bitti, asker eğitilemiyor: Çiftliği yükselt', 'Food ran out, no training: upgrade the Farm'), k: 'farm' }; if (h.a) return { ic: '💧', t: kkL('Su bitti, asker eğitilemiyor: Kuyuyu yükselt', 'Water ran out, no training: upgrade the Well'), k: 'well' }; } catch (e) { }
  try { if (typeof kySayi === 'function') { const bos = kyYerTop() - kyCalisabilir(); if (bos > 0 && kySayi() >= kyKapasite()) return { ic: '🏠', t: kkL('Evler dolu, ' + bos + ' iş yeri boş: Ev’i yükselt', 'Houses full, ' + bos + ' jobs empty: upgrade the House'), k: 'ev' }; } } catch (e) { }
  const R = S.rehber;
  if (R && R.v === 4 && !R.fin && !R.hide && typeof REHBER !== 'undefined') {
    const i = rbSira();
    if (i < REHBER.length) return { ic: '🎓', t: kkT(REHBER[i][0]) + ' · ' + kkL('rehber ', 'guide ') + (i + 1) + '/' + REHBER.length, k: rbBina(i), tab: REHBER[i][2] };
  }
  const qb = document.querySelector('#quests button[data-q]:not([disabled])');
  if (qb) { const c = qb.closest('.q'), p = c && c.querySelector('p'); const ad = p ? (p.firstChild && p.firstChild.textContent || '').trim() : ''; return { ic: '🎁', t: kkL('Görev ödülün hazır', 'Quest reward ready') + (ad ? ': ' + ad : ''), el: 'quests', tab: 'b' }; }
  try { const n = tkHazir(); if (n) return { ic: '🎁', t: kkL('Etkinlik ödülün hazır', 'Event reward ready') + (n > 1 ? ' (' + n + ')' : ''), fn: function () { tkAc(); } }; const p = tkAcikPencere(); if (p) return { ic: p.i, t: kkL(p.n[0] + ' açık: katıl, +' + TK_PENCERE_Y + '⭐', p.n[1] + ' is open: join, +' + TK_PENCERE_Y + '⭐'), fn: function () { tkAc('g'); } }; } catch (e) { }
  if (!Object.keys(S.up || {}).length) {
    let en = null, enC = Infinity;
    ORDER.forEach(function (k) {
      const d = D[k]; if (!d || d.req || (d.lock && st < d.lock)) return; if (typeof kkSinirda === 'function' && kkSinirda(k)) return;
      const c = cost(k, L[k] || 0); if (S.w < c.w || S.s < c.s || (S.g || 0) < c.g || (S.i || 0) < c.i) return;
      const top = c.w + c.s + c.i * 2 + c.g * 5, puan = k === 'main' ? top * .5 : top; if (puan < enC) { enC = puan; en = k; }
    });
    if (en) return { ic: '🔨', t: kkL('İnşaatçılar boşta: ', 'Builders are idle: ') + kkT(D[en].n) + ' Sv ' + ((L[en] || 0) + 1), k: en };
  }
  const w = S.wave || 1, A = {}; for (const k in U) if ((S.ar[k] || 0) > 0) A[k] = S.ar[k];
  // dalgaya giden ordu yoldayken aynı dalga yeniden önerilmez
  if (Object.keys(A).length && !(S.sefer || []).some(function (m) { return m.kind === 'wave' && m.ph !== 'back'; })) {
    if (_hdfDalga.w !== w || now - _hdfDalga.t > 15000) { let ok = false; try { ok = /kazan/.test(wEst({ k: 'wave' })); /* 17.376: sefere gidecek birlikle */ } catch (e) { } _hdfDalga = { w: w, t: now, ok: ok }; }
    if (_hdfDalga.ok) return { ic: '🔥', t: kkL('Dalga ' + w + ' kazanılabilir: saldır', 'Wave ' + w + ' is winnable: attack'), tab: 's' };
  }
  // sonraki çağın ilk eksik şartı (çağ şartları)
  if (st < 8 && typeof kkCagSartListe === 'function') {
    const eks = kkCagSartListe(st + 1).find(function (o) { return !o.ok; });
    if (eks) {
      const x = eks.x, ad = kkL(SN[st] + ' için: ', kkT(SN[st]) + ': ') + eks.ad + (x[0] !== 'b' || x[1] !== 'main' ? ' (' + fmt(eks.d[0]) + '/' + fmt(eks.d[1]) + ')' : '');
      let k = x[0] === 'b' ? x[1] : x[0] === 'kisla' ? CAG_KISLA.slice().sort(function (a, b) { return (L[a] || 0) - (L[b] || 0); })[0] : null;
      if (k && D[k] && !(D[k].lock && st < D[k].lock)) return { ic: '🏰', t: ad, k: k };
      return { ic: '🏰', t: ad, tab: x[0] === 'harika' ? 'l' : 's' };
    }
  }
  const esik = typeof CAG_ESIK !== 'undefined' ? CAG_ESIK.slice(2) : [3, 6, 10, 20, 30, 40, 50], sn = esik.find(function (x) { return (L.main || 1) < x; });
  if (sn) return { ic: '🏰', t: kkL('Ana bina Sv ' + sn + ' → ' + SN[st] + ' aşaması', 'Town hall Lv ' + sn + ' → ' + kkT(SN[st]) + ' stage'), k: 'main' };
  return { ic: '🏰', t: kkL('Ana binayı yükselt: Sv ' + ((L.main || 1) + 1), 'Upgrade the Town hall: Lv ' + ((L.main || 1) + 1)), k: 'main' };
}
let _hdfSon = null; let _pmkHz = null;
function kkHedefRender() {
  const el = $('kkHedef'); if (!el) return; const now = Date.now(); if (now - _hdfT < 1500 && el._h) return; _hdfT = now;
  let h = null; try { h = kkHedefSec(); } catch (e) { }
  _hdfSon = h;
  const ht = h ? '<span class="hdi">' + h.ic + '</span><span class="hdm"><small>' + kkL('Sıradaki hedef', 'Next goal') + '</small>' + kkEsc(h.t) + '</span><span class="hdo">›</span>' : '';
  if (el._h !== ht) { el._h = ht; el.innerHTML = ht; el.classList.toggle('hide', !h); }
  // başlangıç rehberi sürerken: hedef kartı nabız gibi atar, gidilecek binanın düğmesini parmak gösterir
  const R = S.rehber, rb = !!(R && R.v === 4 && !R.fin && !R.hide);
  el.classList.remove('kkIsaret'); // parmağı artık yalnız tur.js çizer (ekranda tek parmak)
  // parmak: iş başlamadıysa Yükselt'i; sürüyorsa (her iş için bir kez) hızlandırmayı gösterir: onay penceresi > ⏩ Çantadan > ⚡ altın. Ücretsiz Bitir açıldıysa onu.
  let hedefB = null;
  if (rb && h && h.k) {
    const k = h.k, bt = $('bt-' + k), gor = function (e) { return e && !e.hidden && !e.disabled && e.offsetParent ? e : null; };
    if (!(S.up && S.up[k]) || (typeof kkBitirMi === 'function' && kkBitirMi(k))) hedefB = bt;
    else {
      const anh = k + ':' + ((S.lv && S.lv[k]) || 0);
      if (_pmkHz !== anh) {
        hedefB = gor(document.querySelector('button[data-hzk]')) || gor(document.querySelector('button[data-hzc="b:' + k + '"]')) || gor($('sp-' + k));
        if (hedefB) hedefB._pmkA = anh;
      }
    }
  }
  if (hedefB && !hedefB._pmk) {
    hedefB._pmk = 1;
    hedefB.addEventListener('click', function () {
      const b = this; if (window._kkRehB === b) window._kkRehB = null; _hdfT = 0; try { if (typeof turCiz === 'function') turCiz(); } catch (e) { }
      if (b.dataset.hzk || b.dataset.sp) _pmkHz = b._pmkA;
      else if (b.dataset.hzc) setTimeout(function () { const o = document.querySelector('button[data-hzk]'); if (!(o && o.offsetParent)) _pmkHz = b._pmkA; _hdfT = 0; try { kkHedefRender(); } catch (e) { } }, 700);
    });
  }
  document.querySelectorAll('.kkParmak').forEach(function (b) { b.classList.remove('kkParmak'); });
  window._kkRehB = hedefB || null; window._kkRehKart = rb && h ? el : null; window._kkRehT = rb && h ? h.t : ''; window._kkRehTab = rb && h ? (h.tab || '') : '';
}
function kkHedefGit() {
  const h = _hdfSon; if (!h) return;
  if (h.fn) return h.fn();
  // 17.317: ana ekrandan (kale şehri) sekmeye tıklamak bölüm ekranını açmıyordu; "İnşaatçılar boşta: Çiftlik" iki kez basılıp hiçbir şey olmadı (günlük 17 Ara).
  // Rehber bitmişse bina hedefi doğrudan binanın penceresini açar (Yükselt orada); sekme hedefleri hudSekme ile bölüm ekranına geçer.
  const R = S.rehber, rb = !!(R && R.v === 4 && !R.fin && !R.hide);
  if (h.k && !rb && D[h.k] && typeof binaDetayAc === 'function') return binaDetayAc(h.k);
  if (h.k && typeof gitGorev === 'function') return gitGorev(h.k);
  const he = h.el ? $(h.el) : null, hp = he && he.closest('.pane'); // öğe hangi sekmedeyse oraya
  const tt = hp ? hp.id.slice(2) : (h.tab || 'b');
  if (typeof hudSekme === 'function') hudSekme(tt); else { const tb = document.querySelector('.tab[data-t="' + tt + '"]'); if (tb) tb.click(); }
  setTimeout(function () { const el = h.el ? $(h.el) : null; if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } else { const ts = $('tabs'); if (ts) ts.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 70);
}

/* ================= KAYIT DURUMU: üst çubukta simge ================= */
// 📱 yalnız bu cihazda · ☁️ bulutta güncel · ⏳ kaydediliyor · ⚠️ son bulut kaydı başarısız
const KKK = { dur: '', hata: '', giris: null, ad: '' };
function kkKayitGirisOku() { try { if (fbH && fbH.then) fbH.then(function (h) { KKK.giris = !!h; KKK.ad = h && h.ad || ''; kkKayitRender(); }, function () { }); } catch (e) { } }
function kkKayitDurum() {
  let son = 0, oto = false; try { son = kAyar.son || 0; oto = !!kAyar.oto; } catch (e) { }
  if (KKK.dur === 'is') return { ic: '⏳', t: kkL('Buluta kaydediliyor…', 'Saving to the cloud…'), c: '' };
  if (KKK.dur === 'hata') return { ic: '⚠️', t: kkL('Son bulut kaydı başarısız', 'Last cloud save failed'), c: 'kr' };
  const yas = Date.now() - son;
  if (son && yas < (oto ? 10 : 30) * 60000) return { ic: '☁️', t: kkL('Bulutta kayıtlı', 'Saved to the cloud'), c: 'ok' };
  if (KKK.giris === false || !son) return { ic: '📱', t: kkL('Yalnız bu cihazda kayıtlı', 'Saved on this device only'), c: 'uy' };
  return { ic: '☁️', t: kkL('Bulut kaydı eski', 'Cloud save is old'), c: 'uy' };
}
function kkKayitRender() {
  const b = $('kayitBtn'); if (!b) return; const d = kkKayitDurum(), h = d.ic + '<i class="kkd ' + d.c + '"></i>';
  if (b._h !== h) { b._h = h; b.innerHTML = h; b.title = d.t; b.setAttribute('aria-label', d.t); }
}
function kkSaatYaz(t) { return new Date(t).toLocaleString(kkL('tr-TR', 'en-GB'), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
function kkKayitPencere() {
  let son = 0, oto = false; try { son = kAyar.son || 0; oto = !!kAyar.oto; } catch (e) { }
  const d = kkKayitDurum();
  const g = KKK.giris === null ? kkL('kontrol ediliyor…', 'checking…') : KKK.giris ? kkEsc(KKK.ad || kkL('giriş yapıldı', 'signed in')) : kkL('giriş yapılmadı', 'not signed in');
  kkMAc(d.ic + ' ' + kkL('Kayıt durumu', 'Save status'),
    '<div class="kkkr"><span>📱 ' + kkL('Bu cihaz', 'This device') + '</span><b>' + kkL('otomatik, her an', 'automatic, always') + '</b></div>' +
    '<div class="kkkr"><span>☁️ ' + kkL('Son bulut kaydı', 'Last cloud save') + '</span><b>' + (son ? kkSaatYaz(son) : kkL('hiç', 'never')) + '</b></div>' +
    '<div class="kkkr"><span>👤 ' + kkL('Hesap', 'Account') + '</span><b>' + g + '</b></div>' +
    '<div class="kkkr"><span>🔁 ' + kkL('Otomatik bulut kaydı', 'Automatic cloud save') + '</span><b>' + (oto ? kkL('açık (2 dk)', 'on (2 min)') : kkL('kapalı', 'off')) + '</b></div>' +
    (KKK.dur === 'hata' && KKK.hata ? '<p class="eff" style="margin:8px 0 0;color:var(--lack)"><small>' + kkEsc(KKK.hata) + '</small></p>' : '') +
    '<p class="eff" style="margin:8px 0 10px"><small>' + (KKK.giris === false ? kkL('Telefon değişirse ya da tarayıcı verisi silinirse ilerlemen kaybolmasın diye hesabına giriş yap.', 'Sign in so your progress survives a new phone or cleared browser data.') : kkL('Buluttaki kayıtla oyuna başka cihazdan devam edebilirsin.', 'With a cloud save you can continue on another device.')) + '</small></p>' +
    '<div class="btns wrapb">' + (KKK.giris === false ? '<button class="sm" data-kkb="giris">👤 ' + kkL('Giriş yap', 'Sign in') + '</button>' : '<button class="sm" data-kkb="kaydet">☁️ ' + kkL('Şimdi buluta kaydet', 'Save to cloud now') + '</button>') + '<button class="sm g" data-kkb="oto">' + (oto ? kkL('Otomatiği kapat', 'Turn auto off') : kkL('Otomatiği aç', 'Turn auto on')) + '</button><button class="sm g" data-kkb="ayar">⚙️ ' + kkL('Ayarlar', 'Settings') + '</button></div>',
    function (e, b) {
      if (!b) return;
      if (b.dataset.kkb === 'kaydet') { b.disabled = true; b.textContent = '⏳'; Promise.resolve(bulutaKaydet(false)).then(function () { kkKayitPencere(); }); }
      else if (b.dataset.kkb === 'oto') { const c = $('kOto'); if (c) { c.checked = !c.checked; c.onchange && c.onchange(); } else { kAyar.oto = !kAyar.oto; kSak(); } kkKayitRender(); kkKayitPencere(); }
      else if (b.dataset.kkb === 'giris') { location.href = '/hesap.html'; }
      else if (b.dataset.kkb === 'ayar') { kkMKapat(); const a = $('ayarBtn'); if (a) a.click(); }
    });
  if (KKK.giris === null) { try { Promise.resolve(bulut()).then(function (h) { KKK.giris = !!h; KKK.ad = h && h.ad || ''; kkKayitRender(); const m = $('kkM'); if (m && !m.classList.contains('hide') && m.querySelector('.kkkr')) kkKayitPencere(); }, function () { }); } catch (e) { } }
}
function kkKayitInit() {
  const ay = $('ayarBtn');
  if (ay && !$('kayitBtn')) {
    const b = document.createElement('button'); b.id = 'kayitBtn'; b.className = 'mini'; b.type = 'button'; b.setAttribute('aria-haspopup', 'dialog');
    ay.parentNode.insertBefore(b, ay); b.onclick = kkKayitPencere;
  }
  if (typeof bulutaKaydet === 'function' && !bulutaKaydet._kk) {
    const eski = bulutaKaydet;
    const yeni = async function (sessiz) {
      const once = (kAyar && kAyar.son) || 0; KKK.dur = 'is'; kkKayitRender();
      let h = null; try { h = await bulut(); } catch (e) { KKK.dur = 'hata'; KKK.hata = kkL('Hesaba bağlanılamadı', 'Could not reach your account'); kkKayitRender(); return eski(sessiz); }
      KKK.giris = !!h; KKK.ad = h && h.ad || '';
      try { await eski(sessiz); } finally {
        if (!h) KKK.dur = ''; else if ((kAyar.son || 0) !== once) { KKK.dur = ''; KKK.hata = ''; } else { KKK.dur = 'hata'; KKK.hata = typeof navigator !== 'undefined' && navigator.onLine === false ? kkL('İnternet bağlantısı yok', 'No internet connection') : kkL('Sunucuya yazılamadı', 'Could not write to the server'); }
        kkKayitRender();
      }
    };
    yeni._kk = 1; window.bulutaKaydet = yeni;
  }
  kkKayitGirisOku(); setTimeout(kkKayitGirisOku, 4000);
  kkKayitRender(); setInterval(kkKayitRender, 30000);
}

/* ================= BAĞLANTILAR ================= */
function sistemRender() {
  try { baskinSerit(); } catch (e) { }
  try { seritRender(); } catch (e) { }
  try { ilkAdimRender(); } catch (e) { }
  try { kkHedefRender(); } catch (e) { }
  const de = $('kkEmir'); if (de) { const h = raidActive() ? savEmirHtml() : ''; if (de._h !== h) { de._h = h; de.innerHTML = h; } }
}
function sistemInit() {
  const res = document.querySelector('main > svg.scene') || document.querySelector('main > .res');
  if (res && !$('kkHedef')) {
    const d = document.createElement('button'); d.id = 'kkHedef'; d.type = 'button'; d.className = 'hide'; res.parentNode.insertBefore(d, res.nextSibling); // köy resminin hemen altı
    d.addEventListener('click', kkHedefGit);
    const st = document.createElement('style');
    st.textContent = '#kkHedef{display:flex;align-items:center;gap:10px;width:100%;min-width:0;margin:0 0 10px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-size:13.5px;font-weight:700;text-align:left;cursor:pointer;box-shadow:none}#kkHedef.kkIsaret{position:relative;border-color:var(--acc);animation:kkHdN 1.6s ease-in-out infinite}@keyframes kkHdN{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--acc) 55%,transparent)}50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--acc) 0%,transparent)}}#kkHedef.kkIsaret::after{content:"👆";position:absolute;right:30px;bottom:-14px;font-size:24px;pointer-events:none;animation:kkPm 1.1s ease-in-out infinite}.kkParmak{position:relative;overflow:visible!important;animation:kkHdN 1.6s ease-in-out infinite}.kkParmak::after{content:"👆";position:absolute;right:-14px;bottom:-20px;font-size:24px;pointer-events:none;animation:kkPm 1.1s ease-in-out infinite;z-index:3}@keyframes kkPm{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}.bsure{display:block;font-size:10.5px;font-weight:600;opacity:.8;line-height:1.15;margin-top:1px;white-space:nowrap}#kkHedef.hide{display:none}#kkHedef .hdi{font-size:18px;flex:none}#kkHedef .hdm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#kkHedef .hdm small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--acc2,var(--acc))}#kkHedef .hdo{flex:none;font-size:20px;color:var(--mute)}' +
      '#kkMevSec.kmsP{background:rgba(36,24,14,.86);color:#f6ead0;border:1px solid rgba(217,178,92,.6);border-radius:12px;padding:8px 10px;font-size:12px;line-height:1.35;margin-top:2px;box-shadow:0 2px 8px rgba(0,0,0,.35);text-align:left}#kkMevSec .kmsT{opacity:.8;margin-top:6px;font-size:11px}#kkMevSec .kmsR{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#kkMevSec .kmsB{font:inherit;font-size:12px;padding:4px 9px;border-radius:999px;border:1px solid rgba(217,178,92,.55);background:rgba(255,255,255,.08);color:#f6ead0;cursor:pointer}#kkMevSec .kmsB.on{background:#d9b25c;color:#2a1c0e;font-weight:700}#kayitBtn{position:relative}#kayitBtn .kkd{position:absolute;right:2px;bottom:2px;width:8px;height:8px;border-radius:50%;border:1.5px solid var(--bg)}#kayitBtn .kkd.ok{background:#3BA55C}#kayitBtn .kkd.uy{background:#E8A33D}#kayitBtn .kkd.kr{background:#E2574C}.kkkr{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line);font-size:13.5px}.kkkr b{text-align:right}';
    document.head.appendChild(st);
  }
  try { kkKayitInit(); } catch (e) { console.error('kkKayitInit', e); }
  const nav = $('tabs');
  if (nav && !$('kkBaskin')) {
    const b = document.createElement('div'); b.id = 'kkBaskin'; b.className = 'hide'; b.setAttribute('role', 'alert'); nav.appendChild(b);
    b.addEventListener('click', function (e) { e.stopPropagation(); const x = e.target.closest('button[data-bs]'); if (!x || !S.draid) return; if (x.dataset.bs === 'savun') { S.draid.zor = 1; defend(S.draid.E, false); } else kkSigin(false); });
  }
  const sea = $('sea');
  if (sea && !$('kkSerit')) {
    const s = document.createElement('div'); s.id = 'kkSerit'; sea.parentNode.insertBefore(s, sea);
    s.addEventListener('click', function (e) { const mb = e.target.closest('button[data-mev]'); if (mb) { e.stopPropagation(); kkMevSec(mb.dataset.mev === 'oto' ? null : +mb.dataset.mev); return; } const c = e.target.closest('.schip'); if (!c) return; if (c.dataset.sc === 'etk') { if (typeof tkAc === 'function') tkAc(); return; } kkSeritAcik = kkSeritAcik === c.dataset.sc ? '' : c.dataset.sc; seritRender(); });
  }
  const dc = $('draidc'); if (dc && 'IntersectionObserver' in window) new IntersectionObserver(function (en) { window.kkDraidGor = en[0].isIntersecting; try { baskinSerit(); } catch (e) { } }).observe(dc);
  const di = $('defi');
  if (di && !$('kkEmir')) { const d = document.createElement('div'); d.id = 'kkEmir'; di.parentNode.appendChild(d); d.addEventListener('click', function (e) { const b = e.target.closest('button[data-emir]'); if (!b) return; S.savEmir = b.dataset.emir; d._h = ''; save(); render(); }); }
}
