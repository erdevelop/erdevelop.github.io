/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · savaş raporları
   Her savaşın (sefer, kuşatma, baskın savunması, sığınma, misilleme) kaydını tutar; son 25 rapor saklanır.
   Savaş sekmesinde liste olarak görünür; bir rapora dokununca ayrıntısı açılır ve savaş sahnesi yeniden izlenebilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const RAP_MAX = 40, RAP_SN = 14, RAP_TUR = 15, RAP_YILDIZ = 5; // tur kaydı son 15 raporda + yıldızlı en çok 5 raporda
var kkRapFiltre = 'hep', kkRapAcik = null, kkRapTum = false, kkRapGor0 = null;

/* savaştan önce: kaynak, kalıntı ve revir durumu */
function kkRap0() { return { r: { w: S.w || 0, s: S.s || 0, f: S.f || 0, g: S.g || 0, i: S.i || 0 }, rel: S.rel || 0, rv: kkTot(S.revir || {}), ar: Object.assign({}, S.ar), dalga: S.wave || 1 }; }
function kkRapFark(r0) {
  const l = {}; let var_ = false;
  for (const k in r0.r) { const d = Math.round((S[k] || 0) - r0.r[k]); if (d) { l[k] = d; var_ = true; } }
  const rel = (S.rel || 0) - r0.rel; if (rel) { l.rel = rel; var_ = true; }
  return var_ ? l : null;
}
function kkRapTam(X) { const o = {}; for (const k in X) { const v = Math.round(X[k] || 0); if (v > 0) o[k] = v; } return o; }
/* tur kayıtlarından en çok RAP_SN anı seç (sahneyi yeniden oynatmak için) */
function kkRapSn(sn) {
  if (!sn || !sn.length) return [];
  const out = [], n = sn.length, adim = Math.max(1, Math.ceil(n / RAP_SN));
  for (let i = adim - 1; i < n; i += adim) out.push([kkRapTam(sn[i][0]), kkRapTam(sn[i][1])]);
  if (out.length && n % adim) out.push([kkRapTam(sn[n - 1][0]), kkRapTam(sn[n - 1][1])]);
  return out;
}
/* tur kaydı: her turun sonunda iki ordunun birlik birlik sayısı ve o turun en çok vuranları (iki taraf için) */
function kkRapTurKayit(cap) {
  if (!cap || !cap.sn || !cap.sn.length || !cap.mxs) return null;
  const K = Object.keys(U), dz = function (o) { return K.map(function (k) { return Math.round((o && o[k]) || 0); }); };
  const s = [], h = []; let onc = {};
  cap.sn.forEach(function (x, i) {
    s.push([dz(x[0]), dz(x[1])]);
    const m = cap.mxs[i] || {}, en = { A: ['', 0], B: ['', 0] };
    for (const key in m) { const d = m[key] - (onc[key] || 0), t = key[0]; if (en[t] && d > en[t][1]) en[t] = [key.slice(2), d]; }
    onc = m; h.push([en.A[0], Math.round(en.A[1]), en.B[0], Math.round(en.B[1])]);
  });
  return { k: K, s: s, h: h };
}
/* yıldızlı savaş raporları (posta kutusunda ⭐): en yeni RAP_YILDIZ tanesi hiç silinmez, tur kaydı da kalır */
function kkRapYildizlar() {
  const L = typeof postaListe === 'function' ? postaListe() : (S.posta || []);
  return L.filter(function (m) { return m.y && m.rid; }).sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, RAP_YILDIZ).map(function (m) { return m.rid; });
}
function kkRapYildizli(r) { return !r._pay && kkRapYildizlar().indexOf(r.id) >= 0; }
function kkRapBuda() {
  const L = S.raporlar; if (!Array.isArray(L)) return;
  const kor = new Set(kkRapYildizlar());
  for (let i = L.length - 1; i >= 0 && L.length > RAP_MAX; i--) if (!kor.has(L[i].id)) L.splice(i, 1);
  L.forEach(function (r, i) { if (i >= RAP_TUR && r.tl && !kor.has(r.id)) delete r.tl; });
}
function kkRaporKaydet(r) {
  S.raporlar = Array.isArray(S.raporlar) ? S.raporlar : [];
  r.id = r.id || Date.now() + Math.floor(Math.random() * 1000); r.t = r.t || Date.now();
  if (r.tas === undefined && window._revTasB > 0) { r.tas = window._revTasB; window._revTasB = 0; } // 17.315: revir dolu olduğu için ölenler
  S.raporlar.unshift(r);
  try { postaRapor(r); } catch (e) { console.error('posta', e); }
  kkRapBuda();
  const el = $('raporv'); if (el) el._h = '';
  return r;
}
/* 17.339: savaşın yapıldığı karo. kkRapKaro geçerli [i, j] ya da null verir; kkRapSavasYeri rapor yazılırken yeri bulur:
   verilen yer (ek.xy) → seferin vardığı karo → harita hedefi → baskında kendi kalen. Haritada yeri olmayan savaşta (kule, destan…) null */
