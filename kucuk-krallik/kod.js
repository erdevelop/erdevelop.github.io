/* Küçük Krallık · Hediye kodu kutusu (Ayarlar)
   · Hediye kodları: sosyal medyada paylaşılacak kodlar. Kodun kendisi değil, özeti (kodOzet) saklanır; her kod bir cihazda bir kez kullanılır.
     Yeni kod eklemek için geliştirici modunda "özet KODADI" yaz, çıkan sayıyı KOD_HEDIYE'ye ekle.
   · Geliştirici modu: gizli parola yazılınca açılır; sonra kutuya "100 milyar odun", "20 bin piyade", "ana bina 30"… gibi komutlar yazılır.
     Geliştirici komutu kullanılan oyun işaretlenir (S.hile) ve arenaya / sıralamaya yayınlanmaz; "Baştan başla" bu işareti temizler.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kodInit, icerikInit içinden çağrılır. */

function kodOzet(s) { // cyrb53
  let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
  for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function kodTemiz(s) { return kodNorm(s).toUpperCase().replace(/\s+/g, ''); } // HOŞGELDİN = hosgeldin = HOSGELDIN
const KOD_GEL = '31xngl5xtf'; // geliştirici parolasının özeti
// hediye kodları: özet → ödül { g, w, s, f, a, i, rel, cr, esya: { id: adet } }
const KOD_HEDIYE = {
  '19joiu9rboe': { g: 300, esya: { hz60: 2, snd30: 1 } }
};
function kodGel() { try { return !!kAyar.gel; } catch (e) { return false; } }

/* ---------- sayı ve ad çözümleme ---------- */
function kodNorm(s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/\s+/g, ' ').trim(); }
// metindeki ilk sayıyı (sonekleriyle) bulur: "100 milyar", "20bin", "1,5 milyon", "100.000", "2e9"
function kodSayi(t) {
  const m = t.match(/(\d+(?:[.,]\d+)*(?:e\d+)?)\s*(trilyon|milyar|milyon|bin|t|b|m|k)?(?![a-z])/);
  if (!m) return null;
  let x = m[1];
  if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, ''); else x = x.replace(/\./g, '').replace(',', '.');
  let n = parseFloat(x); if (!isFinite(n)) return null;
  const k = { bin: 1e3, k: 1e3, milyon: 1e6, m: 1e6, milyar: 1e9, b: 1e9, trilyon: 1e12, t: 1e12 }[m[2]] || 1;
  return { n: n * k, kalan: (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
}
const KOD_KAYNAK = { odun: 'w', tas: 's', yemek: 'f', yiyecek: 'f', su: 'a', demir: 'i', altin: 'g', kalinti: 'rel', tac: 'cr', sancak: 'sancak', kupa: 'kupa' };
const KOD_ASKER = { piyade: 'inf', mizrakci: 'spear', okcu: 'arch', suvari: 'cav', katapult: 'cat', izci: 'sc', kasif: 'sc' };
function kodBina(ad) {
  let en = null;
  Object.keys(D).forEach(function (k) { const n = kodNorm(D[k].n); if (n === ad) en = k; });
  if (en) return en;
  Object.keys(D).forEach(function (k) { if (!en && kodNorm(D[k].n).indexOf(ad) === 0) en = k; });
  return en || (D[ad] ? ad : null);
}
function kodEsya(ad) {
  if (typeof ESYA === 'undefined') return null; if (ESYA[ad]) return ad;
  let en = null; Object.keys(ESYA).forEach(function (k) { if (!en && kodNorm(ESYA[k].n[0]).indexOf(ad) === 0) en = k; });
  return en;
}

/* ---------- geliştirici komutları ---------- */
function kodBitir() {
  let n = 0;
  for (const k in (S.tr || {})) { const q = S.tr[k]; if (k === 'sc') S.ar.sc = (S.ar.sc || 0) + q.n; else S.ar[k] = (S.ar[k] || 0) + q.n; S.st.tn = (S.st.tn || 0) + q.n; n += q.n; }
  S.tr = {};
  for (const k in (S.up || {})) { S.up[k] = Date.now() - 1; n++; }
  try { advance(Date.now()); } catch (e) { }
  return n;
}
function kodKomut(ham) {
  const t = kodNorm(ham), C = cap(S.lv);
  if (t === 'yardim' || t === '?') { kodYardim(); return ''; }
  if (t === 'gelistirici kapat') { kAyar.gel = false; kSak(); return '🔒 ' + kkL('Geliştirici modu kapandı', 'Developer mode off'); }
  if (/^ozet /.test(t)) { const k = kodTemiz(ham.replace(/^\s*\S+\s+/, '')); return kkL('Özet', 'Hash') + ' ' + k + ' → ' + kodOzet(k); }
  if (t === 'bitir' || t === 'hepsini bitir') return '⏩ ' + kodBitir() + kkL(' iş bitirildi', ' jobs finished');
  if (t === 'doldur' || t === 'depo doldur') { ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = Math.max(S[r] || 0, C); }); return '📦 ' + kkL('Depo dolduruldu', 'Storage filled'); }
  if (t === 'iyilestir' || t === 'revir') { let n = 0; for (const k in (S.revir || {})) { const v = S.revir[k] | 0; if (v > 0) { S.ar[k] = (S.ar[k] || 0) + v; n += v; } } S.revir = {}; return '🧪 ' + fmt(n) + kkL(' yaralı iyileşti', ' wounded healed'); }
  if (t === 'baskin' || t === 'baskin gelsin') { S.raidT = 0; return '⚔️ ' + kkL('Baskın zamanlayıcısı sıfırlandı', 'Raid timer reset'); }
  if (/^etkinlik /.test(t)) { const a = t.slice(9).trim(), e = TK_OZEL.find(function (x) { return x.id === a || kodNorm(x.n[0]).indexOf(a) === 0; }); if (!e) return kkL('Etkinlik bulunamadı: ', 'Event not found: ') + TK_OZEL.map(function (x) { return x.id; }).join(', '); tk().zorla = { id: e.id, e: Date.now() + 3 * 864e5 }; return e.i + ' ' + e.n[0] + kkL(' 3 gün açık', ' open for 3 days'); }
  if (t === 'etkinlik kapat') { tk().zorla = null; return kkL('Zorlanan etkinlik kapandı', 'Forced event closed'); }
  const sy = kodSayi(t); if (!sy) return null;
  const n = Math.max(0, Math.round(sy.n)), ad = sy.kalan;
  if (/^(uretim|zaman)/.test(ad)) { // "üretim 2 saat" → o kadar sürelik üretim
    const sn = /dakika|dk/.test(ad) ? n * 60 : /gun/.test(ad) ? n * 86400 : n * 3600, p = prod(S.lv);
    ['w', 's', 'f', 'a', 'i'].forEach(function (r) { S[r] = (S[r] || 0) + (p[r] || 0) * sn; }); S.g = (S.g || 0) + (typeof tb === 'function' ? tb('g') : 0) * sn;
    return '⏳ ' + fmt(sn / 3600) + kkL(' saatlik üretim eklendi', ' hours of production added');
  }
  if (ad === 'yildiz') { tkYildiz(n, kkL('geliştirici', 'developer')); return '⭐ +' + n; }
  if (ad === 'muhur') { const T = tk(); T.a.m += n; if (T.a.m >= TK_AY_MADALYA) T.y.m[new Date().getMonth()] = 1; return '📜 ' + T.a.m; }
  if (ad === 'madalya') { const T = tk(); T.y.m = {}; for (let i = 0; i < Math.min(12, n); i++) T.y.m[i] = 1; return '🏅 ' + tkMadalya(); }
  if (ad === 'dalga') { S.wave = Math.max(1, n); return '🔥 ' + kkL('Dalga ', 'Wave ') + S.wave; }
  if (ad === 'kaynak' || ad === 'hepsi' || ad === 'her sey') { ['w', 's', 'f', 'a', 'i', 'g'].forEach(function (r) { S[r] = (S[r] || 0) + n; }); return '+' + fmt(n) + kkL(' her kaynaktan', ' of every resource'); }
  if (KOD_KAYNAK[ad]) { const r = KOD_KAYNAK[ad]; S[r] = (S[r] || 0) + n; if (r === 'g' && S.st) S.st.g = (S.st.g || 0) + n; return '+' + fmt(n) + ' ' + ham.replace(/[\d.,]+\s*(trilyon|milyar|milyon|bin|[tbmk])?\b/i, '').trim(); }
  if (KOD_ASKER[ad]) { const k = KOD_ASKER[ad]; S.ar[k] = (S.ar[k] || 0) + n; if (k !== 'sc' && !(S.lv[k] > 0)) S.lv[k] = 1; S.st.tn = (S.st.tn || 0) + n; return '+' + fmt(n) + ' ' + kkT((U[k] || SC).n); }
  if (ad === 'asker' || ad === 'ordu') { const ks = ['inf', 'spear', 'arch', 'cav'], h = Math.floor(n / 4); ks.forEach(function (k, i) { const v = h + (i < n % 4 ? 1 : 0); S.ar[k] = (S.ar[k] || 0) + v; if (!(S.lv[k] > 0)) S.lv[k] = 1; }); S.st.tn = (S.st.tn || 0) + n; return '+' + fmt(n) + kkL(' asker (dört türe eşit)', ' soldiers (split across four types)'); }
  if (ad === 'tum binalar' || ad === 'butun binalar' || ad === 'binalar') { let c = 0; Object.keys(D).forEach(function (k) { if (!D[k].req) { S.lv[k] = Math.max(1, n); c++; } }); S.up = {}; return '🏗️ ' + c + kkL(' bina Sv ', ' buildings Lv ') + n; }
  if (ad === 'tum arastirmalar' || ad === 'butun arastirmalar' || ad === 'arastirmalar') { let c = 0; Object.keys(D).forEach(function (k) { if (D[k].req) { S.lv[k] = n; c++; } }); return '📜 ' + c + kkL(' araştırma Sv ', ' researches Lv ') + n; }
  { const id = kodEsya(ad.replace(/^esya /, '')); if (id) { cantaEkle(id, Math.max(1, n), false); return '🎒 ' + esyaAd(id) + ' ×' + Math.max(1, n); } }
  const bk = kodBina(ad.replace(/ (sv|seviye|seviyesi)$/, '').replace(/^(sv|seviye) /, ''));
  if (bk) { S.lv[bk] = Math.max(bk === 'main' ? 1 : 0, n); delete S.up[bk]; if (S.upq) delete S.upq[bk]; return '🏗️ ' + kkT(D[bk].n) + ' Sv ' + S.lv[bk]; }
  return null;
}
function kodYardim() {
  const L = [
    ['100 milyar odun', kkL('kaynak ekler: odun, taş, yemek, su, demir, altın', 'adds a resource: wood, stone, food, water, iron, gold')],
    ['1 milyon kaynak', kkL('her kaynaktan aynı miktar', 'the same amount of every resource')],
    ['50 kalıntı · 10 taç · 5 sancak · 3000 kupa', kkL('özel ödüller', 'special rewards')],
    ['20 bin piyade', kkL('mızrakçı, okçu, süvari, katapult, izci de olur', 'also mızrakçı, okçu, süvari, katapult, izci')],
    ['20 bin asker', kkL('dört türe eşit dağıtır', 'split across four types')],
    ['ana bina 30', kkL('bir binanın seviyesini ayarlar (Oduncu 15, Depo 20…)', 'sets a building level')],
    ['tüm binalar 20 · tüm araştırmalar 10', kkL('hepsini birden', 'all at once')],
    ['dalga 50', kkL('dalgayı ayarlar', 'sets the wave')],
    ['üretim 3 saat', kkL('o kadar sürelik üretim ekler (dakika, gün de olur)', 'adds that much production')],
    ['bitir', kkL('süren inşaat ve eğitimleri bitirir', 'finishes builds and training')],
    ['doldur · iyileştir · baskın', kkL('depoyu doldur, yaralıları iyileştir, baskını yakınlaştır', 'fill storage, heal wounded, bring a raid closer')],
    ['5 hızlandırma 1 saat · 3 kalkan', kkL('çantaya eşya ekler', 'adds bag items')],
    ['100 yıldız · 3 mühür · 6 madalya', kkL('etkinlik takvimini dener', 'tests the event calendar')],
    ['etkinlik yılbaşı · etkinlik kapat', kkL('özel etkinliği 3 gün açar (nisan23, hidirellez, hasat, cumhuriyet)', 'opens a special event for 3 days')],
    ['özet KODADI', kkL('yeni hediye kodu için özet üretir', 'hash for a new gift code')],
    ['geliştirici kapat', kkL('modu kapatır', 'turns the mode off')]
  ];
  kkMAc('🛠️ ' + kkL('Geliştirici komutları', 'Developer commands'), '<div class="kodl">' + L.map(function (x) { return '<div><code>' + kkEsc(x[0]) + '</code><small>' + kkEsc(x[1]) + '</small></div>'; }).join('') + '</div><p class="eff" style="margin:10px 0 0"><small>' + kkL('Komut kullanılan oyun arenaya ve sıralamaya yayınlanmaz. "Baştan başla" bu işareti temizler.', 'A game where commands were used is not published to the arena or rankings. "Start over" clears this mark.') + '</small></p>');
}

