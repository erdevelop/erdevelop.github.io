/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Simya kulesi bulmacaları (17.379)
   Erdal: "Büyü yapmak öyle tuşa basıp olmasa; büyüye göre ufak çözülmesi gereken oyunlar olsa."
   · Demle / Yap düğmesi önce bulmacayı açar (bmAc); çözülünce asıl iş (simDemle, simBuyu, svbDemle) çalışır.
     Malzeme ancak çözülünce harcanır; üç hatada yeni bulmacayla bedava yeniden denenir.
   · 10 bulmaca türü, her iksir ve büyüye kendi temasıyla bir tür (BM_ES). Zorluk büyünün seviyesinden gelir (bmZor).
   · Ödül: hatasız ya da süresinde çözülünce demleme süresi −%20, büyünün etkisi +%20 uzun (BM_ODUL).
   · Ustalık: aynı büyü BM_USTA kez çözülünce bulmaca penceresinde "Bulmacasız yap" düğmesi çıkar (ödülsüz).
   Durum: S.sim.us = {anahtar: çözüm sayısı}; anahtar = iksir id'si, 'by:<id>' ya da 'svb:<id>'.
   Yalnızca tanımlar; bmInit icerikInit içinden çağrılır. */

const BM_USTA = 5, BM_ODUL = .2;
// anahtar: [tür, tema]
const BM_ES = {
  sifa: ['hafiza', ['🌿', '🍄', '🍯', '🌸', '🧄', '🍋']], enerji: ['devre', '#f5b52e'], bereket: ['eslestir', ['🌾', '🍇', '🍎', '🌽', '🥕', '🍐', '🌻', '🍞']],
  boru: ['ritim', '📯'], yagma: ['yol', ['🧭', '🕳️', '💎']], hz60: ['sivi', 'kum'],
  'by:hasat': ['eslestir', ['☀️', '🌧️', '🌱', '🌾', '🐝', '🚜', '🍂', '🌈']], 'by:usta': ['ritim', '🔨'], 'by:bilge': ['hafiza', ['📜', '🕯️', '🔭', '📖', '🗝️', '🦉']],
  'by:demir': ['ciz', ['kalkan', 'saat', 'ev']], 'by:talim': ['hedef', ['🎯', '🐎']], 'by:servet': ['terazi', '🪙'],
  'by:kubbe': ['isik', ['🔮', '#8f6bff']], 'by:ejder': ['yol', ['🐉', '🔥', '👑']], 'by:kutsama': ['ciz', ['tac', 'yildiz', 'ev']],
  'svb:ates': ['hedef', ['👹', '🏠']], 'svb:buz': ['isik', ['❄️', '#4fb4e8']], 'svb:tas': ['terazi', '🪨'], 'svb:dalga': ['sivi', 'su'], 'svb:yildirim': ['devre', '#7fc4ff']
};
// can: kaç hatada biter · hak: ödül için en çok hata · sn: ödül süresi (süreli türlerde hata yoktur)
const BM_TUR = {
  hafiza: { can: 3, hak: 0, n: ['Tarifi hatırla', 'Remember the recipe'], a: ['Yanan malzemeleri izle, sonra aynı sırayla dokun.', 'Watch the glowing ingredients, then tap them in the same order.'] },
  devre: { sn: 45, n: ['Gücü bağla', 'Connect the power'], a: ['Parçalara dokunup döndür; gücü soldan sağdaki yıldıza ulaştır.', 'Tap the pieces to turn them and carry the power from the left to the star on the right.'] },
  eslestir: { can: 6, hak: 2, n: ['Eşini bul', 'Find the pairs'], a: ['Kartlara iyi bak, kapanınca eşlerini bul.', 'Look closely, then find the pairs once the cards turn over.'] },
  ritim: { can: 3, hak: 0, n: ['Tam zamanında', 'Right on time'], a: ['İbre yeşil bölgeye girince vur.', 'Strike when the needle is in the green zone.'] },
  yol: { can: 3, hak: 0, n: ['Güvenli yolu bul', 'Find the safe path'], a: ['Tehlikelerin yerini aklında tut, sonra komşu karolara basarak hedefe ulaş.', 'Remember where the dangers are, then step tile by tile to the goal.'] },
  sivi: { sn: 75, n: ['Renkleri ayır', 'Sort the colours'], a: ['Bir şişeye, sonra dökeceğin şişeye dokun. Her şişede tek renk kalsın.', 'Tap a bottle, then the one to pour into. Leave a single colour in each bottle.'] },
  isik: { sn: 45, n: ['Hepsini yak', 'Light them all'], a: ['Dokunduğun taş ve komşuları yanar ya da söner. Hepsi yanınca büyü tutar.', 'A stone and its neighbours switch on or off when tapped. Light them all.'] },
  ciz: { can: 3, hak: 0, n: ['Tek çizgide çiz', 'Draw it in one line'], a: ['Noktalara sırayla dokun ya da parmağını sürükle. Her çizgiden yalnız bir kez geç.', 'Tap the points in turn or drag your finger. Go over every line just once.'] },
  hedef: { can: 3, hak: 0, n: ['Hedefi vur', 'Hit the targets'], a: ['Hedefler kaybolmadan dokun.', 'Tap the targets before they vanish.'] },
  terazi: { sn: 30, n: ['Teraziyi dengele', 'Balance the scale'], a: ['Parçaları seç, toplam ağırlık soldakine tam eşit olsun.', 'Pick pieces so their total weight equals the left side exactly.'] }
};
let _bm = null;
function bmKar(L) { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function bmRas(n) { return Math.floor(Math.random() * n); }
function bmSes(n) { try { if (typeof sfx === 'function') sfx(n); } catch (e) { } }
function bmSay(k) { const M = sim(); if (!M.us || typeof M.us !== 'object') M.us = {}; return M.us[k] || 0; }
function bmTanim(k) {
  if (k.indexOf('by:') === 0) { const B = SIM_BUYU.find(function (x) { return x.id === k.slice(3); }); return { lv: B.lv, ad: kkL(B.n[0], B.n[1]), ik: '<img loading="lazy" src="kucuk-krallik/esya/by-' + B.id + '.webp?v=1" alt="">', buyu: 1 }; }
  if (k.indexOf('svb:') === 0) { const B = svbBul(k.slice(4)); return { lv: B.lv, ad: kkL(B.n[0], B.n[1]), ik: '<img loading="lazy" src="kucuk-krallik/ikon/svb-' + B.id + '.webp?v=1" alt="">' }; }
  const T = SIM_TARIF.find(function (x) { return x.id === k; }), E = ESYA[k]; return { lv: T.lv, ad: kkL(E.n[0], E.n[1]), ik: esyaIk(k) || E.i };
}
function bmZor(lv) { return lv >= 13 ? 2 : lv >= 7 ? 1 : 0; }
// satırdaki küçük ustalık yazısı (simya.js, savasbuyu.js)
function bmRoz(k) { const n = bmSay(k); return ' · <span class="bmroz">🧩 ' + (n >= BM_USTA ? '✓' : n + '/' + BM_USTA) + '</span>'; }

/* ---------- pencere ---------- */
// tamam(ödül): bulmaca bitince çağrılır; ödül true ise −%20 süre / +%20 etki
function bmAc(k, tamam) {
  if (!BM_ES[k]) return tamam(false);
  let m = $('bmM');
  if (!m) {
    m = document.createElement('div'); m.id = 'bmM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b || !_bm) return;
      if (b.dataset.bmx) bmKapat(); else if (b.dataset.bmy) { bmSes('tap'); bmYeni(); } else if (b.dataset.bmh) bmBitir(false, true);
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); bmKapat(); } });
  }
  const T = bmTanim(k), R = BM_TUR[BM_ES[k][0]];
  _bm = { k: k, T: T, R: R, tur: BM_ES[k][0], tema: BM_ES[k][1], tamam: tamam, zam: [] };
  m.innerHTML = '<div class="bmIc"><div class="bmBas"><span class="bmIk">' + T.ik + '</span><div><b>' + kkEsc(T.ad) + '</b><small>🧩 ' + kkL(R.n[0], R.n[1]) + '</small></div><button type="button" class="mini" data-bmx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
    '<p class="bmAc">' + kkL(R.a[0], R.a[1]) + '</p><div class="bmDur"></div><div class="bmAl"></div><p class="bmNot" aria-live="polite"></p><div class="bmAlt"></div></div>';
  m.classList.remove('hide'); bmYeni();
}
function bmDurdur() { const b = _bm; if (!b) return; b.zam.forEach(clearTimeout); b.zam = []; if (b.raf) cancelAnimationFrame(b.raf); b.raf = 0; clearInterval(b.sy); b.sy = 0; b.bitti = 1; }
// çözülmüş bulmacanın sonucu beklerken kapatılırsa büyü yine yapılır
function bmKapat() { if (_bm && _bm.coz) { const f = _bm.coz; _bm.coz = null; return f(); } bmDurdur(); _bm = null; const m = $('bmM'); if (m) m.classList.add('hide'); }
function bmYeni() {
  const b = _bm; if (!b) return; bmDurdur();
  b.bitti = 0; b.hata = 0; b.t0 = Date.now(); b.tur_ = (b.tur_ || 0) + 1;
  const al = $('bmM').querySelector('.bmAl'); al.removeAttribute('style'); al.className = 'bmAl kemoYok bm-' + b.tur; al.innerHTML = ''; bmNot('');
  bmAlt(false); bmDurCiz(); if (b.R.sn) b.sy = setInterval(bmDurCiz, 250);
  BM_OYUN[b.tur](al, bmZor(b.T.lv), b.tema);
}
function bmOdulVar() { const b = _bm, R = b.R; return R.sn ? Date.now() - b.t0 <= R.sn * 1000 : b.hata <= R.hak; }
function bmOdulYaz() { return _bm.T.buyu ? kkL('etki %20 uzun', 'effect 20% longer') : kkL('demleme %20 kısa', 'brewing 20% shorter'); }
function bmDurCiz() {
  const b = _bm; if (!b) return; const R = b.R, el = $('bmM').querySelector('.bmDur'), v = bmOdulVar(); let h;
  if (R.sn) { const kal = Math.max(0, R.sn - (Date.now() - b.t0) / 1000); h = '<span class="bmSn"><i style="width:' + (100 * kal / R.sn).toFixed(1) + '%"></i></span><span class="bmOd' + (v ? '' : ' yok') + '">🎁 ' + Math.ceil(kal) + kkL(' sn: ', ' s: ') + bmOdulYaz() + '</span>'; }
  else h = '<span class="bmCan" aria-label="' + kkL('Kalan hak ', 'Tries left ') + (R.can - b.hata) + '">' + '❤️'.repeat(Math.max(0, R.can - b.hata)) + '<s>' + '❤️'.repeat(Math.min(R.can, b.hata)) + '</s></span><span class="bmOd' + (v ? '' : ' yok') + '">🎁 ' + (R.hak ? kkL('En çok ' + R.hak + ' hata: ', 'At most ' + R.hak + ' misses: ') : kkL('Hatasız: ', 'No mistakes: ')) + bmOdulYaz() + '</span>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function bmNot(t) { const e = $('bmM').querySelector('.bmNot'); if (e) e.textContent = t; }
function bmAlt(kayip) {
  const b = _bm, us = bmSay(b.k) >= BM_USTA;
  $('bmM').querySelector('.bmAlt').innerHTML = '<button type="button" class="sm' + (kayip ? '' : ' g') + '" data-bmy="1">' + (kayip ? kkL('Yeniden dene', 'Try again') : kkL('Yeni bulmaca', 'New puzzle')) + '</button>' +
    (us ? '<button type="button" class="sm g" data-bmh="1">' + kkL('Bulmacasız yap', 'Skip the puzzle') + '</button>' : '');
}
// zamanlayıcı: bulmaca kapanınca ya da yenilenince kendiliğinden düşer
function bmSonra(f, ms) { const b = _bm, n = b.tur_; b.zam.push(setTimeout(function () { if (_bm === b && b.tur_ === n && !b.bitti) f(); }, ms)); }
// yanlış: hakkı bittiyse true döner
function bmHata(al) {
  const b = _bm; b.hata++; bmDurCiz(); bmSes('lose');
  al.classList.remove('sars'); void al.offsetWidth; al.classList.add('sars');
  if (b.hata < b.R.can) return false;
  bmDurdur(); al.classList.add('son'); bmNot(kkL('Büyü tutmadı. Malzemen duruyor, yeniden dene.', 'The spell fizzled. Your ingredients are safe, try again.')); bmAlt(true); return true;
}
function bmCoz(al) {
  const b = _bm; if (!b || b.bitti) return; const od = bmOdulVar(); bmDurdur(); bmDurCiz(); bmSes('win');
  const M = sim(); bmSay(b.k); M.us[b.k] = Math.min(999, (M.us[b.k] || 0) + 1);
  al.classList.add('son', 'tamam');
  bmNot('✨ ' + kkL('Büyü tuttu!', 'The spell holds!') + (od ? ' 🎁 ' + bmOdulYaz() : '') + (M.us[b.k] === BM_USTA ? ' · ' + kkL('Ustalaştın: artık bulmacasız da yapabilirsin.', 'Mastered: you can now skip the puzzle.') : ''));
  $('bmM').querySelector('.bmAlt').innerHTML = '';
  b.coz = function () { bmBitir(od); }; setTimeout(function () { if (_bm === b && b.coz) bmKapat(); }, M.us[b.k] === BM_USTA ? 2400 : 1300);
}
function bmBitir(od, hizli) { const b = _bm; if (!b || (hizli && bmSay(b.k) < BM_USTA)) return; bmKapat(); b.tamam(!!od); }

/* ---------- bulmacalar: (alan, zorluk 0–2, tema) ---------- */
function bmDugme(cls, ic, ad) { const d = document.createElement('button'); d.type = 'button'; d.className = cls; d.innerHTML = ic; if (ad) d.setAttribute('aria-label', ad); return d; }
// boru parçaları: bağlantı bitleri 1 üst, 2 sağ, 4 alt, 8 sol
function bmDon(p, n) { for (let i = 0; i < (n === undefined ? 1 : n); i++) p = ((p << 1) | (p >> 3)) & 15; return p; }
const BM_YON = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
function bmDevreAkis(P, n, y0) { // gücün ulaştığı karolar; y0 satırında soldan girer
  const G = {}, S0 = []; if (P[y0 * n] & 8) { G[y0 * n] = 1; S0.push(y0 * n); }
  while (S0.length) { const c = S0.pop(), x = c % n, y = (c - x) / n; BM_YON.forEach(function (d) { const a = x + d[0], b = y + d[1], j = b * n + a; if (a < 0 || b < 0 || a >= n || b >= n || G[j] || !(P[c] & d[2]) || !(P[j] & d[3])) return; G[j] = 1; S0.push(j); }); }
  return G;
}
function bmDevreKur(n) {
  const y0 = bmRas(n), y1 = bmRas(n); let yol = null;
  while (!yol) { // kendini kesmeyen rastgele yol; çok kısa olmasın
    const L = [y0 * n], V = {}; V[L[0]] = 1;
    for (;;) {
      const c = L[L.length - 1], x = c % n, y = (c - x) / n; if (c === y1 * n + n - 1) { if (L.length >= n + 2) yol = L; break; }
      const K = BM_YON.map(function (d) { return [x + d[0], y + d[1]]; }).filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !V[q[1] * n + q[0]]; });
      if (!K.length) break; const q = K[bmRas(K.length)], j = q[1] * n + q[0]; V[j] = 1; L.push(j);
    }
  }
  const P = []; for (let i = 0; i < n * n; i++) P.push([3, 5, 3, 7][bmRas(4)]);
  yol.forEach(function (c, i) { let p = 0; [i ? yol[i - 1] : null, i < yol.length - 1 ? yol[i + 1] : null].forEach(function (q, s) { if (q === null) { p |= s ? 2 : 8; return; } p |= q === c - n ? 1 : q === c + 1 ? 2 : q === c + n ? 4 : 8; }); P[c] = p; });
  const bit = y1 * n + n - 1; let K;
  do K = P.map(function (p) { return bmDon(p, bmRas(4)); }); while (bmDevreAkis(K, n, y0)[bit] && (K[bit] & 2));
  return { P: K, y0: y0, y1: y1, bit: bit, coz: P };
}
// renk ayırma: S = şişeler (dipten üste renk numaraları), 4 kat
function bmSiviOlur(a, b) { return a !== b && a.length && b.length < 4 && (!b.length || b[b.length - 1] === a[a.length - 1]); }
function bmSiviDok(a, b) { const r = a[a.length - 1]; while (a.length && b.length < 4 && a[a.length - 1] === r) b.push(a.pop()); }
function bmSiviTamam(S) { return S.every(function (s) { return !s.length || (s.length === 4 && s.every(function (r) { return r === s[0]; })); }); }
function bmSiviCozulur(S0) {
  const G = {}, Y = [S0]; let n = 0;
  while (Y.length && n++ < 6000) {
    const S = Y.pop(); if (bmSiviTamam(S)) return true;
    const h = S.map(function (s) { return s.join(''); }).sort().join('|'); if (G[h]) continue; G[h] = 1;
    for (let i = 0; i < S.length; i++) for (let j = 0; j < S.length; j++) if (bmSiviOlur(S[i], S[j])) { const K = S.map(function (s) { return s.slice(); }); bmSiviDok(K[i], K[j]); Y.push(K); }
  }
  return false;
}
function bmSiviKur(renk) {
  for (;;) {
    let L = []; for (let r = 0; r < renk; r++) L.push(r, r, r, r); L = bmKar(L);
    const S = []; for (let r = 0; r < renk; r++) S.push(L.slice(r * 4, r * 4 + 4)); S.push([], []);
    if (!S.some(function (s) { return s.length && bmSiviTamam([s]); }) && bmSiviCozulur(S)) return S;
  }
}
// güvenli yol: alttan üste rastgele bir yol açık bırakılır, kalan karoların bir kısmı tehlike
function bmYolKur(n, oran) {
  const A = {}; let x = bmRas(n), y = n - 1; const bas = y * n + x; A[bas] = 1;
  while (y > 0) { const yan = bmRas(3); if (yan === 0) y--; else { const a = x + (yan === 1 ? 1 : -1); if (a >= 0 && a < n) x = a; } A[y * n + x] = 1; }
  const bos = []; for (let i = 0; i < n * n; i++) if (!A[i]) bos.push(i);
  const T = {}; bmKar(bos).slice(0, Math.round(bos.length * oran)).forEach(function (i) { T[i] = 1; });
  return { bas: bas, son: x, T: T };
}
// tek çizgi şekilleri: noktalar (0–100) ve çizgiler; hepsi tek çizgide çizilebilir (en çok 2 tek dereceli nokta)
const BM_SEKIL = {
  ev: { p: [[20, 90], [80, 90], [80, 45], [20, 45], [50, 12]], e: ['01', '12', '23', '30', '02', '13', '34', '24'] },
  saat: { p: [[18, 12], [82, 12], [82, 88], [18, 88], [50, 50]], e: ['01', '23', '04', '14', '24', '34'] },
  kalkan: { p: [[18, 14], [82, 14], [82, 55], [50, 92], [18, 55], [50, 45]], e: ['01', '12', '23', '34', '40', '05', '15'] },
  tac: { p: [[14, 84], [86, 84], [88, 24], [66, 56], [50, 12], [34, 56], [12, 24]], e: ['01', '12', '23', '34', '45', '56', '60', '35'] },
  yildiz: { p: [[50, 8], [90, 38], [75, 88], [25, 88], [10, 38]], e: ['01', '12', '23', '34', '40', '02', '24', '41', '13', '30'] }
};
const BM_RENK = { kum: ['#e8b04a', '#c4572f', '#4f8f8b', '#8a5fb0'], su: ['#3fae6b', '#3d8fd1', '#e0607e', '#e6c13c'] }, BM_ISARET = ['●', '▲', '■', '✚'];

