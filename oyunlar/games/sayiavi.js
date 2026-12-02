/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Sayı Avı — rakamları birbirinden farklı, 0 ile başlamayan 4 haneli gizli sayıyı bul. Her tahminde: doğru rakam doğru yerdeyse +, doğru rakam yanlış yerdeyse −.
   Tek başına ya da 2–4 kişi yarış: herkesin kendi gizli sayısı vardır, sırayla tahmin yapılır; turu tamamlayınca en az tahminle bulan kazanır.
   Bilgisayara karşı ya da çevrimiçi (coklu.js). Bilgisayar, şimdiye kadarki ipuçlarına uyan sayılar arasından seçer. */
(function () {
'use strict';
const HEPSI = []; for (let n = 1023; n <= 9876; n++) { const s = String(n); if (new Set(s).size === 4) HEPSI.push(s); }
function rnd(S) { let t = S.rs = (S.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function puan(g, t) { let a = 0, b = 0; for (let i = 0; i < 4; i++) { if (g[i] === t[i]) a++; else if (t.includes(g[i])) b++; } return [a, b]; }
const gecerli = g => /^[1-9]\d{3}$/.test(g) && new Set(g).size === 4;
const SA = {
  HEPSI, puan, gecerli,
  yeni({ n, ilk }) { const S = { n, s: ilk || 0, rs: (Math.random() * 2 ** 31) | 0, G: [], H: Array.from({ length: n }, () => []), tur: 1, bil: Array(n).fill(0), bit: 0, ilk: ilk || 0 }; for (let p = 0; p < n; p++) S.G.push(HEPSI[Math.floor(rnd(S) * HEPSI.length)]); return S; },
  sira: S => S.s,
  bitti(S) {
    if (!S.bit) return null; const coz = S.H.map((h, p) => S.bil[p] ? h.length : 99), en = Math.min(...coz), kaz = coz.map((c, p) => c === en ? p : -1).filter(p => p >= 0);
    const sira = coz.map((_, p) => p).sort((a, b) => coz[a] - coz[b]);
    if (en === 99) return { k: -1, sira, neden: `Gizli sayı${S.n > 1 ? 'lar' : ''}: ${S.G.join(', ')}` };
    return { k: S.n === 1 ? 0 : kaz.length === 1 ? kaz[0] : -1, sira, neden: S.n === 1 ? `${S.H[0].length} tahminde buldun` : kaz.length > 1 ? 'Aynı turda buldular' : `${en} tahminde buldu` };
  },
  uygula(S, p, h) {
    if (S.bit || p !== S.s || S.bil[p]) return false; const g = String(h); if (!gecerli(g)) return false;
    const [a, b] = puan(g, S.G[p]); S.H[p].push([g, a, b]); if (a === 4) S.bil[p] = 1;
    /* sıradaki oyuncu (bulmamış) — tur sonunda biri bulduysa oyun biter */
    let q = p; for (let i = 0; i < S.n; i++) { q = (q + 1) % S.n; if (q === S.ilk) { if (S.bil.some(Boolean) || S.H[p].length >= 15) { S.bit = 1; return true; } S.tur++; } if (!S.bil[q]) break; }
    if (S.bil.every(Boolean)) S.bit = 1; S.s = q; return true;
  },
  bot(S, p, sev) {
    const H = S.H[p].filter((_, i) => sev > 0 || i % 3 !== 2), L = HEPSI.filter(c => H.every(([g, a, b]) => { const [x, y] = puan(g, c); return x === a && y === b; }) && !S.H[p].some(h => h[0] === c));
    if (!S.H[p].length) return HEPSI[Math.floor(Math.random() * HEPSI.length)];
    if (sev === 2 && L.length > 2 && L.length < 300) { let en = L[0], es = 1e9; for (const g of L.slice(0, 120)) { const k = {}; L.forEach(c => { const z = puan(g, c).join(); k[z] = (k[z] || 0) + 1; }); const m = Math.max(...Object.values(k)); if (m < es) { es = m; en = g; } } return en; }
    return (L.length ? L : HEPSI)[Math.floor(Math.random() * (L.length || HEPSI.length))];
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = SA; return; }
if (!window.registerGame) return;
const CSS = `
.sa-gecmis{display:flex;flex-direction:column;gap:5px;min-height:60px}
.sa-satir{display:flex;align-items:center;gap:10px;padding:7px 12px;border-radius:12px;background:var(--bg2);font-weight:800}
.sa-satir .t{font-size:22px;letter-spacing:6px;font-variant-numeric:tabular-nums;flex:1}.sa-satir .n{color:var(--ink-soft);font-size:12px;width:20px}
.sa-satir .ip{display:flex;gap:4px}.sa-satir .ip i{width:16px;height:16px;border-radius:50%;background:#e2e8f0}.sa-satir .ip i.a{background:#22c55e}.sa-satir .ip i.b{background:#f59e0b}
.sa-satir .yz{font-size:13px;color:var(--ink-soft);min-width:48px;text-align:right}.sa-satir.tam{background:#dcfce7}
.sa-giris{display:flex;justify-content:center;gap:8px}.sa-giris span{width:54px;height:62px;border-radius:13px;background:var(--card);box-shadow:inset 0 0 0 2px var(--bg2);display:grid;place-items:center;font-size:32px;font-weight:900}.sa-giris span.ak{box-shadow:inset 0 0 0 2px var(--accent)}
.sa-tus{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.sa-tus button{height:48px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:20px;color:var(--ink)}.sa-tus button:disabled{opacity:.25}.sa-tus button.n{background:var(--accent);color:#fff;font-size:15px;grid-column:span 2}.sa-tus button.s{font-size:17px}
.sa-diger{display:flex;gap:5px;flex-wrap:wrap}.sa-diger div{flex:1;min-width:120px;padding:6px 10px;border-radius:11px;background:var(--bg2);font-size:12.5px;font-weight:800;color:var(--ink-soft)}
.sa-ipucu{font-size:12.5px;font-weight:700;color:var(--ink-soft);text-align:center}.sa-ipucu i{display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:-1px;margin:0 3px}
`;
registerGame({
  id: 'sayiavi', title: 'Sayı Avı', category: 'Bulmaca', tags: 'sayı avı gizli sayı tahmin bulls and cows mastermind rakam mantık çok kişilik çevrimiçi', noRestart: true,
  aciklama: '4 haneli gizli sayıyı ipuçlarıyla bul: yeri doğru rakam yeşil, yeri yanlış rakam turuncu. Tek başına ya da 2–4 kişi kim önce bulacak yarışı.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#f0fdf4"/>' + [['4271', [1, 1, 0, 0]], ['4618', [1, 0, 0, 0]], ['4 ? ? 7', null]].map(([t, ip], i) => `<rect x="8" y="${10 + i * 25}" width="74" height="20" rx="6" fill="#fff"/><text x="14" y="${25 + i * 25}" font-size="13" font-weight="900" letter-spacing="2" fill="#1f2937" font-family="system-ui">${t}</text>` + (ip ? ip.map((v, j) => `<circle cx="${62 + j * 5.500}" cy="${20 + i * 25}" r="2.300" fill="${v ? '#22c55e' : '#f59e0b'}"/>`).join('') : '')).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 10v4M12 10v4M16 10v4"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Sayı Avı: gizli sayıyı bul!'; },
  render(root, api) {
    let giris = '';
    const ipHtml = (a, b) => `<span class="ip">${'<i class="a"></i>'.repeat(a)}${'<i class="b"></i>'.repeat(b)}${'<i></i>'.repeat(4 - a - b)}</span>`;
    function ciz(alan, S, c) {
      const ben = Math.max(0, c.ben), H = S.H[ben] || [], bil = S.bil[ben];
      if (c.onceki && c.onceki.H[ben] && c.onceki.H[ben].length !== H.length) giris = '';
      alan.innerHTML = `${S.n > 1 ? `<div class="sa-diger">${S.H.map((h, p) => p === ben ? '' : `<div style="color:${c.renk(p)}">${c.ad(p)}: ${h.length} tahmin${S.bil[p] ? ' · buldu ✓' : h.length ? ' · son ' + h[h.length - 1][1] + '+ ' + h[h.length - 1][2] + '−' : ''}</div>`).join('')}</div>` : ''}
        <div class="sa-gecmis">${H.map(([g, a, b], i) => `<div class="sa-satir${a === 4 ? ' tam' : ''}"><span class="n">${i + 1}</span><span class="t">${g}</span>${ipHtml(a, b)}<span class="yz">${a}+ ${b}−</span></div>`).join('') || '<div class="sa-ipucu">İlk tahminini yap: rakamları farklı, 0 ile başlamayan 4 haneli bir sayı.</div>'}</div>
        ${bil || c.izle ? '' : `<div class="sa-giris">${[0, 1, 2, 3].map(i => `<span class="${i === giris.length ? 'ak' : ''}">${giris[i] || ''}</span>`).join('')}</div>
        <div class="sa-tus">${'1234567890'.split('').map(d => `<button data-d="${d}" ${giris.includes(d) || (d === '0' && !giris.length) || giris.length >= 4 || !c.oynayabilir ? 'disabled' : ''}>${d}</button>`).join('')}<button class="s" data-d="⌫">⌫</button><button class="s" data-d="C">Sil</button><button class="n" data-d="ok" ${giris.length === 4 && c.oynayabilir ? '' : 'disabled'}>Tahmin et</button><button class="s" data-d="?" style="grid-column:span 1">?</button></div>`}
        <div class="sa-ipucu"><i style="background:#22c55e"></i>doğru rakam doğru yerde · <i style="background:#f59e0b"></i>doğru rakam yanlış yerde</div>`;
      alan.onclick = e => {
        const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; const d = b.dataset.d;
        if (d === '⌫') giris = giris.slice(0, -1); else if (d === 'C') giris = ''; else if (d === '?') { c.mesaj('İpucu: ilk tahminlerde farklı rakamlar dene; örneğin 1234, sonra 5678.', 3500); return; }
        else if (d === 'ok') { if (c.hamle(giris)) { try { api.sound && api.sound('tap'); } catch (x) { } } return; } else if (giris.length < 4) giris += d;
        ciz(alan, S, c);
      };
    }
    const tus = e => { if (!k.S() || e.target.closest('input')) return; if (/^\d$/.test(e.key)) { const b = root.querySelector(`[data-d="${e.key}"]`); b && !b.disabled && b.click(); } else if (e.key === 'Backspace') { const b = root.querySelector('[data-d="⌫"]'); b && b.click(); } else if (e.key === 'Enter') { const b = root.querySelector('[data-d="ok"]'); b && !b.disabled && b.click(); } };
    addEventListener('keydown', tus); api.onCleanup(() => removeEventListener('keydown', tus));
    const k = Coklu.kur(root, api, { id: 'sayiavi', baslik: 'Sayı Avı', emoji: '🔢', renk: '#22c55e', motor: SA, css: CSS, tek: true,
      giris: 'Gizli 4 haneli sayıyı bul. Yeşil: doğru rakam doğru yerde, turuncu: doğru rakam yanlış yerde. Çok kişide herkes kendi sayısını avlar; en az tahminle bulan kazanır.',
      ek: (S, p) => `${S.H[p].length} tahmin${S.bil[p] ? ' ✓' : ''}`, botBekle: () => 900,
      sende: S => 'Sıra sende: 4 haneli tahminini gir.',
      tekBaslik: S => S.bil[0] ? `🎯 ${S.H[0].length} tahminde buldun!` : 'Bu sefer olmadı',
      bitince: (S, ben, mod, b) => { if (S.n === 1 && S.bil[0]) api.submitScore(Math.max(10, (13 - S.H[0].length) * 10)); },
      paylas: (S, x) => `Sayı Avı: gizli sayıyı ${S.H[x.ben].length} tahminde buldum 🔢\n${S.H[x.ben].map(h => '🟩'.repeat(h[1]) + '🟧'.repeat(h[2]) + '⬜'.repeat(4 - h[1] - h[2])).join('\n')}\nerdevelop.com/oyunlar/#o/sayiavi`,
      nasil: `<p>• Gizli sayı 4 hanelidir, rakamları birbirinden farklıdır ve 0 ile başlamaz.</p><p>• Her tahminden sonra ipucu alırsın: <b style="color:#16a34a">yeşil (+)</b> doğru rakam doğru yerde, <b style="color:#d97706">turuncu (−)</b> doğru rakam yanlış yerde. Hangi rakamın hangisi olduğu söylenmez!</p><p>• Çok kişili oyunda herkesin ayrı gizli sayısı vardır, sırayla tahmin yapılır. Bir tur içinde bulan olursa tur tamamlanır; en az tahminle bulan kazanır.</p>`,
      ciz });
    this._k = k; if (/[?&]satest/.test(location.search)) window.__sa = k;
  }
});
})();
