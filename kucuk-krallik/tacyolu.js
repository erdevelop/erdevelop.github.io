/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Taç yolu (yeniden doğuşun yerine)
   Yeniden doğuş kaldırıldı: hiçbir şey sıfırlanmaz. Taçlar artık kilometre taşlarından gelir:
   · Çağ atlama: Kasaba +2, Şehir +3, Krallık +5, İmparatorluk +10, Hanedanlık +15, Cihan Devleti +20, Altın Çağ +25 (toplam 80)
   · Lord gücü rekoru: 1 bin, 2,5 bin, 5 bin, 10 bin … (1 – 2,5 – 5 dizisi, sınırsız).
     1 milyona kadar her eşik +2, sonrası +3. Böylece ~1 Mn lord gücünde 40 taç (üretim etkisi dolar),
     ~250 Mn'de 60+ taç (asker etkisi dolar).
   · Günlük çarktan nadiren taç çıkmaya devam eder.
   Geriye dönük verilmez: bu sürüm ilk açıldığında zaten geçilmiş olan kilometre taşları "önceden geçildi" diye işaretlenir.
   Durum S.tyo = { a: {id: 1} alınanlar, o: {id: 1} önceden geçilenler }.
   17.120: önceden S.ty'de tutuluyordu; lonca topluluğu (topluluk.js) da S.ty'yi kullandığı için lonca kurulunca/değişince
   alınan taçlar siliniyor ve aynı kilometre taşları yeniden veriliyordu. Eski a/o buradan S.tyo'ya taşınır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. tyInit icerikInit içinden çağrılır. */

const TY_CAG = [[2, 'Kasaba', 'Town', 2], [3, 'Şehir', 'City', 3], [4, 'Krallık', 'Kingdom', 5], [5, 'İmparatorluk', 'Empire', 10], [6, 'Hanedanlık', 'Dynasty', 15], [7, 'Cihan Devleti', 'World Empire', 20], [8, 'Altın Çağ', 'Golden Age', 25]];
function tyEsik(i) { return [1, 2.5, 5][i % 3] * 1000 * Math.pow(10, Math.floor(i / 3)); } // 1k, 2.5k, 5k, 10k, 25k …
function tyEsikTac(i) { return tyEsik(i) > 1e6 ? 3 : 2; }
function tyLord() { let t = S.ms || 0; try { t = Math.max(t, score().t); } catch (e) { } return t; }
/* Bütün kilometre taşları (lord gücü eşikleri, rekorun biraz ötesine kadar) */
function tyListe() {
  const L = TY_CAG.map(function (c) { return { id: 'c' + c[0], tur: 'c', ad: [/Çağ$/.test(c[1]) ? c[1] : c[1] + ' çağı', /Age$/.test(c[2]) ? c[2] : c[2] + ' age'], tac: c[3], tamam: stg(S.lv) >= c[0], ilerle: Math.min(1, (S.lv.main || 1) / CAG_ESIK[c[0]]), hedef: CAG_ESIK[c[0]] }; });
  const P = tyLord();
  for (let i = 0; ; i++) {
    const e = tyEsik(i);
    L.push({ id: 'l' + i, tur: 'l', ad: [fmt(e) + ' lord gücü', fmt(e) + ' lord power'], tac: tyEsikTac(i), tamam: P >= e, ilerle: Math.min(1, P / e), hedef: e });
    if (e > P * 10 && i > 2) break;
  }
  return L;
}
function tyEskiVar() { return !!(S.ty && typeof S.ty === 'object' && (S.ty.a || S.ty.o)); }
function tyDurum() {
  if (!S.tyo || typeof S.tyo !== 'object') {
    const e = tyEskiVar() ? S.ty : null;
    S.tyo = { a: (e && e.a) || {}, o: (e && e.o) || {} };
    if (e) { delete e.a; delete e.o; if (!e.g && e.g !== '' && Object.keys(e).length === 0) delete S.ty; }
  }
  S.tyo.a = S.tyo.a || {}; S.tyo.o = S.tyo.o || {}; return S.tyo;
}
/* Geçilen kilometre taşlarının taçlarını ver */
function tyKontrol() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  const ilk = !S.tyo && !tyEskiVar(), T = tyDurum(); let n = 0; const ad = [];
  tyListe().forEach(function (m) {
    if (!m.tamam || T.a[m.id] || T.o[m.id]) return;
    if (ilk) { T.o[m.id] = 1; return; } // ilk açılış: geriye dönük verilmez
    T.a[m.id] = 1; n += m.tac; ad.push(kkL(m.ad[0], m.ad[1]));
  });
  if (ilk) { try { save(); } catch (e) { } return; }
  if (!n) return;
  S.cr = (S.cr || 0) + n;
  const msg = '👑 ' + kkL('Taç yolu: ', 'Crown path: ') + ad.join(', ') + ' → +' + n + kkL(' taç', ' crowns');
  try { kkOlay(msg); } catch (e) { } try { toast(msg); } catch (e) { } try { sfx('coin'); } catch (e) { }
  save(); try { render(); } catch (e) { }
}
function tyEtki(n) { return kkL('üretim +%' + 5 * Math.min(n, 40) + ', asker gücü +%' + String(Math.min(n, 60) / 2).replace('.', kkL(',', '.')) + ', ' + 2 * n + ' yetenek puanı', 'production +' + 5 * Math.min(n, 40) + '%, army power +' + String(Math.min(n, 60) / 2).replace('.', kkL(',', '.')) + '%, ' + 2 * n + ' skill points'); }
function tyHtml() {
  const T = tyDurum(), L = tyListe(), cr = kkTacKaz(), el = S.cr || 0;
  const gecmis = L.filter(function (m) { return m.tamam; }), gelecek = L.filter(function (m) { return !m.tamam; });
  const satir = function (m, sonraki) {
    const d = T.a[m.id] ? '<span class="tctyd ok">✓ +' + m.tac + '</span>' : T.o[m.id] ? '<span class="tctyd eski">' + kkL('önceden geçildi', 'passed before') + '</span>' : '<span class="tctyd">+' + m.tac + ' 👑</span>';
    const bar = !m.tamam ? '<i class="tctyb"><i style="width:' + Math.round(m.ilerle * 100) + '%"></i></i><small>' + (m.tur === 'c' ? kkL('Ana bina Sv ', 'Town hall Lv ') + (S.lv.main || 1) + ' / ' + m.hedef : fmt(tyLord()) + ' / ' + fmt(m.hedef)) + '</small>' : '';
    return '<div class="tctyr' + (m.tamam ? ' tcym' : '') + (sonraki ? ' tctys' : '') + '" data-tyid="' + m.id + '"><span class="tctyi">' + (m.tur === 'c' ? '🏰' : '⚜️') + '</span><span class="tctyn"><b>' + kkEsc(kkL(m.ad[0], m.ad[1])) + '</b>' + bar + '</span>' + d + '</div>';
  };
  const cag = gelecek.filter(function (m) { return m.tur === 'c'; })[0], lord = gelecek.filter(function (m) { return m.tur === 'l'; }).slice(0, 3);
  let h = '<p class="eff" style="margin:0 0 8px">' + kkL('Kazanılan taç: <b>' + cr + '</b> (elinde ' + el + ') · ' + tyEtki(cr) + '. Taçlar çağ atladıkça ve lord gücü rekorun büyüdükçe gelir; hiçbir şey sıfırlanmaz, komutana harcanan taç bonusu düşürmez. (Üretim etkisi 40, asker etkisi 60 taçta dolar.)', 'Crowns earned: <b>' + cr + '</b> (' + el + ' in hand) · ' + tyEtki(cr) + '. Crowns come as you advance ages and your lord power record grows; nothing is reset and crowns spent on commanders keep their bonus. (The production effect fills at 40 crowns, the army effect at 60.)') + '</p>';
  h += '<div class="tctyl">' + (cag ? satir(cag, true) : '') + lord.map(function (m, i) { return satir(m, i === 0); }).join('') + '</div>';
  if (gecmis.length) h += '<details class="tctyg"><summary>' + kkL('Geçilenler (' + gecmis.length + ')', 'Passed (' + gecmis.length + ')') + '</summary><div class="tctyl">' + gecmis.slice().reverse().map(function (m) { return satir(m); }).join('') + '</div></details>';
  return h;
}
function tyCiz() { const p = $('tyP'); if (!p) return; const h = tyHtml(); if (p._h === h) return; const ac = p.querySelector('details.tctyg') && p.querySelector('details.tctyg').open; if (typeof kkYaz === 'function') kkYaz(p, h); else p.innerHTML = h; p._h = h; if (ac) { const d = p.querySelector('details.tctyg'); if (d) d.open = true; } }
/* 17.342: eski kayıtta kaç taç harcandığı yazılı değil. Kaydından bilinen kazanımlar (Taç yolu, görev zincirlerinin her 5. ödülü,
   bu haftanın lonca ödülleri) elde duran taçtan fazlaysa fark harcanmış sayılır; bir kez hesaplanır. */
