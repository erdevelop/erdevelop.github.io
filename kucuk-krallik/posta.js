/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · posta kutusu
   Savaş raporları, baskınlar, sefer dönüşleri ve krallık haberleri (başarım, aşama, ödül…) burada birikir.
   Üstteki ✉️ düğmesiyle açılır; okunmamışlar sayılır, mektuplar yıldızlanabilir ve silinebilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const POSTA_MAX = 120;
const POSTA_KLASOR = [
  ['hep', '📬', 'Tümü', 'All'],
  ['savas', '⚔️', 'Savaş', 'Battles'],
  ['savunma', '🛡️', 'Savunma', 'Defense'],
  ['krallik', '👑', 'Krallık', 'Kingdom'],
  ['yildiz', '⭐', 'Yıldızlı', 'Starred']
];
var kkPostaKlasor = 'hep', kkPostaAcikId = null, kkPostaSayfa = 1;

function postaListe() { if (!Array.isArray(S.posta)) S.posta = []; return S.posta; }
function postaOkunmamis() { return postaListe().filter(function (m) { return !m.ok || postaBekliyor(m); }).length; }
/* 17.396: bilgi amaçlı haberler kutuya okunmuş düşer, rozette sayılmaz: çağ ve ana bina haberleri, doğum, açılanlar.
   Oyuncu ekrandayken kazandığı savaşın raporu da öyle (sonucu zaten gördü); kaybedilen ve o yokken olan savaşlar okunmamış gelir. */
function postaSessiz(m) {
  if (m.od) return false;
  if (m.rid) { const r = (S.raporlar || []).find(function (x) { return x.id === m.rid; }); return !!(r && r.win && !document.hidden && Date.now() > kkBoot); }
  return m.tur === 'krallik' && (m.ik === '👶' || m.ik === '✨' || /^(Yeni aşama|Ana bina)/.test(m.b));
}
/* yeni mektup: tur = savas | savunma | krallik */
function postaEkle(tur, baslik, ozet, ek) {
  const L = postaListe(), id = Math.max(Date.now() * 10, (L.length ? L[0].id : 0) + 1, (window._pkSonId || 0) + 1); window._pkSonId = id;
  const m = Object.assign({ id: id, t: Date.now(), tur: tur, b: String(baslik || ''), o: String(ozet || ''), ok: 0 }, ek || {});
  if (postaSessiz(m)) m.ok = 1;
  L.unshift(m);
  if (L.length > POSTA_MAX) { for (let i = L.length - 1; i >= 0 && L.length > POSTA_MAX; i--) if (!L[i].y && !postaBekliyor(L[i])) L.splice(i, 1); } // yıldızlılar ve alınmamış ödüller silinmez
  postaRozet();
  return m;
}
/* eski "Posta" bildirimlerini (S.mail) bir kez posta kutusuna taşı */
function postaTasi() {
  if (!Array.isArray(S.mail) || !S.mail.length) return;
  const L = postaListe();
  S.mail.slice().reverse().forEach(function (e) { L.unshift({ id: (e.t || Date.now()) * 10, t: e.t || Date.now(), tur: 'krallik', b: String(e.x || ''), o: '', ok: 1 }); });
  L.sort(function (a, b) { return b.t - a.t; });
  S.mail = [];
}
/* krallık haberinin simgesi: metnin başındaki emoji, yoksa türüne göre */
function postaIkon(m) {
  if (m.ik) return m.ik;
  if (m.rid) { const r = (S.raporlar || []).find(function (x) { return x.id === m.rid; }); if (r) return kkRapIkon(r); }
  const e = /^\p{Extended_Pictographic}/u.exec(m.b || ''); if (e) return e[0];
  if (/^Başarım/.test(m.b)) return '🏅';
  if (/^Yeni aşama/.test(m.b)) return '🏰';
  if (/^Ana bina/.test(m.b)) return '🏛️';
  return m.tur === 'savas' ? '⚔️' : m.tur === 'savunma' ? '🛡️' : '📜';
}
/* ================= MEKTUP EKLERİ (ÖDÜL) =================
   od: {g, rel, cr, w, s, f, i}   doğrudan kaynak (ör. başarım altını)
       {etk: i, k: hafta}         haftalık etkinlik ödülü
       {mil: i}                   başarım koleksiyonu ödülü
       {sy: kademe, sez: sezon}   sezon ödül yolu
   m.al = 1 → alındı */
