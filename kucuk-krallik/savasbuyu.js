/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş büyüleri (17.171, büyücü planı 1. adım)
   Simya kulesinin "⚔️ Savaş" sekmesinde savaş büyüsü kazanda demlenir ve stoğa girer (her büyüden en çok SVB_MAX).
   Oyuncu bir büyüyü "sefere hazır" seçer (S.sim.sec). Hazır büyü, ordunun bir sonraki GERÇEK saldırı savaşında
   kendiliğinden kullanılır ve stoktan bir tane düşer: sefer, misilleme, haydut/liman/kule gibi küçük savaşlar,
   meydan okuma, oyuncu saldırısı, Saray. Tahminler (tahminA), savunma (kkSavun), sparring ve hayvan avı harcamaz.
   Etkiler savaş motorunun içinde çalışır:
   · fight sarmalı: gerçek savaşı tanır (window.kkCap taze), büyüyü harcar, window._kkBy'yi kurar; Şifa dalgası sonda.
   · hit sarmalı: tur numarası window._kkTur'dan. Ateş topu / Yıldırım ek hasar, Buz zinciri düşman süvarisini
     zayıflatır, Taş kalkan gelen hasarı keser. Her etki olay olarak kaydedilir (cap.by = {id, ev: [[tur, metin]]}).
   · Rapor: kkRaporKaydet r.by'yi saklar, kkRapOzet sonuç bandının altına mor "✨ Büyü anları" şeridi ekler.
   Durum: S.sim.sv = {id: adet}, S.sim.sec = id | ''. Kazanda 'svb:<id>' girdileri (simya.js simTick tanır).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. svbInit icerikInit içinden çağrılır. */

const SVB = [
  { id: 'ates', lv: 4, i: '🔥', n: ['Ateş topu', 'Fireball'], d: ['2. turda düşmanın arka safına (okçu, katapult) ateş yağar', 'In round 2 fire rains on the enemy back line (archers, catapults)'], c: { w: 500, i: 200, g: 20 }, dk: 20 },
  { id: 'buz', lv: 8, i: '❄️', n: ['Buz zinciri', 'Ice chains'], d: ['Düşman süvarisi ilk 2 tur donar: vuruşu −%60', 'Enemy cavalry is frozen for the first 2 rounds: −60% damage'], c: { f: 700, a: 700, g: 30 }, dk: 30 },
  { id: 'tas', lv: 12, i: '🪨', n: ['Taş kalkan', 'Stone shield'], d: ['İlk 2 tur ordunun aldığı hasar −%30', 'Your army takes −30% damage in the first 2 rounds'], c: { s: 1000, g: 40 }, dk: 40 },
  { id: 'dalga', lv: 16, i: '💚', n: ['Şifa dalgası', 'Healing wave'], d: ['Savaş bitince ölenlerin %15’i ayağa kalkar', 'After the battle 15% of the fallen get back up'], c: { f: 1300, a: 1300, g: 60 }, dk: 60 },
  { id: 'yildirim', lv: 20, i: '⚡', n: ['Yıldırım', 'Lightning'], d: ['2. ve 4. turda en kalabalık düşman asker türüne yıldırım düşer', 'In rounds 2 and 4 lightning strikes the largest enemy unit'], c: { i: 1300, g: 80 }, dk: 60 }
];
const SVB_MAX = 3, SVB_ATES = .8, SVB_YIL = .5, SVB_BUZ = .4, SVB_TAS = .7, SVB_SIFA = .15;
// 17.179: büyü gücü çarpanı (Saray savaşlarında 0,5; saray.js window._kkBuyuCarp kurar)
function kkBuyuF() { const f = +window._kkBuyuCarp; return f > 0 && f < 1 ? f : 1; }
// Yıldızlı büyü (gokdiyari.js): güçlendirilmiş savaş büyüsü ×1,5; yalnız bu dosyadaki büyüleri etkiler
function svbF() { return kkBuyuF() * (window._kkYildiz || 1); }
function svbBul(id) { return SVB.find(function (x) { return x.id === id; }) || null; }
function svbAd(id) { const B = svbBul(id); return B ? B.i + ' ' + kkL(B.n[0], B.n[1]) : id; }
function svbStok() { const M = sim(); if (!M.sv || typeof M.sv !== 'object') M.sv = {}; return M.sv; }
function svbKazanda(id) { return sim().k.filter(function (x) { return x.id === 'svb:' + id; }).length; }
function svbBedel(B) { const m = simCarp(), o = {}; for (const r in B.c) o[r] = Math.round(B.c[r] * (r === 'g' ? Math.sqrt(m) : m)); return typeof simUretOlc === 'function' ? simUretOlc(o, 3 + .25 * B.lv) : o; }
function svbSure(B) { return Math.round(B.dk * 60 * (1 - .04 * Math.max(0, sim().lv - 1)) * (typeof arsByAz === 'function' ? arsByAz('rDemle') : 1)); }
function svbSecili() { const M = sim(), id = M.sec; return id && svbBul(id) && (svbStok()[id] || 0) > 0 ? id : null; }
function svbDemle(id, od) { // od: bulmaca ödülü (17.379, bulmaca.js)
  const M = sim(), B = svbBul(id); if (!B || M.lv < B.lv) return;
  if ((svbStok()[id] || 0) + svbKazanda(id) >= SVB_MAX) return toast(kkL('Bu büyüden en çok ' + SVB_MAX + ' tane saklanır', 'You can keep at most ' + SVB_MAX + ' of this spell'));
  if (M.k.length >= simKazan()) return toast(kkL('Kazanlar dolu', 'All cauldrons are busy'));
  const c = svbBedel(B); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  if (od === undefined && typeof bmAc === 'function') return bmAc('svb:' + id, function (o) { svbDemle(id, o); });
  const sn = Math.round(svbSure(B) * (od ? 1 - BM_ODUL : 1));
  for (const r in c) S[r] -= c[r]; M.k.push({ id: 'svb:' + id, t1: Date.now() + sn * 1000 });
  toast(svbAd(id) + ' · ' + tm(sn) + (od ? ' 🎁' : '')); if (typeof sfx === 'function') sfx('tap');
  save(); render(); simCiz(true);
}
function svbSec(id) { const M = sim(); M.sec = M.sec === id ? '' : id; save(); simCiz(true); svbCipYenile(); }
// kazandan çıkan savaş büyüsü stoğa girer (simya.js simTick çağırır)
function svbHazir(id) { const s = svbStok(); s[id] = Math.min(SVB_MAX, (s[id] || 0) + 1); const M = sim(); if (!M.sec) M.sec = id; }

