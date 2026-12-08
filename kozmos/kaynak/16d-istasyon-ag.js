/* ================= istasyon ağı: kurma düğmesi, harita, çevrimiçi istasyon pazarları ================= */
/* ---- görünür kurma düğmesi ---- */
function istKurBtn() {
  if (!oyunda || limanP || HM.acik || kapsul || istYan || kilitli0('istn') || !istKurIzin()) return '';
  if (Math.hypot(SH.vx, SH.vy) > 300 || benIstYakin()) return '';
  const L0 = istListe(); if (L0.length && L0.some(I => Math.hypot(I.x - SH.x, I.y - SH.y) < 3 * SEK)) return '';
  return `<button class="gpb" type="button" data-g="istkur">🚧 ${L0.length ? T('Yeni istasyon kur', 'Build another station') : T('İstasyon kur', 'Build a station')}</button>`;
}
const kilitli0 = k => !acikMi(k);
function istKurSor() {
  const tamam = kredi >= ISTN_F && Object.entries(ISTN_MAL).every(([m, n]) => (KARGO[m] || 0) >= n), bas = T('🚧 İstasyon kur', '🚧 Build a station');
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
  for (const O of OIST) { const [X, Y] = M2S(O.x, O.y); if (X < -30 || X > W + 30 || Y < -30 || Y > H + 30) continue; c.fillStyle = '#FFB27A'; c.fillText('🏬 ' + String(O.ad || '').slice(0, 24), X, Y + 4); c.fillStyle = 'rgba(255,178,122,.75)'; c.fillText(String(O.n || '').slice(0, 20), X, Y + 17); }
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
  if (say) { duyur('🏬 ' + T(`İstasyon pazarında ${say} işlem`, `${say} trades at your station market`), 'koloni', `${gel ? '+' + SAYI(gel) + ' 💰 ' + T('kasaya', 'to the till') : ''}${gel && ode ? ' · ' : ''}${ode ? '−' + SAYI(ode) + ' 💰 ' + T('bütçeden', 'from budget') : ''}`); SES.koloni(); kaydet(); istYayin(true); if (istnAcik) istnYaz(); }
}
function istPazarHtml(I) {
  if (!I.mod.pazar) return `<div class="alt">${T('Önce 🔳 Modüller sekmesinden 🏬 İstasyon pazarı kur. Çevrimiçi pilotlar istasyonuna yanaşıp senin belirlediğin fiyatlarla mal alıp satar; sen yokken de.', 'First build a 🏬 Station market in the 🔳 Modules tab. Online pilots dock and trade at your prices, even while you are away.')}</div>`;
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
function oistBtn() { if (!oyunda || limanP || HM.acik || istYan) return ''; const O = oistYakin(); return O ? `<button class="gpb y" type="button" data-g="isto">🏬 ${esc(String(O.n || '?').slice(0, 16))}: ${T('istasyon pazarı', 'station market')}</button>` : ''; }
function oistCiz(t) {
  for (const O of OIST) {
    const [X, Y] = W2S(O.x, O.y), R = Math.max(10, (150 + (O.sv || 1) * 20) * cam.z); if (X < -R * 2 || X > W + R * 2 || Y < -R * 2 || Y > H + R * 2) continue;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 0.02); ctx.strokeStyle = '#E8B48C'; ctx.lineWidth = Math.max(2, R * 0.08); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#9AA6BC'; ctx.lineWidth = Math.max(1, R * 0.035); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
    ctx.fillStyle = '#FF9F5A'; for (let i = 0; i < Math.min(6, 2 + (O.sv || 1)); i++) { const a = i * TAU / 6 + 0.5; ctx.fillRect(Math.cos(a) * R - R * 0.1, Math.sin(a) * R - R * 0.07, R * 0.2, R * 0.14); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.34); g.addColorStop(0, '#FFF1E0'); g.addColorStop(1, '#7A5A3A'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, TAU); ctx.fill(); ctx.restore();
    ctx.font = '900 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFB27A'; ctx.fillText('🏬 ' + String(O.ad || '').slice(0, 24), X, Y - R - 22); ctx.font = '800 11px Nunito, system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,210,170,.85)'; ctx.fillText(String(O.n || '').slice(0, 20) + ' · ' + T('Sv ', 'Lv ') + (O.sv || 1), X, Y - R - 8);
  }
}
function istoPerde() { let el = $('istoP'); if (el) return el; el = document.createElement('div'); el.className = 'perde'; el.id = 'istoP'; el.hidden = true; el.innerHTML = '<div class="kart genis"><div id="istoIc"></div><button class="ana" id="istoKapat" type="button">🚀 ' + T('Ayrıl', 'Undock') + '</button></div>'; document.body.appendChild(el); el.addEventListener('click', istoTik); return el; }
function istoAc() { const O = oistYakin(); if (!O) return; istoC = O; SH.vx = SH.vy = 0; oto = null; istoPerde().hidden = false; istoYaz(); SES.koloni(); ST.istoZ = (ST.istoZ || 0) + 1; }
function istoYaz() {
  const O = istoC; if (!O) return; const s = O.s && typeof O.s === 'object' ? O.s : {}, b = O.b && typeof O.b === 'object' ? O.b : {}, bos = kapasite() - kargoDolu();
  let h = `<h2 style="margin:0 0 2px;font-size:21px;font-weight:900">${avImg(O.av, 28)}🏬 ${esc(String(O.ad || '').slice(0, 24))}</h2><div class="alt" style="margin:0 0 8px">${T('Sahibi', 'Owner')}: <b>${esc(String(O.n || '?').slice(0, 20))}</b> · ${T('Sv ', 'Lv ')}${O.sv || 1} · 💰 ${SAYI(kredi)} · 📦 ${kargoDolu()}/${kapasite()}</div>`;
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

/* ---- hediye kodu ve geliştirici modu ---- */
/* kodun kendisi kaynakta yok: yalnızca özeti (SHA-256) var. Hediye kodları Firebase’de kozmos/hk/<özet> altında durur; liste okunamaz, yalnızca kodu bilen kendi kaydını okur. */
const DEV_H = 'a0e1b614df870c17af2a8a1c0249135788beb58e25a0829c79b22851a87e5522';
const hkNorm = s => String(s || '').toUpperCase().replace(/\s+/g, '').slice(0, 32);
async function hkOzet(k) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kozmos|' + k)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const hkMsj = (m, renk) => { const el = $('hkMsj'); if (el) { el.textContent = m; el.style.color = renk || 'var(--mute)'; } };
const devModu = () => ls.get('kozmos-dev', false) === true;
function devAlanYaz() { const a = $('devAlan'); if (a) a.style.display = devModu() ? 'flex' : 'none'; }
async function hkKullan() {
  const k = hkNorm($('hkGir').value); if (k.length < 4) { hkMsj(T('Kodu yaz', 'Enter a code')); return; }
  let h; try { h = await hkOzet(k); } catch (e) { hkMsj(T('Bu tarayıcı kodu denetleyemiyor (güvenli bağlantı gerekli)', 'This browser cannot check codes (secure connection needed)'), '#FF9AA6'); return; }
  if (h === DEV_H) { ls.set('kozmos-dev', true); devAlanYaz(); $('hkGir').value = ''; hkMsj('🛠 ' + T('Geliştirici modu açık: ➕ Ekle ile istediğini ekleyebilirsin', 'Developer mode on: add anything with ➕ Add'), '#9BE07A'); SES.galaksi(); return; }
  const K = ST.hkK = Array.isArray(ST.hkK) ? ST.hkK : []; if (K.includes(h)) { hkMsj(T('Bu kodu zaten kullandın', 'You already used this code'), '#FFC857'); return; }
  if (AG.durum() !== 'acik') { hkMsj(T('Hediye kodları için çevrimiçi olmalısın', 'You need to be online for gift codes'), '#FFC857'); return; }
  hkMsj(T('Denetleniyor…', 'Checking…')); const o = await AG.hkOku(h);
  if (!o || typeof o !== 'object') { hkMsj(T('Geçersiz kod', 'Invalid code'), '#FF9AA6'); SES.uyari(); return; }
  if (o.son && Date.now() > o.son) { hkMsj(T('Bu kodun süresi dolmuş', 'This code has expired'), '#FF9AA6'); return; }
  const P = []; if (o.k > 0) { kredi += Math.round(o.k); P.push(`+${SAYI(Math.round(o.k))} 💰`); } if (o.b > 0) { bilimEkle(Math.round(o.b)); P.push(`🔬 +${Math.round(o.b)}`); }
  if (o.m && typeof o.m === 'object') for (const m in o.m) { if (!MAL[m]) continue; const n = Math.min(Math.round(o.m[m]) || 0, kapasite() - kargoDolu()); if (n > 0) { KARGO[m] = (KARGO[m] || 0) + n; P.push(`${MAL[m].e} +${n}`); } }
  if (typeof o.g === 'string' && GEMI[o.g] && !GEMILER.has(o.g)) { GEMILER.add(o.g); P.push('🚀 ' + L(GEMI[o.g].ad)); }
  K.push(h); kaydet(); $('hkGir').value = ''; const not = typeof o.not === 'string' ? o.not.slice(0, 120) : '';
  hkMsj('🎁 ' + (not || T('Hediye alındı!', 'Gift received!')) + (P.length ? ' · ' + P.join(' · ') : ''), '#9BE07A'); duyur('🎁 ' + T('Hediye kodu', 'Gift code'), 'galaksi', P.join(' · ') || esc(not)); SES.galaksi();
}
$('hkBtn').addEventListener('click', hkKullan);
$('hkGir').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') hkKullan(); });
$('hkGir').addEventListener('keyup', e => e.stopPropagation());
$('devKonBtn').addEventListener('click', () => { menuKapat0(); devAc(true); });
$('devEkleBtn').addEventListener('click', () => { menuKapat0(); setTimeout(devEkleAc, 60); });
$('devKapaBtn').addEventListener('click', () => { ls.set('kozmos-dev', false); devAc(false); devAlanYaz(); hkMsj(T('Geliştirici modu kapandı', 'Developer mode off')); });
function menuKapat0() { $('menu').hidden = true; if (!oyunda) basla(); }
devAlanYaz();
/* ➕ ekleme penceresi: adet gir, Ekle’ye bas */
const DEV_EK = () => [
  ['kredi', '💰', T('Kredi', 'Credits'), n => devKomut('kredi ' + n), 10000],
  ['bilim', '🔬', T('Bilim', 'Science'), n => devKomut('bilim ' + n), 100],
  ['yakit', '⛽', T('Yakıt (doldur)', 'Fuel (fill)'), () => devKomut('yakit dolu'), 0],
  ['can', '🛡', T('Gövdeyi onar', 'Repair hull'), () => devKomut('can dolu'), 0],
  ['moral', '😊', T('Moral (0-100)', 'Morale (0-100)'), n => devKomut('moral ' + n), 100],
];
function devEklePerde() { let el = $('devEkleP'); if (el) return el; el = document.createElement('div'); el.className = 'perde'; el.id = 'devEkleP'; el.hidden = true; el.innerHTML = '<div class="kart genis"><div id="devEkleIc"></div><button class="ana" id="devEkleKapat" type="button">✓ ' + T('Kapat', 'Close') + '</button></div>'; document.body.appendChild(el); el.addEventListener('click', devEkleTik); el.addEventListener('keydown', e => e.stopPropagation()); el.addEventListener('keyup', e => e.stopPropagation()); return el; }
let devEkSek = 'kay';
function devEkleAc() { if (!devModu()) return; devEklePerde().hidden = false; devEkleYaz(); }
function devEkleYaz() {
  const inp = (id, v) => `<input type="number" min="0" inputmode="numeric" data-dea="${id}" value="${v}" style="width:84px;font:inherit;font-weight:800;padding:5px 8px;border-radius:9px;border:1px solid var(--line);background:rgba(255,255,255,.06);color:var(--ink)">`;
  let h = `<h2 style="margin:0 0 2px;font-size:20px;font-weight:900">➕ ${T('Geliştirici: ekle', 'Developer: add')}</h2><div class="alt" style="margin:0 0 6px;font-size:12.5px">💰 ${SAYI(kredi)} · 📦 ${kargoDolu()}/${kapasite()} · ${T('Bu cihazda geliştirici araçları kullanıldı; sıralamaya gönderim kapalı (konsoldan “cevrimici” ile açılır).', 'Developer tools used on this device; leaderboard submissions are off (turn on with “cevrimici” in the console).')}</div>`;
  h += `<div class="dg" style="gap:4px;margin:0 0 8px;flex-wrap:wrap;justify-content:flex-start">${[['kay', T('💰 Kaynaklar', '💰 Resources')], ['mal', T('📦 Mallar', '📦 Goods')], ['gemi', T('🚀 Gemiler', '🚀 Ships')]].map(([k, a]) => `<button class="kb ${devEkSek === k ? 'al' : ''}" type="button" data-des="${k}">${a}</button>`).join('')}</div>`;
  if (devEkSek === 'kay') h += DEV_EK().map(([id, e, ad, , v]) => `<div class="satir"><div>${e} <b>${ad}</b></div><div class="dg" style="gap:6px">${v ? inp(id, v) : ''}<button class="kb al" type="button" data-dek="${id}">${T('Ekle', 'Add')}</button></div></div>`).join('');
  else if (devEkSek === 'mal') h += Object.keys(MAL).sort((a, b) => L(MAL[a].ad).localeCompare(L(MAL[b].ad))).map(m => `<div class="satir"><div>${MAL[m].e} <b>${L(MAL[m].ad)}</b><small>${T('ambarda', 'in hold')} ${KARGO[m] || 0}</small></div><div class="dg" style="gap:6px">${inp('m:' + m, 10)}<button class="kb al" type="button" data-dek="m:${m}">${T('Ekle', 'Add')}</button></div></div>`).join('');
  else h += Object.keys(GEMI).map(k => `<div class="satir"><div>🚀 <b>${L(GEMI[k].ad)}</b>${GEMILER.has(k) ? ' ✓' : ''}</div><div class="dg">${GEMILER.has(k) ? `<button class="kb al" type="button" data-dek="b:${k}" ${gemiTip === k ? 'disabled' : ''}>${T('Bin', 'Board')}</button>` : `<button class="kb al" type="button" data-dek="g:${k}">${T('Ekle', 'Add')}</button>`}</div></div>`).join('');
  $('devEkleIc').innerHTML = h;
}
function devEkleTik(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.id === 'devEkleKapat') { $('devEkleP').hidden = true; kaydet(); SES.tik(); return; }
  if (b.dataset.des) { devEkSek = b.dataset.des; devEkleYaz(); SES.tik(); return; }
  const id = b.dataset.dek; if (!id) return; const kut = $('devEkleIc').querySelector(`[data-dea="${id}"]`), n = Math.max(0, Math.round(+(kut ? kut.value : 0) || 0)); let r = '';
  if (id.startsWith('m:')) { const m = id.slice(2); r = devKomut(`mal ${m} ${n}`); }
  else if (id.startsWith('g:')) { GEMILER.add(id.slice(2)); devKullan(); r = '🚀 ' + L(GEMI[id.slice(2)].ad); }
  else if (id.startsWith('b:')) { if (gemiSec(id.slice(2))) r = '🚀 ' + L(GEMI[gemiTip].ad); }
  else { const E = DEV_EK().find(x => x[0] === id); if (E) r = E[3](n); }
  duyur('➕ ' + T('Eklendi', 'Added'), 'koloni', esc(String(r || '').slice(0, 80))); SES.koloni(); gpImza = ''; kaydet(); devEkleYaz();
}