function postaOdDurum(m) {
  const o = m.od; if (!o) return '';
  if (m.al) return 'al';
  if (o.etk != null) { const e = S.etk; if (!e || e.k !== o.k) return 'bitti'; return e.al[o.etk] ? 'al' : 'hazir'; }
  if (o.mil != null) return (S.achMil || 0) > o.mil ? 'al' : 'hazir';
  if (o.sy != null) { const sy = S.sy; if (!sy || sy.sez !== o.sez) return 'bitti'; return (sy.al || 0) >= o.sy ? 'al' : 'hazir'; }
  return 'hazir';
}
function postaBekliyor(m) { return postaOdDurum(m) === 'hazir'; }
function postaOdMetin(m) {
  const o = m.od; if (!o) return '';
  if (o.etk != null) return typeof etkOdulMetin === 'function' ? etkOdulMetin(o.etk) : '';
  if (o.mil != null) { const r = (ACHMIL[o.mil] || [0, {}])[1]; return [r.g ? '+' + fmt(typeof kkOdul === 'function' ? kkOdul('g', r.g, 10 + o.mil * 5) : r.g) + kkL(' altın', ' gold') : '', r.rel ? '+' + r.rel + kkL(' kalıntı', ' relics') : ''].filter(Boolean).join(' · '); }
  if (o.sy != null) { const r = syReward(o.sy), v = fmt(r.res); return '+' + fmt(r.g) + kkL(' altın', ' gold') + ' · ' + kkL('+' + v + ' odun, +' + v + ' taş, +' + v + ' yemek', '+' + v + ' wood, +' + v + ' stone, +' + v + ' food') + (r.rel ? kkL(' · +1 kalıntı', ' · +1 relic') : ''); }
  const ad = { g: [' altın', ' gold'], rel: [' kalıntı', ' relics'], cr: [' taç', ' crowns'], w: [' odun', ' wood'], s: [' taş', ' stone'], f: [' yemek', ' food'], a: [' su', ' water'], i: [' demir', ' iron'] };
  return Object.keys(ad).filter(function (k) { return o[k] > 0; }).map(function (k) { return '+' + fmt(o[k]) + kkL(ad[k][0], ad[k][1]); }).join(' · ');
}
// tek bir mektubun ödülünü al; ekrana mesaj vermez (toplu alımda tek özet gösterilir)
function postaAlTek(m) {
  if (!postaBekliyor(m)) { if (m.od) m.al = 1; return false; }
  const o = m.od, t0 = window.toast, sf = window.sfx; window.toast = function () { }; window.sfx = function () { };
  try {
    if (o.etk != null) etkAl(o.etk);
    else if (o.mil != null) achMilClaim();
    else if (o.sy != null) syClaim();
    else { const c = cap(S.lv); ['w', 's', 'f', 'a', 'i'].forEach(function (r) { if (o[r] > 0) S[r] = kkTas(c, (S[r] || 0) + o[r]); }); if (o.g > 0) { S.g = (S.g || 0) + o.g; S.st.g = (S.st.g || 0) + o.g; } if (o.rel > 0) S.rel = (S.rel || 0) + o.rel; if (o.cr > 0) S.cr = (S.cr || 0) + o.cr; }
  } finally { window.toast = t0; window.sfx = sf; }
  m.al = 1; m.ok = 1; return true;
}
function postaFark(a, b) {
  const ad = [['g', ' altın', ' gold'], ['rel', ' kalıntı', ' relics'], ['cr', ' taç', ' crowns'], ['w', ' odun', ' wood'], ['s', ' taş', ' stone'], ['f', ' yemek', ' food'], ['a', ' su', ' water'], ['i', ' demir', ' iron']];
  return ad.map(function (x) { const d = Math.round((b[x[0]] || 0) - (a[x[0]] || 0)); return d > 0 ? '+' + fmt(d) + kkL(x[1], x[2]) : ''; }).filter(Boolean).join(', ');
}
function postaAnlik() { return { g: S.g, rel: S.rel, cr: S.cr, w: S.w, s: S.s, f: S.f, a: S.a, i: S.i }; }
// ödülleri al: liste verilirse hepsini, okundu da say
function postaAl(L) {
  const a = postaAnlik(); let n = 0;
  L.forEach(function (m) { if (postaAlTek(m)) n++; m.ok = 1; });
  const fk = postaFark(a, postaAnlik());
  if (n) { toast('🎁 ' + kkL(n + ' ödül alındı', n + ' rewards claimed') + (fk ? ': ' + fk : '')); sfx('win'); }
  postaRozet(); save(); try { render(); } catch (e) { }
  return n;
}
function postaOdHtml(m) {
  const d = postaOdDurum(m); if (!d) return '';
  return '<div class="pkod' + (d === 'hazir' ? ' hazir' : '') + '"><span>🎁 <b>' + kkL('Ödül', 'Reward') + ':</b> ' + kkEsc(postaOdMetin(m)) + '</span>' +
    (d === 'hazir' ? '<button class="sm" data-pmal="' + m.id + '">' + kkL('Al', 'Claim') + '</button>' : '<small>' + (d === 'al' ? '✓ ' + kkL('Alındı', 'Claimed') : kkL('Süresi doldu', 'Expired')) + '</small>') + '</div>';
}
function postaBaslik(m) { return kkT((m.b || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '')); }