/* ---------- Simya kulesi › ⚔️ Savaş sekmesi ---------- */
function svbHtml() {
  const M = sim(), st = svbStok(), dolu = M.k.length >= simKazan();
  let h = '<p class="eff" style="margin:0 0 4px"><small>' + kkL('Savaş büyüsü kazanda demlenir. Seçili büyü (✓) ordunun bir sonraki saldırısında kendiliğinden kullanılır; tahminler, savunma ve av harcamaz. Her büyüden en çok ' + SVB_MAX + ' tane saklanır.', 'Battle spells brew in the cauldron. The chosen spell (✓) is used automatically in your army’s next attack; estimates, defence and hunts don’t use it. Keep up to ' + SVB_MAX + ' of each.') + '</small></p>';
  h += '<p class="eff" style="margin:0 0 6px">' + kkL('Sefere hazır: ', 'Ready for battle: ') + '<b>' + (svbSecili() ? svbAd(svbSecili()) : kkL('yok', 'none')) + '</b></p>';
  return h + '<div class="siml">' + SVB.map(function (B) {
    const ac = M.lv >= B.lv, n = st[B.id] || 0, kz = svbKazanda(B.id), c = svbBedel(B), sec = M.sec === B.id;
    const alt = !ac ? kkL('Kule Sv ' + B.lv + ' gerekir', 'Needs tower Lv ' + B.lv) : kkL(B.d[0], B.d[1]) + '<br>' + simBedelYaz(c) + ' · ' + tm(svbSure(B)) + ' · ' + kkL('elde ', 'held ') + n + '/' + SVB_MAX + (kz ? kkL(' (+' + kz + ' kazanda)', ' (+' + kz + ' brewing)') : '') + (typeof bmRoz === 'function' ? bmRoz('svb:' + B.id) : '');
    const dug = !ac ? '<span>🔒</span>' : '<span class="svbdg">' + (n > 0 ? '<button class="sm' + (sec ? ' on' : '') + '" data-svs="' + B.id + '" title="' + kkL('Sefere hazır seç', 'Choose for battle') + '">' + (sec ? '✓' : kkL('Seç', 'Pick')) + '</button>' : '') + '<button class="sm" data-svd="' + B.id + '"' + (dolu || n + kz >= SVB_MAX || !simYeter(c) ? ' disabled' : '') + '>' + kkL('Demle', 'Brew') + '</button></span>';
    return '<div class="simr' + (ac ? '' : ' kap') + (sec && n > 0 ? ' svbon' : '') + '"><span class="simi">' + (typeof ikRes === 'function' ? ikRes('svb-' + B.id, B.i) : B.i) + '</span><span class="simm"><b>' + kkL(B.n[0], B.n[1]) + (n > 0 ? ' <span class="svbn">×' + n + '</span>' : '') + '</b><small>' + alt + '</small></span>' + dug + '</div>';
  }).join('') + '</div>';
}

