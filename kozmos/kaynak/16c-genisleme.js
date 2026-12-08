/* ================= genişleme: hisseler, bar, gözlemevi, gök cisimleri, baskın, refakat, salgın, portre, bildirim ================= */
/* Bu parçadaki her şey oyun sırasında çağrılır; yüklenirken çalışanlar yalnızca olay bağlamalarıdır. */

/* ---- şirket hisseleri ---- */
const HIS_MAX = 100, HIS_KOM = 0.01;
function hisFiyat(s, saat) {
  if (saat == null) saat = Math.floor(Date.now() / 3.6e6); const B = [160, 240, 210, 130, 300, 190][s] || 150, ph = s * 1.7, r = rng(h32(s, saat, 3131));
  let f = B * (1 + 0.15 * Math.sin(saat / 37 + ph) + 0.07 * Math.sin(saat / 11 + ph * 2) + 0.03 * Math.sin(saat / 3.1 + ph * 3)) * (0.97 + r() * 0.06);
  const KS = ST.konS || {}; f *= 1 + 0.03 * Math.min(10, KS[s] || 0);
  if (s === 5 && salginYakin()) f *= 1.2; if (s === 1 && (ST.notr || 0) > 0) f *= 1 + Math.min(0.1, (ST.notr || 0) * 0.002);
  return Math.max(10, Math.round(f));
}
const hisL = () => ST.his && typeof ST.his === 'object' && !Array.isArray(ST.his) ? ST.his : (ST.his = {});
const hisM = () => ST.hisM && typeof ST.hisM === 'object' && !Array.isArray(ST.hisM) ? ST.hisM : (ST.hisM = {});
function hisIslem(s, n) {
  const H0 = hisL(), M = hisM(), f = hisFiyat(s), var_ = H0[s] | 0;
  if (n > 0) { n = Math.min(n, HIS_MAX - var_, Math.floor(kredi / (f * (1 + HIS_KOM)))); if (n <= 0) return; const tut = Math.round(n * f * (1 + HIS_KOM)); kredi -= tut; H0[s] = var_ + n; M[s] = (M[s] || 0) + tut; SES.tik(); }
  else { n = Math.min(-n, var_); if (n <= 0) return; const gel = Math.round(n * f * (1 - HIS_KOM)), ort = (M[s] || 0) / var_; kazan(gel, 'ticaret'); H0[s] = var_ - n; M[s] = Math.max(0, (M[s] || 0) - ort * n); if (!H0[s]) { delete H0[s]; delete M[s]; } ST.hisKar = (ST.hisKar || 0) + Math.round(gel - ort * n); SES.koloni(); }
  kaydet(); if (limanP) limanYaz();
}
function temettu() {
  const hw = haftaK(Date.now()); if (!ST.temH) { ST.temH = hw; return; } if (ST.temH === hw) return; ST.temH = hw;
  let top = 0; for (const s in hisL()) top += (hisL()[s] | 0) * hisFiyat(+s) * 0.02; top = Math.round(top);
  if (top > 0) { kazan(top, 'ticaret'); duyur('📈 ' + T('Haftalık temettü', 'Weekly dividend'), 'koloni', `+${SAYI(top)} 💰 · ${T('hisselerinin %2’si', '2% of your shares')}`); }
}
function hisCizgi(s) {
  const sa = Math.floor(Date.now() / 3.6e6), P = []; for (let i = 47; i >= 0; i--) P.push(hisFiyat(s, sa - i)); const mn = Math.min(...P), mx = Math.max(...P), w = 96, h = 26;
  const pts = P.map((v, i) => `${(i / 47 * w).toFixed(1)},${(h - 2 - (v - mn) / (mx - mn || 1) * (h - 4)).toFixed(1)}`).join(' '), up = P[47] >= P[0];
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block"><polyline points="${pts}" fill="none" stroke="${up ? '#9BE07A' : '#FF9AA6'}" stroke-width="1.6"/></svg>`;
}
function borsaHtml() {
  const H0 = hisL(), M = hisM(); let deger = 0, maliyet = 0;
  let h = `<div class="alt" style="margin:4px 0 6px">${T(`Kontrat veren şirketlerin hisseleri. Fiyatlar saatlik değişir; bitirdiğin her kontrat o şirketin değerini artırır. Her hafta hisselerinin %2’si temettü olarak ödenir. Şirket başına en çok ${HIS_MAX} hisse, alım-satımda %1 komisyon.`, `Shares of the companies that offer contracts. Prices change hourly; every contract you complete raises that company’s value. Each week 2% of your holdings is paid as a dividend. Up to ${HIS_MAX} shares per company, 1% commission.`)}</div>`;
  KON_SIR.forEach((ad, s) => {
    const f = hisFiyat(s), f24 = hisFiyat(s, Math.floor(Date.now() / 3.6e6) - 24), d = (f - f24) / f24 * 100, n = H0[s] | 0; deger += n * f; maliyet += M[s] || 0;
    h += `<div class="satir"><div><b>${esc(L(ad))}</b> <span style="color:${d >= 0 ? '#9BE07A' : '#FF9AA6'};font-size:12px;font-weight:800">${d >= 0 ? '▲' : '▼'} ${SAYI(Math.abs(d), 1)}%</span><small>${SAYI(f)} 💰 · ${T('elinde', 'held')} ${n}${n ? ` · ${T('değer', 'value')} ${SAYI(n * f)}` : ''}${(ST.konS || {})[s] ? ` · 📜 ×${ST.konS[s]}` : ''}</small>${hisCizgi(s)}</div><div class="dg" style="flex-wrap:wrap;justify-content:flex-end;gap:4px"><button class="kb al" type="button" data-his="${s}:1" ${n >= HIS_MAX || kredi < f * 1.01 ? 'disabled' : ''}>+1</button><button class="kb al" type="button" data-his="${s}:10" ${n >= HIS_MAX || kredi < f * 1.01 ? 'disabled' : ''}>+10</button><button class="kb" type="button" data-his="${s}:-1" ${n ? '' : 'disabled'}>−1</button><button class="kb" type="button" data-his="${s}:-${HIS_MAX}" ${n ? '' : 'disabled'}>${T('Hepsini sat', 'Sell all')}</button></div></div>`;
  });
  const kz = Math.round(deger - maliyet);
  return `<div class="alt" style="font-weight:900;color:var(--ink);margin:6px 0 2px">📈 ${T('Portföy', 'Portfolio')}: ${SAYI(Math.round(deger))} 💰 <span style="color:${kz >= 0 ? '#9BE07A' : '#FF9AA6'}">(${kz >= 0 ? '+' : ''}${SAYI(kz)})</span></div>` + h + `<div class="alt" style="font-size:12px">${T('Gerçekleşen hisse kârı', 'Realised share profit')}: ${SAYI(ST.hisKar || 0)} 💰</div>`;
}

