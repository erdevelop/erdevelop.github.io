/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Haftalık arena turnuvası (17.4)
   Arena sekmesinde 8 kişilik eleme ağacı: sen ve en güçlü 7 komşu krallık. Her hafta (pazartesi) yeniden kurulur.
   · Maçlar arena simülasyonudur (asmSimule): asker kaybedilmez. Evdeki bütün ordunla oynarsın.
   · Çeyrek final, yarı final, final. Bir maçı kazanınca sıradaki tur 1 saat sonra açılır; o turdaki öbür maçlar da
     o an güçlerine göre çözülür. Kaybedersen bu haftalık turnuvadan elenirsin, kalan turlar kendiliğinden oynanır.
   · Ödüller (haftada bir kez, elendiğin ya da kazandığın anda): çeyrek 💎3, yarı final 💎10, final 💎25,
     şampiyon 💎50 + 2 kalıntı + şampiyonluk kupası (🏆 sayısı kartta görünür).
   Durum: S.trn = {k, br: [8 katılımcı], w: [[4],[2],[1]], r: tur, el, t, od, kup}. Yalnızca tanımlar; trnInit icerikInit içinden çağrılır. */

const TRN_ARA = 3600 * 1000, TRN_TUR = [['Çeyrek final', 'Quarter-final'], ['Yarı final', 'Semi-final'], ['Final', 'Final']];
const TRN_OD = [{ mc: 3 }, { mc: 10 }, { mc: 25 }, { mc: 50, rel: 2 }];
function trnHafta() { return typeof etkHafta === 'function' ? etkHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
function trn() {
  const k = trnHafta();
  if (!S.trn || S.trn.k !== k) {
    const kup = (S.trn && S.trn.kup) || 0, ns = typeof npcLer === 'function' ? npcLer().slice() : [];
    ns.sort(function (a, b) { return (typeof npcGuc === 'function' ? npcGuc(b) - npcGuc(a) : 0); });
    const ids = ns.slice(0, 7).map(function (n) { return n.id; });
    // tohumlama: sen 1. sırada, en güçlü komşu karşı yarıda
    const br = ['me', ids[6], ids[3], ids[4], ids[1], ids[5], ids[2], ids[0]].map(function (x, i) { return x || 'bos' + i; });
    S.trn = { k: k, br: br, w: [[], [], []], r: 0, el: 0, t: 0, od: 0, kup: kup };
  }
  return S.trn;
}
function trnNpc(id) { try { return npcBul(id); } catch (e) { return null; } }
function trnAd(id) { if (id === 'me') return kkL('Sen', 'You'); const n = trnNpc(id); return n ? npcDef(n).ad : kkL('Boş', 'Bye'); }
function trnArma(id) { if (id === 'me') return '🏰'; const n = trnNpc(id); return n ? npcDef(n).arma : '·'; }
function trnGuc(id) { if (id === 'me') { let s = 0; for (const k in U) s += (S.ar[k] || 0) * ((U[k] && U[k].a) || 1); return s; } const n = trnNpc(id); return n && typeof npcGuc === 'function' ? npcGuc(n) : 0; }
function trnOpp(id) { const n = trnNpc(id); if (!n) return null; if (!n.ordu && typeof npcGuncelle === 'function') try { npcGuncelle(true); } catch (e) { } return { npc: true, id: 'npc_' + n.id, sv: n.lv || 1, ordu: n.ordu || {}, ad: npcDef(n).ad }; }
// turdaki eşleşmeler
function trnEsler(r) { const T = trn(), L = r === 0 ? T.br : T.w[r - 1]; const out = []; for (let i = 0; i + 1 < L.length; i += 2) out.push([L[i], L[i + 1]]); return out; }
// iki komşunun maçı: güce göre olasılık
function trnNpcMac(a, b) { if (/^bos/.test(a)) return b; if (/^bos/.test(b)) return a; const ga = trnGuc(a) + 1, gb = trnGuc(b) + 1; return Math.random() < ga / (ga + gb) ? a : b; }
function trnTurCoz(r, benKazanan) {
  const T = trn(); if (T.w[r].length) return;
  T.w[r] = trnEsler(r).map(function (e) { if (e[0] === 'me' || e[1] === 'me') return benKazanan ? 'me' : (e[0] === 'me' ? e[1] : e[0]); return trnNpcMac(e[0], e[1]); });
}
function trnOdul(i) {
  const T = trn(); if (T.od) return; T.od = 1;
  const o = TRN_OD[i]; if (!o) return;
  if (o.mc && typeof mcVer === 'function') mcVer(o.mc, kkL('turnuva', 'tournament'), true);
  if (o.rel) S.rel = (S.rel || 0) + o.rel;
  if (i === 3) T.kup = (T.kup || 0) + 1;
  const ad = i === 3 ? kkL('Şampiyon oldun!', 'You are the champion!') : kkL(TRN_TUR[i][0] + ' sonu', 'Out in the ' + TRN_TUR[i][1].toLowerCase());
  try { postaEkle('krallik', '🏆 ' + kkL('Arena turnuvası: ', 'Arena tournament: ') + ad, kkL('Bu haftanın turnuva ödülü: 💎 ' + o.mc + (o.rel ? ' + ' + o.rel + ' kalıntı' : '') + '.', 'This week’s tournament reward: 💎 ' + o.mc + (o.rel ? ' + ' + o.rel + ' relics' : '') + '.'), { ik: '🏆' }); } catch (e) { }
}
function trnOyna() {
  const T = trn(); if (T.el || T.r > 2) return;
  if (Date.now() < T.t) return toast(kkL('Sıradaki tur ' + tm((T.t - Date.now()) / 1000) + ' sonra', 'Next round in ' + tm((T.t - Date.now()) / 1000)));
  const es = trnEsler(T.r).find(function (e) { return e[0] === 'me' || e[1] === 'me'; }); if (!es) return;
  const rakip = es[0] === 'me' ? es[1] : es[0];
  let win = true, r = null;
  if (!/^bos/.test(rakip)) {
    const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; }
    if (kkTot(A) < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
    const opp = trnOpp(rakip); r = opp && typeof asmSimule === 'function' ? asmSimule(opp, A) : null; win = !!(r && r.win);
  }
  trnTurCoz(T.r, win);
  T.son = { r: T.r, rakip: rakip, win: win, kay: r ? r.kayip : 0 };
  if (win) { T.r++; T.t = Date.now() + TRN_ARA; if (T.r > 2) trnOdul(3); }
  else { T.el = 1; trnOdul(T.r); for (let i = T.r + 1; i <= 2; i++) trnTurCoz(i, false); }
  if (typeof sfx === 'function') try { sfx(win ? 'win' : 'lose'); } catch (e) { }
  toast('🏆 ' + kkL(TRN_TUR[Math.min(2, T.son.r)][0] + ': ', TRN_TUR[Math.min(2, T.son.r)][1] + ': ') + trnAd(rakip) + ' · ' + (win ? kkL('kazandın', 'you won') : kkL('kaybettin', 'you lost')));
  save(); trnCiz(true);
}
function trnHtml() {
  const T = trn(), now = Date.now();
  const bitis = typeof etkSure === 'function' && typeof etkBitis === 'function' ? etkSure(Math.max(0, (etkBitis() - now) / 1000)) : '';
  let h = '<div class="top"><h3>' + kartIk('turnuva', '🏆') + ' ' + kkL('Haftalık turnuva', 'Weekly tournament') + '</h3><span class="lv">' + (T.kup ? '🏆×' + T.kup + ' · ' : '') + bitis + '</span></div>';
  const kutu = function (id, kaz, el) { return '<span class="trk' + (id === 'me' ? ' ben' : '') + (kaz ? ' kz' : '') + (el ? ' el' : '') + '">' + trnArma(id) + ' ' + kkEsc(trnAd(id)) + '</span>'; };
  h += '<div class="trag">';
  for (let r = 0; r < 3; r++) {
    h += '<div class="trs"><small>' + kkL(TRN_TUR[r][0], TRN_TUR[r][1]) + '</small>' + trnEsler(r).map(function (e) {
      const w = T.w[r][trnEsler(r).indexOf(e)];
      return '<div class="trm">' + kutu(e[0], w === e[0], w && w !== e[0]) + kutu(e[1], w === e[1], w && w !== e[1]) + '</div>';
    }).join('') + (r > 0 && !T.w[r - 1].length ? '<div class="trm bos">…</div>' : '') + '</div>';
  }
  const sam = T.w[2][0];
  h += '<div class="trs"><small>' + kkL('Şampiyon', 'Champion') + '</small><div class="trm">' + (sam ? kutu(sam, true, false) : '<span class="trk">?</span>') + '</div></div></div>';
  if (T.el) h += '<p class="eff" style="margin:6px 0 0">' + kkL('Bu hafta elendin. Yeni turnuva pazartesi.', 'You are out this week. A new tournament starts on Monday.') + '</p>';
  else if (T.r > 2) h += '<p class="eff" style="margin:6px 0 0">🏆 ' + kkL('Bu haftanın şampiyonusun!', 'You are this week’s champion!') + '</p>';
  else {
    const es = trnEsler(T.r).find(function (e) { return e[0] === 'me' || e[1] === 'me'; }), rk = es ? (es[0] === 'me' ? es[1] : es[0]) : null, bek = now < T.t;
    let tah = ''; try { if (rk && !/^bos/.test(rk)) { const o = trnOpp(rk), A = {}; for (const k in U) if ((S.ar[k] || 0) >= 1) A[k] = Math.floor(S.ar[k]); const s = asmSimule(o, A); tah = s ? (s.win ? kkL('kazanırsın', 'you win') : kkL('kaybedersin', 'you lose')) : ''; } } catch (e) { }
    h += '<div class="foot" style="gap:6px;align-items:center;margin-top:6px"><small style="color:var(--mute)">' + kkL(TRN_TUR[T.r][0] + ': ', TRN_TUR[T.r][1] + ': ') + kkEsc(trnAd(rk)) + (tah ? ' · ' + kkL('tahmin: ', 'forecast: ') + tah : '') + '</small><button class="sm" data-trn="1"' + (bek ? ' disabled' : '') + '>' + (bek ? '⏳ ' + tm((T.t - now) / 1000) : '⚔️ ' + kkL('Maçı oyna', 'Play match')) + '</button></div>';
  }
  h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Simülasyon maçı: asker kaybetmezsin, evdeki bütün ordunla oynarsın. Ödül: çeyrek 💎3, yarı final 💎10, final 💎25, şampiyon 💎50 + 2 kalıntı + kupa.', 'Simulated matches: you lose no soldiers and play with your whole home army. Rewards: quarter 💎3, semi 💎10, final 💎25, champion 💎50 + 2 relics + a trophy.') + '</small></p>';
  return h;
}
function trnCiz(zorla) {
  const el = $('trnv'); if (!el) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = trnHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function trnKur(deneme) {
  const pa = $('p-a'); if (!pa) { if ((deneme || 0) < 30) setTimeout(function () { trnKur((deneme || 0) + 1); }, 500); return; }
  if ($('trnv')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'trnv';
  const h2 = pa.querySelector('h2'); if (h2) h2.after(a); else pa.prepend(a);
  a.addEventListener('click', function (e) { const b = e.target.closest('button[data-trn]'); if (!b || b.disabled) return; e.stopPropagation(); trnOyna(); });
  trnCiz(true);
}
function trnInit() {
  const st = document.createElement('style');
  st.textContent = '#trnv .trag{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-items:center;margin-top:4px}#trnv .trs{display:flex;flex-direction:column;gap:6px;justify-content:space-around;height:100%}#trnv .trs small{color:var(--mute);font-size:11px;text-align:center}#trnv .trm{display:flex;flex-direction:column;gap:2px;border:1px solid var(--line);border-radius:8px;padding:3px}#trnv .trm.bos{text-align:center;color:var(--mute)}#trnv .trk{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:1px 3px;border-radius:5px}#trnv .trk.ben{font-weight:700}#trnv .trk.kz{background:rgba(201,162,39,.22)}#trnv .trk.el{opacity:.45;text-decoration:line-through}';
  document.head.appendChild(st);
  setTimeout(function () { trnKur(0); }, 500);
  setInterval(function () { try { trnCiz(false); } catch (e) { } }, 5000);
}
