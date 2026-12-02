/* ================= takvim: etkinlik takvimi, ayın meydan okuması, yıllık rozetler, yıl karnesi, giriş takvimi ================= */
IZR.yil = '255,236,200'; IZAD.yil = ['✨ Yıl ışığı', '✨ Year light']; UNVAN.yilin = ['Yılın pilotu', 'Pilot of the year']; UNVAN.ayin = ['Ayın pilotu', 'Pilot of the month'];
const AY_AD = [['Ocak', 'January'], ['Şubat', 'February'], ['Mart', 'March'], ['Nisan', 'April'], ['Mayıs', 'May'], ['Haziran', 'June'], ['Temmuz', 'July'], ['Ağustos', 'August'], ['Eylül', 'September'], ['Ekim', 'October'], ['Kasım', 'November'], ['Aralık', 'December']];
const kalanYaz = ms => { const m = Math.max(0, Math.round(ms / 60000)), g = Math.floor(m / 1440), s = Math.floor(m % 1440 / 60); return g ? g + ' ' + T('gün', 'd') + ' ' + s + ' ' + T('sa', 'h') : s + ' ' + T('sa', 'h') + ' ' + (m % 60) + ' ' + T('dk', 'min'); };
const ayKalan = () => { const d = new Date(), y = new Date(d.getFullYear(), d.getMonth() + 1, 1); return y - d; };
const yilKalan = () => { const d = new Date(), y = new Date(d.getFullYear() + 1, 0, 1); return y - d; };
const TEM_GOSTER = () => { try { return Object.values(ST.his || {}).some(v => v > 0); } catch (e) { return false; } };
const gunKalan = () => { const d = new Date(), y = new Date(d); y.setHours(24, 0, 0, 0); return y - d; };

/* ---- ayın meydan okuması ---- */
const AYH = {
  kesif: { e: '🔭', ad: ['yeni sistem keşfet', 'new systems discovered'], f: () => sayK('s'), n: [15, 30, 50] },
  gez: { e: '🪐', ad: ['gezegen keşfet', 'planets discovered'], f: () => sayK('p'), n: [20, 40, 70] },
  korsan: { e: '☠', ad: ['korsan yen', 'pirates defeated'], f: () => ST.korsan || 0, n: [10, 20, 35] },
  gorev: { e: '📋', ad: ['görev tamamla', 'missions completed'], f: () => ST.gorev || 0, n: [8, 15, 25] },
  kontrat: { e: '📜', ad: ['şirket kontratı bitir', 'company contracts completed'], f: () => ST.kontrat || 0, n: [1, 2, 3] },
  kus: { e: '🏴‍☠️', ad: ['korsan üssü yık', 'pirate bases destroyed'], f: () => ST.kusSay || 0, n: [1, 1, 2] },
  yaris: { e: '🏁', ad: ['yarış bitir', 'races finished'], f: () => ST.yaris || 0, n: [2, 4, 6] },
  ticaret: { e: '💹', ad: ['kredi ticaretten kazan', 'credits earned by trading'], f: () => (ST.gk && ST.gk.ticaret) || 0, n: [15000, 40000, 90000] },
  alb: { e: '🦋', ad: ['yeni tür albüme ekle', 'new species for the album'], f: () => (Array.isArray(ST.alb) ? ST.alb.length : 0), n: [2, 3, 4] },
  uret: { e: '⚒', ad: ['kez üret ya da işle', 'crafts or refines'], f: () => (ST.uret || 0) + (ST.isle || 0), n: [3, 6, 10] },
};
function ayYenile() {
  const id = SEZ_ID(), A = ST.am; if (A && A.id === id && Array.isArray(A.L) && A.L.every(x => AYH[x.k])) return A;
  const lv = gunSv(), r = rng(h32(+id.slice(0, 4), +id.slice(5), 8181)), aday = Object.keys(AYH).filter(k => lv > 0 || (k !== 'kus' && k !== 'kontrat')), sec = [];
  while (sec.length < 5 && aday.length) sec.push(aday.splice((r() * aday.length) | 0, 1)[0]);
  if (ST.alb && ST.alb.length >= 12) { const i = sec.indexOf('alb'); if (i >= 0) sec[i] = aday.find(k => k !== 'alb') || 'gorev'; }
  return (ST.am = { id, L: sec.map(k => ({ k, n: AYH[k].n[lv], b: AYH[k].f(), ok: 0 })), tam: 0 });
}
const ayIl = x => Math.max(0, Math.min(x.n, AYH[x.k] ? AYH[x.k].f() - x.b : 0));
function ayKontrol() {
  const A = ayYenile(), lv = gunSv();
  for (const x of A.L) if (!x.ok && ayIl(x) >= x.n) { x.ok = 1; const od = 3000 * (lv + 1); kazan(od, 'diger'); sezXp(150); SES.galaksi(); duyur('🗓 ' + T('Ayın meydan okuması: ', 'Monthly challenge: ') + AYH[x.k].e + ' ' + SAYI(x.n) + ' ' + L(AYH[x.k].ad) + ' ✓', 'galaksi', `+${SAYI(od)} 💰 · +150 ${T('sezon puanı', 'season XP')} · ${A.L.filter(y => y.ok).length}/5`); }
  if (!A.tam && A.L.every(x => x.ok)) { A.tam = 1; const od = 20000 * (lv + 1); kazan(od, 'diger'); bilimEkle(30); if (!KOZM.unvan.includes('ayin')) KOZM.unvan.push('ayin'); defter('🗓 Ayın meydan okumasının beş hedefini de bitirdim.', '🗓 I completed all five goals of the monthly challenge.'); setTimeout(() => { duyur('🏆 ' + T('Ayın meydan okuması tamam!', 'Monthly challenge complete!'), 'galaksi', `+${SAYI(od)} 💰 · 🔬 +30 · 🏷 ${L(UNVAN.ayin)} · 🎖 ${T('ayın rozeti', 'badge of the month')}`); SES.galaksi(); }, 1500); }
}