/* ---------- hediye kodu ---------- */
function kodOdulVer(o) {
  const p = [];
  ['w', 's', 'f', 'a', 'i'].forEach(function (r) { if (o[r] > 0) { S[r] = (S[r] || 0) + o[r]; p.push('+' + fmt(o[r]) + ' ' + RNN[r]); } });
  if (o.g > 0) { S.g = (S.g || 0) + o.g; S.st.g = (S.st.g || 0) + o.g; p.push('+' + fmt(o.g) + kkL(' altın', ' gold')); }
  if (o.rel > 0) { S.rel = (S.rel || 0) + o.rel; p.push('+' + o.rel + kkL(' kalıntı', ' relic')); }
  if (o.cr > 0) { S.cr = (S.cr || 0) + o.cr; p.push('+' + o.cr + kkL(' taç', ' crown')); }
  for (const id in (o.esya || {})) { try { cantaEkle(id, o.esya[id], false); p.push(esyaAd(id) + ' ×' + o.esya[id]); } catch (e) { } }
  return p.join(', ');
}
function kodKullan(ham) {
  ham = String(ham || '').trim(); if (!ham) return;
  const k = kodTemiz(ham), oz = kodOzet(k);
  if (oz === KOD_GEL) { kAyar.gel = true; kSak(); kodSonuc('🛠️ ' + kkL('Geliştirici modu açık. Komutlar için "yardım" yaz.', 'Developer mode on. Type "yardım" for commands.'), 'ok'); kodRender(); return true; }
  const h = KOD_HEDIYE[oz];
  if (h) {
    kAyar.kodlar = kAyar.kodlar || {}; if (kAyar.kodlar[oz]) { kodSonuc(kkL('Bu kodu zaten kullandın.', 'You already used this code.'), 'hata'); return false; }
    kAyar.kodlar[oz] = Date.now(); kSak();
    const m = kodOdulVer(h); save(); render();
    try { sfx('win'); } catch (e) { } try { kkOlay('🎁 ' + kkL('Hediye kodu: ', 'Gift code: ') + m); } catch (e) { }
    kodSonuc('🎁 ' + m, 'ok'); return true;
  }
  if (kodGel()) {
    let r = null; try { r = kodKomut(ham); } catch (e) { r = '⚠️ ' + (e && e.message || e); }
    if (r === '') return true;
    if (r) { S.hile = 1; save(); render(); kodSonuc(r, 'ok'); return true; }
    kodSonuc(kkL('Komut anlaşılmadı. "yardım" yaz.', 'Command not understood. Type "yardım".'), 'hata'); return false;
  }
  kodSonuc(kkL('Geçersiz kod.', 'Invalid code.'), 'hata'); return false;
}
function kodSonuc(m, tur) { const e = $('kodSonuc'); if (e) { e.textContent = m; e.className = 'eff kods ' + (tur || ''); } if (tur === 'ok') try { toast(m); } catch (x) { } }
function kodRender() {
  const b = $('kodYard'); if (b) b.classList.toggle('hide', !kodGel());
  const i = $('kodIn'); if (i) i.placeholder = kodGel() ? kkL('Komut: 100 milyar odun, 20 bin piyade…', 'Command: 100 milyar odun…') : kkL('Hediye kodunu yaz', 'Enter a gift code');
}
function kodInit() {
  const body = document.querySelector('#ayarModal .amodal-body'); if (!body || $('kodv')) return;
  const ref = Array.prototype.find.call(body.querySelectorAll('h2'), function (h) { return /Kayıt|Save/.test(h.textContent); });
  const h = document.createElement('h2'); h.textContent = 'Hediye kodu';
  const a = document.createElement('article'); a.className = 'card'; a.id = 'kodv';
  a.innerHTML = '<div class="kodg"><input id="kodIn" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="sm" id="kodBtn">' + kkL('Kullan', 'Redeem') + '</button><button class="sm g hide" id="kodYard" title="' + kkL('Komutlar', 'Commands') + '">?</button></div><p class="eff kods" id="kodSonuc"><small>' + kkL('Sosyal medyada paylaştığımız kodları buraya yaz.', 'Enter codes we share on social media.') + '</small></p>';
  if (ref) { body.insertBefore(h, ref); body.insertBefore(a, ref); } else { body.appendChild(h); body.appendChild(a); }
  const st = document.createElement('style');
  st.textContent = '#kkM{z-index:260!important}.kodg{display:flex;gap:6px}.kodg input{flex:1;min-width:0;font:inherit;font-size:16px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}.kods{margin:8px 0 0}.kods.ok{color:var(--acc2,var(--acc));font-weight:700}.kods.hata{color:var(--lack)}.kodl>div{display:flex;flex-direction:column;padding:6px 0;border-bottom:1px solid var(--line)}.kodl code{font-weight:800;font-size:14px}.kodl small{color:var(--mute)}';
  document.head.appendChild(st);
  const go = function () { const i = $('kodIn'); if (kodKullan(i.value)) i.value = ''; i.focus(); };
  $('kodBtn').onclick = go;
  $('kodIn').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  $('kodYard').onclick = kodYardim;
  kodRender();
  // geliştirici komutu kullanılan oyun yayınlanmaz
  if (typeof kYaz === 'function' && !kYaz._kod) { const eski = kYaz; const y = async function (hh) { if (S.hile) return; return eski(hh); }; y._kod = 1; window.kYaz = y; }
}