/* ---- bar: kart masası ve barmen ---- */
let KM = null;
const kmTop = L2 => L2.reduce((a, b) => a + b, 0);
function kmKart() { return 1 + ((Math.random() * 10) | 0); }
function kmBasla(p, bahis) {
  bahis = Math.min(bahis, kredi, 1000); if (bahis < 10) return; kredi -= bahis; const r = rng(h32(p.seed, Math.floor(Date.now() / 864e5), 818));
  KM = { p: p.id, bahis, oy: [kmKart(), kmKart()], np: [kmKart()], jok: true, bitti: '', ad: isim(r, 2) }; ST.kmEl = (ST.kmEl || 0) + 1; SES.tik();
}
function kmNpc() { const K0 = KM; while (kmTop(K0.np) < 17 || (kmTop(K0.np) < kmTop(K0.oy) && kmTop(K0.np) < 20)) K0.np.push(kmKart()); }
function kmBitir(son) {
  const K0 = KM, o = kmTop(K0.oy), n = kmTop(K0.np); let s = son;
  if (!s) s = o > 20 ? 'kay' : n > 20 ? 'kaz' : o > n ? 'kaz' : o < n ? 'kay' : 'ber';
  K0.bitti = s; if (s === 'kaz') { const od = K0.bahis * 2 + (o === 20 ? Math.round(K0.bahis * 0.5) : 0); kredi += od; ST.kmKaz = (ST.kmKaz || 0) + 1; SES.koloni(); } else if (s === 'ber') kredi += K0.bahis; else SES.uyari();
  kaydet();
}
function kmIslem(k) {
  const K0 = KM; if (!K0 || K0.bitti) return;
  if (k === 'cek') { K0.oy.push(kmKart()); if (kmTop(K0.oy) > 20) kmBitir('kay'); else if (kmTop(K0.oy) === 20) { kmNpc(); kmBitir(); } }
  else if (k === 'dur') { kmNpc(); kmBitir(); }
  else if ((k === 'j+' || k === 'j-') && K0.jok) { K0.jok = false; K0.ji = K0.oy.length; K0.oy.push(k === 'j+' ? 3 : -3); if (kmTop(K0.oy) > 20) kmBitir('kay'); }
  SES.tik();
}
const kmKartH = (v, gizli, jok) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:42px;margin:2px;border-radius:7px;font-weight:900;font-size:16px;${gizli ? 'background:repeating-linear-gradient(45deg,#24305c,#24305c 4px,#1a2348 4px,#1a2348 8px);color:transparent' : jok ? 'background:#3a2050;color:#FFB0E0' : 'background:#F4F1E8;color:#1A1F33'}">${gizli ? '?' : jok ? (v > 0 ? '+' : '') + v : v}</span>`;
function barHtml(p) {
  const K0 = KM && KM.p === p.id ? KM : null; let h = `<div style="display:flex;gap:10px;align-items:center;margin:2px 0 8px">${porImg('barmen', 58)}<div class="alt" style="font-size:12.5px"><b style="color:var(--ink)">🍸 ${T('Barmen', 'Bartender')}</b><br><i>${T('“Otur kaptan, ilk kadeh benden. Kartlara ya da dedikoduya, hangisine?”', '“Sit down, captain, first round’s on me. Cards or gossip?”')}</i></div></div>` + `<div class="alt" style="margin:4px 0 2px;font-weight:900;color:var(--ink)">🃏 ${T('Kart masası: Yirmi', 'Card table: Twenty')}</div><div class="alt" style="font-size:12.5px">${T('20’ye en yakın olan kazanır, 20’yi geçen yanar. Bir kez ±3 kartını oynayabilirsin. Tam 20 yaparsan bahsin 2,5 katı.', 'Closest to 20 wins, going over busts. You can play your ±3 card once. Hit exactly 20 for 2.5× your bet.')}</div>`;
  if (!K0) return h + `<div class="dg" style="flex-wrap:wrap;gap:6px;margin:8px 0">${[50, 200, 500, 1000].map(b => `<button class="kb al" type="button" data-km="y:${b}" ${kredi < b ? 'disabled' : ''}>${T('Otur', 'Sit')} · ${SAYI(b)} 💰</button>`).join('')}</div>` + barmenHtml(p);
  const o = kmTop(K0.oy), n = kmTop(K0.np), bit = K0.bitti;
  h += `<div class="satir" style="display:block"><div class="alt" style="font-size:12.5px">🧑‍🚀 ${esc(K0.ad)} · ${T('bahis', 'bet')} ${SAYI(K0.bahis)} 💰</div><div>${K0.np.map(v => kmKartH(v)).join('')}${bit ? '' : kmKartH(0, true)} <b style="margin-left:6px">${n}</b></div><div style="margin-top:6px">${K0.oy.map((v, i) => kmKartH(v, false, i === K0.ji)).join('')} <b style="margin-left:6px;color:${o > 20 ? '#FF9AA6' : 'var(--ink)'}">${o}</b> <span class="alt" style="font-size:12px">${T('sen', 'you')}</span></div>`;
  if (bit) h += `<div style="margin:8px 0 0;font-weight:900;color:${bit === 'kaz' ? '#9BE07A' : bit === 'ber' ? 'var(--altin)' : '#FF9AA6'}">${bit === 'kaz' ? T('Kazandın! ', 'You win! ') + '+' + SAYI(K0.bahis * 2 + (o === 20 ? Math.round(K0.bahis * 0.5) : 0)) + ' 💰' : bit === 'ber' ? T('Berabere: bahis geri', 'Draw: bet returned') : T('Kaybettin', 'You lose')}</div><div class="dg" style="gap:6px;margin:8px 0 0"><button class="kb al" type="button" data-km="y:${K0.bahis}" ${kredi < K0.bahis ? 'disabled' : ''}>${T('Bir el daha', 'Another hand')}</button><button class="kb" type="button" data-km="kalk">${T('Masadan kalk', 'Leave the table')}</button></div>`;
  else h += `<div class="dg" style="flex-wrap:wrap;gap:6px;margin:8px 0 0"><button class="kb al" type="button" data-km="cek">${T('Kart çek', 'Hit')}</button><button class="kb" type="button" data-km="dur">${T('Dur', 'Stand')}</button>${K0.jok ? `<button class="kb" type="button" data-km="j+">+3</button><button class="kb" type="button" data-km="j-">−3</button>` : ''}</div>`;
  return h + '</div>' + barmenHtml(p);
}
function barmenHtml(p) {
  const gun = Math.floor(Date.now() / 864e5), al = ST.barG === p.id + '@' + gun;
  return `<div class="alt" style="margin:14px 0 2px;font-weight:900;color:var(--ink)">🍸 ${T('Barmen', 'Bartender')}</div><div class="satir"><div>${al ? '🤫 ' + esc(ST.barS || '') : T('Bir içki ısmarlarsan duyduklarını anlatır: yakındaki korsan üsleri, tuhaf yıldızlar…', 'Buy a drink and they share what they’ve heard: nearby pirate bases, strange stars…')}</div>${al ? '' : `<div class="dg"><button class="kb al" type="button" data-km="barmen" ${kredi < 120 ? 'disabled' : ''}>🍸 120 💰</button></div>`}</div>`;
}
function barmenSor(p) {
  if (kredi < 120) return; kredi -= 120; const gun = Math.floor(Date.now() / 864e5); ST.barG = p.id + '@' + gun;
  const o = gizliBul(p.s.t.sx, p.s.t.sy, 7, 1)[0];
  if (o) { gzlEkle(o.id); ST.barS = T(`“Söylenene göre ${o.tip === 'us' ? 'Sektör ' + o.sx + ' : ' + o.sy + ' civarında bir korsan üssü varmış. Gidersen hazırlıklı git.' : 'Sektör ' + o.sx + ' : ' + o.sy + ' civarında bir ' + (o.tip === 'pulsar' ? 'pulsar' : 'nötron yıldızı') + ' gören olmuş.'} Haritana işaretledim.”`, `“Word is ${o.tip === 'us' ? 'there’s a pirate base at Sector ' + o.sx + ' : ' + o.sy + '. Don’t go alone.' : 'someone saw a ' + (o.tip === 'pulsar' ? 'pulsar' : 'neutron star') + ' at Sector ' + o.sx + ' : ' + o.sy + '.'} I marked it on your map.”`); }
  else ST.barS = T('“Bu civarda konuşulacak bir şey yok. Uzaklara git, oralarda tuhaf şeyler oluyormuş.”', '“Nothing worth talking about around here. Head further out, strange things happen out there.”');
  SES.koloni(); kaydet(); limanYaz();
}