function kkRapKaro(p) {
  if (!Array.isArray(p) || p.length < 2) return null;
  const N = typeof WN === 'number' ? WN : 127, i = Number(p[0]), j = Number(p[1]);
  return Number.isInteger(i) && Number.isInteger(j) && i >= 0 && j >= 0 && i < N && j < N ? [i, j] : null;
}
function kkRapSavasYeri(m, yer, xy) {
  try {
    if (xy !== undefined) return kkRapKaro(xy);
    if (m && m.x != null && m.y != null) return kkRapKaro([m.x, m.y]);
    if (m && m.kind) return kkRapKaro(seferPos(m.kind, m.target));
    if (yer === 'savunma' || yer === 'siginma') return kkRapKaro(KXY());
  } catch (e) { }
  return null;
}
/* rapordaki 📍 bağlantısı (tıklamayı casusyol.js dinler). r._duz: oyun dışı bağlantı sayfasında düz yazı */
function kkRapYerHtml(r) {
  const p = kkRapKaro(r.xy); if (!p) return '';
  const t = '📍 ' + p[0] + ':' + p[1];
  return r._duz ? '<span class="rvxy">' + t + '</span>' : '<a href="#" class="rvxy" data-kxyg="' + p[0] + ':' + p[1] + '" aria-label="' + kkL('Savaşın yeri ' + p[0] + ':' + p[1] + ', haritada aç', 'Battle location ' + p[0] + ':' + p[1] + ', open on map') + '">' + t + '</a>';
}
/* savaş yakalandıktan sonra çağrılır (kkSavasBitti içinden) */
// savaştaki komutanlar: baş komutan (saldırı, savunma, güç, yetenekler) ve sefere katılanlar (sınıf etkisi, yetenek)
function kkRapKomutan(ids) {
  try {
    if (typeof komkAktif !== 'function') return null;
    const yz = function (x) { const p = Math.round((x - 1) * 1000) / 10; return (p >= 0 ? '+%' : '−%') + String(Math.abs(p)).replace('.', kkL(',', '.')); };
    const A = komkAktif(), L = [];
    const kart = function (id, c) { const def = komkDef(id); return { kart: id, ad: komkAd(def), sv: (c && c.sv) || 1, y: (c && c.y) || 1, u: (c && c.u) || 0, r: def.r }; };
    if (A) {
      const o = kart(A.id, A.c), st = typeof komkSt === 'function' ? komkSt(A.def) : [7, 7, 7], k = S.komutan || {};
      const sdw = typeof komkSDTek === 'function' ? komkSDTek(A.def, A.c, 'w') : komkSDCarp('w'), sda = typeof komkSDTek === 'function' ? komkSDTek(A.def, A.c, 'a') : komkSDCarp('a');
      o.bas = 1; o.k = kkL('vuruş ', 'attack ') + yz(sdw) + ' · ' + kkL('can ', 'health ') + yz(sda);
      o.e = [kkL('Savaş gücü ', 'Battle power ') + yz(1 + komkGucOran(k) * (A.c.sv || 1)), // 17.308: liderin seviyesi (S.komutan kale komutanıdır)
        '⚔️ ' + kkL('Saldırı ' + st[0] + '/10: bütün askerlerin vuruşu ', 'Attack ' + st[0] + '/10: all troops’ attack ') + yz(sdw),
        '🛡️ ' + kkL('Savunma ' + st[1] + '/10: bütün askerlerin canı ', 'Defence ' + st[1] + '/10: all troops’ health ') + yz(sda)].concat(komkOzelMetin(A.def, A.c).map(function (x) { return '✦ ' + x; }));
      L.push(o);
    }
    (ids || []).forEach(function (id) {
      const h = typeof kahBul === 'function' ? kahBul(id) : null; if (!h) return;
      const ks = h.kart || null, sn = (KAHS[h.s] || {}), et = typeof kahEtki === 'function' ? kahEtki(h) : '';
      let o = ks ? L.find(function (x) { return x.kart === ks; }) : null;
      if (!o) { o = ks ? kart(ks, komk().k[ks]) : { ad: h.ad, sv: h.sv || 1 }; o.e = []; L.push(o); if (ks) { const d2 = komkDef(ks), c2 = komk().k[ks]; if (typeof komkSDTek === 'function' && c2) { const s2 = komkSt(d2); o.e.push('⚔️ ' + kkL('Saldırı ' + s2[0] + '/10: vuruş ', 'Attack ' + s2[0] + '/10: attack ') + yz(komkSDTek(d2, c2, 'w')), '🛡️ ' + kkL('Savunma ' + s2[1] + '/10: can ', 'Defence ' + s2[1] + '/10: health ') + yz(komkSDTek(d2, c2, 'a'))); } o.e = o.e.concat(komkOzelMetin(d2, c2).map(function (x) { return '✦ ' + x; })); } }
      o.sef = 1; if (!o.k) o.k = et; o.e.push((sn.i || '🎖️') + ' ' + kkL(sn.n || 'Sefer', sn.ne || 'March') + ': ' + et);
    });
    return L.length ? L : null;
  } catch (e) { return null; }
}
function kkRaporSavas(m, cap, ad, ek) {
  ek = ek || {};
  const r0 = ek.r0, win = kkTot(cap.B1) < .5 && kkTot(cap.A1) >= .5;
  try { if (typeof olmEkle === 'function') olmEkle(Math.max(0, kkTot(cap.B0) - kkTot(cap.B1))); } catch (e) { }
  if (m && m.kind === 'wave' && r0) ad = 'Dalga ' + r0.dalga + (r0.dalga % 5 === 0 ? ' · Boss' : '');
  return kkRaporKaydet({
    yer: ek.yer || 'saldiri', kind: m ? m.kind : '', hedef: m ? m.target : null, ad: ad, win: win, xy: kkRapSavasYeri(m, ek.yer, ek.xy) || undefined,
    A0: kkRapTam(cap.A0), A1: kkRapTam(cap.A1), E0: kkRapTam(cap.B0), E1: kkRapTam(cap.B1),
    sn: kkRapSn(cap.sn), tl: kkRapTurKayit(cap), tur: (cap.sn || []).length, mx: cap.mx ? Object.fromEntries(Object.entries(cap.mx).map(function (e) { return [e[0], Math.round(e[1])]; })) : null,
    loot: ek.loot !== undefined ? ek.loot : r0 ? kkRapFark(r0) : null, // 17.246: oyuncu saldırısında gerçek yağma (bekleme sırasındaki üretim karışmasın)
    yarali: r0 ? Math.max(0, kkTot(S.revir || {}) - r0.rv) : 0, // 17.315: önce yorumun içinde kalmıştı, raporda yaralı hiç yazmıyordu
    cesur: !!ek.cesur, tak: ek.tak || null, dtak: ek.dtak || null, ali: ek.ali ? 1 : undefined, // 17.292: alıştırma (kule): asker ölmez
    hasar: ek.hasar != null ? ek.hasar : undefined, yikildi: ek.yikildi != null ? !!ek.yikildi : undefined, // 17.128: posta ve günlük kayıt anında doğru hasarı yazar
    hay: cap.hay || undefined, // 17.139: hayvan savaşı (can, vuruş, zırh, tur tur)
    kah: (ek.kah || []).map(function (id) { const h = typeof kahBul === 'function' ? kahBul(id) : null; return h ? (KAHS[h.s] || {}).i + ' ' + h.ad + ' (' + kkL('Sv ', 'Lv ') + h.sv + ')' : ''; }).filter(Boolean), kmk: kkRapKomutan(ek.kah), guc: cap.guc || null, col: m && m.kind === 'lord' ? kkLordRenk(m) : null, hava: typeof havaNow === 'function' ? havaNow() : ''
  });
}