/* ---- yıllık rozetler: her ay sezon yolunu ya da ayın meydan okumasını bitirince o ayın rozeti ---- */
const rozL = () => Array.isArray(ST.roz) ? ST.roz : (ST.roz = []);
function rozKontrol() {
  const id = SEZ_ID(), R = rozL(); if (R.includes(id)) return;
  const sezTam = SEZ.id === id && sezSv() >= SEZ_ODUL.length, ayTam = ST.am && ST.am.id === id && ST.am.tam; if (!sezTam && !ayTam) return;
  R.push(id); const y = id.slice(0, 4), n = R.filter(x => x.startsWith(y)).length, ay = +id.slice(5) - 1;
  setTimeout(() => { duyur('🎖 ' + T(`${L(AY_AD[ay])} rozeti kazanıldı!`, `${L(AY_AD[ay])} badge earned!`), 'galaksi', T(`${y} koleksiyonu: ${n}/12`, `${y} collection: ${n}/12`)); SES.galaksi(); }, 2500);
  const Y = ST.rozY = ST.rozY && typeof ST.rozY === 'object' ? ST.rozY : {}, o = Y[y] = Y[y] || [];
  const ver = (k, fn) => { if (o.includes(k)) return; o.push(k); fn(); };
  if (n >= 3) ver(3, () => { kazan(10000, 'diger'); setTimeout(() => duyur('🎖 ' + T('3 rozet: yıl ödülü', '3 badges: yearly reward'), 'galaksi', '+' + SAYI(10000) + ' 💰'), 5000); });
  if (n >= 6) ver(6, () => { kazan(25000, 'diger'); if (!KOZM.iz.includes('yil')) KOZM.iz.push('yil'); setTimeout(() => duyur('🎖 ' + T('6 rozet: yıl ödülü', '6 badges: yearly reward'), 'galaksi', `+${SAYI(25000)} 💰 · 🔥 ${L(IZAD.yil)}`), 5000); });
  if (n >= 12) ver(12, () => { kazan(100000, 'diger'); if (!KOZM.unvan.includes('yilin')) KOZM.unvan.push('yilin'); defter(`🎖 ${y} yılının bütün rozetlerini topladım: Yılın pilotu!`, `🎖 I collected every badge of ${y}: Pilot of the year!`); setTimeout(() => duyur('👑 ' + T('Yılın pilotu!', 'Pilot of the year!'), 'galaksi', `+${SAYI(100000)} 💰 · 🏷 ${L(UNVAN.yilin)}`), 5000); });
  kaydet();
}

