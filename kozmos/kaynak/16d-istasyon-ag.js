/* ================= istasyon ağı: kurma düğmesi, harita, çevrimiçi istasyon pazarları ================= */
/* ---- görünür kurma düğmesi ---- */
function istKurBtn() {
  if (!oyunda || limanP || HM.acik || kapsul || istYan || kilitli0('istn') || !istKurIzin()) return '';
  if (Math.hypot(SH.vx, SH.vy) > 300 || benIstYakin()) return '';
  const L0 = istListe(); if (L0.length && L0.some(I => Math.hypot(I.x - SH.x, I.y - SH.y) < 3 * SEK)) return '';
  return `<button class="gpb" type="button" data-g="istkur">🏗 ${L0.length ? T('Yeni istasyon kur', 'Build another station') : T('İstasyon kur', 'Build a station')}</button>`;
}
const kilitli0 = k => !acikMi(k);
function istKurSor() {
  const tamam = kredi >= ISTN_F && Object.entries(ISTN_MAL).every(([m, n]) => (KARGO[m] || 0) >= n), bas = T('🏗 İstasyon kur', '🏗 Build a station');
  const gerek = `${SAYI(ISTN_F)} 💰 (${T('sende', 'you have')} ${SAYI(kredi)}) · ${Object.entries(ISTN_MAL).map(([m, n]) => `${MAL[m].e} ${L(MAL[m].ad)} ${KARGO[m] || 0}/${n}`).join(' · ')}`;
  const ne = T('Kendi istasyonunda yakıt ve onarım bedava. Modül kurarak büyütürsün: depo, hangar, maden dronları, rafineri, sera, fabrika, laboratuvar, güneş panelleri, reaktör, savunma, ticaret iskelesi, yaşam alanı ve diğer pilotlara açık pazar. Sen yokken de üretir. 3. seviyede ikinci, 5. seviyede üçüncü istasyonu kurabilir, aralarında mekik hattı açabilirsin.', 'Fuel and repairs are free at your own station. Grow it with modules: storage, hangar, mining drones, refinery, greenhouse, factory, laboratory, solar panels, reactor, defence, trade pier, habitat and a market open to other pilots. It produces while you are away. At level 3 you can build a second station, at level 5 a third, and run shuttle lines between them.');
  if (!tamam) { const m = ne + '<br><br><b>' + T('Gerekenler', 'You need') + ':</b> ' + gerek + '<br><br>' + T('Metal ve elektroniği limanlardaki 🛒 Pazar’dan alabilirsin.', 'Buy metal and electronics in a port’s 🛒 Market.'); diyalog([[bas, bas], [m, m]]); return; }
  const m = ne + '<br><br>' + gerek;
  diyalogSec([[bas, bas], [m, m]], [[T('🏗 Buraya kur', '🏗 Build here'), T('Gemimin hemen önüne', 'Right in front of my ship'), () => istnKur(SH.x + Math.cos(SH.a) * 700, SH.y + Math.sin(SH.a) * 700)], [T('Vazgeç', 'Cancel'), T('Başka bir yer seçeceğim', 'I’ll pick another spot'), () => { }]]);
}

/* ---- haritada istasyon ağı ve diğer pilotların istasyonları ---- */
function istAgHarita(c, M2S) {
  c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,227,166,.45)'; c.lineWidth = 1.5;
  for (const I of istListe()) { if (!I.mek) continue; const H0 = istBul(I.mek.to); if (!H0) continue; const [X1, Y1] = M2S(I.x, I.y), [X2, Y2] = M2S(H0.x, H0.y); c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X2, Y2); c.stroke(); }
  c.setLineDash([]); c.font = '800 11px Nunito, system-ui, sans-serif'; c.textAlign = 'center';
  for (const O of OIST) { const [X, Y] = M2S(O.x, O.y); if (X < -30 || X > W + 30 || Y < -30 || Y > H + 30) continue; c.fillStyle = '#FFB27A'; c.fillText('🏪 ' + String(O.ad || '').slice(0, 24), X, Y + 4); c.fillStyle = 'rgba(255,178,122,.75)'; c.fillText(String(O.n || '').slice(0, 20), X, Y + 17); }
}

