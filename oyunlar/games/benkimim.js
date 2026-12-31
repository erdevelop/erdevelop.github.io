/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Ben Kimim — herkesin alnında kendisinin göremediği bir ad yazar. Sırası gelen evet/hayır sorusu sorar, diğerleri düğmeyle cevaplar; "evet" alırsa
   (en çok 3 kez) sormaya devam eder. Adını erken bulan çok puan alır. Oda ve ekran iskeleti: assets/parti.js. Ad|kabul edilen başka yazılışlar */
(function () {
'use strict';
const L = {
  hayvan: 'Aslan,Fil,Zürafa,Penguen,Timsah,Kanguru,Ahtapot,Kaplumbağa,Kelebek,Arı,Köpekbalığı,Papağan,Deve,Kirpi,Sincap,Yunus,Baykuş,Zebra,Maymun,Kurbağa,Tavuk,İnek,Yılan,Balina,Tilki,Ayı,Kedi,Köpek,At,Koyun,Panda,Flamingo,Salyangoz,Örümcek,Karınca,Tavşan,Kaplan,Gergedan,Yarasa,Horoz',
  karakter: 'Pamuk Prenses,Kırmızı Başlıklı Kız,Pinokyo,Örümcek Adam|spiderman,Batman|yarasa adam,Süperman|superman,Şirine,Şirin Baba,Harry Potter,Elsa,Külkedisi|sindirella,Rapunzel,Peter Pan,Aladdin|alaaddin,Robin Hood,Tarzan,Sherlock Holmes,Drakula|dracula,Shrek,Süngerbob|sünger bob,Mickey Mouse|miki fare,Buz Devri Sid|sid,Winnie the Pooh|vini,Keloğlan,Nasreddin Hoca,Noel Baba,Deniz Kızı|küçük deniz kızı|ariel,Çizmeli Kedi,Hulk,Pikaçu|pikachu,Red Kit,Heidi,Donald Duck|donald,King Kong,Zorro,Alice|alis,Hansel ve Gretel|hansel,Bugs Bunny,Tom ve Jerry|tom,Uyuyan Güzel',
  kisi: 'Atatürk|mustafa kemal|mustafa kemal atatürk,Albert Einstein|einstein,Leonardo da Vinci|da vinci|leonardo,Mozart,Beethoven,Shakespeare,Napolyon|napoleon,Kleopatra,Jül Sezar|sezar,Isaac Newton|newton,Marie Curie|curie,Kristof Kolomb|kolomb,Neil Armstrong|armstrong,Charlie Chaplin|chaplin|şarlo,Picasso,Van Gogh,Mimar Sinan,Fatih Sultan Mehmet|fatih,Mevlana,Barış Manço,Galileo,Edison|thomas edison,Tesla|nikola tesla,Gandi|gandhi,Marco Polo,Büyük İskender|iskender,Cengiz Han,Kemal Sunal,Muhammed Ali|muhammad ali,Pele,Michael Jackson,Elvis Presley|elvis,Sabiha Gökçen,Aziz Sancar,Darwin|charles darwin,Arşimet,Sokrates,Graham Bell,Agatha Christie,Jules Verne',
  meslek: 'Doktor,Öğretmen,İtfaiyeci,Polis,Pilot,Aşçı,Berber|kuaför,Çiftçi,Astronot,Garson,Marangoz,Postacı,Dişçi|diş hekimi,Avukat,Hâkim|yargıç,Futbolcu,Ressam,Şarkıcı,Şoför,Balıkçı,Fırıncı,Terzi,Veteriner,Kaptan,Dedektif,Palyaço,Sihirbaz,Fotoğrafçı,Gazeteci,Kasap,Manav,Bahçıvan,Madenci,Hemşire,Mimar,Hakem,Dalgıç,Kral,Asker,Çöpçü|temizlik görevlisi',
};
const M = typeof module !== 'undefined' && module.exports, P = M ? require('../assets/parti.js') : window.Parti;
const TUM = {}; for (const k in L) TUM[k] = L[k].split(',').map(s => s.split('|')); TUM.karisik = Object.values(TUM).flat();
const SORU = 90000, CEVAP = 30000, SONUC = 5000, UST = 3;
const sade = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
function fark(a, b) { let o = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(o[j] + 1, n[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); o = n; } return o[b.length]; }
/* tahmin tutuyor mu: uzun adlarda bir harf yanlışı hoş görülür; o yanlışla başka bir ada denk geliyorsa kabul edilmez */
function tutar(ad, x) {
  const g = sade(x), W = TUM.karisik.find(w => w[0] === ad) || [ad]; if (!g) return false; const ADLAR = w => w.map(sade); if (ADLAR(W).includes(g)) return true;
  if (TUM.karisik.some(w => w !== W && ADLAR(w).includes(g))) return false; return ADLAR(W).some(a => a.length >= 6 && fark(a, g) <= 1);
}
function yeni(ak, D, o, t) {
  const gec = ((o && o.gec) || []).slice(-60), h = TUM[D.kat] || TUM.karisik; let A = P.karis(h.filter(w => !gec.includes(w[0]))); if (A.length < ak.length) A = P.karis(h);
  const d = { kat: D.kat, W: {}, P: {}, N: {}, bul: [], tur: 1, ust: 0, C: {}, soru: '', son: null, ilk: P.karis(ak)[0] }; ak.forEach((p, i) => { d.W[p] = A[i][0]; d.P[p] = (o && o.P && o.P[p]) || 0; d.N[p] = []; });
  d.gec = gec.concat(Object.values(d.W)); d.sira = d.ilk; P.asama(d, 'soru', t, SORU); return d;
}
const kalanlar = d => d.ak.filter(p => !d.bul.some(b => b[0] === p));
function sonraki(d, t, varMi, ayni) {
  const K = kalanlar(d); if (K.length <= 1) { P.asama(d, 'bitti', t); return; }
  d.tur++; d.C = {}; d.soru = ''; if (ayni && K.includes(d.sira)) d.ust++; else { d.ust = 0; const n = d.ak.length, i = d.ak.indexOf(d.sira), S = Array.from({ length: n }, (_, k) => d.ak[(i + 1 + k) % n]).filter(p => K.includes(p)); d.sira = S.find(varMi); if (d.sira == null) d.sira = S[0]; }
  P.asama(d, 'soru', t, SORU);
}
function ilerlet(d, t, varMi) {
  if (d.d === 'soru') { if (t < d.bit && varMi(d.sira)) return false; if (t < d.bit && !kalanlar(d).some(varMi)) return false; sonraki(d, t, varMi); return true; }
  if (d.d === 'cevap') {
    const B = d.ak.filter(p => p !== d.sira && varMi(p)); if (t < d.bit && !(B.length && B.every(p => d.C[p]))) return false;
    const n = k => Object.values(d.C).filter(c => c === k).length, e = n('e'), h = n('h'), r = e > h ? 'e' : h > e ? 'h' : 'b'; d.son = { t: 'soru', p: d.sira, s: d.soru, r }; d.N[d.sira] = d.N[d.sira].concat([[d.soru, r]]).slice(-14); P.asama(d, 'sonuc', t, SONUC); return true;
  }
  if (d.d === 'sonuc') { if (t < d.bit) return false; sonraki(d, t, varMi, d.son && d.son.t === 'soru' && d.son.r === 'e' && d.ust < UST - 1); return true; }
  return false;
}
function sor(d, p, s, t) { if (d.d !== 'soru' || d.sira !== p) return false; d.soru = String(s || '').trim().slice(0, 70); d.C = {}; P.asama(d, 'cevap', t, CEVAP); }
function tahminEt(d, p, s, t) { if (d.d !== 'soru' || d.sira !== p) return false; const ok = tutar(d.W[p], s); if (ok) { const n = kalanlar(d).length - 1; d.P[p] = (d.P[p] || 0) + n; d.bul.push([p, n]); } d.son = { t: ok ? 'bildi' : 'yanlis', p, s: String(s).trim().slice(0, 30) }; P.asama(d, 'sonuc', t, SONUC); }
function pes(d, p, t) { if (d.d !== 'soru' || d.sira !== p) return false; d.bul.push([p, 0]); d.son = { t: 'pes', p }; P.asama(d, 'sonuc', t, SONUC); }
if (M) { module.exports = { TUM, tutar, yeni, ilerlet, sor, tahminEt, pes, kalanlar }; return; }
if (!window.registerGame || !P) return;
const CEV = { e: '✅ Evet', h: '❌ Hayır', b: '🤷 Kararsız' };
P.kaydet({
  id: 'benkimim', title: 'Ben Kimim', emoji: '🤔', category: 'Parti', tags: 'ben kimim alnında ne yazıyor tahmin evet hayır soru aile parti çevrimiçi çok kişilik arkadaş', enAz: 2, enCok: 10, ozel: true, yine: 'Yeni tur',
  aciklama: 'Alnındaki adı herkes görür, sen göremezsin. Evet/hayır sorularıyla kim olduğunu bul. 2–10 kişi, herkes kendi telefonundan.',
  tanit: 'Alnındaki adı herkes görür, bir tek sen göremezsin. Evet ya da hayır diye cevaplanacak sorularla kim olduğunu bul.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#dcfce7"/><path d="M14 90c1-17 13-24 31-24s30 7 31 24z" fill="#16a34a"/><circle cx="45" cy="45" r="25" fill="#fcd9b6"/><path d="M20 42c0-19 10-28 25-28s25 9 25 28c-5-8-10-11-25-11s-20 3-25 11z" fill="#7c4a21"/><rect x="25" y="21" width="40" height="19" rx="4" fill="#fde047" transform="rotate(-4 45 30)"/><text x="45" y="37" text-anchor="middle" font-size="18" font-weight="900" fill="#854d0e" font-family="system-ui">?</text><circle cx="36" cy="50" r="3" fill="#1f2937"/><circle cx="54" cy="50" r="3" fill="#1f2937"/><path d="M38 60q7 5 14 0" fill="none" stroke="#1f2937" stroke-width="2.500" stroke-linecap="round"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><rect x="7" y="4" width="10" height="6" rx="1"/><path d="M9 14h.01M15 14h.01M9.500 17.500h5"/></svg>',
  ayar: [{ k: 'kat', ad: 'Konu', v: 'karisik', sec: [['karisik', 'Karışık'], ['hayvan', 'Hayvan'], ['karakter', 'Masal, film'], ['kisi', 'Ünlü'], ['meslek', 'Meslek']] }],
  css: `.bk-al{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:7px}.bk-al div{padding:9px;border-radius:13px;background:var(--bg2);text-align:center;font-weight:800;font-size:13px;color:var(--ink-soft);border:2px solid transparent;min-width:0}.bk-al div b{display:block;margin-top:4px;padding:7px 4px;border-radius:8px;background:#fde047;color:#713f12;font-size:15px;line-height:1.2}.bk-al div.sira{border-color:var(--accent)}.bk-al div.ok b{background:#86efac;color:#14532d}
.bk-not{display:flex;flex-direction:column;gap:4px}.bk-not div{display:flex;gap:8px;justify-content:space-between;padding:7px 10px;border-radius:9px;background:var(--bg2);font-weight:700;font-size:13.5px;color:var(--ink)}.bk-not div span:first-child{min-width:0;overflow-wrap:anywhere}.bk-not div span:last-child{flex:none}`,
  yeni, ilerlet, ustYazi: X => X.S.d === 'bitti' ? 'Tur bitti' : X.S.sira === X.ben && !X.izle ? '<b>Sıra sende</b>' : `Sıra: ${X.adR(X.S.sira)}`,
  girince(X) {
    const S = X.S; if (S.d === 'soru' && S.sira === X.ben) { X.ses('click'); try { navigator.vibrate && navigator.vibrate(40); } catch (e) { } } if (S.d === 'sonuc' && S.son.t === 'bildi') X.ses('score');
    if (S.d === 'bitti' && !X.izle) { const kaz = !!S.bul[0] && S.bul.find(b => b[1] > 0) && S.bul.find(b => b[1] > 0)[0] === X.ben; X.paylas(`Ben Kimim: ${kaz ? 'kim olduğumu ilk ben buldum! 🏆' : S.W[X.ben] + ' imişim! 😄'}`); X.sonuc(kaz, 't' + S.no); }
  },
  ciz(X) {
    const S = X.S, b = X.ben, esc = X.esc, bildi = p => S.bul.some(x => x[0] === p), acik = p => S.d === 'bitti' || bildi(p) || (p !== b && !X.izle), benim = S.sira === b && !X.izle;
    const alin = `<div class="bk-al">${S.ak.map(p => `<div class="${S.sira === p && S.d !== 'bitti' ? 'sira ' : ''}${bildi(p) ? 'ok' : ''}">${X.adR(p)}${X.varMi(p) ? '' : ' (koptu)'}<b>${acik(p) ? esc(S.W[p]) : '❓'}</b></div>`).join('')}</div>`;
    const not = !X.izle && S.N[b].length ? `<p>Senin soruların</p><div class="bk-not">${S.N[b].slice().reverse().map(([s, r]) => `<div><span>${esc(s || '(sesli soru)')}</span><span>${CEV[r]}</span></div>`).join('')}</div>` : '';
    if (S.d === 'bitti') return `<h2>🎉 Tur bitti</h2>${alin}${X.skor()}`;
    let orta = '';
    if (S.d === 'soru') orta = benim ? `<div class="pt-kutu"><h3>${S.ust ? 'Evet aldın, bir soru daha!' : 'Bir soru sor ya da tahmin et'}</h3><input id="bk-soru" maxlength="70" placeholder="Sorunu yaz ya da sesli sor" autocomplete="off" data-gir="sor"><button class="pt-b ana" data-a="sor">❓ Sor</button>
        <div class="pt-sat"><input id="bk-tah" maxlength="30" placeholder="Ben… kimim?" autocomplete="off" data-gir="tah"><button class="pt-b" data-a="tah" style="flex:.7">🎯 Tahmin et</button></div><button class="pt-b" data-a="pes">${X.y.pes ? 'Emin misin? Adın açılacak' : '🏳️ Pes ediyorum'}</button></div>` : `<div class="pt-kutu"><h3>${X.adR(S.sira)} soru düşünüyor…</h3><p>Adını ağzından kaçırma!</p></div>`;
    else if (S.d === 'cevap') { const hak = !benim && !X.izle && !S.C[b]; orta = `<div class="pt-kutu"><h3>${X.adR(S.sira)}: ${esc(S.soru || 'Sesli sordu, dinle!')}</h3>${hak ? `<div class="pt-sat"><button class="pt-b" data-a="cev" data-c="e">✅ Evet</button><button class="pt-b" data-a="cev" data-c="h">❌ Hayır</button><button class="pt-b" data-a="cev" data-c="b">🤷 Bilmem</button></div>` : `<p>Cevaplar bekleniyor… ${Object.keys(S.C).length}/${S.ak.filter(p => p !== S.sira && X.varMi(p)).length}</p>`}</div>`; }
    else { const s = S.son; orta = `<div class="pt-kutu"><h3>${s.t === 'soru' ? `${esc(s.s || 'Sesli soru')}<br>${CEV[s.r]}` : s.t === 'bildi' ? `🎉 ${X.adR(s.p)} buldu: ${esc(S.W[s.p])}!` : s.t === 'pes' ? `🏳️ ${X.adR(s.p)} pes etti: ${esc(S.W[s.p])}` : `${X.adR(s.p)}: “${esc(s.s)}” … değil!`}</h3></div>`; }
    return orta + alin + not;
  },
  tikla(a, v, X) {
    const b = X.ben, tur = X.S.tur, no = X.S.no, ayni = f => X.isle(d => d.no !== no || d.tur !== tur ? false : f(d)), deg = id => { const i = document.getElementById(id); return i ? i.value : ''; };
    if (a === 'sor') { const s = deg('bk-soru'); ayni(d => sor(d, b, s, X.simdi())); }
    else if (a === 'tah') { const s = deg('bk-tah'); if (!s.trim()) { const i = document.getElementById('bk-tah'); if (i) i.focus(); return; } ayni(d => tahminEt(d, b, s, X.simdi())); }
    else if (a === 'pes') { if (!X.y.pes) { X.y.pes = true; return X.goster(); } ayni(d => pes(d, b, X.simdi())); }
    else if (a === 'cev') { X.ses('tap'); ayni(d => { if (d.d !== 'cevap' || d.C[b] || d.sira === b) return false; d.C[b] = v.c; }); }
  },
});
})();
