/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Arena simülasyonu
   · Her rakip kartında "Ordu seç · dene": hangi birlikten kaç asker gideceğini seçersin, savaş simüle edilir.
     Simülasyonda asker kaybedilmez, ordu yorulmaz; sonuç, kayıpların ve hangi birliğin kime üstün olduğu gösterilir.
   · Aynı pencereden seçtiğin orduyla sıralamalı maç (kupa) yapılır; o da simülasyondur.
   · Komşu krallıklar (haritadaki NPC'ler) için "Gerçek saldırı": seçtiğin ordu haritadan sefere çıkar, kayıplar gerçektir.
   · Gerçek oyunculara gerçek saldırı 17.157’den beri oyuncusaldiri.js ile (asmGovde sarılır).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const ASM_IK = { inf: '🗡️', spear: '🔱', arch: '🏹', cav: '🐎', cat: '🪨' };
let _asm = null; // { opp, A, son, tk }  tk: seçili birlik (0–5) ya da null (bütün ordu)

/* 17.337: birlik seçimi. Birliği olan oyuncu, sefer kartındaki gibi birlik kartlarından seçer: askerler o birliğin evdeki askerleriyle
   sınırlanır, savaşa birliğin komutanları katılır. "Bütün ordu" yalnız simülasyon ve sıralamalı maç içindir; gerçek saldırı birlikle yapılır. */
function asmBirlikli() { try { return typeof otkTakimVar === 'function' && kahAcik() && otkTakimVar(); } catch (e) { return false; } }
function asmElde() { return _asm && _asm.tk != null ? otkEvde(_asm.tk) : benimOrdu(); } // seçilebilecek askerler
function asmBaglam(A, fn) { return _asm && _asm.tk != null ? otkBaglam(_asm.tk, A, fn) : fn(); }
function asmBirlikSec(i) {
  if (!_asm) return;
  if (i >= 0 && !otkHazir(i)) return toast(kkL('Bu birlik şu an hazır değil', 'This squad is not ready right now'));
  _asm.tk = i >= 0 ? i : null; _asm.A = asmElde(); _asm.son = null; try { sfx('tap'); } catch (e) { } asmCiz();
}
function asmBirlikHtml() {
  if (!asmBirlikli()) return typeof otkKurIpucu === 'function' ? otkKurIpucu() : ''; // komutan var ama birlik yok: "Birlik oluştur"
  const n = tot(benimOrdu()), hep = '<button class="otkt otke' + (_asm.tk == null ? ' on' : '') + '" data-asb="-1"><span>🛡️</span><b>' + kkL('Bütün ordu', 'Whole army') + '</b><small>' + fmt(n) + kkL(' asker', ' soldiers') + '</small></button>';
  return '<div class="otksec"><div class="otksh"><b>' + kkL('Birliğini seç', 'Pick a squad') + '</b><small>' + (_asm.tk == null ? kkL('gerçek saldırı birlikle yapılır', 'real attacks need a squad') : kkL('komutanları da savaşır', 'its commanders fight too')) + '</small></div><div class="otkts">' + otkKartlar(_asm.tk) + hep + '</div></div>';
}


function asmNpcId(opp) { return opp && opp.npc && String(opp.id).indexOf('npc_') === 0 ? String(opp.id).slice(4) : null; }
// rakibin savaş çarpanı: komşu krallıkta haritadaki gerçek savaşla aynı, oyuncuda sparring formülü
function asmRakipCarp(opp) { return asmNpcId(opp) ? 1 + .04 * ((opp.sv || 1) - 1) : 1 + .03 * Math.max(0, (opp.sv || 1) - 1); }
function asmBenimCarp() { return (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul(); }
function asmRakipOrdu(opp) { const B = {}; for (const k in (opp.ordu || {})) if (U[k] && opp.ordu[k] > 0) B[k] = opp.ordu[k]; return B; }
function asmTemiz(A) { const R = {}, H = asmElde(); for (const k in U) { const n = Math.max(0, Math.min(Math.floor(A[k] || 0), Math.floor(H[k] || 0))); if (n > 0) R[k] = n; } return R; }

// savaşı kopyalar üzerinde çalıştırır, oyunun ordusuna dokunmaz
function asmSimule(opp, A) {
  A = asmTemiz(A); if (tot(A) < 1) return null;
  return asmBaglam(A, function () { return asmSimule0(opp, A); });
}
function asmSimule0(opp, A) {
  const B = asmRakipOrdu(opp);
  const oA = mA, oB = mB, oHA = hA, oHB = hB, cm = asmBenimCarp();
  let r = null;
  try {
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = asmRakipCarp(opp);
    const lg = {}, fr = fight(Object.assign({}, A), Object.assign({}, B), lg), a = fr[0], b = fr[1];
    const A1 = {}, E1 = {}; for (const k in U) { A1[k] = a[k] >= .5 ? Math.round(a[k]) : 0; E1[k] = b[k] >= .5 ? Math.round(b[k]) : 0; }
    const win = tot(b) < .5 && tot(a) >= .5;
    let kayip = 0; for (const k in A) kayip += A[k] - (A1[k] || 0);
    r = { win: win, A0: A, E0: B, A1: A1, E1: E1, rounds: lg.rounds, mx: lg.mx, kayip: kayip, yarali: Math.floor(kayip * woundFrac()) };
  } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; }
  return r;
}

// birliğin bu rakibe karşı durumu: rakip ordusunda üstün olduğu ve zayıf kaldığı birliklerin payı
function asmUstunluk(k, B) {
  const top = tot(B) || 1, u = U[k] || {}; let iyi = 0, kotu = 0;
  for (const e in B) { const ad = U[e] && U[e].n; if ((u.g || []).indexOf(ad) >= 0) iyi += B[e]; if ((u.z || []).indexOf(ad) >= 0) kotu += B[e]; }
  const s = (iyi - kotu) / top;
  if (s > .15) return ['iyi', kkL('üstün', 'strong')];
  if (s < -.15) return ['kotu', kkL('zayıf', 'weak')];
  return ['orta', kkL('dengeli', 'even')];
}
function asmBirimAd(k) { return (typeof birimIk === 'function' && birimIk(k) || (ASM_IK[k] || '') + ' ') + kkT(U[k].n); }

function asmTahminYaz() {
  const el = $('asmT'); if (!el || !_asm) return;
  const A = asmTemiz(_asm.A), n = tot(A);
  if (n < 1) { el.textContent = kkL('Asker seç', 'Pick soldiers'); el.style.color = ''; return; }
  const r = asmSimule(_asm.opp, A);
  const t = r.win ? (r.kayip / n < .35 ? kkL('kolay kazanırsın', 'easy win') : kkL('kazanırsın', 'you win')) : (tot(r.E1) < tot(r.E0) * .35 ? kkL('çok zorlu', 'very close') : kkL('kaybedersin', 'you lose'));
  el.textContent = fmt(n) + kkL(' asker · ', ' soldiers · ') + t;
  el.style.color = r.win ? '#3C8A5A' : /zorlu|close/.test(t) ? '#C48A2A' : '#B9473A';
}
function asmSonucHtml(r) {
  if (!r) return '';
  const satir = function (O0, O1) { return Object.keys(O0).map(function (k) { const k0 = O0[k] || 0, k1 = O1[k] || 0; return '<span>' + asmBirimAd(k) + ' ' + fmt(k0) + ' → <b>' + fmt(k1) + '</b></span>'; }).join(''); };
  return '<div class="asmr ' + (r.win ? 'ok' : 'no') + '"><b>' + (r.win ? '🏆 ' + kkL('Kazandın', 'You won') : '💀 ' + kkL('Kaybettin', 'You lost')) + '</b> <small>' + (r.rounds ? r.rounds.length : 0) + kkL(' tur', ' rounds') + '</small>' +
    '<div class="asmk"><small>' + kkL('Senin ordun', 'Your army') + '</small>' + satir(r.A0, r.A1) + '</div>' +
    '<div class="asmk"><small>' + kkL('Rakip', 'Rival') + '</small>' + satir(r.E0, r.E1) + '</div>' +
    '<small class="asmn">' + kkL('Gerçek savaşta ' + fmt(r.kayip) + ' asker düşerdi, yaklaşık ' + fmt(r.yarali) + ' tanesi revire dönerdi. Bu bir simülasyon: kimse ölmedi.', 'In a real battle ' + fmt(r.kayip) + ' soldiers would fall, about ' + fmt(r.yarali) + ' returning wounded. This is a simulation: nobody died.') + '</small></div>';
}
function asmGovde() {
  const opp = _asm.opp, B = asmRakipOrdu(opp), npc = asmNpcId(opp), H = asmElde();
  const rk = Object.keys(B).map(function (k) { return '<span>' + asmBirimAd(k) + ' <b>' + fmt(B[k]) + '</b></span>'; }).join('');
  const sat = Object.keys(U).filter(function (k) { return (H[k] || 0) > 0; }).map(function (k) {
    const v = Math.min(_asm.A[k] || 0, H[k]), us = asmUstunluk(k, B);
    return '<div class="asmu"><div class="asmh"><span>' + asmBirimAd(k) + ' <em class="asm-' + us[0] + '">' + us[1] + '</em></span><small>' + fmt(v) + ' / ' + fmt(H[k]) + '</small></div>' +
      '<div class="asmi"><input type="range" min="0" max="' + H[k] + '" step="1" value="' + v + '" data-au="' + k + '" aria-label="' + kkEsc(kkT(U[k].n)) + '"><input type="number" min="0" max="' + H[k] + '" value="' + v + '" data-an="' + k + '" inputmode="numeric"></div></div>';
  }).join('');
  return '<div class="asm"><p class="eff" style="margin:0 0 6px">' + (npc ? '🏰 ' + kkL('Komşu krallık · haritada saldırılabilir', 'Neighbouring kingdom · attackable on the map') : '👤 ' + kkL('Oyuncu · yalnızca sparring', 'Player · sparring only')) + '</p>' +
    '<div class="asmo"><small>' + kkL('Rakibin ordusu', 'Rival army') + '</small>' + (rk || '—') + '</div>' + asmBirlikHtml() +
    (sat ? '<div class="btns asmq"><button class="sm g" data-as="hep">' + kkL('Tümü', 'All') + '</button><button class="sm g" data-as="oner">' + kkL('Yetecek kadar', 'Just enough') + '</button><button class="sm g" data-as="sifir">' + kkL('Sıfırla', 'Clear') + '</button></div>' + sat :
      '<p class="eff">' + kkL('Evde askerin yok. Kışla sekmesinde kışla kur, Ordu sekmesinde asker eğit.', 'No soldiers at home. Build barracks in the Barracks tab and train in the Army tab.') + '</p>') +
    '<p class="asmt" id="asmT"></p>' +
    '<div id="asmR">' + asmSonucHtml(_asm.son) + '</div>' +
    '<div class="btns asmb"><button data-as="sim"' + (sat ? '' : ' disabled') + '>▶ ' + kkL('Simüle et', 'Simulate') + '</button><button class="g" data-as="rank"' + (sat ? '' : ' disabled') + '>🏆 ' + kkL('Sıralamalı maç', 'Ranked match') + '</button>' +
    (npc ? '<button class="asmg" data-as="gercek"' + (sat ? '' : ' disabled') + '>⚔️ ' + kkL('Gerçek saldırı', 'Real attack') + (_asm.tk != null ? ' · ' + kkEsc(otkAd(_asm.tk)) : '') + '</button>' : '') + '</div>' +
    '<small class="asmn">' + kkL('Simülasyon ve sıralamalı maçta asker kaybetmezsin. ', 'You lose no soldiers in simulations and ranked matches. ') + (npc ? kkL('Gerçek saldırıda seçtiğin ordu haritadan sefere çıkar; kayıplar gerçektir.', 'In a real attack the chosen army marches on the map; losses are real.') : kkL('Gerçek oyunculara saldırılamaz.', 'Real players cannot be attacked.')) + (_asm.tk != null ? kkL(' Seçtiğin birliğin komutanları hesaba katılır; taktik etkileri dahil değil.', ' Your squad’s commanders are counted; tactic effects are not.') : kkL(' Kahraman ve taktik etkileri simülasyona dahil değil.', ' Hero and tactic effects are not included in the simulation.')) + '</small></div>';
}
function asmCiz() { const m = $('kkM'), k = m && m.querySelector('.asm'); if (!k) return; k.outerHTML = asmGovde(); asmTahminYaz(); }
function asmAyarla(k, v) {
  if (!_asm || !U[k]) return; const mx = Math.floor(asmElde()[k] || 0); v = Math.max(0, Math.min(Math.floor(+v || 0), mx)); _asm.A[k] = v;
  const m = $('kkM'); if (!m) return;
  const r = m.querySelector('input[data-au="' + k + '"]'), n = m.querySelector('input[data-an="' + k + '"]');
  if (r && +r.value !== v) r.value = v; if (n && document.activeElement !== n) n.value = v;
  const s = r && r.closest('.asmu'), sm = s && s.querySelector('.asmh small'); if (sm) sm.textContent = fmt(v) + ' / ' + fmt(mx);
  asmTahminYaz();
}
function asmYeter() { // birlikten kolay kazanmaya yetecek en küçük pay; yoksa birliğin tamamı
  const H = asmElde(), pay = function (f) { const A = {}; for (const k in H) A[k] = Math.min(H[k], Math.ceil(H[k] * f)); return A; };
  const iyi = function (A) { const r = asmSimule(_asm.opp, A); return !!r && r.win && r.kayip / tot(r.A0) < .35; };
  if (!iyi(H)) return null;
  let lo = 0, hi = 1; for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (iyi(pay(m))) hi = m; else lo = m; }
  return pay(Math.min(1, hi * 1.2)); // %20 güvenlik payı
}
function arenaDene(opp, birlikle) { // birlikle: gerçek saldırıdan açıldı, ilk hazır birlik seçili gelir
  if (!opp) return;
  _asm = { opp: opp, A: {}, son: null, tk: null };
  if (birlikle && asmBirlikli()) { const i = otkHazirBul(window.otkSec); if (i >= 0) _asm.tk = i; }
  _asm.A = asmElde();
  const L = lig(opp.kupa || 0);
  const m = kkMAc(L[2] + ' ' + kkArma(opp.arma) + kkEsc(opp.ad || 'Lord') + ' <small style="font-weight:600;color:var(--mute)">' + kkL('Sv ', 'Lv ') + (opp.sv || 1) + '</small>', asmGovde(), function (e, b) {
    if (!b || b.disabled || !_asm) return;
    if (b.dataset.asb != null) return asmBirlikSec(+b.dataset.asb);
    const a = b.dataset.as; if (!a) return;
    if (a === 'hep') { _asm.A = asmElde(); asmCiz(); }
    else if (a === 'sifir') { _asm.A = {}; asmCiz(); }
    else if (a === 'oner' && _asm.tk != null) { const A = asmYeter(); if (A) _asm.A = A; else { _asm.A = asmElde(); toast(kkL('Bu birlikle bile zor: hepsini seçtim', 'Even this whole squad struggles: selected all')); } asmCiz(); }
    else if (a === 'oner') {
      const yedek = Object.assign({}, sel); let ok = null;
      try { ok = autoOrdu(asmRakipOrdu(_asm.opp), asmRakipCarp(_asm.opp)); _asm.A = {}; for (const k in U) if (sel[k] > 0) _asm.A[k] = sel[k]; } catch (x) { }
      for (const k in sel) sel[k] = yedek[k];
      if (ok && ok.m === 'full') toast(kkL('Tüm ordunla bile zor: hepsini seçtim', 'Even your whole army struggles: selected all'));
      asmCiz();
    }
    else if (a === 'sim') { _asm.son = asmSimule(_asm.opp, _asm.A); const r = $('asmR'); if (r) r.innerHTML = asmSonucHtml(_asm.son); try { sfx(_asm.son && _asm.son.win ? 'win' : 'lose'); } catch (x) { } if (r) r.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    else if (a === 'rank') { const A = asmTemiz(_asm.A); if (tot(A) < 1) return toast(kkL('Asker seç', 'Pick soldiers')); kkMKapat(); asmBaglam(A, function () { spar(_asm.opp, A); }); }
    else if (a === 'gercek') {
      const id = asmNpcId(_asm.opp), A = asmTemiz(_asm.A); if (!id) return; if (tot(A) < 1) return toast(kkL('Asker seç', 'Pick soldiers'));
      if (typeof otkHazirBul === 'function' && kahAcik()) { // 17.208: gerçek saldırı birlikle çıkar
        const i = _asm.tk; if (i == null) return toast(otkHazirBul(null) < 0 ? kkL('Hazır birlik yok: Ordu › Birlikler', 'No squad ready: Army › Squads') : kkL('Önce yukarıdan bir birlik seç', 'Pick a squad above first'));
        if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = '⚔️ ' + kkL(otkAd(i) + ' gider · emin misin?', otkAd(i) + ' marches · sure?'); return; }
        const yd = Object.assign({}, sel); if (!otkSefereHazirla(i, false, true)) return toast(kkL('Bu birlik şu an hazır değil', 'This squad is not ready right now')); for (const k in U) sel[k] = A[k] || 0; const n1 = (S.sefer || []).length; seferGonder('npc', id); const git = (S.sefer || []).length > n1;
        if (!git) { for (const k in sel) sel[k] = yd[k]; window.otkSec = null; } else kkMKapat(); return;
      }
      if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = '⚔️ ' + kkL('Emin misin? Kayıplar gerçek', 'Sure? Losses are real'); return; }
      const yedek = Object.assign({}, sel); for (const k in U) sel[k] = A[k] || 0;
      const n0 = (S.sefer || []).length; seferGonder('npc', id); const gitti = (S.sefer || []).length > n0;
      if (!gitti) for (const k in sel) sel[k] = yedek[k];
      if (gitti) kkMKapat();
    }
  });
  if (m && !m._asm) {
    m._asm = 1;
    m.addEventListener('input', function (e) {
      const t = e.target; if (!t || !t.closest || !t.closest('.asm')) return;
      if (t.dataset.au) asmAyarla(t.dataset.au, t.value); else if (t.dataset.an) asmAyarla(t.dataset.an, t.value);
    });
  }
  asmTahminYaz();
}
function arenaSimInit() {
  const st = document.createElement('style');
  st.textContent = '.asmo{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;margin:0 0 10px;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--line) 45%,transparent)}.asmo small{flex-basis:100%;color:var(--mute);font-weight:700}' +
    '.asmq{gap:6px;margin:0 0 8px;flex-wrap:wrap}.asmu{padding:6px 0;border-top:1px solid var(--line)}.asmh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:700;font-size:14px}.asmh small{color:var(--mute);font-variant-numeric:tabular-nums}' +
    '.asmh em{font-style:normal;font-size:11px;font-weight:800;padding:1px 6px;border-radius:6px;margin-left:4px;vertical-align:1px}.asm-iyi{background:#3C8A5A;color:#fff}.asm-kotu{background:#B9473A;color:#fff}.asm-orta{background:var(--line);color:var(--ink)}' +
    '.asmi{display:flex;align-items:center;gap:8px;margin-top:4px}.asmi input[type=range]{flex:1;min-width:0;height:28px}.asmi input[type=number]{width:84px;padding:5px 8px}' +
    '#kkM .asm .otksec{margin:0 0 10px}#kkM .asm .otkt{width:auto}#kkM .asm .otkpe{display:none}#kkM .asm .otkkur{flex-wrap:wrap}#kkM .asm .otkkur>div{flex:1 1 180px}#kkM .asm .otkkur button{flex:1 1 100%}.asmt{margin:10px 0 6px;font-weight:800;text-align:center}.asmb{gap:6px;flex-wrap:wrap;margin-top:8px}.asmb button{flex:1 1 30%;padding:10px 6px;font-size:14px;line-height:1.2}.asmg{background:#9A3B2E!important}' +
    '.asmr{margin:6px 0;padding:8px 10px;border-radius:10px;border:2px solid var(--line)}.asmr.ok{border-color:#3C8A5A}.asmr.no{border-color:#B9473A}.asmr>b{font-size:15px}.asmr>small{color:var(--mute)}' +
    '.asmk{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:13px;margin-top:6px}.asmk small{flex-basis:100%;color:var(--mute);font-weight:700}.asmn{display:block;color:var(--mute);font-size:12px;margin-top:8px;line-height:1.4}' +
    '.arnpc{font-size:11px;font-weight:800;padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--acc) 20%,transparent);color:var(--acc2);margin-left:6px;vertical-align:2px;white-space:nowrap}';
  document.head.appendChild(st);
}