/* ---- çevrimiçi: istasyon pazarı ---- */
const OIST = []; let oistT = 0, istYayT = 0, istTahT = 0, istoC = null;
const pzSinir = (m, y) => y === 's' ? [0.5, 3] : [0.3, 1.5];
const istPazarI = () => istListe().find(I => I.mod.pazar > 0) || null;
function istYayin(zorla) {
  const I = istPazarI(); if (!I || AG.durum() !== 'acik') return; if (!zorla && Date.now() - istYayT < 60000) return; istYayT = Date.now();
  const s = {}, b = {}, bos = istDepoKap(I) - istDepoDolu(I);
  for (const m in I.pz) { if (!MAL[m]) continue; const o = I.pz[m]; if (o.s > 0 && (I.depo[m] || 0) > 0) s[m] = { f: Math.max(1, Math.round(MAL[m].f * o.s)), n: Math.min(9999, I.depo[m]) }; if (o.a > 0) { const f = Math.max(1, Math.round(MAL[m].f * o.a)), n = Math.min(999, Math.floor(I.butce / f), bos); if (n > 0) b[m] = { f, n }; } }
  AG.istYaz({ n: pilotAd(), ad: I.ad.slice(0, 24), x: Math.round(I.x), y: Math.round(I.y), sv: I.sv, av: avKod(), s, b });
}
async function istPazarTahsil() {
  const I = istPazarI(); if (!I || AG.durum() !== 'acik') return; istTahT = Date.now(); const L0 = await AG.istTOku(); if (!L0 || !L0.length) return;
  let gel = 0, ode = 0, say = 0; const log = I.plog = Array.isArray(I.plog) ? I.plog : [];
  for (const r of L0) {
    if (!MAL[r.m] || !(r.a > 0) || !(r.f > 0)) continue; const top = Math.round(r.a * r.f);
    if (r.y === 'al') { const n = Math.min(r.a, I.depo[r.m] || 0); if (n > 0) istAl(I, r.m, n); const t2 = Math.round(n * r.f); I.kasa += t2; gel += t2; }
    else { const n = Math.min(r.a, Math.floor(I.butce / r.f)); if (n > 0) { I.butce -= Math.round(n * r.f); istEkle(I, r.m, n); ode += Math.round(n * r.f); } }
    say++; log.unshift({ t: r.t || Date.now(), y: r.y, n: String(r.n || '?').slice(0, 20), m: r.m, a: r.a, f: top }); void top;
  }
  if (log.length > 15) log.length = 15; ST.istPz = (ST.istPz || 0) + say;
  if (say) { duyur('🏪 ' + T(`İstasyon pazarında ${say} işlem`, `${say} trades at your station market`), 'koloni', `${gel ? '+' + SAYI(gel) + ' 💰 ' + T('kasaya', 'to the till') : ''}${gel && ode ? ' · ' : ''}${ode ? '−' + SAYI(ode) + ' 💰 ' + T('bütçeden', 'from budget') : ''}`); SES.koloni(); kaydet(); istYayin(true); if (istnAcik) istnYaz(); }
}
function istPazarHtml(I) {
  if (!I.mod.pazar) return `<div class="alt">${T('Önce 🧩 Modüller sekmesinden 🏪 İstasyon pazarı kur. Çevrimiçi pilotlar istasyonuna yanaşıp senin belirlediğin fiyatlarla mal alıp satar; sen yokken de.', 'First build a 🏪 Station market in the 🧩 Modules tab. Online pilots dock and trade at your prices, even while you are away.')}</div>`;
  if (istPazarI() !== I) return `<div class="alt">${T('Pazarın diğer istasyonunda açık: ', 'Your market is open at your other station: ') + esc(istPazarI().ad)}</div>`;
  const on = AG.durum() === 'acik';
  let h = `<div class="alt" style="margin:0 0 6px">${on ? '🟢 ' + T('Çevrimiçi: pazarın diğer pilotlara görünüyor.', 'Online: your market is visible to other pilots.') : '⚪ ' + T('Çevrimdışısın: bağlanınca pazarın yayınlanır.', 'Offline: your market goes live when you connect.')} ${T('Satışlar depodan çıkar, para kasaya girer. Alımlar bütçeden ödenir, mallar depoya girer.', 'Sales come out of storage and pay into the till. Purchases are paid from the budget and go into storage.')}</div>`;
  h += `<div class="satir"><div>💼 <b>${T('Alım bütçesi', 'Purchase budget')}: ${SAYI(Math.round(I.butce))} 💰</b><small>${T('Diğer pilotlardan mal alırken buradan ödenir.', 'Used to pay pilots who sell to you.')}</small></div><div class="dg" style="flex-wrap:wrap;gap:4px"><button class="kb al" type="button" data-ibt="1000" ${kredi < 1000 ? 'disabled' : ''}>+1.000</button><button class="kb al" type="button" data-ibt="10000" ${kredi < 10000 ? 'disabled' : ''}>+10.000</button><button class="kb" type="button" data-ibt="-1" ${I.butce > 0 ? '' : 'disabled'}>${T('Geri al', 'Withdraw')}</button></div></div>`;
  const mal = [...new Set([...Object.keys(I.depo), ...Object.keys(I.pz), 'cevher', 'metal', 'gaz', 'su', 'gida', 'elek', 'ilac', 'alasim'])].filter(m => MAL[m]);
  h += mal.map(m => { const o = I.pz[m] || {}, fs = Math.round(MAL[m].f * (o.s || 1.2)), fa = Math.round(MAL[m].f * (o.a || 0.8)); return `<div class="satir"><div>${MAL[m].e} <b>${L(MAL[m].ad)}</b> <span class="lv">${T('depo', 'stock')} ${I.depo[m] || 0}</span><small>${T('Liste fiyatı', 'List price')} ${SAYI(MAL[m].f)} 💰</small><div class="dg" style="gap:4px;margin:4px 0 0;flex-wrap:wrap;justify-content:flex-start"><button class="kb ${o.s ? 'al' : ''}" type="button" data-ipz="${m}:s">${o.s ? '✓ ' : ''}${T('Sat', 'Sell')} ${SAYI(fs)}</button>${o.s ? `<button class="kb" type="button" data-ipz="${m}:s-" style="padding:3px 8px">−</button><button class="kb" type="button" data-ipz="${m}:s+" style="padding:3px 8px">+</button>` : ''}<button class="kb ${o.a ? 'al' : ''}" type="button" data-ipz="${m}:a">${o.a ? '✓ ' : ''}${T('Al', 'Buy')} ${SAYI(fa)}</button>${o.a ? `<button class="kb" type="button" data-ipz="${m}:a-" style="padding:3px 8px">−</button><button class="kb" type="button" data-ipz="${m}:a+" style="padding:3px 8px">+</button>` : ''}</div></div></div>`; }).join('');
  const log = Array.isArray(I.plog) ? I.plog : [];
  h += `<div class="alt" style="margin:10px 0 2px;font-weight:900;color:var(--ink)">🧾 ${T('Son işlemler', 'Recent trades')}</div>` + (log.length ? log.slice(0, 8).map(r => `<div class="alt" style="font-size:12px">${r.y === 'al' ? '💰' : '🛒'} ${esc(r.n)} · ${MAL[r.m] ? MAL[r.m].e : ''} ${r.a} · ${SAYI(r.f)} 💰</div>`).join('') : `<div class="alt" style="font-size:12px">${T('Henüz kimse uğramadı.', 'Nobody has visited yet.')}</div>`);
  return h;
}
function istPazarTik(b, I) {
  if (b.dataset.ibt) { const v = +b.dataset.ibt; if (v > 0 && kredi >= v) { kredi -= v; I.butce += v; } else if (v < 0) { kredi += Math.round(I.butce); I.butce = 0; } SES.tik(); istYayin(true); return true; }
  if (b.dataset.ipz) { const [m, k] = b.dataset.ipz.split(':'), o = I.pz[m] = I.pz[m] || {}, y = k[0], [mn, mx] = pzSinir(m, y);
    if (k.length === 1) o[y] = o[y] ? 0 : (y === 's' ? 1.2 : 0.8); else o[y] = Math.round(Math.max(mn, Math.min(mx, (o[y] || 1) + (k[1] === '+' ? 0.1 : -0.1))) * 10) / 10;
    if (!o.s && !o.a) delete I.pz[m]; SES.tik(); istYayin(true); return true; }
  return false;
}
/* diğer pilotların istasyonları */
async function oistYukle() { if (AG.durum() !== 'acik') return; oistT = Date.now(); const L0 = await AG.istOku(); if (!L0) return; OIST.length = 0; for (const o of L0) if (o.id !== AG.uid() && Number.isFinite(o.x) && Number.isFinite(o.y) && Date.now() - (o.t || 0) < 14 * 864e5) OIST.push(o); }
const oistYakin = () => OIST.find(O => Math.hypot(O.x - SH.x, O.y - SH.y) < 700) || null;
function oistBtn() { if (!oyunda || limanP || HM.acik || istYan) return ''; const O = oistYakin(); return O ? `<button class="gpb y" type="button" data-g="isto">🏪 ${esc(String(O.n || '?').slice(0, 16))}: ${T('istasyon pazarı', 'station market')}</button>` : ''; }
function oistCiz(t) {
  for (const O of OIST) {
    const [X, Y] = W2S(O.x, O.y), R = Math.max(10, (150 + (O.sv || 1) * 20) * cam.z); if (X < -R * 2 || X > W + R * 2 || Y < -R * 2 || Y > H + R * 2) continue;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 0.02); ctx.strokeStyle = '#E8B48C'; ctx.lineWidth = Math.max(2, R * 0.08); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#9AA6BC'; ctx.lineWidth = Math.max(1, R * 0.035); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
    ctx.fillStyle = '#FF9F5A'; for (let i = 0; i < Math.min(6, 2 + (O.sv || 1)); i++) { const a = i * TAU / 6 + 0.5; ctx.fillRect(Math.cos(a) * R - R * 0.1, Math.sin(a) * R - R * 0.07, R * 0.2, R * 0.14); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.34); g.addColorStop(0, '#FFF1E0'); g.addColorStop(1, '#7A5A3A'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, TAU); ctx.fill(); ctx.restore();
    ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFB27A'; ctx.fillText('🏪 ' + String(O.ad || '').slice(0, 24), X, Y - R - 22); ctx.font = '800 11px Nunito, system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,210,170,.85)'; ctx.fillText(String(O.n || '').slice(0, 20) + ' · ' + T('Sv ', 'Lv ') + (O.sv || 1), X, Y - R - 8);
  }
}
function istoPerde() { let el = $('istoP'); if (el) return el; el = document.createElement('div'); el.className = 'perde'; el.id = 'istoP'; el.hidden = true; el.innerHTML = '<div class="kart genis"><div id="istoIc"></div><button class="ana" id="istoKapat" type="button">🚀 ' + T('Ayrıl', 'Undock') + '</button></div>'; document.body.appendChild(el); el.addEventListener('click', istoTik); return el; }
function istoAc() { const O = oistYakin(); if (!O) return; istoC = O; SH.vx = SH.vy = 0; oto = null; istoPerde().hidden = false; istoYaz(); SES.koloni(); ST.istoZ = (ST.istoZ || 0) + 1; }
function istoYaz() {
  const O = istoC; if (!O) return; const s = O.s && typeof O.s === 'object' ? O.s : {}, b = O.b && typeof O.b === 'object' ? O.b : {}, bos = kapasite() - kargoDolu();
  let h = `<h2 style="margin:0 0 2px;font-size:21px;font-weight:900">${avImg(O.av, 28)}🏪 ${esc(String(O.ad || '').slice(0, 24))}</h2><div class="alt" style="margin:0 0 8px">${T('Sahibi', 'Owner')}: <b>${esc(String(O.n || '?').slice(0, 20))}</b> · ${T('Sv ', 'Lv ')}${O.sv || 1} · 💰 ${SAYI(kredi)} · 📦 ${kargoDolu()}/${kapasite()}</div>`;
  const ks = Object.keys(s).filter(m => MAL[m] && s[m].n > 0), kb = Object.keys(b).filter(m => MAL[m] && b[m].n > 0);
  h += `<div class="alt" style="font-weight:900;color:var(--ink);margin:4px 0">🛒 ${T('Satılanlar', 'For sale')}</div>` + (ks.length ? ks.map(m => { const o = s[m], mx = Math.min(o.n, bos, Math.floor(kredi / o.f)); return `<div class="satir"><div>${MAL[m].e} <b>${L(MAL[m].ad)}</b><small>${SAYI(o.f)} 💰 · ${T('stok', 'stock')} ${o.n} · ${T('liste', 'list')} ${SAYI(MAL[m].f)}</small></div><div class="dg"><button class="kb al" type="button" data-oal="${m}:1" ${mx < 1 ? 'disabled' : ''}>${T('Al', 'Buy')} 1</button><button class="kb al" type="button" data-oal="${m}:${mx}" ${mx < 2 ? 'disabled' : ''}>${T('Al', 'Buy')} ${Math.max(0, mx)}</button></div></div>`; }).join('') : `<div class="alt" style="font-size:12px">${T('Şu an satışta bir şey yok.', 'Nothing for sale right now.')}</div>`);
  h += `<div class="alt" style="font-weight:900;color:var(--ink);margin:10px 0 4px">💰 ${T('Alınanlar', 'Wanted')}</div>` + (kb.length ? kb.map(m => { const o = b[m], mx = Math.min(o.n, KARGO[m] || 0); return `<div class="satir"><div>${MAL[m].e} <b>${L(MAL[m].ad)}</b><small>${SAYI(o.f)} 💰 · ${T('en çok', 'up to')} ${o.n} · ${T('ambarında', 'in your hold')} ${KARGO[m] || 0}</small></div><div class="dg"><button class="kb al" type="button" data-osat="${m}:${mx}" ${mx < 1 ? 'disabled' : ''}>${T('Sat', 'Sell')} ${Math.max(0, mx)}</button></div></div>`; }).join('') : `<div class="alt" style="font-size:12px">${T('Şu an mal almıyor.', 'Not buying anything right now.')}</div>`);
  h += `<div class="alt" style="font-size:12px;margin:8px 0 0">${T('Fiyatları istasyonun sahibi belirler. Sahibi bir sonraki girişinde işlemleri görür.', 'The owner sets the prices. They see your trades next time they log in.')}</div>`;
  $('istoIc').innerHTML = h;
}
function istoTik(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const O = istoC;
  if (b.id === 'istoKapat') { $('istoP').hidden = true; istoC = null; SES.tik(); kaydet(); return; }
  if (!O) return;
  if (b.dataset.oal) { const [m, n0] = b.dataset.oal.split(':'), o = O.s && O.s[m]; if (!o) return; const n = Math.min(+n0, o.n, kapasite() - kargoDolu(), Math.floor(kredi / o.f)); if (n < 1) return; kredi -= n * o.f; KARGO[m] = (KARGO[m] || 0) + n; o.n -= n; AG.istTYaz(O.id, { m, a: n, f: o.f, y: 'al' }); ST.istoAl = (ST.istoAl || 0) + 1; duyur('🛒 ' + MAL[m].e + ' +' + n, 'koloni', `−${SAYI(n * o.f)} 💰`); SES.koloni(); }
  if (b.dataset.osat) { const [m, n0] = b.dataset.osat.split(':'), o = O.b && O.b[m]; if (!o) return; const n = Math.min(+n0, o.n, KARGO[m] || 0); if (n < 1) return; KARGO[m] -= n; if (!KARGO[m]) delete KARGO[m]; kazan(n * o.f, 'ticaret'); o.n -= n; AG.istTYaz(O.id, { m, a: n, f: o.f, y: 'sat' }); duyur('💰 ' + MAL[m].e + ' −' + n, 'koloni', `+${SAYI(n * o.f)} 💰`); SES.koloni(); }
  istoYaz(); kaydet();
}
/* dönemsel: yayın, tahsilat, diğer istasyonları yükleme */
setInterval(() => { if (!oyunda || AG.durum() !== 'acik') return; if (Date.now() - oistT > 120000) oistYukle(); if (istPazarI()) { istYayin(); if (Date.now() - istTahT > 180000) istPazarTahsil(); } }, 15000);
