/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Haftalık saray kuşatması (hesap ve görünüm; sefer, savaş ve bulut saray.js'te)
   Her pazar 20:00–21:00 (Türkiye saati) bütün loncalar ortak saray için savaşır. O saatte sarayı toplamda en uzun tutan grup kazanır.
   Defter saray belgesinin 'son' alanında durur (yeni alan ve yeni Firestore kuralı gerekmez):
     son.n = {h hafta, p: {grup: {a ad, s saniye, u son alan}}, b deftere en son yazılan an}  → bu haftanın süreleri
     son.k = [{k, a, s, u}]                                                                → biten haftanın ilk 3'ü (hafta dönerken yazılır)
   Defter yalnız saray el değiştirirken yazılır; o anki sahibin işlemekte olan süresi (ts/b → şimdi) okunurken eklenir. Böylece her
   cihaz aynı belgeden aynı sıralamayı bulur, bitişi yazacak bir sunucuya gerek kalmaz.
   saray.js'ten ÖNCE yüklenir. */
window.kkKusatma = (function () {
  const GUN = 6, SAAT = 17, SURE = 60 * 6e4; // pazartesi = 0; saat UTC (Türkiye 20:00)
  const KAL = 5 * 6e4, HAK = 5;              // kuşatmada ele geçirince dokunulmazlık, oyuncu başına saldırı hakkı
  function hafta() { return thHafta(); }
  function bas(h) { return ((h * 7 - 3) + GUN) * 864e5 + SAAT * 3600e3; }
  function bit(h) { return bas(h) + SURE; }
  function acik(t) { const h = hafta(); t = t || Date.now(); return t >= bas(h) && t < bit(h); }
  function bitti(t) { return (t || Date.now()) >= bit(hafta()); }
  // belgedeki defter + şimdiki sahibin henüz yazılmamış süresi
  function defter(d, t) {
    const p = {}, n = d && d.son && d.son.n && d.son.n.h === d.h ? d.son.n : null;
    if (!d) return p;
    if (n) for (const k in n.p || {}) { const x = n.p[k] || {}; p[k] = { a: String(x.a || ''), s: Math.max(0, Math.min(SURE / 1000, +x.s || 0)), u: String(x.u || '') }; }
    if (d.sah) {
      const b = Math.max(bas(d.h), (n && +n.b) || 0, +d.ts || 0), s = (Math.min(t || Date.now(), bit(d.h)) - b) / 1000;
      if (s > 0) { const x = p[d.sah] || (p[d.sah] = { a: '', s: 0, u: '' }); x.a = String(d.ad || ''); x.u = String(d.u || ''); x.s += s; }
    }
    return p;
  }
  // saray el değiştirmeden hemen önce: yeni 'son' alanı (kuşatma başlamadıysa aynısı)
  function yaz(d, t) {
    t = t || Date.now(); if (t < bas(d.h)) return d.son || null;
    const p = defter(d, t); for (const k in p) p[k].s = Math.round(p[k].s);
    return Object.assign({}, d.son || {}, { n: { h: d.h, p: p, b: t } });
  }
  function sira(d, t) {
    const p = defter(d, t);
    return Object.keys(p).map(function (k) { return { k: k, a: p[k].a, s: Math.round(p[k].s), u: p[k].u }; }).filter(function (x) { return x.s >= 1; })
      .sort(function (a, b) { return b.s - a.s || (a.k < b.k ? -1 : 1); });
  }
  function sonuc(d) { return sira(d, bit(d.h)).slice(0, 3); }
  /* ---------- görünüm ---------- */
  function zaman(h) { // cihazın saat diliminde
    const a = new Date(bas(h)), b = new Date(bit(h)), L = kkL('tr-TR', 'en-GB'), s = function (x) { return x.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' }); };
    return a.toLocaleDateString(L, { weekday: 'long' }) + ' ' + s(a) + '–' + s(b);
  }
  function dk(s) { return s < 60 ? kkL(s + ' sn', s + ' s') : kkL(Math.floor(s / 60) + ' dk', Math.floor(s / 60) + ' min'); }
  function listeHtml(L, ben, n) {
    const ust = L.length ? Math.max(1, L[0].s) : 1;
    return '<div class="ksl">' + L.slice(0, n).map(function (x, i) {
      return '<div class="' + (x.k === ben ? 'ben' : '') + '"><i style="width:' + Math.max(3, x.s / ust * 100).toFixed(0) + '%"></i><span>' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' ' + kkEsc(x.a || 'Lord') + '</span><b>' + dk(x.s) + '</b></div>';
    }).join('') + '</div>';
  }
  /* d: saray belgesi, ben: kendi grup kimliğim, kat: bu haftaki kuşatmaya katıldım mı, hak: kalan kuşatma hakkı */
  function html(d, ben, kat, hak) {
    const h = d.h, t = Date.now(), L = sira(d, t);
    if (t < bas(h)) {
      const o = d.son && Array.isArray(d.son.k) && d.son.k[0];
      return '<div class="kskut"><b>⚔️ ' + kkL('Haftalık kuşatma', 'Weekly siege') + ': ' + zaman(h) + '</b><small>' + kkL(etkSure((bas(h) - t) / 1000) + ' sonra. O saatte sarayı en uzun tutan lonca kazanır.', 'In ' + etkSure((bas(h) - t) / 1000) + '. The guild that holds the palace longest in that hour wins.') +
        (o ? '<br>🏆 ' + kkL('Son galip: ', 'Last winner: ') + kkEsc(String(o.a || 'Lord')) + ' · ' + dk(+o.s || 0) : '') + '</small></div>';
    }
    if (t < bit(h)) return '<div class="kskut acik"><b>🔥 ' + kkL('Kuşatma sürüyor', 'The siege is on') + ' · ' + kkL(kkSure(bit(h) - t) + ' kaldı', kkSure(bit(h) - t) + ' left') + '</b><small>' +
      kkL('Sarayı toplamda en uzun tutan lonca kazanır. Kuşatma hakkın: ' + hak + '/' + HAK + (kat ? ' · ✅ katıldın' : ''), 'The guild with the longest total hold wins. Your siege attacks: ' + hak + '/' + HAK + (kat ? ' · ✅ you took part' : '')) + '</small>' +
      (L.length ? listeHtml(L, ben, 5) : '<small>' + kkL('Saray hâlâ muhafızlarda: ilk alan öne geçer.', 'The guards still hold it: the first to take it leads.') + '</small>') + '</div>';
    return '<div class="kskut"><b>🏆 ' + kkL('Bu haftanın kuşatması bitti', 'This week’s siege is over') + '</b>' + (L.length ? listeHtml(L, ben, 3) : '<small>' + kkL('Sarayı kimse alamadı; hazine pazar gecesi sarayı elinde tutana gider.', 'Nobody took the palace; the treasury goes to whoever holds it at Sunday midnight.') + '</small>') + '</div>';
  }
  const st = document.createElement('style');
  st.textContent = '.kskut{margin:8px 0;padding:8px 10px;border:1px solid var(--line);border-radius:10px}.kskut>b,.kskut>small{display:block}.kskut>small{color:var(--mute);margin-top:2px}.kskut.acik{border-color:#c0392b;background:rgba(192,57,43,.1)}' +
    '.ksl{margin-top:6px;display:grid;gap:4px}.ksl>div{position:relative;display:flex;justify-content:space-between;gap:8px;padding:4px 8px;border-radius:7px;overflow:hidden;background:rgba(127,127,127,.12);font-size:13px}.ksl i{position:absolute;left:0;top:0;bottom:0;background:rgba(201,162,39,.32)}.ksl span,.ksl b{position:relative}.ksl span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ksl b{white-space:nowrap}.ksl .ben{outline:1.5px solid #c9a227}';
  document.head.appendChild(st);
  return { HAK: HAK, KAL: KAL, bas: bas, bit: bit, acik: acik, bitti: bitti, yaz: yaz, sira: sira, sonuc: sonuc, zaman: zaman, html: html, dk: dk };
})();