/* ================= ROZET VE GİRİŞ NOKTALARI ================= */
function postaRozet() {
  const n = postaOkunmamis(), b = $('postaBtn');
  // 17.147: alınmamış ödül varsa kırmızı ve o sayı; yoksa okunmamış sayısı sade (altın) rozette
  let od = 0; try { od = postaListe().filter(postaBekliyor).length; } catch (e) { }
  if (b) { const s = b.querySelector('.prz'), g = od || n; if (s) { s.textContent = g > 99 ? '99+' : String(g); s.classList.toggle('hide', !g); s.classList.toggle('bil', !od && !!n); } b.title = kkL('Posta kutusu', 'Mailbox') + (n ? ' · ' + n + kkL(' okunmamış', ' unread') : ''); b.setAttribute('aria-label', b.title); }
  const pm = $('postaOzet'); if (pm) { const t = n ? kkL(n + ' okunmamış mektup', n + ' unread letters') : kkL('Okunmamış mektup yok', 'No unread letters'); if (pm.textContent !== t) pm.textContent = t; }
}

/* ================= SİLME VE GERİ ALMA (17.406, Erdal) =================
   Silinen mektuplar kısa süre bellekte durur; kutunun altındaki şeritten geri alınır. Toplu silme ayrıca ikinci dokunuş ister.
   Silinirken alınan ödül geri verilmez: mektup "Alındı" olarak döner, ödül iki kez alınamaz. */