/* ---------- savaş motoru ---------- */
function svbOlay(t, m) { const b = window._kkBy; if (b) b.ev.push([t, m]); }
function svbBirlikAd(k) { return U[k] ? kkT(U[k].n) : k; }
function svbHitSar() {
  if (typeof hit !== 'function' || hit._svb) return;
  const o = hit;
  hit = function (at, df, out, mx, p) {
    const b = window._kkBy; if (!b) return o.apply(this, arguments);
    const r = window._kkTur || 0, id = b.id;
    if (id === 'buz' && p === 'B:' && r < 2 && at.cav > 0) {
      if (!b.buz) { b.buz = 1; svbOlay(r + 1, kkL('düşman süvarisi dondu (' + fmt(Math.round(at.cav)) + ', 2 tur vuruşu −%' + Math.round((1 - SVB_BUZ) * svbF() * 100) + ')', 'enemy cavalry frozen (' + fmt(Math.round(at.cav)) + ', −' + Math.round((1 - SVB_BUZ) * svbF() * 100) + '% damage for 2 rounds)')); }
      const at2 = Object.assign({}, at); at2.cav = at.cav * (1 - (1 - SVB_BUZ) * svbF()); return o.call(this, at2, df, out, mx, p);
    }
    const once = {}; for (const k in out) once[k] = out[k];
    const res = o.apply(this, arguments);
    try {
      let tur = 0; for (const k in out) tur += out[k] - (once[k] || 0);
      if (p === 'B:' && id === 'tas' && r < 2 && tur > 0) {
        let kurt = 0; for (const k in out) { const x = (out[k] - (once[k] || 0)) * (1 - SVB_TAS) * svbF(); out[k] -= x; kurt += x / Math.max(1, HP[k] * hA * (typeof tA === 'function' ? tA(k) : 1)); }
        if (kurt >= .5) svbOlay(r + 1, kkL('taş kalkan ' + fmt(Math.round(kurt)) + ' askeri korudu', 'stone shield saved ' + fmt(Math.round(kurt)) + ' soldiers'));
      }
      if (p === 'A:' && tur > 0 && ((id === 'ates' && r === 1) || (id === 'yildirim' && (r === 1 || r === 3)))) {
        let hed = [];
        if (id === 'ates') { hed = ['arch', 'cat'].filter(function (k) { return df[k] >= .5; }); if (!hed.length) hed = Object.keys(df).filter(function (k) { return df[k] >= .5; }); }
        else { let en = null; for (const k in df) if (df[k] >= .5 && (!en || df[k] > df[en])) en = k; if (en) hed = [en]; }
        let top = 0; hed.forEach(function (k) { top += df[k]; });
        if (top > 0) {
          const ek = tur * (id === 'ates' ? SVB_ATES : SVB_YIL) * svbF() * (1 + (typeof arsBy === 'function' ? arsBy('rBuyuG') : 0)), yaz = [];
          hed.forEach(function (k) { const x = ek * df[k] / top; out[k] = (out[k] || 0) + x; const ol = Math.min(df[k], x / Math.max(1, HP[k] * hB)); if (ol >= .5) yaz.push(svbBirlikAd(k) + ' −' + fmt(Math.round(ol))); });
          if (yaz.length) svbOlay(r + 1, (id === 'ates' ? kkL('ateş topu: düşman ', 'fireball: enemy ') : kkL('yıldırım: düşman ', 'lightning: enemy ')) + yaz.join(', '));
        }
      }
    } catch (e) { }
    return res;
  };
  hit._svb = 1;
}
function svbFightSar() {
  if (typeof fight !== 'function' || fight._svb) return;
  const o = fight;
  fight = function (A, B, lg) {
    const kc = window.kkCap && !window.kkCap.A0 ? window.kkCap : null;
    if (!kc || window._kkBy || window._svbYok) return o.apply(this, arguments);
    const id = svbSecili(); if (!id) return o.apply(this, arguments);
    const st = svbStok(); st[id] = Math.max(0, (st[id] || 0) - 1);
    const by = window._kkBy = { id: id, ev: [] };
    let res;
    if (S.gok && S.gok.yb > 0) { S.gok.yb--; window._kkYildiz = 1.5; by.ev.push([1, kkL('yıldız tozu büyüyü ×1,5 güçlendirdi', 'stardust made the spell ×1.5 stronger')]); }
    try {
      res = o.apply(this, arguments);
      if (id === 'dalga' && res && res[0]) {
        let n = 0; const a = res[0];
        for (const k in A) { const kay = (A[k] || 0) - (a[k] || 0); if (kay > 0) { const x = kay * SVB_SIFA * svbF() * (1 + (typeof arsBy === 'function' ? arsBy('rBuyuG') : 0)); a[k] = (a[k] || 0) + x; n += x; } }
        if (kc.A1) kc.A1 = Object.assign({}, a);
        if (n >= .5) svbOlay((lg && lg.rounds ? lg.rounds.length : 0) || 1, kkL(fmt(Math.round(n)) + ' asker ayağa kalktı', fmt(Math.round(n)) + ' soldiers got back up'));
      }
    } finally { window._kkBy = null; window._kkYildiz = 1; }
    if (!by.ev.length) by.ev.push([1, kkL('büyü yapıldı ama etkisi görülmedi', 'the spell was cast but had no visible effect')]);
    kc.by = { id: by.id, ev: by.ev };
    try { S.st.svb = (S.st.svb || 0) + 1; } catch (e) { }
    if (!(st[id] > 0) && sim().sec === id) { const yeni = SVB.find(function (x) { return (st[x.id] || 0) > 0; }); sim().sec = yeni ? yeni.id : ''; }
    return res;
  };
  fight._svb = 1;
}
// tahmin ve savunma büyü harcamaz
function svbYokSar(ad) {
  const o = window[ad]; if (typeof o !== 'function' || o._svb) return;
  const f = function () { const e = window._svbYok; window._svbYok = 1; try { return o.apply(this, arguments); } finally { window._svbYok = e; } };
  f._svb = 1; window[ad] = f;
  try { if (ad === 'tahminA') tahminA = f; else if (ad === 'kkSavun') kkSavun = f; } catch (e) { }
}