/* ---- özel gök cisimleri: pulsar ve nötron yıldızı (boş sektörlerde, mevcut evreni değiştirmeden) ---- */
const OZC = new Map();
function ozelCisim(sx, sy) {
  const k = sx + ',' + sy; if (OZC.has(k)) return OZC.get(k); if (OZC.size > 4000) OZC.clear(); let o = null;
  if (Math.abs(sx) + Math.abs(sy) >= 3 && (h32(sx, sy, 4321) % 31) === 0 && !temel(sx, sy)) { const r = rng(h32(sx, sy, 4322)); o = { id: 'c' + k, tip: r() < 0.5 ? 'pulsar' : 'notron', x: (sx + 0.3 + r() * 0.4) * SEK, y: (sy + 0.3 + r() * 0.4) * SEK, ph: r() * TAU, sx, sy }; }
  OZC.set(k, o); return o;
}
/* korsan üsleri */
const KUS = new Map();
function kusBul(sx, sy) {
  const k = sx + ',' + sy; if (KUS.has(k)) return KUS.get(k); if (KUS.size > 4000) KUS.clear(); let o = null;
  if (Math.hypot(sx, sy) > 5 && (h32(sx, sy, 6060) % 61) === 0) { const r = rng(h32(sx, sy, 6061)); let x = (sx + 0.2 + r() * 0.6) * SEK, y = (sy + 0.2 + r() * 0.6) * SEK; const tm = temel(sx, sy); if (tm && Math.hypot(tm.x - x, tm.y - y) < 4000) { const a = Math.atan2(y - tm.y, x - tm.x) || r() * TAU; x = tm.x + Math.cos(a) * 4500; y = tm.y + Math.sin(a) * 4500; } o = { id: 'u' + k, tip: 'us', x, y, sx, sy }; }
  KUS.set(k, o); return o;
}
const kusYikik = o => { const Y = ST.kusY && ST.kusY[o.id]; return Y && Date.now() - Y < 3 * 864e5; };
function gizliBul(sx, sy, R, n) {
  const L2 = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { for (const o of [ozelCisim(sx + i, sy + j), kusBul(sx + i, sy + j)]) if (o && !gzlVar(o.id) && !(o.tip === 'us' && kusYikik(o))) L2.push(o); }
  L2.sort((a, b) => Math.hypot(a.sx - sx, a.sy - sy) - Math.hypot(b.sx - sx, b.sy - sy)); return L2.slice(0, n);
}
const gzlL = () => Array.isArray(ST.gzl) ? ST.gzl : (ST.gzl = []);
const gzlVar = id => gzlL().includes(id);
function gzlEkle(id) { const G = gzlL(); if (!G.includes(id)) { G.push(id); if (G.length > 120) G.shift(); } }
function gzlNesne(id) { const m = /^([cu])(-?\d+),(-?\d+)$/.exec(id); if (!m) return null; return m[1] === 'c' ? ozelCisim(+m[2], +m[3]) : kusBul(+m[2], +m[3]); }

let pulBoz = 0, YAKIN = [], yakinT = 0, kifSon = 0, kifVeriT = 0, ozT = 0;
const kozmikVar = () => Date.now() < kifSon;
function genAdim(dt) {
  if (!oyunda || HM.acik) return; const t = performance.now() / 1000;
  pulBoz = Math.max(0, pulBoz - dt);
  yakinT -= dt; if (yakinT <= 0) {
    yakinT = 0.4; YAKIN = []; const sx = Math.floor(SH.x / SEK), sy = Math.floor(SH.y / SEK);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const o = ozelCisim(sx + i, sy + j); if (o) YAKIN.push(o); const u = kusBul(sx + i, sy + j); if (u) YAKIN.push(u); }
    kusKontrol(); refAra();
  }
  for (const o of YAKIN) {
    const dx = o.x - SH.x, dy = o.y - SH.y, d = Math.hypot(dx, dy) || 1;
    if (o.tip === 'us') continue;
    if (d < 2600 && !(ST.ozK || []).includes(o.id)) ozKesif(o);
    if (o.tip === 'pulsar' && d < 9000 && SH.warp < 0.3) { const a = o.ph + t * 1.1, ad = Math.atan2(-dy, -dx); let fk = Math.abs(Math.atan2(Math.sin(ad - a), Math.cos(ad - a))); fk = Math.min(fk, Math.PI - fk); if (fk < 0.05 + 120 / d) { if (pulBoz <= 0.1) { if (!ST.pulIp) { ST.pulIp = 1; duyur('📡 ' + T('Pulsar ışını radarı bozdu', 'A pulsar beam scrambled your radar'), 'uyari', T('Işının içinde kalma', 'Stay out of the beam')); } } pulBoz = 2.5; } }
    if (o.tip === 'notron' && d < 7000 && SH.warp < 0.3) {
      const g = 620 * Math.pow(1 - d / 7000, 2); SH.vx += dx / d * g * dt; SH.vy += dy / d * g * dt;
      if (d < 380) hasar(18 * dt, true, true);
      if (d > 850 && d < 1450 && Math.hypot(SH.vx, SH.vy) < 450) { ozT += dt; if (ozT >= 2) { ozT = 0; notrTopla(o); } } else ozT = Math.max(0, ozT - dt);
    }
  }
  if (kozmikVar()) { kifVeriT += dt; if (kifVeriT >= 6) { kifVeriT = 0; bilimEkle(1); ST.kifVeri = (ST.kifVeri || 0) + 1; } if (!limanP && !kapsul) can = Math.max(1, can - 0.35 * dt); }
  kesAdim(dt);
  refAdim(dt);
}
function ozKesif(o) {
  (ST.ozK = Array.isArray(ST.ozK) ? ST.ozK : []).push(o.id); gzlEkle(o.id); kodAc(o.tip === 'pulsar' ? 'y:pulsar' : 'y:notron'); bilimEkle(15); kazan(800, 'kesif');
  duyur((o.tip === 'pulsar' ? '📡 ' + T('Pulsar keşfedildi!', 'Pulsar discovered!') : '🧿 ' + T('Nötron yıldızı keşfedildi!', 'Neutron star discovered!')), 'galaksi', `+${SAYI(800)} 💰 · 🔬 +15 · ` + (o.tip === 'pulsar' ? T('Dönen ışınları radarı bozar', 'Its sweeping beams scramble radar') : T('Güçlü çekimine dikkat; halkasında yavaş uçarak nötronyum topla', 'Mind the strong pull; fly slowly through its ring to collect neutronium'))); SES.galaksi();
  defter(o.tip === 'pulsar' ? '📡 Bir pulsar keşfettim.' : '🧿 Bir nötron yıldızı keşfettim.', o.tip === 'pulsar' ? '📡 I discovered a pulsar.' : '🧿 I discovered a neutron star.');
}
function notrTopla(o) {
  const gun = Math.floor(Date.now() / 864e5), M = ST.notG = ST.notG && ST.notG.g === gun ? ST.notG : { g: gun, n: {} }; const n = M.n[o.id] || 0;
  if (n >= 8) { if (!o._dol) { o._dol = 1; duyur('🧿 ' + T('Halka bugünlük tükendi', 'The ring is depleted for today'), 'kesif'); } return; }
  if (kargoDolu() >= kapasite()) { duyur('📦 ' + T('Ambar dolu', 'Hold is full'), 'uyari'); return; }
  M.n[o.id] = n + 1; KARGO.notr = (KARGO.notr || 0) + 1; ST.notr = (ST.notr || 0) + 1; duyur('🧿 +1 ' + L(MAL.notr.ad), 'kesif', `${n + 1}/8 · ${T('limanlarda iyi para eder', 'sells well at ports')}`); SES.tik();
}
function kozmikAdim() {
  if (kozmikVar() || limanP || kapsul || SH.warp > 0.3) return; const yak = YAKIN.some(o => o.tip !== 'us' && Math.hypot(o.x - SH.x, o.y - SH.y) < 12000);
  if (Math.random() < (yak ? 1 / 90 : 1 / 1500)) { kifSon = Date.now() + 35000; kodAc('f:kozmik'); duyur('☢ ' + T('Kozmik ışın fırtınası!', 'Cosmic ray storm!'), 'uyari', T('Warp çalışmaz, gövde yavaşça yıpranır; ama sensörler değerli veri topluyor (🔬)', 'Warp is offline and the hull slowly wears, but sensors gather valuable data (🔬)')); SES.uyari(); }
}

