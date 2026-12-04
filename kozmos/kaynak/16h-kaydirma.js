/* ================= mobil: paneller yana kaydırılarak gizlenir, duyurular kaydırılarak kapanır ================= */
const KAY = { rehber: 'sol', gorevPanel: 'sol', gosterge: 'sol', mini: 'sag' };
function kayDurum(el, gizli, anim) {
  const yon = KAY[el.id]; el.classList.toggle('kayGizli', gizli); el.style.transition = anim ? 'translate .28s cubic-bezier(.2,.8,.2,1)' : '';
  el.style.translate = gizli ? (yon === 'sol' ? 'calc(-100% + 18px) 0' : 'calc(100% - 18px) 0') : ''; ls.set('kozmos-kay-' + el.id, gizli ? 1 : 0);
}
function kayKur(el) {
  if (!el || el._kay) return; el._kay = 1; const yon = KAY[el.id], isaret = yon === 'sol' ? -1 : 1; let p = null, yut = false;
  el.dataset.kay = yon;
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !el.classList.contains('kayGizli')) return; p = { x: e.clientX, y: e.clientY, id: e.pointerId, gz: el.classList.contains('kayGizli'), w: el.offsetWidth, s: false }; });
  el.addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.s) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) return; p.s = true; try { el.setPointerCapture(e.pointerId); } catch (_) { } el.style.transition = ''; }
    const kap = p.w - 18, o = Math.max(0, Math.min(kap, (p.gz ? kap : 0) + dx * isaret)); el.style.translate = (isaret * o) + 'px 0'; e.preventDefault();
  });
  const bit = e => {
    if (!p || (e && e.pointerId !== p.id)) return; const dx = e ? e.clientX - p.x : 0, s = p.s, gz = p.gz; p = null;
    if (!s) { if (gz) { kayDurum(el, false, true); yut = true; SES.tik(); } return; }
    yut = true; const ileri = dx * isaret; kayDurum(el, gz ? ileri > -40 : ileri > 50, true); SES.tik();
  };
  el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', () => { if (p && p.s) kayDurum(el, p.gz, true); p = null; });
  el.addEventListener('click', e => { if (yut) { yut = false; e.stopPropagation(); e.preventDefault(); } }, true);
  if (ls.get('kozmos-kay-' + el.id, 0) === 1) kayDurum(el, true, false);
}
for (const id in KAY) kayKur($(id));
/* duyuruları yana kaydırıp kapat */
$('duyuru').addEventListener('pointerdown', e => {
  const d = e.target.closest('.dy'); if (!d) return; const x0 = e.clientX, y0 = e.clientY; let s = false;
  const mv = ev => { const dx = ev.clientX - x0; if (!s && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(ev.clientY - y0)) s = true; if (s) { d.style.translate = dx + 'px 0'; d.style.opacity = Math.max(0.15, 1 - Math.abs(dx) / 220); } };
  const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const dx = ev.clientX - x0;
    if (s && Math.abs(dx) > 70) { clearTimeout(d._t); d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = (dx > 0 ? 400 : -400) + 'px 0'; d.style.opacity = 0; setTimeout(() => d.remove(), 200); } else { d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = ''; d.style.opacity = ''; } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
