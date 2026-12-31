/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Vampir Köylü — herkese gizli rol: vampir, kâhin, doktor, köylü. Gece vampirler birini ısırır, doktor birini korur, kâhin birinin kim olduğuna bakar;
   köylüler de şüphelendiği kişiyi seçer (aynı odada kimin telefona dokunduğu rolü ele vermesin diye herkes bir şey seçer). Gündüz konuşulur, oylanır.
   Oda ve ekran iskeleti: assets/parti.js. */
(function () {
'use strict';
const ROL = { v: ['🧛', 'Vampir'], k: ['🔮', 'Kâhin'], d: ['🩺', 'Doktor'], y: ['🧑‍🌾', 'Köylü'] };
const M = typeof module !== 'undefined' && module.exports, P = M ? require('../assets/parti.js') : window.Parti;
const T = { rol: 30000, gece: 45000, sabah: 10000, oy: 45000, surgun: 10000 };
const roller = n => ['v', 'k'].concat(n >= 8 ? ['v'] : [], n >= 5 ? ['d'] : [], Array(20).fill('y')).slice(0, n);
function yeni(ak, D, o, t) { const d = { dk: D.dk, R: {}, olu: [], G: {}, V: {}, KL: [], hz: {}, ist: {}, P: {}, tur: 0, kor: -1, son: null }, r = P.karis(roller(ak.length)); ak.forEach((p, i) => { d.R[p] = r[i]; d.P[p] = (o && o.P && o.P[p]) || 0; }); P.asama(d, 'rol', t, T.rol); return d; }
const sag = d => d.ak.filter(p => !d.olu.includes(p));
function kazanan(d) { const S = sag(d), v = S.filter(p => d.R[p] === 'v').length; return !v ? 'y' : v * 2 >= S.length ? 'v' : ''; }
function gece(d, t) { d.tur++; d.G = {}; P.asama(d, 'gece', t, T.gece); }
function bitti(d, k, t) { d.kaz = k; d.ak.forEach(p => { if ((d.R[p] === 'v') === (k === 'v')) d.P[p] = (d.P[p] || 0) + 1; }); P.asama(d, 'bitti', t); }
function secebilir(d, p, h) { if (d.olu.includes(p) || !sag(d).includes(h)) return false; const r = d.R[p]; return r === 'd' ? h !== d.kor : h !== p && !(r === 'v' && d.R[h] === 'v'); }
function ilerlet(d, t, varMi) {
  const S = sag(d), B = S.filter(varMi);
  if (d.d === 'rol') { if (t < d.bit && !B.every(p => d.hz[p])) return false; gece(d, t); return true; }
  if (d.d === 'gece') {
    if (t < d.bit && !(B.length && B.every(p => d.G[p] != null))) return false;
    const of = r => S.filter(p => d.R[p] === r && d.G[p] != null), sec = L => { const V = {}; L.forEach(p => { V[p] = d.G[p]; }); return V; };
    const Vm = of('v'); let kurban = P.enCokOy(sec(Vm)); if (kurban < 0 && Vm.length) kurban = d.G[P.karis(Vm)[0]];
    const dr = of('d')[0]; d.kor = dr != null ? d.G[dr] : -1; of('k').forEach(p => d.KL.push([d.G[p], d.R[d.G[p]] === 'v' ? 1 : 0]));
    const supV = sec(of('y')), sup = Object.keys(supV).length > 1 ? P.enCokOy(supV) : -1, kurtuldu = kurban >= 0 && kurban === d.kor;
    if (kurban >= 0 && !kurtuldu) d.olu.push(kurban); d.son = { olen: kurtuldu ? -1 : kurban, kurtuldu: kurtuldu ? 1 : 0, sup: sup >= 0 && !d.olu.includes(sup) ? sup : -1 }; P.asama(d, 'sabah', t, T.sabah); return true;
  }
  if (d.d === 'sabah') { if (t < d.bit) return false; const k = kazanan(d); if (k) bitti(d, k, t); else { d.ist = {}; P.asama(d, 'gun', t, d.dk * 60000); } return true; }
  if (d.d === 'gun') { if (t < d.bit && B.filter(p => d.ist[p]).length * 2 <= B.length) return false; d.V = {}; P.asama(d, 'oy', t, T.oy); return true; }
  if (d.d === 'oy') { if (t < d.bit && !(B.length && B.every(p => d.V[p] != null))) return false; const h = P.enCokOy(d.V); if (h >= 0) d.olu.push(h); d.son = { giden: h }; P.asama(d, 'surgun', t, T.surgun); return true; }
  if (d.d === 'surgun') { if (t < d.bit) return false; const k = kazanan(d); if (k) bitti(d, k, t); else gece(d, t); return true; }
  return false;
}
if (M) { module.exports = { roller, yeni, ilerlet, kazanan, secebilir, sag }; return; }
if (!window.registerGame || !P) return;
const ANLAT = { v: 'Geceleri bir köylüyü ısır, gündüz kendini belli etme.', k: 'Her gece bir kişinin vampir olup olmadığını öğrenirsin.', d: 'Her gece bir kişiyi korursun. Aynı kişiyi üst üste koruyamazsın.', y: 'Gündüz konuşmalarını iyi dinle, vampiri bul.' };
P.kaydet({
  id: 'vampirkoylu', title: 'Vampir Köylü', emoji: '🧛', category: 'Parti', tags: 'vampir köylü kurt adam mafya werewolf gizli rol gece gündüz oylama aile parti çevrimiçi çok kişilik arkadaş', enAz: 4, enCok: 10, ozel: true,
  aciklama: 'Herkese gizli rol: vampir, kâhin, doktor, köylü. Gece ısırık, gündüz tartışma ve oylama. 4–10 kişi, geceyi gündüzü oyun yönetir.',
  tanit: 'Köyde vampir var! Roller gizlice dağıtılır, geceyi ve gündüzü oyun yönetir. Konuşun, şüphelenin, oylayın. En güzeli 5 kişi ve üstüyle.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#312e81"/><circle cx="70" cy="19" r="11" fill="#fde68a"/><path d="M12 90c0-32 8-45 33-45s33 13 33 45z" fill="#111827"/><path d="M22 52L14 32l18 13zM68 52l8-20-18 13z" fill="#dc2626"/><circle cx="45" cy="42" r="20" fill="#e5e7eb"/><path d="M25 41c0-17 8-24 20-24s20 7 20 24c-4-8-9-12-13-12l-7 8-7-8c-4 0-9 4-13 12z" fill="#0f172a"/><circle cx="37" cy="43" r="3" fill="#dc2626"/><circle cx="53" cy="43" r="3" fill="#dc2626"/><path d="M36 51h18" stroke="#0f172a" stroke-width="2.200" stroke-linecap="round"/><path d="M39 51l2 6 2-6zM47 51l2 6 2-6z" fill="#fff" stroke="#0f172a" stroke-width=".7"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8c2-5 14-5 16 0v5c0 5-4 8-8 8s-8-3-8-8z"/><path d="M4 9l4-1 4 3 4-3 4 1M9 13h.01M15 13h.01M8 16h8M10 16l1 2 1-2M13 16l1 2 1-2"/></svg>',
  ayar: [{ k: 'dk', ad: 'Gündüz', v: 3, sec: [[2, '2 dk'], [3, '3 dk'], [5, '5 dk'], [8, '8 dk']] }, { k: 'anlat', ad: 'Anlatıcı', v: 0, sec: [[0, 'Kapalı'], [1, 'Bu telefon konuşsun']] }],
  css: '.vk-gece{padding:14px;border-radius:16px;background:linear-gradient(160deg,#1e1b4b,#312e81);color:#e0e7ff}.vk-gece h3{color:#fff}.vk-gece p{color:#c7d2fe;margin-top:5px}.vk-gun{padding:14px;border-radius:16px;background:linear-gradient(160deg,#fef3c7,#fed7aa)}.vk-gun h3{color:#7c2d12}.vk-gun p{color:#9a3412;margin-top:5px}',
  yeni, ilerlet, ustYazi: X => ({ rol: 'Roller dağıtıldı', gece: `🌙 ${X.S.tur}. gece`, sabah: `🌅 ${X.S.tur}. sabah`, gun: `☀️ ${X.S.tur}. gün`, oy: '🗳️ Oylama', surgun: '🗳️ Köyün kararı', bitti: 'Oyun bitti' })[X.S.d],
  girince(X) {
    const S = X.S, s = S.son || {}, ad = p => X.ad(p); X.ses(S.d === 'gece' || S.d === 'oy' ? 'bad' : 'click');
    X.soyle({ rol: 'Roller dağıtıldı. Herkes gizlice kartına baksın.', gece: 'Gece oldu. Herkes telefonundan seçimini yapsın.', sabah: s.olen >= 0 ? `Sabah oldu. Bu gece ${ad(s.olen)} ısırıldı.` : 'Sabah oldu. Bu gece kimse ısırılmadı.', gun: 'Konuşma zamanı. Sizce vampir kim?', oy: 'Oylama başladı.', surgun: s.giden >= 0 ? `${ad(s.giden)} köyden gönderildi. ${S.R[s.giden] === 'v' ? 'Vampirdi!' : 'Vampir değildi.'}` : 'Köy karar veremedi. Kimse gönderilmedi.', bitti: S.kaz === 'v' ? 'Vampirler kazandı!' : 'Köylüler kazandı!' }[S.d] || '');
    if (S.d === 'bitti' && !X.izle) { const v = S.R[X.ben] === 'v', kaz = v === (S.kaz === 'v'); X.paylas(`Vampir Köylü: ${ROL[S.R[X.ben]][1].toLocaleLowerCase('tr-TR')} idim, ${kaz ? 'kazandık! 🏆' : 'bu kez olmadı.'}`); X.sonuc(kaz, 'm' + S.no); }
  },
  ciz(X) {
    const S = X.S, b = X.ben, R = X.izle ? '' : S.R[b], olu = !X.izle && S.olu.includes(b), can = sag(S), s = S.son || {}, rol = p => ROL[S.R[p]].join(' ');
    const dost = R === 'v' ? S.ak.filter(p => p !== b && S.R[p] === 'v') : [];
    const kart = X.izle ? '' : X.kart(`<big>${rol(b)}</big>${ANLAT[R]}${dost.length ? `<span>Diğer vampir: <b>${dost.map(p => X.esc(X.ad(p))).join(', ')}</b></span>` : ''}${R === 'k' && S.KL.length ? `<span>${S.KL.map(([p, v]) => `${X.esc(X.ad(p))}: ${v ? '🧛 vampir' : '✓ temiz'}`).join(' · ')}</span>` : ''}`, 'Rolünü görmek için dokun');
    /* elenenler her şeyi görür; oyundakiler yalnız elenenlerin rolünü */
    const liste = o => X.kisiler(S.ak, Object.assign({ sinif: p => S.olu.includes(p) ? 'olu' : '', ek: p => (olu || S.olu.includes(p)) ? ROL[S.R[p]][0] : '' }, o || {}));
    if (S.d === 'rol') { const n = {}; S.ak.forEach(p => { n[S.R[p]] = (n[S.R[p]] || 0) + 1; }); return `${kart}${X.izle ? '' : `<button class="pt-b ana" data-a="hz" ${S.hz[b] ? 'disabled' : ''}>${S.hz[b] ? 'Diğerleri bekleniyor…' : '✓ Gördüm, hazırım'}</button>`}<p>Bu köyde: ${['v', 'k', 'd', 'y'].filter(r => n[r]).map(r => `${n[r]} ${ROL[r][1].toLocaleLowerCase('tr-TR')}`).join(', ')}</p>${liste({ ek: p => S.hz[p] ? '✓' : '' })}`; }
    if (S.d === 'gece') {
      if (olu || X.izle) return `<div class="vk-gece"><h3>🌙 Köy uyuyor…</h3><p>${olu ? 'Elendin, sessizce izle. Bildiklerini kimseye söyleme!' : 'Seçimler bekleniyor.'}</p></div>${liste()}`;
      const kilit = S.G[b] != null, soru = { v: 'Bu gece kimi ısıracaksın?', k: 'Kimin kim olduğuna bakacaksın?', d: 'Bu gece kimi koruyacaksın?', y: 'Kimden şüpheleniyorsun?' }[R], sec = kilit ? S.G[b] : X.y.sec;
      const es = p => dost.some(q => S.G[q] === p);
      return `<div class="vk-gece"><h3>${soru}</h3><p>${kilit ? (R === 'k' ? `${X.esc(X.ad(sec))}: ${S.R[sec] === 'v' ? '🧛 vampir!' : '✓ vampir değil'}` : 'Seçimin alındı, diğerleri bekleniyor…') : 'Ekranını kimseye gösterme.'}</p></div>${X.kisiler(can, { a: 'sec', sec, kapali: p => kilit || !secebilir(S, b, p), ek: p => es(p) ? '🩸 diğeri' : R === 'd' && p === S.kor ? 'dün korundu' : '' })}<button class="pt-b ana" data-a="onay" ${kilit || sec == null ? 'disabled' : ''}>${kilit ? '✓ Seçildi' : 'Onayla'}</button>`;
    }
    if (S.d === 'sabah') return `<div class="vk-gun"><h3>${s.olen >= 0 ? `🩸 Bu gece ${X.adR(s.olen)} ısırıldı` : '😌 Bu gece kimse ısırılmadı'}</h3><p>${s.olen >= 0 ? `Rolü: ${rol(s.olen)}` : s.kurtuldu ? 'Doktor doğru kişiyi korudu!' : ''}</p>${s.sup >= 0 ? `<p>Köylüler en çok ${X.adR(s.sup)} kişisinden şüpheleniyor.</p>` : ''}</div>${liste()}`;
    if (S.d === 'gun') { const B = can.filter(X.varMi), n = B.filter(p => S.ist[p]).length; return `<div class="vk-gun"><h3>Sizce vampir kim?</h3><p>Herkes konuşsun. Süre bitince ya da yarıdan çoğunuz isteyince oylama başlar.</p></div>${olu ? '<p>👻 Elendin. İzle ama ipucu verme!</p>' : kart}${liste(olu ? {} : { ek: p => S.olu.includes(p) ? ROL[S.R[p]][0] : S.ist[p] ? '🗳️' : '' })}${olu || X.izle ? '' : `<button class="pt-b ana" data-a="ist" ${S.ist[b] ? 'disabled' : ''}>🗳️ Oylamaya geçelim (${n}/${Math.floor(B.length / 2) + 1})</button>`}`; }
    if (S.d === 'oy') { const oyladi = S.V[b] != null; return `<h3>Köyden kim gönderilsin?</h3>${X.kisiler(can, { a: 'oy', sec: X.izle ? null : S.V[b], kapali: p => olu || X.izle || oyladi || p === b, ek: p => S.V[p] != null ? '✓ oyladı' : '' })}${olu || X.izle ? '' : `<button class="pt-b" data-a="oy" data-p="-1" ${oyladi ? 'disabled' : ''}>Kimse gönderilmesin</button>`}<p>${olu ? '👻 Elenenler oy veremez.' : oyladi ? 'Oyun alındı, diğerleri bekleniyor…' : 'Oylar aynı anda açılacak. Eşitlikte kimse gönderilmez.'}</p>`; }
    const oylar = p => S.V[p] == null ? '' : S.V[p] < 0 ? '→ kimse' : '→ ' + X.esc(X.ad(S.V[p]));
    if (S.d === 'surgun') return `<div class="vk-gun"><h3>${s.giden >= 0 ? `${X.adR(s.giden)} köyden gönderildi` : 'Kimse gönderilmedi'}</h3><p>${s.giden >= 0 ? `Rolü: ${rol(s.giden)}${S.R[s.giden] === 'v' ? '. Doğru bildiniz! 🎉' : '. Vampir değildi… 😱'}` : 'Oylar bir kişide toplanmadı.'}</p></div>${X.kisiler(S.ak.filter(p => S.V[p] != null), { ek: oylar })}`;
    return `<h2>${S.kaz === 'v' ? '🧛 Vampirler kazandı' : '🌻 Köylüler kazandı'}</h2>${X.kisiler(S.ak, { ek: p => rol(p) })}<p>Kazanılan oyunlar</p>${X.skor()}`;
  },
  tikla(a, v, X) {
    const b = X.ben, tur = X.S.tur, no = X.S.no, ayni = f => X.isle(d => d.no !== no || d.tur !== tur || d.olu.includes(b) ? false : f(d));
    if (a === 'hz') ayni(d => { if (d.d !== 'rol') return false; d.hz[b] = 1; });
    else if (a === 'sec') { X.y.sec = +v.p; X.ses('tap'); X.goster(); }
    else if (a === 'onay' && X.y.sec != null) { const h = X.y.sec; ayni(d => { if (d.d !== 'gece' || d.G[b] != null || !secebilir(d, b, h)) return false; d.G[b] = h; }); }
    else if (a === 'ist') ayni(d => { if (d.d !== 'gun') return false; d.ist[b] = 1; });
    else if (a === 'oy') { X.ses('tap'); ayni(d => { if (d.d !== 'oy' || d.V[b] != null) return false; d.V[b] = +v.p; }); }
  },
});
})();