const POSTA_GERI_MS = 8000, POSTA_EMIN_MS = 4000;
var kkPostaSilinen = null, kkPostaGeriZ = 0, kkPostaEmin = false, kkPostaEminZ = 0;
function postaSil(L, not) {
  const ids = new Set(L.map(function (m) { return m.id; }));
  // yıldızlı raporun ayrıntısı bu arada budanırsa diye kopyası da tutulur
  const rap = L.filter(function (m) { return m.y && m.rid; }).map(function (m) { return (S.raporlar || []).find(function (r) { return r.id === m.rid; }); }).filter(Boolean).map(function (r) { return Object.assign({}, r); });
  S.posta = postaListe().filter(function (m) { return !ids.has(m.id); });
  kkPostaSilinen = { s: S, L: L, rap: rap, n: not };
  clearTimeout(kkPostaGeriZ); kkPostaGeriZ = setTimeout(function () { kkPostaSilinen = null; postaGeriCiz(); }, POSTA_GERI_MS);
  save(); postaRozet();
}
function postaGeriAl() {
  const x = kkPostaSilinen; kkPostaSilinen = null; clearTimeout(kkPostaGeriZ);
  if (x && x.s === S) { // arada başka kayıt yüklendiyse dokunma
    const P = postaListe(), var_ = new Set(P.map(function (m) { return m.id; }));
    x.L.forEach(function (m) { if (!var_.has(m.id)) P.push(m); });
    P.sort(function (a, b) { return b.id - a.id; });
    if (x.rap.length && Array.isArray(S.raporlar)) {
      x.rap.forEach(function (r) { const i = S.raporlar.findIndex(function (y) { return y.id === r.id; }); if (i < 0) S.raporlar.push(r); else if (r.tl && !S.raporlar[i].tl) S.raporlar[i].tl = r.tl; });
      S.raporlar.sort(function (a, b) { return b.id - a.id; });
    }
    save(); postaRozet();
  }
  postaCiz();
}
function postaGeriCiz() {
  const el = $('pkGeriAl'); if (!el) return;
  const x = kkPostaSilinen; el.classList.toggle('hide', !x);
  const h = x ? '<span>🗑️ ' + kkEsc(x.n) + '</span><button class="sm" data-pkg="1">↩️ ' + kkL('Geri al', 'Undo') + '</button>' : '';
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function postaEminKapat() { kkPostaEmin = false; clearTimeout(kkPostaEminZ); }

/* ================= POSTA KUTUSU PENCERESİ ================= */
function postaAc(klasor, id) {
  let ov = $('postaKutu');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'postaKutu'; ov.className = 'hide'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="pk-box"><div class="pk-hd"><button class="mini hide" id="pkGeri" aria-label="Geri">‹</button><b id="pkT"></b><button class="mini" id="pkX" aria-label="Kapat">✕</button></div><div class="pk-ic" id="pkIc"></div><div class="pk-geri hide" id="pkGeriAl" role="status"></div><div class="pk-alt hide" id="pkAlt"></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', postaTik);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('postaKutu').classList.contains('hide') && !(window.kkSahneAkt)) { if (kkPostaAcikId) { kkPostaAcikId = null; postaCiz(); } else postaKapat(); } });
  }
  if (klasor) kkPostaKlasor = klasor;
  postaEminKapat();
  kkPostaAcikId = id || null; kkPostaSayfa = 1;
  if (id) postaOkundu(id);
  ov.classList.remove('hide'); document.body.style.overflow = 'hidden';
  postaCiz();
  const x = $('pkX'); if (x) x.focus({ preventScroll: true });
}
function postaKapat() { const ov = $('postaKutu'); if (ov) ov.classList.add('hide'); document.body.style.overflow = ''; kkPostaAcikId = null; try { render(); } catch (e) { } }
function postaOkundu(id) { const m = postaListe().find(function (x) { return x.id === id; }); if (m && !m.ok) { m.ok = 1; postaRozet(); save(); } }
function postaFiltre() {
  const L = postaListe(), k = kkPostaKlasor;
  return L.filter(function (m) { return k === 'hep' || (k === 'yildiz' ? m.y : m.tur === k); });
}
function postaSatir(m) {
  const kisa = m.o ? kkT(m.o) : '';
  return '<button class="pkrow' + (m.ok ? '' : ' yeni') + '" data-pm="' + m.id + '"><span class="pkic">' + postaIkon(m) + '</span><span class="pkmid"><b>' + kkEsc(postaBaslik(m)) + '</b>' + (kisa ? '<small>' + kkEsc(kisa) + '</small>' : '') + '</span><span class="pksag"><small>' + kkEsc(kkRapZaman(m.t)) + '</small>' + (postaBekliyor(m) ? '<i class="pkhd" aria-label="' + kkL('ödül var', 'has a reward') + '">🎁</i>' : '') + (m.y ? '<i aria-label="' + kkL('yıldızlı', 'starred') + '">⭐</i>' : '') + '</span></button>';
}
function postaMektup(m) {
  const d = new Date(m.t), ts = d.toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'long' }) + ' ' + d.toLocaleTimeString(kkL('tr-TR', 'en-GB'), { hour: '2-digit', minute: '2-digit' });
  let h = '<article class="pkmek"><div class="pkmh"><span class="pkic">' + postaIkon(m) + '</span><div><b>' + kkEsc(postaBaslik(m)) + '</b><small>' + kkEsc(ts) + ' · ' + kkEsc(kkL(POSTA_KLASOR.find(function (k) { return k[0] === m.tur; })[2], POSTA_KLASOR.find(function (k) { return k[0] === m.tur; })[3])) + '</small></div></div>';
  const r = m.rid ? (S.raporlar || []).find(function (x) { return x.id === m.rid; }) : null;
  if (r) h += kkRapDetay(r).replace('<div class="rdet">', '<div class="rdet pkrd">');
  else if (m.rid) h += '<p class="eff">' + kkEsc(kkT(m.o || '')) + '</p><p class="eff"><small>' + kkL('Bu savaşın ayrıntıları eskidiği için silindi; en son 40 savaşın ve yıldızlı raporların ayrıntısı saklanır.', 'The details of this battle were removed because it is old; details of the last 40 battles and of starred reports are kept.') + '</small></p>';
  else if (m.cs && typeof kkCasusRap === 'function') h += kkCasusRap(m.cs); // 17.310: görsel casus raporu
  else h += '<p class="pkgov">' + kkEsc(kkT(m.o || m.b)) + '</p>';
  if (m.xy && typeof kkKoordDugme === 'function') h += '<div class="btns wrapb pkact">' + kkKoordDugme(m.xy) + '</div>'; // 17.223: hedefin koordinatı
  h += postaOdHtml(m);
  h += '<div class="btns wrapb pkact"><button class="sm g" data-pmy="' + m.id + '">' + (m.y ? '⭐ ' + kkL('Yıldızı kaldır', 'Unstar') : '☆ ' + kkL('Yıldızla', 'Star')) + '</button><button class="sm g" data-pms="' + m.id + '">🗑️ ' + kkL('Sil', 'Delete') + '</button></div>';
  if (r && typeof RAP_YILDIZ !== 'undefined' && r.yer !== 'siginma') h += '<p class="eff pknot"><small>⭐ ' + kkL('Yıldızlı savaş raporları (en çok ' + RAP_YILDIZ + ', şu an ' + kkRapYildizlar().length + ') tur kaydıyla birlikte hiç silinmez.', 'Starred battle reports (up to ' + RAP_YILDIZ + ', now ' + kkRapYildizlar().length + ') are kept for good with their round log.') + '</small></p>';
  h += '</article>';
  return h;
}
function postaCiz() {
  const ic = $('pkIc'); if (!ic) return;
  postaGeriCiz();
  const geri = $('pkGeri'), T = $('pkT'), L = postaListe();
  const m = kkPostaAcikId ? L.find(function (x) { return x.id === kkPostaAcikId; }) : null;
  if (kkPostaAcikId && !m) kkPostaAcikId = null;
  geri.classList.toggle('hide', !m); geri.setAttribute('aria-label', kkL('Geri', 'Back'));
  T.textContent = '✉️ ' + kkL('Posta kutusu', 'Mailbox');
  const alt = $('pkAlt'); if (alt) alt.classList.toggle('hide', !!m);
  if (m) { const hm = postaMektup(m); if (ic._h !== hm) { const yeni = ic._m !== m.id; ic._h = hm; ic._m = m.id; ic.innerHTML = hm; if (yeni) ic.scrollTop = 0; } return; }
  ic._m = null;
  const say = {}; POSTA_KLASOR.forEach(function (k) { say[k[0]] = 0; }); L.forEach(function (x) { say.hep++; say[x.tur] = (say[x.tur] || 0) + (x.ok ? 0 : 0); if (x.y) say.yildiz++; });
  const oku = {}; L.forEach(function (x) { if (!x.ok) { oku.hep = (oku.hep || 0) + 1; oku[x.tur] = (oku[x.tur] || 0) + 1; } });
  // filtreler ve "Tümünü oku ve al" alttaki Geri düğmesinin hemen üstünde durur (#pkAlt); filtreler tek satır: simge üstte, kısa ad altta
  const fil = '<div class="pkfil" role="tablist">' + POSTA_KLASOR.map(function (k) { const n = k[0] === 'yildiz' ? say.yildiz : oku[k[0]] || 0; return '<button class="sm' + (kkPostaKlasor === k[0] ? '' : ' g') + '" data-pk="' + k[0] + '" role="tab" aria-selected="' + (kkPostaKlasor === k[0]) + '" title="' + kkL(k[2], k[3]) + '"><span class="pkfi">' + k[1] + '</span><span class="pkfa">' + kkL(k[2], k[3]) + '</span>' + (n ? '<i class="pkn' + (k[0] === 'yildiz' ? ' g' : '') + '">' + (n > 99 ? '99+' : n) + '</i>' : '') + '</button>'; }).join('') + '</div>';
  let h = '', ust = '';
  const F = postaFiltre(), goster = F.slice(0, kkPostaSayfa * 30);
  if (F.length) { const od = F.filter(postaBekliyor).length, ok = F.filter(function (x) { return !x.ok; }).length;
    ust = '<div class="pkust"><button class="sm' + (od || ok ? '' : ' g') + '" data-pkal="1"' + (od || ok ? '' : ' disabled') + '>✓ ' + kkL('Tümünü oku ve al', 'Read & claim all') + '</button><small>' + (od ? '🎁 ' + kkL(od + ' ödül', od + ' rewards') : '') + (od && ok ? ' · ' : '') + (ok ? kkL(ok + ' okunmamış', ok + ' unread') : '') + (!od && !ok ? kkL('Hepsi okundu', 'All read') : '') + '</small></div>'; }
  if (!F.length) h += '<p class="eff pkbos">' + (kkPostaKlasor === 'yildiz' ? kkL('Yıldızlı mektup yok. Saklamak istediğin bir mektubu açıp ☆ Yıldızla’ya bas.', 'No starred letters. Open a letter and tap ☆ Star to keep it.') : kkL('Bu klasör boş. Savaş raporları, baskınlar, sefer dönüşleri ve krallık haberleri burada birikir.', 'This folder is empty. Battle reports, raids, returning marches and kingdom news collect here.')) + '</p>';
  else h += goster.map(postaSatir).join('');
  if (F.length > goster.length) h += '<button class="sm g pkdaha" data-pkd="1">' + kkL('Daha eski mektuplar (' + (F.length - goster.length) + ')', 'Older letters (' + (F.length - goster.length) + ')') + '</button>';
  const sn = F.filter(postaSilinir).length;
  if (F.length) h += '<div class="btns wrapb pkalt"><button class="sm' + (kkPostaEmin && sn ? ' kirmizi' : ' g') + '" data-pkt="1"' + (sn ? '' : ' disabled') + '>🗑️ ' + (kkPostaEmin && sn ? kkL('Emin misin? ' + sn + ' mektup silinecek', 'Sure? ' + sn + (sn === 1 ? ' letter' : ' letters') + ' will be deleted') : kkL('Okunanları sil', 'Delete read')) + '</button></div><p class="eff pknot"><small>' + kkL('Yıldızlı mektuplar ve alınmamış ödüller silinmez. En fazla ' + POSTA_MAX + ' mektup saklanır; yer dolunca en eski okunmuşlar gider.', 'Starred letters and unclaimed rewards are never deleted. Up to ' + POSTA_MAX + ' letters are kept; when full, the oldest read ones go.') + '</small></p>';
  if (ic._h !== h) { ic._h = h; ic.innerHTML = h; }
  if (alt) { const ah = ust + fil; if (alt._h !== ah) { alt._h = ah; alt.innerHTML = ah; } }
}
function postaSilinir(m) { return m.ok && !m.y && !postaBekliyor(m); }
function ic_yenile() { const ic = $('pkIc'), alt = $('pkAlt'); if (ic) ic._h = ''; if (alt) alt._h = ''; postaCiz(); }
function postaTik(e) {
  const ov = $('postaKutu');
  if (e.target === ov) { postaKapat(); return; }
  const b = e.target.closest('button'); if (!b) return;
  if (!b.dataset.pkt) postaEminKapat();
  if (b.dataset.pkg) { postaGeriAl(); return; }
  if (b.id === 'pkX') { postaKapat(); return; }
  if (b.id === 'pkGeri') { kkPostaAcikId = null; postaCiz(); return; }
  if (b.dataset.pk) { kkPostaKlasor = b.dataset.pk; kkPostaSayfa = 1; postaCiz(); return; }
  if (b.dataset.pm) { const id = +b.dataset.pm; kkPostaAcikId = id; postaOkundu(id); postaCiz(); return; }
  if (b.dataset.pkd) { kkPostaSayfa++; postaCiz(); return; }
  if (b.dataset.pkal) { postaAl(postaFiltre()); postaCiz(); return; }
  if (b.dataset.pmal) { const m = postaListe().find(function (x) { return x.id === +b.dataset.pmal; }); if (m) { postaAl([m]); ic_yenile(); } return; }
  if (b.dataset.pko) { postaFiltre().forEach(function (m) { m.ok = 1; }); postaRozet(); save(); postaCiz(); return; }
  if (b.dataset.pkt) {
    if (!kkPostaEmin) { kkPostaEmin = true; clearTimeout(kkPostaEminZ); kkPostaEminZ = setTimeout(function () { kkPostaEmin = false; postaCiz(); }, POSTA_EMIN_MS); postaCiz(); return; }
    postaEminKapat(); const sil = postaFiltre().filter(postaSilinir);
    if (sil.length) postaSil(sil, kkL(sil.length + ' mektup silindi', sil.length + (sil.length === 1 ? ' letter' : ' letters') + ' deleted'));
    postaCiz(); return;
  }
  if (b.dataset.pmy) { const m = postaListe().find(function (x) { return x.id === +b.dataset.pmy; }); if (m) {
    if (!m.y && m.rid && typeof RAP_YILDIZ !== 'undefined' && kkRapYildizlar().length >= RAP_YILDIZ) { toast(kkL('En çok ' + RAP_YILDIZ + ' savaş raporu yıldızlanabilir. Önce birinin yıldızını kaldır.', 'You can star up to ' + RAP_YILDIZ + ' battle reports. Unstar one first.')); return; }
    m.y = m.y ? 0 : 1; if (!m.y && typeof kkRapBuda === 'function') kkRapBuda(); save(); postaCiz(); } return; }
  if (b.dataset.pms) {
    const mm = postaListe().find(function (x) { return x.id === +b.dataset.pms; }), od = !!mm && postaBekliyor(mm);
    if (od) postaAl([mm]);
    kkPostaAcikId = null;
    if (mm) postaSil([mm], od ? kkL('Mektup silindi, ödülü alındı', 'Letter deleted, reward claimed') : kkL('Mektup silindi', 'Letter deleted'));
    postaCiz(); return;
  }
  if (b.dataset.rsah) { const r = (S.raporlar || []).find(function (x) { return x.id === +b.dataset.rsah; }); if (r) kkSahneOyna({ izle: 1, ad: r.ad, kind: r.kind, cap: { A0: r.A0, B0: r.E0, A1: r.A1, B1: r.E1, sn: r.sn, hay: r.hay }, win: r.yer === 'kusatma' ? true : r.win, rep: false, col: r.col }); return; }
  if (b.dataset.rhed) { const r = (S.raporlar || []).find(function (x) { return x.id === +b.dataset.rhed; }); const t = r && kkRapHedef(r); if (t) { postaKapat(); const tb = document.querySelector('.tab[data-t="s"]'); if (tb && !tb.classList.contains('on')) tb.click(); wSelect(t); const hv = $('hedefv'); if (hv) { hv._h = ''; render(); const c = hv.querySelector('.hsel'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } } return; }
}

/* ================= BAĞLANTILAR ================= */
/* savaş raporu kaydedildiğinde mektup da gelsin */
function postaRapor(r) {
  const kay = kkRapKayip(r), lt = kkRapLoot(r.loot, true), parca = [kkRapSonuc(r)];
  if (r.ali) parca.push(kkL('alıştırma, kayıp yok', 'practice, no losses'));
  else if (r.yer !== 'siginma') parca.push(kkL('kayıp ', 'losses ') + fmt(kay));
  if (lt) parca.push(lt);
  if (r.hay) { parca.splice(1, 0, r.hay.i + ' ' + kkL('can ', 'health ') + fmt(r.hay.c1) + ' → ' + fmt(r.hay.c2)); if (r.hay.es && r.hay.es.length) parca.push('🎁 ' + r.hay.es.join(', ')); }
  postaEkle(r.yer === 'savunma' || r.yer === 'siginma' ? 'savunma' : 'savas', r.ad, parca.join(' · '), { rid: r.id });
}
function postaInit() {
  postaTasi();
  if (!S.pSes) { S.pSes = 1; postaListe().forEach(function (m) { if (!m.ok && !m.rid && postaSessiz(m)) m.ok = 1; }); } // 17.396: eski bilgi mektupları da rozetten düşer
  const hdr = document.querySelector('.clk .hdr');
  if (hdr && !$('postaBtn')) {
    const b = document.createElement('button'); b.id = 'postaBtn'; b.className = 'mini'; b.type = 'button';
    b.innerHTML = '✉️<span class="prz hide"></span>';
    const ay = $('ayarBtn'); hdr.insertBefore(b, ay || null);
    b.addEventListener('click', function () { postaAc(); });
  }
  // Profil > Posta bölümü artık posta kutusunu açar
  const ml = $('maillist');
  if (ml && !$('postaOzet')) {
    const kart = ml.parentNode; kart.innerHTML = '<div class="foot" style="align-items:center"><span class="eff" id="postaOzet" style="margin:0"></span><button id="postaAcBtn" type="button">✉️ ' + kkL('Posta kutusunu aç', 'Open mailbox') + '</button></div><p class="eff" style="margin:8px 0 0"><small>' + kkL('Savaş raporları, baskınlar, sefer dönüşleri ve krallık haberleri (başarım, aşama, ödül) posta kutusunda birikir. Üstteki ✉️ düğmesiyle her yerden açabilirsin.', 'Battle reports, raids, returning marches and kingdom news (achievements, stages, rewards) collect in your mailbox. Open it anywhere with the ✉️ button at the top.') + '</small></p>';
    $('postaAcBtn').addEventListener('click', function () { postaAc(); });
    const mn = $('mailn'); if (mn) mn.remove();
  }
  postaRozet();
}
function postaRender() {
  postaRozet();
  const ov = $('postaKutu'); if (ov && !ov.classList.contains('hide') && !kkPostaAcikId) { postaCiz(); }
}