/* ---- korsan üssü baskını ---- */
function kusKontrol() {
  for (const o of YAKIN) {
    if (o.tip !== 'us' || kusYikik(o) || KORS.some(k => k.kusId === o.id)) continue; const d = Math.hypot(o.x - SH.x, o.y - SH.y);
    if (d < 16000 && !o._uy) { o._uy = 1; gzlEkle(o.id); duyur('☠ ' + T('Korsan üssü sinyali', 'Pirate base signal'), 'uyari', T('Yakında güçlü bir korsan üssü var · haritada işaretlendi', 'There is a strong pirate base nearby · marked on the map')); }
    if (d < 8000 && !kapsul && !limanP) { const g = korsanGuc(), mx = Math.round(2600 + g * 4000); KORS.push({ x: o.x, y: o.y, vx: 0, vy: 0, a: 0, can: mx, max: mx, atT: 2, yon: 1, kus: true, kusId: o.id, dalga: 0, dT: 4, ad: T('☠ Korsan üssü', '☠ Pirate base') }); duyur('☠ ' + T('Korsan üssü seni fark etti!', 'The pirate base has spotted you!'), 'uyari', T('Taretler ve dalga dalga korsanlar · üssü yok edersen hazine senin', 'Turrets and waves of pirates · destroy the base and its treasure is yours')); SES.uyari(); }
  }
}
function kusGuncelle(k, dt, d) {
  k.a += dt * 0.25; k.atT -= dt; k.dT -= dt;
  if (k.atT <= 0 && d < 2600) { k.atT = 2.2; for (let i = 0; i < 12; i++) { const a = k.a + i * TAU / 12; MERMI.push({ x: k.x + Math.cos(a) * 170, y: k.y + Math.sin(a) * 170, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820, o: 0, w: 2.6, d: false, h: 8 }); } SES.ates(0.3); }
  if (k.dT <= 0 && d < 9000) { k.dT = 24; const n0 = KORS.filter(x => !x.kus && !x.kolos && !x.us && !x.ana).length; if (n0 < 5) { k.dalga++; const n = Math.min(4, 2 + (k.dalga >> 1)), g = korsanGuc(); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, mx = Math.round(40 + g * 140); KORS.push({ x: k.x + Math.cos(a) * 320, y: k.y + Math.sin(a) * 320, vx: 0, vy: 0, a, can: mx, max: mx, atT: 1.5 + Math.random(), yon: i % 2 ? 1 : -1 }); } duyur('☠ ' + T('Dalga ', 'Wave ') + k.dalga + T(': üsten korsanlar çıktı', ': pirates launched from the base'), 'uyari'); } }
}
function kusDustu(k, j) {
  KORS.splice(j, 1); patlamaEkle(k.x, k.y, 520, '255,150,90'); setTimeout(() => patlamaEkle(k.x + 120, k.y - 80, 260, '255,200,120'), 250); SES.patla(); SARS = Math.min(1, SARS + 0.6);
  (ST.kusY = ST.kusY && typeof ST.kusY === 'object' ? ST.kusY : {})[k.kusId] = Date.now(); ST.kusSay = (ST.kusSay || 0) + 1; ST.korsBos = { x: k.x, y: k.y, son: Date.now() + 2 * 3.6e6 };
  const g = korsanGuc(), od = Math.round(3000 + g * 6000); kazan(od, 'korsan'); let yag = ''; const ml = ['ctek', 'kyaz', 'parca', 'islemci'].filter(m => MAL[m]);
  for (let i = 0; i < 2; i++) { const m = ml[(Math.random() * ml.length) | 0], n = Math.min(2 + ((Math.random() * 3) | 0), kapasite() - kargoDolu()); if (n > 0) { KARGO[m] = (KARGO[m] || 0) + n; yag += ` · ${MAL[m].e} +${n}`; } }
  frEkle('birlik', 3); frEkle('klan', -3); defter('☠ Bir korsan üssünü yerle bir ettim.', '☠ I razed a pirate base.');
  duyur('🏴‍☠️ ' + T('Korsan üssü yok edildi!', 'Pirate base destroyed!'), 'galaksi', `+${SAYI(od)} 💰${yag} · ${T('bölge 2 saat korsansız', 'the area is pirate-free for 2 hours')}`); SES.galaksi(); basarimKontrol();
  for (let i = KORS.length - 1; i >= 0; i--) if (!KORS[i].kolos && !KORS[i].us && !KORS[i].ana && Math.hypot(KORS[i].x - k.x, KORS[i].y - k.y) < 6000) { patlamaEkle(KORS[i].x, KORS[i].y, 50, '255,150,90'); KORS.splice(i, 1); }
}
const korsBosMu = () => ST.korsBos && Date.now() < ST.korsBos.son && Math.hypot(SH.x - ST.korsBos.x, SH.y - ST.korsBos.y) < 6 * SEK;
function kusCiz(k, X, Y, t, s) {
  const R = 150 * s; ctx.save(); ctx.translate(X, Y);
  const g = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.6); g.addColorStop(0, 'rgba(255,80,60,.25)'); g.addColorStop(1, 'rgba(255,80,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.6, 0, TAU); ctx.fill();
  ctx.rotate(k.a); const kusRes = buyCiz('korsan-ussu', R * 2.5); if (!kusRes) {
  ctx.strokeStyle = '#5A2A30'; ctx.lineWidth = Math.max(2, 10 * s); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.save(); ctx.rotate(a); ctx.fillStyle = '#2B2F3D'; ctx.fillRect(R * 0.35, -R * 0.08, R * 0.7, R * 0.16); ctx.fillStyle = (Math.sin(t * 4 + i) > 0) ? '#FF5C6E' : '#7A2030'; ctx.beginPath(); ctx.arc(R, 0, Math.max(2, 9 * s), 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#1E2230'; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.lineTo(Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#FF5C6E'; ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
  }
  ctx.restore(); ctx.font = `${Math.round(Math.max(14, 34 * s))}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (!kusRes) ctx.fillText('☠', X, Y); ctx.textBaseline = 'alphabetic';
  const w = Math.max(80, R * 1.6); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - w / 2, Y - R - 26, w, 6); ctx.fillStyle = '#FF5C6E'; ctx.fillRect(X - w / 2, Y - R - 26, w * Math.max(0, k.can / k.max), 6);
  ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.fillStyle = '#FFB0B8'; ctx.fillText(k.ad + (k.dalga ? ' · ' + T('dalga ', 'wave ') + k.dalga : ''), X, Y - R - 32);
}

/* ---- refakat: yük gemisini korsanlardan koru ---- */
function refakatTeklif(p, r, saat, kols, L2) {
  if (!kols.length || r() > 0.4) return; const id = p.id + '@' + saat + '#rf'; if (ALINAN.has(id)) return; const q = kols[(r() * kols.length) | 0], ds = Math.hypot(q.s.x - p.s.x, q.s.y - p.s.y) / SEK;
  L2.push({ id, k: p.id, tip: 'refakat', h: q.id, hs: [q.s.t.sx, q.s.t.sy, q.i], ad: kolAd(q), sis: q.s.t.ad, yuk: 0, kisi: 0, odul: odulK((400 + ds * 160) * 2.4) });
}
function refBaslat(g) { const p = limanP || gezBul(g.k); const [x, y] = p ? gezPos(p, simT()) : [SH.x, SH.y]; const a = Math.random() * TAU; g.x = x + Math.cos(a) * ((p ? p.r : 0) + 500); g.y = y + Math.sin(a) * ((p ? p.r : 0) + 500); g.can = g.max = 420; g.atk = 20; g.a = 0; }
function gezBul(id) { for (const s2 of [sistem(Math.floor(SH.x / SEK), Math.floor(SH.y / SEK))]) if (s2) for (const p of s2.gez) if (p.id === id) return p; return null; }
const REFIZ = [];
function refHedefP(g) { const s2 = sistem(g.hs[0], g.hs[1]); return s2 && s2.gez[g.hs[2]]; }
function refAra() { for (const g of GOREV) if (g.tip === 'refakat' && !Number.isFinite(g.x)) refBaslat(g); }
function refAdim(dt) {
  for (const g of GOREV.slice()) {
    if (g.tip !== 'refakat' || !Number.isFinite(g.x)) continue; const q = refHedefP(g); if (!q) continue;
    const [px, py] = gezPos(q, simT()), dx = px - g.x, dy = py - g.y, d = Math.hypot(dx, dy) || 1, ben = Math.hypot(SH.x - g.x, SH.y - g.y), bekle = ben > 3500 || limanP;
    const v = bekle ? 0 : Math.min(380, d / 2); g.vx = (g.vx || 0) + (dx / d * v - (g.vx || 0)) * Math.min(1, dt * 0.8); g.vy = (g.vy || 0) + (dy / d * v - (g.vy || 0)) * Math.min(1, dt * 0.8); g.x += g.vx * dt; g.y += g.vy * dt; if (v > 5) g.a = Math.atan2(g.vy, g.vx);
    if (bekle && ben > 3500 && !limanP && (!g._bT || performance.now() - g._bT > 25000)) { g._bT = performance.now(); duyur('🚚 ' + T('Yük gemisi seni bekliyor', 'The freighter is waiting for you'), 'kesif', T('Yanına git ki yola devam etsin', 'Go to it so it can continue')); }
    if (!bekle) { g.atk -= dt; if (g.atk <= 0 && !KORS.length && !korsBosMu()) { g.atk = 45 + Math.random() * 25; korsanCikar(); } }
    for (const k of KORS) { if (k.kolos || k.us || k.ana || k.kus || k.ist) continue; if (Math.hypot(k.x - g.x, k.y - g.y) < 1000) { k._rT = (k._rT == null ? 1 + Math.random() : k._rT) - dt; if (k._rT <= 0) { k._rT = 1.4 + Math.random() * 0.6; g.can -= 7 + korsanGuc() * 6; REFIZ.push({ x1: k.x, y1: k.y, x2: g.x, y2: g.y, t: performance.now() }); } } }
    if (g.can <= 0) { GOREV = GOREV.filter(x => x !== g); patlamaEkle(g.x, g.y, 140, '255,170,90'); SES.patla(); duyur('💥 ' + T('Yük gemisi battı', 'The freighter was destroyed'), 'uyari', T('Refakat görevi başarısız', 'Escort mission failed')); gorevYaz(); continue; }
    if (d < q.r + 260) { GOREV = GOREV.filter(x => x !== g); kazan(g.odul, 'gorev'); ST.gorev = (ST.gorev || 0) + 1; ST.refakat = (ST.refakat || 0) + 1; frEkle('birlik', 1); duyur('🚚 ' + T('Yük gemisi güvenle vardı!', 'The freighter arrived safely!'), 'koloni', `+${SAYI(g.odul)} 💰 · ${T('gövde', 'hull')} ${Math.round(g.can / g.max * 100)}%`); SES.koloni(); gorevYaz(); basarimKontrol(); kaydet(); }
  }
}
function refCiz(t, s) {
  const n = performance.now(); for (let i = REFIZ.length - 1; i >= 0; i--) { const z = REFIZ[i], a = 1 - (n - z.t) / 250; if (a <= 0) { REFIZ.splice(i, 1); continue; } const [X1, Y1] = W2S(z.x1, z.y1), [X2, Y2] = W2S(z.x2, z.y2); ctx.strokeStyle = `rgba(255,90,90,${a.toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X1, Y1); ctx.lineTo(X2, Y2); ctx.stroke(); }
  for (const g of GOREV) {
    if (g.tip !== 'refakat' || !Number.isFinite(g.x)) continue; const [X, Y] = W2S(g.x, g.y);
    if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) { const [SX, SY] = W2S(SH.x, SH.y), a = Math.atan2(Y - SY, X - SX); okCiz(SX + Math.cos(a) * 110, SY + Math.sin(a) * 110, a, 9, 'rgba(124,240,166,.95)'); continue; }
    gemiCizGenel(X, Y, g.a || 0, s * 1.5, 'yuk', 0, 'kervan', { itki: Math.hypot(g.vx || 0, g.vy || 0) > 20 ? 0.7 : 0.1, t, nav: true });
    const w = 46 * s; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - w / 2, Y - 34 * s, w, 5); ctx.fillStyle = '#7CF0A6'; ctx.fillRect(X - w / 2, Y - 34 * s, w * Math.max(0, g.can / g.max), 5);
    ctx.font = '800 11px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#B9F5CF'; ctx.fillText('🚚 → ' + g.ad, X, Y - 40 * s);
  }
}

