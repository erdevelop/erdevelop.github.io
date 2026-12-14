/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca savaşı (17.14)
   Lonca sekmesinde "Lonca savaşı" kartı. Haftalık (pazartesi başlar) loncalar arası puan yarışı.
   · Puan: bu hafta kazanılan her savaş 20, öldürülen her 5 düşman 1 puan. Haftanın başındaki sayaçlardan fark alınır
     (S.st.bw + S.st.lw, S.st.kill).
   · Puan en çok 10 dakikada bir loncadaki satırına yazılır (guilds/{kod}.uyeler.{uid}.lsv = {k, p}). Loncanın puanı
     üyelerin bu haftaki puanlarının toplamıdır; kart ilk 10 loncayı gösterir.
   · Hafta bitince son görülen sıraya göre ödül (postayla): 1. 💎 30 + büyük erzak sandığı, 2. 💎 20, 3. 💎 10;
     puanı olan herkese altın kesesi.
   Durum: S.lsv = { k, b0: {w, kl}, p, tY, sira, uy: [], lst: [] }. Yalnızca tanımlar; lsvInit icerikInit içinden çağrılır. */

const LSV_YAZ = 10 * 60e3, LSV_OKU = 5 * 60e3;
function lsvSay() { const st = S.st || {}; return { w: (st.bw || 0) + (st.lw || 0), kl: st.kill || 0 }; }
function lsv() {
  const k = typeof etkHafta === 'function' ? etkHafta() : 0;
  if (!S.lsv || typeof S.lsv !== 'object') S.lsv = { k: k, b0: lsvSay(), p: 0 };
  const L = S.lsv;
  if (L.k !== k) {
    // hafta bitti: ödül
    if (L.p > 0 && kAyar.lonca) {
      const s = L.sira || 0, o = { e: { kese: 1 } };
      if (s === 1) { o.mc = 30; o.e.snd120 = 1; } else if (s === 2) o.mc = 20; else if (s === 3) o.mc = 10;
      try { kkMiniOdulVer(o, kkL('Lonca savaşı', 'Guild war')); postaEkle('krallik', '⚔️ ' + kkL('Lonca savaşı bitti', 'Guild war over'), kkL('Loncan haftayı ' + (s ? s + '. sırada' : 'sıralamada') + ' bitirdi, senin puanın ' + fmt(L.p) + '. Ödül: ', 'Your guild finished the week ' + (s ? 'in place ' + s : 'in the ranking') + '; your points: ' + fmt(L.p) + '. Reward: ') + kkMiniOdulMetin(o), { ik: '⚔️' }); } catch (e) { }
    }
    S.lsv = { k: k, b0: lsvSay(), p: 0 };
  }
  return S.lsv;
}
function lsvPuan() { const L = lsv(), n = lsvSay(); return Math.max(0, (n.w - (L.b0.w || 0)) * 20 + Math.floor((n.kl - (L.b0.kl || 0)) / 5)); }
var _lsvMesgul = false;
async function lsvSenk(zorla) {
  if (_lsvMesgul || !kAyar.lonca || typeof bulut !== 'function') return;
  const L = lsv(), now = Date.now(), p = lsvPuan(); L.p = p;
  const yaz = p !== L.pY && (zorla || now - (L.tY || 0) > LSV_YAZ), oku = zorla || now - (L.tR || 0) > LSV_OKU;
  if (!yaz && !oku) return;
  _lsvMesgul = true;
  try {
    const h = await bulut(); if (!h) return;
    if (yaz) { await h.db.collection('guilds').doc(kAyar.lonca).set({ uyeler: { [h.uid]: Object.assign(myLoncaInfo(), { lsv: { k: L.k, p: p } }) } }, { merge: true }); L.pY = p; L.tY = now; }
    if (oku) {
      const snap = await h.db.collection('guilds').limit(60).get(), arr = [];
      snap.forEach(function (d) {
        const g = d.data() || {}, uy = g.uyeler || {}; let t = 0, n = 0;
        Object.keys(uy).forEach(function (id) { const u = uy[id] || {}, v = u.lsv; n++; if (id === h.uid && d.id === kAyar.lonca) t += p; else if (v && v.k === L.k) t += +v.p || 0; });
        if (n) arr.push({ id: d.id, ad: String(g.ad || 'Lonca').slice(0, 24), arma: g.arma || '', n: n, p: t });
      });
      arr.sort(function (a, b) { return b.p - a.p; });
      const i = arr.findIndex(function (g) { return g.id === kAyar.lonca; });
      L.sira = i >= 0 && arr[i].p > 0 ? i + 1 : 0; L.lst = arr.filter(function (g) { return g.p > 0; }).slice(0, 10); L.ben = i >= 0 ? arr[i] : null; L.tR = now;
      const mine = (snap.docs || []).find(function (d) { return d.id === kAyar.lonca; });
      if (mine) { const uy = (mine.data() || {}).uyeler || {}; L.uy = Object.keys(uy).map(function (id) { const u = uy[id] || {}, v = u.lsv; return { ad: id === h.uid ? benimAd(h.ad) : String(u.ad || 'Lord').slice(0, 24), p: id === h.uid ? p : v && v.k === L.k ? +v.p || 0 : 0, ben: id === h.uid ? 1 : 0 }; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 12); }
    }
    save();
  } catch (e) { L.tR = now; } finally { _lsvMesgul = false; lsvCiz(true); }
}
function lsvHtml() {
  let h = '<div class="top"><h3>' + kartIk('loncasavas', '⚔️') + ' ' + kkL('Lonca savaşı', 'Guild war') + '</h3>';
  if (!kAyar.lonca) return h + '</div><p class="eff" style="margin:0">' + kkL('Her hafta loncalar puan için yarışır: kazandığın her savaş ve düşürdüğün düşmanlar loncana puan getirir. Bir loncaya katılınca açılır.', 'Every week guilds race for points: each battle you win and every enemy you fell earns your guild points. Opens when you join a guild.') + '</p>';
  const L = lsv(), p = lsvPuan(), bitis = typeof etkSure === 'function' ? etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000)) : '';
  h += '<span class="lv">' + (L.sira ? L.sira + kkL('. sıra', ' place') + ' · ' : '') + bitis + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px">' + kkL('Senin puanın: <b>' + fmt(p) + '</b>' + (L.ben ? ' · loncanın: <b>' + fmt(L.ben.p) + '</b>' : ''), 'Your points: <b>' + fmt(p) + '</b>' + (L.ben ? ' · guild: <b>' + fmt(L.ben.p) + '</b>' : '')) + '</p>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Zafer 20 puan, her 5 düşman 1 puan. Hafta sonunda 1. lonca 💎 30 + büyük sandık, 2. 💎 20, 3. 💎 10; puanı olan herkese altın kesesi.', 'Victory 20 points, every 5 enemies 1 point. At week end 1st guild 💎 30 + large crate, 2nd 💎 20, 3rd 💎 10; a gold pouch for everyone with points.') + '</small></p>';
  if (L.lst && L.lst.length) h += '<div class="lsvt">' + L.lst.map(function (g, i) { return '<div class="' + (g.id === kAyar.lonca ? 'ben' : '') + '"><span>' + (i + 1) + '.</span><span>' + (typeof kkArma === 'function' ? kkArma(g.arma) : '') + kkEsc(g.ad) + '</span><b>' + fmt(g.p) + '</b></div>'; }).join('') + '</div>';
  else h += '<p class="eff" style="margin:0"><small>' + kkL('Bu hafta henüz puan yok.', 'No points yet this week.') + '</small></p>';
  if (L.uy && L.uy.length) h += '<details class="lsvu"><summary>' + kkL('Loncada katkılar', 'Guild contributions') + '</summary>' + L.uy.map(function (u) { return '<div' + (u.ben ? ' class="ben"' : '') + '><span>' + kkEsc(u.ad) + '</span><b>' + fmt(u.p) + '</b></div>'; }).join('') + '</details>';
  return h;
}
function lsvCiz(zorla) { const el = $('lsvv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; const d = el.querySelector('details.lsvu'), ac = d && d.open; if (kkKartYaz('lsvv', lsvHtml(), true) && ac) { const d2 = el.querySelector('details.lsvu'); if (d2) d2.open = true; } }
function lsvInit() {
  const st = document.createElement('style');
  st.textContent = '#lsvv .lsvt{display:grid;gap:2px;font-size:13.5px}#lsvv .lsvt div,#lsvv .lsvu div{display:flex;gap:8px;align-items:center;padding:3px 6px;border-radius:6px}#lsvv .lsvt div span:nth-child(2),#lsvv .lsvu div span{flex:1}#lsvv .ben{background:var(--line);font-weight:700}#lsvv .lsvu{margin-top:6px;font-size:13px}#lsvv .lsvu summary{cursor:pointer;color:var(--mute)}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('lsvv', function () { const y = $('byrv') || $('kvv') || $('lcv') || $('lhv'); return y && y.closest('#p-n') ? y : $('p-n'); }, function (y, a) { if (y.id === 'p-n') y.appendChild(a); else y.after(a); }, function () { }, lsvCiz, 0);
  }, 1200);
  setInterval(function () { try { lsv(); lsvSenk(false); lsvCiz(false); } catch (e) { } }, 15000);
  setTimeout(function () { try { lsvSenk(true); } catch (e) { } }, 6000);
}