const BM_OYUN = {
  hafiza: function (al, z, L) {
    const n = z ? 6 : 4, uz = 4 + z, D0 = L.slice(0, n), sira = []; for (let i = 0; i < uz; i++) { let r; do r = bmRas(n); while (i && r === sira[i - 1]); sira.push(r); }
    let ac = false, j = 0; const B = D0.map(function (x, i) { const b = bmDugme('bmk', x); b.addEventListener('click', function () { bas(i); }); al.appendChild(b); return b; }); al.style.gridTemplateColumns = 'repeat(' + n / 2 + ',1fr)';
    function yak(i, c, ms) { B[i].classList.add(c); bmSonra(function () { B[i].classList.remove(c); }, ms); }
    function goster() { ac = false; j = 0; al.classList.add('izle'); bmNot(kkL('İzle…', 'Watch…')); sira.forEach(function (r, i) { bmSonra(function () { yak(r, 'yan', 420); bmSes('tik'); }, 600 + i * 640); }); bmSonra(function () { ac = true; al.classList.remove('izle'); bmNot(kkL('Sıra sende: 0/' + uz, 'Your turn: 0/' + uz)); }, 600 + uz * 640); }
    function bas(i) {
      if (!ac || _bm.bitti) return;
      if (i !== sira[j]) { ac = false; B[i].classList.add('kotu'); if (bmHata(al)) return; bmNot(kkL('Olmadı, bir daha izle.', 'Not quite, watch again.')); bmSonra(function () { B[i].classList.remove('kotu'); goster(); }, 900); return; }
      j++; yak(i, 'yan', 200); bmSes('tap'); bmNot(kkL('Sıra sende: ', 'Your turn: ') + j + '/' + uz); if (j === uz) bmCoz(al);
    }
    goster();
  },
  devre: function (al, z, renk) {
    const n = z ? 5 : 4, K = bmDevreKur(n), P = K.P, A = P.map(function () { return 0; }), I = P.slice();
    al.style.setProperty('--bmn', n); al.style.setProperty('--bmr', renk);
    const g = document.createElement('div'); g.className = 'bmg'; al.innerHTML = '<div class="bmuc"></div>'; al.appendChild(g); al.insertAdjacentHTML('beforeend', '<div class="bmuc"></div>');
    const uc = al.querySelectorAll('.bmuc'); for (let y = 0; y < n; y++) { uc[0].insertAdjacentHTML('beforeend', '<span>' + (y === K.y0 ? '⚡' : '') + '</span>'); uc[1].insertAdjacentHTML('beforeend', '<span>' + (y === K.y1 ? '⭐' : '') + '</span>'); }
    const B = I.map(function (p, i) {
      let c = ''; [[1, 50, 0], [2, 100, 50], [4, 50, 100], [8, 0, 50]].forEach(function (q) { if (p & q[0]) c += '<path d="M50 50L' + q[1] + ' ' + q[2] + '"/>'; });
      const b = bmDugme('bmp', '<svg viewBox="0 0 100 100" aria-hidden="true">' + c + '<circle cx="50" cy="50" r="11"/></svg>', kkL('Döndür', 'Turn'));
      b.addEventListener('click', function () { if (_bm.bitti) return; A[i]++; P[i] = bmDon(P[i]); b.firstChild.style.transform = 'rotate(' + A[i] * 90 + 'deg)'; bmSes('tap'); ciz(); }); g.appendChild(b); return b;
    });
    function ciz() { const G = bmDevreAkis(P, n, K.y0); B.forEach(function (b, i) { b.classList.toggle('on', !!G[i]); }); if (G[K.bit] && (P[K.bit] & 2)) bmCoz(al); }
    ciz();
  },
  eslestir: function (al, z, L) {
    const c = z ? 8 : 6, K = bmKar(L.slice(0, c).concat(L.slice(0, c))); let ac = [], kal = c, kilit = true;
    const B = K.map(function (x, i) { const b = bmDugme('bmkart ac', '<span>' + x + '</span>', kkL('Kart ', 'Card ') + (i + 1)); b.addEventListener('click', function () { bas(i); }); al.appendChild(b); return b; });
    bmNot(kkL('Aklında tut…', 'Memorise…')); bmSonra(function () { B.forEach(function (b) { b.classList.remove('ac'); }); kilit = false; bmNot(''); }, 3000);
    function bas(i) {
      if (kilit || _bm.bitti || B[i].classList.contains('ac')) return; B[i].classList.add('ac'); ac.push(i); bmSes('tap'); if (ac.length < 2) return;
      const a = ac[0], b = ac[1]; ac = [];
      if (K[a] === K[b]) { B[a].classList.add('es'); B[b].classList.add('es'); if (!--kal) bmCoz(al); return; }
      if (bmHata(al)) return; kilit = true; bmSonra(function () { B[a].classList.remove('ac'); B[b].classList.remove('ac'); kilit = false; }, 750);
    }
  },
  ritim: function (al, z, ik) {
    const top = 3 + (z ? 1 : 0); let n = 0, x = 0, yon = 1, t0 = 0, dur = 0, en, sol;
    al.innerHTML = '<div class="bmvur">' + ik + '</div><div class="bmcub"><i></i><b></b></div>'; const v = al.querySelector('.bmvur'), yb = al.querySelector('.bmcub i'), ib = al.querySelector('.bmcub b');
    const d = bmDugme('bmbas', kkL('VUR', 'STRIKE')); al.appendChild(d);
    function bolge() { en = Math.max(12, 24 - 3 * n - 3 * z); sol = 5 + Math.random() * (90 - en); yb.style.left = sol + '%'; yb.style.width = en + '%'; bmNot(kkL('Vuruş ', 'Strike ') + n + '/' + top); }
    function kare(t) { if (!_bm || _bm.bitti) return; const s = t0 ? Math.min(50, t - t0) : 0; t0 = t; if (t > dur) { x += yon * s * (.062 + .012 * n + .01 * z); if (x >= 100) { x = 100; yon = -1; } if (x <= 0) { x = 0; yon = 1; } ib.style.left = x + '%'; } _bm.raf = requestAnimationFrame(kare); }
    d.addEventListener('pointerdown', function (e) { e.preventDefault(); vur(); }); d.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); vur(); } });
    function vur() {
      if (_bm.bitti || performance.now() < dur) return; v.classList.remove('vur'); void v.offsetWidth; v.classList.add('vur'); dur = performance.now() + 450;
      if (x < sol - 1 || x > sol + en + 1) { bmHata(al); return; }
      n++; bmSes('tap'); if (n === top) { bmNot(kkL('Vuruş ', 'Strike ') + n + '/' + top); return bmCoz(al); } bolge();
    }
    bolge(); _bm.raf = requestAnimationFrame(kare);
  },
  yol: function (al, z, ik) {
    const n = z > 1 ? 6 : 5, K = bmYolKur(n, z > 1 ? .62 : .55); let yer = K.bas, kilit = true; al.style.setProperty('--bmn', n);
    const B = []; for (let i = 0; i < n * n; i++) { const b = bmDugme('bmkr', '', kkL('Karo ', 'Tile ') + (i + 1)); b.addEventListener('click', function () { bas(i); }); al.appendChild(b); B.push(b); }
    function ciz(goster) { B.forEach(function (b, i) { b.textContent = i === yer ? ik[0] : i === K.son ? ik[2] : goster && K.T[i] ? ik[1] : ''; b.classList.toggle('teh', !!(goster && K.T[i])); b.classList.toggle('ben', i === yer); b.classList.toggle('kom', !goster && komsu(i)); }); }
    function komsu(i) { const a = yer % n, b = i % n, c = (yer - a) / n, d = (i - b) / n; return Math.abs(a - b) + Math.abs(c - d) === 1; }
    function goster(ms) { kilit = true; ciz(true); bmNot(kkL('Aklında tut…', 'Memorise…')); bmSonra(function () { kilit = false; ciz(false); bmNot(kkL('Şimdi yürü.', 'Now walk.')); }, ms); }
    function bas(i) {
      if (kilit || _bm.bitti || !komsu(i)) return;
      if (K.T[i]) { B[i].textContent = ik[1]; B[i].classList.add('teh'); if (bmHata(al)) { ciz(true); return; } yer = K.bas; goster(1800); return; }
      yer = i; B[i].classList.add('iz'); bmSes('tap'); ciz(false); if (i === K.son) bmCoz(al);
    }
    goster(3200);
  },
  sivi: function (al, z, tema) {
    const S0 = bmSiviKur(z > 1 ? 4 : 3), R = BM_RENK[tema]; let S = S0.map(function (s) { return s.slice(); }), sec = -1;
    const kut = document.createElement('div'); kut.className = 'bmss'; al.appendChild(kut);
    const B = S.map(function (s, i) { const b = bmDugme('bmsise', '', kkL('Şişe ', 'Bottle ') + (i + 1)); b.addEventListener('click', function () { bas(i); }); kut.appendChild(b); return b; });
    const r = bmDugme('sm g', kkL('Baştan al', 'Start over')); r.addEventListener('click', function () { if (_bm.bitti) return; S = S0.map(function (s) { return s.slice(); }); sec = -1; ciz(); }); al.appendChild(r);
    function ciz() { B.forEach(function (b, i) { b.classList.toggle('sec', i === sec); b.innerHTML = S[i].map(function (x) { return '<i style="background:' + R[x] + '">' + BM_ISARET[x] + '</i>'; }).join(''); }); }
    function bas(i) {
      if (_bm.bitti) return; if (sec < 0) { if (S[i].length) sec = i; } else if (sec === i) sec = -1; else if (bmSiviOlur(S[sec], S[i])) { bmSiviDok(S[sec], S[i]); sec = -1; } else sec = S[i].length ? i : -1;
      bmSes('tap'); ciz(); if (bmSiviTamam(S)) bmCoz(al);
    }
    ciz();
  },
  isik: function (al, z, t) {
    const A = [1, 1, 1, 1, 1, 1, 1, 1, 1]; al.style.setProperty('--bmr', t[1]);
    function cev(i) { const x = i % 3, y = (i - x) / 3; [[0, 0]].concat(BM_YON).forEach(function (d) { const a = x + d[0], b = y + d[1]; if (a >= 0 && b >= 0 && a < 3 && b < 3) A[b * 3 + a] ^= 1; }); }
    bmKar([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2 + z).forEach(cev); // her hamle kümesi ayrı bir duruma gider: hep çözülür, hiç bitmiş başlamaz
    const B = A.map(function (_, i) { const b = bmDugme('bmis', t[0], kkL('Taş ', 'Stone ') + (i + 1)); b.addEventListener('click', function () { if (_bm.bitti) return; cev(i); bmSes('tap'); ciz(); if (A.every(Boolean)) bmCoz(al); }); al.appendChild(b); return b; });
    function ciz() { B.forEach(function (b, i) { b.classList.toggle('on', !!A[i]); b.setAttribute('aria-pressed', A[i] ? 'true' : 'false'); }); }
    ciz();
  },
  ciz: function (al, z, L) {
    const K = BM_SEKIL[L[(_bm.tur_ - 1 + bmSay(_bm.k)) % L.length]], G = {}; let yer = -1, n = 0, kilit = false;
    al.innerHTML = '<svg viewBox="0 0 100 100">' + K.e.map(function (e) { const a = K.p[+e[0]], b = K.p[+e[1]]; return '<path data-e="' + e + '" d="M' + a.join(' ') + 'L' + b.join(' ') + '"/>'; }).join('') + K.p.map(function (p, i) { return '<circle data-p="' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4.6"/>'; }).join('') + '</svg>';
    const sv = al.firstChild; let bas = false;
    function kenar(a, b) { return K.e.find(function (e) { return e === '' + a + b || e === '' + b + a; }); }
    function boya() { sv.querySelectorAll('path').forEach(function (p) { p.classList.toggle('on', !!G[p.dataset.e]); }); sv.querySelectorAll('circle').forEach(function (c) { c.classList.toggle('on', +c.dataset.p === yer); }); bmNot(n + '/' + K.e.length); }
    function sifir() { for (const e in G) delete G[e]; yer = -1; n = 0; kilit = false; boya(); }
    function git(i) {
      if (kilit || _bm.bitti || i === yer) return; if (yer < 0) { yer = i; bmSes('tap'); boya(); return; }
      const e = kenar(yer, i); if (!e || G[e]) return; G[e] = 1; n++; yer = i; bmSes('tap'); boya(); if (n === K.e.length) return bmCoz(al);
      if (!K.p.some(function (_, j) { const q = kenar(yer, j); return j !== yer && q && !G[q]; })) { kilit = true; if (bmHata(al)) return; bmNot(kkL('Çıkmaza girdin, baştan çiz.', 'Dead end, draw it again.')); bmSonra(sifir, 1100); }
    }
    function nokta(e) { const r = sv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; const i = K.p.findIndex(function (p) { return Math.hypot(p[0] - x, p[1] - y) < 10; }); if (i >= 0) git(i); }
    sv.addEventListener('pointerdown', function (e) { e.preventDefault(); bas = true; try { sv.setPointerCapture(e.pointerId); } catch (x) { } nokta(e); });
    sv.addEventListener('pointermove', function (e) { if (bas) nokta(e); });
    ['pointerup', 'pointercancel'].forEach(function (o) { sv.addEventListener(o, function () { bas = false; }); }); boya();
  },
  hedef: function (al, z, ik) {
    const top = 8 + 2 * z, om = 1500 - 150 * z; let n = 0, son = -1;
    const B = []; for (let i = 0; i < 9; i++) { const b = bmDugme('bmhd', '<span></span>', kkL('Yer ', 'Spot ') + (i + 1)); b.addEventListener('pointerdown', function (e) { e.preventDefault(); vur(i); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vur(i); } }); al.appendChild(b); B.push({ el: b, s: b.firstChild, t: 0, no: 0 }); }
    function yaz() { bmNot(ik[0] + ' ' + n + '/' + top + ' · ' + ik[1] + ' ' + kkL('dokunma', 'don’t touch')); }
    function sil(b) { b.t = 0; b.no++; b.el.classList.remove('var'); }
    function cik() {
      let i; do i = bmRas(9); while (B[i].t || i === son); son = i; const b = B[i], dost = Math.random() < .25; b.t = dost ? 2 : 1; const no = ++b.no; b.s.textContent = ik[dost ? 1 : 0]; b.el.classList.remove('vuruldu'); b.el.classList.add('var');
      bmSonra(function () { if (b.no !== no || !b.t) return; const d = b.t === 1; sil(b); if (d) bmHata(al); }, om);
      bmSonra(cik, 760 - 60 * z);
    }
    function vur(i) { const b = B[i]; if (_bm.bitti || !b.t) return; const d = b.t === 1; sil(b); if (!d) { bmHata(al); return; } b.el.classList.add('vuruldu'); n++; bmSes('tap'); yaz(); if (n >= top) bmCoz(al); }
    yaz(); bmSonra(cik, 700);
  },
  terazi: function (al, z, ik) {
    const say = z > 1 ? 7 : 6, A = bmKar([2, 3, 4, 5, 6, 7, 8, 9, 11, 13]).slice(0, say), hed = A.slice(0, z > 1 ? 4 : 3).reduce(function (a, b) { return a + b; }, 0), L = bmKar(A), S = {};
    al.innerHTML = '<div class="bmter"><div class="bmkol"><span class="bmkef">' + hed + '</span><span class="bmkef sag">0</span></div><div class="bmayak"></div></div><div class="bmtas"></div>';
    const kol = al.querySelector('.bmkol'), sag = al.querySelector('.sag'), T = al.querySelector('.bmtas');
    L.forEach(function (w, i) { const b = bmDugme('bmt', '<span>' + ik + '</span><b>' + w + '</b>', kkL('Ağırlık ', 'Weight ') + w); b.addEventListener('click', function () { if (_bm.bitti) return; S[i] = !S[i]; b.classList.toggle('on', S[i]); bmSes('tap'); ciz(); }); T.appendChild(b); });
    function ciz() { let t = 0; L.forEach(function (w, i) { if (S[i]) t += w; }); sag.textContent = t; kol.style.transform = 'rotate(' + Math.max(-14, Math.min(14, (t - hed) * .9)) + 'deg)'; if (t === hed) bmCoz(al); }
    ciz();
  }
};

function bmInit() {
  const st = document.createElement('style');
  st.textContent = '#bmM{position:fixed;inset:0;z-index:264;display:flex;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(82px + env(safe-area-inset-bottom,0px));background:rgba(8,6,14,.8);box-sizing:border-box}#bmM.hide{display:none!important}' +
    '#bmM .bmIc{width:min(400px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:12px;border-radius:16px;background:radial-gradient(circle at 50% 35%,#3d2f55,#211a2e 75%);border:1.5px solid #8a6bc4;color:#f4ecff;box-shadow:0 10px 40px rgba(0,0,0,.6);font-family:Nunito,system-ui,sans-serif}' +
    '#bmM .bmBas{display:flex;align-items:center;gap:10px}#bmM .bmBas>div{flex:1;min-width:0;display:flex;flex-direction:column}#bmM .bmBas b{font-size:17px}#bmM .bmBas small{color:#cbb8ec;font-size:13px}#bmM .bmIk{font-size:30px;flex:none}#bmM .bmIk img{width:44px;height:44px;object-fit:cover;border-radius:10px;display:block;pointer-events:none}' +
    '#bmM p{margin:8px 0;font-size:14px;line-height:1.35;color:#e6dbf7}#bmM .bmNot{min-height:19px;text-align:center;font-weight:700;color:#ffe3a0}' +
    '#bmM .bmDur{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 10px;font-size:13px;margin:0 0 10px}#bmM .bmCan s{opacity:.25;filter:grayscale(1);text-decoration:none}#bmM .bmCan{letter-spacing:1px;white-space:nowrap}#bmM .bmSn{flex:1;min-width:70px;height:8px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}#bmM .bmSn i{display:block;height:100%;background:#8fd36b;border-radius:9px;transition:width .25s linear}#bmM .bmOd{color:#bdf09c;font-weight:700}#bmM .bmOd.yok{color:#a698bd;text-decoration:line-through}' +
    '#bmM .bmAlt{display:flex;gap:8px;justify-content:center;min-height:36px}' +
    '#bmM .bmAl{position:relative;touch-action:manipulation;-webkit-user-select:none;user-select:none}#bmM .bmAl.son{pointer-events:none}#bmM .bmAl.tamam{filter:drop-shadow(0 0 12px #ffe08a)}#bmM .bmAl.sars{animation:bmSars .35s}@keyframes bmSars{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}' +
    // ortak taş görünümü (oyunun genel düğme biçimini ezer)
    '#bmM .bmAl button:not(.sm){min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:1.5px solid rgba(255,255,255,.18)!important;border-radius:12px!important;background:rgba(255,255,255,.08)!important;box-shadow:none!important;color:#fff!important;text-shadow:none!important;font:700 28px/1 Nunito,system-ui,sans-serif!important;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;transition:transform .12s,background .15s,opacity .15s}' +
    '#bmM .bm-hafiza{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:9px}#bmM .bm-hafiza button.bmk{height:84px;font-size:38px!important}#bmM .bm-hafiza.izle .bmk{opacity:.55}#bmM .bm-hafiza .bmk.yan{opacity:1!important;background:#ffd86b!important;transform:scale(1.06)}#bmM .bm-hafiza .bmk.kotu{background:#c2402f!important}' +
    '#bmM .bm-devre{display:flex;justify-content:center}#bmM .bm-devre .bmg{display:grid;grid-template-columns:repeat(var(--bmn),1fr);gap:3px;width:min(290px,100% - 52px);aspect-ratio:1}#bmM .bm-devre .bmuc{display:flex;flex-direction:column;width:26px}#bmM .bm-devre .bmuc span{flex:1;display:flex;align-items:center;justify-content:center;font-size:20px}#bmM .bm-devre button.bmp{border-radius:7px!important}#bmM .bmp svg{width:100%;height:100%;display:block;transition:transform .16s}#bmM .bmp path{stroke:#8d80a3;stroke-width:17;fill:none}#bmM .bmp circle{fill:#8d80a3}#bmM .bmp.on path{stroke:var(--bmr)}#bmM .bmp.on circle{fill:var(--bmr)}' +
    '#bmM .bm-eslestir{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}#bmM .bm-eslestir button.bmkart{height:66px;background:#5b4585!important}#bmM .bmkart span{visibility:hidden}#bmM .bm-eslestir .bmkart.ac{background:#f3e8cf!important}#bmM .bmkart.ac span{visibility:visible}#bmM .bm-eslestir .bmkart.es{background:#9fd67c!important}' +
    '#bmM .bm-ritim{display:flex;flex-direction:column;align-items:center;gap:14px}#bmM .bmvur{font-size:64px;line-height:1.1}#bmM .bmvur.vur{animation:bmVur .35s}@keyframes bmVur{40%{transform:rotate(-24deg) scale(1.18)}}#bmM .bmcub{position:relative;width:100%;height:30px;border-radius:15px;background:rgba(255,255,255,.13);overflow:hidden}#bmM .bmcub i{position:absolute;top:0;bottom:0;background:#6fbf4c}#bmM .bmcub b{position:absolute;top:0;bottom:0;width:5px;margin-left:-2.5px;background:#fff;box-shadow:0 0 6px #fff}#bmM .bm-ritim button.bmbas{width:150px;height:60px;font-size:20px!important;background:#8a5bd6!important}#bmM .bmbas:active{transform:scale(.95)}' +
    '#bmM .bm-yol{display:grid;grid-template-columns:repeat(var(--bmn),1fr);gap:4px;max-width:320px;margin:0 auto}#bmM .bm-yol button.bmkr{aspect-ratio:1;font-size:24px!important;border-radius:9px!important}#bmM .bm-yol .bmkr.kom{border-color:#ffe08a!important}#bmM .bm-yol .bmkr.iz{background:rgba(143,211,107,.3)!important}#bmM .bm-yol .bmkr.teh{background:rgba(214,72,48,.5)!important}#bmM .bm-yol .bmkr.ben{background:#ffd86b!important}' +
    '#bmM .bm-sivi{display:flex;flex-direction:column;align-items:center;gap:14px}#bmM .bmss{display:flex;justify-content:center;gap:9px;width:100%}#bmM .bm-sivi button.bmsise{flex:0 1 46px;height:142px;flex-direction:column-reverse;justify-content:flex-start;border-width:2px!important;border-top-width:0!important;border-color:rgba(255,255,255,.6)!important;border-radius:4px 4px 20px 20px!important;overflow:hidden}#bmM .bm-sivi .bmsise.sec{transform:translateY(-10px);border-color:#ffe08a!important}#bmM .bmsise i{width:100%;height:34px;flex:none;font:700 13px/34px system-ui;font-style:normal;color:rgba(0,0,0,.45);text-align:center}' +
    '#bmM .bm-isik{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;max-width:270px;margin:0 auto}#bmM .bm-isik button.bmis{aspect-ratio:1;font-size:36px!important;filter:grayscale(1) brightness(.55)}#bmM .bm-isik .bmis.on{filter:none;background:var(--bmr)!important;box-shadow:0 0 14px var(--bmr)!important}' +
    '#bmM .bm-ciz svg{display:block;width:min(290px,100%);margin:0 auto;touch-action:none;cursor:pointer;overflow:visible}#bmM .bm-ciz path{stroke:rgba(255,255,255,.25);stroke-width:2.4;stroke-linecap:round;fill:none}#bmM .bm-ciz path.on{stroke:#ffd86b;stroke-width:3.4}#bmM .bm-ciz circle{fill:#b89af0;stroke:#fff;stroke-width:.8}#bmM .bm-ciz circle.on{fill:#ffd86b}' +
    '#bmM .bm-hedef{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#bmM .bm-hedef button.bmhd{height:80px;font-size:42px!important;border-radius:50%/42%!important;background:rgba(0,0,0,.28)!important}#bmM .bmhd span{transform:scale(0);transition:transform .13s}#bmM .bmhd.var span{transform:none}#bmM .bm-hedef .bmhd.vuruldu{background:rgba(143,211,107,.45)!important}' +
    '#bmM .bm-terazi{display:flex;flex-direction:column;gap:14px}#bmM .bmter{position:relative;height:104px;width:min(290px,100%);margin:22px auto 0}#bmM .bmkol{position:absolute;left:12%;right:12%;top:46px;height:6px;border-radius:4px;background:#d9b25c;transition:transform .3s}#bmM .bmkef{position:absolute;bottom:4px;left:-28px;width:58px;height:42px;border-radius:10px;background:#6a5096;border:1.5px solid #d9b25c;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;box-sizing:border-box}#bmM .bmkef.sag{left:auto;right:-28px}#bmM .bmayak{position:absolute;left:50%;top:50px;margin-left:-15px;border:15px solid transparent;border-top:0;border-bottom:52px solid #a8853d}#bmM .bmtas{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}#bmM .bm-terazi button.bmt{height:62px;flex-direction:column;gap:4px;font-size:22px!important}#bmM .bmt b{font-size:16px}#bmM .bm-terazi .bmt.on{background:#ffd86b!important;color:#33240c!important}' +
    '#simv .bmroz{white-space:nowrap}@media (prefers-reduced-motion:reduce){#bmM .bmAl.sars,#bmM .bmvur.vur{animation:none}}';
  document.head.appendChild(st);
}