/* ================= GÖRÜNÜM ================= */
function kkRapZaman(t) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return kkL('az önce', 'just now');
  if (s < 3600) return Math.floor(s / 60) + kkL(' dk önce', ' min ago');
  if (s < 86400) return Math.floor(s / 3600) + kkL(' sa önce', ' h ago');
  const d = new Date(t); return d.toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(kkL('tr-TR', 'en-GB'), { hour: '2-digit', minute: '2-digit' });
}
function kkRapIkon(r) { return r.yer === 'siginma' ? '🏚️' : r.yer === 'kusatma' ? '🏯' : r.yer === 'canavar' ? '👹' : r.yer === 'savunma' ? (r.win ? '🛡️' : '🔥') : (r.win ? '🏆' : '💀'); }
function kkRapSonuc(r) {
  if (r.yer === 'siginma') return kkL('sığındın', 'sheltered');
  if (r.hay && r.yer !== 'canavar' && r.yer !== 'gok' && typeof hayRapSonuc === 'function') return hayRapSonuc(r);
  if (r.yer === 'canavar') return r.yikildi ? kkL('canavar yıkıldı', 'monster slain') : fmt(r.hasar || 0) + (r.dunya ? kkL(' puan', ' points') : kkL(' hasar', ' damage'));
  if (r.yer === 'kusatma') return r.yikildi ? kkL('sur yıkıldı', 'walls fell') : kkL('sura hasar', 'wall damage');
  if (r.yer === 'savunma') return r.win ? kkL('püskürtüldü', 'repelled') : kkL('yağmalandı', 'plundered');
  return r.win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat');
}
const RAP_RAD = { w: 'odun', s: 'taş', f: 'yemek', g: 'altın', i: 'demir' };
function kkRapLoot(l, kisa) {
  if (!l) return '';
  const p = [], n = [];
  for (const k in RAP_RAD) if (l[k]) (l[k] > 0 ? p : n).push((l[k] > 0 ? '+' : '−') + fmt(Math.abs(l[k])) + ' ' + kkT(RAP_RAD[k]));
  if (l.rel) p.push('+' + l.rel + kkL(' kalıntı', ' relic'));
  if (kisa) return p.concat(n).slice(0, 3).join(' ');
  return p.concat(n).join(', ');
}
function kkRapKayip(r) { return r && r.ali ? 0 : Math.max(0, kkTot(r.A0) - kkTot(r.A1)); }
function kkRapSatir(r, yeni) {
  const kay = kkRapKayip(r), lt = kkRapLoot(r.loot, true);
  const alt = [kkRapSonuc(r), kkRapZaman(r.t)];
  if (r.hay && typeof hayRapKisa === 'function') alt.push(hayRapKisa(r));
  if (r.ali) alt.push(kkL('alıştırma, kayıp yok', 'practice, no losses'));
  else if (r.yer !== 'siginma') alt.push(kkL('kayıp ', 'losses ') + fmt(kay) + (r.yarali ? kkL(' (' + fmt(r.yarali) + ' yaralı)', ' (' + fmt(r.yarali) + ' wounded)') : '') + (r.tas ? kkL(' · 🛏️ revir dolu: ' + fmt(r.tas) + ' öldü', ' · 🛏️ infirmary full: ' + fmt(r.tas) + ' died') : ''));
  if (lt) alt.push(lt);
  const sinif = r.yer === 'siginma' || (!r.win && r.yer !== 'kusatma' && r.yer !== 'canavar') ? 'kotu' : 'iyi';
  return '<button class="rrow ' + sinif + (kkRapAcik === r.id ? ' acik' : '') + '" data-rap="' + r.id + '" aria-expanded="' + (kkRapAcik === r.id) + '"><span class="ric">' + kkRapIkon(r) + '</span><span class="rmid"><b>' + kkEsc(kkT(r.ad)) + (r.cesur ? ' <small title="' + kkL('Cesur sefer', 'Bold march') + '">🎲</small>' : '') + (yeni ? ' <i class="ryeni">' + kkL('yeni', 'new') + '</i>' : '') + '</b><small>' + alt.map(kkEsc).join(' · ') + '</small></span><span class="hch" aria-hidden="true">' + (kkRapAcik === r.id ? '▴' : '▾') + '</span></button>';
}
/* tur tur iki ordunun asker sayısı: küçük çizgi grafik */
function kkRapGrafik(r) {
  const L = [[kkTot(r.A0), kkTot(r.E0)]].concat((r.sn || []).map(function (s) { return [kkTot(s[0]), kkTot(s[1])]; }));
  if (L.length < 2) return '';
  const W = 280, H = 64, mx = Math.max(1, Math.max.apply(null, L.map(function (x) { return Math.max(x[0], x[1]); })));
  const yol = function (i) { return L.map(function (p, j) { return (j ? 'L' : 'M') + (4 + (W - 8) * j / (L.length - 1)).toFixed(1) + ' ' + (H - 4 - (H - 10) * p[i] / mx).toFixed(1); }).join(' '); };
  return '<svg class="rgraf" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + kkL('Tur tur ordu büyüklüğü', 'Army size per round') + '"><path d="' + yol(1) + '" fill="none" stroke="' + (r.col || '#c0563f') + '" stroke-width="2.2" stroke-linejoin="round"/><path d="' + yol(0) + '" fill="none" stroke="#3f6fb0" stroke-width="2.2" stroke-linejoin="round"/></svg><div class="rlej"><span><i style="background:#3f6fb0"></i>' + kkL('Ordun', 'Your army') + '</span><span><i style="background:' + (r.col || '#c0563f') + '"></i>' + kkL('Düşman', 'Enemy') + '</span><span>' + (r.tur || L.length - 1) + kkL(' tur', ' rounds') + '</span></div>';
}
/* yenilgide ne yapılabilir: düşmanın en kalabalık birliğine üstün gelen birlik */
function kkRapOneri(r) {
  if (r.win || r.yer === 'siginma' || r.yer === 'kusatma' || r.yer === 'canavar') return '';
  const E = r.E0 || {}; let en = null; for (const k in E) if (U[k] && (!en || E[k] > E[en])) en = k;
  if (!en) return '';
  let iyi = null; for (const k in U) if (mul(k, en) > 1 && (!iyi || (S.ar[k] || 0) > (S.ar[iyi] || 0))) iyi = k;
  const ana = kkL('Düşmanın çoğu ', 'Most of the enemy was ') + '<b>' + kkEsc(kkT(U[en].n)) + '</b>';
  return '<p class="eff rone">💡 ' + ana + (iyi ? kkL('. Ona karşı en etkilisi <b>' + kkEsc(kkT(U[iyi].n)) + '</b> (iki kat hasar). Daha fazla eğitip tekrar dene.', '. <b>' + kkEsc(kkT(U[iyi].n)) + '</b> are best against them (double damage). Train more and try again.') : kkL('. Ordunu büyütüp tekrar dene.', '. Grow your army and try again.')) + '</p>';
}
/* rapor: önce özet (sonuç, kayıp, ganimet, komutanlar, neden), "Detaylar" ile bütün ayrıntılar */
const kkRapDty = {}; // bu oturumda detayı açık raporlar
/* 17.140: rapor özeti "karşı karşıya" düzeninde (Erdal A tasarımını seçti): sonuç bandı, solda ordun (birlik resimleri),
   sağda düşman (birlikler ya da hayvan resmi, can çubuğu), simgeli ganimet kutuları, komutanlar, "neden" çipleri */
