/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş sekmesi
   17.358: ana görünüm kutulardır (savaskutu.js); hedefHtml seçili görünümün içeriğini üretir.
   Tek bir hedef listesi: dalga, sıradaki bölge, haydut kampları, kaynak noktaları, lordlar ve kuşatma.
   Bir hedefe dokununca kartı açılır; ordu düşmana göre kendiliğinden ayarlanır ve oradan sefer gönderilir.
   Kart, haritadaki hedef kartıyla aynıdır (w2Card); böylece harita ve sekme aynı şekilde çalışır. */


function hedefYolda(kind, target) { return (S.sefer || []).some(function (m) { return m.ph === 'go' && m.kind === kind && (target == null || m.target === target); }); }
function hedefPil(e) {
  const r = wEst(e); if (!r || /asker/.test(r)) return '';
  const t = /kolay/.test(r) ? 'kolay' : /kazan/.test(r) ? 'kazanırsın' : /zorlu/.test(r) ? 'zorlu' : 'güçlü';
  return '<span class="hpill" style="background:' + wEstCol(r) + '">' + kkEsc(kkT(t)) + '</span>';
}
function hedefSatir(e, ic, title, sub, pill) {
  if (typeof hedefIk === 'function') ic = hedefIk(ic) || ic;
  const id = e.k === 'ter' ? e.id : e.k === 'lord' ? e.l.id : e.k === 'obj' ? e.o.id : e.k === 'npc' ? e.id : '';
  return '<button class="hrow" data-hk="' + e.k + '" data-hid="' + kkEsc(id) + '"><span class="hic">' + ic + '</span><span class="hmid"><b>' + title + '</b><small>' + sub + '</small>' + (e.k === 'lord' && e.l.beaten || e.k === 'npc' && e.n.yenik ? '' : hodKutu(hodOdul(e))) + '</span>' + (pill || '') + '<span class="hch" aria-hidden="true">›</span></button>';
}
function hedefHtml() {
  ensureLords(); bossSeason(); ensureMapObj(); // lordlar, kuşatma ve harita nesneleri güncel kalsın
  const E = wEnts(), now = Date.now(), ac = kkAcemi();
  const say = function (X) { return fmt(Math.round(kkTot(X))); };
  const yol = function (kind, target) { return hedefYolda(kind, target) ? ' · ⚔️ ' + kkL('yolda', 'on the way') : ''; };
  const kart = function (e) { // seçili hedef: açık kart
    window._w2Tab = 1; let c = ''; try { c = w2Card(); } finally { window._w2Tab = 0; }
    return '<div class="hsel">' + c + '</div>';
  };
  if (svkNe() === 'kart') return kart(svkSecili()); // geri: üstteki satır
  const K = [], sec = svkSec; // K: kutular
  const grup = function (ad, satirlar) { return satirlar.length ? '<p class="hgrp">' + ad + '</p>' + satirlar.join('') : ''; };

  let HAFTA = null;
  // 0) haftalık etkinlik: ilerleme kartı ve (ejder haftasında) ejder ini
  if (!ac) {
    const ek = typeof etkHtml === 'function' ? etkHtml() : '';
    const ej = E.find(function (e) { return e.k === 'obj' && e.o.ej; });
    let er = '';
    if (ej) { const o = ej.o, T = wEstDusman(ej); er = hedefSatir(ej, '🐉', kkL('Ejder İni · Sv ', 'Dragon’s Lair · Lv ') + o.lv, kkL('Düşman ', 'Enemy ') + say(T[0]) + kkL(' asker', ' soldiers') + yol('obj', o.id), hedefPil(ej)); }
    const lk = kAyar.lonca && typeof lhHtml === 'function' ? '<article class="card etk">' + lhHtml(true) + '</article>' : '';
    if (sec === 'hafta') return ek + er + lk;
    HAFTA = ek || lk ? { ek: ek, ej: ej } : null;
  }

  // 1) ilerleme: dalga ve sıradaki bölge (kutudan doğrudan kart açılır)
  const wv = E.find(function (e) { return e.k === 'wave'; });
  if (wv) { const w = S.wave || 1, T = wEstDusman(wv); K.push(svkKutu({ k: 'wave', ik: svkIk('ikon/sbl-dalga'), ad: kkL('Dalga ', 'Wave ') + w + (w % 5 === 0 ? ' · Boss' : ''), alt: say(T[0]) + kkL(' asker', ' soldiers') + yol('wave'), pil: hedefPil(wv), hod: hodKutu(hodOdul(wv)) })); }
  const tr = E.find(function (e) { return e.k === 'ter' && !e.own && e.open; });
  if (tr) { const t = tr.t; K.push(svkKutu({ k: 'ter', id: tr.id, ik: '<span>' + (BIO[t.r] || '🏞️') + '</span>', ad: (tr.id + 1) + '. ' + kkEsc(kkT(t.n)), alt: kkL('Bölge fethi · +', 'Conquest · +') + fmtR(t.y) + ' ' + kkT(RNN[t.r]) + kkL('/sn', '/s') + yol('ter', tr.id), pil: hedefPil(tr), hod: hodKutu(hodOdul(tr)) })); }

  // Meydan okuma (#zrlv) ve haftalık etkinlik kutuları
  if (!ac && typeof zrlAcik === 'function' && (S.wave || 1) >= ZRL_DALGA - 2) {
    const i = zrlBekleyen(), n = zrlAcik() ? [0, 1, 2].filter(function (j) { return zrl().d[j]; }).length : 0;
    K.push(svkKutu({ sec: 'mey', ik: svkIk('ikon/b-zorlu'), ad: svkAd('mey'), alt: !zrlAcik() ? kkL('Dalga ' + kkDe(ZRL_DALGA) + ' açılır', 'Opens at wave ' + ZRL_DALGA) : i < 0 ? kkL('Bugün 3 / 3 tamam', 'Today 3 / 3 done') : kkL('Bugün ', 'Today ') + n + ' / 3', pil: svkPil(!zrlAcik() ? '🔒' : i < 0 ? '✓' : zrlTip(i)), hod: zrlAcik() && i >= 0 ? hodKutu(zrlOdul(i)) : '' }));
  }
  if (HAFTA) {
    const v = !!HAFTA.ek, e = v ? etk() : null, T = v ? etkTanim() : null, hz = v && etkEsik(T).some(function (x, i) { return e.p >= x && !e.al[i]; });
    K.push(svkKutu({ sec: 'hafta', odul: hz, ik: v ? etkIk(T) : kartIk('loncahedef', '🛡️'), ad: v ? kkL(T.n, T.ne) : kkL('Lonca hedefi', 'Guild goal'), alt: v ? Math.min(e.p, T.h) + ' / ' + T.h + ' · ' + etkSure(Math.max(0, (etkBitis() - now) / 1000)) : kkL('Haftalık ortak hedef', 'Shared weekly goal'), pil: hz ? '<span class="hpill" style="background:#B8862B">🎁 ' + kkL('ödül', 'reward') + '</span>' : HAFTA.ej ? hedefPil(HAFTA.ej) : '', hod: v ? hodEtkinlik() : '' }));
  }

  // 2) fırsatlar: kamplar ve kaynak noktaları
  const g2 = [];
  E.filter(function (e) { return e.k === 'obj' && e.o.k === 'camp' && !e.o.ej; }).sort(function (a, b) { return a.o.lv - b.o.lv; }).forEach(function (e) {
    const o = e.o, T = wEstDusman(e);
    g2.push(hedefSatir(e, '⛺', kkL('Haydut kampı · Sv ', 'Bandit camp · Lv ') + o.lv, kkL('Düşman ', 'Enemy ') + say(T[0]) + kkL(' asker · ', ' soldiers · ') + tm(Math.max(0, (o.e - now) / 1000)) + kkL(' sonra dağılır', ' until it disperses') + yol('obj', o.id), hedefPil(e)));
  });
  E.filter(function (e) { return e.k === 'obj' && e.o.k === 'hay'; }).sort(function (a, b) { return a.o.lv - b.o.lv; }).forEach(function (e) {
    const o = e.o, T = wEstDusman(e), H = HAYV[o.t] || HAYV.kurt;
    g2.push(hedefSatir(e, H.i, kkEsc(kkL(H.n[0], H.n[1])) + kkL(' · Sv ', ' · Lv ') + o.lv, kkL('Av · ', 'Hunt · ') + (T[0].__hv ? '❤️ ' + fmt(T[0].__hv.can) + ' ⚔️ ' + fmt(T[0].__hv.vur) + ' 🛡️ ' + hayYuz(T[0].__hv.z) : say(T[0])) + yol('obj', o.id), hedefPil(e)));
  });
  E.filter(function (e) { return e.k === 'obj' && e.o.k === 'res'; }).forEach(function (e) {
    const o = e.o, calisan = (S.sefer || []).some(function (m) { return m.kind === 'obj' && m.target === o.id; });
    g2.push(hedefSatir(e, BIO[o.r] || '⛏️', kkEsc(kkT(RESAD[o.r] || 'Kaynak')) + kkL(' · Sv ', ' · Lv ') + o.lv, kkL('Kalan ', 'Remaining ') + fmt(o.amt) + ' ' + kkT(RNN[o.r]) + (calisan ? ' · ⛏️ ' + kkL('askerler orada', 'troops there') : ''), '<span class="hpill hpn">' + kkL('topla', 'gather') + '</span>'));
  });
  if (sec === 'av') return g2.join('') + '<div class="btns" style="margin:2px 0 4px"><button class="sm g" data-hara="1">🔍 ' + kkL('Kamp ya da kaynak ara', 'Search camps or resources') + '</button></div>';

  // 3) lordlar ve kuşatma
  if (!ac) {
    const g3 = [];
    E.filter(function (e) { return e.k === 'lord'; }).forEach(function (e) {
      const l = e.l, d = dipAktif(l);
      const pill = l.beaten ? '<span class="hpill hpn">⏳ ' + tm(Math.max(0, (l.e - now) / 1000)) + '</span>' : d ? '<span class="hpill hpn">' + (d.t === 'ittifak' ? '🛡️ ' + kkL('müttefik', 'ally') : '🤝 ' + kkL('ticaret', 'trade')) + '</span>' : hedefPil(e);
      g3.push(hedefSatir(e, '<span style="color:' + l.col + '">' + (l.cr || '👑') + '</span>', kkEsc(kkT(l.ad)), kkL('Lord · Kademe ', 'Lord · Tier ') + (l.tier || 1) + (l.beaten ? kkL(' · yenildi, daha güçlü dönecek', ' · defeated, will return stronger') : ' · ' + say(l.ordu) + kkL(' asker', ' soldiers') + (l.kin ? ' · 😠' : '') + yol('lord', l.id)), pill));
    });
    const g4 = [];
    E.filter(function (e) { return e.k === 'npc'; }).sort(function (a, b) { return b.n.lv - a.n.lv; }).forEach(function (e) {
      const n = e.n, d = npcDef(n);
      g4.push(hedefSatir(e, (typeof npcArma === 'function' && /^p:/.test(npcArma(d)) ? kkArma(npcArma(d), 'hik2') : d.arma), kkEsc(d.ad), (n.yenik ? kkL('Toparlanıyor · ', 'Recovering · ') + tm(Math.max(0, (n.yenik - now) / 1000)) : 'Sv ' + n.lv + ' · ' + say(n.ordu || {}) + kkL(' asker · ', ' soldiers · ') + fmt(Math.round(n.kupa || 0)) + ' 🏆' + yol('npc', n.id)), n.yenik ? '<span class="hpill hpn">⏳</span>' : hedefPil(e)));
    });
    if (sec === 'rakip') return g4.length ? grup(kkL('Komşu krallıklar', 'Neighbouring kingdoms'), g4) : '';
    if (sec === 'lord') return g3.join('') + (S.sancak ? '<p class="eff" style="margin:2px 2px 6px"><small>🚩 ' + kkL(S.sancak + ' lord sancağı · bütün ganimet +%' + S.sancak, S.sancak + ' lord banners · all loot +' + S.sancak + '%') + kkL(' · 3. kademe ve üstü lordlar sancak düşürebilir', ' · lords of tier 3 and above can drop banners') + '</small></p>' : '');
    const adet = function (n) { return svkPil(n + kkL(' hedef', n === 1 ? ' target' : ' targets')); };
    const rk = typeof rkpAcik === 'function' && rkpAcik(), nvL = rk ? RKP_ID.map(function (id) { return { k: 'npc', id: id, n: rkpNpc(id) }; }).filter(function (e) { return e.n && !e.n.yenik; }) : E.filter(function (e) { return e.k === 'npc' && !e.n.yenik; }), nv = nvL.length;
    if (rk || g4.length) K.push(svkKutu({ sec: 'rakip', ik: svkIk('ikon/b-rakip'), ad: svkAd('rakip'), alt: rk ? RKP_ID.map(function (id) { return kkEsc(rkpAd(id).replace(/^Lord /, '')); }).join(', ') : kkL('Haritadaki krallıklar', 'Kingdoms on the map'), pil: nv ? adet(nv) : '', hod: hodEnIyi(nvL) }));
    const lvL = E.filter(function (e) { return e.k === 'lord' && !e.l.beaten; }), lv = lvL.length;
    if (g3.length) K.push(svkKutu({ sec: 'lord', ik: svkIk('ikon/sbl-lord'), ad: svkAd('lord'), alt: lv ? kkL('Yenince ganimet bırakırlar', 'They drop loot when beaten') : kkL('Hepsi yenildi, dönecekler', 'All beaten, they will return'), pil: lv ? adet(lv) : svkPil('⏳'), hod: hodEnIyi(lvL) }));
    const avL = E.filter(function (e) { return e.k === 'obj' && !e.o.ej && (e.o.k === 'camp' || e.o.k === 'hay'); }), av = avL.length, ky = E.filter(function (e) { return e.k === 'obj' && e.o.k === 'res'; }).length;
    K.push(svkKutu({ sec: 'av', ik: svkIk('hedef/domuz'), ad: svkAd('av'), alt: [av ? av + kkL(' av ve kamp', ' hunts and camps') : '', ky ? ky + kkL(' kaynak', ' resources') : ''].filter(Boolean).join(', ') || kkL('Haritada ara', 'Search the map'), pil: av + ky ? adet(av + ky) : '', hod: hodEnIyi(avL) }));
    const bs = E.find(function (e) { return e.k === 'boss'; });
    if (bs && S.boss) { const b = S.boss; K.push(svkKutu({ k: 'boss', ik: svkIk('ikon/rp-kusatma'), ad: kkL('Dünya Kuşatması', 'World Siege'), alt: b.beaten ? kkL('Yenisi ', 'Next in ') + tm(Math.max(0, (b.e - now) / 1000)) + kkL(' sonra', '') : kkL('Sur %' + Math.ceil(b.hp / b.max * 100), 'Walls ' + Math.ceil(b.hp / b.max * 100) + '%') + yol('boss'), pil: svkPil(b.beaten ? '⏳' : kkL('kuşat', 'siege')), hod: b.beaten ? '' : hodKutu(hodOdul(bs)) })); }
  }
  return '<div class="svkgr">' + K.join('') + '</div>' + (!tr && E.some(function (e) { return e.k === 'ter'; }) && !E.some(function (e) { return e.k === 'ter' && !e.own; }) ? '<p class="eff" style="margin:8px 2px 0">' + kkL('🏆 Bütün bölgeler senin.', '🏆 All regions are yours.') + '</p>' : '');
}
function renderHedef() {
  const el = $('hedefv'); if (!el || !el._bag) return; // oyun hazır olmadan çizme
  if (window.mapOpen) { if (el._h !== '') { el.innerHTML = ''; el._h = ''; } return; } // harita açıkken aynı kart orada gösterilir
  const ae = document.activeElement; if (ae && el.contains(ae) && (ae.type === 'range' || ae.type === 'number')) return;
  try { svkCiz(); } catch (e) { console.error('svk', e); }
  let h = ''; try { h = hedefHtml(); } catch (e) { console.error('hedef', e); return; }
  if (el._h !== h) { if (typeof kkYaz === 'function') kkYaz(el, h); else { el.innerHTML = h; el._h = h; } }
  const ss = $('sonSavas');
  if (ss) {
    const s = S.lr ? '<div class="foot" style="align-items:center"><span class="eff" style="margin:0"><b>' + kkL('Son savaş:', 'Last battle:') + '</b> ' + kkEsc(kkT(S.lr)) + '</span>' + (S.rep ? '<button class="sm g" data-hrep="1">' + (repOpen ? kkL('Raporu kapat', 'Close report') : kkL('Rapor', 'Report')) + '</button>' : '') + '</div>' : '';
    if (ss._h !== s) { ss._h = s; ss.innerHTML = s; ss.classList.toggle('hide', !s); }
  }
}
function hedefBul(k, id) { return wEnts().find(function (e) { if (e.k !== k) return false; if (k === 'ter') return String(e.id) === String(id); if (k === 'lord') return String(e.l.id) === String(id); if (k === 'obj') return String(e.o.id) === String(id); if (k === 'npc') return String(e.id) === String(id); return true; }); }
function savasInit() {
  const el = $('hedefv'); if (!el || el._bag) return; el._bag = 1;
  window.selKind = 'none';
  if (typeof w2BindEl === 'function') w2BindEl(el); // asker kaydırıcıları, otomatik, sıraya ekle
  el.addEventListener('click', function (ev) {
    const row = ev.target.closest('.hrow');
    if (row && row.dataset.svks) { try { sfx('tap'); } catch (x) { } svkAc(row.dataset.svks, true); return; }
    if (row) { const e = hedefBul(row.dataset.hk, row.dataset.hid); if (e) { wSelect(e); svkAdim(); svkYenile(true); } return; }
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.etka != null) { etkAl(+b.dataset.etka); el._h = ''; return; }
    if (b.dataset.hara) { mapAc(); setTimeout(function () { try { w2SearchOpen(); } catch (e) { } }, 120); return; }
    if (!b.disabled && (b.dataset.kt != null || b.dataset.lord || b.dataset.boss || b.dataset.kw || b.dataset.ko || b.dataset.npc)) {
      const n0 = (S.sefer || []).length; seferBtn(b);
      if ((S.sefer || []).length > n0) { svkAc(null); render(); const sv = $('seferv'); if (sv) requestAnimationFrame(function () { const r = sv.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 110), behavior: 'smooth' }); }); }
    }
  });
  const ss = $('sonSavas'); if (ss) ss.addEventListener('click', function (ev) { const b = ev.target.closest('button[data-hrep]'); if (!b) return; repOpen = !repOpen; ss._h = ''; render(); if (repOpen) { const r = $('rep'); if (r) requestAnimationFrame(function () { r.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }); } });
}