/* ---- yıl karnesi: yılın başındaki değerlere göre bu yılın özeti ---- */
const yilDeger = () => ({ s: sayK('s'), p: sayK('p'), kz: Math.round(ST.kazanc || 0), go: ST.gorev || 0, ko: ST.korsan || 0, kn: ST.kontrat || 0, ku: ST.kusSay || 0, ya: ST.yaris || 0, al: Array.isArray(ST.alb) ? ST.alb.length : 0 });
function yilYenile() {
  const y = new Date().getFullYear(); if (ST.yil && ST.yil.y === y && ST.yil.b) return ST.yil;
  if (ST.yil && ST.yil.y && ST.yil.y < y) { const ar = ST.yilA = ST.yilA && typeof ST.yilA === 'object' ? ST.yilA : {}, s = yilOzet(); ar[ST.yil.y] = s; }
  const b = y <= 2026 ? Object.fromEntries(Object.keys(yilDeger()).map(k => [k, 0])) : yilDeger();   // oyun 2026’da doğdu: ilk yıl baştan sayılır
  return (ST.yil = { y, b, seri: 0 });
}
function yilOzet() { const Y = ST.yil || yilYenile(), D = yilDeger(), o = {}; for (const k in D) o[k] = Math.max(0, D[k] - ((Y.b && Y.b[k]) || 0)); o.seri = Math.max(Y.seri || 0, GUN.seri || 0); o.roz = rozL().filter(x => x.startsWith(String(Y.y))).length; o.y = Y.y; return o; }
function karneCiz() {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d'), O = yilOzet(), u = pilotUn();
  const g = x.createLinearGradient(0, 0, 1200, 630); g.addColorStop(0, '#0B1030'); g.addColorStop(0.6, '#1A1446'); g.addColorStop(1, '#3A1840'); x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
  const r = rng(h32(O.y, 7, 77)); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${(0.2 + r() * 0.7).toFixed(2)})`; x.beginPath(); x.arc(r() * 1200, r() * 630, r() * 1.6 + 0.3, 0, TAU); x.fill(); }
  x.fillStyle = '#FFE3A6'; x.font = '900 54px Nunito, system-ui, sans-serif'; x.fillText(T(`Kozmos ${O.y} karnem`, `My Kozmos ${O.y}`), 60, 100);
  x.fillStyle = '#BFD7FF'; x.font = '800 28px Nunito, system-ui, sans-serif'; x.fillText(`${pilotAd()} · ${u.e} ${u.ad}`, 60, 146);
  if (avKod()) avatarCiz(x, 1088, 110, 70, avKod());
  const K = [['🔭', T('Keşfedilen sistem', 'Systems discovered'), O.s], ['🪐', T('Keşfedilen gezegen', 'Planets discovered'), O.p], ['💰', T('Toplam kazanç', 'Total earnings'), O.kz], ['📋', T('Tamamlanan görev', 'Missions completed'), O.go], ['☠', T('Yenilen korsan', 'Pirates defeated'), O.ko], ['📜', T('Şirket kontratı', 'Company contracts'), O.kn], ['🏴‍☠️', T('Yıkılan korsan üssü', 'Pirate bases razed'), O.ku], ['🏁', T('Bitirilen yarış', 'Races finished'), O.ya], ['🔥', T('En uzun seri', 'Longest streak'), O.seri + ' ' + T('gün', 'days')], ['🎖', T('Aylık rozet', 'Monthly badges'), O.roz + '/12']];
  K.forEach(([e, ad, v], i) => { const cx = 60 + (i % 2) * 560, cy = 200 + Math.floor(i / 2) * 78; x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect ? x.roundRect(cx, cy, 520, 64, 16) : x.rect(cx, cy, 520, 64); x.fill(); x.font = '34px system-ui'; x.fillStyle = '#fff'; x.fillText(e, cx + 16, cy + 44); x.font = '800 22px Nunito, system-ui, sans-serif'; x.fillStyle = '#BFD7FF'; x.fillText(ad, cx + 70, cy + 40); x.font = '900 30px Nunito, system-ui, sans-serif'; x.fillStyle = '#FFE3A6'; x.textAlign = 'right'; x.fillText(typeof v === 'number' ? SAYI(v) : v, cx + 500, cy + 43); x.textAlign = 'left'; });
  x.font = '800 20px Nunito, system-ui, sans-serif'; x.fillStyle = 'rgba(191,215,255,.8)'; x.fillText('erdevelop.com/kozmos', 60, 604);
  const R = rozL().filter(z => z.startsWith(String(O.y))).map(z => +z.slice(5)); for (let m = 1; m <= 12; m++) { const bx = 1140 - (12 - m) * 34, by = 596; x.beginPath(); x.arc(bx, by, 13, 0, TAU); x.fillStyle = R.includes(m) ? '#FFC857' : 'rgba(255,255,255,.12)'; x.fill(); }
  return c;
}
let karneC = null;
function karneAc() {
  karneC = karneCiz(); let el = $('karneP');
  if (!el) { el = document.createElement('div'); el.className = 'perde'; el.id = 'karneP'; el.innerHTML = `<div class="kart genis"><h2 style="margin:0 0 8px;font-size:20px;font-weight:900">🎓 ${T('Yıl karnem', 'My year')}</h2><img id="karneImg" alt="" style="width:100%;border-radius:12px;display:block"><div class="dg" style="gap:8px;margin:10px 0 0;flex-wrap:wrap"><button class="kb al" id="karneIndir" type="button">⬇ ${T('İndir', 'Download')}</button><button class="kb al" id="karnePay" type="button">📤 ${T('Paylaş', 'Share')}</button></div><button class="ana" id="karneKapat" type="button">✓ ${T('Kapat', 'Close')}</button></div>`; document.body.appendChild(el);
    $('karneKapat').onclick = () => { el.hidden = true; SES.tik(); };
    $('karneIndir').onclick = () => { const a = document.createElement('a'); a.download = `kozmos-${new Date().getFullYear()}.png`; a.href = karneC.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); };
    $('karnePay').onclick = () => karneC.toBlob(b => { try { const f = new File([b], 'kozmos-karne.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Kozmos', text: T('Kozmos yıl karnem', 'My Kozmos year') }).catch(() => { }); else $('karneIndir').click(); } catch (e) { $('karneIndir').click(); } }); }
  $('karneImg').src = karneC.toDataURL('image/png'); el.hidden = false; ST.karne = (ST.karne || 0) + 1; SES.tik();
}

/* ---- haftalık giriş takvimi ---- */
const GIR = [[500, 0], [800, 0], [1000, 5], [1500, 0], [2000, 10], [3000, 0], [6000, 20]];
function girisDurum() { const hk = haftaK(Date.now()), G = ST.giris && typeof ST.giris === 'object' && ST.giris.hf === hk ? ST.giris : { hf: hk, n: 0, son: '' }; return G; }
function girisAl() {
  const G = girisDurum(), bugun = gunAnah(); if (G.son === bugun || G.n >= 7) return null; G.n++; G.son = bugun; ST.giris = G;
  const k = gunSv() + 1, [kr, bl] = GIR[G.n - 1], od = kr * k; kazan(od, 'diger'); if (bl) bilimEkle(bl); if (G.n === 7) { yakit = tank(); sezXp(200); } else sezXp(30); kaydet();
  return { n: G.n, od, bl };
}
function girisHtml(G) { const k = gunSv() + 1; return `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:6px 0">${GIR.map(([kr, bl], i) => { const al = i < G.n, bugun = i === G.n - 1 && G.son === gunAnah(); return `<div style="text-align:center;padding:6px 2px;border-radius:10px;border:1px solid ${bugun ? 'var(--altin)' : 'var(--line)'};background:${al ? 'rgba(155,224,122,.14)' : 'rgba(255,255,255,.04)'};font-size:11px;font-weight:800"><div style="opacity:.7">${i + 1}</div><div style="font-size:${i === 6 ? 20 : 16}px">${al ? '✅' : i === 6 ? '🎁' : '💰'}</div><div>${SAYI(kr * k)}</div>${bl ? `<div>🔬${bl}</div>` : ''}</div>`; }).join('')}</div>`; }
function girisKontrol() {
  if (!oyunda || diyalogAcik || limanP || istnAcik || HM.acik || (sayK('s') < 3 && !REH.bitti)) return; const G = girisDurum(); if (G.son === gunAnah() || G.n >= 7) return;
  const s = girisAl(); if (!s) return; const bas = T('📅 Günlük giriş ödülü', '📅 Daily login reward');
  const m = T(`Bu haftanın <b>${s.n}. günü</b>: +${SAYI(s.od)} 💰${s.bl ? ' · 🔬 +' + s.bl : ''}${s.n === 7 ? ' · ⛽ ' + T('depo dolu', 'tank filled') : ''}. Her gün gir, 7. gün büyük ödül. Takvim her pazartesi yenilenir.`, `Day <b>${s.n}</b> of this week: +${SAYI(s.od)} 💰${s.bl ? ' · 🔬 +' + s.bl : ''}${s.n === 7 ? ' · ⛽ tank filled' : ''}. Log in every day for the big reward on day 7. Resets every Monday.`) + girisHtml(girisDurum());
  SES.koloni(); diyalogSec([[bas, bas], [m, m]], [[T('👍 Harika', '👍 Great'), '', () => { }], [T('📅 Etkinlik takvimini aç', '📅 Open the event calendar'), T('Bugün, bu hafta, bu ay ve bu yıl', 'Today, this week, this month, this year'), () => takvimAc()]]);
}

