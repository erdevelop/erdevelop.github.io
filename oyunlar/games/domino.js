/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Domino — 28 taşlık çift-altı takımı, çekmeli oyun. 2 kişide 7, 3–4 kişide 5 taş. Sıra gelen, zincirin iki ucundan birine
   uyan bir taş koyar; koyamazsa pazardan çeker (pazar bitince pas). Elini ilk bitiren eli kazanır; kimse oynayamazsa elinde en az
   sayı kalan kazanır. Kazanan, rakiplerin elindeki noktaların toplamını puan alır. Zincir kaydırmasız, yılan gibi satır satır dizilir. */
(function () {
'use strict';
const TAS = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TAS.push([a, b]);
const deger = k => TAS[k][0] + TAS[k][1], cift = k => TAS[k][0] === TAS[k][1];
const rnd = S => { S.rs = (S.rs * 1103515245 + 12345) & 0x7fffffff; return S.rs / 0x7fffffff; };
function karistir(S, A) { for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; }
const uyar = (S, k) => !S.Z.length || TAS[k].includes(S.uc[0]) || TAS[k].includes(S.uc[1]);
const toplam = E => E.reduce((s, k) => s + deger(k), 0);
const DM = {
  TAS, deger, cift, uyar,
  yeni({ n, ilk }) {
    const S = { n, rs: (Math.random() * 2 ** 31) | 0, E: [], P: [], Z: [], uc: [-1, -1], s: 0, son: null, kaz: -1, pas: 0, cekti: 0 };
    S.P = karistir(S, [...Array(28).keys()]); const adet = n === 2 ? 7 : 5;
    for (let p = 0; p < n; p++) S.E.push(S.P.splice(0, adet));
    /* en büyük çifti olan başlar; yoksa ilk */
    let en = -1, kim = ilk || 0; S.E.forEach((E, p) => E.forEach(k => { if (cift(k) && TAS[k][0] > en) { en = TAS[k][0]; kim = p; } })); S.s = kim;
    return S;
  },
  sira: S => S.s,
  bitti(S) { if (S.kaz < 0) return null; const kalan = S.E.map(toplam), sira = kalan.map((_, p) => p).sort((a, b) => (a === S.kaz ? -1 : b === S.kaz ? 1 : kalan[a] - kalan[b]));
    const puan = S.E.map((_, p) => p === S.kaz ? kalan.reduce((s, v, q) => s + (q === S.kaz ? 0 : v), 0) - (S.kilit ? kalan[S.kaz] : 0) : 0);
    return { k: S.kaz, sira, puan, neden: S.kilit ? 'Kimse oynayamadı, en az sayı kalan kazandı' : 'Elini ilk bitiren' }; },
  uygula(S, p, h) {
    if (S.kaz >= 0 || p !== S.s) return false; const E = S.E[p];
    if (h === 'c') { if (!S.P.length || E.some(k => uyar(S, k))) return false; E.push(S.P.pop()); S.son = { p, t: 'c' }; S.cekti++; return true; }
    if (h === 'g') { if (S.P.length || E.some(k => uyar(S, k))) return false; S.son = { p, t: 'g' }; S.pas++; S.cekti = 0;
      if (S.pas >= S.n) { const kalan = S.E.map(toplam); let en = 0; kalan.forEach((v, q) => { if (v < kalan[en]) en = q; }); S.kaz = en; S.kilit = 1; return true; }
      S.s = (S.s + 1) % S.n; return true; }
    const [, si, st] = String(h).split(':'), i = +si, taraf = +st; if (!(i >= 0 && i < E.length)) return false; const k = E[i], [a, b] = TAS[k];
    if (!S.Z.length) { S.Z.push({ k, ters: 0 }); S.uc = [a, b]; }
    else if (taraf === 0) { if (a === S.uc[0]) { S.Z.unshift({ k, ters: 1 }); S.uc[0] = b; } else if (b === S.uc[0]) { S.Z.unshift({ k, ters: 0 }); S.uc[0] = a; } else return false; }
    else if (taraf === 1) { if (a === S.uc[1]) { S.Z.push({ k, ters: 0 }); S.uc[1] = b; } else if (b === S.uc[1]) { S.Z.push({ k, ters: 1 }); S.uc[1] = a; } else return false; }
    else return false;
    E.splice(i, 1); S.son = { p, t: 'o', k, taraf, cekti: S.cekti }; S.pas = 0; S.cekti = 0;
    if (!E.length) { S.kaz = p; return true; }
    S.s = (S.s + 1) % S.n; return true;
  },
  bot(S, p, sev) {
    const E = S.E[p], L = [];
    E.forEach((k, i) => { if (!S.Z.length) L.push([i, 1]); else { if (TAS[k].includes(S.uc[0])) L.push([i, 0]); if (TAS[k].includes(S.uc[1])) L.push([i, 1]); } });
    if (!L.length) return S.P.length ? 'c' : 'g';
    if (sev === 0 && Math.random() < .5) { const [i, t] = L[(Math.random() * L.length) | 0]; return `o:${i}:${t}`; }
    /* ağır taşları ve çiftleri erkenden at; elde çok olan sayıyı açık tut; rakibin pas geçtiği sayıları uçta bırakmayı sev */
    const say = Array(7).fill(0); E.forEach(k => { say[TAS[k][0]]++; if (!cift(k)) say[TAS[k][1]]++; });
    let en = L[0], ep = -1e9;
    for (const [i, t] of L) { const k = E[i], [a, b] = TAS[k], yeniUc = !S.Z.length ? b : (t === 0 ? (a === S.uc[0] ? b : a) : (a === S.uc[1] ? b : a));
      let pu = deger(k) * 2 + (cift(k) ? 6 : 0) + say[yeniUc] * (sev === 2 ? 4 : 2);
      if (sev === 2) { const sonraki = S.E[(p + 1) % S.n]; if (sonraki.length <= 2) pu += 5; }
      if (sev === 0) pu += Math.random() * 8;
      if (pu > ep) { ep = pu; en = [i, t]; } }
    return `o:${en[0]}:${en[1]}`;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = DM; return; }
if (!window.registerGame) return;
/* nokta düzeni (3×3 ızgarada dolu hücreler) */
const NOKTA = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const yuz = v => `<span class="dm-y">${[...Array(9)].map((_, i) => `<i${NOKTA[v].includes(i) ? ' class="n"' : ''}></i>`).join('')}</span>`;
function tasHtml(a, b, ek, dik) { return `<span class="dm-t${dik ? ' dik' : ''}${ek ? ' ' + ek : ''}">${yuz(a)}<b></b>${yuz(b)}</span>`; }
const CSS = `
.dm-masa{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:18px;background:radial-gradient(circle at 50% 40%,#2f7d5b,#1f5a41);box-shadow:inset 0 0 30px rgba(0,0,0,.25)}
.dm-zincir{position:relative;width:100%;min-height:96px}
.dm-t{position:absolute;display:flex;align-items:stretch;border-radius:6px;background:linear-gradient(160deg,#fffdf6,#ece4cf);box-shadow:0 2px 0 #b9ad8a,0 3px 4px rgba(0,0,0,.35);transition:left .25s,top .25s}
.dm-t .dm-y{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:3px;gap:1px}
.dm-t .dm-y{min-width:0;min-height:0}.dm-t .dm-y i{border-radius:50%;width:100%;max-width:7px;aspect-ratio:1;align-self:center;justify-self:center}.dm-el .dm-t .dm-y i{max-width:8px}.dm-t .dm-y i.n{background:#1f2937;box-shadow:inset 0 1px 1px rgba(255,255,255,.3)}
.dm-t b{width:1.500px;background:#9b8f6e;margin:12% 0}
.dm-t.dik{flex-direction:column}.dm-t.dik b{width:auto;height:1.500px;margin:0 12%}
.dm-t.gel{animation:dmG .35s ease-out}@keyframes dmG{from{transform:translateY(-14px);opacity:.3}}
.dm-uclar{display:flex;justify-content:space-between;gap:8px;font-weight:800;font-size:12.5px;color:#d1fae5}
.dm-uclar button{padding:8px 12px;border-radius:11px;background:#fde68a;color:#78350f;font-weight:900;font-size:13px;box-shadow:0 2px 0 #b45309}
.dm-bilgi{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:12.5px;color:var(--ink-soft);padding:0 4px}
.dm-bilgi button{padding:7px 12px;border-radius:11px;background:var(--accent);color:#fff;font-weight:800;font-size:13px}
.dm-el{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;padding:6px 0}
.dm-el .dm-t{position:relative;width:34px;height:68px;cursor:pointer}.dm-el .dm-t.ok{transform:translateY(-6px);box-shadow:0 0 0 2px var(--accent),0 2px 0 #b9ad8a,0 6px 10px rgba(0,0,0,.25)}
.dm-el .dm-t.kapali{filter:brightness(.82) saturate(.6)}.dm-el .dm-t.sec{transform:translateY(-10px);box-shadow:0 0 0 3px #f59e0b,0 6px 12px rgba(0,0,0,.3)}
.dm-el .dm-t.yeni{animation:dmG .35s}
.dm-olay{font-weight:800;font-size:13px;color:var(--ink-soft);text-align:center;min-height:18px}
`;
registerGame({
  id: 'domino', title: 'Domino', category: 'Masa', noRestart: true,
  tags: 'domino taş çift altı pazar çekmeli masa oyunu 2 3 4 kişilik çevrimiçi bilgisayara karşı',
  aciklama: 'Klasik çift-altı domino: zincirin ucuna uyan taşı koy, koyamazsan pazardan çek. Elini ilk bitiren, rakiplerin elindeki sayıları puan alır. 2–4 kişi, çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" rx="14" fill="#2f7d5b"/>' + [[12, 34, 0, 6, 3], [44, 34, 0, 3, 5], [62, 16, 1, 5, 5]].map(([x, y, d, a, b]) => { const w = d ? 18 : 32, h = d ? 32 : 18, P = [[], [[.5, .5]], [[.25, .25], [.75, .75]], [[.25, .25], [.5, .5], [.75, .75]], [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], [[.25, .2], [.75, .2], [.25, .5], [.75, .5], [.25, .8], [.75, .8]]];
    const yz = (v, ox, oy) => P[v].map(([u, t]) => `<circle cx="${x + ox + u * 16}" cy="${y + oy + t * 16}" r="1.800" fill="#1f2937"/>`).join('');
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fbf7ea" stroke="#b9ad8a"/>` + (d ? yz(a, 1, 0) + yz(b, 1, 16) : yz(a, 0, 1) + yz(b, 16, 1)); }).join('') + '<text x="45" y="76" text-anchor="middle" font-size="11" font-weight="900" fill="#d1fae5" font-family="system-ui">DOMİNO</text></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M6 12h12"/><circle cx="12" cy="7" r=".900" fill="currentColor"/><circle cx="9.500" cy="15" r=".900" fill="currentColor"/><circle cx="14.500" cy="19" r=".900" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Domino'; },
  render(root, api) {
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let sec = -1, sonAnahtar = '';
    function olayYazi(S, c) { const s = S.son; if (!s) return `${c.ad(S.s)} başlıyor.`; if (s.t === 'c') return `${c.ad(s.p)} pazardan taş çekti (${S.P.length} kaldı).`; if (s.t === 'g') return `${c.ad(s.p)} pas geçti.`;
      const [a, b] = TAS[s.k]; return `${c.ad(s.p)} ${a}|${b} koydu${s.cekti ? ` (${s.cekti} çektikten sonra)` : ''}.`; }
    /* zincir yerleşimi: yılan gibi; her satır dolunca yön değişir */
    function yerlesim(S, W) {
      const Z = S.Z; if (!Z.length) return { L: [], H: 80 };
      const u = Math.max(16, Math.min(30, Math.floor((W - 4) / 14))), uz = u * 2, ks = u; /* uz: yatay taş eni, ks: kalınlık */
      const L = []; let x = 0, y = 0, yon = 1, satirH = uz;
      const kapasite = Math.floor(W / u);
      let kalan = kapasite;
      Z.forEach((z, i) => { const c = cift(z.k), w = c ? ks : uz, birim = c ? 1 : 2;
        if (birim > kalan) { y += satirH + 8; yon *= -1; kalan = kapasite; x = yon > 0 ? 0 : W; }
        const sol = yon > 0 ? x : x - w; let [a, b] = TAS[z.k]; if (z.ters) [a, b] = [b, a]; if (yon < 0) [a, b] = [b, a];
        L.push({ sol, ust: y + (c ? 0 : (uz - ks) / 2), w, h: c ? uz : ks, a, b, dik: c, i }); x += yon * w; kalan -= birim; });
      return { L, H: y + satirH + 4 };
    }
    function ciz(alan, S, c) {
      const ben = c.ben, E = S.E[ben] || [], oyn = c.oynayabilir;
      const anahtar = JSON.stringify([S.son, S.Z.length]); const yeni = anahtar !== sonAnahtar; sonAnahtar = anahtar; if (yeni) sec = -1;
      const W = Math.max(240, (alan.clientWidth || 340) - 20), Y = yerlesim(S, W);
      const L = oyn ? E.map(k => uyar(S, k)) : [], yerVar = L.some(Boolean);
      const sonK = S.son && S.son.t === 'o' ? S.son.k : -1;
      alan.innerHTML = `<div class="dm-masa"><div class="dm-zincir" style="height:${Y.H}px">${S.Z.length ? Y.L.map(t => `<span class="dm-t${t.dik ? ' dik' : ''}${S.Z[t.i].k === sonK && yeni ? ' gel' : ''}" style="left:${t.sol}px;top:${t.ust}px;width:${t.w}px;height:${t.h}px">${yuz(t.a)}<b></b>${yuz(t.b)}</span>`).join('') : '<div style="color:#d1fae5;font-weight:800;text-align:center;padding-top:30px">İlk taşı koyan zinciri başlatır</div>'}</div>
        ${S.Z.length ? `<div class="dm-uclar"><span>◀ baş: <b>${S.uc[0]}</b></span><span>${sec >= 0 ? '<button data-u="0">◀ Başa koy</button> <button data-u="1">Sona koy ▶</button>' : ''}</span><span>son: <b>${S.uc[1]}</b> ▶</span></div>` : ''}</div>
        <div class="dm-olay">${olayYazi(S, c)}</div>
        ${c.izle ? '' : `<div class="dm-bilgi"><span>Pazar: ${S.P.length} taş · elin: ${toplam(E)} puan</span>${oyn && !yerVar ? `<button data-a2="${S.P.length ? 'c' : 'g'}">${S.P.length ? 'Pazardan çek' : 'Pas geç'}</button>` : ''}</div>
        <div class="dm-el">${E.map((k, i) => tasHtml(TAS[k][0], TAS[k][1], (oyn ? (L[i] ? 'ok' : 'kapali') : '') + (i === sec ? ' sec' : '') + (S.son && S.son.t === 'c' && S.son.p === ben && i === E.length - 1 && yeni ? ' yeni' : ''), true).replace('class="dm-t', `data-i="${i}" class="dm-t`)).join('')}</div>`}`;
      if (yeni && S.son) { if (S.son.t === 'o') ses('tap'); else if (S.son.t === 'c' && S.son.p === ben) ses('click'); }
      alan.onclick = e => {
        if (!c.oynayabilir) return;
        const a = e.target.closest('[data-a2]'); if (a) { c.hamle(a.dataset.a2); return; }
        const u = e.target.closest('[data-u]'); if (u && sec >= 0) { const i = sec; sec = -1; if (!c.hamle(`o:${i}:${u.dataset.u}`)) { c.mesaj('Bu taş o uca uymuyor.'); ciz(alan, S, c); } return; }
        const t = e.target.closest('.dm-el .dm-t'); if (!t) return; const i = +t.dataset.i, k = E[i];
        if (!uyar(S, k)) { c.mesaj(`Bu taş uymuyor: uçlar ${S.uc[0]} ve ${S.uc[1]}.`, 2000); return; }
        if (!S.Z.length) { c.hamle(`o:${i}:1`); return; }
        const sol = TAS[k].includes(S.uc[0]), sag = TAS[k].includes(S.uc[1]);
        if (sol && sag && S.uc[0] !== S.uc[1]) { sec = sec === i ? -1 : i; ciz(alan, S, c); c.mesaj('Hangi uca koyacaksın?', 1600); return; }
        c.hamle(`o:${i}:${sag ? 1 : 0}`);
      };
    }
    const k = Coklu.kur(root, api, { id: 'domino', baslik: 'Domino', emoji: '🁫', renk: '#2f7d5b', motor: DM, css: CSS, durumGizle: true,
      giris: 'Zincirin iki ucundan birine uyan taşı koy; koyamazsan pazardan çek. Elini ilk bitiren, rakiplerin elindeki noktaları puan alır.',
      ek: (S, p) => `🁢 ${S.E[p].length}`, botBekle: () => 800,
      sende: S => S.E[S.s].some(k => uyar(S, k)) ? 'Sıra sende: uyan bir taş koy.' : S.P.length ? 'Uyan taşın yok: pazardan çek.' : 'Uyan taşın yok ve pazar boş: pas geç.',
      paylas: (S, x) => `Domino: ${x.b.k === x.ben ? `eli ben kazandım, ${x.b.puan ? x.b.puan[x.ben] : ''} puan! 🁫` : x.ad(x.b.k) + ' kazandı.'}\nerdevelop.com/oyunlar/#o/domino`,
      nasil: `<p>• 28 taş karıştırılır; 2 kişide herkese 7, 3–4 kişide 5 taş verilir, kalanlar <b>pazar</b>dır. En büyük çifti olan başlar.</p>
        <p>• Sıra sende: zincirin <b>baş</b> ya da <b>son</b> ucundaki sayıyla aynı sayıyı taşıyan bir taşı o uca koy. İki uca da uyuyorsa hangisine koyacağını seçersin.</p>
        <p>• Uyan taşın yoksa pazardan çekersin; pazar bittiyse pas geçersin.</p>
        <p>• Elindeki taşları ilk bitiren kazanır ve rakiplerin elinde kalan noktaların toplamını puan alır. Herkes tıkanırsa elinde en az nokta kalan kazanır.</p>`,
      ciz });
    this._k = k; if (/[?&]dmtest/.test(location.search)) window.__dm = k;
  }
});
})();
