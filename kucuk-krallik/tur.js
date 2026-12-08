/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Parmakla tanıtım
   Yeni oyuncuya adım adım yol gösterir: bir parmak (👆) ve kısa bir not sırayla
   · "Başla" düğmesini,
   · yeni açılan sekmeyi,
   · o sekmenin içinde ilk yapılacak bir-üç şeyi gösterir (ör. Görevler: çarkı çevir → görev ödülünü al → giriş ödülünü al).
   Gösterilen yere dokununca sıradaki adıma geçilir. Her sekmenin tanıtımı bir kez yapılır (S.tur). Güç modu düşükken de görünür
   (parmak durağan kalır). ek.js'ten sonra yüklenir; kkTurInit() açılışın sonunda çağrılır. */

const KK_TUR = {
  g: [['#quests button[data-q]:not([disabled])', 'Biten görevin ödülünü al: yeni sekme açar', 'Claim the finished quest reward: opens a new tab'],
      ['#p-g button[id^="db-"]:not([disabled])', 'Günlük görevin ödülünü al', 'Claim the daily quest reward'],
      ['#whb:not([disabled])', 'Günlük çarkı çevir: her gün bir ödül', 'Spin the daily wheel: a reward every day'],
      ['#p-g button[data-rt="giris"]:not([disabled])', 'Giriş ödülünü al', 'Claim your login reward']],
  c: [['#p-c button[data-cnk="snd30"]', 'Erzak sandığı: açınca kaynak verir', 'Supply crate: gives resources when opened'],
      ['#p-c button[data-cnk="hz5"]', 'Hızlandırıcı: süren bir inşaatı kısaltır', 'Speed-up: shortens a running build']],
  k: [['#bt-inf:not([disabled])', 'Piyade kışlasını kur: ilk askerlerin burada yetişir', 'Build the Infantry barracks: your first soldiers train here']],
  h: [['#p-h button[data-kmkcag]', 'Hediye komutanını al', 'Claim your gift commander'],
      ['#p-h button[data-kom]:not([disabled])', 'Komutan çağır: savaşta ordunu güçlendirir', 'Summon a commander: strengthens your army in battle']],
  l: [['#p-l button[data-sk]:not([disabled])', 'Yetenek puanını harca', 'Spend your skill point'],
      ['#p-l h2[data-bk="tacyolu"]', 'Taç yolu: çağ atladıkça taç kazanırsın', 'Crown path: earn crowns as you advance']],
  o: [['#p-o button[data-u="inf"]:not([disabled])', 'Asker eğit', 'Train soldiers']],
  s: [['#p-s .hrow[data-hk="wave"]', 'İlk dalgaya saldır: ganimet ve yeni sekme kazandırır', 'Attack the first wave: loot and a new tab']],
  a: [['#aYayin', 'Krallığını yayınla: diğer oyuncular seni görsün', 'Publish your kingdom so other players can see you']],
  p: [['#postaAcBtn', 'Posta kutun: raporlar ve hediyeler burada', 'Your mailbox: reports and gifts are here']],
  r: [['#p-r button[data-arsd]', 'Bir araştırma dalı seç', 'Pick a research branch'],
      ['#p-r button[data-k]:not([disabled])', 'İlk araştırmanı başlat', 'Start your first research']],
  t: [['#p-t button[data-r]', 'Takas: fazla kaynağını altına çevir', 'Trade: turn spare resources into gold']]
};
let turAkt = null, turEl = null, turNot = null, turHedef = null, turT = 0;