/* ---- etkinlik takvimi penceresi ---- */
function takvimPerde() { let el = $('takvimP'); if (el) return el; el = document.createElement('div'); el.className = 'perde'; el.id = 'takvimP'; el.hidden = true; el.innerHTML = '<div class="kart genis"><div id="takvimIc"></div><button class="ana" id="takvimKapat" type="button">✓ ' + T('Kapat', 'Close') + '</button></div>'; document.body.appendChild(el); el.addEventListener('click', takvimTik); return el; }
function takvimAc() { $('menu').hidden = true; takvimPerde().hidden = false; takvimYaz(); SES.tik(); }
function takvimYaz() {
  if (oyunda) { try { gunYenile(); } catch (e) { } } const A = ayYenile(), lv = gunSv(), d = new Date();
  const bas = (e, ad, kal) => `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:14px 0 4px"><b style="font-size:16px">${e} ${ad}</b><span class="alt" style="font-size:12px">⏳ ${kal}</span></div>`;
  const bar = (il, n) => `<div style="height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;margin:3px 0 0"><div style="height:100%;width:${Math.min(100, Math.round(100 * il / n))}%;background:linear-gradient(90deg,#7FE3FF,#9BE07A)"></div></div>`;
  const sat = (e, t2, il, n, ok) => `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-weight:800;font-size:13.5px"><span>${ok ? '✅' : e} ${t2}</span><span class="alt">${SAYI(il)}/${SAYI(n)}</span></div>${bar(il, n)}</div>`;
  let h = `<h2 style="margin:0 0 2px;font-size:21px;font-weight:900">📅 ${T('Etkinlik takvimi', 'Event calendar')}</h2><div class="alt">${d.toLocaleDateString(EN() ? 'en-GB' : 'tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>`;
  /* bugün */
  const tk = TAKVIM[gunOlay()]; h += bas('☀', T('Bugün', 'Today'), kalanYaz(gunKalan()));
  if (tk) h += `<div class="satir"><div>${tk.e} <b>${L(tk.ad)}</b><small>${L(tk.ne)}</small></div></div>`;
  h += GUN.L.map(x => GUNH[x.k] ? sat(GUNH[x.k].e, SAYI(x.n) + ' ' + L(GUNH[x.k].ad), gunIl(x), x.n, x.ok) : '').join('') + `<div class="alt" style="font-size:12px">🔥 ${T('Seri', 'Streak')}: ${GUN.seri} ${T('gün', 'days')} · ${T('her günlük görev', 'each daily goal')} +${SAYI(600 * (lv + 1))} 💰</div>`;
  /* bu hafta */
  const G = girisDurum(), P = haftaParkur(), en = ls.get('kozmos-yrb-' + P.id, 0); h += bas('🗓', T('Bu hafta', 'This week'), haftaKalan());
  h += `<div class="alt" style="font-size:12.5px;font-weight:800">📅 ${T('Giriş takvimi', 'Login calendar')}: ${G.n}/7</div>` + girisHtml(G);
  if (GUN.H && GUNH[GUN.H.k]) h += sat('🏆', T('Haftalık görev: ', 'Weekly goal: ') + SAYI(GUN.H.n) + ' ' + L(GUNH[GUN.H.k].ad), gunIl(GUN.H), GUN.H.n, GUN.H.ok);
  h += `<div class="satir"><div>🏁 <b>${T('Haftalık senaryo', 'Weekly scenario')}: ${L(SEN[P.mod].ad)}</b><small>${en ? '🏆 ' + yrSure(en) : T('henüz bitirmedin', 'not finished yet')} · 🎯 ${yrSure(P.par)}</small></div><div class="dg"><button class="kb al" type="button" data-tk="yaris">${T('Git', 'Go')}</button></div></div>`;
  { let ad = ''; try { ad = L(evTur(evHk()).ad); } catch (e) { } h += `<div class="satir"><div>🎉 <b>${T('Topluluk etkinliği', 'Community event')}${ad ? ': ' + ad : ''}</b><small>${T('Bütün pilotlarla ortak hedef; ayrıntısı menüde', 'A shared goal with every pilot; details in the menu')}</small></div><div class="dg"><button class="kb" type="button" data-tk="topluluk">${T('Aç', 'Open')}</button></div></div>`; }
  if (TEM_GOSTER()) h += `<div class="alt" style="font-size:12px">📈 ${T('Hisse temettüleri her pazartesi hesabına yatar.', 'Share dividends are paid every Monday.')}</div>`;
  /* bu ay */
  h += bas('🌙', L(AY_AD[d.getMonth()]) + ' · ' + T('bu ay', 'this month'), kalanYaz(ayKalan()));
  h += `<div class="alt" style="font-size:12.5px;font-weight:800;margin:4px 0 0">🗓 ${T('Ayın meydan okuması', 'Monthly challenge')} · ${A.L.filter(x => x.ok).length}/5 ${A.tam ? '✅' : ''}</div><div class="alt" style="font-size:12px">${T(`Her hedef +${SAYI(3000 * (lv + 1))} 💰, beşi birden +${SAYI(20000 * (lv + 1))} 💰, 🏷 Ayın pilotu ve ayın rozeti`, `Each goal +${SAYI(3000 * (lv + 1))} 💰, all five +${SAYI(20000 * (lv + 1))} 💰, 🏷 Pilot of the month and the month’s badge`)}</div>`;
  h += A.L.map(x => sat(AYH[x.k].e, SAYI(x.n) + ' ' + L(AYH[x.k].ad), ayIl(x), x.n, x.ok)).join('');
  h += `<div class="satir"><div>🏆 <b>${T('Sezon yolu', 'Season pass')}</b><small>${T('Seviye', 'Level')} ${sezSv()}/${SEZ_ODUL.length} · ${T('bitirince ayın rozeti', 'finish it for the month’s badge')}</small>${bar(sezSv(), SEZ_ODUL.length)}</div><div class="dg"><button class="kb" type="button" data-tk="sezon">${T('Aç', 'Open')}</button></div></div>`;
  /* bu yıl */
  const yil = d.getFullYear(), R = rozL().filter(x => x.startsWith(String(yil))).map(x => +x.slice(5)), M = mevsim(), MS = mevSonraki();
  h += bas('🌍', yil + ' · ' + T('bu yıl', 'this year'), kalanYaz(yilKalan()));
  h += `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:6px 0">${AY_AD.map((a, i) => `<div title="${L(a)}" style="text-align:center;padding:5px 2px;border-radius:10px;border:1px solid ${i === d.getMonth() ? 'var(--altin)' : 'var(--line)'};background:${R.includes(i + 1) ? 'rgba(255,200,87,.16)' : 'rgba(255,255,255,.04)'};font-size:11px;font-weight:800"><div style="font-size:17px">${R.includes(i + 1) ? '🎖' : i < d.getMonth() ? '·' : '○'}</div>${L(a).slice(0, 3)}</div>`).join('')}</div>`;
  h += `<div class="alt" style="font-size:12px">${T(`Aylık rozetler: ${R.length}/12 · 3 rozet +${SAYI(10000)} 💰 · 6 rozet +${SAYI(25000)} 💰 ve ✨ Yıl ışığı izi · 12 rozet +${SAYI(100000)} 💰 ve 🏷 Yılın pilotu`, `Monthly badges: ${R.length}/12 · 3 badges +${SAYI(10000)} 💰 · 6 badges +${SAYI(25000)} 💰 and the ✨ Year light trail · 12 badges +${SAYI(100000)} 💰 and 🏷 Pilot of the year`)}</div>`;
  h += M ? `<div class="satir"><div>${M.e} <b>${L(M.ad)}</b> · ${T('şimdi', 'now on')}<small>${L(M.ac)}</small></div></div>` : '';
  if (MS) h += `<div class="alt" style="font-size:12.5px;margin:4px 0">${T('Sıradaki mevsim etkinliği', 'Next seasonal event')}: ${MS[0].e} <b>${L(MS[0].ad)}</b> · ${MS[1]} ${T('gün sonra', 'days to go')}</div>`;
  h += `<div class="satir"><div>🎓 <b>${T('Yıl karnem', 'My year')}</b><small>${T('Bu yılki keşiflerin, kazancın, serin ve rozetlerin tek kartta; paylaşabilirsin.', 'Your discoveries, earnings, streak and badges this year on one card; you can share it.')}</small></div><div class="dg"><button class="kb al" type="button" data-tk="karne">${T('Göster', 'Show')}</button></div></div>`;
  $('takvimIc').innerHTML = h;
}
function takvimTik(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'takvimKapat') { $('takvimP').hidden = true; SES.tik(); return; }
  const k = b.dataset.tk; if (!k) return; $('takvimP').hidden = true;
  if (k === 'karne') karneAc();
  else if (k === 'sezon') $('sezCip').click();
  else if (k === 'topluluk') { $('menu').hidden = false; const mb = document.querySelector('[data-ms="top"]'); if (mb) mb.click(); const d = $('evDet'); if (d) { d.open = true; try { evYaz(); } catch (e) { } setTimeout(() => d.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); } }
  else if (k === 'yaris') { const P = haftaParkur(); wp = { x: P.x0, y: P.y0, k: '', ad: P.ad }; if (oyunda && mod === 'oto') oto = { x: P.x0, y: P.y0, dur: 250, ad: P.ad }; if (oyunda) duyur('🏁 ' + T('Rota: haftalık parkur', 'Route: weekly course'), 'kesif', mesafeYaz(Math.hypot(P.x0 - SH.x, P.y0 - SH.y))); }
}
$('takBtn').addEventListener('click', takvimAc);

/* ---- dönemsel denetim ---- */
setInterval(() => { if (!oyunda) return; try { yilYenile(); ayKontrol(); rozKontrol(); const Y = ST.yil; if (Y) Y.seri = Math.max(Y.seri || 0, GUN.seri || 0); girisKontrol(); const d = new Date(); if (d.getMonth() === 11 && d.getDate() >= 26 && ST.karneD !== d.getFullYear()) { ST.karneD = d.getFullYear(); duyur('🎓 ' + T('Yıl karnen hazır!', 'Your year card is ready!'), 'galaksi', T('Menü → Oyun → 📅 Etkinlik takvimi → Yıl karnem', 'Menu → Game → 📅 Event calendar → My year')); } } catch (e) { } }, 4000);
