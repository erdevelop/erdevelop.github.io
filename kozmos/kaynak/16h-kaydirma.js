/* ================= çekmeceler: her panelin kenarında bir ok; basınca panel kenara girer, tekrar basınca çıkar ================= */
const CEK = { rehber: 'sol', gorevPanel: 'sol', gosterge: 'sol', kokpit: 'sag', mini: 'sag' }, CEK_B = {};
function cekDurum(id, kapali, anim) {
  const el = $(id), yon = CEK[id]; if (!el) return; el.classList.toggle('cekKapali', kapali); el.style.transition = anim ? 'translate .3s cubic-bezier(.2,.8,.2,1), opacity .3s' : '';
  el.style.translate = kapali ? (yon === 'sol' ? 'calc(-100% - 16px) 0' : 'calc(100% + 16px) 0') : ''; ls.set('kozmos-cek-' + id, kapali ? 1 : 0); cekYerles();
}
function cekYerles() {
  for (const id in CEK) {
    const el = $(id), b = CEK_B[id]; if (!el || !b) continue; const cs = getComputedStyle(el), gor = oyunda && !el.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && !(HM && HM.acik);
    if (!gor) { b.hidden = true; continue; } const r = el.getBoundingClientRect(); if (r.height < 10) { b.hidden = true; continue; }
    const kap = el.classList.contains('cekKapali'), sol = CEK[id] === 'sol', y = Math.max(4, Math.min(innerHeight - 48, id === 'kokpit' ? r.bottom - 56 : r.top + Math.min(r.height, 220) / 2 - 22));
    b.hidden = false; b.textContent = sol ? (kap ? '›' : '‹') : (kap ? '‹' : '›'); b.style.top = y + 'px';
    if (sol) { b.style.left = (kap ? 0 : Math.min(innerWidth - 28, r.right + 2)) + 'px'; b.style.right = ''; } else { b.style.right = (kap ? 0 : Math.min(innerWidth - 28, innerWidth - r.left + 2)) + 'px'; b.style.left = ''; }
    b.classList.toggle('kap', kap); b.title = kap ? T('Paneli aç', 'Open panel') : T('Paneli gizle', 'Hide panel');
  }
}
for (const id in CEK) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'cekTut ' + CEK[id]; b.hidden = true; b.dataset.cek = id; b.setAttribute('data-ipyok', ''); document.body.appendChild(b); CEK_B[id] = b;
  b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); const el = $(id); if (!el) return; cekDurum(id, !el.classList.contains('cekKapali'), true); SES.tik(); });
  if (ls.get('kozmos-cek-' + id, 0) === 1) cekDurum(id, true, false);
}
setInterval(cekYerles, 600); addEventListener('resize', cekYerles);
/* duyuruları yana kaydırıp kapat */
$('duyuru').addEventListener('pointerdown', e => {
  const d = e.target.closest('.dy'); if (!d) return; const x0 = e.clientX, y0 = e.clientY; let s = false;
  const mv = ev => { const dx = ev.clientX - x0; if (!s && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(ev.clientY - y0)) s = true; if (s) { d.style.translate = dx + 'px 0'; d.style.opacity = Math.max(0.15, 1 - Math.abs(dx) / 220); } };
  const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const dx = ev.clientX - x0;
    if (s && Math.abs(dx) > 70) { clearTimeout(d._t); d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = (dx > 0 ? 400 : -400) + 'px 0'; d.style.opacity = 0; setTimeout(() => d.remove(), 200); } else { d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = ''; d.style.opacity = ''; } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
