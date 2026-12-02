/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Renk Kartları — 2–4 kişi, herkese 7 kart. Yerdeki kartla aynı renkte ya da aynı sayı/simgede bir kart at.
   Atla: sıradaki oyuncu atlanır. Ters: yön değişir (iki kişide atla gibi). +2: sıradaki 2 kart çeker ve sırasını kaybeder.
   Renk: istediğin rengi seç. +4 Renk: renk seçersin, sıradaki 4 kart çeker ve sırasını kaybeder. Atacak kartın yoksa bir kart çekersin;
   çektiğin kart uyuyorsa atabilirsin. Elindeki kartları ilk bitiren kazanır. 108 kart. Bilgisayara karşı ya da çevrimiçi (coklu.js). */
(function () {
'use strict';
const RENK = ['#f2789a', '#5ea3e6', '#e8b62f', '#4db57c'], RAD = ['Pembe', 'Mavi', 'Sarı', 'Yeşil'], ATLA = 10, TERS = 11, IKI = 12, RNK = 13, DORT = 14;
const renkOf = k => k >> 4, deg = k => k & 15, joker = k => (k >> 4) === 4;
function rnd(S) { let t = S.rs = (S.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function karistir(S, A) { for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; }
function deste() { const D = []; for (let c = 0; c < 4; c++) { D.push(c * 16); for (let v = 1; v <= 12; v++) D.push(c * 16 + v, c * 16 + v); } for (let i = 0; i < 4; i++) D.push(64 + RNK, 64 + DORT); return D; }
const uyar = (S, k) => joker(k) || renkOf(k) === S.renk || deg(k) === deg(S.ust);
const sonraki = (S, adim) => (S.s + S.yon * (adim || 1) + S.n * 4) % S.n;
function cek(S, p, n) { const L = []; for (let i = 0; i < n; i++) { if (!S.D.length) { if (S.A.length <= 1) break; const ust = S.A.pop(); S.D = karistir(S, S.A); S.A = [ust]; S.karisti = 1; } const k = S.D.pop(); S.E[p].push(k); L.push(k); } return L; }
const RK = {
  RENK, RAD, renkOf, deg, joker,
  yeni({ n, ilk }) {
    const S = { n, rs: (Math.random() * 2 ** 31) | 0, E: [], A: [], D: [], s: ilk || 0, yon: 1, renk: 0, ust: 0, cekti: -1, son: null, kaz: -1 };
    S.D = karistir(S, deste()); for (let p = 0; p < n; p++) { S.E.push([]); cek(S, p, 7); }
    let k; do { k = S.D.pop(); if (joker(k) || deg(k) >= 10) { S.D.unshift(k); k = null; } } while (k == null);
    S.A = [k]; S.ust = k; S.renk = renkOf(k); return S;
  },
  sira: S => S.s,
  bitti(S) { if (S.kaz < 0) return null; const kalan = S.E.map(E => E.length), sira = kalan.map((_, p) => p).sort((a, b) => kalan[a] - kalan[b]); return { k: S.kaz, sira, neden: 'Kartlarını ilk bitiren' }; },
  uyar,
  uygula(S, p, h) {
    if (S.kaz >= 0 || p !== S.s) return false; const E = S.E[p]; S.karisti = 0;
    if (h === 'c') { if (S.cekti === p) return false; const [k] = cek(S, p, 1); S.son = { p, t: 'c', n: k == null ? 0 : 1 }; if (k != null && uyar(S, k)) { S.cekti = p; return true; } S.cekti = -1; S.s = sonraki(S); return true; }
    if (h === 'g') { if (S.cekti !== p) return false; S.cekti = -1; S.son = { p, t: 'g' }; S.s = sonraki(S); return true; }
    const [, si, sr] = String(h).split(':'), i = +si; if (!(i >= 0 && i < E.length)) return false; const k = E[i]; if (!uyar(S, k)) return false;
    if (S.cekti === p && i !== E.length - 1) return false;
    let r = renkOf(k); if (joker(k)) { r = +sr; if (!(r >= 0 && r < 4)) return false; }
    E.splice(i, 1); S.A.push(k); S.ust = k; S.renk = r; S.cekti = -1; S.son = { p, t: 'a', k, r };
    if (!E.length) { S.kaz = p; return true; }
    const v = deg(k); let atla = 1;
    if (v === TERS) { S.yon *= -1; if (S.n === 2) atla = 2; }
    else if (v === ATLA) atla = 2;
    else if (v === IKI && !joker(k)) { const q = sonraki(S); cek(S, q, 2); S.son.ceza = [q, 2]; atla = 2; }
    else if (joker(k) && v === DORT) { const q = sonraki(S); cek(S, q, 4); S.son.ceza = [q, 4]; atla = 2; }
    S.s = sonraki(S, atla); return true;
  },
  bot(S, p, sev) {
    const E = S.E[p], L = E.map((k, i) => [k, i]).filter(([k, i]) => uyar(S, k) && (S.cekti !== p || i === E.length - 1));
    if (!L.length) return S.cekti === p ? 'g' : 'c';
    const say = [0, 0, 0, 0]; E.forEach(k => { if (!joker(k)) say[renkOf(k)]++; }); const enR = say.indexOf(Math.max(...say));
    const q = sonraki(S), tehlike = S.E[q].length <= 2;
    let en = L[0], ep = -1e9;
    for (const [k, i] of L) {
      let pu = 0; const v = deg(k);
      if (joker(k)) pu = (v === DORT ? (tehlike ? 60 : -20) : -15) + (E.length <= 2 ? 40 : 0);
      else { pu = 10 + say[renkOf(k)] * 3 + (v < 10 ? v * .5 : 0); if (v >= 10) pu += tehlike ? 40 : 4; if (renkOf(k) === S.renk) pu += 2; }
      if (sev === 0) pu += Math.random() * 40;
      if (pu > ep) { ep = pu; en = [k, i]; }
    }
    return `a:${en[1]}:${joker(en[0]) ? enR : ''}`;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = RK; return; }
if (!window.registerGame) return;
const yazi = k => { const v = deg(k); if (joker(k)) return v === DORT ? '+4' : ''; return v < 10 ? String(v) : v === ATLA ? '⊘' : v === TERS ? '⇄' : '+2'; };
function kartHtml(k, ek) {
  const j = joker(k), v = deg(k), c = j ? '#3b3f63' : RENK[renkOf(k)];
  return `<span class="rk-k${ek ? ' ' + ek : ''}" style="--c:${c}"><span class="rk-o">${j ? `<span class="rk-cark">${RENK.map((r, i) => `<i style="background:${r}"></i>`).join('')}</span>` : ''}<b>${yazi(k)}</b></span><small>${yazi(k)}</small></span>`;
}
const CSS = `
.rk-masa{display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px 0;border-radius:18px;background:radial-gradient(circle at 50% 40%,#f3f1ff,#e6e3f7)}
.rk-orta{display:flex;align-items:center;gap:16px}.rk-deste{width:64px;height:92px;border-radius:12px;background:repeating-linear-gradient(45deg,#3b3f63 0 6px,#4a4f7c 6px 12px);box-shadow:0 3px 0 #262a4d,inset 0 0 0 3px #fff;display:grid;place-items:center;color:#fff;font-weight:900;font-size:13px;padding:0}
.rk-deste.oyn{animation:rkN .8s ease-in-out infinite}@keyframes rkN{50%{transform:translateY(-4px)}}
.rk-k{position:relative;width:64px;height:92px;border-radius:12px;background:var(--c);box-shadow:0 3px 0 rgba(0,0,0,.15),inset 0 0 0 3px #fff;display:grid;place-items:center;flex:none}
.rk-k .rk-o{width:46px;height:64px;border-radius:50%;background:#fff;display:grid;place-items:center;transform:rotate(-12deg);overflow:hidden;position:relative}.rk-k .rk-o b{font-size:28px;font-weight:900;color:var(--c);position:relative;transform:rotate(12deg)}
.rk-k small{position:absolute;top:4px;left:7px;font-size:11px;font-weight:900;color:#fff}
.rk-cark{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr}.rk-cark i{display:block}.rk-k .rk-cark+b{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5)}
.rk-yer{position:relative}.rk-yer .rk-k.gel{animation:rkG .3s}@keyframes rkG{from{transform:translateY(-40px) rotate(-20deg);opacity:.2}}
.rk-renk{display:flex;align-items:center;gap:6px;font-weight:800;font-size:13px;color:var(--ink-soft)}.rk-renk i{width:18px;height:18px;border-radius:50%;box-shadow:0 0 0 2px #fff}
.rk-el{display:flex;padding:14px 8px 4px;overflow-x:auto;min-height:112px;scrollbar-width:thin}.rk-el .rk-k{margin-right:-22px;transition:transform .12s;cursor:pointer}.rk-el .rk-k:last-child{margin-right:0}
.rk-el .rk-k.ok{transform:translateY(-12px)}.rk-el .rk-k.ok:hover{transform:translateY(-18px)}.rk-el .rk-k.kapali{filter:saturate(.35) brightness(.92)}.rk-el .rk-k.yeni{box-shadow:0 0 0 3px var(--accent),inset 0 0 0 3px #fff}
.rk-alt{display:flex;gap:8px}.rk-alt button{flex:1;padding:11px;border-radius:12px;background:var(--accent-soft);color:var(--accent-ink);font-weight:800}
.rk-sec{position:absolute;inset:0;z-index:30;display:grid;place-items:center;background:rgba(30,30,50,.45);border-radius:14px}.rk-sec>div{background:var(--card);padding:16px;border-radius:18px;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(280px,86%)}
.rk-sec h4{grid-column:1/-1;margin:0;text-align:center;font-size:17px}.rk-sec button{height:64px;border-radius:14px;color:#fff;font-weight:900;font-size:15px}
.rk-olay{font-weight:800;font-size:13px;color:var(--ink-soft);min-height:18px;text-align:center}
`;
registerGame({
  id: 'renkkart', title: 'Renk Kartları', category: 'Kart', tags: 'renk kartları uno benzeri kart oyunu atla ters +2 +4 renk seç çok kişilik çevrimiçi aile', noRestart: true,
  aciklama: 'Renk ya da sayı tuttur, kartını at: Atla, Ters, +2 ve +4 ile rakiplerini zora sok. Elindeki kartları ilk bitiren kazanır. 2–4 kişi, çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#efedfb"/><g transform="rotate(-14 30 50)"><rect x="12" y="24" width="34" height="48" rx="7" fill="#5ea3e6" stroke="#fff" stroke-width="3"/><text x="29" y="56" font-size="20" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">7</text></g><g transform="rotate(10 60 48)"><rect x="42" y="20" width="34" height="48" rx="7" fill="#f2789a" stroke="#fff" stroke-width="3"/><text x="59" y="51" font-size="18" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">+2</text></g></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="10" height="14" rx="2" transform="rotate(-10 8 13)"/><rect x="11" y="4" width="10" height="14" rx="2" transform="rotate(10 16 11)"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Renk Kartları: kartlarını ilk bitiren kazanır!'; },
  render(root, api) {
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let secim = null, sonAnahtar = '';
    function olayYazi(S, c) {
      const s = S.son; if (!s) return 'Oyun başladı.';
      if (s.t === 'c') return `${c.ad(s.p)} bir kart çekti.`; if (s.t === 'g') return `${c.ad(s.p)} pas geçti.`;
      const k = s.k, v = deg(k); let m = `${c.ad(s.p)} ${joker(k) ? (v === DORT ? '+4 attı' : 'renk kartı attı') + `, renk: <b style="color:${RENK[s.r]}">${RAD[s.r]}</b>` : 'kart attı'}`;
      if (v === ATLA && !joker(k)) m += ' · sıradaki atlandı'; if (v === TERS && !joker(k)) m += ' · yön değişti'; if (s.ceza) m += ` · <b>${c.ad(s.ceza[0])}</b> ${s.ceza[1]} kart çekti`;
      return m;
    }
    function ciz(alan, S, c) {
      const ben = c.ben, E = S.E[ben] || [], oyn = c.oynayabilir, L = oyn ? E.map((k, i) => uyar(S, k) && (S.cekti !== ben || i === E.length - 1)) : [];
      const yeniK = S.cekti === ben ? E.length - 1 : -1;
      const anahtar = JSON.stringify(S.son); const yeni = anahtar !== sonAnahtar; sonAnahtar = anahtar;
      alan.innerHTML = `<div class="rk-masa"><div class="rk-orta"><button class="rk-deste${oyn && S.cekti !== ben && !L.some(Boolean) ? ' oyn' : ''}" data-a2="c" aria-label="Kart çek">ÇEK<br>${S.D.length}</button><span class="rk-yer">${kartHtml(S.ust, yeni && S.son && S.son.t === 'a' ? 'gel' : '')}</span>
        <div class="rk-renk"><i style="background:${RENK[S.renk]}"></i>${RAD[S.renk]}<br>${S.yon > 0 ? '↻' : '↺'}</div></div><div class="rk-olay">${olayYazi(S, c)}</div></div>
        ${c.izle ? '' : `<div class="rk-el">${E.map((k, i) => kartHtml(k, (oyn ? (L[i] ? 'ok' : 'kapali') : '') + (i === yeniK ? ' yeni' : '')).replace('class="rk-k', `data-i="${i}" class="rk-k`)).join('')}</div>
        <div class="rk-alt">${S.cekti === ben && oyn ? '<button data-a2="g">Pas geç</button>' : ''}</div>`}`;
      if (yeni && S.son) { if (S.son.t === 'a') ses(S.son.ceza ? 'bad' : 'tap'); else if (S.son.t === 'c' && S.son.p === ben) ses('click'); }
      if (S.cekti === ben && oyn && yeni) c.mesaj('Çektiğin kart uyuyor: atabilir ya da pas geçebilirsin.', 3500);
      alan.onclick = e => {
        if (!c.oynayabilir) return;
        const a = e.target.closest('[data-a2]'); if (a) { if (a.dataset.a2 === 'c') { if (S.cekti === ben) return c.mesaj('Bir kart çektin; at ya da pas geç.'); c.hamle('c'); } else c.hamle('g'); return; }
        const kk = e.target.closest('.rk-el .rk-k'); if (!kk) return; const i = +kk.dataset.i, k = E[i];
        if (!uyar(S, k)) return c.mesaj(`Bu kart uymuyor: <b style="color:${RENK[S.renk]}">${RAD[S.renk]}</b> ya da aynı sayı/simge gerekli.`, 2200);
        if (S.cekti === ben && i !== E.length - 1) return c.mesaj('Kart çektikten sonra yalnızca çektiğin kartı atabilirsin.');
        if (joker(k)) { renkSor(alan.closest('.ck') || alan, r => c.hamle(`a:${i}:${r}`)); return; }
        c.hamle(`a:${i}:`);
      };
    }
    function renkSor(yer, fn) {
      const d = document.createElement('div'); d.className = 'rk-sec'; d.innerHTML = `<div><h4>Renk seç</h4>${RENK.map((r, i) => `<button style="background:${r}" data-r="${i}">${RAD[i]}</button>`).join('')}</div>`;
      d.onclick = e => { const b = e.target.closest('[data-r]'); d.remove(); if (b) fn(+b.dataset.r); }; yer.appendChild(d);
    }
    const k = Coklu.kur(root, api, { id: 'renkkart', baslik: 'Renk Kartları', emoji: '🃏', renk: '#f2789a', motor: RK, css: CSS,
      giris: 'Yerdeki kartla aynı renkte ya da aynı sayıda kart at. Atla, Ters, +2 ve +4 ile rakiplerini zora sok; kartlarını ilk bitiren kazanır.',
      ek: (S, p) => `🂠 ${S.E[p].length}`, botBekle: () => 900,
      sende: S => S.cekti >= 0 ? 'Çektiğin kartı at ya da pas geç.' : 'Sıra sende: uyan bir kart at ya da desteden çek.',
      paylas: (S, x) => `Renk Kartları: ${x.b.k === x.ben ? 'kartlarımı ilk ben bitirdim! 🏆' : x.ad(x.b.k) + ' kazandı.'}\nerdevelop.com/oyunlar/#o/renkkart`,
      nasil: `<p>• Herkese 7 kart dağıtılır. Sıran gelince yerdeki kartla <b>aynı renkte</b> ya da <b>aynı sayıda/simgede</b> bir kart at.</p>
        <p>• <b>⊘ Atla:</b> sıradaki oyuncu atlanır. <b>⇄ Ters:</b> yön değişir. <b>+2:</b> sıradaki 2 kart çeker, sırasını kaybeder.</p>
        <p>• <b>Renk kartı</b> her zaman atılır, rengi sen seçersin. <b>+4</b> de renk seçtirir; sıradaki 4 kart çeker ve sırasını kaybeder.</p>
        <p>• Atacak kartın yoksa desteye dokunup bir kart çek. Çektiğin kart uyuyorsa hemen atabilirsin, yoksa sıra geçer.</p>
        <p>• Elindeki bütün kartları ilk bitiren kazanır.</p>`,
      ciz });
    this._k = k; if (/[?&]rktest/.test(location.search)) window.__rk = k;
  }
});
})();
