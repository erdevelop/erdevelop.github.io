/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kızma Birader — 2–4 kişi. Herkesin 4 piyonu var; 6 atınca piyon başlangıç karesine çıkar, 6 atan bir daha atar.
   Piyonlar 40 karelik yolu saat yönünde dolaşıp kendi evine (4 kare) girer. Rakibin durduğu kareye gelen onu ağılına geri yollar.
   Kendi piyonunun üstüne gelinmez; evde piyonların üstünden atlanmaz; eve tam sayıyla girilir. Yolda hiç piyonu olmayan 6 için 3 kez atar.
   Dört piyonunu da evine ilk sokan kazanır. Bilgisayara karşı ya da çevrimiçi (assets/coklu.js + masa.js). */
(function () {
'use strict';
const YOL = [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [10, 5],
  [10, 6], [9, 6], [8, 6], [7, 6], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [5, 10], [4, 10], [4, 9], [4, 8], [4, 7], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 5]];
const EV = [[[1, 5], [2, 5], [3, 5], [4, 5]], [[5, 1], [5, 2], [5, 3], [5, 4]], [[9, 5], [8, 5], [7, 5], [6, 5]], [[5, 9], [5, 8], [5, 7], [5, 6]]];
const AGIL = [[[0, 0], [1, 0], [0, 1], [1, 1]], [[9, 0], [10, 0], [9, 1], [10, 1]], [[9, 9], [10, 9], [9, 10], [10, 10]], [[0, 9], [1, 9], [0, 10], [1, 10]]];
const RENK = ['#ec7c97', '#5ea3e6', '#e8b62f', '#4db57c'], ACIK = ['#fbd5df', '#d3e6f9', '#fbeab9', '#cdebd9'], RAD = ['Pembe', 'Mavi', 'Sarı', 'Yeşil'];
function rnd(S) { let t = S.rs = (S.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const mutlak = (S, p, pos) => (S.q[p] * 10 + pos) % 40;
function hedef(S, p, t, d) {
  const T = S.T[p], pos = T[t];
  if (pos === -1) return d === 6 && !T.includes(0) ? 0 : null;
  const np = pos + d; if (np > 43) return null;
  if (np >= 40) { for (let k = Math.max(40, pos + 1); k <= np; k++) if (T.includes(k)) return null; return np; }
  return T.includes(np) ? null : np;
}
const yasal = (S, p) => S.z ? [0, 1, 2, 3].filter(t => hedef(S, p, t, S.z) != null) : [];
const KB = {
  yeni({ n, ilk }) { return { n, q: n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3].slice(0, n), T: Array.from({ length: n }, () => [-1, -1, -1, -1]), s: ilk || 0, z: 0, den: 0, son: null, kaz: -1, rs: (Math.random() * 2 ** 31) | 0 }; },
  sira: S => S.s,
  ilerleme: (S, p) => S.T[p].reduce((a, x) => a + (x < 0 ? 0 : x + 1), 0),
  bitti(S) { if (S.kaz < 0) return null; const sira = S.T.map((_, p) => p).sort((a, b) => (b === S.kaz) - (a === S.kaz) || KB.ilerleme(S, b) - KB.ilerleme(S, a)); return { k: S.kaz, sira }; },
  yasal, hedef, mutlak,
  uygula(S, p, h) {
    if (p !== S.s || S.kaz >= 0) return false;
    const sonraki = () => { S.z = 0; S.den = 0; S.s = (S.s + 1) % S.n; };
    if (h === 'z') {
      if (S.z) return false; const d = 1 + Math.floor(rnd(S) * 6); S.z = d; S.son = { p, z: d, t: -1 };
      if (!yasal(S, p).length) {
        const yoldaYok = S.T[p].every(x => x < 0 || x >= 40);
        if (yoldaYok && d !== 6 && S.den < 2) { S.den++; S.z = 0; S.son.hak = 3 - S.den; } else { S.son.gec = 1; sonraki(); }
      }
      return true;
    }
    const t = +h; if (!S.z || !(t >= 0 && t < 4)) return false; const d = S.z, np = hedef(S, p, t, d); if (np == null) return false;
    const from = S.T[p][t]; S.T[p][t] = np; const kir = [];
    if (np < 40) { const a = mutlak(S, p, np); S.T.forEach((T, o) => { if (o === p) return; T.forEach((x, k) => { if (x >= 0 && x < 40 && mutlak(S, o, x) === a) { T[k] = -1; kir.push([o, k]); } }); }); }
    S.son = { p, z: d, t, from, to: np, kir };
    if (S.T[p].every(x => x >= 40)) { S.kaz = p; S.z = 0; return true; }
    if (d === 6) { S.z = 0; S.den = 0; } else sonraki();
    return true;
  },
  tehlike(S, p, a) { /* a mutlak karesine rakiplerden kaçının 1–6 adımla gelebileceği */
    let n = 0; S.T.forEach((T, o) => { if (o === p) return; T.forEach(x => { if (x >= 0 && x < 40) { const u = (a - mutlak(S, o, x) + 40) % 40; if (u >= 1 && u <= 6 && x + u <= 39) n++; } else if (x === -1 && a === S.q[o] * 10) n += .5; }); }); return n;
  },
  bot(S, p, sev) {
    if (!S.z) return 'z'; const L = yasal(S, p); if (!L.length) return null; let en = L[0], enP = -1e9;
    for (const t of L) {
      const from = S.T[p][t], to = hedef(S, p, t, S.z); let sc = to * 0.4;
      if (from === -1) sc += 42; if (to >= 40 && from < 40) sc += 36; else if (to >= 40) sc += 4;
      if (to < 40) { const a = mutlak(S, p, to); S.T.forEach((T, o) => { if (o !== p) T.forEach(x => { if (x >= 0 && x < 40 && mutlak(S, o, x) === a) sc += 55 + x; }); }); sc -= KB.tehlike(S, p, a) * (sev ? 22 : 8); }
      if (from >= 0 && from < 40) sc += KB.tehlike(S, p, mutlak(S, p, from)) * (sev ? 16 : 4) * (1 + from / 40);
      sc += Math.random() * (sev === 0 ? 45 : sev === 1 ? 8 : 1);
      if (sc > enP) { enP = sc; en = t; }
    }
    return en;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = KB; return; }
if (!window.registerGame) return;
const NOKTA = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const zarHtml = d => `<span class="kz-zar-y">${Array.from({ length: 9 }, (_, i) => `<i${(NOKTA[d] || []).includes(i) ? ' class="v"' : ''}></i>`).join('')}</span>`;
const CSS = `
.kz-tah{position:relative;width:100%;aspect-ratio:1;border-radius:18px;background:#fbf4e6;box-shadow:inset 0 0 0 2px #eadcc0;container-type:inline-size}
.kz-h{position:absolute;width:8.2%;height:8.2%;margin:-4.1% 0 0 -4.1%;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #e3d3b4}
.kz-h.ev,.kz-h.ag{box-shadow:none}.kz-h.bas{box-shadow:inset 0 0 0 3px var(--c)}
.kz-h.bas::after{content:'';position:absolute;inset:32%;border-radius:50%;background:var(--c);opacity:.35}
.kz-ok{position:absolute;font-size:3.4cqw;color:#c9b48f;font-weight:900;transform:translate(-50%,-50%)}
.kz-p{position:absolute;width:7.4%;height:7.4%;margin:-3.7% 0 0 -3.7%;border-radius:50%;background:var(--c);box-shadow:inset 0 -.6cqw 0 rgba(0,0,0,.18),0 .5cqw 0 rgba(0,0,0,.12);transition:left .11s linear,top .11s linear;z-index:2;padding:0}
.kz-p::after{content:'';position:absolute;inset:26%;border-radius:50%;background:rgba(255,255,255,.55)}
.kz-p.oyn{z-index:3;animation:kzN .7s ease-in-out infinite;cursor:pointer;box-shadow:0 0 0 .8cqw #fff,0 0 0 1.4cqw var(--c)}@keyframes kzN{50%{transform:translateY(-14%)}}
.kz-p.yik{animation:kzY .45s}@keyframes kzY{50%{transform:scale(1.5) rotate(20deg);opacity:.5}}
.kz-orta{position:absolute;left:50%;top:50%;width:8%;height:8%;margin:-4% 0 0 -4%;border-radius:50%;background:conic-gradient(#ec7c97 0 25%,#5ea3e6 0 50%,#e8b62f 0 75%,#4db57c 0)}
.kz-alt{display:flex;align-items:center;gap:12px;justify-content:center;padding:4px 0}
.kz-zar{width:70px;height:70px;border-radius:16px;background:#fff;box-shadow:0 4px 0 var(--c,#cbd5e1),inset 0 0 0 2px var(--c,#cbd5e1);display:grid;place-items:center;padding:0;flex:none}
.kz-zar:disabled{opacity:1}.kz-zar.at{animation:kzZ .55s infinite}@keyframes kzZ{50%{transform:translateY(-5px) rotate(-6deg)}}
.kz-zar.yuv .kz-zar-y{animation:kzR .4s}@keyframes kzR{0%{transform:rotate(-200deg) scale(.6)}}
.kz-zar-y{display:grid;grid-template-columns:repeat(3,11px);grid-template-rows:repeat(3,11px);gap:5px}.kz-zar-y i{border-radius:50%}.kz-zar-y i.v{background:#2b2d42}
.kz-bil{font-weight:800;font-size:14px;color:var(--ink-soft);max-width:220px;line-height:1.35}.kz-bil b{color:var(--ink)}
`;
registerGame({
  id: 'kizma', title: 'Kızma Birader', category: 'Masa', tags: 'kızma birader ludo zar piyon kutu oyunu aile 4 kişilik çevrimiçi bilgisayara karşı', noRestart: true,
  aciklama: 'Klasik kutu oyunu: zarı at, 6 ile piyonunu çıkar, rakiplerini ağılına yolla, dört piyonunu da evine ilk sen sok. Bilgisayara karşı ya da çevrimiçi 2–4 kişi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#fbf4e6"/>' + YOL.map(([x, y]) => `<circle cx="${9 + x * 7.200}" cy="${9 + y * 7.200}" r="2.800" fill="#fff" stroke="#e3d3b4"/>`).join('') + EV.map((L, q) => L.map(([x, y]) => `<circle cx="${9 + x * 7.200}" cy="${9 + y * 7.200}" r="2.800" fill="${ACIK[q]}"/>`).join('')).join('') + AGIL.map((L, q) => L.map(([x, y]) => `<circle cx="${9 + x * 7.200}" cy="${9 + y * 7.200}" r="3.200" fill="${RENK[q]}"/>`).join('')).join('') + `<circle cx="${9 + 2 * 7.200}" cy="${9 + 4 * 7.200}" r="3.300" fill="${RENK[0]}"/><circle cx="${9 + 6 * 7.200}" cy="${9 + 8 * 7.200}" r="3.300" fill="${RENK[3]}"/></svg>`,
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.500" cy="8.500" r="1.300" fill="currentColor"/><circle cx="15.500" cy="15.500" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Kızma Birader: zarı at, piyonlarını eve sok!'; },
  render(root, api) {
    let sonAn = '', anT = [], otoT = 0;
    const rot = (x, y, k) => { for (let i = 0; i < k; i++) { const nx = 10 - y; y = x; x = nx; } return [x, y]; };
    const yuzde = v => (v + .5) / 11 * 100;
    function konum(S, p, t, pos, k) {
      const q = S.q[p]; let xy; if (pos === -1) xy = AGIL[q][t]; else if (pos >= 40) xy = EV[q][pos - 40]; else xy = YOL[(q * 10 + pos) % 40];
      return rot(xy[0], xy[1], k);
    }
    function ciz(alan, S, c) {
      const ben = c.izle && c.mod === 'ag' ? Math.max(0, c.ben) : c.ben, k = (3 - S.q[Math.min(ben, S.n - 1)] + 4) % 4;
      const L = c.oynayabilir ? KB.yasal(S, c.ben) : [];
      const yer = ([x, y], cls, st) => `<i class="kz-h ${cls}" style="left:${yuzde(x)}%;top:${yuzde(y)}%;${st || ''}"></i>`;
      let h = '';
      YOL.forEach((xy, i) => { const qq = [0, 1, 2, 3].find(q => q * 10 === i); h += yer(rot(xy[0], xy[1], k), qq != null ? 'bas' : '', qq != null ? `--c:${RENK[qq]}` : ''); });
      for (let q = 0; q < 4; q++) { EV[q].forEach(xy => h += yer(rot(xy[0], xy[1], k), 'ev', `background:${ACIK[q]}`)); AGIL[q].forEach(xy => h += yer(rot(xy[0], xy[1], k), 'ag', `background:${ACIK[q]}`)); }
      S.T.forEach((T, p) => T.forEach((pos, t) => { const [x, y] = konum(S, p, t, pos, k); h += `<button class="kz-p${L.includes(t) && p === c.ben ? ' oyn' : ''}" data-p="${p}" data-t="${t}" style="--c:${RENK[S.q[p]]};left:${yuzde(x)}%;top:${yuzde(y)}%" aria-label="${RAD[S.q[p]]} piyon"></button>`; }));
      const sira = S.s, benim = c.oynayabilir && !S.z, son = S.son;
      let bil = '';
      if (S.kaz >= 0) bil = `<b>${c.ad(S.kaz)}</b> bütün piyonlarını evine soktu!`;
      else if (c.oynayabilir && !S.z) bil = son && son.p === c.ben && son.hak ? `6 gelmedi. <b>${son.hak}</b> hakkın kaldı, yine at.` : son && son.p === c.ben && son.z === 6 && son.t >= 0 ? '6 attın, bir daha at!' : 'Zara dokun ve at.';
      else if (c.oynayabilir && S.z) bil = L.length > 1 ? `<b>${S.z}</b> geldi. Oynatacağın piyona dokun.` : `<b>${S.z}</b> geldi.`;
      else if (son && son.gec && son.p !== sira) bil = `${c.ad(son.p)} ${son.z} attı, oynayacak piyonu yoktu.`;
      else bil = `<b>${c.ad(sira)}</b> ${S.z ? S.z + ' attı, oynuyor…' : 'zar atıyor…'}`;
      const zd = S.z || (son ? son.z : 1);
      alan.innerHTML = `<div class="kz-tah">${h}<i class="kz-orta"></i></div><div class="kz-alt"><button class="kz-zar${benim ? ' at' : ''}" data-z="1" style="--c:${RENK[S.q[S.z || !son ? sira : son.p]]}" aria-label="Zar at">${zarHtml(zd)}</button><div class="kz-bil">${bil}</div></div>`;
      /* hareket animasyonu */
      anT.forEach(clearTimeout); anT = [];
      const an = son && son.t >= 0 && c.onceki && JSON.stringify(son) !== sonAn ? son : null; sonAn = son ? JSON.stringify(son) : '';
      if (an) {
        const el = alan.querySelector(`.kz-p[data-p="${an.p}"][data-t="${an.t}"]`), adim = [];
        if (an.from === -1) adim.push(0); else for (let v = an.from + 1; v <= an.to; v++) adim.push(v);
        const bas = konum(S, an.p, an.t, an.from, k); el.style.transition = 'none'; el.style.left = yuzde(bas[0]) + '%'; el.style.top = yuzde(bas[1]) + '%'; void el.offsetWidth; el.style.transition = '';
        const kirilan = (an.kir || []).map(([o, t]) => { const e = alan.querySelector(`.kz-p[data-p="${o}"][data-t="${t}"]`), [x, y] = konum(c.onceki, o, t, c.onceki.T[o][t], k); e.style.transition = 'none'; e.style.left = yuzde(x) + '%'; e.style.top = yuzde(y) + '%'; return [e, o, t]; });
        adim.forEach((v, i) => anT.push(setTimeout(() => { const [x, y] = konum(S, an.p, an.t, v, k); el.style.left = yuzde(x) + '%'; el.style.top = yuzde(y) + '%'; if (i === adim.length - 1) ses(kirilan.length ? 'bad' : v >= 40 ? 'score' : 'tap'); else ses('click'); }, 120 * i + 30)));
        kirilan.forEach(([e, o, t]) => anT.push(setTimeout(() => { e.classList.add('yik'); const [x, y] = konum(S, o, t, -1, k); e.style.transition = 'left .3s ease-out,top .3s ease-out'; e.style.left = yuzde(x) + '%'; e.style.top = yuzde(y) + '%'; }, 120 * adim.length + 80)));
      } else if (son && son.t === -1 && c.onceki && JSON.stringify(c.onceki.son) !== JSON.stringify(son)) { const z = alan.querySelector('.kz-zar'); z.classList.add('yuv'); ses('click'); }
      /* tek seçenek varsa kendiliğinden oyna */
      clearTimeout(otoT); if (c.oynayabilir && S.z && L.length === 1) { const i0 = S.m.i; otoT = setTimeout(() => { if (kk.S() && kk.S().m.i === i0) kk.hamle(L[0]); }, 650); }
      alan.onclick = e => { const z = e.target.closest('[data-z]'); if (z) { if (c.oynayabilir && !S.z) { c.hamle('z'); } return; } const p = e.target.closest('.kz-p'); if (!p || !c.oynayabilir || +p.dataset.p !== c.ben) return; if (!S.z) { c.mesaj('Önce zarı at.'); return; } if (!c.hamle(+p.dataset.t)) c.mesaj('Bu piyon bu sayıyla oynayamaz.', 1800); };
    }
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    const kk = Coklu.kur(root, api, { id: 'kizma', baslik: 'Kızma Birader', emoji: '🎲', renk: '#ec7c97', motor: KB, css: CSS, kural: '',
      giris: 'Zarı at, 6 ile piyonunu çıkar, rakiplerini ağılına yolla. Dört piyonunu da evine ilk sokan kazanır.',
      oyRenk: (p, S) => RENK[S ? S.q[p] : p], ek: (S, p) => `🏠 ${S.T[p].filter(x => x >= 40).length}/4`,
      botBekle: (S, son) => son && son[1] === 'z' ? 750 : S.z ? 650 : 800,
      durumGizle: true,
      paylas: (S, x) => `Kızma Birader: ${x.b.k === x.ben ? 'dört piyonumu da eve soktum, kazandım! 🏆' : x.ad(x.b.k) + ' kazandı, rövanş lazım.'}\nerdevelop.com/oyunlar/#o/kizma`,
      nasil: `<p>• Herkesin 4 piyonu köşedeki ağılda bekler. Sırası gelen zarı atar.</p>
        <p>• <b>6</b> atınca bir piyonunu renkli başlangıç karesine çıkarabilirsin. 6 atan bir daha atar.</p>
        <p>• Piyonlar yolu saat yönünde dolaşır, sonra kendi renklerindeki 4 kareye (eve) girer. Eve tam sayıyla girilir, evdeki piyonların üstünden atlanmaz.</p>
        <p>• Bir rakibin durduğu kareye gelirsen onu ağılına geri yollarsın. Kendi piyonunun üstüne gelemezsin.</p>
        <p>• Yolda hiç piyonun yoksa 6 için üç kez atabilirsin. Tek seçenek varsa piyon kendiliğinden oynar.</p>
        <p>• Dört piyonunu da evine ilk sokan kazanır.</p>`,
      ciz });
    this._k = kk; if (/[?&]kztest/.test(location.search)) window.__kz = kk;
  }
});
})();
