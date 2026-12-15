/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Gece ve gündüz (17.15)
   Oyuncunun yerel saatine göre 21:00–06:00 arası gece.
   · Gece saldırıları: ganimet +%25, savaş gücü −%8 (karanlıkta daha riskli ama daha kârlı). kkBuf kancası.
   · Gece baskınları: krallığına gelen baskınlar %15 daha kalabalık (raidForce sarmalanır).
   · Köy sahnesi kararır, pencerelerde ışık yanar; Savaş sekmesinde gece/gündüz şeridi.
   Ayarlardan bağımsız; yalnız saat belirler. Yalnızca tanımlar; geceInit icerikInit içinden çağrılır. */

const GECE_BAS = 21, GECE_BIT = 6, GECE_LOOT = 1.25, GECE_GUC = .92, GECE_BASKIN = 1.15;
function kkGece(t) { const h = new Date(t || Date.now()).getHours(); return h >= GECE_BAS || h < GECE_BIT; }
function geceSonraki() { const d = new Date(), g = kkGece(); const n = new Date(d); n.setMinutes(0, 0, 0); if (g) { if (d.getHours() >= GECE_BAS) n.setDate(n.getDate() + 1); n.setHours(GECE_BIT); } else n.setHours(GECE_BAS); return Math.max(0, n - d); }
function geceBuf(k) { if (!kkGece()) return 1; if (k === 'loot') return GECE_LOOT; if (k === 'guc') return GECE_GUC; return 1; }
function geceSar() {
  if (typeof raidForce === 'function' && !raidForce._gece) {
    const o = raidForce; const w = function () { const E = o.apply(this, arguments); if (!kkGece() || !E || typeof E !== 'object') return E; const E2 = {}; for (const k in E) E2[k] = typeof E[k] === 'number' ? Math.round(E[k] * GECE_BASKIN) : E[k]; return E2; };
    w._gece = 1; try { raidForce = w; } catch (e) { window.raidForce = w; }
  }
}
function geceSahne() {
  const sv = document.querySelector('svg.scene'); if (!sv) return; const g = kkGece();
  sv.classList.toggle('kkgeceV', g);
  // 17.50: gece rengi yalnız zemine değil binalara ve köylülere de düşer (üst katman; ışıklar ve düğmeler üstünde kalır)
  const r = sv.querySelector('rect.kkgece'); if (r) r.style.fill = '';
  let u = document.getElementById('kkGeceUst');
  if (g) {
    if (!u) { u = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); u.id = 'kkGeceUst'; u.setAttribute('pointer-events', 'none'); u.setAttribute('fill', 'rgba(14,22,52,.4)'); }
    const kt = typeof KI !== 'undefined' ? KI : { X0: 0, Y0: 0, W: 460, H: 330 };
    const dk = typeof KI !== 'undefined' ? 1.5 : 0; // 17.211: şehrin dışındaki bulutlu manzara da kararır
    u.setAttribute('x', kt.X0 - dk * kt.W); u.setAttribute('y', kt.Y0 - dk * kt.H); u.setAttribute('width', kt.W * (1 + 2 * dk)); u.setAttribute('height', kt.H * (1 + 2 * dk));
    const ref = document.getElementById('kkZoom');
    if (ref && ref.parentNode === sv) { if (u.nextSibling !== ref) sv.insertBefore(u, ref); } else if (u.parentNode !== sv || sv.lastChild !== u) sv.appendChild(u);
  } else if (u) u.remove();
  let L = $('kkisik');
  if (g && !L && typeof KI === 'undefined') { // 17.50: kale şehrinde pencere ışıkları yok (yeni resimlerle yerleri tutmuyordu)
    const NS = 'http://www.w3.org/2000/svg'; L = document.createElementNS(NS, 'g'); L.id = 'kkisik'; L.setAttribute('pointer-events', 'none');
    const P = typeof KOY_YER !== 'undefined' ? KOY_YER : {};
    let h = ''; ['ev', 'main', 'saw', 'mason', 'store', 'trader', 'univ', 'farm', 'inf', 'tower'].forEach(function (k, i) {
      if (!P[k] || !(S.lv && (S.lv[k] || 0) > 0 || k === 'main')) return;
      const x = P[k][0] + ((i % 3) - 1) * 5, y = P[k][1] - 16 - (k === 'main' ? 14 : 0);
      h += '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#ffcf6b" opacity=".3"/><rect x="' + (x - 2) + '" y="' + (y - 2.5) + '" width="4" height="5" rx=".6" fill="#ffd77a"><animate attributeName="opacity" dur="' + (3 + i % 4) + 's" repeatCount="indefinite" values="1;.75;1"/></rect>';
    });
    L.innerHTML = h; const ref = $('kkhalk') || null; sv.insertBefore(L, ref && ref.parentNode === sv ? ref : null);
  } else if ((!g || typeof KI !== 'undefined') && L) L.remove();
}
function geceHtml() {
  const g = kkGece(), k = tm(geceSonraki() / 1000);
  return g ? '<span class="gci">🌙</span><span><b>' + kkL('Gece', 'Night') + '</b> · ' + kkL('saldırılarda ganimet +%25, güç −%8 · baskınlar %15 kalabalık · gündüze ', 'attacks: loot +25%, power −8% · raids 15% larger · day in ') + k + '</span>'
    : '<span class="gci">☀️</span><span><b>' + kkL('Gündüz', 'Day') + '</b> · ' + kkL('gece 21:00’de başlar (' + k + '): ganimet artar ama savaş zorlaşır', 'night starts at 21:00 (' + k + '): more loot, harder battles') + '</span>';
}
function geceCiz() {
  geceSahne();
  const el = $('gecev'); if (!el) return; el.classList.toggle('gc', kkGece());
  const h = geceHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function geceInit() {
  const st = document.createElement('style');
  st.textContent = '#gecev{display:flex;gap:8px;align-items:center;padding:7px 11px;border-radius:12px;border:1px solid var(--line);margin:0 0 10px;font-size:13px;background:linear-gradient(90deg,#f6e7b833,transparent)}#gecev.gc{background:linear-gradient(90deg,#1d2a5a,#2b3a6e);color:#e8ecff;border-color:#3b4a80}#gecev .gci{font-size:18px}';
  document.head.appendChild(st);
  kkBufSar('gece', geceBuf); geceSar();
  setTimeout(function () {
    (function kur(d) { const y = $('hedefv'); if (!y) { if (d < 30) setTimeout(function () { kur(d + 1); }, 500); return; } if ($('gecev')) return; const a = document.createElement('div'); a.id = 'gecev'; const p = y.closest('.pane'), ilk = p && p.querySelector('article.card'); (ilk || y).before(a); geceCiz(); })(0);
  }, 1300);
  setTimeout(geceSahne, 1600);
  setInterval(function () { try { geceCiz(); } catch (e) { } }, 30000);
}