/* ---- salgın ve karantina (8×8 sektörlük bölgeler, 3 günlük dönemler) ---- */
function salginBolge(bx, by, saat) { if (saat == null) saat = Math.floor(Date.now() / 3.6e6); if (bx === 0 && by === 0) return false; return (h32(bx, by, Math.floor(saat / 72), 555) % 17) === 0; }
function salginK(p, m, saat) { return m === 'ilac' && salginBolge(Math.floor(p.s.t.sx / 8), Math.floor(p.s.t.sy / 8), saat) ? 3 : 1; }
function salginYakin() { const bx = Math.floor(Math.floor(SH.x / SEK) / 8), by = Math.floor(Math.floor(SH.y / SEK) / 8); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (salginBolge(bx + i, by + j)) return true; return false; }
const pSalgin = p => salginBolge(Math.floor(p.s.t.sx / 8), Math.floor(p.s.t.sy / 8));
function salginGorev(p, r, saat, L2) {
  const id = p.id + '@' + saat + '#sl'; if (ALINAN.has(id)) return; const kols = koloniBul(p.s.t.sx, p.s.t.sy, 7).filter(q => q !== p && pSalgin(q)); if (!kols.length) return;
  const q = kols[(r() * kols.length) | 0], ds = Math.hypot(q.s.x - p.s.x, q.s.y - p.s.y) / SEK, yuk = 3 + ((r() * 4) | 0);
  L2.unshift({ id, k: p.id, tip: 'acil', sal: 1, h: q.id, hs: [q.s.t.sx, q.s.t.sy, q.i], ad: kolAd(q), sis: q.s.t.ad, yuk, kisi: 0, sure: Math.round(180 + ds * 60), odul: odulK((200 + yuk * 15 + ds * 90) * 2.2) });
}
function salginLiman(p) {
  if (!pSalgin(p)) return; ST.salZ = (ST.salZ || 0) + 1; kodAc('f:salgin');
  setTimeout(() => {
    if (!EKIP.length) { duyur('☣ ' + T('Karantina bölgesi', 'Quarantine zone'), 'uyari', T('Bu kolonide salgın var: ilaç burada 3 kat değerli', 'There is an outbreak here: medicine is worth 3× here')); return; }
    if ((KARGO.ilac || 0) > 0) { KARGO.ilac--; if (!KARGO.ilac) delete KARGO.ilac; duyur('☣ ' + T('Karantina bölgesi', 'Quarantine zone'), 'kesif', T('Mürettebatın 1 ilaçla korundu · burada ilaç 3 kat değerli', 'Your crew was protected with 1 medicine · medicine is worth 3× here')); }
    else { moralEkle(-6); duyur('☣ ' + T('Karantina bölgesi', 'Quarantine zone'), 'uyari', T('Ambarda ilaç yoktu: mürettebat tedirgin (moral −6) · burada ilaç 3 kat değerli', 'No medicine in the hold: the crew is uneasy (morale −6) · medicine is worth 3× here')); }
  }, 1400);
}
const salginSatir = p => pSalgin(p) ? `<div class="satir" style="border-color:rgba(255,120,120,.55)"><div>☣ <b>${T('Salgın ve karantina', 'Outbreak and quarantine')}</b><small>${T('Bu bölgede salgın var. İlaç burada 3 kat değerli; çevre limanlarda ilaç taşıma işleri çıkıyor.', 'There is an outbreak in this region. Medicine is worth 3× here; nearby ports offer medicine runs.')}</small></div></div>` : '';

