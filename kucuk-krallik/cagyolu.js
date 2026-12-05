/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çağ yolu
   Ekranın üstündeki çağ çubuğu 8 bölmeye ayrılır: geçilen çağlar dolu, içinde bulunulan çağda ana binanın
   bir sonraki eşiğe ilerlemesi, gelecek çağlar gri. Çubuğa basınca tam ekran "Çağ yolu" açılır: her çağın büyük resmi,
   gereken ana bina seviyesi ve kazandırdıkları; gelecek çağlar gri ama yazıları okunur. Açılınca bulunulan çağa kayar.
   Yalnızca tanımlar içerir; cyInit icerikInit içinden çağrılır. */

const CY_AD = [['Köy', 'Village'], ['Kasaba', 'Town'], ['Şehir', 'City'], ['Krallık', 'Kingdom'], ['İmparatorluk', 'Empire'], ['Hanedanlık', 'Dynasty'], ['Cihan Devleti', 'World Empire'], ['Altın Çağ', 'Golden Age']];
const CY_TAC = [0, 2, 3, 5, 10, 15, 20, 25];
function cyEsik(n) { return typeof CAG_ESIK !== 'undefined' ? CAG_ESIK[n] : [0, 1, 5, 8, 10, 20, 30, 40, 50][n]; }
function cyAcilan(n) {
  // bu çağla açılan binalar (D[k].lock === n)
  const L = []; try { for (const k in D) if (D[k].lock === n) L.push(D[k].n); } catch (e) { }
  return L;
}
function cyKazanc(n) {
  const L = [];
  L.push('🏗️ ' + kkL('Bina seviye sınırı ', 'Building level cap ') + (10 * n));
  if (CY_TAC[n - 1]) L.push('👑 ' + kkL('Taç yolu: +' + CY_TAC[n - 1] + ' taç', 'Crown road: +' + CY_TAC[n - 1] + ' crowns'));
  const kom = n >= 6 ? 4 : n >= 5 ? 3 : n >= 4 ? 2 : 1;
  if (n === 1 || n === 4 || n === 5 || n === 6) L.push('🎴 ' + kkL('Bir sefere ' + kom + ' komutan katılır', kom + ' commander' + (kom > 1 ? 's' : '') + ' per march'));
  const ac = cyAcilan(n); if (ac.length) L.push('🔓 ' + kkL('Açılanlar: ', 'Unlocks: ') + ac.join(', '));
  if (n === 1) L.push('🌲 ' + kkL('Oduncu, taş ocağı, çiftlik, kuyu, depo ve piyade kışlası', 'Woodcutter, quarry, farm, well, storehouse and barracks'));
  if (n === 4) L.push('👑 ' + kkL('Hükümdarına taç takılır', 'Your ruler is crowned'));
  if (n === 7) L.push('⚔️ ' + kkL('Bütün savaş gücü kalıcı olarak +%10', 'All battle power permanently +10%'));
  if (n === 8) L.push('🌾 ' + kkL('Bütün üretim ve vergi geliri kalıcı olarak +%15', 'All production and tax income permanently +15%'));
  const pay = [0, 0, .25, .6, 1, 1, 1, 1][n - 1];
  if (pay && (n === 3 || n === 4 || n === 5)) L.push('🎁 ' + kkL('Görev ve olay ödülleri tam ölçeğin %' + Math.round(pay * 100) + '’i', 'Quest and event rewards at ' + Math.round(pay * 100) + '% scale'));
  if (typeof KK_ALTIN_SN !== 'undefined') L.push('🪙 ' + kkL('Ödül altını: saniyede ' + String(KK_ALTIN_SN[n]).replace('.', ',') + ' değerinde', 'Reward gold: worth ' + KK_ALTIN_SN[n] + ' per second'));
  return L;
}
function cyCiz() {
  const bar = $('stb'); if (!bar) return; const kap = bar.parentNode; if (!kap) return;
  if (!kap._cy) {
    kap._cy = 1; kap.classList.remove('bar'); kap.classList.add('cybar'); kap.setAttribute('role', 'button'); kap.setAttribute('tabindex', '0');
    kap.setAttribute('aria-label', kkL('Çağ yolunu aç', 'Open the age road'));
    kap.innerHTML = '<i id="stb" hidden></i>' + CY_AD.map(function (a, i) { return '<span class="cyp" data-n="' + (i + 1) + '"><span class="cyf"></span></span>'; }).join('');
    const ac = function () { cyAc(); }; kap.addEventListener('click', ac); kap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); } });
    $('stn') && ($('stn').style.cursor = 'pointer', $('stn').addEventListener('click', ac));
  }
  const st = stg(S.lv), m = S.lv.main || 1;
  kap.querySelectorAll('.cyp').forEach(function (p) {
    const n = +p.dataset.n, b = p.querySelector('.cyf'); let w;
    if (n < st) w = 100; else if (n > st) w = 0;
    else if (n >= 8) w = 100;
    else { const a = cyEsik(n), z = cyEsik(n + 1); w = Math.max(4, Math.min(100, (m - a) / Math.max(1, z - a) * 100)); }
    const ws = w.toFixed(1) + '%'; if (b.style.width !== ws) b.style.width = ws;
    p.classList.toggle('on', n === st); p.classList.toggle('gec', n < st);
    p.title = kkL(CY_AD[n - 1][0], CY_AD[n - 1][1]) + ' · ' + kkL('Ana bina Sv ', 'Main hall Lv ') + cyEsik(n);
  });
  let sth = $('cyh'); const s0 = $('sth'); if (!sth && s0) { s0.style.display = 'none'; sth = document.createElement('small'); sth.id = 'cyh'; sth.style.cursor = 'pointer'; s0.after(sth); sth.addEventListener('click', function () { if (stg(S.lv) < 8 && typeof kkCagSartAc === 'function') kkCagSartAc(); else cyAc(); }); }
  if (sth && st >= 8) { const t = kkL('Krallığın zirvesinde · çağ yolu ›', 'At the peak of your realm · age road ›'); if (sth.textContent !== t) sth.textContent = t; }
  if (sth && st < 8) { const SL = typeof kkCagSartListe === 'function' ? kkCagSartListe(st + 1) : [], ok = SL.filter(function (o) { return o.ok; }).length; const t = (SL.length ? kkL(CY_AD[st][0] + ' için ' + ok + '/' + SL.length + ' şart · Ana bina Sv ' + m + ' / ' + cyEsik(st + 1), CY_AD[st][1] + ': ' + ok + '/' + SL.length + ' requirements · Main hall Lv ' + m + ' / ' + cyEsik(st + 1)) : kkL('Ana bina Sv ' + m + ' / ' + cyEsik(st + 1) + ' · sonraki: ' + CY_AD[st][0], 'Main hall Lv ' + m + ' / ' + cyEsik(st + 1) + ' · next: ' + CY_AD[st][1])) + ' ›'; if (sth.textContent !== t) sth.textContent = t; }
}
function cyAc() {
  let m = $('cyM');
  if (!m) {
    m = document.createElement('div'); m.id = 'cyM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-cyx]')) m.classList.add('hide'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) m.classList.add('hide'); });
  }
  const st = stg(S.lv), lv = S.lv.main || 1;
  m.innerHTML = '<div class="cyk"><div class="cyu"><b>' + kkL('Çağ yolu', 'The age road') + '</b><button type="button" class="mini" data-cyx aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="cyl">' +
    CY_AD.map(function (a, i) {
      const n = i + 1, gec = n < st, on = n === st, gel = n > st;
      let ilr = '';
      if (on && n < 8) { const x = cyEsik(n), z = cyEsik(n + 1), w = Math.max(3, Math.min(100, (lv - x) / Math.max(1, z - x) * 100)); ilr = '<div class="cyi"><i style="width:' + w.toFixed(1) + '%"></i></div><small class="cyis">' + kkL('Sonraki çağa: ana bina Sv ' + lv + ' / ' + z, 'To the next age: main hall Lv ' + lv + ' / ' + z) + '</small>'; }
      return '<article class="cyc' + (gec ? ' gec' : on ? ' on' : ' gel') + '" data-n="' + n + '"><div class="cyr"><img src="kucuk-krallik/cag/cag' + n + '.webp" alt="" loading="lazy" decoding="async"><span class="cyrn">' + n + '</span>' +
        (gec ? '<span class="cyet">✓</span>' : on ? '<span class="cyet b">' + kkL('Buradasın', 'You are here') + '</span>' : '<span class="cyet k">🔒 ' + kkL('Ana bina Sv ', 'Main hall Lv ') + cyEsik(n) + '</span>') + '</div>' +
        '<div class="cyb"><h3>' + kkEsc(kkL(a[0], a[1])) + '</h3><small class="cyes">' + (n === 1 ? kkL('Başlangıç', 'Start') : kkL('Ana bina Sv ', 'Main hall Lv ') + cyEsik(n)) + '</small>' + ilr +
        (n > 1 && typeof kkCagSartListe === 'function' && !gec ? '<p class="cysrt">' + kkCagSartListe(n).map(function (o) { return (o.ok ? '✅ ' : '⬜ ') + kkEsc(o.ad); }).join(' · ') + '</p>' : '') +
        '<ul>' + cyKazanc(n).map(function (x) { return '<li>' + kkEsc(x) + '</li>'; }).join('') + '</ul></div></article>';
    }).join('') + '</div></div>';
  m.classList.remove('hide');
  try { sfx('tap'); } catch (e) { }
  requestAnimationFrame(function () { const c = m.querySelector('.cyc.on'), l = m.querySelector('.cyl'); if (c && l) l.scrollTop = Math.max(0, c.offsetTop - 8); });
}
function cyInit() {
  const st = document.createElement('style');
  st.textContent =
    '.stage .cybar{flex:1;min-width:150px;display:flex;gap:3px;height:12px;cursor:pointer}' +
    '.cybar .cyp{flex:1;height:12px;border-radius:4px;background:color-mix(in srgb,var(--frame,#8a6a3a) 22%,var(--line));box-shadow:inset 0 1px 2px rgba(40,25,10,.35);overflow:hidden;position:relative}' +
    '.cybar .cyf{display:block;height:100%;width:0;background:linear-gradient(180deg,#f0d78a,#c9a145)}.cybar .cyp.gec .cyf{background:linear-gradient(180deg,#d6b25a,#9c7a2e)}' +
    '.cybar .cyp.on{box-shadow:0 0 0 2px #e3c46f}' +
    '#sth{cursor:pointer}#cyM .cysrt{margin:4px 0 6px;font-size:12px;line-height:1.5;color:#e9dcc0}' +
    '#cyM{position:fixed;inset:0;z-index:420;background:rgba(18,12,6,.72);display:flex;align-items:center;justify-content:center;padding:12px}#cyM.hide{display:none}' +
    '#cyM .cyk{width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#2f251b,#221a12);color:#f3e8d2;border:1px solid #c9a145;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
    '#cyM .cyu{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(201,161,69,.35)}#cyM .cyu b{font-family:Cinzel,serif;font-size:18px;letter-spacing:1px;color:#e3c46f}#cyM .cyu .mini{background:transparent;border:0;color:#f3e8d2;font-size:18px;box-shadow:none;min-width:40px;min-height:40px}' +
    '#cyM .cyl{overflow:auto;padding:10px;display:flex;flex-direction:column;gap:12px;position:relative}' +
    '#cyM .cyc{flex:none;border-radius:14px;overflow:hidden;background:#3a2e22;border:1px solid #5a4a38}#cyM .cyc.on{border:2px solid #e3c46f;box-shadow:0 0 18px rgba(227,196,111,.35)}' +
    '#cyM .cyr{position:relative;aspect-ratio:1.9/1;background:#1c150e}#cyM .cyr img{width:100%;height:100%;object-fit:cover;display:block}' +
    '#cyM .cyc.gel .cyr img{filter:grayscale(1) brightness(.55)}#cyM .cyc.gel .cyb{opacity:.72}' +
    '#cyM .cyrn{position:absolute;left:10px;top:8px;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.55);border:1.5px solid #e3c46f;color:#e3c46f;font:700 14px Cinzel,serif;display:flex;align-items:center;justify-content:center}' +
    '#cyM .cyet{position:absolute;right:10px;top:8px;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.6);color:#9fd28a;font-weight:800;font-size:13px}#cyM .cyet.b{background:#e3c46f;color:#2a2016}#cyM .cyet.k{color:#e6dccb}' +
    '#cyM .cyb{padding:10px 12px 12px}#cyM .cyb h3{all:unset;display:block;font-family:Cinzel,serif;font-size:19px;font-weight:700;color:#f3dc95}#cyM .cyes{display:block;color:#c4b396;font-size:12.5px;margin:2px 0 6px}' +
    '#cyM .cyi{height:7px;border-radius:4px;background:#241c14;overflow:hidden}#cyM .cyi i{display:block;height:100%;background:#e3c46f}#cyM .cyis{display:block;font-size:12px;color:#e3c46f;margin:3px 0 6px;font-weight:700}' +
    '#cyM ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}#cyM li{font-size:13.5px;line-height:1.35}';
  document.head.appendChild(st);
  cyCiz();
  if (typeof renderQ === 'function') { const o = renderQ; renderQ = function () { const r = o.apply(this, arguments); try { cyCiz(); } catch (e) { } return r; }; }
}