/* ---------- rapor ---------- */
function svbRapHtml(r) {
  const by = r && r.by; if (!by || !by.ev || !by.ev.length) return '';
  return '<div class="svbrap"><b>✨ ' + kkL('Büyü anları', 'Spell moments') + ' · ' + kkEsc(svbAd(by.id)) + '</b>' + by.ev.map(function (e) { return '<span>' + kkL('Tur ', 'Round ') + e[0] + ' · ' + kkEsc(e[1]) + '</span>'; }).join('') + '</div>';
}
function svbRaporSar() {
  if (typeof kkRaporSavas === 'function' && !kkRaporSavas._svb) {
    const o = kkRaporSavas;
    kkRaporSavas = function (m, cap) { window._svbRap = cap && cap.by ? cap.by : null; try { return o.apply(this, arguments); } finally { window._svbRap = null; } };
    kkRaporSavas._svb = 1;
  }
  if (typeof kkRaporKaydet === 'function' && !kkRaporKaydet._svb) {
    const o = kkRaporKaydet;
    kkRaporKaydet = function (r) { if (window._svbRap && r && !r.by) r.by = window._svbRap; return o.apply(this, arguments); };
    kkRaporKaydet._svb = 1;
  }
  if (typeof kkRapOzet === 'function' && !kkRapOzet._svb) {
    const o = kkRapOzet;
    kkRapOzet = function (r) {
      let h = o.apply(this, arguments); const s = svbRapHtml(r); if (!s) return h;
      const i = h.indexOf('<div class="rvband'), j = i >= 0 ? h.indexOf('</div></div>', i) : -1;
      return j > 0 ? h.slice(0, j + 12) + s + h.slice(j + 12) : s + h;
    };
    kkRapOzet._svb = 1;
  }
}