/* ---- gözlemevi: takımyıldız hafıza oyunu ---- */
let GZ = null;
function gzBasla(p) {
  const gun = Math.floor(Date.now() / 864e5), G0 = ST.gzG && ST.gzG.g === gun ? ST.gzG : (ST.gzG = { g: gun, n: 0 }); if (G0.n >= 3) return;
  const lv = Math.min(8, 4 + ((ST.gzOk || 0) >> 1)), Y = []; for (let i = 0; i < 12; i++) { let x, y, ok, k = 0; do { x = 8 + Math.random() * 84; y = 10 + Math.random() * 80; ok = Y.every(o => Math.hypot(o.x - x, (o.y - y) * 0.7) > 13); } while (!ok && ++k < 60); Y.push({ x, y }); }
  const sira = []; while (sira.length < lv) { const i = (Math.random() * 12) | 0; if (!sira.includes(i)) sira.push(i); }
  GZ = { p: p.id, Y, sira, i: 0, durum: 'izle', t0: performance.now() }; G0.n++; kaydet(); SES.tik();
  setTimeout(() => { if (GZ && GZ.durum === 'izle') { GZ.durum = 'oyna'; if (limanP && limanSek === 'gozlem') limanYaz(); } }, 700 * lv + 900);
}
function gzDokun(i) {
  if (!GZ || GZ.durum !== 'oyna') return; if (GZ.sira[GZ.i] === i) { GZ.i++; SES.tik(); if (GZ.i >= GZ.sira.length) { GZ.durum = 'ok'; gzOdul(); } }
  else { GZ.durum = 'yanlis'; SES.uyari(); }
  limanYaz();
}
function gzOdul() {
  ST.gzOk = (ST.gzOk || 0) + 1; bilimEkle(8); const p = limanP; if (!p) return; const L2 = gizliBul(p.s.t.sx, p.s.t.sy, 8, 2); L2.forEach(o => gzlEkle(o.id));
  const S = Array.isArray(ST.gor) ? ST.gor : (ST.gor = []); let yeni = 0; for (let k = 0; k < 40 && yeni < 3; k++) { const a = Math.random() * TAU, dd = 2 + Math.random() * 7, sx = p.s.t.sx + Math.round(Math.cos(a) * dd), sy = p.s.t.sy + Math.round(Math.sin(a) * dd), tm = temel(sx, sy); if (tm && !KESIF.has('s:' + tm.k) && !S.some(z => z[0] === sx && z[1] === sy)) { S.push([sx, sy]); yeni++; } } if (S.length > 60) S.splice(0, S.length - 60);
  GZ.odul = T(`🔬 +8 · ${yeni} yıldız sistemi ve ${L2.length} tuhaf sinyal haritana işlendi`, `🔬 +8 · ${yeni} star systems and ${L2.length} odd signals added to your map`); SES.galaksi(); kaydet();
}
function gozlemHtml(p) {
  const gun = Math.floor(Date.now() / 864e5), kal = 3 - (ST.gzG && ST.gzG.g === gun ? ST.gzG.n : 0);
  let h = `<div class="alt" style="margin:4px 0 6px">${T('Teleskop bir takımyıldızın yıldızlarını sırayla parlatır. Sırayı aklında tut ve aynı sırayla dokun. Başarırsan yakındaki keşfedilmemiş sistemler ve tuhaf sinyaller (pulsar, nötron yıldızı, korsan üssü) haritana işlenir.', 'The telescope lights a constellation’s stars in order. Remember the order and tap them the same way. Succeed and nearby undiscovered systems and odd signals (pulsars, neutron stars, pirate bases) are added to your map.')}</div>`;
  if (!GZ || GZ.p !== p.id) return h + `<div class="dg" style="margin:8px 0"><button class="kb al" type="button" data-gz="bas" ${kal > 0 ? '' : 'disabled'}>🔭 ${T('Gözleme başla', 'Start observing')} · ${T('bugün', 'today')} ${Math.max(0, kal)}/3</button></div>`;
  const G = GZ, izle = G.durum === 'izle', el = (performance.now() - G.t0) / 700;
  let svg = ''; if (izle) { const n = Math.min(G.sira.length, Math.floor(el)); for (let k = 1; k <= n && k < G.sira.length; k++) { const a = G.Y[G.sira[k - 1]], b = G.Y[G.sira[k]]; svg += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="rgba(127,227,255,.7)" stroke-width="2"/>`; } }
  else for (let k = 1; k < G.i; k++) { const a = G.Y[G.sira[k - 1]], b = G.Y[G.sira[k]]; svg += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="rgba(255,200,87,.8)" stroke-width="2"/>`; }
  const yanan = izle ? G.sira[Math.min(G.sira.length - 1, Math.floor(el))] : -1;
  h += `<div id="gzAlan" style="position:relative;height:230px;border-radius:14px;border:1px solid var(--line);background:radial-gradient(ellipse at 50% 40%,#16204a,#05071a);overflow:hidden;margin:6px 0"><svg style="position:absolute;inset:0;width:100%;height:100%">${svg}</svg>${G.Y.map((o, i) => { const sec = !izle && G.sira.slice(0, G.i).includes(i), on = i === yanan; return `<button type="button" data-gzy="${i}" aria-label="${i}" style="position:absolute;left:${o.x}%;top:${o.y}%;transform:translate(-50%,-50%);width:34px;height:34px;border:0;border-radius:50%;background:radial-gradient(circle,${on ? '#FFFFFF' : sec ? '#FFE3A6' : '#BFD7FF'} 0 ${on ? 7 : 4}px,${on ? 'rgba(127,227,255,.55)' : 'rgba(191,215,255,.12)'} ${on ? 9 : 5}px 17px);cursor:pointer;padding:0"></button>`; }).join('')}</div>`;
  h += `<div class="alt" style="text-align:center;font-weight:800">${izle ? T('İzle…', 'Watch…') : G.durum === 'oyna' ? T(`Sırayla dokun: ${G.i}/${G.sira.length}`, `Tap in order: ${G.i}/${G.sira.length}`) : G.durum === 'ok' ? '✅ ' + esc(G.odul || '') : '❌ ' + T('Sıra karıştı. Yarın tekrar ya da bugün kalan hakkınla dene.', 'Wrong order. Try again with your remaining tries today.')}</div>`;
  if (G.durum === 'ok' || G.durum === 'yanlis') h += `<div class="dg" style="justify-content:center;margin:8px 0"><button class="kb al" type="button" data-gz="bas" ${kal > 0 ? '' : 'disabled'}>🔭 ${T('Yeniden', 'Again')} · ${Math.max(0, kal)}/3</button></div>`;
  if (izle) setTimeout(() => { if (GZ === G && G.durum === 'izle' && limanP && limanSek === 'gozlem') limanYaz(); }, 350);
  return h;
}

/* ---- haritada ek işaretler ---- */
function genHarita(c, M2S) {
  kesHarita(c, M2S); c.textAlign = 'center'; c.font = '900 13px Nunito, system-ui, sans-serif';
  for (const id of gzlL()) { const o = gzlNesne(id); if (!o) continue; const [X, Y] = M2S(o.x, o.y); if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue; const yik = o.tip === 'us' && kusYikik(o); c.fillStyle = o.tip === 'us' ? (yik ? 'rgba(255,140,140,.45)' : '#FF7A86') : o.tip === 'pulsar' ? '#9FD8FF' : '#D6B8FF'; c.fillText(o.tip === 'us' ? (yik ? '🏳' : '☠') : o.tip === 'pulsar' ? '📡' : '🧿', X, Y + 4); if (HM.z * SEK > 30) { c.font = '800 11px Nunito, system-ui, sans-serif'; c.fillText(o.tip === 'us' ? T('Korsan üssü', 'Pirate base') : o.tip === 'pulsar' ? 'Pulsar' : T('Nötron yıldızı', 'Neutron star'), X, Y + 18); c.font = '900 13px Nunito, system-ui, sans-serif'; } }
  for (const [sx, sy] of Array.isArray(ST.gor) ? ST.gor : []) { const tm = temel(sx, sy); if (!tm || KESIF.has('s:' + tm.k)) continue; const [X, Y] = M2S(tm.x, tm.y); if (X < -20 || X > W + 20 || Y < -20 || Y > H + 20) continue; c.strokeStyle = 'rgba(191,215,255,.6)'; c.setLineDash([3, 3]); c.beginPath(); c.arc(X, Y, 7, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(191,215,255,.8)'; c.fillText('?', X, Y + 4); }
  const BS = 8 * SEK * HM.z; if (BS > 24) { const bx0 = Math.floor((HM.x - W / 2 / HM.z) / (8 * SEK)), bx1 = Math.floor((HM.x + W / 2 / HM.z) / (8 * SEK)), by0 = Math.floor((HM.y - H / 2 / HM.z) / (8 * SEK)), by1 = Math.floor((HM.y + H / 2 / HM.z) / (8 * SEK)); if ((bx1 - bx0 + 1) * (by1 - by0 + 1) < 200) for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) if (salginBolge(bx, by)) { const [X, Y] = M2S(bx * 8 * SEK, by * 8 * SEK); c.fillStyle = 'rgba(255,80,80,.08)'; c.fillRect(X, Y, BS, BS); c.strokeStyle = 'rgba(255,100,100,.35)'; c.setLineDash([6, 4]); c.strokeRect(X, Y, BS, BS); c.setLineDash([]); c.fillStyle = 'rgba(255,150,150,.8)'; c.fillText('☣ ' + T('karantina', 'quarantine'), X + BS / 2, Y + 16); } }
}

/* ---- çizim: pulsar, nötron yıldızı, kozmik ışın, refakat ---- */
function genCiz(t) {
  const s = Math.max(cam.z, 0.6), z = cam.z; kesCiz(t);
  for (const o of YAKIN) {
    if (o.tip === 'us') continue; const [X, Y] = W2S(o.x, o.y); if (X < -9000 * z - 50 || X > W + 9000 * z + 50 || Y < -9000 * z - 50 || Y > H + 9000 * z + 50) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (o.tip === 'pulsar') {
      const a = o.ph + t * 1.1, L0 = 9000 * z; for (const k of [0, Math.PI]) { ctx.save(); ctx.translate(X, Y); ctx.rotate(a + k); const g = ctx.createLinearGradient(0, 0, L0, 0); g.addColorStop(0, 'rgba(170,220,255,.55)'); g.addColorStop(1, 'rgba(170,220,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.lineTo(L0, -L0 * 0.035); ctx.lineTo(L0, L0 * 0.035); ctx.lineTo(0, 6 * s); ctx.closePath(); ctx.fill(); ctx.restore(); }
      const R = Math.max(6, 60 * z), g = ctx.createRadialGradient(X, Y, 0, X, Y, R * 3); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(160,210,255,.8)'); g.addColorStop(1, 'rgba(80,140,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, R * 3, 0, TAU); ctx.fill();
    } else {
      for (let i = 0; i < 60; i++) { const a = o.ph + i * 0.105 + t * (0.4 + (i % 5) * 0.03), rr = (850 + ((i * 97) % 600)) * z; ctx.fillStyle = `rgba(${i % 3 ? '200,170,255' : '255,220,160'},.75)`; ctx.beginPath(); ctx.arc(X + Math.cos(a) * rr, Y + Math.sin(a) * rr, Math.max(1, 6 * z), 0, TAU); ctx.fill(); }
      const R = Math.max(5, 45 * z), g = ctx.createRadialGradient(X, Y, 0, X, Y, R * 5); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(210,180,255,.9)'); g.addColorStop(1, 'rgba(120,60,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, R * 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,160,255,.18)'; ctx.lineWidth = 1; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(X, Y, 7000 * z, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  refCiz(t, s);
  if (kozmikVar()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = Math.random() * W, y = Math.random() * H, l = 30 + Math.random() * 90; ctx.strokeStyle = `rgba(${Math.random() < 0.5 ? '190,120,255' : '120,255,200'},${(0.15 + Math.random() * 0.35).toFixed(2)})`; ctx.lineWidth = 1 + Math.random() * 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * 0.5, y + l); ctx.stroke(); } ctx.fillStyle = 'rgba(140,60,255,.06)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function miniBozuk() {
  if (pulBoz <= 0 && !kozmikVar()) return; const c = mmx; if (!c || !mmS) return; const S = mmS;
  c.save(); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '160,200,255' : '255,255,255'},${(Math.random() * 0.5).toFixed(2)})`; c.fillRect(Math.random() * S, Math.random() * S, 2, 2); } c.fillStyle = 'rgba(10,14,30,.35)'; c.fillRect(0, 0, S, S); c.restore();
}

/* ---- pilot portresi ---- */
const AV_ARKA = ['#1C2F6B', '#4A1F5E', '#1E5A4A', '#6B3A1C', '#2B2B33', '#5E1F2C', '#1F4F6B', '#4F5A1E'], AV_TEN = ['#F6D5B8', '#E8B48C', '#C98B5E', '#9A6440', '#6B4226', '#B7E0C8'], AV_KASK = ['#E8ECF4', '#FF7A45', '#7FE3FF', '#FFC857', '#9BE07A', '#B48CFF'], AV_VIZ = ['rgba(127,227,255,.35)', 'rgba(255,200,87,.35)', 'rgba(255,120,180,.35)', 'rgba(155,224,122,.35)', 'rgba(255,255,255,.18)', 'rgba(0,0,0,0)'];
const avGecerli = k => typeof k === 'string' && /^[0-7][0-5][0-5][0-5][0-3][0-4]$/.test(k);
const avKod = () => avGecerli(ST.av) ? ST.av : '';
function avatarCiz(x, cx, cy, R, kod) {
  if (!avGecerli(kod)) return; const d = kod.split('').map(Number); x.save();
  x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fillStyle = AV_ARKA[d[0]]; x.fill(); x.clip();
  x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(cx - R * 0.4, cy - R * 0.5, R * 0.6, 0, TAU); x.fill();
  x.fillStyle = AV_KASK[d[2]]; x.beginPath(); x.ellipse(cx, cy + R * 0.95, R * 0.95, R * 0.55, 0, Math.PI, 0); x.fill();
  x.beginPath(); x.arc(cx, cy, R * 0.66, 0, TAU); x.fill();
  x.fillStyle = AV_TEN[d[1]]; x.beginPath(); x.ellipse(cx, cy + R * 0.05, R * 0.42, R * 0.48, 0, 0, TAU); x.fill();
  const ex = R * 0.16, ey = cy - R * 0.02; x.fillStyle = '#1A1F33'; for (const s2 of [-1, 1]) { x.beginPath(); x.arc(cx + s2 * ex, ey, Math.max(1, R * 0.055), 0, TAU); x.fill(); }
  x.strokeStyle = '#1A1F33'; x.lineWidth = Math.max(1, R * 0.05); x.lineCap = 'round'; x.beginPath(); const my = cy + R * 0.22;
  if (d[4] === 0) x.arc(cx, my - R * 0.06, R * 0.14, 0.2 * Math.PI, 0.8 * Math.PI); else if (d[4] === 1) { x.moveTo(cx - R * 0.12, my); x.lineTo(cx + R * 0.12, my); } else if (d[4] === 2) { x.arc(cx, my, R * 0.07, 0, TAU); } else { x.moveTo(cx - R * 0.14, my - R * 0.02); x.quadraticCurveTo(cx, my + R * 0.06, cx + R * 0.16, my - R * 0.08); } x.stroke();
  x.fillStyle = AV_VIZ[d[3]]; x.beginPath(); x.ellipse(cx, cy + R * 0.02, R * 0.56, R * 0.58, 0, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = Math.max(1, R * 0.06); x.beginPath(); x.arc(cx, cy, R * 0.66, 0, TAU); x.stroke();
  if (d[5] === 1) { x.strokeStyle = AV_KASK[d[2]]; x.lineWidth = Math.max(1, R * 0.05); x.beginPath(); x.moveTo(cx + R * 0.35, cy - R * 0.5); x.lineTo(cx + R * 0.55, cy - R * 0.9); x.stroke(); x.fillStyle = '#FF5C6E'; x.beginPath(); x.arc(cx + R * 0.55, cy - R * 0.9, R * 0.07, 0, TAU); x.fill(); }
  else if (d[5] === 2) { x.strokeStyle = '#8A4A3A'; x.lineWidth = Math.max(1, R * 0.03); x.beginPath(); x.moveTo(cx - R * 0.3, cy - R * 0.1); x.lineTo(cx - R * 0.18, cy + R * 0.12); x.stroke(); }
  else if (d[5] === 3) { x.strokeStyle = '#2B2F3D'; x.lineWidth = Math.max(1, R * 0.05); x.beginPath(); x.moveTo(cx - R * 0.6, cy); x.quadraticCurveTo(cx - R * 0.55, cy + R * 0.4, cx - R * 0.1, cy + R * 0.32); x.stroke(); }
  else if (d[5] === 4) { x.fillStyle = '#FFC857'; x.font = `${Math.round(R * 0.32)}px system-ui`; x.textAlign = 'center'; x.fillText('★', cx, cy - R * 0.42); }
  x.restore();
}
const AVI = new Map();
function avImg(kod, sz) {
  if (!avGecerli(kod)) return ''; sz = sz || 20; let u = AVI.get(kod);
  if (!u) { const c = document.createElement('canvas'); c.width = c.height = 64; avatarCiz(c.getContext('2d'), 32, 32, 31, kod); u = c.toDataURL('image/png'); if (AVI.size > 300) AVI.clear(); AVI.set(kod, u); }
  return `<img src="${u}" width="${sz}" height="${sz}" alt="" style="border-radius:50%;vertical-align:middle;margin-right:5px;flex:none">`;
}
const AV_PAR = [['🎨', 'Arka plan', 'Background', 8], ['🙂', 'Ten', 'Skin', 6], ['⛑', 'Kask', 'Helmet', 6], ['🥽', 'Vizör', 'Visor', 6], ['😀', 'İfade', 'Expression', 4], ['📡', 'Aksesuar', 'Accessory', 5]];
function avDuzYaz() {
  const el = $('avDuz'); if (!el) return; const k = avKod() || '012000', d = k.split('').map(Number);
  el.innerHTML = `<div style="display:flex;gap:12px;align-items:center;margin:0 0 10px"><div>${avImg(k, 76).replace('margin-right:5px', 'margin:0')}</div><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px">${AV_PAR.map((P, i) => `<div style="display:flex;align-items:center;gap:4px;font-size:12px;font-weight:800"><button class="kb" type="button" data-av="${i}:-1" style="padding:2px 8px">◀</button><span style="flex:1;text-align:center">${P[0]} ${T(P[1], P[2])}</span><button class="kb" type="button" data-av="${i}:1" style="padding:2px 8px">▶</button></div>`).join('')}</div></div><div class="alt" style="font-size:12px;margin:-4px 0 8px">${T('Portren sohbette, sıralamalarda ve pilot kartında görünür.', 'Your portrait shows in chat, leaderboards and your pilot card.')}${avKod() ? '' : ' ' + T('Henüz seçmedin; bir oka dokun.', 'Not set yet; tap an arrow.')}</div>`;
  void d;
}
$('avDuz') && $('avDuz').addEventListener('click', e => {
  const b = e.target.closest('[data-av]'); if (!b) return; const [i, y] = b.dataset.av.split(':').map(Number), d = (avKod() || '012000').split('').map(Number);
  d[i] = (d[i] + y + AV_PAR[i][3]) % AV_PAR[i][3]; ST.av = d.join(''); SES.tik(); avDuzYaz(); try { prCanvas = profilCiz(); $('prImg').src = prCanvas.toDataURL('image/png'); } catch (er) { } kaydet(true); try { AG.siraGonder(true); } catch (er) { }
});
$('profBtn').addEventListener('click', () => setTimeout(avDuzYaz, 0));

/* ---- telefon bildirimleri ---- */
const bilIzin = () => typeof Notification !== 'undefined' && Notification.permission === 'granted' && !!ls.get('kozmos-bildirim', false);
async function bildir(bas, govde, tag) {
  if (!bilIzin() || !document.hidden) return;
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg && reg.showNotification) { await reg.showNotification(bas, { body: govde, tag, icon: '/kozmos/ikon-192.png', badge: '/kozmos/ikon-192.png' }); return; } } catch (e) { }
  try { new Notification(bas, { body: govde, tag, icon: '/kozmos/ikon-192.png' }); } catch (e) { }
}
function arkaPlanKontrol() {
  if (!document.hidden || !bilIzin() || !oyunda) return;
  try {
    let sefer = 0; for (const kv of KERVAN) { const dur = kvSure(kv); sefer += Math.max(0, Math.floor((Date.now() - kv.t0) / 1000 / dur) - kv.n); }
    if (sefer >= 2 && sefer !== ST._bilKv) { ST._bilKv = sefer; bildir('🚚 Kozmos', T(`Kervanların ${sefer} sefer tamamladı. Kazancını almak için dön!`, `Your convoys finished ${sefer} trips. Come back to collect!`), 'kervan'); }
    const once = KARAKOL.filter(k => k.koloni && k.koloni.ist).length; kolIstekAdim(); const sonra = KARAKOL.filter(k => k.koloni && k.koloni.ist).length;
    if (sonra > once) bildir('📦 Kozmos', T('Kolonin bir şey istiyor. 6 saat içinde götürürsen mutlu olurlar.', 'Your colony needs something. Deliver within 6 hours to keep them happy.'), 'istek');
    for (const k of KARAKOL) if (k.koloni && Date.now() - k.koloni.vt >= 24 * 3.6e6 && k.koloni.vb !== k.koloni.vt) { k.koloni.vb = k.koloni.vt; bildir('🏙 Kozmos', T(`${k.koloni.ad}: vergi kasası doldu, toplamayı unutma.`, `${k.koloni.ad}: the tax chest is full, don’t forget to collect.`), 'vergi'); }
  } catch (e) { }
}
setInterval(arkaPlanKontrol, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { ST._bilKv = 0; setTimeout(arkaPlanKontrol, 5000); } });
function bilSecKur() { const c = $('bilSec'); if (!c) return; c.checked = bilIzin(); c.disabled = typeof Notification === 'undefined'; }
$('bilSec').addEventListener('change', async e => {
  if (!e.target.checked) { ls.set('kozmos-bildirim', false); return; }
  if (typeof Notification === 'undefined') { e.target.checked = false; duyur('🔔 ' + T('Bu tarayıcı bildirim desteklemiyor', 'This browser does not support notifications'), 'uyari', T('iPhone’da önce oyunu ana ekrana ekle (Paylaş → Ana Ekrana Ekle)', 'On iPhone, add the game to your home screen first (Share → Add to Home Screen)')); return; }
  let iz = Notification.permission; if (iz !== 'granted') { try { iz = await Notification.requestPermission(); } catch (er) { } }
  if (iz === 'granted') { ls.set('kozmos-bildirim', true); duyur('🔔 ' + T('Bildirimler açık', 'Notifications on'), 'koloni', T('Oyun arka plandayken kervan, koloni ve vergi haberlerini gönderirim', 'While the game is in the background I’ll send convoy, colony and tax news')); }
  else { e.target.checked = false; ls.set('kozmos-bildirim', false); duyur('🔔 ' + T('Bildirim izni verilmedi', 'Notification permission denied'), 'uyari'); }
});
bilSecKur();

/* ---- liman sekmeleri ---- */
function limanEkSekme(p) {
  if (limanSek === 'borsa') return borsaHtml();
  if (limanSek === 'bar') return barHtml(p);
  if (limanSek === 'gozlem') return gozlemHtml(p);
  return null;
}
function limanEkTik(b, p) {
  if (b.dataset.his) { const [s, n] = b.dataset.his.split(':').map(Number); hisIslem(s, n); return true; }
  if (b.dataset.km) { const k = b.dataset.km; if (k.startsWith('y:')) kmBasla(p, +k.slice(2)); else if (k === 'kalk') KM = null; else if (k === 'barmen') { barmenSor(p); return true; } else kmIslem(k); limanYaz(); return true; }
  if (b.dataset.gz) { gzBasla(p); limanYaz(); return true; }
  if (b.dataset.gzy != null) { gzDokun(+b.dataset.gzy); return true; }
  return false;
}
