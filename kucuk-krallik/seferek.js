/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.33: Sefer ekleri
   - Seferi geri çağır: yoldaki ordu bulunduğu yerden geri döner; kaynak toplayan birlik o ana kadar topladığını getirir
   - Son seferi tekrarla: en son gönderilen ordu aynı hedefe aynı birliklerle (evde olduğu kadar) yeniden gider */
(function () {
  const ONAY = 4000;

  /* ---------- geri çağırma ---------- */
  window.kkGeriBtn = function (m) {
    if (!m || m.ph === 'back') return '';
    const o = window._kgcOnay, onay = o && o.id === m.id && Date.now() - o.t < ONAY;
    return ' <button class="mini' + (onay ? ' kgcOn' : '') + '" data-kgc="' + m.id + '" title="' + kkL('Geri çağır', 'Recall') + '" aria-label="' + kkL('Geri çağır', 'Recall') + '">' + (onay ? '↩️ ' + kkL('Emin misin?', 'Sure?') : '↩️') + '</button>';
  };
  window.kkGeriCagir = function (id) {
    const m = (S.sefer || []).find(function (x) { return x.id === id; }); if (!m || m.ph === 'back') return;
    const now = Date.now();
    if (m.ph === 'go') {
      // 17.136: yürüyüş hızlandırılmışsa dönüş, gidişin asıl süresinde alınan yol kadar sürer
      const d0 = Math.max(1, m.t1 - m.t0), f = Math.min(1, Math.max(0, (now - m.t0) / d0)), d = m.dg || d0, e = f * d;
      m.d = d; m.ph = 'back'; m.t0 = now - (d - e); m.t1 = now + e;
      toast('↩️ ' + kkL('Ordu geri çağrıldı: ', 'Army recalled: ') + kkT(seferAd(m)) + kkL(' · eve varış ', ' · home in ') + tm(Math.max(1, e / 1000)));
    } else if (m.ph === 'work') {
      const sure = Math.max(1, m.t1 - m.t0), f = Math.min(1, Math.max(0, (now - m.t0) / sure));
      if (m.loot && m.loot.amt > 0) {
        const kal = Math.floor(m.loot.amt * f), geri = m.loot.amt - kal; m.loot.amt = kal;
        const o = (S.mobj || []).find(function (x) { return x.id === m.target; }); if (o && geri > 0) o.amt += geri;
      }
      m.ph = 'back'; m.t0 = now; m.t1 = now + (m.d || 15000);
      toast('↩️ ' + kkL('Ordu toplamayı bıraktı', 'The troop stopped gathering') + (m.loot && m.loot.amt > 0 ? ' · +' + fmt(m.loot.amt) + ' ' + RNN[m.loot.r] : '') + kkL(' · eve varış ', ' · home in ') + tm(Math.max(1, (m.t1 - now) / 1000)));
    }
    m.tekrar = false; m.geri = 1; window._kgcOnay = null;
    try { sfx('tap'); } catch (e) { }
    save(); kkSeferTaze(); render();
  };
  function kkSeferTaze() { ['seferv', 'kmselBig'].forEach(function (id) { const el = $(id); if (el) el._h = ''; }); }

  /* ---------- son sefer ---------- */
  function sonHedefVar(q) {
    if (!q) return false;
    if (q.kind === 'npc') { const n = typeof npcBul === 'function' ? npcBul(q.target) : null; return !!(n && !n.yenik); }
    try { return kkHedefGecerli(q); } catch (e) { return false; }
  }
  window.kkSonVar = function () { return !!(S.sonSefer && S.sonSefer.kind); };
  window.kkSonGecerli = function () { return sonHedefVar(S.sonSefer); };
  window.kkSonHtml = function () {
    const q = S.sonSefer; if (!q || !q.kind) return '';
    const var0 = sonHedefVar(q), n = q.ky ? q.ky : kkTot(q.A || {}), ad = kkT(q.ad || seferAd(q));
    return '<div class="foot kson" style="margin:8px 0 0;gap:8px;align-items:center;flex-wrap:wrap"><small style="color:var(--mute);flex:1;min-width:140px">🔁 ' + kkL('Son sefer: ', 'Last march: ') + '<b>' + kkEsc(ad) + '</b> · ' + (q.ky ? fmt(n) + kkL(' köylü', ' villagers') : fmt(n) + kkL(' asker', ' soldiers')) + (var0 ? '' : ' · <span class="lack">' + kkL('hedef artık yok', 'target is gone') + '</span>') + '</small><button class="sm g" data-kson="1"' + (var0 ? '' : ' disabled') + '>🔁 ' + kkL('Tekrarla', 'Repeat') + '</button></div>';
  };
  window.kkSonTekrar = function () {
    const q = S.sonSefer; if (!q) return;
    if (!sonHedefVar(q)) return toast(kkL('Son seferin hedefi artık yok', 'The last march’s target is gone'));
    const old = Object.assign({}, sel);
    if (!q.ky && typeof otkHazirBul === 'function' && kahAcik()) { // 17.208: tekrar aynı birlikle (yoksa ilk hazır birlik)
      const i = otkHazirBul(q.tk); if (i < 0 || !otkSefereHazirla(i, false, true)) return toast(kkL('Hazır birlik yok: Ordu › Birlikler', 'No squad ready: Army › Squads'));
      try { seferGonder(q.kind, q.target); } finally { for (const k in U) sel[k] = old[k] || 0; window.otkSec = null; }
      kkSeferTaze(); render(); return;
    }
    if (!q.ky) { let n = 0; for (const k in U) { sel[k] = Math.min((q.A || {})[k] || 0, S.ar[k] || 0); n += sel[k]; } if (n < 1) { for (const k in U) sel[k] = old[k] || 0; return toast(kkL('Evde bu sefer için asker yok', 'No soldiers at home for this march')); } }
    try { seferGonder(q.kind, q.target); } finally { for (const k in U) sel[k] = old[k] || 0; }
    kkSeferTaze(); render();
  };
  if (typeof seferGonder === 'function') {
    const eski = seferGonder;
    seferGonder = function (kind, target) {
      const n0 = (S.sefer || []).length, r = eski.apply(this, arguments), L = S.sefer || [];
      if (L.length > n0) { const m = L[L.length - 1]; S.sonSefer = { kind: m.kind, target: m.target, A: Object.assign({}, m.A0 || m.A || {}), ky: m.ky || undefined, ad: seferAd(m) }; }
      return r;
    };
  }

  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kgc],[data-kson]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.kson) return kkSonTekrar();
    const id = b.dataset.kgc, o = window._kgcOnay;
    if (o && o.id === id && Date.now() - o.t < ONAY) return kkGeriCagir(id);
    window._kgcOnay = { id: id, t: Date.now() }; try { sfx('tap'); } catch (x) { }
    kkSeferTaze(); render();
  }, true);

  const st = document.createElement('style');
  st.textContent = '.kgcOn{background:#C0563F!important;color:#fff!important;border-color:#C0563F!important}.kson .sm{white-space:nowrap}';
  document.head.appendChild(st);
})();