function tyHarcananBul() {
  if (S.crH != null) return;
  const a = tyDurum().a; let n = 0;
  tyListe().forEach(function (m) { if (a[m.id]) n += m.tac; });
  for (const k in (S.gz || {})) n += Math.floor((+S.gz[k] || 0) / 5);
  if (S.lc && S.lc.al && S.lc.al[2]) n++;
  if (S.lh && S.lh.al && S.lh.al[2]) n++;
  n += (S.st && S.st.etk) || 0;
  S.crH = Math.max(0, n - (S.cr || 0));
}
function tyInit() {
  const st = document.createElement('style');
  st.textContent = '.tctyl{display:flex;flex-direction:column;gap:6px}.tctyr{display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:10px;background:var(--card2,rgba(0,0,0,.04))}.tctyr.tctys{box-shadow:inset 0 0 0 2px var(--gold,#C9A145)}' +
    '.tctyi{font-size:20px;flex:none}.tctyn{flex:1;min-width:0}.tctyn b{display:block;font-size:14px}.tctyn small{display:block;color:var(--mute);font-size:12px}' +
    '.tctyb{display:block;height:6px;border-radius:3px;background:rgba(0,0,0,.12);overflow:hidden;margin:4px 0 2px}.tctyb>i{display:block;height:100%;background:linear-gradient(90deg,#C9A145,#E9BE46)}' +
    '.tctyd{flex:none;font-weight:800;font-size:13px;white-space:nowrap}.tctyd.ok{color:#4f8a3a}.tctyd.eski{color:var(--mute);font-weight:600;font-size:11.5px}.tctyr.tcym{opacity:.85}' +
    '.tctyg{margin-top:10px}.tctyg summary{cursor:pointer;color:var(--mute);font-size:13px;margin-bottom:6px}';
  document.head.appendChild(st);
  tyKontrol(); try { tyHarcananBul(); } catch (e) { S.crH = S.crH || 0; }
  setInterval(function () { try { tyKontrol(); tyCiz(); } catch (e) { } }, 2000);
  setTimeout(function () { try { tyCiz(); } catch (e) { } }, 300);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tab[data-t="l"]')) setTimeout(function () { try { tyCiz(); } catch (er) { } }, 50); });
}
