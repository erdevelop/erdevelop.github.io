/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Günlük tarih sorusu (17.15)
   Görevler sekmesinde "Günün sorusu" kartı. Her gün komutan ya da üstat biyografilerinden bir soru (tarihe göre sabit):
   biyografi verilir (ad gizlenir), dört seçenekten kim olduğu bulunur. Tek hak.
   · Doğru: altın + 1 bilgi kitabı; art arda doğru günler seriyi büyütür, her 7. günde 💎 10.
   · Yanlış: doğru cevap gösterilir, seri sıfırlanır.
   Durum: S.tsr = { d: gün, c: seçilen indeks | null, ok: 1/0, seri, son: son doğru gün }. Yalnızca tanımlar; tsrInit icerikInit içinden çağrılır. */

function tsrHavuz() {
  const L = [];
  try { KOMK.forEach(function (k) { const b = KOMK_BIO[k.id]; if (b && b.b && !k.m) L.push({ id: 'k.' + k.id, ad: [k.ad, k.ne || k.ad], b: b.b, yil: b.yil, t: 'k' }); }); } catch (e) { }
  try { KK_USTA.forEach(function (u) { const b = USTA_BIO[u.id]; if (b) L.push({ id: 'u.' + u.id, ad: [u.ad, u.ne || u.ad], b: [b[1], b[2]], yil: b[0], t: 'u' }); }); } catch (e) { }
  return L;
}
function tsrGunNo() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
function tsrRnd(s) { let x = s >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
function tsrSoru() {
  const H = tsrHavuz(); if (H.length < 4) return null;
  const g = tsrGunNo(), r = tsrRnd(g * 2654435761), dogru = H[Math.floor(r() * H.length)];
  const ayni = H.filter(function (x) { return x.t === dogru.t && x.id !== dogru.id; }), sec = [dogru];
  while (sec.length < 4 && ayni.length) { const i = Math.floor(r() * ayni.length); sec.push(ayni.splice(i, 1)[0]); }
  for (let i = sec.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = sec[i]; sec[i] = sec[j]; sec[j] = t; }
  return { s: dogru, sec: sec, dogru: sec.indexOf(dogru) };
}
function tsrGizle(metin, Q) {
  let m = metin;
  Q.sec.forEach(function (x) { [x.ad[0], x.ad[1]].forEach(function (a) { String(a).split(/\s+/).filter(function (w) { return w.length > 3; }).forEach(function (w) { m = m.split(w).join('▢▢▢'); }); }); });
  return m;
}
function tsr() { const d = tsrGunNo(); if (!S.tsr || typeof S.tsr !== 'object') S.tsr = { d: d, c: null, seri: 0 }; if (S.tsr.d !== d) { S.tsr.d = d; S.tsr.c = null; S.tsr.ok = 0; } return S.tsr; }
function tsrOdul() { return { g: typeof kkOdul === 'function' ? kkOdul('g', 150, 10) : 150, kt: 1 }; }
function tsrCevap(i) {
  const T = tsr(), Q = tsrSoru(); if (!Q || T.c != null) return;
  T.c = i; T.ok = i === Q.dogru ? 1 : 0;
  if (T.ok) {
    S.st.tsr = (S.st.tsr || 0) + 1; T.seri = T.son === T.d - 1 ? (T.seri || 0) + 1 : 1; T.son = T.d;
    const o = tsrOdul(); if (T.seri % 7 === 0) o.mc = 10;
    kkMiniOdulVer(o, kkL('Günün sorusu', 'Question of the day'));
    toast('✅ ' + kkL('Doğru! ', 'Correct! ') + kkMiniOdulMetin(o)); if (typeof sfx === 'function') sfx('coin');
  } else { T.seri = 0; toast('❌ ' + kkL('Doğrusu: ', 'It was: ') + kkL(Q.s.ad[0], Q.s.ad[1])); }
  save(); render(); tsrCiz(true);
}
function tsrHtml() {
  const T = tsr(), Q = tsrSoru();
  let h = '<div class="top"><h3>' + kartIk('tarihsoru', '❓') + ' ' + kkL('Günün sorusu', 'Question of the day') + '</h3><span class="lv">🔥 ' + (T.son >= T.d - 1 ? (T.seri || 0) : 0) + '</span></div>';
  if (!Q) return h + '<p class="eff" style="margin:0">…</p>';
  h += '<p class="eff" style="margin:0 0 4px"><small>' + (Q.s.t === 'k' ? kkL('Hangi komutan?', 'Which commander?') : kkL('Hangi üstat?', 'Which master?')) + ' · ' + kkEsc(typeof kbYil === 'function' ? kbYil(Q.s.yil) : Q.s.yil || '') + '</small></p>';
  h += '<p class="tsrb">“' + kkEsc(tsrGizle(kkL(Q.s.b[0], Q.s.b[1]), Q)) + '”</p>';
  h += '<div class="tsrs">' + Q.sec.map(function (x, i) {
    let c = ''; if (T.c != null) c = i === Q.dogru ? ' dog' : i === T.c ? ' yan' : ' sön';
    return '<button class="sm g' + c + '" data-tsr="' + i + '"' + (T.c != null ? ' disabled' : '') + '>' + kkEsc(kkL(x.ad[0], x.ad[1])) + '</button>';
  }).join('') + '</div>';
  h += '<p class="eff" style="margin:6px 0 0"><small>' + (T.c == null ? kkL('Tek hak. Doğru cevap: ', 'One try. Correct answer: ') + kkMiniOdulYaz(tsrOdul()) + kkL(' · her 7 günlük seride 💎 10', ' · 💎 10 every 7-day streak') : (T.ok ? '✅ ' + kkL('Bugünkü soruyu bildin. Yarın yeni soru.', 'You got today’s question. A new one tomorrow.') : '❌ ' + kkL('Bu sefer olmadı. Yarın yeni soru.', 'Not this time. A new one tomorrow.'))) + '</small></p>';
  return h;
}
function tsrCiz(zorla) { const el = $('tsrv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkKartYaz('tsrv', tsrHtml(), true); }
function tsrInit() {
  const st = document.createElement('style');
  st.textContent = '#tsrv .tsrb{margin:0 0 8px;font-style:italic;line-height:1.4}#tsrv .tsrs{display:grid;grid-template-columns:1fr 1fr;gap:5px}#tsrv .tsrs button{white-space:normal;line-height:1.2;min-height:38px}#tsrv .tsrs .dog{background:#3C8A5A;color:#fff;opacity:1}#tsrv .tsrs .yan{background:#B5543C;color:#fff;opacity:1}#tsrv .tsrs .sön{opacity:.5}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('tsrv', function () { return $('p-g'); }, function (y, a) { const h = y.querySelector('h2'); if (h && h.nextSibling) y.insertBefore(a, h.nextSibling); else y.prepend(a); }, function (b) { if (b.dataset.tsr != null) tsrCevap(+b.dataset.tsr); }, tsrCiz, 0);
  }, 1000);
  setInterval(function () { try { tsrCiz(false); } catch (e) { } }, 10000);
}