/* ---------- sefer kartında hazır büyü çipi ---------- */
function svbCipHtml() {
  const M = sim(); if (!M || !(M.lv >= 4)) return '';
  const id = svbSecili(), var1 = SVB.some(function (x) { return (svbStok()[x.id] || 0) > 0; });
  if (!var1) return '';
  return '<div class="svbcip" data-svbc="1">✨ ' + kkL('Savaş büyüsü: ', 'Battle spell: ') + '<b>' + (id ? svbAd(id) + ' ×' + svbStok()[id] : kkL('yok', 'none')) + '</b> <small>' + kkL('değiştir', 'change') + '</small></div>';
}
function svbCipYenile() { document.querySelectorAll('[data-svbc]').forEach(function (el) { const t = document.createElement('div'); t.innerHTML = svbCipHtml(); const y = t.firstChild; if (y) el.replaceWith(y); else el.remove(); }); }
function svbCipDegistir() {
  const M = sim(), st = svbStok(), L = [''].concat(SVB.filter(function (x) { return (st[x.id] || 0) > 0; }).map(function (x) { return x.id; }));
  const i = L.indexOf(svbSecili() || ''); M.sec = L[(i + 1) % L.length]; save(); svbCipYenile(); simCiz(true);
  if (typeof sfx === 'function') sfx('tap');
}
function svbKartSar() {
  if (typeof w2Card !== 'function' || w2Card._svb) return;
  const o = w2Card;
  w2Card = function () {
    let h = o.apply(this, arguments); if (!h) return h;
    try {
      const e = typeof wEnts === 'function' && typeof wSelIs === 'function' ? wEnts().find(wSelIs) : null;
      if (e && e.k === 'obj' && e.o && (e.o.k === 'res' || e.o.k === 'hay')) return h;
      const c = svbCipHtml(); if (c) { const j = h.lastIndexOf('</article>'); h = j > 0 ? h.slice(0, j) + c + h.slice(j) : h + c; }
    } catch (x) { }
    return h;
  };
  w2Card._svb = 1;
}

function svbInit() {
  const st = document.createElement('style');
  st.textContent = '#simv .svbdg{display:flex;gap:4px;flex:none}#simv .svbdg button.on{outline:2px solid #b48cff}#simv .simr.svbon{border-color:#9b6dff;background:rgba(155,109,255,.08)}#simv .svbn{font-size:12px;color:#9b6dff;font-weight:700}' +
    '.svbrap{margin:8px 0;padding:8px 10px;border-radius:10px;border:1px solid rgba(155,109,255,.55);background:linear-gradient(90deg,rgba(124,77,255,.18),rgba(124,77,255,.06));display:flex;flex-direction:column;gap:3px}.svbrap b{color:#b48cff;font-size:13px}.svbrap span{font-size:12.5px}' +
    '.svbcip{margin:6px 0 2px;padding:6px 10px;border-radius:999px;border:1px solid rgba(155,109,255,.55);background:rgba(124,77,255,.12);font-size:13px;cursor:pointer;display:inline-block}.svbcip small{color:var(--mute);margin-left:4px;text-decoration:underline}';
  document.head.appendChild(st);
  svbHitSar(); svbFightSar(); svbYokSar('tahminA'); svbYokSar('kkSavun'); svbRaporSar();
  setTimeout(svbKartSar, 1200);
  document.addEventListener('click', function (ev) { const el = ev.target.closest && ev.target.closest('[data-svbc]'); if (!el) return; ev.stopPropagation(); ev.preventDefault(); svbCipDegistir(); }, true);
}