function turGorunur(e) { if (!e || !e.offsetParent) return false; const m = document.querySelector('#kkM:not(.hide), #cagM:not(.hide), #hkM, #ayarModal:not(.hide)'); return !(m && m.offsetParent && !m.contains(e)); }
function turBul(sel) { try { const L = document.querySelectorAll(sel); for (let i = 0; i < L.length; i++) if (turGorunur(L[i])) return L[i]; } catch (e) { } return null; }
function turBitir() { if (turAkt) { S.tur = S.tur || {}; S.tur[turAkt.t] = 1; try { save(); } catch (e) { } } turAkt = null; }
function turGoster(hedef, metin) {
  if (turHedef && turHedef !== hedef) turHedef.classList.remove('kkTurH');
  turHedef = hedef;
  if (!hedef) { if (turEl) turEl.style.display = 'none'; if (turNot) turNot.style.display = 'none'; return; }
  if (!turEl) {
    turEl = document.createElement('div'); turEl.id = 'kkTurP'; turEl.textContent = '👆'; turEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(turEl);
    turNot = document.createElement('div'); turNot.id = 'kkTurN'; turNot.setAttribute('role', 'status'); document.body.appendChild(turNot);
  }
  hedef.classList.add('kkTurH');
  const r = hedef.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
  if (r.bottom < 0 || r.top > H) { turEl.style.display = 'none'; }
  else { turEl.style.display = 'block'; turEl.style.left = Math.min(W - 34, Math.max(4, r.right - 30)) + 'px'; turEl.style.top = Math.min(H - 34, r.bottom - 14) + 'px'; }
  if (metin) {
    if (turNot.textContent !== metin) turNot.textContent = metin;
    turNot.style.display = 'block';
    const nh = turNot.offsetHeight || 34; let y = r.top - nh - 8; if (y < 60) y = r.bottom + 30; y = Math.min(H - nh - 8, Math.max(8, y));
    turNot.style.top = y + 'px';
  } else turNot.style.display = 'none';
}
function turCiz() {
  try {
    if (typeof S === 'undefined' || !S || !S.lv) return;
    // 1) Başla
    const bas = document.getElementById('kkBasla');
    if (bas && S.basla === 0 && turGorunur(bas)) { turGoster(bas, kkL('Başlamak için dokun', 'Tap to start')); return; }
    // 2) süren sekme tanıtımı
    if (turAkt) {
      const on = document.querySelector('#tabs .tab.on'), adimlar = KK_TUR[turAkt.t] || [];
      if (!on || on.dataset.t !== turAkt.t) { turGoster(null); if (Date.now() - turT > 90000) turBitir(); return; }
      while (turAkt.i < adimlar.length) {
        const a = adimlar[turAkt.i], e = turBul(a[0]);
        if (e) {
          if (turAkt.kay !== turAkt.i) { turAkt.kay = turAkt.i; turT = Date.now(); try { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) { } }
          if (Date.now() - turT > 45000) { turAkt.i++; continue; } // dokunulmadıysa sıradaki adım
          turGoster(e, kkL(a[1], a[2])); return;
        }
        turAkt.i++;
      }
      turBitir(); turGoster(null); return;
    }
    // 3) yeni açılan sekme
    const yeni = document.querySelector('#tabs .tab.kkYeniBek');
    if (yeni && turGorunur(yeni)) { turGoster(yeni, kkL('Yeni: ' + (yeni.textContent || '').trim() + ' · dokun', 'New: ' + (yeni.textContent || '').trim() + ' · tap')); return; }
    turGoster(null);
  } catch (e) { }
}
function kkTurInit() {
  if (window._turInit) return; window._turInit = 1;
  // bu özellikten önce açılmış sekmeler tanıtılmış sayılır (eski oyunculara baştan gösterilmez)
  try { if (!S.tur) { S.tur = {}; for (const t in (S.sekA || {})) if (t !== S.sekYeni) S.tur[t] = 1; } } catch (e) { }
  const st = document.createElement('style');
  st.textContent = '#kkTurP{position:fixed;z-index:60;font-size:28px;line-height:1;pointer-events:none;display:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));animation:kkTurP 1s ease-in-out infinite}' +
    '@keyframes kkTurP{50%{transform:translate(-5px,-7px)}}' +
    '#kkTurN{position:fixed;left:50%;transform:translateX(-50%);z-index:59;max-width:min(92vw,420px);padding:7px 12px;border-radius:12px;background:#2a2118;color:#fff3d6;font-size:14px;font-weight:700;text-align:center;pointer-events:none;display:none;box-shadow:0 4px 14px rgba(0,0,0,.35);border:1px solid #c9a145}' +
    '.kkTurH{box-shadow:0 0 0 3px #e9c86a,0 0 14px rgba(233,200,106,.8)!important;position:relative;z-index:2}';
  document.head.appendChild(st);
  // yakalama: gösterilen yere dokununca sıradaki adım; yeni sekmeye ilk dokunuşta o sekmenin tanıtımı başlar
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    const tb = e.target.closest && e.target.closest('#tabs .tab[data-t]');
    if (tb && KK_TUR[tb.dataset.t] && !(S.tur && S.tur[tb.dataset.t]) && S.basla !== 0 && S.sekA && S.sekA[tb.dataset.t]) { if (turAkt) turBitir(); turAkt = { t: tb.dataset.t, i: 0 }; turT = Date.now(); setTimeout(turCiz, 500); return; }
    if (turAkt && turHedef && (turHedef === e.target || turHedef.contains(e.target))) { turAkt.i++; turAkt.kay = -1; turT = Date.now(); turGoster(null); setTimeout(turCiz, 700); }
  }, true);
  setInterval(turCiz, 500);
  window.addEventListener('scroll', function () { if (turHedef) turCiz(); }, { passive: true });
}