/* ---- ipucu balonu: bir simgenin ya da düğmenin üstüne gelince (telefonda basılı tutunca) ne olduğu yazar ---- */
const IPS = [
  ['💰', 'Kredi (para)', 'Credits (money)'], ['🔬', 'Bilim puanı', 'Science points'], ['⚡', 'Enerji (güç)', 'Power'], ['🔳', 'Modül yuvası / modül', 'Module slot / module'],
  ['⛽', 'Yakıt', 'Fuel'], ['🛡', 'Gövde dayanıklılığı', 'Hull strength'], ['📦', 'Kargo / depo yeri', 'Cargo / storage space'], ['📍', 'Uzaklık', 'Distance'],
  ['⏳', 'Kalan süre', 'Time left'], ['⏱', 'Süreli (acil) iş', 'Timed (rush) job'], ['🥚', 'Kırılgan kargo: sağlamlık', 'Fragile cargo: condition'], ['💎', 'Seçkin iş', 'Elite job'],
  ['🕴', 'VIP yolcu', 'VIP passenger'], ['📜', 'Şirket kontratı', 'Company contract'], ['🚚', 'Kervan / yük gemisi', 'Convoy / freighter'], ['🔭', 'Keşif', 'Exploration'],
  ['⭐', 'Özel iş', 'Special job'], ['🔫', 'Silah gücü', 'Weapon power'], ['👥', 'Nüfus', 'Population'], ['😊', 'Mutlu', 'Happy'], ['😐', 'İdare eder', 'So-so'], ['😟', 'Huzursuz', 'Restless'],
  ['☣', 'Salgın / karantina', 'Outbreak / quarantine'], ['☠', 'Korsan', 'Pirate'], ['🏗', 'İstasyon', 'Station'], ['🚐', 'Mekik hattı', 'Shuttle line'], ['🏬', 'İstasyon pazarı', 'Station market'],
  ['🛩', 'Hangar', 'Hangar'], ['🚧', 'İstasyon kurulumu', 'Station construction'], ['✅', 'Tamamlandı', 'Done'], ['▲', 'Yükseliş', 'Rise'], ['▼', 'Düşüş', 'Fall'], ['🎁', 'Ödül', 'Reward'],
  ['🔰', 'Rütbe: Çaylak', 'Rank: Rookie'], ['🎖', 'Rütbe: Tecrübeli', 'Rank: Seasoned'], ['🏅', 'Rütbe: Usta', 'Rank: Veteran'], ['🎗', 'Rütbe: Kıdemli', 'Rank: Elite'], ['👑', 'Rütbe: Efsane / efsane içerik', 'Rank: Legend / legendary'],
  ['📡', 'Pulsar / sensör', 'Pulsar / sensors'], ['🌀', 'Warp', 'Warp'], ['🎯', 'Taret / hedef', 'Turret / target'], ['🧑‍🚀', 'Yolcu / pilot', 'Passenger / pilot'], ['📈', 'Hisse / borsa', 'Shares'],
];
let IPM = null;
function ipSozluk() {
  if (IPM) return IPM; IPM = new Map(); const ekle = (e, a) => { if (!e) return; const k = e.replace(/️/g, ''), o = IPM.get(k); if (!o) IPM.set(k, [a]); else if (!o.includes(a) && o.length < 3) o.push(a); };
  for (const m in MAL) ekle(MAL[m].e, L(MAL[m].ad)); for (const k in ISTM) ekle(ISTM[k].e, L(ISTM[k].ad) + T(' (istasyon modülü)', ' (station module)')); for (const [e, tr, en] of IPS) ekle(e, T(tr, en));
  return IPM;
}
const ipBalon = (() => { const el = document.createElement('div'); el.id = 'ipBalon'; el.setAttribute('role', 'tooltip'); el.style.cssText = 'position:fixed;z-index:120;pointer-events:none;max-width:260px;padding:6px 10px;border-radius:10px;background:rgba(10,14,30,.96);border:1px solid rgba(127,227,255,.5);color:#EAF2FF;font:800 13px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);display:none'; document.body.appendChild(el); return el; })();
function ipGoster(m, x, y) { ipBalon.textContent = m; ipBalon.style.display = 'block'; const w = ipBalon.offsetWidth, h = ipBalon.offsetHeight; ipBalon.style.left = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)) + 'px'; ipBalon.style.top = (y - h - 14 < 6 ? y + 22 : y - h - 14) + 'px'; }
function ipGizle() { ipBalon.style.display = 'none'; }
/* imlecin altındaki simgeyi bul: önce öğenin kendi açıklaması (title / data-ip), sonra yazının içindeki emoji */
function ipBul(x, y) {
  const el = document.elementFromPoint(x, y); if (!el || el.closest('#ipBalon,#kont,#joy,[data-ipyok]') || el.tagName === 'CANVAS' || el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') return null;
  const ikE = el.closest('.ik'); if (ikE) { const D0 = ipSozluk(), e0 = ikE.dataset.e; if (D0.has(e0)) return e0 + ' ' + D0.get(e0).join(' · '); }
  const t = el.closest('[data-ip],[title],[data-ipb]'); if (t) { if (t.hasAttribute('title')) { const v = t.getAttribute('title'); if (v) { t.dataset.ipb = v; t.removeAttribute('title'); } } const v = t.dataset.ip || t.dataset.ipb; if (v) return v; }
  let n = null, o = 0; try { if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { n = r.startContainer; o = r.startOffset; } } else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { n = p.offsetNode; o = p.offset; } } } catch (e) { }
  if (!n || n.nodeType !== 3) return null; const s = n.textContent, D = ipSozluk();
  for (const bas of [o - 1, o, o - 2, o - 3, o + 1]) { if (bas < 0 || bas >= s.length) continue; for (const uz of [5, 4, 3, 2, 1]) { const parca = s.substr(bas, uz).replace(/️/g, ''); if (D.has(parca)) { const r = document.createRange(); try { r.setStart(n, bas); r.setEnd(n, Math.min(s.length, bas + uz)); const b = r.getBoundingClientRect(); if (x < b.left - 3 || x > b.right + 3 || y < b.top - 3 || y > b.bottom + 3) continue; } catch (e) { } return parca + ' ' + D.get(parca).join(' · '); } } }
  return null;
}
let ipT = 0, ipSon = '', ipBas = null, ipBasT = 0, ipYut = false;
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; clearTimeout(ipT); ipGizle(); const x = e.clientX, y = e.clientY;
  ipT = setTimeout(() => { const m = ipBul(x, y); if (m) ipGoster(m, x, y); }, 320);
}, { passive: true });
document.addEventListener('pointerdown', e => {
  ipGizle(); if (e.pointerType === 'mouse') return; ipBas = { x: e.clientX, y: e.clientY }; clearTimeout(ipBasT);
  ipBasT = setTimeout(() => { if (!ipBas) return; const m = ipBul(ipBas.x, ipBas.y); if (m) { ipGoster(m, ipBas.x, ipBas.y); ipYut = true; titre && titre(8); } }, 480);
}, { passive: true, capture: true });
document.addEventListener('pointermove', e => { if (ipBas && e.pointerType !== 'mouse' && Math.hypot(e.clientX - ipBas.x, e.clientY - ipBas.y) > 12) { ipBas = null; clearTimeout(ipBasT); } }, { passive: true, capture: true });
document.addEventListener('pointerup', () => { ipBas = null; clearTimeout(ipBasT); if (ipYut) setTimeout(ipGizle, 1600); }, { passive: true, capture: true });
document.addEventListener('click', e => { if (ipYut) { ipYut = false; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('contextmenu', e => { if (ipYut || (e.target.closest && e.target.closest('.perde,#gp,#ust,#gorevPanel'))) e.preventDefault(); });
addEventListener('scroll', ipGizle, true); addEventListener('keydown', ipGizle);
