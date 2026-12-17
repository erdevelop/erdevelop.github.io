/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · savaş raporu paylaşma (17.311)
   Erdal: savaş raporlarına Paylaş düğmesi; sohbete raporun kendi görünümüyle, WhatsApp vb. için resim olarak.
   · Rapor detayında (Savaş sekmesi ve posta kutusu) 📤 Paylaş: pencerede raporun resmi hazırlanır (önizleme),
     🌍 Dünya / 🛡️ Lonca sohbetine gönder, 🖼️ Resim olarak paylaş (Web Share API, dosya), ⬇️ İndir.
   · Sohbete giden mesaj: m = kısa başlık (eski sürümler bunu yazı olarak görür), r = raporun sıkıştırılmış JSON'u (≤ RP_MAX harf).
     Sohbette rapor kartı olarak görünür; dokununca raporun özeti (karşı karşıya görünüm) açılır.
   · Gelen rapor başka oyuncudan gelir: kkRapTemiz her alanı süzer (yalnız bilinen asker türleri, sayılar, renk biçimi, kısa yazılar).
   · Resim canvas ile çizilir (foreignObject kullanılmaz; iPhone Safari'de tuvali kirletiyordu). */

const RP_MAX = 3000, RP_YER = { saldiri: 1, savunma: 1, kusatma: 1, canavar: 1, siginma: 1, misilleme: 1 };

/* ---------- paket: raporu sohbete sığacak hale getir ---------- */
function kkRapDuz(t) { return String(t || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim(); }
function kkRapPaket(r) {
  const p = { v: 1, yer: r.yer, kind: r.kind || '', ad: kkT(r.ad || ''), win: r.win ? 1 : 0, A0: r.A0 || {}, A1: r.A1 || {}, E0: r.E0 || {}, E1: r.E1 || {}, t: r.t || Date.now() };
  ['tur', 'hasar', 'yarali'].forEach(function (k) { if (r[k]) p[k] = Math.round(r[k]); });
  ['yikildi', 'ali', 'cesur'].forEach(function (k) { if (r[k]) p[k] = 1; });
  if (r.loot) p.loot = r.loot;
  if (r.col) p.col = r.col;
  if (r.hay) { const h = r.hay; p.hay = { t: h.t, i: h.i, n: h.n, can0: h.can0, c1: h.c1, c2: h.c2, vur: h.vur, z: h.z, zy: h.zy ? [h.zy[0]] : undefined }; }
  if (r.kmk && r.kmk.length) p.kmk = r.kmk.slice(0, 5).map(function (k) { return { kart: k.kart, ad: k.ad, sv: k.sv, y: k.y, k: String(k.k || (k.e && k.e[0]) || '').slice(0, 60) }; });
  try {
    const G = r.guc && typeof rgGuc === 'function' ? rgGuc(r) : null;
    if (G && G.oran < 9) p.go = Math.round(G.oran * 100) / 100;
    if (G && typeof rgNedenler === 'function') { const N = rgNedenler(r, G); p.nd = N.neden.slice(0, 2).map(kkRapDuz).filter(Boolean).map(function (x) { return x.slice(0, 140); }); }
  } catch (e) { }
  const ad = typeof benimAd === 'function' ? benimAd('') : ''; if (ad) p.kim = String(ad).slice(0, 24);
  if (r.sn && r.sn.length) p.sn = r.sn;
  let s = JSON.stringify(p);
  if (s.length > RP_MAX) { delete p.sn; s = JSON.stringify(p); }
  if (s.length > RP_MAX) { delete p.nd; (p.kmk || []).forEach(function (k) { delete k.k; }); s = JSON.stringify(p); }
  if (s.length > RP_MAX) { delete p.kmk; s = JSON.stringify(p); }
  return s.length > RP_MAX ? '' : s;
}

/* ---------- süzgeç: başkasından gelen paketi güvenli rapora çevir ---------- */
function kkRapSay(x, mx) { x = +x; return isFinite(x) ? Math.max(0, Math.min(mx || 1e12, Math.round(x))) : 0; }
function kkRapYazi(x, n) { x = kkRapDuz(String(x == null ? '' : x)).slice(0, n || 40); return typeof skKotu === 'function' && skKotu(x) ? '' : x; }
function kkRapOrdu(o) { const r = {}; if (o && typeof o === 'object') for (const k in U) { const v = kkRapSay(o[k]); if (v) r[k] = v; } return r; }
function kkRapTemiz(s) {
  let p; try { p = typeof s === 'string' ? JSON.parse(s) : s; } catch (e) { return null; }
  if (!p || typeof p !== 'object') return null;
  const r = { _pay: 1, id: 0, yer: RP_YER[p.yer] ? p.yer : 'saldiri', kind: /^[a-z]{1,12}$/.test(p.kind || '') ? p.kind : '', ad: kkRapYazi(p.ad, 40) || '?', win: !!p.win,
    A0: kkRapOrdu(p.A0), A1: kkRapOrdu(p.A1), E0: kkRapOrdu(p.E0), E1: kkRapOrdu(p.E1), t: Math.min(Date.now(), kkRapSay(p.t, 1e14)) || Date.now() };
  ['tur', 'hasar', 'yarali'].forEach(function (k) { const v = kkRapSay(p[k]); if (v) r[k] = v; });
  ['yikildi', 'ali', 'cesur'].forEach(function (k) { if (p[k]) r[k] = true; });
  if (p.loot && typeof p.loot === 'object') { const l = {}; let v_ = 0; for (const k in RAP_RAD) { const v = +p.loot[k]; if (isFinite(v) && v) { l[k] = Math.max(-1e12, Math.min(1e12, Math.round(v))); v_ = 1; } } const rl = kkRapSay(p.loot.rel, 1e6); if (rl) { l.rel = rl; v_ = 1; } if (v_) r.loot = l; }
  if (typeof p.col === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(p.col)) r.col = p.col;
  if (p.hay && typeof p.hay === 'object') {
    const h = p.hay, n = Array.isArray(h.n) ? h.n : [];
    r.hay = { t: /^[a-z]{1,12}$/.test(h.t || '') ? h.t : '', i: typeof h.i === 'string' && /^[^<>&"'\\]{1,8}$/.test(h.i) ? h.i : '🐾', n: [kkRapYazi(n[0], 30) || '?', kkRapYazi(n[1] || n[0], 30) || '?'],
      can0: kkRapSay(h.can0), c1: kkRapSay(h.c1), c2: kkRapSay(h.c2), vur: kkRapSay(h.vur), z: Math.max(0, Math.min(1, +h.z || 0)) };
    if (Array.isArray(h.zy) && U[h.zy[0]]) r.hay.zy = [h.zy[0]];
  }
  if (Array.isArray(p.kmk)) r.kmk = p.kmk.slice(0, 5).filter(function (k) { return k && typeof k === 'object'; }).map(function (k) {
    return { kart: /^[a-zA-Z0-9_-]{1,40}$/.test(k.kart || '') ? k.kart : '', ad: kkRapYazi(k.ad, 30) || '?', sv: kkRapSay(k.sv, 999) || 1, y: kkRapSay(k.y, 5), k: kkRapYazi(k.k, 60) };
  });
  if (r.kmk && !r.kmk.length) delete r.kmk;
  const go = +p.go; if (isFinite(go) && go > 0 && go < 9) r.go = go;
  if (Array.isArray(p.nd)) { r.nd = p.nd.slice(0, 2).map(function (x) { return kkRapYazi(x, 140); }).filter(Boolean); if (!r.nd.length) delete r.nd; }
  if (Array.isArray(p.sn)) { r.sn = p.sn.slice(0, 20).filter(Array.isArray).map(function (x) { return [kkRapOrdu(x[0]), kkRapOrdu(x[1])]; }); if (!r.sn.length) delete r.sn; }
  r._kim = kkRapYazi(p.kim, 24) || 'Lord';
  return r;
}
function kkRapBaslik(r) { return '⚔️ ' + kkT(r.ad || '') + ' · ' + kkRapSonuc(r); }
function kkRapToplam(r) { return r.hay ? '' : fmt(kkTot(r.A0)) + ' vs ' + fmt(kkTot(r.E0)); }

/* ---------- sohbette rapor kartı ---------- */
function kkRapSohbetKart(x, i) {
  let r = x._rp; if (r === undefined) r = x._rp = kkRapTemiz(x.r);
  if (!r) return '';
  const iyi = kkRapIyi(r);
  return '<button type="button" class="skRk' + (iyi ? '' : ' kot') + '" data-skr="' + i + '"><span class="skRi">' + kkRapIkon(r) + '</span><span class="skRt"><b>' + kkEsc(r.ad) + '</b><small>' + kkEsc(kkRapSonuc(r)) + (kkRapToplam(r) ? ' · ' + kkEsc(kkRapToplam(r)) : '') + '</small></span><span class="skRa">📜 ' + kkL('Aç', 'Open') + '</span></button>';
}
function kkRapPaylasGoster(x) {
  let r = x._rp; if (r === undefined) r = x._rp = kkRapTemiz(x.r);
  if (!r) return toast(kkL('Bu rapor açılamadı', 'This report could not be opened'));
  if (x.ben) r._kim = '';
  const bas = '📜 ' + kkL('Savaş raporu', 'Battle report') + (r._kim ? ' · ' + kkEsc(r._kim) : '');
  const h = '<div class="rdet rppan">' + kkRapOzet(r) + '<p class="eff" style="margin:8px 0 0"><small>' + kkEsc(kkRapZaman(r.t)) + '</small></p>' +
    '<div class="btns wrapb" style="gap:6px;margin-top:8px">' + (r.sn && r.sn.length ? '<button class="sm g" data-rpsah="1">▶ ' + kkL('Sahneyi izle', 'Watch the battle') + '</button>' : '') +
    '<button class="sm g" data-rpres="1">🖼️ ' + kkL('Resim olarak paylaş', 'Share as image') + '</button></div></div>';
  kkMAc(bas, h, function (e, b) {
    if (!b) return;
    if (b.dataset.rpsah) kkSahneOyna({ izle: 1, ad: r.ad, kind: r.kind, cap: { A0: r.A0, B0: r.E0, A1: r.A1, B1: r.E1, sn: r.sn, hay: r.hay }, win: r.yer === 'kusatma' ? true : r.win, rep: false, col: r.col });
    if (b.dataset.rpres) kkRapPaylasAc(r);
  });
}

/* ---------- paylaş penceresi ---------- */
var kkRpDurum = null; // { r, blob, url, dosya }
function kkRapPaylasAc(r) {
  if (kkRpDurum && kkRpDurum.url) try { URL.revokeObjectURL(kkRpDurum.url); } catch (e) { }
  const D = kkRpDurum = { r: r };
  const yab = !!r._pay, lon = typeof tyKod === 'function' && !!tyKod();
  const h = '<div class="rpw"><div class="rpon"><span>' + kkL('Resim hazırlanıyor…', 'Preparing image…') + '</span></div>' +
    (yab ? '' : '<p class="rvsec">' + kkL('Sohbete gönder', 'Send to chat') + '</p><div class="btns wrapb" style="gap:6px"><button class="sm" data-rps="d">🌍 ' + kkL('Dünya', 'World') + '</button><button class="sm" data-rps="l"' + (lon ? '' : ' disabled title="' + kkL('Loncan yok', 'No guild') + '"') + '>🛡️ ' + kkL('Lonca', 'Guild') + '</button></div>') +
    '<p class="rvsec">' + kkL('Resim olarak', 'As an image') + '</p><div class="btns wrapb" style="gap:6px"><button class="sm" data-rpr="1" disabled>📤 ' + kkL('Paylaş (WhatsApp…)', 'Share (WhatsApp…)') + '</button><button class="sm g" data-rpi="1" disabled>⬇️ ' + kkL('İndir', 'Download') + '</button></div>' +
    '<p class="eff" style="margin:8px 0 0"><small>' + (yab ? kkL('Resim, raporu WhatsApp gibi uygulamalarda paylaşmak içindir.', 'The image is for sharing the report in apps like WhatsApp.')
      : kkL('Sohbette rapor kartı olarak görünür; dokunan herkes bu özeti açar. Resim WhatsApp gibi uygulamalar içindir.', 'It shows in chat as a report card that anyone can tap to open this summary. The image is for apps like WhatsApp.')) + '</small></p></div>';
  const m = kkMAc('📤 ' + kkL('Raporu paylaş', 'Share report'), h, function (e, b) {
    if (!b || b.disabled) return;
    if (b.dataset.rps) return kkRapSohbeteGonder(r, b.dataset.rps, b);
    if (b.dataset.rpr) return kkRapResimPaylas(D);
    if (b.dataset.rpi) return kkRapResimIndir(D);
  });
  kkRapResim(r).then(function (blob) {
    if (kkRpDurum !== D) return;
    D.blob = blob; D.url = URL.createObjectURL(blob);
    try { D.dosya = new File([blob], kkRapDosyaAd(r), { type: 'image/png' }); } catch (e) { D.dosya = null; }
    const on = m.querySelector('.rpon'); if (on) on.innerHTML = '<img src="' + D.url + '" alt="' + kkL('Rapor resmi', 'Report image') + '">';
    m.querySelectorAll('[data-rpr],[data-rpi]').forEach(function (x) { x.disabled = false; });
    if (!kkRapPaylasVar(D)) { const p = m.querySelector('[data-rpr]'); if (p) p.classList.add('hide'); const i = m.querySelector('[data-rpi]'); if (i) i.classList.remove('g'); }
  }).catch(function (e) { console.error('rapor resmi', e); const on = m.querySelector('.rpon'); if (on && kkRpDurum === D) on.innerHTML = '<span>' + kkL('Resim hazırlanamadı', 'The image could not be prepared') + '</span>'; });
}
function kkRapDosyaAd(r) { const d = new Date(r.t || Date.now()), z = function (n) { return (n < 10 ? '0' : '') + n; }; return 'kucuk-krallik-rapor-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + '.png'; }
function kkRapPaylasVar(D) { try { return !!(D.dosya && navigator.canShare && navigator.share && navigator.canShare({ files: [D.dosya] })); } catch (e) { return false; } }
function kkRapResimPaylas(D) {
  if (!D.blob) return;
  if (!kkRapPaylasVar(D)) return kkRapResimIndir(D);
  // dosya önceden hazır: iPhone'da paylaşım dokunuşun içinde çağrılmalı (await sonrası izin düşer)
  navigator.share({ files: [D.dosya], title: kkL('Küçük Krallık savaş raporu', 'Little Kingdom battle report'), text: kkRapBaslik(D.r) + ' · erdevelop.com/GameKingdom10.html' })
    .then(function () { try { sfx('tap'); } catch (e) { } })
    .catch(function (e) { if (e && e.name === 'AbortError') return; kkRapResimIndir(D); });
}
function kkRapResimIndir(D) {
  if (!D.url) return;
  const a = document.createElement('a'); a.href = D.url; a.download = kkRapDosyaAd(D.r); a.rel = 'noopener';
  document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
  toast('⬇️ ' + kkL('Rapor resmi indirildi', 'Report image downloaded'));
}
async function kkRapSohbeteGonder(r, sek, b) {
  const pk = kkRapPaket(r); if (!pk) return toast(kkL('Bu rapor sohbete sığmadı', 'This report is too large for chat'));
  let m = kkRapBaslik(r); m = (typeof skHazirla === 'function' ? skHazirla(m) : m).slice(0, 140);
  if (b) b.disabled = true;
  let hata = '';
  try {
    if (sek === 'l') hata = typeof tyYaziGonder === 'function' ? tyYaziGonder(m, pk) : 'x';
    else hata = typeof skDunyaGonder === 'function' ? await skDunyaGonder({ m: m, r: pk }) : 'x';
  } catch (e) { hata = kkL('Gönderilemedi', 'Could not send'); }
  if (b) b.disabled = false;
  if (hata) { toast('⚠️ ' + hata); try { sfx('err'); } catch (e) { } return; }
  kkMKapat(); toast('📤 ' + kkL('Rapor sohbete gönderildi', 'Report sent to chat'));
  if (typeof skAc === 'function') skAc(sek); // posta kutusu açıksa altta kalır (kapatmak history.back ile sohbeti de kapatırdı)
}

/* ---------- resim: raporu canvas'a çiz ---------- */
function kkRpImg(src) {
  return new Promise(function (ok) {
    const im = new Image(); let bitti = 0; const son = function (v) { if (!bitti) { bitti = 1; ok(v); } };
    im.onload = function () { son(im); }; im.onerror = function () { son(null); }; setTimeout(function () { son(null); }, 4000);
    im.src = src;
  });
}
function kkRpYuv(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function kkRpKes(c, t, w) { t = String(t); if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
function kkRpSar(c, t, w) { const s = String(t).split(' '), L = []; let q = ''; s.forEach(function (k) { const d = q ? q + ' ' + k : k; if (c.measureText(d).width > w && q) { L.push(q); q = k; } else q = d; }); if (q) L.push(q); return L; }
function kkRpResimCiz(c, x, y, s, im, emo, kenar, yuv) {
  c.save(); kkRpYuv(c, x, y, s, s, yuv); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); c.clip();
  if (im) { const k = Math.max(s / im.width, s / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, x + (s - w) / 2, y + (s - h) * .2, w, h); }
  else if (emo) { c.font = Math.round(s * .6) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(emo, x + s / 2, y + s / 2 + 1); }
  c.restore();
  if (kenar) { c.save(); kkRpYuv(c, x, y, s, s, yuv); c.lineWidth = 2; c.strokeStyle = kenar; c.stroke(); c.restore(); }
}
async function kkRapResim(r) {
  const W = 540, P = 20, F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', iyi = kkRapIyi(r);
  const kim = r._kim || (!r._pay && typeof benimAd === 'function' ? String(benimAd('') || '').slice(0, 24) : ''); // resim dışarıda okunur: kendi raporunda da adın yazar
  const MAV = '#6fa8e8', KIR = r.col || '#e0675a', ALT = '#f2c95c', YAZ = '#f6ead0', SOL = '#b8a582';
  const ka = Object.keys(U).filter(function (k) { return r.A0[k]; }), ke = Object.keys(U).filter(function (k) { return r.E0[k]; });
  // resimleri önceden yükle
  const yuk = {}, is = [];
  const ekle = function (key, src) { if (!yuk[key]) { yuk[key] = 1; is.push(kkRpImg(src).then(function (im) { yuk[key] = im; })); } };
  ka.concat(ke).forEach(function (k) { ekle('b' + k, 'kucuk-krallik/birim/' + k + '.webp'); });
  if (r.hay && RAP_HAYR[r.hay.t]) ekle('h', 'kucuk-krallik/hedef/' + r.hay.t + '.webp');
  const l = r.loot || {}; for (const k in RAP_RAD) if (l[k]) ekle('k' + k, 'kucuk-krallik/ikon/k-' + k + '.webp');
  const km = (r.kmk || []).slice(0, 4);
  km.forEach(function (k) { if (k.kart && typeof KOMK_RESIM !== 'undefined' && KOMK_RESIM[k.kart]) ekle('m' + k.kart, 'kucuk-krallik/komutan/' + k.kart + '.webp'); });
  await Promise.all(is);
  const im = function (key) { return yuk[key] && yuk[key] !== 1 ? yuk[key] : null; };
  // yükseklik
  const RH = 50, sat = Math.max(r.hay ? 4 : ka.length, ke.length, 1);
  let nd = r.nd || null;
  if (!nd && r.guc && typeof rgGuc === 'function' && typeof rgNedenler === 'function') { try { nd = rgNedenler(r, rgGuc(r)).neden.slice(0, 2).map(kkRapDuz); } catch (e) { nd = null; } }
  const go = r.go || (r.guc && typeof rgGuc === 'function' ? (function () { try { const g = rgGuc(r).oran; return g < 9 ? Math.round(g * 100) / 100 : 0; } catch (e) { return 0; } })() : 0);
  const lootN = Object.keys(RAP_RAD).filter(function (k) { return l[k]; }).length + (l.rel ? 1 : 0);
  const tmp = document.createElement('canvas').getContext('2d'); tmp.font = '13px ' + F;
  const ndL = (nd || []).map(function (x) { return kkRpSar(tmp, x, W - 2 * P - 30); });
  let H = 70 + 78 + 10 + 30 + sat * RH + 44 + 14;
  if (lootN) H += 30 + Math.ceil(lootN / 3) * 50;
  if (km.length) H += 30 + Math.ceil(km.length / 2) * 50;
  if (ndL.length) H += 30 + ndL.reduce(function (t, x) { return t + x.length * 17 + 14; }, 0);
  H += 46;
  const cv = document.createElement('canvas'), S2 = 2; cv.width = W * S2; cv.height = H * S2;
  const c = cv.getContext('2d'); c.scale(S2, S2); c.textBaseline = 'alphabetic';
  // zemin
  const gz = c.createLinearGradient(0, 0, 0, H); gz.addColorStop(0, '#3a2816'); gz.addColorStop(1, '#1d140b'); c.fillStyle = gz; c.fillRect(0, 0, W, H);
  kkRpYuv(c, 6, 6, W - 12, H - 12, 18); c.lineWidth = 2; c.strokeStyle = 'rgba(217,178,92,.75)'; c.stroke();
  // başlık
  let y = 44;
  c.fillStyle = ALT; c.font = '800 22px ' + F; c.textAlign = 'left'; c.fillText('👑 ' + kkL('KÜÇÜK KRALLIK', 'LITTLE KINGDOM'), P, y);
  c.font = '600 13px ' + F; c.fillStyle = SOL; c.textAlign = 'right'; c.fillText(kkRpKes(c, kkL('Savaş raporu', 'Battle report') + (kim ? ' · ' + kim : ''), 230), W - P, y);
  // sonuç bandı
  y = 70; const bg = c.createLinearGradient(P, 0, W - P, 0);
  bg.addColorStop(0, iyi ? 'rgba(76,170,95,.55)' : 'rgba(210,80,70,.55)'); bg.addColorStop(1, iyi ? 'rgba(76,170,95,.08)' : 'rgba(210,80,70,.08)');
  kkRpYuv(c, P, y, W - 2 * P, 70, 14); c.fillStyle = bg; c.fill(); c.lineWidth = 1.5; c.strokeStyle = iyi ? 'rgba(110,200,125,.8)' : 'rgba(230,110,95,.8)'; c.stroke();
  c.textAlign = 'left'; c.font = '36px ' + F; c.fillStyle = '#fff'; c.fillText(kkRapIkon(r), P + 12, y + 48);
  c.font = '900 26px ' + F; c.fillStyle = iyi ? '#9be3a6' : '#ff9d90'; c.fillText(kkRpKes(c, kkRapSonuc(r).toLocaleUpperCase(kkL('tr', 'en')), W - 2 * P - 80), P + 66, y + 32);
  const alt = [kkT(r.ad || '')]; if (r.tur) alt.push(r.tur + kkL(' tur', ' rounds'));
  if (go) alt.push(kkL('güç ', 'power ') + String(go).replace('.', kkL(',', '.')) + ' : 1');
  c.font = '600 13px ' + F; c.fillStyle = YAZ; c.fillText(kkRpKes(c, alt.join(' · '), W - 2 * P - 80), P + 66, y + 54);
  y += 88;
  // iki taraf
  const CW = (W - 2 * P - 30) / 2, xs = P, xe = P + CW + 30, ch = 30 + sat * RH + 44;
  const kol = function (x, renk, bas) { kkRpYuv(c, x, y, CW, ch, 12); c.fillStyle = renk === MAV ? 'rgba(79,143,208,.14)' : 'rgba(200,80,70,.13)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = renk; c.stroke(); c.font = '800 12px ' + F; c.fillStyle = renk; c.textAlign = 'left'; c.fillText(kkRpKes(c, bas, CW - 20), x + 10, y + 20); };
  kol(xs, MAV, '🔵 ' + (kim ? kim.toLocaleUpperCase(kkL('tr', 'en')) : kkL('ORDUN', 'YOUR ARMY')));
  kol(xe, KIR, '🔴 ' + kkL('DÜŞMAN', 'ENEMY'));
  c.font = '900 13px ' + F; c.fillStyle = SOL; c.textAlign = 'center'; c.fillText('VS', W / 2, y + ch / 2 + 4);
  const satir = function (x, k, o1, o0, renk) {
    return function (i) {
      const yy = y + 30 + i * RH, a0 = o0[k] || 0, a1 = o1[k] || 0;
      kkRpResimCiz(c, x + 10, yy + 4, 40, im('b' + k), '⚔️', renk, 8);
      c.textAlign = 'left'; c.font = '700 13px ' + F; c.fillStyle = YAZ; c.fillText(kkRpKes(c, kkT(U[k].n), CW - 64), x + 58, yy + 20);
      c.font = '600 12px ' + F; c.fillStyle = SOL; const t = fmt(a1) + ' / ' + fmt(a0); c.fillText(t, x + 58, yy + 38);
      if (a0 > a1) { const w = c.measureText(t + ' ').width; c.fillStyle = '#ff8f80'; c.fillText(kkRpKes(c, '−' + fmt(a0 - a1), CW - 64 - w), x + 58 + w, yy + 38); }
    };
  };
  const top = function (x, o1, o0, ek) {
    const yy = y + ch - 16; c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 10, yy - 20); c.lineTo(x + CW - 10, yy - 20); c.stroke();
    c.textAlign = 'left'; c.font = '800 14px ' + F; c.fillStyle = YAZ; const t = fmt(kkTot(o1)) + ' / ' + fmt(kkTot(o0)); c.fillText(t, x + 10, yy);
    const d = kkTot(o0) - kkTot(o1); if (d > .5) { const w = c.measureText(t + ' ').width; c.fillStyle = '#ff8f80'; c.fillText(kkRpKes(c, '−' + fmt(d), CW - 20 - w), x + 10 + w, yy); }
    if (ek) { c.font = '700 11px ' + F; c.fillStyle = ek[1]; c.textAlign = 'right'; c.fillText(ek[0], x + CW - 10, yy - 26); }
  };
  ka.forEach(function (k, i) { satir(xs, k, r.A1, r.A0, MAV)(i); });
  if (ka.length) top(xs, r.A1, r.A0, r.yarali ? ['⚕️ ' + fmt(r.yarali) + kkL(' yaralı', ' wounded'), '#e6b04a'] : null);
  if (r.hay) {
    const hv = r.hay, s = 96, x0 = xe + (CW - s) / 2, yy = y + 34;
    kkRpResimCiz(c, x0, yy, s, im('h'), hv.i, KIR, 12);
    c.textAlign = 'center'; c.font = '800 14px ' + F; c.fillStyle = YAZ; c.fillText(kkRpKes(c, kkL(hv.n[0], hv.n[1]), CW - 16), xe + CW / 2, yy + s + 22);
    const bw = CW - 40, bx = xe + 20, by = yy + s + 32, p1 = hv.can0 ? Math.max(0, Math.min(1, hv.c1 / hv.can0)) : 0, p2 = hv.can0 ? Math.max(0, Math.min(1, hv.c2 / hv.can0)) : 0;
    kkRpYuv(c, bx, by, bw, 9, 4.5); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill();
    if (p1 > 0) { kkRpYuv(c, bx, by, bw * p1, 9, 4.5); c.fillStyle = 'rgba(224,103,90,.45)'; c.fill(); }
    if (p2 > 0) { kkRpYuv(c, bx, by, Math.max(9, bw * p2), 9, 4.5); c.fillStyle = '#e0675a'; c.fill(); }
    c.font = '600 12px ' + F; c.fillStyle = SOL; c.fillText('❤️ ' + fmt(hv.c2) + ' / ' + fmt(hv.can0), xe + CW / 2, by + 26);
    c.font = '800 12px ' + F; c.fillStyle = r.win ? '#9be3a6' : '#ff8f80';
    c.fillText(r.yer === 'canavar' ? (hv.c2 <= 0 ? '☠ ' + kkL('yıkıldı', 'slain') : '↩️ ' + kkL('ordu geri çekildi', 'army pulled back')) : r.win ? '☠ ' + kkL('avlandı', 'hunted') : '🩸 ' + kkL('yaralı kaçtı', 'fled wounded'), xe + CW / 2, by + 44);
  } else {
    ke.forEach(function (k, i) { satir(xe, k, r.E1, r.E0, KIR)(i); });
    if (ke.length) top(xe, r.E1, r.E0, r.win && kkTot(r.E1) < .5 ? ['☠ ' + kkL('yenildi', 'defeated'), '#9be3a6'] : null);
  }
  y += ch + 14;
  const bolum = function (t) { c.textAlign = 'left'; c.font = '700 11px ' + F; c.fillStyle = SOL; c.fillText(t.toLocaleUpperCase(kkL('tr', 'en')), P, y + 16); y += 30; };
  // ganimet
  if (lootN) {
    bolum(r.yer === 'savunma' && !r.win ? kkL('Yağmalanan', 'Plundered') : kkL('Ganimet', 'Loot'));
    const BW = (W - 2 * P - 16) / 3, L = [];
    for (const k in RAP_RAD) if (l[k]) L.push([im('k' + k), '', (l[k] > 0 ? '+' : '−') + fmt(Math.abs(l[k])), kkT(RAP_RAD[k]), l[k] < 0]);
    if (l.rel) L.push([null, '🏺', '+' + fmt(l.rel), kkL('kalıntı', 'relic'), false]);
    L.forEach(function (x, i) {
      const bx = P + (i % 3) * (BW + 8), by = y + Math.floor(i / 3) * 50;
      kkRpYuv(c, bx, by, BW, 42, 10); c.fillStyle = x[4] ? 'rgba(200,80,70,.16)' : 'rgba(201,161,69,.18)'; c.fill(); c.lineWidth = 1; c.strokeStyle = x[4] ? 'rgba(220,100,90,.55)' : 'rgba(217,178,92,.55)'; c.stroke();
      if (x[0]) c.drawImage(x[0], bx + 6, by + 5, 32, 32); else { c.font = '22px ' + F; c.textAlign = 'center'; c.fillText(x[1], bx + 22, by + 29); }
      c.textAlign = 'left'; c.font = '800 15px ' + F; c.fillStyle = x[4] ? '#ff9d90' : ALT; c.fillText(kkRpKes(c, x[2], BW - 50), bx + 44, by + 20);
      c.font = '600 11px ' + F; c.fillStyle = SOL; c.fillText(kkRpKes(c, x[3], BW - 50), bx + 44, by + 35);
    });
    y += Math.ceil(L.length / 3) * 50;
  }
  // komutanlar
  if (km.length) {
    bolum(kkL('Komutanlar', 'Commanders'));
    const BW = (W - 2 * P - 8) / 2;
    km.forEach(function (k, i) {
      const bx = P + (i % 2) * (BW + 8), by = y + Math.floor(i / 2) * 50;
      kkRpYuv(c, bx, by, BW, 42, 21); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(217,178,92,.4)'; c.stroke();
      kkRpResimCiz(c, bx + 4, by + 4, 34, im('m' + k.kart), '🎖️', null, 17);
      c.textAlign = 'left'; c.font = '700 13px ' + F; c.fillStyle = YAZ; c.fillText(kkRpKes(c, k.ad + ' · ' + kkL('Sv ', 'Lv ') + k.sv, BW - 52), bx + 44, by + 19);
      c.font = '600 11px ' + F; c.fillStyle = SOL; c.fillText(kkRpKes(c, k.k || '', BW - 52), bx + 44, by + 34);
    });
    y += Math.ceil(km.length / 2) * 50;
  }
  // neden
  if (ndL.length) {
    bolum(iyi ? (kim ? kkL('Neden kazandı', 'Why they won') : kkL('Neden kazandın', 'Why you won')) : (kim ? kkL('Neden kaybetti', 'Why they lost') : kkL('Neden kaybettin', 'Why you lost')));
    ndL.forEach(function (L) {
      const h = L.length * 17 + 8; kkRpYuv(c, P, y, W - 2 * P, h, 9); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill();
      c.textAlign = 'left'; c.font = '14px ' + F; c.fillStyle = ALT; c.fillText('✦', P + 8, y + 18); c.font = '13px ' + F; c.fillStyle = YAZ;
      L.forEach(function (s, j) { c.fillText(s, P + 28, y + 18 + j * 17); }); y += h + 6;
    });
  }
  // alt bilgi
  c.textAlign = 'left'; c.font = '600 12px ' + F; c.fillStyle = SOL;
  try { const d = new Date(r.t || Date.now()); c.fillText(d.toLocaleDateString(kkL('tr-TR', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }), P, H - 22); } catch (e) { }
  c.textAlign = 'right'; c.fillStyle = ALT; c.font = '700 12px ' + F; c.fillText('erdevelop.com/GameKingdom10.html', W - P, H - 22);
  return await new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok(b) : no(new Error('toBlob')); }, 'image/png'); });
}

/* ---------- bağlama ---------- */
(function () {
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button[data-rpay]'); if (!b) return;
    e.stopPropagation();
    const r = (S.raporlar || []).find(function (x) { return x.id === +b.dataset.rpay; });
    if (r) kkRapPaylasAc(r); else toast(kkL('Rapor bulunamadı', 'Report not found'));
  }, true);
  const st = document.createElement('style');
  st.textContent = '.rpw .rpon{display:flex;align-items:center;justify-content:center;min-height:120px;padding:6px;border-radius:12px;background:rgba(127,127,127,.12);margin-bottom:4px;color:var(--mute);font-size:13px}' +
    '.rpw .rpon img{display:block;max-width:100%;max-height:44vh;width:auto;height:auto;margin:0 auto;border-radius:10px}.rpw .rvsec{margin:10px 0 6px}.rpw button[disabled]{opacity:.5}' +
    '#skPan .skRk{display:flex!important;align-items:center;gap:8px;margin:4px 0 2px!important;padding:6px 10px!important;width:100%!important;max-width:320px;border-radius:12px!important;border:1px solid rgba(110,200,125,.6)!important;background:linear-gradient(100deg,rgba(76,170,95,.32),rgba(76,170,95,.06))!important;color:#f6ead0!important;text-align:left;cursor:pointer}' +
    '#skPan .skRk.kot{border-color:rgba(230,110,95,.6)!important;background:linear-gradient(100deg,rgba(210,80,70,.32),rgba(210,80,70,.06))!important}' +
    '#skPan .skRi{font-size:22px;line-height:1}#skPan .skRt{flex:1;min-width:0}#skPan .skRt b{display:block;color:#f6ead0!important;margin:0!important;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#skPan .skRt small{display:block;margin:0!important;color:#d8c69c!important;font-size:11.5px}' +
    '#skPan .skRa{font-size:11.5px;font-weight:700;color:#f5d27a;white-space:nowrap}#skPan .skM.skRm{cursor:default}';
  document.head.appendChild(st);
})();