const RAP_HAYR = { kurt: 1, domuz: 1, ayi: 1, kaplan: 1, mamut: 1 };
// hayvanın resmi: haritadakiler hedef/, gök koruyucuları gok-diyari/yar- (gokdiyari.js); yoksa ''
function kkRapHayRes(t) { return RAP_HAYR[t] ? 'kucuk-krallik/hedef/' + t + '.webp' : /^gk-/.test(t || '') ? 'kucuk-krallik/gok-diyari/yar-' + t.slice(3) + '.webp' : ''; }
function kkRapIyi(r) { return !(r.yer === 'siginma' || (!r.win && r.yer !== 'kusatma' && r.yer !== 'canavar')); }
function kkRapBirlik(o1, o0, k, dus, col) {
  const a0 = o0[k] || 0, a1 = o1[k] || 0;
  return '<div class="rvu"><span class="rvth' + (dus ? ' e' : '') + '"' + (col ? ' style="border-color:' + col + '"' : '') + '><img src="kucuk-krallik/birim/' + k + '.webp" alt="" loading="lazy"></span><span><b>' + kkEsc(kkT(U[k].n)) + '</b><small>' + fmt(a1) + ' / ' + fmt(a0) + (a0 > a1 ? ' <span class="rk">−' + fmt(a0 - a1) + '</span>' : '') + '</small></span></div>';
}
function kkRapOzet(r) {
  let h = '';
  const G = r.guc && typeof rgGuc === 'function' ? rgGuc(r) : null, iyi = kkRapIyi(r);
  const alt = [];
  if (r.tur) alt.push(r.tur + kkL(' tur', ' rounds'));
  if (!G && r.go) alt.push(kkL('güç ', 'power ') + String(r.go).replace('.', kkL(',', '.')) + ' : 1' + (r.go >= 1 ? kkL(' ' + r._kim + ' lehine', ' in ' + r._kim + '’s favour') : kkL(' düşman lehine', ' in the enemy’s favour'))); // 17.311: paylaşılan rapor
  if (G && G.oran < 9) alt.push(kkL('güç ', 'power ') + String(Math.round(G.oran * 100) / 100).replace('.', kkL(',', '.')) + ' : 1' + (G.oran >= 1 ? kkL(' senin lehine', ' in your favour') : kkL(' düşman lehine', ' in the enemy’s favour')));
  h += '<div class="rvband' + (iyi ? '' : ' kot') + '"><span class="rvbi">' + kkRapIkon(r) + '</span>' + kkRapYerHtml(r) + '<div><b>' + kkEsc(kkRapSonuc(r).toLocaleUpperCase(kkL('tr', 'en'))) + '</b>' + (alt.length ? '<small>' + kkEsc(alt.join(' · ')) + '</small>' : '') + '</div></div>';
  if (Array.isArray(r.not) && r.not.length) h += r.not.map(function (x) { return '<p class="eff" style="margin:0 0 6px"><small>' + kkEsc(String(x)) + '</small></p>'; }).join('');
  if (r.yer === 'canavar') h += '<p class="eff">' + (r.dunya ? kkL('Dünya canavarına ', 'You scored ') + '<b>' + fmt(r.hasar || 0) + '</b>' + kkL(' puan vurdun', ' points against the world monster') : kkL('Lonca canavarına ', 'You dealt ') + '<b>' + fmt(r.hasar || 0) + '</b>' + kkL(' hasar verdin', ' damage to the guild monster')) + (r.yikildi ? kkL('; canavar yıkıldı!', '; the monster fell!') : '') + '</p>';
  if (r.yer === 'kusatma') h += '<p class="eff">' + kkL('Surlara ', 'Your army dealt ') + '<b>' + fmt(r.hasar || 0) + '</b>' + kkL(' hasar verdin', ' damage to the walls') + (r.yikildi ? kkL('; sur yıkıldı!', '; the walls fell!') : '') + '</p>';
  // iki taraf karşı karşıya
  const ka = Object.keys(U).filter(function (k) { return r.A0[k]; }), ke = Object.keys(U).filter(function (k) { return r.E0[k]; });
  let sol = '', sag = '';
  if (ka.length) {
    sol = '<div class="rvcol"><p class="rvch">🔵 ' + (r._kim ? kkEsc(r._kim.toLocaleUpperCase(kkL('tr', 'en'))) : kkL('ORDUN', 'YOUR ARMY')) + '</p>' + ka.map(function (k) { return kkRapBirlik(r.A1, r.A0, k); }).join('') +
      '<p class="rvtot">' + fmt(kkTot(r.A1)) + ' / ' + fmt(kkTot(r.A0)) + (kkRapKayip(r) ? ' <span class="rk">−' + fmt(kkRapKayip(r)) + '</span>' : '') + (r.yarali ? '<small class="ryel">⚕️ ' + fmt(r.yarali) + kkL(' yaralı revirde', ' wounded in the infirmary') + '</small>' : '') + (r.tas ? '<small class="rk">🛏️ ' + kkL('Revir dolu olduğu için ', 'Infirmary full, ') + fmt(r.tas) + kkL(' asker öldü', ' soldiers died') + '</small>' : '') + '</p></div>';
  }
  if (r.hay) {
    const hv = r.hay, p = hv.can0 ? Math.max(0, Math.min(1, hv.c2 / hv.can0)) : 0, p1 = hv.can0 ? Math.max(0, Math.min(1, hv.c1 / hv.can0)) : 0;
    const im = kkRapHayRes(hv.t) ? '<img src="' + kkRapHayRes(hv.t) + '" alt="" loading="lazy">' : '<span class="rvemo">' + hv.i + '</span>';
    sag = '<div class="rvcol e"><p class="rvch">🔴 ' + kkL('DÜŞMAN', 'ENEMY') + '</p><div class="rvbig' + (r.win ? ' yen' : '') + '">' + im + '<b>' + kkEsc(kkL(hv.n[0], hv.n[1])) + '</b>' +
      '<span class="rvcan" title="' + kkL('can', 'health') + '"><i class="d" style="width:' + (p1 * 100).toFixed(1) + '%"></i><i class="s" style="width:' + (p * 100).toFixed(1) + '%"></i></span>' +
      '<small>❤️ ' + fmt(hv.c2) + ' / ' + fmt(hv.can0) + (hv.c1 > hv.c2 ? ' <span class="rk">−' + fmt(hv.c1 - hv.c2) + '</span>' : '') + '</small>' +
      '<small>⚔️ ' + fmt(hv.vur) + ' · 🛡️ ' + (typeof hayYuz === 'function' ? hayYuz(hv.z) : '') + '</small>' +
      (typeof hayZyAd === 'function' && hv.zy ? '<small>🎯 ' + kkL('zayıf yanı: ', 'weak spot: ') + kkEsc(hayZyAd(hv)) + '</small>' : '') +
      '<small class="' + (r.win ? 'rvok' : 'rk') + '">' + (r.yer === 'canavar' ? (hv.c2 <= 0 ? '☠ ' + kkL('yıkıldı', 'slain') : '↩️ ' + kkL('ordun geri çekildi', 'your army pulled back')) : r.yer === 'gok' ? (r.win ? '☠ ' + kkL('yenildi', 'defeated') : '↩️ ' + kkL('ordun geri çekildi', 'your army pulled back')) : r.win ? '☠ ' + kkL('avlandı', 'hunted') : '🩸 ' + kkL('yaralı kaçtı', 'fled wounded')) + '</small></div></div>';
  } else if (ke.length) {
    sag = '<div class="rvcol e"' + (r.col ? ' style="border-color:' + r.col + '"' : '') + '><p class="rvch">🔴 ' + kkL('DÜŞMAN', 'ENEMY') + '</p>' + ke.map(function (k) { return kkRapBirlik(r.E1, r.E0, k, 1, r.col); }).join('') +
      '<p class="rvtot">' + fmt(kkTot(r.E1)) + ' / ' + fmt(kkTot(r.E0)) + (kkTot(r.E0) > kkTot(r.E1) ? ' <span class="rk">−' + fmt(kkTot(r.E0) - kkTot(r.E1)) + '</span>' : '') + (r.win && kkTot(r.E1) < .5 ? '<small class="rvok">☠ ' + kkL('yenildi', 'defeated') + '</small>' : '') + '</p></div>';
  }
  if (sol && sag) h += '<div class="rvvs">' + sol + '<span class="rvmid">VS</span>' + sag + '</div>';
  else if (sol || sag) h += '<div class="rvvs tek">' + sol + sag + '</div>';
  if (r.hay && !r.win && r.yer !== 'canavar' && r.yer !== 'gok') h += '<p class="eff"><small>🩸 ' + kkL('Bir dahaki avda canı ' + fmt(r.hay.c2) + ' / ' + fmt(r.hay.can0) + ' olarak başlar (komşular önce avlamazsa).', 'Next hunt starts at ' + fmt(r.hay.c2) + ' / ' + fmt(r.hay.can0) + ' health (unless a neighbour gets it first).') + '</small></p>';
  // ganimet: kaynak simgeleriyle, miktar hep yazılı
  const l = r.loot || {}, kut = [];
  for (const k in RAP_RAD) if (l[k]) kut.push('<span class="rvlt' + (l[k] < 0 ? ' eks' : '') + '"><img src="kucuk-krallik/ikon/k-' + k + '.webp" alt="" loading="lazy"><span>' + (l[k] > 0 ? '+' : '−') + fmt(Math.abs(l[k])) + '<small>' + kkEsc(kkT(RAP_RAD[k])) + '</small></span></span>');
  if (l.rel) kut.push('<span class="rvlt"><span class="rvemo">🏺</span><span>+' + fmt(l.rel) + '<small>' + kkL('kalıntı', 'relic') + '</small></span></span>');
  if (r.hay && r.hay.es && r.hay.es.length) r.hay.es.forEach(function (x) { kut.push('<span class="rvlt"><span class="rvemo">🎁</span><span>' + kkEsc(x) + '<small>' + kkL('çantana', 'to your bag') + '</small></span></span>'); });
  if (kut.length) h += '<p class="rvsec">' + (r.yer === 'savunma' && !r.win ? kkL('Yağmalanan', 'Plundered') : kkL('Ganimet', 'Loot')) + '</p><div class="rvloot">' + kut.join('') + '</div>';
  if (r.kmk && r.kmk.length) h += '<p class="rvsec">' + kkL('Komutanlar', 'Commanders') + '</p><div class="rkmo">' + r.kmk.map(function (k) {
    const im = k.kart && typeof KOMK_RESIM !== 'undefined' && KOMK_RESIM[k.kart] ? '<img src="kucuk-krallik/komutan/' + k.kart + '.webp" alt="" loading="lazy">' : '<span>🎖️</span>';
    return '<span class="rkmc">' + im + '<span><b>' + kkEsc(k.ad) + ' <small>' + kkL('Sv ', 'Lv ') + k.sv + '</small></b><small>' + kkEsc(k.k || (k.e && k.e[0]) || '') + '</small></span></span>';
  }).join('') + '</div>';
  if (r.guc && G && typeof rgNedenler === 'function') {
    const N = rgNedenler(r, G), L = N.neden.slice(0, 2).concat(r.win ? [] : N.oneri.slice(0, 1).map(function (x) { return '💡' + x; }));
    const ik = function (x) { return /^💡/.test(x) ? ['💡', x.slice(2)] : /Sayıca|kalabalık|more soldiers/.test(x) ? ['👥', x] : /Güçlendirme|boosts/.test(x) ? ['💪', x] : /hasar|damage/.test(x) ? ['⚔️', x] : ['✦', x]; };
    if (L.length) h += '<p class="rvsec">' + (iyi ? kkL('Neden kazandın', 'Why you won') : kkL('Neden kaybettin', 'Why you lost')) + '</p><div class="rvchips">' + L.map(function (x) { const p = ik(x); return '<span class="rvchip"><i>' + p[0] + '</i><span>' + p[1] + '</span></span>'; }).join('') + '</div>';
  }
  else if (!r.guc && r.nd && r.nd.length) h += '<p class="rvsec">' + (iyi ? kkL('Neden kazandı', 'Why they won') : kkL('Neden kaybetti', 'Why they lost')) + '</p><div class="rvchips">' + r.nd.map(function (x) { return '<span class="rvchip"><i>✦</i><span>' + kkEsc(x) + '</span></span>'; }).join('') + '</div>'; // 17.311: paylaşılan rapor (düz yazı)
  return h;
}
function kkRapDetay(r) {
  let h = '<div class="rdet">';
  if (r.yer === 'siginma') {
    h += '<p class="eff">' + kkL('Baskın geldiğinde askerlerin savaşmadı, kimse ölmedi. Haydutlar köyü yağmaladı: ', 'Your soldiers did not fight when the raid came, nobody died. The raiders plundered the village: ') + '<b>' + kkEsc(kkRapLoot(r.loot) || kkL('hiçbir şey', 'nothing')) + '</b>.</p>' + (r.xy ? '<p class="eff">' + kkRapYerHtml(r) + '</p>' : '');
    if (kkTot(r.E0)) h += '<p class="eff">' + kkL('Düşman: ', 'Enemy: ') + kkEsc(Object.keys(r.E0).map(function (k) { return fmt(r.E0[k]) + ' ' + kkT(U[k] ? U[k].n : k); }).join(', ')) + '</p>';
    return h + '</div>';
  }
  const ac = !!kkRapDty[r.id];
  h += kkRapOzet(r);
  h += '<div class="rdty' + (ac ? '' : ' hide') + '" data-rdtyb="' + r.id + '">' + kkRapAyrinti(r) + '</div>';
  h += '<div class="btns wrapb" style="gap:6px;margin-top:8px">' + (r.sn && r.sn.length ? '<button class="sm g" data-rsah="' + r.id + '">▶ ' + kkL('Sahneyi izle', 'Watch the battle') + '</button>' : '') + (kkRapHedefVar(r) ? '<button class="sm g" data-rhed="' + r.id + '">🎯 ' + kkL('Hedefi aç', 'Open target') + '</button>' : '') +
    (typeof kkRapPaylasAc === 'function' ? '<button class="sm g" data-rpay="' + r.id + '">📤 ' + kkL('Paylaş', 'Share') + '</button>' : '') +
    '<button class="sm g" data-rdty="' + r.id + '">' + (ac ? '▴ ' + kkL('Özete dön', 'Back to summary') : '📋 ' + kkL('Detaylar', 'Details')) + '</button></div>';
  return h + '</div>';
}
function kkRapAyrinti(r) {
  let h = '';
  if (r.hay && typeof hayRapAyrinti === 'function') { h += hayRapAyrinti(r); if (r.hava && r.hava !== 'acik' && typeof HAVA !== 'undefined' && HAVA[r.hava]) h += '<p class="eff"><small>' + ikRes('hava-' + r.hava, HAVA[r.hava].i) + ' ' + kkL('Savaş sırasında hava: ' + HAVA[r.hava].n, 'Weather during the battle: ' + HAVA[r.hava].ne) + '</small></p>'; return h; }
  const ks = Object.keys(U).filter(function (k) { return (r.A0[k] || 0) || (r.E0[k] || 0); });
  if (ks.length && r.yer !== 'kusatma') {
    h += '<div class="rt"><table class="rtab"><tr><th>' + kkL('Asker', 'Unit') + '</th><th>' + kkL('Ordun', 'Yours') + '</th><th>' + kkL('Düşman', 'Enemy') + '</th></tr>' + ks.map(function (k) {
      const a0 = r.A0[k] || 0, a1 = r.A1[k] || 0, e0 = r.E0[k] || 0, e1 = r.E1[k] || 0;
      const hc = function (x0, x1) { return x0 ? fmt(x0) + ' → ' + fmt(x1) + (x0 > x1 ? ' <small class="rk">−' + fmt(x0 - x1) + '</small>' : '') : '–'; };
      return '<tr><td>' + kkEsc(kkT(U[k].n)) + '</td><td>' + hc(a0, a1) + '</td><td>' + hc(e0, e1) + '</td></tr>';
    }).join('') + '<tr class="rtop"><td>' + kkL('Toplam', 'Total') + '</td><td>' + fmt(kkTot(r.A0)) + ' → ' + fmt(kkTot(r.A1)) + '</td><td>' + fmt(kkTot(r.E0)) + ' → ' + fmt(kkTot(r.E1)) + '</td></tr></table></div>';
  } else if (r.yer === 'kusatma' && kkTot(r.A0)) {
    h += '<p class="eff">' + kkL('Ordun: ', 'Your army: ') + fmt(kkTot(r.A0)) + ' → ' + fmt(kkTot(r.A1)) + '</p>';
  }
  if (r.kmk && r.kmk.length) h += '<p class="rbas">🎖️ ' + kkL('Komutanlar', 'Commanders') + '</p><div class="rkm">' + r.kmk.map(function (k) {
    const im = k.kart && typeof KOMK_RESIM !== 'undefined' && KOMK_RESIM[k.kart] ? '<img src="kucuk-krallik/komutan/' + k.kart + '.webp" alt="" loading="lazy">' : '<span>🎖️</span>';
    const rol = [k.bas ? kkL('Lider komutan', 'Lead commander') : '', k.sef ? kkL('Seferde', 'On the march') : ''].filter(Boolean).join(' · ');
    return '<div class="rkmk">' + im + '<div><b>' + kkEsc(k.ad) + ' <small>' + kkL('Sv ', 'Lv ') + k.sv + (k.y ? ' · ' + '★'.repeat(Math.min(5, k.y)) : '') + '</small></b><small class="rkmr">' + kkEsc(rol) + '</small><ul>' + (k.e || []).map(function (x) { return '<li>' + kkEsc(x) + '</li>'; }).join('') + '</ul></div></div>';
  }).join('') + '</div>';
  else if (r.kah && r.kah.length) h += '<p class="eff">' + kkL('Komutanlar: ', 'Commanders: ') + kkEsc(r.kah.join(', ')) + '</p>';
  if (r.tak && r.dtak && typeof takAd === 'function') { const sn = takSonuc(r.tak, r.dtak); h += '<p class="eff">' + kkL('Taktik: ', 'Tactic: ') + '<b>' + kkEsc(takAd(r.tak)) + '</b>' + kkL(' · düşman ', ' · enemy ') + kkEsc(takAd(r.dtak)) + ' → ' + (sn > 0 ? kkL('üstün geldin (güç +%20)', 'you had the edge (power +20%)') : sn < 0 ? kkL('düşman üstün geldi (güç −%15)', 'the enemy had the edge (power −15%)') : kkL('üstünlük yok', 'no edge')) + '</p>'; }
  h += kkRapGrafik(r);
  if (r.mx) {
    const mv = Object.keys(r.mx).map(function (key) { const ben = key[0] === 'A', p = key.slice(2).split('>'), a = p[0], d = p[1]; return { x: r.mx[key], ben: ben, a: a, d: d, m: U[a] && U[d] ? mul(a, d) : 1 }; }).filter(function (v) { return v.x > 0 && U[v.a] && U[v.d]; }).sort(function (p, q) { return q.x - p.x; }).slice(0, 4);
    if (mv.length) h += '<p class="rbas">' + kkL('En çok hasar verenler', 'Biggest hitters') + '</p><ul class="rl">' + mv.map(function (v) { return '<li>' + (v.ben ? '🔵 ' : '🔴 ') + kkEsc(kkT(U[v.a].n)) + ' → ' + kkEsc(kkT(U[v.d].n)) + ': ' + fmt(v.x) + kkL(' hasar', ' dmg') + (v.m > 1 ? ' <small class="rust">' + kkL('üstün ×2', 'strong ×2') + '</small>' : v.m < 1 ? ' <small class="rk">' + kkL('zayıf ×½', 'weak ×½') + '</small>' : '') + '</li>'; }).join('') + '</ul>';
  }
  h += r._pay ? '' : r.guc && typeof rgHtml === 'function' ? rgHtml(r) : kkRapOneri(r); // paylaşılan raporda bakanın ordusuna göre öneri yok
  if (r.hava && r.hava !== 'acik' && typeof HAVA !== 'undefined' && HAVA[r.hava]) h += '<p class="eff"><small>' + ikRes('hava-' + r.hava, HAVA[r.hava].i) + ' ' + kkL('Savaş sırasında hava: ' + HAVA[r.hava].n, 'Weather during the battle: ' + HAVA[r.hava].ne) + '</small></p>';
  h += kkRapTurHtml(r);
  return h;
}
function kkRapHedefVar(r) {
  try { if (r.yer !== 'saldiri' || !r.kind) return false; return !!kkRapHedef(r); } catch (e) { return false; }
}
function kkRapHedef(r) {
  return wEnts().find(function (e) {
    if (e.k !== r.kind) return false;
    if (r.kind === 'wave') return true;
    if (r.kind === 'ter') return e.id === r.hedef && !e.own && e.open;
    if (r.kind === 'lord') return e.l.id === r.hedef && !e.l.beaten;
    if (r.kind === 'obj') return e.o.id === r.hedef;
    return false;
  });
}
function kkRapPosta(r) { return postaListe().find(function (m) { return m.rid === r.id; }); }
/* Savaş sekmesinde son 3 savaş; tamamı posta kutusunda */
function raporHtml() {
  const L = Array.isArray(S.raporlar) ? S.raporlar : [];
  let h = '<div class="top"><h3>' + kartIk('sonsavas', '📜') + ' ' + kkL('Son savaşlar', 'Recent battles') + '</h3>';
  if (!L.length) return h + '</div><p class="eff" style="margin:6px 0 0">' + kkL('Henüz savaş yok. Bir hedefe sefer gönderdiğinde ya da bir baskını savunduğunda raporu posta kutuna gelir.', 'No battles yet. Reports arrive in your mailbox once you send a march or defend a raid.') + '</p>';
  const son = L.slice(0, 10), z = son.filter(function (r) { return r.win && r.yer !== 'siginma'; }).length, y = son.length - z;
  h += '<span class="lv">' + kkL('son ' + son.length + ': ', 'last ' + son.length + ': ') + z + ' ✓ · ' + y + ' ✗</span></div>';
  h += L.slice(0, 3).map(function (r) { const m = kkRapPosta(r); return kkRapSatir(r, m && !m.ok) + (kkRapAcik === r.id ? kkRapDetay(r) : ''); }).join('');
  const sv = postaListe().filter(function (m) { return (m.tur === 'savas' || m.tur === 'savunma') && !m.ok; }).length;
  h += '<button class="sm g rmore" data-rposta="1">✉️ ' + kkL('Tüm raporlar posta kutusunda', 'All reports are in your mailbox') + (sv ? ' · ' + kkL(sv + ' okunmamış', sv + ' unread') : '') + '</button>';
  return h;
}
function raporRender() {
  const el = $('raporv'); if (!el) return;
  const h = raporHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function raporInit() {
  if (!kkRapDty._bag) { kkRapDty._bag = 1; document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button[data-rdty]'); if (!b) return; e.stopPropagation();
    const id = b.dataset.rdty, kutu = b.closest('.rdet'), d = kutu && kutu.querySelector('.rdty'); if (!d) return;
    const ac = d.classList.contains('hide'); d.classList.toggle('hide', !ac); if (ac) kkRapDty[id] = 1; else { delete kkRapDty[id]; try { kutu.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) { } }
    b.textContent = ac ? '▴ ' + kkL('Özete dön', 'Back to summary') : '📋 ' + kkL('Detaylar', 'Details');
  }, true); }
  const el = $('raporv'); if (!el || el._bag) return; el._bag = 1;
  el.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rap) { const id = +b.dataset.rap; kkRapAcik = kkRapAcik === id ? null : id; const r = (S.raporlar || []).find(function (x) { return x.id === id; }), m = r && kkRapPosta(r); if (m && kkRapAcik) postaOkundu(m.id); el._h = ''; raporRender(); return; }
    if (b.dataset.rposta) { postaAc('hep'); return; }
    if (b.dataset.rfil) { kkRapFiltre = b.dataset.rfil; kkRapAcik = null; el._h = ''; raporRender(); return; }
    if (b.dataset.rtum) { kkRapTum = !kkRapTum; el._h = ''; raporRender(); return; }
    if (b.dataset.rsah) { const r = (S.raporlar || []).find(function (x) { return x.id === +b.dataset.rsah; }); if (r) kkSahneOyna({ izle: 1, ad: r.ad, kind: r.kind, cap: { A0: r.A0, B0: r.E0, A1: r.A1, B1: r.E1, sn: r.sn, hay: r.hay }, win: r.yer === 'kusatma' ? true : r.win, rep: false, col: r.col }); return; }
    if (b.dataset.rhed) { const r = (S.raporlar || []).find(function (x) { return x.id === +b.dataset.rhed; }); const t = r && kkRapHedef(r); if (t) { wSelect(t); const hv = $('hedefv'); if (hv) { hv._h = ''; render(); const c = hv.querySelector('.hsel'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } } return; }
  });
}
/* savaş sahnesindeki "Raporu gör": posta kutusunda o savaşın mektubunu açar */
function kkRapGoster(id) {
  const r = (S.raporlar || []).find(function (x) { return x.id === id; }) || (S.raporlar || [])[0];
  const m = r && kkRapPosta(r);
  postaAc(m ? m.tur : 'savas', m ? m.id : null);
}

/* ================= TUR TUR SAVAŞ =================
   Detaylar'ın altında "⚔️ Tur tur savaş": her turda ne olduğu tek cümle + o turun kaybı.
   Olaysız turlar tek satırda birleşir; bir satıra dokununca birlik birlik sayılar açılır.
   Olaylar savaş kurallarından çıkarılır (savasdizilis.js): ilk tur ok yağmuru, ön safların çarpışması,
   süvarinin 3. turda kanattan dalması, ön safın çökmesi, birliğin tükenmesi, savaşın sonu. */
const kkRapTurA = {}, kkRapTurS = {};
const RT_ON = ['inf', 'spear', 'cav'], RT_ARKA = ['arch', 'cat'];
function kkRapTurOlay(r) {
  const T = r.tl, K = T.k, n = T.s.length, ix = {}; K.forEach(function (k, i) { ix[k] = i; });
  const dz = function (o) { return K.map(function (k) { return Math.round((o && o[k]) || 0); }); };
  const say = function (a, L) { return L.reduce(function (t, k) { return t + (ix[k] != null ? a[ix[k]] || 0 : 0); }, 0); };
  const top = function (a) { return a.reduce(function (t, x) { return t + x; }, 0); };
  const ad = function (k) { return kkT(U[k] ? U[k].n : k); };
  const vur = function (key, x, ben) { if (!key || !(x > 0)) return null; const p = key.split('>'), m = U[p[0]] && U[p[1]] ? mul(p[0], p[1]) : 1; return { ben: ben, a: p[0], d: p[1], x: x, m: m }; };
  const L = [];
  for (let i = 0; i < n; i++) {
    const PA = i ? T.s[i - 1][0] : dz(r.A0), PE = i ? T.s[i - 1][1] : dz(r.E0), CA = T.s[i][0], CE = T.s[i][1], o = [];
    if (i === 0) {
      if (say(PA, ['arch']) + say(PE, ['arch']) > 0) o.push('🏹 ' + kkL('Okçular yaklaşan orduya ok yağdırdı (×1,5); piyade ve mızrakçı henüz çarpışmadı (×½).', 'Archers rained arrows on the approaching army (×1.5); infantry and spearmen had not yet clashed (×½).'));
      else o.push('🚩 ' + kkL('Ordular yaklaştı; piyade ve mızrakçı henüz tam çarpışmadı (×½).', 'The armies closed in; infantry and spearmen had not fully clashed yet (×½).'));
    }
    if (i === 1 && say(PA, ['inf', 'spear']) && say(PE, ['inf', 'spear'])) o.push('⚔️ ' + kkL('Ön saflar çarpıştı.', 'The front lines clashed.'));
    if (i === 2) {
      if (say(PA, ['cav']) && say(PE, RT_ON) && say(PE, RT_ARKA)) o.push('🐎 ' + kkL('Süvarilerin kanattan dolaşıp düşmanın arka safına daldı.', 'Your cavalry swept round the flank into the enemy’s back line.'));
      if (say(PE, ['cav']) && say(PA, RT_ON) && say(PA, RT_ARKA)) o.push('🐎 ' + kkL('Düşman süvarisi kanattan dolaşıp arka safına daldı.', 'Enemy cavalry swept round the flank into your back line.'));
    }
    if (say(PE, RT_ON) && !say(CE, RT_ON) && say(CE, RT_ARKA)) o.push('💥 ' + kkL('Düşmanın ön safı çöktü; arka safı açıkta kaldı.', 'The enemy front collapsed; its back line is exposed.'));
    if (say(PA, RT_ON) && !say(CA, RT_ON) && say(CA, RT_ARKA)) o.push('💥 ' + kkL('Ön safın çöktü; okçu ve katapultların açıkta kaldı.', 'Your front collapsed; your archers and catapults are exposed.'));
    // ordunun yarısı ve dörtte üçü düştüğünde: uzun yıpratmayı bölen dönüm noktaları
    const A0t = top(dz(r.A0)) || 1, E0t = top(dz(r.E0)) || 1;
    [[.5, kkL('yarısı', 'half'), 'yari'], [.25, kkL('dörtte üçü', 'three quarters'), 'ceyrek']].forEach(function (e) {
      if (top(PE) > E0t * e[0] && top(CE) <= E0t * e[0] && top(CE) > 0) o.push('🔴 ' + kkL('Düşman ordusunun ' + e[1] + ' düştü.', e[1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' of the enemy army has fallen.'));
      if (top(PA) > A0t * e[0] && top(CA) <= A0t * e[0] && top(CA) > 0) o.push('🔵 ' + kkL('Ordunun ' + e[1] + ' düştü.', e[1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' of your army has fallen.'));
    });
    const tuk = function (P, C) { return K.filter(function (k, j) { return P[j] > 0 && !C[j]; }).map(ad); };
    const te = tuk(PE, CE), ta = tuk(PA, CA), sonA = !top(CA), sonE = !top(CE), son = i === n - 1;
    if (te.length && !(son && sonE)) o.push('🔴 ' + (te.length > 1 ? kkL('Düşmanın tükenen asker türleri: ', 'Enemy units wiped out: ') : kkL('Düşmanın tükenen asker türü: ', 'Enemy unit wiped out: ')) + te.join(', ') + '.');
    if (ta.length && !(son && sonA)) o.push('🔵 ' + (ta.length > 1 ? kkL('Tükenen asker türlerin: ', 'Your units wiped out: ') : kkL('Tükenen asker türün: ', 'Your unit wiped out: ')) + ta.join(', ') + '.');
    if (son) {
      if (sonA && sonE) o.push('☠️ ' + kkL('İki ordu da son askerine kadar düştü.', 'Both armies fell to the last soldier.'));
      else if (sonE) o.push('🏆 ' + kkL('Son düşman askeri düştü.', 'The last enemy soldier fell.'));
      else if (sonA) o.push('💀 ' + kkL('Ordunun son askeri düştü.', 'Your last soldier fell.'));
      else if (n >= 60) o.push('⏳ ' + kkL('60 tur doldu; iki ordu da ayakta, savaş bitti.', '60 rounds passed; both armies still stand, the battle is over.'));
    }
    const h = T.h[i] || [], va = vur(h[0], h[1], true), ve = vur(h[2], h[3], false);
    L.push({ i: i, o: o, PA: PA, PE: PE, CA: CA, CE: CE, v: [va, ve].filter(Boolean),
      ka: Math.max(0, top(PA) - top(CA)), ke: Math.max(0, top(PE) - top(CE)) });
  }
  return L;
}
/* olaysız ardışık turları birleştir */
function kkRapTurGrup(L) {
  const G = []; let q = null;
  L.forEach(function (t) {
    if (t.o.length) { q = null; G.push({ a: t.i, b: t.i, L: [t] }); return; }
    if (q) { q.b = t.i; q.L.push(t); } else { q = { a: t.i, b: t.i, L: [t], sessiz: 1 }; G.push(q); }
  });
  return G;
}
function kkRapVurMetin(v) {
  return (v.ben ? '🔵 ' : '🔴 ') + kkEsc(kkT(U[v.a].n)) + ' → ' + kkEsc(kkT(U[v.d].n)) + ' ' + fmt(v.x) + kkL(' hasar', ' dmg') + (v.m > 1 ? ' <small class="rust">×2</small>' : v.m < 1 ? ' <small class="rk">×½</small>' : '');
}
function kkRapTurSatir(r, g, K) {
  const ilk = g.L[0], sonT = g.L[g.L.length - 1], key = r.id + ':' + g.a, ac = !!kkRapTurS[key];
  const ka = g.L.reduce(function (t, x) { return t + x.ka; }, 0), ke = g.L.reduce(function (t, x) { return t + x.ke; }, 0);
  const no = g.a === g.b ? (g.a + 1) + kkL('. tur', ' · round') : (g.a + 1) + '–' + (g.b + 1) + kkL('. turlar', ' · rounds');
  // en çok vuranlar: tek turda o turun, grupta en büyük olanlar
  let V = []; g.L.forEach(function (t) { V = V.concat(t.v); });
  const enB = function (ben) { return V.filter(function (v) { return v.ben === ben; }).sort(function (p, q) { return q.x - p.x; })[0]; };
  const vb = enB(true), ve = enB(false);
  // olaysız satırda en çok vuran, olaylı satırda yalnız ×2 üstünlükle vuran öne çıkar
  const aday = [vb, ve].filter(function (v) { return v && (g.sessiz || v.m > 1); }).sort(function (p, q) { return q.x - p.x; })[0];
  let metin = kkEsc(g.sessiz ? kkL('Karşılıklı yıpratma.', 'Trading blows.') : ilk.o.join(' '));
  if (aday) metin += ' <small class="rtv">' + kkL('En çok vuran: ', 'Top hitter: ') + kkRapVurMetin(aday) + '</small>';
  let d = '<table class="rtab rttab"><tr><th>' + kkL('Asker', 'Unit') + '</th><th>🔵 ' + kkL('Ordun', 'Yours') + '</th><th>🔴 ' + kkL('Düşman', 'Enemy') + '</th></tr>';
  K.forEach(function (k, j) {
    const a0 = ilk.PA[j], a1 = sonT.CA[j], e0 = ilk.PE[j], e1 = sonT.CE[j]; if (!a0 && !e0) return;
    const hc = function (x0, x1) { return x0 ? (x0 > x1 ? '<span class="rk">−' + fmt(x0 - x1) + '</span>' : '−0') + ' <small>(' + kkL('kalan ', 'left ') + fmt(x1) + ')</small>' : '–'; };
    d += '<tr><td>' + kkEsc(kkT(U[k] ? U[k].n : k)) + '</td><td>' + hc(a0, a1) + '</td><td>' + hc(e0, e1) + '</td></tr>';
  });
  d += '</table>';
  const vl = [vb, ve].filter(Boolean);
  if (vl.length) d += '<p class="eff rtvl"><small>' + kkL('En çok vuranlar', 'Top hitters') + (g.a !== g.b ? kkL(' (tek turda)', ' (in one round)') : '') + ': ' + vl.map(kkRapVurMetin).join(' · ') + '</small></p>';
  return '<button class="rtr' + (g.sessiz ? ' rts' : '') + (ac ? ' acik' : '') + '" data-rtr="' + key + '" aria-expanded="' + ac + '"><span class="rtn">' + no + '</span><span class="rtm">' + metin + '</span><span class="rtk">🔴 −' + fmt(ke) + ' · 🔵 −' + fmt(ka) + '</span></button><div class="rtd' + (ac ? '' : ' hide') + '">' + d + '</div>';
}
function kkRapTurHtml(r) {
  if (r.yer === 'siginma' || r.yer === 'kusatma' || !r.tur) return '';
  if (!r.tl || !r.tl.s || !r.tl.s.length) return '<p class="eff rtyok"><small>⚔️ ' + kkL('Bu savaşın tur kaydı yok. Tur kaydı son ' + RAP_TUR + ' savaşta ve posta kutusunda yıldızladığın en çok ' + RAP_YILDIZ + ' savaş raporunda saklanır.', 'No round log for this battle. Round logs are kept for the last ' + RAP_TUR + ' battles and for up to ' + RAP_YILDIZ + ' battle reports you star in your mailbox.') + '</small></p>';
  const ac = !!kkRapTurA[r.id], n = r.tl.s.length;
  let h = '<div class="rtw"><button class="sm g rturb" data-rtur="' + r.id + '" aria-expanded="' + ac + '">⚔️ ' + kkL('Tur tur savaş', 'Round by round') + ' · ' + n + kkL(' tur', ' rounds') + ' <span aria-hidden="true">' + (ac ? '▴' : '▾') + '</span></button>';
  if (ac) {
    let L = []; try { L = kkRapTurOlay(r); } catch (e) { console.error('tur', e); }
    h += '<div class="rtur">' + kkRapTurGrup(L).map(function (g) { return kkRapTurSatir(r, g, r.tl.k); }).join('') +
      (r._pay ? '' : '<p class="eff rtnot"><small>') + (r._pay ? '' : kkRapYildizli(r) ? '⭐ ' + kkL('Yıldızlı rapor: tur kaydı ve ayrıntıları silinmez.', 'Starred report: its round log and details are never deleted.') : kkL('Tur kaydı son ' + RAP_TUR + ' savaşta saklanır. Posta kutusunda yıldızlarsan (en çok ' + RAP_YILDIZ + ' savaş raporu) hiç silinmez.', 'Round logs are kept for the last ' + RAP_TUR + ' battles. Star it in your mailbox (up to ' + RAP_YILDIZ + ' battle reports) to keep it for good.')) + (r._pay ? '' : '</small></p>') + '</div>';
  }
  return h + '</div>';
}
/* tur tur düğmeleri hem Savaş sekmesinde hem posta kutusunda çalışır: bu yüzden belge düzeyinde dinlenir */
(function () {
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button[data-rtur],button[data-rtr]'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.rtur) {
      const id = +b.dataset.rtur, r = (S.raporlar || []).find(function (x) { return x.id === id; }) || (window.kkRapPayL || {})[id]; if (!r) return; // 17.312: paylaşılan rapor da
      if (kkRapTurA[id]) delete kkRapTurA[id]; else kkRapTurA[id] = 1;
      const w = b.closest('.rtw'); if (w) w.outerHTML = kkRapTurHtml(r);
      return;
    }
    const key = b.dataset.rtr, d = b.nextElementSibling; if (!d) return;
    const ac = d.classList.contains('hide'); d.classList.toggle('hide', !ac); b.classList.toggle('acik', ac); b.setAttribute('aria-expanded', ac);
    if (ac) kkRapTurS[key] = 1; else delete kkRapTurS[key];
  }, true);
})();
